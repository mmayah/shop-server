# -*- coding: utf-8 -*-
def rw(p, pairs):
    s = open(p, encoding='utf-8').read()
    for old, new in pairs:
        assert old in s, (p, old[:80])
        s = s.replace(old, new, 1)
    open(p, 'w', encoding='utf-8').write(s)

# ---------- core.js: كتابة كلمة السر في الحالة المركزية بتأكيد ----------
rw('src/core.js', [
("""/* دخول على السيرفر: السيرفر هو اللي بيتحقق وبيطلع توكن */""",
 """/* 2.1.76: تغيير كلمة السر في وضع السيرفر — قراءة ثم كتابة بنسخة صحيحة،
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
function savePasswordHash(userName, hash){
  if (typeof SRV !== 'undefined' && SRV.on && typeof srvWritePassword === 'function') return srvWritePassword(userName, hash);
  return Promise.resolve({ ok: true, local: true });
}

/* دخول على السيرفر: السيرفر هو اللي بيتحقق وبيطلع توكن */"""),
])

# ---------- screens3.js: مسار موحّد لكل تغيير كلمة سر ----------
rw('src/screens3.js', [
# التغيير الإجباري
("""  pwMake(p1).then(function(h){
    row.user_password = h; row.fail_count = '0'; row.lock_until = '0';
    try { var ad = (T('app_data') || [])[0]; if (ad) ad.gama_default_pw = '0'; } catch(e){}
    S.pwForce = null;
    S.user = { username: row.user_name, perms: permsOf(row.user_name) };
    save(); render();
    toast('اتحفظت كلمة السر الجديدة', 'ok');
  });""",
 """  pwMake(p1).then(function(h){
    row.user_password = h; row.fail_count = '0'; row.lock_until = '0';
    try { var ad = (T('app_data') || [])[0]; if (ad) ad.gama_default_pw = '0'; } catch(e){}
    savePasswordHash(row.user_name, h).then(function(res){
      if (res && res.ok === false) return toast('تعذّر حفظ كلمة السر على السيرفر: ' + res.error, 'bad');
      S.pwForce = null;
      S.user = { username: row.user_name, perms: permsOf(row.user_name) };
      save(); render();
      toast('اتحفظت كلمة السر الجديدة', 'ok');
    });
  });"""),
# تغيير كلمة سر مستخدم من شاشة المستخدمين
("""  pwMake(p).then(function(h){
    u.user_password = h;
    /* كلمة سر gama اتغيرت → التنبيه يختفي */
    try { if (String(u.user_name || '').trim().toLowerCase() === 'gama'){ var ad = T('app_data')[0]; if (ad) ad.gama_default_pw = '0'; } } catch(e){}
    save(); closeModal(); toast('تم تغيير كلمة السر', 'ok');
  });""",
 """  pwMake(p).then(function(h){
    u.user_password = h;
    /* كلمة سر gama اتغيرت → التنبيه يختفي */
    try { if (String(u.user_name || '').trim().toLowerCase() === 'gama'){ var ad = T('app_data')[0]; if (ad) ad.gama_default_pw = '0'; } } catch(e){}
    savePasswordHash(u.user_name, h).then(function(res){
      if (res && res.ok === false) return toast('تعذّر حفظ كلمة السر على السيرفر: ' + res.error, 'bad');
      save(); closeModal(); toast('تم تغيير كلمة السر', 'ok');
    });
  });"""),
])

# ---------- admin.js: صفحة المطور ----------
rw('src/admin.js', [
("""  pwMake(p1).then(function(h){
    row.user_password = h;
    row.fail_count = '0'; row.lock_until = '0';
    /* 2.1.73: العلم لازم يتصفّر هنا كمان — كان بيفضل 1 فالتنبيه يفضل يظهر بعد التغيير */
    try { var ad = (T('app_data') || [])[0]; if (ad) ad.gama_default_pw = '0'; } catch(e){}
    save(); render();
    toast('اتحفظت كلمة سر gama — هتشتغل على أجهزة السيرفر كمان', 'ok');
  });""",
 """  pwMake(p1).then(function(h){
    row.user_password = h;
    row.fail_count = '0'; row.lock_until = '0';
    /* 2.1.73: العلم لازم يتصفّر هنا كمان — كان بيفضل 1 فالتنبيه يفضل يظهر بعد التغيير */
    try { var ad = (T('app_data') || [])[0]; if (ad) ad.gama_default_pw = '0'; } catch(e){}
    /* 2.1.76: في وضع السيرفر بنكتبها في الحالة المركزية ونتأكد إنها اتخزنت */
    savePasswordHash(row.user_name, h).then(function(res){
      if (res && res.ok === false) return toast('تعذّر حفظ كلمة السر على السيرفر: ' + res.error, 'bad');
      save(); render();
      toast('اتحفظت كلمة سر gama — هتشتغل على كل الأجهزة', 'ok');
    });
  });"""),
])
print('unified password path patched')
