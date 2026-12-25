/* ============================================================
   واجهة Awg — نفس تبويبات وشكل برنامج المحل الأصلي
   ============================================================ */
ROUTES.pos.title = 'الرئيسية';
ROUTES.items.title = 'الأصناف';
ROUTES.expenses.title = 'مصروفات';
ROUTES.stock.title = 'المخازن';
ROUTES.invoices.title = 'الفواتير';
ROUTES.stats.title = 'تقارير';
ROUTES.customers.title = 'حسابات';
ROUTES.held.title = 'فواتير معلقة';
ROUTES.daily = { title: 'الحركة اليومية', ico: 'receipt', perm: 's_daily' };
ROUTES.withdrawn = { title: 'مسؤول النظام', ico: 'gear', perm: 's_withdrawn' };
ROUTES.selfcheck = { title: 'الفحص الذاتي', ico: 'check', perm: 'admin' };
ROUTES.auditlog = { title: 'سجل التدقيق', ico: 'lock', perm: 'admin' };
ROUTES.dups = { title: 'تقرير التكرارات', ico: 'tag', perm: 'admin' };
ROUTES.alerts = { title: 'التنبيهات', ico: 'inbox', perm: 'home' };

/* ترتيب التبويبات: مصدر واحد. AWG_TABS_REVERSED=true تعني أن الرئيسية في أقصى اليسار،
   وfalse تعني أنها في أقصى اليمين — يُغيَّر بسطر واحد عند تأكيد محمد. */
var AWG_TABS_REVERSED = false;
var AWG_TABS = ['pos','items','returns','expenses','daily','stock','invoices','stats','customers','held','withdrawn'];

/* printOn: بقت دايماً true — شريط «الطباعة مفعلة» اتشال لأنه كان بيوهم بحالة مش حقيقية */
function printOn(){ return true; }
function autoPrintOn(){
  if (!S.ui) S.ui = {};
  if (S.ui.autoPrint === undefined) S.ui.autoPrint = false;
  return !!S.ui.autoPrint;
}
function setAutoPrint(v){ S.ui.autoPrint = !!v; save(); applyLook && applyLook(); }
ACT.lookPrReceipt = function(d, el){ var a=(typeof ad0==='function')?ad0():appData(); a.pr_receipt = el.value; save(); toast(el.value ? 'طابعة الفواتير: ' + el.value : 'طابعة الفواتير: الافتراضية', 'ok'); };
ACT.lookPrLabel = function(d, el){ var a=(typeof ad0==='function')?ad0():appData(); a.pr_label = el.value; save(); toast(el.value ? 'طابعة الملصقات: ' + el.value : 'طابعة الملصقات: الافتراضية', 'ok'); };
ACT.lookAutoPrint = function(d, el){ setAutoPrint(el.checked); toast(el.checked ? 'الطباعة التلقائية مفعّلة' : 'الطباعة التلقائية مقفولة', 'ok'); };
/* مفيش مفتاح تفعيل طباعة — الطباعة بتتنفذ على طول */
function setPrintOn(){ }
/* سطر رفيع في شاشة البيع: اسم طابعة الفواتير الحقيقي — أو «مفيش طابعة متاحة» */
function receiptPrinterLine(){
  var name = '';
  try { name = String((typeof printCfg === 'function' ? printCfg().receipt : '') || (typeof defaultPrinterName === 'function' ? defaultPrinterName() : '') || ''); } catch(e){}
  if (!name) return '<span class="nopr">مفيش طابعة متاحة</span>';
  return 'الطباعة على <b>' + esc(name) + '</b>';
}
function awgState(){
  if (!S.awg) S.awg = { cust: '', pay: 'cash', method: 'cash', q: '', sort: 'sold', sel: -1, paid: 0 };
  if (!S.awg.method) S.awg.method = 'cash';
  return S.awg;
}

var AWG_MENUS = {
  items: [
    { t: 'إضافة صنف', ico: 'plus' },
    { t: 'إضافة كمية', ico: 'plus' },
    { t: 'إضافة من إكسل', ico: 'save' },
    { sep: true },
    { t: 'أصناف انتهت / قاربت', ico: 'tag' },
    { t: 'حركة صنف', ico: 'chart' },
    { sep: true },
    { t: 'تعديل الصنف', ico: 'gear' }
  ],
  withdrawn: [
    { t: 'التنبيهات', ico: 'inbox' },
    { t: 'تقرير التكرارات', ico: 'tag' },
    { t: 'الفحص الذاتي', ico: 'check' },
    { t: 'سجل التدقيق', ico: 'lock' },
    { t: 'إعدادات الشكل', ico: 'gear' },
    { t: 'المستخدمين', ico: 'users' },
    { t: 'ضبط الفاتورة', ico: 'key' },
    { t: 'نسخة إحتياطية', ico: 'save' },
    { t: 'بريد إلكتروني', ico: 'mail' },
    { t: 'سجل المحذوف', ico: 'trash' }
  ],
  held: [
    { t: 'عرض الفواتير المعلقة', ico: 'arrow' }
  ],
  customers: [
    { t: 'التجار والموردين', ico: 'users', kids: [
      { t: 'إضافة تاجر', ico: 'plus' },
      { t: 'سداد دفعة', ico: 'wallet' }
    ] },
    { sep: true },
    { t: 'ادارة العملاء', ico: 'users', kids: [
      { t: 'اضافة عميل', ico: 'plus' },
      { t: 'اضافة رصيد', ico: 'wallet' }
    ] }
  ],
  stats: [
    { t: 'أداء فترة زمنية', ico: 'chart' }
  ],
  invoices: [
    { t: 'انشاء فاتورة', ico: 'plus', go: 'pos', kids: [
      { t: 'فاتورة بيع', ico: 'invoice', go: 'pos' },
      { t: 'فاتورة مشتريات', ico: 'invoice', go: 'purchases' },
      { t: 'فاتورة مرتجعات', ico: 'return', go: 'returns' }
    ] },
    { sep: true },
    { t: 'فواتير البيع', ico: 'invoice' },
    { t: 'مرتجع شراء', ico: 'return' },
    { sep: true },
    { t: 'سندات القبض', ico: 'wallet' },
    { t: 'دفعات التجار', ico: 'wallet' }
  ],
  stock: [
    { t: 'نقل الأصناف بين المخازن', ico: 'swap' },
    { t: 'جرد المخازن', ico: 'check' },
    { t: 'اضافة مخزن', ico: 'plus' }
  ],
  daily: [
    { t: 'المبيعات', ico: 'chart' },
    { t: 'المصروفات', ico: 'chart' },
    { t: 'المشتريات', ico: 'wallet' },
    { sep: true },
    { t: 'مرتجعات', ico: 'return' }
  ]
};
function topNavHTML(){
  var h = '<div class="awgtabs">';
  (AWG_TABS_REVERSED ? AWG_TABS.slice().reverse() : AWG_TABS).forEach(function(r){
    if (!ROUTES[r]) return;
    if (ROUTES[r].perm && !can(ROUTES[r].perm)) return;
    var on = (S.route === r) || (r === 'invoices' && S.route === 'invoice');
    var menu = AWG_MENUS[r];
    h += '<div class="awgt-wrap">';
    var href = (r === 'withdrawn') ? '#/appearance' : '#/' + r;
    var isOn = (r === 'withdrawn') ? (S.route === 'appearance' || S.route === 'withdrawn') : on;
    h += '<a class="awgt' + (isOn ? ' on' : '') + (menu ? ' hasmenu' : '') + '" href="' + href + '">' +
           '<span class="tni">' + icon(ROUTES[r].ico || 'inbox', 15) + '</span>' + ROUTES[r].title + (menu ? ' ▾' : '') + '</a>';
    if (menu){
      h += '<div class="awgmenu">';
      menu.forEach(function(m){
        if (m.sep){ h += '<div class="awgmi-sep"></div>'; return; }
        if (m.kids && m.kids.length){
          h += '<div class="awgmi-wrap"><button class="awgmi has-kids" data-act="awgMenu" data-route="' + r + '" data-item="' + esc(m.t) + '">' +
                 '<span class="ic">' + icon(m.ico || 'inbox', 14) + '</span><span>' + esc(m.t) + '</span><span class="ar">◂</span></button>' +
                 '<div class="awgsub">';
          m.kids.forEach(function(k){
            h += '<button class="awgmi" data-act="awgMenu" data-route="' + r + '" data-item="' + esc(k.t) + '">' +
                   '<span class="ic">' + icon(k.ico || 'inbox', 14) + '</span><span>' + esc(k.t) + '</span></button>';
          });
          h += '</div></div>';
        } else {
          h += '<button class="awgmi' + (m.sub ? ' sub' : '') + '" data-act="awgMenu" data-route="' + r + '" data-item="' + esc(m.t) + '">' +
                 '<span class="ic">' + icon(m.ico || 'inbox', 14) + '</span><span>' + esc(m.t) + '</span></button>';
        }
      });
      h += '</div>';
    }
    h += '</div>';
  });
  /* 1.0.9: تبويب «السيرفر» — على جهاز السيرفر بس (نافذة الإلكترون)، للمدير والمطور */
  if (typeof srvPageOK === 'function' && srvPageOK()){
    h += '<div class="awgt-wrap"><a class="awgt' + (S.route === 'srvpage' ? ' on' : '') + '" href="#/srvpage">' +
         '<span class="tni">' + icon('box', 15) + '</span>السيرفر</a></div>';
  }
  h += '</div>';
  return h;
}

function headerHTML(){
  var info = shopInfo();
  var name = cleanShopName(info.name) || 'المحل';
  var uname = '';
  if (S.user){
    uname = String(S.user.display || '').trim();
    if (!uname){
      var pr = (T('permissions') || []).filter(function(x){ return String(x.name) === String(S.user.username); })[0];
      uname = pr && pr.display ? String(pr.display).trim() : String(S.user.username || '');
    }
  }
  var hh = new Date().getHours();
  var greet = hh < 12 ? 'صباح الخير' : 'مساء الخير';
  var who = uname ? (greet + ' يا ' + uname) : greet;
  var logoHtml = validLogo(info.logo)
    ? '<div class="logo hdr-logo"><img src="' + esc(info.logo) + '" alt="" onerror="this.parentNode.textContent=\'' + esc(name.trim().charAt(0)) + '\'"></div>'
    : '<div class="logo">' + esc(name.trim().charAt(0)) + '</div>';
  /* الترتيب: اللوجو واسم المحل في الجناب · التحية واسم المستخدم في النص · ⚙ وخروج على الطرف */
  return '<div class="awghdr">' +
      '<span class="brand">' + logoHtml + '<b>' + esc(name) + '</b></span>' +
      '<span class="sp"></span>' +
      '<span class="u">' + esc(who) + '</span>' +
      '<span class="sp"></span>' +
      (S.user ? '<button class="ic" data-act="myPass" title="تغيير كلمة السر">' + icon('lock', 16) + '</button>' : '') +
      '<button class="ic" data-act="go" data-route="settings" title="الإعدادات">' + icon('gear', 17) + '</button>' +
      (S.user ? '<button class="ic hdr-exit" data-act="logout" title="خروج">' + icon('logout', 15) + '<span>خروج</span></button>' : '') +
    '</div>';
}

/* ---------- شاشة البيع ---------- */
/* تحديث قوائم الأصناف في كل الشاشات بعد أي تغيير (بدون إعادة تشغيل) */
function refreshItems(){
  try {
    if (S.awg){ S.awg._ck = ''; S.awg._rows = null; }
    if (S.ui){ S.ui.itemsVer = (S.ui.itemsVer || 0) + 1; }
    if (typeof window !== 'undefined' && window.__DATA_VER !== undefined) window.__DATA_VER++;
  } catch(e){}
  if (typeof render === 'function') render();
}
function nextFreeCode(exceptId){
  var used = {}, mx = 0;
  function bump(c){
    c = String(c == null ? '' : c).trim();
    if (!c) return;
    used[c.toLowerCase()] = 1;
    if (/^\d+$/.test(c)){ var num = parseInt(c, 10); if (!isNaN(num) && num > mx) mx = num; }
  }
  /* الكود بيتحسب مستخدم لو موجود في الأصناف أو في جدول الباركودات (زي ما codeConflict بيفحص) */
  (T('item') || []).forEach(function(it){ bump(it.code); });
  (T('barcodes') || []).forEach(function(b){ bump(b.bars); });
  var nxt = mx + 1, guard = 0;
  while (guard++ < 200000){
    var c = String(nxt);
    var clash = (typeof codeConflict === 'function') ? codeConflict(c, exceptId) : (used[c.toLowerCase()] ? 1 : null);
    if (!clash && !used[c.toLowerCase()]) return c;
    nxt++;
  }
  return String(Date.now());
}
function autoCodeOn(){
  var a = (typeof appData === 'function' ? appData() : {});
  return String(a.auto_code === undefined ? '1' : a.auto_code) !== '0';
}
function awgItems(){
  var a = awgState(), q = (a.q || '').trim().toLowerCase();
  var ck = q + '|' + (a.sort || '') + '|' + (window.__DATA_VER || 0) + '|' + T('item').length;
  if (a._ck === ck && a._rows) return a._rows;
  var rows = T('item');
  if (q){
    rows = rows.filter(function(it){
      return String(it.name).toLowerCase().indexOf(q) >= 0 ||
             String(it.code).toLowerCase().indexOf(q) >= 0 ||
             String(it.id) === q;
    });
  }
  if (a.sort === 'alpha') rows = rows.slice().sort(function(x, y){ return String(x.name).localeCompare(String(y.name), 'ar'); });
  else rows = rows.slice().sort(function(x, y){ return n(y.count) - n(x.count); });
  a._ck = ck; a._rows = rows;
  return rows;
}
function awgPageSize(){ var a = awgState(); if (!a.limit) a.limit = 200; return a.limit; }
ACT.awgMore = function(){
  var a = awgState();
  a.limit = (a.limit || 200) + 200;
  var b = document.getElementById('awg-items');
  if (b) b.innerHTML = awgItemsHTML();
};
function awgNum(v){
  var x = n(v);
  if (!isFinite(x)) return '';
  return fmt(x);            /* 45 مش 45.0 · والكسر بخانتين */
}
function awgItemsHTML(){
  var rows = awgItems();
  if (!rows.length) return '<div class="pos-empty">لا يوجد صنف مطابق</div>';
  var lim = awgPageSize();
  var shown = rows.slice(0, lim);
  var more = rows.length > shown.length
    ? '<button class="pos-more" data-act="awgMore">عرض المزيد (' + (rows.length - shown.length) + ' متبقي)</button>'
    : '';
  return shown.map(function(it){
    var u = itemUnit(it);
    var out = n(it.count) <= 0;
    return '<button class="ptile' + (out ? ' out' : '') + '" data-tile="' + esc(it.id) + '" title="' + esc(it.name) + '">' +
      '<span class="pt-n">' + esc(it.name) + '</span>' +
      '<span class="pt-b"><span class="pt-p">' + awgNum(it.itemSellPrice) + '</span>' +
        '<span class="pt-m">' + (out ? 'خلص' : 'متاح ' + fmtQty(it.count) + (u !== 'قطعة' ? ' ' + esc(u) : '')) + '</span></span>' +
      '<span class="pt-c" dir="ltr">' + esc(it.code) + '</span>' +
    '</button>';
  }).join('') + more;
}
function canQty(){ return (typeof can === 'function') ? can('editQty') : true; }
function awgCartHTML(){
  if (!S.cart.length) return '<tr><td colspan="6" class="awg-empty">الفاتورة فارغة — دوس على صنف</td></tr>';
  return S.cart.map(function(l, i){
    var a = awgState();
    return '<tr class="' + (a.sel === i ? 'sel' : '') + '" data-act="awgSel" data-i="' + i + '">' +
      '<td class="c awg-qc">' + (canQty()
        ? '<input class="awg-num" value="' + fmtQty(l.qty) + '" data-act="awgQty" data-i="' + i + '" inputmode="decimal" data-dec="3">' +
          '<span class="awg-frac">' +
            [['0.5','½'],['0.25','¼'],['0.75','¾']].map(function(f){
              return '<button data-act="awgQtyFrac" data-i="' + i + '" data-f="' + f[0] + '" title="' + f[1] + '">' + f[1] + '</button>';
            }).join('') + '</span>'
        : '<span class="qty-lock" title="تعديل الكمية مقفول لحسابك — كلّم المدير">' + fmtQty(l.qty) + ' 🔒</span>') +
      '</td>' +
      '<td class="awg-namecell"><span class="awg-nm">' + esc(l.name) + '</span>' +
        (String(l.unit || '').trim() && String(l.unit) !== 'قطعة' ? ' <span class="awg-unit">' + esc(l.unit) + '</span>' : '') +
        (expireState(l.expire) === 'none' ? '' :
          ' <span class="pill ' + (expireState(l.expire) === 'expired' ? 'bad' : expireState(l.expire) === 'soon' ? 'warn' : 'ok') + '" style="font-size:10px">' +
          expireShort(l.expire) + '</span>') + '</td>' +
      '<td class="c">' + ((typeof can === 'function' ? can('editPrice') : false)
        ? '<input class="awg-num" value="' + esc(n(l.price)) + '" data-act="awgPrice" data-i="' + i + '" inputmode="decimal" title="سعر السطر في الفاتورة دي بس">'
        : fmt(l.price)) + '</td>' +
      '<td class="c"><b>' + fmt(round2(n(l.qty) * n(l.price))) + '</b></td>' +
      '<td class="c">' + ((typeof can === 'function' ? can('discount') : true)
        ? '<input class="awg-num" value="' + (n(l.disc) || '') + '" data-act="awgDisc" data-i="' + i + '" inputmode="decimal" placeholder="0">'
        : '<span class="qty-lock" title="الخصم مقفول لحسابك">' + (n(l.disc) ? fmt(l.disc) : '—') + ' 🔒</span>') + '</td>' +
      '<td class="c"><button class="awg-x" data-act="awgRowDel" data-i="' + i + '" title="حذف السطر">✕</button></td></tr>';
  }).join('');
}
function awgTotHTML(){
  var tt = cartTotals(S.cart, S.cartDiscount);
  var a = awgState();
  var isCredit = a.pay === 'credit';
  var pct = S.ui.discMode === 'pct';
  var discVal = pct ? (n(S.ui.discPct) || '') : (n(S.cartDiscount) || '');
  /* مختصر: الإجمالي · الخصم · الصافي (لو فيه خصم) · المدفوع والمتبقي (لو آجل) */
  var h = '<div class="awg-totsimple">' +
    '<div class="awg-grandrow"><span>الإجمالي</span><b id="awg-grand">' + fmt(tt.total) + '</b></div>' +
    '<div class="awg-discrow"><span>الخصم</span>' +
      '<input class="awg-num" id="awg-disc" value="' + discVal + '" data-act="awgInvDisc" inputmode="decimal" placeholder="0">' +
      '<button class="awg-dmode" data-act="awgDiscMode" title="تحويل بين مبلغ ونسبة">' + (pct ? '٪' : 'ج.م') + '</button></div>' +
    '<div class="awg-netrow" id="awg-netrow"' + (n(tt.extra) > 0 ? '' : ' style="display:none"') + '>' +
      '<span>الصافي بعد الخصم</span><b id="awg-net">' + fmt(tt.total) + '</b></div>';
  if (isCredit){
    var paid = n(a.paid), diff = paid - n(tt.total);
    h += '<div class="awg-discrow"><span>المدفوع</span>' +
           '<input class="awg-num" id="awg-paid" value="' + (n(a.paid) || '') + '" data-act="awgPaid" inputmode="decimal" placeholder="0"></div>' +
         '<div class="awg-netrow" id="awg-remainrow"><span id="awg-flabel">' + (diff >= 0 ? 'الباقي للعميل' : 'المتبقي على العميل') + '</span>' +
           '<b id="awg-fadel">' + fmt(Math.abs(diff)) + '</b></div>';
  }
  h += '</div>';
  return h;
}
/* خصم الفاتورة: مبلغ أو نسبة — مع منع الخسارة */
function awgDiscAmount(){
  var netBefore = cartNetOf(S.cart, 0);
  var v = n(S.ui.discMode === 'pct' ? S.ui.discPct : S.cartDiscount);
  return S.ui.discMode === 'pct' ? round2(netBefore * v / 100) : round2(v);
}
function awgDiscPaint(){
  var tt = cartTotals(S.cart, S.cartDiscount);
  var set = function(id, v){ var e = document.getElementById(id); if (e) e.textContent = v; };
  set('awg-grand', fmt(tt.total));
  set('awg-net', fmt(tt.total));
  var nr = document.getElementById('awg-netrow');
  if (nr) nr.style.display = (n(tt.extra) > 0) ? '' : 'none';
  var box = document.getElementById('awg-totbox'); if (box) box.textContent = fmt(tt.total);
  try { awgFadel(); } catch(e){}
}
ACT.awgDiscMode = function(){
  if (typeof need === 'function' && !need('discount', 'الخصم')) return;
  S.ui.discMode = (S.ui.discMode === 'pct') ? 'amt' : 'pct';
  S.ui.discPct = 0; S.cartDiscount = 0;
  var t = document.getElementById('awg-tot'); if (t) t.innerHTML = awgTotHTML();
  awgDiscPaint();
};
ACT.awgInvDiscInput = function(d, el){
  if (typeof need === 'function' && !need('discount', 'الخصم')) { el.value = ''; return; }
  var v = n(el.value) || 0;
  if (S.ui.discMode === 'pct') S.ui.discPct = v; else S.cartDiscount = v;
  var amt = awgDiscAmount(), mx = maxExtraDiscount(S.cart);
  if (amt > mx + 0.001) amt = mx;
  S.cartDiscount = round2(amt);
  awgDiscPaint();
};
ACT.awgInvDisc = function(d, el){
  if (typeof need === 'function' && !need('discount', 'الخصم')) { el.value = ''; return; }
  var mx = maxExtraDiscount(S.cart), netBefore = cartNetOf(S.cart, 0);
  var v = n(el.value) || 0;
  var amt = S.ui.discMode === 'pct' ? round2(netBefore * v / 100) : v;
  if (amt > mx + 0.001){
    amt = mx;
    if (S.ui.discMode === 'pct'){
      S.ui.discPct = netBefore > 0 ? round2(mx * 100 / netBefore) : 0;
      el.value = S.ui.discPct || '';
    } else { el.value = mx ? String(mx) : ''; }
    toast('أقصى خصم على الفاتورة دي ' + fmt(mx) + ' ج.م — أقل من ذلك خسارة', 'warn');
  }
  S.cartDiscount = round2(amt);
  awgDiscPaint();
};
function profitPanelHTML(){
  if (!S.ui.profitOpen || !can('profits')) return '';
  var p = cartProfit(S.cart, S.cartDiscount);
  var mx = maxExtraDiscount(S.cart);
  var neg = p.profit < 0;
  var disc = n(S.cartDiscount) + S.cart.reduce(function(a, l){ return a + n(l.disc); }, 0);
  var beforeDisc = cartProfit(S.cart.map(function(l){ return { price: l.price, qty: l.qty, cost: l.cost, disc: 0 }; }), 0);
  return '<div class="profit-panel">' +
    '<div class="pp-h"><b>أرباح الفاتورة (F3)</b><button class="pp-x" data-act="posProfit">✕</button></div>' +
    '<div class="pp-r"><span>إجمالي البيع</span><b>' + fmt(p.net) + '</b></div>' +
    '<div class="pp-r"><span>إجمالي التكلفة</span><b>' + fmt(p.cost) + '</b></div>' +
    '<div class="pp-r pp-big ' + (neg ? 'bad' : 'ok') + '"><span>الربح</span><b>' + fmt(p.profit) + '</b></div>' +
    '<div class="pp-r"><span>نسبة الربح</span><b>' + (p.pct === null ? '—' : fmt(p.pct) + '%') + '</b></div>' +
    (disc > 0
      ? '<div class="pp-sep"></div>' +
        '<div class="pp-r"><span>الربح قبل الخصم</span><b>' + fmt(beforeDisc.profit) + '</b></div>' +
        '<div class="pp-r"><span>إجمالي الخصم</span><b>' + fmt(disc) + '</b></div>' +
        '<div class="pp-r pp-big ' + (neg ? 'bad' : 'ok') + '"><span>الربح بعد الخصم</span><b>' + fmt(p.profit) + '</b></div>' +
        '<div class="pp-r"><span>النسبة بعد الخصم</span><b>' + (p.pct === null ? '—' : fmt(p.pct) + '%') + '</b></div>'
      : '') +
    '<div class="pp-sep"></div>' +
    '<div class="pp-r"><span>أقصى خصم مسموح</span><b>' + fmt(mx) + '</b></div>' +
    (p.noCostQty > 0 ? '<div class="pp-warn">' + countNoun(p.noCostQty, ['قطعة واحدة', 'قطعتان', 'قطع', 'قطعة']) + ' تكلفتها غير مسجلة — الربح غير دقيق</div>' : '') +
    (neg ? '<div class="pp-warn bad">الفاتورة بخسارة — لن تُحفظ ولن تُطبع</div>' : '') +
  '</div>';
}
SCREENS.pos = function(){
  var a = awgState();
  var h = profitPanelHTML() + '<div class="awg pos2">';
  h += '<div class="awg-top">' +
      '<div class="awg-f"><label>المستخدم</label><input id="awg-user" value="' + esc(currentUserName()) + '" readonly title="اسم المستخدم الذي فتح البرنامج الآن — يُعدَّل من شاشة المستخدمين"></div>' +
      '<div class="awg-f grow"><label>اسم العميل</label><input id="awg-cust" list="awg-cust-list" autocomplete="off" placeholder="اسم العميل" value="' + esc(a.cust || (S.cartCustomer && S.cartCustomer !== 'عميل نقدي' ? S.cartCustomer : '')) + '" data-act="awgCust"></div>' +
      '<div class="awg-f"><label>الموبايل</label><input id="awg-phone" list="awg-phone-list" dir="ltr" autocomplete="off" inputmode="tel" placeholder="01xxxxxxxxx" value="' + esc(a.custPhone || '') + '" data-act="awgPhone"></div>' +
      '<datalist id="awg-cust-list">' + (T('customers') || []).slice(0, 500).map(function(c){ return '<option value="' + esc(c.name) + '">' + esc(String(c.phone && c.phone !== 'لايوجد' ? c.phone : '')) + '</option>'; }).join('') + '</datalist>' +
      '<datalist id="awg-phone-list">' + (T('customers') || []).filter(function(c){ return c.phone && String(c.phone).trim() !== 'لايوجد'; }).slice(0, 500).map(function(c){ return '<option value="' + esc(String(c.phone).trim()) + '">' + esc(c.name) + '</option>'; }).join('') + '</datalist>' +
      '<div class="awg-pay">' +
        '<label class="r"><input type="radio" name="awgpay" value="cash"' + ((a.pay !== 'credit' && (a.method || 'cash') === 'cash') ? ' checked' : '') + ' data-act="awgPay4"> نقدي</label>' +
        '<label class="r"><input type="radio" name="awgpay" value="credit"' + (a.pay === 'credit' ? ' checked' : '') + ' data-act="awgPay4"> آجل</label>' +
        '<label class="r"><input type="radio" name="awgpay" value="instapay"' + ((a.pay !== 'credit' && a.method === 'instapay') ? ' checked' : '') + ' data-act="awgPay4"> انستا باي</label>' +
        '<label class="r"><input type="radio" name="awgpay" value="vodafone"' + ((a.pay !== 'credit' && a.method === 'vodafone') ? ' checked' : '') + ' data-act="awgPay4"> فودافون كاش</label>' +
      '</div>' +
      ((a.pay !== 'credit' && (a.method === 'instapay' || a.method === 'vodafone'))
        ? '<div class="awg-f"><label>رقم العملية/المرجع</label><input id="awg-ref" dir="ltr" placeholder="اختياري" value="' + esc(a.ref || '') + '" data-act="awgRef"></div>' : '') +
      '</div>';
  h += '<div class="awg-srch">' +
      '<span class="lbl">شاشة البيع</span>' +
      '<input id="awg-q" placeholder="بحث بالكود أو الاسم أو السريال…" value="' + esc(a.q || '') + '" data-act="awgSearch" autocomplete="off">' +
      '<button class="awg-go" data-act="awgSearchGo">بحث</button>' +
      '<div class="awg-sort">' +
        '<button class="' + (a.sort === 'alpha' ? 'on' : '') + '" data-act="awgSort" data-k="alpha">أبجدي</button>' +
        '<button class="' + (a.sort !== 'alpha' ? 'on' : '') + '" data-act="awgSort" data-k="sold">المعروض</button>' +
      '</div>' +
      ((typeof isDesktopApp === 'function' && isDesktopApp()) ? '' :
        '<button class="awg-tbb" data-act="cameraScan" title="مسح بالكاميرا">' + icon('camera', 14) + '</button>') +
      '<button class="awg-tbb" data-act="awgPrintBarcode" title="طباعة باركود">' + icon('barcode', 14) + '</button>' +
      '<button class="awg-tbb dl" data-act="awgSaveItems" title="حفظ نسخة من الأصناف">' + icon('down', 14) + '</button>' +
      '</div>';
  if (typeof quoteBarHTML === 'function') h += quoteBarHTML();
  /* التقسيمة: عمود الأصناف (أزرار كبيرة) + عمود الفاتورة + الإجمالي والدفع تحت */
  h += '<div class="pos-grid">';
  h += '<section class="pos-products"><div class="pos-pgrid" id="awg-items">' + awgItemsHTML() + '</div></section>';
  h += '<aside class="pos-cart">' +
       '<div class="awg-scroll"><table class="awg-cart-tbl">' +
       '<colgroup><col class="c-qty"><col><col class="c-price"><col class="c-line"><col class="c-disc"><col class="c-del"></colgroup>' +
       '<thead><tr><th>عدد</th><th>صنف</th><th>سعر</th><th>الإجمالي</th><th>خصم</th><th></th></tr></thead>' +
       '<tbody id="awg-cart">' + awgCartHTML() + '</tbody></table></div>' +
       '<div id="awg-tot">' + awgTotHTML() + '</div>' +
       '<div class="awg-prline">' + receiptPrinterLine() + '</div>' +
       '<div class="awg-finbar">' +
         '<div class="awg-totbox" id="awg-totbox">' + fmt(cartTotals(S.cart, S.cartDiscount).total) + '</div>' +
         '<button class="awg-finish" data-act="posSave"' + (S.cart.length ? '' : ' disabled') + '>إتمام</button>' +
       '</div>' +
       '<div class="pos-mini">' +
         '<button class="pm" data-act="awgDelete"' + (S.cart.length ? '' : ' disabled') + '>' + icon('x', 13) + ' حذف</button>' +
         '<button class="pm" data-act="posPrice"' + (S.cart.length ? '' : ' disabled') + '>' + icon('tag', 13) + ' تسعير</button>' +
         '<button class="pm" data-act="posHold"' + (S.cart.length ? '' : ' disabled') + '>' + icon('up', 13) + ' تعليق</button>' +
       '</div>' +
       '</aside>';
  h += '</div>';
  h += '</div>';
  return h;
};

