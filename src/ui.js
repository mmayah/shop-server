/* ============================================================
   ui: layout, router, modals, toasts, printing, components
   ============================================================ */

var ROUTES = {

  pos:       {title:'فاتورة بيع',   ico:'cart', perm:'s_pos',      nav:true},
  invoices:  {title:'الفواتير',     ico:'receipt', perm:'s_invoices',        nav:true},
  stock:     {title:'المخزون',      ico:'box', perm:'s_stock'},
  items:     {title:'الأصناف',      ico:'tag', perm:'s_items',         nav:true},
  more:      {title:'المزيد',       ico:'more',  perm:null,             nav:true},
  stats:     {title:'الإحصائيات',   ico:'chart', perm:'s_stats'},
  expenses:  {title:'المصروفات',    ico:'wallet', perm:'expenses'},
  purchases: {title:'المشتريات',    ico:'truck', perm:'s_stock'},
  customers: {title:'العملاء',      ico:'users', perm:'s_customers'},
  returns:   {title:'المرتجعات',    ico:'return', perm:'returns'},
  held:      {title:'الفواتير المعلقة', ico:'pause', perm:'s_pos'},
  settings:  {title:'الإعدادات',    ico:'gear', perm:'s_withdrawn'},
  invoice:   {title:'فاتورة',       ico:'receipt', perm:'s_invoices'},
  dev:       {title:'صفحة المطور',  ico:'gear', perm:null},
  srvpage:   {title:'السيرفر',      ico:'box', perm:null}
};
var NAV_ORDER = ['pos','invoices','items','stats','more'];
var MORE_ORDER = ['stock','returns','purchases','expenses','customers','held','settings'];
var DRAWER_ORDER = ['pos','invoices','items','stats','stock','returns','purchases','expenses','customers','held','settings'];


/* ---------- icons (inline svg, no external font) ---------- */
var ICON = {
  calendar:'M7 3v3M17 3v3M4 8h16M5 6h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1z',
  home:'M3 10.5 12 3l9 7.5M5.5 9.5V21h13V9.5',
  cart:'M3 4h2l2.4 11.2a2 2 0 0 0 2 1.6h7.6a2 2 0 0 0 2-1.6L21 7H6',
  receipt:'M6 2h12v20l-3-2-3 2-3-2-3 2zM9 7h6M9 11h6M9 15h4',
  tag:'M3 12.5V4h8.5L21 13.5 13.5 21zM7.5 7.5h.01',
  box:'M3 8l9-5 9 5v9l-9 5-9-5zM3 8l9 5 9-5M12 13v9',
  chart:'M4 20V10M10 20V4M16 20v-7M22 20H2',
  wallet:'M3 7h15a3 3 0 0 1 3 3v7a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3zM3 7l2.5-3.5h11L19 7M17 14h.01',
  truck:'M2 6h11v10H2zM13 9h4l3 3v4h-7M6 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM17 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4z',
  return:'M9 14 4 9l5-5M4 9h9a6 6 0 0 1 0 12H7',
  users:'M8 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21v-2a5 5 0 0 1 5-5h2a5 5 0 0 1 5 5v2M17 4a4 4 0 0 1 0 8M18 14a5 5 0 0 1 4 5v2',
  pause:'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM10 9v6M14 9v6',
  gear:'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-2.9 1.2 2 2 0 1 1-4 0 1.7 1.7 0 0 0-2.9-1.2l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1A1.7 1.7 0 0 0 3 15a2 2 0 1 1 0-4 1.7 1.7 0 0 0 1.2-2.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1A1.7 1.7 0 0 0 10 4.2a2 2 0 1 1 4 0 1.7 1.7 0 0 0 2.9 1.2l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1A1.7 1.7 0 0 0 21 11a2 2 0 1 1 0 4z',
  more:'M5 12h.01M12 12h.01M19 12h.01',
  search:'M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM21 21l-4.3-4.3',
  lock:'M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4',
  logout:'M15 12H3m4-4-4 4 4 4M13 5h6a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-6',
  inbox:'M3 12h5l2 3h4l2-3h5M3 12l3-7h12l3 7v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z',
  print:'M6 9V3h12v6M6 18H4v-6h16v6h-2M8 14h8v7H8z',
  save:'M5 3h11l3 3v15H5zM8 3v6h7V3M8 14h8v7H8z',
  plus:'M12 5v14M5 12h14',
  check:'M4 12.5 9 18 20 6',
  trash:'M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14',
  menu:'M4 7h16M4 12h16M4 17h16',
  x:'M6 6l12 12M18 6 6 18',
  barcode:'M3 5v14M6 5v14M9 5v14M13 5v14M16 5v14M21 5v14',
  camera:'M4 8h3l2-2h6l2 2h3v11H4zM12 16a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
  down:'M12 3v12M7 10l5 5 5-5M5 21h14'
};
function icon(name, size){
  var d = ICON[name] || ICON.inbox;
  var sz = size || 20;
  return '<svg class="icn" width="' + sz + '" height="' + sz + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" ' +
    'stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + d + '"/></svg>';
}

/* ---------- toast ---------- */
var SWAL_TOAST = null;
function toast(msg, kind){
  var ok = (kind === 'ok' || kind === 'success');
  var bad = (kind === 'bad' || kind === 'error' || kind === 'warn');
  if (typeof Swal === 'undefined'){
    var root = document.getElementById('toast-root');
    if (!root) return;
    var el = document.createElement('div');
    el.className = 'toast ' + (kind || '');
    el.textContent = msg;
    root.appendChild(el);
    setTimeout(function(){ el.remove(); }, 2200);
    return;
  }
  if (!SWAL_TOAST){
    SWAL_TOAST = Swal.mixin({
      toast: true, position: 'top-end', showConfirmButton: false, showDenyButton: false,
      timer: 2200, timerProgressBar: true,
      didOpen: function(t){ t.addEventListener('mouseenter', Swal.stopTimer); t.addEventListener('mouseleave', Swal.resumeTimer); }
    });
  }
  SWAL_TOAST.fire({ icon: ok ? 'success' : (bad ? 'warning' : 'info'), title: msg });
}

/* ---------- modal ---------- */
var _modalOnClose = null;
var _modalWant = false, _modalHTML = '', _modalOpenedAt = 0, _modalSpec = null;
function openModal(o){
  var root = document.getElementById('modal-root');
  _modalOnClose = o.onClose || null;
  _modalSpec = o;
  _modalWant = true;
  _modalOpenedAt = Date.now();
  root.innerHTML =
    '<div class="mback" data-act="modalBack">' +
      '<div class="msheet" role="dialog" aria-modal="true">' +
        '<div class="mhead"><h3>' + esc(o.title || '') + '</h3>' +
          '<button class="btn sm ghost" data-act="modalClose" aria-label="إغلاق">✕</button></div>' +
        '<div class="mbody">' + (o.body || '') + '</div>' +
        (o.actions ? '<div class="mfoot">' + o.actions + '</div>' : '') +
      '</div>' +
    '</div>';
  _modalHTML = root.innerHTML;
  document.body.style.overflow = 'hidden';
  var f = root.querySelector('[data-autofocus]');
  if (f) setTimeout(function(){ try { f.focus(); f.select && f.select(); } catch(e){} }, 60);
}
function closeModal(){
  var root = document.getElementById('modal-root');
  _modalWant = false;
  _modalHTML = '';
  root.innerHTML = '';
  document.body.style.overflow = '';
  if (_modalOnClose){ var f = _modalOnClose; _modalOnClose = null; f(); }
}
/* المودال لازم يفضل مفتوح لحد ما المستخدم يقفله:
   لو أي كود مسح #modal-root (render/route/idle) من غير closeModal، بنرجّعه زي ما كان. */
