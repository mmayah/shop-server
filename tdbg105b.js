const { spawn } = require('child_process');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const BASE = process.env.SRV_BASE || 'http://127.0.0.1:8090/';
(async () => {
  const l = await (await fetch(BASE + 'api/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ user: 'gama', pass: 'mm' }) })).json();
  if (l.mustChangePass) {
    await fetch(BASE + 'api/password', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + l.token }, body: JSON.stringify({ pass: 'gama-105' }) });
  }
  const c = spawn('google-chrome', ['--headless=new', '--no-sandbox', '--disable-gpu', '--remote-debugging-port=9431', '--user-data-dir=/tmp/cdp-d2' + Date.now(), '--window-size=1400,900', 'about:blank'], { stdio: 'ignore' });
  let ws;
  for (let i = 0; i < 40; i++) { await sleep(250); try { const ls = await (await fetch('http://127.0.0.1:9431/json/list')).json(); const p = ls.find(t => t.type === 'page'); if (p) { ws = p.webSocketDebuggerUrl; break; } } catch (e) {} }
  const sock = new WebSocket(ws); let id = 0; const pend = new Map();
  await new Promise(r => sock.onopen = r);
  sock.onmessage = m => { const o = JSON.parse(m.data); if (o.id && pend.has(o.id)) { const { res } = pend.get(o.id); pend.delete(o.id); res(o.result); } };
  const send = (m, p) => new Promise(res => { const i = ++id; pend.set(i, { res }); sock.send(JSON.stringify({ id: i, method: m, params: p || {} })); });
  await send('Page.enable'); await send('Runtime.enable');
  await send('Page.navigate', { url: BASE }); await sleep(3500);
  const ev = async e => { const r = await send('Runtime.evaluate', { expression: e, returnByValue: true, awaitPromise: true }); return r.result ? r.result.value : r; };
  await ev("(function(){ window.__f=[]; var of=window.fetch; window.fetch=function(u,o){ return of(u,o).then(function(r){ var e=o&&o.body?String(o.body).slice(0,0):''; window.__f.push([String(u).replace(location.origin,''), r.status]); return r; }); }; return 1; })()");
  await ev("(function(){ var f=document.querySelector('#app form[data-form=login]'); f.elements.user.value='gama'; f.elements.pass.value='gama-105'; FORMS.login(f); return 1; })()");
  await sleep(3000);
  console.log('after login', JSON.stringify(await ev("(function(){ return { f: window.__f, ver: SRV.ver, token: !!SRV.token }; })()")));
  await ev("(function(){ window.__f=[]; T('item').push(row('item',{id:'dbg-1', name:'صنف ديبج', code:'DBG', count:'5', itemCost:'1', itemSellPrice:'2'})); save(); return 1; })()");
  await sleep(3000);
  console.log('after save', JSON.stringify(await ev("(function(){ return { f: window.__f, items: (T('item')||[]).length, ver: SRV.ver }; })()")));
  c.kill(); process.exit(0);
})();
