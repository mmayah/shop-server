import re
root='/workspace/shop-server'

# ---------- client: token auth + login against the server ----------
p=root+'/src/core.js'; s=open(p,encoding='utf-8').read()
old = """var SRV = { on: !!window.__SHOP_SERVER__, base: '', ver: 0, cid: '', timer: null, fails: 0, lastApply: 0 };
try { SRV.cid = sessionStorage.getItem('awg_cid') || ('c' + Math.random().toString(36).slice(2, 10)); sessionStorage.setItem('awg_cid', SRV.cid); } catch(e){ SRV.cid = 'c0'; }"""
new = """var SRV = { on: !!window.__SHOP_SERVER__, base: '', ver: 0, cid: '', timer: null, fails: 0, lastApply: 0, token: '', needLogin: false };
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
/* دخول على السيرفر: السيرفر هو اللي بيتحقق وبيطلع توكن */
function srvLogin(user, pass){
  return fetch(SRV.base + '/api/login', { method: 'POST', cache: 'no-store',
      headers: { 'Content-Type': 'application/json', 'X-Client-Id': SRV.cid },
      body: JSON.stringify({ user: String(user || ''), pass: String(pass || '') }) })
    .then(function(r){ return r.json().then(function(j){ j.__status = r.status; return j; }); })
    .then(function(j){
      if (j.__status !== 200 || !j.token) return { ok: false, error: j.error || 'اسم المستخدم أو كلمة السر غلط' };
      srvSetToken(j.token);
      SRV.ver = j.version || 0;
      SRV.needLogin = false;
      if (j.data) srvApply(j.data);
      return { ok: true, user: j.user || user };
    })
    .catch(function(){ return { ok: false, error: 'السيرفر مش شغال — اتأكد إن جهاز الكاشير مفتوح على نفس الشبكة' }; });
}"""
assert old in s
s = s.replace(old, new, 1)

s = s.replace("""  return fetch(SRV.base + '/api/state', { cache: 'no-store', headers: { 'X-Client-Id': SRV.cid } })
    .then(function(r){ if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })""",
"""  return fetch(SRV.base + '/api/state', { cache: 'no-store', headers: srvAuthHeaders() })
    .then(function(r){ if (r.status === 401){ srvLogout(); throw new Error('401'); } if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })""", 1)

s = s.replace("""      headers: { 'Content-Type': 'application/json', 'X-Client-Id': SRV.cid },""",
"""      headers: srvAuthHeaders({ 'Content-Type': 'application/json' }),""", 1)

s = s.replace("""    fetch(SRV.base + '/api/state?ver=' + SRV.ver, { cache: 'no-store', headers: { 'X-Client-Id': SRV.cid } })
      .then(function(r){ if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })""",
"""    fetch(SRV.base + '/api/state?ver=' + SRV.ver, { cache: 'no-store', headers: srvAuthHeaders() })
      .then(function(r){ if (r.status === 401){ srvLogout(); throw new Error('401'); } if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })""", 1)
open(p,'w',encoding='utf-8').write(s)

# ---------- login form: server mode uses /api/login ----------
p2=root+'/src/screens3.js'; t=open(p2,encoding='utf-8').read()
old2 = """FORMS.login = function(f){
  var u = f.elements.user.value.trim();
  var p = f.elements.pass.value;"""
new2 = """FORMS.login = function(f){
  var u = f.elements.user.value.trim();
  var p = f.elements.pass.value;
  /* نسخة السيرفر: السيرفر هو اللي بيتحقق من المستخدم وبيرجّع توكن + البيانات */
  if (typeof SRV !== 'undefined' && SRV.on){
    return srvLogin(u, p).then(function(r){
      if (!r.ok) return toast(r.error || 'اسم المستخدم أو كلمة السر غلط', 'bad');
      S.user = { username: r.user, perms: permsOf(r.user) };
      S.loginRequired = true;
      try { auditAdd('دخول', 'user', r.user, '', '', ''); } catch(e){}
      save(); render(); toast('أهلاً ' + r.user, 'ok');
      try { if (typeof srvPoll === 'function') srvPoll(); } catch(e){}
    });
  }"""
assert old2 in t
t = t.replace(old2, new2, 1)
open(p2,'w',encoding='utf-8').write(t)
print('client auth wired')
