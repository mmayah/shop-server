/* ============================================================
   quotes: عروض الأسعار — تسعير أصناف للعميل بدون أي أثر محاسبي
   - رقم عرض مستقل (QUO-00001) ما يتلخبطش مع أرقام الفواتير
   - مفيش خصم من المخزون ولا فاتورة ولا حركة على حساب العميل
   - التحويل لفاتورة هو الطريق الوحيد اللي بيخصم مخزون ويسجّل بيع
   ============================================================ */

ROUTES.quotes = { title: 'عروض الأسعار', ico: 'receipt', perm: 'quotes' };
if (typeof MORE_ORDER !== 'undefined' && MORE_ORDER.indexOf('quotes') < 0){
  var __qAt = MORE_ORDER.indexOf('held');
  MORE_ORDER.splice(__qAt >= 0 ? __qAt : MORE_ORDER.length, 0, 'quotes');
}
if (typeof DRAWER_ORDER !== 'undefined' && DRAWER_ORDER.indexOf('quotes') < 0){
  var __qAt2 = DRAWER_ORDER.indexOf('held');
  DRAWER_ORDER.splice(__qAt2 >= 0 ? __qAt2 : DRAWER_ORDER.length, 0, 'quotes');
}

/* رقم عرض السعر: تسلسل مستقل تمامًا عن الفواتير */
function nextQuoteNo(){
  var mx = 0, rows = T('quotes') || [];
  for (var i = 0; i < rows.length; i++){
    var mm = /(\d+)\s*$/.exec(String(rows[i].quote_no || ''));
    if (mm){ var v = parseInt(mm[1], 10); if (v > mx) mx = v; }
  }
  return 'QUO-' + pad5(mx + 1);
}
function quoteValidityDays(){ var v = parseInt(S.ui.quoteDays || 7, 10); return (v >= 1 && v <= 365) ? v : 7; }
function quoteEndDate(fromIso, days){
  var d = new Date(String(fromIso || nowISO()).slice(0, 10) + 'T00:00:00');
  if (isNaN(d.getTime())) d = new Date();
  d.setDate(d.getDate() + (days || 7));
  var m = String(d.getMonth() + 1).padStart(2, '0'), dd = String(d.getDate()).padStart(2, '0');
  return d.getFullYear() + '-' + m + '-' + dd;
}
function quoteState(q){
  if (!q) return 'open';
  if (String(q.status) === 'converted') return 'converted';
  var end = String(q.valid_until || '').slice(0, 10);
  var today = String(nowISO()).slice(0, 10);
  return (end && end < today) ? 'expired' : 'open';
}
function quoteItems(no){
  return (T('quote_items') || []).filter(function(x){ return String(x.quote) === String(no); });
}
function quoteTotals(lines, extraDisc){
  var sub = 0, qty = 0;
  (lines || []).forEach(function(l){ sub = round2(sub + round2(n(l.count) * n(l.price))); qty = round3(qty + n(l.count)); });
  var disc = Math.min(Math.max(0, n(extraDisc)), sub);
  return { sub: round2(sub), disc: round2(disc), total: round2(sub - disc), qty: round2(qty) };
}

