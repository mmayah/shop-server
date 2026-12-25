import io, sys
p='src/core.js'; s=open(p,encoding='utf-8').read()
anchor = "function lsPut(val){ try { localStorage.setItem('awg_shop_state', JSON.stringify(val)); return true; } catch(e){ return false; } }"
assert anchor in s, 'anchor missing'
block = anchor + """

/* ---------- وضع السيرفر: البيانات على جهاز واحد والأجهزة بتقرأ منه ---------- */
var SRV = { on: !!window.__SHOP_SERVER__, base: '', ver: 0, cid: '', timer: null, fails: 0, lastApply: 0 };
try { SRV.cid = sessionStorage.getItem('awg_cid') || ('c' + Math.random().toString(36).slice(2, 10)); sessionStorage.setItem('awg_cid', SRV.cid); } catch(e){ SRV.cid = 'c0'; }

function srvGet(){
  return fetch(SRV.base + '/api/state', { cache: 'no-store', headers: { 'X-Client-Id': SRV.cid } })
    .then(function(r){ if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
    .then(function(j){ SRV.ver = j.version || 0; SRV.fails = 0; srvBanner(false); return j.data || null; })
    .catch(function(){ srvFail(); return null; });
}
function srvPut(snap){
  return fetch(SRV.base + '/api/state', { method: 'POST', cache: 'no-store',
      headers: { 'Content-Type': 'application/json', 'X-Client-Id': SRV.cid },
      body: JSON.stringify({ version: SRV.ver, data: snap }) })
    .then(function(r){ return r.json().then(function(j){ j.__status = r.status; return j; }); })
    .then(function(j){
      SRV.fails = 0; srvBanner(false);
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
    fetch(SRV.base + '/api/state?ver=' + SRV.ver, { cache: 'no-store', headers: { 'X-Client-Id': SRV.cid } })
      .then(function(r){ if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(function(j){
        SRV.fails = 0; srvBanner(false);
        if (j && j.unchanged) return;
        if (j && j.data){ SRV.ver = j.version || SRV.ver; srvApply(j.data); }
      })
      .catch(function(){ srvFail(); });
  }, 4000);
}"""
s = s.replace(anchor, block, 1)
old_flush = "  var snap = snapshot();\n  if (S.storage === 'idb' && _idb){"
new_flush = "  var snap = snapshot();\n  if (S.storage === 'srv'){ srvPut(snap); if (typeof bkAfterChange === 'function') bkAfterChange(); return; }\n  if (S.storage === 'idb' && _idb){"
assert old_flush in s, 'flush anchor'
s = s.replace(old_flush, new_flush, 1)
old_load = "function loadState(){\n  return (S.storage === 'idb' && _idb"
new_load = "function loadState(){\n  if (S.storage === 'srv') return srvGet();\n  return (S.storage === 'idb' && _idb"
assert old_load in s, 'load anchor'
s = s.replace(old_load, new_load, 1)
open(p,'w',encoding='utf-8').write(s)

p2='src/screens3.js'; t=open(p2,encoding='utf-8').read()
old_boot = """  idbOpen().then(function(db){
    _idb = db; S.storage = 'idb';
    return loadState();
  }).catch(function(){
    S.storage = 'ls';
    return loadState();
  }).then(function(st){"""
new_boot = """  (SRV.on ? Promise.resolve(null).then(function(){ S.storage = 'srv'; return loadState(); })
          : idbOpen().then(function(db){
    _idb = db; S.storage = 'idb';
    return loadState();
  }).catch(function(){
    S.storage = 'ls';
    return loadState();
  })).then(function(st){"""
assert old_boot in t, 'boot anchor'
t = t.replace(old_boot, new_boot, 1)
old_lbl = "(S.storage === 'idb' ? 'IndexedDB (آمن داخل الجهاز)' : S.storage === 'ls' ? 'localStorage' : 'الذاكرة فقط — نزّل نسخة احتياطية')"
new_lbl = "(S.storage === 'srv' ? 'على السيرفر (جهاز الكاشير)' : S.storage === 'idb' ? 'IndexedDB (آمن داخل الجهاز)' : S.storage === 'ls' ? 'localStorage' : 'الذاكرة فقط — نزّل نسخة احتياطية')"
assert old_lbl in t, 'label anchor'
t = t.replace(old_lbl, new_lbl, 1)
old_int = "      if (typeof integrityStart === 'function') integrityStart();"
new_int = "      if (typeof integrityStart === 'function') integrityStart();\n      if (typeof srvPoll === 'function') srvPoll();"
assert old_int in t
t = t.replace(old_int, new_int, 1)
open(p2,'w',encoding='utf-8').write(t)
print('shim applied OK')
