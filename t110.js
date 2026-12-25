// 1.0.9 proof — server edition: password matrix on the screen
const { spawn } = require('child_process');
const PORT = 9449; const BASE = 'http://127.0.0.1:8090/';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const P = s => console.log('.. ' + s);
const prompts = ['G1-pass', 'G1-pass'];
const STUB = require('fs').readFileSync('/workspace/shop-server/stub.js', 'utf8');
const out = []; const R = (n, ok, x) => out.push((ok ? 'PASS ' : 'FAIL ') + n + (x !== undefined ? ' :: ' + JSON.stringify(x) : ''));
const login = async (u, p) => { const r = await fetch(BASE + 'api/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ user: u, pass: p }) }); let b = null; try { b = await r.json(); } catch (e) {} return { status: r.status, body: b }; };
(async () => {
  const c = spawn('google-chrome', ['--headless=new', '--no-sandbox', '--disable-gpu', '--remote-debugging-port=' + PORT, '--user-data-dir=/tmp/cdp110-' + Date.now(), '--window-size=1400,950', 'about:blank'], { stdio: 'ignore' });
  let ws; for (let i = 0; i < 40; i++) { await sleep(250); try { const l = await (await fetch('http://127.0.0.1:' + PORT + '/json/list')).json(); const p = l.find(t => t.type === 'page'); if (p) { ws = p.webSocketDebuggerUrl; break; } } catch (e) {} }
  const sock = new WebSocket(ws); let id = 0; const pend = new Map();
  await new Promise((res, rej) => { sock.onopen = res; sock.onerror = rej; setTimeout(rej, 8000); });
  const send = (m, p) => new Promise((res, rej) => { const i = ++id; pend.set(i, { res, rej }); sock.send(JSON.stringify({ id: i, method: m, params: p || {} })); });
  sock.onmessage = m => { const o = JSON.parse(m.data);
    if (o.method === 'Page.javascriptDialogOpening') { const t = prompts.shift() || ''; sock.send(JSON.stringify({ id: ++id, method: 'Page.handleJavaScriptDialog', params: { accept: true, promptText: t } })); return; }
    if (o.id && pend.has(o.id)) { const { res, rej } = pend.get(o.id); pend.delete(o.id); o.error ? rej(new Error(JSON.stringify(o.error))) : res(o.result); } };
  await send('Page.enable'); await send('Runtime.enable');
  await send('Page.addScriptToEvaluateOnNewDocument', { source: STUB });
  const ev = async e => { const r = await send('Runtime.evaluate', { expression: e, returnByValue: true, awaitPromise: false }); if (r.exceptionDetails) throw new Error(JSON.stringify((r.exceptionDetails.exception && r.exceptionDetails.exception.description) || r.exceptionDetails.text)); return r.result.value; };
  const shot = async f => { const r = await send('Page.captureScreenshot', { format: 'png' }); require('fs').writeFileSync(f, Buffer.from(r.data, 'base64')); };
  const toastText = async () => { for (let i = 0; i < 12; i++) { await sleep(300); const t = await ev(`(function(){ var x=document.querySelector('.swal2-container'); return x? x.innerText.replace(/\\s+/g,' ').trim() : ''; })()`); if (t) return t; } return ''; };
  const goLogin = async () => { await ev(`(function(){ try{ ACT.logout(); }catch(e){} localStorage.clear(); return 1; })()`); await sleep(800); await send('Page.navigate', { url: BASE }); await sleep(3500); };
  const doLogin = async (u, p, wait) => { await ev(`(function(){ var f=document.querySelector('#app form[data-form="login"]'); if(!f) return 0; f.elements.user.value='${u}'; f.elements.pass.value='${p}'; FORMS.login(f); return 1; })()`); await sleep(wait === undefined ? 4500 : wait); };
  try {
    await send('Page.navigate', { url: BASE }); await sleep(3500);
    P('gama first login');
    await doLogin('gama', 'mm');
    R('gama entered after the forced change', (await ev(`currentUserName()`)) !== '', {});
    // مدير ينشئ كاشير من شاشة المستخدمين
    P('create cashier');
    await ev(`(function(){ S.route='users'; render(); ACT.userAdd(); return 1; })()`); await sleep(800);
    await ev(`(function(){ document.getElementById('u-name').value='cashier1'; document.getElementById('u-pass').value='c101'; document.getElementById('u-show').value='كاشير تجريبي'; document.getElementById('u-role').value='cashier'; ACT.userSave(); return 1; })()`);
    await sleep(2000);
    const created = await ev(`(T('signup')||[]).some(function(x){ return String(x.user_name)==='cashier1'; })`);
    R('manager created the cashier from the users screen', created === true, { created });
    // الكاشير يدخل ويغيّر كلمته بنفسه
    P('cashier self change');
    await goLogin();
    await doLogin('cashier1', 'c101');
    R('cashier entered with c101', String(await ev(`(S.user&&S.user.username)||''`)).toLowerCase() === 'cashier1', {});
    await ev(`(function(){ ACT.myPass(); return 1; })()`); await sleep(700);
    await ev(`(function(){ document.getElementById('mp-old').value='c101'; document.getElementById('mp-p1').value='c102'; document.getElementById('mp-p2').value='c102'; ACT.myPassSave(); return 1; })()`);
    const t1 = await toastText();
    R('the cashier changed his own password from the program', /تم تغيير كلمة السر/.test(t1), { toast: t1 });
    R('on the server the old password c101 is refused right away', (await login('cashier1', 'c101')).status === 401, {});
    R('the new password c102 works right away', (await login('cashier1', 'c102')).status === 200, {});
    await sleep(4000);
    R('the token did not drop after the change (still inside the program)', String(await ev(`(S.user&&S.user.username)||''`)).toLowerCase() === 'cashier1', {});
    // خطأ الدخول
    P('login error text');
    await goLogin();
    await doLogin('cashier1', 'wrongpass', 400);
    const errTxt = await toastText();
    R('wrong password shows the same error text on the login screen', /اسم المستخدم أو كلمة السر غلط — باقي/.test(errTxt), { toast: errTxt });
    require('fs').writeFileSync('/tmp/srv-login-err.txt', JSON.stringify({ toast: errTxt }));
    await shot('/downloads/srv110-loginerr.png');
    // المدير يغيّر كلمة سر الكاشير من شاشة المستخدمين
    P('manager changes cashier password');
    await goLogin();
    await doLogin('gama', 'G1-pass');
    await ev(`(function(){ S.route='users'; render(); return 1; })()`); await sleep(600);
    const uidc = await ev(`(function(){ var u=(T('signup')||[]).filter(function(x){return String(x.user_name)==='cashier1';})[0]; return u? u.id : ''; })()`);
    await ev(`(function(){ ACT.userPass({id:'${uidc}'}); return 1; })()`); await sleep(700);
    await ev(`(function(){ document.getElementById('np-pass').value='c103'; ACT.userPassSave({id:'${uidc}'}); return 1; })()`);
    const t2 = await toastText();
    R('manager set the cashier password from the users screen', /تم تغيير كلمة السر/.test(t2), { toast: t2 });
    R('cashier logs in with the manager-set password c103', (await login('cashier1', 'c103')).status === 200, {});
    // gama يغيّر كلمته بنفسه
    P('gama self change');
    await ev(`(function(){ ACT.myPass(); return 1; })()`); await sleep(700);
    await ev(`(function(){ document.getElementById('mp-old').value='G1-pass'; document.getElementById('mp-p1').value='G2-pass'; document.getElementById('mp-p2').value='G2-pass'; ACT.myPassSave(); return 1; })()`);
    const t3 = await toastText();
    R('gama changed his own password', /تم تغيير كلمة السر/.test(t3), { toast: t3 });
    R('old gama password G1 refused', (await login('gama', 'G1-pass')).status === 401, {});
    R('new gama password G2 works', (await login('gama', 'G2-pass')).status === 200, {});
    // رسالة القفل
    P('lock message');
    for (let i = 0; i < 4; i++) await login('cashier1', 'bad' + i);
    await goLogin();
    await doLogin('cashier1', 'bad-last', 400);
    const lockTxt = await toastText();
    require('fs').writeFileSync('/tmp/srv-login-lock.txt', JSON.stringify({ toast: lockTxt }));
    R('lock message is the same text as the device edition', /تم قفل الدخول 5 دقايق بعد 5 محاولات غلط/.test(lockTxt), { toast: lockTxt });
    await shot('/downloads/srv110-lock.png');
    console.log(out.join('\n'));
    c.kill(); process.exit(0);
  } catch (e) { console.log(out.join('\n')); console.log('ERR ' + e.message); c.kill(); process.exit(1); }
})();
