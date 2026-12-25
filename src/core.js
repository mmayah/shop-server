/* ============================================================
   برنامج المحل — النسخة الأوفلاين
   core: state, storage, helpers, data logic, sql parser
   ============================================================ */
'use strict';

var VERSION = '2.1.76';
var IS_FILE = (location.protocol === 'file:');
var HIDE_PHONES = !!(window.__SEED__ && window.__SEED__.hidePhones) && !IS_FILE;
var BUILD_DATE = '2026-12-24';

/* ---------- helpers ---------- */
function n(v){ var x = parseFloat(v); return isFinite(x) ? x : 0; }
function round2(x){ return Math.round((x + Number.EPSILON) * 100) / 100; }
/* الكميات: لحد ٣ أرقام عشرية (0.001) — بيع بالوزن */
function round3(x){ return Math.round((n(x) + Number.EPSILON) * 1000) / 1000; }
/* عرض الكمية: بيشيل الأصفار الزايدة — 0.5 · 0.25 · 0.333 · 12 */
function fmtQty(v){
  var x = round3(v);
  if (Math.abs(x - Math.round(x)) < 0.0005) return String(Math.round(x));
  return String(x).replace(/(\.\d*?)0+$/, '$1').replace(/\.$/, '');
}
/* وحدات البيع: القايمة من الإعدادات، والافتراضي قطعة */
var DEFAULT_UNITS = ['قطعة', 'كيلو', 'جرام', 'لتر', 'متر'];
function unitsList(){
  var a = (typeof T === 'function' ? (T('app_data') || [])[0] : null) || {};
  var raw = String(a.units || '').trim();
  if (!raw) return DEFAULT_UNITS.slice();
  var arr = raw.split(/[،,]/).map(function(x){ return x.trim(); }).filter(Boolean);
  return arr.length ? arr : DEFAULT_UNITS.slice();
}
function itemUnit(it){ var u = String((it && it.unit) || '').trim(); return u || 'قطعة'; }
function qtyUnit(v, unit){ var u = String(unit || '').trim(); return fmtQty(v) + (u ? ' ' + u : ''); }
function s(x){ return String(x); }
function esc(v){
  return String(v == null ? '' : v).replace(/&/g,'&amp;').replace(/</g,'&lt;')
    .replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
}
function fmt(x, dec){
  var v = n(x);
  if (dec === undefined) dec = (Math.abs(v - Math.round(v)) < 0.005) ? 0 : 2;
  return v.toLocaleString('en-US', {minimumFractionDigits: dec, maximumFractionDigits: dec});
}
function money(x){ return fmt(x) + ' ج.م'; }
function pad5(i){ return String(i).padStart(5, '0'); }

function ymd(d){ return d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2,'0') + '-' + String(d.getDate()).padStart(2,'0'); }
function nowISO(){ return ymd(new Date()); }
/* توحيد صيغة التاريخ — برنامج awg بيخزّن أكتر من صيغة، وده بيرجّعها كلها YYYY-MM-DD
   أو '' لو التاريخ فاضي/صفر (0000-00-00). اليوم بيتحدد بتوقيت الجهاز. */
function normDay(v){
  if (v === null || v === undefined) return '';
  if (v instanceof Date) return isNaN(v.getTime()) ? '' : ymd(v);
  var t = String(v).trim();
  if (!t || t === '0' || t === 'null' || t === 'undefined') return '';
  if (/^0{4}[-\/.]0{1,2}[-\/.]0{1,2}/.test(t)) return '';
  if (/^\d{10}$/.test(t)){ var d1 = new Date(parseInt(t, 10) * 1000); return isNaN(d1.getTime()) ? '' : ymd(d1); }
  if (/^\d{13}$/.test(t)){ var d2 = new Date(parseInt(t, 10)); return isNaN(d2.getTime()) ? '' : ymd(d2); }
  var m = /^(\d{1,4})[-\/.](\d{1,2})[-\/.](\d{1,4})(?:[ T](\d{1,2}):(\d{1,2})(?::(\d{1,2}))?)?/.exec(t);
  if (!m) return '';
  var a = m[1], b = m[2], c = m[3], y, mo, da;
  if (a.length === 4){ y = parseInt(a, 10); mo = parseInt(b, 10); da = parseInt(c, 10); }
  else {
    var f = parseInt(a, 10), sc = parseInt(b, 10);
    y = parseInt(c, 10); if (c.length <= 2) y += (y < 70 ? 2000 : 1900);
    if (f > 12 && sc <= 12){ da = f; mo = sc; }
    else if (sc > 12 && f <= 12){ mo = f; da = sc; }
    else { da = f; mo = sc; }
  }
  if (!y || !mo || !da || mo > 12 || da > 31 || y < 1900 || y > 2200) return '';
  var chk = new Date(y, mo - 1, da);
  if (chk.getFullYear() !== y || chk.getMonth() !== mo - 1 || chk.getDate() !== da) return '';
  return y + '-' + String(mo).padStart(2, '0') + '-' + String(da).padStart(2, '0');
}
function dayStart(day){ return new Date(normDay(day) + 'T00:00:00').getTime(); }
function dayEnd(day){ return new Date(normDay(day) + 'T23:59:59.999').getTime(); }
function dayOf(v){ return normDay(v); }
function fmtDate(iso){
  if (!iso) return '';
  var p = String(iso).slice(0,10).split('-');
  if (p.length !== 3) return iso;
  return p[2] + '/' + p[1] + '/' + p[0];
}
/* حقل تاريخ بصيغة يوم/شهر/سنة — العرض والكتابة بنفس الشكل في كل الشاشات */
function parseDateText(v){
  var s = String(v == null ? '' : v).trim();
  if (!s) return '';
  var m = s.match(/^(\d{4})[-\/.](\d{1,2})[-\/.](\d{1,2})$/);
  if (m) return m[1] + '-' + String(m[2]).padStart(2,'0') + '-' + String(m[3]).padStart(2,'0');
  m = s.match(/^(\d{1,2})[-\/.](\d{1,2})[-\/.](\d{2,4})$/);
  if (m){
    var y = String(m[3]); if (y.length === 2) y = '20' + y;
    var d = parseInt(m[1],10), mo = parseInt(m[2],10);
    if (d < 1 || d > 31 || mo < 1 || mo > 12) return '';
    return y + '-' + String(mo).padStart(2,'0') + '-' + String(d).padStart(2,'0');
  }
  return '';
}
function dateInputHTML(iso, act, attrs){
  return '<span class="date-wrap"><input class="inp date-inp" type="text" inputmode="text" dir="ltr" autocomplete="off" placeholder="يوم/شهر/سنة" data-date="1" value="' +
    esc(fmtDate(iso)) + '" data-act="' + act + '"' + (attrs || '') + '>' +
    '<button type="button" class="date-cal" data-act="datePick" title="اختيار من التقويم" aria-label="اختيار من التقويم">' + icon('calendar', 15) + '</button></span>';
}
/* نفس خانة التاريخ بس تعرض النص المكتوب (أثناء الكتابة) بدل القيمة المنسّقة */
function dateInputHTMLText(iso, act, text, attrs){
  var h = dateInputHTML(iso, act, attrs);
  if (text != null && String(text) !== '') h = h.replace('value="' + esc(fmtDate(iso)) + '"', 'value="' + esc(text) + '"');
  return h;
}
function fmtDateTime(v){
  if (!v) return '';
  var t = String(v);
  if (t.length > 10) return fmtDate(t.slice(0,10)) + ' ' + t.slice(11,16);
  return fmtDate(t);
}
function addDays(iso, k){
  var d = new Date(iso + 'T00:00:00');
  d.setDate(d.getDate() + k);
  return d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2,'0') + '-' + String(d.getDate()).padStart(2,'0');
}
function monthStart(iso){ return String(iso).slice(0,7) + '-01'; }
function daysBetween(a, b){
  var d1 = new Date(a + 'T00:00:00'), d2 = new Date(b + 'T00:00:00');
  return Math.round((d2 - d1) / 86400000);
}
var AR_DAYS = ['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'];
var AR_MONTHS = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
function dayName(iso){
  var d = new Date(iso + 'T00:00:00');
  return AR_DAYS[d.getDay()];
}

/* ---------- runtime state ---------- */
var S = {
  dbs: {},          // id -> {id, name, shop, created, demo, tables:{}, schemas:{}}
  cur: null,
  user: null,
  route: 'home',
  params: {},
  cart: [],         // pos lines
  cartDiscount: 0,
  cartCustomer: 'عميل نقدي',
  cartPhone: '',
  heldCart: null,
  loginRequired: true,
  pwChanged: false,
  storage: 'idb'    // idb | ls | mem
};

function cur(){ return S.dbs[S.cur]; }
function T(name){
  var d = cur();
  if (!d.tables[name]) d.tables[name] = [];
  return d.tables[name];
}
function cols(name){
  var d = cur();
  if (d.schemas[name]) return d.schemas[name];
  var rows = d.tables[name] || [];
  return rows.length ? Object.keys(rows[0]) : [];
}
function row(name, obj){
  var r = {};
  cols(name).forEach(function(c){ r[c] = ''; });
  for (var k in obj) if (Object.prototype.hasOwnProperty.call(obj, k)) r[k] = obj[k];
  return r;
}
function uid(name){
  var mx = 0, rows = T(name);
  for (var i = 0; i < rows.length; i++) { var v = parseInt(rows[i].id, 10); if (v > mx) mx = v; }
  return String(mx + 1);
}

/* ---------- persistence ---------- */
var IDB_NAME = 'awg_shop_v1', IDB_STORE = 'kv';
var _idb = null, _saveTimer = null, _savePending = false;

function idbOpen(){
  return new Promise(function(res, rej){
    if (!window.indexedDB) return rej(new Error('no idb'));
    var req = indexedDB.open(IDB_NAME, 1);
    req.onupgradeneeded = function(){ req.result.createObjectStore(IDB_STORE); };
    req.onsuccess = function(){ res(req.result); };
    req.onerror = function(){ rej(req.error || new Error('idb error')); };
    req.onblocked = function(){ rej(new Error('idb blocked')); };
  });
}
function idbGet(key){
  return new Promise(function(res, rej){
    var tx = _idb.transaction(IDB_STORE, 'readonly');
    var rq = tx.objectStore(IDB_STORE).get(key);
    rq.onsuccess = function(){ res(rq.result); };
    rq.onerror = function(){ rej(rq.error); };
  });
}
function idbPut(key, val){
  return new Promise(function(res, rej){
    var tx = _idb.transaction(IDB_STORE, 'readwrite');
    var rq = tx.objectStore(IDB_STORE).put(val, key);
    rq.onsuccess = function(){ res(true); };
    rq.onerror = function(){ rej(rq.error); };
  });
}
function idbKeys(){
  return new Promise(function(res, rej){
    var tx = _idb.transaction(IDB_STORE, 'readonly');
    var rq = tx.objectStore(IDB_STORE).getAllKeys();
    rq.onsuccess = function(){ res(rq.result || []); };
    rq.onerror = function(){ rej(rq.error); };
  });
}
function idbDel(key){
  return new Promise(function(res, rej){
    var tx = _idb.transaction(IDB_STORE, 'readwrite');
    var rq = tx.objectStore(IDB_STORE).delete(key);
    rq.onsuccess = function(){ res(true); };
    rq.onerror = function(){ rej(rq.error); };
  });
}
function lsGet(){ try { var v = localStorage.getItem('awg_shop_state'); return v ? JSON.parse(v) : null; } catch(e){ return null; } }
function lsPut(val){ try { localStorage.setItem('awg_shop_state', JSON.stringify(val)); return true; } catch(e){ return false; } }