ACT.awgMenu = function(d){
  var r = d.route, item = d.item;
  if (r === 'items'){
    if (/إضافة من إكسل/.test(item)){ S.ui.itemsTab = 'xls'; return go('items'); }
    if (/إضافة كمية/.test(item)){ S.ui.itemsTab = 'qty'; return go('items'); }
    if (/^جديد/.test(item)){ S.ui.itemsTab = 'add'; return go('items'); }
    if (/إضافة صنف/.test(item)){ S.ui.itemsTab = 'add'; return go('items'); }
    if (/انتهت/.test(item)) return go('stock');
    if (/حركة صنف/.test(item)) return go('daily');
    S.ui.itemsTab = 'list';
    return go('items');
  }
  if (r === 'appearance'){ go('appearance'); return; }
  if (r === 'withdrawn'){
    if (/التنبيهات/.test(item)) return go('alerts');
    if (/تقرير التكرارات/.test(item)) return go('dups');
    if (/الفحص الذاتي/.test(item)) return go('selfcheck');
    if (/سجل التدقيق/.test(item)) return go('auditlog');
    if (/إعدادات الشكل/.test(item)) return go('appearance');
    if (/المستخدمين/.test(item)) return go('users');
    if (/ضبط الفاتورة/.test(item)) return go('invset');
    if (/بريد/.test(item)) return go('mailset');
    if (/نسخة إحتياطية/.test(item)) return ACT.restoreBackup();
    return go('withdrawn');
  }
  if (r === 'held'){ go('held'); return; }
  if (r === 'customers'){
    if (/التجار والموردين|إضافة تاجر|سداد دفعة/.test(item)) return go('traders');
    if (/اضافة عميل/.test(item)) return (typeof ACT.custAdd === 'function') ? ACT.custAdd() : go('customers');
    if (/اضافة رصيد/.test(item)) return (typeof ACT.openOpeningBalance === 'function') ? ACT.openOpeningBalance() : go('customers');
    if (/ادارة العملاء/.test(item)) return go('customers');
    return go('customers');
  }
  if (r === 'stats'){ go('stats'); return; }
  if (r === 'invoices'){
    if (/فاتورة بيع/.test(item)) return go('pos');
    if (/فاتورة مشتريات/.test(item)) return go('purchases');
    if (/فاتورة مرتجعات/.test(item)) return go('returns');
    if (/انشاء فاتورة/.test(item)) return go('pos');
    if (/مرتجع شراء/.test(item)) return go('purchases');
    if (/سندات القبض/.test(item)) return go('customers');
    if (/دفعات التجار/.test(item)) return go('traders');
    return go('invoices');
  }
  if (r === 'stock'){
    if (/اضافة مخزن/.test(item)) return ACT.storeNew();
    if (/جرد/.test(item)){ S.ui.stockTab = 'take'; return go('stock'); }
    return go('stock');
  }
  go(r);
};
ACT.awgPrintBarcode = function(){
  var a = awgState();
  if (!a.selItem) return toast('اختر صنفًا من القائمة أولًا', 'warn');
  var it = findItem(a.selItem);
  if (!it) return toast('الصنف المحدد غير موجود', 'warn');
  /* نافذة الملصق (بمعاينة وزرار طباعة) هي المسار المضمون — مش طباعة مباشرة بدون نافذة */
  openLabelPrint([String(it.id)]);
};
/* حفظ ملف على الجهاز — نفس المسار اللي بيعمل في تصدير الأصناف (anchor + blob) */
function saveBytes(name, bytes, mime){
  try {
    var blob = new Blob([bytes], { type: mime || 'application/octet-stream' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url; a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function(){ URL.revokeObjectURL(url); }, 5000);
    return true;
  } catch(e){
    toast('تعذّر تنزيل الملف: ' + (e && e.message ? e.message : e), 'bad');
    return false;
  }
}
ACT.awgSaveItems = function(){
  var rows = awgItems();
  if (!rows.length) return toast('لا توجد أصناف للحفظ', 'warn');
  var data = [['الكود', 'اسم الصنف', 'السعر', 'العدد']];
  rows.forEach(function(it){
    data.push([String(it.code || ''), String(it.name || ''), n(it.itemSellPrice), n(it.count)]);
  });
  var bytes = xlsxWrite('الأصناف', data);
  var blob = new Blob([bytes], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  var url = URL.createObjectURL(blob);
  var a = document.createElement('a');
  a.href = url;
  a.download = 'الاصناف-' + new Date().toISOString().slice(0,10) + '.xlsx';
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(function(){ URL.revokeObjectURL(url); }, 4000);
  toast('حفظت نسخة من ' + rows.length + ' صنف (إكسل)', 'ok');
};
var __impRows = null, __impIdx = null;
ACT.impExcelGo = function(){
  var data = __impRows || [], idx = __impIdx || { code: 0, name: 1, price: 2, count: 3 };
  var added = 0, updated = 0;
  data.forEach(function(r){
    var code = String(r[idx.code] || '').trim();
    var name = String(r[idx.name] || '').trim();
    if (!name) return;
    var ex = code ? T('item').filter(function(x){ return String(x.code) === code; })[0] : null;
    if (ex){
      if (r[idx.price] !== undefined && String(r[idx.price]).trim() !== '') ex.itemSellPrice = s(n(r[idx.price]));
      if (r[idx.count] !== undefined && String(r[idx.count]).trim() !== '') ex.count = s(n(r[idx.count]));
      updated++;
    } else {
      T('item').push(row('item', {
        name: name, code: code, itemSellPrice: s(n(r[idx.price])), itemCost: '0',
        count: s(n(r[idx.count])), group_name: '', expire: 'بدون صلاحيه قرانيه'
      }));
      added++;
    }
  });
  saveSoon();
  __impRows = null; __impIdx = null;
  closeModal();
  render();
  toast('استوردت ' + added + ' جديد وحدّثت ' + updated, 'ok');
};
/* أعمدة إكسل للأصناف: نفس المصدر للقالب والاستيراد — ما يختلفوش أبدًا */
var ITEM_XLS_COLS = [
  { key: 'code',  label: 'الكود',     hint: 'إجباري · نص أو رقم — مثال: GF 4967',      test: /كود|باركود|code/i,   width: 18 },
  { key: 'name',  label: 'اسم الصنف', hint: 'إجباري · نص — مثال: فازه شجر شلال',        test: /اسم|صنف|name/i,      width: 34 },
  { key: 'price', label: 'سعر البيع', hint: 'اختياري · رقم بدون حروف — مثال: 240',       test: /سعر|price/i,         width: 14 },
  { key: 'count', label: 'العدد',     hint: 'اختياري · عدد صحيح بدون كسور — مثال: 12',   test: /عدد|كمية|qty|count/i, width: 12 }
];
var ITEM_XLS_EXAMPLE = { code: 'GF 4967', name: 'فازه شجر شلال مندرج 2 لون', price: 240, count: 12 };
function itemTemplateRows(){
  return [
    ITEM_XLS_COLS.map(function(c){ return c.label; }),
    ITEM_XLS_COLS.map(function(c){ return c.hint; }),
    ITEM_XLS_COLS.map(function(c){ return 'مثال: ' + ITEM_XLS_EXAMPLE[c.key]; })
  ];
}
ACT.downloadItemTemplate = function(){
  var guide = [
    ['قالب استيراد الأصناف'],
    [''],
    ['العمود', 'إجباري؟', 'النوع', 'التفاصيل'],
    ['الكود', 'إجباري', 'نص أو رقم', 'إذا كان الكود موجودًا مسبقًا في البرنامج، يُحدَّث الصنف بنفس الكود — دون تكرار ودون حذف'],
    ['اسم الصنف', 'إجباري', 'نص', 'أي صف بدون اسم يتجاهله الاستيراد'],
    ['سعر البيع', 'اختياري', 'رقم', 'أرقام بس، بدون حروف ولا سالب'],
    ['العدد', 'اختياري', 'عدد صحيح', 'أرقام بس، بدون كسور'],
    [''],
    ['الصف الأول', 'عناوين الأعمدة — ما تتغيّرش ولا تتشالي'],
    ['الصف التاني', 'شرح كل عمود (يتجاهله الاستيراد)'],
    ['الصف التالت', 'صف مثال (يتجاهله الاستيراد) — اكتب بياناتك من الصف الرابع'],
    [''],
    ['ملاحظات'],
    ['- يُولَّد هذا الشيت من نفس تعريف الأعمدة الذي يقرأه الاستيراد، فأي تغيير مستقبلي يُنفَّذ مرة واحدة'],
    ['- الاستيراد يضيف الجديد ويحدّث الموجود بنفس الكود، ولا يحذف أي صنف'],
    ['- إذا كان هناك صف به خطأ، يعرض البرنامج رقم الصف واسم العمود قبل الاستيراد']
  ];
  var bytes = xlsxWriteBook([
    { name: 'الأصناف', rows: itemTemplateRows(), widths: ITEM_XLS_COLS.map(function(c){ return c.width; }) },
    { name: 'تعليمات', rows: guide, widths: [16, 14, 14, 80] }
  ]);
  var name = 'قالب-أصناف-' + VERSION + '.xlsx';
  saveBytes(name, bytes, 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  toast('تم تنزيل القالب: ' + name, 'ok');
};
ACT.importExcel = function(kind){
  pickFileSmart('ملفات إكسل|*.xlsx|كل الملفات|*.*', '.xlsx', function(hf){
    if (hf) __importXlsxFile(hf);
  });
};
function __importXlsxFile(f){
    if (!f) return;
    var fr = new FileReader();
    fr.onload = function(){
      xlsxRead(fr.result).then(function(rows){
        var head = (rows[0] || []).map(function(x){ return String(x).trim(); });
        var idx = {};
        ITEM_XLS_COLS.forEach(function(c){ idx[c.key] = -1; });
        head.forEach(function(h, i){
          ITEM_XLS_COLS.forEach(function(c){ if (idx[c.key] < 0 && c.test.test(h)) idx[c.key] = i; });
        });
        /* ملف قديم بدون عناوين معروفة: الترتيب الافتراضي كود · اسم · سعر · عدد */
        if (idx.name < 0){ idx.code = 0; idx.name = 1; idx.price = 2; idx.count = 3; }

        function cell(r, k){ return (idx[k] >= 0 && r[idx[k]] != null) ? String(r[idx[k]]).trim() : ''; }
        function isHintRow(r){
          var first = '';
          for (var i = 0; i < r.length; i++){ if (String(r[i] == null ? '' : r[i]).trim()){ first = String(r[i]).trim(); break; } }
          return /^(مثال|إجباري|اختياري|العمود|الصف|ملاحظات|-)/.test(first) || /^(مثال|إجباري|اختياري)/.test(cell(r, 'name'));
        }

        var data = [], errs = [];
        rows.slice(1).forEach(function(r, ri){
          var lineNo = ri + 2;
          var nameV = cell(r, 'name'), codeV = cell(r, 'code');
          if (!nameV && !codeV) return;                 /* صف فاضي */
          if (isHintRow(r)) return;                     /* صفوف القالب (شرح/مثال) */
          var priceRaw = cell(r, 'price'), countRaw = cell(r, 'count');
          if (!nameV) { errs.push('صف ' + lineNo + ' · عمود «اسم الصنف»: فاضي — إجباري'); return; }
          if (priceRaw && !/^\d+(\.\d+)?$/.test(latinDigits(priceRaw)))
            errs.push('صف ' + lineNo + ' · عمود «سعر البيع»: «' + priceRaw + '» — أرقام بس بدون حروف');
          if (countRaw && !/^\d+$/.test(latinDigits(countRaw)))
            errs.push('صف ' + lineNo + ' · عمود «العدد»: «' + countRaw + '» — عدد صحيح بدون كسور');
          if (priceRaw && /^\d+(\.\d+)?$/.test(latinDigits(priceRaw)) === false) return;
          if (countRaw && /^\d+$/.test(latinDigits(countRaw)) === false) return;
          data.push([codeV, nameV, priceRaw, countRaw]);
        });

        if (!data.length && !errs.length) return toast('الملف مفيهوش صفوف بيانات', 'warn');
        var preview = data.slice(0, 6).map(function(r){
          return '<tr><td>' + esc(r[0]) + '</td><td>' + esc(r[1]) + '</td><td>' + esc(r[2]) + '</td><td>' + esc(r[3]) + '</td></tr>';
        }).join('');
        __impRows = data;
        __impIdx = { code: 0, name: 1, price: 2, count: 3 };
        var errBox = errs.length
          ? '<div class="note bad" style="margin-top:8px"><b>' + countNoun(errs.length, ['خطأ واحد', 'خطآن', 'أخطاء', 'خطأ']) + ' في الملف:</b><div style="margin-top:4px;line-height:1.8">' +
            errs.slice(0, 12).map(function(e){ return '• ' + esc(e); }).join('<br>') + (errs.length > 12 ? '<br>…' : '') + '</div></div>'
          : '';
        openModal({
          title: 'استيراد أصناف من إكسل',
          body: '<div class="note info">الملف: <b>' + esc(f.name) + '</b> · ' + countNoun(data.length, ['صنف واحد', 'صنفان', 'أصناف', 'صنفًا']) + ' جاهز للاستيراد</div>' +
                errBox +
                '<div class="tbl-wrap" style="max-height:240px;overflow:auto;margin-top:8px"><table><thead><tr><th>الكود</th><th>اسم الصنف</th><th>سعر البيع</th><th>العدد</th></tr></thead><tbody>' +
                preview + '</tbody></table></div>',
          actions: '<button class="btn" data-act="modalClose">إلغاء</button>' +
                   (errs.length ? '' : '<button class="btn primary" data-act="impExcelGo">استيراد ' + countNoun(data.length, ['صنف واحد', 'صنفين', 'أصناف', 'صنفًا']) + '</button>')
        });
      }).catch(function(e){ toast('تعذّرت قراءة الملف: ' + (e && e.message || e), 'warn'); });
    };
    fr.readAsArrayBuffer(f);
}
ACT.awgSearch = function(d, el){ awgState().q = el.value; awgState().limit = 200; var b = document.getElementById('awg-items'); if (b) b.innerHTML = awgItemsHTML(); };
ACT.awgSearchGo = function(){ var i = document.getElementById('awg-q'); if (i){ awgState().q = i.value; render(); } };
ACT.awgSort = function(d){ awgState().sort = d.k; awgState().limit = 200; render(); };
ACT.awgCust = function(d, el){
  var a = awgState();
  a.cust = el.value; S.cartCustomer = el.value;
  var hit = findCustomer(el.value, '');
  if (hit && hit.phone && String(hit.phone).trim() !== 'لايوجد'){
    a.custPhone = String(hit.phone).trim();
    var ph = document.getElementById('awg-phone');
    if (ph) ph.value = a.custPhone;
  }
  saveSoon();
};
ACT.awgPhone = function(d, el){
  var a = awgState();
  a.custPhone = normPhone(el.value) || String(el.value || '').trim();
  var hit = findCustomer('', a.custPhone);
  if (hit){
    a.cust = hit.name; S.cartCustomer = hit.name;
    var nm = document.getElementById('awg-cust');
    if (nm) nm.value = hit.name;
  }
  saveSoon();
};
ACT.awgRef = function(d, el){ awgState().ref = el.value; saveSoon(); };
ACT.awgPay = function(d, el){ awgState().pay = el.value; render(); };
ACT.awgMethod = function(d, el){ awgState().method = el.value; };
ACT.awgPay4 = function(d, el){
  var v = el.value, s = awgState();
  if (v === 'credit'){ s.pay = 'credit'; s.method = 'credit'; s.ref = ''; }
  else { s.pay = 'cash'; s.method = (v === 'cash' ? 'cash' : v); if (v === 'cash') s.ref = ''; }
  render();
};
ACT.awgRowDel = function(d){
  var i = parseInt(d.i, 10);
  if (!S.cart[i]) return;
  S.cart.splice(i, 1);
  var a = awgState(); if (a.sel >= S.cart.length) a.sel = S.cart.length - 1;
  var c = document.getElementById('awg-cart'); if (c) c.innerHTML = awgCartHTML();
  var t = document.getElementById('awg-tot'); if (t) t.innerHTML = awgTotHTML();
  var b = document.getElementById('awg-totbox'); if (b) b.textContent = fmt(cartTotals(S.cart, S.cartDiscount).total);
};

ACT.awgSel = function(d){ awgState().sel = parseInt(d.i, 10); var c = document.getElementById('awg-cart'); if (c) c.innerHTML = awgCartHTML(); };
ACT.awgQty = function(d, el){ var i = parseInt(d.i, 10); if (S.cart[i]){ S.cart[i].qty = clampQty(S.cart[i].itemId, round3(n(el.value)) || 0, S.cart[i].name); var t = document.getElementById('awg-tot'); if (t) t.innerHTML = awgTotHTML(); var c = document.getElementById('awg-cart'); if (c) c.innerHTML = awgCartHTML(); } };
/* زرارات الكسور السريعة (نص · ربع · تلاتة أرباع) — للصنف اللي وحدته كيلو/لتر/متر/جرام */
ACT.awgQtyFrac = function(d, el){
  var i = parseInt(d.i, 10), l = S.cart[i];
  if (!l) return;
  l.qty = clampQty(l.itemId, round3(n(d.f)), l.name);
  var c = document.getElementById('awg-cart'); if (c) c.innerHTML = awgCartHTML();
  var t = document.getElementById('awg-tot'); if (t) t.innerHTML = awgTotHTML();
  var box = document.getElementById('awg-totbox'); if (box) box.textContent = fmt(cartTotals(S.cart, S.cartDiscount).total);
};
ACT.posProfit = function(){
  if (typeof need === 'function' && !need('profits','تقرير الأرباح')) return;
  if (!can('profits')) return;                 /* الكاشير: مفيش أي حاجة */
  S.ui.profitOpen = !S.ui.profitOpen;
  render();
};
ACT.awgDisc = function(d, el){
  var i = parseInt(d.i, 10), l = S.cart[i];
  if (!l) return;
  var v = n(el.value) || 0;
  var cap = round2(n(l.price) * n(l.qty) - n(l.cost) * n(l.qty));
  if (n(l.cost) > 0 && v > cap){
    v = Math.max(0, cap);
    el.value = v ? String(v) : '';
    toast('أقصى خصم على «' + l.name + '» ' + fmt(Math.max(0, cap)) + ' ج.م — أقل من ذلك خسارة', 'warn');
  }
  l.disc = v;
  var t = document.getElementById('awg-tot'); if (t) t.innerHTML = awgTotHTML();
};
ACT.awgPaid = function(d, el){ awgState().paid = n(el.value) || 0; awgFadel(); };
function awgFadel(){
  var a = awgState(), diff = n(a.paid) - n(cartTotals(S.cart, S.cartDiscount).total);
  var f = document.getElementById('awg-fadel'), l = document.getElementById('awg-flabel');
  if (f) f.textContent = fmt(Math.abs(diff));
  if (l) l.textContent = diff >= 0 ? 'الفائض عليك' : 'المتبقي عليك';
}
/* آخر سطر في الفاتورة يفضل ظاهر — والسكرول جوه سطور الفاتورة بس */
function posCartScrollEnd(){
  var box = document.querySelector('.pos2 .pos-cart .awg-scroll');
  if (!box) return;
  var keep = window.scrollY || 0;
  box.scrollTop = box.scrollHeight;
  if ((window.scrollY || 0) !== keep) window.scrollTo(0, keep);
}
function awgTotalsRefresh(){
  var t = document.getElementById('awg-tot'); if (t) t.innerHTML = awgTotHTML();
  var b = document.getElementById('awg-totbox'); if (b) b.textContent = fmt(cartTotals(S.cart, S.cartDiscount).total);
}
function awgRowTotalRefresh(i){
  var tr = document.querySelector('#awg-cart tr[data-i="' + i + '"]');
  if (!tr) return;
  var l = S.cart[i]; if (!l) return;
  var cells = tr.querySelectorAll('td');
  if (cells && cells[3]) cells[3].innerHTML = '<b>' + fmt(round2(round2(n(l.qty) * n(l.price)) - n(l.disc))) + '</b>';
}
ACT.awgQtyInput = function(d, el){
  var i = parseInt(d.i, 10);
  if (!S.cart[i]) return;
  var __q = clampQty(S.cart[i].itemId, round3(n(el.value)) || 0, S.cart[i].name);
  if (String(n(el.value)) !== String(__q)) el.value = __q;
  S.cart[i].qty = __q;
  awgRowTotalRefresh(i); awgTotalsRefresh(); saveSoon();
};
ACT.awgDiscInput = function(d, el){
  if (typeof need === 'function' && !need('discount','الخصم')) return;
  var i = parseInt(d.i, 10);
  if (!S.cart[i]) return;
  var __pr = n(S.cart[i].price), __dc = n(el.value) || 0;
  if (__dc > __pr){ toast('خصم الصنف (' + fmt(__dc) + ') أكبر من سعره (' + fmt(__pr) + ')', 'bad'); __dc = __pr; el.value = __dc; }
  if (n(S.cart[i].cost) > 0 && __pr - __dc < n(S.cart[i].cost) - 0.001){
    toast('السعر بعد الخصم أقل من التكلفة — ممنوع', 'bad');
    __dc = Math.max(0, round2(__pr - n(S.cart[i].cost)));
    el.value = __dc;
  }
  S.cart[i].disc = __dc;
  awgRowTotalRefresh(i); awgTotalsRefresh(); saveSoon();
};
ACT.awgPaidInput = function(d, el){
  awgState().paid = n(el.value) || 0;
  awgFadel();
};
ACT.awgQtyChange = function(d, el){
  if (typeof need === 'function' && !need('editQty','تعديل الكمية')) return; ACT.awgQtyInput(d, el); var c = document.getElementById('awg-cart'); if (c) c.innerHTML = awgCartHTML(); };
/* 2.1.76: سعر السطر نفسه قابل للكتابة وقت البيع — للمدير/المطور بس (صلاحية editPrice).
   التعديل على الفاتورة دي بس؛ سعر الصنف في الأصناف/المخزون مايتغيرش. */
function cartListPrice(l){
  var it = (typeof findItem === 'function') ? findItem(l && l.itemId) : null;
  return it ? n(it.itemSellPrice) : 0;
}
ACT.awgPriceInput = function(d, el){
  if (typeof can === 'function' && !can('editPrice')) return;
  var i = parseInt(d && d.i, 10);
  var l = S.cart[i];
  if (!l || !el) return;
  var v = n(el.value);
  var list = cartListPrice(l);
  if (!(v > 0)) return;
  /* 2.1.76: وقت البيع زيادة بس — أي رقم أقل من سعر القائمة بيترفض */
  if (list > 0 && v < list) return;
  if (l.__oldPrice === undefined) l.__oldPrice = n(l.price);
  l.price = round2(v);
  awgRowTotalRefresh(i); awgTotalsRefresh(); saveSoon();
};
ACT.awgPriceChange = function(d, el){
  if (typeof can === 'function' && !can('editPrice')) return;
  var i = parseInt(d && d.i, 10);
  var l = S.cart[i];
  if (!l || !el) return;
  var v = n(el.value);
  var list = cartListPrice(l);
  /* 2.1.76: الزيادة وقت البيع بس — مفيش تخفيض */
  if (list > 0 && v < list){
    el.value = fmt(n(l.price));
    return toast('السعر وقت البيع بيزيد بس — مفيش تخفيض عن سعر القائمة (' + fmt(list) + ')', 'bad');
  }
  if (!(v > 0)){ el.value = fmt(n(l.price)); return toast('السعر لازم أكبر من صفر', 'bad'); }
  if (l.__oldPrice === undefined) l.__oldPrice = n(l.price);
  l.price = round2(v);
  var c = document.getElementById('awg-cart');
  if (c) c.innerHTML = awgCartHTML();
  awgTotalsRefresh();
  toast('سعر السطر اتزوّد للفاتورة دي بس', 'ok');
};
ACT.awgDiscChange = function(d, el){
  if (typeof need === 'function' && !need('discount','الخصم')) return; ACT.awgDiscInput(d, el); var c = document.getElementById('awg-cart'); if (c) c.innerHTML = awgCartHTML(); };
ACT.awgDelete = function(){
  var a = awgState();
  if (S.cart.length && a.sel >= 0 && S.cart[a.sel]) S.cart.splice(a.sel, 1);
  else S.cart.pop();
  a.sel = -1; render();
};
ACT.awgSlider = function(d, el){
  if (typeof need === 'function' && !need('discount','الخصم')) return;
  var a = awgState();
  var i = a.sel >= 0 ? a.sel : S.cart.length - 1;
  if (S.cart[i]) S.cart[i].qty = n(el.value) || 1;
  var c = document.getElementById('awg-cart'); if (c) c.innerHTML = awgCartHTML();
  var t = document.getElementById('awg-tot'); if (t) t.innerHTML = awgTotHTML();
};

/* ---------- الحركة اليومية + تقفيلة اليوم ---------- */
var _dayCache = {};
var _dayIdx = { ver: -1, days: {} };
/* ربح المرتجع: من سطر البيع الأصلي (نفس الفاتورة + نفس الصنف) بنسبة الكمية؛
   ولو السطر مش موجود نستخدم تكلفة الصنف الحالية؛ ولو الصنف نفسه مش موجود = صفر. */
function returnProfitOf(r){
  var qty = n(r.count), amt = n(r.total);
  if (!(qty > 0)) return 0;
  var inv = String(r.invoice || ''), nm = String(r.item || '').trim();
  var lines = T('daily_sales') || [];
  for (var i = 0; i < lines.length; i++){
    var l = lines[i];
    if (String(l.invoice) !== inv) continue;
    if (String(l.item_name || '').trim() !== nm) continue;
    var lc = n(l.count), lt = n(l.total);
    /* بنسبة المبلغ أولًا (المرتجع ممكن يكون جزئي في نفس القطعة)، وبعدها بنسبة الكمية */
    if (lt > 0) return round2(n(l.profit) * (amt / lt));
    if (lc > 0) return round2(n(l.profit) / lc * qty);
  }
  var it = (T('item') || []).filter(function(x){ return String(x.name || '').trim() === nm; })[0];
  if (it) return round2(amt - n(it.itemCost) * qty);
  return 0;
}
function dayIndex(){
  var ver = window.__DATA_VER || 0;
  if (_dayIdx.ver === ver) return _dayIdx.days;
  var days = {};
  function bucket(d){
    if (!days[d]) days[d] = { heads: {}, lines: [], returns: 0, retProfit: 0, expenses: 0, collected: 0, debt: 0, debtRows: 0, cancelled: 0 };
    return days[d];
  }
  T('invs').forEach(function(r){ var d = normDay(r.invoice_date); if (!d) return; bucket(d).heads[String(r.invoice)] = r; });
  T('daily_sales').forEach(function(r){ var d = normDay(r.date); if (!d) return; bucket(d).lines.push(r); });
  T('back_sales').forEach(function(r){
    var d = normDay(r.back_date); if (!d) return;
    var b = bucket(d);
    b.returns = round2(b.returns + n(r.total));
    /* 2.1.72: ربح المرتجع — بناخده من سطر البيع الأصلي بنسبة الكمية المرتجعة */
    b.retProfit = round2((b.retProfit || 0) + returnProfitOf(r));
  });
  /* مصروفات حقيقية بس — البرنامج القديم سجّل مرتجعات بيع جوه المصروفات */
  T('expense').forEach(function(r){
    var d = normDay(r.date); if (!d) return;
    var tag = String(r.status || '') + ' ' + String(r.name || '');
    if (/مرتجع/.test(tag)) return;
    bucket(d).expenses += n(r.price);
  });
  /* تحصيل آجل بس — دفعات الفواتير النقدية مش تحصيل */
  var debtInvoices = {};
  T('debt').forEach(function(r){ if (String(r.invoice || '')) debtInvoices[String(r.invoice)] = 1; });
  T('customer_payment').forEach(function(r){
    var d = normDay(r.pay_date || r.date); if (!d) return;
    var inv = String(r.invoice || '');
    if (inv && !debtInvoices[inv]) return;      /* دفعة على فاتورة نقدية — مش تحصيل آجل */
    bucket(d).collected += payAmt(r);
  });
  T('debt').forEach(function(r){ var d = normDay(r.date); if (!d) return; var b = bucket(d); b.debt += n(r.remain); b.debtRows++; });
  T('withdrawn').forEach(function(r){ var d = normDay(r.date); if (!d) return; if (/فاتورة/.test(String(r.kind || ''))) bucket(d).cancelled++; });
  _dayIdx = { ver: ver, days: days };
  return days;
}
function dayStats(day){
  day = normDay(day) || nowISO();
  var ck = day + '#' + (window.__DATA_VER || 0);
  if (_dayCache[ck]) return _dayCache[ck];
  var idx = dayIndex()[day] || { heads: {}, lines: [], returns: 0, retProfit: 0, expenses: 0, collected: 0, debt: 0, debtRows: 0, cancelled: 0 };
  var heads = idx.heads, lines = idx.lines, linesBy = {};
  lines.forEach(function(l){ var k = String(l.invoice); (linesBy[k] = linesBy[k] || []).push(l); });
  var keys = {};
  Object.keys(heads).forEach(function(k){ keys[k] = 1; });
  Object.keys(linesBy).forEach(function(k){ keys[k] = 1; });
  var total = 0, discount = 0, cash = 0, credit = 0, card = 0, instapay = 0, vodafone = 0;
  Object.keys(keys).forEach(function(k){
    var h = heads[k], ls = linesBy[k] || [];
    var stat = ls.length ? String(ls[0].stat || '') : '';
    var tot = h ? n(h.total) : ls.reduce(function(a, l){ return a + n(l.total); }, 0);
    var dsc = h ? n(h.discount) : ls.reduce(function(a, l){ return a + n(l.discount); }, 0);
    total += tot; discount += dsc;
    if (/آجل|اجل/.test(stat)) credit += tot;
    else {
      var m = String((h && h.method) || (ls.length ? ls[0].method : '') || 'cash');
      if (m === 'card') card += tot;
      else if (m === 'instapay') instapay += tot;
      else if (m === 'vodafone') vodafone += tot;
      else cash += tot;
    }
  });
  var items = 0;
  lines.forEach(function(l){ items += n(l.count); });
  var returns = idx.returns, expenses = idx.expenses, collected = idx.collected;
  var remain = idx.debt, debtRows = idx.debtRows, cancelled = idx.cancelled;
  if (!debtRows && credit > 0) remain = credit;
  var out = {
    day: day,
    invoices: Object.keys(keys).length,
    lines: lines.length,
    total: round2(total), discount: round2(discount),
    cash: round2(cash), card: round2(card), credit: round2(credit),
    instapay: round2(instapay), vodafone: round2(vodafone), remain: round2(remain),
    items: round2(items), returns: round2(returns), returnsProfit: round2(idx.retProfit || 0), expenses: round2(expenses),
    collected: round2(collected), cancelled: cancelled,
    net: round2(total - returns - expenses)
  };
  _dayCache = {};                 /* بنحتفظ بنتيجة اليوم الحالي بس */
  _dayCache[ck] = out;
  return out;
}
function closingOf(day){
  var rows = T('closing');
  for (var i = rows.length - 1; i >= 0; i--) if (String(rows[i].day) === String(day)) return rows[i];
  return null;
}
function dayNavHTML(day){
  var today = nowISO();
  var isToday = String(normDay(day) || '') >= String(today);
  return '<div class="card tight"><div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">' +
    '<button class="btn sm" data-act="dayNav" data-k="-1">◀ اليوم السابق</button>' +
    dateInputHTML(day, 'dayPick', ' style="max-width:170px"') +
    '<button class="btn sm" data-act="dayNav" data-k="1"' + (isToday ? ' disabled title="مفيش أيام بعد النهارده"' : '') + '>اليوم التالي ▶</button>' +
    '<button class="btn sm ghost" data-act="dayToday"' + (isToday ? ' disabled title="إنت على النهارده"' : '') + '>اليوم</button>' +
    '<div class="spacer"></div><span class="hint">' + dayName(day) + ' · ' + fmtDate(day) + '</span>' +
    '</div></div>';
}
/* تقسيم النقد بطريقة الدفع ليوم معين — من رؤوس الفواتير */
function dayPayBreakdown(day){
  var out = { cash: {n:0, amt:0}, instapay: {n:0, amt:0}, vodafone: {n:0, amt:0}, card: {n:0, amt:0}, credit: {n:0, amt:0} };
  T('invs').forEach(function(hd){
    if (String(hd.invoice_date || '').slice(0, 10) !== day) return;
    var m = String(hd.method || 'cash');
    var b = out[m] || out.cash;
    b.n += 1; b.amt = round2(b.amt + n(hd.total));
  });
  return out;
}
/* كل الأصناف المباعة في يوم — مجمّعة بالصنف */
function dayItemsAgg(day, q, sortKey){
  var g = {};
  T('daily_sales').forEach(function(l){
    if (String(l.date || '').slice(0, 10) !== day) return;
    var name = String(l.item_name || '');
    var code = String(l.item_code || '');
    if (q && (name + ' ' + code).toLowerCase().indexOf(q) < 0) return;
    var k = code ? code + '|' + name : name;
    if (!g[k]) g[k] = { name: name, code: code, qty: 0, back: 0, net: 0, total: 0, invs: [] };
    var x = g[k];
    x.qty = round3(x.qty + n(l.count));
    x.back = round3(x.back + n(l.back_count));
    x.total = round2(x.total + n(l.total));
    if (String(l.invoice) && x.invs.indexOf(String(l.invoice)) < 0) x.invs.push(String(l.invoice));
  });
  var out = Object.keys(g).map(function(k){
    var x = g[k];
    x.net = round3(x.qty - x.back);
    x.price = x.qty ? round2(x.total / x.qty) : 0;
    return x;
  });
  out.sort(function(a, b){ return sortKey === 'qty' ? (b.net - a.net) : (b.total - a.total); });
  return out;
}
SCREENS.daily = function(){
  var day = normDay(S.ui.day) || nowISO();
  S.ui.day = day;
  var st = dayStats(day);
  var cl = closingOf(day);
  var isToday = (day === nowISO());
  var h = pageHead('الحركة اليومية', fmtDate(day) + ' · ' + dayName(day) + (isToday ? ' — اليوم' : ''),
    '<button class="btn primary sm" data-act="dayClose">تقفيلة اليوم</button>' +
    '<button class="btn sm" data-act="dayPrint">طباعة A4</button>' +
    '<button class="btn sm" data-act="dayPrintSmall">طباعة 80مم</button>');
  h += dayNavHTML(day);
  h += '<div class="kpis" style="grid-template-columns:repeat(4,1fr)">' +
    kpi('عدد الفواتير', fmt(st.invoices), fmt(st.lines) + ' سطر بيع', 'brand') +
    kpi('إجمالي بيع اليوم', fmt(st.total), 'قبل المرتجعات') +
    kpi('إجمالي الخصم', fmt(st.discount), 'خصم على الفواتير') +
    kpi('المدفوع نقدي', fmt(st.cash), 'فواتير نقدية', 'ok') +
    kpi('انستا باي', fmt(st.instapay || 0), 'تحويل فوري', '') +
    kpi('فودافون كاش', fmt(st.vodafone || 0), 'محفظة إلكترونية', '') +
    (st.card ? kpi('شبكة (قديم)', fmt(st.card), 'فواتير قديمة', '') : '') +
    kpi('الآجل', fmt(st.credit), 'فواتير على الحساب', st.credit ? 'warn' : '') +
    kpi('المتبقي على العملاء', fmt(st.remain), 'لم يُحصَّل بعد', st.remain ? 'bad' : '') +
    kpi('عدد الأصناف المباعة', fmt(st.items), 'قطعة') +
    kpi('فواتير ملغية', fmt(st.cancelled), 'من سجل المحذوف', st.cancelled ? 'bad' : '') +
    '</div>';

  /* حركة اليوم الشاملة — كل سطر بيفتح صفحته */
  var dayBuys = sumBy(T('items_purchases').filter(function(r){ return String(r.date || '').slice(0,10) === day; }), 'total');
  var dayCollected = n(st.collected);
  /* الصافي = (مبيعات نقدية + تحصيل آجل) − مرتجعات − مصروفات. الآجل غير المحصّل ما يدخلش كاش. */
  var cashSales = round2(n(st.total) - n(st.credit));
  var netMove = round2(cashSales + dayCollected - n(st.returns) - n(st.expenses));
  h += '<div class="card"><div class="card-h"><h2>حركة اليوم</h2><div class="spacer"></div>' +
    '<span class="hint">كل سطر بيفتح صفحته</span></div>' +
    '<div class="list-row" data-act="go" data-route="pos" style="cursor:pointer"><div class="g"><b>مبيعات</b><span>' + fmt(st.invoices) + ' فاتورة</span></div><b>' + fmt(st.total) + '</b></div>' +
    '<div class="list-row" data-act="go" data-route="returns" style="cursor:pointer"><div class="g"><b>مرتجعات بيع</b><span>بتتخصم من الصافي</span></div><b style="color:#b45309">− ' + fmt(st.returns) + '</b></div>' +
    '<div class="list-row" data-act="go" data-route="purchases" style="cursor:pointer"><div class="g"><b>مشتريات</b><span>بضاعة داخلة</span></div><b>' + fmt(dayBuys) + '</b></div>' +
    '<div class="list-row" data-act="go" data-route="expenses" style="cursor:pointer"><div class="g"><b>مصروفات</b><span>بدون المرتجعات</span></div><b style="color:#b91c1c">− ' + fmt(st.expenses) + '</b></div>' +
    '<div class="list-row" data-act="go" data-route="customers" style="cursor:pointer"><div class="g"><b>تحصيل آجل</b><span>دفعات واردة اليوم</span></div><b style="color:#15803d">+' + fmt(dayCollected) + '</b></div>' +
    '<div class="list-row" style="background:#f8fafc"><div class="g"><b>صافي الحركة</b><span>مبيعات نقدية + تحصيل آجل − مرتجعات − مصروفات</span></div><b style="font-size:17px">' + fmt(netMove) + '</b></div>' +
    '</div>';

  /* ---------- الخزنة/الدرج: النقد مقسّم بطريقة الدفع ---------- */
  var pay = dayPayBreakdown(day);
  /* 2.1.61: المحصّل = فواتير اليوم + تحصيل الآجل النهارده (دفعات واردة) */
  var collected = round2(pay.cash.amt + pay.instapay.amt + pay.vodafone.amt + (pay.card ? pay.card.amt : 0) + n(st.collected));
  /* رد المرتجع كاش النهارده — بيتخصم من الدرج */
  var dayRefundCash = 0;
  (T('back_sales') || []).forEach(function(r){
    if (String(r.back_date || '').slice(0, 10) !== day) return;
    var m = String(r.refund_method || 'cash');
    if (m === 'cash' || m === '') dayRefundCash = round2(dayRefundCash + n(r.refund || r.refund_amount || 0));
  });
  h += '<div class="card"><div class="card-h"><h2>الخزنة / الدرج</h2><div class="spacer"></div>' +
    '<span class="hint">كل طريقة بمبلغها وعدد فواتيرها</span></div>' +
    tableHTML([{label:'طريقة الدفع'},{label:'فواتير',cls:'num'},{label:'المبلغ',cls:'num'},{label:'ملاحظة'}], [
      { cells: ['<b>نقدي</b>', fmt(pay.cash.n), '<b>' + fmt(pay.cash.amt) + '</b>', 'داخل الدرج'] },
      { cells: ['انستا باي', fmt(pay.instapay.n), '<b>' + fmt(pay.instapay.amt) + '</b>', 'تحويل فوري'] },
      { cells: ['فودافون كاش', fmt(pay.vodafone.n), '<b>' + fmt(pay.vodafone.amt) + '</b>', 'محفظة إلكترونية'] },
      (pay.card && (pay.card.n || pay.card.amt) ? { cells: ['شبكة (قديم)', fmt(pay.card.n), fmt(pay.card.amt), 'فواتير قديمة'] } : null),
      { cells: ['<b>إجمالي المحصّل فعليًا</b>', '', '<b style="color:#15803d">' + fmt(collected) + '</b>', 'فواتير اليوم + تحصيل آجل ' + fmt(n(st.collected))] },
      { cells: ['آجل', fmt(pay.credit.n), '<b style="color:#b45309">' + fmt(pay.credit.amt) + '</b>', 'مش محصّل — على الحساب'] }
    ].filter(Boolean), { icon: 'wallet' }) +
    '<div class="tsub" style="margin-top:6px">الآجل مش داخل الدرج. المحصّل من الآجل النهارده: <b>' + fmt(st.collected) + '</b></div>' +
    '</div>';

  /* ---------- المعادلة ---------- */
  var netSales = round2(n(st.total) - n(st.returns));
  var creditUnpaid = round2(n(st.credit) - n(st.collected));
  /* 2.1.61: الدرج = نقدي + فودافون + تحصيل آجل − مصروفات − رد مرتجع كاش */
  var drawer = round2(pay.cash.amt + pay.vodafone.amt + n(st.collected) - n(st.expenses) - dayRefundCash);
  h += '<div class="card"><div class="card-h"><h2>المعادلة</h2><div class="spacer"></div><span class="hint">كل رقم من حركة اليوم نفسه</span></div>' +
    '<div class="list-row"><div class="g"><b>صافي المبيعات</b><span>مبيعات ' + fmt(st.total) + ' − مرتجعات ' + fmt(st.returns) + '</span></div><b>' + fmt(netSales) + '</b></div>' +
    '<div class="list-row"><div class="g"><b>المحصّل</b><span>نقدي + انستا + فودافون</span></div><b style="color:#15803d">' + fmt(collected) + '</b></div>' +
    '<div class="list-row"><div class="g"><b>الآجل</b><span>مبيعات آجلة ' + fmt(st.credit) + ' − اتحصّل منها ' + fmt(st.collected) + ' — مش محصّل</span></div><b style="color:#b45309">' + fmt(creditUnpaid) + '</b></div>' +
    '<div class="list-row" style="background:#f8fafc"><div class="g"><b>الدرج المتوقع</b><span>نقدي ' + fmt(pay.cash.amt) + ' + فودافون ' + fmt(pay.vodafone.amt) + ' + تحصيل آجل ' + fmt(n(st.collected)) + ' − مصروفات ' + fmt(st.expenses) + ' − رد مرتجع ' + fmt(dayRefundCash) + '</span></div><b style="font-size:17px">' + fmt(drawer) + '</b></div>' +
    '<div class="list-row"><div class="g"><b>توريد اليوم</b><span>فواتير التوريد (بضاعة داخلة)</span></div><b>' + fmt(dayBuys) + '</b></div>' +
    '</div>';

  /* ---------- كل الأصناف اللي اتباعت النهاردة ---------- */
  var items = dayItemsAgg(day, String(S.ui.dayQ || '').trim().toLowerCase(), S.ui.daySort || 'total');
  var grandQty = 0, grandTotal = 0;
  items.forEach(function(x){ grandQty += x.net; grandTotal += x.total; });
  h += '<div class="card"><div class="card-h"><h2>الأصناف المباعة</h2><div class="spacer"></div>' +
    '<button class="btn sm ' + ((S.ui.daySort || 'total') === 'total' ? 'primary' : 'ghost') + '" data-act="daySort" data-k="total">ترتيب بالإجمالي</button>' +
    '<button class="btn sm ' + (S.ui.daySort === 'qty' ? 'primary' : 'ghost') + '" data-act="daySort" data-k="qty">ترتيب بالكمية</button></div>' +
    '<div class="search"><input class="inp" placeholder="بحث بالصنف أو الكود" value="' + esc(S.ui.dayQ || '') + '" data-act="dayQ"></div>' +
    tableHTML([{label:'الصنف'},{label:'الكمية',cls:'num'},{label:'مرتجع',cls:'num'},{label:'الصافي',cls:'num'},{label:'سعر الوحدة',cls:'num'},{label:'الإجمالي',cls:'num'},{label:'الفواتير'}],
      items.map(function(x){
        return { cells: [ esc(x.name) + (x.code ? '<div class="tsub" style="font-size:10.5px">' + esc(x.code) + '</div>' : ''),
          fmt(x.qty), fmt(x.back), '<b>' + fmt(x.net) + '</b>', fmt(x.price), fmt(x.total), esc(x.invs.slice(0, 4).join(' · ') + (x.invs.length > 4 ? ' …' : '')) ] };
      }), { icon: 'box', empty: 'مفيش أصناف اتباعت في اليوم ده' }) +
    '<div class="tsub" style="margin-top:6px">إجمالي الكميات الصافية <b>' + fmt(grandQty) + '</b> · إجمالي المبيعات <b>' + fmt(grandTotal) + '</b></div>' +
    '</div>';

  /* تقفيلة اليوم */
  var diff = cl ? round2(st.total - n(cl.total)) : 0;
  h += '<div class="card"><div class="card-h"><h2>تقفيلة اليوم</h2><div class="spacer"></div>' +
    (cl ? '<span class="pill ok">مقفلة</span>' : '<span class="pill warn">مفتوحة</span>') + '</div>';
  if (!cl){
    h += '<div class="tsub" style="line-height:1.6">هذا اليوم ما زال مفتوحًا. عند تنفيذ «تقفيلة اليوم» يثبّت البرنامج أرقام اليوم كما هي، ' +
      'ويمكن الرجوع إليها في أي وقت من القائمة أدناه.</div>';
  } else {
    h += '<div class="grid2" style="margin-bottom:8px">' +
      '<div class="list-row"><div class="g"><b>إجمالي مقفول</b><span>' + fmtDate(cl.day) + '</span></div><b>' + fmt(cl.total) + ' ج.م</b></div>' +
      '<div class="list-row"><div class="g"><b>الصافي بعد المرتجعات والمصروفات</b><span>مرتجعات ' + fmt(cl.returns) + ' · مصروفات ' + fmt(cl.expenses) + '</span></div><b>' + fmt(cl.net) + ' ج.م</b></div>' +
      '</div>' +
      '<div class="tsub">عدد الفواتير ' + fmt(cl.invoices) + ' · قطع ' + fmt(cl.items) + ' · كاش ' + fmt(cl.cash) +
      ' · انستا ' + fmt(cl.instapay || 0) + ' · فودافون ' + fmt(cl.vodafone || 0) +
      (cl.card ? ' · شبكة ' + fmt(cl.card) : '') + ' · آجل ' + fmt(cl.credit) +
      (cl.cashDiff != null ? ' · فرق الدرج ' + fmt(cl.cashDiff) + (cl.cashWhy ? ' (' + esc(cl.cashWhy) + ')' : '') : '') +
      ' · مقفلة ' + esc(String(cl.at || '').replace('T', ' ').slice(0, 16)) + (cl.user ? ' · ' + esc(cl.user) : '') + '</div>';
    if (Math.abs(diff) >= 0.01)
      h += '<div class="note warn" style="margin-top:8px">يوجد فرق بعد التقفيلة: <b>' + fmt(diff) + ' ج.م</b> — تغيّرت أرقام اليوم بعد إقفالها. ' +
        'اضغط «تقفيلة اليوم» مرة أخرى لتحديثها.</div>';
  }
  h += '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">' +
    '<button class="btn primary sm" data-act="dayClose">' + (cl ? 'تحديث التقفيلة' : 'تقفيلة اليوم') + '</button>' +
    '<button class="btn sm" data-act="dayItemsReport">تفصيل مبيعات الأصناف في التقارير</button>' +
    '</div></div>';

  /* آخر التقفيلات */
  var closings = T('closing').slice().sort(function(a, b){ return String(b.day) > String(a.day) ? 1 : -1; }).slice(0, 14);
  h += '<div class="card"><div class="card-h"><h2>آخر التقفيلات</h2><div class="spacer"></div>' +
    '<span class="hint">اضغط على أي يوم لعرض تقفيلته</span></div>';
  h += tableHTML([{label:'التاريخ'},{label:'اليوم'},{label:'فواتير',cls:'num'},{label:'الإجمالي',cls:'num'},{label:'كاش',cls:'num'},{label:'آجل',cls:'num'},{label:'الصافي',cls:'num'}],
    closings.map(function(c){
      return { attrs: ' class="rowlink" data-act="dayOpen" data-day="' + esc(c.day) + '"',
        cells: [ fmtDate(c.day), dayName(c.day), fmt(c.invoices), '<b>' + fmt(c.total) + '</b>', fmt(c.cash), fmt(c.credit), fmt(c.net) ] };
    }), { icon:'receipt', empty:'لا توجد تقفيلات بعد — نفّذ أول تقفيلة من الأعلى' });
  h += '</div>';
  return h;
};
ACT.dayNav = function(d){
  var k = parseInt(d.k, 10) || 0;
  if (k > 0){
    var cur = normDay(S.ui.day) || nowISO();
    if (String(cur) >= String(nowISO())) return toast('مفيش أيام بعد النهارده', 'warn');
  }
  var day = normDay(S.ui.day) || nowISO();
  S.ui.day = addDays(day, parseInt(d.k, 10) || 0);
  render();
};
ACT.dayQ = function(d, el){ S.ui.dayQ = el.value; clearTimeout(S.ui.dayT); S.ui.dayT = setTimeout(render, 220); };
ACT.daySort = function(d){ S.ui.daySort = d.k === 'qty' ? 'qty' : 'total'; render(); };
ACT.dayPrintSmall = function(){ ACT.dayPrint('80'); };
ACT.dayPick = function(d, el){ var v = parseDateText(el.value); S.ui.day = v || S.ui.day || nowISO(); render(); };
ACT.dayToday = function(){ S.ui.day = nowISO(); render(); };
ACT.dayOpen = function(d){ S.ui.day = normDay(d.day) || nowISO(); render(); };
ACT.dayItemsReport = function(){
  var day = normDay(S.ui.day) || nowISO();
  S.ui.stTab = 'items'; S.ui.stFrom = day; S.ui.stTo = day;
  go('stats');
};
function drawerExpected(st){
  var extra = Math.max(0, round2(st.collected - st.cash - n(st.card || 0) - n(st.instapay || 0) - n(st.vodafone || 0)));
  return round2(st.cash + extra - st.returns - st.expenses);
}
ACT.dayClose = function(){
  var day = normDay(S.ui.day) || nowISO();
  var st = dayStats(day);
  var prev = closingOf(day);
  var expected = drawerExpected(st);
  openModal({
    title: 'تقفيلة ' + fmtDate(day),
    body:
      '<div class="tsub" style="line-height:1.7;margin-bottom:10px">' +
        fmt(st.invoices) + ' فاتورة · إجمالي بيع <b>' + fmt(st.total) + '</b> ج.م · كاش <b>' + fmt(st.cash) + '</b>' +
        (st.credit ? ' · آجل <b>' + fmt(st.credit) + '</b>' : '') +
        (st.instapay ? ' · انستا باي <b>' + fmt(st.instapay) + '</b>' : '') +
        (st.vodafone ? ' · فودافون كاش <b>' + fmt(st.vodafone) + '</b>' : '') +
        (st.returns ? ' · مرتجعات <b>' + fmt(st.returns) + '</b>' : '') +
        (st.expenses ? ' · مصروفات <b>' + fmt(st.expenses) + '</b>' : '') + '</div>' +
      '<div class="note info" style="margin-bottom:10px">المتوقع في الدرج: <b>' + fmt(expected) + ' ج.م</b> ' +
        '(كاش اليوم + تحصيلات − مرتجعات − مصروفات)</div>' +
      '<div class="grid2">' +
        '<div class="field"><label>النقدية المعدودة في الدرج</label>' +
          '<input class="inp" id="dr-count" inputmode="decimal" data-autofocus value="' + esc(prev && prev.cashCounted != null ? prev.cashCounted : String(expected)) + '"></div>' +
        '<div class="field"><label>فرق النقدية</label><div class="inp" id="dr-diff" style="background:#f8fafc">0</div></div>' +
      '</div>' +
      '<div class="tsub" id="dr-note" style="margin-top:6px"></div>' +
      (n(st.card) > 0
        ? '<div class="grid2" style="margin-top:10px">' +
            '<div class="field"><label>مبالغ شبكة (قديم) المحصّلة (مسجل ' + fmt(st.card) + ')</label>' +
              '<input class="inp" id="dr-card" inputmode="decimal" value="' + esc(prev && prev.cardCounted != null ? prev.cardCounted : String(st.card)) + '"></div>' +
            '<div class="field"><label>فرق الشبكة</label><div class="inp" id="dr-cdiff" style="background:#f8fafc">0</div></div>' +
          '</div>' : '') +
      ((n(st.instapay) + n(st.vodafone)) > 0
        ? '<div class="note info" style="margin-top:10px">مبالغ المحافظ (غير نقدية — لا تُحسب في الدرج): ' +
            'انستا باي <b>' + fmt(st.instapay) + '</b>' +
            (n(st.vodafone) ? ' · فودافون كاش <b>' + fmt(st.vodafone) + '</b>' : '') + '</div>' : '') +
      '<div class="field" style="margin-top:10px"><label>سبب العجز أو الزيادة (عند وجود فرق)</label>' +
        '<input class="inp" id="dr-why" value="' + esc(prev && prev.cashWhy ? prev.cashWhy : '') + '" placeholder="مثال: باقي عميل، فرق عدّ"></div>' +
      (prev ? '<div class="note warn" style="margin-top:10px">توجد تقفيلة سابقة (' + fmt(prev.total) + ') — ستُحدَّث بالأرقام الحالية.</div>' : ''),
    actions: '<button class="btn" data-act="modalClose">إلغاء</button>' +
      '<button class="btn primary" data-act="dayCloseOk">' + (prev ? 'تحديث التقفيلة' : 'قفل اليوم') + '</button>'
  });
  window.__drv = { day: day, st: st, expected: expected, prev: prev };
  var inp = document.getElementById('dr-count');
  if (inp){
    var upd = function(){
      var v = n(inp.value), d = round2(v - expected);
      var el = document.getElementById('dr-diff');
      el.textContent = (d > 0 ? '+' : '') + fmt(d);
      el.style.color = Math.abs(d) < 0.01 ? '#0f766e' : '#c62828';
      var note = document.getElementById('dr-note');
      note.innerHTML = Math.abs(d) < 0.01 ? 'الدرج مطابق تمامًا' :
        (d > 0 ? 'زيادة ' + fmt(d) + ' ج.م عن المتوقع' : 'نقص ' + fmt(Math.abs(d)) + ' ج.م عن المتوقع');
    };
    inp.addEventListener('input', upd);
    var cinp = document.getElementById('dr-card');
    if (cinp){
      var cupd = function(){
        var d2 = round2(n(cinp.value) - n(st.card));
        var el2 = document.getElementById('dr-cdiff');
        el2.textContent = (d2 > 0 ? '+' : '') + fmt(d2);
        el2.style.color = Math.abs(d2) < 0.01 ? '#0f766e' : '#c62828';
      };
      cinp.addEventListener('input', cupd); cupd();
    }
    upd();
  }
};
ACT.dayCloseOk = function(){
  var w = window.__drv;
  if (!w) return;
  var st = w.st, day = w.day, prev = w.prev;
  var counted = n((document.getElementById('dr-count') || {}).value);
  var diff = round2(counted - w.expected);
  var cardCounted = n((document.getElementById('dr-card') || {}).value);
  var cardDiff = round2(cardCounted - n(st.card));
  var why = ((document.getElementById('dr-why') || {}).value || '').trim();
  if (Math.abs(diff) >= 0.01 && !why) return toast('اكتب سبب العجز/الزيادة الأول', 'bad');
  var obj = {
    day: day, invoices: st.invoices, total: s(st.total), discount: s(st.discount),
    cash: s(st.cash), credit: s(st.credit), remain: s(st.remain), items: s(st.items),
    cancelled: st.cancelled, returns: s(st.returns), expenses: s(st.expenses), net: s(st.net),
    cashExpected: s(w.expected), cashCounted: s(counted), cashDiff: s(diff), cashWhy: why,
    card: s(st.card), cardCounted: s(cardCounted), cardDiff: s(cardDiff),
    instapay: s(st.instapay), vodafone: s(st.vodafone),
    user: currentUserName(),
    at: ymd(new Date()) + 'T' + [new Date().getHours(), new Date().getMinutes(), new Date().getSeconds()].map(function(x){ return String(x).padStart(2, '0'); }).join(':')
  };
  var ok = opWrite('تقفيلة', function(){
    if (prev){ for (var k in obj) txSet(prev, k, obj[k]); }
    else { txPush('closing', Object.assign({ id: uid('closing') }, obj)); }
    auditAdd('تقفيلة يوم', 'closing', day, prev ? fmt(prev.total) : '', fmt(st.total) + ' ج.م · فرق الدرج ' + fmt(diff), '');
    return 1;
  });
  if (!ok) return;
  closeModal(); render();
  toast('تمت تقفيلة ' + fmtDate(day) + ' — ' + fmt(st.total) + ' ج.م' + (Math.abs(diff) < 0.01 ? ' · الدرج مطابق' : ' · فرق الدرج ' + fmt(diff)), Math.abs(diff) < 0.01 ? 'ok' : 'warn');
};
ACT.dayPrint = function(size){
  var day = normDay(S.ui.day) || nowISO();
  var st = dayStats(day);
  var pay = dayPayBreakdown(day);
  var collected = round2(pay.cash.amt + pay.instapay.amt + pay.vodafone.amt + (pay.card ? pay.card.amt : 0));
  var netSales = round2(n(st.total) - n(st.returns));
  var creditUnpaid = round2(n(st.credit) - n(st.collected));
  var drawer = round2(pay.cash.amt + pay.vodafone.amt - n(st.expenses));
  var items = dayItemsAgg(day, '', 'total');
  var info = shopInfo();
  var small = String(size) === '80';
  var rows = [
    ['عدد الفواتير', fmt(st.invoices)],
    ['إجمالي بيع اليوم', fmt(st.total)],
    ['إجمالي الخصم', fmt(st.discount)],
    ['صافي المبيعات (بيع − مرتجع)', fmt(netSales)],
    ['نقدي', fmt(pay.cash.amt) + ' (' + fmt(pay.cash.n) + ' فاتورة)'],
    ['انستا باي', fmt(pay.instapay.amt) + ' (' + fmt(pay.instapay.n) + ' فاتورة)'],
    ['فودافون كاش', fmt(pay.vodafone.amt) + ' (' + fmt(pay.vodafone.n) + ' فاتورة)'],
    ['إجمالي المحصّل', fmt(collected)],
    ['آجل (مش محصّل)', fmt(creditUnpaid)],
    ['تحصيل آجل النهارده', fmt(st.collected)],
    ['مرتجعات', fmt(st.returns)],
    ['مصروفات', fmt(st.expenses)],
    ['توريد اليوم', fmt(sumBy(T('items_purchases').filter(function(r){ return String(r.date || '').slice(0,10) === day; }), 'total'))],
    ['الدرج المتوقع', fmt(drawer)]
  ];
  var body = '<div style="font-family:Cairo,Arial' + (small ? ';width:74mm' : '') + '">' +
    '<h3 style="margin:0 0 6px;font-size:' + (small ? '13px' : '16px') + '">حركة يوم ' + fmtDate(day) + ' — ' + dayName(day) + '</h3>' +
    (info.name ? '<div style="font-size:11px">' + esc(cleanShopName(info.name)) + '</div>' : '') +
    '<table style="width:100%;border-collapse:collapse;font-size:' + (small ? '10.5px' : '13px') + '">' +
    rows.map(function(r){ return '<tr><td style="border-bottom:1px solid #ddd;padding:3px">' + r[0] + '</td><td style="border-bottom:1px solid #ddd;padding:3px;text-align:left"><b>' + r[1] + '</b></td></tr>'; }).join('') +
    '</table>';
  if (items.length){
    body += '<div style="margin-top:8px;font-weight:700;font-size:' + (small ? '11px' : '13px') + '">الأصناف المباعة</div>' +
      '<table style="width:100%;border-collapse:collapse;font-size:' + (small ? '10px' : '12px') + '"><thead><tr><th style="text-align:right;border-bottom:1px solid #999">الصنف</th><th style="border-bottom:1px solid #999">الكمية</th><th style="border-bottom:1px solid #999">الإجمالي</th></tr></thead><tbody>' +
      items.map(function(x){ return '<tr><td style="border-bottom:1px solid #eee;padding:2px">' + esc(x.name) + '</td><td style="border-bottom:1px solid #eee;padding:2px;text-align:center">' + fmt(x.net) + '</td><td style="border-bottom:1px solid #eee;padding:2px;text-align:center">' + fmt(x.total) + '</td></tr>'; }).join('') +
      '</tbody></table>';
  }
  body += '</div>';
  if (small) return printDoc(body, 'receipt');
  printA4(body);
};

/* ---------- مسحوب النظام ---------- */
function gamaDefaultPw(){
  try { var ad = (T('app_data') || [])[0] || {}; return String(ad.gama_default_pw === undefined ? '' : ad.gama_default_pw) === '1'; } catch(e){ return false; }
}
SCREENS.withdrawn = function(){
  var rows = (T('withdrawn') || []).slice().reverse();
  var info = shopInfo();
  var users = T('permissions') || [];
  var admins = users.filter(function(u){ return String(u.admin) === '1'; }).length;
  var cfg = (typeof bkCfg === 'function' ? bkCfg() : {});
  var lastOk = cfg.lastOkAt ? fmtDate(cfg.lastOkAt) : '';
  var bkState = cfg.lastErr
    ? '<span class="ov-bad">آخر محاولة فشلت: ' + esc(cfg.lastErr) + '</span>'
    : (lastOk ? '<span class="ov-ok">آخر نسخة سليمة: ' + esc(lastOk) + '</span>'
              : '<span class="ov-warn">لا توجد نسخة احتياطية بعد</span>');
  var shopName = cleanShopName(info.name) || 'لم يُكتب اسم المحل بعد';
  var h = pageHead(ROUTES.withdrawn.title, 'نظرة عامة على إدارة البرنامج — المستخدمون · النسخ الاحتياطي · بيانات المحل · سجل المحذوفات');
  if (gamaDefaultPw()){
    h += '<div class="note warn" style="display:flex;gap:10px;align-items:center;flex-wrap:wrap">' +
      '<b>كلمة سر المدير لسه الافتراضية (gama / mm)</b>' +
      '<span style="opacity:.85">أي حد يعرفها يقدر يدخل البرنامج — غيّرها دلوقتي.</span>' +
      '<button class="btn primary sm" data-act="go" data-route="users">تغيير كلمة السر</button></div>';
  }
  h += '<div class="ov-grid">' +
    '<div class="ov-card"><div class="ov-h">' + icon('users', 18) + '<b>المستخدمون والصلاحيات</b></div>' +
      '<div class="ov-big">' + users.length + '</div>' +
      '<div class="ov-sub">' + (users.length ? (users.length === 1 ? 'مستخدم واحد' : (users.length === 2 ? 'مستخدمان' : users.length + ' مستخدمين')) + ' · ' + (admins === 1 ? 'مدير واحد' : admins === 2 ? 'مديران' : admins + ' مديرين') : 'لا يوجد مستخدمون') + '</div>' +
      '<button class="btn sm" data-act="go" data-route="settings">إدارة المستخدمين</button></div>' +
    '<div class="ov-card"><div class="ov-h">' + icon('save', 18) + '<b>النسخ الاحتياطي</b></div>' +
      '<div class="ov-big">' + (cfg.lastSize ? Math.round(cfg.lastSize / 1024) + ' ك.ب' : '—') + '</div>' +
      '<div class="ov-sub">' + bkState + '<br>' + (cfg.dir ? esc(cfg.dir) : '<span class="ov-warn">لم يُحدَّد مسار الحفظ</span>') + '</div>' +
      '<button class="btn sm" data-act="openBackup">إعدادات النسخ</button></div>' +
    '<div class="ov-card"><div class="ov-h">' + icon('shop', 18) + '<b>بيانات المحل</b></div>' +
      '<div class="ov-big" style="font-size:17px">' + esc(shopName) + '</div>' +
      '<div class="ov-sub">' + (info.phone ? 'ت: ' + esc(info.phone) : 'لا يوجد رقم تليفون') + '<br>' + (info.address ? esc(info.address) : 'لا يوجد عنوان') + '</div>' +
      '<button class="btn sm" data-act="go" data-route="settings">تعديل البيانات</button></div>' +
    '<div class="ov-card"><div class="ov-h">' + icon('trash', 18) + '<b>سجل المحذوفات</b></div>' +
      '<div class="ov-big">' + rows.length + '</div>' +
      '<div class="ov-sub">' + (rows.length ? 'آخر حذف: ' + esc(fmtDate(rows[0].date)) : 'لا يوجد حذف مسجَّل — كل إلغاء يُسجَّل صاحبه وسببه') + '</div>' +
      '<a class="btn sm" href="#ov-del">عرض السجل</a></div>' +
  '</div>';
  h += '<div class="ov-links">' +
    '<button class="btn sm ghost" data-act="go" data-route="selfcheck">الفحص الذاتي</button>' +
    '<button class="btn sm ghost" data-act="go" data-route="auditlog">سجل التدقيق</button>' +
    '<button class="btn sm ghost" data-act="go" data-route="dups">تقرير التكرارات</button>' +
    '<button class="btn sm ghost" data-act="go" data-route="appearance">إعدادات الشكل</button>' +
  '</div>';
  h += '<div class="ov-sec" id="ov-del"><b>سجل المحذوفات</b><span>' + (rows.length ? rows.length + ' سجل' : 'فارغ') + '</span></div>';
  if (!rows.length){
    h += '<div class="awg-box" style="padding:0">' + emptyBox('trash', 'لا توجد أي عناصر محذوفة من النظام. كل إلغاء يُسجَّل صاحبه وسببه ويظهر هنا.') + '</div>';
  } else {
    h += '<div class="awg-box" style="padding:0">' + tableHTML([{label:'التاريخ'},{label:'النوع'},{label:'المرجع'},{label:'السبب'},{label:'المستخدم'}],
      rows.map(function(r){ return { cells: [ fmtDate(r.date), esc(r.kind || ''), esc(r.ref || ''), esc(r.reason || ''), esc(r.user || '') ] }; })) + '</div>';
  }
  return h;
};


/* صوت قصير للتنبيه (كود مش موجود) */
function beep(){
  try {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    var c = new AC(), o = c.createOscillator(), g = c.createGain();
    o.frequency.value = 880; g.gain.value = 0.08; o.connect(g); g.connect(c.destination);
    o.start(); setTimeout(function(){ try { o.stop(); c.close(); } catch(e){} }, 130);
  } catch(e){}
}
/* كاشف الباركود بيكتب أسرع من الكيبورد: نلتقط الأكواد اللي بتيجي بسرعة حتى لو الخانة مش focused */
function scannerKeyInit(){
  if (window.__scanBound) return;
  window.__scanBound = true;
  var buf = '', last = 0;
  document.addEventListener('keydown', function(e){
    if (S.route !== 'pos') return;
    var t = e.target || {};
    var inField = /^(INPUT|TEXTAREA|SELECT)$/.test(String(t.tagName || ''));
    var now = Date.now();
    if (now - last > 700) buf = '';
    last = now;
    if (e.key === 'Enter'){
      var code = String(buf || '').trim();
      buf = '';
      if (code.length >= 4 && !(inField && String(t.id || '') === 'awg-q')){ awgScanAdd(code); }
      return;
    }
    if (e.key && e.key.length === 1 && !e.ctrlKey && !e.altKey && !e.metaKey){
      if (!inField || String(t.id || '') === 'awg-q') buf += e.key;
    }
  }, true);
}
function awgScanAdd(code){
  code = String(code || '').trim();
  if (!code) return;
  var low = code.toLowerCase();
  var exact = T('item').filter(function(it){ return String(it.code == null ? '' : it.code).trim().toLowerCase() === low; });
  var hit = exact.length ? exact[0] : null;
  if (!hit){
    var rows = awgItems().filter(function(it){ return String(it.code || '').toLowerCase().indexOf(low) === 0 || String(it.name || '').toLowerCase().indexOf(low) >= 0; });
    if (!rows.length){ toast('مفيش صنف بالكود ده: ' + code, 'warn'); beep(); return; }
    hit = rows[0];
  }
  ACT.posAdd({ id: hit.id });
  var q = document.getElementById('awg-q'); if (q){ q.value = ''; try { q.focus(); } catch(e){} }
}
/* زرار «مسح بالكاميرا» — نسخة الويب على الموبايل */
ACT.cameraScan = function(){
  if (!('BarcodeDetector' in window)) return toast('المتصفح ده مش بيدعم قراءة الباركود بالكاميرا — استخدم كاشف الباركود أو اكتب الكود', 'warn');
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return toast('الكاميرا مش متاحة على الجهاز ده', 'warn');
  navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } }).then(function(stream){
    openModal({
      title: 'مسح بالكاميرا',
      body: '<div class="note info">وجّه الكاميرا على الباركود — بيتقرأ أوتوماتيك.</div>' +
        '<video id="cam-v" autoplay playsinline style="width:100%;border-radius:10px;background:#000"></video>' +
        '<div class="tsub" id="cam-info">جارٍ التشغيل…</div>',
      actions: '<button class="btn" data-act="cameraStop">إلغاء</button>'
    });
    var v = document.getElementById('cam-v');
    if (v) v.srcObject = stream;
    var det = new window.BarcodeDetector();
    var stop = false;
    window.__camStop = function(){ stop = true; try { stream.getTracks().forEach(function(t){ t.stop(); }); } catch(e){} };
    (function tick(){
      if (stop || !document.getElementById('cam-v')) { try { stream.getTracks().forEach(function(t){ t.stop(); }); } catch(e){} return; }
      det.detect(v).then(function(codes){
        if (codes && codes.length){
          var val = codes[0].rawValue;
          stop = true; try { stream.getTracks().forEach(function(t){ t.stop(); }); } catch(e){}
          closeModal(); awgScanAdd(val);
          return;
        }
        setTimeout(tick, 350);
      }).catch(function(){ setTimeout(tick, 600); });
    })();
  }).catch(function(e){
    toast('تعذّر فتح الكاميرا: ' + ((e && e.message) || 'مرفوضة من المتصفح'), 'bad');
  });
};
ACT.cameraStop = function(){ try { if (window.__camStop) window.__camStop(); } catch(e){} closeModal(); };
/* ربط البحث والمدفوع بالكتابة المباشرة */
SCREENS.posAfter = function(){
  scannerKeyInit();
  var qq = document.getElementById('awg-q');
  if (qq && !document.querySelector('#modal-root .msheet')){ try { qq.focus(); } catch(e){} }
  var tb = document.getElementById('awg-items');
  if (tb && !tb.__bound){
    tb.__bound = true;
    var lastTap = { id: null, t: 0 };
    tb.addEventListener('click', function(e){
      var el = e.target.closest ? e.target.closest('.ptile[data-tile], tr[data-id]') : null;
      if (!el) return;
      var id = el.getAttribute('data-tile') || el.getAttribute('data-id');
      if (!id) return;
      /* ضغطة واحدة = تحديد بس (الافتراضي ضغطتين للإضافة — حماية من الضغط بالغلط) */
      if (addMode() === 'single'){ ACT.posAdd({ id: id }); return; }
      var now = Date.now();
      if (lastTap.id === id && (now - lastTap.t) < 500){ lastTap.id = null; lastTap.t = 0; ACT.posAdd({ id: id }); return; }
      lastTap.id = id; lastTap.t = now;
      try {
        document.querySelectorAll('.ptile.tap').forEach(function(x){ x.classList.remove('tap'); });
        el.classList.add('tap');
      } catch(err){}
    });
  }
  var q = document.getElementById('awg-q');
  if (q) q.addEventListener('input', function(){
    awgState().q = q.value;
    var b = document.getElementById('awg-items');
    if (b) b.innerHTML = awgItemsHTML();
  });
  /* Enter بعد قراءة الباركود: صنف واحد مطابق → ينزل في الفاتورة · أكتر من واحد → القائمة زي ما هي */
  if (q) q.addEventListener('keydown', function(e){
    if (e.key !== 'Enter' && e.keyCode !== 13) return;
    e.preventDefault();
    var val = String(q.value || '').trim();
    if (!val) return;
    var a = awgState();
    /* 1) كود مطابق تمامًا → هو المقصود، حتى لو أكواد تانية بتبدأ بنفس الحروف */
    var low = val.toLowerCase();
    var exact = T('item').filter(function(it){ return String(it.code == null ? '' : it.code).trim().toLowerCase() === low; });
    var hit = null;
    if (exact.length >= 1){
      hit = exact[0];
      if (exact.length > 1) toast('أكتر من صنف ليه نفس الكود ' + val + ' — أضفنا الأول (' + hit.name + ')', 'warn');
    }
    else {
        a.q = val; a._ck = null; a._rows = null;
      var rows = awgItems();
      if (!rows.length){ toast('مفيش صنف بالكود ده: ' + val, 'warn'); try { beep(); } catch(e){} return; }
      hit = rows[0];                                /* أكتر من مطابق → الأول + القايمة تفضل ظاهرة */
      if (rows.length > 1) toast('أكتر من صنف بيطابق «' + val + '» — أضفنا الأول (' + hit.name + ')', 'warn');
    }
    a.q = ''; a._ck = null; a._rows = null;
    ACT.posAdd({ id: hit.id });
    S.ui.posQ = ''; awgState().q = '';
    var q2 = document.getElementById('awg-q');
    if (q2){ q2.value = ''; try { q2.focus(); q2.select(); } catch(err){} }
    setTimeout(function(){ var q3 = document.getElementById('awg-q'); if (q3){ q3.value = ''; try { q3.focus(); } catch(e){} } }, 90);
  });
  var p = document.getElementById('awg-paid');
  if (p) p.addEventListener('input', function(){ awgState().paid = n(p.value) || 0; awgFadel(); });
  var sl = document.getElementById('awg-qty');
  if (sl) sl.addEventListener('input', function(){
    var a = awgState(), i = a.sel >= 0 ? a.sel : S.cart.length - 1;
    if (S.cart[i]){ S.cart[i].qty = n(sl.value) || 1; var c = document.getElementById('awg-cart'); if (c) c.innerHTML = awgCartHTML(); var t = document.getElementById('awg-tot'); if (t) t.innerHTML = awgTotHTML(); }
  });
};


