/* ============================================================
   screens (1): الرئيسية · فاتورة بيع · الفواتير · الأصناف · المخزون
   ============================================================ */
var SCREENS = {};

/* ---------------- الرئيسية ---------------- */
/* ---------------- فاتورة بيع (POS) ---------------- */
function pickHTML(){
  var q = (S.ui.posQ || '').trim();
  var rows = T('item');
  var list;
  if (q){
    var ql = q.toLowerCase();
    list = rows.filter(function(it){
      return String(it.name).toLowerCase().indexOf(ql) >= 0 || String(it.code).indexOf(q) === 0 || String(it.code) === q;
    }).slice(0, 40);
  } else {
    list = rows.slice().sort(function(a, b){ return n(b.count) - n(a.count); }).slice(0, 12);
  }
  if (!list.length) return emptyBox('search', 'لا يوجد صنف بهذا الاسم أو الكود');
  return list.map(function(it){
    return '<div class="pick" data-act="posAdd" data-id="' + esc(it.id) + '">' +
      '<div class="nm"><b>' + esc(it.name) + '</b><span>كود ' + esc(it.code) + ' · متاح ' + fmt(it.count) + '</span></div>' +
      '<div class="pr">' + fmt(it.itemSellPrice) + '</div>' +
      '<button class="add" tabindex="-1">＋</button></div>';
  }).join('');
}
function cartHTML(){
  if (!S.cart.length) return emptyBox('cart', 'الفاتورة فارغة — ابحث بالباركود أو باسم الصنف');
  var qtyOK = (typeof can === 'function') ? can('editQty') : true;
  var priceOK = (typeof can === 'function') ? can('editPrice') : true;
  return S.cart.map(function(l, i){
    var qtyCell = qtyOK
      ? '<button data-act="posQty" data-i="' + i + '" data-d="-1">−</button>' +
        '<input value="' + fmtQty(l.qty) + '" data-act="posQtySet" data-i="' + i + '" inputmode="decimal" data-dec="3">' +
        '<button data-act="posQty" data-i="' + i + '" data-d="1">＋</button>'
      : '<span class="qty-lock" title="مالكش صلاحية تعديل الكمية">' + fmtQty(l.qty) + '</span>';
    var lineBtn = (qtyOK || priceOK)
      ? '<button data-act="posLine" data-i="' + i + '" title="تعديل السطر" style="width:auto;padding:0 8px;font-size:13px">⋯</button>' : '';
    return '<div class="cart-line">' +
      '<div><div class="t">' + esc(l.name) + '</div><div class="m">' + fmt(l.price) + ' × ' + fmtQty(l.qty) +
      (n(l.disc) ? ' · خصم ' + fmt(l.disc) : '') + ' = <b>' + fmt(round2(round2(n(l.qty) * n(l.price)) - n(l.disc))) + '</b></div></div>' +
      '<div class="qtybox">' + qtyCell + lineBtn + '</div></div>';
  }).join('');
}
function posTotHTML(){
  var tt = cartTotals(S.cart, S.cartDiscount);
  return '<div class="totrow"><span>الإجمالي قبل الخصم</span><span>' + fmt(tt.sub) + '</span></div>' +
    (tt.disc ? '<div class="totrow"><span>خصم الأصناف</span><span>− ' + fmt(tt.disc) + '</span></div>' : '') +
    (tt.extra ? '<div class="totrow"><span>خصم الفاتورة</span><span>− ' + fmt(tt.extra) + '</span></div>' : '') +
    '<div class="totrow"><span>عدد القطع</span><span>' + fmt(tt.qty) + '</span></div>' +
    '<div class="totrow big"><span>الإجمالي</span><span>' + fmt(tt.total) + ' ج.م</span></div>';
}
SCREENS.pos = function(){
  var tt = cartTotals(S.cart, S.cartDiscount);
  var h = pageHead('فاتورة بيع', 'رقم الفاتورة القادم: <b>' + esc(nextInvoiceNo()) + '</b>',
    '<button class="btn sm" data-act="posClear">تفريغ</button>');
  h += '<div class="pos-wrap"><div class="pos-a">';
  h += '<div class="search"><input id="pos-q" class="inp" placeholder="باركود أو اسم الصنف…" data-act="posSearch" autocomplete="off" inputmode="search">' +
       '<button class="btn" data-act="posEnter">إضافة</button></div>';
  h += '<div class="card tight"><div id="pos-pick" class="picklist">' + pickHTML() + '</div></div>';
  h += '</div><div class="pos-b">';
  h += '<div class="card"><div class="card-h"><h2>الفاتورة</h2><span class="hint">' + S.cart.length + ' صنف</span></div>' +
    '<div id="pos-cart">' + cartHTML() + '</div></div>';
  h += '<div class="card"><div class="grid2">' +
      '<div class="field"><label>العميل</label><input class="inp" id="pos-cust" value="' + esc(S.cartCustomer) + '" data-act="posCust"></div>' +
      '<div class="field"><label>خصم الفاتورة</label><input class="inp" id="pos-disc" value="' + (n(S.cartDiscount) || '') + '" inputmode="decimal" data-act="posDisc"></div>' +
    '</div>' +
    '<div id="pos-tot">' + posTotHTML() + '</div>' +
    '<div class="btn-row" style="margin-top:10px">' +
      '<button class="btn primary" data-act="posSave" ' + (S.cart.length ? '' : 'disabled') + '>حفظ وطباعة</button>' +
      '<button class="btn" data-act="posSaveNoPrint" ' + (S.cart.length ? '' : 'disabled') + '>حفظ بدون طباعة</button>' +
    '</div>' +
    '<div class="btn-row" style="margin-top:8px">' +
      '<button class="btn" data-act="posHold" ' + (S.cart.length ? '' : 'disabled') + '>تعليق الفاتورة</button>' +
      '<button class="btn" data-act="posCredit" ' + (S.cart.length ? '' : 'disabled') + '>آجل</button>' +
    '</div>' +
  '</div></div></div>' + posBarHTML();
  return h;
};
function posBarHTML(){
  if (!S.cart.length) return '';
  var tt = cartTotals(S.cart, S.cartDiscount);
  return '<div class="posbar" id="posbar">' +
    '<div class="pb-info" data-act="posCartOpen"><b>' + fmt(tt.total) + ' ج.م</b>' +
    '<span>' + fmt(tt.qty) + ' قطعة · ' + S.cart.length + ' صنف</span></div>' +
    '<button class="btn primary" data-act="posSave">حفظ وطباعة</button></div>';
}
/* ارتفاع شاشة البيع = الشاشة − (الهيدر + التابات + الناف + الفوتر) — قياس فعلي على أي مقاس */
function fitMainHeight(){
  var main = document.getElementById('main');
  if (!main || S.route !== 'pos') return;
  var dev = document.querySelector('.devbar');
  var devH = dev ? Math.round(dev.getBoundingClientRect().height) : 0;
  var top = Math.round(main.getBoundingClientRect().top);
  var avail = Math.round(window.innerHeight - top - devH - 6);
  /* مساحة أقل من اللازم: نسمح بسكرول الصفحة ونثبّت صف الأزرار تحت (مستحيل يتدفن) */
  if (avail < 430){
    document.body.classList.add('pos-tiny');
    /* ارتفاع محدد = المساحة المتاحة بالظبط، والسكرول جوه #main — كده الفوتر اللازق يفضل في الشاشة */
    main.style.height = Math.max(160, avail) + 'px';
    main.style.overflow = 'auto';
    return;
  }
  document.body.classList.remove('pos-tiny');
  main.style.height = Math.max(240, avail) + 'px';
  main.style.overflow = 'hidden';
}
window.addEventListener('resize', function(){ try { fitMainHeight(); } catch(e){} });
function posAfterRender(){
  fitMainHeight();
  var tr = document.getElementById('toast-root');
  if (tr) tr.style.bottom = document.getElementById('posbar') ? 'calc(var(--dev-h) + 84px)' : '';
  var inp = document.getElementById('pos-q');
  if (inp){ inp.value = S.ui.posQ || ''; if (S.ui.posFocus) { try { inp.focus(); } catch(e){} } }
}
function refreshPos(){
  var p = document.getElementById('pos-pick'); if (p) p.innerHTML = pickHTML();
  var c = document.getElementById('pos-cart'); if (c) c.innerHTML = cartHTML();
  var t = document.getElementById('pos-tot'); if (t) t.innerHTML = posTotHTML();
  var mc = document.getElementById('m-cart'); if (mc) mc.innerHTML = cartHTML();
  var mt = document.getElementById('m-tot'); if (mt) mt.innerHTML = posTotHTML();
  var bar = document.getElementById('posbar');
  if (bar){ var tmp = document.createElement('div'); tmp.innerHTML = posBarHTML(); if (tmp.firstChild) bar.replaceWith(tmp.firstChild); else bar.remove(); }
  else if (S.cart.length && S.route === 'pos'){
    var main = document.getElementById('main');
    if (main) main.insertAdjacentHTML('beforeend', posBarHTML());
  }
}
function posAddItem(it){
  if (!it) return;
  var wasEmpty = !S.cart.length;
  var found = null;
  for (var i = 0; i < S.cart.length; i++) if (String(S.cart[i].itemId) === String(it.id)) found = S.cart[i];
  /* منع البيع بأكتر من المتاح في المخزون */
  var have = n(it.count), want = (found ? n(found.qty) : 0) + 1;
  if (have <= 0) return toast('الصنف «' + it.name + '» مخزونه صفر — لا يمكن بيعه', 'bad');
  if (want > have) return toast('المتاح من «' + it.name + '» ' + fmt(have) + ' بس', 'bad');
  if (found) found.qty = round3(n(found.qty) + 1);
  else S.cart.push({ itemId: it.id, name: it.name, code: it.code, qty: 1, price: n(it.itemSellPrice), cost: n(it.itemCost), disc: 0, expire: it.expire || '', unit: itemUnit(it) });
  S.ui.posQ = '';
  S.ui.posFocus = true;
  try { posCartScrollEnd(); } catch(e){}
  if (wasEmpty && typeof render === 'function'){ render(); toast('أضفت: ' + it.name, 'ok'); return; }
  try { refreshPos(); } catch(e){ render(); }
  var box = document.getElementById('awg-totbox');
  if (box) box.textContent = fmt(cartTotals(S.cart, S.cartDiscount).total);
  var q = document.getElementById('awg-q'); if (q) q.value = '';
  toast('أضفت: ' + it.name, 'ok');
}
ACT.posSearch = function(d, el){
  S.ui.posQ = el.value;
  var p = document.getElementById('pos-pick');
  if (p) p.innerHTML = pickHTML();
};
ACT.posEnter = function(){
  var q = (S.ui.posQ || '').trim();
  if (!q) return;
  var list = itemsByCode(q);
  if (!list.length) return toast('الصنف غير موجود: ' + q, 'bad');
  if (list.length === 1) return posAddItem(list[0]);
  /* أكتر من صنف بنفس الكود — نعرضهم كلهم ونخليه يختار */
  openModal({
    title: 'أكتر من صنف بالكود ' + q,
    body: '<div class="note warn">الكود ده مستخدم في ' + list.length + ' أصناف — اختار الصنف الصح.</div>' +
      '<div class="tbl-wrap" style="max-height:300px;overflow:auto"><table><thead><tr><th>الصنف</th><th>السعر</th><th>المتاح</th><th></th></tr></thead><tbody>' +
      list.map(function(it){
        return '<tr><td>' + esc(it.name) + '</td><td class="num">' + fmt(it.itemSellPrice) + '</td><td class="num">' + fmt(it.count) + '</td>' +
          '<td><button class="btn sm primary" data-act="posPickAdd" data-id="' + esc(it.id) + '">إضافة</button></td></tr>';
      }).join('') + '</tbody></table></div>',
    actions: '<button class="btn" data-act="modalClose">إلغاء</button>'
  });
};
ACT.posPickAdd = function(d){ closeModal(); posAddItem(findItem(d.id)); };
ACT.posAdd = function(d){ awgState().selItem = String(d.id); posAddItem(findItem(d.id)); };
ACT.posPick = function(d){ awgState().selItem = String(d.id); render(); };
ACT.posCartOpen = function(){
  openModal({
    title: 'الفاتورة — ' + S.cart.length + ' صنف',
    body: '<div id="m-cart">' + cartHTML() + '</div>' +
      '<div id="m-tot" style="margin-top:8px">' + posTotHTML() + '</div>' +
      '<div class="btn-row" style="margin-top:10px"><button class="btn" data-act="modalClose">رجوع للبيع</button>' +
      '<button class="btn primary" data-act="posSave">حفظ وطباعة</button></div>'
  });
};
ACT.posQty = function(d){
  if (typeof need === 'function' && !need('editQty', 'تعديل الكمية')) return;
  var l = S.cart[+d.i]; if (!l) return;
  var nq = clampQty(l.itemId, round2(n(l.qty) + n(d.d)), l.name);
  l.qty = nq;
  if (l.qty <= 0) S.cart.splice(+d.i, 1);
  refreshPos();
};
ACT.posQtySetChange = function(d, el){
  if (typeof need === 'function' && !need('editQty', 'تعديل الكمية')) return;
  var l = S.cart[+d.i]; if (!l) return;
  var v = clampQty(l.itemId, n(el.value), l.name);
  if (v <= 0) S.cart.splice(+d.i, 1); else l.qty = round2(v);
  refreshPos();
};
ACT.posQtySetInput = function(d, el){
  var l = S.cart[+d.i]; if (!l) return;
  var v = n(el.value);
  if (!(v > 0)) return;
  var lim = (typeof qtyLimit === 'function') ? qtyLimit(l.itemId) : null;
  if (lim !== null && v > lim + 0.0001) return;      /* بلاش تصحيح وهو بيكتب */
  l.qty = round3(v);
  var t = document.getElementById('pos-tot'); if (t) t.innerHTML = posTotHTML();
  var mc = document.getElementById('m-cart'); if (mc) mc.innerHTML = cartHTML();
};
ACT.posLine = function(d){
  var i = +d.i, l = S.cart[i]; if (!l) return;
  openModal({
    title: 'تعديل الصنف في الفاتورة',
    body: '<div class="field"><label>الصنف</label><input class="inp" value="' + esc(l.name) + '" disabled></div>' +
      '<div class="grid2"><div class="field"><label>الكمية</label><input class="inp" id="ln-qty" inputmode="decimal" data-dec="3" value="' + fmtQty(l.qty) + '" data-autofocus></div>' +
      '<div class="field"><label>سعر البيع</label>' +
        (can('editPrice')
          ? '<input class="inp" id="ln-price" inputmode="decimal" value="' + fmt(l.price) + '">'
          : '<input class="inp" id="ln-price" value="' + fmt(l.price) + '" disabled><div class="tsub">مالكش صلاحية تعديل السعر</div>') +
      '</div></div>' +
      '<div class="field"><label>خصم على الصنف</label><input class="inp" id="ln-disc" inputmode="decimal" value="' + (n(l.disc) || '') + '"></div>',
    actions: '<button class="btn" data-act="posLineDel" data-i="' + i + '">حذف الصنف</button>' +
             '<button class="btn primary" data-act="posLineSave" data-i="' + i + '">حفظ</button>'
  });
};
ACT.posLineSave = function(d){
  var l = S.cart[+d.i]; if (!l) return closeModal();
  var q = clampQty(l.itemId, n(document.getElementById('ln-qty').value), l.name);
  var pr = round2(n(document.getElementById('ln-price').value));
  var dc = round2(n(document.getElementById('ln-disc').value));
  if (!can('editPrice') && Math.abs(pr - n(l.price)) > 0.001)
    return toast('مالكش صلاحية تعديل السعر — كلّم المدير', 'bad');
  if (dc > pr){ toast('خصم الصنف (' + fmt(dc) + ') أكبر من سعره (' + fmt(pr) + ')', 'bad'); return; }
  if (n(l.cost) > 0 && pr - dc < n(l.cost) - 0.001){
    toast('سعر البيع بعد الخصم (' + fmt(pr - dc) + ') أقل من التكلفة (' + fmt(n(l.cost)) + ') — ممنوع', 'bad'); return;
  }
  l.qty = q; l.price = pr; l.disc = dc;
  if (l.qty <= 0) S.cart.splice(+d.i, 1);
  closeModal(); refreshPos();
};
ACT.posLineDel = function(d){ S.cart.splice(+d.i, 1); closeModal(); refreshPos(); };
ACT.posCust = function(d, el){ S.cartCustomer = el.value; };
ACT.posDisc = function(d, el){
  var v = n(el.value);
  var mx = maxExtraDiscount(S.cart);
  if (v > mx + 0.001){
    v = mx;
    el.value = mx ? String(mx) : '';
    toast('أقصى خصم على الفاتورة دي ' + fmt(mx) + ' ج.م — أقل من ذلك خسارة', 'warn');
  } S.cartDiscount = n(el.value); var t = document.getElementById('pos-tot'); if (t) t.innerHTML = posTotHTML(); };