/* ---------- وضع السيرفر: البيانات على جهاز واحد والأجهزة بتقرأ منه ---------- */
var SRV = { on: !!window.__SHOP_SERVER__, base: '', ver: 0, cid: '', timer: null, fails: 0, lastApply: 0, token: '', needLogin: false };
try { SRV.cid = sessionStorage.getItem('awg_cid') || ('c' + Math.random().toString(36).slice(2, 10)); sessionStorage.setItem('awg_cid', SRV.cid); } catch(e){ SRV.cid = 'c0'; }
try { SRV.token = localStorage.getItem('awg_srv_token') || ''; } catch(e){}
function srvAuthHeaders(extra){
  var h = extra || {};
  h['X-Client-Id'] = SRV.cid;
  if (SRV.token) h['Authorization'] = 'Bearer ' + SRV.token;
  return h;
}
function srvSetToken(t){ SRV.token = String(t || ''); try { localStorage.setItem('awg_srv_token', SRV.token); } catch(e){} }
function srvLogout(){ srvSetToken(''); SRV.needLogin = true; S.user = null; try { renderLogin(); } catch(e){} }
/* 2.1.76: تغيير كلمة السر في وضع السيرفر — قراءة ثم كتابة بنسخة صحيحة،
   إعادة محاولة عند التعارض، وتأكيد إن الهاش اتخزن فعلًا على السيرفر. */
