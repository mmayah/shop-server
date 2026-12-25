p='/workspace/shop-server/server.js'; s=open(p,encoding='utf-8').read()

# 1) crypto + tokens
s = s.replace("""const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');""",
"""const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');
const crypto = require('crypto');""", 1)

old = """  const clients = new Map();          // clientId -> last seen ms"""
new = """  const clients = new Map();          // clientId -> last seen ms
  /* ---------- مصادقة: توكن بعد الدخول، وكل حاجة تانية 401 ---------- */
  const tokensFile = path.join(dataDir, 'tokens.json');
  let tokens = {};
  try { if (fs.existsSync(tokensFile)) tokens = JSON.parse(fs.readFileSync(tokensFile, 'utf8')) || {}; } catch (e) { tokens = {}; }
  function saveTokens() { try { fs.writeFileSync(tokensFile, JSON.stringify(tokens)); } catch (e) {} }
  function newToken(user) {
    const t = crypto.randomBytes(24).toString('hex');
    tokens[t] = { user: String(user || ''), at: new Date().toISOString() };
    saveTokens();
    return t;
  }
  function tokenUser(req) {
    const h = String(req.headers['authorization'] || '');
    const m = /^Bearer\\s+([a-f0-9]{16,})$/i.exec(h.trim());
    if (!m) return '';
    const rec = tokens[m[1]];
    return rec ? String(rec.user || '') : '';
  }
  function b64buf(str) { return Buffer.from(String(str), 'base64'); }
  function pwCheck(pass, stored) {
    const v = String(stored == null ? '' : stored);
    if (v.indexOf('pbkdf2$') !== 0) return v === String(pass);   // كلمة سر قديمة نص صريح
    const parts = v.split('$');
    const iter = parseInt(parts[1], 10) || 120000;
    const salt = b64buf(parts[2]);
    const want = parts[3];
    const got = crypto.pbkdf2Sync(String(pass), salt, iter, 32, 'sha256').toString('base64');
    return got === want;
  }
  function findUser(name) {
    const dbs = (state.data && state.data.dbs) || {};
    const cur = (state.data && state.data.cur && dbs[state.data.cur]) ? dbs[state.data.cur] : dbs[Object.keys(dbs)[0]];
    const rows = (cur && cur.tables && cur.tables.signup) || [];
    const u = String(name || '').trim().toLowerCase();
    return rows.filter(function (r) { return String(r.user_name || '').trim().toLowerCase() === u; })[0] || null;
  }"""
assert old in s, 'clients anchor'
s = s.replace(old, new, 1)

# 2) CORS: نفس الأصل بس
s = s.replace("""    res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'Access-Control-Allow-Origin': '*' });""",
"""    res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });""", 1)

# 3) login endpoint + auth gate
old3 = """    if (u.pathname === '/' || u.pathname === '/shop.html' || u.pathname === '/index.html') return serveHtml(req, res);"""
new3 = """    if (u.pathname === '/' || u.pathname === '/shop.html' || u.pathname === '/index.html') return serveHtml(req, res);
    if (u.pathname === '/api/login' && req.method === 'POST') {
      return readBody(req, 1024 * 64).then(function (raw) {
        let body = {};
        try { body = JSON.parse(raw || '{}'); } catch (e) { return json(res, 400, { error: 'طلب غير صالح' }); }
        const row = findUser(body.user);
        if (!row) return json(res, 401, { error: 'اسم المستخدم أو كلمة السر غلط' });
        if (String(row.active) === '0') return json(res, 403, { error: 'المستخدم موقوف — كلّم المدير' });
        if (!pwCheck(body.pass, row.user_password)) return json(res, 401, { error: 'اسم المستخدم أو كلمة السر غلط' });
        const token = newToken(row.user_name);
        log('دخول: ' + row.user_name);
        return json(res, 200, { ok: true, token: token, user: String(row.user_name), version: state.version, data: state.data });
      }).catch(function () { json(res, 400, { error: 'طلب غير صالح' }); });
    }
    /* كل حاجة تحت /api محتاجة توكن (ما عدا الدخول) */
    if (u.pathname.indexOf('/api/') === 0 && !tokenUser(req)) {
      return json(res, 401, { error: 'محتاج تسجيل دخول' });
    }"""
assert old3 in s
s = s.replace(old3, new3, 1)

# 4) readBody with size limit param
s = s.replace("""  function readBody(req) {
    return new Promise(function (resolve, reject) {
      let buf = '';
      let size = 0;
      req.on('data', function (c) {
        size += c.length;
        if (size > 200 * 1024 * 1024) { reject(new Error('too large')); req.destroy(); return; }""",
"""  function readBody(req, limit) {
    const cap = limit || 64 * 1024 * 1024;
    return new Promise(function (resolve, reject) {
      let buf = '';
      let size = 0;
      req.on('data', function (c) {
        size += c.length;
        if (size > cap) { reject(new Error('too large')); req.destroy(); return; }""", 1)
open(p,'w',encoding='utf-8').write(s)
print('server auth + cors done')
