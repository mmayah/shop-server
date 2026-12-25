/* GAMA SOLUTIONS — سيرفر المحل: تطبيق ويندوز بيفتح السيرفر لوحده مع النظام، من غير نافذة سوداء.
   نافذة واحدة بسيطة: العنوان اللي الأجهزة تكتبه، عدد الأجهزة، وحالة النسخ الاحتياطي. */
const { app, BrowserWindow, Tray, Menu, ipcMain, dialog, shell, nativeImage } = require('electron');
const path = require('path');
const fs = require('fs');
const os = require('os');
const https = require('https');
const { spawn } = require('child_process');
const { createShopServer } = require('./server');

const APP_VERSION = require('./package.json').version;
const REPO = 'mmayah/shop-server';
const ROOT = path.join(process.env.LOCALAPPDATA || path.join(os.homedir(), 'AppData', 'Local'), 'GAMA-SOLUTIONS-Server');
const DATA_DIR = path.join(ROOT, 'data');
const CFG_FILE = path.join(ROOT, 'config.json');
const HTML = path.join(__dirname, 'app', 'shop.html');

let win = null;
let tray = null;
let srv = null;
let cfg = { backupDir: '', lastHourly: '', lastDay: '' };

/* 1.0.5: سجل تشغيل — لو السيرفر ماقامش على ويندوز نعرف السبب بالظبط */
function slog(msg) {
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.appendFileSync(path.join(DATA_DIR, 'startup.log'),
      new Date().toISOString() + ' ' + msg + '\r\n');
  } catch (e) {}
}
process.on('uncaughtException', function (e) { slog('uncaughtException: ' + ((e && e.stack) || e)); });
process.on('unhandledRejection', function (e) { slog('unhandledRejection: ' + ((e && e.stack) || e)); });
slog('main.js loaded, version ' + APP_VERSION + ', html=' + HTML);

function readCfg() {
  try { cfg = Object.assign(cfg, JSON.parse(fs.readFileSync(CFG_FILE, 'utf8'))); } catch (e) {}
}
function writeCfg() {
  try {
    fs.mkdirSync(ROOT, { recursive: true });
    fs.writeFileSync(CFG_FILE, JSON.stringify(cfg, null, 2));
  } catch (e) {}
}

app.setName('GAMA SOLUTIONS Server');
try { app.setPath('userData', path.join(app.getPath('appData'), 'GAMA SOLUTIONS Server')); } catch (e) {}

if (!app.requestSingleInstanceLock()) { app.quit(); } else {
  app.on('second-instance', function () { if (win) { win.show(); win.focus(); } });
}

function defaultBackupDir() {
  try { return path.join(app.getPath('documents'), 'GAMA-SOLUTIONS-Backups'); }
  catch (e) { return path.join(ROOT, 'backups'); }
}

function backupDir() { return cfg.backupDir || defaultBackupDir(); }

function iconPath() {
  const p = path.join(__dirname, 'build', 'gama.ico');
  return fs.existsSync(p) ? p : undefined;
}

/* 1.0.9: نافذة البرنامج كامل على جهاز السيرفر — نفس شاشات نسخة الجهاز،
   بتفتح على بيانات السيرفر المحلي، وجواها تبويب «السيرفر» الإضافي. */
function createWindow() {
  win = new BrowserWindow({
    width: 1280, height: 820, minWidth: 1024, minHeight: 680, title: 'GAMA SOLUTIONS',
    icon: iconPath(), autoHideMenuBar: true, show: false,
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false }
  });
  const port = srv ? srv.getPort() : 8090;
  win.loadURL('http://127.0.0.1:' + port + '/');
  win.once('ready-to-show', function () { win.show(); });
  win.on('close', function (e) {
    if (!app.isQuitting) { e.preventDefault(); win.hide(); }
  });
}

function statusPayload() {
  const st = srv ? srv.getState() : { version: 0, saved_at: '', clients: 0 };
  const addrs = srv ? srv.addresses().map(function (a) { return a.address; }) : [];
  const port = srv ? srv.getPort() : 0;
  let backups = [];
  try { backups = srv.listBackups(backupDir()).slice(0, 12); } catch (e) {}
  return {
    version: APP_VERSION, port: port, addresses: addrs, url: addrs[0] ? 'http://' + addrs[0] + ':' + port : '',
    dataVersion: st.version, savedAt: st.saved_at, clients: st.clients,
    backupDir: backupDir(), backups: backups,
    dataFile: srv ? srv.dataFile : ''
  };
}

function startServer() {
  readCfg();
  slog('createShopServer: start');
  srv = createShopServer({
    dataDir: DATA_DIR, htmlPath: HTML, version: APP_VERSION,
    backupDir: backupDir()
  });
  slog('createShopServer: done');
  return srv.listen(8090).then(function (r) {
    slog('listening port=' + r.port + ' addrs=' + JSON.stringify(r.addresses));
    console.log('server listening', r.port, r.addresses);
    return r;
  }).catch(function (e) {
    slog('listen FAILED: ' + ((e && e.stack) || e));
    dialog.showErrorBox('GAMA SOLUTIONS', 'تعذّر تشغيل السيرفر: ' + ((e && e.message) || e));
    throw e;
  });
}

