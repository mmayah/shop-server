/* admin.js — أقسام تاب «مسؤول النظام»: المستخدمين · ضبط الفاتورة · البريد الإلكتروني */

ROUTES.users = { title: 'المستخدمين', ico: 'users', perm: 'admin' };
ROUTES.invset = { title: 'ضبط الفاتورة', ico: 'key', perm: 'invoice_settings' };
ROUTES.mailset = { title: 'البريد الإلكتروني', ico: 'mail', perm: 'admin' };

var ALL_PERMS = [
  ['home', 'شاشة البيع'], ['addItem', 'إضافة/تعديل صنف'], ['stock', 'المخازن'],
  ['dailySales', 'الحركة اليومية'], ['reports', 'التقارير'], ['expense', 'المصروفات'],
  ['customerPayment', 'حسابات العملاء'], ['invoices', 'الفواتير'], ['editOrder', 'تعديل/مسح فاتورة'],
  ['supplierPayment', 'المشتريات'], ['editDeleteItem', 'مسح صنف'], ['payLater', 'البيع الآجل'],
  ['admin', 'الإدارة والإعدادات'], ['invoice_settings', 'ضبط الفاتورة'], ['returns', 'المرتجعات'], ['expenses', 'المصروفات'], ['purchases', 'المشتريات'], ['make_order', 'عمل فاتورة/أوردر'], ['profits', 'رؤية الأرباح']
];

/* ---------- المستخدمين ---------- */
function isDevUser(){ return !!(S.user && String(S.user.username || '').toLowerCase() === 'gama'); }
function isGamaRow(u){ return String((u && (u.name || u.user_name)) || '').toLowerCase() === 'gama'; }
SCREENS.users = function(){
  var rows = T('permissions').filter(function(u){ return isDevUser() || !isGamaRow(u); });
  var h = pageHead('المستخدمين', rows.length + ' مستخدم · الصلاحيات تُحفظ فورًا');
  h += '<div class="card"><div class="tw"><table><thead><tr><th>المستخدم</th><th>النوع</th><th>عدد الصلاحيات</th><th></th></tr></thead><tbody>';
  rows.forEach(function(u, i){
    var cnt = ALL_PERMS.filter(function(p){ return String(u[p[0]] || '0') === '1'; }).length;
    h += '<tr><td><b>' + esc(u.display || u.name || ('مستخدم ' + (i + 1))) + '</b>' +
      (u.display && u.name ? ' <span class="hint">(' + esc(u.name) + ')</span>' : '') + '</td>' +
      '<td>' + (String(u.admin) === '1' ? 'مدير' : 'كاشير') + '</td>' +
      '<td class="c">' + cnt + ' / ' + ALL_PERMS.length + '</td>' +
      '<td class="c"><button class="btn sm" data-act="userEdit" data-id="' + esc(u.id) + '">صلاحيات</button>' +
      '<button class="btn sm" data-act="userPass" data-id="' + esc(u.id) + '">كلمة السر</button>' +
      '<button class="btn sm ghost" data-act="userResetPass" data-id="' + esc(u.id) + '">تصفير</button>' +
      '<button class="btn sm danger" data-act="userDel" data-id="' + esc(u.id) + '">✕</button></td></tr>';
  });
  h += '</tbody></table></div>' +
    '<div class="btn-row" style="margin-top:10px"><button class="btn primary" data-act="userAdd">＋ مستخدم جديد</button>' +
    (isDevUser() ? '<button class="btn" data-act="devOpen">صفحة المطور</button>' : '') + '</div></div>';
  return h;
};
ACT.userAdd = function(){
  if (typeof need === 'function' && !need('users','إدارة المستخدمين')) return;
  openModal({
    title: 'مستخدم جديد',
    body: '<div class="field"><label>اسم المستخدم (للدخول)</label>' +
            '<input class="inp" id="u-name" dir="ltr" autocomplete="off" data-autofocus placeholder="مثال: ahmed">' +
            '<div class="tsub">إنجليزي وأرقام ونقطة وشرطة سفلية بس (a-z 0-9 . _ -)</div></div>' +
          '<div class="field"><label>كلمة السر</label><input class="inp" id="u-pass" dir="ltr" placeholder="4 حروف على الأقل"></div>' +
          '<div class="field"><label>الاسم الظاهر (على الفاتورة)</label><input class="inp" id="u-show" placeholder="مثال: أحمد"></div>' +
          '<div class="field"><label>الصلاحية / الدور</label><select class="inp" id="u-role">' +
            '<option value="cashier" selected>كاشير — بيع وتعديل كمية وخصم سطر وطباعة وعروض أسعار</option>' +
            '<option value="accountant">محاسب — تقارير وأرباح وحركة يومية وحسابات ومصروفات</option>' +
            '<option value="store">أمين مخزن — أصناف ومخازن وجرد</option>' +
            '<option value="admin">مدير — كل حاجة</option>' +
          '</select></div>',
    actions: '<button class="btn" data-act="modalClose">إلغاء</button><button class="btn primary" data-act="userSave">حفظ</button>'
  });
};
ACT.userSave = function(){
  if (typeof need === 'function' && !need('users','إدارة المستخدمين')) return;
  var el = function(id){ return document.getElementById(id); };
  var name = String((el('u-name') || {}).value || '').trim();
  var pass = String((el('u-pass') || {}).value || '').trim();
  var show = String((el('u-show') || {}).value || '').trim();
  var role = String((el('u-role') || {}).value || 'cashier');
  if (!name) return toast('اكتب اسم المستخدم', 'warn');
  if (!/^[a-z0-9._-]{2,32}$/i.test(name))
    return toast('اسم المستخدم بالإنجليزي بس: a-z 0-9 . _ - (من غير مسافات ولا عربي)', 'bad');
  if (pass.length < 4) return toast('كلمة السر 4 حروف على الأقل', 'warn');
  if (T('signup').some(function(r){ return String(r.user_name).toLowerCase() === name.toLowerCase(); }))
    return toast('الاسم ده مستخدم بالفعل', 'bad');
  var rec = row('signup', { id: uid('signup'), first_name: show || name, last_name: '', Phone: '', user_name: name, user_password: '' });
  T('signup').push(rec);
  var pr = (T('permissions') || []).filter(function(x){ return String(x.name) === name; })[0];
  if (!pr){ pr = row('permissions', { id: uid('permissions'), name: name, display: show || name }); T('permissions').push(pr); }
  /* الدور المختار في الفورم بيتطبق فورًا — والمدير يعدّل بند بند بعدها */
  applyRoleTo(pr, role);
  pr.display = show || name;
  save();
  pwMake(pass).then(function(h){ rec.user_password = h; save(); });
  auditAdd('مستخدم جديد', 'user', name, show, (PERM_ROLES[role] ? PERM_ROLES[role].label : role), '');
  closeModal(); render();
  toast('تمت إضافة المستخدم «' + name + '» بدور ' + (PERM_ROLES[role] ? PERM_ROLES[role].label : role), 'ok');
};
ACT.userDel = function(d){
  if (typeof need === 'function' && !need('users','إدارة المستخدمين')) return;
  var row0 = T('permissions').filter(function(r){ return String(r.id) === String(d.id); })[0] || {};
  var uname = String(row0.name || '');
  if (uname.toLowerCase() === 'gama') return toast('حساب المطور مش بيتحذف', 'bad');
  var admins = T('permissions').filter(function(r){ return String(r.admin) === '1'; });
  if (String(row0.admin) === '1' && admins.length <= 1) return toast('لازم يفضل مدير واحد على الأقل', 'warn');
  if (T('signup').length <= 1) return toast('لازم يفضل مستخدم واحد على الأقل', 'warn');
  confirmBox('مسح مستخدم', 'سيُمسح المستخدم «' + (uname || '—') + '» وصلاحياته. هل أنت متأكد؟', 'مسح', function(){
    var db = cur();
    db.tables.permissions = T('permissions').filter(function(r){ return String(r.id) !== String(d.id); });
    if (uname) db.tables.signup = (db.tables.signup || []).filter(function(r){ return String(r.user_name) !== uname; });
    save(); render(); toast('تم الحذف', 'ok');
  }, true);
};
ACT.userEdit = function(d){
  if (typeof need === 'function' && !need('users','إدارة المستخدمين')) return;
  var u = T('permissions').filter(function(r){ return String(r.id) === String(d.id); })[0];
  if (!u) return;
  if (isGamaRow(u) && !isDevUser()) return toast('حساب المطور مش بيتعدّل من هنا', 'bad');
  var me = (S.user && String(S.user.username) === String(u.name));
  var box = function(x){
    return '<label class="chk"><input type="checkbox" data-perm="' + x[0] + '"' + (permOn(u, x[0]) ? ' checked' : '') + '> ' + x[1] + '</label>';
  };
  var body = '<div class="note info">المستخدم: <b>' + esc(u.name || '') + '</b>' +
      (me ? ' · <b>هذا حسابك — بيتعدّل الاسم الظاهر بس</b>' : '') + '</div>' +
    '<div class="field"><label>الاسم الظاهر (يظهر في البرنامج وعلى الفاتورة)</label>' +
    '<input class="inp" id="u-display" value="' + esc(u.display || '') + '" placeholder="مثال: أحمد"></div>' +
    '<div class="btn-row" style="margin:4px 0 10px">' +
      '<button class="btn sm" data-act="permRole" data-role="admin">مدير (كل حاجة)</button>' +
      '<button class="btn sm" data-act="permRole" data-role="cashier">كاشير</button>' +
      '<button class="btn sm" data-act="permRole" data-role="accountant">محاسب</button>' +
      '<button class="btn sm ghost" data-act="permRole" data-role="store">أمين مخزن</button>' +
    '</div>' +
    '<div class="perm-h">الشاشات</div><div class="perm-grid">' + PERM_SCREENS.map(box).join('') + '</div>' +
    '<div class="perm-h">الأفعال والأزرار والعمليات</div><div class="perm-grid">' + PERM_ACTIONS.map(box).join('') + '</div>' +
    (me ? '' : '<div class="tsub" style="margin-top:8px">الحفظ بيسري على المستخدم فورًا من غير ما يخرج ويدخل.</div>');
  openModal({
    title: 'صلاحيات ' + (u.name || ''),
    body: body,
    actions: '<button class="btn" data-act="modalClose">إلغاء</button><button class="btn primary" data-act="permSave" data-id="' + esc(u.id) + '">حفظ</button>'
  });
};
ACT.permSave = function(d){
  if (typeof need === 'function' && !need('users','إدارة المستخدمين')) return;
  var u = T('permissions').filter(function(r){ return String(r.id) === String(d.id); })[0];
  if (!u) return;
  if (isGamaRow(u) && !isDevUser()) return toast('حساب المطور مش بيتعدّل من هنا', 'bad');
  var dn = document.getElementById('u-display');
  var self = (S.user && String(S.user.username) === String(u.name));
  if (dn) u.display = dn.value.trim();
  if (self){
    save(); closeModal(); render(); return toast('تم حفظ الاسم الظاهر', 'ok');
  }
  var boxes = document.querySelectorAll('[data-perm]');
  var next = {};
  for (var i = 0; i < boxes.length; i++) next[boxes[i].getAttribute('data-perm')] = boxes[i].checked ? '1' : '0';
  /* آخر مدير لازم يفضل قادر يدير المستخدمين */
  var admins = T('permissions').filter(function(r){ return String(r.admin) === '1'; });
  if (String(u.admin) === '1' && admins.length <= 1 && next.users !== '1')
    return toast('ده آخر مدير — لازم تفضل صلاحية «إدارة المستخدمين» مقفولة عليه', 'bad');
  PERM_LABELS.forEach(function(x){ u[x[0]] = next[x[0]] === '1' ? '1' : '0'; });
  /* المفاتيح القديمة تتزامن مع الجديدة — مفيش صلاحية تفضل شغالة من مسار قديم */
  syncLegacyPerms(u);
  var allOn = PERM_LABELS.every(function(x){ return String(u[x[0]]) === '1'; });
  u.admin = allOn ? '1' : '0';
  save(); closeModal(); render();
  toast('تم حفظ الصلاحيات — بتسري على «' + (u.name || '') + '» فورًا', 'ok');
};

