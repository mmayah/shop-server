# -*- coding: utf-8 -*-
p = 'server.js'
s = open(p, encoding='utf-8').read()

# ---- 4) login: throttle + lock + force gama default password change ----
old = """      return readBody(req, 1024 * 64).then(function (raw) {
        let body = {};
        try { body = JSON.parse(raw || '{}'); } catch (e) { return json(res, 400, { error: 'طلب غير صالح' }); }
        const row = findUser(body.user);
        if (!row) return json(res, 401, { error: 'اسم المستخدم أو كلمة السر غلط' });
        if (String(row.active) === '0') return json(res, 403, { error: 'المستخدم موقوف — كلّم المدير' });
        if (!pwCheck(body.pass, row.user_password)) return json(res, 401, { error: 'اسم المستخدم أو كلمة السر غلط' });
        const token = newToken(row.user_name);
        log('دخول: ' + row.user_name);
        return json(res, 200, { ok: true, token: token, user: String(row.user_name), version: state.version, data: state.data });
      }).catch(function () { json(res, 400, { error: 'طلب غير صالح' }); });"""
new = """      return readBody(req, 1024 * 64).then(function (raw) {
        let body = {};
        try { body = JSON.parse(raw || '{}'); } catch (e) { return json(res, 400, { error: 'طلب غير صالح' }); }
        const key = String(body.user || '').trim().toLowerCase();
        const rec = loginFails.get(key) || { n: 0, until: 0 };
        if (rec.until && Date.now() < rec.until) {
          const mins = Math.ceil((rec.until - Date.now()) / 60000);
          return json(res, 429, { error: 'مقفول مؤقتًا بعد محاولات غلط — استنى ' + mins + ' دقيقة', locked: true, minutes: mins });
        }
        const row = findUser(body.user);
        const okPass = row && pwCheck(body.pass, row.user_password);
        if (!row || !okPass) {
          rec.n = (rec.n || 0) + 1;
          if (rec.n >= LOCK_TRIES) { rec.until = Date.now() + LOCK_MIN * 60000; rec.n = 0; }
          loginFails.set(key, rec);
          /* تهدئة تصاعدية: ثانية، ثانيتين، 4، وبعدها 8 كحد أقصى */
          const wait = Math.min(1000 * Math.pow(2, Math.max(0, (rec.n || 1) - 1)), 8000);
          return new Promise(function (r) { setTimeout(r, wait); }).then(function () {
            return json(res, 401, { error: 'اسم المستخدم أو كلمة السر غلط', attemptsLeft: Math.max(0, LOCK_TRIES - (rec.n || 0)) });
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
      }).catch(function () { json(res, 400, { error: 'طلب غير صالح' }); });"""
assert old in s, 'login block'
s = s.replace(old, new, 1)

# ---- 5) token gate + mustChange + adminOnly + logout + password ----
old = """    if (u.pathname.indexOf('/api/') === 0 && u.pathname !== '/api/status' && !tokenUser(req)) {
      return json(res, 401, { error: 'محتاج تسجيل دخول' });
    }"""
new = """    const trec = tokenRec(req);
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
    }"""
assert old in s, 'gate block'
s = s.replace(old, new, 1)

# ---- 6) /api/status public minimal ----
old = """    if (u.pathname === '/api/status') {
      return json(res, 200, {
        ok: true, version: state.version, saved_at: state.saved_at, app_version: appVersion,
        port: port, addresses: localAddresses(), clients: activeClients(),
        backups: listBackups(opts.backupDir), lastError: lastError, lastSaveAt: lastSaveAt, events: events.slice(0, 12)
      });
    }"""
new = """    if (u.pathname === '/api/status') {
      /* 1.0.5: لغير المسجّل: حالة الخدمة ورقم النسخة بس — مفيش عناوين ولا نسخ ولا أحداث */
      if (!trec) return json(res, 200, { ok: true, version: state.version, app_version: appVersion });
      return json(res, 200, {
        ok: true, version: state.version, saved_at: state.saved_at, app_version: appVersion,
        port: port, addresses: localAddresses(), clients: activeClients(),
        backups: isAdminUser(trec.user) ? listBackups(opts.backupDir) : [],
        lastError: lastError, lastSaveAt: lastSaveAt, events: events.slice(0, 12), user: trec.user, admin: isAdminUser(trec.user)
      });
    }"""
assert old in s, 'status'
s = s.replace(old, new, 1)

# ---- 7) backup / backups / restore = admin only ----
for anchor in ["    if (u.pathname === '/api/backup' && req.method === 'POST') {",
               "    if (u.pathname === '/api/backups') {",
               "    if (u.pathname === '/api/restore' && req.method === 'POST') {"]:
    assert anchor in s, anchor
    s = s.replace(anchor, anchor + "\n      if (adminOnly()) return;", 1)

# ---- 8) cashier cannot change settings tables ----
old = """        const next = { version: state.version + 1, saved_at: new Date().toISOString(), data: body.data };
        try {
          writeState(next);"""
new = """        /* 1.0.5: الكاشير يقدر يبيع ويحفظ فواتير، بس مايعدّلش الإعدادات والمستخدمين */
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
          writeState(next);"""
assert old in s, 'state post'
s = s.replace(old, new, 1)

# ---- 9) backup filename with milliseconds ----
old = """    const stamp = new Date().toISOString().replace(/[:T]/g, '-').slice(0, 19);"""
new = """    const stamp = new Date().toISOString().replace(/[:T]/g, '-').replace('Z', '').slice(0, 23);   /* 1.0.5: بالمللي */"""
assert old in s, 'stamp'
s = s.replace(old, new, 1)

open(p, 'w', encoding='utf-8').write(s)
print('part 2 ok')