function srvWritePassword(name, hash){
  var nm = String(name || '').trim().toLowerCase();
  var attempt = function(tries){
    return fetch(SRV.base + '/api/state', { cache: 'no-store', headers: srvAuthHeaders() })
      .then(function(r){ if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(function(st){
        var data = st.data || {};
        var dbs = data.dbs || {};
        var key = data.cur || Object.keys(dbs)[0];
        var tbl = (dbs[key] && dbs[key].tables) || {};
        var sg = tbl.signup || [];
        var row = sg.filter(function(x){ return String(x.user_name || '').trim().toLowerCase() === nm; })[0];
        if (!row) throw new Error('المستخدم مش موجود على السيرفر');
        row.user_password = hash;
        row.fail_count = '0'; row.lock_until = '0';
        var ad = (tbl.app_data || [])[0]; if (ad) ad.gama_default_pw = '0';
        return fetch(SRV.base + '/api/state', { method: 'POST', cache: 'no-store',
            headers: srvAuthHeaders({ 'Content-Type': 'application/json' }),
            body: JSON.stringify({ version: st.version, data: data }) })
          .then(function(r){ return r.json().then(function(j){ j.__status = r.status; return j; }); })
          .then(function(j){
            if (j.__status === 409 && tries > 0) return attempt(tries - 1);
            if (j.__status === 403) throw new Error(j.error || 'مش من صلاحيتك');
            if (j.__status !== 200) throw new Error(j.error || ('HTTP ' + j.__status));
            return fetch(SRV.base + '/api/state', { cache: 'no-store', headers: srvAuthHeaders() })
              .then(function(r){ return r.json(); })
              .then(function(st2){
                var d2 = st2.data || {}, k2 = d2.cur || Object.keys(d2.dbs)[0];
                var sg2 = ((d2.dbs[k2] || {}).tables || {}).signup || [];
                var r2 = sg2.filter(function(x){ return String(x.user_name || '').trim().toLowerCase() === nm; })[0];
                if (!r2 || String(r2.user_password) !== String(hash)) throw new Error('التغيير مااتحفظش على السيرفر');
                SRV.ver = st2.version;
                srvApply(d2);
                return { ok: true, version: st2.version };
              });
          });
      })
      .catch(function(e){ return { ok: false, error: String((e && e.message) || e) }; });
  };
  return attempt(2);
}
/* مسار واحد لكل تغيير كلمة سر: سيرفر أو محلي */
function savePasswordHash(userName, hash, plain, oldPlain){
  if (typeof SRV !== 'undefined' && SRV.on){
    var me = String((S.user && S.user.username) || '').toLowerCase();
    var target = String(userName || '').toLowerCase();
    /* 1.0.9: المستخدم بيغيّر كلمته بنفسه → مسار السيرفر المخصص (مسموح لأي مستخدم مسجّل)،
       مش كتابة الحالة المركزية اللي للمدير بس */
    if (target === me && plain && typeof srvSelfPassword === 'function') return srvSelfPassword(plain, oldPlain || '');
    if (typeof srvWritePassword === 'function') return srvWritePassword(userName, hash);
  }
  return Promise.resolve({ ok: true, local: true });
}
/* تغيير المستخدم لكلمة سره على السيرفر: /api/password — بيرجّع توكن جديد فالدخول مايقعش */
function srvSelfPassword(plain, oldPlain){
  return fetch(SRV.base + '/api/password', { method: 'POST', cache: 'no-store',
      headers: srvAuthHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({ pass: String(plain || ''), old: String(oldPlain || '') }) })
    .then(function(r){ return r.json().then(function(j){ j.__status = r.status; return j; }); })
    .then(function(j){
      if (j.__status !== 200) return { ok: false, error: j.error || 'تعذّر تغيير كلمة السر' };
      if (j.token) srvSetToken(j.token);
      SRV.ver = j.version || 0;
      if (j.data) srvApply(j.data);
      return { ok: true, self: true };
    })
    .catch(function(){ return { ok: false, error: 'السيرفر مش شغال' }; });
}

/* دخول على السيرفر: السيرفر هو اللي بيتحقق وبيطلع توكن */
function srvLogin(user, pass){
  return fetch(SRV.base + '/api/login', { method: 'POST', cache: 'no-store',
      headers: srvAuthHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({ user: String(user || ''), pass: String(pass || '') }) })
    .then(function(r){ return r.json().then(function(j){ j.__status = r.status; return j; }); })
    .then(function(j){
      /* 1.0.5: gama بكلمة السر الافتراضية — السيرفر بيرفض أي حاجة لحد ما تتغير، فبنطلبها هنا */
      if (j.__status === 200 && j.mustChangePass && j.token){
        srvSetToken(j.token);
        var p1 = window.prompt('كلمة سر gama الافتراضية ممنوعة على السيرفر.\nاكتب كلمة سر جديدة (4 حروف على الأقل):');
        if (!p1) { srvSetToken(''); return { ok: false, error: 'لازم تغيّر كلمة سر gama الأول' }; }
        var p2 = window.prompt('أعد كتابة كلمة السر الجديدة:');
        if (String(p1) !== String(p2)) { srvSetToken(''); return { ok: false, error: 'التأكيد مش مطابق' }; }
        return fetch(SRV.base + '/api/password', { method: 'POST', cache: 'no-store',
            headers: srvAuthHeaders({ 'Content-Type': 'application/json' }),
            body: JSON.stringify({ pass: String(p1) }) })
          .then(function(r){ return r.json().then(function(x){ x.__status = r.status; return x; }); })
          .then(function(x){
            if (x.__status !== 200 || !x.token) { srvSetToken(''); return { ok: false, error: x.error || 'تعذّر تغيير كلمة السر' }; }
            srvSetToken(x.token);
            SRV.ver = x.version || 0;
            SRV.needLogin = false;
            if (x.data) srvApply(x.data);
            return { ok: true, user: j.user || user };
          });
      }
      if (j.__status !== 200 || !j.token) return { ok: false, error: j.error || 'اسم المستخدم أو كلمة السر غلط' };
      srvSetToken(j.token);
      SRV.ver = j.version || 0;
      SRV.needLogin = false;
      if (j.data) srvApply(j.data);
      return { ok: true, user: j.user || user };
    })
    .catch(function(){ return { ok: false, error: 'السيرفر مش شغال — اتأكد إن جهاز الكاشير مفتوح على نفس الشبكة' }; });
}

function srvGet(){
  return fetch(SRV.base + '/api/state', { cache: 'no-store', headers: srvAuthHeaders() })
    .then(function(r){ if (r.status === 401){ srvLogout(); throw new Error('401'); } if (r.status === 403){ throw new Error('مش من صلاحيتك'); } if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
    .then(function(j){ SRV.ver = j.version || 0; SRV.fails = 0; srvBanner(false); return j.data || null; })
    .catch(function(){ srvFail(); return null; });
}
function srvPut(snap){
  return fetch(SRV.base + '/api/state', { method: 'POST', cache: 'no-store',
      headers: srvAuthHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({ version: SRV.ver, data: snap }) })
    .then(function(r){ return r.json().then(function(j){ j.__status = r.status; return j; }); })
    .then(function(j){
      SRV.fails = 0; srvBanner(false);
      if (j.__status === 401){ srvLogout(); return false; }
      if (j.__status === 403){ try { toast(j.error || 'مش من صلاحيتك', 'bad'); } catch(e){} return false; }
      if (j.__status === 409 || j.conflict){ srvConflict(j); return false; }
      if (j.version != null) SRV.ver = j.version;
      return true;
    })
    .catch(function(){ srvFail(); return false; });
}
function srvConflict(j){
  try { toast('في تعديل من جهاز تاني — حدّث الصفحة', 'warn'); } catch(e){}
  if (j && j.data) srvApply(j.data);
  if (j && j.version != null) SRV.ver = j.version;
}
function srvApply(data){
  if (!data || !data.dbs || !Object.keys(data.dbs).length) return;
  S.dbs = data.dbs;
  S.cur = data.cur && data.dbs[data.cur] ? data.cur : Object.keys(data.dbs)[0];
  if (data.ui && S.ui){
    if (data.ui.look) S.ui.look = data.ui.look;
    if (data.ui.label) S.ui.label = data.ui.label;
    if (data.ui.printOn !== undefined) S.ui.printOn = data.ui.printOn;
    if (data.ui.autoPrint !== undefined) S.ui.autoPrint = data.ui.autoPrint;
    if (typeof applyLook === 'function') applyLook();
  }
  SRV.lastApply = Date.now();
  try { if (typeof render === 'function') render(); } catch(e){}
}
function srvFail(){
  SRV.fails++;
  if (SRV.fails >= 2) srvBanner(true);
}
function srvBanner(show){
  var el = document.getElementById('srv-down');
  if (!show){ if (el && el.parentNode) el.parentNode.removeChild(el); return; }
  if (el) return;
  el = document.createElement('div');
  el.id = 'srv-down';
  el.setAttribute('style', 'position:fixed;top:0;left:0;right:0;z-index:99999;background:#b42318;color:#fff;' +
    'font:600 15px/1.6 Cairo,system-ui,sans-serif;text-align:center;padding:8px;direction:rtl');
  el.textContent = 'السيرفر مش شغال — اتأكد إن جهاز الكاشير مفتوح على نفس الشبكة، وبعدين اعمل تحديث للصفحة';
  document.body.appendChild(el);
}
function srvPoll(){
  if (!SRV.on) return;
  if (SRV.timer) clearInterval(SRV.timer);
  SRV.timer = setInterval(function(){
    if (document.hidden) return;
    fetch(SRV.base + '/api/state?ver=' + SRV.ver, { cache: 'no-store', headers: srvAuthHeaders() })
      .then(function(r){ if (r.status === 401){ srvLogout(); throw new Error('401'); } if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(function(j){
        SRV.fails = 0; srvBanner(false);
        if (j && j.unchanged) return;
        if (j && j.data){ SRV.ver = j.version || SRV.ver; srvApply(j.data); }
      })
      .catch(function(){ srvFail(); });
  }, 4000);
}

function snapshot(){
  return { dbs: S.dbs, cur: S.cur, loginRequired: S.loginRequired, version: VERSION,
           session: S.user ? S.user.username : null, pwChanged: !!S.pwChanged,
           ui: { look: S.ui.look, label: S.ui.label, printOn: S.ui.printOn, autoPrint: S.ui.autoPrint } };
}

function save(){
  window.__DATA_VER = (window.__DATA_VER || 0) + 1;
  if (typeof integritySchedule === 'function') integritySchedule();
  _savePending = true;
  if (_saveTimer) return;
  _saveTimer = setTimeout(function(){ _saveTimer = null; flushSave(); }, 400);
}
/* حفظ مؤجّل (كان مستخدم في 4 أماكن بدون تعريف — كان بيوقف الاستيراد والبيع) */
function saveSoon(){ save(); }
function flushSave(){
  if (!_savePending) return;
  _savePending = false;
  if (FS.handle && FS.state === 'ok') fsWrite();
  var snap = snapshot();
  if (S.storage === 'srv'){ srvPut(snap); if (typeof bkAfterChange === 'function') bkAfterChange(); return; }
  if (S.storage === 'idb' && _idb){
    idbPut('state', snap).catch(function(){ S.storage = 'ls'; });
  }
  if (S.storage !== 'idb') { if (!lsPut(snap)) S.storage = 'mem'; }
  if (typeof bkAfterChange === 'function') bkAfterChange();
}

function loadState(){
  if (S.storage === 'srv') return srvGet();
  return (S.storage === 'idb' && _idb ? idbGet('state').catch(function(){ return null; }) : Promise.resolve(null))
    .then(function(st){
      if (st && st.dbs) return st;
      var ls = lsGet();
      if (ls && ls.dbs) { S.storage = 'ls'; return ls; }
      return null;
    });
}

/* ---------- ملف بيانات على الجهاز (File System Access) ---------- */
var FS = { handle: null, state: 'off', last: '' };

function backupPayload(){
  var d = cur();
  return JSON.stringify({ app: 'awg-shop', version: VERSION, name: d.name, tables: d.tables,
    schemas: d.schemas, saved_at: new Date().toISOString() });
}
function fsWrite(){
  if (!FS.handle) return;
  try {
    FS.handle.createWritable().then(function(w){
      return w.write(backupPayload()).then(function(){ return w.close(); });
    }).then(function(){
      FS.state = 'ok';
      FS.last = new Date().toISOString();
      if (S.route === 'settings') { var el = document.getElementById('fs-status'); if (el) el.innerHTML = fsStatusHTML(); }
    }).catch(function(e){ FS.state = 'err'; });
  } catch(e){ FS.state = 'err'; }
}
function fsStatusHTML(){
  if (!fsSupported()) return '<span class="pill warn">غير متاح على ملف مباشر</span>';
  if (!window.showSaveFilePicker) return '<span class="pill warn">المتصفح لا يدعم</span>';
  if (!FS.handle) return '<span class="pill gray">غير مرتبط</span>';
  if (FS.state === 'err') return '<span class="pill bad">يحتاج إذنًا</span>';
  return '<span class="pill ok">يُحفظ تلقائيًا</span>' + (FS.last ? ' <span class="tsub">' + FS.last.slice(11, 16) + '</span>' : '');
}
/* File System Access متاح فعلًا؟ (ملف مباشر file:// بيتعامل معاه المتصفح بحذر) */
function fsSupported(){
  try {
    if (location.protocol === 'file:') return false;   /* فتح shop.html من الملف مباشرة */
    return !!window.showSaveFilePicker;
  } catch(e){ return false; }
}
function fsRestoreHandle(){
  if (!_idb) return Promise.resolve(null);
  if (!fsSupported()) return Promise.resolve(null);
  return idbGet('fshandle').then(function(h){
    if (!h) return null;
    FS.handle = h;
    if (h.queryPermission){
      return h.queryPermission({ mode: 'readwrite' }).then(function(p){
        FS.state = (p === 'granted') ? 'ok' : 'ask';
        return h;
      }).catch(function(){ FS.state = 'ask'; return h; });
    }
    return h;
  }).catch(function(){ return null; });
}

/* ---------- seed ---------- */
/* هل إحنا جوه نسخة ويندوز المثبتة (WebView2 host) ولا نسخة الويب؟ */
function isDesktopApp(){
  try {
    if (window.chrome && window.chrome.webview) return true;
  } catch(e){}
  return false;
}
function seedState(){
  var seed = window.__SEED__ || {tables:{}, schemas:{}};
  var id = 'db1';
  var shop = (seed.tables.info && seed.tables.info[0]) ? seed.tables.info[0] : {};
  var d = {
    id: id,
    name: seed.name || (shop.name ? shop.name : 'المحل'),
    shop: shop.name || 'المحل',
    created: nowISO(),
    demo: !!seed.demo,
    tables: {},
    schemas: {}
  };
  for (var k in seed.tables) if (Object.prototype.hasOwnProperty.call(seed.tables, k)) {
    d.tables[k] = seed.tables[k];
    d.schemas[k] = seed.schemas[k] || (seed.tables[k][0] ? Object.keys(seed.tables[k][0]) : []);
  }
  for (var k2 in seed.schemas) if (!d.schemas[k2]) d.schemas[k2] = seed.schemas[k2];
  /* النسخة المثبتة على ويندوز تبدأ فاضية: نفس الجداول والأعمدة بالحرف، بدون أي صفوف.
     البيانات التجريبية تفضل في نسخة الويب (الديمو) بس. */
  if (isDesktopApp()){
    for (var k3 in d.tables) if (Object.prototype.hasOwnProperty.call(d.tables, k3)) d.tables[k3] = [];
    d.demo = false;
    d.name = (seed.tables && seed.tables.info && seed.tables.info[0] && seed.tables.info[0].name) ? String(seed.tables.info[0].name) : 'المحل';
  }
  S.dbs = {}; S.dbs[id] = d; S.cur = id;
  S.loginRequired = true;
}

/* ---------- SQL dump parser ---------- */
function parseDump(sql){
  var out = { tables: {}, schemas: {} };
  var i = 0, len = sql.length;

  function skipSpace(){
    while (i < len){
      var c = sql[i];
      if (c === ' ' || c === '\n' || c === '\r' || c === '\t') { i++; continue; }
      if (c === '-' && sql[i+1] === '-'){ while (i < len && sql[i] !== '\n') i++; continue; }
      if (c === '#'){ while (i < len && sql[i] !== '\n') i++; continue; }
      if (c === '/' && sql[i+1] === '*'){ var e = sql.indexOf('*/', i+2); i = (e < 0 ? len : e+2); continue; }
      break;
    }
  }
  function readStatement(){
    var start = i, quote = null;
    while (i < len){
      var c = sql[i];
      if (quote){
        if (c === '\\') { i += 2; continue; }
        if (c === quote){
          if (sql[i+1] === quote) { i += 2; continue; }
          quote = null; i++; continue;
        }
        i++; continue;
      }
      if (c === "'" || c === '"' || c === '`') { quote = c; i++; continue; }
      if (c === ';') { var st = sql.slice(start, i); i++; return st; }
      i++;
    }
    return sql.slice(start);
  }
  function unquote(tok){
    var q = tok[0];
    var body = tok.slice(1, -1);
    var out2 = '', k = 0;
    while (k < body.length){
      var c = body[k];
      if (c === '\\'){
        var d = body[k+1];
        if (d === 'n') out2 += '\n';
        else if (d === 'r') out2 += '\r';
        else if (d === 't') out2 += '\t';
        else if (d === '0') out2 += '\0';
        else out2 += (d == null ? '' : d);
        k += 2; continue;
      }
      if (c === q && body[k+1] === q) { out2 += q; k += 2; continue; }
      out2 += c; k++;
    }
    return out2;
  }
  function parseTuples(str){
    // str is the text after VALUES
    var rows = [], p = 0, L = str.length;
    while (p < L){
      while (p < L && str[p] !== '(') p++;
      if (p >= L) break;
      p++;
      var vals = [];
      while (p < L){
        while (p < L && (str[p] === ' ' || str[p] === '\n' || str[p] === '\r' || str[p] === '\t' || str[p] === ',')) p++;
        if (p >= L) break;
        if (str[p] === ')') { p++; break; }
        var c = str[p];
        if (c === "'" || c === '"'){
          var q = c, start2 = p, k = p + 1;
          while (k < L){
            if (str[k] === '\\') { k += 2; continue; }
            if (str[k] === q){
              if (str[k+1] === q) { k += 2; continue; }
              k++; break;
            }
            k++;
          }
          vals.push(unquote(str.slice(start2, k)));
          p = k;
        } else {
          var st = p;
          while (p < L && str[p] !== ',' && str[p] !== ')') p++;
          var raw = str.slice(st, p).trim();
          if (/^NULL$/i.test(raw)) vals.push(null);
          else vals.push(raw);
        }
      }
      rows.push(vals);
    }
    return rows;
  }

  var guard = 0;
  while (i < len && guard < 200000){
    guard++;
    skipSpace();
    if (i >= len) break;
    var stmt = readStatement();
    if (!stmt) continue;
    var t = stmt.replace(/^\s+/, '');

    var mCreate = /^CREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?[`"]?([\w$]+)[`"]?\s*\(/i.exec(t);
    if (mCreate){
      var tname = mCreate[1];
      var bodyStart = t.indexOf('('), bodyEnd = t.lastIndexOf(')');
      var body = bodyStart >= 0 && bodyEnd > bodyStart ? t.slice(bodyStart+1, bodyEnd) : '';
      var parts = splitTopLevel(body);
      var cs = [];
      for (var pi = 0; pi < parts.length; pi++){
        var line = parts[pi].trim();
        if (!line) continue;
        if (/^(PRIMARY|UNIQUE|KEY|INDEX|CONSTRAINT|FULLTEXT|SPATIAL|FOREIGN|CHECK)\b/i.test(line)) continue;
        var mc = /^[`"]?([\w$]+)[`"]?\s+/.exec(line);
        if (mc) cs.push(mc[1]);
      }
      out.schemas[tname] = cs;
      if (!out.tables[tname]) out.tables[tname] = [];
      continue;
    }

    var mIns = /^INSERT\s+(?:IGNORE\s+)?INTO\s+[`"]?([\w$]+)[`"]?\s*(\([^)]*\))?\s*VALUES\s*/i.exec(t);
    if (mIns){
      var tn = mIns[1];
      var colList = null;
      if (mIns[2]){
        colList = mIns[2].slice(1, -1).split(',').map(function(x){ return x.trim().replace(/^[`"]|[`"]$/g, ''); });
      }
      if (!out.schemas[tn] || !out.schemas[tn].length) out.schemas[tn] = colList || [];
      if (!out.tables[tn]) out.tables[tn] = [];
      var vals = parseTuples(t.slice(mIns[0].length));
      var cnames = colList || out.schemas[tn];
      for (var vi = 0; vi < vals.length; vi++){
        var o = {}, arr = vals[vi];
        for (var ci = 0; ci < cnames.length; ci++) o[cnames[ci]] = arr[ci] === undefined ? '' : arr[ci];
        out.tables[tn].push(o);
      }
      continue;
    }
    // ignore everything else (SET, LOCK, ALTER, DROP, CREATE INDEX ...)
  }
  return out;
}

function splitTopLevel(str){
  var out = [], depth = 0, start = 0, quote = null;
  for (var i = 0; i < str.length; i++){
    var c = str[i];
    if (quote){
      if (c === '\\') { i++; continue; }
      if (c === quote) quote = null;
      continue;
    }
    if (c === "'" || c === '"' || c === '`') { quote = c; continue; }
    if (c === '(') depth++;
    else if (c === ')') depth--;
    else if (c === ',' && depth === 0) { out.push(str.slice(start, i)); start = i + 1; }
  }
  out.push(str.slice(start));
  return out;
}

/* ---------- domain logic ---------- */
function itemsIndex(){
  var idx = {};
  var rows = T('item');
  for (var i = 0; i < rows.length; i++) idx[rows[i].id] = rows[i];
  return idx;
}
function findItem(id){ return itemsIndex()[String(id)] || null; }
/* مين الصنف اللي الباركود بيخصه: item_id (الجديد) وإلا id (بيانات البرنامج القديم) */
function barItemId(b){
  if (!b) return '';
  if (b.item_id !== undefined && b.item_id !== null) return String(b.item_id);
  return String(b.id == null ? '' : b.id);
}
/* باركودات مش مربوطة بأي صنف — مش بتشتغل في البيع */
function unlinkedBarcodes(){
  var idx = itemsIndex();
  return T('barcodes').filter(function(b){ return !idx[barItemId(b)]; });
}
/* كل الأصناف المطابقة لكود: كود الصنف · باركود إضافي (barcodes.id = item.id) · اسم */
function itemsByCode(code){
  if (!code) return [];
  var c = String(code).trim();
  var rows = T('item'), out = [], seen = {};
  function add(it){ if (it && !seen[String(it.id)]){ seen[String(it.id)] = 1; out.push(it); } }
  for (var i = 0; i < rows.length; i++) if (String(rows[i].code).trim() === c) add(rows[i]);
  if (out.length) return out;
  /* الباركودات الإضافية: كل صف في barcodes بيخص الصنف اللي نفس الـid بتاعه */
  var bars = T('barcodes');
  var byId = {};
  for (var k = 0; k < rows.length; k++) byId[String(rows[k].id)] = rows[k];
  for (var j = 0; j < bars.length; j++){
    if (String(bars[j].bars).trim() === c) add(byId[barItemId(bars[j])]);
  }
  if (out.length) return out;
  for (var m = 0; m < rows.length; m++) if (String(rows[m].name).trim() === c) add(rows[m]);
  return out;
}
function itemByCode(code){
  var list = itemsByCode(code);
  return list.length ? list[0] : null;
}
/* الأكواد المكررة في البيانات الحالية */
function duplicateCodes(){
  var map = {};
  (T('item') || []).forEach(function(it){
    var c = String(it.code || '').trim();
    if (!c) return;
    (map[c] = map[c] || []).push(it);
  });
  var out = [];
  Object.keys(map).forEach(function(c){ if (map[c].length > 1) out.push({ code: c, items: map[c] }); });
  return out.sort(function(a, b){ return b.items.length - a.items.length; });
}
/* منع البيع بأكتر من المتاح — يترجع النص المسموح، ورسالة لو تجاوز */
function allowNegativeStock(){
  var a = (typeof appData === 'function' ? appData() : {});
  return String(a.allow_neg || '0') === '1';
}
function qtyLimit(itemId){
  var it = findItem(itemId);
  if (!it) return null;
  if (allowNegativeStock()) return null;
  return round2(n(it.count));
}
function clampQty(itemId, qty, name){
  var lim = qtyLimit(itemId);
  if (lim === null) return round3(qty);
  if (qty > lim + 0.0001){
    try { toast('الكمية أكبر من المتاح — المتاح ' + fmt(lim) + (name ? ' في «' + name + '»' : ''), 'bad'); } catch(e){}
    return lim < 0 ? 0 : round3(lim);
  }
  return round3(qty);
}
/* فحص المخزون قبل أي حفظ: مجموع السطور لكل صنف مقابل المتاح */
function stockProblem(lines){
  var want = {};
  (lines || []).forEach(function(l){
    if (!l) return;
    var id = String(l.itemId);
    want[id] = (want[id] || 0) + n(l.qty);
  });
  for (var id in want){
    var it = findItem(id);
    if (!it) return 'الصنف غير موجود في المخزون — امسحه من الفاتورة';
    if (want[id] <= 0) return 'الكمية لازم تكون أكبر من صفر';
    var have = n(it.count);
    if (want[id] > have + 0.0001) return 'المتاح من «' + it.name + '» ' + fmt(have) + ' بس';
  }
  return '';
}
function nextInvoiceNo(){
  var mx = 0, rows = T('invs');
  for (var i = 0; i < rows.length; i++){
    var mm = /(\d+)\s*$/.exec(String(rows[i].invoice || ''));
    if (mm){ var v = parseInt(mm[1], 10); if (v > mx) mx = v; }
  }
  return 'INV-' + pad5(mx + 1);
}
function nextBackNo(){
  var mx = 0, rows = T('back_no');
  for (var i = 0; i < rows.length; i++){
    var mm = /(\d+)\s*$/.exec(String(rows[i].recipt || ''));
    if (mm){ var v = parseInt(mm[1], 10); if (v > mx) mx = v; }
  }
  var bs = T('back_sales');
  for (var j = 0; j < bs.length; j++){
    var m2 = /(\d+)\s*$/.exec(String(bs[j].sales_invoice || ''));
    if (m2){ var v2 = parseInt(m2[1], 10); if (v2 > mx) mx = v2; }
  }
  return 'back-' + pad5(mx + 1);
}
function invoiceLines(invNo){
  var out = [], rows = T('daily_sales');
  for (var i = 0; i < rows.length; i++) if (String(rows[i].invoice) === String(invNo)) out.push(rows[i]);
  return out;
}
function invoiceHead(invNo){
  var rows = T('invs');
  for (var i = 0; i < rows.length; i++) if (String(rows[i].invoice) === String(invNo)) return rows[i];
  return null;
}
function payAmt(r){ return n(r.paid) || n(r.price); }
function invoicePaid(invNo){
  var rows = T('customer_payment'), sum = 0;
  for (var i = 0; i < rows.length; i++) if (String(rows[i].invoice) === String(invNo)) sum += payAmt(rows[i]);
  return round2(sum);
}
function lineNet(l){ return round2(n(l.count) * n(l.price) - n(l.discount)); }

function cartTotals(cart, extraDiscount){
  var sub = 0, disc = 0, cost = 0, qty = 0;
  for (var i = 0; i < cart.length; i++){
    var l = cart[i];
    sub += round2(n(l.qty) * n(l.price));
    disc += n(l.disc);
    cost += n(l.qty) * n(l.cost);
    qty += n(l.qty);
  }
  var total = round2(sub - disc - n(extraDiscount || 0));
  return { sub: round2(sub), disc: round2(disc), extra: round2(n(extraDiscount||0)), total: total, cost: round2(cost), qty: qty, profit: round2(total - cost) };
}

/* توزيع خصم الفاتورة على السطور بالنسبة، لأقرب قرش، والمجموع بالظبط = الخصم */
function allocDiscount(lines, extra){
  var n_ = (lines || []).length;
  var out = [], totals = [], sum = 0, i;
  for (i = 0; i < n_; i++){
    var t = round2(n(lines[i].qty) * n(lines[i].price) - n(lines[i].disc));
    totals.push(t); sum += t;
  }
  extra = round2(n(extra));
  if (!n_ || extra <= 0 || sum <= 0) { for (i = 0; i < n_; i++) out.push(0); return out; }
  var raw = totals.map(function(t){ return extra * t / sum; });
  var floored = raw.map(function(x){ return Math.floor(x * 100 + 1e-6) / 100; });
  var used = floored.reduce(function(a, b){ return a + b; }, 0);
  var rem = round2(extra - used);
  var order = raw.map(function(x, i){ return { i: i, frac: round2(x - floored[i]) }; })
                 .sort(function(a, b){ return b.frac - a.frac; });
  var k = 0;
  while (rem > 0.004 && order.length && k < 100000){
    var idx = order[k % order.length].i;
    if (floored[idx] + 0.01 <= totals[idx] + 0.001){ floored[idx] = round2(floored[idx] + 0.01); rem = round2(rem - 0.01); }
    k++;
  }
  return floored;
}
function saveSale(opt){
  var cart = opt.lines, date = normDay(opt.date) || nowISO();
  var __sp = stockProblem(cart);
  if (__sp && !allowNegativeStock()){ try { toast(__sp, 'bad'); } catch(e){} return null; }
  return opWrite('بيع', function(){
    var tt = cartTotals(cart, opt.extraDiscount);
    var inv = nextInvoiceNo();
    var isCredit = opt.pay === 'credit';
    var paid = isCredit ? n(opt.paidNow) : tt.total;

    var newInvId = uid('invs');
    txPush('invs', { id: newInvId, invoice: inv, discount: s(tt.disc + tt.extra),
      invoice_date: date, total: s(tt.total), method: isCredit ? 'credit' : (['instapay','vodafone','card'].indexOf(opt.method) >= 0 ? opt.method : 'cash'),
      user: currentUserName(), src: 'app', ref: opt.ref || '', customer: opt.customer || '' });
    if (typeof focusNewRow === 'function') focusNewRow('invs', newInvId);

    /* خصم الفاتورة بيتوزع على السطور عشان مجموع التقارير يساوي الفاتورة بالظبط */
    var shares = allocDiscount(cart, tt.extra);
    for (var i = 0; i < cart.length; i++){
      var l = cart[i];
      var share = n(shares[i]);
      var lineTotal = round2(n(l.qty) * n(l.price) - n(l.disc) - share);
      var profit = round2((n(l.price) - n(l.cost)) * n(l.qty) - n(l.disc) - share);
      txPush('daily_sales', {
        id: uid('daily_sales'), count: s(n(l.qty)), item_name: l.name, price: s(n(l.price)),
        total: s(lineTotal), date: date, stat: isCredit ? 'آجل' : 'نقدى', invoice: inv,
        profit: s(profit), discount: s(round2(n(l.disc) + share)), price_per_one: s(n(l.qty) ? round2(lineTotal / n(l.qty)) : 0),
        item_id: s(l.itemId), item_code: s(l.code), back_count: '0',
        method: isCredit ? 'credit' : (['instapay','vodafone','card'].indexOf(opt.method) >= 0 ? opt.method : 'cash'), src: 'app'
      });
      var it = findItem(l.itemId);
      if (it) txSet(it, 'count', s(round2(n(it.count) - n(l.qty))));
    }

    if (isCredit){
      txPush('debt', { id: uid('debt'), invoice: inv, name: opt.customer || 'عميل', phone: opt.phone || '',
        paid: s(paid), allmoney: s(tt.total), remain: s(round2(tt.total - paid)), date: date });
      /* دفعة مقدمة على الحساب: تتسجل تحصيل عشان تبان في التقفيلة وكشف الحساب */
      if (paid > 0){
        txPush('customer_payment', { id: uid('customer_payment'), name: opt.customer || 'عميل', phone: opt.phone || 'لايوجد',
          paid: s(paid), description: 'دفعة على فاتورة آجلة ' + inv, pay_date: date, invoice: inv });
      }
    } else {
      txPush('customer_payment', { id: uid('customer_payment'), name: opt.customer || 'عميل نقدي', phone: opt.phone || 'لايوجد',
        paid: s(tt.total), description: 'اجمالى قيمة الفاتورة رقم ' + inv + ' ', pay_date: date, invoice: inv });
    }
    auditAdd('بيع', 'invoice', inv, '', fmt(tt.total) + ' ج.م · ' + cart.length + ' سطر', '');
    /* 2.1.76: أي سعر اتعدّل في السطر بيتسجل بالاسم والقديم والجديد ورقم الفاتورة */
    try {
      cart.forEach(function(l){
        if (l.__oldPrice !== undefined && round2(n(l.__oldPrice)) !== round2(n(l.price))){
          auditAdd('تعديل سعر في فاتورة', 'price', inv, s(round2(n(l.__oldPrice))), s(round2(n(l.price))),
            l.name + ' · ' + fmtQty(l.qty) + ' وحدة');
        }
      });
    } catch(e) {}
    return { invoice: inv, total: tt.total, discount: tt.disc + tt.extra };
  }, 'make_order');
}

/* الكمية المسموح إرجاعها من صنف في فاتورة = المباع − المرتجع سابقًا */
function soldQtyOf(inv, itemId){
  var sold = 0, back = 0;
  T('daily_sales').forEach(function(r){
    if (String(r.invoice) === String(inv) && String(r.item_id) === String(itemId)){ sold += n(r.count); back += n(r.back_count); }
  });
  return round2(sold - back);
}
function saveReturn(opt){
  var date = normDay(opt.date) || nowISO();
  var user = currentUserName();
  var lines = (opt.lines || []).filter(function(l){ return n(l.qty) > 0; });
  if (!lines.length) return null;
  /* كل سطر ليه فاتورته — ممكن المستند يغطي أكتر من فاتورة */
  for (var k = 0; k < lines.length; k++){
    var l0 = lines[k];
    var inv0 = String(l0.inv || opt.invoice || '');
    var left = soldQtyOf(inv0, l0.itemId);
    if (n(l0.qty) > left + 0.0001){
      try { toast('الكمية المرتجعة من «' + l0.name + '» أكبر من المتاح للإرجاع (' + fmt(left) + ')', 'bad'); } catch(e){}
      return null;
    }
  }
  return opWrite('مرتجع', function(){
    var backNo = nextBackNo();
    var total = 0, perInv = {}, rowsMade = [];
    for (var i = 0; i < lines.length; i++){
      var l = lines[i];
      var inv = String(l.inv || opt.invoice || '');
      var unit = (l.netPrice === undefined || l.netPrice === null || l.netPrice === '') ? n(l.price) : n(l.netPrice);
      var lineTotal = round2(n(l.qty) * unit);
      total = round2(total + lineTotal);
      perInv[inv] = round2((perInv[inv] || 0) + lineTotal);
      var rec = { id: uid('back_sales'), item: l.name, count: s(n(l.qty)), price: s(unit),
        total: s(lineTotal), sales_invoice: backNo, invoice: inv, back_date: date,
        customer_name: l.customer || opt.customer || 'نقدى', phone: l.phone || opt.phone || '', user: user,
        reason: opt.reason || '', refund: '', refund_method: opt.refundMethod || '', src: 'app' };
      txPush('back_sales', rec);
      rowsMade.push(rec);
      /* الصنف ممكن ييجي بالـid أو بالكود أو بالاسم — بيانات قديمة كتير item_id فيها فاضي */
      var it = findItem(l.itemId);
      if (!it && l.code) it = (T('item') || []).filter(function(x){ return String(x.code == null ? '' : x.code).trim() === String(l.code).trim(); })[0];
      if (!it && l.name) it = (T('item') || []).filter(function(x){ return String(x.name == null ? '' : x.name).trim() === String(l.name).trim(); })[0];
      if (it) txSet(it, 'count', s(round2(n(it.count) + n(l.qty))));
      else { try { toast('المرتجع اتسجل بس <b>' + esc(l.name || '') + '</b> مش موجود في الأصناف — المخزون مش اتعدّل. راجع الصنف أو ضيفه.', 'warn'); } catch(e){} }
      var rows = T('daily_sales');
      for (var j = 0; j < rows.length; j++){
        var sameItem = (String(rows[j].item_id) === String(l.itemId) && String(l.itemId)) ||
                       (it && String(rows[j].item_id) === String(it.id)) ||
                       (String(rows[j].item_name || '').trim() === String(l.name || '').trim());
        if (String(rows[j].invoice) === inv && sameItem){
          txSet(rows[j], 'back_count', s(round2(n(rows[j].back_count) + n(l.qty))));
          break;
        }
      }
    }
    var appliedTotal = 0;
    Object.keys(perInv).forEach(function(iv){
      var amt = perInv[iv];
      var debt = T('debt').filter(function(d){ return String(d.invoice) === iv; })[0];
      if (!debt) return;
      var oldAll = n(debt.allmoney), oldPaid = n(debt.paid), oldRemain = n(debt.remain);
      var newAll = round2(oldAll - amt);
      if (newAll < 0) newAll = 0;
      appliedTotal = round2(appliedTotal + round2(Math.min(oldRemain > 0 ? oldRemain : 0, amt)));
      var newPaid = oldPaid > newAll ? newAll : oldPaid;
      txSet(debt, 'allmoney', s(newAll));
      txSet(debt, 'paid', s(newPaid));
      txSet(debt, 'remain', s(round2(newAll - newPaid)));
    });
    var refund = round2(total - appliedTotal);
    /* 2.1.65: الرد بيتكتب على السطر الحقيقي في الجدول (مش على النسخة اللي في الليد) */
    if (rowsMade.length){
      var firstId = rowsMade[0].id;
      var realRow = (T('back_sales') || []).filter(function(x){ return String(x.id) === String(firstId); })[0];
      if (realRow){
        txSet(realRow, 'refund', s(round2(refund)));
        txSet(realRow, 'refund_method', String(opt.refundMethod || 'cash'));
      }
    }
    txPush('back_no', { id: uid('back_no'), recipt: backNo });
    txPush('expense', { id: uid('expense'), name: 'قيمة المرتجعات فى الفاتورة رقم ' + backNo,
      price: s(round2(total)), status: 'مرتجع بيع', date: date });
    auditAdd('مرتجع', 'return', backNo, Object.keys(perInv).join(' · '), fmt(total) + ' ج.م' +
      (appliedTotal ? ' · خصم من الدين ' + fmt(appliedTotal) : '') + (refund ? ' · رد كاش ' + fmt(refund) : ''),
      (opt.reason || '') + (lines.length > 1 ? ' · ' + lines.length + ' سطر' : ''));
    return { backNo: backNo, total: round2(total), applied: round2(appliedTotal), refund: refund, lines: lines.length };
  }, 'invoices');
}

function savePurchase(opt){
  return opWrite('شراء', function(){
    var total = round2(n(opt.qty) * n(opt.price));
    txPush('items_purchases', { id: uid('items_purchases'), name: opt.name, qty: s(n(opt.qty)), price: s(n(opt.price)),
      total: s(total), confirm: '1', supplier: opt.supplier || '' });
    if (opt.itemId){
      var it = findItem(opt.itemId);
      if (it){
        txSet(it, 'count', s(round2(n(it.count) + n(opt.qty))));
        if (opt.updateCost && n(opt.price) > 0) txSet(it, 'itemCost', s(round2(n(opt.price))));
      }
    }
    /* 2.1.61: أي شراء باسم مورد يزوّد رصيده — نفس سلوك فاتورة التوريد */
    if (String(opt.supplier || '').trim()) { try { supplierAddBalance(String(opt.supplier).trim(), total); } catch(e){} }
    auditAdd('شراء', 'purchase', opt.name || '', '', fmt(total) + ' ج.م', opt.supplier || '');
    return { total: total };
  }, 'supplierPayment');
}

function deleteInvoice(invNo, reason){
  return opWrite('حذف فاتورة', function(){
    var lines = invoiceLines(invNo);
    var head = invoiceHead(invNo);
    var sum = lines.reduce(function(a, l){ return a + n(l.total); }, 0);
    for (var i = 0; i < lines.length; i++){
      var it = findItem(lines[i].item_id);
      if (it) txSet(it, 'count', s(round2(n(it.count) + n(lines[i].count))));
    }
    var d = cur();
    d.tables.daily_sales = T('daily_sales').filter(function(r){ return String(r.invoice) !== String(invNo); });
    d.tables.invs = T('invs').filter(function(r){ return String(r.invoice) !== String(invNo); });
    d.tables.customer_payment = T('customer_payment').filter(function(r){ return String(r.invoice) !== String(invNo); });
    d.tables.debt = T('debt').filter(function(r){ return String(r.invoice) !== String(invNo); });
    auditAdd('حذف فاتورة', 'invoice', invNo, fmt(head ? head.total : sum) + ' ج.م · ' + lines.length + ' سطر', 'محذوفة', reason || '');
    return { lines: lines.length, total: round2(sum) };
  }, 'editOrder');
}

/* رؤوس الفواتير في فترة — المصدر المعتمد لإجمالي المبيعات (قرار: الرأس هو اللي العميل اتحاسب عليه) */
function invoicesInRange(from, to){
  var rows = T('invs'), out = [];
  for (var i = 0; i < rows.length; i++){
    var dt = String(rows[i].invoice_date || '').slice(0,10);
    if (dt >= from && dt <= to) out.push(rows[i]);
  }
  return out;
}
function invoiceSalesInRange(from, to){ return sumBy(invoicesInRange(from, to), 'total'); }
/* الفرق بين رأس الفاتورة ومجموع سطورها — بالرقم (بيعالج تكرار أرقام الفواتير في البيانات القديمة) */
function invoiceHeadVsLines(){
  var byInv = {}, headByNo = {}, headCnt = {}, headDate = {}, out = [];
  (T('daily_sales') || []).forEach(function(l){
    var k = String(l.invoice); byInv[k] = round2((byInv[k] || 0) + n(l.total));
  });
  (T('invs') || []).forEach(function(h){
    var k = String(h.invoice);
    headByNo[k] = round2((headByNo[k] || 0) + n(h.total));
    headCnt[k] = (headCnt[k] || 0) + 1;
    if (!headDate[k]) headDate[k] = String(h.invoice_date || '').slice(0,10);
  });
  Object.keys(headByNo).forEach(function(k){
    var head = round2(headByNo[k]), lines = round2(byInv[k] || 0);
    var diff = round2(head - lines);
    if (Math.abs(diff) > 0.01) out.push({ inv: k, head: head, lines: lines, diff: diff, date: headDate[k] || '', heads: headCnt[k] || 1 });
  });
  return out;
}
function salesInRange(from, to){
  var rows = T('daily_sales'), out = [];
  for (var i = 0; i < rows.length; i++){
    var dt = String(rows[i].date).slice(0,10);
    if (dt >= from && dt <= to) out.push(rows[i]);
  }
  return out;
}
function sumBy(rows, key, filter){
  var sum = 0;
  for (var i = 0; i < rows.length; i++){
    if (filter && !filter(rows[i])) continue;
    sum += n(rows[i][key]);
  }
  return round2(sum);
}
function countInvoices(from, to){
  var rows = T('invs'), set = {};
  for (var i = 0; i < rows.length; i++){
    var dt = String(rows[i].invoice_date).slice(0,10);
    if (dt >= from && dt <= to) set[rows[i].invoice] = 1;
  }
  return Object.keys(set).length;
}
function expensesInRange(from, to){
  var rows = T('expense'), out = [];
  for (var i = 0; i < rows.length; i++){
    var dt = String(rows[i].date).slice(0,10);
    if (dt >= from && dt <= to) out.push(rows[i]);
  }
  return out;
}
/* المصروفات الحقيقية: صفوف جدول expense اللي مش «مرتجع بيع» (المرتجعات ليها جدولها) */
function expensesRealInRange(from, to){
  return expensesInRange(from, to).filter(function(e){ return String(e.status || '').trim() !== 'مرتجع بيع'; });
}
/* صفوف «مرتجع بيع» اللي البرنامج القديم سجّلها جوه جدول المصروفات */
function expensesLegacyReturnsInRange(from, to){
  return expensesInRange(from, to).filter(function(e){ return String(e.status || '').trim() === 'مرتجع بيع'; });
}
function returnsInRange(from, to){
  var rows = T('back_sales'), out = [];
  for (var i = 0; i < rows.length; i++){
    var dt = String(rows[i].back_date).slice(0,10);
    if (dt >= from && dt <= to) out.push(rows[i]);
  }
  return out;
}
function dataRange(){
  var rows = T('daily_sales'), mn = '', mx = '';
  for (var i = 0; i < rows.length; i++){
    var dt = String(rows[i].date).slice(0,10);
    if (!mn || dt < mn) mn = dt;
    if (!mx || dt > mx) mx = dt;
  }
  return { from: mn || nowISO(), to: mx || nowISO() };
}
function lastDataDate(){
  var r = dataRange();
  return r.to;
}
function lowStockItems(){
  var rows = T('item'), out = [];
  for (var i = 0; i < rows.length; i++){
    var al = n(rows[i].alert);
    if (n(rows[i].count) <= (al > 0 ? al : 3)) out.push(rows[i]);
  }
  out.sort(function(a, b){ return n(a.count) - n(b.count); });
  return out;
}
function stockValue(){
  var rows = T('item'), cost = 0, sell = 0;
  for (var i = 0; i < rows.length; i++){ cost += n(rows[i].count) * n(rows[i].itemCost); sell += n(rows[i].count) * n(rows[i].itemSellPrice); }
  return { cost: round2(cost), sell: round2(sell) };
}

/* ---------- users & permissions ---------- */
/* الصلاحيات: شاشات (تبدأ بـs_) وأفعال — كلها مفاتيح مستقلة في جدول permissions */
var PERM_SCREENS = [
  ['s_pos', 'الرئيسية (البيع)'], ['s_items', 'الأصناف'], ['s_stock', 'المخازن'],
  ['s_daily', 'الحركة اليومية'], ['s_invoices', 'الفواتير'], ['s_returns', 'المرتجعات'], ['s_stats', 'تقارير'],
  ['s_customers', 'حسابات'], ['s_expenses', 'مصروفات'], ['s_withdrawn', 'مسؤول النظام']
];
var PERM_ACTIONS = [
  ['sell', 'البيع وإتمام الفواتير'], ['discount', 'عمل خصم'], ['editOrder', 'إلغاء/حذف فاتورة'],
  ['payLater', 'البيع الآجل'], ['editPrice', 'تعديل سعر'], ['editQty', 'تعديل كمية/جرد'],
  ['editDeleteItem', 'إضافة/تعديل/مسح صنف'], ['restoreBk', 'استرجاع نسخة احتياطية'],
  ['users', 'إدارة المستخدمين'], ['shopData', 'تعديل بيانات المحل'], ['profits', 'عرض تقرير الأرباح'],
  ['quotes', 'عروض الأسعار'], ['returns', 'مرتجع بيع']
];
/* توافق مع المفاتيح القديمة (home/addItem/invoices/stock/reports/expense/customerPayment/supplierPayment/admin) */
var PERM_LEGACY = {
  s_pos: 'home', s_items: 'addItem', s_stock: 'stock', s_daily: 'home',
  s_invoices: 'invoices', s_returns: 'returns', s_stats: 'reports', s_customers: 'customerPayment',
  s_expenses: 'expense', s_withdrawn: 'admin',
  sell: 'make_order', users: 'admin', shopData: 'admin', restoreBk: 'admin'
};
var PERM_LABELS = PERM_SCREENS.concat(PERM_ACTIONS);
/* عكسي: الشاشات بتسأل بالمفاتيح القديمة (home/addItem/...) — نوصّلها بالمفتاح الجديد */
var PERM_NEW_OF = (function(){ var o = {}; Object.keys(PERM_LEGACY).forEach(function(nk){ o[PERM_LEGACY[nk]] = nk; }); return o; })();
var PERM_ROLES = {
  admin: { label: 'مدير', all: true },
  /* الكاشير: بيع · تعديل كمية (بالكسور) · طريقة الدفع · خصم السطر · طباعة · عروض أسعار — والمرتجع مقفول */
  cashier: { label: 'كاشير',
    on: ['s_pos', 's_returns', 'sell', 'editQty', 'discount', 'payLater', 'quotes', 'returns'],
    off: ['s_items', 's_stock', 's_daily', 's_invoices', 's_stats', 's_customers', 's_expenses', 's_withdrawn',
          'editOrder', 'editPrice', 'editDeleteItem', 'users', 'shopData', 'restoreBk', 'profits'] },
  accountant: { label: 'محاسب',
    on: ['s_stats', 'profits', 's_daily', 's_invoices', 's_returns', 's_customers', 's_expenses', 'quotes'],
    off: ['sell', 'discount', 'payLater', 'editQty', 'editOrder', 'editPrice', 'editDeleteItem', 'users', 'shopData', 'restoreBk', 's_withdrawn'] },
  store: { label: 'أمين مخزن', on: ['s_items', 's_stock', 'editDeleteItem', 'editQty', 'editPrice', 's_pos'], off: ['sell', 'discount', 'profits', 's_stats', 's_customers', 's_invoices', 's_daily', 'users', 'restoreBk'] }
};
function permOn(p, key){
  if (!p) return false;
  if (String(p.admin) === '1') return true;
  if (String(p[key]) === '1') return true;
  var lg = PERM_LEGACY[key];
  if (lg && String(p[lg]) === '1' && String(p[key]) !== '0') return true;
  var nk = PERM_NEW_OF[key];
  if (nk && String(p[nk]) === '1') return true;
  return false;
}
/* المفاتيح القديمة = مجموع (أو) المفاتيح الجديدة اللي بتغذّيها — مفتاح زي home بياخد من s_pos وs_daily */
function syncLegacyPerms(p){
  var on = {};
  Object.keys(PERM_LEGACY).forEach(function(nk){ if (String(p[nk]) === '1') on[PERM_LEGACY[nk]] = '1'; });
  Object.keys(PERM_LEGACY).forEach(function(nk){ p[PERM_LEGACY[nk]] = on[PERM_LEGACY[nk]] === '1' ? '1' : '0'; });
  return p;
}
function applyRoleTo(p, role){
  var r = PERM_ROLES[role];
  if (!r) return;
  PERM_LABELS.forEach(function(x){ p[x[0]] = r.all ? '1' : '0'; });
  if (r.all){ p.admin = '1'; return; }
  (r.on || []).forEach(function(k){ p[k] = '1'; });
  (r.off || []).forEach(function(k){ p[k] = '0'; });
  syncLegacyPerms(p);
  p.admin = '0';
}
/* اسم المستخدم اللي فاتح البرنامج دلوقتي (الاسم الظاهر، وإلا اسم الدخول) */
function currentUserName(){
  if (!S.user) return 'المستخدم';
  var u = S.user, disp = (u.perms && u.perms.display) || '';
  if (!disp){
    var r = T('permissions').filter(function(x){ return String(x.name) === String(u.username); })[0];
    if (r) disp = r.display || '';
  }
  return String(disp || u.username || 'المستخدم').trim() || 'المستخدم';
}
function permsOf(username){
  /* 2.1.70: حساب المطور gama كامل الصلاحيات دايماً ومش بيتعدّل */
  if (String(username || '').toLowerCase() === 'gama'){
    var gp = { name: 'gama', admin: '1', display: 'GAMA' };
    PERM_LABELS.forEach(function(x){ gp[x[0]] = '1'; });
    return gp;
  }
  var rows = T('permissions') || [];
  for (var i = 0; i < rows.length; i++) if (String(rows[i].name) === String(username)) return rows[i];
  /* مستخدم من غير صف صلاحيات: لو هو المستخدم الوحيد يبقى مدير، وإلا مفيش صلاحيات */
  var sg = T('signup') || [];
  if (sg.length <= 1){
    var p = { name: String(username || ''), admin: '1' };
    PERM_LABELS.forEach(function(x){ p[x[0]] = '1'; });
    return p;
  }
  return { name: '', admin: '0' };
}
function can(perm){
  if (!S.loginRequired || !S.user) return true;
  var uname = String(S.user.username || '');
  if (uname === 'admin') return true;
  /* صف الصلاحيات الحقيقي بيتقرأ كل مرة — التغيير بيسري من غير خروج ودخول */
  var rows = T('permissions') || [], row0 = null;
  for (var i = 0; i < rows.length; i++) if (String(rows[i].name) === uname) row0 = rows[i];
  if (!row0) return permOn(S.user.perms || {}, perm);
  return permOn(row0, perm);
}
/* حارس الأفعال: يمنع الفعل فعلًا (مش بإخفاء زرار) ويسجّله في التدقيق */
function need(perm, what){
  if (can(perm)) return true;
  try { toast('مالكش صلاحية: ' + (what || 'العملية دي'), 'bad'); } catch(e){}
  try { auditAdd('منع صلاحية', 'perm', perm, what || '', currentUserName(), ''); save(); } catch(e){}
  return false;
}
/* ---------- التكلفة والربح وأقصى خصم ---------- */
function cartCostOf(lines){
  var c = 0, noCost = 0;
  (lines || []).forEach(function(l){
    var qty = n(l.qty);
    if (n(l.cost) > 0) c += n(l.cost) * qty;
    else noCost += qty;
  });
  return { cost: round2(c), noCostQty: noCost };
}
function cartNetOf(lines, extraDisc){
  var net = 0;
  (lines || []).forEach(function(l){ net += n(l.price) * n(l.qty) - n(l.disc); });
  return round2(net - n(extraDisc));
}
function cartProfit(lines, extraDisc){
  var c = cartCostOf(lines), net = cartNetOf(lines, extraDisc);
  return { cost: c.cost, net: net, profit: round2(net - c.cost), noCostQty: c.noCostQty,
           pct: c.cost > 0 ? round2((net - c.cost) * 100 / c.cost) : null };
}
/* أقصى خصم إضافي بحيث الصافي ما ينزلش عن التكلفة */
function maxExtraDiscount(lines){
  var c = cartCostOf(lines), net = cartNetOf(lines, 0);
  return round2(Math.max(0, net - c.cost));
}
/* هل الفاتورة بتخسر؟ (التكلفة صفر أو غير مسجلة ما بتمنعش) */
function lossCheck(lines, extraDisc){
  var p = cartProfit(lines, extraDisc);
  var bad = [];
  (lines || []).forEach(function(l){
    var qty = n(l.qty);
    if (n(l.cost) <= 0) return;
    var lineNet = round2(round2(n(l.price) * qty) - n(l.disc));
    if (lineNet < n(l.cost) * qty) bad.push({ name: l.name, net: round2(lineNet), cost: round2(n(l.cost) * qty) });
  });
  return { loss: p.cost > 0 && p.net < p.cost, profit: p, badLines: bad };
}
var PAY_LABEL = { cash: 'نقدي', credit: 'آجل', instapay: 'انستا باي', vodafone: 'فودافون كاش', card: 'شبكة' };
/* تسجيل العميل تلقائيًا لو مش موجود (مقارنة بعد التطبيع) */
function customerNorm(x){ return String(x || '').replace(/[\u0640\s]+/g, ' ').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').trim().toLowerCase(); }
/* بحث عن عميل: بالموبايل الأول وبعدها بالاسم بعد التطبيع */
function findCustomer(name, phone){
  var p = normPhone(phone) || '';
  var cs = T('customers') || [], byName = null;
  for (var i = 0; i < cs.length; i++){
    var cp = String(cs[i].phone || '').trim();
    if (p && cp && normPhone(cp) === p) return cs[i];
    if (!byName && name && customerNorm(cs[i].name) === customerNorm(name)) byName = cs[i];
  }
  return byName;
}
function ensureCustomerRow(name, phone){
  name = String(name || '').trim();
  var p = normPhone(phone) || '';
  if (name === 'عميل نقدي') name = '';
  if (!name && !p) return null;
  if (!name) name = p;
  var hit = findCustomer(name, p);
  if (hit){
    if (p && (!hit.phone || String(hit.phone).trim() === 'لايوجد')){
      opWrite('تحديث عميل', function(){ txSet(hit, 'phone', p); return true; }, 'addItem');
    }
    return hit;
  }
  opWrite('عميل جديد', function(){
    txPush('customers', { id: uid('customers'), name: name, phone: p || 'لايوجد' });
    return true;
  }, 'addItem');
  return findCustomer(name, p);
}
/* ---------- أرصدة الموردين والتحصيل: دوال واحدة يستخدمها كل المسارات ---------- */
function supplierRow(name){
  var nm = customerNorm(name);
  return (T('b2b_accounts') || []).filter(function(x){ return customerNorm(x.name) === nm; })[0] || null;
}
/* رصيد المورد = توريد − مسدد − مرتجع شراء (بنحسبه من الحقول نفسها) */
function supplierBalance(row){
  if (!row) return 0;
  return round2(n(row.total) - n(row.paid) - n(row.back));
}
function supplierSyncRemain(row){
  if (!row) return 0;
  row.remain = s(supplierBalance(row));
  return n(row.remain);
}
/* إضافة قيمة توريد على رصيد المورد — ينشئ المورد لو مش موجود */
function supplierAddBalance(name, amount){
  name = String(name || '').trim();
  if (!name || name === 'بدون مورد' || name === 'إضافة مخزون') return null;
  var row = supplierRow(name);
  if (!row){
    row = row0('b2b_accounts', { id: uid('b2b_accounts'), name: name, phone: '', total: '0', paid: '0', remain: '0', back: '0', last_back: '' });
    T('b2b_accounts').push(row);
  }
  txSet(row, 'total', s(round2(n(row.total) + n(amount))));
  supplierSyncRemain(row);
  return row;
}
function row0(t, o){ return (typeof row === 'function') ? row(t, o) : o; }
/* إجمالي المتبقي على العميل (بالموبايل أو الاسم بعد التطبيع) */
function customerDebts(name, phone){
  var p = normPhone(phone) || '', nm = customerNorm(name);
  return (T('debt') || []).filter(function(d){
    if (p && normPhone(d.phone) === p) return true;
    return nm && customerNorm(d.name) === nm;
  });
}
function customerOutstanding(name, phone){
  return round2(customerDebts(name, phone).reduce(function(a, d){ return a + n(d.remain); }, 0));
}
/* تحصيل دفعة: يرفض صفر/سالب/أكبر من المتبقي، ويوزّع على أقدم الفواتير */
function collectCustomerPayment(name, phone, amount, outstanding, desc, date){
  amount = round2(n(amount));
  if (!(amount > 0)) return { ok: false, why: 'المبلغ لازم أكبر من صفر' };
  outstanding = round2(n(outstanding));
  if (outstanding <= 0) return { ok: false, why: 'مفيش متبقي على العميل ده — مفيش حاجة تتحصّل' };
  if (amount > outstanding + 0.001) return { ok: false, why: 'المبلغ أكبر من المتبقي (' + fmt(outstanding) + ')' };
  var debts = customerDebts(name, phone).slice().sort(function(a, b){ return String(a.date) > String(b.date) ? 1 : -1; });
  var left = amount;
  opWrite('تحصيل دفعة', function(){
    for (var i = 0; i < debts.length && left > 0.001; i++){
      var d = debts[i];
      var take = Math.min(left, n(d.remain));
      if (take <= 0) continue;
      txSet(d, 'paid', s(round2(n(d.paid) + take)));
      txSet(d, 'remain', s(round2(n(d.remain) - take)));
      left = round2(left - take);
    }
    txPush('customer_payment', { id: uid('customer_payment'), name: name, phone: phone || 'لايوجد',
      paid: s(amount), description: desc || 'دفعة', pay_date: date || nowISO(), invoice: '' });
    return true;
  }, 'customerPayment');
  return { ok: true, applied: amount };
}
function shopInfo(){ var r = T('info'); return r[0] || {}; }
/* اسم مكان placeholder قديم (بيانات تجريبية) لا يظهر في الواجهة */
function cleanShopName(v){
  var t = String(v == null ? '' : v).trim();
  if (!t) return '';
  var bad = ['محل تجريبي','تجريبي','نسخة تجريبية','demo','Demo','DEMO','بيانات تجريبية'];
  return bad.indexOf(t) >= 0 ? '' : t;
}

/* ---------- تحقق من المدخلات ---------- */
function latinDigits(v){
  return String(v == null ? '' : v)
    .replace(/[\u0660-\u0669]/g, function(d){ return '\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669'.indexOf(d); })
    .replace(/[\u06F0-\u06F9]/g, function(d){ return '\u06F0\u06F1\u06F2\u06F3\u06F4\u06F5\u06F6\u06F7\u06F8\u06F9'.indexOf(d); });
}
/* رقم تليفون: موبايل 11 رقم يبدأ 010/011/012/015 — أو أرضي يبدأ 0 وطوله 9 أو 10 */
function normPhone(v){
  var s = latinDigits(v).replace(/[\s\-()]/g, '');
  if (/^\+20/.test(s)) s = '0' + s.slice(3);
  else if (/^0020/.test(s)) s = '0' + s.slice(4);
  else if (/^20\d{10}$/.test(s)) s = '0' + s.slice(2);
  return s;
}
function phoneOK(v){
  var s = normPhone(v);
  if (!s) return true;                            /* اختياري */
  if (/^01/.test(s)) return /^01[0125]\d{8}$/.test(s);   /* أي رقم يبدأ بـ01 لازم 11 رقم موبايل */
  if (/^0\d{8,9}$/.test(s)) return true;                  /* أرضي: يبدأ بـ0 وطوله 9 أو 10 */
  return false;
}
var PHONE_MSG = 'رقم التليفون لازم 11 رقم ويبدأ بـ010 أو 011 أو 012 أو 015';

/* ---------- صيغ الجمع العربية ---------- */
function arPlural(v, forms){
  var k = Math.abs(Math.round(n(v)));
  if (k === 1) return forms[0];
  if (k === 2) return forms[1];
  var r = k % 100;
  if (r >= 3 && r <= 10) return forms[2];
  if (r >= 11 && r <= 99) return forms[3];
  return forms[4] || forms[0];     /* 100 · 200 · 1000 → مفرد */
}
function dayWord(k){ return arPlural(k, ['يوم', 'يومان', 'أيام', 'يومًا', 'يوم']); }
function hourWord(k){ return arPlural(k, ['ساعة', 'ساعتان', 'ساعات', 'ساعة', 'ساعة']); }
function daysLeftPhrase(d){
  if (d === 0) return 'ينتهي اليوم';
  if (d < 0) return daysSincePhrase(-d);
  return 'باقي ' + (d === 1 || d === 2 ? '' : fmt(d) + ' ') + dayWord(d);
}
function daysSincePhrase(k){
  if (k === 0) return 'انتهى اليوم';
  return 'منتهي منذ ' + (k === 1 || k === 2 ? '' : fmt(k) + ' ') + dayWord(k);
}
function countNoun(k, forms){
  var v = Math.abs(Math.round(n(k)));
  if (v === 1) return forms[0];
  if (v === 2) return forms[1];
  var r = v % 100;
  if (r >= 3 && r <= 10) return fmt(v) + ' ' + forms[2];
  if (r >= 11 && r <= 99) return fmt(v) + ' ' + forms[3];
  return fmt(v) + ' ' + (forms[4] || forms[2]);
}

/* ---------- الصلاحية ---------- */
function noExpire(v){
  var s = String(v == null ? '' : v).trim();
  return !/^\d{4}-\d{2}(-\d{2})?$/.test(s);
}
function expireDate(v){
  if (noExpire(v)) return '';
  var s = String(v).trim();
  if (s.length === 7) s += '-01';
  return s;
}
function daysToExpire(v){
  var d = expireDate(v);
  if (!d) return null;
  return Math.round((new Date(d + 'T00:00:00').getTime() - new Date(nowISO() + 'T00:00:00').getTime()) / 86400000);
}
function expireState(v){
  var d = daysToExpire(v);
  if (d === null) return 'none';
  if (d < 0) return 'expired';
  if (d <= 30) return 'soon';
  return 'ok';
}
function expireBadge(v){
  var d = daysToExpire(v);
  if (d === null) return '<span class="pill gray">بدون صلاحية</span>';
  if (d < 0) return '<span class="pill bad">' + daysSincePhrase(-d) + '</span>';
  if (d === 0) return '<span class="pill warn">ينتهي اليوم</span>';
  var txt = (d === 1 || d === 2 ? '' : fmt(d) + ' ') + dayWord(d);
  if (d <= 30) return '<span class="pill warn">' + txt + '</span>';
  return '<span class="pill ok">' + txt + '</span>';
}
function expireShort(v){
  var d = daysToExpire(v);
  if (d === null) return '';
  if (d < 0) return 'منتهي';
  if (d === 0) return 'ينتهي اليوم';
  return 'باقي ' + (d === 1 || d === 2 ? '' : fmt(d) + ' ') + dayWord(d);
}
/* تنظيف أي خانة رقمية: أرقام لاتينية بس، بدون سالب، ونقطة عشرية واحدة */
/* خانة كمية: أرقام ونقطة واحدة، بحد أقصى ٣ أرقام عشرية */
function qtyClean(v){
  var t = latinDigits(v).replace(/[^0-9.]/g, '');
  var i = t.indexOf('.');
  if (i >= 0) t = t.slice(0, i + 1) + t.slice(i + 1).replace(/\./g, '');
  if (t.indexOf('.') >= 0){
    var p = t.split('.');
    t = p[0] + '.' + p[1].slice(0, 3);
  }
  return t;
}
function numClean(v, intOnly){
  var s = latinDigits(v).replace(/[^0-9.]/g, '');
  if (intOnly) return s.split('.')[0];
  var i = s.indexOf('.');
  if (i >= 0) s = s.slice(0, i + 1) + s.slice(i + 1).replace(/\./g, '');
  return s;
}
/* خانة تليفون أثناء الكتابة: أرقام و+ ومسافة وشرطة بس */
function telClean(v){ return latinDigits(v).replace(/[^0-9+\-\s()]/g, ''); }

/* ---------- توقيع المطور (GAMA SOLUTIONS) ---------- */
var DEV_LOGO_ICON = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxNDggMTQ4IiB3aWR0aD0iMTQ4IiBoZWlnaHQ9IjE0OCI+PGRlZnM+PGxpbmVhckdyYWRpZW50IGlkPSJ0Z2EiIHgxPSIwIiB5MT0iMCIgeDI9IjEiIHkyPSIxIj48c3RvcCBvZmZzZXQ9IjAiIHN0b3AtY29sb3I9IiM0QjQ1RjAiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiM3QjRERjAiLz48L2xpbmVhckdyYWRpZW50PjwvZGVmcz48cmVjdCB3aWR0aD0iMTQ4IiBoZWlnaHQ9IjE0OCIgcng9IjM0IiBmaWxsPSJ1cmwoI3RnYSkiLz48cGF0aCBkPSJNMzQgMzQgaDgwIHYxOCBoLTYyIHY4MCBoLTE4IHoiIGZpbGw9IiNGRkZGRkYiLz48cmVjdCB4PSI5NCIgeT0iOTQiIHdpZHRoPSIyMCIgaGVpZ2h0PSIyMCIgcng9IjUuNiIgZmlsbD0iI0ZGRkZGRiIvPjwvc3ZnPg==';
var DEV_LOGO_DEFAULT = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA1NzcuMDAgMTQ4LjAwIiB3aWR0aD0iNTc3IiBoZWlnaHQ9IjE0OCI+PGc+PGRlZnM+PGxpbmVhckdyYWRpZW50IGlkPSJ0Z2EiIHgxPSIwIiB5MT0iMCIgeDI9IjEiIHkyPSIxIj48c3RvcCBvZmZzZXQ9IjAiIHN0b3AtY29sb3I9IiM0QjQ1RjAiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiM3QjRERjAiLz48L2xpbmVhckdyYWRpZW50PjwvZGVmcz48cmVjdCB3aWR0aD0iMTQ4IiBoZWlnaHQ9IjE0OCIgcng9IjM0IiBmaWxsPSJ1cmwoI3RnYSkiLz48cGF0aCBkPSJNMzQgMzQgaDgwIHYxOCBoLTYyIHY4MCBoLTE4IHoiIGZpbGw9IiNGRkZGRkYiLz48cmVjdCB4PSI5NCIgeT0iOTQiIHdpZHRoPSIyMCIgaGVpZ2h0PSIyMCIgcng9IjUuNiIgZmlsbD0iI0ZGRkZGRiIvPjwvZz48cGF0aCBmaWxsPSIjMEIwRjI0IiBkPSJNMjM1LjEyIDEwMC45NlEyMjUuMDQgMTAwLjk2IDIxNi44NSA5Ni40MVEyMDguNjYgOTEuODYgMjAzLjgzIDgzLjExUTE5OSA3NC4zNiAxOTkgNjEuNzZWMzguMjRRMTk5IDE5LjM0IDIwOS42NCA5LjE5UTIyMC4yOCAtMC45NiAyMzguNDggLTAuOTZRMjU2LjU0IC0wLjk2IDI2Ni40MSA4LjYzUTI3Ni4yOCAxOC4yMiAyNzYuMjggMzQuNlYzNS4xNkgyNTguMDhWMzQuMDRRMjU4LjA4IDI4Ljg2IDI1NS45MSAyNC42NlEyNTMuNzQgMjAuNDYgMjQ5LjQgMTguMDFRMjQ1LjA2IDE1LjU2IDIzOC40OCAxNS41NlEyMjguNjggMTUuNTYgMjIzLjA4IDIxLjU4UTIxNy40OCAyNy42IDIxNy40OCAzNy45NlY2Mi4wNFEyMTcuNDggNzIuMjYgMjIzLjA4IDc4LjQ5UTIyOC42OCA4NC43MiAyMzguNzYgODQuNzJRMjQ4Ljg0IDg0LjcyIDI1My40NiA3OS40UTI1OC4wOCA3NC4wOCAyNTguMDggNjUuOTZWNjQuNTZIMjM0Ljg0VjQ4Ljg4SDI3Ni4yOFY5OUgyNTkuMlY4OS42MkgyNTYuNjhRMjU1LjcgOTIgMjUzLjUzIDk0LjY2UTI1MS4zNiA5Ny4zMiAyNDcuMDIgOTkuMTRRMjQyLjY4IDEwMC45NiAyMzUuMTIgMTAwLjk2WiBNMjg0LjMxIDk5IDMxMC4wNyAxSDM0Mi4yN0wzNjguMDMgOTlIMzQ4Ljk5TDM0My42NyA3Ny40NEgzMDguNjdMMzAzLjM1IDk5Wk0zMTMuMDEgNjAuMzZIMzM5LjMzTDMyNy40MyAxMi42MkgzMjQuOTFaIE0zNzYuODkgOTlWMUg0MTEuMTlMNDI4LjEzIDg2LjRINDMwLjY1TDQ0Ny41OSAxSDQ4MS44OVY5OUg0NjMuOTdWMTQuNThINDYxLjQ1TDQ0NC42NSA5OUg0MTQuMTNMMzk3LjMzIDE0LjU4SDM5NC44MVY5OVogTTQ5MC43NiA5OSA1MTYuNTIgMUg1NDguNzJMNTc0LjQ4IDk5SDU1NS40NEw1NTAuMTIgNzcuNDRINTE1LjEyTDUwOS44IDk5Wk01MTkuNDYgNjAuMzZINTQ1Ljc4TDUzMy44OCAxMi42Mkg1MzEuMzZaIi8+PHBhdGggZmlsbD0iIzVCNUJENiIgZD0iTTIwNC40NCAxNDcuNTZRMjAxLjI4IDE0Ny41NiAxOTguODQgMTQ2LjQ0UTE5Ni40IDE0NS4zMiAxOTUuMDIgMTQzLjE0UTE5My42NCAxNDAuOTYgMTkzLjY0IDEzNy44NFYxMzYuODRIMTk3LjkyVjEzNy44NFExOTcuOTIgMTQwLjggMTk5LjcgMTQyLjI4UTIwMS40OCAxNDMuNzYgMjA0LjQ0IDE0My43NlEyMDcuNDQgMTQzLjc2IDIwOC45NiAxNDIuNVEyMTAuNDggMTQxLjI0IDIxMC40OCAxMzkuMjRRMjEwLjQ4IDEzNy45MiAyMDkuNzYgMTM3LjA4UTIwOS4wNCAxMzYuMjQgMjA3LjcyIDEzNS43NFEyMDYuNCAxMzUuMjQgMjA0LjU2IDEzNC44TDIwMy4wOCAxMzQuNDRRMjAwLjQgMTMzLjggMTk4LjQyIDEzMi44NlExOTYuNDQgMTMxLjkyIDE5NS4zNiAxMzAuMzZRMTk0LjI4IDEyOC44IDE5NC4yOCAxMjYuMzZRMTk0LjI4IDEyMy44OCAxOTUuNSAxMjIuMTJRMTk2LjcyIDEyMC4zNiAxOTguODggMTE5LjRRMjAxLjA0IDExOC40NCAyMDMuOTYgMTE4LjQ0UTIwNi44OCAxMTguNDQgMjA5LjE4IDExOS40NFEyMTEuNDggMTIwLjQ0IDIxMi44IDEyMi40UTIxNC4xMiAxMjQuMzYgMjE0LjEyIDEyNy4zMlYxMjguNzZIMjA5Ljg0VjEyNy4zMlEyMDkuODQgMTI1LjUyIDIwOS4xIDEyNC40UTIwOC4zNiAxMjMuMjggMjA3LjA0IDEyMi43NlEyMDUuNzIgMTIyLjI0IDIwMy45NiAxMjIuMjRRMjAxLjQgMTIyLjI0IDE5OS45OCAxMjMuM1ExOTguNTYgMTI0LjM2IDE5OC41NiAxMjYuMjRRMTk4LjU2IDEyNy41MiAxOTkuMTggMTI4LjM0UTE5OS44IDEyOS4xNiAyMDEgMTI5LjY4UTIwMi4yIDEzMC4yIDIwNCAxMzAuNkwyMDUuNDggMTMwLjk2UTIwOC4yIDEzMS41NiAyMTAuMjggMTMyLjVRMjEyLjM2IDEzMy40NCAyMTMuNTYgMTM1LjA0UTIxNC43NiAxMzYuNjQgMjE0Ljc2IDEzOS4xNlEyMTQuNzYgMTQxLjY4IDIxMy41IDE0My41NlEyMTIuMjQgMTQ1LjQ0IDIwOS45MiAxNDYuNVEyMDcuNiAxNDcuNTYgMjA0LjQ0IDE0Ny41NlogTTI0NC43NiAxNDcuNTZRMjM5LjYgMTQ3LjU2IDIzNi41NiAxNDQuNjZRMjMzLjUyIDE0MS43NiAyMzMuNTIgMTM2LjI4VjEyOS43MlEyMzMuNTIgMTI0LjI0IDIzNi41NiAxMjEuMzRRMjM5LjYgMTE4LjQ0IDI0NC43NiAxMTguNDRRMjQ5LjkyIDExOC40NCAyNTIuOTggMTIxLjM0UTI1Ni4wNCAxMjQuMjQgMjU2LjA0IDEyOS43MlYxMzYuMjhRMjU2LjA0IDE0MS43NiAyNTIuOTggMTQ0LjY2UTI0OS45MiAxNDcuNTYgMjQ0Ljc2IDE0Ny41NlpNMjQ0Ljc2IDE0My42OFEyNDguMDggMTQzLjY4IDI0OS44OCAxNDEuNzRRMjUxLjY4IDEzOS44IDI1MS42OCAxMzYuNDRWMTI5LjU2UTI1MS42OCAxMjYuMiAyNDkuODggMTI0LjI2UTI0OC4wOCAxMjIuMzIgMjQ0Ljc2IDEyMi4zMlEyNDEuNTIgMTIyLjMyIDIzOS42OCAxMjQuMjZRMjM3Ljg0IDEyNi4yIDIzNy44NCAxMjkuNTZWMTM2LjQ0UTIzNy44NCAxMzkuOCAyMzkuNjggMTQxLjc0UTI0MS41MiAxNDMuNjggMjQ0Ljc2IDE0My42OFogTTI3Ni4xMiAxNDdWMTE5SDI4MC40NFYxNDMuMDhIMjkzLjkxVjE0N1ogTTMyMy4zMSAxNDcuNTZRMzE5Ljk5IDE0Ny41NiAzMTcuNjEgMTQ2LjM2UTMxNS4yMyAxNDUuMTYgMzEzLjkzIDE0Mi45UTMxMi42MyAxNDAuNjQgMzEyLjYzIDEzNy40VjExOUgzMTYuOTlWMTM3LjUyUTMxNi45OSAxNDAuNDggMzE4LjYzIDE0Mi4wOFEzMjAuMjcgMTQzLjY4IDMyMy4zMSAxNDMuNjhRMzI2LjM1IDE0My42OCAzMjcuOTkgMTQyLjA4UTMyOS42MyAxNDAuNDggMzI5LjYzIDEzNy41MlYxMTlIMzMzLjk1VjEzNy40UTMzMy45NSAxNDAuNjQgMzMyLjY3IDE0Mi45UTMzMS4zOSAxNDUuMTYgMzI4Ljk5IDE0Ni4zNlEzMjYuNTkgMTQ3LjU2IDMyMy4zMSAxNDcuNTZaIE0zNjEuMjMgMTQ3VjEyMi45MkgzNTIuNjNWMTE5SDM3NC4xNVYxMjIuOTJIMzY1LjU1VjE0N1ogTTM5My4wMyAxNDdWMTE5SDM5Ny4zNVYxNDdaIE00MjguNjcgMTQ3LjU2UTQyMy41IDE0Ny41NiA0MjAuNDcgMTQ0LjY2UTQxNy40MyAxNDEuNzYgNDE3LjQzIDEzNi4yOFYxMjkuNzJRNDE3LjQzIDEyNC4yNCA0MjAuNDcgMTIxLjM0UTQyMy41IDExOC40NCA0MjguNjcgMTE4LjQ0UTQzMy44MyAxMTguNDQgNDM2Ljg5IDEyMS4zNFE0MzkuOTUgMTI0LjI0IDQzOS45NSAxMjkuNzJWMTM2LjI4UTQzOS45NSAxNDEuNzYgNDM2Ljg5IDE0NC42NlE0MzMuODMgMTQ3LjU2IDQyOC42NyAxNDcuNTZaTTQyOC42NyAxNDMuNjhRNDMxLjk5IDE0My42OCA0MzMuNzkgMTQxLjc0UTQzNS41OSAxMzkuOCA0MzUuNTkgMTM2LjQ0VjEyOS41NlE0MzUuNTkgMTI2LjIgNDMzLjc5IDEyNC4yNlE0MzEuOTkgMTIyLjMyIDQyOC42NyAxMjIuMzJRNDI1LjQzIDEyMi4zMiA0MjMuNTkgMTI0LjI2UTQyMS43NSAxMjYuMiA0MjEuNzUgMTI5LjU2VjEzNi40NFE0MjEuNzUgMTM5LjggNDIzLjU5IDE0MS43NFE0MjUuNDMgMTQzLjY4IDQyOC42NyAxNDMuNjhaIE00NjAuMDIgMTQ3VjExOUg0NjguMzRMNDc1Ljk0IDE0NC4xMkg0NzYuNThWMTE5SDQ4MC44NlYxNDdINDcyLjU0TDQ2NC45NCAxMjEuODRINDY0LjNWMTQ3WiBNNTExLjE4IDE0Ny41NlE1MDguMDIgMTQ3LjU2IDUwNS41OCAxNDYuNDRRNTAzLjE0IDE0NS4zMiA1MDEuNzYgMTQzLjE0UTUwMC4zOCAxNDAuOTYgNTAwLjM4IDEzNy44NFYxMzYuODRINTA0LjY2VjEzNy44NFE1MDQuNjYgMTQwLjggNTA2LjQ0IDE0Mi4yOFE1MDguMjIgMTQzLjc2IDUxMS4xOCAxNDMuNzZRNTE0LjE4IDE0My43NiA1MTUuNyAxNDIuNVE1MTcuMjIgMTQxLjI0IDUxNy4yMiAxMzkuMjRRNTE3LjIyIDEzNy45MiA1MTYuNSAxMzcuMDhRNTE1Ljc4IDEzNi4yNCA1MTQuNDYgMTM1Ljc0UTUxMy4xNCAxMzUuMjQgNTExLjMgMTM0LjhMNTA5LjgyIDEzNC40NFE1MDcuMTQgMTMzLjggNTA1LjE2IDEzMi44NlE1MDMuMTggMTMxLjkyIDUwMi4xIDEzMC4zNlE1MDEuMDIgMTI4LjggNTAxLjAyIDEyNi4zNlE1MDEuMDIgMTIzLjg4IDUwMi4yNCAxMjIuMTJRNTAzLjQ2IDEyMC4zNiA1MDUuNjIgMTE5LjRRNTA3Ljc4IDExOC40NCA1MTAuNyAxMTguNDRRNTEzLjYyIDExOC40NCA1MTUuOTIgMTE5LjQ0UTUxOC4yMiAxMjAuNDQgNTE5LjU0IDEyMi40UTUyMC44NiAxMjQuMzYgNTIwLjg2IDEyNy4zMlYxMjguNzZINTE2LjU4VjEyNy4zMlE1MTYuNTggMTI1LjUyIDUxNS44NCAxMjQuNFE1MTUuMSAxMjMuMjggNTEzLjc4IDEyMi43NlE1MTIuNDYgMTIyLjI0IDUxMC43IDEyMi4yNFE1MDguMTQgMTIyLjI0IDUwNi43MiAxMjMuM1E1MDUuMyAxMjQuMzYgNTA1LjMgMTI2LjI0UTUwNS4zIDEyNy41MiA1MDUuOTIgMTI4LjM0UTUwNi41NCAxMjkuMTYgNTA3Ljc0IDEyOS42OFE1MDguOTQgMTMwLjIgNTEwLjc0IDEzMC42TDUxMi4yMiAxMzAuOTZRNTE0Ljk0IDEzMS41NiA1MTcuMDIgMTMyLjVRNTE5LjEgMTMzLjQ0IDUyMC4zIDEzNS4wNFE1MjEuNSAxMzYuNjQgNTIxLjUgMTM5LjE2UTUyMS41IDE0MS42OCA1MjAuMjQgMTQzLjU2UTUxOC45OCAxNDUuNDQgNTE2LjY2IDE0Ni41UTUxNC4zNCAxNDcuNTYgNTExLjE4IDE0Ny41NloiLz48L3N2Zz4=';
/* الشعار: data URI صورة أو رابط http(s) — أي قيمة قديمة/تالفة ترجع للشعار الافتراضي */
function validLogo(v){
  var s = String(v == null ? '' : v).trim();
  if (!s) return false;
  if (/^data:image\/(png|jpeg|jpg|gif|svg\+xml|webp)/i.test(s)) return true;
  if (/^https?:\/\//i.test(s)) return true;
  return false;
}
function devInfo(){
  var r = T('info')[0] || {};
  function pick(v, dflt){ v = (v === undefined || v === null) ? '' : String(v).trim(); return v || dflt; }
  return {
    name: pick(r.dev_name, 'GAMA SOLUTIONS'),
    tag: pick(r.dev_tag, 'تطوير البرنامج'),
    phone: pick(r.dev_phone, '01023909945'),
    show: (r.dev_show === undefined || r.dev_show === null || String(r.dev_show) === '') ? true : String(r.dev_show) === '1',
    logo: validLogo(pick(r.dev_logo, '')) ? String(r.dev_logo).trim() : DEV_LOGO_DEFAULT
  };
}

function appData(){ var r = T('app_data'); return r[0] || {}; }

if (typeof module !== 'undefined' && module.exports){
  module.exports = { parseDump: parseDump, cartTotals: cartTotals, fmt: fmt, n: n, round2: round2, splitTopLevel: splitTopLevel };
}