/* ---------- طابعة غير موصولة: أزرار الرسالة ---------- */
ACT.prPrintLater = function(){
  var it = window.__pendingPrint;
  if (it && typeof queuePendingPrint === 'function') queuePendingPrint(it.printer, it.html);
  window.__pendingPrint = null;
  closeModal();
  toast('الفاتورة اتحفظت للطباعة — هتطبع أول ما الطابعة تتوصل', 'ok');
};
ACT.prChooseOther = function(){
  closeModal();
  go('appearance');
  toast('اختار طابعة الفواتير من قايمة الطابعات', 'ok');
};

/* ---------- ضبط الفاتورة ---------- */
function ad0(){ var r = T('app_data'); if (!r.length) r.push(row('app_data', { id: '1' })); return r[0]; }
var INV_POLICY_DEF = 'لا تُستبدل إلا بحالتها وخلال 14 يوم من تاريخ الفاتورة';
var INV_THANKS_DEF = 'شكرًا لزيارتكم';
/* ضبط الفاتورة للمدير ولحساب المطور فقط — منع في الكود مش إخفاء زرار */
function canInvoiceSettings(){
  if (typeof can === 'function' && (can('invoice_settings') || can('admin'))) return true;
  var u = S.user && String(S.user.username || '').toLowerCase();
  return u === 'gama' || u === 'developer' || u === 'dev';
}
function invField(label, key, val, opts){
  opts = opts || {};
  var inp = opts.area
    ? '<textarea class="inp" rows="2" data-act="invF" data-f="' + key + '">' + esc(val) + '</textarea>'
    : '<input class="inp" data-act="invF" data-f="' + key + '" value="' + esc(val) + '">';
  return '<div class="field"><label>' + label + '</label>' + inp + '</div>';
}
SCREENS.invset = function(){
  if (!canInvoiceSettings()) return '<div class="card">' + emptyBox('lock', 'ضبط الفاتورة متاح للمدير فقط') + '</div>';
  var info = shopInfo(), a = ad0(), L = labelLook();
  var paper = String(a.paper_size || '1');
  var lsz = String(info.logo_size || 'small');
  var h = pageHead('ضبط الفاتورة', 'اللي بتكتبه هنا هو اللي بيتطبع — المعاينة على اليمين بتتحدث مع كل حرف');
  h += '<div class="invset-grid">';
  h += '<div class="card invset-form"><div class="card-h"><h2>بيانات الفاتورة</h2></div>';
  h += invField('اسم المحل', 'name', info.name || '');
  h += invField('السلوجان / الوصف (سطر تحت الاسم)', 'slogan', info.slogan || '');
  h += '<div class="field"><label>اللوجو (صغير في الرأس)</label>' +
       '<div class="shoplogo-box"><div class="shoplogo-prev" id="shoplogo-prev">' +
         (validLogo(info.logo) ? '<img src="' + esc(info.logo) + '" alt="" id="shoplogo-img" onerror="this.style.display=\'none\';document.getElementById(\'shoplogo-prev\').classList.add(\'empty\')">' : '<span>لا يوجد لوجو</span>') +
       '</div><div class="shoplogo-acts">' +
         '<input type="file" id="shoplogo-file" accept="image/png,image/jpeg" style="display:none">' +
         '<button type="button" class="btn sm" data-act="shopLogoPick">اختيار صورة</button>' +
         '<button type="button" class="btn sm ghost" data-act="shopLogoClear">مسح اللوجو</button>' +
       '</div></div></div>';
  h += '<div class="field"><label>حجم اللوجو في الفاتورة</label><select class="inp" data-act="invLogoSize">' +
       '<option value="small"' + (lsz === 'small' ? ' selected' : '') + '>صغير</option>' +
       '<option value="medium"' + (lsz === 'medium' ? ' selected' : '') + '>متوسط</option></select></div>';
  h += invField('العنوان', 'address', info.address || '', { area: true });
  h += invField('التليفون', 'phone', info.phone || '');
  h += invField('سطر سياسة الاستبدال', 'policy', info.policy || INV_POLICY_DEF, { area: true });
  h += invField('سطر الترحيب / الشكر', 'thanks', info.thanks || INV_THANKS_DEF);
  h += '<div class="field"><label>مقاس الطباعة</label><select class="inp" data-act="invPaper">' +
       [['1', '80 مم (حراري)'], ['2', '58 مم (حراري صغير)'], ['3', 'A4']].map(function(o){
         return '<option value="' + o[0] + '"' + (paper === o[0] ? ' selected' : '') + '>' + o[1] + '</option>';
       }).join('') + '</select></div>';
  h += '<div class="grid2"><div class="field"><label>عرض ملصق الباركود (مم)</label><input class="inp" data-act="invsetField" data-k="lbl_w" value="' + L.w + '" inputmode="decimal"></div>' +
       '<div class="field"><label>ارتفاع ملصق الباركود (مم)</label><input class="inp" data-act="invsetField" data-k="lbl_h" value="' + L.h + '" inputmode="decimal"></div></div>';
  h += '<div class="btn-row" style="margin-top:10px"><button class="btn primary" data-act="invsetPreview">طباعة الفاتورة الأخيرة</button>' +
       '<button class="btn ghost" data-act="invResetText">استرجاع النصوص الافتراضية</button></div>';
  h += '</div>';
  h += '<div class="card invset-prev"><div class="card-h"><h2>معاينة حية</h2><div class="spacer"></div>' +
       '<span class="hint">' + (invPreviewInvoice() ? 'فاتورة ' + esc(invPreviewInvoice()) : 'أصنافك وتاريخ اليوم') + '</span></div>' +
       '<div class="inv-prev" id="inv-prev-live">' + invPrevBody() + '</div></div>';
  h += '</div>';
  return h;
};
function invPreviewInvoice(){
  var last = T('invs').slice().sort(function(a, b){ return String(b.invoice_date) > String(a.invoice_date) ? 1 : -1; })[0];
  return last ? String(last.invoice) : '';
}
function invPrevBody(){
  var inv = invPreviewInvoice();
  return inv ? receiptHTML(inv) : sampleReceiptHTML();
}
function invPrevRefresh(){
  var el = document.getElementById('inv-prev-live');
  if (el) el.innerHTML = invPrevBody();
}
function invTouch(){ try { if (typeof saveSoon === 'function') saveSoon(); else save(); } catch(e){} invPrevRefresh(); }
ACT.invF = function(d, el){
  if (!canInvoiceSettings()) return;
  var k = String(d.f || '');
  if (!k) return;
  shopInfo()[k] = String(el.value || '');
  invTouch();
};
ACT.invPaper = function(d, el){
  if (!canInvoiceSettings()) return;
  ad0().paper_size = el.value;
  invTouch();
};
ACT.invLogoSize = function(d, el){
  if (!canInvoiceSettings()) return;
  shopInfo().logo_size = el.value;
  invTouch();
};
ACT.invResetText = function(){
  if (!canInvoiceSettings()) return;
  var info = shopInfo();
  info.policy = INV_POLICY_DEF; info.thanks = INV_THANKS_DEF;
  invTouch(); render(); toast('رجع النص الافتراضي', 'ok');
};
ACT.invsetField = function(d, el){
  var a = ad0();
  if (d.k === 'paper_size') a.paper_size = el.value;
  if (d.k === 'lbl_w'){ labelLook().w = n(el.value) || 37; }
  if (d.k === 'lbl_h'){ labelLook().h = n(el.value) || 25; }
  save();
};
ACT.invsetPreview = function(){
  var inv = invPreviewInvoice();
  printHTML(inv ? receiptHTML(inv) : sampleReceiptHTML());
};
/* معاينة من غير فواتير: أصناف حقيقية وتاريخ اليوم */
function sampleReceiptHTML(){
  var items = (T('item') || []).slice(0, 3);
  if (!items.length) items = [{ name: 'صنف', code: '1001', itemSellPrice: '100', itemCost: '60' }];
  var lines = items.map(function(it, i){
    return { item_id: it.id, item_name: it.name, count: String(i + 1), price: String(it.itemSellPrice || 0),
             total: String(round2(n(it.itemSellPrice) * (i + 1))), discount: '0' };
  });
  var total = lines.reduce(function(a, l){ return a + n(l.total); }, 0);
  var head = { invoice: 'معاينة', invoice_date: nowISO(), total: String(total), discount: '0',
               method: 'cash', user: currentUserName(), customer: '' };
  return receiptHTML('معاينة', { head: head, lines: lines });
}

