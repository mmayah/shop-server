/* ============================================================
   screens (3): الإعدادات · المزيد · الاستيراد والنسخ الاحتياطي · التشغيل
   ============================================================ */

/* ---------------- المزيد ---------------- */
SCREENS.more = function(){
  var h = pageHead('المزيد', '');
  h += '<div class="card">';
  MORE_ORDER.forEach(function(r){
    if (!ROUTES[r]) return;
    if (ROUTES[r].perm && !can(ROUTES[r].perm)) return;
    h += '<a class="list-row" href="#/' + r + '" style="color:inherit"><div class="g"><b>' + icon(ROUTES[r].ico || 'inbox', 18) + ' ' + ROUTES[r].title + '</b></div><span style="color:var(--muted)">›</span></a>';
  });
  h += '</div>';
  h += '<div class="card"><div class="card-h"><h2>اختصارات</h2></div>' +
    '<div class="btn-row"><button class="btn" data-act="go" data-route="pos">فاتورة بيع</button>' +
    '<button class="btn" data-act="go" data-route="items">الأصناف</button></div></div>';
  return h;
};

/* ---------------- الإعدادات ---------------- */
SCREENS.settings = function(){
  try { return settingsBody(); }
  catch(e){
    console.error(e);
    return '<div class="card"><div class="card-h"><h2>الإعدادات</h2></div>' +
      '<div class="note bad">حصل خطأ في عرض جزء من الإعدادات: ' + esc(e && e.message ? e.message : String(e)) + '</div>' +
      '<div class="btn-row"><button class="btn primary" data-act="reload">إعادة تحميل الشاشة</button></div></div>';
  }
};
function settingsBody(){
  var info = shopInfo(), ad = appData();
  var h = pageHead('الإعدادات', 'النسخة ' + VERSION + ' · ' + fmtDate(BUILD_DATE));
  if (S.storage !== 'idb'){
    h += '<div class="note">التخزين المحلي في المتصفح محدود هنا. نزّل نسخة احتياطية بعد كل عمل مهم.</div>';
  }
  // shop info
  h += '<div class="card"><div class="card-h"><h2>بيانات المحل</h2><span class="hint">تظهر في الفاتورة والتقارير</span></div>' +
    '<form data-form="shopInfo">' +
      '<div class="field"><label>اسم المحل</label><input class="inp" name="name" value="' + esc(info.name || '') + '"></div>' +
      '<div class="field"><label>لوجو المحل (يُطبع على الفاتورة)</label>' +
        '<div class="shoplogo-box">' +
          '<div class="shoplogo-prev" id="shoplogo-prev">' +
            (validLogo(info.logo) ? '<img src="' + esc(info.logo) + '" alt="" id="shoplogo-img" onerror="this.style.display=\'none\';document.getElementById(\'shoplogo-prev\').classList.add(\'empty\')">' : '<span>لا يوجد لوجو</span>') +
          '</div>' +
          '<div class="shoplogo-acts">' +
            '<input type="file" id="shoplogo-file" accept="image/png,image/jpeg" style="display:none">' +
            '<button type="button" class="btn sm" data-act="shopLogoPick">اختيار صورة</button>' +
            '<button type="button" class="btn sm ghost" data-act="shopLogoClear">مسح اللوجو</button>' +
          '</div>' +
          '<div class="tsub" style="margin-top:4px">PNG أو JPG · أقصى حجم 2 ميجا</div>' +
          '<div class="logo-preview-wrap" style="margin-top:6px">' +
            '<div class="tsub" style="margin-bottom:3px">المقاس الحقيقي في الهيدر (ارتفاع 40px · أقصى عرض 120px):</div>' +
            '<div class="hdr-preview" id="hdr-preview">' +
              (validLogo(info.logo)
                ? '<img src="' + esc(info.logo) + '" alt="" id="hdr-preview-img" onerror="this.parentNode.textContent=\'—\'">'
                : '<span>—</span>') +
            '</div>' +
            '<div class="tsub" id="hdr-preview-note" style="margin-top:3px"></div>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<label class="chk"><input type="checkbox" name="logo_print"' + (String(info.logo_print) === '1' ? ' checked' : '') + '> طباعة اللوجو على الفاتورة (فوق اسم المحل)</label>' +
      '<div class="field"><label>العنوان</label><textarea class="inp" name="address" rows="2">' + esc(info.address || '') + '</textarea></div>' +
      '<div class="grid2"><div class="field"><label>التليفون</label><input class="inp" name="phone" value="' + esc(info.phone || '') + '"></div>' +
      '<div class="field"><label>الإيميل</label><input class="inp" name="mail" value="' + esc(info.mail || '') + '"></div></div>' +
      '<div class="field"><label>سطر تحت الاسم (شعار)</label><textarea class="inp" name="slogan" rows="2">' + esc(info.slogan || '') + '</textarea></div>' +
      '<div class="field"><label>سطر إضافي</label><textarea class="inp" name="slogan_2" rows="2">' + esc(info.slogan_2 || '') + '</textarea></div>' +
      '<div class="field"><label>رسالة أسفل الفاتورة</label><textarea class="inp" name="addition" rows="3">' + esc(info.addition || '') + '</textarea></div>' +
      '<button class="btn primary block" type="submit">حفظ البيانات</button>' +
    '</form></div>';

  // print settings
  h += '<div class="card"><div class="card-h"><h2>الطباعة والبيع</h2></div>' +
    '<form data-form="appData">' +
      '<div class="grid2"><div class="field"><label>حجم الورق</label><select class="inp" name="paper_size">' +
        '<option value="1"' + (String(ad.paper_size) === '1' ? ' selected' : '') + '>80 مم (حراري)</option>' +
        '<option value="2"' + (String(ad.paper_size) === '2' ? ' selected' : '') + '>58 مم (حراري صغير)</option>' +
        '<option value="3"' + (String(ad.paper_size) === '3' ? ' selected' : '') + '>A4</option></select></div>' +
      '<div class="field"><label>عرض الباركود</label><input class="inp" name="barcode_size" value="' + esc(ad.barcode_size || '37') + '"></div></div>' +
      '<div class="field"><label>وحدات البيع (بينها فاصلة)</label><input class="inp" name="units" value="' + esc(String(ad.units || DEFAULT_UNITS.join('، '))) + '">' +
        '<div class="tsub">بتظهر في شاشة الصنف وفي البيع والطباعة — مثال: قطعة، كيلو، جرام، لتر، متر</div></div>' +
      '<label class="chk"><input type="checkbox" name="showItems"' + (String(ad.showItems) === '1' ? ' checked' : '') + '> عرض الأصناف في الفاتورة</label>' +
      '<label class="chk"><input type="checkbox" name="discount"' + (String(ad.discount) === '1' ? ' checked' : '') + '> السماح بالخصم</label>' +
      '<label class="chk"><input type="checkbox" name="confirm"' + (String(ad.confirm) === '1' ? ' checked' : '') + '> سؤال تأكيد قبل الحفظ</label>' +
      '<div class="grid2">' +
        '<div class="field"><label>قفل تلقائي بعد خمول (دقيقة)</label><input class="inp" name="idle_min" inputmode="numeric" value="' + esc(String(typeof idleMinutes === 'function' ? idleMinutes() : 15)) + '"></div>' +
        '<div class="field"><label>استيراد بيانات</label><button type="button" class="btn block" data-act="importSql">استيراد ملف SQL / SQLite</button></div>' +
      '</div>' +
      '<div class="grid2" style="margin-top:8px">' +
        '<div class="field"><label>بيانات تجريبية</label><button type="button" class="btn block" data-act="loadDemoData">تحميل البيانات التجريبية</button></div>' +
        '<div class="field"><label>بداية جديدة</label><button type="button" class="btn block danger" data-act="emptyData">تفضي البرنامج</button></div>' +
      '</div>' +
      '<button class="btn primary block" style="margin-top:8px" type="submit">حفظ الإعدادات</button>' +
    '</form></div>';

  // إعدادات الملصق
  var LL = (typeof labelLook === 'function') ? labelLook() : { w: 37, h: 25, perRow: 1, margin: 1.4, gap: 0 };
  var sampleItem = (T('item') || [])[0] || { name: 'صنف تجريبي', code: '1001', itemSellPrice: '25' };
  h += '<div class="card"><div class="card-h"><h2>إعدادات الملصق</h2><span class="hint">مقاسات ملصق الباركود — تظهر في المعاينة والطباعة</span></div>' +
    '<form data-form="labelCfg">' +
      '<div class="grid2">' +
        '<div class="field"><label>العرض (مم)</label><input class="inp" name="label_w" inputmode="decimal" value="' + esc(String(LL.w)) + '" data-act="labelPrev"></div>' +
        '<div class="field"><label>الارتفاع (مم)</label><input class="inp" name="label_h" inputmode="decimal" value="' + esc(String(LL.h)) + '" data-act="labelPrev"></div>' +
      '</div>' +
      '<div class="grid2">' +
        '<div class="field"><label>الهامش الداخلي (مم)</label><input class="inp" name="label_margin" inputmode="decimal" value="' + esc(String(LL.margin === undefined ? 1.4 : LL.margin)) + '" data-act="labelPrev"></div>' +
        '<div class="field"><label>عدد الملصقات في الصف</label><input class="inp" name="label_cols" inputmode="numeric" value="' + esc(String(LL.perRow || 1)) + '" data-act="labelPrev"></div>' +
      '</div>' +
      '<div class="field"><label>المسافة بين الملصقات (مم)</label><input class="inp" name="label_gap" inputmode="decimal" value="' + esc(String(LL.gap || 0)) + '" data-act="labelPrev"></div>' +
      '<div class="grid2">' +
        '<div class="field"><label>ارتفاع الباركود (مم)</label><input class="inp" name="label_bc_h" inputmode="decimal" value="' + esc(String(LL.bcH || 8.5)) + '" data-act="labelPrev"></div>' +
        '<div class="field"><label>عرض الموديول (مم)</label><input class="inp" name="label_bc_mod" inputmode="decimal" placeholder="تلقائي" value="' + esc(LL.bcMod > 0 ? String(LL.bcMod) : '') + '" data-act="labelPrev"><div class="tsub">فاضي = تلقائي</div></div>' +
      '</div>' +
      '<div class="field"><label>معاينة بمقاس الملصق الحقيقي</label>' +
        '<div id="label-prev" style="display:inline-block;background:#fff;border:1px solid #cbd5e1;border-radius:6px;padding:8px">' +
          '<div id="label-prev-box" style="display:flex;flex-direction:column;align-items:center;justify-content:space-between;box-sizing:border-box;overflow:hidden;border:1px dashed #94a3b8;background:#fff;' +
            'width:' + (n(LL.w) || 37) + 'mm;height:' + (n(LL.h) || 25) + 'mm;padding:' + (n(LL.margin) || 1.4) + 'mm 1.2mm;font-size:7pt;text-align:center">' +
            '<div style="max-height:6.6mm;overflow:hidden;line-height:1.1">' + esc(sampleItem.name || '') + '</div>' +
            '<div style="font-weight:800;font-size:9pt">' + fmt(n(sampleItem.itemSellPrice)) + ' ج.م</div>' +
            '<div style="font-size:5.6pt">كود: ' + esc(String(sampleItem.code || '')) + '</div>' +
          '</div>' +
        '</div>' +
        '<div class="tsub" id="label-prev-note" style="margin-top:4px"></div>' +
      '</div>' +
      '<button class="btn primary block" type="submit">حفظ إعدادات الملصق</button>' +
    '</form></div>';

  // النسخ الاحتياطي على مسار خارجي
  var bc = bkCfg();
  var lastOk = bc.lastOkAt ? fmtDateTime(bc.lastOkAt) : '';
  var ageH = bc.lastOkAt ? (Date.now() - new Date(bc.lastOkAt).getTime()) / 3600000 : 999;
  h += '<div class="card"><div class="card-h"><h2>النسخ الاحتياطي</h2><span class="hint">نسخة على درايف بعيد عن C</span></div>' +
    (bc.dir
      ? '<div class="note ' + (ageH > 24 ? 'bad' : 'ok') + '">' +
          'آخر نسخة: <b>' + (lastOk || 'لا يوجد') + '</b>' +
          (bc.lastSize ? ' · ' + fmt(Math.round(bc.lastSize / 1024)) + ' كيلو' : '') +
          (ageH > 24 ? ' — <b>أقدم من 24 ساعة، اعمل نسخة الآن</b>' : '') +
        '</div>'
      : '<div class="note warn">لا يوجد مسار نسخ محدد — النسخ تُحفظ داخل البرنامج فقط. اختر مجلدًا على D أو E.</div>') +
    (bc.lastErr ? '<div class="note bad">آخر خطأ: ' + esc(bc.lastErr) + '</div>' : '') +
    '<div class="field"><label>مجلد النسخ</label><div style="display:flex;gap:6px;flex-wrap:wrap">' +
      '<input class="inp" id="bk-dir" value="' + esc(bc.dir) + '" placeholder="D:\\AWG-Backup" style="flex:1;min-width:220px">' +
      '<button class="btn sm" data-act="bkPick">اختيار مجلد</button></div></div>' +
    '<div class="grid2">' +
      '<div class="field"><label>عدد النسخ المحفوظة (3–50)</label><input class="inp" id="bk-keep" inputmode="numeric" value="' + bc.keep + '"></div>' +
      '<div class="field"><label>&nbsp;</label><button class="btn sm primary" data-act="bkKeepSave">حفظ العدد</button></div>' +
    '</div>' +
    '<div class="btn-row">' +
      '<button class="btn primary" data-act="bkSaveNow">حفظ نسخة احتياطية الآن</button>' +
      '<button class="btn" data-act="bkOpen">فتح مجلد النسخ</button>' +
      '<button class="btn ghost" data-act="bkRestore">استرجاع من نسخة</button>' +
    '</div>' +
    '<div class="tsub" style="margin-top:6px">بعد كل عملية يتحدّث ملف <b>GAMA-SOLUTIONS-latest.sql</b> · ونسخة مرقّمة كل ساعة (آخر ' + bc.keep + ') · ونسخة واحدة كل يوم تفضل محفوظة.</div>' +
  '</div>';

  // users
  var users = T('signup').filter(function(u){ return (typeof isDevUser === 'function' && isDevUser()) || String(u.user_name || '').toLowerCase() !== 'gama'; });
  h += '<div class="card"><div class="card-h"><h2>المستخدمون والصلاحيات</h2><div class="spacer"></div>' +
    '<button class="btn sm primary" data-act="userNew">＋ مستخدم</button></div>' +
    '<label class="list-row"><div class="g"><b>طلب كلمة سر عند فتح البرنامج</b><span>مقفول افتراضيًا: البرنامج يفتح مباشرة كمدير. لو شغّلته، هيطلب كلمة السر عند كل فتح</span></div>' +
      '<span class="switch"><input type="checkbox" data-act="loginToggle"' + (S.loginRequired ? ' checked' : '') + '><i></i></span></label>';
  users.forEach(function(u){
    h += '<div class="list-row"><div class="g"><b>' + esc(u.user_name) + '</b><span>' + esc((u.first_name || '') + ' ' + (u.last_name || '')) + '</span></div>' +
      '<span class="pill ' + (String(u.active) === '0' ? 'bad' : 'ok') + '">' + (String(u.active) === '0' ? 'موقوف' : 'نشط') + '</span>' +
      '<button class="btn sm" data-act="userActive" data-id="' + esc(u.id) + '">' + (String(u.active) === '0' ? 'تنشيط' : 'إيقاف') + '</button>' +
      '<button class="btn sm" data-act="userPerms" data-id="' + esc(u.id) + '">صلاحيات</button>' +
      '<button class="btn sm" data-act="userPass" data-id="' + esc(u.id) + '">كلمة السر</button>' +
      '<button class="btn sm danger" data-act="userDel" data-id="' + esc(u.id) + '">✕</button></div>';
  });
  h += '</div>';

  // data file on this device (مش متاح على file:// — بنشرح بدل ما الشاشة تقع)
  try {
    if (typeof fsSupported === 'function' && fsSupported()){
      h += '<div class="card"><div class="card-h"><h2>ملف البيانات على الجهاز</h2><div class="spacer"></div><span id="fs-status">' + fsStatusHTML() + '</span></div>' +
        '<div class="list-row"><div class="g"><b>حفظ تلقائي في ملف</b><span>يُحفظ العمل تلقائيًا في ملف على الجهاز يمكنك نسخه أو نقله</span></div></div>' +
        '<div class="btn-row" style="margin-top:8px">' +
          '<button class="btn primary" data-act="fsLink">' + (FS.handle ? 'تغيير ملف البيانات' : 'ربط ملف على الجهاز') + '</button>' +
          '<button class="btn" data-act="backupJson">حفظ نسخة الآن</button>' +
        '</div></div>';
    } else {
      h += '<div class="card"><div class="card-h"><h2>ملف البيانات على الجهاز</h2></div>' +
        '<div class="note info">انت فاتح البرنامج من ملف مباشر (بدون تثبيت)، فميزة «الحفظ في ملف على الجهاز» مش متاحة هنا. ' +
        'البيانات محفوظة جوه المتصفح، وخد نسخة احتياطية من زرار «حفظ نسخة الآن» أو من «النسخ الاحتياطي» تحت.</div>' +
        '<div class="btn-row" style="margin-top:8px"><button class="btn" data-act="backupJson">حفظ نسخة الآن</button></div></div>';
    }
  } catch(e){ h += '<div class="note warn">تعذّر عرض إعدادات ملف البيانات على الجهاز ده — باقي الإعدادات شغالة عادي.</div>'; }

  // change password
  h += '<div class="card"><div class="card-h"><h2>كلمة المرور</h2><span class="hint">' + esc(S.user ? S.user.username : '') + '</span></div>' +
    '<div class="list-row"><div class="g"><b>كلمة مرور الدخول</b><span>تُستخدم في شاشة تسجيل الدخول</span></div>' +
    '<button class="btn sm" data-act="pwChange">تغيير كلمة المرور</button></div>' +
    (S.pwChanged ? '<div class="note ok">تم تغيير كلمة المرور على هذا الجهاز.</div>' : '') +
    '<div class="note info">يسري التغيير على هذا الجهاز. لنسخة العرض على الإنترنت كلمة سر مستقلة، ولتغييرها أبلغني.</div>' +
  '</div>';

  // databases
  var ids = Object.keys(S.dbs);
  h += '<div class="card"><div class="card-h"><h2>قواعد البيانات</h2><span class="hint">' + ids.length + '</span></div>';
  ids.forEach(function(id){
    var d = S.dbs[id];
    var rowsN = Object.keys(d.tables).reduce(function(a, k){ return a + (d.tables[k] ? d.tables[k].length : 0); }, 0);
    h += '<div class="list-row"><div class="g"><b>' + esc(d.name) + (id === S.cur ? ' <span class="pill ok">الحالية</span>' : '') + '</b>' +
      '<span>' + rowsN + ' سجل · ' + (d.demo ? 'بيانات تجريبية' : 'بياناتك') + ' · ' + fmtDate(d.created) + '</span></div>' +
      (id === S.cur ? '' : '<button class="btn sm" data-act="dbUse" data-id="' + esc(id) + '">استخدام</button>') +
      '<button class="btn sm" data-act="dbRename" data-id="' + esc(id) + '">✏️</button>' +
      (ids.length > 1 ? '<button class="btn sm danger" data-act="dbDel" data-id="' + esc(id) + '">✕</button>' : '') +
    '</div>';
  });
  h += '<div class="btn-row" style="margin-top:10px">' +
    '<button class="btn" data-act="dbNew">＋ قاعدة جديدة</button>' +
    '<button class="btn" data-act="restoreBackup">النسخ الاحتياطي والرجوع</button></div>' +
    '<div class="btn-row" style="margin-top:8px">' +
    '<button class="btn" data-act="backupJson">نسخة احتياطية (ملف)</button>' +
    '<button class="btn" data-act="restoreJson">استعادة من ملف</button></div>' +
    '<div class="note info" style="margin-top:10px">يأخذ الاستيراد نسخة تلقائية من بياناتك قبل أي تغيير، ويُقرأ ملف المصدر دون تعديل. أمّا التصدير فيُخرج كل الجداول وكل الأعمدة بنفس شكل SQL.</div>' +
  '</div>';

  var am = (T('app_data')[0] || {}).add_mode === 'single' ? 'single' : 'dbl';
  h += '<div class="card"><div class="card-h"><h2>شاشة البيع</h2><span class="hint">طريقة إضافة الصنف للفاتورة</span></div>' +
    '<div class="list-row"><div class="g"><b>إضافة الصنف</b><span>الافتراضي: ضغطتين (حماية من الضغط بالغلط)</span></div></div>' +
    '<div class="btn-row">' +
      '<button class="btn ' + (am === 'dbl' ? 'primary' : '') + '" data-act="addModeSet" data-m="dbl">ضغطتين</button>' +
      '<button class="btn ' + (am === 'single' ? 'primary' : '') + '" data-act="addModeSet" data-m="single">ضغطة واحدة</button>' +
    '</div></div>';

  h += '<div class="card"><div class="card-h"><h2>عن البرنامج</h2></div>' +
    '<div class="list-row"><div class="g"><b>النسخة</b><span>' + VERSION + ' — ' + fmtDate(BUILD_DATE) + '</span></div></div>' +
    '<div class="list-row"><div class="g"><b>التخزين</b><span>' + (S.storage === 'srv' ? 'على السيرفر (جهاز الكاشير)' : S.storage === 'idb' ? 'IndexedDB (آمن داخل الجهاز)' : S.storage === 'ls' ? 'localStorage' : 'الذاكرة فقط — نزّل نسخة احتياطية') + '</span></div></div>' +
    '<div class="list-row"><div class="g"><b>يعمل أوفلاين</b><span>من غير إنترنت ومن غير XAMPP أو MySQL</span></div></div>' +
    '<div class="btn-row" style="margin-top:10px"><button class="btn" data-act="wipeDemo">مسح البيانات التجريبية</button></div>' +
  '</div>';
  return h;
};



