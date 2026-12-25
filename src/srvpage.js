/* صفحة «السيرفر» — تظهر جوه البرنامج على جهاز السيرفر بس (نافذة الإلكترون)،
   للمدير والمطور. الأجهزة التانية اللي بتفتح من المتصفح ماعندهاش الجسر ده،
   فالصفحة والتبويب مش بيظهروا عندها خالص. */
function srvBridge(){
  try { return (typeof window !== 'undefined' && window.shopServer) ? window.shopServer : null; }
  catch (e) { return null; }
}
function srvPageOK(){
  if (!srvBridge()) return false;
  try { return isDevUser() || can('users') || can('shopData'); } catch (e) { return false; }
}
var SRVPG = { st: null, msg: '', bad: false, busy: false, timer: null, auto: null };

function srvPageLoad(cb){
  var b = srvBridge();
  if (!b) return;
  if (SRVPG.loading) return;
  SRVPG.loading = true;
  b.status().then(function (s) {
    SRVPG.loading = false;
    var before = JSON.stringify(SRVPG.st || null);
    var after = JSON.stringify(s || null);
    SRVPG.st = s;
    /* بنعيد الرسم بس لو الحالة اتغيرت فعلًا — منعًا للف والدوران */
    if (S.route === 'srvpage' && before !== after) render();
    if (cb) cb(s);
  }).catch(function (e) {
    SRVPG.loading = false;
    SRVPG.msg = 'تعذّر قراءة حالة السيرفر: ' + ((e && e.message) || e);
    SRVPG.bad = true;
    if (S.route === 'srvpage') render();
  });
  try {
    if (b.autostart) b.autostart().then(function (a) { SRVPG.auto = !!(a && a.on); }).catch(function () {});
  } catch (e) {}
}
function srvSay(t, bad){ SRVPG.msg = t || ''; SRVPG.bad = !!bad; render(); }

