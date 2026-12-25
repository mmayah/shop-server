const { spawn } = require('child_process');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const BASE = process.env.SRV_BASE || 'http://127.0.0.1:8090/';
(async () => {
  // change gama password first (API)
  const l = await (await fetch(BASE + 'api/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ user: 'gama', pass: 'mm' }) })).json();
  if (l.mustChangePass) {
    await fetch(BASE + 'api/password', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + l.token }, body: JSON.stringify({ pass: 'gama-105' }) });
  }
  const c = spawn('google-chrome', ['--headless=new', '--no-sandbox', '--disable-gpu', '--remote-debugging-port=9430', '--user-data-dir=/tmp/cdp-dbg' + Date.now(), '--window-size=1400,900', 'about:blank'], { stdio: 'ignore' });
  let ws;
  for (let i = 0; i < 40; i++) { await sleep(250); try { const ls = await (await fetch('http://127.0.0.1:9430/json/list')).json(); const p = ls.find(t => t.type === 'page'); if (p) { ws = p.webSocketDebuggerUrl; break; } } catch (e) {} }
  const sock = new WebSocket(ws); let id = 0; const pend = new Map(); const errs = [];
  await new Promise(r => sock.onopen = r);
  sock.onmessage = m => { const o = JSON.parse(m.data); if (o.id && pend.has(o.id)) { const { res } = pend.get(o.id); pend.delete(o.id); res(o.result); } else if (o.method === 'Runtime.exceptionThrown') errs.push(JSON.stringify(o.params.exceptionDetails.exception && o.params.exceptionDetails.exception.description || o.params.exceptionDetails.text)); };
  const send = (m, p) => new Promise(res => { const i = ++id; pend.set(i, { res }); sock.send(JSON.stringify({ id: i, method: m, params: p || {} })); });
  await send('Page.enable'); await send('Runtime.enable');
  await send('Page.navigate', { url: BASE }); await sleep(4000);
  const ev = async e => { const r = await send('Runtime.evaluate', { expression: e, returnByValue: true, awaitPromise: true }); return r.result ? r.result.value : r; };
  console.log('before', JSON.stringify(await ev("(function(){return {srvOn: typeof SRV!=='undefined'&&SRV.on, base: (typeof SRV!=='undefined')?SRV.base:'', hasForm: !!document.querySelector('#app form[data-form=login]')};})()")));
  const res = await ev("(function(){ var f=document.querySelector('#app form[data-form=login]'); f.elements.user.value='gama'; f.elements.pass.value='gama-105'; try { var p=FORMS.login(f); return {ok:true, isPromise: !!(p&&p.then)}; } catch(e){ return {err:e.message}; } })()");
  console.log('submit', JSON.stringify(res));
  await sleep(3000);
  console.log('after', JSON.stringify(await ev("(function(){ var t=document.querySelector('.swal2-title'); return { user: (typeof S!=='undefined'&&S.user)?S.user.username:null, token: (typeof SRV!=='undefined')?!!SRV.token:false, toast: t?t.innerText:'', route: (typeof S!=='undefined')?S.route:'' }; })()")));
  console.log('errs', JSON.stringify(errs));
  c.kill(); process.exit(0);
})();