/* لوجو المحل: صورة → data URI في قاعدة البيانات */
ACT.shopLogoPick = function(){
  var hid = document.getElementById('shoplogo-file');
  var useHost = (typeof printHost === 'function' && printHost() && printHost().PickFile);
  if (hid && useHost) hid.style.display = 'none';
  if (!useHost){
    if (!hid) return;
    hid.value = ''; hid.click();
    return;
  }
  pickFileSmart('صور|*.png;*.jpg;*.jpeg|كل الملفات|*.*', 'image/png,image/jpeg', function(f){
    if (!f) return;
    if (!/\.(png|jpe?g)$/i.test(f.name)) return toast('اختار صورة PNG أو JPG', 'bad');
    if (f.size > 2 * 1048576) return toast('الصورة أكبر من 2 ميجا', 'bad');
    var fr = new FileReader();
    fr.onload = function(){ shopLogoSave(String(fr.result)); };
    fr.readAsDataURL(f);
  });
};
/* تحويل اللوجو لأبيض/أسود نقي بعتبة (للطابعة الحرارية) */
function makeBwLogo(dataUri, cb){
  try {
    var img = new Image();
    img.onload = function(){
      try {
        var W = Math.min(img.width, 600), H = Math.round(img.height * (W / img.width));
        var cv = document.createElement('canvas'); cv.width = W; cv.height = H;
        var cx = cv.getContext('2d');
        cx.drawImage(img, 0, 0, W, H);
        var id = cx.getImageData(0, 0, W, H), d = id.data;
        var TH = 180;
        /* لو خلفية اللوجو غامقة، نعكس النتيجة عشان تطلع بخلفية بيضاء على الورق */
        var corners = [0, (W-1)*4, (H-1)*W*4, ((H-1)*W + (W-1))*4];
        var lum = 0;
        corners.forEach(function(i){ lum += 0.299 * d[i] + 0.587 * d[i+1] + 0.114 * d[i+2]; });
        var invert = (lum / corners.length) < 128;
        for (var i = 0; i < d.length; i += 4){
          var g = 0.299 * d[i] + 0.587 * d[i+1] + 0.114 * d[i+2];
          var v = g >= TH ? 255 : 0;            /* عتبة: أبيض أو أسود نقي */
          if (invert) v = 255 - v;
          d[i] = d[i+1] = d[i+2] = v; d[i+3] = 255;
        }
        cx.putImageData(id, 0, 0);
        cb(cv.toDataURL('image/png'));
      } catch(e){ cb(''); }
    };
    img.onerror = function(){ cb(''); };
    img.src = dataUri;
  } catch(e){ cb(''); }
}
ACT.shopLogoClear = function(){
  var info = T('info'); if (!info.length) return;
  info[0].logo = '';
  info[0].logo_bw = '';
  save(); render(); toast('تم مسح لوجو المحل', 'ok');
};
/* معاينة اللوجو بالمقاس الحقيقي + تنبيه لو الصورة أكبر من الإطار */
function logoPreviewNote(src){
  var note = document.getElementById('hdr-preview-note');
  if (!note) return;
  if (!src){ note.textContent = ''; return; }
  var im = new Image();
  im.onload = function(){
    var w = im.naturalWidth, h = im.naturalHeight;
    var scaled = (h > 40 || w > 120);
    note.innerHTML = 'الصورة الأصلية ' + w + '×' + h + ' بكسل — ' +
      (scaled ? '<b>هتتصغّر</b> عشان تاخد ارتفاع 40px وأقصى عرض 120px (النسبة محفوظة، مفيش تمطيط).'
              : 'بتدخل زي ما هي جوه الإطار.');
  };
  im.onerror = function(){ note.textContent = ''; };
  im.src = src;
}
function shopLogoSave(dataUri){
  var info = T('info');
  if (!info.length) info.push(row('info', { id: '1' }));
  info[0].logo = String(dataUri);
  makeBwLogo(String(dataUri), function(bw){
    info[0].logo_bw = bw || '';
    save(); render();
    setTimeout(function(){ logoPreviewNote(String(dataUri)); }, 60);
    toast('تم حفظ لوجو المحل' + (bw ? ' ونسخة الطباعة أبيض/أسود' : ''), 'ok');
  });
}
document.addEventListener('change', function(e){
  var el = e.target;
  if (!el || el.id !== 'shoplogo-file' || !el.files || !el.files[0]) return;
  var file = el.files[0];
  if (!/^image\/(png|jpeg|jpg)$/i.test(file.type)) return toast('الملف لازم يكون صورة PNG أو JPG', 'bad');
  if (file.size > 2 * 1024 * 1024) return toast('الصورة كبيرة — الحد الأقصى 2 ميجا (حجمها ' + Math.round(file.size / 1024) + ' كيلو)', 'bad');
  var fr = new FileReader();
  fr.onload = function(){ shopLogoSave(String(fr.result)); };
  fr.readAsDataURL(file);
});