SCREENS.srvpage = function () {
  var s = SRVPG.st || {};
  var h = pageHead('السيرفر', 'متابعة السيرفر والأجهزة المتصلة — على جهاز السيرفر بس');
  h += '<div class="card"><div class="list-row" style="display:block">' +
      '<div class="lbl" style="font-size:12px;color:#61756f">العنوان اللي الأجهزة التانية بتكتبه في المتصفح</div>' +
      '<div style="direction:ltr;text-align:center;font-weight:800;font-size:20px;letter-spacing:.5px;background:#e8f5f1;border-radius:10px;padding:10px;margin-top:6px">' +
        esc(s.url || 'مش متاح — اتأكد إن الجهاز على الشبكة') + '</div>' +
      (s.addresses && s.addresses.length > 1 ? '<div class="sub" style="direction:ltr;margin-top:4px">' + esc(s.addresses.join(' · ')) + '</div>' : '') +
    '</div></div>';

  h += '<div class="card">' +
      '<div class="list-row"><div class="g"><b>الأجهزة المتصلة دلوقتي</b><span>عدد الأجهزة المفتوحة على السيرفر</span></div><b>' + fmt(s.clients || 0) + '</b></div>' +
      '<div class="list-row"><div class="g"><b>رقم نسخة البيانات</b><span>بيزيد مع كل حفظ</span></div><b>' + fmt(s.dataVersion || 0) + '</b></div>' +
      '<div class="list-row"><div class="g"><b>آخر حفظ</b><span>' + esc(s.savedAt ? new Date(s.savedAt).toLocaleString('ar-EG') : '—') + '</span></div><span></span></div>' +
      '<div class="list-row"><div class="g"><b>إصدار البرنامج</b><span>سيرفر</span></div><b>' + esc(s.version || '') + '</b></div>' +
    '</div>';

  h += '<div class="card">' +
      '<div class="list-row"><div class="g"><b>النسخ الاحتياطي</b><span style="direction:ltr;word-break:break-all">' + esc(s.backupDir || '') + '</span></div><span></span></div>' +
      '<div class="btn-row">' +
        '<button class="btn primary sm" data-act="srvBackupNow">نسخة احتياطية الآن</button>' +
        '<button class="btn sm" data-act="srvPickDir">تغيير المجلد</button>' +
        '<button class="btn sm ghost" data-act="srvOpenData">افتح مكان البيانات</button>' +
      '</div>';
  var bs = (s.backups || []).slice(0, 8);
  if (bs.length) {
    h += '<div class="tw" style="margin-top:8px"><table><thead><tr><th>النسخة</th><th>الحجم</th><th></th></tr></thead><tbody>';
    bs.forEach(function (b) {
      h += '<tr><td>' + esc(new Date(b.modified).toLocaleString('ar-EG')) + '</td>' +
           '<td>' + Math.round((b.bytes || 0) / 1024) + ' كيلو</td>' +
           '<td><button class="btn sm ghost" data-act="srvRestore" data-name="' + esc(b.name) + '">استرجاع</button></td></tr>';
    });
    h += '</tbody></table></div>';
  } else {
    h += '<div class="sub" style="margin-top:8px">مفيش نسخ احتياطية في المجلد ده لحد دلوقتي.</div>';
  }
  h += '</div>';

  h += '<div class="card">' +
      '<div class="list-row"><div class="g"><b>التشغيل مع ويندوز</b><span>السيرفر بيقوم لوحده مع الجهاز</span></div>' +
        '<button class="btn sm ' + (SRVPG.auto ? 'primary' : '') + '" data-act="srvAutostart">' + (SRVPG.auto ? 'شغال — إيقاف' : 'متوقف — تشغيل') + '</button></div>' +
      '<div class="btn-row">' +
        '<button class="btn sm" data-act="srvCheckUpdate">تحقق من تحديث</button>' +
        '<button class="btn sm ghost" data-act="srvFirewall">السماح في الفايروول</button>' +
        '<button class="btn sm ghost" data-act="srvResetDev">إعادة تعيين كلمة سر المطور</button>' +
      '</div>' +
      (SRVPG.msg ? '<div class="note ' + (SRVPG.bad ? 'warn' : '') + '" style="margin-top:10px">' + esc(SRVPG.msg) + '</div>' : '') +
    '</div>';
  return h;
};
SCREENS.srvpageAfter = function () {
  srvPageLoad();
  try { if (SRVPG.timer) clearInterval(SRVPG.timer); } catch (e) {}
  SRVPG.timer = setInterval(function () {
    if (S.route !== 'srvpage') { try { clearInterval(SRVPG.timer); } catch (e) {} SRVPG.timer = null; return; }
    srvPageLoad();
  }, 5000);
};