/* ---------- البريد الإلكتروني ---------- */
function mailCfg(){ var a = ad0(); if (!a.mail) a.mail = { on: '0', host: '', port: '587', user: '', from: '' }; return a.mail; }
SCREENS.mailset = function(){
  var m = mailCfg(), info = shopInfo();
  var h = pageHead('البريد الإلكتروني', 'إعدادات إرسال الفواتير والتقارير بالبريد');
  h += '<div class="card">' +
    '<div class="note info">الإرسال الفعلي يعمل من نسخة ويندوز (يستخدم اتصال الجهاز). هنا تُضبط البيانات ويُتحقق منها.</div>' +
    '<div class="field"><label><input type="checkbox" data-act="mailField" data-k="on"' + (String(m.on) === '1' ? ' checked' : '') + '> تفعيل إرسال البريد</label></div>' +
    '<div class="grid2">' +
      '<div class="field"><label>سيرفر SMTP</label><input class="inp" data-act="mailField" data-k="host" value="' + esc(m.host || '') + '" placeholder="smtp.gmail.com"></div>' +
      '<div class="field"><label>المنفذ</label><input class="inp" data-act="mailField" data-k="port" value="' + esc(m.port || '587') + '" inputmode="numeric"></div>' +
    '</div>' +
    '<div class="grid2" style="margin-top:8px">' +
      '<div class="field"><label>المستخدم (الإيميل)</label><input class="inp" data-act="mailField" data-k="user" value="' + esc(m.user || '') + '"></div>' +
      '<div class="field"><label>بريد المرسل</label><input class="inp" data-act="mailField" data-k="from" value="' + esc(m.from || info.mail || '') + '"></div>' +
    '</div>' +
    '<div class="field"><label>كلمة المرور / App password</label><input class="inp" type="password" data-act="mailField" data-k="pass" value="' + esc(m.pass || '') + '"></div>' +
    '<div class="btn-row" style="margin-top:10px"><button class="btn primary" data-act="mailSave">حفظ</button>' +
    '<button class="btn" data-act="mailTest">اختبار الإعدادات</button></div>' +
    '<div id="mail-msg" class="tsub" style="margin-top:8px"></div>' +
  '</div>';
  return h;
};
ACT.mailField = function(d, el){
  var m = mailCfg();
  m[d.k] = (el.type === 'checkbox') ? (el.checked ? '1' : '0') : el.value;
  save();
};
ACT.mailSave = function(){
  var m = mailCfg();
  if (String(m.on) === '1' && (!m.host || !m.user)) return toast('اكمل السيرفر والمستخدم الأول', 'warn');
  save(); toast('تم حفظ إعدادات البريد', 'ok');
};
ACT.mailTest = function(){
  var m = mailCfg(), box = document.getElementById('mail-msg');
  if (!m.host || !m.user){ if (box) box.textContent = 'اكتب السيرفر والمستخدم الأول.'; return; }
  if (box) box.innerHTML = 'جارٍ اختبار الاتصال بـ <b>' + esc(m.host) + ':' + esc(m.port || '587') + '</b>…';
  setTimeout(function(){
    var el = document.getElementById('mail-msg');
    if (!el) return;
    el.innerHTML = 'الإعدادات متسجلة: <b>' + esc(m.host) + ':' + esc(m.port || '587') + '</b> · ' + esc(m.user) +
      '<br><span class="tsub">الإرسال الفعلي يُتحقَّق منه من نسخة ويندوز (اتصال SMTP من الجهاز).</span>';
  }, 500);
};


/* ---------- صفحة المطوّر (محمية بباسوورد ومخفية) ---------- */
ROUTES.dev = { title: 'صفحة المطوّر', ico: 'lock', perm: null };

