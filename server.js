/* GAMA SOLUTIONS — سيرفر المحل (أكثر من جهاز على نفس الشبكة)
   ملف بيانات واحد + رقم نسخة، وحفظ بتفاؤل (لو حد حفظ قبلك، السيرفر بيرفض ويبعت الحالة الجديدة). */
const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');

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

  const clients = new Map();          // clientId -> last seen ms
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
    const stamp = new Date().toISOString().replace(/[:T]/g, '-').slice(0, 19);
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
    res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'Access-Control-Allow-Origin': '*' });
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

  function readBody(req) {
    return new Promise(function (resolve, reject) {
      let buf = '';
      let size = 0;
      req.on('data', function (c) {
        size += c.length;
        if (size > 200 * 1024 * 1024) { reject(new Error('too large')); req.destroy(); return; }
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
    if (u.pathname === '/status') {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      return res.end(statusHtml());
    }
    if (u.pathname === '/api/status') {
      return json(res, 200, {
        ok: true, version: state.version, saved_at: state.saved_at, app_version: appVersion,
        port: port, addresses: localAddresses(), clients: activeClients(),
        backups: listBackups(opts.backupDir), lastError: lastError, lastSaveAt: lastSaveAt, events: events.slice(0, 12)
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
      return readBody(req).then(function (raw) {
        let body = {}; try { body = JSON.parse(raw || '{}'); } catch (e) {}
        try { json(res, 200, backupNow(body.dir || opts.backupDir)); }
        catch (e) { json(res, 500, { ok: false, error: String(e && e.message || e) }); }
      });
    }
    if (u.pathname === '/api/backups') {
      return json(res, 200, { dir: opts.backupDir || path.join(dataDir, 'backups'), list: listBackups(opts.backupDir) });
    }
    if (u.pathname === '/api/restore' && req.method === 'POST') {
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

  return {
    server: server,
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