/* ---------- تحديث شاشة البيع بعد أي تغيير في السلة ----------
   refreshPos الأصلية (screens1) بتحدّث شاشة screens1 بس، فكانت سطور الفاتورة
   على شاشة البيع (awg) ما بتتحدّثش بعد إضافة صنف تاني. */
var __posRefreshBase = refreshPos;
refreshPos = function(){
  try { __posRefreshBase(); } catch(e){}
  var c = document.getElementById('awg-cart'); if (c) c.innerHTML = awgCartHTML();
  var t = document.getElementById('awg-tot'); if (t) t.innerHTML = awgTotHTML();
  var b = document.getElementById('awg-totbox'); if (b) b.textContent = fmt(cartTotals(S.cart, S.cartDiscount).total);
  var f = document.querySelector('.awg-finish'); if (f) f.disabled = !S.cart.length;
  var ks = ['hold','price','del'];
  for (var i = 0; i < ks.length; i++){
    var el = document.querySelector('.awg-acts .awg-b.' + ks[i]);
    if (el) el.disabled = !S.cart.length;
  }
};

/* ---------- تقرير التكرارات ---------- */
function dupGroups(includeKept){
  var byCode = {}, keep = {};
  (T('dup_keep') || []).forEach(function(k){ keep[String(k.code || '').toLowerCase()] = k; });
  T('item').forEach(function(it){
    var c = String(it.code == null ? '' : it.code).trim().toLowerCase();
    if (!c || String(it.merged_into || '')) return;
    (byCode[c] = byCode[c] || []).push(it);
  });
  return Object.keys(byCode).filter(function(c){ return byCode[c].length > 1 && (includeKept || !keep[c]); })
    .sort(function(a, b){ return byCode[b].length - byCode[a].length; })
    .map(function(c){ return { code: byCode[c][0].code, key: c, items: byCode[c] }; });
}
SCREENS.dups = function(){
  var showKept = !!S.ui.dupsKept;
  var groups = dupGroups(showKept);
  var items = groups.reduce(function(a, g){ return a + g.items.length; }, 0);
  var kept = (T('dup_keep') || []).length;
  var h = pageHead('تقرير التكرارات', 'كل كود يحمله أكثر من صنف — قرار لكل واحد دون تغيير أي فاتورة قديمة',
    '<button class="btn sm" data-act="dupsToggle">' + (showKept ? 'إخفاء ما تم البت فيه' : 'عرض ما تم البت فيه') + '</button>');
  h += '<div class="kpis" style="grid-template-columns:repeat(3,1fr)">' +
    kpi('أكواد مكررة', fmt(groups.length), 'بحاجة إلى قرار', groups.length ? 'warn' : 'ok') +
    kpi('أصناف متأثرة', fmt(items), 'تحمل نفس الكود') +
    kpi('قرارات محفوظة', fmt(kept), 'تُركت كما هي') + '</div>';
  if (!groups.length){
    h += '<div class="card">' + emptyBox('check', 'لا توجد أكواد مكررة تحتاج قرارًا') + '</div>';
    return h;
  }
  groups.slice(0, 80).forEach(function(g, gi){
    var target = g.items[0];
    h += '<div class="card"><div class="card-h"><h2>الكود: ' + esc(g.code) + '</h2><div class="spacer"></div>' +
      '<span class="hint">' + g.items.length + ' صنف · الهدف: ' + esc(target.name) + '</span></div>' +
      '<div class="tw"><table><thead><tr><th>الصنف</th><th class="num">الكمية</th><th class="num">سعر البيع</th><th>القرار</th></tr></thead><tbody>' +
      g.items.map(function(it, i){
        var isTarget = i === 0;
        return '<tr><td data-l="الصنف"><b>' + esc(it.name) + '</b>' + (isTarget ? ' <span class="pill ok">الهدف</span>' : '') + '</td>' +
          '<td data-l="الكمية" class="num">' + fmt(it.count) + '</td>' +
          '<td data-l="سعر البيع" class="num">' + fmt(it.itemSellPrice) + '</td>' +
          '<td data-l="القرار">' +
            (isTarget ? '<span class="tsub">تُجمَّع فيه بقية الأصناف</span>' :
              '<button class="btn sm" data-act="dupMerge" data-from="' + esc(it.id) + '" data-to="' + esc(target.id) + '" title="دمج في: ' + esc(target.name) + '">دمج</button> ') +
            '<button class="btn sm ghost" data-act="dupCode" data-id="' + esc(it.id) + '">تعديل الكود</button>' +
          '</td></tr>';
      }).join('') +
      '</tbody></table></div>' +
      '<div style="margin-top:8px"><button class="btn sm ghost" data-act="dupKeep" data-key="' + esc(g.key) + '">تركها كما هي</button></div>' +
      '</div>';
  });
  if (groups.length > 80) h += '<div class="tsub" style="margin-top:6px">يُعرض أول ٨٠ كودًا من ' + fmt(groups.length) + '.</div>';
  return h;
};
ACT.dupsToggle = function(){ S.ui.dupsKept = !S.ui.dupsKept; render(); };
ACT.dupKeep = function(d){
  var rows = T('dup_keep');
  var exists = rows.filter(function(r){ return String(r.code).toLowerCase() === String(d.key); })[0];
  if (!exists){
    opWrite('قرار تكرار', function(){
      txPush('dup_keep', { id: uid('dup_keep'), code: d.key, at: nowISO(), user: auditUser() });
      auditAdd('تكرار: تُركَت كما هي', 'item_code', d.key, '', 'تُركت كما هي', '');
      return 1;
    });
  }
  render(); toast('تم تسجيل القرار', 'ok');
};
ACT.dupMerge = function(d){
  var from = findItem(d.from), to = findItem(d.to);
  if (!from || !to) return toast('الصنف غير موجود', 'bad');
  confirmBox('دمج صنفين', 'ستُجمع كمية <b>' + esc(from.name) + '</b> (' + fmt(from.count) + ') في <b>' + esc(to.name) + '</b> (' + fmt(to.count) + '). ' +
    'لا تتغير الفواتير القديمة — يُحوَّل الصنف إلى اسم بديل بكود خاص.', 'دمج', function(){
      var ok = opWrite('دمج أصناف', function(){
        var qty = n(from.count);
        txSet(to, 'count', s(round2(n(to.count) + qty)));
        txSet(from, 'count', '0');
        txSet(from, 'code', 'MERGED-' + from.id);
        txSet(from, 'merged_into', to.id);
        (T('barcodes') || []).forEach(function(b){ if (String(b.item_id) === String(from.id)) txSet(b, 'item_id', to.id); });
        auditAdd('دمج صنفين', 'item', from.id + '→' + to.id, from.name + ' (' + fmt(qty) + ')', to.name, '');
        return 1;
      });
      if (ok) render();
    });
};
ACT.dupCode = function(d){
  var it = findItem(d.id);
  if (!it) return;
  openModal({
    title: 'تعديل كود: ' + it.name,
    body: '<div class="field"><label>الكود الجديد</label><input class="inp" id="dup-new" data-autofocus value="' + esc(it.code) + '"></div>' +
      '<div class="note info">يُسجَّل الكود القديم في سجل التدقيق، ولا تتأثر الفواتير القديمة.</div>',
    actions: '<button class="btn" data-act="modalClose">إلغاء</button><button class="btn primary" data-act="dupCodeSave" data-id="' + esc(it.id) + '">حفظ</button>'
  });
};
ACT.dupCodeSave = function(d){
  var it = findItem(d.id);
  var v = ((document.getElementById('dup-new') || {}).value || '').trim();
  if (!v) return toast('اكتب الكود', 'bad');
  var clash = codeConflict(v, it.id);
  if (clash) return toast('الكود مستخدم في: ' + esc(clash.name), 'bad');
  var old = it.code;
  var ok = opWrite('تعديل كود', function(){
    txSet(it, 'code', v);
    auditAdd('تعديل كود صنف', 'item', it.id, String(old), v, '');
    return 1;
  });
  if (ok){ closeModal(); render(); toast('تم تغيير الكود', 'ok'); }
};