FORMS.labelCfg = function(f){
  var d = f.elements;
  var ad = T('app_data');
  if (!ad.length) ad.push(row('app_data', { id: '1' }));
  var w = n(d.label_w.value), hh = n(d.label_h.value);
  if (!(w >= 10 && w <= 200)) return toast('عرض الملصق من 10 لـ200 مم', 'bad');
  if (!(hh >= 10 && hh <= 200)) return toast('ارتفاع الملصق من 10 لـ200 مم', 'bad');
  ad[0].label_w = String(w);
  ad[0].label_h = String(hh);
  ad[0].label_margin = String(n(d.label_margin.value));
  ad[0].label_cols = String(Math.max(1, parseInt(d.label_cols.value, 10) || 1));
  ad[0].label_gap = String(n(d.label_gap.value));
  if (d.label_bc_h) ad[0].label_bc_h = String(n(d.label_bc_h.value) > 0 ? n(d.label_bc_h.value) : 8.5);
  if (d.label_bc_mod) ad[0].label_bc_mod = String(n(d.label_bc_mod.value) > 0 ? n(d.label_bc_mod.value) : 0);
  if (S.ui.label) S.ui.label = null;
  save(); render(); toast('تم حفظ إعدادات الملصق', 'ok');
};
ACT.labelPrev = function(d, el){
  var box = document.getElementById('label-prev-box'), note = document.getElementById('label-prev-note');
  if (!box) return;
  var f = el && el.form ? el.form : document.querySelector('form[data-form="labelCfg"]');
  if (!f) return;
  var w = n(f.elements.label_w.value) || 37, hh = n(f.elements.label_h.value) || 25, mg = n(f.elements.label_margin.value);
  box.style.width = w + 'mm'; box.style.height = hh + 'mm'; box.style.padding = mg + 'mm 1.2mm';
  if (note){
    var cols = Math.max(1, parseInt(f.elements.label_cols.value, 10) || 1);
    note.textContent = w + '×' + hh + ' مم · ' + cols + ' في الصف · المسافة ' + (n(f.elements.label_gap.value) || 0) + ' مم — المعاينة بالمقاس الحقيقي';
  }
};
FORMS.shopInfo = function(f){
  if (typeof need === 'function' && !need('shopData','تعديل بيانات المحل')) return;
  var d = f.elements;
  if (!phoneOK(d.phone.value)) return toast(PHONE_MSG, 'bad');
  var info = T('info');
  if (!info.length) info.push(row('info', { id: '1', logo: '0' }));
  info[0].name = d.name.value.trim();
  info[0].logo_print = d.logo_print && d.logo_print.checked ? '1' : '0';
  info[0].address = d.address.value.trim();
  info[0].phone = normPhone(d.phone.value);
  info[0].mail = d.mail.value.trim();
  info[0].slogan = d.slogan.value.trim();
  info[0].slogan_2 = d.slogan_2.value.trim();
  info[0].addition = d.addition.value.trim();
  save(); render(); toast('تم حفظ بيانات المحل', 'ok');
};
FORMS.appData = function(f){
  var d = f.elements;
  var ad = T('app_data');
  if (!ad.length) ad.push(row('app_data', { id: '1', db_path: '', sending: '1', trial: '1' }));
  ad[0].paper_size = d.paper_size.value;
  ad[0].barcode_size = d.barcode_size.value;
  ad[0].showItems = d.showItems.checked ? '1' : '0';
  ad[0].discount = d.discount.checked ? '1' : '0';
  ad[0].confirm = d.confirm.checked ? '1' : '0';
  if (d.units) ad[0].units = String(d.units.value || '').trim();
  if (d.idle_min){
    var iv = parseInt(d.idle_min.value, 10);
    if (iv >= 1 && iv <= 240){ try { localStorage.setItem('awg_idle_min', String(iv)); } catch(e){} }
    else { toast('مدة القفل من دقيقة لـ240 دقيقة', 'warn'); }
  }
  save(); toast('تم حفظ الإعدادات', 'ok');
};
/* أول تشغيل: مستخدم مدير افتراضي (gama / mm) — بيتغيّر من شاشة المستخدمين */
function ensureDefaultAdmin(){
  try {
    var sg = T('signup') || [];
    var hasPass = sg.some(function(r){ return String(r.user_password == null ? '' : r.user_password) !== ''; });
    var hasGama = sg.some(function(r){ return String(r.user_name || '').trim().toLowerCase() === 'gama'; });
    /* 2.1.57: حساب gama لازم يبقى موجود دايماً — بيانات مستوردة فيها مستخدمين بكلمات سر مش معروفة
       كانت بتقفل محمد بره البرنامج. المستخدمين الموجودين مش بنلمسهم. */
    if (hasPass && hasGama){
      /* 2.1.65: العلم لازم يتضبط هنا كمان — مش بس في مسار الإنشاء */
      try {
        var ad0 = T('app_data');
        if (!ad0.length) ad0.push(row('app_data', { id: '1' }));
        if (String(ad0[0].gama_default_pw === undefined ? '1' : ad0[0].gama_default_pw) !== '0') ad0[0].gama_default_pw = '1';
        save();
      } catch(e){}
      return false;
    }
    var rec = sg.filter(function(r){ return String(r.user_name || '').trim().toLowerCase() === 'gama'; })[0];
    if (!rec && hasPass){
      /* 2.1.73: قاعدة مستوردة فيها مستخدمين ومفيهاش gama — الحساب بيتعمل بكلمة عشوائية
         مش mm، عشان كلمة السر اللي المستخدم غيّرها ماترجعش تتكتب بكلمة افتراضية معروفة. */
      var rndPw = 'g-' + Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2);
      rec = row('signup', { id: uid('signup'), first_name: 'المدير', last_name: '', Phone: '', user_name: 'gama', user_password: '' });
      sg.push(rec);
      rec.user_password = rndPw;
      rec.__rnd = '1';
    }
    if (!rec) rec = sg[0];
    if (!rec){
      rec = row('signup', { id: uid('signup'), first_name: 'المدير', last_name: '', Phone: '', user_name: 'gama', user_password: '' });
      sg.push(rec);
    }
    /* الحساب الافتراضي اسمه gama (لو مفيش مستخدم له كلمة سر خالص) */
    if (!hasPass) rec.user_name = 'gama';
    rec.first_name = rec.first_name || 'المدير';
    rec.last_name = rec.last_name || '';
    rec.active = '1';
    rec.fail_count = '0'; rec.lock_until = '0';
    /* 2.1.73: العلم بيتظبط مرة واحدة — ولو الحساب اتعمل بكلمة عشوائية يبقى مفيش كلمة افتراضية */
    try {
      var ad = T('app_data');
      if (!ad.length) ad.push(row('app_data', { id: '1' }));
      if (rec.__rnd === '1') ad[0].gama_default_pw = '0';
      else if (ad[0].gama_default_pw === undefined) ad[0].gama_default_pw = '1';
      delete rec.__rnd;
    } catch(e){}
    if (rec.user_password) { save(); try { if (!S.user) render(); } catch(e){} return false; }
    pwMake('mm').then(function(h){
      rec.user_password = h; save();
      /* بعد ما كلمة السر الافتراضية تتجهز، الشاشة تبقى شاشة دخول عادية (مش إعداد أول مرة) */
      try { if (!S.user) render(); } catch(e){}
    });
    var pr = (T('permissions') || []).filter(function(x){ return String(x.name) === String(rec.user_name); })[0];
    if (!pr){
      pr = row('permissions', { id: uid('permissions'), name: rec.user_name, display: 'المدير' });
      PERM_LABELS.forEach(function(x){ pr[x[0]] = '1'; });
      pr.admin = '1';
      T('permissions').push(pr);
    }
    save();
    return true;
  } catch(e){ return false; }
}
SCREENS.settingsAfter = function(){
  try {
    var info = shopInfo();
    if (validLogo(info.logo)) setTimeout(function(){ logoPreviewNote(String(info.logo)); }, 50);
  } catch(e){}
};
ACT.loginToggleChange = function(d, el){
  S.loginRequired = el.checked;
  if (!S.loginRequired) S.user = { username: (T('signup')[0] || {}).user_name || 'admin', perms: permsOf((T('signup')[0] || {}).user_name || 'admin') };
  save(); render(); toast(S.loginRequired ? 'تسجيل الدخول مطلوب' : 'البرنامج يفتح مباشرة', 'ok');
};
/* شاشة المستخدمين بقت في admin.js — دي مجرد اختصار لنفس المسار (مفيش نسخة تانية من userSave) */
ACT.userNew = function(){ return ACT.userAdd(); };
ACT.userPass = function(d){
  var u = T('signup').filter(function(x){ return String(x.id) === String(d.id); })[0];
  if (!u) return;
  openModal({
    title: 'كلمة سر: ' + u.user_name,
    body: '<div class="field"><label>كلمة السر الجديدة</label><input class="inp" id="np-pass" data-autofocus></div>',
    actions: '<button class="btn" data-act="modalClose">إلغاء</button><button class="btn primary" data-act="userPassSave" data-id="' + esc(d.id) + '">حفظ</button>'
  });
};
ACT.userPassSave = function(d){
  var u = T('signup').filter(function(x){ return String(x.id) === String(d.id); })[0];
  var p = document.getElementById('np-pass').value.trim();
  if (!u || !p) return toast('اكتب كلمة السر', 'bad');
  pwMake(p).then(function(h){
    u.user_password = h;
    /* كلمة سر gama اتغيرت → التنبيه يختفي */
    try { if (String(u.user_name || '').trim().toLowerCase() === 'gama'){ var ad = T('app_data')[0]; if (ad) ad.gama_default_pw = '0'; } } catch(e){}
    savePasswordHash(u.user_name, h).then(function(res){
      if (res && res.ok === false) return toast('تعذّر حفظ كلمة السر على السيرفر: ' + res.error, 'bad');
      save(); closeModal(); toast('تم تغيير كلمة السر', 'ok');
    });
  });
};
/* ACT.userDel في admin.js — بتمسح من signup وpermissions مع بعض */
/* 1.0.9: كل مستخدم يغيّر كلمة سره بنفسه — نفس الشكل في النسختين */
ACT.myPass = function(){
  if (!S.user) return toast('لازم تدخل الأول', 'bad');
  openModal({
    title: 'تغيير كلمة السر — ' + (S.user.username || ''),
    body: '<div class="field"><label>كلمة السر الحالية</label><input class="inp" id="mp-old" type="password" dir="ltr" data-autofocus autocomplete="off"></div>' +
          '<div class="field"><label>كلمة السر الجديدة</label><input class="inp" id="mp-p1" type="password" dir="ltr" autocomplete="off"></div>' +
          '<div class="field"><label>أعد كتابة الجديدة</label><input class="inp" id="mp-p2" type="password" dir="ltr" autocomplete="off"></div>',
    actions: '<button class="btn" data-act="modalClose">إلغاء</button><button class="btn primary" data-act="myPassSave">حفظ</button>'
  });
};
ACT.myPassSave = function(){
  var g = function(id){ return String((document.getElementById(id) || {}).value || ''); };
  var u = T('signup').filter(function(x){ return String(x.user_name || '').toLowerCase() === String(S.user.username || '').toLowerCase(); })[0];
  if (!u) return toast('حسابك مش موجود في المستخدمين', 'bad');
  var oldP = g('mp-old'), p1 = g('mp-p1'), p2 = g('mp-p2');
  if (p1.length < 4) return toast('كلمة السر قصيرة — 4 حروف/أرقام على الأقل', 'bad');
  if (p1 !== p2) return toast('التأكيد مش مطابق لكلمة السر', 'bad');
  pwVerify(oldP, u.user_password).then(function(okOld){
    if (!okOld) return toast('كلمة السر الحالية غلط', 'bad');
    return pwMake(p1).then(function(h){
      u.user_password = h; u.fail_count = '0'; u.lock_until = '0';
      try { if (String(u.user_name || '').toLowerCase() === 'gama'){ var ad = T('app_data')[0]; if (ad) ad.gama_default_pw = '0'; } } catch(e){}
      return savePasswordHash(u.user_name, h, p1, oldP).then(function(res){
        if (res && res.ok === false) return toast('تعذّر حفظ كلمة السر على السيرفر: ' + res.error, 'bad');
        if (!res.self) save();
        closeModal(); render();
        auditAdd('تغيير كلمة سر', 'user', u.user_name, '', '', 'بنفسه');
        toast('تم تغيير كلمة السر', 'ok');
      });
    });
  });
};
/* المدير: تصفير كلمة سر مستخدم — كلمة سر جديدة تظهر مرة واحدة */
ACT.userResetPass = function(d){
  if (typeof need === 'function' && !need('users','تغيير كلمات السر')) return;
  var u = T('signup').filter(function(x){ return String(x.id) === String(d.id); })[0];
  if (!u) return;
  confirmBox('تصفير كلمة السر', 'هتتعمل كلمة سر جديدة للمستخدم <b>' + esc(u.user_name) + '</b> وتظهر مرة واحدة.', 'تصفير', function(){
    var abc = 'abcdefghjkmnpqrstuvwxyz23456789', np = '';
    for (var i = 0; i < 6; i++) np += abc.charAt(Math.floor(Math.random() * abc.length));
    pwMake(np).then(function(h){
      u.user_password = h; u.fail_count = '0'; u.lock_until = '0';
      return savePasswordHash(u.user_name, h).then(function(res){
        if (res && res.ok === false) return toast('تعذّر الحفظ على السيرفر: ' + res.error, 'bad');
        save(); render();
        auditAdd('تصفير كلمة سر', 'user', u.user_name, '', '', 'مدير');
        openModal({ title: 'كلمة السر الجديدة — تظهر مرة واحدة',
          body: '<div class="sub">سلّمها للمستخدم «' + esc(u.user_name) + '» وغيّرها بعد أول دخول.</div>' +
                '<div style="direction:ltr;text-align:center;font-size:26px;font-weight:800;letter-spacing:2px;background:#e8f5f1;border-radius:12px;padding:14px;margin:10px 0">' + esc(np) + '</div>',
          actions: '<button class="btn primary" data-act="modalClose">تمام</button>' });
      });
    });
  }, true);
};
ACT.userPerms = function(d){
  var u = T('signup').filter(function(x){ return String(x.id) === String(d.id); })[0];
  if (!u) return;
  var p = permsOf(u.user_name);
  var body = '<div class="note info">صلاحيات <b>' + esc(u.user_name) + '</b> — الشاشات اللي تظهر له والأفعال اللي يقدر يعملها.</div>' +
    '<div class="btn-row" style="margin-bottom:10px">' +
      '<button class="btn sm" data-act="permRole" data-name="' + esc(u.user_name) + '" data-role="admin">مدير (كل حاجة)</button>' +
      '<button class="btn sm" data-act="permRole" data-name="' + esc(u.user_name) + '" data-role="cashier">كاشير</button>' +
      '<button class="btn sm" data-act="permRole" data-name="' + esc(u.user_name) + '" data-role="store">أمين مخزن</button>' +
    '</div>' +
    '<div class="perm-h">الشاشات</div><div class="perm-grid">';
  PERM_SCREENS.forEach(function(x){
    body += '<label class="chk"><input type="checkbox" data-perm="' + x[0] + '"' + (permOn(p, x[0]) ? ' checked' : '') + '> ' + x[1] + '</label>';
  });
  body += '</div><div class="perm-h">الأفعال</div><div class="perm-grid">';
  PERM_ACTIONS.forEach(function(x){
    body += '<label class="chk"><input type="checkbox" data-perm="' + x[0] + '"' + (permOn(p, x[0]) ? ' checked' : '') + '> ' + x[1] + '</label>';
  });
  body += '</div>';
  openModal({
    title: 'صلاحيات ' + u.user_name, body: body,
    actions: '<button class="btn" data-act="modalClose">إلغاء</button><button class="btn primary" data-act="userPermsSave" data-name="' + esc(u.user_name) + '">حفظ</button>'
  });
};
ACT.permRole = function(d){
  var boxes = document.querySelectorAll('[data-perm]');
  var tmp = {};
  PERM_LABELS.forEach(function(x){ tmp[x[0]] = '0'; });
  applyRoleTo(tmp, d.role);
  for (var i = 0; i < boxes.length; i++){
    var k = boxes[i].getAttribute('data-perm');
    boxes[i].checked = String(tmp[k]) === '1';
  }
  toast('اتطبّق قالب ' + (PERM_ROLES[d.role] ? PERM_ROLES[d.role].label : d.role) + ' — راجعه واحفظ', 'ok');
};
ACT.userActive = function(d){
  var u = T('signup').filter(function(x){ return String(x.id) === String(d.id); })[0];
  if (!u) return;
  u.active = String(u.active) === '0' ? '1' : '0';
  save(); render();
  toast(String(u.active) === '0' ? 'المستخدم موقوف — مش هيقدر يدخل' : 'المستخدم نشط', 'ok');
};
ACT.userPermsSave = function(d){
  if (typeof need === 'function' && !need('users','إدارة المستخدمين')) return;
  var rows = T('permissions');
  var p = rows.filter(function(x){ return String(x.name) === String(d.name); })[0];
  if (!p){ p = row('permissions', { id: uid('permissions'), name: d.name }); rows.push(p); }
  var boxes = document.querySelectorAll('[data-perm]');
  for (var i = 0; i < boxes.length; i++) p[boxes[i].getAttribute('data-perm')] = boxes[i].checked ? '1' : '0';
  save(); closeModal(); toast('تم حفظ الصلاحيات', 'ok');
};