function devCfg(){ var a = ad0(); if (!a.dev) a.dev = { hash: '', unlocked: false }; return a.dev; }
function sha256hex(str){
  if (window.crypto && crypto.subtle && crypto.subtle.digest){
    return crypto.subtle.digest('SHA-256', new TextEncoder().encode(str)).then(function(buf){
      return Array.from(new Uint8Array(buf)).map(function(b){ return b.toString(16).padStart(2, '0'); }).join('');
    });
  }
  var h = 0;
  for (var i = 0; i < str.length; i++){ h = ((h << 5) - h) + str.charCodeAt(i); h |= 0; }
  return Promise.resolve('weak' + (h >>> 0).toString(16));
}
function devClientsRefresh(){
  if (typeof SRV === 'undefined' || !SRV.on) return;
  fetch('/api/status', { cache: 'no-store' }).then(function(r){ return r.json(); }).then(function(j){
    var el = document.getElementById('dev-clients');
    if (el) el.textContent = (j.clients || 0) + ' جهاز · نسخة البيانات ' + (j.version || 0) + ' · آخر حفظ ' + String(j.saved_at || '—').slice(0, 16);
  }).catch(function(){});
}
SCREENS.dev = function(){
  var c = devCfg(), info = shopInfo(), d = devInfo();
  /* 2.1.70: صفحة المطور لحساب gama بس — وأي حد تاني بيتقفل عليه */
  if (typeof isDevUser === 'function' && !isDevUser()) return emptyBox('🔒', 'الصفحة دي لحساب المطور بس');
  if (typeof isDevUser === 'function' && isDevUser()){ if (!c.hash) c.hash = 'gama-account'; c.unlocked = true; }
  var h = pageHead('صفحة المطوّر', 'خاصة بـ GAMA SOLUTIONS — غير ظاهرة لأي مستخدم');
  if (!c.hash){
    h += '<div class="card"><div class="note warn"><b>هذه الصفحة مخصصة للمطوّر فقط.</b><br>' +
      'أول مرة: حدّد باسوورد المطوّر (تُخزَّن مشفّرة SHA-256 ولا يمكن لأحد الاطلاع عليها).<br>' +
      'محدش غيرك المفروض يفتحها — ولا صاحب المحل ولا الكاشير. متشاركهاش مع حد.</div>' +
      '<div class="field"><label>كلمة السر الجديدة</label><input class="inp" type="password" id="dev-p1"></div>' +
      '<div class="field"><label>تأكيد كلمة السر</label><input class="inp" type="password" id="dev-p2"></div>' +
      '<div class="btn-row" style="margin-top:10px"><button class="btn primary" data-act="devSetPass">حفظ كلمة السر</button></div></div>';
    return h;
  }
  if (!c.unlocked){
    h += '<div class="card"><div class="field"><label>كلمة سر المطوّر</label><input class="inp" type="password" id="dev-pass"></div>' +
      '<div class="btn-row" style="margin-top:10px"><button class="btn primary" data-act="devLogin">دخول</button></div>' +
      '<div id="dev-msg" class="tsub" style="margin-top:8px"></div></div>';
    return h;
  }
  h += '<div class="card"><div class="card-h"><h2>الهوية والفوتر</h2></div>' +
    '<div class="grid2">' +
      '<div class="field"><label>اسم المطوّر</label><input class="inp" id="dev-name" value="' + esc(d.name) + '"></div>' +
      '<div class="field"><label>النص/الصيغة</label><input class="inp" id="dev-tag" value="' + esc(d.tag) + '"></div>' +
    '</div>' +
    '<div class="grid2" style="margin-top:8px">' +
      '<div class="field"><label>رقم التليفون</label><input class="inp" id="dev-phone" dir="ltr" value="' + esc(d.phone) + '"></div>' +
      '<div class="field"><label>إظهار الفوتر</label><select class="inp" id="dev-show"><option value="1"' + (d.show ? ' selected' : '') + '>ظاهر</option><option value="0"' + (d.show ? '' : ' selected') + '>مخفي</option></select></div>' +
    '</div>' +
    '<div class="field"><label>لوجو المطوّر (رابط أو ارفع صورة)</label>' +
      '<input class="inp" id="dev-logo" value="' + esc(String(d.logo).indexOf('data:') === 0 ? '' : d.logo) + '" placeholder="فارغ = الشعار الافتراضي · أو ضع رابطًا · أو ارفع صورة">' +
      '<input type="file" id="dev-logofile" accept="image/*" class="inp" style="margin-top:6px"></div>' +
    '<div class="devprev" id="dev-prev">' + devSigHTML('p') + '</div>' +
    '<div class="btn-row" style="margin-top:10px"><button class="btn primary" data-act="devSaveFooter">حفظ الفوتر واللوجو</button></div></div>';

  var rows = T('permissions'), tot = Object.keys(T('item')).length;
  h += '<div class="card"><div class="card-h"><h2>التشخيص</h2></div>' +
    '<div class="list-row"><div class="g"><b>النسخة</b><span>' + VERSION + ' — ' + fmtDate(BUILD_DATE) + '</span></div></div>' +
    '<div class="list-row"><div class="g"><b>إصدار البرنامج</b><span>' + VERSION + ' — ' + fmtDate(BUILD_DATE) + '</span></div></div>' +
    '<div class="list-row"><div class="g"><b>التخزين</b><span>' + (S.storage === 'idb' ? 'IndexedDB' : S.storage === 'ls' ? 'localStorage' : 'ذاكرة') + '</span></div></div>' +
    '<div class="list-row"><div class="g"><b>الجداول</b><span>' + Object.keys(cur().tables).length + ' جدول · ' + Object.keys(cur().tables).reduce(function(a, k){ return a + (cur().tables[k] || []).length; }, 0) + ' صف</span></div></div>' +
    '<div class="list-row"><div class="g"><b>المستخدمين</b><span>' + rows.length + '</span></div></div>' +
    '<div class="btn-row" style="margin-top:10px">' +
      '<button class="btn primary" data-act="appUpdate">تحديث البرنامج</button>' +
      '<button class="btn" data-act="importSql">استيراد ملف SQL / SQLite</button>' +
      '<button class="btn" data-act="restoreBackup">الرجوع لنسخة احتياطية</button>' +
      '<button class="btn" data-act="exportSql">تصدير نسخة كاملة</button>' +
      '<button class="btn" data-act="mirrorExport">تصدير ملف SQLite (.db)</button>' +
    '</div>' +
    '<div class="btn-row" style="margin-top:8px">' +
      '<button class="btn primary" data-act="backupEnc">نسخة احتياطية مشفّرة</button>' +
      '<button class="btn" data-act="backupRestoreEnc">استعادة نسخة مشفّرة</button>' +
    '</div>' +
    '<div class="card-h" style="margin-top:12px"><h2>الأجهزة المتصلة</h2></div>' +
    '<div class="list-row"><div class="g"><b>وضع التشغيل</b><span>' + (typeof SRV !== 'undefined' && SRV.on ? 'سيرفر — البيانات على جهاز الكاشير' : 'جهاز واحد') + '</span></div></div>' +
    '<div class="list-row"><div class="g"><b>الأجهزة دلوقتي</b><span id="dev-clients">' + (typeof SRV !== 'undefined' && SRV.on ? 'بيقرأ…' : '—') + '</span></div></div>' +
    '<div class="list-row"><div class="g"><b>النسخ التلقائي</b><span>' +
      (S.ui.bkLast ? 'آخر نسخة: ' + String(S.ui.bkLast).slice(0, 16).replace('T', ' ') : 'لم تُنشأ نسخة بعد') +
      ' · كل ' + autobkInfo().every + ' ساعة' +
      (S.ui.bkVerifyOk === true ? ' · اختبار الاستعادة: ناجح (' + fmt(S.ui.bkVerifyRows || 0) + ' صف)' : (S.ui.bkVerifyOk === false ? ' · اختبار الاستعادة: فشل' : '')) +
      '</span></div></div>' +
    '<div class="btn-row" style="margin-top:8px"><button class="btn" data-act="bkNow">نسخة احتياطية الآن</button>' +
      '<button class="btn" data-act="bkVerify">اختبار استعادة</button></div>' +
    '<div class="note info" style="margin-top:10px;line-height:1.6">' +
      '<b>تحديث من ملف:</b> نزّل ملف التثبيت <b>Shop-Setup-x.y.z.exe</b> من صفحة الإصدارات بالمتصفح، ثم اختره من هنا. ' +
      'هذا هو المسار المضمون — التنزيل من داخل البرنامج قد يتوقف عند 0% على بعض الأجهزة.' +
    '</div></div>';

  h += '<div class="card"><div class="card-h"><h2>أمان</h2></div>' +
    '<div class="btn-row"><button class="btn" data-act="devLock">قفل الصفحة</button>' +
    '<button class="btn danger" data-act="devChangePass">تغيير كلمة سر صفحة المطور</button>' +
    '<button class="btn" data-act="recoverPass">استرجاع حساب بكود الاسترجاع</button></div>' +
    '<div class="note info" style="margin-top:8px">الاسترجاع بقى من هنا بس — شاشة الدخول مابقاش فيها أي حاجة ليه.</div></div>';

  /* 2.1.72: كلمة سر حساب gama نفسه — هي اللي بتفتح البرنامج على كل الأجهزة ونسخة السيرفر */
  var gamaRow = (T('signup') || []).filter(function(x){ return String(x.user_name || '').toLowerCase() === 'gama'; })[0];
  h += '<div class="card"><div class="card-h"><h2>كلمة سر حساب gama</h2></div>' +
    '<div class="note info">دي كلمة السر اللي بتفتح البرنامج نفسه (ومعاها كل أجهزة نسخة السيرفر) — مش كلمة سر صفحة المطور.</div>' +
    (gamaRow ? ('<div class="field"><label>كلمة السر الجديدة</label><input class="inp" type="password" id="gama-p1"></div>' +
      '<div class="field"><label>تأكيد كلمة السر</label><input class="inp" type="password" id="gama-p2"></div>' +
      '<div class="btn-row" style="margin-top:10px"><button class="btn primary" data-act="gamaSetPass">حفظ كلمة سر gama</button></div>')
      : '<div class="note warn">حساب gama مش موجود في النسخة دي.</div>') +
    '</div>';
  try { setTimeout(devClientsRefresh, 80); } catch(e){}
  return h;
};
ACT.devSetPass = function(){
  var p1 = (document.getElementById('dev-p1').value || ''), p2 = (document.getElementById('dev-p2').value || '');
  if (p1.length < 4) return toast('كلمة السر قصيرة (4 حروف على الأقل)', 'warn');
  if (p1 !== p2) return toast('كلمتا السر غير متطابقتين', 'warn');
  sha256hex(p1).then(function(hash){
    var c = devCfg(); c.hash = hash; c.unlocked = true; save(); render(); toast('تم تعيين كلمة سر المطوّر', 'ok');
  });
};
ACT.devLogin = function(){
  var p = (document.getElementById('dev-pass').value || '');
  sha256hex(p).then(function(hash){
    var c = devCfg();
    if (hash === c.hash){ c.unlocked = true; save(); render(); toast('أهلًا يا مطوّر', 'ok'); }
    else { var m = document.getElementById('dev-msg'); if (m) m.textContent = 'كلمة السر غلط'; }
  });
};
ACT.devLock = function(){ devCfg().unlocked = false; save(); render(); toast('تم إغلاق الصفحة', 'ok'); };
ACT.devChangePass = function(){
  devCfg().hash = ''; devCfg().unlocked = false; save(); render(); toast('حدّد كلمة سر جديدة', 'ok');
};
ACT.devSaveFooter = function(){
  var r = T('info')[0] || {};
  if (!phoneOK(document.getElementById('dev-phone').value)) return toast(PHONE_MSG, 'bad');
  r.dev_name = document.getElementById('dev-name').value.trim();
  r.dev_tag = document.getElementById('dev-tag').value.trim();
  r.dev_phone = normPhone(document.getElementById('dev-phone').value);
  r.dev_show = document.getElementById('dev-show').value;
  r.dev_logo = document.getElementById('dev-logo').value.trim() || DEV_LOGO_DEFAULT;
  save(); render(); toast('تم حفظ الفوتر والشعار', 'ok');
};
(function(){
  document.addEventListener('change', function(e){
    if (e.target && e.target.id === 'dev-logofile' && e.target.files && e.target.files[0]){
      var f = e.target.files[0], fr = new FileReader();
      fr.onload = function(){
        var r = T('info')[0] || {};
        r.dev_logo = String(fr.result);
        save(); render(); toast('تم تغيير الشعار', 'ok');
      };
      fr.readAsDataURL(f);
    }
  });
})();