/* ---------- شاشة العروض ---------- */
SCREENS.quotes = function(){
  var rows = (T('quotes') || []).slice().sort(function(a, b){ return String(b.date) > String(a.date) ? 1 : -1; });
  var h = pageHead('عروض الأسعار', countNoun(rows.length, ['عرض سعر واحد', 'عرضا سعر', 'عروض أسعار', 'عرض سعر']),
    '<button class="btn primary sm" data-act="quoteNew">＋ عرض سعر جديد</button>');
  h += '<div class="note info">عرض السعر ورقة سعر للعميل — <b>مفيش خصم من المخزون ولا فاتورة ولا حركة على حسابه</b>. ' +
       'لما العميل يوافق، اضغط «تحويل لفاتورة» وقتها بس يتخصم المخزون ويتسجل البيع.</div>';
  var trs = rows.map(function(q){
    var st = quoteState(q);
    var badge = st === 'converted' ? '<span class="pill ok">اتحول لفاتورة</span>'
              : st === 'expired' ? '<span class="pill bad">منتهي الصلاحية</span>'
              : '<span class="pill warn">ساري</span>';
    return {
      attrs: ' class="rowlink" data-act="quoteView" data-id="' + esc(q.quote_no) + '"',
      cells: [ '<b>' + esc(q.quote_no) + '</b>', fmtDate(q.date),
               esc(q.customer || 'عميل نقدي'), fmtDate(q.valid_until),
               '<b>' + fmt(n(q.total)) + '</b>', badge ]
    };
  });
  h += '<div class="card">' + tableHTML(
    [{label:'رقم العرض'},{label:'التاريخ'},{label:'العميل'},{label:'صالح لحد'},{label:'الإجمالي',cls:'num'},{label:'الحالة'}],
    trs, {icon:'receipt', empty:'مفيش عروض أسعار لسه'}) + '</div>';
  return h;
};

/* ---------- بدء عرض سعر: بنستخدم شاشة البيع نفسها للاختيار ---------- */
ACT.quoteNew = function(){
  if (typeof need === 'function' && !need('quotes', 'عروض الأسعار')) return;
  S.ui.quoteMode = true;
  S.cart = []; S.cartDiscount = 0;
  go('pos');
  toast('وضع عرض السعر — اختار الأصناف والكميات، وبعدين «حفظ العرض». مفيش خصم من المخزون.', 'ok');
};
ACT.quoteCancel = function(){
  S.ui.quoteMode = false;
  S.cart = []; S.cartDiscount = 0;
  render();
  toast('اتلغى عرض السعر — الفاتورة فضيت', 'warn');
};

