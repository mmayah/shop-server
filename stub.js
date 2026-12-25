window.__SRVSTUB = true;
window.shopServer = {
  status: function(){ return Promise.resolve({
    version: '1.0.9', port: 8090, addresses: ['192.168.1.10','10.0.0.5'], url: 'http://192.168.1.10:8090',
    dataVersion: 41, savedAt: '2026-12-25T17:20:00.000Z', clients: 3,
    backupDir: 'C:\\Users\\Shop\\Documents\\GAMA-SOLUTIONS-Backups', dataFile: 'C:\\x\\shop-data.json',
    backups: [
      { name: 'GAMA-SOLUTIONS-2026-12-25-19-00-00.json', modified: 1766690400000, bytes: 204800 },
      { name: 'GAMA-SOLUTIONS-2026-12-25-18-00-00.json', modified: 1766686800000, bytes: 202752 }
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