/* ---------- الفحص الذاتي ---------- */
SCREENS.selfcheck = function(){
  var t0 = Date.now();
  var r = selfCheck();
  var ms = Date.now() - t0;
  var h = pageHead('الفحص الذاتي', 'يجمع الجداول ويقارنها بالأرقام المعروضة في الشاشات — أي فرق يظهر هنا',
    '<button class="btn primary sm" data-act="runCheck">إعادة الفحص</button>');
  h += '<div class="kpis" style="grid-template-columns:repeat(3,1fr)">' +
    kpi('عمليات برنامج المحل', r.diffs === 0 ? 'صفر فروق' : fmt(r.diffs) + ' فرق', r.checks.length + ' فحص', r.diffs === 0 ? 'ok' : 'bad') +
    kpi('صفوف مفحوصة', fmt(r.rows), 'في كل الجداول') +
    kpi('زمن الفحص', fmt(ms) + ' مللي', 'على هذا الجهاز') +
    '</div>';
  h += '<div class="card"><div class="card-h"><h2>عمليات برنامج المحل</h2><div class="spacer"></div>' +
    '<span class="hint">أي عملية بيع أو مرتجع أو شراء من البرنامج لازم تطلع صفر فروق</span></div>' +
    tableHTML([{label:'الفحص'},{label:'صفوف',cls:'num'},{label:'فروق',cls:'num'},{label:'ملاحظة'}],
      r.checks.map(function(c){
        return { cells: [ '<b>' + esc(c.name) + '</b>', fmt(c.rows), c.diffs ? '<b style="color:#c62828">' + fmt(c.diffs) + '</b>' : '<span class="pill ok">0</span>', esc(c.note || '') ] };
      }), { icon:'check', empty:'لا توجد بيانات للفحص' }) + '</div>';

  var withSample = r.checks.filter(function(c){ return c.sample && c.sample.length; });
  if (withSample.length){
    h += '<div class="card"><div class="card-h"><h2>نماذج الفروق</h2></div>';
    withSample.forEach(function(c){
      h += '<div style="margin-bottom:10px"><b style="font-size:13px">' + esc(c.name) + '</b>' +
        '<div class="tsub" style="margin-top:4px;font-family:monospace;direction:ltr;text-align:left;line-height:1.7">' +
        c.sample.map(function(x){ return esc(JSON.stringify(x)); }).join('<br>') + '</div></div>';
    });
    h += '</div>';
  }

  h += '<div class="card"><div class="card-h"><h2>ملاحظات بيانات البرنامج القديم</h2><div class="spacer"></div>' +
    '<span class="hint">ليست أخطاء في البرنامج — بيانات مستوردة تحتاج مراجعة</span></div>' +
    tableHTML([{label:'الملاحظة'},{label:'صفوف',cls:'num'},{label:'عدد',cls:'num'},{label:'تفصيل'}],
      r.legacy.map(function(c){
        return { cells: [ '<b>' + esc(c.name) + '</b>', fmt(c.rows), c.count ? '<b style="color:#b45309">' + fmt(c.count) + '</b>' : '<span class="pill ok">0</span>', esc(c.note || '') ] };
      }), { icon:'inbox', empty:'لا توجد ملاحظات' }) + '</div>';
  var legSamples = r.legacy.filter(function(c){ return c.sample && c.sample.length; });
  if (legSamples.length){
    h += '<div class="card"><div class="card-h"><h2>نماذج من الملاحظات</h2></div>';
    legSamples.forEach(function(c){
      h += '<div style="margin-bottom:10px"><b style="font-size:13px">' + esc(c.name) + '</b>' +
        '<div class="tsub" style="margin-top:4px;font-family:monospace;direction:ltr;text-align:left;line-height:1.7">' +
        c.sample.map(function(x){ return esc(JSON.stringify(x)); }).join('<br>') + '</div></div>';
    });
    h += '</div>';
  }
  return h;
};
ACT.runCheck = function(){ S.ui.checkAt = Date.now(); render(); toast('تم إجراء الفحص', 'ok'); };