/* حفظ عرض السعر من الفاتورة الحالية */
ACT.quoteSave = function(){
  if (typeof need === 'function' && !need('quotes', 'عروض الأسعار')) return;
  if (!S.cart.length) return toast('الفاتورة فاضية — اختار أصناف الأول', 'bad');
  var a = (typeof awgState === 'function') ? awgState() : {};
  var custEl = document.getElementById('awg-cust');
  var phEl = document.getElementById('awg-phone');
  var cust = String((custEl && custEl.value) || a.cust || S.cartCustomer || '').trim();
  if (cust === 'عميل نقدي') cust = '';
  var phone = normPhone((phEl && phEl.value) || a.custPhone || '');
  if (phone && !phoneOK(phone)) return toast(PHONE_MSG, 'bad');
  var tt = cartTotals(S.cart, S.cartDiscount);
  openModal({
    title: 'حفظ عرض سعر',
    body: '<div class="note info">ده عرض سعر — <b>مش هيتخصم مخزون ومش هيتسجل بيع</b>.</div>' +
      '<div class="field"><label>اسم العميل</label><input class="inp" id="q-cust" value="' + esc(cust) + '" placeholder="عميل نقدي"></div>' +
      '<div class="field"><label>الموبايل</label><input class="inp" id="q-phone" dir="ltr" inputmode="numeric" value="' + esc(phone) + '"></div>' +
      '<div class="field"><label>صالح لمدة (أيام)</label><input class="inp" id="q-days" inputmode="numeric" value="' + quoteValidityDays() + '"></div>' +
      '<div class="list-row"><div class="g"><b>الإجمالي</b><span>' + countNoun(S.cart.length, ['صنف واحد', 'صنفان', 'أصناف', 'صنفًا']) + ' · ' + fmt(tt.qty) + ' قطعة</span></div><b>' + fmt(tt.total) + '</b></div>',
    actions: '<button class="btn" data-act="modalClose">إلغاء</button>' +
             '<button class="btn primary" data-act="quoteSaveGo">حفظ العرض</button>'
  });
  var f = document.getElementById('q-cust'); if (f) setTimeout(function(){ try { f.focus(); } catch(e){} }, 80);
};
ACT.quoteSaveGo = function(){
  var cust = String((document.getElementById('q-cust') || {}).value || '').trim();
  if (cust === 'عميل نقدي') cust = '';
  var phone = normPhone((document.getElementById('q-phone') || {}).value || '');
  if (phone && !phoneOK(phone)) return toast(PHONE_MSG, 'bad');
  var days = parseInt((document.getElementById('q-days') || {}).value || '7', 10);
  if (!(days >= 1 && days <= 365)) return toast('مدة الصلاحية من يوم لـ365 يوم', 'bad');
  S.ui.quoteDays = days;
  var tt = cartTotals(S.cart, S.cartDiscount);
  var no = nextQuoteNo();
  var date = nowISO();
  var q = row('quotes', {
    id: uid('quotes'), quote_no: no, date: date, valid_until: quoteEndDate(date, days),
    customer: cust || 'عميل نقدي', phone: phone || '', discount: s(round2(tt.disc + tt.extra)),
    total: s(round2(tt.total)), qty: s(tt.qty), user: currentUserName(), status: 'open', invoice: ''
  });
  T('quotes').push(q);
  S.cart.forEach(function(l){
    T('quote_items').push(row('quote_items', {
      id: uid('quote_items'), quote: no, item_id: s(l.itemId), item_name: l.name, item_code: s(l.code),
      count: s(n(l.qty)), price: s(n(l.price)), total: s(round2(n(l.qty) * n(l.price) - n(l.disc)))
    }));
  });
  try { auditAdd('عرض سعر', 'quotes', no, '', (cust || 'عميل نقدي') + ' · ' + fmt(tt.total), ''); } catch(e){}
  S.ui.quoteMode = false;
  S.cart = []; S.cartDiscount = 0;
  if (typeof awgState === 'function'){ var s2 = awgState(); s2.cust = ''; s2.custPhone = ''; }
  save(); closeModal(); go('quotes');
  openModal({
    title: 'تم حفظ عرض السعر ' + no,
    body: '<div class="note ok">عرض السعر اتحفظ — المخزون والحسابات ما اتأثرتش.</div>' +
          '<div class="list-row"><div class="g"><b>الإجمالي</b><span>صالح لحد ' + fmtDate(q.valid_until) + '</span></div><b>' + fmt(q.total) + '</b></div>',
    actions: '<button class="btn" data-act="modalClose">تمام</button>' +
             '<button class="btn primary" data-act="quotePrint" data-id="' + esc(no) + '">طباعة العرض</button>'
  });
};

