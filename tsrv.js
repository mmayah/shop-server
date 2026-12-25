// اختبار نسخة السيرفر: جهازين (متصفحين منفصلين) على نفس السيرفر
const { spawn } = require('child_process');
const os = require('os');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const BASE = process.env.SRV_BASE || 'http://127.0.0.1:8090/';

async function openClient(port, label) {
  const chrome = spawn('google-chrome', ['--headless=new', '--no-sandbox', '--disable-gpu',
    '--remote-debugging-port=' + port, '--user-data-dir=/tmp/cdp-srv-' + label + '-' + Date.now(),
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
  await send('Page.navigate', { url: BASE });
  await sleep(4000);
  return { chrome, ev, errs, send };
}

(async () => {
  const out = [];
  const R = (n, c, x) => out.push((c ? 'PASS ' : 'FAIL ') + n + (x !== undefined ? ' :: ' + JSON.stringify(x) : ''));
  const A = await openClient(9381, 'A');
  const B = await openClient(9382, 'B');
  try {
    // وضع السيرفر
    const mode = await A.ev(`(function(){ return { srv: !!(window.__SHOP_SERVER__), storage: S.storage }; })()`);
    R('device A runs in server mode', mode && mode.srv === true && mode.storage === 'srv', mode);
    const modeB = await B.ev(`(function(){ return { srv: !!(window.__SHOP_SERVER__), storage: S.storage }; })()`);
    R('device B runs in server mode', modeB && modeB.srv === true && modeB.storage === 'srv', modeB);

    // تسجيل الدخول على الجهازين
    for (const C of [A, B]) {
      await C.ev(`(function(){var f=document.querySelector('form[data-form="login"]');if(f){f.elements.user.value='gama';f.elements.pass.value='mm';FORMS.login(f);}})()`);
    }
    await sleep(2500);

    // 1) حفظ من A يظهر على B خلال التحديث التلقائي
    const addA = await A.ev(`(function(){
      T('item').push(row('item',{id:uid('item'),name:'صنف من الجهاز الأول',code:'SRV-A1',count:'5',itemCost:'10',itemSellPrice:'15',stock:'المعرض',alert:'0',expire:'بدون صلاحية',unit:'قطعة'}));
      save();
      return { items: T('item').filter(function(x){return x.code==='SRV-A1';}).length };
    })()`);
    await sleep(6000);
    const seenB = await B.ev(`(function(){ return { has: T('item').filter(function(x){return x.code==='SRV-A1';}).length, ver: SRV.ver }; })()`);
    R('save on device A appears on device B', addA && addA.items === 1 && seenB && seenB.has === 1, { a: addA, b: seenB });

    // 2) حفظ من B يظهر على A
    const addB = await B.ev(`(function(){
      T('item').push(row('item',{id:uid('item'),name:'صنف من الجهاز الثاني',code:'SRV-B1',count:'3',itemCost:'7',itemSellPrice:'11',stock:'المعرض',alert:'0',expire:'بدون صلاحية',unit:'قطعة'}));
      save();
      return { items: T('item').filter(function(x){return x.code==='SRV-B1';}).length };
    })()`);
    await sleep(6000);
    const seenA = await A.ev(`(function(){ return { has: T('item').filter(function(x){return x.code==='SRV-B1';}).length, ver: SRV.ver }; })()`);
    R('save on device B appears on device A', addB && addB.items === 1 && seenA && seenA.has === 1, { b: addB, a: seenA });

    // 3) تعارض: الجهازين على نفس النسخة، A يحفظ الأول و B يحفظ بعدها
    const race = await A.ev(`(function(){
      T('item').push(row('item',{id:uid('item'),name:'سباق A',code:'SRV-RACE-A',count:'1',itemCost:'1',itemSellPrice:'2',stock:'المعرض',alert:'0',expire:'بدون صلاحية',unit:'قطعة'}));
      save();
      return { ver: SRV.ver };
    })()`);
    await sleep(1200);
    const raceB = await B.ev(`(function(){
      window.__toasts = [];
      if (!window.__toastHook){ var _t = toast; toast = function(m){ try{ window.__toasts.push(String(m)); }catch(e){} return _t.apply(null, arguments); }; window.__toastHook = 1; }
      T('item').push(row('item',{id:uid('item'),name:'سباق B',code:'SRV-RACE-B',count:'1',itemCost:'1',itemSellPrice:'2',stock:'المعرض',alert:'0',expire:'بدون صلاحية',unit:'قطعة'}));
      save();
      return { started: true };
    })()`);
    await sleep(5000);
    const afterRace = await B.ev(`(function(){
      return { raceB: T('item').filter(function(x){return x.code==='SRV-RACE-B';}).length,
               raceA: T('item').filter(function(x){return x.code==='SRV-RACE-A';}).length,
               msg: (window.__toasts || []).some(function(m){ return /في تعديل من جهاز تاني/.test(m); }), toasts: window.__toasts, ver: SRV.ver };
    })()`);
    R('simultaneous save: no silent loss, A change survives on B',
      afterRace && afterRace.raceA === 1, afterRace);
    R('conflict shows the Arabic message', afterRace && afterRace.msg === true, afterRace);

    // 4) بيانات A الأصلية محفوظة على السيرفر
    const server = await (await fetch(BASE + 'api/status')).json();
    R('server reports a rising version and data', server && server.version >= 3, { version: server.version, clients: server.clients });
  } catch (e) {
    out.push('ERR ' + e.message);
  }
  out.push((A.errs.length + B.errs.length ? 'FAIL' : 'PASS') + ' no js errors :: ' + JSON.stringify(A.errs.concat(B.errs)));
  console.log(out.join('\n'));
  A.chrome.kill(); B.chrome.kill();
  process.exit(0);
})();
