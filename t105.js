// 1.0.5 security proof (API level): roles, login throttle, gama default password, status, tokens, backup ms
const fs = require('fs');
const BASE = process.env.SRV_BASE || 'http://127.0.0.1:8090';
const DATA = process.env.SRV_DATA || '/tmp/sd105';
const out = [];
const R = (n, c, x) => out.push((c ? 'PASS ' : 'FAIL ') + n + (x !== undefined ? ' :: ' + JSON.stringify(x) : ''));
const j = async (path, opt) => {
  const r = await fetch(BASE + path, opt || {});
  let b = null; try { b = await r.json(); } catch (e) {}
  return { status: r.status, body: b };
};
const login = (u, p) => j('/api/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ user: u, pass: p }) });
const H = t => ({ 'Content-Type': 'application/json', Authorization: 'Bearer ' + t });

(async () => {
  // 5) /api/status public: only ok/version/app_version
  const st = await j('/api/status');
  const keys = Object.keys(st.body || {}).sort().join(',');
  R('public /api/status has no backups/events/addresses', st.status === 200 && !/backups|events|addresses/.test(keys), { keys });

  // 4) gama default password is forced to change
  const g0 = await login('gama', 'mm');
  R('gama default login flags mustChangePass and returns no data', g0.status === 200 && g0.body.mustChangePass === true && g0.body.data === null, { status: g0.status, must: g0.body && g0.body.mustChangePass, data: g0.body && g0.body.data });
  const gt = g0.body.token;
  const blocked = await j('/api/state', { headers: H(gt) });
  R('restricted token is blocked on /api/state (403 mustChangePass)', blocked.status === 403 && blocked.body.mustChangePass === true, blocked);
  const chg = await j('/api/password', { method: 'POST', headers: H(gt), body: JSON.stringify({ pass: 'gama-105' }) });
  R('password change returns a fresh token', chg.status === 200 && !!chg.body.token, { status: chg.status, ver: chg.body && chg.body.version });
  const adminTok = chg.body.token;
  const after = await j('/api/state', { headers: H(adminTok) });
  R('new token works on /api/state', after.status === 200 && !!after.body.data, { status: after.status });
  const oldTok = await j('/api/state', { headers: H(gt) });
  R('the old restricted token was revoked', oldTok.status === 401, { status: oldTok.status });

  // tokens.json: hashed, no plaintext token
  let tokFile = '';
  try { tokFile = fs.readFileSync(DATA + '/tokens.json', 'utf8'); } catch (e) {}
  R('tokens.json stores hashes only (no 48-char hex token)', tokFile.length > 0 && tokFile.indexOf(adminTok) < 0 && /[a-f0-9]{64}/.test(tokFile), { bytes: tokFile.length });

  // 1) roles: create a cashier row in the state, log in as him
  const st1 = await j('/api/state', { headers: H(adminTok) });
  const data = st1.body.data;
  const key = data.cur || Object.keys(data.dbs)[0];
  const t = data.dbs[key].tables;
  t.signup = t.signup || [];
  if (!t.signup.filter(x => String(x.user_name) === 'cashier105').length) {
    t.signup.push({ id: 'u-c105', user_name: 'cashier105', user_password: 'c105pass', active: '1' });
  }
  t.permissions = t.permissions || [];
  if (!t.permissions.filter(x => String(x.name) === 'cashier105').length) {
    t.permissions.push({ name: 'cashier105', admin: '0', make_order: '1', addItem: '0' });
  }
  const saved = await j('/api/state', { method: 'POST', headers: H(adminTok), body: JSON.stringify({ version: st1.body.version, data }) });
  R('admin can add a cashier user', saved.status === 200, saved.body);
  const cl = await login('cashier105', 'c105pass');
  R('cashier logs in', cl.status === 200 && !!cl.body.token && !cl.body.mustChangePass, { status: cl.status });
  const cashTok = cl.body.token;
  const b1 = await j('/api/backup', { method: 'POST', headers: H(cashTok), body: '{}' });
  R('cashier gets 403 on POST /api/backup', b1.status === 403, b1);
  const b2 = await j('/api/backups', { headers: H(cashTok) });
  R('cashier gets 403 on GET /api/backups', b2.status === 403, b2);
  const b3 = await j('/api/restore', { method: 'POST', headers: H(cashTok), body: JSON.stringify({ name: 'x.json' }) });
  R('cashier gets 403 on POST /api/restore', b3.status === 403, b3);
  const stC = await j('/api/state', { headers: H(cashTok) });
  const dC = stC.body.data; const kC = dC.cur || Object.keys(dC.dbs)[0];
  const dC2 = JSON.parse(JSON.stringify(dC));
  dC2.dbs[kC].tables.info = [{ id: '1', name: 'اسم متغيّر من الكاشير' }];
  const s1 = await j('/api/state', { method: 'POST', headers: H(cashTok), body: JSON.stringify({ version: stC.body.version, data: dC2 }) });
  R('cashier cannot change settings tables (403)', s1.status === 403, s1);
  // cashier CAN save a sale (adds a row to daily_sales)
  const dC3 = JSON.parse(JSON.stringify(dC));
  dC3.dbs[kC].tables.daily_sales = dC3.dbs[kC].tables.daily_sales || [];
  dC3.dbs[kC].tables.daily_sales.push({ id: 'ds-c105', invoice: 'C105', date: '2026-12-25', total: '10', count: '1', item_name: 'صنف كاشير' });
  const s2 = await j('/api/state', { method: 'POST', headers: H(cashTok), body: JSON.stringify({ version: stC.body.version, data: dC3 }) });
  R('cashier can still save a sale', s2.status === 200, s2.body);

  // 7) backup name has milliseconds
  const bk = await j('/api/backup', { method: 'POST', headers: H(adminTok), body: '{}' });
  const nm = (bk.body && bk.body.name) || '';
  R('backup file name has milliseconds', /\d{2}-\d{2}\.\d{3}\.json$/.test(nm), { name: nm, bytes: bk.body && bk.body.bytes });

  // 5) logout revokes on the server
  const lo = await j('/api/logout', { method: 'POST', headers: H(cashTok), body: '{}' });
  const afterLo = await j('/api/state', { headers: H(cashTok) });
  R('logout revokes the token server-side', lo.status === 200 && afterLo.status === 401, { logout: lo.status, after: afterLo.status });

  // 2) login throttle: 5 wrong -> lock 429, correct password also locked
  let last = null;
  for (let i = 0; i < 5; i++) last = await login('cashier105', 'wrong' + i);
  const locked = await login('cashier105', 'c105pass');
  R('after 5 wrong tries the account is locked (429) even with the right password', locked.status === 429 && locked.body.locked === true, { lastWrong: last.status, locked: locked.status, minutes: locked.body && locked.body.minutes });

  console.log(out.join('\n'));
  process.exit(out.some(l => l.startsWith('FAIL')) ? 1 : 0);
})();