/* ---------- عرض / طباعة / تحويل / حذف ---------- */
ACT.quoteView = function(d){
  var q = (T('quotes') || []).filter(function(x){ return String(x.quote_no) === String(d.id); })[0];
  if (!q) return;
  var lines = quoteItems(q.quote_no);
  var st = quoteState(q);
  var body = '<div class="kpis" style="grid-template-columns:repeat(3,1fr)">' +
    kpi('الإجمالي', fmt(n(q.total)), countNoun(lines.length, ['صنف واحد', 'صنفان', 'أصناف', 'صنفًا'])) +
    kpi('صالح لحد', fmtDate(q.valid_until), st === 'expired' ? 'منتهي الصلاحية' : (st === 'converted' ? 'اتحول لفاتورة' : 'ساري'), st === 'expired' ? 'bad' : 'ok') +
    kpi('العميل', q.customer || 'عميل نقدي', q.phone || '') + '</div>';
  if (st === 'expired') body += '<div class="note bad">العرض ده انتهت صلاحيته في ' + fmtDate(q.valid_until) + ' — الأسعار ممكن تكون اتغيرت. اعمل عرض جديد قبل ما تحوّله.</div>';
  if (st === 'converted') body += '<div class="note ok">العرض اتحول لفاتورة ' + esc(q.invoice || '') + '.</div>';
  body += '<div class="card">' + tableHTML(
    [{label:'الصنف'},{label:'الكود'},{label:'الكمية',cls:'num'},{label:'السعر',cls:'num'},{label:'الإجمالي',cls:'num'}],
    lines.map(function(l){ return { cells: [ '<b>' + esc(l.item_name) + '</b>', esc(l.item_code || ''), fmt(n(l.count)), fmt(n(l.price)), '<b>' + fmt(n(l.total)) + '</b>' ] }; }),
    {icon:'tag', empty:'مفيش أصناف'}) + '</div>';
  body += '<div class="list-row"><div class="g"><b>قبل الخصم</b><span>عدد القطع ' + fmt(n(q.qty)) + '</span></div><b>' + fmt(round2(n(q.total) + n(q.discount))) + '</b></div>' +
          '<div class="list-row"><div class="g"><b>الخصم</b><span></span></div><b>' + fmt(n(q.discount)) + '</b></div>' +
          '<div class="list-row"><div class="g"><b>الإجمالي</b><span></span></div><b style="font-size:16px">' + fmt(n(q.total)) + '</b></div>';
  var acts = '<button class="btn" data-act="modalClose">إغلاق</button>' +
    '<button class="btn danger" data-act="quoteDel" data-id="' + esc(q.quote_no) + '">حذف</button>' +
    '<button class="btn" data-act="quotePrint" data-id="' + esc(q.quote_no) + '">طباعة</button>';
  if (st !== 'converted') acts += '<button class="btn primary" data-act="quoteToInvoice" data-id="' + esc(q.quote_no) + '">تحويل لفاتورة</button>';
  openModal({ title: 'عرض سعر ' + q.quote_no, body: body, actions: acts });
};
ACT.quotePrint = function(d){
  var q = (T('quotes') || []).filter(function(x){ return String(x.quote_no) === String(d.id); })[0];
  if (!q) return;
  printHTML(quoteHTML(q));
  toast('عرض السعر ' + q.quote_no + ' اتبعت للطباعة', 'ok');
};
ACT.quoteDel = function(d){
  if (typeof need === 'function' && !need('quotes', 'عروض الأسعار')) return;
  confirmBox('حذف عرض سعر', 'هيتحذف العرض ' + d.id + ' وكل أصنافه. مش هيأثر على المخزون ولا الحسابات.', 'حذف', function(){
    cur().tables.quotes = (T('quotes') || []).filter(function(x){ return String(x.quote_no) !== String(d.id); });
    cur().tables.quote_items = (T('quote_items') || []).filter(function(x){ return String(x.quote) !== String(d.id); });
    try { auditAdd('حذف عرض سعر', 'quotes', d.id, '', 'محذوف', ''); } catch(e){}
    save(); closeModal(); render(); toast('اتحذف', 'ok');
  }, true);
};
/* التحويل لفاتورة: الأصناف ترجع لشاشة البيع — وقت الحفظ بس يتخصم المخزون */
ACT.quoteToInvoice = function(d){
  if (typeof need === 'function' && !need('quotes', 'عروض الأسعار')) return;
  var q = (T('quotes') || []).filter(function(x){ return String(x.quote_no) === String(d.id); })[0];
  if (!q) return;
  if (quoteState(q) === 'converted') return toast('العرض ده اتحول لفاتورة خلاص', 'bad');
  var lines = quoteItems(q.quote_no);
  var cart = [], missing = [], changed = [];
  lines.forEach(function(l){
    var it = findItem(l.item_id) || (T('item') || []).filter(function(x){ return String(x.code) === String(l.item_code); })[0];
    if (!it){ missing.push(l.item_name); return; }
    if (Math.abs(n(it.itemSellPrice) - n(l.price)) > 0.004) changed.push(l.item_name);
    cart.push({ itemId: it.id, name: it.name, code: it.code, qty: n(l.count), price: n(l.price),
                cost: n(it.itemCost), disc: round2(n(l.count) * n(l.price) - n(l.total)), expire: it.expire || '', unit: itemUnit(it) });
  });
  if (!cart.length) return toast('مفيش أصناف من العرض موجودة في المخزون', 'bad');
  var body = '<div class="note info">الأصناف هتتنقل لشاشة البيع بأسعار العرض — <b>المخزون هيتخصم وقت ما تحفظ الفاتورة</b>.</div>' +
    '<div class="list-row"><div class="g"><b>عدد الأصناف</b><span>' + countNoun(cart.length, ['صنف واحد', 'صنفان', 'أصناف', 'صنفًا']) + '</span></div><b>' + fmt(quoteTotals(lines, q.discount).total) + '</b></div>';
  if (changed.length) body += '<div class="note warn">أصناف سعرها اتغير بعد العرض: ' + esc(changed.slice(0, 5).join(' · ')) + (changed.length > 5 ? ' …' : '') + ' — راجع السعر قبل الحفظ.</div>';
  if (missing.length) body += '<div class="note bad">أصناف مش موجودة في المخزون (اتشالت): ' + esc(missing.slice(0, 5).join(' · ')) + '</div>';
  if (quoteState(q) === 'expired') body += '<div class="note bad">العرض منتهي الصلاحية — راجع الأسعار قبل ما تحفظ.</div>';
  openModal({
    title: 'تحويل عرض ' + q.quote_no + ' لفاتورة',
    body: body,
    actions: '<button class="btn" data-act="modalClose">إلغاء</button>' +
      '<button class="btn primary" data-act="quoteToCart" data-id="' + esc(q.quote_no) + '">حوّل وافتح شاشة البيع</button>'
  });
};
ACT.quoteToCart = function(d){
  var q = (T('quotes') || []).filter(function(x){ return String(x.quote_no) === String(d.id); })[0];
  if (!q) return;
  var lines = quoteItems(q.quote_no);
  var cart = [];
  lines.forEach(function(l){
    var it = findItem(l.item_id) || (T('item') || []).filter(function(x){ return String(x.code) === String(l.item_code); })[0];
    if (!it) return;
    cart.push({ itemId: it.id, name: it.name, code: it.code, qty: n(l.count), price: n(l.price),
                cost: n(it.itemCost), disc: round2(n(l.count) * n(l.price) - n(l.total)), expire: it.expire || '', unit: itemUnit(it) });
  });
  S.cart = cart;
  S.cartDiscount = n(q.discount);
  S.cartCustomer = (q.customer && q.customer !== 'عميل نقدي') ? q.customer : '';
  S.ui.quoteMode = false;
  S.ui.quoteFrom = q.quote_no;
  if (typeof awgState === 'function'){
    var a = awgState();
    a.cust = S.cartCustomer; a.custPhone = q.phone || ''; a.pay = 'cash'; a.paid = 0;
  }
  save(); closeModal(); go('pos');
  toast('أصناف العرض ' + q.quote_no + ' في شاشة البيع — احفظ الفاتورة عشان المخزون يتخصم', 'ok');
};