ACT.posClear = function(){
  if (!S.cart.length) return;
  confirmBox('تفريغ الفاتورة', 'سيُحذف جميع أصناف الفاتورة. هل أنت متأكد؟', 'تفريغ', function(){
    S.cart = []; S.cartDiscount = 0; render();
  }, true);
};

function doSaveSale(print){
  if (!S.cart.length) return;
  var __a = (typeof awgState === 'function') ? awgState() : {};
  /* نقرأ الخانات من الشاشة نفسها قبل أي حاجة — عشان الاسم ما يضيعش لو الحفظ جه قبل الـchange */
  var __custEl = document.getElementById('awg-cust');
  var __phoneEl = document.getElementById('awg-phone');
  if (__custEl && String(__custEl.value || '').trim()){ __a.cust = __custEl.value.trim(); S.cartCustomer = __a.cust; }
  if (__phoneEl && String(__phoneEl.value || '').trim()){ __a.custPhone = normPhone(__phoneEl.value) || String(__phoneEl.value).trim(); }
  var __pay = (__a.pay === 'credit') ? 'credit' : 'cash';
  var __cust = String(S.cartCustomer || __a.cust || '').trim();
  if (__cust === 'عميل نقدي') __cust = '';
  if (__pay === 'credit' && !__cust){
    return toast('فاتورة آجل لازم يكون فيها اسم العميل أو رقم الموبايل', 'bad');
  }
  var __phone = normPhone(__a.custPhone || '');
  if (__phone && !phoneOK(__phone)) return toast(PHONE_MSG, 'bad');
  var lc = lossCheck(S.cart, S.cartDiscount);
  if (lc.loss){
    return toast('ممنوع البيع بأقل من التكلفة — الصافي ' + fmt(lc.profit.net) + ' والتكلفة ' + fmt(lc.profit.cost) +
      ' · أقصى خصم إضافي ' + fmt(maxExtraDiscount(S.cart)) + ' ج.م', 'bad');
  }
  if (!S._expAck){
    var exp = S.cart.filter(function(l){ return expireState(l.expire) === 'expired'; });
    if (exp.length){
      S._expAck = true;
      var names = exp.slice(0, 3).map(function(l){ return l.name; }).join(' · ');
      var cntTxt = countNoun(exp.length, ['صنف واحد منتهي الصلاحية', 'صنفان منتهيان الصلاحية', 'أصناف منتهية الصلاحية', 'صنفًا منتهي الصلاحية', 'صنف منتهي الصلاحية']);
      return confirmBox('صنف منتهي الصلاحية', 'الفاتورة فيها ' + cntTxt + ': ' + names +
        '. هل تريد البيع مع العلم بذلك؟', 'بيع بالرغم من الانتهاء', function(){
          doSaveSale(print); S._expAck = false;
        }, true);
    }
  }
  S._expAck = false;
  if (S._saving) return;              /* منع الحفظ المكرر بالضغط مرتين */
  S._saving = true;
  /* إثبات بصري: تعطيل زر الإتمام وتغيير نصه أثناء الحفظ */
  Array.prototype.forEach.call(document.querySelectorAll('[data-act="posSave"]'), function(b){
    b.disabled = true; b.setAttribute('data-label', b.textContent); b.textContent = 'جارٍ الحفظ…';
  });
  var __method = (__pay === 'credit') ? 'credit' : (__a.method || 'cash');
  if (S.editInv){
    var __old = S.editInv;
    if (!deleteInvoice(__old, 'تعديل فاتورة')){ S._saving = false; return toast('تعذّر إلغاء الفاتورة القديمة — مفيش تعديل', 'bad'); }
    S.editInv = null;
    try { auditAdd('تعديل فاتورة', 'invoice', __old, '', 'اتعدلت وحُفظت من جديد', ''); } catch(e){}
  }
  var res = saveSale({ lines: S.cart, extraDiscount: S.cartDiscount, customer: __cust || 'عميل نقدي',
    phone: __phone || '', pay: __pay, method: __method, ref: __a.ref || '',
    paidNow: Math.min(Math.max(0, n(__a.paid)), cartTotals(S.cart, S.cartDiscount).total) });
  S._saving = false;
  if (!res){
    Array.prototype.forEach.call(document.querySelectorAll('[data-act="posSave"]'), function(b){
      b.disabled = false; if (b.getAttribute('data-label')) b.textContent = b.getAttribute('data-label');
    });
    return;
  }
  /* 2.1.65: عرض السعر يتحول مرة واحدة بس */
  if (S.ui && S.ui.quoteFrom){
    try {
      var __q = (T('quotes') || []).filter(function(x){ return String(x.quote_no) === String(S.ui.quoteFrom); })[0];
      if (__q){ __q.status = 'converted'; __q.converted_invoice = res.invoice; __q.converted_at = nowISO(); }
      auditAdd('تحويل عرض', 'quote', S.ui.quoteFrom, '', 'فاتورة ' + res.invoice, '');
      save();
    } catch(e){}
    S.ui.quoteFrom = null;
  }
  try { if (typeof ensureCustomerRow === 'function' && ((__cust && __cust !== 'عميل نقدي') || __phone)) ensureCustomerRow(__cust, __phone); } catch(e){}
  S.cart = []; S.cartDiscount = 0; S.cartCustomer = 'عميل نقدي';
  if (typeof awgState === 'function'){ var __s = awgState(); __s.cust = ''; __s.custPhone = ''; __s.ref = ''; __s.paid = 0; }
  render();
  var __auto = (typeof autoPrintOn === 'function') && autoPrintOn() && printOn();
  if (print && __auto){
    printHTML(receiptHTML(res.invoice));
    toast('تم حفظ الفاتورة ' + res.invoice + ' · ' + PAY_LABEL[__method], 'ok');
  } else if (print) {
    /* الفاتورة اتحفظت خلاص — بنسأله: تطبع ولا فاتورة جديدة؟ مفيش معاينة بتفتح لوحدها */
    openModal({
      title: 'تم حفظ الفاتورة ' + res.invoice,
      body: '<div class="note ok" style="font-size:15px">الفاتورة اتحفظت والمخزون اتخصم. ' +
            (print ? '' : '') + 'تحب تطبعها دلوقتي؟</div>' +
            '<div class="note info">مفيش طابعة؟ اقفل الرسالة وكمّل — الفاتورة محفوظة زي ما هي.</div>',
      actions: '<button class="btn primary" data-act="invPrint" data-inv="' + esc(res.invoice) + '">طباعة</button>' +
               '<button class="btn" data-act="modalClose">فاتورة جديدة</button>'
    });
  } else {
    toast('تم حفظ الفاتورة ' + res.invoice + ' · ' + PAY_LABEL[__method], 'ok');
  }
}
ACT.posSave = function(){ if (typeof need === 'function' && !need('sell','البيع')) return; doSaveSale(true); };
ACT.posSaveNoPrint = function(){ if (typeof need === 'function' && !need('sell','البيع')) return; doSaveSale(false); };
ACT.posCredit = function(){
  if (!S.cart.length) return;
  var tt = cartTotals(S.cart, S.cartDiscount);
  openModal({
    title: 'بيع آجل',
    body: '<div class="field"><label>اسم العميل</label><input class="inp" id="cr-name" data-autofocus value="' + esc(S.cartCustomer === 'عميل نقدي' ? '' : S.cartCustomer) + '"></div>' +
      '<div class="field"><label>التليفون</label><input class="inp" id="cr-phone" inputmode="tel"></div>' +
      '<div class="field"><label>المدفوع الآن (الإجمالي ' + fmt(tt.total) + ')</label><input class="inp" id="cr-paid" inputmode="decimal" value="0"></div>',
    actions: '<button class="btn" data-act="modalClose">إلغاء</button><button class="btn primary" data-act="creditSave">حفظ الفاتورة</button>'
  });
};
ACT.creditSave = function(){
  var name = document.getElementById('cr-name').value.trim();
  if (!name) return toast('اكتب اسم العميل', 'bad');
  var phone = normPhone(document.getElementById('cr-phone').value);
  if (!phoneOK(phone)) return toast(PHONE_MSG, 'bad');
  var paid = n(document.getElementById('cr-paid').value);
  if (S._saving) return;
  S._saving = true;
  var res = saveSale({ lines: S.cart, extraDiscount: S.cartDiscount, customer: name, phone: phone, pay: 'credit', paidNow: paid });
  S._saving = false;
  if (!res) return;
  if (typeof ensureCustomerRow === 'function') ensureCustomerRow(name, phone);
  S.cart = []; S.cartDiscount = 0; S.cartCustomer = 'عميل نقدي';
  closeModal(); render();
  toast('فاتورة آجلة ' + res.invoice, 'ok');
};
/* توحيد الاسم للمقارنة: مسافات · همزات · ة/ه · ى/ي · حالة الأحرف */
function holdNorm(s){
  return String(s == null ? '' : s)
    .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, '')
    .replace(/\u0640/g, '')
    .replace(/[أإآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/[ىي]/g, 'ي')
    .replace(/\s+/g, ' ').trim().toLowerCase();
}
/* اسم تلقائي فريد: «معلقة 1» — بيتحسب من أعلى رقم موجود */
function holdAutoName(){
  var mx = 0;
  T('suspesion').forEach(function(r){
    var m = String(r.suspession_recipt || r.customer || '').match(/^معلقة\s*(\d+)$/);
    if (m) mx = Math.max(mx, parseInt(m[1], 10));
  });
  return 'معلقة ' + (mx + 1);
}
function holdGroups(){
  var map = {};
  T('suspesion').forEach(function(r){
    var k = holdNorm(r.suspession_recipt || r.customer || '');
    if (!k) return;
    (map[k] = map[k] || { key: k, label: String(r.suspession_recipt || r.customer || ''), rows: [] }).rows.push(r);
  });
  return map;
}
ACT.posHold = function(){
  if (!S.cart.length) return toast('الفاتورة فاضية', 'warn');
  openModal({
    title: 'تعليق الفاتورة',
    body: '<div class="field"><label>اسم/رقم الفاتورة المعلقة</label>' +
      '<input class="inp" id="hd-name" data-autofocus placeholder="اختياري — مثال: 1 أو اسم العميل"></div>' +
      '<div class="tsub">الاسم اختياري — إذا تركته فارغًا يأخذ اسمًا تلقائيًا (معلقة 1، معلقة 2…). وإذا كتبت اسمًا موجودًا مسبقًا، يسألك: تُكمل على الموجودة أم تغيّر الاسم؟</div>',
    actions: '<button class="btn" data-act="modalClose">إلغاء</button>' +
             '<button class="btn primary" data-act="holdSave">تعليق</button>'
  });
};
ACT.holdSave = function(){
  var el = document.getElementById('hd-name');
  var name = String((el || {}).value || '').trim();
  var auto = !name;
  if (auto) name = holdAutoName();
  var key = holdNorm(name);
  var groups = holdGroups();
  var tt = cartTotals(S.cart, S.cartDiscount);
  function pushLines(label){
    S.cart.forEach(function(l){
      T('suspesion').push(row('suspesion', {
        id: uid('suspesion'), count: s(l.qty), item_id: s(l.itemId), price: s(l.price),
        total: s(round2(n(l.qty) * n(l.price) - n(l.disc))), customer: label,
        suspession_recipt: label, discount: s(n(l.disc)),
        held_at: new Date().toISOString()
      }));
    });
    S.cart = []; S.cartDiscount = 0;
    save(); closeModal(); render();
  }
  if (!auto && groups[key]){
    var label = groups[key].label;
    return confirmBox('اسم مكرر', 'فيه فاتورة معلقة اسمها «' + esc(label) + '» — تحب تكمل عليها ولا تغيّر الاسم؟',
      'إكمال على الموجودة', function(){
        groups[key].rows.forEach(function(r){ r.held_at = new Date().toISOString(); });
        pushLines(label);
        toast('تمت الإضافة على «' + label + '»', 'ok');
      }, false);
  }
  pushLines(name);
  toast('تم تعليق الفاتورة: ' + name, 'ok');
};