/* ---------- نسخة مشفّرة + استعادة ---------- */
function askPass(title, msg, cb){
  openModal({
    title: title,
    body: '<div class="tsub" style="margin-bottom:10px;line-height:1.6">' + msg + '</div>' +
      '<div class="field"><label>كلمة السر</label><input class="inp" id="bk-pass" type="password" data-autofocus></div>',
    actions: '<button class="btn" data-act="modalClose">إلغاء</button>' +
      '<button class="btn primary" data-act="bkPassOk">متابعة</button>'
  });
  ACT.bkPassOk = function(){
    var v = (document.getElementById('bk-pass') || {}).value || '';
    if (String(v).length < 4) return toast('كلمة السر قصيرة (٤ حروف على الأقل)', 'bad');
    closeModal();
    cb(String(v));
  };
}
ACT.backupEnc = function(){
  var d = cur();
  askPass('نسخة احتياطية مشفّرة', 'اكتب كلمة سر للنسخة. بدونها لا توجد طريقة لفتح الملف — احفظها في مكان آمن.', function(pass){
    var payload = { app: 'awg-shop', version: VERSION, schema: SCHEMA_VERSION, name: d.name,
      tables: d.tables, schemas: d.schemas, saved_at: new Date().toISOString() };
    backupEncrypt(payload, pass).then(function(txt){
      var blob = new Blob([txt], { type: 'application/json' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url; a.download = 'نسخة-' + d.name + '-' + nowISO() + '.enc.json';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function(){ URL.revokeObjectURL(url); }, 4000);
      auditAdd('نسخة احتياطية مشفّرة', 'backup', d.name, '', fmt(Object.keys(d.tables).length) + ' جدول', '');
      save();
      toast('تم إنشاء النسخة المشفّرة (' + Math.round(txt.length / 1024) + ' كيلو)', 'ok');
    }).catch(function(e){ toast('تعذّر إنشاء النسخة: ' + e.message, 'bad'); });
  });
};
ACT.backupRestoreEnc = function(){
  var inp = document.createElement('input');
  inp.type = 'file'; inp.accept = '.json,application/json';
  inp.onchange = function(){
    var f = inp.files && inp.files[0];
    if (!f) return;
    var rd = new FileReader();
    rd.onload = function(){
      askPass('استعادة نسخة مشفّرة', 'اكتب كلمة سر النسخة المراد استعادتها.', function(pass){
        backupDecrypt(String(rd.result), pass).then(function(obj){
          var d = cur();
          var __cfgSnap = bkCfgSnapshot();
          var before = JSON.stringify({ tables: d.tables, schemas: d.schemas });
          if (_idb) idbPut('prerestore', before).catch(function(){});
          d.tables = obj.tables || {};
          if (typeof integrityRefresh === 'function') integrityRefresh('استعادة ملف');
          d.schemas = obj.schemas || d.schemas;
          d.schema = parseInt(obj.schema || SCHEMA_VERSION, 10) || SCHEMA_VERSION;
          var chk = selfCheck();
          if (chk.diffs > 0){
            var b = JSON.parse(before);
            d.tables = b.tables; d.schemas = b.schemas;
            toast('أُلغيت الاستعادة — نتيجة الفحص الذاتي: ' + chk.diffs + ' فرق', 'bad');
            return;
          }
          bkCfgReapply(__cfgSnap);
          auditAdd('استعادة نسخة مشفّرة', 'backup', d.name, '', fmt(chk.rows) + ' صف · صفر فروق', '');
          save(); render();
          toast('تمت الاستعادة · ' + fmt(chk.rows) + ' صف · صفر فروق', 'ok');
        }).catch(function(e){ toast('فشلت الاستعادة: ' + e.message, 'bad'); });
      });
    };
    rd.readAsText(f);
  };
  inp.click();
};

/* ---------- مرآة SQLite ---------- */
ACT.mirrorExport = function(){
  var d = cur();
  var t0 = Date.now();
  var bytes;
  try { bytes = sqliteBuild(d.tables, d.schemas); }
  catch(e){ return toast('تعذّر إنشاء ملف SQLite: ' + e.message, 'bad'); }
  var ms = Date.now() - t0;
  var counts = {};
  Object.keys(d.tables).forEach(function(k){ counts[k] = (d.tables[k] || []).length; });
  var rows = Object.keys(counts).reduce(function(a, k){ return a + counts[k]; }, 0);
  var blob = new Blob([bytes], { type: 'application/x-sqlite3' });
  var url = URL.createObjectURL(blob);
  var a = document.createElement('a');
  a.href = url; a.download = 'نسخة-البيانات-' + nowISO() + '.db';
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(function(){ URL.revokeObjectURL(url); }, 4000);
  /* تحقق داخلي: نقرأ الملف الذي أنشأناه ونقارن عدد الصفوف */
  var buf = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
  sqliteRead(buf).then(function(read){
    var bad = [];
    var got = read.tables || {};
    Object.keys(counts).forEach(function(t){
      var n2 = (got[t] || []).length;
      if (n2 !== counts[t]) bad.push(t + ': ' + counts[t] + ' → ' + n2);
    });
    auditAdd('تصدير ملف SQLite', 'backup', d.name, '', fmt(rows) + ' صف · ' + Object.keys(counts).length + ' جدول', '');
    save();
    openModal({
      title: 'تم تصدير ملف SQLite',
      body: '<div class="tsub" style="line-height:1.8">' +
        'الجداول: <b>' + Object.keys(counts).length + '</b> · الصفوف: <b>' + fmt(rows) + '</b><br>' +
        'حجم الملف: <b>' + fmt(Math.round(bytes.length / 1024)) + ' كيلو</b> · الزمن: <b>' + fmt(ms) + ' مللي</b><br>' +
        'تحقق داخلي: ' + (bad.length ? '<b style="color:#c62828">' + bad.length + ' جدول مختلف</b><br>' + esc(bad.slice(0, 5).join(' · ')) : '<b style="color:#0f766e">كل الجداول مطابقة</b>') +
        '</div>',
      actions: '<button class="btn primary" data-act="modalClose">تمام</button>'
    });
  }).catch(function(e){
    toast('تم إنشاء الملف، لكن فشل التحقق: ' + e.message, 'bad');
  });
};

/* ---------- نسخ احتياطي تلقائي ---------- */
var AUTOBK_KEY = 'autobk-key';
function autobkPassphrase(){
  return idbGet(AUTOBK_KEY).then(function(k){
    if (k) return k;
    var raw = crypto.getRandomValues(new Uint8Array(24));
    var v = b64enc(raw);
    return idbPut(AUTOBK_KEY, v).then(function(){ return v; });
  });
}
function autobkInfo(){
  if (!S.ui) S.ui = {};
  return { every: n(S.ui.bkEvery) || 24, last: S.ui.bkLast || '', fails: n(S.ui.bkFails) || 0 };
}
function autoBackupNow(manual){
  var d = cur();
  var payload = { app: 'awg-shop', version: VERSION, schema: SCHEMA_VERSION, name: d.name,
    tables: d.tables, schemas: d.schemas, saved_at: new Date().toISOString() };
  return autobkPassphrase().then(function(pass){
    return backupEncrypt(payload, pass);
  }).then(function(txt){
    var name = 'autobk-' + Date.now();
    return idbPut(name, txt).then(function(){
      S.ui.bkLast = new Date().toISOString();
      S.ui.bkFails = 0;
      return pruneAutoBackups().then(function(){
        save();
        if (manual) toast('تم إنشاء نسخة احتياطية (' + fmt(Math.round(txt.length / 1024)) + ' كيلو)', 'ok');
        return autoBackupVerify().then(function(v){ return { ok: true, bytes: txt.length, verify: v }; });
      });
    });
  }).catch(function(e){
    S.ui.bkFails = n(S.ui.bkFails) + 1;
    save();
    toast('فشلت النسخة الاحتياطية: ' + (e && e.message ? e.message : e) + ' — جرّب من صفحة مسؤول النظام', 'bad');
    return { ok: false, error: e && e.message };
  });
}
function autoBackupVerify(){
  /* اختبار استعادة دوري: نفكّ أحدث نسخة تلقائية ونشغّل الفحص الذاتي عليها */
  if (!_idb) return Promise.resolve(null);
  return idbKeys().then(function(keys){
    var bk = (keys || []).filter(function(k){ return /^autobk-\d+$/.test(String(k)); }).sort();
    if (!bk.length) return null;
    var newest = bk[bk.length - 1];
    return idbGet(newest).then(function(txt){
      return autobkPassphrase().then(function(pass){ return backupDecrypt(txt, pass); });
    }).then(function(obj){
      var keep = S.cur;
      S.dbs['__verify'] = { id: '__verify', name: 'تحقق', tables: obj.tables || {}, schemas: obj.schemas || {}, schema: obj.schema || SCHEMA_VERSION };
      S.cur = '__verify';
      var chk;
      try { chk = selfCheck(); } catch(e){ chk = { diffs: 999, rows: 0 }; }
      S.cur = keep;
      delete S.dbs['__verify'];
      S.ui.bkVerifiedAt = new Date().toISOString();
      S.ui.bkVerifyOk = chk.diffs === 0;
      S.ui.bkVerifyRows = chk.rows;
      save();
      if (!S.ui.bkVerifyOk) toast('اختبار الاستعادة فشل — النسخة التلقائية فيها ' + chk.diffs + ' فرق', 'bad');
      return { ok: S.ui.bkVerifyOk, diffs: chk.diffs, rows: chk.rows };
    });
  }).catch(function(e){
    S.ui.bkVerifyOk = false; save();
    toast('تعذّر اختبار الاستعادة: ' + (e && e.message ? e.message : e), 'bad');
    return { ok: false, error: e && e.message };
  });
}
function pruneAutoBackups(){
  if (!_idb) return Promise.resolve();
  return idbKeys().then(function(keys){
    var bk = (keys || []).filter(function(k){ return /^autobk-\d+$/.test(String(k)); }).sort();
    var drop = bk.slice(0, Math.max(0, bk.length - 7));
    return Promise.all(drop.map(function(k){ return idbDel(k).catch(function(){}); }));
  }).catch(function(){});
}
function autoBackupTick(){
  var inf = autobkInfo();
  if (!inf.last) return autoBackupNow(false);
  var age = (Date.now() - new Date(inf.last).getTime()) / 3600000;
  if (age >= inf.every) return autoBackupNow(false);
  return Promise.resolve({ ok: true, skipped: true });
}
function autoBackupStart(){
  setTimeout(function(){ autoBackupTick(); }, 8000);
  setInterval(function(){ autoBackupTick(); }, 30 * 60 * 1000);
}

ACT.bkNow = function(){ autoBackupNow(true).then(function(r){ render(); }); };
ACT.bkVerify = function(){
  autoBackupVerify().then(function(v){
    render();
    if (v && v.ok) toast('اختبار الاستعادة ناجح — ' + fmt(v.rows) + ' صف بصفر فروق', 'ok');
  });
};

/* ================= النسخ الاحتياطي على مسار خارجي ================= */
var BK_DIR_KEY = 'bkdir';          /* مسار النسخ (يُخزَّن في app_data) */
function bkCfg(){
  var a = ad0();
  return {
    dir: String(a.bk_dir || ''),
    keep: Math.min(50, Math.max(3, n(a.bk_keep) || 5)),
    lastLatest: String(a.bk_last_latest || ''),
    lastHourly: String(a.bk_last_hourly || ''),
    lastDay: String(a.bk_last_day || ''),
    lastErr: String(a.bk_last_err || ''),
    lastSize: n(a.bk_last_size) || 0,
    lastOkAt: String(a.bk_last_ok_at || '')
  };
}
function bkSet(patch){ var a = ad0(); for (var k in patch) a[k] = patch[k]; save(); }
/* 2.1.67: إعدادات النسخ الاحتياطي تفضل محفوظة بعد أي استعادة */
function bkCfgSnapshot(){ var c = bkCfg(); return { dir: c.dir, keep: c.keep, lastLatest: c.lastLatest, lastHourly: c.lastHourly, lastDay: c.lastDay }; }
function bkCfgReapply(snap){
  try {
    if (!snap) return;
    var row = (T('app_data') || [])[0];
    if (!row) return;
    row.bk_dir = snap.dir || '';
    row.bk_keep = String(snap.keep || 5);
    row.bk_last_latest = snap.lastLatest || '';
    row.bk_last_hourly = snap.lastHourly || '';
    row.bk_last_day = snap.lastDay || '';
  } catch(e){}
}

function bkHost(){
  try {
    if (window.chrome && window.chrome.webview && window.chrome.webview.hostObjects)
      return window.chrome.webview.hostObjects.shopHost;
  } catch(e){}
  /* نسخة Electron: نفس الواجهة على window.shopHost — نسخ فعلي بالمسار، من غير أي إذن متصفح */
  try {
    var h = window.shopHost;
    if (h && (h.WriteTextFile || h.PickFolder)) return h;
  } catch(e){}
  return null;
}
/* اختيار مجلد: الـhost أولًا، وبعده File System Access */
function bkPickFolder(){
  var host = bkHost();
  if (host && host.PickFolder){
    var start = bkCfg().dir || '';
    return Promise.resolve(host.PickFolder(start)).then(function(p){
      p = String(p || '');
      if (!p) return { ok: false, cancelled: true };
      return bkUseFolder(p);
    });
  }
  if (window.showDirectoryPicker){
    return window.showDirectoryPicker({ mode: 'readwrite' }).then(function(h){
      return idbPut(BK_DIR_KEY, h).then(function(){
        bkSet({ bk_dir: String(h.name || 'مجلد مختار') });
        return { ok: true, dir: String(h.name || '') };
      });
    }).catch(function(e){ return { ok: false, error: e && e.message }; });
  }
  return Promise.resolve({ ok: false, error: 'اختيار المجلد متاح داخل برنامج ويندوز فقط' });
}
function bkUseFolder(path){
  path = String(path || '').trim();
  if (!path) return Promise.resolve({ ok: false, error: 'مسار فاضي' });
  var lower = path.toLowerCase();
  return Promise.resolve(bkDataDir()).then(function(dataDir){
    dataDir = String(dataDir || '').toLowerCase();
    if (dataDir && lower.indexOf(dataDir) === 0) return { ok: false, error: 'ممنوع مسار جوه مجلد البرنامج — اختار مجلد تاني' };
    bkSet({ bk_dir: path, bk_last_err: '' });
    return { ok: true, dir: path };
  });
}
function bkDataDir(){
  var host = bkHost();
  if (!host || !host.GetDataDir) return Promise.resolve('');
  try { return Promise.resolve(host.GetDataDir()).then(function(x){ return String(x || ''); }).catch(function(){ return ''; }); }
  catch(e){ return Promise.resolve(''); }
}
/* أسماء الملفات */
function bkStamp(d){
  d = d || new Date();
  function p2(x){ return String(x).padStart(2, '0'); }
  return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()) + '-' + p2(d.getHours()) + p2(d.getMinutes());
}
function bkDay(d){ d = d || new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
function bkLatestName(){ return 'GAMA-SOLUTIONS-latest.sql'; }
function bkHourlyName(){ return 'GAMA-SOLUTIONS-' + bkStamp() + '.sql'; }
function bkDailyName(){ return 'GAMA-SOLUTIONS-daily-' + bkDay() + '.sql'; }
/* كتابة/قراءة الملفات */
function bkWrite(name, text){
  var host = bkHost(), cfg = bkCfg();
  if (!cfg.dir) return Promise.reject(new Error('مسار النسخ غير محدد'));
  var full = cfg.dir.replace(/[\\/]+$/, '') + '\\' + name;
  if (host && host.WriteTextFile){
    try {
      return Promise.resolve(host.WriteTextFile(full, text)).then(function(sz){
        return { path: full, size: n(sz) || text.length };
      });
    } catch(e){ return Promise.reject(new Error(String(e && e.message || e))); }
  }
  return idbGet(BK_DIR_KEY).then(function(h){
    if (!h) throw new Error('مجلد النسخ غير مربوط — اختار المجلد من الإعدادات');
    return h.getFileHandle(name, { create: true }).then(function(fh){
      return fh.createWritable();
    }).then(function(w){
      return w.write(new Blob([text], { type: 'text/plain' })).then(function(){ return w.close(); });
    }).then(function(){ return { path: name, size: text.length }; });
  });
}
function bkRead(name){
  var host = bkHost(), cfg = bkCfg();
  var full = cfg.dir.replace(/[\\/]+$/, '') + '\\' + name;
  if (host && host.ReadTextFile){
    try { return Promise.resolve(host.ReadTextFile(full)).then(function(x){ return String(x == null ? '' : x); }); }
    catch(e){ return Promise.reject(e); }
  }
  return idbGet(BK_DIR_KEY).then(function(h){
    if (!h) throw new Error('مجلد النسخ غير مربوط');
    return h.getFileHandle(name).then(function(fh){ return fh.getFile(); }).then(function(f){ return f.text(); });
  });
}
function bkList(){
  var host = bkHost(), cfg = bkCfg();
  if (host && host.ListFiles && cfg.dir){
    try {
      return Promise.resolve(host.ListFiles(cfg.dir)).then(function(raw){
        var arr = [];
        try { arr = JSON.parse(String(raw || '[]')); } catch(e){ arr = []; }
        return arr.map(function(x){ return { name: x.name, size: n(x.size), modified: x.modified || '' }; });
      }).catch(function(){ return []; });
    } catch(e){ return Promise.resolve([]); }
  }
  return idbGet(BK_DIR_KEY).then(function(h){
    if (!h) return [];
    var out = [];
    var it = h.values();
    function step(){
      return it.next().then(function(r){
        if (r.done) return out;
        if (r.value && r.value.kind === 'file' && /\.sql$/i.test(r.value.name)){
          return r.value.getFile().then(function(f){ out.push({ name: r.value.name, size: f.size, modified: new Date(f.lastModified).toISOString() }); return step(); });
        }
        return step();
      });
    }
    return step();
  }).catch(function(){ return []; });
}
function bkDelete(name){
  var host = bkHost(), cfg = bkCfg();
  var full = cfg.dir.replace(/[\\/]+$/, '') + '\\' + name;
  if (host && host.DeleteFile){
    try { return Promise.resolve(host.DeleteFile(full)).then(function(){ return true; }).catch(function(){ return false; }); }
    catch(e){ return Promise.resolve(false); }
  }
  return idbGet(BK_DIR_KEY).then(function(h){
    if (!h) return false;
    return h.removeEntry(name).then(function(){ return true; }).catch(function(){ return false; });
  });
}
/* التحقق: الملف يُقرأ ويحتوي فواتير وأصناف */
function bkVerifyText(txt){
  if (!txt || txt.length < 200) return { ok: false, why: 'الملف فاضي أو صغير' };
  if (txt.indexOf('awg-shop export') < 0 && txt.indexOf('INSERT INTO') < 0) return { ok: false, why: 'ليس ملف نسخة صالحًا' };
  var inv = (txt.match(/INSERT INTO `invs`/g) || []).length;
  var items = (txt.match(/INSERT INTO `item`/g) || []).length;
  if (!inv && !items) return { ok: false, why: 'مفيش فواتير ولا أصناف جوه الملف' };
  return { ok: true, invoices: inv, items: items };
}

function bkPrune(){
  var cfg = bkCfg();
  return bkList().then(function(files){
    /* نمسح ملفات النسخ بتاعتنا بس — أي ملف تاني في المجلد ما يتلمسش */
    var hourly = files.filter(function(f){ return /^(?:awg-|GAMA-SOLUTIONS-)\d{4}-\d{2}-\d{2}-\d{4}\.sql$/i.test(f.name); })
      .sort(function(a, b){ return a.name < b.name ? 1 : -1; });     /* الأحدث أولًا */
    var drop = hourly.slice(cfg.keep);
    return Promise.all(drop.map(function(f){ return bkDelete(f.name); })).then(function(){ return drop.length; });
  });
}
var _bkWriting = false;
function bkRun(kind){
  var cfg = bkCfg();
  if (!cfg.dir) return Promise.resolve({ ok: false, error: 'مسار النسخ غير محدد' });
  var text = buildSqlDump(cur());
  var name = kind === 'latest' ? bkLatestName() : (kind === 'daily' ? bkDailyName() : bkHourlyName());
  _bkWriting = true;
  return bkWrite(name, text).then(function(w){
    return bkRead(name).then(function(back){
      var v = bkVerifyText(back);
      if (!v.ok){
        return bkDelete(name).then(function(){
          bkSet({ bk_last_err: 'نسخة تالفة تم مسحها: ' + v.why });
          toast('نسخة احتياطية تالفة — تم مسحها', 'bad');
          return { ok: false, error: v.why };
        });
      }
      var now = new Date().toISOString(), patch = { bk_last_ok_at: now, bk_last_size: w.size, bk_last_err: '' };
      if (kind === 'latest') patch.bk_last_latest = now;
      if (kind === 'hourly') patch.bk_last_hourly = now;
      if (kind === 'daily') patch.bk_last_day = bkDay();
      bkSet(patch);
      return bkPrune().then(function(){ return { ok: true, name: name, size: w.size, verify: v }; });
    });
  }).catch(function(e){
    bkSet({ bk_last_err: String((e && e.message) || e) });
    return { ok: false, error: String((e && e.message) || e) };
  }).then(function(r){ _bkWriting = false; return r; }, function(e){ _bkWriting = false; throw e; });
}
/* بعد أي تغيير في البيانات: نكتب GAMA-SOLUTIONS-latest.sql (بتأخير بسيط، ما بيوقفش البيع) */
var _bkTimer = null, _bkBusy = false;
function bkAfterChange(){
  if (_bkWriting) return;
  if (!bkCfg().dir || _bkBusy) return;
  clearTimeout(_bkTimer);
  _bkTimer = setTimeout(function(){
    _bkBusy = true;
    bkRun('latest').then(function(r){ _bkBusy = false; }).catch(function(){ _bkBusy = false; });
  }, 2500);
}
function bkTick(){
  var cfg = bkCfg();
  if (!cfg.dir) return;
  var now = Date.now();
  if (!cfg.lastHourly || (now - new Date(cfg.lastHourly).getTime()) >= 3600000) bkRun('hourly');
  if (cfg.lastDay !== bkDay()) bkRun('daily');
}
function bkStart(){
  setTimeout(bkTick, 6000);
  setInterval(bkTick, 5 * 60 * 1000);
}
ACT.bkDirSave = function(){
  var el = document.getElementById('bk-dir');
  if (!el) return;
  bkUseFolder(el.value).then(function(r){ render(); toast(r.ok ? 'تم حفظ المسار' : r.error, r.ok ? 'ok' : 'bad'); });
};
ACT.bkKeepSave = function(){
  var el = document.getElementById('bk-keep');
  var v = Math.min(50, Math.max(3, n((el || {}).value) || 5));
  bkSet({ bk_keep: v }); render(); toast('عدد النسخ: ' + v, 'ok');
};
ACT.bkPick = function(){ bkPickFolder().then(function(r){ render(); if (r.ok) toast('مسار النسخ: ' + r.dir, 'ok'); else if (!r.cancelled) toast(r.error || 'تعذّر اختيار المجلد', 'bad'); }); };
ACT.bkSaveNow = function(){ bkRun('hourly').then(function(r){ render(); toast(r.ok ? 'تم حفظ نسخة (' + Math.round(r.size / 1024) + ' كيلو · ' + r.verify.invoices + ' فاتورة · ' + r.verify.items + ' صنف)' : 'فشلت النسخة: ' + r.error, r.ok ? 'ok' : 'bad'); }); };
ACT.bkOpen = function(){
  var host = bkHost(), dir = bkCfg().dir;
  if (!dir) return toast('اختار مسار النسخ الأول', 'warn');
  if (host && host.OpenFolder){ try { Promise.resolve(host.OpenFolder(dir)); return; } catch(e){} }
  toast('فتح المجلد متاح داخل برنامج ويندوز', 'warn');
};
ACT.bkRestore = function(){
  if (typeof need === 'function' && !need('restoreBk','استرجاع نسخة احتياطية')) return;
  bkList().then(function(files){
    var list = files.filter(function(f){ return /\.sql$/i.test(f.name); })
      .sort(function(a, b){ return a.name < b.name ? 1 : -1; });
    if (!list.length) return toast('لا توجد نسخ في المجلد', 'warn');
    var rows = list.slice(0, 40).map(function(f, i){
      return '<tr><td><b>' + esc(f.name) + '</b></td><td class="num">' + fmt(Math.round(f.size / 1024)) + ' كيلو</td>' +
        '<td class="num">' + esc(String(f.modified || '').slice(0, 16).replace('T', ' ')) + '</td>' +
        '<td class="c"><button class="btn sm danger" data-act="bkRestoreGo" data-name="' + esc(f.name) + '">استرجاع</button></td></tr>';
    }).join('');
    openModal({
      title: 'استرجاع من نسخة احتياطية',
      body: '<div class="note warn">الاسترجاع يستبدل البيانات الحالية. ستُؤخذ نسخة أمان من الوضع الحالي أولًا.</div>' +
        '<div class="tbl-wrap" style="max-height:320px;overflow:auto"><table><thead><tr><th>الملف</th><th>الحجم</th><th>التاريخ</th><th></th></tr></thead><tbody>' + rows + '</tbody></table></div>',
      actions: '<button class="btn" data-act="modalClose">إلغاء</button>'
    });
  });
};
ACT.bkRestoreGo = function(d){
  var name = d.name;
  confirmBox('تأكيد الاسترجاع', 'سيتم استرجاع <b>' + esc(name) + '</b> واستبدال البيانات الحالية. متأكد؟', 'استرجاع', function(){
    var safety = 'GAMA-SOLUTIONS-before-restore-' + bkStamp() + '.sql';
    bkWrite(safety, buildSqlDump(cur())).then(function(){
      return bkRead(name);
    }).then(function(txt){
      var v = bkVerifyText(txt);
      if (!v.ok) throw new Error('النسخة غير صالحة: ' + v.why);
      var parsed = parseDump(txt);
      var d = cur();
      var __cfgSnap2 = bkCfgSnapshot();
      d.tables = parsed.tables;
      bkCfgReapply(__cfgSnap2);
      if (typeof integrityRefresh === 'function') integrityRefresh('استرجاع نسخة');
      d.schemas = parsed.schemas || d.schemas;
      d.demo = false;
      save(); closeModal(); render();
      toast('تم الاسترجاع من ' + name + ' — نسخة الأمان: ' + safety, 'ok');
    }).catch(function(e){ toast('فشل الاسترجاع: ' + ((e && e.message) || e), 'bad'); });
  }, true);
};


/* 2.1.70: فتح صفحة المطور (gama بس) */
ACT.devOpen = function(){
  if (typeof isDevUser !== 'function' || !isDevUser()) return toast('الصفحة دي لحساب المطور بس', 'bad');
  auditAdd('فتح صفحة المطور', 'dev', 'gama', VERSION, '', '');
  go('dev');
};


/* 2.1.72: تغيير كلمة سر حساب gama من صفحة المطور — بتتحفظ في صف المستخدم نفسه
   فالنسخة المحلية ونسخة السيرفر الاتنين بيقبلوا الجديدة على طول. */
ACT.gamaSetPass = function(){
  if (typeof isDevUser === 'function' && !isDevUser()) return toast('الصفحة دي لحساب المطور بس', 'bad');
  var p1 = (document.getElementById('gama-p1') || {}).value || '';
  var p2 = (document.getElementById('gama-p2') || {}).value || '';
  if (p1.length < 4) return toast('كلمة السر قصيرة — 4 حروف/أرقام على الأقل', 'bad');
  if (p1 !== p2) return toast('التأكيد مش مطابق لكلمة السر', 'bad');
  var row = (T('signup') || []).filter(function(x){ return String(x.user_name || '').toLowerCase() === 'gama'; })[0];
  if (!row) return toast('حساب gama مش موجود في النسخة دي', 'bad');
  pwMake(p1).then(function(h){
    row.user_password = h;
    row.fail_count = '0'; row.lock_until = '0';
    /* 2.1.73: العلم لازم يتصفّر هنا كمان — كان بيفضل 1 فالتنبيه يفضل يظهر بعد التغيير */
    try { var ad = (T('app_data') || [])[0]; if (ad) ad.gama_default_pw = '0'; } catch(e){}
    /* 2.1.76: في وضع السيرفر بنكتبها في الحالة المركزية ونتأكد إنها اتخزنت */
    savePasswordHash(row.user_name, h, p1).then(function(res){
      if (res && res.ok === false) return toast('تعذّر حفظ كلمة السر على السيرفر: ' + res.error, 'bad');
      if (!res.self) save();
      render();
      toast('اتحفظت كلمة سر gama — هتشتغل على كل الأجهزة', 'ok');
    });
  });
};