ACT.srvBackupNow = function () {
  var b = srvBridge(); if (!b) return;
  b.backupNow().then(function (r) {
    if (r && r.ok) { toast('اتعملت نسخة: ' + r.name, 'ok'); SRVPG.msg = 'اتعملت نسخة احتياطية: ' + r.name; SRVPG.bad = false; }
    else { toast('فشل النسخ: ' + ((r && r.error) || ''), 'bad'); SRVPG.msg = 'فشل النسخ: ' + ((r && r.error) || ''); SRVPG.bad = true; }
    srvPageLoad();
  });
};
ACT.srvPickDir = function () {
  var b = srvBridge(); if (!b) return;
  b.pickDir().then(function (r) {
    if (r && r.ok) { toast('مجلد النسخ: ' + r.dir, 'ok'); SRVPG.msg = 'مجلد النسخ الاحتياطي: ' + r.dir; SRVPG.bad = false; }
    srvPageLoad();
  });
};
ACT.srvOpenData = function () { var b = srvBridge(); if (b) b.openData(); };
ACT.srvRestore = function (el) {
  var b = srvBridge(); if (!b) return;
  var name = el.getAttribute('data-name') || '';
  confirmBox('استرجاع نسخة احتياطية', 'استرجاع النسخة دي هيستبدل البيانات الحالية بكل اللي فيها.<br><b>' + esc(name) + '</b>', 'استرجاع', function () {
    b.restore(name).then(function (r) {
      if (r && r.ok) { toast('تم الاسترجاع — النسخة ' + r.version, 'ok'); SRVPG.msg = 'تم الاسترجاع — نسخة البيانات رقم ' + r.version; SRVPG.bad = false; }
      else { toast('فشل الاسترجاع: ' + ((r && r.error) || ''), 'bad'); SRVPG.msg = 'فشل الاسترجاع: ' + ((r && r.error) || ''); SRVPG.bad = true; }
      srvPageLoad();
    });
  }, true);
};
ACT.srvAutostart = function () {
  var b = srvBridge(); if (!b || !b.setAutostart) return;
  var want = !SRVPG.auto;
  b.setAutostart(want).then(function (r) {
    SRVPG.auto = !!(r && r.on);
    toast(SRVPG.auto ? 'السيرفر هيقوم مع ويندوز' : 'اتوقف التشغيل التلقائي', 'ok');
    SRVPG.msg = SRVPG.auto ? 'التشغيل مع ويندوز شغال' : 'التشغيل مع ويندوز متوقف';
    SRVPG.bad = false;
    render();
  });
};
ACT.srvFirewall = function () {
  var b = srvBridge(); if (!b) return;
  b.firewall().then(function (r) {
    SRVPG.msg = (r && r.ok) ? (r.note || 'تم') : ('فشل: ' + ((r && r.error) || ''));
    SRVPG.bad = !(r && r.ok);
    render();
  });
};
/* 1.0.9: إعادة تعيين كلمة سر المطور من جوه البرنامج — تظهر مرة واحدة على الشاشة */
ACT.srvResetDev = function () {
  var b = srvBridge(); if (!b) return;
  confirmBox('إعادة تعيين كلمة سر المطور', 'هتطلع كلمة سر جديدة لحساب gama على الشاشة دي مرة واحدة بس.', 'إعادة التعيين', function () {
    b.resetDevPassword().then(function (r) {
      if (!r || !r.ok) { toast('فشل: ' + ((r && r.error) || ''), 'bad'); SRVPG.msg = 'فشل: ' + ((r && r.error) || ''); SRVPG.bad = true; render(); return; }
      openModal({
        title: 'كلمة سر المطور الجديدة — تظهر مرة واحدة',
        body: '<div class="sub">انسخها وسجّلها دلوقتي. مش هتظهر تاني، والبرنامج مش بيحفظها كنص.</div>' +
              '<div style="direction:ltr;text-align:center;font-size:26px;font-weight:800;letter-spacing:2px;background:#e8f5f1;border-radius:12px;padding:14px;margin:10px 0">' + esc(r.password) + '</div>' +
              '<div class="sub">المستخدم: gama · غيّرها بعد أول دخول من صفحة المطور.</div>',
        actions: '<button class="btn primary" data-act="modalClose">تمام</button>'
      });
      SRVPG.msg = 'اتعملت كلمة سر جديدة لحساب gama.'; SRVPG.bad = false; render();
    });
  }, true);
};
ACT.srvCheckUpdate = function () {
  var b = srvBridge(); if (!b) return;
  SRVPG.msg = 'بيفحص التحديثات…'; SRVPG.bad = false; render();
  b.checkUpdate().then(function (r) {
    if (!r || !r.ok) { SRVPG.msg = 'تعذّر الفحص: ' + ((r && r.error) || ''); SRVPG.bad = true; return render(); }
    if (!r.newer) { SRVPG.msg = 'إنت على آخر إصدار (' + r.current + ')'; SRVPG.bad = false; return render(); }
    if (!r.url) { SRVPG.msg = 'فيه إصدار أحدث (' + r.latest + ') بس مفيش ملف تثبيت في الإصدار'; SRVPG.bad = true; return render(); }
    confirmBox('تحديث البرنامج', 'فيه إصدار أحدث <b>' + esc(r.latest) + '</b> بحجم ' + Math.round((r.size || 0) / 1024) + ' كيلو.<br>هيتعمل نسخة احتياطية الأول وبعدين يتثبّت.', 'تحديث', function () {
      SRVPG.msg = 'بينزّل التحديث…'; render();
      b.runUpdate(r.url).then(function (u) {
        SRVPG.msg = (u && u.ok) ? (u.note || 'بيتثبّت') : ('فشل التحديث: ' + ((u && u.error) || ''));
        SRVPG.bad = !(u && u.ok);
        render();
      });
    });
  });
};