/* ---------- سجل التدقيق ---------- */
SCREENS.auditlog = function(){
  var rows = T('audit').slice().reverse();
  var v = auditVerify();
  var h = pageHead('سجل التدقيق', fmt(rows.length) + ' قيد — مَن فعل ماذا ومتى ولأي سبب',
    '<button class="btn sm" data-act="auditVerifyNow">تحقق من السلسلة</button>' +
    '<button class="btn sm" data-act="auditExport">تصدير CSV</button>');
  h += '<div class="kpis" style="grid-template-columns:repeat(2,1fr)">' +
    kpi('حالة السلسلة', v.ok ? 'سليمة' : 'يوجد ' + v.broken.length + ' قيد مكسور', v.ok ? 'كل قيد مرتبط بالسابق له' : 'أول قيد مكسور: ' + (v.broken[0] || {}).ts, v.ok ? 'ok' : 'bad') +
    kpi('عدد القيود', fmt(rows.length), 'لا تُحذف من الواجهة') + '</div>';
  var trs = rows.slice(0, 400).map(function(r){
    return { cells: [
      esc(String(r.ts || '').replace('T', ' ')),
      '<b>' + esc(r.action) + '</b>',
      esc(r.entity) + (r.ref ? ' · ' + esc(r.ref) : ''),
      esc(r.before || '—'),
      esc(r.after || '—'),
      esc(r.reason || '—'),
      esc(r.user || '')
    ] };
  });
  h += '<div class="card">' + tableHTML([{label:'الوقت'},{label:'العملية'},{label:'المرجع'},{label:'قبل'},{label:'بعد'},{label:'السبب'},{label:'المستخدم'}], trs, {icon:'lock', empty:'لا توجد قيود بعد'}) + '</div>';
  if (rows.length > 400) h += '<div class="tsub" style="margin-top:6px">يُعرض آخر ٤٠٠ قيد من ' + fmt(rows.length) + '.</div>';
  return h;
};
ACT.auditVerifyNow = function(){
  var v = auditVerify();
  toast(v.ok ? 'السلسلة سليمة — ' + fmt(v.total) + ' قيد' : 'في ' + fmt(v.broken.length) + ' قيد مكسور', v.ok ? 'ok' : 'bad');
};
ACT.auditExport = function(){
  var rows = T('audit');
  if (!rows.length) return toast('لا توجد قيود', 'warn');
  var head = ['الوقت', 'المستخدم', 'العملية', 'النوع', 'المرجع', 'قبل', 'بعد', 'السبب', 'هاش', 'السابق'];
  var data = [head].concat(rows.map(function(r){
    return [r.ts, r.user, r.action, r.entity, r.ref, r.before, r.after, r.reason, r.hash, r.prev];
  }));
  var bytes = xlsxWrite('سجل التدقيق', data);
  var blob = new Blob([bytes], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  var url = URL.createObjectURL(blob);
  var a = document.createElement('a');
  a.href = url; a.download = 'سجل-التدقيق-' + nowISO() + '.xlsx';
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(function(){ URL.revokeObjectURL(url); }, 4000);
  toast('تم تصدير ' + rows.length + ' قيدًا', 'ok');
};

/* ---------- المخازن: جدول stock الأصلي (id, name) — والصنف ليه مخزن واحد stock ---------- */
function storeNames(){
  var out = [];
  T('stock').forEach(function(r){ var nm = String(r.name || '').trim(); if (nm && out.indexOf(nm) < 0) out.push(nm); });
  T('item').forEach(function(it){ var nm = String(it.stock || '').trim(); if (nm && out.indexOf(nm) < 0) out.push(nm); });
  return out;
}
ACT.storeNew = function(){
  if (typeof need === 'function' && !need('stock', 'المخزون')) return;
  var names = storeNames();
  openModal({
    title: 'إضافة مخزن',
    body: '<div class="field"><label>اسم المخزن</label><input class="inp" id="st-name" data-autofocus placeholder="مثال: المخزن"></div>' +
      '<div class="note info">المخازن الحالية: ' + esc(names.join(' · ') || 'مفيش') + '</div>',
    actions: '<button class="btn" data-act="modalClose">إلغاء</button><button class="btn primary" data-act="storeSave">حفظ</button>'
  });
};
ACT.storeSave = function(){
  var nm = String((document.getElementById('st-name') || {}).value || '').trim();
  if (!nm) return toast('اكتب اسم المخزن', 'bad');
  if (storeNames().indexOf(nm) >= 0) return toast('المخزن ده موجود بالفعل', 'warn');
  opWrite('إضافة مخزن', function(){
    txPush('stock', { id: uid('stock'), name: nm });
    auditAdd('إضافة مخزن', 'stock', nm, '', nm, '');
    return true;
  }, 'stock');
  closeModal(); render(); toast('تمت إضافة المخزن «' + nm + '»', 'ok');
};
/* نقل الصنف لمخزن تاني — الداتا الأصلية فيها مخزن واحد لكل صنف (item.stock) وكمية واحدة (item.count) */
ACT.stockTransfer = function(d){
  var it = findItem(d.id);
  if (!it) return;
  var cur = String(it.stock || 'المعرض');
  var others = storeNames().filter(function(x){ return x !== cur; });
  openModal({
    title: 'نقل مخزن: ' + it.name,
    body: '<div class="tsub" style="margin-bottom:8px">المخزن الحالي: <b>' + esc(cur) + '</b> · الكمية ' + fmt(it.count) + '</div>' +
      '<div class="field"><label>إلى مخزن</label><select class="inp" id="tr-to">' +
        others.map(function(x){ return '<option value="' + esc(x) + '">' + esc(x) + '</option>'; }).join('') +
        '</select>' +
        (others.length ? '' : '<div class="tsub">مفيش مخزن تاني — ضيف مخزن الأول من «إضافة مخزن»</div>') + '</div>' +
      '<div class="field"><label>الكمية</label><input class="inp" id="tr-qty" inputmode="decimal" value="' + esc(String(n(it.count))) + '"></div>' +
      '<div class="note info">لو الكمية أقل من المتاح: المصدر بينقص والصنف بيتنقل للمخزن التاني بنفس الكود والاسم والسعر (البيانات الأصلية مالهاش كمية لكل مخزن).</div>',
    actions: '<button class="btn" data-act="modalClose">إلغاء</button>' +
      '<button class="btn primary" data-act="stockTransferOk" data-id="' + esc(it.id) + '">نقل</button>'
  });
};
ACT.stockTransferOk = function(d){
  var it = findItem(d.id);
  if (!it) return;
  var qty = n((document.getElementById('tr-qty') || {}).value);
  var to = String((document.getElementById('tr-to') || {}).value || '').trim();
  if (!to) return toast('مفيش مخزن تاني متاح — ضيف مخزن الأول', 'bad');
  if (!qty || qty <= 0) return toast('اكتب كمية صحيحة', 'bad');
  if (qty > n(it.count)) return toast('المتاح من الصنف ' + fmt(it.count) + ' بس', 'bad');
  var from = String(it.stock || 'المعرض');
  var partial = Math.abs(qty - n(it.count)) > 0.001;
  var cloneCode = '';
  var ok = opWrite('نقل مخزون', function(){
    if (!partial){
      txSet(it, 'stock', to);
      auditAdd('نقل مخزون', 'stock', it.id, from, to, 'الكمية: ' + String(n(qty)));
      return 1;
    }
    /* 2.1.62: نقل جزئي — سطر للصنف في المخزن الجديد بالكمية المنقولة، والمصدر بينقص */
    /* 2.1.65: نفس الكود/الباركود — الصنف واحد والمخزون بيتوزع بين المخزنين */
    cloneCode = String(it.code || '');
    T('item').push(row('item', { id: uid('item'), name: it.name, code: cloneCode,
      count: s(round2(n(qty))), itemCost: it.itemCost, itemSellPrice: it.itemSellPrice,
      stock: to, alert: it.alert, unit: it.unit, expire: it.expire }));
    txSet(it, 'count', s(round2(n(it.count) - n(qty))));
    auditAdd('نقل مخزون جزئي', 'stock', it.code, from + ' → ' + to, 'الكمية: ' + String(n(qty)) + ' · كود بالمخزن الجديد: ' + cloneCode, '');
    return 1;
  }, 'stock');
  if (!ok) return;
  closeModal(); render();
  toast(partial
    ? 'تم نقل ' + fmt(qty) + ' من ' + from + ' إلى ' + to + ' — اتفتح سطر جديد للصنف بكود ' + cloneCode + ' في ' + to
    : 'تم نقل ' + fmt(qty) + ' من ' + from + ' إلى ' + to, 'ok');
};

/* ---------- التنبيهات ---------- */
function alertsList(){
  var out = [];
  var low = T('item').filter(function(it){
    var lim = n(it.alert) > 0 ? n(it.alert) : 3;
    return n(it.count) <= lim;
  });
  if (low.length) out.push({ k: 'stock', ico: 'box', txt: countNoun(low.length, ['صنف واحد مخزونه قرب يخلص', 'صنفان مخزونهما قرب يخلص', 'أصناف مخزونها قرب يخلص', 'صنفًا مخزونها قرب يخلص', 'صنف مخزونه قرب يخلص']), route: 'stock', cls: low.some(function(i){ return n(i.count) <= 0; }) ? 'bad' : 'warn' });
  var neg = T('item').filter(function(it){ return n(it.count) < 0; });
  if (neg.length) out.push({ k: 'neg', ico: 'box', txt: countNoun(neg.length, ['صنف واحد بكمية سالبة', 'صنفان بكمية سالبة', 'أصناف بكمية سالبة', 'صنفًا بكمية سالبة', 'صنف بكمية سالبة']) + ' — يحتاج جردًا', route: 'stock', cls: 'bad' });
  var debt = 0;
  T('debt').forEach(function(d){ debt += n(d.remain); });
  if (debt > 0) out.push({ k: 'debt', ico: 'wallet', txt: 'متبقي على العملاء ' + fmt(debt) + ' ج.م', route: 'customers', cls: 'warn' });
  var bk = autobkInfo();
  if (!bk.last) out.push({ k: 'bk', ico: 'save', txt: 'لا توجد نسخة احتياطية بعد — أنشئ واحدة من مسؤول النظام', route: 'withdrawn', cls: 'bad' });
  else {
    var age = (Date.now() - new Date(bk.last).getTime()) / 3600000;
    if (age > bk.every * 2){
      var hrs = Math.round(age);
      out.push({ k: 'bk2', ico: 'save', txt: 'آخر نسخة احتياطية من ' + (hrs === 1 || hrs === 2 ? '' : fmt(hrs) + ' ') + hourWord(hrs), route: 'withdrawn', cls: 'warn' });
    }
  }
  if (bk.fails) out.push({ k: 'bkf', ico: 'save', txt: 'آخر ' + bk.fails + ' محاولة نسخ احتياطي فشلت', route: 'withdrawn', cls: 'bad' });
  var expSoon = T('item').filter(function(it){ return expireState(it.expire) === 'soon'; });
  var expGone = T('item').filter(function(it){ return expireState(it.expire) === 'expired'; });
  if (expGone.length) out.push({ k: 'exp', ico: 'tag', txt: countNoun(expGone.length, ['صنف واحد منتهي الصلاحية', 'صنفان منتهيان الصلاحية', 'أصناف منتهية الصلاحية', 'صنفًا منتهي الصلاحية', 'صنف منتهي الصلاحية']) + ' — راجعه قبل البيع', route: 'items', cls: 'bad' });
  if (expSoon.length) out.push({ k: 'exp2', ico: 'tag', txt: countNoun(expSoon.length, ['صنف واحد تنتهي صلاحيته', 'صنفان تنتهي صلاحيتهما', 'أصناف تنتهي صلاحيتها', 'صنفًا تنتهي صلاحيته', 'صنف تنتهي صلاحيته']) + ' خلال 30 يومًا', route: 'items', cls: 'warn' });
  var unlb = unlinkedBarcodes();
  if (unlb.length) out.push({ k: 'bar', ico: 'barcode', txt: countNoun(unlb.length, ['باركود واحد غير مربوط بصنف', 'باركودان غير مربوطين بصنف', 'باركودات غير مربوطة بصنف', 'باركودًا غير مربوط بصنف', 'باركود غير مربوط بصنف']) + ' — مش بيشتغل في البيع', route: 'items', tab: 'bars', cls: 'warn' });
  var dups = dupGroups(false);
  if (dups.length) out.push({ k: 'dup', ico: 'tag', txt: dups.length + ' كود صنف مكرر يحتاج قرارًا', route: 'dups', cls: 'warn' });
  return out;
}
SCREENS.alerts = function(){
  var list = alertsList();
  var h = pageHead('التنبيهات', 'المخزون والمديونيات والنسخ الاحتياطي — كل ما يحتاج مراجعتك', '');
  if (!list.length) return h + '<div class="card">' + emptyBox('check', 'لا توجد تنبيهات — كل شيء سليم') + '</div>';
  list.forEach(function(a){
    h += '<div class="card"><div class="list-row" style="cursor:pointer" data-act="go" data-route="' + esc(a.route) + '"' + (a.tab ? ' data-tab="' + esc(a.tab) + '"' : '') + '>' +
      '<div class="g"><b>' + esc(a.txt) + '</b><span>' + (a.cls === 'bad' ? 'يحتاج إجراءً' : 'للمتابعة') + '</span></div>' +
      '<span class="pill ' + esc(a.cls) + '">فتح</span></div></div>';
  });
  return h;
};
/* ---------- اختصارات الكيبورد للكاشير ---------- */
var POS_KEYS = {
  'F2':  { do: function(){ var q = document.getElementById('awg-q'); if (q){ q.focus(); q.select(); } }, label: 'بحث' },
  'F3':  { do: function(){ ACT.posProfit(); }, label: 'أرباح الفاتورة' },
  'F4':  { do: function(){ var a = awgState(); if (a.sel >= 0 && S.cart[a.sel]) ACT.awgRowDel({ i: a.sel }); else toast('اختار سطر من الفاتورة الأول', 'warn'); }, label: 'حذف السطر' },
  'F6':  { do: function(){ var sl = document.getElementById('awg-qty'); if (sl) sl.focus(); else toast('لا يوجد سطر محدد', 'warn'); }, label: 'كمية السطر' },
  'F7':  { do: function(){ if (S.cart.length) ACT.posHold(); }, label: 'تعليق' },
  'F9':  { do: function(){ if (S.cart.length) ACT.posSave(); }, label: 'إتمام' },
  'Escape': { do: function(){
      if (document.querySelector('.mback')){ closeModal(); return; }
      if (document.querySelector('.swal2-container')){ var c = document.querySelector('.swal2-cancel'); if (c) c.click(); return; }
      if (S.cart.length) ACT.posClear();
    }, label: 'إغلاق / تفريغ' }
};
document.addEventListener('keydown', function(e){
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  var tag = (e.target && e.target.tagName) || '';
  var typing = (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT');
  if (e.key === 'Escape'){ if (POS_KEYS.Escape) POS_KEYS.Escape.do(); return; }
  var k = POS_KEYS[e.key];
  if (!k) return;
  if (typing && e.key !== 'F2' && e.key !== 'F3') return;
  e.preventDefault();
  k.do();
});
/* Ctrl+N = إضافة صنف (الاختصار اللي كان مكتوب في القائمة) */
document.addEventListener('keydown', function(e){
  if ((e.ctrlKey || e.metaKey) && !e.altKey && (e.key === 'n' || e.key === 'N')){
    e.preventDefault();
    if (typeof can === 'function' && !can('addItem')) return toast('لا تملك صلاحية إضافة الأصناف', 'bad');
    ACT.itemNew();
  }
});

/* ---------- التحديث من داخل البرنامج ---------- */
var UPDATE_API = 'https://api.github.com/repos/mmayah/salesflow/releases/latest';
function appHostExists(){
  try { return !!(window.chrome && window.chrome.webview && window.chrome.webview.hostObjects); } catch (e) { return false; }
}
function appHost(){
  try {
    /* 2.1.71: نسخة Electron بتوصل نفس الجسر على window.shopHost */
    if (window.shopHost && typeof window.shopHost.PrintPage === 'function') return window.shopHost;
    if (window.chrome && window.chrome.webview && window.chrome.webview.hostObjects)
      return window.chrome.webview.hostObjects.shopHost;
  } catch (e) {}
  return null;
}
function verNum(v){ return String(v || '').split('.').map(function(x){ return parseInt(x, 10) || 0; }); }
function verCmp(a, b){
  var A = verNum(a), B = verNum(b);
  for (var i = 0; i < 3; i++){ if ((A[i]||0) !== (B[i]||0)) return (A[i]||0) > (B[i]||0) ? 1 : -1; }
  return 0;
}
function updBox(html){
  var el = document.getElementById('upd-box');
  if (!el){
    el = document.createElement('div');
    el.id = 'upd-box';
    el.className = 'upd-box';
    document.body.appendChild(el);
  }
  el.innerHTML = html;
  el.style.display = 'block';
  return el;
}
function updHide(){ var el = document.getElementById('upd-box'); if (el) el.style.display = 'none'; }

/* يُنشر ملف التثبيت أيضًا على الموقع نفسه (GitHub Pages) حتى لا يصطدم التنزيل من داخل البرنامج
   بإعادة توجيه من github.com إلى شبكة التوزيع، وهي السبب في توقف التنزيل. */
function pagesExeUrl(v){
  return 'https://mmayah.github.io/salesflow/Shop-Setup-' + String(v || '').replace(/[^0-9.]/g, '') + '.exe';
}
ACT.appUpdate = function(){
  var h = appHost();
  updBox('<div class="upd-t">تحديث البرنامج</div><div class="upd-b" id="upd-msg">جارٍ التحقق من آخر إصدار…</div>' +
         '<div class="upd-a"><button class="awg-b" data-act="updClose">إغلاق</button></div>');
  var msg = function(){ return document.getElementById('upd-msg'); };
  if (!h || !h.CheckUpdate){
    if (msg()) msg().innerHTML = 'التحديث الأونلاين شغال في نسخة ويندوز بس.<br>النسخة الحالية: <b>' + VERSION + '</b>';
    return;
  }
  h.CheckUpdate().then(function(raw){
    var j;
    try { j = JSON.parse(raw); } catch(e){ if (msg()) msg().textContent = 'رد غير مفهوم من الخادم'; return; }
    if (j.error){ if (msg()) msg().textContent = j.error; return; }
    if (!j.newer){
      if (msg()) msg().innerHTML = 'إنت على آخر إصدار — <b>' + VERSION + '</b>';
      return;
    }
    var mb = (j.size / 1048576).toFixed(2);
    var when = String(j.published || '').slice(0, 10);
    window.__upd = j;
    if (msg()) msg().innerHTML = 'في نسخة جديدة <b>' + j.latest + '</b><br>الحجم: <b>' + mb + ' ميجا</b>' +
      (when ? '<br>تاريخ النشر: ' + when : '') + '<br>النسخة الحالية: ' + VERSION;
    document.getElementById('upd-box').insertAdjacentHTML('beforeend',
      '<div class="upd-a"><button class="awg-b upd-go" data-act="updRun">نزّل وحدّث</button>' +
      '<button class="awg-b" data-act="updClose">بعدين</button></div>');
  }).catch(function(e){ if (msg()) msg().textContent = 'تعذّر التحقق من التحديث: ' + (e && e.message ? e.message : e); });
};
ACT.updRun = function(){
  var h = appHost(), u = window.__upd;
  var msg = function(){ return document.getElementById('upd-msg'); };
  if (!h || !u || !h.RunUpdate){ if (msg()) msg().textContent = 'التحديث من البرنامج مش متاح هنا'; return; }
  var go = function(){
    if (msg()) msg().innerHTML = 'بنزّل التحديث… البرنامج هيقفل ويفتح لوحده لما يخلص.';
    h.RunUpdate(u.url, u.digest).then(function(raw){
      var j = {};
      try { j = JSON.parse(raw); } catch(e){}
      if (j.ok){
        try { auditAdd('تحديث أونلاين', 'update', u.latest, '', 'تم التنزيل والتطبيق', ''); save(); } catch(e){}
        if (msg()) msg().innerHTML = 'تم التنزيل — البرنامج بيتقفل ويثبت التحديث.';
      } else if (msg()) msg().textContent = (j.error || 'فشل التنزيل — البرنامج زي ما هو.');
    }).catch(function(e){ if (msg()) msg().textContent = 'فشل التنزيل: ' + (e && e.message ? e.message : e); });
  };
  /* نسخة احتياطية تلقائية قبل التطبيق */
  try {
    if (typeof bkRun === 'function' && typeof bkCfg === 'function' && bkCfg().dir){
      if (msg()) msg().textContent = 'بنعمل نسخة احتياطية قبل التحديث…';
      Promise.resolve(bkRun('before-update')).then(go, go);
      return;
    }
  } catch(e){}
  go();
};
ACT.updClose = function(){ updHide(); };
ACT.updFile = function(){
  var h = appHost();
  if (!h){ toast('تحديث من ملف يعمل في نسخة ويندوز', 'warn'); return; }
  updBox('<div class="upd-t">تحديث من ملف</div>' +
         '<div class="upd-b">نزّل ملف التثبيت <b>Shop-Setup-x.y.z.exe</b> من صفحة الإصدارات بالمتصفح، ثم اختره من هنا.<br>' +
         'يُغلق البرنامج ويأخذ نسخة احتياطية ويثبّت النسخة الجديدة — ولن تتأثر البيانات.</div>' +
         '<div class="upd-a"><button class="awg-b upd-go" data-act="updPick">اختيار ملف التحديث (.exe)</button>' +
         '<button class="awg-b" data-act="updClose">إغلاق</button></div>');
};
ACT.updPick = function(){
  var h = appHost(); if (!h) return;
  window.__updVerified = null;
  h.PickInstaller().then(function(p){
    if (!p) return;
    if (!/\.exe$/i.test(p)) { toast('يجب أن يكون الملف بصيغة .exe — الملف المختار ليس ملف تثبيت', 'warn'); return; }
    var name = String(p).split(/[\\/]/).pop() || '';
    var m = /(\d+\.\d+\.\d+)/.exec(name);
    var ver = m ? m[1] : '';
    var el = document.getElementById('upd-msg');
    if (el) el.innerHTML = 'جارٍ التحقق من بصمة الملف… <b>' + esc(name) + '</b>';
    Promise.resolve(h.ReadFileBase64(p)).then(function(b64){
      if (!b64){ updRefuse('تعذّر التحقق من البصمة', 'ما قدرناش نقرأ الملف «' + name + '» عشان نتأكد من بصمته'); return; }
      return hashBytes(b64ToBytes(b64)).then(function(got){
        return Promise.all([fetchHashes(), fetchReleaseDigest(ver)]).then(function(res){
          var hashes = res[0] || {}, apiDigest = res[1] || '';
          var want = apiDigest || String(hashes[ver] || '').toLowerCase();
          if (!want){
            updRefuse('تعذّر التحقق من البصمة', (ver ? 'مافيش بصمة منشورة للنسخة ' + ver : 'اسم الملف مش فيه رقم نسخة') + ' — ما ينفعش التثبيت من غير بصمة');
            return;
          }
          if (want !== got){
            updHashFail('بصمة الملف المختار مختلفة عن البصمة المنشورة' + (ver ? ' للنسخة ' + ver : ''), got, want);
            return;
          }
          window.__updVerified = { ver: ver, digest: got, path: p };
          if (confirm('الملف سليم — بصمته مطابقة للمنشور.\n\nتثبيت التحديث من:\n' + p + '\n\nيُغلق البرنامج ويأخذ نسخة احتياطية ويثبّت النسخة الجديدة، ولن تتأثر البيانات.')) h.InstallUpdate(p);
        });
      });
    }).catch(function(e){
      updRefuse('تعذّر التحقق من البصمة', (e && e.message) ? e.message : String(e));
    });
  });
};
ACT.updOpenPage = function(){
  var u = 'https://github.com/mmayah/salesflow/releases/latest';
  try { window.open(u, '_blank'); } catch(e){}
  toast('افتح الصفحة من المتصفح ونزّل الملف، وبعدها اختاره من «تحديث من ملف»', 'ok');
};
var UPDATE_HASHES_URL = 'https://mmayah.github.io/salesflow/hashes.json';
function hexOf(buf){
  var b = new Uint8Array(buf), s = '';
  for (var i = 0; i < b.length; i++) s += ('0' + b[i].toString(16)).slice(-2);
  return s;
}
function fileSha256(url){
  return fetch(url, { cache: 'no-store' }).then(function(r){
    if (!r.ok) throw new Error('تعذّر تنزيل الملف (' + r.status + ')');
    return r.arrayBuffer();
  }).then(function(buf){
    return crypto.subtle.digest('SHA-256', buf).then(hexOf);
  });
}
function fetchHashes(){
  return fetch(UPDATE_HASHES_URL, { cache: 'no-store' })
    .then(function(r){ return r.ok ? r.json() : {}; })
    .catch(function(){ return {}; });
}
var UPDATE_API_TAG = 'https://api.github.com/repos/mmayah/salesflow/releases/tags/shop-v';
function fetchReleaseDigest(ver){
  var v = String(ver || '').replace(/[^0-9.]/g, '');
  if (!v) return Promise.resolve('');
  return fetch(UPDATE_API_TAG + v, { cache: 'no-store' })
    .then(function(r){ return r.ok ? r.json() : null; })
    .then(function(rel){
      if (!rel || !rel.assets) return '';
      var exe = rel.assets.filter(function(a){ return /\.exe$/i.test(a.name || ''); })[0];
      return exe ? String(exe.digest || '').replace(/^sha256:/i, '').toLowerCase() : '';
    })
    .catch(function(){ return ''; });
}
function b64ToBytes(b64){
  var bin = atob(String(b64).replace(/\s+/g, ''));
  var out = new Uint8Array(bin.length);
  for (var i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}
function hashBytes(bytes){
  return crypto.subtle.digest('SHA-256', bytes).then(hexOf);
}
/* رفض التحديث قبل أي تثبيت: مفيش تثبيت من غير بصمة مطابقة */
function updRefuse(title, reason){
  var el = document.getElementById('upd-msg');
  if (el) el.innerHTML = '<b style="color:#c62828">' + esc(title) + '</b><br>' + esc(reason) +
    '<div>لم يُثبَّت أي شيء ولم يتغيّر البرنامج. نزّل الملف من صفحة الإصدارات واختاره من «تحديث من ملف» — البرنامج بيتحقق من بصمته قبل التثبيت.</div>';
  toast(title, 'bad');
  try { auditAdd('رفض تحديث', 'update', (window.__upd || {}).ver || '', reason, '', ''); save(); } catch(e){}
}
ACT.updDownload = function(){
  var h = appHost(), u = window.__upd;
  if (!h || !u){ toast('التنزيل من البرنامج يعمل في نسخة ويندوز', 'warn'); return; }
  var msg = document.getElementById('upd-msg');
  if (msg) msg.innerHTML = 'جارٍ التحقق من بصمة الملف…';
  var url = pagesExeUrl(u.ver);
  Promise.all([fileSha256(url), fetchHashes()]).then(function(res){
    var got = res[0], hashes = res[1] || {};
    var wantApi = String(u.digest || '').replace(/^sha256:/i, '').toLowerCase();
    var wantSite = String(hashes[u.ver] || '').toLowerCase();
    var problems = [];
    /* بصمة GitHub هي الأساس — بصمة الموقع ثانوية (ممكن تكون قديمة) */
    if (wantApi){
      if (got !== wantApi) problems.push('البصمة مختلفة عن البصمة المنشورة على GitHub');
    } else if (wantSite){
      if (got !== wantSite) problems.push('البصمة مختلفة عن البصمة المنشورة على الموقع');
    } else {
      problems.push('لا توجد بصمة منشورة لهذه النسخة');
    }
    if (!problems.length && wantSite && got !== wantSite){
      try { auditAdd('تحديث', 'update', u.ver, '', 'بصمة الموقع مختلفة — تم الاعتماد على بصمة GitHub', ''); save(); } catch(e){}
    }
    if (problems.length){
      updHashFail(problems.join(' · '), got, wantApi || wantSite);
      return;
    }
    window.__updVerified = { ver: u.ver, digest: got, url: url };
    updStartDownload(h, u, url);
  }).catch(function(e){
    /* مفيش تحقق = مفيش تنزيل ولا تثبيت */
    window.__updVerified = null;
    updRefuse('توقف التنزيل — البصمة ما اتأكدتش', 'تعذّر التحقق من بصمة الملف (' + ((e && e.message) ? e.message : e) + ')');
  });
};
function updHashFail(reason, got, want){
  var el = document.getElementById('upd-msg');
  if (el) el.innerHTML = '<b style="color:#c62828">توقف — البصمة غير مطابقة.</b><br>' + esc(reason) +
    '<div class="upd-hint" dir="ltr" style="text-align:left">ملف: ' + esc(String(got || '').slice(0, 32)) + '…<br>متوقع: ' + esc(String(want || '').slice(0, 32)) + '…</div>' +
    'لم يُنزَّل الملف ولن يُثبَّت. أعد المحاولة، وإن استمرت المشكلة فاستخدم «تحديث من ملف» من صفحة الإصدارات.';
  toast('البصمة غير مطابقة — أُلغي التنزيل والتثبيت', 'bad');
  auditAdd('رفض تحديث', 'update', (window.__upd || {}).ver || '', 'بصمة مختلفة', reason, '');
  save();
}
/* فشل التنزيل المباشر: رسالة + زرارين ينقذوا الموقف (مفيش طريق مسدود) */
function updDownloadFailed(why){
  if (window.__updWatch){ clearInterval(window.__updWatch); window.__updWatch = null; }
  var el = document.getElementById('upd-msg');
  if (!el) return;
  el.innerHTML = '<b style="color:#c62828">التنزيل من البرنامج ما نجحش.</b>' +
    (why ? '<div class="upd-hint">السبب: ' + esc(why) + '</div>' : '') +
    '<div>الطريق المضمون: نزّل الملف من صفحة التحديثات، وبعدها اختاره من «تحديث من ملف».</div>';
  var box = document.getElementById('upd-box');
  if (box && !document.getElementById('upd-fb')){
    box.insertAdjacentHTML('beforeend',
      '<div class="upd-a" id="upd-fb">' +
      '<button class="awg-b upd-go" data-act="updFile">تحديث من ملف نزّلته من المتصفح</button>' +
      '<button class="awg-b" data-act="updOpenPage">فتح صفحة التحديثات في المتصفح</button></div>');
  }
}
function updStartDownload(h, u, url){
  var msg = document.getElementById('upd-msg');
  if (msg) msg.innerHTML = 'بنزّل… <b id="upd-pct">بنستنى رد من الموقع…</b>';
  window.__updProgress = false;
  var t = 0;
  if (window.__updWatch) clearInterval(window.__updWatch);
  window.__updWatch = setInterval(function(){
    t++;
    if (window.__updProgress) return;
    var el = document.getElementById('upd-msg');
    if (el) el.innerHTML = 'بنزّل… <b>بنستنى رد من الموقع (' + t + ' ثانية)</b>';
    if (t >= 45) updDownloadFailed('مفيش أي استجابة من الموقع خلال 45 ثانية');
  }, 1000);
  try { h.Download(url, u.name, 'upd'); }
  catch (e) { updDownloadFailed('تعذّر بدء التنزيل: ' + (e && e.message ? e.message : e)); }
}
window.__updMsg = function(d){
  var el = document.getElementById('upd-msg'); if (!el) return;
  if (d.type === 'update:progress'){
    window.__updProgress = true;
    var p = (d.data.total && d.data.total > 0) ? Math.round(d.data.got * 100 / d.data.total) : 0;
    el.innerHTML = 'بنزّل… <b>' + (p > 0 ? p + '%' : (Math.round((d.data.got || 0) / 1024) + ' ك.ب')) + '</b>';
  } else if (d.type === 'update:done'){
    var okv = window.__updVerified;
    if (!okv || String(okv.ver) !== String((window.__upd || {}).ver)){
      updRefuse('توقف التثبيت — البصمة ما اتأكدتش', 'الملف اتنزّل لكن التحقق من بصمته ما تمّش، فمش هنثبّت حاجة غير متحقق منها');
      return;
    }
    el.innerHTML = 'التنزيل خلص (' + (d.data.size / 1048576).toFixed(2) + ' ميجا) والبصمة مطابقة.<br>هل تثبّته الآن؟';
    el.insertAdjacentHTML('afterend', '<div class="upd-a"><button class="awg-b upd-go" data-act="updInstall" data-path="' + esc(d.data.path) + '">تثبيت وإعادة تشغيل</button></div>');
  } else if (d.type === 'update:error'){
    if (window.__updWatch){ clearInterval(window.__updWatch); window.__updWatch = null; }
    updDownloadFailed(d.data.message || 'خطأ غير معروف');
  }
};
ACT.updInstall = function(d){
  var h = appHost(); if (!h) return;
  if (!window.__updVerified){ toast('ما ينفعش التثبيت قبل التحقق من بصمة الملف', 'bad'); return; }
  if (d && d.path && window.__updVerified.path && String(d.path) !== String(window.__updVerified.path)){
    toast('الملف المطلوب تثبيته مش هو اللي اتحقق منه', 'bad'); return;
  }
  if (confirm('يُغلق البرنامج وتُنشأ نسخة احتياطية من النسخة الحالية ثم يُثبَّت التحديث.\n\nهل تريد المتابعة؟')) h.InstallUpdate(d.path);
};
try {
  if (window.chrome && window.chrome.webview)
    window.chrome.webview.addEventListener('message', function(e){
    var d = e.data || {};
    if (d.type === 'app:closeRequest'){ if (window.__closeRequest) window.__closeRequest(); return; }
    if (window.__updMsg) window.__updMsg(d);
  });
} catch (e) {}


/* ---------- إعدادات الشكل ---------- */
ROUTES.appearance = { title: 'إعدادات الشكل', ico: 'gear', perm: 'admin' };
var APPFONTS = [
  { id: 'cairo',   label: 'Cairo (مدمج مع البرنامج)', css: "'CairoX'" },
  { id: 'segoe',   label: 'Segoe UI (ويندوز)',        css: '"Segoe UI"' },
  { id: 'tahoma',  label: 'Tahoma (ويندوز)',          css: 'Tahoma' },
  { id: 'arial',   label: 'Arial',                     css: 'Arial' }
];
function appLook(){
  if (!S.ui.look) S.ui.look = { font: 'cairo', scale: 100, hdr: '#c9c2e8', finish: '#1a7a2e', dark: false, printFont: 'tahoma', printScale: 100 };
  return S.ui.look;
}
function applyLook(){
  var l = appLook(), f = APPFONTS.filter(function(x){ return x.id === l.font; })[0] || APPFONTS[0];
  var pf = APPFONTS.filter(function(x){ return x.id === l.printFont; })[0] || APPFONTS[2];
  var root = document.documentElement;
  root.style.setProperty('--app-font', f.css);
  root.style.setProperty('--app-zoom', String((l.scale || 100) / 100));
  root.style.setProperty('--hdr-bg', l.hdr || '#c9c2e8');
  root.style.setProperty('--finish-bg', l.finish || '#1a7a2e');
  root.style.setProperty('--print-font', pf.css);
  root.style.setProperty('--print-scale', String((l.printScale || 100) / 100));
  document.body.classList.toggle('look-dark', !!l.dark);
  document.body.classList.toggle('look-custom', true);
}
SCREENS.appearance = function(){
  var l = appLook();
  var h = '<div class="look-page">';
  h += '<div class="awg-box look-wrap">';
  h += '<div class="look-h">إعدادات الشكل</div>';
  h += '<div class="look-group">الخط</div>';
  h += '<div class="look-sec"><div class="look-lbl">الخط</div><div class="look-row">' +
       '<select class="look-inp" data-act="lookFont">' + APPFONTS.map(function(f){
         return '<option value="' + f.id + '"' + (l.font === f.id ? ' selected' : '') + '>' + f.label + '</option>';
       }).join('') + '</select></div></div>';
  h += '<div class="look-sec"><div class="look-lbl">حجم الخط — <b id="look-sz">' + l.scale + '%</b></div>' +
       '<input type="range" min="90" max="130" step="5" value="' + l.scale + '" data-act="lookScale" class="look-range"></div>';
  h += '<div class="look-group">الألوان والمظهر</div>';
  h += '<div class="look-sec"><div class="look-lbl">لون الهيدر والتبويبات</div><div class="look-row">' +
       '<input type="color" value="' + l.hdr + '" data-act="lookHdr" class="look-color">' +
       '<span class="look-note">الافتراضي بنفسجي</span></div></div>';
  h += '<div class="look-sec"><div class="look-lbl">لون زر الإتمام</div><div class="look-row">' +
       '<input type="color" value="' + l.finish + '" data-act="lookFinish" class="look-color">' +
       '<span class="look-note">الافتراضي أخضر</span></div></div>';
  h += '<div class="look-sec"><div class="look-lbl">الوضع الداكن</div><div class="look-row">' +
       '<label class="look-sw"><input type="checkbox" data-act="lookDark"' + (l.dark ? ' checked' : '') + '><i></i></label></div></div>';
  h += '<div class="look-group">الطباعة</div>';
  h += '<div class="look-sec"><div class="look-lbl">خط وحجم الطباعة (80mm / A4)</div><div class="look-row">' +
       '<select class="look-inp" data-act="lookPrintFont">' + APPFONTS.map(function(f){
         return '<option value="' + f.id + '"' + (l.printFont === f.id ? ' selected' : '') + '>' + f.label + '</option>';
       }).join('') + '</select>' +
       '<input type="range" min="80" max="130" step="5" value="' + l.printScale + '" data-act="lookPrintScale" class="look-range">' +
       '<b id="look-psz">' + l.printScale + '%</b></div></div>';
  var lb = labelLook();
  var __pc = (typeof printCfg === 'function') ? printCfg() : { receipt: '', label: '' };
  var __plist = (typeof printerList === 'function') ? printerList() : null;
  var __opts = function(cur){ return '<option value="">— الافتراضية في ويندوز —</option>' + (__plist || []).map(function(x){
      return '<option value="' + esc(x.name) + '"' + (cur === x.name ? ' selected' : '') + '>' + esc(x.name) +
        (x.offline ? ' — غير موصولة' : '') + (x['default'] ? ' (الافتراضية)' : '') + '</option>';
    }).join(''); };
  h += '<div class="look-sec"><div class="look-lbl">طابعة الفواتير (80mm) — طباعة صامتة</div><div class="look-row">' +
       (__plist ? '<select class="look-inp" data-act="lookPrReceipt">' + __opts(__pc.receipt) + '</select>'
              : '<span class="look-note">قائمة الطابعات تظهر في نسخة ويندوز</span>') + '</div></div>';
  h += '<div class="look-sec"><div class="look-lbl">طابعة الملصقات — بنافذة الطباعة</div><div class="look-row">' +
       (__plist ? '<select class="look-inp" data-act="lookPrLabel">' + __opts(__pc.label) + '</select>'
              : '<span class="look-note">قائمة الطابعات تظهر في نسخة ويندوز</span>') + '</div></div>';
  h += '<div class="look-sec"><div class="look-lbl">مسار الطباعة</div><div class="look-row">' +
       '<span class="look-note">' + (printHost() ? 'ويندوز مباشر' : 'متصفح (الهوست مش متاح)') +
       (__plist ? ' · الطابعات: ' + esc(__plist.map(function(x){ return x.name + (x.offline ? ' (غير موصولة)' : ''); }).join(' · ') || 'مفيش طابعة مثبتة') : '') + '</span></div></div>';
  h += '<div class="look-sec"><div class="look-lbl">الطباعة التلقائية بعد إتمام الفاتورة</div><div class="look-row">' +
       '<label class="look-sw"><input type="checkbox" data-act="lookAutoPrint"' + (autoPrintOn() ? ' checked' : '') + '><i></i></label>' +
       '<span class="look-note">مقفولة = بيسألك تطبع ولا لأ · مفعّلة = تطبع على طول</span></div></div>';
  h += '<div class="look-group">الباركود</div>';
  h += '<div class="look-sec"><div class="look-lbl">مقاس ملصق الباركود (مم)</div><div class="look-row">' +
       '<input class="look-inp" style="min-width:80px;max-width:90px" type="number" min="20" max="120" value="' + lb.w + '" data-act="lookLblW">' +
       '<span class="look-note">عرض</span>' +
       '<input class="look-inp" style="min-width:80px;max-width:90px" type="number" min="15" max="120" value="' + lb.h + '" data-act="lookLblH">' +
       '<span class="look-note">طول</span>' +
       '<input class="look-inp" style="min-width:70px;max-width:80px" type="number" min="1" max="8" value="' + lb.perRow + '" data-act="lookLblRow">' +
       '<span class="look-note">في الصف</span>' +
       '<button class="awg-b" data-act="lookLblPreview">معاينة ملصق</button></div></div>';
  h += '<div class="look-acts"><button class="awg-b" data-act="lookReset">استرجاع الافتراضي</button></div>';
  h += '</div>';
  h += '<div class="awg-box look-prev"><div class="look-h">معاينة حية</div>' +
       '<div class="look-demo">' +
       '<div class="look-demo-hdr">برنامج المحل — الرئيسية · الأصناف · مصروفات</div>' +
       '<div class="look-demo-row"><span>1</span><span>فلات سليكشن</span><span>600</span><span>600</span></div>' +
       '<div class="look-demo-row"><span>2</span><span>طقم مجبس بورسلين</span><span>1,395</span><span>1,395</span></div>' +
       '<div class="look-demo-fin"><span>الإجمالي</span><b>1,995</b><button class="look-demo-btn">إتمام</button></div>' +
       '<div class="look-demo-receipt">فاتورة 80mm — ' + esc(shopInfo().name || 'المحل') + '<br>شكرًا لزيارتكم</div>' +
       '</div></div>';
  h += '</div>';
  return h;
};
ACT.lookFont = function(d, el){ appLook().font = el.value; applyLook(); save(); render(); };
ACT.lookPrintFont = function(d, el){ appLook().printFont = el.value; applyLook(); save(); render(); };
ACT.lookScale = function(d, el){ appLook().scale = parseInt(el.value, 10); var s = document.getElementById('look-sz'); if (s) s.textContent = el.value + '%'; applyLook(); save(); };
ACT.lookPrintScale = function(d, el){ appLook().printScale = parseInt(el.value, 10); var s = document.getElementById('look-psz'); if (s) s.textContent = el.value + '%'; applyLook(); save(); };
ACT.lookHdr = function(d, el){ appLook().hdr = el.value; applyLook(); save(); };
ACT.lookFinish = function(d, el){ appLook().finish = el.value; applyLook(); save(); };
ACT.lookDark = function(d, el){ appLook().dark = el.checked; applyLook(); save(); };
ACT.lookFontChange = ACT.lookFont;
ACT.lookPrintFontChange = ACT.lookPrintFont;
ACT.lookDarkChange = ACT.lookDark;
ACT.lookScaleInput = ACT.lookScale;
ACT.lookPrintScaleInput = ACT.lookPrintScale;
ACT.lookHdrInput = ACT.lookHdr;
ACT.lookFinishInput = ACT.lookFinish;
/* 2.1.65: الكتابة في app_data نفسها (labelLook بترجّع نسخة فمش بتنفع للحفظ) */
function lookAdRow(){
  var ad = T('app_data');
  if (!ad.length) ad.push(row('app_data', { id: '1' }));
  return ad[0];
}
ACT.lookLblWInput = function(d, el){ lookAdRow().label_w = String(Math.max(20, Math.min(120, parseInt(el.value, 10) || 37))); save(); };
ACT.lookLblW = function(d, el){ ACT.lookLblWInput(d, el); };
ACT.lookLblHInput = function(d, el){ lookAdRow().label_h = String(Math.max(15, Math.min(120, parseInt(el.value, 10) || 25))); save(); };
ACT.lookLblH = function(d, el){ ACT.lookLblHInput(d, el); };
ACT.lookLblRowInput = function(d, el){ lookAdRow().label_cols = String(Math.max(1, Math.min(8, parseInt(el.value, 10) || 1))); save(); };
ACT.lookLblRow = function(d, el){ ACT.lookLblRowInput(d, el); };
ACT.lookLblPreview = function(){
  var it = T('item')[0] || { name: 'صنف تجريبي', code: '1001', itemSellPrice: 100 };
  var w = window.open('', '_blank');
  if (!w) return toast('المتصفح منع فتح نافذة المعاينة', 'warn');
  w.document.write('<!doctype html><html dir="rtl"><head><meta charset="utf-8"><style>' + labelsPageCSS() +
    'body{display:flex;justify-content:center;align-items:center;min-height:100vh;background:#eee}' +
    '.lbl{border:1px dashed #999;background:#fff}</style></head><body>' + labelHTML(it) + '</body></html>');
  w.document.close();
};
ACT.lookReset = function(){ S.ui.look = null; applyLook(); save(); render(); toast('رجع الشكل الافتراضي', 'ok'); };


/* ---------- باركود Code128 (جدول من مكتبة مرجعية) ---------- */
var C128_TABLE = '11011001100110011011001100110011010010011000100100011001000100110010011001000100110001001000110010011001001000110010001001100010010010110011100100110111001001100111010111001100100111011001001110011011001110010110010111001100100111011011100100110011101001110110111011101001100111001011001110010011011101100100111001101001110011001011011011000110110001101100011011010100011000100010110001000100011010110001000100011010001000110001011010001000110001010001100010001010110111000101100011101000110111010111011000101110001101000111011011101110110110100011101100010111011011101000110111000101101110111011101011000111010001101110001011011101101000111011000101110001101011101111010110010000101111000101010100110000101000011001001011000010010000110100001011001000010011010110010000101100001001001101000010011000010100001101001000011001011000010010110010100001111011101011000010100100011110101010011110010010111100100100111101011110010010011110100100111100101111010010011110010100111100100101101101111011011110110111101101101010111100010100011110100010111101011110100010111100010111101010001111010001010111011110101111011101110101111011110101110110100001001101001000011010011100';
var C128_PAT = C128_TABLE.match(/.{11}/g);
var C128_STOP = '1100011101011';
function code128Bits(text){
  text = String(text == null ? '' : text);
  if (!text) return '';
  var digitsOnly = /^[0-9]+$/.test(text) && text.length >= 4 && text.length % 2 === 0;
  var vals = [digitsOnly ? 105 : 104];      /* 105 = بداية المجموعة C (رقمين لكل رمز) */
  if (digitsOnly){
    for (var d = 0; d < text.length; d += 2) vals.push(parseInt(text.substr(d, 2), 10));
  } else {
    for (var i = 0; i < text.length; i++){
      var ch = text.charCodeAt(i);
      vals.push(ch >= 32 && ch <= 126 ? ch - 32 : 0);
    }
  }
  var sum = vals[0];
  for (var k = 1; k < vals.length; k++) sum += vals[k] * k;
  vals.push(sum % 103);
  return vals.map(function(v){ return C128_PAT[v] || C128_PAT[0]; }).join('') + C128_STOP;
}
function barcodeSVG(text, opts){
  opts = opts || {};
  var bits = code128Bits(text);
  if (!bits) return '';
  var w = opts.module || 0.24;
  var hgt = opts.height || 9;
  var rects = [], i = 0;
  while (i < bits.length){
    if (bits[i] === '1'){
      var j = i;
      while (j < bits.length && bits[j] === '1') j++;
      rects.push('<rect x="' + (i * w).toFixed(3) + '" y="0" width="' + ((j - i) * w).toFixed(3) + '" height="' + hgt + '" fill="#000"/>');
      i = j;
    } else i++;
  }
  var totalW = (bits.length * w).toFixed(2);
  return '<svg class="bc" viewBox="0 0 ' + totalW + ' ' + hgt + '" width="' + totalW + 'mm" height="' + hgt + 'mm" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">' + rects.join('') + '</svg>';
}
/* مقاسات الليبل: من الإعدادات (app_data) — والافتراضي 37×25 مم وملصق واحد في الصف */
/* وضع إضافة الصنف للفاتورة: 'dbl' (افتراضي) أو 'single' */
function addMode(){
  var a = (typeof T === 'function' ? (T('app_data') || [])[0] : null) || {};
  /* الافتراضي بقى ضغطة واحدة (استخدام يومي) — اللي عايز ضغطتين يغيّر الإعداد */
  return String(a.add_mode || 'single') === 'dbl' ? 'dbl' : 'single';
}
function labelLook(){
  var a = (typeof T === 'function' ? (T('app_data') || [])[0] : null) || {};
  var w = n(a.label_w) || 37, h = n(a.label_h) || 25;
  var mg = (a.label_margin === undefined || a.label_margin === '') ? 1.4 : n(a.label_margin);
  var cols = parseInt(a.label_cols, 10) || 1;
  var gap = (a.label_gap === undefined || a.label_gap === '') ? 0 : n(a.label_gap);
  var bcH = (a.label_bc_h === undefined || a.label_bc_h === '') ? 8.5 : n(a.label_bc_h);
  var bcMod = (a.label_bc_mod === undefined || a.label_bc_mod === '') ? 0 : n(a.label_bc_mod);
  if (S.ui.label && S.ui.label.__manual){ return S.ui.label; }
  return { w: w, h: h, perRow: cols, margin: mg, gap: gap, bcH: bcH, bcMod: bcMod };
}
/* مقاسات الباركود على الليبل: عرض مستهدف 32 مم (هامش ~2.5 مم لكل جنب على ليبل 37 مم)
   وحد أدنى للموديول 0.25 مم (طابعة 203dpi = 8 نقاط/مم، أي نقطتين على الأقل لكل موديول). */
var BC_TARGET_MM = 32;
var BC_MIN_MODULE = 0.25;
var BC_MAX_MODULE = 0.36;
function barcodeMetrics(code){
  var bits = code128Bits(code).length || 1;
  var fit = BC_TARGET_MM / bits;
  var module = Math.min(BC_MAX_MODULE, Math.round(fit * 1000) / 1000);
  var fits = true;
  if (module < BC_MIN_MODULE){ module = BC_MIN_MODULE; fits = false; }
  var widthMm = Math.round(bits * module * 100) / 100;
  return { bits: bits, module: module, widthMm: widthMm, fits: fits,
           quietMm: Math.round((labelLook().w - widthMm) / 2 * 100) / 100 };
}
function labelModule(code){ return barcodeMetrics(code).module; }
function labelHTML(it){
  var L = labelLook();
  var code = String(it.code || it.id || '');
  var price = n(it.itemSellPrice);
  var m = barcodeMetrics(code);
  /* كود طويل: منصغّرش الموديول تحت الحد الآمن — نضغط خط الاسم والسعر بدل كده */
  var cls = m.fits ? 'lbl' : 'lbl lbl-long';
  var mod = (n(L.bcMod) > 0) ? n(L.bcMod) : m.module;
  var bch = (n(L.bcH) > 0) ? n(L.bcH) : 8.5;
  return '<div class="' + cls + '" style="width:' + L.w + 'mm;height:' + (L.h - 0.5).toFixed(2) + 'mm">' +
    '<div class="lbl-n">' + esc(String(it.name || '').trim()) + '</div>' +
    '<div class="lbl-b">' + barcodeSVG(code, { module: mod, height: bch }) + '</div>' +
    '<div class="lbl-p">' + fmt(price) + ' ج.م</div>' +
    '<div class="lbl-c">كود: ' + esc(code) + '</div>' +
  '</div>';
}
function labelsPageCSS(){
  var L = labelLook(), sc = (appLook().printScale || 100) / 100;
  return '@page{size:' + L.w + 'mm ' + L.h + 'mm;margin:0}' +
    'html,body{margin:0;padding:0;background:#fff;height:auto}' +
    '.lbl:last-child{margin-bottom:0}' +
    '.lbl{margin-bottom:' + (n(L.gap) || 0).toFixed(2) + 'mm}' +
    '.lbl{display:flex;flex-direction:column;align-items:center;justify-content:space-between;' +
    'box-sizing:border-box;padding:' + (n(L.margin) || 1.4).toFixed(2) + 'mm 1.2mm;overflow:hidden;break-inside:avoid;' +
    'font-family:var(--print-font,Tahoma),Arial;color:#000;text-align:center}' +
    '.lbl-n{font-size:' + (6.2 * sc).toFixed(2) + 'pt;line-height:1.1;max-height:6.6mm;overflow:hidden}' +
    '.lbl-b{width:100%;display:flex;justify-content:center}' +
    '.lbl-b svg{flex:0 0 auto}' +
    '.lbl-long .lbl-n{font-size:' + (5.2 * sc).toFixed(2) + 'pt;max-height:5.4mm}' +
    '.lbl-long .lbl-p{font-size:' + (7.2 * sc).toFixed(2) + 'pt}' +
    '.lbl-long .lbl-c{font-size:4.8pt}' +
    '.lbl-p{font-size:' + (8.5 * sc).toFixed(2) + 'pt;font-weight:800;line-height:1}' +
    '.lbl-c{font-size:5.6pt;letter-spacing:.2px}';
}
ACT.itemBarcode = function(d){
  var id = String(d.id);
  /* اقفل مودال الصنف الأول — عشان المودالين ما يتخانقوش (كان بيسبب وميض) */
  try { closeModal(); } catch(e){}
  setTimeout(function(){ openLabelPrint([id]); }, 30);
};

/* ---------- شاشة طباعة الملصقات: طابعة · مقاس · هوامش · نسخ · معاينة ---------- */
function labelCfgStore(){
  var ad = T('app_data');
  if (!ad.length) ad.push(row('app_data', { id: '1' }));
  return ad[0];
}
function labelDefaults(){
  var ad = labelCfgStore();
  var list = (typeof printerList === 'function') ? (printerList() || []) : [];
  var names = list.map(function(x){ return x.name; });
  var saved = String(ad.pr_label || '');
  var pick = (saved && names.indexOf(saved) >= 0) ? saved : (typeof autoPrinter === 'function' ? autoPrinter('label') : '');
  return {
    printers: list,
    hasLabel: !!pick,
    printer: pick,
    w: n(ad.label_w) || 37,
    h: n(ad.label_h) || 25,
    margin: (ad.label_margin === undefined || ad.label_margin === '') ? 1.4 : n(ad.label_margin),
    gap: n(ad.label_gap) || 0,
    cols: Math.max(1, parseInt(ad.label_cols, 10) || 1),
    bcH: (ad.label_bc_h === undefined || ad.label_bc_h === '') ? 8.5 : n(ad.label_bc_h),
    bcMod: (ad.label_bc_mod === undefined || ad.label_bc_mod === '') ? 0 : n(ad.label_bc_mod),
    copies: Math.max(1, parseInt(ad.label_copies, 10) || 1)
  };
}
function openLabelPrint(ids, opts){
  ids = (ids || []).map(String);
  opts = opts || {};
  var items = T('item').filter(function(it){ return ids.indexOf(String(it.id)) >= 0; });
  var settingsOnly = !ids.length;
  var d = labelDefaults();
  if (opts.copies) d.copies = Math.max(1, Math.min(500, parseInt(opts.copies, 10) || 1));
  var prOpts = '<option value=""' + (d.printer ? '' : ' selected') + '>— اختر الطابعة —</option>' +
    d.printers.map(function(x){
      return '<option value="' + esc(x.name) + '"' + (x.name === d.printer ? ' selected' : '') + '>' +
        esc(x.name) + (x.offline ? ' — غير موصولة' : '') + (x['default'] ? ' (الافتراضية)' : '') + '</option>';
    }).join('');
  var prNote = !d.printers.length
    ? '<div class="tsub">مفيش قايمة طابعات من ويندوز — شغّل نسخة ويندوز عشان تختار الطابعة.</div>'
    : (d.hasLabel ? '' : '<div class="tsub" style="color:#b45309">مفيش طابعة ملصقات متثبتة على الجهاز — اختار طابعة من القايمة، ولو مفيش، ثبّت طابعة الملصقات الأول.</div>');
  var sampleItem = items[0] || (settingsOnly
    ? { id: 'sample', name: 'صنف تجريبي', code: '1001', itemSellPrice: 25 }
    : ((T('item') || [])[0] || { id: 'sample', name: 'صنف تجريبي', code: '1001', itemSellPrice: 25 }));
  var sample = labelHTML(sampleItem);
  openModal({
    title: settingsOnly ? 'إعدادات الملصق' : 'طباعة ملصقات — ' + countNoun(items.length, ['صنف واحد', 'صنفان', 'أصناف', 'صنفًا']),
    body: '<div class="lp-wrap">' +
        '<div class="lp-cols">' +
          (settingsOnly
            ? '<div class="note info">الإعدادات دي هي اللي بتتحكم في طباعة الملصقات كلها — بتتحفظ فورًا وبتفضل بعد إغلاق البرنامج.</div>'
            : '<div class="note info">الطباعة بتفتح نافذة تعريف الطابعة نفسه — تختار الطابعة والمقاس من هناك، والبرنامج بيبعت كل النسخ في مستند واحد (جوب واحد).</div>') +
          '<div class="grid2">' +
            '<div class="field"><label>عرض الملصق (مم)</label><input class="inp" id="lp-w" inputmode="decimal" value="' + d.w + '" data-act="lpPrev"></div>' +
            '<div class="field"><label>ارتفاع الملصق (مم)</label><input class="inp" id="lp-h" inputmode="decimal" value="' + d.h + '" data-act="lpPrev"></div>' +
          '</div>' +
          '<div class="grid2">' +
            '<div class="field"><label>الهامش (مم)</label><input class="inp" id="lp-margin" inputmode="decimal" value="' + d.margin + '" data-act="lpPrev"></div>' +
            '<div class="field"><label>المسافة بين الملصقات (مم)</label><input class="inp" id="lp-gap" inputmode="decimal" value="' + d.gap + '" data-act="lpPrev"></div>' +
          '</div>' +
          '<div class="grid2">' +
            '<div class="field"><label>عدد الملصقات في الصف</label><input class="inp" id="lp-cols" inputmode="numeric" value="' + d.cols + '" data-act="lpPrev"></div>' +
            '<div class="field"><label>ارتفاع الباركود (مم)</label><input class="inp" id="lp-bch" inputmode="decimal" value="' + d.bcH + '" data-act="lpPrev"></div>' +
          '</div>' +
          '<div class="grid2">' +
            '<div class="field"><label>عرض الموديول (مم)</label><input class="inp" id="lp-bcmod" inputmode="decimal" placeholder="تلقائي" value="' + (d.bcMod > 0 ? d.bcMod : '') + '" data-act="lpPrev"><div class="tsub">فاضي = تلقائي من عرض الملصق</div></div>' +
            '<div class="field"><label>عدد النسخ (1–500)</label>' +
              '<div class="copies-row">' +
                '<input class="inp" id="lp-copies" inputmode="numeric" value="' + d.copies + '" data-act="lpPrev">' +
                [10,50,100].map(function(c){ return '<button class="btn sm ghost" data-act="lpCopies" data-n="' + c + '">' + c + '</button>'; }).join('') +
              '</div></div>' +
          '</div>' +
          (settingsOnly ? '' : '<div class="btn-row" style="margin-top:6px"><button class="btn sm ghost" data-act="labelSettings">إعدادات الملصق</button></div>') +
        '</div>' +
        '<div class="lp-side">' +
          '<div class="field"><label>معاينة بمقاس حقيقي</label>' +
            '<div id="lp-prev">' + sample + '</div>' +
            '<div class="tsub" id="lp-note"></div></div>' +
        '</div>' +
      '</div>',
    actions: '<button class="btn" data-act="modalClose">إلغاء</button>' +
      '<button class="btn" data-act="labelSaveCfg">حفظ إعدادات الملصق</button>' +
      (settingsOnly
        ? '<button class="btn primary" data-act="labelPrintGo" data-ids="" disabled title="حدّد أصناف من الجدول عشان تطبع">طباعة</button>'
        : '<button class="btn primary" data-act="labelPrintGo" data-ids="' + esc(ids.join(',')) + '">طباعة</button>')
  });
  if (settingsOnly){
    var foot = document.querySelector('.mfoot');
    if (foot) foot.insertAdjacentHTML('beforeend', '<div class="tsub" style="flex-basis:100%;text-align:center;margin-top:4px">حدّد أصناف من الجدول عشان تطبع</div>');
  }
  setTimeout(function(){ if (typeof ACT.lpPrev === 'function') ACT.lpPrev({}, document.getElementById('lp-w')); }, 60);
}
function lpPersist(){
  var ad = labelCfgStore();
  var w = n((document.getElementById('lp-w')||{}).value);
  var hh = n((document.getElementById('lp-h')||{}).value);
  if (!(w >= 10 && w <= 200) || !(hh >= 10 && hh <= 200)) return false;
  ad.label_w = String(w);
  ad.label_h = String(hh);
  ad.label_margin = String(n((document.getElementById('lp-margin')||{}).value));
  ad.label_gap = String(n((document.getElementById('lp-gap')||{}).value));
  ad.label_cols = String(Math.max(1, parseInt((document.getElementById('lp-cols')||{}).value, 10) || 1));
  ad.label_copies = String(Math.max(1, parseInt((document.getElementById('lp-copies')||{}).value, 10) || 1));
  var bh = n((document.getElementById('lp-bch')||{}).value);
  var bm = n((document.getElementById('lp-bcmod')||{}).value);
  ad.label_bc_h = String(bh > 0 ? bh : 8.5);
  ad.label_bc_mod = String(bm > 0 ? bm : 0);
  if (S.ui.label) S.ui.label = null;
  save();
  return true;
}
ACT.lpCopies = function(d){
  var el = document.getElementById('lp-copies');
  if (!el) return;
  el.value = String(Math.min(500, Math.max(1, parseInt(d.n, 10) || 1)));
  if (typeof ACT.lpPrev === 'function') ACT.lpPrev({}, el);
};
ACT.labelSaveCfg = function(){
  if (!lpPersist()) return toast('مقاس الملصق من 10 لـ200 مم', 'bad');
  var ad = labelCfgStore();
  toast('تم حفظ إعدادات الملصق — ' + ad.label_w + '×' + ad.label_h + ' مم · ' + ad.label_cols + ' في الصف · ' + ad.label_copies + ' نسخة', 'ok');
};
ACT.labelSettings = function(){ openLabelPrint([]); };
ACT.lpPrev = function(d, el){
  var w = n((document.getElementById('lp-w')||{}).value) || 37;
  var hh = n((document.getElementById('lp-h')||{}).value) || 25;
  var mg = n((document.getElementById('lp-margin')||{}).value);
  var ad = labelCfgStore();
  var keepW = ad.label_w, keepH = ad.label_h, keepM = ad.label_margin;
  var keepBH = ad.label_bc_h, keepBM = ad.label_bc_mod;
  ad.label_w = String(w); ad.label_h = String(hh); ad.label_margin = String(mg);
  var bch0 = n((document.getElementById('lp-bch')||{}).value);
  var bm0 = n((document.getElementById('lp-bcmod')||{}).value);
  if (bch0 > 0) ad.label_bc_h = String(bch0);
  ad.label_bc_mod = String(bm0 > 0 ? bm0 : 0);
  var box = document.getElementById('lp-prev');
  var first = (T('item') || [])[0];
  if (box && first) box.innerHTML = labelHTML(first);
  var note = document.getElementById('lp-note');
  var gp = n((document.getElementById('lp-gap')||{}).value);
  var cl = Math.max(1, parseInt((document.getElementById('lp-cols')||{}).value, 10) || 1);
  var bmNote = bm0 > 0 ? bm0 + ' مم' : 'تلقائي';
  if (note) note.textContent = w + '×' + hh + ' مم · هامش ' + mg + ' مم · مسافة ' + gp + ' مم · ' + cl + ' في الصف · ' +
    (parseInt((document.getElementById('lp-copies')||{}).value, 10) || 1) + ' نسخة · باركود ' + (bch0 > 0 ? bch0 : 8.5) + ' مم · موديول ' + bmNote;
  ad.label_w = keepW; ad.label_h = keepH; ad.label_margin = keepM;
  ad.label_bc_h = keepBH; ad.label_bc_mod = keepBM;
  clearTimeout(window.__lpT);
  window.__lpT = setTimeout(function(){
    if (!document.getElementById('lp-w')) return;
    if (lpPersist() && S.ui && S.ui.label) S.ui.label = null;
  }, 400);
};
ACT.labelPrintGo = function(d){
  var ids = String(d.ids || '').split(',').filter(Boolean);
  var w = n((document.getElementById('lp-w')||{}).value) || 37;
  var hh = n((document.getElementById('lp-h')||{}).value) || 25;
  var mg = n((document.getElementById('lp-margin')||{}).value);
  var copies = Math.max(1, parseInt((document.getElementById('lp-copies')||{}).value, 10) || 1);
  if (!(w >= 10 && w <= 200) || !(hh >= 10 && hh <= 200)) return toast('مقاس الملصق من 10 لـ200 مم', 'bad');
  if (copies < 1 || copies > 500) return toast('عدد النسخ من 1 لـ500', 'bad');
  var ad = labelCfgStore();
  ad.label_w = String(w); ad.label_h = String(hh); ad.label_margin = String(mg);
  ad.label_gap = String(n((document.getElementById('lp-gap')||{}).value));
  ad.label_cols = String(Math.max(1, parseInt((document.getElementById('lp-cols')||{}).value, 10) || 1));
  var bch1 = n((document.getElementById('lp-bch')||{}).value);
  var bm1 = n((document.getElementById('lp-bcmod')||{}).value);
  ad.label_bc_h = String(bch1 > 0 ? bch1 : 8.5);
  ad.label_bc_mod = String(bm1 > 0 ? bm1 : 0);
  ad.label_copies = String(copies);
  save();
  closeModal();
  /* الملصقات دايمًا بنافذة تعريف الطابعة — البرنامج مبيختارش طابعة */
  printLabels(ids, copies, '');
};
function printLabels(ids, copies, printer){
  var items = T('item').filter(function(it){ return ids.map(String).indexOf(String(it.id)) >= 0; });
  if (!items.length) return toast('لا توجد أصناف للطباعة', 'warn');
  var tooLong = items.filter(function(it){ return !barcodeMetrics(String(it.code || it.id || '')).fits; });
  if (tooLong.length){
    var names = tooLong.slice(0, 3).map(function(it){ return '«' + it.name + '» (' + String(it.code || '').length + ' حرفًا)'; }).join(' · ');
    toast('كود طويل لا يناسب عرض الليبل الحالي: ' + names + ' — كبّر عرض الليبل أو استخدم كودًا أقصر', 'warn');
  }
  var n0 = Math.max(1, parseInt(copies, 10) || 1);
  var out = [];
  /* كل الملصقات جوه مستند واحد — جوب طباعة واحد بس مهما كان عدد النسخ */
  items.forEach(function(it){ for (var i = 0; i < n0; i++) out.push(labelHTML(it)); });
  var doc = labelDocHTML(out);
  var h = (typeof printHost === 'function') ? printHost() : null;
  if (h && h.PrintPage){
    var ok = printDoc(doc, 'label', { printer: printer || '', copies: 1 });
    if (!ok) toast('تعذّر فتح نافذة الطباعة — هنفتح معاينة المتصفح بدلًا منها', 'bad');
    return;
  }
  toast('مفيش اتصال بطباعة ويندوز من النسخة دي — فتحنا معاينة المتصفح', 'warn');
  /* مفيش هوست: رسالة واضحة + معاينة المتصفح */
  toast('طباعة ويندوز مش متاحة هنا — فتحنا معاينة المتصفح بدلها', 'warn');
  var w2 = window.open('', '_blank');
  if (!w2) return toast('المتصفح منع فتح نافذة الطباعة', 'warn');
  w2.document.write(doc); w2.document.close(); w2.focus();
  setTimeout(function(){ try { w2.print(); } catch(e){} }, 300);
}
function labelDocHTML(out){
  return '<!doctype html><html dir="rtl"><head><meta charset="utf-8"><style>' + labelsPageCSS() +
    '@media print{@page{margin:0}}' +
    '</style></head><body>' + out.join('') + '</body></html>';
}
/* printLabels اتعرّفت فوق — النسخة القديمة اتشالت (كانت بتتغلّب على الجديدة وبتتجاهل عدد النسخ) */


/* ---------- التجار والموردين ---------- */
ROUTES.traders = { title: 'التجار والموردين', ico: 'users', perm: 'users' };
SCREENS.traders = function(){
  var rows = T('b2b_accounts');
  var pays = T('b2b_payments');
  var h = '<div class="awg"><div class="awg-body">';
  h += '<div class="awg-box" style="padding:0">';
  if (!rows.length){
    h += '<div class="awg-emptybox">' +
      '<div class="awg-emptybox-i">' + icon('users', 34) + '</div>' +
      '<div class="awg-emptybox-t">لا يوجد تجار مسجلين</div>' +
      '<div class="awg-emptybox-s">عند إضافة تاجر، يمكنك تسجيل مشترياتك منه وسداد الدفعات ومتابعة رصيده.</div>' +
      '<button class="awg-b upd-go" data-act="traderNew" style="margin-top:10px">إضافة تاجر</button>' +
      '</div>';
  } else {
    var trs = rows.map(function(r){
      return '<tr class="rowlink" data-act="traderStatement" data-id="' + esc(r.id) + '"><td>' + esc(r.name || '') + '</td><td class="c">' + esc(r.phone || '') + '</td>' +
        '<td class="c">' + fmt(n(r.total) - n(r.paid)) + '</td>' +
        '<td class="c"><button class="btn sm ghost" data-act="traderEdit" data-id="' + esc(r.id) + '">تعديل</button></td></tr>';
    }).join('');
    h += '<div style="padding:6px 8px"><button class="awg-b upd-go" data-act="traderNew">＋ إضافة مورد / تاجر</button></div>';
    h += '<table><thead><tr><th>التاجر</th><th>التليفون</th><th>الرصيد</th><th></th></tr></thead><tbody>' + trs + '</tbody></table>';
  }
  h += '</div>';
  if (pays.length){
    h += '<div class="awg-box"><div class="awg-boxh">دفعات التجار</div><table><thead><tr><th>التاريخ</th><th>التاجر</th><th>المبلغ</th></tr></thead><tbody>' +
      pays.map(function(p){ var pd = String(p.pay_date || p.date || '').slice(0, 10);
        var pa = n(p.paid !== undefined && p.paid !== '' ? p.paid : p.amount);
        return '<tr><td>' + esc(pd || '—') + '</td><td>' + esc(p.name || '') + '</td><td class="c">' + fmt(pa) + '</td></tr>'; }).join('') +
      '</tbody></table></div>';
  }
  h += '</div></div>';
  return h;
};
/* 2.1.72: حركة التوريد ومرتجع الشراء للتاجر — بنحسب منها الرصيد الافتتاحي الحقيقي.
   total في b2b_accounts = الرصيد الافتتاحي + التوريد − مرتجع الشراء، فبنرجع للأصل بالطرح. */
function traderMoves(name){
  var nm = customerNorm(name), buy = 0, back = 0;
  (T('items_purchases') || []).forEach(function(r){ if (nm && customerNorm(r.supplier || '') === nm) buy += n(r.total); });
  (T('back_recipt') || []).forEach(function(r){ if (nm && customerNorm(r.supplier || '') === nm) back += n(r.total); });
  return { buy: round2(buy), back: round2(back) };
}
function traderOpening(row){
  if (!row) return 0;
  var m = traderMoves(row.name);
  return round2(n(row.total) - m.buy + m.back);
}
/* إضافة/تعديل مورد أو تاجر — على جدول b2b_accounts الأصلي */
function traderForm(r){
  var v = r || { name: '', phone: '', total: '', paid: '0' };
  var opening = r ? traderOpening(r) : '';
  openModal({
    title: r ? 'تعديل ' + esc(v.name) : 'إضافة مورد / تاجر',
    body: '<div class="field"><label>الاسم</label><input class="inp" id="tr-name" data-autofocus value="' + esc(v.name) + '"></div>' +
      '<div class="grid2"><div class="field"><label>التليفون</label><input class="inp" id="tr-phone" dir="ltr" inputmode="tel" value="' + esc(v.phone || '') + '"></div>' +
      '<div class="field"><label>رصيد افتتاحي (عليه)</label><input class="inp" id="tr-total" inputmode="decimal" value="' + esc(opening) + '"></div></div>' +
      (r ? '<div class="hint" style="margin-top:6px">الرصيد الافتتاحي لوحده — التوريد والمرتجعات بتتحسب لوحدها في كشف الحساب.</div>' : ''),
    actions: '<button class="btn" data-act="modalClose">إلغاء</button><button class="btn primary" data-act="traderSave" data-id="' + esc(r ? r.id : '') + '">حفظ</button>'
  });
}
ACT.traderNew = function(){
  if (typeof need === 'function' && !need('supplierPayment', 'الموردين')) return;
  traderForm(null);
};
ACT.traderEdit = function(d){
  var r = T('b2b_accounts').filter(function(x){ return String(x.id) === String(d.id); })[0];
  if (r) traderForm(r);
};
ACT.traderSave = function(d){
  if (typeof need === 'function' && !need('supplierPayment', 'الموردين')) return;
  var name = (document.getElementById('tr-name').value || '').trim();
  var phone = normPhone(document.getElementById('tr-phone').value) || '';
  if (!name) return toast('اكتب اسم المورد', 'bad');
  if (phone && !phoneOK(phone)) return toast(PHONE_MSG, 'bad');
  if (d && d.id){
    var r = T('b2b_accounts').filter(function(x){ return String(x.id) === String(d.id); })[0];
    if (!r) return;
    var openingNew = round2(n(document.getElementById('tr-total').value));
    var mv = traderMoves(r.name);
    txSet(r, 'name', name); txSet(r, 'phone', phone);
    /* الرصيد الكلي = الافتتاحي الجديد + التوريد − مرتجع الشراء (نفس معادلة traderOpening) */
    txSet(r, 'total', s(round2(openingNew + mv.buy - mv.back)));
    txSet(r, 'remain', s(round2(n(r.total) - n(r.paid))));
    auditAdd('تعديل مورد', 'b2b', name, '', phone, '');
  } else {
    var total = n(document.getElementById('tr-total').value);
    var newTr = row('b2b_accounts', { id: uid('b2b_accounts'), name: name, phone: phone,
      total: s(round2(total)), paid: '0', remain: s(round2(total)), back: '0', last_back: '' });
    T('b2b_accounts').push(newTr);
    auditAdd('إضافة مورد', 'b2b', name, '', fmt(total), '');
    focusNewRow('b2b_accounts', newTr.id);
  }
  save(); closeModal(); render(); toast('تم الحفظ', 'ok');
};
/* كشف حساب المورد: فواتير التوريد من items_purchases + الدفعات من b2b_payments */
ACT.traderStatement = function(d){
  var r = T('b2b_accounts').filter(function(x){ return String(x.id) === String(d.id); })[0];
  if (!r) return;
  var nm = customerNorm(r.name);
  var buys = T('items_purchases').filter(function(x){ return customerNorm(x.supplier) === nm; })
    .sort(function(a, b){ return String(b.date) > String(a.date) ? 1 : -1; });
  var pays = T('b2b_payments').filter(function(x){ return customerNorm(x.name) === nm; })
    .sort(function(a, b){ return String(b.pay_date || b.date || '') > String(a.pay_date || a.date || '') ? 1 : -1; });
  var bal = round2(n(r.total) - n(r.paid));
  var body = '<div class="kpis" style="grid-template-columns:repeat(3,1fr)">' +
    kpi('عليه', fmt(bal), 'الرصيد الحالي', bal > 0 ? 'bad' : 'ok') +
    kpi('فواتير التوريد', fmt(buys.length), '') + kpi('الدفعات', fmt(pays.length), '') + '</div>';
  body += '<div class="card"><div class="card-h"><h2>فواتير التوريد</h2></div>' +
    tableHTML([{label:'التاريخ'},{label:'الصنف'},{label:'الكمية',cls:'num'},{label:'السعر',cls:'num'},{label:'الإجمالي',cls:'num'}],
      buys.slice(0, 200).map(function(x){ return { cells: [ fmtDate(x.date), esc(x.name), fmt(x.qty), fmt(x.price), '<b>' + fmt(x.total) + '</b>' ] }; }),
      {icon:'box', empty:'مفيش فواتير توريد'}) + '</div>';
  body += '<div class="card"><div class="card-h"><h2>الدفعات</h2></div>' +
    tableHTML([{label:'التاريخ'},{label:'البيان'},{label:'المبلغ',cls:'num'}],
      pays.slice(0, 200).map(function(x){ return { cells: [ fmtDate(x.pay_date || x.date), esc(x.description || 'دفعة'), '<b>' + fmt(n(x.paid || x.amount || x.price)) + '</b>' ] }; }),
      {icon:'wallet', empty:'مفيش دفعات'}) + '</div>';
  openModal({ title: 'كشف حساب — ' + r.name, body: body,
    actions: '<button class="btn" data-act="modalClose">إغلاق</button><button class="btn primary" data-act="traderPay" data-id="' + esc(r.id) + '">سداد دفعة</button>' });
};
ACT.traderPay = function(d){
  var r = T('b2b_accounts').filter(function(x){ return String(x.id) === String(d.id); })[0];
  if (!r) return;
  openModal({
    title: 'سداد دفعة — ' + r.name,
    body: '<div class="note info">الرصيد الحالي: <b>' + fmt(round2(n(r.total) - n(r.paid))) + '</b></div>' +
      '<div class="field"><label>المبلغ</label><input class="inp" id="tp-amt" data-autofocus inputmode="decimal"></div>' +
      '<div class="field"><label>البيان</label><input class="inp" id="tp-desc" placeholder="سداد نقدي"></div>',
    actions: '<button class="btn" data-act="modalClose">إلغاء</button><button class="btn primary" data-act="traderPaySave" data-id="' + esc(r.id) + '">حفظ</button>'
  });
};
ACT.traderPaySave = function(d){
  var r = T('b2b_accounts').filter(function(x){ return String(x.id) === String(d.id); })[0];
  if (!r) return;
  var amt = n(document.getElementById('tp-amt').value);
  if (amt <= 0) return toast('اكتب المبلغ', 'bad');
  var remainNow = round2(n(r.total) - n(r.paid));
  /* 2.1.60: الدفع الزائد مرفوض (رجّعنا الحماية) */
  if (amt > remainNow + 0.001){
    return toast('المبلغ أكبر من المتبقي للمورد (<b>' + fmt(remainNow) + '</b>) — اكتب مبلغ أصغر أو صفر', 'bad');
  }
  T('b2b_payments').push(row('b2b_payments', { id: uid('b2b_payments'), name: r.name, phone: r.phone || '',
    paid: s(round2(amt)), description: (document.getElementById('tp-desc').value || 'سداد').trim(), pay_date: nowISO() }));
  txSet(r, 'paid', s(round2(n(r.paid) + amt)));
  txSet(r, 'remain', s(round2(n(r.total) - n(r.paid))));
  auditAdd('سداد مورد', 'b2b', r.name, '', fmt(amt), '');
  save(); closeModal(); render(); toast('تم تسجيل السداد', 'ok');
};
/* تسعير السطر: تعديل سعر البيع لسطر في الفاتورة (بصلاحية) */
ACT.posPrice = function(){
  if (typeof need === 'function' && !need('editPrice', 'تعديل السعر')) return;
  var a = awgState();
  var i = (a.sel >= 0 && S.cart[a.sel]) ? a.sel : (S.cart.length - 1);
  var l = S.cart[i];
  if (!l) return toast('اختار سطر من الفاتورة الأول', 'warn');
  openModal({
    title: 'تسعير السطر — ' + l.name,
    body: '<div class="note info">السعر الحالي: <b>' + fmt(l.price) + '</b> · التكلفة: <b>' + fmt(l.cost) + '</b></div>' +
      '<div class="field"><label>السعر الجديد للواحد</label><input class="inp" id="pp-price" data-autofocus inputmode="decimal" value="' + fmt(l.price) + '"></div>',
    actions: '<button class="btn" data-act="modalClose">إلغاء</button><button class="btn primary" data-act="posPriceSave" data-i="' + i + '">حفظ</button>'
  });
};
ACT.posPriceSave = function(d){
  if (typeof need === 'function' && !need('editPrice', 'تعديل السعر')) return;
  var i = parseInt(d.i, 10), l = S.cart[i];
  if (!l) return;
  var p = n(document.getElementById('pp-price').value);
  if (p <= 0) return toast('اكتب سعر صحيح', 'bad');
  if (n(l.cost) > 0 && p < n(l.cost)) return toast('السعر أقل من التكلفة (' + fmt(l.cost) + ') — ممنوع', 'bad');
  l.price = round2(p);
  closeModal();
  try { refreshPos(); posCartScrollEnd(); } catch(e){ render(); }
  toast('اتغير سعر «' + l.name + '» إلى ' + fmt(p), 'ok');
};

/* «إعدادات النسخ»: يفتح الإعدادات وينزل على قسم النسخ الاحتياطي */
ACT.openBackup = function(){
  go('settings');
  setTimeout(function(){
    var el = document.getElementById('bk-dir') || document.getElementById('bk-section');
    if (el && el.scrollIntoView) el.scrollIntoView({ block: 'center' });
    else toast('النسخ الاحتياطي في: الإعدادات ← النسخ الاحتياطي', 'ok');
  }, 350);
};
/* «إضافة رصيد»: الرصيد الافتتاحي للعميل — بيفتح تبويب الديون/العملاء ويشرح */
ACT.openOpeningBalance = function(){
  S.ui.custTab = 'cust';
  go('customers');
  setTimeout(function(){
    toast('الرصيد الافتتاحي = فلوس على العميل قبل البرنامج. بيتسجل من كشف حساب العميل ← سداد دفعة.', 'ok');
  }, 400);
};