/* ---------------- الفواتير ---------------- *//* ---------------- الفواتير ---------------- */
SCREENS.invoices = function(){
  var q = (S.ui.invQ || '').trim();
  var from = S.ui.invFrom || '', to = S.ui.invTo || '';
  var lim = S.ui.invLimit || 60;
  var rows = T('invs').map(function(r, i){ return [r, i]; }).sort(function(a, b){
    var da = String(a[0].invoice_date), db = String(b[0].invoice_date);
    if (da !== db) return db > da ? 1 : -1;
    return b[1] - a[1];
  }).map(function(x){ return x[0]; });
  var filtered = rows.filter(function(r){
    var d = String(r.invoice_date).slice(0,10);
    if (from && d < from) return false;
    if (to && d > to) return false;
    if (q){
      var lines = invoiceLines(r.invoice);
      var hay = (r.invoice + ' ' + lines.map(function(l){ return l.item_name; }).join(' ')).toLowerCase();
      if (hay.indexOf(q.toLowerCase()) < 0) return false;
    }
    return true;
  });
  var h = pageHead('الفواتير', filtered.length + ' فاتورة', '<button class="btn primary sm" data-act="go" data-route="pos">＋ فاتورة</button>');
  h += '<div class="card tight"><div class="grid3">' +
    '<div class="field" style="margin:0"><label>من تاريخ</label>' + dateInputHTMLText(from, 'invFromChange', S.ui.invFromText) + 
      (from ? '<div class="tsub" style="margin-top:3px">' + fmtDate(from) + '</div>' : '') + '</div>' +
    '<div class="field" style="margin:0"><label>إلى تاريخ</label>' + dateInputHTMLText(to, 'invToChange', S.ui.invToText) + 
      (to ? '<div class="tsub" style="margin-top:3px">' + fmtDate(to) + '</div>' : '') + '</div>' +
    '<div class="field" style="margin:0"><label>بحث</label><input class="inp" placeholder="رقم الفاتورة أو صنف" value="' + esc(q) + '" data-act="invQ"></div>' +
  '</div></div>';
  var shown = filtered.slice(0, lim);
  var trs = shown.map(function(r){
    var lines = invoiceLines(r.invoice);
    var cust = T('customer_payment').filter(function(p){ return String(p.invoice) === String(r.invoice); })[0];
    return {
      attrs: ' class="rowlink" data-act="openInv" data-inv="' + esc(r.invoice) + '"',
      cells: [
        '<b>' + esc(r.invoice) + '</b>',
        fmtDate(r.invoice_date),
        esc(cust ? cust.name : '—'),
        esc(r.user || '—'),
        fmt(sumBy(lines, 'count')),
        n(r.discount) ? fmt(r.discount) : '—',
        '<b>' + fmt(r.total) + '</b>'
      ]
    };
  });
  h += '<div class="card">' + tableHTML([{label:'الفاتورة'},{label:'التاريخ'},{label:'العميل'},{label:'المستخدم'},{label:'القطع',cls:'num'},{label:'الخصم',cls:'num'},{label:'الإجمالي',cls:'num'}], trs, {icon:'receipt', empty:'لا توجد فواتير في هذه الفترة'});
  if (filtered.length > shown.length){
    h += '<button class="btn block" style="margin-top:10px" data-act="invMore">عرض المزيد (' + (filtered.length - shown.length) + ')</button>';
  }
  h += '</div>';
  return h;
};
ACT.openInv = function(d){ go('invoice', {inv: d.inv}); };
function invDateTyping(el, keyIso, keyText){
  S.ui[keyText] = el.value;
  var v = parseDateText(el.value);
  if (v){ S.ui[keyIso] = v; S.ui.invLimit = 60; }
  clearTimeout(S.ui.invDateT);
  S.ui.invDateT = setTimeout(function(){ render(); }, 250);
}
ACT.invFromChange = function(d, el){ invDateTyping(el, 'invFrom', 'invFromText'); };
ACT.invToChange = function(d, el){ invDateTyping(el, 'invTo', 'invToText'); };
ACT.invQ = function(d, el){ S.ui.invQ = el.value; S.ui.invLimit = 60; clearTimeout(S.ui.invT); S.ui.invT = setTimeout(render, 250); };
ACT.invMore = function(){ S.ui.invLimit = (S.ui.invLimit || 60) + 100; render(); };

SCREENS.invoice = function(){
  var inv = S.params.inv;
  var head = invoiceHead(inv);
  var lines = invoiceLines(inv);
  if (!head && !lines.length) return pageHead('فاتورة', '') + emptyBox('receipt', 'الفاتورة غير موجودة');
  var total = head ? n(head.total) : sumBy(lines, 'total');
  var disc = head ? n(head.discount) : sumBy(lines, 'discount');
  var pay = T('customer_payment').filter(function(p){ return String(p.invoice) === String(inv); });
  var cust = pay.length ? pay[0].name : 'عميل نقدي';
  var date = head ? head.invoice_date : lines[0].date;
  var h = pageHead('فاتورة ' + esc(inv), fmtDate(date) + ' · ' + esc(cust) + ((head && head.user) ? ' · المستخدم: ' + esc(head.user) : ''),
    '<button class="btn sm" data-act="back">رجوع</button>');
  h += '<div class="kpis" style="grid-template-columns:repeat(3,1fr)">' +
    kpi('الإجمالي', fmt(total), 'ج.م', 'brand') +
    kpi('الخصم', fmt(disc), '') +
    kpi('القطع', fmt(sumBy(lines, 'count')), '') + '</div>';
  var trs = lines.map(function(l){
    return { cells: [ esc(l.item_name), fmt(l.count), fmt(l.price), n(l.discount) ? fmt(l.discount) : '—', '<b>' + fmt(lineNet(l)) + '</b>' ] };
  });
  h += '<div class="card">' + tableHTML([{label:'الصنف'},{label:'الكمية',cls:'num'},{label:'السعر',cls:'num'},{label:'الخصم',cls:'num'},{label:'الإجمالي',cls:'num'}], trs) + '</div>';
  h += '<div class="card"><div class="btn-row">' +
    '<button class="btn" data-act="invPreview" data-inv="' + esc(inv) + '">معاينة</button>' +
    '<button class="btn primary" data-act="printInv" data-inv="' + esc(inv) + '">طباعة</button>' +
    '<button class="btn" data-act="retFromInv" data-inv="' + esc(inv) + '">مرتجع من الفاتورة</button>' +
    (isAdminUser() ? '<button class="btn" data-act="invEdit" data-inv="' + esc(inv) + '">تعديل</button>' : '') +
    '<button class="btn danger" data-act="delInv" data-inv="' + esc(inv) + '">حذف</button>' +
  '</div></div>';
  return h;
};
ACT.back = function(){ history.back(); };
ACT.printInv = function(d){ printHTML(receiptHTML(d.inv)); };
/* ---------- تعديل فاتورة (مدير فقط) — إلغاء تأثير القديمة ثم حفظ الجديدة ---------- */
function isAdminUser(){
  try { return !!(S.user && S.user.perms && String(S.user.perms.admin) === '1'); } catch(e){ return false; }
}
ACT.invEdit = function(d){
  if (!isAdminUser()) return toast('تعديل الفاتورة للمدير فقط', 'bad');
  var inv = String(d.inv || '');
  var head = invoiceHead(inv), lines = invoiceLines(inv);
  if (!lines.length) return toast('الفاتورة مش موجودة', 'bad');
  if (T('back_sales').some(function(r){ return String(r.invoice) === inv; }))
    return toast('الفاتورة عليها مرتجع — مينفعش تتعدل. اعمل مرتجع جديد بدل التعديل', 'bad');
  /* 2.1.65: كل فاتورة نقدية بيتسجل لها سطر دفعة تلقائي — ده مش «تحصيل منفصل» ومش بيمنع التعديل */
  var pays = T('customer_payment').filter(function(r){ return String(r.invoice) === inv; });
  var invTotal = head ? n(head.total) : lines.reduce(function(a, l){ return a + n(l.total); }, 0);
  var extraPays = pays.filter(function(r){
    var own = Math.abs(n(r.paid) - invTotal) < 0.01 && /اجمالى قيمة الفاتورة|دفعة على فاتورة آجلة/.test(String(r.description || ''));
    return !own;
  });
  if (extraPays.length)
    return toast('الفاتورة عليها تحصيل/دفعات منفصلة — مينفعش تتعدل. استخدم المرتجع أو امسح الدفعة الأول', 'bad');
  if (S.cart && S.cart.length) return toast('فيه فاتورة مفتوحة على الشاشة — احفظها أو امسحها الأول', 'bad');
  S.cart = lines.map(function(l){
    var it = findItem(l.item_id) || {};
    return { itemId: l.item_id, name: l.item_name, code: it.code || l.item_code || '', price: n(l.price),
             qty: n(l.count), cost: n(it.itemCost), disc: n(l.discount), unit: it.unit || 'قطعة', expire: it.expire };
  });
  S.cartDiscount = head ? n(head.discount) : 0;
  S.editInv = inv;
  S.cartCustomer = (head && head.customer) ? head.customer : 'عميل نقدي';
  go('pos');
  toast('بتعدل الفاتورة ' + inv + ' — عدّل واحفظ، والقديمة هتتلغي وتتحسب من جديد', 'warn');
};
/* معاينة الفاتورة قبل الطباعة */
ACT.invPreview = function(d){
  var h = '';
  try { h = receiptHTML(d.inv); } catch(e){ h = ''; }
  if (!h) return toast('تعذّر تجهيز الفاتورة', 'bad');
  previewDoc(h, 'معاينة فاتورة ' + d.inv);
};
ACT.delInv = function(d){
  if (typeof need === 'function' ? !need('editOrder','حذف/إلغاء فاتورة') : !can('editOrder')) return;
  var head = invoiceHead(d.inv);
  var day = normDay(head ? head.invoice_date : (invoiceLines(d.inv)[0] || {}).date);
  var old = day && day < nowISO();
  var run = function(reason){
    var res = deleteInvoice(d.inv, reason || '');
    if (!res) return;
    toast('تم حذف الفاتورة', 'ok');
    go('invoices');
  };
  if (old){
    askReason('حذف فاتورة قديمة', 'الفاتورة <b>' + esc(d.inv) + '</b> بتاريخ <b>' + fmtDate(day) + '</b> — تعديل فواتير أيام سابقة يتطلب سببًا مكتوبًا ويُسجَّل في سجل التدقيق.', 'حذف الفاتورة', function(reason){
      confirmBox('تأكيد الحذف', 'تُحذف الفاتورة وتُرجَع الكميات إلى المخزون. هل أنت متأكد؟', 'حذف', function(){ run(reason); }, true);
    });
    return;
  }
  confirmBox('حذف فاتورة', 'سيتم حذف الفاتورة <b>' + esc(d.inv) + '</b> وتُرجَع الكميات إلى المخزون. هل أنت متأكد؟', 'حذف', function(){ run(''); }, true);
};