/* نسخة احتياطية تلقائية: كل ساعة + نسخة يومية، وبنحتفظ بآخر 24 ساعة و30 يوم */
function rotate(dir) {
  try {
    const files = fs.readdirSync(dir).filter(function (f) { return /^GAMA-SOLUTIONS-.*\.json$/.test(f); });
    const daily = files.filter(function (f) { return /-daily\.json$/.test(f); }).sort();
    const hourly = files.filter(function (f) { return !/-daily\.json$/.test(f); }).sort();
    while (hourly.length > 24) { try { fs.unlinkSync(path.join(dir, hourly.shift())); } catch (e) {} }
    while (daily.length > 30) { try { fs.unlinkSync(path.join(dir, daily.shift())); } catch (e) {} }
  } catch (e) {}
}

function doBackup(kind) {
  if (!srv) return { ok: false, error: 'السيرفر مش شغال' };
  const dir = backupDir();
  try { fs.mkdirSync(dir, { recursive: true }); } catch (e) {}
  const stamp = new Date().toISOString().replace(/[:T]/g, '-').slice(0, 19);
  const name = 'GAMA-SOLUTIONS-' + stamp + (kind === 'daily' ? '-daily' : '') + '.json';
  const r = srv.backupNow(dir);
  try { fs.renameSync(r.file, path.join(dir, name)); } catch (e) {}
  rotate(dir);
  if (kind === 'daily') cfg.lastDay = stamp; else cfg.lastHourly = stamp;
  writeCfg();
  return { ok: true, name: name, dir: dir };
}

function scheduleBackups() {
  setInterval(function () { try { doBackup('hourly'); } catch (e) {} }, 60 * 60 * 1000);
  setInterval(function () { try { doBackup('daily'); } catch (e) {} }, 24 * 60 * 60 * 1000);
  setTimeout(function () { try { doBackup('hourly'); } catch (e) {} }, 60 * 1000);
}

ipcMain.handle('srv:status', function () { return statusPayload(); });

ipcMain.handle('srv:backupNow', function () { return doBackup('hourly'); });

/* 1.0.7: إعادة تعيين كلمة سر المطور — من نافذة السيرفر على الجهاز نفسه بس */
ipcMain.handle('srv:resetDev', function () {
  try {
    if (!srv) return { ok: false, error: 'السيرفر مش شغال' };
    const r = srv.resetDevPassword();
    slog('reset gama password from the server window');
    return r;
  } catch (e) { return { ok: false, error: String((e && e.message) || e) }; }
});

/* 1.0.9: التشغيل مع ويندوز من جوه صفحة السيرفر */
ipcMain.handle('srv:autostart', function (_e, on) {
  try {
    if (typeof on === 'boolean') app.setLoginItemSettings({ openAtLogin: on, path: process.execPath });
    const st = app.getLoginItemSettings();
    return { ok: true, on: !!st.openAtLogin };
  } catch (e) { return { ok: false, on: false, error: String((e && e.message) || e) }; }
});

ipcMain.handle('srv:pickDir', async function () {
  const r = await dialog.showOpenDialog(win, { title: 'اختار مجلد النسخ الاحتياطي', properties: ['openDirectory', 'createDirectory'] });
  if (r.canceled || !r.filePaths.length) return { ok: false, cancelled: true };
  cfg.backupDir = r.filePaths[0];
  writeCfg();
  try { fs.mkdirSync(cfg.backupDir, { recursive: true }); } catch (e) {}
  return { ok: true, dir: cfg.backupDir };
});

ipcMain.handle('srv:restore', function (_e, name) {
  try { const r = srv.restoreBackup(backupDir(), name); return { ok: true, version: r.version }; }
  catch (e) { return { ok: false, error: String((e && e.message) || e) }; }
});

ipcMain.handle('srv:openData', function () { shell.showItemInFolder(srv.dataFile); return { ok: true }; });

ipcMain.handle('srv:firewall', function () {
  const port = srv ? srv.getPort() : 8090;
  const cmd = 'netsh advfirewall firewall add rule name="GAMA SOLUTIONS Server" dir=in action=allow protocol=TCP localport=' + port;
  try {
    const p = spawn('powershell', ['-NoProfile', '-Command',
      'Start-Process -Verb RunAs -WindowStyle Hidden -FilePath cmd.exe -ArgumentList \'/c ' + cmd + '\''], { detached: true, stdio: 'ignore' });
    p.unref();
    return { ok: true, note: 'لو ظهرت نافذة إذن الويندوز، اضغط «نعم» مرة واحدة بس.' };
  } catch (e) { return { ok: false, error: String((e && e.message) || e) }; }
});

function ghJson(pathname) {
  return new Promise(function (resolve, reject) {
    https.get({ host: 'api.github.com', path: pathname, headers: { 'User-Agent': 'gama-shop-server', Accept: 'application/vnd.github+json' } }, function (res) {
      let b = '';
      res.on('data', function (c) { b += c; });
      res.on('end', function () { try { resolve(JSON.parse(b)); } catch (e) { reject(e); } });
    }).on('error', reject);
  });
}