/* ---------------- databases ---------------- */
ACT.dbUse = function(d){ switchDb(d.id); };
ACT.dbRename = function(d){
  var db = S.dbs[d.id]; if (!db) return;
  openModal({
    title: 'إعادة تسمية',
    body: '<div class="field"><label>الاسم</label><input class="inp" id="db-name" data-autofocus value="' + esc(db.name) + '"></div>',
    actions: '<button class="btn" data-act="modalClose">إلغاء</button><button class="btn primary" data-act="dbRenameSave" data-id="' + esc(d.id) + '">حفظ</button>'
  });
};
ACT.dbRenameSave = function(d){
  var name = document.getElementById('db-name').value.trim();
  if (!name) return;
  S.dbs[d.id].name = name; save(); closeModal(); render(); toast('تم', 'ok');
};
ACT.dbDel = function(d){
  var db = S.dbs[d.id]; if (!db) return;
  var nItems = ((db.tables && db.tables.item) || []).length;
  openModal({
    title: 'حذف قاعدة بيانات',
    body: '<div class="note bad">ستُحذف قاعدة <b>' + esc(db.name) + '</b> بالكامل (' + fmt(nItems) + ' صنف). ' +
          'لو فيها بياناتك الحقيقية، مفيش رجوع بعد الحذف.</div>' +
          '<div class="note warn">لو مش متأكد، اقفل الرسالة واعمل نسخة احتياطية الأول من «النسخ الاحتياطي».</div>' +
          '<div class="field"><label>اكتب اسم القاعدة للتأكيد</label><input class="inp" id="dbdel-name" data-autofocus placeholder="' + esc(db.name) + '"></div>',
    actions: '<button class="btn primary" data-act="modalClose">إلغاء</button>' +
             '<button class="btn danger" data-act="dbDelGo" data-id="' + esc(d.id) + '">حذف نهائي</button>'
  });
};
ACT.dbDelGo = function(d){
  var db = S.dbs[d.id]; if (!db) return;
  var typed = String((document.getElementById('dbdel-name') || {}).value || '').trim();
  if (typed !== String(db.name).trim()) return toast('اسم القاعدة مش مطابق — ما اتحذفتش', 'bad');
  if (typeof autoBackup === 'function') autoBackup();
  delete S.dbs[d.id];
  if (S.cur === d.id) S.cur = Object.keys(S.dbs)[0];
  save(); closeModal(); render(); toast('تم الحذف', 'ok');
};
ACT.dbNew = function(){
  var id = 'db' + (Object.keys(S.dbs).length + 1) + '_' + String(new Date().getTime()).slice(-4);
  S.dbs[id] = { id: id, name: 'قاعدة جديدة', shop: '', created: nowISO(), demo: false, tables: { info:[row('info',{id:'1', name:'', address:'', phone:'', mail:'', addition:'', slogan:'', slogan_2:'', logo:'0'})], app_data:[row('app_data',{id:'1', confirm:'1', barcode_mode:'1', db_path:'', sending:'1', paper_size:'1', barcode_size:'37', showItems:'1', trial:'1', discount:'1'})] }, schemas: {} };
  S.cur = id; save(); go('settings'); toast('تم إنشاء قاعدة جديدة', 'ok');
};

/* ---- import SQL (chunked, with mode, report + auto backup) ---- */
var APP_TABLES = ['info','app_data','item','barcodes','invs','daily_sales','items_purchases','customer_payment',
  'back_sales','back_no','expense','expenses_types','sus_invoice','suspesion','signup','permissions','stock',
  'b2c_accounts','b2b_accounts','b2b_payments','debt','recipt','back_invs','back_items','big_item','small_item',
  'customers','invoices','back_recipt','recipts','recipt_pay','purchase_recipt','salesdebts','mails',
  'quotes','quote_items'];
/* الأرقام اللي بتهم اللي بيستورد — كل رقم من جدوله الأصلي */
var IMP_KEY_ROWS = [
  ['أصناف', 'item'], ['فواتير', 'invs'], ['أسطر البيع', 'daily_sales'],
  ['عملاء', 'customers'], ['عملاء كاش', 'b2c_accounts'], ['موردين', 'b2b_accounts'],
  ['مصروفات', 'expense'], ['مرتجع بيع', 'back_sales'], ['مرتجع شراء', 'back_recipt'],
  ['مشتريات', 'items_purchases'], ['فواتير معلقة', 'suspesion'], ['سندات قبض', 'recipts']
];
var IMP_CFG_TABLES = ['info', 'app_data'];
/* 2.1.76: المستخدمون والصلاحيات وإعدادات البرنامج مابيتستبدلوش بالملف المستورد */
var IMP_KEEP_TABLES = ['signup', 'permissions', 'app_data'];
function impMode(){ var m = S.ui.impMode; return (m === 'append' || m === 'newdb') ? m : 'replace'; }
function impModeText(m){
  if (m === 'append') return 'إضافة للموجود';
  if (m === 'newdb') return 'قاعدة جديدة منفصلة';
  return 'استبدال كل البيانات';
}
function impModeNote(){
  var e = document.getElementById('imp-mode-note'); if (!e) return;
  var m = impMode();
  if (m === 'append') e.innerHTML = 'بتضيف سجلات الملف على اللي عندك دلوقتي — مفيش أي حاجة هتتمسح. السجل اللي معرّفه متكرر بياخد معرّف جديد. جداول الإعدادات (المحل والإعدادات) ما بتتضافش.';
  else if (m === 'newdb') e.innerHTML = 'بتعمل قاعدة بيانات جديدة بالملف، وقاعدتك الحالية تفضل زي ما هي.';
  else e.innerHTML = 'هتتمسح كل البيانات الحالية وتتحط بيانات الملف. البرنامج بياخد نسخة احتياطية تلقائيًا قبل المسح.';
}
ACT.importSql = function(){
  openModal({
    title: 'استيراد بيانات من ملف',
    body: '<div class="note info">اختَر ملف <b>SQL</b> (dump من البرنامج القديم، من أي جهاز) أو ملف <b>SQLite .db</b>. ' +
          'يقرأه البرنامج على أجزاء، ويعرض لك تقريرًا كاملًا قبل ما ينفّذ أي حاجة.</div>' +
      '<div style="margin:10px 0 4px"><b>الاستيراد يعمل إيه؟</b></div>' +
      '<label class="r" style="display:block;margin:6px 0"><input type="radio" name="impmode" value="replace" data-act="impMode"' + (impMode() === 'replace' ? ' checked' : '') + '> استبدال كل البيانات <span class="tsub">(الافتراضي)</span></label>' +
      '<label class="r" style="display:block;margin:6px 0"><input type="radio" name="impmode" value="append" data-act="impMode"' + (impMode() === 'append' ? ' checked' : '') + '> إضافة للموجود</label>' +
      '<label class="r" style="display:block;margin:6px 0"><input type="radio" name="impmode" value="newdb" data-act="impMode"' + (impMode() === 'newdb' ? ' checked' : '') + '> قاعدة جديدة منفصلة <span class="tsub">(من غير لمس الحالية)</span></label>' +
      '<div class="tsub" id="imp-mode-note" style="margin:4px 0 10px"></div>' +
      '<div class="field"><label>ملف البيانات (.sql / .db) — اضغط على الخانة دي واختار الملف</label>' +
        '<input type="file" id="f-sql" accept=".sql,.txt,.db,.sqlite,.sqlite3" class="inp" style="padding:8px;width:100%"></div>' +
      '<div id="imp-info" style="margin-top:10px"></div>',
    actions: '<button class="btn" data-act="modalClose">إلغاء</button>' +
      '<button class="btn primary" data-act="impPick">اختر الملف</button>'
  });
  document.getElementById('f-sql').addEventListener('change', readSqlFile);
  impModeNote();
};
ACT.impMode = function(d, el){
  if (el && el.value) S.ui.impMode = el.value;
  impModeNote();
};
/* اختيار الملف من ويندوز مباشرة (الهوست) — ولو مش متاح نستخدم حقل المتصفح */
ACT.impPick = function(){
  var h = (typeof printHost === 'function') ? printHost() : null;
  if (!h || !h.PickFile){
    /* المتصفح: showOpenFilePicker من نفس ضغطة الزرار = نافذة الملفات بتاعة ويندوز */
    var box1 = document.getElementById('imp-info');
    if (window.showOpenFilePicker){
      window.showOpenFilePicker({
        multiple: false,
        types: [{ description: 'ملف بيانات', accept: { 'application/octet-stream': ['.sql', '.txt', '.db', '.sqlite', '.sqlite3'] } }]
      }).then(function(handles){
        if (!handles || !handles[0]) return;
        return handles[0].getFile().then(function(f){ importFromFile(f); });
      }).catch(function(err){
        var nm = (err && err.name) || '';
        if (nm === 'AbortError') { if (box1) box1.innerHTML = '<div class="note warn">ما اتختارش ملف — اضغط «اختر الملف» تاني.</div>'; return; }
        if (box1) box1.innerHTML = '<div class="note warn">تعذّر فتح نافذة الملفات (' + esc(nm || String(err)) + ') — استخدم الخانة اللي تحت واختار الملف منها.</div>';
      });
      return;
    }
    var inp = document.getElementById('f-sql');
    if (!inp) return;
    try {
      if (inp.showPicker) inp.showPicker(); else inp.click();
    } catch(e){
      try { inp.click(); } catch(e2){
        if (box1) box1.innerHTML = '<div class="note warn">المتصفح منع فتح نافذة الملفات — اضغط على الخانة اللي فوق «ملف البيانات» واختار الملف من هناك.</div>';
      }
    }
    if (box1 && !box1.innerHTML) box1.innerHTML = '<div class="note info">لو نافذة الملفات ما فتحتش، اضغط على الخانة اللي فوق واختار الملف من هناك.</div>';
    return;
  }
  var box0 = document.getElementById('imp-info');
  if (box0) box0.innerHTML = '<div class="tsub">بنفتح نافذة الملفات…</div>';
  hostCall(h.PickFile, ['SQL|*.sql;*.txt;*.db;*.sqlite;*.sqlite3|كل الملفات|*.*'], function(p){
    var path = String(p || '');
    if (!path){
      var b2 = document.getElementById('imp-info');
      if (b2) b2.innerHTML = '<div class="note warn">ما اتختارش ملف. لو نافذة الملفات مش بتفتح، اضغط «اختر الملف» تاني أو استخدم حقل الملف من المتصفح.</div>';
      return;
    }
    impReadHost(path);
  });
};
function impReadHost(path){
  var name = path.split(/[\\/]/).pop();
  if (!/\.(sql|txt|db|sqlite|sqlite3)$/i.test(name)){
    toast('نوع الملف مش مدعوم — اختار ملف .sql أو .db', 'bad'); return;
  }
  var box = document.getElementById('imp-info');
  if (box) box.innerHTML = '<div class="tsub">جارٍ قراءة الملف…</div>';
  hostCall(printHost().ReadFileBase64, [path], function(raw){
  var b64 = String(raw || '');
  if (!b64){ toast('الملف فاضي أو غير مقروء', 'bad'); return; }
  var bin = atob(b64), len = bin.length, bytes = new Uint8Array(len);
  for (var i = 0; i < len; i++) bytes[i] = bin.charCodeAt(i);
  var f = new File([bytes], name, { type: 'application/octet-stream' });
  if (box) box.innerHTML = '<div class="tsub"><b>' + esc(name) + '</b> · ' +
    (bytes.length > 1048576 ? (bytes.length / 1048576).toFixed(1) + ' ميجا' : Math.max(1, Math.round(bytes.length / 1024)) + ' كيلو') + '</div>';
  importFromFile(f);
  });
}
function readSqlFile(e){
  var file = e.target.files[0]; if (!file) return;
  importFromFile(file);
}
function importFromFile(file){
  if (!file) return;
  var box = document.getElementById('imp-info');
  if (!box){ toast('افتح شاشة الاستيراد الأول', 'bad'); return; }
  if (file.size > 20 * 1048576){
    box.innerHTML = '<div class="note warn">الملف كبير (' + (file.size / 1048576).toFixed(1) + ' ميجا) — هياخد وقت أطول. سيب البرنامج مفتوح لحد ما يخلص.</div>';
  }
  box.innerHTML = '<div class="tsub">جارٍ قراءة الملف… <b id="imp-pct">0%</b></div>' +
    '<div style="height:6px;background:#eee;border-radius:4px;overflow:hidden;margin-top:6px"><div id="imp-bar" style="height:6px;width:0;background:#6b46c1"></div></div>';
  var isSqlite = /\.(db|sqlite|sqlite3)$/i.test(file.name);
  var CHUNK = 1024 * 512;
  var chunks = [], offset = 0;
  var reader = new FileReader();
  function step(){
    var slice = file.slice(offset, offset + CHUNK);
    reader.onload = function(){
      chunks.push(reader.result);
      offset += CHUNK;
      var pct = Math.min(100, Math.round(offset * 100 / file.size));
      var p = document.getElementById('imp-pct'), bar = document.getElementById('imp-bar');
      if (p) p.textContent = pct + '%';
      if (bar) bar.style.width = pct + '%';
      if (offset < file.size) return step();
      finish();
    };
    if (isSqlite) reader.readAsArrayBuffer(slice); else reader.readAsText(slice, 'utf-8');
  }
  function finish(){
    if (isSqlite){
      var total = chunks.reduce(function(a, b){ return a + b.byteLength; }, 0);
      var buf = new Uint8Array(total), off = 0;
      chunks.forEach(function(c){ buf.set(new Uint8Array(c), off); off += c.byteLength; });
      sqliteRead(buf.buffer).then(function(tables){ showImportReport(tables, {}, file.name); })
        .catch(function(err){ box.innerHTML = '<div class="note">تعذّرت قراءة ملف SQLite: ' + esc(err.message) + '</div>'; });
      return;
    }
    try {
      var parsed = parseDump(chunks.join(''));
      showImportReport(parsed.tables, parsed.schemas || {}, file.name);
    } catch(err){
      box.innerHTML = '<div class="note">تعذّرت قراءة الملف: ' + esc(err.message) + '</div>';
    }
  }
  step();
}
/* عدد صفوف كل جدول في قاعدة معيّنة */
function impCounts(d){
  var o = {};
  if (!d || !d.tables) return o;
  for (var k in d.tables) o[k] = (d.tables[k] || []).length;
  return o;
}
function impTargetName(){
  var m = impMode();
  if (m === 'newdb') return 'قاعدة جديدة';
  var d = cur();
  return (d && (d.name || d.shop)) || 'القاعدة الحالية';
}
function showImportReport(tables, schemas, fileName){
  var names = Object.keys(tables);
  var rowsN = names.reduce(function(a, k){ return a + (tables[k] || []).length; }, 0);
  var box = document.getElementById('imp-info');
  if (!rowsN) { if (box) box.innerHTML = '<div class="note">الملف فارغ أو غير مفهوم — ما فيهوش سجلات.</div>'; return; }
  var mode = impMode();
  var before = impCounts(mode === 'newdb' ? null : cur());
  var known = [], unknown = [];
  names.forEach(function(k){ (APP_TABLES.indexOf(k) >= 0 ? known : unknown).push(k); });
  var info = (tables.info || [])[0] || {};
  var invs = tables.invs || [], ds = tables.daily_sales || [];
  var invTotal = invs.reduce(function(a, r){ return a + n(r.total); }, 0);
  var dsTotal = ds.reduce(function(a, r){ return a + n(r.total); }, 0);
  var skipped = (tables.__skipped || 0);
  S.ui.parsed = { tables: tables, schemas: schemas };
  S.ui.parsedName = String(fileName).replace(/\.(sql|txt|db|sqlite|sqlite3)$/i, '');
  var rows = known.concat(unknown).map(function(k){
    var nRows = (tables[k] || []).length;
    var b0 = before[k] || 0;
    var known2 = APP_TABLES.indexOf(k) >= 0;
    return '<tr><td>' + esc(k) + (known2 ? '' : ' <span class="tsub">(مش معروف)</span>') + '</td><td class="c">' + fmt(b0) + '</td><td class="c">' + fmt(nRows) + '</td></tr>';
  }).join('');
  if (box) box.innerHTML =
    '<div class="note ok">تم قراءة الملف: <b>' + fmt(rowsN) + '</b> سجل في <b>' + names.length + '</b> جدول — ' + esc(impModeText(mode)) + '</div>' +
    '<div class="list-row"><div class="g"><b>المحل في الملف</b><span>' + esc(info.name || '—') + '</span></div></div>' +
    '<div class="list-row"><div class="g"><b>الفواتير في الملف</b><span>' + fmt(invs.length) + ' فاتورة · إجمالي ' + fmt(invTotal) + '</span></div></div>' +
    '<div class="list-row"><div class="g"><b>أسطر البيع في الملف</b><span>' + fmt(ds.length) + ' سطر · إجمالي ' + fmt(dsTotal) + '</span></div></div>' +
    '<div class="list-row"><div class="g"><b>فرق الفواتير عن الأسطر</b><span>' + fmt(round2(invTotal - dsTotal)) + '</span></div></div>' +
    (skipped ? '<div class="list-row"><div class="g"><b>صفوف تم تجاهلها في القراءة</b><span>' + fmt(skipped) + '</span></div></div>' : '') +
    '<div class="tbl-wrap" style="max-height:240px;overflow:auto;margin-top:8px"><table><thead><tr><th>الجدول</th><th>قبل</th><th>هيستورد</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
    (unknown.length ? '<div class="tsub" style="margin-top:6px">جداول مش معروفة للبرنامج (هتتحفظ زي ما هي ومش هتظهر في شاشة): ' + esc(unknown.join(' · ')) + '</div>' : '') +
    '';
  var foot0 = document.querySelector('#modal-root .mfoot');
  if (foot0) foot0.innerHTML = '<button class="btn primary" data-act="impRun">تنفيذ الاستيراد (' + esc(impModeText(mode)) + ')</button>' +
    '<button class="btn" data-act="modalClose">إلغاء</button>';
}
/* ---------- تنفيذ الاستيراد ---------- */
ACT.impRun = function(){
  var p = S.ui.parsed; if (!p) return;
  var mode = impMode();
  var nRows = Object.keys(p.tables).reduce(function(a, k){ return a + (p.tables[k] || []).length; }, 0);
  var msg;
  if (mode === 'replace') msg = 'هتتمسح كل البيانات الحالية (' + fmt(Object.keys(impCounts(cur())).reduce(function(a, k){ return a + (impCounts(cur())[k] || 0); }, 0)) + ' سجل) وتتحط بيانات الملف (' + fmt(nRows) + ' سجل).<br><b>هتتمسح كل البيانات الحالية — متأكد؟</b><br><span class="tsub">البرنامج بياخد نسخة احتياطية تلقائيًا قبل المسح.</span>';
  else if (mode === 'append') msg = 'هتتضاف ' + fmt(nRows) + ' سجل من الملف على البيانات الموجودة — مفيش حاجة هتتمسح. متأكد؟';
  else msg = 'هتتعمل قاعدة بيانات جديدة بالملف (' + fmt(nRows) + ' سجل). القاعدة الحالية تفضل زي ما هي. متأكد؟';
  confirmBox('تنفيذ الاستيراد — ' + impModeText(mode), msg, 'تنفيذ', function(){ impApply(mode); }, mode === 'replace');
};
ACT.impReplace = function(){ S.ui.impMode = 'replace'; ACT.impRun(); };
ACT.impNew = function(){ S.ui.impMode = 'newdb'; ACT.impRun(); };
/* 2.1.76: دمج مستخدمي الملف مع الموجودين:
   - الاسم الموجود عندنا بيفضل بكلمة سرّه (مش بنستبدله بكلمة الملف).
   - أي مستخدم جديد في الملف بيتضاف، وبياخد صلاحية بيع بس لحد ما المدير يظبطها. */