/* ---------------- الأصناف ---------------- */
var ITEM_TABS = [
  ['list', 'الأصناف'],
  ['add',  'إضافة صنف']
];
function itemFieldsHTML(v){
  return '<div class="field"><label>اسم الصنف</label><input class="inp" id="it-name" data-autofocus value="' + esc(v.name) + '"></div>' +
    '<div class="grid2">' +
      '<div class="field"><label>الكود / الباركود</label><input class="inp" id="it-code" type="text" value="' + esc(v.code) + '"></div>' +
      '<div class="field"><label>الكمية</label><input class="inp" id="it-count" inputmode="decimal" data-dec="3" value="' + esc(v.count) + '"></div>' +
    '</div>' +
    '<div class="field"><label>الوحدة</label><select class="inp" id="it-unit">' +
      unitsList().map(function(u){ return '<option value="' + esc(u) + '"' + (String(v.unit || 'قطعة') === u ? ' selected' : '') + '>' + esc(u) + '</option>'; }).join('') +
    '</select></div>' +
    '<div class="grid2">' +
      '<div class="field"><label>سعر الشراء</label><input class="inp" id="it-cost" inputmode="decimal" value="' + esc(v.itemCost) + '"></div>' +
      '<div class="field"><label>سعر البيع</label><input class="inp" id="it-price" inputmode="decimal" value="' + esc(v.itemSellPrice) + '"></div>' +
    '</div>' +
    '<div class="grid2">' +
      '<div class="field"><label>المخزن</label><input class="inp" id="it-stock" value="' + esc(v.stock || 'المعرض') + '"></div>' +
      '<div class="field"><label>حد التنبيه</label><input class="inp" id="it-alert" inputmode="decimal" value="' + esc(v.alert) + '"></div>' +
    '</div>' +
    '<div class="field"><label class="chk" style="margin-bottom:4px"><input type="checkbox" id="it-noexp"' + (noExpire(v.expire) ? ' checked' : '') + ' data-act="itNoExpire"> بدون صلاحية</label></div>' +
    '<div class="field" id="it-exp-wrap"' + (noExpire(v.expire) ? ' style="display:none"' : '') + '><label>تاريخ انتهاء الصلاحية</label>' +
      dateInputHTML(noExpire(v.expire) ? '' : expireDate(v.expire), 'itExpire', ' readonly') + '</div>';
}
function itemTabsHTML(tab){
  var h = '<div class="tabs">';
  var unlb = 0;
  try { unlb = unlinkedBarcodes().length; } catch(e){}
  ITEM_TABS.forEach(function(t){
    var lbl = t[1] + (t[0] === 'bars' && unlb ? ' (' + fmt(unlb) + ')' : '');
    h += '<button class="tab ' + (tab === t[0] ? 'on' : '') + '" data-act="itemTab" data-t="' + t[0] + '">' + lbl + '</button>';
  });
  return h + '</div>';
}
SCREENS.items = function(){
  var tab = S.ui.itemsTab || 'list';
  var q = (S.ui.itemQ || '').trim().toLowerCase();
  var all = T('item').slice().sort(function(a, b){ return String(a.name).localeCompare(String(b.name), 'ar'); });
  var h = '';
  if (tab === 'list'){
    var rows = all;
    if (q) rows = rows.filter(function(it){
      return String(it.name).toLowerCase().indexOf(q) >= 0 || String(it.code).indexOf(q) >= 0;
    });
    var unlHead = 0;
    try { unlHead = unlinkedBarcodes().length; } catch(e){}
    h = pageHead('الأصناف', rows.length + ' صنف',
      '<button class="btn sm" data-act="itemTab" data-t="bars">الباركودات' + (unlHead ? ' (' + fmt(unlHead) + ')' : '') + '</button>' +
      '<button class="btn primary sm" data-act="itemTab" data-t="add">＋ إضافة صنف</button>');
    h += '<div class="search"><input class="inp" placeholder="بحث بالاسم أو الكود" value="' + esc(S.ui.itemQ || '') + '" data-act="itemQ"></div>';
    var expF = S.ui.itemExp || '';
    var expCount = { soon: 0, expired: 0 };
    T('item').forEach(function(it){ var st = expireState(it.expire); if (st === 'soon') expCount.soon++; if (st === 'expired') expCount.expired++; });
    h += '<div class="tabs" style="margin-bottom:8px">' +
      [['', 'الكل'], ['soon', 'قارب على الانتهاء (' + expCount.soon + ')'], ['expired', 'منتهي (' + expCount.expired + ')']].map(function(f){
        return '<button class="tab ' + (expF === f[0] ? 'on' : '') + '" data-act="itemExpFilter" data-k="' + f[0] + '">' + f[1] + '</button>';
      }).join('') + '</div>';
    if (expF) rows = rows.filter(function(it){ return expireState(it.expire) === expF; });
    /* الصف الجديد لازم يكون داخل الجزء المعروض عشان يروح له بالسكرول ويبرزه */
    var lim = parseInt(S.ui.itemsShown || 200, 10);
    var fr = S.ui.focusRow;
    if (fr && fr.t === 'item'){
      for (var fi = 0; fi < rows.length; fi++){
        if (String(rows[fi].id) === String(fr.id)){ if (fi >= lim) lim = fi + 25; break; }
      }
    }
    var shown = rows.slice(0, lim);
    var trs = shown.map(function(it){
      return {
        attrs: ' class="rowlink" data-act="itemEdit" data-id="' + esc(it.id) + '"',
        cells: [
          '<b>' + esc(it.name) + '</b>' + (n(it.count) <= 0 ? ' <span class="pill bad">خلص</span>' : ''),
          esc(it.code),
          '<b>' + qtyUnit(it.count, itemUnit(it)) + '</b>',
          fmt(it.itemCost),
          fmt(it.itemSellPrice),
          esc(it.stock || ''),
          expireBadge(it.expire)
        ]
      };
    });
    h += '<div class="card">' + tableHTML([{label:'الصنف'},{label:'الكود'},{label:'الكمية',cls:'num'},{label:'سعر الشراء',cls:'num'},{label:'سعر البيع',cls:'num'},{label:'المخزن'},{label:'الصلاحية'}], trs, {icon:'tag', empty:'لا توجد أصناف'}) + '</div>';
    if (rows.length > shown.length)
      h += '<div style="margin:8px 0"><button class="btn sm" data-act="itemsMore">عرض المزيد (' + fmt(rows.length - shown.length) + ' صنف باقي)</button></div>';
    return h;
  }
  if (tab === 'new' || tab === 'add'){
    tab = 'add';
    h = pageHead('الأصناف', 'إضافة صنف', '');
    h += '<div class="card"><div class="card-h"><h2>إضافة صنف</h2>' +
      '<div class="spacer"></div><button class="btn sm ghost" data-act="itemTab" data-t="list">رجوع للقائمة</button></div>' +
      itemFieldsHTML({ name:'', code:'', count:'0', itemCost:'', itemSellPrice:'', stock:'المعرض', expire:'بدون صلاحية', alert:'0' }) +
      '<div style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap">' +
        '<button class="btn primary" data-act="itemSave" data-id="">حفظ بس</button>' +
        '<button class="btn" data-act="itemSave" data-id="" data-barcode="1">حفظ وطباعة باركود</button>' +
        '<button class="btn" data-act="itemTab" data-t="list">إلغاء</button>' +
      '</div></div>';
    return h;
  }
  if (tab === 'bars'){
    var bars = T('barcodes');
    var idx = itemsIndex();
    var unl = [], lnk = [];
    bars.forEach(function(b, bi){ b.__i = bi; (idx[barItemId(b)] ? lnk : unl).push(b); });
    var f = S.ui.barFilter || '';
    var bq = (S.ui.barQ || '').trim().toLowerCase();
    h = pageHead('الأصناف', 'الباركودات',
      '<button class="btn primary sm" data-act="barNew">＋ إضافة باركود</button>' +
      '<button class="btn sm" data-act="barPrintSel">طباعة ملصقات المحدد</button>' +
      '<button class="btn sm ghost" data-act="labelSettings">إعدادات الباركود</button>' +
      '<button class="btn sm ghost" data-act="itemTab" data-t="list">رجوع للأصناف</button>');
    h += '<div class="kpis" style="grid-template-columns:repeat(3,1fr)">' +
      kpi('باركودات', fmt(bars.length), 'باركود إضافي غير كود الصنف') +
      kpi('مربوطة بصنف', fmt(lnk.length), 'بتشتغل في البيع', lnk.length ? 'ok' : '') +
      kpi('غير مربوطة', fmt(unl.length), 'مش بتشتغل لحد ما تربطها', unl.length ? 'bad' : 'ok') + '</div>';
    h += '<div class="tabs" style="margin-bottom:8px">' +
      [['', 'الكل (' + fmt(bars.length) + ')'], ['un', 'غير مربوطة (' + fmt(unl.length) + ')'], ['ok', 'مربوطة (' + fmt(lnk.length) + ')']].map(function(x){
        return '<button class="tab ' + (f === x[0] ? 'on' : '') + '" data-act="barFilter" data-k="' + x[0] + '">' + x[1] + '</button>';
      }).join('') + '</div>';
    h += '<div class="search"><input class="inp" placeholder="بحث بالباركود أو اسم الصنف" value="' + esc(S.ui.barQ || '') + '" data-act="barQ"></div>';
    var list = f === 'un' ? unl.slice() : (f === 'ok' ? lnk.slice() : bars.slice());
    if (bq) list = list.filter(function(b){
      var own = idx[barItemId(b)];
      return String(b.bars).toLowerCase().indexOf(bq) >= 0 || (own && String(own.name).toLowerCase().indexOf(bq) >= 0);
    });
    var shownB = list.slice(0, parseInt(S.ui.barShown || 200, 10));
    var trs = shownB.map(function(b){
      var own = idx[barItemId(b)];
      return {
        attrs: ' data-i="' + b.__i + '"',
        cells: [
          (own ? '<input type="checkbox" data-act="barSelToggle" data-id="' + esc(own.id) + '"' + ((S.ui.barSel||{})[String(own.id)] ? ' checked' : '') + '>' : ''),
          '<b style="font-family:monospace">' + esc(b.bars) + '</b>',
          own ? esc(own.name) : '<span class="pill bad">غير مربوط</span>',
          own ? '<span class="pill ok">مربوط</span>' : '<span class="pill bad">مش بيشتغل</span>',
          own ? '<button class="btn sm ghost" data-act="barUnlink" data-i="' + b.__i + '">فصل</button>' :
                 '<button class="btn sm primary" data-act="barLink" data-i="' + b.__i + '">ربط بصنف</button>',
          '<button class="btn sm ghost" data-act="barDel" data-i="' + b.__i + '">حذف</button>' +
          (own ? '<button class="btn sm" data-act="itemBarcode" data-id="' + esc(own.id) + '" title="طباعة ملصق">ملصق</button>' : '')
        ]
      };
    });
    h += '<div class="card">' + tableHTML([{label:'تحديد'},{label:'الباركود'},{label:'الصنف'},{label:'الحالة'},{label:''},{label:''},{label:''}], trs, {icon:'barcode', empty: f === 'un' ? 'كل الباركودات مربوطة' : 'لا توجد باركودات إضافية'}) + '</div>';
    if (list.length > shownB.length)
      h += '<div style="margin:8px 0"><button class="btn sm" data-act="barMore">عرض المزيد (' + fmt(list.length - shownB.length) + ' باركود باقي)</button></div>';
    h += '<div class="tsub" style="margin-top:8px;line-height:1.6">كود الصنف نفسه هو باركوده الأساسي. ' +
      'الباركودات الإضافية هنا بتشتغل في البيع لما تمسحها، ولو أكتر من صنف ليه نفس الباركود البرنامج بيسألك تختار مين — ' +
      'ومافيش أي كود بيتغيّر أوتوماتيك.</div>';
    return h;
  }
  if (tab === 'qty'){
    var qq = (S.ui.itemQtyQ || '').trim().toLowerCase();
    var list = all;
    if (qq) list = list.filter(function(it){
      return String(it.name).toLowerCase().indexOf(qq) >= 0 || String(it.code).indexOf(qq) >= 0;
    });
    var sel = S.ui.itemQtySel ? findItem(S.ui.itemQtySel) : null;
    h = pageHead('الأصناف', 'إضافة كمية لصنف موجود', '');
    h += '<div class="card"><div class="card-h"><h2>إضافة كمية</h2><div class="spacer"></div>' +
      '<span class="hint">اختار الصنف من القائمة وبعدين اكتب الكمية</span></div>';
    if (sel){
      h += '<div class="note info">الصنف المختار: <b>' + esc(sel.name) + '</b> · الكود ' + esc(sel.code || '—') +
        ' · الكمية الحالية <b>' + fmt(sel.count) + '</b></div>' +
        '<div class="grid2"><div class="field"><label>الكمية المضافة</label>' +
        '<input class="inp" id="it-addqty" inputmode="decimal" data-dec="3" data-autofocus value="' + esc(S.ui.itemQtyVal || '1') + '"></div>' +
        '<div class="field"><label>&nbsp;</label>' +
          '<div class="btn-row" style="flex-wrap:wrap">' +
            '<button class="btn primary" data-act="itemQtyAdd" data-id="' + esc(sel.id) + '">حفظ بس</button>' +
            '<button class="btn" data-act="itemQtyAdd" data-id="' + esc(sel.id) + '" data-barcode="1">حفظ وطباعة باركود</button>' +
          '</div></div></div>' +
        '<div style="margin-top:6px"><button class="btn sm ghost" data-act="itemQtyClear">تغيير الصنف</button></div>';
    } else {
      h += '<div class="search"><input class="inp" placeholder="بحث بالاسم أو الكود" value="' + esc(S.ui.itemQtyQ || '') + '" data-act="itemQtyQ"></div>';
      h += '<div class="tw"><table><thead><tr><th>الصنف</th><th>الكود</th><th class="num">الكمية</th><th></th></tr></thead><tbody>' +
        (list.length ? list.slice(0, 60).map(function(it){
          return '<tr class="rowlink" data-act="itemQtyPick" data-id="' + esc(it.id) + '"><td data-l="الصنف"><b>' + esc(it.name) + '</b></td>' +
            '<td data-l="الكود">' + esc(it.code) + '</td><td data-l="الكمية" class="num">' + fmt(it.count) + '</td>' +
            '<td data-l=""><span class="pill gray">اختار</span></td></tr>';
        }).join('') : '<tr><td colspan="4">' + emptyBox('tag', 'لا توجد أصناف مطابقة') + '</td></tr>') +
        '</tbody></table></div>';
    }
    h += '</div>';
    return h;
  }
  /* إكسل */
  h = pageHead('الأصناف', 'استيراد وتصدير الأصناف بإكسل', '');
  h += '<div class="card"><div class="card-h"><h2>إضافة من إكسل</h2></div>' +
    '<div class="tsub" style="line-height:1.6;margin-bottom:10px">نزّل القالب الأول، اكتب بياناتك من الصف الرابع (صف العنوان والشرح والمثال ما تتغيّرش)، وبعدها استورد. ' +
    'الملف لازم يكون إكسل (.xlsx) بعمود للكود وعمود للاسم وعمود للسعر وعمود للعدد. ' +
    'يضيف الاستيراد أصنافًا جديدة ويحدّث الموجود بنفس الكود — دون حذف أي شيء.</div>' +
    '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
      '<button class="btn primary" data-act="importExcel" data-k="item">استيراد من إكسل</button>' +
      '<button class="btn" data-act="downloadItemTemplate">تنزيل القالب</button>' +
      '<button class="btn" data-act="awgSaveItems">تصدير الأصناف لإكسل</button>' +
      '<button class="btn ghost" data-act="itemTab" data-t="list">رجوع للقائمة</button>' +
    '</div></div>';
  return h;
};
ACT.barSelToggle = function(d, el){
  if (!S.ui.barSel) S.ui.barSel = {};
  var id = String(d.id);
  if (el && el.checked) S.ui.barSel[id] = 1; else delete S.ui.barSel[id];
};
ACT.barPrintSel = function(){
  var sel = Object.keys(S.ui.barSel || {});
  /* مفيش تحديد؟ افتح إعدادات الملصق بدل التوست — الطباعة بس هي اللي بتقفل */
  if (!sel.length) return openLabelPrint([]);
  openLabelPrint(sel);
};
ACT.barFilter = function(d){ S.ui.barFilter = d.k || ''; S.ui.barShown = 200; render(); };
ACT.barQ = function(d, el){ S.ui.barQ = el.value; clearTimeout(S.ui.barT); S.ui.barT = setTimeout(render, 220); };
ACT.barMore = function(){ S.ui.barShown = parseInt(S.ui.barShown || 200, 10) + 200; render(); };
function barPickRows(q){
  var idx = itemsIndex();
  q = String(q || '').trim().toLowerCase();
  var list = T('item').filter(function(it){
    if (!q) return true;
    return String(it.name).toLowerCase().indexOf(q) >= 0 || String(it.code).toLowerCase().indexOf(q) >= 0;
  }).slice(0, 40);
  if (!list.length) return '<div class="tsub" style="padding:10px">لا يوجد صنف مطابق</div>';
  return '<div class="tw" style="max-height:260px;overflow:auto"><table><thead><tr><th>الصنف</th><th>الكود</th><th class="num">المتاح</th><th></th></tr></thead><tbody>' +
    list.map(function(it){
      return '<tr><td><b>' + esc(it.name) + '</b></td><td>' + esc(it.code) + '</td><td class="num">' + fmt(it.count) + '</td>' +
        '<td><button class="btn sm primary" data-act="barPickSet" data-id="' + esc(it.id) + '">اختار</button></td></tr>';
    }).join('') + '</tbody></table></div>';
}
function barPickHTML(){
  var sel = S.ui.barPickId ? findItem(S.ui.barPickId) : null;
  var h = '';
  if (sel) h += '<div class="note ok">الصنف: <b>' + esc(sel.name) + '</b> · الكود ' + esc(sel.code || '—') +
    ' <button class="btn sm ghost" data-act="barPickClear">تغيير</button></div>';
  else h += '<div class="search"><input class="inp" data-act="barPickQ" data-autofocus placeholder="بحث بالاسم أو الكود" value="' + esc(S.ui.barPickQ || '') + '"></div>' +
    '<div id="bar-pick">' + barPickRows(S.ui.barPickQ) + '</div>';
  return h;
}
function barModal(mode, i){
  var linking = mode === 'link';
  var row0 = linking ? T('barcodes')[+i] : null;
  if (linking && !row0) return;
  var body = (linking ? '<div class="note info">الباركود: <b style="font-family:monospace">' + esc(row0.bars) + '</b> — اختار الصنف اللي يخصه</div>' : '') +
    barPickHTML() +
    (!linking ? (S.ui.barPickId ? '<div class="field" style="margin-top:10px"><label>الباركود الجديد</label>' +
      '<input class="inp" id="bar-code" inputmode="text" placeholder="امسح الباركود بالماسح أو اكتبه"></div>' : '') : '');
  var acts = '<button class="btn" data-act="modalClose">إلغاء</button>';
  if (!linking && S.ui.barPickId) acts += '<button class="btn primary" data-act="barNewSave" data-id="' + esc(S.ui.barPickId) + '">حفظ الباركود</button>';
  openModal({ title: linking ? 'ربط باركود بصنف' : 'إضافة باركود لصنف', body: body, actions: acts });
}
ACT.barNew = function(){ S.ui.barPickId = ''; S.ui.barPickQ = ''; S.ui.barLinkI = ''; barModal('new'); };
ACT.barLink = function(d){ S.ui.barPickId = ''; S.ui.barPickQ = ''; S.ui.barLinkI = d.i; barModal('link', d.i); };
ACT.barPickSet = function(d){
  if (S.ui.barLinkI != null && S.ui.barLinkI !== ''){
    var i = +S.ui.barLinkI, b = T('barcodes')[i], it = findItem(d.id);
    if (!b || !it) return;
    var code = String(b.bars).trim();
    var clash = codeConflict(code, it.id);
    if (clash) return toast('الباركود مستخدم في الصنف: <b>' + esc(clash.name) + '</b>', 'bad');
    b.item_id = String(it.id);
    if (b.id == null || b.id === '') b.id = String(it.id);
    try { auditAdd('ربط باركود', 'barcodes', code, '', it.name, ''); } catch(e){}
    S.ui.barLinkI = '';
    save(); closeModal(); toast('تم ربط الباركود بـ ' + it.name, 'ok'); render();
    return;
  }
  S.ui.barPickId = d.id; barModal('new');
};
ACT.barPickClear = function(){ S.ui.barPickId = ''; barModal('new'); };
ACT.barPickQ = function(d, el){
  S.ui.barPickQ = el.value;
  clearTimeout(S.ui.barPickT);
  S.ui.barPickT = setTimeout(function(){
    var p = document.getElementById('bar-pick');
    if (p) p.innerHTML = barPickRows(S.ui.barPickQ);
  }, 200);
};
ACT.barNewSave = function(d){
  var el = document.getElementById('bar-code');
  var code = (el ? el.value : '').trim();
  if (!code) return toast('اكتب الباركود', 'bad');
  var it = findItem(d.id);
  if (!it) return toast('اختار الصنف', 'bad');
  if (String(it.code).trim() === code) return toast('ده كود الصنف نفسه — مافيش داعي تضيفه', 'warn');
  var same = T('barcodes').filter(function(b){ return barItemId(b) === String(it.id) && String(b.bars).trim() === code; })[0];
  if (same) return toast('الباركود ده مسجّل بالفعل لنفس الصنف', 'warn');
  var clash = codeConflict(code, it.id);
  if (clash) return toast('الباركود <b>' + esc(code) + '</b> مستخدم في الصنف: <b>' + esc(clash.name) + '</b> — الأكواد ما تتغيّرش أوتوماتيك', 'bad');
  T('barcodes').push(row('barcodes', { id: it.id, item_id: it.id, bars: code }));
  try { auditAdd('إضافة باركود', 'barcodes', code, '', it.name, ''); } catch(e){}
  save(); closeModal();
  toast('تم ربط الباركود بـ ' + it.name, 'ok');
  render();
};
ACT.barLinkTo = function(){};
ACT.barUnlink = function(d){
  var b = T('barcodes')[+d.i]; if (!b) return;
  var own = findItem(barItemId(b));
  confirmBox('فصل باركود', 'هيتفصل الباركود <b>' + esc(b.bars) + '</b> عن الصنف <b>' + esc(own ? own.name : '') + '</b> وما هيشتغلش في البيع لحد ما تربطه تاني. تمام؟', 'فصل', function(){
    b.item_id = '';
    if (own) b.__oldId = b.id;
    b.id = '';
    try { auditAdd('فصل باركود', 'barcodes', b.bars, own ? own.name : '', 'غير مربوط', ''); } catch(e){}
    save(); closeModal(); toast('تم فصل الباركود', 'ok'); render();
  });
};
ACT.barDel = function(d){
  var b = T('barcodes')[+d.i]; if (!b) return;
  confirmBox('حذف باركود', 'هيتحذف الباركود <b>' + esc(b.bars) + '</b> نهائيًا. تمام؟', 'حذف', function(){
    cur().tables.barcodes = T('barcodes').filter(function(x){ return x !== b; });
    try { auditAdd('حذف باركود', 'barcodes', b.bars, '', 'محذوف', ''); } catch(e){}
    save(); closeModal(); toast('تم الحذف', 'ok'); render();
  }, true);
};
ACT.itemsMore = function(){ S.ui.itemsShown = parseInt(S.ui.itemsShown || 200, 10) + 200; render(); };
ACT.stockMore = function(){ S.ui.stockShown = parseInt(S.ui.stockShown || 200, 10) + 200; render(); };
ACT.stockTab = function(d){ S.ui.stockTab = d.t || 'list'; render(); };
ACT.stockTakeGo = function(){ if (typeof need === 'function' && !need('stock', 'المخزون')) return; S.ui.stockTab = 'take'; render(); };
/* جرد المخزون: عرض للفروق قبل الحفظ، والحفظ يعدّل الكمية ويسجل الفرق في audit — مفيش جدول جديد */
function stockTakeScreen(){
  if (typeof need === 'function' && !need('stock', 'المخزون')) return '<div class="card">' + emptyBox('lock', 'الجرد متاح لمن عنده صلاحية المخزون') + '</div>';
  var q = (S.ui.takeQ || '').trim().toLowerCase();
  var rows = T('item').slice().sort(function(a, b){ return String(a.name).localeCompare(String(b.name), 'ar'); });
  if (q) rows = rows.filter(function(it){ return String(it.name).toLowerCase().indexOf(q) >= 0 || String(it.code).indexOf(q) >= 0; });
  var shown = rows.slice(0, parseInt(S.ui.takeShown || 100, 10));
  var vals = S.ui.takeVals || {};
  var diffs = 0, diffVal = 0, counted = 0;
  Object.keys(vals).forEach(function(id){
    var it = findItem(id); if (!it) return;
    var actual = n(vals[id]);
    if (vals[id] === '' || vals[id] == null) return;
    counted++;
    var d = round2(actual - n(it.count));
    if (Math.abs(d) > 0.001){ diffs++; diffVal += d * n(it.itemCost); }
  });
  var h = pageHead('المخزون', 'جرد — ادخل الكمية الفعلية، الفرق بيتحسب قبل الحفظ',
    '<button class="btn primary sm" data-act="takeSave">حفظ الجرد</button>' +
    '<button class="btn sm" data-act="takeExport">تصدير إكسل</button>' +
    '<button class="btn sm" data-act="takePrint">طباعة ورقة الجرد</button>' +
    '<button class="btn sm" data-act="stockTab" data-t="takes">سجل الجرد</button>' +
    '<button class="btn sm ghost" data-act="stockTab" data-t="list">رجوع للأصناف</button>');
  h += '<div class="kpis" style="grid-template-columns:repeat(3,1fr)">' +
    kpi('أصناف اتعدّت', fmt(counted), 'من ' + fmt(rows.length) + ' صنف') +
    kpi('أصناف فيها فرق', fmt(diffs), diffs ? 'محتاجة مراجعة' : 'مطابقة', diffs ? 'bad' : 'ok') +
    kpi('قيمة الفرق', fmt(round2(diffVal)), diffVal < 0 ? 'عجز' : 'زيادة', diffVal < 0 ? 'bad' : 'ok') + '</div>';
  h += '<div class="search"><input class="inp" placeholder="بحث بالاسم أو الكود" value="' + esc(S.ui.takeQ || '') + '" data-act="takeQ"></div>';
  var trs = shown.map(function(it){
    var v = (vals[it.id] === undefined ? '' : vals[it.id]);
    var d = v === '' ? null : round2(n(v) - n(it.count));
    return { cells: [
      '<b>' + esc(it.name) + '</b><div class="tsub" style="font-size:10.5px">' + esc(it.code) + '</div>',
      fmt(it.count),
      '<input class="inp" style="width:100px;min-height:34px" inputmode="decimal" data-dec="3" data-act="takeVal" data-id="' + esc(it.id) + '" value="' + esc(v) + '" placeholder="—">',
      d === null ? '—' : '<b style="color:' + (d < 0 ? '#b91c1c' : (d > 0 ? '#15803d' : '#334155')) + '">' + (d > 0 ? '+' : '') + fmt(d) + '</b>',
      d === null ? '—' : fmt(round2(d * n(it.itemCost)))
    ] };
  });
  h += '<div class="card">' + tableHTML([{label:'الصنف'},{label:'المسجل',cls:'num'},{label:'الفعلي'},{label:'الفرق',cls:'num'},{label:'قيمة الفرق',cls:'num'}],
    trs, {icon:'box', empty:'لا توجد أصناف'}) + '</div>';
  if (rows.length > shown.length)
    h += '<div style="margin:8px 0"><button class="btn sm" data-act="takeMore">عرض المزيد (' + fmt(rows.length - shown.length) + ' صنف باقي)</button></div>';
  h += '<div class="tsub" style="margin-top:8px;line-height:1.6">الحفظ بيعدّل كمية كل صنف للفعلي اللي كتبته، ويسجّل الفرق (المسجل · الفعلي · الفرق · المستخدم · الوقت) في سجل التدقيق. الأصناف اللي سايبها فاضية مش هتتغير.</div>';
  return h;
}
ACT.takeQ = function(d, el){ S.ui.takeQ = el.value; clearTimeout(S.ui.takeT); S.ui.takeT = setTimeout(render, 220); };
ACT.takeMore = function(){ S.ui.takeShown = parseInt(S.ui.takeShown || 100, 10) + 100; render(); };
ACT.takeVal = function(d, el){
  if (!S.ui.takeVals) S.ui.takeVals = {};
  S.ui.takeVals[d.id] = String(el.value || '').trim();
  clearTimeout(S.ui.takeT2);
  S.ui.takeT2 = setTimeout(render, 400);
};
ACT.takeSave = function(){
  if (typeof need === 'function' && !need('stock', 'المخزون')) return;
  var vals = S.ui.takeVals || {};
  var changed = [];
  Object.keys(vals).forEach(function(id){
    var it = findItem(id);
    if (!it) return;
    var raw = String(vals[id] === undefined ? '' : vals[id]).trim();
    if (raw === '') return;
    var actual = n(raw);
    var d = round2(actual - n(it.count));
    if (Math.abs(d) < 0.001) return;
    changed.push({ it: it, actual: actual, d: d, before: n(it.count) });
  });
  if (!changed.length) return toast('مفيش فروق — عدّل كمية أو اكتب الفعلي الأول', 'warn');
  confirmBox('حفظ الجرد', 'هيتعدّل ' + countNoun(changed.length, ['صنف واحد', 'صنفان', 'أصناف', 'صنفًا', 'صنف']) +
    ' وتسجيل الفرق في سجل التدقيق. تمام؟', 'حفظ', function(){
    opWrite('جرد', function(){
      changed.forEach(function(c){
        txSet(c.it, 'count', s(round2(c.actual)));
        auditAdd('جرد', 'item', c.it.code || '', c.it.name,
          'المسجل ' + fmt(c.before) + ' · الفعلي ' + fmt(c.actual) + ' · الفرق ' + (c.d > 0 ? '+' : '') + fmt(c.d), '');
      });
      return true;
    }, 'stock');
    S.ui.takeVals = {};
    render();
    toast('تم حفظ الجرد — ' + countNoun(changed.length, ['صنف واحد', 'صنفان', 'أصناف', 'صنفًا', 'صنف']), 'ok');
  });
};
/* ---------- جرد: تصدير إكسل (CSV بترميز UTF-8 BOM) ---------- */
function takeRowsNow(){
  var vals = S.ui.takeVals || {};
  var out = [];
  T('item').forEach(function(it){
    var has = Object.prototype.hasOwnProperty.call(vals, it.id) && String(vals[it.id]).trim() !== '';
    if (!has) return;
    var actual = n(vals[it.id]);
    var d = round2(actual - n(it.count));
    out.push({ name: it.name, code: it.code, saved: n(it.count), actual: actual, diff: d,
      value: round2(d * n(it.itemCost)), state: Math.abs(d) < 0.001 ? 'مطابق' : (d < 0 ? 'عجز' : 'زيادة'), user: currentUserName() });
  });
  return out;
}
ACT.takeExport = function(){
  var rows = takeRowsNow();
  if (!rows.length){
    /* مفيش قيم مدخلة → نصدّر الأصناف كلها بكمياتها المسجلة */
    rows = T('item').map(function(it){ return { name: it.name, code: it.code, saved: n(it.count), actual: n(it.count), diff: 0, value: 0, state: 'مطابق', user: currentUserName() }; });
  }
  var day = nowISO();
  var head = ['الصنف', 'الكود', 'الكمية المسجلة', 'الفعلي', 'الفرق', 'قيمة الفرق', 'الحالة', 'المستخدم', 'التاريخ'];
  var lines = [head.join(',')].concat(rows.map(function(r){
    return [r.name, r.code, r.saved, r.actual, r.diff, r.value, r.state, r.user, day].map(function(x){
      var v = String(x == null ? '' : x);
      return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v;
    }).join(',');
  }));
  var csv = '\ufeff' + lines.join('\r\n');
  try {
    var blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'جرد-' + day + '.csv';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function(){ URL.revokeObjectURL(a.href); }, 3000);
    toast('تم تصدير ' + rows.length + ' صنف — الملف يفتح في Excel بالعربي', 'ok');
  } catch(e){ toast('تعذّر التصدير: ' + (e && e.message ? e.message : e), 'bad'); }
};
/* ورقة جرد A4 */
ACT.takePrint = function(){
  var rows = takeRowsNow();
  var info = shopInfo();
  var day = nowISO();
  var diffs = rows.filter(function(r){ return r.state !== 'مطابق'; });
  var deficit = round2(diffs.filter(function(r){ return r.diff < 0; }).reduce(function(a, r){ return a + Math.abs(r.value); }, 0));
  var surplus = round2(diffs.filter(function(r){ return r.diff > 0; }).reduce(function(a, r){ return a + r.value; }, 0));
  var body = '<div class="a4" style="font-family:Cairo,Arial;padding:10px">' +
    '<h2 style="margin:0 0 4px">' + esc(cleanShopName(info.name) || 'ورقة جرد') + '</h2>' +
    '<div style="font-size:12px;margin-bottom:6px">جرد المخزون — ' + fmtDate(day) + ' · المستخدم: ' + esc(currentUserName()) + '</div>' +
    '<table style="width:100%;border-collapse:collapse;font-size:12px"><thead><tr>' +
    ['الصنف','الكود','المسجل','الفعلي','الفرق','قيمة الفرق','الحالة'].map(function(x){ return '<th style="border-bottom:1px solid #999;padding:4px;text-align:right">' + x + '</th>'; }).join('') +
    '</tr></thead><tbody>' +
    rows.map(function(r){
      return '<tr><td style="border-bottom:1px solid #eee;padding:3px">' + esc(r.name) + '</td>' +
        '<td style="border-bottom:1px solid #eee;padding:3px">' + esc(r.code) + '</td>' +
        '<td style="border-bottom:1px solid #eee;padding:3px;text-align:center">' + fmt(r.saved) + '</td>' +
        '<td style="border-bottom:1px solid #eee;padding:3px;text-align:center">' + fmt(r.actual) + '</td>' +
        '<td style="border-bottom:1px solid #eee;padding:3px;text-align:center">' + (r.diff > 0 ? '+' : '') + fmt(r.diff) + '</td>' +
        '<td style="border-bottom:1px solid #eee;padding:3px;text-align:center">' + fmt(r.value) + '</td>' +
        '<td style="border-bottom:1px solid #eee;padding:3px;text-align:center">' + r.state + '</td></tr>';
    }).join('') + '</tbody></table>' +
    '<div style="margin-top:8px;font-size:12px">' +
      'عدد الأصناف: <b>' + fmt(rows.length) + '</b> · فيها فرق: <b>' + fmt(diffs.length) + '</b> · ' +
      'إجمالي العجز: <b>' + fmt(deficit) + '</b> · إجمالي الزيادة: <b>' + fmt(surplus) + '</b> · صافي الفرق: <b>' + fmt(round2(surplus - deficit)) + '</b>' +
    '</div>' +
    '<div style="margin-top:16px;font-size:12px">اللي عمل الجرد: <b>' + esc(currentUserName()) + '</b> — التوقيع: ................................</div>' +
    '</div>';
  printA4(body);
};
/* ---------- سجل الجرد: جلسات من audit (نفس المستخدم + نفس الدقيقة) ---------- */
function takeSessions(){
  var g = {};
  T('audit').forEach(function(r){
    if (String(r.action) !== 'جرد') return;
    var ts = String(r.ts || '');
    var key = String(r.user || '') + '|' + ts.slice(0, 16);
    if (!g[key]) g[key] = { key: key, user: String(r.user || ''), ts: ts, rows: [] };
    g[key].rows.push(r);
  });
  return Object.keys(g).map(function(k){ return g[k]; }).sort(function(a, b){ return String(a.ts) < String(b.ts) ? 1 : -1; });
}
function takeSessionDiff(r){
  var m = /الفرق\s*([+-]?[\d.,]+)/.exec(String(r.after || ''));
  return m ? n(String(m[1]).replace(/,/g, '')) : 0;
}
function stockTakeLogScreen(){
  var ss = takeSessions();
  var h = pageHead('سجل الجرد', ss.length ? countNoun(ss.length, ['جلسة واحدة', 'جلستان', 'جلسات', 'جلسة']) + ' مسجّلة' : 'مفيش جرد مسجّل',
    '<button class="btn sm ghost" data-act="stockTab" data-t="take">جرد جديد</button>');
  h += '<div class="card">' + tableHTML(
    [{label:'التاريخ والوقت'},{label:'المستخدم'},{label:'أصناف',cls:'num'},{label:'فيها فرق',cls:'num'},{label:'صافي الفرق',cls:'num'},{label:''}],
    ss.map(function(x){
      var diffs = x.rows.filter(function(r){ return Math.abs(takeSessionDiff(r)) > 0.001; });
      var net = round2(diffs.reduce(function(a, r){ return a + takeSessionDiff(r); }, 0));
      return { cells: [ esc(String(x.ts).replace('T', ' ').slice(0, 16)), esc(x.user || '—'), fmt(x.rows.length), fmt(diffs.length), fmt(net),
        '<button class="btn sm" data-act="takeSession" data-k="' + esc(x.key) + '">تفاصيل</button>' ] };
    }), { icon: 'check', empty: 'مفيش جرد محفوظ بعد — اعمل جرد واحفظه' }) + '</div>';
  return h;
}
ACT.takeSession = function(d){
  var ss = takeSessions();
  var x = null;
  ss.forEach(function(y){ if (y.key === String(d.k)) x = y; });
  if (!x) return;
  openModal({
    title: 'جلسة جرد — ' + String(x.ts).replace('T', ' ').slice(0, 16),
    body: '<div class="note info">المستخدم: <b>' + esc(x.user || '—') + '</b> · ' + fmt(x.rows.length) + ' صنف</div>' +
      '<div class="tw" style="max-height:320px;overflow:auto"><table><thead><tr><th>الصنف</th><th>التفاصيل</th></tr></thead><tbody>' +
      x.rows.map(function(r){ return '<tr><td>' + esc(r.before || '') + '</td><td>' + esc(r.after || '') + '</td></tr>'; }).join('') +
      '</tbody></table></div>',
    actions: '<button class="btn" data-act="modalClose">إغلاق</button>' +
      '<button class="btn" data-act="takeSessionCsv" data-k="' + esc(x.key) + '">تصدير إكسل</button>' +
      '<button class="btn primary" data-act="takeSessionPrint" data-k="' + esc(x.key) + '">طباعة</button>'
  });
};
ACT.takeSessionCsv = function(d){
  var ss = takeSessions(), x = null;
  ss.forEach(function(y){ if (y.key === String(d.k)) x = y; });
  if (!x) return;
  var lines = [['الصنف','التفاصيل','المستخدم','الوقت'].join(',')].concat(x.rows.map(function(r){
    return [String(r.before || ''), String(r.after || ''), String(r.user || ''), String(r.ts || '')].map(function(v){
      return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v;
    }).join(',');
  }));
  var csv = '\ufeff' + lines.join('\r\n');
  var blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
  var a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'جلسة-جرد-' + String(x.ts).replace(/[:T]/g, '-').slice(0, 16) + '.csv';
  document.body.appendChild(a); a.click(); a.remove();
  toast('تم تصدير الجلسة', 'ok');
};
ACT.takeSessionPrint = function(d){
  var ss = takeSessions(), x = null;
  ss.forEach(function(y){ if (y.key === String(d.k)) x = y; });
  if (!x) return;
  var info = shopInfo();
  printHTML('<div class="a4" style="font-family:Cairo,Arial;padding:10px"><h2 style="margin:0 0 4px">' + esc(cleanShopName(info.name) || '') + '</h2>' +
    '<div style="font-size:12px;margin-bottom:6px">جلسة جرد — ' + esc(String(x.ts).replace('T', ' ').slice(0, 16)) + ' · ' + esc(x.user || '') + '</div>' +
    '<table style="width:100%;border-collapse:collapse;font-size:12px"><thead><tr><th style="border-bottom:1px solid #999;text-align:right;padding:4px">الصنف</th><th style="border-bottom:1px solid #999;text-align:right;padding:4px">التفاصيل</th></tr></thead><tbody>' +
    x.rows.map(function(r){ return '<tr><td style="border-bottom:1px solid #eee;padding:3px">' + esc(r.before || '') + '</td><td style="border-bottom:1px solid #eee;padding:3px">' + esc(r.after || '') + '</td></tr>'; }).join('') +
    '</tbody></table></div>');
};

