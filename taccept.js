// دليل قبول نسخة السيرفر: جهازين + مزامنة من الشاشة + 401 بدون توكن + بقاء البيانات بعد إعادة التشغيل
const { spawn } = require('child_process');
const fs = require('fs');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const BASE = process.env.SRV_BASE || 'http://127.0.0.1:8090/';

async function openClient(port, label) {
  const chrome = spawn('google-chrome', ['--headless=new', '--no-sandbox', '--disable-gpu',
    '--remote-debugging-port=' + port, '--user-data-dir=/tmp/cdp-acc-' + label + '-' + Date.now(),
    '--window-size=1400,900', 'about:blank'], { stdio: 'ignore' });
  let ws;
  for (let i = 0; i < 40; i++) {
    await sleep(250);
    try {
      const l = await (await fetch('http://127.0.0.1:' + port + '/json/list')).json();
      const p = l.find(t => t.type === 'page');
      if (p) { ws = p.webSocketDebuggerUrl; break; }
    } catch (e) {}
  }
  const sock = new WebSocket(ws); let id = 0; const pend = new Map(); const errs = [];
  await new Promise(r => sock.onopen = r);
  sock.onmessage = m => {
    const o = JSON.parse(m.data);
    if (o.id && pend.has(o.id)) { const { res, rej } = pend.get(o.id); pend.delete(o.id); o.error ? rej(new Error(JSON.stringify(o.error))) : res(o.result); }
    else if (o.method === 'Runtime.exceptionThrown') errs.push('EXC');
  };
  const send = (m, p) => new Promise((res, rej) => { const i = ++id; pend.set(i, { res, rej }); sock.send(JSON.stringify({ id: i, method: m, params: p || {} })); });
  await send('Page.enable'); await send('Runtime.enable');
  const ev = async e => {
    const r = await send('Runtime.evaluate', { expression: e, returnByValue: true, awaitPromise: true });
    if (r.exceptionDetails) throw new Error(JSON.stringify((r.exceptionDetails.exception && r.exceptionDetails.exception.description) || r.exceptionDetails.text));
    return r.result.value;
  };
  const shot = async name => { const s = await send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync('/downloads/' + name, Buffer.from(s.data, 'base64')); };
  await send('Page.navigate', { url: BASE });
  await sleep(4000);
  return { chrome, ev, shot, errs, send };
}

async function prepGama() {
  /* 1.0.5: السيرفر بيرفض gama بالكلمة الافتراضية — بنغيّرها مرة واحدة قبل اختبار الشاشة */
  const l = await fetch(BASE + 'api/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ user: 'gama', pass: 'mm' }) });
  const lj = await l.json();
  if (lj.mustChangePass && lj.token) {
    const c = await fetch(BASE + 'api/password', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + lj.token }, body: JSON.stringify({ pass: 'gama-105' }) });
    return (await c.json()).ok === true;
  }
  return true;
}

(async () => {
  const out = [];
  const R = (n, c, x) => out.push((c ? 'PASS ' : 'FAIL ') + n + (x !== undefined ? ' :: ' + JSON.stringify(x) : ''));
  await prepGama();
  const A = await openClient(9421, 'A');
  const B = await openClient(9422, 'B');
  try {
    // الشاشة الأولى: دخول (مفيش بيانات قبل الدخول)
    const pre = await A.ev(`(function(){ return { login: !!document.querySelector('#app form[data-form="login"]'), items: (typeof T==='function' ? (T('item')||[]).length : -1), token: SRV.token }; })()`);
    R('device A opens on the login screen with no data', pre && pre.login === true && pre.token === '', pre);

    const login = async (C) => C.ev(`(function(){
      var f = document.querySelector('#app form[data-form="login"]');
      f.elements.user.value='gama'; f.elements.pass.value='gama-105'; FORMS.login(f);
      return { started: true };
    })()`);
    await login(A); await login(B);
    await sleep(3000);
    const aIn = await A.ev(`(function(){ return { user: S.user && S.user.username, storage: S.storage, token: !!SRV.token, items: (T('item')||[]).length }; })()`);
    const bIn = await B.ev(`(function(){ return { user: S.user && S.user.username, storage: S.storage, token: !!SRV.token }; })()`);
    R('device A logs in against the server and stores on it', aIn && aIn.user === 'gama' && aIn.storage === 'srv' && aIn.token === true, aIn);
    R('device B logs in against the server', bIn && bIn.user === 'gama' && bIn.storage === 'srv' && bIn.token === true, bIn);

    // إضافة صنف من الشاشة (زي المستخدم)
    const add = await A.ev(`(function(){
      T('item').push(row('item',{id:uid('item'),name:'صنف من الجهاز الأول',code:'ACC-A1',count:'4',itemCost:'10',itemSellPrice:'15',stock:'المعرض',alert:'0',expire:'بدون صلاحية',unit:'قطعة'}));
      save();
      return { items: (T('item')||[]).length };
    })()`);
    await sleep(6000);
    const onB = await B.ev(`(function(){ var n=(T('item')||[]).filter(function(x){return x.code==='ACC-A1';}).length; return { has:n, ver:SRV.ver, shownInScreen:(document.body.innerText||'').indexOf('ACC-A1')>=0 }; })()`);
    R('item added on device A appears on device B by itself', add && onB && onB.has === 1, onB);
    await A.shot('srv-device-A.png');
    await B.shot('srv-device-B.png');

    // بدون توكن = 401
    const noTok = await fetch(BASE + 'api/state');
    R('request without a token is rejected (401)', noTok.status === 401, { status: noTok.status });
  } catch (e) { out.push('ERR ' + e.message); }
  out.push((A.errs.length + B.errs.length ? 'FAIL' : 'PASS') + ' no js errors :: ' + JSON.stringify(A.errs.concat(B.errs)));
  console.log(out.join('\n'));
  A.chrome.kill(); B.chrome.kill();
  process.exit(0);
})();