function mergeImportedUsers(d, rows){
  d.tables.signup = d.tables.signup || [];
  d.tables.permissions = d.tables.permissions || [];
  var have = {}, ids = {};
  d.tables.signup.forEach(function(r){ have[String(r.user_name || '').trim().toLowerCase()] = 1; if (r.id != null) ids[String(r.id)] = 1; });
  d.tables.permissions.forEach(function(r){ if (r && r.name) have['perm:' + String(r.name)] = 1; });
  var added = 0, dups = 0;
  (rows || []).forEach(function(r){
    var nm = String((r && r.user_name) || '').trim();
    if (!nm) return;
    var key = nm.toLowerCase();
    if (have[key]){ dups++; return; }
    var c = {}; for (var k in r) if (Object.prototype.hasOwnProperty.call(r, k)) c[k] = r[k];
    if (c.id == null || ids[String(c.id)]) c.id = uid('signup');
    ids[String(c.id)] = 1;
    d.tables.signup.push(c);
    have[key] = 1;
    added++;
    if (!have['perm:' + nm]) d.tables.permissions.push(row('permissions', { name: nm, admin: '0', make_order: '1' }));
  });
  return { added: added, dups: dups };
}
/* 2.1.75: بعد أي استيراد — لو مفيش حساب gama بكلمة سر، بيتعمل بكلمة عشوائية
   وتظهر على الشاشة مرة واحدة في كارت واضح (بدل ما الحساب يتقفل على المستخدم). */
function afterImportDevAccess(d){
  var sg = (d.tables && d.tables.signup) || [];
  var g = sg.filter(function(r){ return String(r.user_name || '').trim().toLowerCase() === 'gama'; })[0];
  var hasAnyPass = sg.some(function(r){ return String(r.user_password == null ? '' : r.user_password) !== ''; });
  var known = g && String(g.user_password == null ? '' : g.user_password) !== '';
  if (known) return;                       /* الملف فيه حساب مطور بكلمة سر — بنسيبه زي ما هو */
  var pw = 'gama-' + Math.random().toString(36).slice(2, 8) + Math.random().toString(36).slice(2, 6);
  if (!g){
    g = row('signup', { id: uid('signup'), user_name: 'gama', first_name: 'المدير', last_name: '', Phone: '', user_password: '' });
    sg.push(g);
    d.tables.signup = sg;
  }
  g.user_name = 'gama'; g.active = '1'; g.fail_count = '0'; g.lock_until = '0';
  try { var ad = (d.tables.app_data || [])[0]; if (ad) ad.gama_default_pw = '0'; } catch(e){}
  pwMake(pw).then(function(h){ g.user_password = h; save(); });
  showDevPasswordCard(pw, hasAnyPass);
}
/* كارت واحد لكلمة سر المطور — بيستخدمه الاستيراد وزرار شاشة الدخول */
function showDevPasswordCard(pw, hasAnyPass){
  openModal({
    title: 'كلمة سر حساب المطور الجديدة',
    body: '<div class="note warn">اتعملت كلمة سر جديدة لحساب المطور <b>gama</b>.</div>' +
      '<div style="font-size:26px;font-weight:800;direction:ltr;text-align:center;background:#e8f5f1;border-radius:12px;padding:14px;margin:10px 0;letter-spacing:2px" id="devpw-box">' + esc(pw) + '</div>' +
      '<div class="tsub">المستخدم: <b>gama</b> · الكلمة دي هتظهر مرة واحدة بس — انسخها واحفظها في مكان آمن، وغيّرها بعد أول دخول.</div>' +
      (hasAnyPass ? '<div class="tsub" style="margin-top:6px">مستخدمينك الحاليين موجودين زي ما هما — ادخل بأي واحد فيهم أو بـgama.</div>' : ''),
    actions: '<button class="btn" data-act="modalClose">تمام</button><button class="btn primary" data-act="copyDevPw" data-v="' + esc(pw) + '">انسخ كلمة السر</button>'
  });
}
/* 2.1.76: إعادة تعيين كلمة سر المطور من شاشة الدخول — نسخة ويندوز المثبتة بس
   (مقفولة في نسخة السيرفر/المتصفح: هناك نافذة السيرفر اللي بتعمل ده). */