function keepModalAlive(){
  var root = document.getElementById('modal-root');
  if (!root) return;
  if (!_modalWant) return;
  if (root.childElementCount > 0) return;
  document.body.style.overflow = 'hidden';
  /* إعادة بناء المودال من مواصفاته (مش من HTML محفوظ) — يشتغل مهما حصل render */
  if (_modalSpec){ try { openModal(_modalSpec); return; } catch(e){} }
  if (!_modalHTML) return;
  root.innerHTML = _modalHTML;
}
/* لو مودال مفتوح والرندر مسحه — رجّعه فورًا */
function keepModalAliveNow(){
  if (!_modalWant) return;
  var root = document.getElementById('modal-root');
  if (root && root.childElementCount === 0) keepModalAlive();
}
/* ---------- تقويم صغير لحقول التاريخ ---------- */
var CAL = { el: null, y: 0, m: 0 };
var CAL_MONTHS = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
var CAL_DAYS = ['س','ح','ن','ث','ر','خ','ج'];
function calRender(){
  var first = new Date(CAL.y, CAL.m - 1, 1);
  var offset = (first.getDay() + 1) % 7;            /* الأسبوع يبدأ بالسبت */
  var dim = new Date(CAL.y, CAL.m, 0).getDate();
  var today = nowISO();
  var sel = CAL.el ? parseDateText(CAL.el.value) : '';
  var cells = '';
  for (var i = 0; i < offset; i++) cells += '<span class="cal-e"></span>';
  for (var d = 1; d <= dim; d++){
    var iso = CAL.y + '-' + String(CAL.m).padStart(2,'0') + '-' + String(d).padStart(2,'0');
    var cls = 'cal-d' + (iso === today ? ' today' : '') + (iso === sel ? ' sel' : '');
    cells += '<button type="button" class="' + cls + '" data-act="calDay" data-iso="' + iso + '">' + d + '</button>';
  }
  var body = '<div class="cal-h">' +
      '<button type="button" class="cal-nav" data-act="calPrev" aria-label="الشهر السابق">‹</button>' +
      '<b>' + CAL_MONTHS[CAL.m - 1] + ' ' + CAL.y + '</b>' +
      '<button type="button" class="cal-nav" data-act="calNext" aria-label="الشهر التالي">›</button>' +
    '</div>' +
    '<div class="cal-w">' + CAL_DAYS.map(function(x){ return '<span>' + x + '</span>'; }).join('') + '</div>' +
    '<div class="cal-g">' + cells + '</div>' +
    '<div class="cal-f"><button type="button" class="btn sm" data-act="calToday">اليوم</button></div>';
  var box = document.getElementById('cal-body');
  if (box) box.innerHTML = body;
  else openModal({ title: 'اختيار تاريخ', body: '<div id="cal-body">' + body + '</div>', actions: '<button class="btn" data-act="modalClose">إلغاء</button>' });
}
function confirmBox(title, msg, okLabel, onOk, danger){
  if (typeof Swal === 'undefined'){
    openModal({
      title: title,
      body: '<p style="margin:0 0 4px;font-size:14px">' + msg + '</p>',
      actions: '<button class="btn" data-act="modalClose">إلغاء</button>' +
               '<button class="btn ' + (danger ? 'danger' : 'primary') + '" data-act="confirmOk">' + esc(okLabel || 'تأكيد') + '</button>'
    });
    ACT.confirmOk = function(){ closeModal(); onOk(); };
    return;
  }
  Swal.fire({
    title: title,
    html: '<div style="font-size:14px;line-height:1.8">' + msg + '</div>',
    icon: danger ? 'warning' : 'question',
    showCancelButton: true,
    showDenyButton: false,
    denyButtonText: '',
    showCloseButton: false,
    closeButtonAriaLabel: 'إغلاق',
    confirmButtonText: okLabel || 'تأكيد',
    cancelButtonText: 'إلغاء',
    confirmButtonColor: danger ? '#c62828' : '#1a7a2e',
    cancelButtonColor: '#6b7280',
    reverseButtons: true,
    focusCancel: !!danger
  }).then(function(r){ if (r.isConfirmed) onOk(); });
}

/* ---------- توقيع المطور ---------- */
function devBarHTML(){
  var d = devInfo();
  if (!d.show) return '';
  /* الشعار (جواه الاسم) + التليفون. النص بيظهر مرة واحدة بس لو الشعار نفسه فشل. */
  /* الشعار لوحده + التليفون: مفيش أي نص علامة جنبه (الشعار الافتراضي أيقونة بدون اسم) */
  var logo = d.logo || DEV_LOGO_DEFAULT;   /* الشعار الحقيقي لوحده — المونوجرام fallback بس */
  return '<div class="devbar">' +
      '<img class="devlogo" src="' + logo + '" alt="" data-act="devSecret" title="GAMA SOLUTIONS" ' +
        'onerror="if(!this.dataset.f){this.dataset.f=1;this.src=\'' + DEV_LOGO_ICON + '\'}else if(this.dataset.f==1){this.dataset.f=2;this.parentNode.classList.add(\'devbar-text\')}else{this.style.display=\'none\'}">' +
      '<span class="dvn">' + esc(d.name) + '</span>' +
      '<span class="dvsep dvtxt">·</span><span class="dvtag dvtxt">' + esc(d.tag) + '</span>' +
      '<span class="dvsep">·</span><span class="dvph" dir="ltr">' + esc(d.phone) + '</span>' +
    '</div>';
}
function devSigHTML(kind){
  var d = devInfo();
  if (!d.show) return '';
  return '<div class="devsig ' + (kind || '') + '">' +
      '<img src="' + d.logo + '" alt="" data-act="devSecret" ' +
        'onerror="if(this.dataset.f){this.style.display=\'none\'}else{this.dataset.f=1;this.src=\'' + DEV_LOGO_DEFAULT + '\'}">' +
      '<div class="dvline"><b>' + esc(d.name) + '</b><span class="dvsep">·</span>' + esc(d.tag) +
      '<span class="dvsep">·</span><span dir="ltr">' + esc(d.phone) + '</span></div>' +
    '</div>';
}

