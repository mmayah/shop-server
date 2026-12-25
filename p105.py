# -*- coding: utf-8 -*-
p = 'server.js'
s = open(p, encoding='utf-8').read()

# ---- 1) tokens: hashed + expiry + revoke ----
old = """  function newToken(user) {
    const t = crypto.randomBytes(24).toString('hex');
    tokens[t] = { user: String(user || ''), at: new Date().toISOString() };
    saveTokens();
    return t;
  }"""
new = """  /* 1.0.5: التوكن بيتخزن hash (مش نص صريح)، وليه صلاحية، وبيتلغي من السيرفر عند الخروج */
  const TOKEN_TTL_MS = 12 * 60 * 60 * 1000;
  function hashTok(t) { return crypto.createHash('sha256').update(String(t)).digest('hex'); }
  function newToken(user, mustChange) {
    const t = crypto.randomBytes(24).toString('hex');
    tokens[hashTok(t)] = { user: String(user || ''), at: new Date().toISOString(), exp: Date.now() + TOKEN_TTL_MS, must: !!mustChange };
    saveTokens();
    return t;
  }
  function tokenRec(req) {
    const h = String(req.headers['authorization'] || '');
    const m = /^Bearer\\s+([a-f0-9]{16,})$/i.exec(h.trim());
    if (!m) return null;
    const key = hashTok(m[1]);
    const rec = tokens[key];
    if (!rec) return null;
    if (rec.exp && Date.now() > rec.exp) { delete tokens[key]; saveTokens(); return null; }
    return rec;
  }
  function dropToken(req) {
    const h = String(req.headers['authorization'] || '');
    const m = /^Bearer\\s+([a-f0-9]{16,})$/i.exec(h.trim());
    if (m) { delete tokens[hashTok(m[1])]; saveTokens(); }
  }"""
assert old in s, 'newToken'
s = s.replace(old, new, 1)

old = """  function tokenUser(req) {
    const h = String(req.headers['authorization'] || '');
    const m = /^Bearer\\s+([a-f0-9]{16,})$/i.exec(h.trim());
    if (!m) return '';
    const rec = tokens[m[1]];
    return rec ? String(rec.user || '') : '';
  }"""
new = """  function tokenUser(req) {
    const rec = tokenRec(req);
    return rec ? String(rec.user || '') : '';
  }"""
assert old in s, 'tokenUser'
s = s.replace(old, new, 1)

# ---- 2) pwHash + roles + login throttle state ----
old = """  function findUser(name) {"""
new = """  function pwHash(pass) {
    const salt = crypto.randomBytes(16);
    const bits = crypto.pbkdf2Sync(String(pass), salt, 120000, 32, 'sha256');
    return 'pbkdf2$120000$' + salt.toString('base64') + '$' + bits.toString('base64');
  }
  function curTables() {
    const dbs = (state.data && state.data.dbs) || {};
    const cur = (state.data && state.data.cur && dbs[state.data.cur]) ? dbs[state.data.cur] : dbs[Object.keys(dbs)[0]];
    return (cur && cur.tables) || {};
  }
  /* 1.0.5: الادوار بتتحقق على السيرفر — gama والمدير بس ياخدوا نسخة او يسترجعوا او يغيروا الاعدادات */
  function isAdminUser(name) {
    const n = String(name || '').toLowerCase();
    if (n === 'gama') return true;
    const rows = curTables().permissions || [];
    const r = rows.filter(function (x) { return String(x.name) === String(name); })[0];
    if (r) return String(r.admin) === '1';
    const sg = curTables().signup || [];
    return sg.length <= 1;
  }
  const loginFails = new Map();
  const LOCK_TRIES = 5, LOCK_MIN = 5;
  function findUser(name) {"""
assert old in s, 'findUser anchor'
s = s.replace(old, new, 1)

# ---- 3) hash plaintext seed passwords on first run ----
old = """  const clients = new Map();          // clientId -> last seen ms"""
new = """  /* 1.0.5: اي كلمة سر لسه نص صريح في البذرة (زي gama/mm) تتخزن مشفرة من اول تشغيل */
  try {
    const dbs0 = (state.data && state.data.dbs) || {};
    const cur0 = dbs0[state.data && state.data.cur] || dbs0[Object.keys(dbs0)[0]];
    const sg0 = (cur0 && cur0.tables && cur0.tables.signup) || [];
    let dirty = false;
    sg0.forEach(function (r) {
      const v = String(r.user_password == null ? '' : r.user_password);
      if (v && v.indexOf('pbkdf2$') !== 0) { r.user_password = pwHash(v); dirty = true; }
    });
    if (dirty) { try { fs.writeFileSync(dataFile, JSON.stringify(state)); log('كلمات السر اتخزنت مشفرة'); } catch (e) {} }
  } catch (e) {}

  const clients = new Map();          // clientId -> last seen ms"""
assert old in s, 'clients anchor'
s = s.replace(old, new, 1)

open(p, 'w', encoding='utf-8').write(s)
print('part 1 ok')
