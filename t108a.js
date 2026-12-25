// 1.0.8 proof — phase 1: forced gama change, then dev-page change, then logout checks
const { spawn } = require('child_process');
const PORT = 9441;
const BASE = 'http://127.0.0.1:8090/';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const P = s => console.log('.. ' + s);
const prompts = ['G1-pass', 'G1-pass'];
(async () => {
  const c = spawn('google-chrome', ['--headless=new', '--no-sandbox', '--disable-gpu', '--remote-debugging-port=' + PORT, '--user-data-dir=/tmp/cdp108p1-' + Date.now(), '--window-size=1400,950', 'about:blank'], { stdio: 'ignore' });
  let ws;
  for (let i = 0; i < 40; i++) { await sleep(250); try { const l = await (await fetch('http://127.0.0.1:' + PORT + '/json/list')).json(); const p = l.find(t => t.type === 'page'); if (p) { ws = p.webSocketDebuggerUrl; break; } } catch (e) {} }
  if (!ws) { console.log('FAIL no chrome'); c.kill(); process.exit(1); }
  const sock = new WebSocket(ws); let id = 0; const pend = new Map();
  await new Promise((res, rej) => { sock.onopen = res; sock.onerror = rej; setTimeout(rej, 8000); });
  const send = (m, p) => new Promise((res, rej) => { const i = ++id; pend.set(i, { res, rej }); sock.send(JSON.stringify({ id: i, method: m, params: p || {} })); });
  sock.onmessage = m => { const o = JSON.parse(m.data);
    if (o.method === 'Page.javascriptDialogOpening') {
      const txt = prompts.shift() || '';
      P('dialog -> ' + txt);
      sock.send(JSON.stringify({ id: ++id, method: 'Page.handleJavaScriptDialog', params: { accept: true, promptText: txt } }));
      return; }
    if (o.id && pend.has(o.id)) { const { res, rej } = pend.get(o.id); pend.delete(o.id); o.error ? rej(new Error(JSON.stringify(o.error))) : res(o.result); } };
  await send('Page.enable'); await send('Runtime.enable');
  await send('Page.navigate', { url: BASE }); await sleep(4000);
  const ev = async e => { const r = await send('Runtime.evaluate', { expression: e, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw new Error(JSON.stringify((r.exceptionDetails.exception && r.exceptionDetails.exception.description) || r.exceptionDetails.text)); return r.result.value; };
  const out = []; const R = (n, ok, x) => out.push((ok ? 'PASS ' : 'FAIL ') + n + (x !== undefined ? ' :: ' + JSON.stringify(x) : ''));
  const login = async (u, p) => { const r = await fetch(BASE + 'api/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ user: u, pass: p }) }); let b = null; try { b = await r.json(); } catch (e) {} return { status: r.status, body: b }; };
  try {
    // 1) دخول gama بالافتراضي من الشاشة → بيطلب كلمة سر جديدة (G1)
    await ev(`(function(){ var f=document.querySelector('#app form[data-form="login"]'); f.elements.user.value='gama'; f.elements.pass.value='mm'; FORMS.login(f); return 1; })()`);
    await sleep(5000);
    const st = await ev(`(function(){ return { user: currentUserName() || '', route: S.route, login: !!document.querySelector('#app form[data-form="login"]') }; })()`);
    R('screen login with default password asks for a new one and enters the program', st.login === false && String(st.user).toLowerCase() === 'gama', st);
    R('old password mm refused on the server', (await login('gama', 'mm')).status === 401, {});
    R('new password G1 accepted on the server', (await login('gama', 'G1-pass')).status === 200, {});
    // 2) صفحة المطور → تغيير كلمة سر gama إلى G2
    const dev = await ev(`(function(){
      try { var c = devCfg(); c.unlocked = true; save(); } catch(e){}
      S.route='dev'; render();
      var p1=document.getElementById('gama-p1'), p2=document.getElementById('gama-p2');
      if(!p1) return { err:'no gama fields on dev page' };
      p1.value='G2-pass'; p2.value='G2-pass'; ACT.gamaSetPass(); return { started:true };
    })()`);
    let t2 = '';
    for (let i = 0; i < 14; i++) { await sleep(300); const x = await ev(`(function(){ var t=document.querySelector('.swal2-container'); return t? t.innerText.replace(/\\s+/g,' ').trim() : ''; })()`); if (x) { t2 = x; break; } }
    R('developer page on the server confirms the change', dev && dev.started === true && /اتحفظت/.test(t2 || ''), { dev, toast: t2 });
    try { await send('Page.captureScreenshot', { format: 'png' }).then(r => require('fs').writeFileSync('/downloads/srv108-dev.png', Buffer.from(r.data, 'base64'))); } catch (e) {}
    // 3) خروج من البرنامج ثم تجربة الكلمتين
    await ev(`(function(){ try { srvLogout(); } catch(e){} try { S.route='login'; render(); } catch(e){} return 1; })()`);
    await sleep(2500);
    R('after logout the old password G1 is refused', (await login('gama', 'G1-pass')).status === 401, {});
    R('after logout the new password G2 works', (await login('gama', 'G2-pass')).status === 200, {});
    const stt = await fetch(BASE + 'api/state', { headers: { 'Authorization': 'Bearer ' + (await login('gama', 'G2-pass')).body.token } });
    R('the server state opens with the new password', stt.status === 200, { status: stt.status });
    console.log(out.join('\n'));
    c.kill(); process.exit(0);
  } catch (e) { console.log(out.join('\n')); console.log('ERR ' + e.message); c.kill(); process.exit(1); }
})();