/* ---------- printing ---------- */
/* الطباعة دائمًا من نافذة نضيفة: مفيش توست ولا نافذة ولا فوتر من واجهة البرنامج */
function printStyles(){
  var css = '';
  var tags = document.querySelectorAll('style');
  for (var i = 0; i < tags.length; i++) css += tags[i].textContent || '';
  return css;
}
/* طباعة: الهوست أولًا (فاتورة صامتة · ملصق بنافذة ويندوز) — والمتصفح احتياطي */
function printHost(){
  /* النداء الافتراضي بيرجّع Promise — أأمن من المتزامن (المتزامن بيجمّد الواجهة وقت قراءة ملف كبير) */
  try {
    if (window.shopHost) return window.shopHost;   /* نسخة Electron */
    var ho = window.chrome && window.chrome.webview && window.chrome.webview.hostObjects;
    if (ho && ho.shopHost) return ho.shopHost;
    if (ho && ho.sync && ho.sync.shopHost) return ho.sync.shopHost;
  } catch(e){}
  return null;
}
function printFullDoc(html){
  return '<!doctype html><html dir="rtl" lang="ar"><head><meta charset="utf-8"><style>' +
    printStyles() +
    'html,body{background:#fff;margin:0;padding:0}' +
    '.toast-root,#toast-root,#modal-root,.swal2-container,.devbar,.dbbar,.topnav,.posbar{display:none !important}' +
    '</style></head><body>' + html + '</body></html>';
}
/* kind: 'receipt' (صامتة على طابعة الفواتير) أو 'label' (نافذة طباعة ويندوز) */
function printDoc(html, kind, opts){
  /* 2.1.68: التوقيع ممنوع على الفاتورة الحرارية والملصقات */
  try {
    if (!(opts && opts.dialog) && String(html).indexOf('devsig') >= 0){
      html = String(html).replace(/<div class="a4sig">[\s\S]*?<\/div><\/div>/g, '').replace(/<div class="devsig[\s\S]*?<\/div><\/div>/g, '');
    }
  } catch(e){}
  opts = opts || {};
  var h = printHost();
  var doc = /^\s*<!doctype/i.test(String(html)) ? String(html) : printFullDoc(html);
  var cfg = (typeof printCfg === 'function') ? printCfg() : { receipt: '', label: '' };
  var printer = opts.printer || (kind === 'label' ? (cfg.label || '') : (cfg.receipt || ''));
  var copies = Math.max(1, parseInt(opts.copies, 10) || 1);
  /* opts.dialog: نافذة طباعة ويندوز (للكشوف والتقارير) بدل الطباعة الصامتة على طابعة الفواتير */
  var wantDialog = !!opts.dialog;
  /* طابعة الفاتورة لو غير موصولة: ممنوع نبعت جوب — ويندوز بيخزّنه ويطبعه كله مرة واحدة لما تتوصل */
  if (kind !== 'label' && printer && typeof printerOffline === 'function' && printerOffline(printer)){
    offlinePrintBlocked(printer, html, kind);
    return false;
  }
  /* مسار الهوست: نحط الفاتورة في طبقة فوق الصفحة، نطبع، وبعدها نشيلها — من غير أي نافذة */
  try {
    if (h && h.PrintPage){
      var ov = document.getElementById('print-ov');
      if (ov) ov.parentNode.removeChild(ov);
      ov = document.createElement('div');
      ov.id = 'print-ov';
      ov.innerHTML = '<style>@media print{body>*:not(#print-ov){display:none !important}#print-ov{position:static !important;background:#fff}}</style>' + html;
      ov.style.cssText = 'position:fixed;inset:0;background:#fff;z-index:99999;overflow:auto';
      document.body.appendChild(ov);
      /* الطباعة من الهوست: الملصق بنافذة اختيار (dialog) والفاتورة صامتة (silent) */
      hostCall(h.PrintPage, [(wantDialog || kind === 'label') ? 'dialog' : 'silent', wantDialog ? '' : printer, copies, doc], function(raw){
        var res = null;
        try { res = JSON.parse(String(raw || '{}')); } catch(e){ res = null; }
        if (res && res.ok){
          if (fellBack) { try { toast('الطابعة «' + fellBack + '» غير موصولة — اطبعنا على الافتراضية «' + printer + '»', 'warn'); } catch(e){} }
          setTimeout(function(){ var x = document.getElementById('print-ov'); if (x) x.parentNode.removeChild(x); }, kind === 'label' ? 2500 : 4000);
        } else {
          var x2 = document.getElementById('print-ov'); if (x2) x2.parentNode.removeChild(x2);
          /* فشل الهوست: نعرض رد الهوست الخام على الشاشة — مفيش فشل صامت */
          var raw = String(raw || '');
          try {
            toast('نافذة الطباعة ما فتحتش: ' + ((res && res.why) ? res.why : (raw || 'رد فاضي من ويندوز')) +
              '<br><span style="font-size:11px;opacity:.85" dir="ltr">' + esc(raw.slice(0, 300)) + '</span>', 'bad');
          } catch(e){}
        }
      });
      /* المسار اتسجل عند الهوست — ما نروحش للمتصفح أبدًا (hostCall غير متزامن) */
      return true;
    }
  } catch(e){ /* الهوست مش جاهز للطباعة — نرجع للمتصفح */ }
  var w = window.open('', '_blank');
  if (!w){ toast('المتصفح منع فتح نافذة الطباعة', 'warn'); return false; }
  w.document.write(doc);
  w.document.close();
  w.focus();
  setTimeout(function(){ try { w.print(); } catch(e){} }, 300);
  return true;
}
function printHTML(html){ return printDoc(html, 'receipt'); }
/* كشوف وتقارير A4: تفتح نافذة طباعة ويندوز (مش طباعة صامتة) */
function printA4(html){
  /* توقيع المطور على A4 بس (فاتورة/كشف/تقرير) — مش على الحرارية ولا الملصقات */
  try {
    if (typeof devSigHTML === 'function' && String(html).indexOf('class="devsig') < 0){
      html = String(html) + '<div class="a4sig">' + devSigHTML('a') + '</div>';
    }
  } catch(e){}
  return printDoc(html, 'receipt', { dialog: true });
}
/* معاينة قبل الطباعة: بتعرض المستند زي ما هيطلع، ومنها زرار طباعة */
function previewDoc(html, title){
  var doc = /^\s*<!doctype/i.test(String(html)) ? String(html) : printFullDoc(html);
  window.__previewDocHTML = doc;
  openModal({
    title: title || 'معاينة قبل الطباعة',
    body: '<div class="note info">دي معاينة قبل الطباعة — «طباعة» بتفتح نافذة الطباعة.</div>' +
          '<div style="background:#eef1f6;padding:10px;border-radius:8px;max-height:58vh;overflow:auto">' +
          '<div style="background:#fff;max-width:820px;margin:0 auto;padding:12px;box-shadow:0 1px 4px rgba(0,0,0,.18)">' + html + '</div></div>',
    actions: '<button class="btn" data-act="modalClose">إغلاق</button>' +
             '<button class="btn primary" data-act="previewPrint">طباعة</button>'
  });
}

/* ---------- طابعة غير موصولة: مفيش إرسال جوب + خيار الانتظار ---------- */
function pendingPrints(){
  try { var a = appData(); return JSON.parse(String(a.print_pending || '[]')) || []; } catch(e){ return []; }
}
function setPendingPrints(list){
  try { var a = appData(); a.print_pending = JSON.stringify((list || []).slice(-50)); save(); } catch(e){}
}
function queuePendingPrint(printer, html){
  var list = pendingPrints();
  list.push({ printer: String(printer || ''), html: String(html || ''), at: nowISO() });
  setPendingPrints(list);
}
function retryPendingPrints(){
  var list = pendingPrints();
  if (!list.length) return;
  var keep = [], sent = 0;
  list.forEach(function(it){
    if (!it.printer || (typeof printerOffline === 'function' && printerOffline(it.printer))){ keep.push(it); return; }
    var h = printHost();
    if (!h || !h.PrintPage){ keep.push(it); return; }
    try {
      hostCall(h.PrintPage, ['silent', it.printer, 1, printFullDoc(it.html)], function(){});
      sent++;
    } catch(e){ keep.push(it); }
  });
  if (sent){
    setPendingPrints(keep);
    try { toast('اتطبعت ' + sent + ' فاتورة كانت مستنية الطابعة', 'ok'); } catch(e){}
    try { auditAdd('طباعة مؤجلة', 'print', String(sent), '', 'اتطبعت بعد ما الطابعة اتوصلت', ''); save(); } catch(e){}
  } else setPendingPrints(keep);
}
try { setInterval(function(){ try { retryPendingPrints(); } catch(e){} }, 60000); } catch(e){}

function offlinePrintBlocked(printer, html, kind){
  try { auditAdd('طباعة متخطية', 'print', String(printer), '', 'الطابعة غير موصولة — الجوب ما اتبعتش', ''); save(); } catch(e){}
  try {
    openModal({
      title: 'الطابعة غير موصولة',
      body: '<div class="note warn">الطابعة <b>' + esc(printer) + '</b> غير موصولة — <b>الفاتورة ما اتبعتتش للطباعة</b>.' +
            '<div class="tsub" style="margin-top:6px">لو بعتنا الجوب وهي غير موصولة، ويندوز بيخزّنه ويطبعه مع كل الفواتير القديمة لما تتوصل.</div></div>',
      actions: '<button class="btn" data-act="modalClose">إلغاء</button>' +
               '<button class="btn" data-act="prChooseOther">اختار طابعة تانية</button>' +
               '<button class="btn primary" data-act="prPrintLater" data-p="' + esc(printer) + '">اطبع لما توصل</button>'
    });
    window.__pendingPrint = { printer: String(printer || ''), html: String(html || '') };
  } catch(e){}
}

/* نداء دالة في الهوست: ممكن ترجّع قيمة (sync) أو Promise (async) — بنتعامل مع الاتنين */
function hostCall(fn, args, cb){
  var out;
  try { out = fn.apply(null, args || []); }
  catch(e){ try { toast('تعذّر نداء الهوست: ' + (e && e.message ? e.message : e), 'bad'); } catch(_){} return; }
  if (out && typeof out.then === 'function'){ out.then(function(v){ cb(v); }).catch(function(){ cb(null); }); }
  else cb(out);
}
/* اختيار ملف: الهوست أولًا (ويندوز) وإلا حقل المتصفح */
function pickFileSmart(filter, accept, cb){
  var h = printHost();
  if (h && h.PickFile && h.ReadFileBase64){
    hostCall(h.PickFile, [filter], function(path){
      if (!path){ cb(null, ''); return; }
      hostCall(h.ReadFileBase64, [path], function(b64){
        if (!b64){ try { toast('تعذّر قراءة الملف', 'bad'); } catch(e){} cb(null, ''); return; }
        var bin = atob(b64), len = bin.length, bytes = new Uint8Array(len);
        for (var i = 0; i < len; i++) bytes[i] = bin.charCodeAt(i);
        var name = String(path).split(/[\\/]/).pop();
        var mime = /\.png$/i.test(name) ? 'image/png' : /\.jpe?g$/i.test(name) ? 'image/jpeg'
                 : /\.json$/i.test(name) ? 'application/json'
                 : /\.xlsx$/i.test(name) ? 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' : '';
        cb(new File([bytes], name, { type: mime }), name);
      });
    });
    return;
  }
  /* المتصفح: نافذة الملفات الرسمية الأول (بتشتغل من ضغطة المستخدم) وبعدها حقل الملف */
  if (window.showOpenFilePicker){
    try {
      window.showOpenFilePicker({ multiple: false }).then(function(hs){
        if (!hs || !hs[0]) { cb(null, ''); return; }
        hs[0].getFile().then(function(f){ cb(f, f.name); }).catch(function(){ cb(null, ''); });
      }).catch(function(err){
        var nm = (err && err.name) || '';
        if (nm === 'AbortError') { cb(null, ''); return; }
        fallbackInput();
      });
      return;
    } catch(e){ /* نكمل للحقل */ }
  }
  fallbackInput();
  function fallbackInput(){
    var inp = document.createElement('input');
    inp.type = 'file'; if (accept) inp.accept = accept;
    inp.onchange = function(){ var f = inp.files && inp.files[0]; cb(f || null, f ? f.name : ''); };
    try { if (inp.showPicker) inp.showPicker(); else inp.click(); } catch(e){ try { inp.click(); } catch(e2){} }
  }
}
/* قايمة الطابعات من ويندوز: كل المثبتة (متوصلة أو لأ) + الافتراضية + حالة الاتصال */
function printerList(){
  var raw = hostPrinters();
  if (!raw) return null;
  return raw.map(function(x){
    if (typeof x === 'string') return { name: x, default: false, offline: false };
    return { name: String(x.name || x.printer || ''), 'default': !!x['default'], offline: !!x.offline };
  }).filter(function(x){ return !!x.name; });
}
function printerOffline(name){
  var list = printerList() || [];
  for (var i = 0; i < list.length; i++) if (list[i].name === name) return list[i].offline;
  return false;
}
function defaultPrinterName(){
  var list = printerList() || [];
  for (var i = 0; i < list.length; i++) if (list[i]['default']) return list[i].name;
  return '';
}
/* الاختيار التلقائي بمطابقة جزئية في الاسم: «80c» بتلمس «XP-80C (copy 1)» كمان */
function autoPrinter(kind){
  var list = printerList() || [];
  var names = list.map(function(x){ return x.name; });
  var pick = function(re){ var f = names.filter(function(x){ return re.test(x); })[0]; return f || ''; };
  if (kind === 'label') return pick(/235/i) || pick(/xprinter|label|ملصق/i) || '';
  /* الفاتورة: الافتراضية لو هي طابعة فواتير → 80C → حرارية/POS → الافتراضية */
  var def = defaultPrinterName();
  if (def && /80c|xprinter|thermal|pos|حرار/i.test(def)) return def;
  return pick(/80c/i) || pick(/xprinter|thermal|pos|حرار/i) || def;
}
function printCfg(){
  var a = (typeof appData === 'function' ? appData() : {});
  /* الفاتورة: المتظبطة في الإعدادات، وإلا سيبها فاضية → ويندوز يطبع على الافتراضية بنفسه */
  return { receipt: String(a.pr_receipt || ''),
           label: String(a.pr_label || '') || autoPrinter('label') };
}
function hostPrinters(){
  var h = printHost();
  try { if (h && h.ListPrinters){ var raw = h.ListPrinters(); return JSON.parse(String(raw || '[]')); } } catch(e){}
  return null;
}

function receiptHTML(invNo, ov){
  var head = (ov && ov.head) || invoiceHead(invNo);
  var lines = (ov && ov.lines) || invoiceLines(invNo);
  var info = shopInfo();
  var ad = (T('app_data') || [])[0] || {};
  var paper = String(ad.paper_size || '1');
  var total = head ? n(head.total) : sumBy(lines, 'total');
  var disc = head ? n(head.discount) : sumBy(lines, 'discount');
  var date = head ? head.invoice_date : (lines[0] ? lines[0].date : '');
  var pay = T('customer_payment').filter(function(p){ return String(p.invoice) === String(invNo); });
  var debtRow = T('debt').filter(function(p){ return String(p.invoice) === String(invNo); })[0];
  /* الاسم: من الفاتورة نفسها الأول، وبعدها من الدفعة أو الدين */
  var custName = String((head && head.customer) || '').trim();
  if ((!custName || custName === 'عميل نقدي') && debtRow) custName = String(debtRow.name || '').trim();
  if ((!custName || custName === 'عميل نقدي') && pay.length) custName = String(pay[0].name || '').trim();
  if (custName === 'عميل نقدي') custName = '';
  var custPhone = (debtRow && debtRow.phone && String(debtRow.phone).trim() !== 'لايوجد') ? String(debtRow.phone).trim()
                : ((pay.length && pay[0].phone && String(pay[0].phone).trim() !== 'لايوجد') ? String(pay[0].phone).trim() : '');
  var mth = String((head && head.method) || 'cash');
  var isCredit = mth === 'credit';
  var paid = isCredit ? (debtRow ? n(debtRow.paid) : 0) : total;
  var remain = isCredit ? (debtRow ? n(debtRow.remain) : round2(total - paid)) : 0;
  var wmm = paper === '2' ? '54mm' : (paper === '3' ? '186mm' : '74mm');
  var pageSize = paper === '3' ? 'A4' : (paper === '2' ? '58mm auto' : '80mm auto');
  var pageMargin = paper === '3' ? '10mm' : '2mm';
  var big = paper === '3';
  var h = '<style>@page{size:' + pageSize + ';margin:' + pageMargin + '}' +
          '.receipt{width:' + wmm + ' !important;margin:0 auto;overflow:visible}' +
          '.rc-head{display:flex;align-items:center;justify-content:center;gap:6px}' +
          /* اللوجو المطبوع: ارتفاع ثابت — مش بحجم الصورة الأصلي */
          '.rc-head .rc-logo img{height:' + (info.logo_size === 'medium' ? (big ? '22mm' : '14mm') : (big ? '18mm' : '10mm')) + ';max-height:' + (info.logo_size === 'medium' ? (big ? '22mm' : '14mm') : (big ? '18mm' : '10mm')) + ';width:auto;max-width:' + (info.logo_size === 'medium' ? (big ? '30mm' : '19mm') : (big ? '26mm' : '13mm')) + ';object-fit:contain;display:block}' +
          '.rc-head h2{margin:0;font-size:' + (big ? '21px' : '15px') + ';font-weight:800}' +
          '.rc-slogan{text-align:center;font-size:' + (big ? '13px' : '11.5px') + ';color:#333;margin-top:2px}' +
          '.rc-pay{font-size:' + (big ? '13px' : '11.5px') + '}' +
          '.rc-foot{text-align:center;font-size:' + (big ? '12.5px' : '11px') + ';line-height:1.5}' +
          '</style>' +
          '<div class="receipt">';
  var logoSrc = '';
  if (String(info.logo_print) === '1' && validLogo(info.logo)) logoSrc = validLogo(info.logo_bw) ? info.logo_bw : info.logo;
  h += '<div class="rc-head">';
  if (logoSrc) h += '<div class="rc-logo"><img src="' + esc(logoSrc) + '" alt="" onerror="this.parentNode.style.display=\'none\'"></div>';
  h += '<h2>' + esc(cleanShopName(info.name) || 'المحل') + '</h2></div>';
  if (info.slogan) h += '<div class="rc-slogan">' + esc(info.slogan) + '</div>';
  h += '<div class="sep"></div>';
  h += '<div style="display:flex;justify-content:space-between;font-size:11.5px"><span>فاتورة: ' + esc(invNo) + '</span><span>' + fmtDate(date) + '</span></div>';
  if (custName) h += '<div class="rc-pay">العميل: ' + esc(custName) + (custPhone ? ' — ' + esc(custPhone) : '') + '</div>';
  else if (custPhone) h += '<div class="rc-pay">الموبايل: ' + esc(custPhone) + '</div>';
  h += '<div class="rc-pay">طريقة الدفع: ' + esc(PAY_LABEL[mth] || 'نقدي') + (head && head.ref ? ' — مرجع: ' + esc(head.ref) : '') + '</div>';
  if (isCredit){
    h += '<div class="rc-pay">دفع: ' + fmt(paid) + ' ج.م · المتبقي: ' + fmt(remain) + ' ج.م</div>';
  } else {
    h += '<div class="rc-pay">مدفوع بالكامل: ' + fmt(total) + ' ج.م</div>';
  }
  var who = (head && head.user) ? String(head.user) : currentUserName();
  if (who) h += '<div style="font-size:11.5px">الكاشير: ' + esc(who) + '</div>';
  h += '<div class="sep"></div>';
  h += '<table><colgroup><col class="c1"><col class="c2"><col class="c3"><col class="c4"></colgroup>' +
       '<thead><tr><th>الصنف</th><th>كمية</th><th>سعر</th><th>إجمالي</th></tr></thead><tbody>';
  for (var i = 0; i < lines.length; i++){
    var l = lines[i];
    var itRow = findItem(l.item_id);
    var expRow = itRow ? itRow.expire : '';
    h += '<tr><td>' + esc(l.item_name) +
      (expireState(expRow) === 'none' ? '' : '<div style="font-size:9px;color:#555">صلاحية: ' + esc(fmtDate(expireDate(expRow))) + '</div>') +
      '</td><td>' + fmtQty(n(l.count)) + '</td><td>' + fmt(n(l.price)) + '</td><td>' + fmt(lineNet(l)) + '</td></tr>';
  }
  h += '</tbody></table>';
  h += '<div class="sep"></div>';
  h += '<div style="display:flex;justify-content:space-between;font-size:12px"><span>عدد القطع</span><span>' + fmt(sumBy(lines, 'count')) + '</span></div>';
  var lineDisc = sumBy(lines, 'discount');
  var invDisc = round2(n(disc) - n(lineDisc));
  if (lineDisc) h += '<div style="display:flex;justify-content:space-between;font-size:12px"><span>خصم الأصناف</span><span>' + fmt(lineDisc) + '</span></div>';
  if (invDisc > 0.004) h += '<div style="display:flex;justify-content:space-between;font-size:12px"><span>خصم الفاتورة</span><span>' + fmt(invDisc) + '</span></div>';
  else if (!lineDisc && disc) h += '<div style="display:flex;justify-content:space-between;font-size:12px"><span>الخصم</span><span>' + fmt(disc) + '</span></div>';
  h += '<div class="tot">الإجمالي: ' + fmt(total) + ' ج.م</div>';
  h += '<div class="sep"></div>';
  var policyTxt = String(info.policy || '').trim();
  var addTxt = String(info.addition || '').trim();
  function normTxt(x){ return String(x || '').replace(/[\s\u0640]+/g, ' ').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').trim(); }
  if (addTxt && normTxt(addTxt) !== normTxt(policyTxt) && normTxt(addTxt).indexOf(normTxt(policyTxt)) < 0)
    h += '<div class="c" style="font-size:11px">' + esc(addTxt) + '</div>';
  if (policyTxt) h += '<div class="rc-foot" style="margin-top:3px">' + esc(policyTxt) + '</div>';
  if (info.phone) h += '<div class="rc-foot">ت: ' + esc(info.phone) + '</div>';
  if (info.address) h += '<div class="rc-foot">' + esc(info.address) + '</div>';
  h += '<div class="thx">' + esc(String(info.thanks || 'شكرًا لزيارتكم')) + '</div>';
  var nd = new Date();
  var stamp = String(nd.getDate()).padStart(2,'0') + '/' + String(nd.getMonth()+1).padStart(2,'0') + '/' + nd.getFullYear() +
              ' ' + String(nd.getHours()).padStart(2,'0') + ':' + String(nd.getMinutes()).padStart(2,'0');
  h += '<div class="c" style="font-size:10px;margin-top:4px">طُبعت: ' + stamp + '</div>';
  h += '</div>';
  return h;
}



/* ---------- تبويبات الموبايل (فوق) ---------- */
function topNavHTML(){
  var items = NAV_ORDER.filter(function(r){ return ROUTES[r] && (!ROUTES[r].perm || can(ROUTES[r].perm)); });
  var h = '<div class="topnav"><div class="tn-scroll">';
  items.forEach(function(r){
    var isMore = (r === 'more');
    var on = (S.route === r) || (r === 'invoices' && S.route === 'invoice') || (isMore && MORE_ORDER.indexOf(S.route) >= 0);
    if (isMore){
      h += '<button class="tn' + (on ? ' on' : '') + ' tn-more-btn" data-act="moreMenu" aria-haspopup="true">' +
             (r === 'pos' ? 'بيع' : ROUTES[r].title) +
           '</button>';
    } else {
      h += '<a class="tn' + (on ? ' on' : '') + '" href="#/' + r + '">' + (r === 'pos' ? 'بيع' : ROUTES[r].title) + '</a>';
    }
  });
  h += '</div><div class="tn-menu" id="tn-menu">';
  MORE_ORDER.forEach(function(r){
    if (!ROUTES[r] || (ROUTES[r].perm && !can(ROUTES[r].perm))) return;
    var on = (S.route === r);
    h += '<a class="tn-mi' + (on ? ' on' : '') + '" href="#/' + r + '">' +
           '<span class="i">' + icon(ROUTES[r].ico || 'inbox', 18) + '</span>' + ROUTES[r].title + '</a>';
  });
  h += '</div></div>';
  return h;
}

/* ---------- layout ---------- */
/* الهيدر الحقيقي في awg.js — هنا ممنوع تعريف headerHTML تاني (التعريف المكرر كان بيغطي على الشغّال) */
function navHTML(){
  var items = NAV_ORDER.filter(function(r){ return !ROUTES[r].perm || can(ROUTES[r].perm); });
  var h = '<nav class="nav">';
  items.forEach(function(r){
    var on = (S.route === r) || (r === 'more' && MORE_ORDER.indexOf(S.route) >= 0) || (r === 'invoices' && S.route === 'invoice');
    h += '<a href="#/' + r + '" class="' + (on ? 'on' : '') + '"><span class="i">' + icon(ROUTES[r].ico || 'inbox', 21) + '</span>' + ROUTES[r].title + '</a>';
  });
  if (items.length < 5) { for (var i = items.length; i < 5; i++) h += '<span></span>'; }
  h += '</nav>';
  return h;
}
function pageHead(title, sub, actions){
  return '<div class="page-h"><div><h1>' + esc(title) + '</h1>' + (sub ? '<div class="sub">' + sub + '</div>' : '') + '</div><div class="spacer"></div>' + (actions || '') + '</div>';
}
function tableHTML(headers, rows, opts){
  opts = opts || {};
  if (!rows.length) return emptyBox(opts.icon || 'inbox', opts.empty || 'لا توجد بيانات');
  var h = '<div class="tw"><table><thead><tr>';
  headers.forEach(function(x){ h += '<th class="' + (x.cls || '') + '">' + x.label + '</th>'; });
  h += '</tr></thead><tbody>';
  rows.forEach(function(r){ h += '<tr' + (r.attrs || '') + '>' + r.cells.map(function(c, i){
    var hd = headers[i] || {};
    var lbl = String(hd.label || '').replace(/<[^>]*>/g, '');
    return '<td data-l="' + esc(lbl) + '" class="' + (hd.cls || '') + '">' + c + '</td>';
  }).join('') + '</tr>'; });
  h += '</tbody></table></div>';
  return h;
}
function kpi(lbl, val, sub, cls){
  return '<div class="kpi ' + (cls || '') + '"><div class="lbl">' + lbl + '</div><div class="val">' + val + '</div>' + (sub ? '<div class="sub">' + sub + '</div>' : '') + '</div>';
}
function emptyBox(ico, text){ return '<div class="empty"><span class="big">' + icon(ico || 'inbox', 40) + '</span>' + text + '</div>'; }

/* ---------- router ---------- */
function parseHash(){
  var h = (location.hash || '').replace(/^#\/?/, '');
  if (!h) return {route:'pos', params:{}};
  var parts = h.split('/');
  var route = parts[0] || 'home';
  var params = {};
  if (route === 'invoice' && parts[1]) params.inv = decodeURIComponent(parts[1]);
  if (route === 'items' && parts[1] === 'new') params.newItem = true;
  if (route === 'home' || route === 'reports') route = (route === 'home' ? 'pos' : 'stats');
  if (!ROUTES[route]) route = 'pos';
  return {route: route, params: params};
}
function go(route, params){
  var p = params || {};
  var hash = '#/' + route;
  if (route === 'invoice' && p.inv) hash += '/' + encodeURIComponent(p.inv);
  if (location.hash === hash) { S.params = p; render(); }
  else location.hash = hash;
}

/* ---------- تمييز الصف الجديد بعد أي إضافة ----------
   بنسجّل الصف المطلوب، وبعد الرسم بنروح له بالسكرول ونبرقه لثانية.
   مفيش «نط لفوق»: القايمة تفضل بترتيبها والصف الجديد يظهر في مكانه. */
function focusNewRow(table, id){
  if (!S.ui) return;
  S.ui.focusRow = { t: String(table || ''), id: String(id == null ? '' : id), at: Date.now() };
}
function focusRowPaint(){
  var f = S.ui && S.ui.focusRow;
  if (!f) return;
  if (Date.now() - (f.at || 0) > 8000){ S.ui.focusRow = null; return; }
  var main = document.getElementById('main') || document.getElementById('app');
  if (!main) return;
  var cand = null, i, el, list;
  var groups = ['tr[data-id]', '.list-row[data-id]', '.pick[data-id]', '.card[data-id]', '[data-id]'];
  for (var g = 0; g < groups.length && !cand; g++){
    list = main.querySelectorAll(groups[g]);
    for (i = 0; i < list.length; i++){
      el = list[i];
      if (String(el.getAttribute('data-id')) !== f.id) continue;
      if (/^(BUTTON|INPUT|SELECT|TEXTAREA)$/.test(el.tagName)) continue;
      cand = el; break;
    }
  }
  if (!cand) return;                    /* الصف لسه مش في الشاشة */
  if (!f.scrolled){
    f.scrolled = 1;
    /* قفزة مباشرة مش تمرير بطيء: الصف الجديد يبقى قدامه على طول */
    try { cand.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'auto' }); }
    catch(e){ try { cand.scrollIntoView(); } catch(e2){} }
  }
  try { cand.classList.add('rowflash'); } catch(e){}
  if (!f.timer){
    f.timer = setTimeout(function(){
      try { cand.classList.remove('rowflash'); } catch(e){}
      if (S.ui && S.ui.focusRow === f) S.ui.focusRow = null;
    }, 1700);
  }
}

function render(){
  if (S.loginRequired && !S.user){ renderLogin(); return; }
  var r = ROUTES[S.route] || ROUTES.pos;
  if (r.perm && !can(r.perm)){
    var fallback = NAV_ORDER.filter(function(x){ return ROUTES[x] && (!ROUTES[x].perm || can(ROUTES[x].perm)); })[0];
    if (fallback && fallback !== S.route && !S.ui.permFallback){
      try { toast('مالكش صلاحية للشاشة دي: ' + (r.title || S.route), 'bad'); } catch(e){}
      S.ui.permFallback = true;
      setTimeout(function(){ S.ui.permFallback = false; go(fallback); }, 0);
      return;
    }
    document.getElementById('app').innerHTML = headerHTML() + '<main>' + emptyBox('🔒', 'ليس لديك صلاحية لهذه الشاشة') + '</main>' + navHTML();
    return;
  }
  var fn = SCREENS[S.route] || SCREENS.pos;
  var body = '';
  try { body = fn(); }
  catch(e){ body = '<div class="note">خطأ في العرض: ' + esc(e.message) + '</div>'; console.error(e); }
  document.getElementById('app').innerHTML = headerHTML() + topNavHTML() + '<main id="main">' + body + '</main>' + navHTML() + devBarHTML();
  if (typeof fitLayout === 'function'){
    fitLayout();
    setTimeout(fitLayout, 0);
    setTimeout(fitLayout, 120);
    setTimeout(fitLayout, 350);
    if (window.requestAnimationFrame) requestAnimationFrame(fitLayout);
  }
  document.body.classList.toggle('pos-open', S.route === 'pos');
  try {
    var __sel = (S.route === 'returns' && typeof retSelRows === 'function') ? retSelRows().length : 0;
    document.body.classList.toggle('ret-sel', __sel > 0);
    var __bar = document.getElementById('ret-bar');
    if (__bar) document.documentElement.style.setProperty('--ret-bar-h', (__bar.offsetHeight || 56) + 'px');
    else document.documentElement.style.removeProperty('--ret-bar-h');
  } catch(e){}
  document.body.classList.toggle('profit-open', !!(S.ui && S.ui.profitOpen) && S.route === 'pos' && can('profits'));
  if (typeof dbRescueBanner === 'function') dbRescueBanner();
  if (S.route === 'pos') posAfterRender();
  if (typeof applyLook === 'function') applyLook();
  try { if (typeof idleReset === 'function') idleReset(); } catch(e){}
  if (SCREENS[S.route + 'After']) SCREENS[S.route + 'After']();
  try { focusRowPaint(); } catch(e){}
  try { keepModalAlive(); } catch(e){}
  try { keepModalAliveNow(); } catch(e){}
}

/* ---------- login ---------- */
/* هل لسه مفيش أي مستخدم له كلمة سر؟ (أول تشغيل) */
function needsSetup(){
  var rows = T('signup') || [];
  for (var i = 0; i < rows.length; i++){
    var p = String(rows[i].user_password == null ? '' : rows[i].user_password);
    if (p !== '') return false;
  }
  return true;
}
function renderLogin(){
  var seed = window.__SEED__ || {};
  var note = IS_FILE ? 'البيانات محفوظة على هذا الجهاز' : (seed.note || 'نسخة عرض — البيانات محفوظة على جهازك الأصلي');
  var body;
  /* 2.1.72: عنوان شاشة الدخول = اسم المحل من الإعدادات، وإلا GAMA SOLUTIONS */
  var loginTitle = function(){
    var nm = String((shopInfo() || {}).name || '').trim();
    var bad = ['', 'محل تجريبي', 'تجريبي', 'نسخة تجريبية', 'demo', 'Demo', 'DEMO', 'بيانات تجريبية', 'برنامج المحل', 'المحل'];
    if (bad.indexOf(nm) >= 0) return 'GAMA SOLUTIONS';
    return nm;
  };
  /* 2.1.73: أول دخول لـgama بكلمة السر الافتراضية = شاشة تغيير إجبارية قبل أي حاجة تانية */
  if (S.pwForce && S.pwForce.user){
    document.getElementById('app').innerHTML = '<div class="login-wrap"><div class="login">' +
      '<h1>' + esc(loginTitle()) + '</h1>' +
      '<p><b>لازم تغيّر كلمة سر gama الافتراضية قبل ما تبدأ.</b></p>' +
      '<form data-form="pwForceSave" autocomplete="off">' +
        '<div class="field"><label>كلمة السر الجديدة</label><input class="inp" name="p1" type="password" autocomplete="new-password" data-autofocus></div>' +
        '<div class="field"><label>تأكيد كلمة السر</label><input class="inp" name="p2" type="password" autocomplete="new-password"></div>' +
        '<button class="btn primary block" type="submit">حفظ وبدء الاستخدام</button>' +
      '</form>' +
      '<div class="users-hint">حساب المطور gama — كلمة السر الافتراضية ممنوعة.</div>' +
      '</div></div>';
    return;
  }
  if (needsSetup()){
    var first = (T('signup') || [])[0] || {};
    body =
      '<h1>' + esc((shopInfo().name || 'برنامج المحل')) + '</h1>' +
      '<p><b>إعداد أول مرة:</b> حدّد اسم المستخدم وكلمة السر للمدير.</p>' +
      '<form data-form="setup">' +
        '<div class="field"><label>اسم المستخدم</label><input class="inp" name="user" dir="ltr" autocomplete="username" value="' + esc(first.user_name || 'admin') + '" data-autofocus></div>' +
        '<div class="field"><label>كلمة السر</label><input class="inp" name="pass" type="password" autocomplete="new-password"></div>' +
        '<div class="field"><label>تأكيد كلمة السر</label><input class="inp" name="pass2" type="password" autocomplete="new-password"></div>' +
        '<div class="field"><label>الاسم الكامل (يظهر في الفواتير)</label><input class="inp" name="full" value="' + esc(((first.first_name || '') + ' ' + (first.last_name || '')).trim()) + '"></div>' +
        '<button class="btn primary block" type="submit">حفظ وبدء الاستخدام</button>' +
      '</form>' +
      '<div class="users-hint">مفيش كلمة سر افتراضية — اللي هتكتبه هنا هو اللي هيدخل بيه من الآن.</div>';
  } else {
    body =
      '<h1 id="login-title" style="cursor:default">' + esc(loginTitle()) + '</h1><p>سجّل الدخول للمتابعة</p>' +
      '<form data-form="login" autocomplete="off">' +
        '<div class="field"><label>اسم المستخدم</label><input class="inp" name="user" dir="ltr" autocomplete="off" value="" placeholder="ادخل اسم المستخدم" data-autofocus></div>' +
        '<div class="field"><label>كلمة السر</label><input class="inp" name="pass" type="password" autocomplete="off" value="" placeholder="ادخل كلمة المرور"></div>' +
        '<button class="btn primary block" type="submit">دخول</button>' +
      '</form>' +
      (S.pwChanged ? '<div class="note ok" style="margin:10px 0 0">تم تغيير كلمة المرور على هذا الجهاز.</div>' : '') +
      '<div class="users-hint">' + esc(note) + '</div>';
  }
  document.getElementById('app').innerHTML = '<div class="login-wrap"><div class="login">' + body + '</div></div>';
  document.getElementById('toast-root').innerHTML = '';
  /* 2.1.66: الخانات تبدأ فاضية والتركيز على اسم المستخدم */
  setTimeout(function(){
    var u = document.querySelector('#app form input[name="user"]');
    if (u){ try { u.value = ''; u.focus(); } catch(e){} }
    /* 2.1.76: 7 ضغطات على العنوان = إعادة تعيين كلمة سر المطور (نسخة ويندوز بس) */
    var h1 = document.getElementById('login-title');
    if (h1){
      h1.addEventListener('click', function(){
        var now = Date.now();
        if (!window.__devClicks || now - (window.__devClickT || 0) > 3000) window.__devClicks = 0;
        window.__devClickT = now;
        window.__devClicks++;
        if (window.__devClicks < 7) return;
        window.__devClicks = 0;
        if (typeof devResetAllowed !== 'function' || !devResetAllowed()) return;
        confirmBox('إعادة تعيين كلمة سر المطور', 'هيتعمل كلمة سر جديدة لحساب gama وتظهر على الشاشة مرة واحدة. متأكد؟', 'إعادة التعيين', function(){
          if (typeof resetDevPasswordLocal === 'function') resetDevPasswordLocal();
        }, true);
      });
    }
  }, 60);
}

/* ---------- global event wiring ---------- */
var ACT = {};
/* معاينة قبل الطباعة: زرار «طباعة» جوه المعاينة (لازم يتسجل بعد تعريف ACT) */
ACT.previewPrint = function(){
  var d = window.__previewDocHTML || '';
  closeModal();
  setTimeout(function(){ printDoc(d, 'receipt', { dialog: true }); }, 250);
};
ACT.moreMenu = function(e){
  var m = document.getElementById('tn-menu');
  if (m) m.classList.toggle('open');
};
function bindEvents(){
  document.addEventListener('click', function(e){
    var tm = document.getElementById('tn-menu');
    if (tm && tm.classList.contains('open') && !e.target.closest('.topnav')) tm.classList.remove('open');
  }, true);
  document.addEventListener('click', function(e){
    var el = e.target.closest('[data-act]');
    if (!el) return;
    var act = el.getAttribute('data-act');
    if (act === 'switchDb') return;
    var tag = (el.tagName || '').toUpperCase();
    if (tag === 'SELECT' || tag === 'OPTION' || tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'LABEL') return;
    if (ACT[act]){ e.preventDefault(); ACT[act](el.dataset, el, e); }
  });
  document.addEventListener('change', function(e){
    var el = e.target.closest('[data-act]');
    if (!el) return;
    var act = el.getAttribute('data-act');
    if (act === 'switchDb'){ switchDb(el.value); return; }
    if (ACT[act + 'Change']) ACT[act + 'Change'](el.dataset, el, e);
    else if (ACT[act]) ACT[act](el.dataset, el, e);   /* حقول التاريخ بتستخدم اسم الدالة نفسه */
  });
  /* تنظيف خانات الأرقام والتليفون أثناء الكتابة واللصق */
  function cleanField(el){
    if (!el || (el.tagName || '').toUpperCase() !== 'INPUT') return;
    /* خانات التاريخ: ليها قناع خاص (يوم/شهر/سنة) — ما نمسحش الشرطات */
    if (el.classList && el.classList.contains('date-inp')) return;
    if (el.getAttribute && el.getAttribute('data-date') === '1') return;
    var mode = el.getAttribute('inputmode') || (el.type === 'number' ? 'decimal' : '');
    var v = el.value, nv = v;
    if (mode === 'tel') nv = telClean(v);
    else if (mode === 'decimal') nv = numClean(v, false);
    else if (mode === 'numeric') nv = el.getAttribute('data-dec') ? qtyClean(v) : numClean(v, true);
    if (nv !== v){
      var pos = el.selectionStart;
      el.value = nv;
      try { el.setSelectionRange(Math.min(pos, nv.length), Math.min(pos, nv.length)); } catch (err) {}
    }
  }
  /* خطاف الكتابة المباشرة: ACT.<act>Input لو موجودة (بدون إعادة رسم الخانة) */
  document.addEventListener('input', function(e){
    var el = e.target;
    if (!el || !el.getAttribute) return;
    var act = el.getAttribute('data-act');
    if (!act) return;
    if (ACT[act + 'Input']) ACT[act + 'Input'](el.dataset, el, e);
    /* خانات البحث (اسمها بينتهي بـQ) بتفلتر وهي بتتكتب — مش مستنية الخانة تسيب التركيز */
    else if (/Q$/.test(act) && ACT[act]) ACT[act](el.dataset, el, e);
  });
  /* Enter جوه أي خانة ليها data-act بينفّذها فورًا (بحث/تحديث) */
  document.addEventListener('keydown', function(e){
    if (e.key !== 'Enter' && e.keyCode !== 13) return;
    var el = e.target;
    if (!el || !el.getAttribute) return;
    if ((el.tagName || '').toUpperCase() === 'TEXTAREA') return;
    var act = el.getAttribute('data-act');
    if (!act || !ACT[act]) return;
    e.preventDefault();
    ACT[act](el.dataset, el, e);
  }, true);
  /* قناع خانات التاريخ: أرقام بس + الشرطات بتتضاف تلقائيًا (يوم/شهر/سنة) */
  document.addEventListener('input', function(e){
    var el = e.target;
    if (!el || !el.classList || !el.classList.contains('date-inp')) return;
    var digits = String(el.value || '').replace(/[^0-9]/g, '').slice(0, 8);
    var out = digits;
    if (digits.length > 4) out = digits.slice(0,2) + '/' + digits.slice(2,4) + '/' + digits.slice(4);
    else if (digits.length > 2) out = digits.slice(0,2) + '/' + digits.slice(2);
    if (out !== el.value){
      el.value = out;
      try { el.setSelectionRange(out.length, out.length); } catch(err){}
    }
    var act = el.getAttribute('data-act');
    if (act && ACT[act]) ACT[act](el.dataset || {}, el);
  }, true);
  /* الكمية عدد صحيح: الفاصلة ممنوعة في الخانات الرقمية الصحيحة */
  document.addEventListener('keydown', function(e){
    var el = e.target;
    if (!el || (el.tagName || '').toUpperCase() !== 'INPUT') return;
    if (el.classList && el.classList.contains('date-inp')) return;
    if (el.getAttribute('inputmode') !== 'numeric') return;
    if (el.getAttribute('data-dec')){                    /* خانات الكميات: الكسور مسموحة (لحد 3 أرقام) */
      if (e.key === ','){ e.preventDefault(); el.value = (el.value || '') + '.'; return; }
      if (e.key === '-' || e.key === '+'){ e.preventDefault(); }
      return;
    }
    if (e.key === '.' || e.key === ','){
      e.preventDefault();
      if (!el.__intWarned){ el.__intWarned = 1; toast('الخانة دي أرقام صحيحة — اكتب رقم بدون فاصلة', 'warn'); setTimeout(function(){ el.__intWarned = 0; }, 2500); }
    }
    if (e.key === '-' || e.key === '+'){ e.preventDefault(); }
  }, true);
  document.addEventListener('input', function(e){ cleanField(e.target); }, true);
  document.addEventListener('paste', function(e){
    var el = e.target;
    if (!el || (el.tagName || '').toUpperCase() !== 'INPUT') return;
    var mode = el.getAttribute('inputmode') || '';
    if (mode !== 'tel' && mode !== 'decimal' && mode !== 'numeric') return;
    var txt = (e.clipboardData || window.clipboardData).getData('text') || '';
    e.preventDefault();
    var add = mode === 'tel' ? telClean(txt) : (mode === 'numeric' && el.getAttribute('data-dec') ? qtyClean(txt) : numClean(txt, mode === 'numeric'));
    el.value = (el.value || '') + add;
    el.dispatchEvent(new Event('input', { bubbles: true }));
  }, true);
  document.addEventListener('input', function(e){
    var el = e.target.closest('[data-act]');
    if (!el) return;
    var act = el.getAttribute('data-act');
    if (ACT[act + 'Input']) ACT[act + 'Input'](el.dataset, el, e);
  });
  document.addEventListener('submit', function(e){
    var f = e.target.closest('form[data-form]');
    if (!f) return;
    e.preventDefault();
    var name = f.getAttribute('data-form');
    if (FORMS[name]) FORMS[name](f, e);
  });
  window.addEventListener('hashchange', function(){
    var p = parseHash();
    S.route = p.route; S.params = p.params;
    window.scrollTo(0, 0);
    render();
  });
}
var FORMS = {};

function switchDb(id){
  if (!S.dbs[id]) return;
  flushSave();
  S.cur = id;
  S.cart = []; S.cartDiscount = 0;
  S.dbs[id].id = id;
  save();
  go('pos');
  toast('تم التحويل إلى: ' + S.dbs[id].name);
}

ACT.modalClose = function(){ closeModal(); };
ACT.reload = function(){ try { render(); } catch(e){ location.reload(); } };
ACT.modalBack = function(d, el, e){ if (e.target === el) closeModal(); };
ACT.go = function(d){ if (d && d.tab && d.route === 'items') S.ui.itemsTab = d.tab; go(d.route || 'pos', d); };
function doLogout(){
  try { auditAdd('خروج', 'user', S.user ? S.user.username : '', '', '', ''); save(); } catch(e){}
  S.user = null;
  render();
  toast('تم الخروج');
}
ACT.logout = function(){
  /* نسخة الديسكتوب (Electron/WebView2): «خروج» معناها قفل البرنامج — بتأكيد أولًا */
  var h = (typeof printHost === 'function') ? printHost() : null;
  var quitFn = h && (h.Quit || h.CloseApp);
  if (quitFn){
    return confirmBox('الخروج من البرنامج', 'تقفل البرنامج دلوقتي؟', 'خروج', function(){
      try { auditAdd('خروج', 'user', S.user ? S.user.username : '', '', '', ''); save(); } catch(e){}
      try { quitFn.call(h); } catch(e){ try { window.close(); } catch(_){} }
    }, true);
  }
  if (S.cart && S.cart.length){
    return confirmBox('فيه فاتورة مفتوحة', 'الفاتورة اللي فاتحة فيها ' + S.cart.length + ' صنف وهتتضيع لو خرجت. تحب تخرج؟', 'خروج', function(){
      S.cart = []; S.cartDiscount = 0;
      doLogout();
    }, true);
  }
  doLogout();
};
/* القفل التلقائي بعد خمول — المدة بتتظبط من الإعدادات (افتراضي 15 دقيقة) */
function idleMinutes(){
  var v = parseInt(localStorage.getItem('awg_idle_min') || '15', 10);
  return (v >= 1 && v <= 240) ? v : 15;
}
var __idleTimer = null;
function idleReset(){
  if (__idleTimer) clearTimeout(__idleTimer);
  if (!S.loginRequired || !S.user) return;
  __idleTimer = setTimeout(function(){
    if (!S.loginRequired || !S.user) return;
    try { auditAdd('قفل تلقائي', 'user', S.user.username, '', 'خمول ' + idleMinutes() + ' دقيقة', ''); save(); } catch(e){}
    S.user = null;
    render();
    toast('تم قفل البرنامج بعد ' + idleMinutes() + ' دقيقة خمول', 'warn');
  }, idleMinutes() * 60000);
}
['mousemove', 'keydown', 'click', 'touchstart', 'wheel'].forEach(function(ev){
  document.addEventListener(ev, function(){ idleReset(); }, true);
});

/* مدخل مخفي لصفحة المطوّر: 3 ضغطات على لوجو GAMA في الفوتر */
var __devTaps = 0, __devTimer = null;
ACT.devSecret = function(){
  __devTaps++;
  clearTimeout(__devTimer);
  __devTimer = setTimeout(function(){ __devTaps = 0; }, 1200);
  if (__devTaps >= 3){ __devTaps = 0; go('dev'); }
};

/* اختصار المطوّر: Ctrl+Shift+D — المسار المضمون داخل تطبيق ويندوز */
document.addEventListener('keydown', function(e){
  try {
    if ((e.ctrlKey || e.metaKey) && e.shiftKey && String(e.key).toLowerCase() === 'd'){
      e.preventDefault();
      go('dev');
    }
  } catch(err){}
});

/* F11 = تفعيل الطباعة · F12 = إيقافها (مثل awg) */
document.addEventListener('keydown', function(e){
  try {
    if (e.key === 'F11'){ e.preventDefault(); if (typeof setPrintOn === 'function') setPrintOn(true); }
    else if (e.key === 'F12'){ e.preventDefault(); if (typeof setPrintOn === 'function') setPrintOn(false); }
  } catch(err){}
}, true);

/* ملاءمة الشاشة: الصفحة نفسها ما تتسكرولش — السكرول جوّه #main */
function fitLayout(){
  try {
    var main = document.getElementById('main');
    if (!main) return;
    var top = Math.round(main.getBoundingClientRect().top + window.scrollY);
    var acts = document.querySelector('.awg-acts');
    var foot = document.querySelector('.devbar') || document.querySelector('.devsig');
    var bottom = 0;
    if (acts) bottom = Math.max(bottom, window.innerHeight - Math.round(acts.getBoundingClientRect().top));
    else if (foot) bottom = Math.round(foot.getBoundingClientRect().height);
    var h = Math.max(240, window.innerHeight - top - bottom - 2);
    main.style.height = h + 'px';
    /* شاشة البيع: صناديق الشبكة تاخد المساحة المتاحة بالظبط وتعمل سكرول جوّاها
       بدل ما تتقطع تحت صف الأزرار على الشاشات القصيرة (690/700 بكسل) */
    var grid = document.querySelector('.awg-main');
    if (grid){
      var qb = document.querySelector('.awg-qtybar');
      var qh = qb ? Math.round(qb.getBoundingClientRect().height) + 8 : 0;
      var gTop = Math.round(grid.getBoundingClientRect().top + window.scrollY);
      var avail = Math.max(200, window.innerHeight - gTop - bottom - 8 - qh);
      Array.prototype.forEach.call(grid.children, function(el){ el.style.height = avail + 'px'; el.style.maxHeight = avail + 'px'; });
    }
    window.scrollTo(0, 0);
  } catch(e){}
}
window.addEventListener('resize', function(){ setTimeout(fitLayout, 60); });

/* تقويم التاريخ — بعد تعريف ACT */
ACT.datePick = function(d, el){
  var wrap = el && el.closest ? el.closest('.date-wrap') : null;
  CAL.el = wrap ? wrap.querySelector('input') : null;
  if (!CAL.el) return;
  var iso = parseDateText(CAL.el.value);
  var base = iso ? new Date(iso + 'T00:00:00') : new Date();
  CAL.y = base.getFullYear(); CAL.m = base.getMonth() + 1;
  calRender();
};
ACT.calPrev = function(){
  CAL.m--; if (CAL.m < 1){ CAL.m = 12; CAL.y--; }
  calRender();
};
ACT.calNext = function(){
  CAL.m++; if (CAL.m > 12){ CAL.m = 1; CAL.y++; }
  calRender();
};
ACT.calToday = function(){
  var t = new Date(); CAL.y = t.getFullYear(); CAL.m = t.getMonth() + 1;
  ACT.calDay({ iso: nowISO() });
};
ACT.calDay = function(d){
  if (CAL.el && d && d.iso){
    CAL.el.value = fmtDate(d.iso);
    /* التاريخ اتحدد من التقويم: امسح النص المكتوب يدويًا عشان المعروض يبقى القيمة الرسمية */
    if (S.ui){ S.ui.invFromText = ''; S.ui.invToText = ''; }
    var act = CAL.el.getAttribute('data-act');
    if (act && ACT[act]) ACT[act](CAL.el.dataset || {}, CAL.el);
    try { CAL.el.dispatchEvent(new Event('change', { bubbles: true })); } catch(e){}
  }
  closeModal();
};
ACT.invPrint = function(d){
  var inv = d && d.inv ? d.inv : '';
  if (!inv) return;
  closeModal();
  printHTML(receiptHTML(inv));
};
