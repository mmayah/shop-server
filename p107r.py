# -*- coding: utf-8 -*-
def rw(p, pairs):
    s = open(p, encoding='utf-8').read()
    for old, new in pairs:
        assert old in s, (p, old[:70])
        s = s.replace(old, new, 1)
    open(p, 'w', encoding='utf-8').write(s)

# ---------- server.js: إعادة تعيين كلمة سر gama — دالة داخلية بس، مفيش أي مسار HTTP ----------
rw('server.js', [
("""  return {
    server: server,""",
 """  /* 1.0.7: إعادة تعيين كلمة سر gama — دالة داخلية بينده عليها برنامج السيرفر نفسه
     (Electron IPC من نافذة السيرفر على الجهاز). مفيش أي endpoint في الـHTTP بيعمل ده،
     فمستحيل حد من الشبكة يوصله. */
  function resetDevPassword() {
    const t = curTables();
    const sg = t.signup || [];
    let row = sg.filter(function (r) { return String(r.user_name || '').toLowerCase() === 'gama'; })[0];
    if (!row) {
      row = { id: 'gama-reset-' + Date.now(), user_name: 'gama', first_name: 'المدير', last_name: '', Phone: '', active: '1', fail_count: '0', lock_until: '0' };
      sg.push(row);
      t.signup = sg;
    }
    const pw = 'gama-' + crypto.randomBytes(6).toString('hex');
    row.user_password = pwHash(pw);
    row.active = '1';
    row.fail_count = '0';
    row.lock_until = '0';
    const next = { version: state.version + 1, saved_at: new Date().toISOString(), data: state.data };
    writeState(next);
    log('إعادة تعيين كلمة سر gama من نافذة السيرفر');
    return { ok: true, password: pw, user: 'gama', version: next.version };
  }

  return {
    server: server,
    resetDevPassword: resetDevPassword,"""),
])

# ---------- main.js: IPC ----------
rw('main.js', [
("""ipcMain.handle('srv:backupNow', function () { return doBackup('hourly'); });""",
 """ipcMain.handle('srv:backupNow', function () { return doBackup('hourly'); });

/* 1.0.7: إعادة تعيين كلمة سر المطور — من نافذة السيرفر على الجهاز نفسه بس */
ipcMain.handle('srv:resetDev', function () {
  try {
    if (!srv) return { ok: false, error: 'السيرفر مش شغال' };
    const r = srv.resetDevPassword();
    slog('reset gama password from the server window');
    return r;
  } catch (e) { return { ok: false, error: String((e && e.message) || e) }; }
});"""),
])

# ---------- preload ----------
rw('preload.js', [
("""  backupNow: () => ipcRenderer.invoke('srv:backupNow'),""",
 """  backupNow: () => ipcRenderer.invoke('srv:backupNow'),
  resetDevPassword: () => ipcRenderer.invoke('srv:resetDev'),"""),
])

# ---------- status.html: زرار + عرض كلمة السر مرة واحدة ----------
rw('status.html', [
("""      <button id="uCheck" class="ghost">تحقق من تحديث</button>
      <button id="fw" class="ghost">السماح في الفايروول</button>""",
 """      <button id="uCheck" class="ghost">تحقق من تحديث</button>
      <button id="fw" class="ghost">السماح في الفايروول</button>
      <button id="resetDev" class="ghost">إعادة تعيين كلمة سر المطور</button>"""),
("""  $('fw').onclick = async () => { const r = await window.shopServer.firewall(); say(r.ok ? r.note : 'فشل: ' + r.error, !r.ok); };""",
 """  $('fw').onclick = async () => { const r = await window.shopServer.firewall(); say(r.ok ? r.note : 'فشل: ' + r.error, !r.ok); };
  /* 1.0.7: إعادة تعيين كلمة سر gama — تظهر مرة واحدة على الشاشة، وتتحفظ فورًا */
  $('resetDev').onclick = async () => {
    if (!confirm('إعادة تعيين كلمة سر حساب المطور gama؟\\nهتطلع كلمة سر جديدة على الشاشة دي مرة واحدة بس.')) return;
    const r = await window.shopServer.resetDevPassword();
    if (!r || !r.ok) { say('فشل: ' + ((r && r.error) || 'حصل خطأ'), true); return; }
    const box = document.createElement('div');
    box.className = 'card';
    box.innerHTML = '<h2>كلمة سر المطور الجديدة — تظهر مرة واحدة</h2>' +
      '<div class="muted">انسخها وسجّلها دلوقتي. مش هتظهر تاني، والبرنامج مش بيحفظها كنص.</div>' +
      '<div style="font-size:26px;font-weight:800;direction:ltr;text-align:center;background:#e8f5f1;border-radius:12px;padding:14px;margin:10px 0;letter-spacing:2px">' + r.password + '</div>' +
      '<div class="muted">المستخدم: gama · غيّرها بعد أول دخول من صفحة المطور.</div>';
    document.querySelector('main').appendChild(box);
    say('اتعملت كلمة سر جديدة لحساب gama — انسخها من الكارت اللي تحت.', false);
    refresh();
  };"""),
])
print('1.0.7 reset-dev-password wired (IPC only)')
