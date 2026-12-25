// 1.0.9: صفحة «السيرفر» جوه البرنامج — التبويب للمدير/المطور على جهاز السيرفر بس
const { spawn } = require('child_process');
const PORT = 9443;
const BASE = 'http://127.0.0.1:8090/';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const P = s => console.log('.. ' + s);
const prompts = ['G1-pass', 'G1-pass'];
const STUB = require('fs').readFileSync('/workspace/shop-server/stub.js','utf8'); const _UNUSED = `
window.__SRVSTUB = true;
window.shopServer = {
  status: function(){ return Promise.resolve({
    version: '1.0.9', port: 8090, addresses: ['192.168.1.10','10.0.0.5'], url: 'http://192.168.1.10:8090',
    dataVersion: 41, savedAt: '2026-12-25T17:20:00.000Z', clients: 3,
    backupDir: 'C:\\\\Users\\\\Shop\\\\Documents\\\\GAMA-SOLUTIONS-Backups', dataFile: 'C:\\\\Users\\\\Shop\\\\AppData\\\\Local\\\\GAMA-SOLUTIONS-Server\\\\data\\\\shop-data.json',
    backups: [
      { name: 'GAMA-SOLUTIONS-2026-12-25-19-00-00.json', modified: Date.now()-3600000, bytes: 204800 },
      { name: 'GAMA-SOLUTIONS-2026-12-25-18-00-00.json', modified: Date.now()-7200000, bytes: 202752 }
    ] }); },
  autostart: function(){ return Promise.resolve({ ok: true, on: true }); },
  setAutostart: function(on){ window.__auto = on; return Promise.resolve({ ok: true, on: !!on }); },
  backupNow: function(){ window.__bk = (window.__bk||0)+1; return Promise.resolve({ ok: true, name: 'GAMA-SOLUTIONS-NOW.json' }); },
  pickDir: function(){ return Promise.resolve({ ok: false, cancelled: true }); },
  restore: function(n){ window.__restored = n; return Promise.resolve({ ok: true, version: 99 }); },
  openData: function(){ window.__opened = true; return { ok: true }; },
  firewall: function(){ return Promise.resolve({ ok: true, note: 'تم السماح' }); },
  resetDevPassword: function(){ return Promise.resolve({ ok: true, password: 'K9-TEST-1234' }); },
  checkUpdate: function(){ return Promise.resolve({ ok: true, current: '1.0.9', latest: '1.0.9', newer: false }); },
  runUpdate: function(){ return Promise.resolve({ ok: true }); }
};
`;
(async () => {
  const c = spawn('google-chrome', ['--headless=new', '--no-sandbox', '--disable-gpu', '--remote-debugging-port=' + PORT, '--user-data-dir=/tmp/cdp109-' + Date.now(), '--window-size=1400,950', 'about:blank'], { stdio: 'ignore' });
  let ws;
  for (let i = 0; i < 40; i++) { await sleep(250); try { const l = await (await fetch('http://127.0.0.1:' + PORT + '/json/list')).json(); const p = l.find(t => t.type === 'page'); if (p) { ws = p.webSocketDebuggerUrl; break; } } catch (e) {} }
  const sock = new WebSocket(ws); let id = 0; const pend = new Map();
  await new Promise((res, rej) => { sock.onopen = res; sock.onerror = rej; setTimeout(rej, 8000); });
  const send = (m, p) => new Promise((res, rej) => { const i = ++id; pend.set(i, { res, rej }); sock.send(JSON.stringify({ id: i, method: m, params: p || {} })); });
  sock.onmessage = m => { const o = JSON.parse(m.data);
    if (o.method === 'Page.javascriptDialogOpening') { const t = prompts.shift() || ''; sock.send(JSON.stringify({ id: ++id, method: 'Page.handleJavaScriptDialog', params: { accept: true, promptText: t } })); return; }
    if (o.id && pend.has(o.id)) { const { res, rej } = pend.get(o.id); pend.delete(o.id); o.error ? rej(new Error(JSON.stringify(o.error))) : res(o.result); } };
  await send('Page.enable'); await send('Runtime.enable');
  const ev = async e => { const r = await send('Runtime.evaluate', { expression: e, returnByValue: true, awaitPromise: false }); if (r.exceptionDetails) throw new Error(JSON.stringify((r.exceptionDetails.exception && r.exceptionDetails.exception.description) || r.exceptionDetails.text)); return r.result.value; };
  const out = []; const R = (n, ok, x) => out.push((ok ? 'PASS ' : 'FAIL ') + n + (x !== undefined ? ' :: ' + JSON.stringify(x) : ''));
  const shot = async f => { const r = await send('Page.captureScreenshot', { format: 'png' }); require('fs').writeFileSync(f, Buffer.from(r.data, 'base64')); };
  try {
    P('phase A');
    // (أ) من غير الجسر (زي المتصفح على جهاز تاني): التبويب مش موجود
    await send('Page.navigate', { url: BASE }); await sleep(3500);
    await ev(`(function(){ var f=document.querySelector('#app form[data-form="login"]'); f.elements.user.value='gama'; f.elements.pass.value='mm'; FORMS.login(f); return 1; })()`);
    await sleep(5000);
    const a = await ev(`(function(){ return { srv: !!window.shopServer, ok: (typeof srvPageOK==='function')? srvPageOK() : 'nofn', tabs: Array.from(document.querySelectorAll('.awgt')).map(function(x){return x.textContent.trim();}) }; })()`);
    R('on a browser device the server page is unavailable', a.srv === false && a.ok === false, { srv: a.srv, ok: a.ok });
    R('no «السيرفر» tab without the bridge', (a.tabs || []).join('|').indexOf('السيرفر') < 0, { tabs: a.tabs });
    P('phase B');
    // (ب) مع الجسر (نافذة السيرفر) — المدير gama
    await ev('(function(){ try{ localStorage.clear(); }catch(e){} return 1; })()');
    await send('Page.addScriptToEvaluateOnNewDocument', { source: STUB });
    await send('Page.navigate', { url: BASE }); await sleep(3500);
    await ev(`(function(){ var f=document.querySelector('#app form[data-form="login"]'); f.elements.user.value='gama'; f.elements.pass.value='G1-pass'; FORMS.login(f); return 1; })()`);
    await sleep(5000);
    const b = await ev(`(function(){ return { srv: !!window.shopServer, ok: srvPageOK(), tabs: Array.from(document.querySelectorAll('.awgt')).map(function(x){return x.textContent.trim();}) }; })()`);
    R('on the server window the page is available for the manager', b.srv === true && b.ok === true, { ok: b.ok });
    R('«السيرفر» tab shows in the top bar', (b.tabs || []).join('|').indexOf('السيرفر') >= 0, { tabs: b.tabs });
    P('phase C');
    // فتح الصفحة
    await ev(`(function(){ S.route='srvpage'; render(); return 1; })()`); await sleep(2500);
    const pg = await ev(`(function(){
      var main = document.getElementById('main');
      var t = main ? main.innerText : '';
      return { route: S.route, url: (main.querySelector('div[style*="ltr"]')||{}).innerText || '',
        hasClients: /الأجهزة المتصلة/.test(t), hasBackup: /نسخة احتياطية الآن/.test(t),
        hasReset: /إعادة تعيين كلمة سر المطور/.test(t), hasAuto: /التشغيل مع ويندوز/.test(t),
        hasFirewall: /الفايروول/.test(t), hasUpdate: /تحقق من تحديث/.test(t),
        rows: Array.from(main.querySelectorAll('table tbody tr')).length };
    })()`);
    R('the server page opens inside the program', pg.route === 'srvpage', { route: pg.route });
    R('the address the devices type is shown', String(pg.url).indexOf('192.168.1.10:8090') >= 0, { url: pg.url });
    R('connected devices and backup controls are on the page', pg.hasClients && pg.hasBackup && pg.rows >= 2, { pg });
    R('reset developer password + run with Windows + firewall + update are on the page', pg.hasReset && pg.hasAuto && pg.hasFirewall && pg.hasUpdate, { pg });
    await shot('/downloads/srv109-page.png');
    P('phase D');
    // الأزرار
    const act = await ev(`(function(){
      ACT.srvBackupNow(); return 1;
    })()`); await sleep(1500);
    const bk = await ev(`(function(){ return { n: window.__bk||0, toast: (document.querySelector('.swal2-container')||{}).innerText||'' }; })()`);
    R('«نسخة احتياطية الآن» calls the server', bk.n === 1, bk);
    await ev(`(function(){ ACT.srvResetDev(); return 1; })()`); await sleep(1200);
    const cf = await ev(`(function(){ var b=document.querySelector('.swal2-confirm'); if(b){ b.click(); return true; } return false; })()`);
    await sleep(1500);
    const rp = await ev(`(function(){ var r=document.getElementById('modal-root'); return r? r.innerText : ''; })()`);
    R('reset developer password asks first, then shows the new password once', cf === true && String(rp).indexOf('K9-TEST-1234') >= 0, { cf, rp: String(rp).slice(0, 80) });
    await shot('/downloads/srv109-reset.png');
    P('phase E');
    // الكاشير: مفيش تبويب ولا صفحة
    await ev(`(function(){ try { closeModal(); } catch(e){} window.__u = S.user; S.user = { username: 'cashier9', perms: {} }; return 1; })()`);
    const ok1 = await ev(`srvPageOK()`);
    await ev(`(function(){ S.route='pos'; render(); return 1; })()`);
    await sleep(1200);
    const tabsC = await ev(`Array.from(document.querySelectorAll('.awgt')).map(function(x){return x.textContent.trim();}).join('|')`);
    await ev(`(function(){ S.user = window.__u; render(); return 1; })()`);
    const cash = { ok1: ok1, tab: String(tabsC).indexOf('السيرفر') >= 0, tabs: tabsC };
    R('a cashier does not see the server page', cash.ok1 === false && cash.tab === false, cash);
    console.log(out.join('\n'));
    c.kill(); process.exit(0);
  } catch (e) { console.log(out.join('\n')); console.log('ERR ' + e.message); c.kill(); process.exit(1); }
})();