function devResetAllowed(){
  try {
    if (typeof SRV !== 'undefined' && SRV.on) return false;      /* نسخة السيرفر */
    if (!(typeof IS_FILE !== 'undefined' && IS_FILE)) return false; /* المتصفح */
    return true;
  } catch(e){ return false; }
}
function resetDevPasswordLocal(){
  if (!devResetAllowed()) return;
  var d = cur();
  d.tables.signup = d.tables.signup || [];
  var sg = d.tables.signup;
  var g = sg.filter(function(r){ return String(r.user_name || '').trim().toLowerCase() === 'gama'; })[0];
  var pw = 'gama-' + Math.random().toString(36).slice(2, 8) + Math.random().toString(36).slice(2, 6);
  if (!g){ g = row('signup', { id: uid('signup'), user_name: 'gama', first_name: 'المدير', last_name: '', Phone: '', user_password: '' }); sg.push(g); }
  g.user_name = 'gama'; g.active = '1'; g.fail_count = '0'; g.lock_until = '0';
  try { var ad = (T('app_data') || [])[0]; if (ad) ad.gama_default_pw = '0'; } catch(e){}
  pwMake(pw).then(function(h){
    g.user_password = h;
    save();
    showDevPasswordCard(pw, true);
  });
}
ACT.copyDevPw = function(d){
  var v = String((d && d.v) || '');
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(v);
    else { var t = document.createElement('textarea'); t.value = v; document.body.appendChild(t); t.select(); document.execCommand('copy'); t.remove(); }
    toast('اتنسخت — احفظها في مكان آمن', 'ok');
  } catch(e){ toast('انسخها بإيدك: ' + v, 'warn'); }
};
function impApply(mode){
  var p = S.ui.parsed; if (!p) return;
  var bk = (mode === 'newdb') ? '' : autoBackup();
  var d = cur();
  if (mode === 'newdb'){
    var nid = 'db' + (Object.keys(S.dbs).length + 1) + '_' + String(new Date().getTime()).slice(-4);
    var i0 = (p.tables.info || [])[0] || {};
    S.dbs[nid] = { id: nid, name: S.ui.parsedName || i0.name || 'قاعدة مستوردة', shop: i0.name || '',
                   created: nowISO(), demo: false, tables: {}, schemas: {} };
    S.cur = nid; d = S.dbs[nid];
  }
  var before = impCounts(d);
  var stat = { mode: mode, file: S.ui.parsedName || '', at: nowISO(), rows: [], failed: [], skipped: [], unknown: [] };
  var names = Object.keys(p.tables);
  if (mode === 'replace'){
    var __keep = {};
    IMP_KEEP_TABLES.forEach(function(k){ __keep[k] = (d.tables && d.tables[k]) ? d.tables[k] : []; });
    d.tables = {}; d.schemas = p.schemas || {};
    IMP_KEEP_TABLES.forEach(function(k){ d.tables[k] = __keep[k]; });
    names = names.filter(function(n){ return IMP_KEEP_TABLES.indexOf(n) < 0; });
  }
  names.forEach(function(name){
    var rows = p.tables[name] || [];
    var b0 = before[name] || 0;
    var rec = { name: name, before: b0, imported: rows.length, after: b0, status: 'تم', note: '' };
    try {
      var known = APP_TABLES.indexOf(name) >= 0;
      if (!known){ rec.status = 'مش معروف'; rec.note = 'اتحفظ زي ما هو — مفيش شاشة ليه'; stat.unknown.push(name); }
      if (mode === 'append' && IMP_CFG_TABLES.indexOf(name) >= 0){
        rec.status = 'متخطى'; rec.note = 'جدول إعدادات — ما بيتضافش فوق الموجود';
        stat.skipped.push(name + ' (إعدادات)');
        rec.after = b0; stat.rows.push(rec); return;
      }
      if (mode === 'replace' || mode === 'newdb'){
        d.tables[name] = rows.slice();
        if (p.schemas && p.schemas[name]) { d.schemas = d.schemas || {}; d.schemas[name] = p.schemas[name]; }
      } else {
        var tgt = d.tables[name] || (d.tables[name] = []);
        var used = {}, mx = 0, added = 0, renum = 0;
        tgt.forEach(function(r){ var k = String(r && r.id != null ? r.id : ''); if (k) used[k] = 1; var v = parseInt(k, 10); if (!isNaN(v) && v > mx) mx = v; });
        rows.forEach(function(r){
          var c = {}; for (var kk in r) c[kk] = r[kk];
          var idv = String(c.id == null ? '' : c.id);
          if (!idv || used[idv]) { mx++; c.id = String(mx); renum++; }
          used[String(c.id)] = 1; tgt.push(c); added++;
        });
        if (renum) rec.note = renum + ' سجل خد معرّف جديد (كان متكرر)';
      }
      rec.after = (d.tables[name] || []).length;
    } catch(err){
      rec.status = 'فشل'; rec.note = String(err && err.message || err);
      stat.failed.push(name + ': ' + rec.note);
      rec.after = b0;
    }
    stat.rows.push(rec);
  });
  /* 2.1.76: مستخدمو الملف بيتضافوا من غير ما يمسحوا الموجود — والاسم الموجود عندنا بيفضل بكلمته */
  if (mode === 'replace'){
    try {
      var __m = mergeImportedUsers(d, p.tables.signup || []);
      stat.rows.push({ name: 'signup', before: (d.tables.signup || []).length - __m.added, imported: (p.tables.signup || []).length,
        after: (d.tables.signup || []).length, status: 'مدموج',
        note: __m.added + ' مستخدم جديد من الملف · ' + __m.dups + ' اسم موجود عندك بيفضل بكلمته' });
    } catch(e){}
  }
  /* كل جداول البرنامج موجودة بعد الاستيراد (حتى لو الملف مفيهوش الجدول) */
  APP_TABLES.forEach(function(k){ if (!d.tables[k]) d.tables[k] = []; });
  var info = (p.tables.info || [])[0] || {};
  if (mode !== 'append'){
    d.shop = info.name || d.shop || '';
    if (S.ui.parsedName) d.name = S.ui.parsedName;
  }
  d.demo = false;
  /* تحديث فوري في نفس المكان: كاش القوايم يتفضّى والقوايم والأرصدة تتحسب من جديد */
  /* 2.1.64: لو الملف فيه فواتير شراء وجدول أرصدة الموردين فاضي — نبني الأرصدة من الفواتير */
  var __supBuilt = 0;
  try { __supBuilt = buildSupplierAccountsFromPurchases(d); } catch(e){}
  impResetUI();
  if (__supBuilt) toast('اتحسبت أرصدة ' + __supBuilt + ' مورد من فواتير الشراء المستوردة', 'ok');
  /* 2.1.75: الاستيراد ميسيبش النظام من غير حساب مطور معروف */
  try { afterImportDevAccess(d); } catch(e){}
  if (typeof integrityRefresh === 'function') integrityRefresh('استيراد بيانات');
  save();
  if (typeof flushSave === 'function') flushSave();
  stat.rows.sort(function(a, b){ return (b.imported || 0) - (a.imported || 0); });
  showImportResult(stat, bk);
}
/* أرصدة الموردين من فواتير الشراء — بس لو الجدول فاضي (مش بنلمس أرصدة موجودة) */
function buildSupplierAccountsFromPurchases(d){
  if (!d || !d.tables) return 0;
  var accs = d.tables.b2b_accounts || [];
  if (accs.length) return 0;
  var buys = d.tables.items_purchases || [];
  if (!buys.length) return 0;
  var by = {}, order = [];
  buys.forEach(function(b){
    var nm = String(b.supplier || '').trim();
    if (!nm) return;
    var key = nm.toLowerCase();
    if (!by[key]){ by[key] = { name: nm, total: 0, count: 0 }; order.push(key); }
    by[key].total = round2(by[key].total + (n(b.total) || round2(n(b.qty) * n(b.price))));
    by[key].count++;
  });
  if (!order.length) return 0;
  d.tables.b2b_accounts = order.map(function(k){
    var x = by[k];
    return row('b2b_accounts', { id: uid('b2b_accounts'), name: x.name, phone: '',
      total: s(x.total), paid: '0', remain: s(x.total), back: '0', last_back: '' });
  });
  return d.tables.b2b_accounts.length;
}
function impResetUI(){
  S.cart = []; S.cartDiscount = 0;
  S.ui.itemsVer = (S.ui.itemsVer || 0) + 1;
  S.ui.takeVals = {};
  if (S.awg){ S.awg._ck = null; S.awg._rows = null; S.awg.q = ''; S.awg.limit = 200; }
  if (typeof refreshItems === 'function') refreshItems();
  render();
}
function showImportResult(stat, bk){
  var box = document.getElementById('imp-info');
  var d = cur();
  var key = IMP_KEY_ROWS.map(function(kr){
    var b0 = 0, a0 = (d.tables[kr[1]] || []).length;
    stat.rows.forEach(function(r){ if (r.name === kr[1]) b0 = r.before; });
    if (!a0 && !b0) return '';
    return '<tr><td>' + esc(kr[0]) + '</td><td class="c">' + fmt(b0) + '</td><td class="c">' + fmt(a0) + '</td></tr>';
  }).join('');
  var rows = stat.rows.map(function(r){
    var cls = r.status === 'فشل' ? ' style="color:#b42318"' : (r.status === 'متخطى' || r.status === 'مش معروف' ? ' class="tsub"' : '');
    return '<tr' + cls + '><td>' + esc(r.name) + '</td><td class="c">' + fmt(r.before) + '</td><td class="c">' + fmt(r.imported) + '</td><td class="c"><b>' + fmt(r.after) + '</b></td><td>' + esc(r.status) + (r.note ? ' <span class="tsub">· ' + esc(r.note) + '</span>' : '') + '</td></tr>';
  }).join('');
  var total = stat.rows.reduce(function(a, r){ return a + (r.status === 'فشل' ? 0 : r.imported); }, 0);
  var head = stat.failed.length
    ? '<div class="note bad">الاستيراد خلص لكن فيه <b>' + stat.failed.length + '</b> جدول فشل: ' + esc(stat.failed.join(' · ')) + '</div>'
    : '<div class="note ok"><b>تم الاستيراد بنجاح</b> — ' + fmt(total) + ' سجل في ' + stat.rows.length + ' جدول · ' + esc(impModeText(stat.mode)) + '</div>';
  if (box) box.innerHTML = head +
    (bk ? '<div class="tsub" style="margin:2px 0 8px">نسخة احتياطية من بياناتك القديمة اتحفظت قبل المسح.</div>' : '') +
    '<div class="tbl-wrap" style="margin-top:6px"><table><thead><tr><th>الرقم</th><th>قبل</th><th>بعد</th></tr></thead><tbody>' + key + '</tbody></table></div>' +
    '<div class="tbl-wrap" style="max-height:260px;overflow:auto;margin-top:8px"><table><thead><tr><th>الجدول</th><th>قبل</th><th>المستورد</th><th>بعد</th><th>الحالة</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
    (stat.skipped.length ? '<div class="tsub" style="margin-top:6px">جداول متخطاة: ' + esc(stat.skipped.join(' · ')) + '</div>' : '') +
    '<div class="note info" style="margin-top:8px">الشاشات والأرصدة اتحدّثت في مكانها — مش محتاج تقفل البرنامج وتفتحه.</div>';
  /* أزرار المودال تتغيّر لأزرار النتيجة: خلاص مفيش «اختر الملف» بعد التنفيذ */
  var foot = document.querySelector('#modal-root .mfoot');
  if (foot) foot.innerHTML = '<button class="btn" data-act="importSql">استيراد ملف آخر</button>' +
    '<button class="btn primary" data-act="impDone">تمام</button>';
  S.ui.parsed = null;
}
ACT.impDone = function(){ closeModal(); render(); toast('تم تحديث الشاشات بالبيانات الجديدة', 'ok'); };
function bkIndex(){
  try { return JSON.parse(localStorage.getItem('awg_bk_index') || '[]'); } catch(e){ return []; }
}
function bkIndexSave(list){ try { localStorage.setItem('awg_bk_index', JSON.stringify(list)); } catch(e){} }
function autoBackup(){
  var ts = Date.now();
  var key = 'bk:' + ts;
  var snap = snapshot();
  var size = 0;
  try { size = JSON.stringify(snap).length; } catch(e){ size = 0; }
  // payload in IndexedDB (big); index in localStorage (tiny)
  var done = false;
  if (_idb){
    idbPut(key, snap).then(function(){
      var list = bkIndex();
      list.push({ key: key, at: new Date().toISOString(), bytes: size });
      while (list.length > 3){ var old = list.shift(); idbPut(old.key, null).catch(function(){}); }
      bkIndexSave(list);
    }).catch(function(){});
    done = true;
  }
  if (!done){
    try { localStorage.setItem(key, JSON.stringify(snap)); } catch(e){ return ''; }
  }
  var list2 = bkIndex();
  list2.push({ key: key, at: new Date().toISOString(), bytes: size });
  while (list2.length > 3){ var o2 = list2.shift(); try { localStorage.removeItem(o2.key); } catch(e){} }
  bkIndexSave(list2);
  return key;
}
/* ACT.impNew وACT.impReplace بقوا يمرّوا على ACT.impRun — التنفيذ كله في مكان واحد */

/* ---- backups (auto before import) + restore ---- */
function backupList(){ return bkIndex(); }
ACT.restoreBackup = function(){
  var list = backupList();
  if (!list.length){
    openModal({
      title: 'النسخ الاحتياطية',
      body: '<div class="note info">لا توجد نسخة تلقائية محفوظة بعد. تُنشأ النسخ التلقائية قبل أي استيراد. ' +
           'وتقدر تعمل نسخة كاملة (SQL) أو نسخة ملف في أي وقت.</div>',
      actions: '<button class="btn" data-act="modalClose">إغلاق</button>' +
               '<button class="btn" data-act="exportSql">تصدير نسخة كاملة (SQL)</button>' +
               '<button class="btn primary" data-act="backupJson">نسخة احتياطية (ملف)</button>'
    });
    return;
  }
  var rows = list.map(function(b, i){
    var d = new Date(b.at);
    return '<tr><td>' + (i + 1) + '</td><td>' + esc(fmtDateTime(b.at.replace('T',' ').replace('Z',''))) + '</td>' +
      '<td class="c">' + Math.round(b.bytes / 1024) + ' ك.ب</td>' +
      '<td class="c"><button class="btn sm" data-act="restoreGo" data-key="' + esc(b.key) + '">الرجوع إلى هذه النسخة</button></td></tr>';
  }).join('');
  openModal({
    title: 'الرجوع لنسخة احتياطية',
    body: '<div class="note info">تُنشأ هذه النسخ تلقائيًا قبل أي استيراد، والرجوع يستبدل كل البيانات الحالية.</div>' +
      '<div class="tbl-wrap" style="max-height:260px;overflow:auto"><table><thead><tr><th>#</th><th>التاريخ</th><th>الحجم</th><th></th></tr></thead><tbody>' + rows + '</tbody></table></div>',
    actions: '<button class="btn" data-act="modalClose">إغلاق</button>'
  });
};
ACT.restoreGo = function(d){
  var key = d.key;
  function applySnap(snap){
    if (!snap || !snap.dbs) return toast('النسخة تالفة', 'warn');
    confirmBox('رجوع للنسخة', 'تُستبدل البيانات الحالية بالنسخة المختارة. هل أنت متأكد؟', 'رجوع', function(){
      S.dbs = snap.dbs; S.cur = snap.cur; save(); closeModal(); go('pos');
      toast('رجعت للنسخة الاحتياطية', 'ok');
    }, true);
  }
  var raw = null;
  try { raw = localStorage.getItem(key); } catch(e){}
  if (raw){ try { return applySnap(JSON.parse(raw)); } catch(e){} }
  if (_idb){ idbGet(key).then(function(snap){ applySnap(snap); }).catch(function(){ toast('تعذّرت قراءة النسخة', 'warn'); }); return; }
  toast('النسخة غير موجودة', 'warn');
};