ACT.takePrintOld = function(){
  var today = nowISO();
  var rows = T('audit').filter(function(r){ return String(r.action) === 'جرد' && String(r.ts || '').slice(0, 10) === today; });
  var info = shopInfo();
  var body = '<div class="a4"><h2>' + esc(info.name || '') + '</h2><div class="meta">نتيجة الجرد — ' + fmtDate(today) + '</div>' +
    '<table><thead><tr><th>الصنف</th><th>الكود</th><th>المسجل</th><th>الفعلي</th><th>الفرق</th><th>المستخدم</th><th>الوقت</th></tr></thead><tbody>';
  rows.forEach(function(r){
    body += '<tr><td>' + esc(r.before || '') + '</td><td>' + esc(r.ref || '') + '</td><td colspan="3">' + esc(r.after || '') + '</td><td>' + esc(r.user || '') + '</td><td>' + esc(String(r.ts || '').slice(11, 16)) + '</td></tr>';
  });
  body += '</tbody></table><div style="font-size:11px;color:#555;margin-top:6px">عدد الأصناف: ' + fmt(rows.length) + '</div></div>';
  if (!rows.length) return toast('مفيش جرد محفوظ النهارده', 'warn');
  printA4(body);
};
function stockMovesScreen(){
  var from = S.ui.mvFrom || addDays(nowISO(), -30), to = S.ui.mvTo || nowISO();
  var q = (S.ui.mvQ || '').trim().toLowerCase();
  var kind = S.ui.mvKind || '';
  var moves = stockMoves(from, to, q, kind);
  var inn = moves.filter(function(m){ return m.qty > 0; }).reduce(function(a, m){ return a + m.qty; }, 0);
  var outQ = moves.filter(function(m){ return m.qty < 0; }).reduce(function(a, m){ return a - m.qty; }, 0);
  var h = pageHead('المخزون', 'حركات المخزون من ' + fmtDate(from) + ' إلى ' + fmtDate(to),
    '<button class="btn primary sm" data-act="stockIn">＋ إضافة مخزون</button>' +
    '<button class="btn sm" data-act="stockTab" data-t="list">الأصناف</button>');
  h += '<div class="kpis" style="grid-template-columns:repeat(3,1fr)">' +
    kpi('داخل', fmt(inn), 'شراء ومرتجع وإضافة', 'ok') +
    kpi('خارج', fmt(outQ), 'بيع', 'bad') +
    kpi('صافي الحركة', fmt(round2(inn - outQ)), 'داخل − خارج') + '</div>';
  h += '<div class="card tight"><div class="grid2">' +
    '<div class="field" style="margin:0"><label>من</label>' + dateInputHTML(from, 'mvFromChange') + '</div>' +
    '<div class="field" style="margin:0"><label>إلى</label>' + dateInputHTML(to, 'mvToChange') + '</div></div></div>';
  h += '<div class="tabs" style="margin-bottom:8px">' +
    [['', 'الكل'], ['بيع', 'بيع'], ['مرتجع', 'مرتجع'], ['شراء', 'شراء'], ['إضافة مخزون', 'إضافة مخزون']].map(function(x){
      return '<button class="tab ' + (kind === x[0] ? 'on' : '') + '" data-act="mvKind" data-k="' + x[0] + '">' + x[1] + '</button>';
    }).join('') + '</div>';
  h += '<div class="search"><input class="inp" placeholder="بحث بالصنف أو المرجع" value="' + esc(S.ui.mvQ || '') + '" data-act="mvQ"></div>';
  var trs = moves.slice(0, 300).map(function(m){
    var pill = m.qty < 0 ? 'bad' : 'ok';
    return { cells: [ fmtDate(m.date), esc(m.kind), esc(m.item),
      '<b style="color:' + (m.qty < 0 ? '#b91c1c' : '#15803d') + '">' + (m.qty > 0 ? '+' : '') + fmt(m.qty) + '</b>',
      esc(m.ref || '—'), esc(m.user || '—') ] };
  });
  h += '<div class="card">' + tableHTML([{label:'التاريخ'},{label:'النوع'},{label:'الصنف'},{label:'الكمية',cls:'num'},{label:'المرجع'},{label:'المستخدم'}], trs,
    {icon:'box', empty:'لا توجد حركات في الفترة دي'}) + '</div>';
  return h;
}
ACT.mvFromChange = function(d, el){ var v = parseDateText(el.value); if (v) S.ui.mvFrom = v; render(); };
ACT.mvToChange = function(d, el){ var v = parseDateText(el.value); if (v) S.ui.mvTo = v; render(); };
ACT.mvKind = function(d){ S.ui.mvKind = d.k || ''; render(); };
ACT.mvQ = function(d, el){ S.ui.mvQ = el.value; clearTimeout(S.ui.mvT); S.ui.mvT = setTimeout(render, 220); };
/* إضافة مخزون: بتتسجل في جدول المشتريات الأصلي (items_purchases) — مفيش جدول جديد */
ACT.stockIn = function(){
  if (typeof need === 'function' && !need('stock', 'المخزون')) return;
  if (!S.ui.stockInLines) S.ui.stockInLines = [];
  var opts = T('item').slice().sort(function(a, b){ return String(a.name).localeCompare(String(b.name), 'ar'); })
    .map(function(it){ return '<option value="' + esc(it.id) + '">' + esc(it.name) + ' (متاح ' + fmt(it.count) + ')</option>'; }).join('');
  var linesHtml = S.ui.stockInLines.map(function(l, i){
    return '<div class="list-row"><div class="g"><b>' + esc(l.name) + '</b><span>' + fmt(l.qty) + ' × ' + fmt(l.price) + ' = ' + fmt(round2(l.qty * l.price)) + '</span></div>' +
      '<button class="btn sm ghost" data-act="stockInDel" data-i="' + i + '">حذف</button></div>';
  }).join('') || '<div class="tsub">مفيش سطور لسه — اختار صنف واكتب الكمية</div>';
  openModal({
    title: 'إضافة مخزون',
    body: '<div class="field"><label>الصنف</label><select class="inp" id="si-item">' + opts + '</select></div>' +
      '<div class="grid2"><div class="field"><label>الكمية</label><input class="inp" id="si-qty" inputmode="decimal" value="1"></div>' +
      '<div class="field"><label>سعر الشراء (اختياري)</label><input class="inp" id="si-price" inputmode="decimal" placeholder="0"></div></div>' +
      '<div class="grid2"><div class="field"><label>المورد / البيان</label><input class="inp" id="si-sup" placeholder="مثال: إضافة مخزون — جرد"></div>' +
      '<div class="field" style="display:flex;align-items:flex-end"><button class="btn" data-act="stockInAdd">إضافة سطر</button></div></div>' +
      '<div style="margin-top:6px">' + linesHtml + '</div>',
    actions: '<button class="btn" data-act="modalClose">إلغاء</button><button class="btn primary" data-act="stockInSave">حفظ الإضافة</button>'
  });
};
ACT.stockInAdd = function(){
  var id = document.getElementById('si-item').value;
  var it = findItem(id);
  var qty = n(document.getElementById('si-qty').value);
  var price = n(document.getElementById('si-price').value);
  if (!it || qty <= 0) return toast('اختار صنف واكتب كمية صحيحة', 'bad');
  if (!S.ui.stockInLines) S.ui.stockInLines = [];
  S.ui.stockInLines.push({ itemId: it.id, name: it.name, qty: qty, price: price, sup: (document.getElementById('si-sup').value || '').trim() });
  ACT.stockIn();
};
ACT.stockInDel = function(d){
  if (S.ui.stockInLines) S.ui.stockInLines.splice(+d.i, 1);
  ACT.stockIn();
};
ACT.stockInSave = function(){
  if (typeof need === 'function' && !need('stock', 'المخزون')) return;
  var lines = S.ui.stockInLines || [];
  if (!lines.length) return toast('ضيف سطر واحد على الأقل', 'bad');
  opWrite('إضافة مخزون', function(){
    lines.forEach(function(l){
      var it = findItem(l.itemId);
      if (!it) return;
      /* حركة مخزون — مش فاتورة شراء: الكمية تزيد والحركة تتسجل في سجل التدقيق، ومجموع المشتريات ما يتغيّرش */
      txSet(it, 'count', s(round2(n(it.count) + l.qty)));
      if (l.price > 0) txSet(it, 'itemCost', s(round2(l.price)));
      auditAdd('إضافة مخزون', 'stock', it.code || '', it.name, '+' + String(n(l.qty)), l.sup || 'إضافة مخزون');
    });
    auditAdd('إضافة مخزون', 'stock', String(lines.length), '', fmt(sumBy(lines, 'qty')) + ' قطعة', '');
    return true;
  }, 'stock');
  S.ui.stockInLines = [];
  closeModal(); render(); toast('تمت إضافة المخزون', 'ok');
};
ACT.itemTab = function(d){ S.ui.itemsTab = d.t || 'list'; S.ui.itemsShown = 200; if (d.t !== 'qty'){ S.ui.itemQtySel = null; } render(); };
ACT.itemQtyQ = function(d, el){ S.ui.itemQtyQ = el.value; clearTimeout(S.ui.itemQtyT); S.ui.itemQtyT = setTimeout(render, 220); };
ACT.itemQtyPick = function(d){ S.ui.itemQtySel = d.id; S.ui.itemQtyVal = '1'; render(); };
ACT.itemQtyClear = function(){ S.ui.itemQtySel = null; render(); };
ACT.itemQtyAdd = function(d){
  var it = findItem(d.id); if (!it) return toast('الصنف غير موجود', 'bad');
  var v = n((document.getElementById('it-addqty') || {}).value);
  if (!v) return toast('اكتب كمية أكبر من صفر', 'bad');
  it.count = s(round2(n(it.count) + v));
  save(); S.ui.itemQtyVal = '1'; render();
  toast('تمت إضافة ' + fmt(v) + ' لـ ' + it.name + ' — الكمية بقت ' + fmt(it.count), 'ok');
  /* حفظ وطباعة باركود: عدد النسخ = الكمية اللي اتضافت (ويقدر يغيّرها) */
  if (d && String(d.barcode) === '1'){
    var copies = Math.max(1, Math.min(500, Math.round(v) || 1));
    setTimeout(function(){ if (typeof openLabelPrint === 'function') openLabelPrint([String(it.id)], { copies: copies }); }, 120);
  }
};
ACT.itemExpFilter = function(d){ S.ui.itemExp = d.k || ''; S.ui.itemsShown = 200; render(); };
ACT.itNoExpire = function(d, el){
  var w = document.getElementById('it-exp-wrap');
  if (w) w.style.display = el.checked ? 'none' : '';
};
ACT.itExpire = function(){};
ACT.itemQ = function(d, el){ S.ui.itemQ = el.value; S.ui.itemsShown = 200; clearTimeout(S.ui.itemT); S.ui.itemT = setTimeout(render, 220); };
ACT.itemNew = function(){ S.ui.itemsTab = 'add'; go('items'); render(); };
ACT.itemEdit = function(d){ itemForm(findItem(d.id)); };
function itemForm(it){
  var isNew = !it;
  var v = it || { name:'', code:'', count:'0', itemCost:'', itemSellPrice:'', stock:'المعرض', expire:'بدون صلاحية', alert:'0' };
  openModal({
    title: isNew ? 'صنف جديد' : 'تعديل صنف',
    body: itemFieldsHTML(v),
    actions: (isNew ? '' : '<button class="btn danger" data-act="itemDel" data-id="' + esc(v.id) + '">حذف</button>' +
      '<button class="btn" data-act="itemBarcode" data-id="' + esc(v.id) + '">باركود</button>') +
      '<button class="btn primary" data-act="itemSave" data-id="' + esc(v.id || '') + '">حفظ بس</button>' +
      '<button class="btn" data-act="itemSave" data-id="' + esc(v.id || '') + '" data-barcode="1">حفظ وطباعة باركود</button>'
  });
}
ACT.itemSave = function(d){
  var name = document.getElementById('it-name').value.trim();
  if (!name) return toast('اكتب اسم الصنف', 'bad');
  var codeEl = document.getElementById('it-code');
  var codeVal = codeEl.value.trim();
  var autoGen = false;
  if (!codeVal && typeof autoCodeOn === 'function' && autoCodeOn() && !(d && d.id)){
    codeVal = nextFreeCode();
    codeEl.value = codeVal;
    autoGen = true;
  }
  if (!codeVal) return toast('اكتب كود أو باركود للصنف', 'bad');
  var clash = codeConflict(codeVal, d && d.id);
  /* كود مولّد تلقائيًا اتكرر؟ نولّد اللي بعده بدل ما نوقف المستخدم — الرسالة تظهر بس للكود اللي هو كتبه بإيده */
  if (clash && autoGen){
    for (var gi = 0; gi < 200 && clash; gi++){ codeVal = nextFreeCode(d && d.id); clash = codeConflict(codeVal, d && d.id); }
    codeEl.value = codeVal;
  }
  if (clash) return toast('الكود <b>' + esc(codeVal) + '</b> مستخدم سابقًا في الصنف: <b>' + esc(clash.name) + '</b> — غيّر الكود', 'bad');
  var noExpEl = document.getElementById('it-noexp');
  if (noExpEl && !noExpEl.checked){
    var expIso = parseDateText((document.getElementById('it-exp-wrap').querySelector('input') || {}).value || '');
    if (!expIso) return toast('اختر تاريخ الصلاحية من التقويم أو علّم «بدون صلاحية»', 'bad');
  }
  var costVal = n(document.getElementById('it-cost').value);
  var sellVal = n(document.getElementById('it-price').value);
  var isEdit = !!(d && d.id);
  if (costVal > 0 && sellVal < costVal && !isEdit){
    return toast('سعر البيع (' + fmt(sellVal) + ') أقل من سعر الشراء (' + fmt(costVal) + ') — الفرق ' + fmt(costVal - sellVal) + ' ج.م. عدّل السعر قبل الحفظ', 'bad');
  }
  var obj = {
    name: name,
    code: codeVal,
    count: s(round2(n(document.getElementById('it-count').value))),
    itemCost: s(round2(costVal)),
    itemSellPrice: s(round2(sellVal)),
    stock: document.getElementById('it-stock').value.trim(),
    alert: s(round2(n(document.getElementById('it-alert').value))),
    unit: (function(){ var u = document.getElementById('it-unit'); return u ? String(u.value || 'قطعة').trim() : 'قطعة'; })(),
    expire: (function(){
      var noExp = document.getElementById('it-noexp');
      if (!noExp || noExp.checked) return 'بدون صلاحية';
      var iso = parseDateText((document.getElementById('it-exp-wrap').querySelector('input') || {}).value || '');
      return iso || '';
    })()
  };
  if (d && d.id){
    var it = findItem(d.id);
    var before = it ? { name: it.name, code: it.code, price: it.itemSellPrice, count: it.count, cost: it.itemCost } : {};
    for (var k in obj) it[k] = obj[k];
    try { auditAdd('تعديل صنف', 'item', obj.code, before.name + ' · ' + fmt(before.price) + ' · ' + before.count,
      obj.name + ' · ' + fmt(obj.itemSellPrice) + ' · ' + obj.count, ''); } catch(e){}
  } else {
    obj.id = uid('item');
    T('item').push(row('item', obj));
    try { auditAdd('إضافة صنف', 'item', obj.code, '', obj.name + ' · ' + fmt(obj.itemSellPrice) + ' · ' + obj.count, ''); } catch(e){}
  }
  save(); closeModal(); S.ui.itemsTab = 'list';
  /* الصنف الجديد يظهر في مكانه في الترتيب، والقايمة تروح عليه وتبارزه — من غير فلترة ولا نط لفوق */
  if (!isEdit) focusNewRow('item', obj.id);
  if (typeof refreshItems === 'function') refreshItems(); else render();
  if (costVal > 0 && sellVal < costVal) toast('تم الحفظ — تنبيه: سعر البيع أقل من سعر الشراء بفرق ' + fmt(costVal - sellVal) + ' ج.م', 'warn');
  else toast('تم الحفظ', 'ok');
  /* حفظ وطباعة باركود: الحفظ تم الأول (الصنف ليه id) وبعدها نافذة الملصق — الإلغاء منها مبيلغيش الحفظ */
  if (d && String(d.barcode) === '1'){
    setTimeout(function(){ if (typeof openLabelPrint === 'function') openLabelPrint([String(obj.id)], { copies: 1 }); }, 120);
  }
};
ACT.itemDel = function(d){
  confirmBox('حذف صنف', 'يُحذف الصنف من القائمة. هل أنت متأكد؟', 'حذف', function(){
    var db = cur();
    var gone = findItem(d.id);
    db.tables.item = T('item').filter(function(r){ return String(r.id) !== String(d.id); });
    try { auditAdd('حذف صنف', 'item', gone ? gone.code : d.id, gone ? gone.name : '', 'محذوف', ''); } catch(e){}
    save(); closeModal();
    if (typeof refreshItems === 'function') refreshItems(); else render();
    toast('تم الحذف', 'ok');
  }, true);
};
/* ACT.itemBarcode اتشال من هنا — النسخة الصح في awg.js (شاشة طباعة الملصقات) */

