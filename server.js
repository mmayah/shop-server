/* GAMA SOLUTIONS — سيرفر المحل (أكثر من جهاز على نفس الشبكة)
   ملف بيانات واحد + رقم نسخة، وحفظ بتفاؤل (لو حد حفظ قبلك، السيرفر بيرفض ويبعت الحالة الجديدة). */
const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');
const crypto = require('crypto');

const DEFAULTS = { port: 8090, portTries: 12 };

function ensureDir(p) { try { fs.mkdirSync(p, { recursive: true }); } catch (e) {} }

function createShopServer(opts) {
  opts = opts || {};
  const dataDir = opts.dataDir || path.join(os.homedir(), 'GAMA-SOLUTIONS-Server', 'data');
  const htmlPath = opts.htmlPath || path.join(__dirname, 'app', 'shop.html');
  const dataFile = path.join(dataDir, 'shop-data.json');
  const appVersion = String(opts.version || '1.0.0');
  ensureDir(dataDir);

  let state = { version: 0, saved_at: '', data: null };
  try {
    if (fs.existsSync(dataFile)) state = JSON.parse(fs.readFileSync(dataFile, 'utf8'));
  } catch (e) { /* ملف تالف: نبدأ جديد ونحتفظ بالأصل */ }

  /* أول تشغيل: نهيّئ البيانات من بذرة البرنامج نفسه (فيها المدير gama) */
  if (!state.data) {
    try {
      const html = fs.readFileSync(htmlPath, 'utf8');
      const m = /window\.__SEED__\s*=\s*(\{[\s\S]*?\});?\s*<\/script>/.exec(html);
      if (m) {
        const seed = JSON.parse(m[1]);
        const key = 'main';
        state = { version: 1, saved_at: new Date().toISOString(),
                  data: { dbs: {}, cur: key, loginRequired: true } };
        state.data.dbs[key] = { name: seed.name || 'محل جديد', tables: seed.tables || {}, schemas: seed.schemas || {}, demo: !!seed.demo };
        try { fs.writeFileSync(dataFile, JSON.stringify(state)); } catch (e) {}
        log('تهيئة أول تشغيل من بذرة البرنامج');
      }
    } catch (e) {}
  }

  /* 1.0.5: اي كلمة سر لسه نص صريح في البذرة (زي gama/mm) تتخزن مشفرة من اول تشغيل */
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

  const clients = new Map();          // clientId -> last seen ms
  /* ---------- مصادقة: توكن بعد الدخول، وكل حاجة تانية 401 ---------- */
  const tokensFile = path.join(dataDir, 'tokens.json');
  let tokens = {};
  try { if (fs.existsSync(tokensFile)) tokens = JSON.parse(fs.readFileSync(tokensFile, 'utf8')) || {}; } catch (e) { tokens = {}; }
  function saveTokens() { try { fs.writeFileSync(tokensFile, JSON.stringify(tokens)); } catch (e) {} }
  /* 1.0.5: التوكن بيتخزن hash (مش نص صريح)، وليه صلاحية، وبيتلغي من السيرفر عند الخروج */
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
    const m = /^Bearer\s+([a-f0-9]{16,})$/i.exec(h.trim());
    if (!m) return null;
    const key = hashTok(m[1]);
    const rec = tokens[key];
    if (!rec) return null;
    if (rec.exp && Date.now() > rec.exp) { delete tokens[key]; saveTokens(); return null; }
    return rec;
  }
  function dropToken(req) {
    const h = String(req.headers['authorization'] || '');
    const m = /^Bearer\s+([a-f0-9]{16,})$/i.exec(h.trim());
    if (m) { delete tokens[hashTok(m[1])]; saveTokens(); }
  }
  function tokenUser(req) {
    const rec = tokenRec(req);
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
  function pwHash(pass) {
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

/* نصوص عربية مطابقة لنسخة الجهاز: 1 محاولة · 2 محاولتين · 3-10 محاولات · 11+ محاولة */
function arTries(n){
  n = Math.max(0, parseInt(n, 10) || 0);
  if (n === 0) return 'مفيش محاولات فاضلة';
  if (n === 1) return 'محاولة واحدة';
  if (n === 2) return 'محاولتين';
  if (n <= 10) return n + ' محاولات';
  return n + ' محاولة';
}
function lockWaitText(mins){
  mins = Math.max(1, parseInt(mins, 10) || 1);
  if (mins === 1) return 'دقيقة واحدة';
  if (mins === 2) return 'دقيقتين';
  if (mins <= 10) return mins + ' دقايق';
  return mins + ' دقيقة';
}
  function findUser(name) {
    const dbs = (state.data && state.data.dbs) || {};
    const cur = (state.data && state.data.cur && dbs[state.data.cur]) ? dbs[state.data.cur] : dbs[Object.keys(dbs)[0]];
    const rows = (cur && cur.tables && cur.tables.signup) || [];
    const u = String(name || '').trim().toLowerCase();
    return rows.filter(function (r) { return String(r.user_name || '').trim().toLowerCase() === u; })[0] || null;
  }
  const events = [];                  // آخر الأحداث (للشاشة)
  let lastError = '';
  let lastSaveAt = '';

  function log(msg) {
    events.unshift({ at: new Date().toISOString(), msg });
    if (events.length > 60) events.pop();
  }

  function writeState(next) {
    const tmp = dataFile + '.tmp';
    const body = JSON.stringify(next);
    fs.writeFileSync(tmp, body);
    // نسخة أمان من الحالة السابقة قبل الاستبدال
    try { if (fs.existsSync(dataFile)) fs.copyFileSync(dataFile, dataFile + '.bak'); } catch (e) {}
    fs.renameSync(tmp, dataFile);
    state = next;
  }

  function backupNow(dir) {
    const target = dir || path.join(dataDir, 'backups');
    ensureDir(target);
    const stamp = new Date().toISOString().replace(/[:T]/g, '-').replace('Z', '').slice(0, 23);   /* 1.0.5: بالمللي */
    const name = 'GAMA-SOLUTIONS-' + stamp + '.json';
    const full = path.join(target, name);
    fs.writeFileSync(full, JSON.stringify(state));
    log('نسخة احتياطية: ' + name);
    return { ok: true, file: full, name: name, bytes: fs.statSync(full).size };
  }

  function listBackups(dir) {
    const target = dir || path.join(dataDir, 'backups');
    try {
      return fs.readdirSync(target)
        .filter(function (f) { return /\.json$/.test(f); })
        .map(function (f) {
          const st = fs.statSync(path.join(target, f));
          return { name: f, bytes: st.size, modified: st.mtime.toISOString() };
        })
        .sort(function (a, b) { return a.modified < b.modified ? 1 : -1; });
    } catch (e) { return []; }
  }

  function restoreBackup(dir, name) {
    const target = dir || path.join(dataDir, 'backups');
    const full = path.join(target, path.basename(String(name || '')));
    if (!fs.existsSync(full)) throw new Error('النسخة غير موجودة');
    const obj = JSON.parse(fs.readFileSync(full, 'utf8'));
    if (!obj || !obj.data) throw new Error('النسخة غير صالحة');
    const next = { version: (state.version || 0) + 1, saved_at: new Date().toISOString(), data: obj.data };
    writeState(next);
    log('استرجاع من ' + path.basename(full));
    return { ok: true, version: next.version };
  }

  function localAddresses() {
    const out = [];
    const nets = os.networkInterfaces();
    Object.keys(nets).forEach(function (k) {
      (nets[k] || []).forEach(function (n) {
        if (n && n.family === 'IPv4' && !n.internal) out.push({ name: k, address: n.address });
      });
    });
    return out;
  }

  function json(res, code, obj) {
    const body = JSON.stringify(obj);
    res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
    res.end(body);
  }

  function touch(cid) {
    if (!cid) return;
    clients.set(cid, Date.now());
  }

  function activeClients() {
    const now = Date.now();
    let n = 0;
    clients.forEach(function (t) { if (now - t < 30000) n++; });
    return n;
  }

  function readBody(req, limit) {
    const cap = limit || 64 * 1024 * 1024;
    return new Promise(function (resolve, reject) {
      let buf = '';
      let size = 0;
      req.on('data', function (c) {
        size += c.length;
        if (size > cap) { reject(new Error('too large')); req.destroy(); return; }
        buf += c;
      });
      req.on('end', function () { resolve(buf); });
      req.on('error', reject);
    });
  }

  function serveHtml(req, res) {
    fs.readFile(htmlPath, function (err, buf) {
      if (err) {
        res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
        return res.end('ملف البرنامج مش موجود على السيرفر');
      }
      let html = buf.toString('utf8');
      const inject = '<script>window.__SHOP_SERVER__=true;window.__SHOP_SERVER_VER__=' + JSON.stringify(appVersion) + ';</script>';
      if (html.indexOf('</head>') >= 0) html = html.replace('</head>', inject + '</head>');
      else html = inject + html;
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
      res.end(html);
    });
  }

  const statusHtml = function () {
    const addrs = localAddresses();
    const url = (addrs[0] ? 'http://' + addrs[0].address + ':' + port : 'http://127.0.0.1:' + port);
    return '<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8">' +
      '<title>GAMA SOLUTIONS — سيرفر المحل</title>' +
      '<style>body{font-family:Cairo,system-ui,sans-serif;background:#0f3d34;color:#fff;margin:0;padding:24px}' +
      '.card{background:#fff;color:#123;border-radius:16px;padding:18px;margin:0 auto 14px;max-width:760px;box-shadow:0 6px 24px rgba(0,0,0,.18)}' +
      'h1{font-size:20px;margin:0 0 6px}h2{font-size:15px;margin:0 0 10px;color:#0f3d34}' +
      '.big{font-size:26px;font-weight:800;direction:ltr;text-align:center;background:#e8f5f1;border-radius:12px;padding:12px;margin:8px 0}' +
      '.row{display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px solid #eef2f1;font-size:14px}' +
      '.muted{color:#5a6b68;font-size:12px}ul{margin:6px 0;padding:0;list-style:none;font-size:12px;color:#456}</style>' +
      '<div class="card"><h1>GAMA SOLUTIONS — سيرفر المحل</h1>' +
      '<div class="muted">العنوان اللي الأجهزة التانية تفتحه من المتصفح:</div>' +
      '<div class="big">' + url + '</div>' +
      (addrs.length > 1 ? '<div class="muted">عناوين تانية: ' + addrs.slice(1).map(function (a) { return a.address; }).join(' · ') + '</div>' : '') +
      '</div>' +
      '<div class="card"><h2>الحالة</h2><div id="st">جارٍ التحميل…</div></div>';
  };

  const server = http.createServer(function (req, res) {
    const u = new URL(req.url, 'http://x');
    const cid = req.headers['x-client-id'] || '';
    touch(cid);

    if (u.pathname === '/' || u.pathname === '/shop.html' || u.pathname === '/index.html') return serveHtml(req, res);
    /* أول مرة: السيرفر فاضي، فأول جهاز بيدخله بيبعت بيانات البداية (فيها المدير) مرة واحدة بس */
    if (u.pathname === '/api/bootstrap' && req.method === 'POST') {
      if (state.data) return json(res, 409, { error: 'السيرفر فيه بيانات بالفعل' });
      return readBody(req, 64 * 1024 * 1024).then(function (raw) {
        let body = {};
        try { body = JSON.parse(raw || '{}'); } catch (e) { return json(res, 400, { error: 'طلب غير صالح' }); }
        if (!body.data || !body.data.dbs) return json(res, 400, { error: 'بيانات غير صالحة' });
        writeState({ version: 1, saved_at: new Date().toISOString(), data: body.data });
        log('تهيئة أول مرة من جهاز (' + (cid || '?') + ')');
        return json(res, 200, { ok: true, version: state.version });
      }).catch(function () { json(res, 400, { error: 'طلب غير صالح' }); });
    }
    if (u.pathname === '/api/login' && req.method === 'POST') {
      return readBody(req, 1024 * 64).then(function (raw) {
        let body = {};
        try { body = JSON.parse(raw || '{}'); } catch (e) { return json(res, 400, { error: 'طلب غير صالح' }); }
        const key = String(body.user || '').trim().toLowerCase();
        const rec = loginFails.get(key) || { n: 0, until: 0 };
        if (rec.until && Date.now() < rec.until) {
          const mins = Math.ceil((rec.until - Date.now()) / 60000);
          return json(res, 429, { error: 'مقفول مؤقتًا — استنى ' + lockWaitText(mins) + ' وحاول تاني', locked: true, minutes: mins });
        }
        const row = findUser(body.user);
        const okPass = row && pwCheck(body.pass, row.user_password);
        if (!row || !okPass) {
          rec.n = (rec.n || 0) + 1;
          let justLocked = false;
          if (rec.n >= LOCK_TRIES) { rec.until = Date.now() + LOCK_MIN * 60000; rec.n = 0; justLocked = true; }
          loginFails.set(key, rec);
          /* نفس نصوص نسخة الجهاز بالحرف — رسائل الخطأ والقفل متطابقة في النسختين */
          if (justLocked) return json(res, 429, { error: 'تم قفل الدخول ' + LOCK_MIN + ' دقايق بعد ' + LOCK_TRIES + ' محاولات غلط', locked: true, minutes: LOCK_MIN });
          const left = Math.max(0, LOCK_TRIES - (rec.n || 0));
          const isGamaRow = String((findUser(body.user) || {}).user_name || '').toLowerCase() === 'gama';
          const msg = isGamaRow ? 'اسم المستخدم أو كلمة السر غلط' : 'اسم المستخدم أو كلمة السر غلط — باقي ' + arTries(left);
          /* تهدئة تصاعدية: ثانية، ثانيتين، 4، وبعدها 8 كحد أقصى */
          const wait = Math.min(1000 * Math.pow(2, Math.max(0, (rec.n || 1) - 1)), 8000);
          return new Promise(function (r) { setTimeout(r, wait); }).then(function () {
            return json(res, 401, { error: msg, attemptsLeft: left });
          });
        }
        loginFails.delete(key);
        if (String(row.active) === '0') return json(res, 403, { error: 'المستخدم موقوف — كلّم المدير' });
        /* gama: ممنوع يدخل بالكلمة الافتراضية من غير ما يغيّرها */
        const isGama = String(row.user_name || '').toLowerCase() === 'gama';
        const mustChange = isGama && pwCheck('mm', row.user_password);
        const token = newToken(row.user_name, mustChange);
        log('دخول: ' + row.user_name + (mustChange ? ' (لازم يغيّر كلمة السر)' : ''));
        return json(res, 200, { ok: true, token: token, user: String(row.user_name), version: state.version, mustChangePass: !!mustChange, data: mustChange ? null : state.data });
      }).catch(function () { json(res, 400, { error: 'طلب غير صالح' }); });
    }
    /* كل حاجة تحت /api محتاجة توكن — ما عدا الدخول وفحص الحالة
       (/api/status بياناته مش بيانات محل: نسخة وبورت والأجهزة، والأجهزة بتكتشف بيه السيرفر قبل الدخول) */
    const trec = tokenRec(req);
    if (u.pathname.indexOf('/api/') === 0 && u.pathname !== '/api/status' && u.pathname !== '/api/login' && !trec) {
      return json(res, 401, { error: 'محتاج تسجيل دخول' });
    }
    /* gama بالكلمة الافتراضية: مسموح له بس يغيّر كلمة السر أو يخرج */
    if (trec && trec.must && u.pathname !== '/api/password' && u.pathname !== '/api/logout' && u.pathname !== '/api/status') {
      return json(res, 403, { mustChangePass: true, error: 'لازم تغيّر كلمة سر gama الافتراضية الأول' });
    }
    /* 1.0.5: النسخ والاستعادة والاعدادات للمدير/المطور بس */
    function adminOnly() {
      if (trec && isAdminUser(trec.user)) return false;
      json(res, 403, { error: 'مش من صلاحيتك — دي للمدير بس' });
      return true;
    }
    if (u.pathname === '/api/logout' && req.method === 'POST') {
      dropToken(req);
      return json(res, 200, { ok: true });
    }
    if (u.pathname === '/api/password' && req.method === 'POST') {
      return readBody(req, 64 * 1024).then(function (raw) {
        let body = {}; try { body = JSON.parse(raw || '{}'); } catch (e) { return json(res, 400, { error: 'طلب غير صالح' }); }
        const row = findUser(trec.user);
        if (!row) return json(res, 404, { error: 'المستخدم مش موجود' });
        const np = String(body.pass || '');
        if (np.length < 4) return json(res, 400, { error: 'كلمة السر قصيرة — 4 حروف على الأقل' });
        if (!trec.must && !pwCheck(body.old || '', row.user_password)) return json(res, 401, { error: 'كلمة السر الحالية غلط' });
        row.user_password = pwHash(np);
        row.fail_count = '0'; row.lock_until = '0';
        const next = { version: state.version + 1, saved_at: new Date().toISOString(), data: state.data };
        writeState(next);
        dropToken(req);
        const t2 = newToken(row.user_name, false);
        log('تغيير كلمة سر: ' + row.user_name);
        return json(res, 200, { ok: true, token: t2, version: next.version, data: state.data });
      }).catch(function () { json(res, 400, { error: 'طلب غير صالح' }); });
    }
    if (u.pathname === '/status') {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      return res.end(statusHtml());
    }
    if (u.pathname === '/api/status') {
      /* 1.0.5: لغير المسجّل: حالة الخدمة ورقم النسخة بس — مفيش عناوين ولا نسخ ولا أحداث */
      if (!trec) return json(res, 200, { ok: true, version: state.version, app_version: appVersion });
      return json(res, 200, {
        ok: true, version: state.version, saved_at: state.saved_at, app_version: appVersion,
        port: port, addresses: localAddresses(), clients: activeClients(),
        backups: isAdminUser(trec.user) ? listBackups(opts.backupDir) : [],
        lastError: lastError, lastSaveAt: lastSaveAt, events: events.slice(0, 12), user: trec.user, admin: isAdminUser(trec.user)
      });
    }
    if (u.pathname === '/api/state' && req.method === 'GET') {
      const ver = parseInt(u.searchParams.get('ver') || '-1', 10);
      if (ver === state.version) return json(res, 200, { version: state.version, unchanged: true });
      return json(res, 200, { version: state.version, data: state.data, saved_at: state.saved_at });
    }
    if (u.pathname === '/api/state' && req.method === 'POST') {
      return readBody(req).then(function (raw) {
        let body;
        try { body = JSON.parse(raw); } catch (e) { return json(res, 400, { error: 'bad-json' }); }
        const mine = parseInt(body.version, 10);
        if (mine !== state.version) {
          log('تعارض: جهاز حاول يحفظ على نسخة ' + mine + ' والسيرفر على ' + state.version);
          return json(res, 409, { conflict: true, version: state.version, data: state.data, saved_at: state.saved_at });
        }
        /* 1.0.5: الكاشير يقدر يبيع ويحفظ فواتير، بس مايعدّلش الإعدادات والمستخدمين */
        if (!isAdminUser(trec.user)) {
          const PROT = ['info', 'app_data', 'signup', 'permissions'];
          const dbsA = (state.data && state.data.dbs) || {};
          const keyA = (state.data && state.data.cur) || Object.keys(dbsA)[0];
          const oldT = (dbsA[keyA] && dbsA[keyA].tables) || {};
          const dbsB = (body.data && body.data.dbs) || {};
          const keyB = (body.data && body.data.cur && dbsB[body.data.cur]) ? body.data.cur : keyA;
          const newT = (dbsB[keyB] && dbsB[keyB].tables) || {};
          for (let pi = 0; pi < PROT.length; pi++) {
            const k = PROT[pi];
            if (JSON.stringify(oldT[k] || []) !== JSON.stringify(newT[k] || [])) {
              log('منع تعديل إعدادات من ' + trec.user);
              return json(res, 403, { error: 'تعديل الإعدادات والمستخدمين للمدير بس' });
            }
          }
        }
        const next = { version: state.version + 1, saved_at: new Date().toISOString(), data: body.data };
        try {
          writeState(next);
          lastSaveAt = next.saved_at;
          lastError = '';
          log('حفظ من جهاز (' + (cid || '?') + ') — النسخة ' + next.version);
          return json(res, 200, { ok: true, version: next.version });
        } catch (e) {
          lastError = String((e && e.message) || e);
          log('فشل الحفظ: ' + lastError);
          return json(res, 500, { error: 'write-failed', why: lastError });
        }
      }).catch(function (e) { json(res, 400, { error: String(e && e.message || e) }); });
    }
    if (u.pathname === '/api/backup' && req.method === 'POST') {
      if (adminOnly()) return;
      return readBody(req).then(function (raw) {
        let body = {}; try { body = JSON.parse(raw || '{}'); } catch (e) {}
        try { json(res, 200, backupNow(body.dir || opts.backupDir)); }
        catch (e) { json(res, 500, { ok: false, error: String(e && e.message || e) }); }
      });
    }
    if (u.pathname === '/api/backups') {
      if (adminOnly()) return;
      return json(res, 200, { dir: opts.backupDir || path.join(dataDir, 'backups'), list: listBackups(opts.backupDir) });
    }
    if (u.pathname === '/api/restore' && req.method === 'POST') {
      if (adminOnly()) return;
      return readBody(req).then(function (raw) {
        let body = {}; try { body = JSON.parse(raw || '{}'); } catch (e) {}
        try { json(res, 200, restoreBackup(body.dir || opts.backupDir, body.name)); }
        catch (e) { json(res, 500, { ok: false, error: String(e && e.message || e) }); }
      });
    }
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('not found');
  });

  let port = DEFAULTS.port;

  function listen(startPort) {
    port = startPort || DEFAULTS.port;
    let tries = 0;
    return new Promise(function (resolve, reject) {
      const attempt = function () {
        server.once('error', function (err) {
          if (err && err.code === 'EADDRINUSE' && tries < DEFAULTS.portTries) {
            tries++; port++;
            setTimeout(attempt, 60);
          } else reject(err);
        });
        server.listen(port, '0.0.0.0', function () {
          log('السيرفر شغال على البورت ' + port);
          resolve({ port: port, addresses: localAddresses() });
        });
      };
      attempt();
    });
  }

  /* 1.0.7: إعادة تعيين كلمة سر gama — دالة داخلية بينده عليها برنامج السيرفر نفسه
     (Electron IPC من نافذة السيرفر على الجهاز). مفيش أي endpoint في الـHTTP بيعمل ده،
     فمستحيل حد من الشبكة يوصله. */
  function resetDevPassword() {
    const t = curTables();
    const sg = t.signup || [];
    let row = sg.filter(function (r) { return String(r.user_name || '').toLowerCase() === 'gama'; })[0];
    if (!row) {
      row = { id: 'gama-reset-' + Date.now(), user_name: 'gama', first_name: 'المدير', last_name: '', Phone: '', active: '1', fail_count: '0', lock_until: '0' };
      sg.push(row);
      t.signup = sg;
    }
    const pw = 'gama-' + crypto.randomBytes(6).toString('hex');
    row.user_password = pwHash(pw);
    row.active = '1';
    row.fail_count = '0';
    row.lock_until = '0';
    const next = { version: state.version + 1, saved_at: new Date().toISOString(), data: state.data };
    writeState(next);
    log('إعادة تعيين كلمة سر gama من نافذة السيرفر');
    return { ok: true, password: pw, user: 'gama', version: next.version };
  }

  return {
    server: server,
    resetDevPassword: resetDevPassword,
    listen: listen,
    getPort: function () { return port; },
    addresses: localAddresses,
    backupNow: backupNow,
    listBackups: listBackups,
    restoreBackup: restoreBackup,
    getState: function () { return { version: state.version, saved_at: state.saved_at, clients: activeClients() }; },
    dataFile: dataFile,
    dataDir: dataDir,
    close: function () { try { server.close(); } catch (e) {} }
  };
}

module.exports = { createShopServer: createShopServer, localAddresses: function () {
  const out = [];
  const nets = os.networkInterfaces();
  Object.keys(nets).forEach(function (k) {
    (nets[k] || []).forEach(function (n) { if (n && n.family === 'IPv4' && !n.internal) out.push(n.address); });
  });
  return out;
} };

if (require.main === module) {
  const s = createShopServer({
    dataDir: process.env.SHOP_SERVER_DATA || path.join(__dirname, 'data'),
    htmlPath: process.env.SHOP_SERVER_HTML || path.join(__dirname, 'docs', 'shop.html'),
    version: process.env.SHOP_SERVER_VERSION || '1.0.0'
  });
  s.listen(parseInt(process.env.SHOP_SERVER_PORT || '8090', 10)).then(function (r) {
    console.log('GAMA SOLUTIONS server on http://' + ((r.addresses[0] && r.addresses[0].address) || '127.0.0.1') + ':' + r.port);
  }).catch(function (e) { console.error('listen failed', e); process.exit(1); });
}