/* ---- full SQL export (all tables, all columns) ---- */
function sqlVal(v){
  if (v === null || v === undefined) return 'NULL';
  var str = String(v);
  if (str === '') return "''";
  return "'" + str.replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/"/g, '\\"')
    .replace(/\n/g, '\\n').replace(/\r/g, '\\r').replace(/\0/g, '\\0') + "'";
}
function buildSqlDump(d){
  var out = [];
  out.push('-- awg-shop export');
  out.push('-- shop: ' + (d.name || '') + '  ·  ' + new Date().toISOString());
  out.push('SET NAMES utf8mb4;');
  var names = Object.keys(d.tables || {});
  names.forEach(function(t){
    var rows = d.tables[t] || [];
    var cols = (d.schemas && d.schemas[t] && d.schemas[t].length) ? d.schemas[t] : (rows.length ? Object.keys(rows[0]) : []);
    if (!cols.length) return;
    out.push('');
    out.push('DROP TABLE IF EXISTS `' + t + '`;');
    out.push('CREATE TABLE `' + t + '` (' + cols.map(function(c){ return '`' + c + '` text'; }).join(', ') + ');');
    for (var i = 0; i < rows.length; i += 200){
      var part = rows.slice(i, i + 200).map(function(r){
        return '(' + cols.map(function(c){ return sqlVal(r[c]); }).join(', ') + ')';
      });
      out.push('INSERT INTO `' + t + '` (' + cols.map(function(c){ return '`' + c + '`'; }).join(', ') + ') VALUES ' + part.join(', ') + ';');
    }
  });
  return out.join('\n');
}
ACT.exportSql = function(){
  var d = cur();
  var text = buildSqlDump(d);
  var blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
  var url = URL.createObjectURL(blob);
  var a = document.createElement('a');
  var nm = (d.name || 'shop').replace(/[^\w\u0600-\u06FF-]+/g, '_');
  a.href = url; a.download = nm + '-' + new Date().toISOString().slice(0,10) + '.sql';
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(function(){ URL.revokeObjectURL(url); }, 4000);
  var rows = Object.keys(d.tables || {}).reduce(function(x, k){ return x + (d.tables[k] || []).length; }, 0);
  toast('صدّرت نسخة كاملة: ' + fmt(rows) + ' صف في ' + Object.keys(d.tables || {}).length + ' جدول', 'ok');
};

ACT.pwChange = function(){
  openModal({
    title: 'تغيير كلمة المرور',
    body: '<div class="field"><label>كلمة المرور الحالية</label><input class="inp" id="pw-old" type="password" data-autofocus></div>' +
      '<div class="field"><label>كلمة المرور الجديدة</label><input class="inp" id="pw-new" type="password"></div>' +
      '<div class="field"><label>تأكيد كلمة المرور الجديدة</label><input class="inp" id="pw-new2" type="password"></div>' +
      '<div class="note info">بعد التغيير ستحتاج كلمة المرور الجديدة عند الدخول.</div>',
    actions: '<button class="btn" data-act="modalClose">إلغاء</button><button class="btn primary" data-act="pwSave">حفظ</button>'
  });
};
ACT.pwSave = function(){
  var oldP = document.getElementById('pw-old').value;
  var np = document.getElementById('pw-new').value;
  var np2 = document.getElementById('pw-new2').value;
  var u = T('signup').filter(function(x){ return String(x.user_name) === String(S.user ? S.user.username : '') })[0];
  if (!u) return toast('مستخدم غير موجود', 'bad');
  if (np.length < 4) return toast('كلمة المرور قصيرة', 'bad');
  if (np !== np2) return toast('التأكيد غير مطابق', 'bad');
  pwVerify(oldP, u.user_password).then(function(ok){
    if (!ok) return toast('كلمة المرور الحالية غلط', 'bad');
    return pwMake(np).then(function(h){
      u.user_password = h;
      S.pwChanged = true;
      save(); closeModal(); render();
      toast('تم تغيير كلمة المرور', 'ok');
    });
  });
};


ACT.fsLink = function(){
  if (!window.showSaveFilePicker) return toast('المتصفح لا يدعم هذه الخاصية', 'bad');
  var d = cur();
  window.showSaveFilePicker({
    suggestedName: 'بيانات-' + (d.name || 'المحل') + '.json',
    types: [{ description: 'ملف بيانات', accept: { 'application/json': ['.json'] } }]
  }).then(function(h){
    FS.handle = h; FS.state = 'ok';
    if (_idb) idbPut('fshandle', h);
    fsWrite();
    render();
    toast('تم ربط ملف البيانات — يُحفظ تلقائيًا', 'ok');
  }).catch(function(){});
};
ACT.fsResume = function(){
  if (!FS.handle || !FS.handle.requestPermission) return;
  FS.handle.requestPermission({ mode: 'readwrite' }).then(function(p){
    FS.state = (p === 'granted') ? 'ok' : 'ask';
    if (FS.state === 'ok') fsWrite();
    render();
  }).catch(function(){});
};