/* ---------- طباعة عرض السعر (80mm أو A4 حسب إعداد الورق) ---------- */
function quoteHTML(q){
  var lines = quoteItems(q.quote_no);
  var info = shopInfo();
  var ad = (T('app_data') || [])[0] || {};
  var paper = String(ad.paper_size || '1');
  var big = paper === '3';
  var wmm = paper === '2' ? '54mm' : (paper === '3' ? '186mm' : '74mm');
  var pageSize = paper === '3' ? 'A4' : (paper === '2' ? '58mm auto' : '80mm auto');
  var pageMargin = paper === '3' ? '10mm' : '2mm';
  var logoSrc = '';
  if (String(info.logo_print) === '1' && validLogo(info.logo)) logoSrc = validLogo(info.logo_bw) ? info.logo_bw : info.logo;
  var st = quoteState(q);
  var h = '<style>@page{size:' + pageSize + ';margin:' + pageMargin + '}' +
    '.receipt{width:' + wmm + ' !important;margin:0 auto;overflow:visible}' +
    '.rc-head{display:flex;align-items:center;justify-content:center;gap:6px}' +
    '.rc-head .rc-logo img{max-height:' + (big ? '22mm' : '14mm') + ';max-width:30mm;object-fit:contain;display:block}' +
    '.rc-head h2{margin:0;font-size:' + (big ? '21px' : '15px') + ';font-weight:800}' +
    '.rc-slogan{text-align:center;font-size:' + (big ? '13px' : '11.5px') + ';color:#333;margin-top:2px}' +
    '.rc-pay{font-size:' + (big ? '13px' : '11.5px') + '}' +
    '.rc-foot{text-align:center;font-size:' + (big ? '12.5px' : '11px') + ';line-height:1.5}' +
    '</style>' +
    '<div class="receipt">';
  h += '<div class="rc-head">';
  if (logoSrc) h += '<div class="rc-logo"><img src="' + esc(logoSrc) + '" alt="" onerror="this.parentNode.style.display=\'none\'"></div>';
  h += '<h2>' + esc(cleanShopName(info.name) || 'المحل') + '</h2></div>';
  if (info.slogan) h += '<div class="rc-slogan">' + esc(info.slogan) + '</div>';
  h += '<div class="sep"></div>';
  h += '<div style="text-align:center;font-weight:800;font-size:' + (big ? '18px' : '14px') + '">عرض سعر</div>';
  h += '<div style="display:flex;justify-content:space-between;font-size:11.5px"><span>رقم: ' + esc(q.quote_no) + '</span><span>' + fmtDate(q.date) + '</span></div>';
  if (q.customer && q.customer !== 'عميل نقدي') h += '<div class="rc-pay">العميل: ' + esc(q.customer) + (q.phone ? ' — ' + esc(q.phone) : '') + '</div>';
  h += '<div class="rc-pay">صالح لحد: ' + fmtDate(q.valid_until) + (st === 'expired' ? ' (منتهي)' : '') + '</div>';
  h += '<div class="sep"></div>';
  h += '<table><colgroup><col class="c1"><col class="c2"><col class="c3"><col class="c4"></colgroup>' +
       '<thead><tr><th>الصنف</th><th>كمية</th><th>سعر</th><th>إجمالي</th></tr></thead><tbody>';
  lines.forEach(function(l){
    h += '<tr><td>' + esc(l.item_name) + '</td><td>' + fmt(n(l.count)) + '</td><td>' + fmt(n(l.price)) + '</td><td>' + fmt(n(l.total)) + '</td></tr>';
  });
  h += '</tbody></table>';
  h += '<div class="sep"></div>';
  var before = round2(n(q.total) + n(q.discount));
  if (n(q.discount)) h += '<div style="display:flex;justify-content:space-between;font-size:12px"><span>قبل الخصم</span><span>' + fmt(before) + '</span></div>' +
                          '<div style="display:flex;justify-content:space-between;font-size:12px"><span>الخصم</span><span>' + fmt(n(q.discount)) + '</span></div>';
  h += '<div class="tot">الإجمالي: ' + fmt(n(q.total)) + ' ج.م</div>';
  h += '<div class="sep"></div>';
  h += '<div class="rc-foot">عرض سعر — مش فاتورة بيع. الأسعار سارية لحد ' + fmtDate(q.valid_until) + '.</div>';
  if (info.phone) h += '<div class="rc-foot">ت: ' + esc(info.phone) + '</div>';
  if (info.address) h += '<div class="rc-foot">' + esc(info.address) + '</div>';
  h += '</div>';
  return h;
}

/* ---------- شريط «وضع عرض السعر» في شاشة البيع ---------- */
function quoteBarHTML(){
  if (!S.ui.quoteMode) return '';
  var tt = cartTotals(S.cart, S.cartDiscount);
  return '<div class="note warn" style="display:flex;align-items:center;gap:10px;margin:6px 8px">' +
    '<b>وضع عرض السعر</b> — مش هيتخصم مخزون ومش هتتسجل فاتورة.' +
    '<span style="margin-inline-start:auto;display:flex;gap:6px">' +
      '<button class="btn sm primary" data-act="quoteSave"' + (S.cart.length ? '' : ' disabled') + '>حفظ العرض</button>' +
      '<button class="btn sm" data-act="quoteCancel">إلغاء</button>' +
    '</span></div>';
}