/* ---------------- المخزون ---------------- */
/* حركات المخزون — من الجداول الأصلية: بيع (daily_sales) · مرتجع (back_sales) · شراء/إضافة (items_purchases) */
function stockMoves(from, to, q, kind){
  var out = [];
  T('daily_sales').forEach(function(r){
    var d = String(r.date || '').slice(0, 10);
    if (d < from || d > to) return;
    out.push({ date: d, kind: 'بيع', item: r.item_name, qty: -n(r.count), ref: r.invoice, user: r.user || '', item_id: r.item_id });
  });
  T('back_sales').forEach(function(r){
    var d = String(r.back_date || '').slice(0, 10);
    if (d < from || d > to) return;
    out.push({ date: d, kind: 'مرتجع', item: r.item, qty: n(r.count), ref: r.sales_invoice || r.invoice, user: r.user || '' });
  });
  T('items_purchases').forEach(function(r){
    var d = String(r.date || '').slice(0, 10);
    if (!d || d < from || d > to) return;
    out.push({ date: d, kind: 'شراء', item: r.name, qty: n(r.qty), ref: r.supplier || '', user: r.user || '' });
  });
  /* إضافة المخزون بقت حركة مخزون في سجل التدقيق — مش فاتورة شراء */
  T('audit').forEach(function(r){
    if (String(r.action) !== 'إضافة مخزون') return;
    var d = String(r.ts || '').slice(0, 10);
    if (!d || d < from || d > to) return;
    out.push({ date: d, kind: 'إضافة مخزون', item: r.before || '', qty: n(String(r.after || '').replace('+', '')), ref: r.reason || '', user: r.user || '' });
  });
  if (kind) out = out.filter(function(m){ return m.kind === kind; });
  if (q) out = out.filter(function(m){ return String(m.item || '').toLowerCase().indexOf(q) >= 0 || String(m.ref || '').toLowerCase().indexOf(q) >= 0; });
  return out.sort(function(a, b){ return a.date < b.date ? 1 : (a.date > b.date ? -1 : 0); });
}
SCREENS.stock = function(){
  var tab = S.ui.stockTab || 'list';
  if (tab === 'moves') return stockMovesScreen();
  if (tab === 'take') return stockTakeScreen();
  if (tab === 'takes') return stockTakeLogScreen();
  var sv = stockValue();
  var rows = T('item').slice().sort(function(a, b){ return n(a.count) - n(b.count); });
  var low = rows.filter(function(it){ return n(it.count) <= (n(it.alert) > 0 ? n(it.alert) : 3); });
  var h = pageHead('المخزون', rows.length + ' صنف · ' + (T('stock')[0] ? esc(T('stock')[0].name) : 'المعرض'),
    '<button class="btn primary sm" data-act="stockIn">＋ إضافة مخزون</button>' +
    '<button class="btn sm" data-act="stockTakeGo">جرد المخزون</button>' +
    '<button class="btn sm" data-act="storeNew">＋ مخزن جديد</button>' +
    '<button class="btn sm" data-act="stockTab" data-t="moves">حركات المخزون</button>');
  h += '<div class="tabs" style="margin-bottom:8px">' +
    '<button class="tab on" data-act="stockTab" data-t="list">الأصناف</button>' +
    '<button class="tab" data-act="stockTab" data-t="moves">حركات المخزون</button></div>';
  h += '<div class="kpis" style="grid-template-columns:repeat(3,1fr)">' +
    kpi('قيمة المخزون', fmt(sv.cost), 'بسعر الشراء', 'brand') +
    kpi('بسعر البيع', fmt(sv.sell), 'لو بيع بالكامل') +
    kpi('قاربت على النفاد', fmt(low.length), 'صنف', low.length ? 'bad' : 'ok') + '</div>';
  var stockShown = rows.slice(0, parseInt(S.ui.stockShown || 200, 10));
  var trs = stockShown.map(function(it){
    var st = n(it.count) <= 0 ? '<span class="pill bad">خلص</span>' :
             (n(it.count) <= (n(it.alert) > 0 ? n(it.alert) : 3) ? '<span class="pill warn">قارب</span>' : '<span class="pill ok">متاح</span>');
    return {
      attrs: ' class="rowlink" data-act="stockEdit" data-id="' + esc(it.id) + '"',
      cells: [ '<b>' + esc(it.name) + '</b>' + ' <button class="btn sm ghost" data-act="stockTransfer" data-id="' + esc(it.id) + '">نقل</button>', esc(it.code), fmt(it.count), fmt(round2(n(it.count) * n(it.itemCost))), st ]
    };
  });
  h += '<div class="card">' + tableHTML([{label:'الصنف'},{label:'الكود'},{label:'الكمية',cls:'num'},{label:'قيمة التكلفة',cls:'num'},{label:'الحالة'}], trs, {icon:'box'}) + '</div>';
  if (rows.length > stockShown.length)
    h += '<div style="margin:8px 0"><button class="btn sm" data-act="stockMore">عرض المزيد (' + fmt(rows.length - stockShown.length) + ' صنف باقي)</button></div>';
  return h;
};
ACT.stockEdit = function(d){
  var it = findItem(d.id); if (!it) return;
  openModal({
    title: 'تعديل كمية: ' + it.name,
    body: '<div class="field"><label>الكمية الحالية</label><input class="inp" id="sk-count" inputmode="decimal" data-dec="3" data-autofocus value="' + esc(it.count) + '"></div>' +
      '<div class="note info">يُسجَّل التعديل هنا في المخزون فورًا.</div>',
    actions: '<button class="btn" data-act="modalClose">إلغاء</button><button class="btn primary" data-act="stockSave" data-id="' + esc(d.id) + '">حفظ</button>'
  });
};
ACT.stockSave = function(d){
  var it = findItem(d.id); if (!it) return;
  it.count = s(round2(n(document.getElementById('sk-count').value)));
  save(); closeModal(); render(); toast('تم تحديث الكمية', 'ok');
};