ipcMain.handle('srv:checkUpdate', async function () {
  try {
    const rel = await ghJson('/repos/' + REPO + '/releases/latest');
    const tag = String(rel.tag_name || '');
    const latest = tag.replace(/^shop-server-v/, '');
    /* ملف التحديث الصغير أولاً — بيستبدل البرنامج بس وبيحافظ على البيانات */
    const exes = (rel.assets || []).filter(function (a) { return /\.exe$/i.test(a.name); });
    const asset = exes.filter(function (a) { return /Update/i.test(a.name); })[0]
      || exes.filter(function (a) { return /Setup/i.test(a.name); })[0] || exes[0];
    const newer = latest && latest !== APP_VERSION && latest.localeCompare(APP_VERSION, undefined, { numeric: true }) > 0;
    global.__updDigest = asset ? String(asset.digest || '') : '';
    return { ok: true, current: APP_VERSION, latest: latest, newer: !!newer, size: asset ? asset.size : 0, digest: asset ? String(asset.digest || '') : '', url: asset ? asset.browser_download_url : '', page: rel.html_url || '' };
  } catch (e) { return { ok: false, error: String((e && e.message) || e) }; }
});

ipcMain.handle('srv:runUpdate', async function (_e, url) {
  if (!/^https:\/\/github\.com\//.test(String(url || ''))) return { ok: false, error: 'لينك غير صالح' };
  const file = path.join(app.getPath('temp'), 'GAMA-SOLUTIONS-Server-Setup.exe');
  return new Promise(function (resolve) {
    const f = fs.createWriteStream(file);
    https.get(url, { headers: { 'User-Agent': 'gama-shop-server' } }, function (res) {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        https.get(res.headers.location, { headers: { 'User-Agent': 'gama-shop-server' } }, function (r2) { r2.pipe(f); f.on('finish', function () { f.close(function () { launch(); }); }); });
        return;
      }
      res.pipe(f);
      f.on('finish', function () { f.close(function () { launch(); }); });
    }).on('error', function (e) { resolve({ ok: false, error: String(e.message || e) }); });
    function launch() {
      try {
        /* التحقق من بصمة الملف قبل التثبيت — لو مش مطابقة مايتنفذش */
        /* 1.0.5: البصمة إلزامية — غيابها أو أي خطأ في قراءتها = رفض، مش سماح */
        try {
          const want = String(global.__updDigest || '').replace(/^sha256:/i, '').toLowerCase();
          if (!want) { resolve({ ok: false, error: 'مفيش بصمة sha256 للملف — التثبيت مرفوض' }); return; }
          const crypto = require('crypto');
          const got = crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
          if (got !== want) { resolve({ ok: false, error: 'الملف اللي نزل مش مطابق للبصمة — مااتنفذش' }); return; }
        } catch (e) {
          resolve({ ok: false, error: 'تعذّر التحقق من بصمة الملف — التثبيت مرفوض' });
          return;
        }
        try { doBackup('hourly'); } catch (e) {}   /* نسخة احتياطية قبل أي تطبيق */
        spawn(file, ['/S'], { detached: true, stdio: 'ignore' }).unref();
        resolve({ ok: true, note: 'التحديث بيتركّب في الخلفية. البرنامج هيقفل ويفتح لوحده.' });
        setTimeout(function () { app.isQuitting = true; app.quit(); }, 2500);
      } catch (e) { resolve({ ok: false, error: String(e.message || e) }); }
    }
  });
});

app.on('ready', function () {
  slog('app ready');
  startServer().then(function () {
    createWindow();
    try {
      const ic = iconPath();
      tray = new Tray(ic ? nativeImage.createFromPath(ic) : nativeImage.createEmpty());
      tray.setToolTip('GAMA SOLUTIONS — سيرفر المحل');
      tray.setContextMenu(Menu.buildFromTemplate([
        { label: 'فتح البرنامج', click: function () { if (win) { win.show(); win.focus(); } } },
        { label: 'صفحة السيرفر', click: function () { if (win) { win.show(); win.focus(); try { win.webContents.executeJavaScript("go('srvpage')"); } catch (e) {} } } },
        { label: 'نسخة احتياطية الآن', click: function () { try { doBackup('hourly'); } catch (e) {} } },
        { type: 'separator' },
        { label: 'خروج', click: function () { app.isQuitting = true; app.quit(); } }
      ]));
      tray.on('double-click', function () { if (win) { win.show(); win.focus(); } });
    } catch (e) {}
    try { app.setLoginItemSettings({ openAtLogin: true, path: process.execPath }); } catch (e) {}
    scheduleBackups();
  }).catch(function (e) { slog('startup aborted: ' + ((e && e.stack) || e)); app.quit(); });
});

app.on('window-all-closed', function (e) { /* السيرفر يفضل شغال في الخلفية */ });
app.on('before-quit', function () { app.isQuitting = true; if (srv) srv.close(); });
