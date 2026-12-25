// إثبات: البيانات بتفضل بعد إعادة تشغيل السيرفر + النسخة الاحتياطية فيها البيانات الحقيقية
const { execSync, spawn } = require('child_process');
const fs = require('fs');
const path = require('path');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const BASE = 'http://127.0.0.1:8090';
const DATA = process.env.SRV_DATA || '/tmp/srvdata';

async function login() {
  const r = await fetch(BASE + '/api/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ user: 'gama', pass: 'gama-105' }) });
  return { status: r.status, body: await r.json() };
}

async function prepGama() {
  /* 1.0.5: أول مرة gama بيكتب الكلمة الافتراضية فيتطلب تغييرها، وبعد كده بيدخل بالجديدة */
  for (const pw of ['mm', 'gama-105']) {
    const l = await fetch(BASE + '/api/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ user: 'gama', pass: pw }) });
    const lj = await l.json();
    if (lj.mustChangePass && lj.token) {
      const c = await fetch(BASE + '/api/password', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + lj.token }, body: JSON.stringify({ pass: 'gama-105' }) });
      return (await c.json()).ok === true;
    }
    if (lj.token) return true;
  }
  return false;
}

(async () => {
  await prepGama();
  const out = [];
  const R = (n, c, x) => out.push((c ? 'PASS ' : 'FAIL ') + n + (x !== undefined ? ' :: ' + JSON.stringify(x) : ''));

  // 1) بعد إعادة التشغيل: البيانات لسه موجودة
  const l1 = await login();
  const st1 = await (await fetch(BASE + '/api/state', { headers: { Authorization: 'Bearer ' + l1.body.token } })).json();
  const dbKey = st1.data.cur || Object.keys(st1.data.dbs)[0];
  const items1 = (st1.data.dbs[dbKey].tables.item || []).filter(x => x.code === 'ACC-A1').length;
  R('data survives a server restart (item still there)', items1 === 1, { version: st1.version, item: items1 });

  // 2) نسخة احتياطية حقيقية
  const bk = await fetch(BASE + '/api/backup', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + l1.body.token }, body: '{}' });
  const bkj = await bk.json();
  const bytes = fs.statSync(bkj.file).size;
  const inside = fs.readFileSync(bkj.file, 'utf8').indexOf('ACC-A1') >= 0;
  R('backup file holds the real shop data', bytes > 1000 && inside === true, { bytes: bytes, hasItem: inside, file: path.basename(bkj.file) });

  // 3) طلب بلا توكن على النسخ الاحتياطي كمان
  const noTok = await fetch(BASE + '/api/backup', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' });
  R('backup without a token is rejected', noTok.status === 401, { status: noTok.status });

  // 4) توكن غلط
  const bad = await fetch(BASE + '/api/state', { headers: { Authorization: 'Bearer deadbeefdeadbeefdeadbeef' } });
  R('a wrong token is rejected', bad.status === 401, { status: bad.status });

  console.log(out.join('\n'));
  process.exit(0);
})();