/* ---- backup / restore ---- */
ACT.backupJson = function(){
  var d = cur();
  var data = JSON.stringify({ app: 'awg-shop', version: VERSION, name: d.name, tables: d.tables, schemas: d.schemas, saved_at: new Date().toISOString() });
  try {
    var blob = new Blob([data], { type: 'application/json' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'نسخة-' + (d.name || 'المحل') + '-' + nowISO() + '.json';
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    toast('تم تنزيل النسخة الاحتياطية', 'ok');
  } catch(e){ toast('تعذّر تنزيل الملف هنا', 'bad'); }
};
ACT.restoreJson = function(){
  openModal({
    title: 'استعادة نسخة احتياطية',
    body: '<div class="note info">اختر ملف النسخة الاحتياطية (JSON) الذي نزّلته من البرنامج.</div><input type="file" id="f-json" accept=".json" class="inp" style="padding:8px"><div id="rs-info" style="margin-top:10px"></div>',
    actions: '<button class="btn" data-act="modalClose">إلغاء</button>'
  });
  var __jsonInput = document.getElementById('f-json');
  if (__jsonInput && typeof printHost === 'function' && printHost() && printHost().PickFile){
    __jsonInput.style.display = 'none';
    pickFileSmart('نسخة احتياطية|*.json|كل الملفات|*.*', '.json', function(hf){
      if (!hf) return;
      var fr2 = new FileReader();
      fr2.onload = function(){ __applyJsonRestore(String(fr2.result)); };
      fr2.readAsText(hf, 'utf-8');
    });
  }
  __jsonInput.addEventListener('change', function(e){
    var f = e.target.files[0]; if (!f) return;
    var fr = new FileReader();
    fr.onload = function(){ __applyJsonRestore(String(fr.result)); };
    fr.readAsText(f, 'utf-8');
  });
};
function __applyJsonRestore(text){
  try {
    var obj = JSON.parse(text);
    if (!obj.tables) throw new Error('ملف غير صالح');
    var id = 'db' + (Object.keys(S.dbs).length + 1) + '_' + String(new Date().getTime()).slice(-4);
    S.dbs[id] = { id: id, name: obj.name || 'نسخة مستعادة', shop: '', created: nowISO(), demo: false, tables: obj.tables, schemas: obj.schemas || {} };
    S.cur = id; save(); closeModal(); go('pos'); toast('تم استعادة النسخة', 'ok');
  } catch(err){ var el = document.getElementById('rs-info'); if (el) el.innerHTML = '<div class="note">' + esc(err.message) + '</div>'; }
}
ACT.addModeSet = function(d){
  var ad = T('app_data');
  if (!ad.length) ad.push(row('app_data', { id: '1' }));
  ad[0].add_mode = (String(d.m) === 'single') ? 'single' : 'dbl';
  save(); render();
  toast(ad[0].add_mode === 'single' ? 'إضافة الصنف: ضغطة واحدة' : 'إضافة الصنف: ضغطتين (الافتراضي)', 'ok');
};
ACT.wipeDemo = function(){
  confirmBox('مسح البيانات التجريبية', 'تُمسح كل الجداول (أصناف · فواتير · حركات · مرتجعات · مشتريات · مصروفات · حسابات) ويتبقى مستخدم المدير فقط. متأكد؟', 'مسح', function(){
    var d = cur();
    var keep = { signup: 1, app_data: 1, info: 1 };   /* المستخدمون وإعدادات البرنامج وبيانات المحل */
    Object.keys(d.tables || {}).forEach(function(k){ if (!keep[k]) d.tables[k] = []; });
    d.demo = false;
    if (typeof ensureDefaultAdmin === 'function') ensureDefaultAdmin();
    if (typeof integrityRefresh === 'function') integrityRefresh('مسح البيانات التجريبية');
    save(); render(); toast('تم المسح — القاعدة فاضية ومستخدم المدير موجود', 'ok');
  }, true);
};

/* ---------------- تشغيل البرنامج ---------------- */
/* فتح مباشر كمدير من غير شاشة دخول (لما «طلب كلمة سر عند فتح البرنامج» مقفول) */
function autoLoginAdmin(){
  try {
    var u0 = T('signup')[0];
    var name = u0 ? String(u0.user_name || 'admin') : 'admin';
    S.user = { username: name, perms: permsOf(name) };
  } catch(e){ S.user = { username: 'admin', perms: {} }; }
  return S.user;
}
function boot(){
  bindEvents();
  /* المودال المفتوح يفضل مفتوح: لو أي حاجة مسحت #modal-root من غير إغلاق، نرجّعه */
  try {
    var __mr = document.getElementById('modal-root');
    if (__mr && window.MutationObserver && typeof keepModalAlive === 'function'){
      new MutationObserver(function(){ setTimeout(keepModalAlive, 0); }).observe(__mr, { childList: true });
    }
  } catch(e){}
  var p = parseHash();
  S.route = p.route; S.params = p.params;
  S.ui = S.ui || {};
  // أول رسم فوري من البيانات المدمجة (من غير انتظار التخزين)
  try {
    seedState();
    /* 2.1.56: شاشة الدخول تظهر أول ما البرنامج يفتح (مش فتح مباشر) */
    S.loginRequired = true;
    S.user = null;
    ensureDefaultAdmin();          /* أول تشغيل: gama / mm */
    render();
  } catch(e){ console.error(e); }

  (SRV.on ? Promise.resolve(null).then(function(){ S.storage = 'srv'; return loadState(); })
          : idbOpen().then(function(db){
    _idb = db; S.storage = 'idb';
    return loadState();
  }).catch(function(){
    S.storage = 'ls';
    return loadState();
  })).then(function(st){
    if (st && st.dbs && Object.keys(st.dbs).length){
      S.dbs = st.dbs;
      S.cur = st.cur && st.dbs[st.cur] ? st.cur : Object.keys(st.dbs)[0];
      /* 2.1.56: شاشة الدخول مطلوبة عند كل فتح للبرنامج */
      S.loginRequired = true;
      S.user = null;
      S.pwChanged = !!st.pwChanged;
      if (st.ui){ S.ui.look = st.ui.look || S.ui.look; S.ui.label = st.ui.label || S.ui.label; if (st.ui.printOn !== undefined) S.ui.printOn = st.ui.printOn;
      if (st.ui.autoPrint !== undefined) S.ui.autoPrint = st.ui.autoPrint; if (typeof applyLook === 'function') applyLook(); }
      fsRestoreHandle().then(function(){ if (S.route === 'settings') render(); });
      ensureDefaultAdmin();
      if (S.loginRequired && !S.user){ renderLogin(); return; }
      /* 2.1.62: تنبيه إن كلمة سر gama لسه افتراضية */
      try {
        var __ad = (T('app_data') || [])[0] || {};
        if (String(__ad.gama_default_pw === undefined ? '' : __ad.gama_default_pw) === '1' && !S.ui.gamaHintShown){
          S.ui.gamaHintShown = 1;
          setTimeout(function(){ toast('كلمة سر المدير لسه الافتراضية gama / mm — غيّرها من مسؤول النظام ← المستخدمين', 'warn'); }, 1500);
        }
      } catch(e){}
      if (!S.user) autoLoginAdmin();
      render();
      var __selfChanged = false;
      if (typeof migrateAll === 'function'){
        var mg = migrateAll();
        if (mg.length && mg.some(function(x){ return !x.ok; })) toast('أُلغيت عملية الترحيل — حدثت مشكلة', 'bad');
        else if (mg.length){ __selfChanged = true; toast('تم ترحيل البيانات (' + mg.map(function(x){ return x.from + '→' + x.to; }).join(', ') + ')', 'ok'); }
      }
      if (typeof pwMigrateAll === 'function') pwMigrateAll().then(function(n){ if (n) toast('تم تأمين ' + n + ' كلمة سر قديمة', 'ok'); });
      if (typeof autoBackupStart === 'function') autoBackupStart();
      if (typeof bkStart === 'function') bkStart();
      /* لو البرنامج نفسه عدّل البيانات (ترحيل) نحدّث البصمة قبل الفحص — مفيش تنبيه كاذب */
      if (__selfChanged && typeof integrityRefresh === 'function') integrityRefresh('ترحيل');
      if (typeof integrityStart === 'function') integrityStart();
      if (typeof srvPoll === 'function') srvPoll();
    } else {
      save();
    }
  }).catch(function(err){
    console.error(err);
  });
}

FORMS.pwForceSave = function(f){
  var p1 = f.elements.p1.value, p2 = f.elements.p2.value;
  if (String(p1).length < 4) return toast('كلمة السر قصيرة — 4 حروف/أرقام على الأقل', 'bad');
  if (p1 !== p2) return toast('التأكيد مش مطابق لكلمة السر', 'bad');
  var row = (T('signup') || []).filter(function(x){ return String(x.user_name || '').toLowerCase() === 'gama'; })[0];
  if (!row) return toast('حساب gama مش موجود في النسخة دي', 'bad');
  pwMake(p1).then(function(h){
    row.user_password = h; row.fail_count = '0'; row.lock_until = '0';
    try { var ad = (T('app_data') || [])[0]; if (ad) ad.gama_default_pw = '0'; } catch(e){}
    savePasswordHash(row.user_name, h, p1).then(function(res){
      if (res && res.ok === false) return toast('تعذّر حفظ كلمة السر على السيرفر: ' + res.error, 'bad');
      S.pwForce = null;
      S.user = { username: row.user_name, perms: permsOf(row.user_name) };
      save(); render();
      toast('اتحفظت كلمة السر الجديدة', 'ok');
    });
  });
};
FORMS.login = function(f){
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
  }
  var users = T('signup');
  var cand = users.filter(function(x){ return String(x.user_name).trim() === u; })[0];
  if (!cand) return toast('اسم المستخدم أو كلمة السر غلط', 'bad');
  if (String(cand.active) === '0') return toast('المستخدم موقوف — كلّم المدير', 'bad');
  var lockMin = (typeof lockState === 'function') ? lockState(cand) : 0;
  if (lockMin) return toast('مقفول مؤقتًا — استنى ' + (lockMin === 1 ? 'دقيقة واحدة' : (lockMin === 2 ? 'دقيقتين' : (lockMin <= 10 ? lockMin + ' دقايق' : lockMin + ' دقيقة'))) + ' وحاول تاني', 'bad');
  pwVerify(p, cand.user_password).then(function(ok){
    if (!ok){
      if (typeof lockFail === 'function'){
        lockFail(cand);
        if (lockState(cand)) return toast('تم قفل الدخول ' + LOCK_MIN + ' دقايق بعد 5 محاولات غلط', 'bad');
        /* 2.1.72: حساب المطور (gama) مايتقفلش — فمفيش عدّاد وهمي ثابت على 5 */
        if (String(cand.user_name || '').toLowerCase() === 'gama') return toast('اسم المستخدم أو كلمة السر غلط', 'bad');
        var left = LOCK_TRIES - (parseInt(cand.fail_count || '0', 10) || 0);
        return toast('اسم المستخدم أو كلمة السر غلط — باقي ' + arTries(Math.max(0, left)), 'bad');
      }
      return toast('اسم المستخدم أو كلمة السر غلط', 'bad');
    }
    if (typeof lockClear === 'function') lockClear(cand);
    /* 2.1.73: gama بكلمة السر الافتراضية = تغيير إجباري قبل الدخول */
    if (String(cand.user_name || '').trim().toLowerCase() === 'gama' &&
        (typeof gamaDefaultPw === 'function' ? gamaDefaultPw() : String(cand.user_password) === 'mm')){
      S.pwForce = { user: cand.user_name };
      render();
      return;
    }
    /* إذا كانت الكلمة ما زالت نصًا صريحًا تُحوَّل إلى هاش بعد أول دخول ناجح */
    var after = pwIsHashed(cand.user_password) ? Promise.resolve() :
      pwMake(p).then(function(h){ cand.user_password = h; });
    return after.then(function(){
      S.user = { username: cand.user_name, perms: permsOf(cand.user_name) };
      try { auditAdd('دخول', 'user', cand.user_name, '', '', ''); } catch(e){}
      save();
      render(); toast('أهلاً ' + (cand.first_name || cand.user_name), 'ok');
      /* 2.1.67: تنبيه كلمة السر الافتراضية بعد الدخول نفسه */
      try {
        var __ad2 = (T('app_data') || [])[0] || {};
        if (String(__ad2.gama_default_pw === undefined ? '' : __ad2.gama_default_pw) === '1'){
          setTimeout(function(){ toast('كلمة سر المدير لسه الافتراضية gama / mm — غيّرها من مسؤول النظام ← المستخدمين', 'warn'); }, 1400);
        }
      } catch(e){}
    });
  }).catch(function(){ toast('حصلت مشكلة في تسجيل الدخول', 'bad'); });
};

FORMS.setup = function(f){
  var u = f.elements.user.value.trim();
  var p = f.elements.pass.value;
  var p2 = f.elements.pass2.value;
  var full = f.elements.full.value.trim();
  if (!u) return toast('اكتب اسم المستخدم', 'bad');
  if (p.length < 6) return toast('كلمة السر 6 حروف على الأقل', 'bad');
  if (p !== p2) return toast('التأكيد غير مطابق', 'bad');
  var rows = T('signup') || [];
  var target = rows.filter(function(x){ return String(x.user_name).trim() === u; })[0] || rows[0];
  if (!target){
    target = row('signup', { id: uid('signup'), first_name: full, last_name: '', Phone: '', user_name: u, user_password: '' });
    rows.push(target);
  }
  target.user_name = u;
  if (full) target.first_name = full;
  target.fail_count = '0'; target.lock_until = '0';
  var code = recMakeCode();
  pwMake(p).then(function(h){
    target.user_password = h;
    var perms = T('permissions').filter(function(x){ return String(x.name) === u; })[0];
    if (!perms){ perms = row('permissions', { id: uid('permissions'), name: u }); T('permissions').push(perms); }
    PERM_LABELS.forEach(function(x){ perms[x[0]] = '1'; });
    perms.admin = '1'; perms.active = '1';
    return recSet(code);
  }).then(function(){
    save();
    openModal({
      title: 'كود الاسترجاع — يظهر مرة واحدة',
      body: '<div class="note warn">لو نسيت كلمة سر المدير، الكود ده هو الطريق الوحيد للدخول. <b>اكتبه في مكان آمن الآن</b> — مش هيتعرض تاني.</div>' +
        '<div style="text-align:center;font-size:26px;font-weight:800;letter-spacing:3px;direction:ltr;margin:14px 0" id="rec-code">' + esc(code) + '</div>' +
        '<div class="btn-row"><button class="btn" data-act="recCopy">نسخ الكود</button></div>',
      actions: '<button class="btn primary" data-act="recDone">حفظته — دخول</button>',
      closeBtn: false
    });
  }).catch(function(e){ toast('تعذّر الحفظ: ' + (e && e.message ? e.message : e), 'bad'); });
};
ACT.recCopy = function(){
  var el = document.getElementById('rec-code');
  if (!el) return;
  try { navigator.clipboard.writeText(el.textContent.trim()); toast('اتنسخ', 'ok'); }
  catch(e){ toast('انسخه بإيدك: ' + el.textContent.trim(), 'warn'); }
};
ACT.recDone = function(){
  closeModal();
  var rows = T('signup') || [];
  var u = rows[0] || {};
  S.user = { username: u.user_name, perms: permsOf(u.user_name) };
  save(); go('pos'); render(); toast('أهلاً ' + (u.first_name || u.user_name), 'ok');
};
ACT.recoverPass = function(){
  openModal({
    title: 'استرجاع بكود الاسترجاع',
    body: '<div class="note info">اكتب كود الاسترجاع اللي ظهر وقت الإعداد، وبعده كلمة سر جديدة للمدير.</div>' +
      '<div class="field"><label>كود الاسترجاع</label><input class="inp" id="rc-code" dir="ltr" data-autofocus placeholder="XXXX-XXXX-XXXX"></div>' +
      '<div class="field"><label>كلمة السر الجديدة</label><input class="inp" id="rc-pass" type="password"></div>' +
      '<div class="field"><label>تأكيد كلمة السر</label><input class="inp" id="rc-pass2" type="password"></div>',
    actions: '<button class="btn" data-act="modalClose">إلغاء</button><button class="btn primary" data-act="rcSave">تعيين كلمة السر</button>'
  });
};
ACT.rcSave = function(){
  var code = document.getElementById('rc-code').value;
  var p = document.getElementById('rc-pass').value;
  var p2 = document.getElementById('rc-pass2').value;
  if (p.length < 6) return toast('كلمة السر 6 حروف على الأقل', 'bad');
  if (p !== p2) return toast('التأكيد غير مطابق', 'bad');
  recVerify(code).then(function(ok){
    if (!ok) return toast('كود الاسترجاع غلط', 'bad');
    var u = (T('signup') || [])[0];
    if (!u) return toast('مفيش مستخدم', 'bad');
    return pwMake(p).then(function(h){
      u.user_password = h; lockClear(u); save();
      closeModal(); toast('تم تعيين كلمة السر — ادخل بيها', 'ok'); render();
      auditAdd('استرجاع كلمة سر', 'user', u.user_name, 'بكود الاسترجاع', '', '');
    });
  }).catch(function(e){ toast('تعذّر: ' + (e && e.message ? e.message : e), 'bad'); });
};

/* ---------- تأكيد الخروج: نسخة احتياطية أولًا ثم سؤال ---------- */
var __closing = false, __closeAsked = false;
function closeFlow(){
  if (__closing) return;
  __closing = true;
  var bkState = null;
  var doBackup = (typeof bkRun === 'function' && typeof bkCfg === 'function' && bkCfg().dir)
    ? bkRun('latest').then(function(r){ return r && r.ok !== false; }).catch(function(){ return false; })
    : Promise.resolve(null);
  doBackup.then(function(ok){
    var hasCart = !!(S.cart && S.cart.length);
    var hasHeld = (T('suspesion') || []).length > 0;
    var head = '<div class="note warn" style="font-size:15px">تخرج من البرنامج؟</div>';
    var lines = '';
    if (ok === false) lines += '<div class="note bad">النسخة الاحتياطية فشلت — تخرج برضه؟</div>';
    else if (ok === true) lines += '<div class="note ok">اتاخدت نسخة احتياطية قبل الخروج.</div>';
    if (hasCart) lines += '<div class="note warn">فيه فاتورة مفتوحة فيها ' + countNoun(S.cart.length, ['صنف واحد','صنفان','أصناف','صنفًا']) + ' — هتضيع لو خرجت.</div>';
    openModal({
      title: 'الخروج من البرنامج',
      body: head + lines + '<div class="note info">«رجوع» هي الخيار الافتراضي — Esc أو Enter بترجّعك للبرنامج.</div>',
      actions: '<button class="btn primary" data-act="closeCancel" data-autofocus>رجوع</button>' +
               (S.loginRequired && S.user ? '<button class="btn" data-act="closeLogout">تسجيل خروج</button>' : '') +
               '<button class="btn danger" data-act="closeConfirm">خروج</button>'
    });
  });
}
ACT.closeCancel = function(){ __closing = false; closeModal(); };
ACT.closeConfirm = function(){
  closeModal();
  var h = (typeof printHost === 'function') ? printHost() : null;
  try { if (h && h.CloseApp) { h.CloseApp(); return; } } catch(e){}
  window.close();
};
ACT.closeLogout = function(){
  closeModal();
  __closing = false;
  try { auditAdd('خروج', 'user', S.user ? S.user.username : '', '', '', ''); save(); } catch(e){}
  S.user = null; render();
};
window.__closeRequest = function(){
  if (__closeAsked) return;
  __closeAsked = true;
  closeFlow();
  setTimeout(function(){ __closeAsked = false; }, 1500);
};

/* ---------- حماية: لو القاعدة الحالية فاضية وفيه قاعدة فيها بيانات ---------- */
function dbRescueTarget(){
  var curDb = S.dbs[S.cur];
  var curItems = curDb && curDb.tables && curDb.tables.item ? curDb.tables.item.length : 0;
  if (curItems > 0) return null;
  var best = null, bestN = 0;
  Object.keys(S.dbs).forEach(function(id){
    if (id === S.cur) return;
    var t = S.dbs[id].tables || {};
    var n = (t.item || []).length;
    if (n > bestN){ bestN = n; best = id; }
  });
  return best && bestN > 0 ? { id: best, name: S.dbs[best].name, items: bestN } : null;
}
function dbRescueBanner(){
  var old = document.getElementById('db-rescue');
  var t = (typeof dbRescueTarget === 'function') ? dbRescueTarget() : null;
  if (!t){ if (old) old.remove(); return; }
  if (!old){
    old = document.createElement('div');
    old.id = 'db-rescue';
    old.style.cssText = 'background:#fff3cd;color:#7a5b00;border-bottom:1px solid #ffe08a;padding:8px 12px;text-align:center;font-weight:700;font-size:13px';
    var app = document.getElementById('app');
    if (app && app.parentNode) app.parentNode.insertBefore(old, app);
  }
  old.innerHTML = 'القاعدة الحالية فاضية، بس فيه قاعدة فيها بياناتك: <b>' + esc(t.name) + '</b> (' + fmt(t.items) + ' صنف) ' +
    '<button class="btn sm primary" style="margin-inline-start:10px" data-act="dbRescue" data-id="' + esc(t.id) + '">رجوع لبياناتي</button>';
}
ACT.dbRescue = function(d){
  if (!S.dbs[d.id]) return;
  switchDb(d.id);
  toast('رجعت لقاعدة: ' + S.dbs[d.id].name, 'ok');
};


/* 2.1.69: بيانات تجريبية / بداية جديدة من الإعدادات */
ACT.loadDemoData = function(){
  var demo = (window.__SEED__ && window.__SEED__.demoTables) || null;
  if (!demo) return toast('البيانات التجريبية مش موجودة في النسخة دي', 'bad');
  confirmBox('تحميل البيانات التجريبية', 'ده هيستبدل بياناتك الحالية ببيانات تجريبية للتجربة. متأكد؟', 'تحميل', function(){
    var d = cur();
    /* 2.1.73: المستخدمين والصلاحيات والإعدادات مالهمش دعوة بالبيانات التجريبية — بنحتفظ بيهم */
    var keepSignup = JSON.parse(JSON.stringify((d.tables || {}).signup || []));
    var keepPerms = JSON.parse(JSON.stringify((d.tables || {}).permissions || []));
    var keepAppData = JSON.parse(JSON.stringify((d.tables || {}).app_data || []));
    d.tables = JSON.parse(JSON.stringify(demo));
    if (keepSignup.length) d.tables.signup = keepSignup;
    if (keepPerms.length) d.tables.permissions = keepPerms;
    if (keepAppData.length) d.tables.app_data = keepAppData;
    d.demo = true;
    if (!d.name) d.name = 'محل تجريبي';
    save(); render();
    toast('تم تحميل البيانات التجريبية', 'ok');
  }, true);
};
ACT.emptyData = function(){
  confirmBox('تفضي البرنامج', 'ده هيمسح كل الأصناف والفواتير والحسابات ويرجّع البرنامج فاضي (مدير واحد بس). بنعمل نسخة احتياطية الأول لو المجلد متظبط.', 'تفضي', function(){
    var run = function(){
      var d = cur();
      var empty = { app_data: [Object.assign({}, ((window.__SEED__.tables || {}).app_data || [{}])[0])],
                    signup: JSON.parse(JSON.stringify(((window.__SEED__.tables || {}).signup || []))) };
      var fresh = {};
      Object.keys(d.tables || {}).forEach(function(k){ fresh[k] = []; });
      Object.keys(empty).forEach(function(k){ fresh[k] = empty[k]; });
      if (fresh.info) fresh.info = [];
      d.tables = fresh;
      d.demo = false;
      d.name = 'محل جديد';
      save(); render();
      toast('البرنامج بقى فاضي — سجّل دخول بـ gama / mm', 'ok');
    };
    if (typeof bkRun === 'function' && typeof bkCfg === 'function' && bkCfg().dir){
      try { Promise.resolve(bkRun('before-empty')).then(run, run); return; } catch(e){}
    }
    run();
  }, true);
};
