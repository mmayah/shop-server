// 1.0.7: إعادة تعيين كلمة سر gama من نافذة السيرفر فقط (مفيش مسار HTTP)
const fs = require('fs');
const { createShopServer } = require('/workspace/shop-server/server.js');
const DATA = '/tmp/sd107';
const out = [];
const R = (n, c, x) => out.push((c ? 'PASS ' : 'FAIL ') + n + (x !== undefined ? ' :: ' + JSON.stringify(x) : ''));
(async () => {
  try { fs.rmSync(DATA, { recursive: true, force: true }); } catch (e) {}
  const s = createShopServer({ dataDir: DATA, htmlPath: '/workspace/shop-server/docs/shop.html', version: '1.0.7', backupDir: DATA + '/backups' });
  const r = await s.listen(8095);
  const B = 'http://127.0.0.1:' + r.port;
  const j = async (p, o) => { const res = await fetch(B + p, o || {}); let b = null; try { b = await res.json(); } catch (e) {} return { status: res.status, body: b }; };
  const login = (u, p) => j('/api/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ user: u, pass: p }) });

  // 1) إعادة التعيين من الدالة الداخلية (اللي نافذة السيرفر بتنادي عليها)
  const reset = s.resetDevPassword();
  R('resetDevPassword returns a new password once', reset && reset.ok === true && /^gama-[0-9a-f]{12}$/.test(reset.password), { user: reset.user, len: (reset.password || '').length });

  // 2) كلمة السر الجديدة بتدخل
  const l1 = await login('gama', reset.password);
  R('the new password logs in', l1.status === 200 && !!l1.body.token, { status: l1.status, mustChange: l1.body && l1.body.mustChangePass });

  // 3) القديمة (mm) مابقتش تدخل
  const l0 = await login('gama', 'mm');
  R('the old default password no longer works', l0.status === 401, { status: l0.status });

  // 4) مفيش أي مسار HTTP بيعمل إعادة تعيين
  const paths = ['/api/reset', '/api/reset-password', '/api/dev-reset', '/api/password-reset', '/api/resetDev', '/api/gama-reset'];
  const tried = [];
  for (const p of paths) {
    const res = await fetch(B + p, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' });
    tried.push([p, res.status]);
  }
  const anyOk = tried.some(x => x[1] === 200);
  R('no HTTP endpoint resets the developer password', anyOk === false, { tried });
  // ولا من جوه الشبكة بتوكن مدير
  const tok = (await login('gama', reset.password)).body.token;
  const withTok = await fetch(B + '/api/reset', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + tok }, body: '{}' });
  R('even an admin token cannot reach a reset endpoint', withTok.status === 404 || withTok.status === 403, { status: withTok.status });

  // 5) التوكن القديم بعد إعادة التعيين لسه شغال (مش بنطرد حد) لكن كلمة السر اتغيرت
  const st = await j('/api/state', { headers: { Authorization: 'Bearer ' + tok } });
  R('server still serves state after the reset', st.status === 200 && !!st.body.data, { status: st.status });

  console.log(out.join('\n'));
  s.close();
  process.exit(out.some(l => l.startsWith('FAIL')) ? 1 : 0);
})();
