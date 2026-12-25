// 1.0.8: تغيير كلمة سر المطور على السيرفر — يتكتب مركزياً ويتأكد
const { spawn, execSync } = require('child_process');
const PORT = 9438;
const BASE = 'http://127.0.0.1:8090/';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const P = s => { console.log('.. ' + s); };
(async () => {
  const c = spawn('google-chrome', ['--headless=new', '--no-sandbox', '--disable-gpu', '--remote-debugging-port=' + PORT, '--user-data-dir=/tmp/cdp108-' + Date.now(), '--window-size=1400,950', 'about:blank'], { stdio: 'ignore' });
  let ws;
  for (let i = 0; i < 40; i++) { await sleep(250); try { const l = await (await fetch('http://127.0.0.1:' + PORT + '/json/list')).json(); const p = l.find(t => t.type === 'page'); if (p) { ws = p.webSocketDebuggerUrl; break; } } catch (e) {} }
  if (!ws) { console.log('FAIL no chrome'); c.kill(); process.exit(1); }
  P('chrome up');
  const sock = new WebSocket(ws); let id = 0; const pend = new Map();
  await new Promise((res, rej) => { sock.onopen = res; sock.onerror = rej; setTimeout(rej, 8000); });
  sock.onmessage = m => { const o = JSON.parse(m.data);
    if (o.method === 'Page.javascriptDialogOpening') { console.log('.. dialog: ' + o.params.message); sock.send(JSON.stringify({ id: ++id, method: 'Page.handleJavaScriptDialog', params: { accept: true } })); return; }
    if (o.id && pend.has(o.id)) { const { res, rej } = pend.get(o.id); pend.delete(o.id); o.error ? rej(new Error(JSON.stringify(o.error))) : res(o.result); } };
  const send = (m, p) => new Promise((res, rej) => { const i = ++id; pend.set(i, { res, rej }); sock.send(JSON.stringify({ id: i, method: m, params: p || {} })); });
  await send('Page.enable'); await send('Runtime.enable');
  await send('Page.navigate', { url: BASE }); await sleep(4000);
  const ev = async e => { const r = await send('Runtime.evaluate', { expression: e, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw new Error(JSON.stringify((r.exceptionDetails.exception && r.exceptionDetails.exception.description) || r.exceptionDetails.text)); return r.result.value; };
  const out = []; const R = (n, ok, x) => { out.push((ok ? 'PASS ' : 'FAIL ') + n + (x !== undefined ? ' :: ' + JSON.stringify(x) : '')); };
  const login = async (u, p) => { const r = await fetch(BASE + 'api/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ user: u, pass: p }) }); let b = null; try { b = await r.json(); } catch (e) {} return { status: r.status, body: b }; };
  try {
    P('page loaded');
    P('login1'); const l0 = await login('gama', 'mm'); P('login1 done');
    R('gama default login asks for a new password', l0.status === 200 && l0.body.mustChangePass === true, { status: l0.status });
    P('ev-login'); await ev(`(function(){ var f=document.querySelector('#app form[data-form="login"]'); f.elements.user.value='gama'; f.elements.pass.value='mm'; FORMS.login(f); return 1; })()`); P('submit login');
    P('sleep'); await sleep(2500); P('wake');
    P('ev-forced'); const forced = await ev(`(function(){ return !!document.querySelector('#app form[data-form="pwForceSave"]'); })()`);
    R('forced password screen appears in the server UI', forced === true, { forced });
    P('ev-force-submit'); await ev(`(function(){ var f=document.querySelector('#app form[data-form="pwForceSave"]'); f.elements.p1.value='G1-pass'; f.elements.p2.value='G1-pass'; FORMS.pwForceSave(f); return 1; })()`);
    await sleep(3000);
    R('old password refused after the forced change', (await login('gama', 'mm')).status === 401, {});
    R('new password accepted', (await login('gama', 'G1-pass')).status === 200, {});
    P('forced change done');
    P('ev-dev'); const dev = await ev(`(function(){ S.route='dev'; render(); var p1=document.getElementById('gama-p1'), p2=document.getElementById('gama-p2'); if(!p1) return {err:'no fields'}; p1.value='G2-pass'; p2.value='G2-pass'; ACT.gamaSetPass(); return {started:true}; })()`);
    await sleep(4000);
    const t2 = await ev(`(function(){ var t=document.querySelector('.swal2-title'); return t? t.innerText : ''; })()`);
    R('developer page reports the change', dev && dev.started === true && /اتحفظت/.test(t2 || ''), { dev, toast: t2 });
    R('G1 refused on the server', (await login('gama', 'G1-pass')).status === 401, {});
    R('G2 accepted on the server', (await login('gama', 'G2-pass')).status === 200, {});
    P('dev page change done');
    await send('Page.captureScreenshot', { format: 'png' }).then(async r => { require('fs').writeFileSync('/downloads/srv108-dev.png', Buffer.from(r.data, 'base64')); }).catch(() => {});
    out.push('RESTART_NOW');
    console.log(out.join('\n'));
    c.kill(); process.exit(0);
  } catch (e) { console.log(out.join('\n')); console.log('ERR ' + e.message); c.kill(); process.exit(1); }
})();
