# -*- coding: utf-8 -*-
p = 'src/core.js'
s = open(p, encoding='utf-8').read()
old = """    .then(function(j){
      if (j.__status !== 200 || !j.token) return { ok: false, error: j.error || 'اسم المستخدم أو كلمة السر غلط' };"""
new = """    .then(function(j){
      /* 1.0.5: gama بكلمة السر الافتراضية — السيرفر بيرفض أي حاجة لحد ما تتغير، فبنطلبها هنا */
      if (j.__status === 200 && j.mustChangePass && j.token){
        srvSetToken(j.token);
        var p1 = window.prompt('كلمة سر gama الافتراضية ممنوعة على السيرفر.\\nاكتب كلمة سر جديدة (4 حروف على الأقل):');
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
      if (j.__status !== 200 || !j.token) return { ok: false, error: j.error || 'اسم المستخدم أو كلمة السر غلط' };"""
assert old in s, 'srvLogin anchor'
s = s.replace(old, new, 1)

# 403 mustChangePass في أي طلب تاني: رسالة واضحة
old2 = """    .then(function(r){ if (r.status === 401){ srvLogout(); throw new Error('401'); } if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })"""
new2 = """    .then(function(r){ if (r.status === 401){ srvLogout(); throw new Error('401'); } if (r.status === 403){ throw new Error('مش من صلاحيتك'); } if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })"""
assert old2 in s, 'srvPut 403'
s = s.replace(old2, new2, 1)
open(p, 'w', encoding='utf-8').write(s)
print('mustChange flow added')
