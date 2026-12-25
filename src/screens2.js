/* ============================================================
   screens (2): المرتجعات · المشتريات · المصروفات · الحسابات
                · المعلقة · التقارير · الإعدادات · المزيد
   ============================================================ */

/* ---------------- المرتجعات ---------------- */
SCREENS.returns = function(){
  if (typeof can === 'function' && !can('returns'))
    return '<div class="card">' + emptyBox('lock', 'المرتجعات متاحة للمدير أو من عنده صلاحية المرتجعات') + '</div>';
  var mode = S.ui.retMode || 'item';
  var days = retDays();
  var to = nowISO();
  var from = days === 0 ? '2000-01-01' : ymd(new Date(Date.now() - days * 86400000));
  var rangeFrom = (mode === 'item') ? from : (S.ui.retFrom || monthStart(to));
  var rangeTo = (mode === 'item') ? to : (S.ui.retTo || to);
  if (String(rangeFrom) > String(rangeTo)){ var tmp0 = rangeFrom; rangeFrom = rangeTo; rangeTo = tmp0; }
  var h = pageHead('المرتجعات', 'من ' + fmtDate(rangeFrom) + ' إلى ' + fmtDate(rangeTo),
    '<button class="btn ' + (mode === 'item' ? 'primary ' : '') + 'sm" data-act="retMode" data-m="item">＋ مرتجع بالصنف</button>' +
    '<button class="btn ' + (mode === 'invoice' ? 'primary ' : '') + 'sm" data-act="retMode" data-m="invoice">مرتجع بالفاتورة</button>');

  var all = T('back_sales').filter(function(r){
    var d = String(r.back_date || '').slice(0, 10);
    return d >= rangeFrom && d <= rangeTo;
  });
  var total = sumBy(all, 'total');
  var docs = {};
  all.forEach(function(r){ docs[String(r.sales_invoice || '')] = 1; });
  var salesTot = invoiceSalesInRange(rangeFrom, rangeTo);
  h += '<div class="kpis" style="grid-template-columns:repeat(3,1fr)">' +
    kpi('قيمة المرتجعات', fmt(total), 'في الفترة المختارة', total ? 'bad' : 'ok') +
    kpi('عدد المرتجعات', fmt(Object.keys(docs).length), countNoun(all.length, ['صنف واحد', 'صنفان', 'أصناف', 'صنفًا', 'صنف'])) +
    kpi('نسبة من البيع', fmt(salesTot > 0 ? round2(total * 100 / salesTot) : 0) + '%', 'من إجمالي مبيعات الفترة') +
    '</div>';

  var bar = '<div class="card tight"><div class="grid2">' +
      '<div class="field" style="margin:0"><label>بحث</label>' +
        '<input class="inp" placeholder="' + (mode === 'item' ? 'اسم العميل · الموبايل · الصنف · الباركود' : 'بالفاتورة أو العميل أو الصنف') + '" ' +
        'value="' + esc(mode === 'item' ? (S.ui.retItemQ || '') : (S.ui.retQ || '')) + '" data-act="' + (mode === 'item' ? 'retItemQ' : 'retQ') + '"></div>' +
      '<div class="field" style="margin:0"><label>الفترة</label><div style="display:flex;gap:6px;align-items:center">' +
        '<span class="tsub" style="white-space:nowrap">من</span>' + dateInputHTML(rangeFrom, 'retRangeFrom', ' style="flex:1"') +
        '<span class="tsub" style="white-space:nowrap">إلى</span>' + dateInputHTML(rangeTo, 'retRangeTo', ' style="flex:1"') +
      '</div></div></div>' +
    '<div class="btn-row" style="margin-top:6px">' +
      [['1','اليوم'],['7','آخر أسبوع'],['30','آخر شهر'],['0','الكل']].map(function(x){
        return '<button class="btn sm ' + (String(days) === x[0] ? 'primary' : 'ghost') + '" data-act="retDays" data-d="' + x[0] + '">' + x[1] + '</button>';
      }).join('') +
      '<span class="tsub" style="align-self:center;margin-inline-start:8px">الترتيب: الأحدث أولًا</span>' +
    '</div></div>';
  h += bar;

  if (mode === 'item'){
    h += returnSalesHTML();
  } else {
    var rows = all.filter(function(r){
      var q = String(S.ui.retQ || '').trim().toLowerCase();
      if (!q) return true;
      return String(r.invoice || '').toLowerCase().indexOf(q) >= 0 ||
             String(r.sales_invoice || '').toLowerCase().indexOf(q) >= 0 ||
             String(r.customer_name || '').toLowerCase().indexOf(q) >= 0 ||
             String(r.item || '').toLowerCase().indexOf(q) >= 0;
    }).sort(function(a, b){ return String(b.back_date) > String(a.back_date) ? 1 : -1; });
    h += '<div class="card">' + tableHTML([{label:'التاريخ'},{label:'الفاتورة'},{label:'العميل'},{label:'الصنف'},{label:'الكمية',cls:'num'},{label:'المبلغ',cls:'num'},{label:'المستخدم'},{label:'السبب'},{label:''}],
      rows.slice(0, 300).map(function(r){
        return { cells: [
          fmtDate(r.back_date),
          '<b>' + esc(r.invoice || '—') + '</b><div class="tsub" style="font-size:10.5px">' + esc(r.sales_invoice || '') + '</div>',
          esc(r.customer_name || 'نقدى'), esc(r.item), fmt(r.count), '<b>' + fmt(r.total) + '</b>',
          esc(r.user || '—'), esc(r.reason || '—'),
          '<button class="btn sm ghost" data-act="retPrint" data-no="' + esc(r.sales_invoice || '') + '">إيصال</button>'
        ] };
      }), { icon:'return', empty:'لا توجد مرتجعات في الفترة دي' }) + '</div>';
  }

  var docs2 = {};
  all.forEach(function(r){
    var k = String(r.sales_invoice || '');
    if (!docs2[k]) docs2[k] = { no: k, date: r.back_date, customer: r.customer_name || 'نقدى', lines: 0, total: 0, method: r.refund_method || '', invoices: [] };
    docs2[k].lines += 1;
    docs2[k].total = round2(docs2[k].total + n(r.total));
    if (String(r.invoice) && docs2[k].invoices.indexOf(String(r.invoice)) < 0) docs2[k].invoices.push(String(r.invoice));
  });
  var docList = Object.keys(docs2).map(function(k){ return docs2[k]; }).sort(function(a, b){ return String(a.date) < String(b.date) ? 1 : -1; });
  h += '<div class="card"><div class="card-h"><h2>مستندات المرتجعات</h2><div class="spacer"></div>' +
    '<span class="hint">' + countNoun(docList.length, ['مستند واحد', 'مستندان', 'مستندات', 'مستندًا', 'مستند']) + ' في الفترة</span></div>' +
    tableHTML([{label:'رقم المستند'},{label:'التاريخ'},{label:'العميل'},{label:'سطور',cls:'num'},{label:'الإجمالي',cls:'num'},{label:'الاسترداد'},{label:''}],
      docList.slice(0, 200).map(function(x){
        var mth = (x.method === 'debt' || x.method === 'credit') ? 'خصم من الحساب' : (x.method === 'none' ? 'بدون رد' : 'نقدي');
        return { cells: [ '<b>' + esc(x.no) + '</b>', fmtDate(x.date), esc(x.customer), fmt(x.lines), '<b>' + fmt(x.total) + '</b>', mth,
          '<button class="btn sm" data-act="retDocOpen" data-no="' + esc(x.no) + '">تفاصيل</button>' ] };
      }), { icon:'return', empty:'لا توجد مستندات مرتجع في الفترة دي' }) + '</div>';
  return h;
};
ACT.retRangeFrom = function(d, el){ var v = parseDateText(el.value); if (v){ S.ui.retFrom = v; if (String(S.ui.retTo||nowISO()) < v) S.ui.retTo = v; render(); } };
ACT.retRangeTo = function(d, el){ var v = parseDateText(el.value); if (v){ S.ui.retTo = v; if (String(S.ui.retFrom||'') > v) S.ui.retFrom = v; render(); } };

/* ---------- مرتجع بالصنف: بحث بالاسم/الكود/الباركود على سطور البيع ---------- */
function retDays(){ var d = parseInt(S.ui.retDays, 10); return (d === 0 || d > 0) ? d : 30; }
function returnSaleLines(q, days){
  var to = nowISO();
  var from = days === 0 ? '0001-01-01' : ymd(new Date(Date.now() - days * 86400000));
  var heads = {}, debts = {};
  T('invs').forEach(function(x){ heads[String(x.invoice)] = x; });
  T('debt').forEach(function(x){ debts[String(x.invoice)] = x; });
  var out = [];
  T('daily_sales').forEach(function(l){
    var d = String(l.date || '').slice(0, 10);
    if (!d || d < from || d > to) return;
    var head = heads[String(l.invoice)] || {};
    var debt = debts[String(l.invoice)] || {};
    var cust = String(head.customer || debt.name || '').trim();
    var phone = String(debt.phone || '').trim();
    if (phone === 'لايوجد') phone = '';
    if (q){
      var hay = (String(l.item_name || '') + ' ' + String(l.item_code || '') + ' ' + cust + ' ' + phone).toLowerCase();
      if (hay.indexOf(q) < 0) return;
    }
    var left = round3(n(l.count) - n(l.back_count));
    if (left <= 0.0001) return;
    out.push({ inv: String(l.invoice), date: d, itemId: String(l.item_id), name: String(l.item_name || ''),
      code: String(l.item_code || ''), sold: n(l.count), back: n(l.back_count), left: left,
      price: n(l.price), total: n(l.total), net: n(l.count) ? round2(n(l.total) / n(l.count)) : n(l.price),
      customer: cust || 'نقدي', phone: phone, method: String(head.method || 'cash') });
  });
  return out.sort(function(a, b){ return String(a.date) < String(b.date) ? 1 : (String(a.date) > String(b.date) ? -1 : 0); });
}
function retKey(inv, id){ return String(inv) + '|' + String(id); }
function retSelMap(){ if (!S.ui.retSel) S.ui.retSel = {}; return S.ui.retSel; }
function retSelRows(){
  var sel = retSelMap(), out = [];
  returnSaleLines('', 0).forEach(function(r){ if (sel[retKey(r.inv, r.itemId)]) out.push(r); });
  return out;
}
function retSelTotal(){
  var t = 0;
  retSelRows().forEach(function(r){ t = round2(t + round2(r.left * r.net)); });
  return t;
}
function returnSalesHTML(){
  var q = String(S.ui.retItemQ || '').trim().toLowerCase();
  var days = retDays();
  var rows = returnSaleLines(q, days);
  var sel = retSelMap();
  var h = '<div class="card"><div class="card-h"><h2>كل المبيعات القابلة للإرجاع</h2><div class="spacer"></div>' +
    '<span class="hint">' + (rows.length ? countNoun(rows.length, ['سطر واحد', 'سطران', 'سطور', 'سطرًا', 'سطر']) : 'مفيش سطور') + '</span></div>';
  var head = '<tr><th style="width:34px"><input type="checkbox" data-act="retSelAll" title="تحديد كل السطور الظاهرة"></th>' +
    ['التاريخ','الفاتورة','العميل','الصنف','العدد','السعر','الإجمالي','المتبقي للرجوع',''].map(function(x){ return '<th>' + x + '</th>'; }).join('') + '</tr>';
  var body = rows.slice(0, 300).map(function(r){
    var k = retKey(r.inv, r.itemId);
    return '<tr><td><input type="checkbox" data-act="retSel" data-inv="' + esc(r.inv) + '" data-id="' + esc(r.itemId) + '"' + (sel[k] ? ' checked' : '') + '></td>' +
      '<td>' + fmtDate(r.date) + '</td>' +
      '<td><b>' + esc(r.inv) + '</b></td>' +
      '<td>' + esc(r.customer) + (r.phone ? '<div class="tsub" dir="ltr" style="font-size:10.5px">' + esc(r.phone) + '</div>' : '') + '</td>' +
      '<td>' + esc(r.name) + '</td>' +
      '<td class="num">' + fmt(r.sold) + '</td>' +
      '<td class="num">' + fmt(r.net) + (Math.abs(r.net - r.price) > 0.005 ? ' <s style="color:#94a3b8;font-size:10.5px">' + fmt(r.price) + '</s>' : '') + '</td>' +
      '<td class="num">' + fmt(r.total) + '</td>' +
      '<td class="num"><b>' + fmt(r.left) + '</b></td>' +
      '<td><button class="btn sm primary" data-act="retLineOpen" data-inv="' + esc(r.inv) + '" data-id="' + esc(r.itemId) + '">إرجاع</button></td></tr>';
  }).join('');
  h += rows.length
    ? '<div class="tw"><table><thead>' + head + '</thead><tbody>' + body + '</tbody></table></div>'
    : '<div class="empty">مفيش سطور قابلة للإرجاع في الفترة دي — غيّر الفترة أو البحث</div>';
  h += '</div>';
  var picked = retSelRows();
  if (picked.length){
    h += '<div id="ret-bar" class="ret-bar">' +
      '<div class="rb-info"><b>محدد: ' + countNoun(picked.length, ['سطر واحد', 'سطران', 'سطور', 'سطرًا', 'سطر']) + '</b>' +
      '<span>إجمالي الاسترداد ' + fmt(retSelTotal()) + ' ج.م</span></div>' +
      '<button class="btn" data-act="retSelClear">إلغاء التحديد</button>' +
      '<button class="btn primary" data-act="retSelGo">إتمام الإرجاع</button></div>';
  }
  return h;
}
ACT.retSel = function(d, el){
  var sel = retSelMap(), k = retKey(d.inv, d.id);
  if (el && el.checked) sel[k] = 1; else delete sel[k];
  render();
};
ACT.retSelAll = function(d, el){
  var q = String(S.ui.retItemQ || '').trim().toLowerCase();
  var rows = returnSaleLines(q, retDays());
  var sel = retSelMap();
  if (el && el.checked) rows.forEach(function(r){ sel[retKey(r.inv, r.itemId)] = 1; });
  else rows.forEach(function(r){ delete sel[retKey(r.inv, r.itemId)]; });
  render();
};
ACT.retSelClear = function(){ S.ui.retSel = {}; render(); };
ACT.retSelGo = function(){
  var picked = retSelRows();
  if (!picked.length) return toast('حدد سطر واحد على الأقل', 'warn');
  var body = '<div class="note info">مستند مرتجع واحد — ' + countNoun(picked.length, ['سطر واحد', 'سطران', 'سطور', 'سطرًا', 'سطر']) + '</div>' +
    '<div class="tw" style="max-height:300px;overflow:auto"><table><thead><tr><th>الصنف</th><th>الفاتورة</th><th>العميل</th><th class="num">المتاح</th><th>الكمية المرتجعة</th><th class="num">السعر</th><th class="num">الإجمالي</th></tr></thead><tbody>' +
    picked.map(function(r, i){
      return '<tr><td>' + esc(r.name) + '</td><td>' + esc(r.inv) + '</td><td>' + esc(r.customer) + '</td>' +
        '<td class="num">' + fmt(r.left) + '</td>' +
        '<td><input class="inp" style="width:90px;min-height:34px" inputmode="decimal" data-dec="3" id="rs-q' + i + '" value="' + fmtQty(r.left) + '" data-max="' + r.left + '"></td>' +
        '<td class="num">' + fmt(r.net) + '</td><td class="num" id="rs-t' + i + '">' + fmt(round2(r.left * r.net)) + '</td></tr>';
    }).join('') + '</tbody></table></div>' +
    '<div class="grid2" style="margin-top:8px">' +
      '<div class="field"><label>طريقة الاسترداد</label><select class="inp" id="rs-method">' +
        '<option value="cash">نقدي</option><option value="same">نفس طريقة الدفع الأصلية</option><option value="credit">رصيد للعميل</option></select></div>' +
      '<div class="field"><label>سبب الإرجاع (اختياري)</label><input class="inp" id="rs-reason" placeholder="مقاس غلط · عيب صناعة…"></div></div>' +
    '<div class="list-row" style="background:#f8fafc"><div class="g"><b>الإجمالي النهائي</b><span>مجموع الكميات × السعر بعد الخصم</span></div><b id="rs-total">' + fmt(retSelTotal()) + '</b></div>';
  openModal({
    title: 'تأكيد الإرجاع',
    body: body,
    actions: '<button class="btn" data-act="modalClose">إلغاء</button>' +
      '<button class="btn primary" data-act="retSelConfirm">تأكيد الإرجاع</button>'
  });
  S.ui.retPicked = picked;
};
ACT.retSelConfirm = function(){
  var picked = S.ui.retPicked || [];
  if (!picked.length) return closeModal();
  var lines = [], bad = null;
  picked.forEach(function(r, i){
    var el = document.getElementById('rs-q' + i);
    var q = n(el && el.value);
    if (q <= 0) return;
    if (q > r.left + 0.0001){ if (!bad) bad = '«' + r.name + '» المتاح ' + fmt(r.left) + ' بس'; return; }
    lines.push({ itemId: r.itemId, code: r.code || '', name: r.name, qty: q, price: r.price, netPrice: r.net, inv: r.inv, customer: r.customer, phone: r.phone });
  });
  if (bad) return toast('كمية أكبر من المتاح: ' + bad, 'bad');
  if (!lines.length) return toast('مفيش كمية أكبر من صفر في أي سطر', 'warn');
  var method = String((document.getElementById('rs-method') || {}).value || 'cash');
  var res = saveReturn({ lines: lines, customer: picked[0].customer, phone: picked[0].phone,
    reason: String((document.getElementById('rs-reason') || {}).value || ''),
    refundMethod: method === 'same' ? (picked[0].method || 'cash') : method });
  if (!res) return;
  S.ui.retSel = {}; S.ui.retPicked = null;
  closeModal();
  try { printHTML(returnReceiptHTML(res.backNo)); } catch(e){}
  render();
  toast('تم حفظ مستند المرتجع ' + res.backNo + ' — ' + countNoun(res.lines, ['سطر واحد', 'سطران', 'سطور', 'سطرًا', 'سطر']) +
    ' بمبلغ ' + fmt(res.total) + (res.applied ? ' · خصم من الدين ' + fmt(res.applied) : '') + (res.refund ? ' · رد كاش ' + fmt(res.refund) : ''), 'ok');
};

ACT.retDocOpen = function(d){
  var no = String(d.no || '');
  var rows = T('back_sales').filter(function(r){ return String(r.sales_invoice) === no; });
  if (!rows.length) return toast('المستند مش موجود', 'warn');
  var total = sumBy(rows, 'total');
  openModal({
    title: 'مستند مرتجع ' + no,
    body: '<div class="note info">' + fmtDate(rows[0].back_date) + ' · العميل <b>' + esc(rows[0].customer_name || 'نقدى') + '</b> · ' +
        countNoun(rows.length, ['سطر واحد', 'سطران', 'سطور', 'سطرًا', 'سطر']) + ' · الإجمالي <b>' + fmt(total) + '</b></div>' +
      '<div class="tw" style="max-height:320px;overflow:auto"><table><thead><tr><th>الصنف</th><th>الفاتورة</th><th class="num">الكمية</th><th class="num">السعر</th><th class="num">الإجمالي</th></tr></thead><tbody>' +
      rows.map(function(r){ return '<tr><td>' + esc(r.item) + '</td><td>' + esc(r.invoice) + '</td><td class="num">' + fmt(r.count) + '</td><td class="num">' + fmt(r.price) + '</td><td class="num">' + fmt(r.total) + '</td></tr>'; }).join('') +
      '</tbody></table></div>',
    actions: '<button class="btn" data-act="modalClose">إغلاق</button>' +
      '<button class="btn primary" data-act="retPrint" data-no="' + esc(no) + '">طباعة الإيصال</button>'
  });
};
ACT.retMode = function(d){
  S.ui.retMode = d.m === 'invoice' ? 'invoice' : 'item';
  render();
  if (S.ui.retMode === 'invoice') returnPickInvoice();
};
ACT.retItemQ = function(d, el){ S.ui.retItemQ = el.value; clearTimeout(S.ui.retItemT); S.ui.retItemT = setTimeout(render, 250); };
ACT.retDays = function(d){ S.ui.retDays = parseInt(d.d, 10); render(); };
ACT.retLineOpen = function(d){
  if (typeof need === 'function' && !need('returns', 'المرتجعات')) return;
  var rows = returnSaleLines('', 0);
  var row = null;
  rows.forEach(function(r){ if (r.inv === String(d.inv) && r.itemId === String(d.id)) row = r; });
  if (!row) return toast('السطر مش موجود أو اترجع خلاص', 'warn');
  openModal({
    title: 'إرجاع ' + row.name,
    body: '<div class="note info">فاتورة <b>' + esc(row.inv) + '</b> · ' + fmtDate(row.date) + ' · العميل <b>' + esc(row.customer || 'نقدي') + '</b>' +
        '<div class="tsub" style="margin-top:4px">مباع ' + fmt(row.sold) + ' · مرتجع قبل كده ' + fmt(row.back) + ' · <b>المتبقي للرجوع ' + fmt(row.left) + '</b> · سعر بعد الخصم ' + fmt(row.net) + '</div></div>' +
      '<div class="grid2"><div class="field"><label>الكمية المرتجعة</label>' +
        '<input class="inp" id="rl-qty" inputmode="decimal" data-dec="3" data-autofocus value="' + fmtQty(row.left) + '"></div>' +
      '<div class="field"><label>سبب الإرجاع (اختياري)</label><input class="inp" id="rl-reason" placeholder="مقاس غلط · عيب صناعة…"></div></div>' +
      '<div class="btn-row" style="margin-top:4px">' +
        [['0.5','½'],['0.25','¼'],['0.75','¾'],['1','1']].map(function(f){
          return '<button class="btn sm ghost" data-act="rlFrac" data-f="' + f[0] + '">' + f[1] + '</button>';
        }).join('') + '</div>' +
      '<div class="field"><label>طريقة الرد</label><select class="inp" id="rl-method">' +
        (row.method === 'credit' ? '<option value="debt">خصم من حساب العميل</option><option value="cash">رد كاش</option>'
                                 : '<option value="cash">رد كاش</option><option value="none">بدون رد (استبدال)</option>') +
      '</select></div>',
    actions: '<button class="btn" data-act="modalClose">إلغاء</button>' +
      '<button class="btn primary" data-act="rlSave" data-inv="' + esc(row.inv) + '" data-id="' + esc(row.itemId) + '">إتمام</button>'
  });
  S.ui.rlRow = row;
};
ACT.rlFrac = function(d){ var el = document.getElementById('rl-qty'); if (el) el.value = String(d.f); };
ACT.rlSave = function(d){
  if (typeof need === 'function' && !need('returns', 'المرتجعات')) return;
  var rows = returnSaleLines('', 0);
  var row = null;
  rows.forEach(function(r){ if (r.inv === String(d.inv) && r.itemId === String(d.id)) row = r; });
  if (!row) return toast('السطر مش موجود أو اترجع خلاص', 'warn');
  var q = n((document.getElementById('rl-qty') || {}).value);
  if (!(q > 0)) return toast('اكتب كمية أكبر من صفر', 'bad');
  if (q > row.left + 0.0001) return toast('المتبقي للرجوع من «' + row.name + '» ' + fmt(row.left) + ' بس', 'bad');
  var debt = T('debt').filter(function(x){ return String(x.invoice) === row.inv; })[0];
  var res = saveReturn({ lines: [{ itemId: row.itemId, name: row.name, qty: q, price: row.price, netPrice: row.net }],
    invoice: row.inv, customer: row.customer || 'نقدى', phone: (debt && debt.phone) || '',
    reason: (document.getElementById('rl-reason') || {}).value || '',
    refundMethod: (document.getElementById('rl-method') || {}).value || 'cash' });
  if (!res) return;
  closeModal();
  try { printHTML(returnReceiptHTML(res.backNo)); } catch(e){}
  render();
  toast('تم حفظ المرتجع ' + res.backNo + ' بمبلغ ' + fmt(res.total) +
        (res.applied ? ' · خصم من الدين ' + fmt(res.applied) : '') +
        (res.refund ? ' · رد كاش ' + fmt(res.refund) : ''), 'ok');
};

ACT.retFromChange = function(d, el){ var v = parseDateText(el.value); if (v) S.ui.retFrom = v; render(); };
ACT.retToChange = function(d, el){ var v = parseDateText(el.value); if (v) S.ui.retTo = v; render(); };
ACT.retQ = function(d, el){ S.ui.retQ = el.value; clearTimeout(S.ui.retT); S.ui.retT = setTimeout(render, 220); };
ACT.returnNew = function(){ if (typeof need === 'function' && !need('returns', 'المرتجعات')) return; S.ui.retMode = 'item'; S.ui.retItemQ = ''; render(); toast('اكتب اسم العميل أو الصنف أو الموبايل عشان تظهر المبيعات', 'ok'); };
function returnPickInvoice(){
  var invs = T('invs').slice().sort(function(a, b){ return n(b.id) - n(a.id); }).slice(0, 80);
  var body = '<div class="field"><label>ابحث برقم الفاتورة أو اسم العميل</label><input class="inp" id="rt-q" data-autofocus placeholder="INV-00001" data-act="rtSearch"></div><div id="rt-list">';
  body += invs.map(function(iv){
    return '<div class="pick" data-act="rtPick" data-inv="' + esc(iv.invoice) + '"><div class="nm"><b>' + esc(iv.invoice) + '</b><span>' + fmtDate(iv.invoice_date) + ' · ' + esc(iv.customer || 'عميل نقدي') + '</span></div><div class="pr">' + fmt(iv.total) + '</div></div>';
  }).join('');
  body += '</div>';
  openModal({ title: 'مرتجع جديد — اختر الفاتورة', body: body, actions: '<button class="btn" data-act="modalClose">إلغاء</button>' });
}
ACT.rtSearch = function(d, el){
  var q = el.value.trim().toLowerCase();
  var invs = T('invs').filter(function(iv){ return String(iv.invoice).toLowerCase().indexOf(q) >= 0 || String(iv.customer || '').toLowerCase().indexOf(q) >= 0; }).slice(0, 40);
  document.getElementById('rt-list').innerHTML = invs.map(function(iv){
    return '<div class="pick" data-act="rtPick" data-inv="' + esc(iv.invoice) + '"><div class="nm"><b>' + esc(iv.invoice) + '</b><span>' + fmtDate(iv.invoice_date) + ' · ' + esc(iv.customer || 'عميل نقدي') + '</span></div><div class="pr">' + fmt(iv.total) + '</div></div>';
  }).join('') || '<div class="empty">لا توجد فاتورة</div>';
};
ACT.rtPick = function(d){ returnForm(d.inv); };
/* سعر الوحدة الصافي بعد خصم السطر وخصم الفاتورة = إجمالي السطر / الكمية */
function retNetUnit(l){
  var c = n(l && l.count);
  if (!c) return n(l && l.price);
  return round2(n(l.total) / c);
}
function returnForm(inv){
  if (typeof need === 'function' && !need('returns', 'المرتجعات')) return;
  var lines = invoiceLines(inv);
  if (!lines.length) return toast('الفاتورة فارغة', 'bad');
  var head = invoiceHead(inv) || {};
  var debt = T('debt').filter(function(x){ return String(x.invoice) === String(inv); })[0];
  var isCredit = String(head.method || '') === 'credit' || !!debt;
  var cust = String(head.customer || (debt && debt.name) || 'عميل نقدي');
  var left = lines.map(function(l){ return soldQtyOf(inv, l.item_id); });
  var canBack = left.some(function(x){ return x > 0; });
  var body = '<div class="note ' + (canBack ? 'info' : 'warn') + '">فاتورة <b>' + esc(inv) + '</b> · العميل <b>' + esc(cust) + '</b> · الإجمالي ' + fmt(head.total) +
             ' · ' + (isCredit ? 'آجل (المتبقي ' + fmt(debt ? debt.remain : 0) + ')' : 'نقدي') + '</div>';
  if (!canBack) body += '<div class="note warn">كل أصناف الفاتورة اترجعت خلاص — مفيش حاجة ترجعها.</div>';
  body += '<div class="tw" style="max-height:280px;overflow:auto"><table><thead><tr><th>الصنف</th><th class="num">مباع</th><th class="num">مرتجع قبل كده</th><th class="num">متاح للإرجاع</th><th class="num">سعر بعد الخصم</th><th>الكمية المرتجعة</th></tr></thead><tbody>';
  lines.forEach(function(l, i){
    var nu = retNetUnit(l), pr = n(l.price);
    var priceCell = fmt(nu) + (Math.abs(nu - pr) > 0.005 ? ' <s style="color:#94a3b8;font-size:10.5px">' + fmt(pr) + '</s>' : '');
    body += '<tr><td><b>' + esc(l.item_name) + '</b></td>' +
      '<td class="num">' + fmt(l.count) + '</td><td class="num">' + fmt(l.back_count) + '</td>' +
      '<td class="num"><b>' + fmt(left[i]) + '</b></td>' +
      '<td class="num">' + priceCell + '</td>' +
      '<td><input class="inp" style="width:90px;min-height:34px" inputmode="decimal" id="rt-n' + i + '" value="0" data-max="' + left[i] + '"' + (left[i] > 0 ? '' : ' disabled') + '></td></tr>';
  });
  body += '</tbody></table></div>';
  body += '<div class="grid2" style="margin-top:8px">' +
    '<div class="field"><label>سبب الإرجاع (اختياري)</label><input class="inp" id="rt-reason" placeholder="مقاس غلط · عيب صناعة…"></div>' +
    '<div class="field"><label>طريقة الرد</label><select class="inp" id="rt-method">' +
      (isCredit ? '<option value="debt">خصم من حساب العميل</option><option value="cash">رد كاش</option>'
                : '<option value="cash">رد كاش</option><option value="none">بدون رد (استبدال)</option>') +
    '</select></div></div>';
  openModal({
    title: 'مرتجع من ' + inv,
    body: body,
    actions: '<button class="btn" data-act="modalClose">إلغاء</button>' +
             '<button class="btn" data-act="rtAll">إرجاع الفاتورة كاملة</button>' +
             '<button class="btn primary" data-act="rtSave" data-inv="' + esc(inv) + '"' + (canBack ? '' : ' disabled') + '>حفظ المرتجع</button>'
  });
  S.ui.rtLines = lines; S.ui.rtInv = inv;
}
ACT.rtAll = function(){
  var lines = S.ui.rtLines || [];
  lines.forEach(function(l, i){
    var el = document.getElementById('rt-n' + i);
    if (el && !el.disabled) el.value = el.getAttribute('data-max');
  });
};
ACT.rtSave = function(d){
  if (typeof need === 'function' && !need('returns', 'المرتجعات')) return;
  var lines = S.ui.rtLines || [];
  var out = [];
  lines.forEach(function(l, i){
    var el = document.getElementById('rt-n' + i);
    var q = n(el && el.value);
    if (q > 0) out.push({ itemId: l.item_id, name: l.item_name, qty: q, price: n(l.price), netPrice: retNetUnit(l) });
  });
  if (!out.length) return toast('اكتب كمية مرتجعة', 'bad');
  var inv = d.inv;
  var head = invoiceHead(inv) || {};
  var debt = T('debt').filter(function(x){ return String(x.invoice) === String(inv); })[0];
  var cust = String(head.customer || (debt && debt.name) || 'نقدى');
  var reasonEl = document.getElementById('rt-reason');
  var methodEl = document.getElementById('rt-method');
  var res = saveReturn({ lines: out, invoice: inv, customer: cust, phone: (debt && debt.phone) || '',
    reason: reasonEl ? reasonEl.value.trim() : '', refundMethod: methodEl ? methodEl.value : 'cash' });
  if (!res) return;
  closeModal(); render();
  toast('تم حفظ المرتجع ' + res.backNo + ' بمبلغ ' + fmt(res.total) +
        (res.applied ? ' · خصم من الدين ' + fmt(res.applied) : '') +
        (res.refund ? ' · رد كاش ' + fmt(res.refund) : ''), 'ok');
};
ACT.retFromInv = function(d){ returnForm(d.inv); };
ACT.retPrint = function(d){ printHTML(returnReceiptHTML(d.no)); };
/* إيصال رجوع 80mm */
function returnReceiptHTML(backNo){
  var rows = T('back_sales').filter(function(r){ return String(r.sales_invoice) === String(backNo); });
  if (!rows.length) return '';
  var info = shopInfo();
  var total = sumBy(rows, 'total');
  var r0 = rows[0];
  var h = '<style>@page{size:80mm auto;margin:2mm}.receipt{width:74mm !important;margin:0 auto}</style><div class="receipt">';
  h += '<div class="rc-head"><h2>' + esc(cleanShopName(info.name) || 'المحل') + '</h2></div>';
  if (info.slogan) h += '<div class="rc-slogan">' + esc(info.slogan) + '</div>';
  h += '<div class="sep"></div>';
  h += '<div style="text-align:center;font-weight:800;font-size:13px">إيصال رجوع</div>';
  h += '<div style="display:flex;justify-content:space-between;font-size:11.5px"><span>' + esc(backNo) + '</span><span>' + fmtDate(r0.back_date) + '</span></div>';
  h += '<div style="font-size:11.5px">الفاتورة: ' + esc(r0.invoice || '—') + '</div>';
  h += '<div style="font-size:11.5px">العميل: ' + esc(r0.customer_name || 'نقدى') + '</div>';
  h += '<div style="font-size:11.5px">المستخدم: ' + esc(r0.user || currentUserName()) + '</div>';
  h += '<div class="sep"></div><table><colgroup><col class="c1"><col class="c2"><col class="c3"><col class="c4"></colgroup>' +
       '<thead><tr><th>الصنف</th><th>كمية</th><th>سعر</th><th>إجمالي</th></tr></thead><tbody>';
  rows.forEach(function(r){
    h += '<tr><td>' + esc(r.item) + '</td><td>' + fmt(r.count) + '</td><td>' + fmt(r.price) + '</td><td>' + fmt(r.total) + '</td></tr>';
  });
  h += '</tbody></table><div class="sep"></div>';
  h += '<div class="tot">الإجمالي: ' + fmt(total) + ' ج.م</div>';
  if (r0.reason) h += '<div style="font-size:11px">السبب: ' + esc(r0.reason) + '</div>';
  var refund = rows.reduce(function(a, r){ return a + n(r.refund); }, 0);
  if (refund > 0) h += '<div style="font-size:11px">المردود كاش: ' + fmt(refund) + ' ج.م</div>';
  else if (r0.refund_method === 'debt') h += '<div style="font-size:11px">خُصم من حساب العميل</div>';
  if (info.policy) h += '<div class="rc-foot" style="margin-top:3px">' + esc(info.policy) + '</div>';
  if (info.phone) h += '<div class="rc-foot">ت: ' + esc(info.phone) + '</div>';
  if (info.address) h += '<div class="rc-foot">' + esc(info.address) + '</div>';
  h += '<div class="thx">' + esc(String(info.thanks || 'شكرًا لزيارتكم')) + '</div>';
  h += '</div>';
  return h;
}

/* ---------------- المشتريات ---------------- */
/* فواتير التوريد: تجميع سطور items_purchases بنفس (المورد + التاريخ) — عرض فقط، مفيش جدول جديد */
function purchaseInvoices(){
  var g = {};
  T('items_purchases').forEach(function(r){
    var d = String(r.date || '').slice(0, 10) || 'بدون تاريخ';
    var sup = String(r.supplier || 'بدون مورد').trim();
    var k = sup + '|' + d;
    if (!g[k]) g[k] = { supplier: sup, date: d, lines: [], total: 0, qty: 0 };
    g[k].lines.push(r); g[k].total += n(r.total); g[k].qty += n(r.qty);
  });
  return Object.keys(g).map(function(k){ return g[k]; })
    .sort(function(a, b){ return a.date < b.date ? 1 : (a.date > b.date ? -1 : 0); });
}
SCREENS.purchases = function(){
  var tab = S.ui.purTab || 'invoices';
  var total = sumBy(T('items_purchases'), 'total');
  var rows = T('items_purchases').slice().sort(function(a, b){ return n(b.id) - n(a.id); }).slice(0, 200);
  var h = pageHead('المشتريات', fmt(total) + ' إجمالي التوريد',
    '<button class="btn primary sm" data-act="purInvoiceNew">＋ فاتورة توريد</button>');
  h += '<div class="tabs" style="margin-bottom:8px">' +
    '<button class="tab ' + (tab === 'invoices' ? 'on' : '') + '" data-act="purTab" data-t="invoices">فواتير التوريد</button>' +
    '<button class="tab ' + (tab === 'lines' ? 'on' : '') + '" data-act="purTab" data-t="lines">السطور</button>' +
    '<button class="tab ' + (tab === 'preturn' ? 'on' : '') + '" data-act="purTab" data-t="preturn">مرتجع شراء</button></div>';
  if (tab === 'preturn') return purchaseReturnsHTML();
  if (tab === 'invoices'){
    var invs = purchaseInvoices();
    var supF = S.ui.purSup || '';
    var sups = {};
    invs.forEach(function(v){ sups[v.supplier] = 1; });
    h += '<div class="tabs" style="margin-bottom:8px">' +
      '<button class="tab ' + (!supF ? 'on' : '') + '" data-act="purSup" data-k="">كل الموردين (' + fmt(invs.length) + ')</button>' +
      Object.keys(sups).slice(0, 12).map(function(k){
        return '<button class="tab ' + (supF === k ? 'on' : '') + '" data-act="purSup" data-k="' + esc(k) + '">' + esc(k) + '</button>';
      }).join('') + '</div>';
    var list = supF ? invs.filter(function(v){ return v.supplier === supF; }) : invs;
    list.slice(0, 60).forEach(function(v, vi){
      h += '<div class="card"><div class="card-h"><h2>' + esc(v.supplier) + '</h2><div class="spacer"></div>' +
        '<span class="hint">' + fmtDate(v.date) + ' · ' + countNoun(v.lines.length, ['سطر واحد', 'سطرين', 'سطور', 'سطرًا', 'سطر']) + ' · <b>' + fmt(v.total) + '</b></span></div>' +
        '<div class="tw"><table><thead><tr><th>الصنف</th><th class="num">الكمية</th><th class="num">السعر</th><th class="num">الإجمالي</th></tr></thead><tbody>' +
        v.lines.slice(0, 30).map(function(l){
          return '<tr><td>' + esc(l.name) + '</td><td class="num">' + fmt(l.qty) + '</td><td class="num">' + fmt(l.price) + '</td><td class="num"><b>' + fmt(l.total) + '</b></td></tr>';
        }).join('') + '</tbody></table></div></div>';
    });
    if (!list.length) h += '<div class="card">' + emptyBox('box', 'لا توجد فواتير توريد') + '</div>';
    return h;
  }
  var trs = rows.map(function(r){
    return { cells: [ '<b>' + esc(r.name) + '</b>', fmt(r.qty), fmt(r.price), '<b>' + fmt(r.total) + '</b>', esc(r.supplier || '—') ] };
  });
  h += '<div class="card">' + tableHTML([{label:'الصنف'},{label:'الكمية',cls:'num'},{label:'سعر الشراء',cls:'num'},{label:'الإجمالي',cls:'num'},{label:'المورد'}], trs, {icon:'box', empty:'لا توجد مشتريات'}) + '</div>';
  return h;
};
ACT.purTab = function(d){ S.ui.purTab = d.t || 'invoices'; render(); };
/* مرتجع شراء — على back_recipt (رأس) + back_items (سطور) */
function purchaseReturnsHTML(){
  var heads = T('back_recipt').slice().sort(function(a, b){ return String(b.recipt_date) > String(a.recipt_date) ? 1 : -1; });
  var total = sumBy(heads, 'total');
  var h = '<div class="kpis" style="grid-template-columns:repeat(3,1fr)">' +
    kpi('قيمة مرتجعات الشراء', fmt(total), heads.length + ' مرتجع', total ? 'bad' : 'ok') +
    kpi('سطور مرتجعة', fmt(T('back_items').length), '') +
    kpi('صافي المشتريات', fmt(round2(sumBy(T('items_purchases'), 'total') - total)), 'توريد − مرتجع') + '</div>';
  h += '<div style="margin-bottom:8px"><button class="btn primary sm" data-act="preturnNew">＋ مرتجع شراء</button></div>';
  var trs = heads.slice(0, 200).map(function(r){
    var items = T('back_items').filter(function(x){ return String(x.recipt) === String(r.recipt); });
    return { cells: [ fmtDate(r.recipt_date), '<b>' + esc(r.recipt) + '</b>', esc(r.supplier || '—'),
      countNoun(items.length, ['صنف واحد', 'صنفان', 'أصناف', 'صنفًا', 'صنف']),
      '<b>' + fmt(r.total) + '</b>', esc(r.action || 'مرتجع') ] };
  });
  h += '<div class="card">' + tableHTML([{label:'التاريخ'},{label:'رقم المرتجع'},{label:'المورد'},{label:'الأصناف'},{label:'المبلغ',cls:'num'},{label:'البيان'}],
    trs, {icon:'return', empty:'لا توجد مرتجعات شراء'}) + '</div>';
  return h;
}
ACT.preturnNew = function(){
  if (typeof need === 'function' && !need('supplierPayment', 'المشتريات')) return;
  if (!S.ui.pretLines) S.ui.pretLines = [];
  var sups = {};
  T('b2b_accounts').forEach(function(x){ if (x.name) sups[String(x.name)] = 1; });
  T('items_purchases').forEach(function(x){ if (x.supplier) sups[String(x.supplier).trim()] = 1; });
  var supOpts = Object.keys(sups).map(function(k){ return '<option value="' + esc(k) + '">' + esc(k) + '</option>'; }).join('') || '<option value="">بدون مورد</option>';
  var itemOpts = T('item').slice().sort(function(a, b){ return String(a.name).localeCompare(String(b.name), 'ar'); })
    .map(function(it){ return '<option value="' + esc(it.id) + '">' + esc(it.name) + ' (متاح ' + fmt(it.count) + ')</option>'; }).join('');
  var linesHtml = S.ui.pretLines.map(function(l, i){
    return '<div class="list-row"><div class="g"><b>' + esc(l.name) + '</b><span>' + fmt(l.qty) + ' × ' + fmt(l.price) + ' = ' + fmt(round2(l.qty * l.price)) + '</span></div>' +
      '<button class="btn sm ghost" data-act="pretDel" data-i="' + i + '">حذف</button></div>';
  }).join('') || '<div class="tsub">مفيش سطور</div>';
  openModal({
    title: 'مرتجع شراء',
    body: '<div class="grid2"><div class="field"><label>المورد</label><select class="inp" id="pr-sup">' + supOpts + '</select></div>' +
      '<div class="field"><label>التاريخ</label><input class="inp date-inp" type="text" inputmode="numeric" dir="ltr" id="pr-date" value="' + fmtDate(nowISO()) + '"></div></div>' +
      '<div class="field"><label>الصنف</label><select class="inp" id="pr-item">' + itemOpts + '</select></div>' +
      '<div class="grid2"><div class="field"><label>الكمية المرتجعة</label><input class="inp" id="pr-qty" inputmode="decimal" value="1"></div>' +
      '<div class="field"><label>سعر الشراء</label><input class="inp" id="pr-price" inputmode="decimal"></div></div>' +
      '<div class="field"><label>البيان</label><input class="inp" id="pr-why" placeholder="بضاعة عيب / زيادة توريد"></div>' +
      '<button class="btn" data-act="pretAdd">إضافة سطر</button>' +
      '<div style="margin-top:6px">' + linesHtml + '</div>',
    actions: '<button class="btn" data-act="modalClose">إلغاء</button><button class="btn primary" data-act="preturnSave">حفظ المرتجع</button>'
  });
};
ACT.pretAdd = function(){
  var it = findItem(document.getElementById('pr-item').value);
  var qty = n(document.getElementById('pr-qty').value);
  var price = n(document.getElementById('pr-price').value) || (it ? n(it.itemCost) : 0);
  if (!it || qty <= 0) return toast('اختار صنف واكتب كمية', 'bad');
  if (qty > n(it.count)) return toast('المتاح من «' + it.name + '» ' + fmt(it.count) + ' بس', 'bad');
  if (!S.ui.pretLines) S.ui.pretLines = [];
  S.ui.pretLines.push({ itemId: it.id, name: it.name, qty: qty, price: price });
  ACT.preturnNew();
};
ACT.pretDel = function(d){ if (S.ui.pretLines) S.ui.pretLines.splice(+d.i, 1); ACT.preturnNew(); };
ACT.preturnSave = function(){
  if (typeof need === 'function' && !need('supplierPayment', 'المشتريات')) return;
  var sup = (document.getElementById('pr-sup').value || '').trim();
  var date = parseDateText(document.getElementById('pr-date').value) || nowISO();
  var why = (document.getElementById('pr-why').value || 'مرتجع شراء').trim();
  var lines = S.ui.pretLines || [];
  if (!lines.length) return toast('ضيف سطر واحد على الأقل', 'bad');
  for (var i = 0; i < lines.length; i++){
    var it = findItem(lines[i].itemId);
    if (!it || lines[i].qty > n(it.count)) return toast('الكمية أكبر من المتاح في «' + lines[i].name + '»', 'bad');
  }
  var backNo = 'PR-' + String(Date.now()).slice(-6);
  /* الإجمالي = مجموع السطور المقرّبة (مش تقريب الضرب الخام) */
  var tot = lines.reduce(function(a, l){ return round2(a + round2(n(l.qty) * n(l.price))); }, 0);
  opWrite('مرتجع شراء', function(){
    txPush('back_recipt', { id: uid('back_recipt'), recipt: backNo, supplier: sup, total: s(round2(tot)), action: why, recipt_date: date });
    lines.forEach(function(l){
      var it = findItem(l.itemId);
      if (!it) return;
      txPush('back_items', { id: uid('back_items'), recipt: backNo, item: l.name, count: s(l.qty), price: s(l.price),
        recipt_date: date, purchase_invoice: '', name: sup, phone: '' });
      txSet(it, 'count', s(round2(n(it.count) - l.qty)));
    });
    /* المبلغ يتخصم من رصيد المورد */
    var acc = T('b2b_accounts').filter(function(x){ return customerNorm(x.name) === customerNorm(sup); })[0];
    if (acc){
      txSet(acc, 'total', s(round2(Math.max(0, n(acc.total) - tot))));
      txSet(acc, 'remain', s(round2(n(acc.total) - n(acc.paid))));
      txSet(acc, 'back', s(round2(n(acc.back) + tot)));
      txSet(acc, 'last_back', date);
    }
    auditAdd('مرتجع شراء', 'purchase_return', backNo, sup, fmt(round2(tot)) + ' · ' + lines.length + ' سطر', why);
    return true;
  }, 'supplierPayment');
  S.ui.pretLines = [];
  closeModal(); render(); toast('تم حفظ مرتجع الشراء ' + backNo, 'ok');
};
ACT.purSup = function(d){ S.ui.purSup = d.k || ''; render(); };
/* فاتورة توريد بسطور متعددة — بتتحفظ سطورها في items_purchases */
ACT.purInvoiceNew = function(){
  if (typeof need === 'function' && !need('supplierPayment', 'المشتريات')) return;
  if (!S.ui.purLines) S.ui.purLines = [];
  var opts = T('item').slice().sort(function(a, b){ return String(a.name).localeCompare(String(b.name), 'ar'); })
    .map(function(it){ return '<option value="' + esc(it.id) + '">' + esc(it.name) + '</option>'; }).join('');
  var linesHtml = S.ui.purLines.map(function(l, i){
    return '<div class="list-row"><div class="g"><b>' + esc(l.name) + '</b><span>' + fmt(l.qty) + ' × ' + fmt(l.price) + ' = ' + fmt(round2(l.qty * l.price)) + '</span></div>' +
      '<button class="btn sm ghost" data-act="purLineDel" data-i="' + i + '">حذف</button></div>';
  }).join('') || '<div class="tsub">مفيش سطور — اختار صنف واكتب الكمية والسعر</div>';
  openModal({
    title: 'فاتورة توريد',
    body: '<div class="grid2"><div class="field"><label>المورد</label><input class="inp" id="pi-sup" placeholder="اسم المورد" value="' + esc(S.ui.purSup || '') + '" data-act="purSupTyped"></div>' +
      '<div class="field"><label>التاريخ</label><input class="inp date-inp" type="text" inputmode="numeric" dir="ltr" id="pi-date" value="' + esc(S.ui.purDate || fmtDate(nowISO())) + '" data-act="purDateTyped"></div></div>' +
      '<div class="field"><label>الصنف</label><select class="inp" id="pi-item">' + opts + '</select></div>' +
      '<div class="grid2"><div class="field"><label>الكمية</label><input class="inp" id="pi-qty" inputmode="decimal" value="1"></div>' +
      '<div class="field"><label>سعر الشراء</label><input class="inp" id="pi-price" inputmode="decimal"></div></div>' +
      '<div class="grid2"><div class="field"><label>المدفوع الآن (اختياري)</label><input class="inp" id="pi-paid" inputmode="decimal" value="' + esc(S.ui.purPaid || '0') + '" data-act="purPaidTyped"></div>' +
      '<div class="field" style="display:flex;align-items:flex-end"><span class="tsub">الافتراضي آجل كامل — اكتب المبلغ لو دفعته كاش</span></div></div>' +
      '<button class="btn" data-act="purLineAdd">إضافة سطر للفاتورة</button>' +
      '<div style="margin-top:6px">' + linesHtml + '</div>',
    actions: '<button class="btn" data-act="modalClose">إلغاء</button><button class="btn primary" data-act="purInvoiceSave">حفظ الفاتورة</button>'
  });
};
/* اسم المورد والتاريخ بيتحفظوا في حالة الشاشة قبل أي إعادة رسم */
ACT.purSupTyped = function(d, el){ S.ui.purSup = String(el.value || ''); };
ACT.purSupTypedInput = function(d, el){ S.ui.purSup = String(el.value || ''); };
ACT.purDateTyped = function(d, el){ S.ui.purDate = String(el.value || ''); };
ACT.purPaidTyped = function(d, el){ S.ui.purPaid = String(el.value || ''); };
ACT.purPaidTypedInput = function(d, el){ S.ui.purPaid = String(el.value || ''); };
ACT.purDateTypedInput = function(d, el){ S.ui.purDate = String(el.value || ''); };
ACT.purLineAdd = function(){
  var paidEl = document.getElementById('pi-paid');
  if (paidEl) S.ui.purPaid = String(paidEl.value || '');
  var supEl = document.getElementById('pi-sup');
  if (supEl) S.ui.purSup = String(supEl.value || '');
  var dEl = document.getElementById('pi-date');
  if (dEl) S.ui.purDate = String(dEl.value || '');
  var it = findItem(document.getElementById('pi-item').value);
  var qty = n(document.getElementById('pi-qty').value);
  var price = n(document.getElementById('pi-price').value);
  if (!it || qty <= 0) return toast('اختار صنف واكتب كمية', 'bad');
  if (!S.ui.purLines) S.ui.purLines = [];
  S.ui.purLines.push({ itemId: it.id, name: it.name, qty: qty, price: price });
  ACT.purInvoiceNew();
};
ACT.purLineDel = function(d){ if (S.ui.purLines) S.ui.purLines.splice(+d.i, 1); ACT.purInvoiceNew(); };
ACT.purInvoiceSave = function(){
  if (typeof need === 'function' && !need('supplierPayment', 'المشتريات')) return;
  var sup = String((document.getElementById('pi-sup') || {}).value || S.ui.purSup || '').trim() || 'بدون مورد';
  var date = parseDateText(document.getElementById('pi-date').value) || nowISO();
  var lines = S.ui.purLines || [];
  if (!lines.length) return toast('ضيف سطر واحد على الأقل', 'bad');
  var tot = 0;
  opWrite('فاتورة توريد', function(){
    lines.forEach(function(l){
      var it = findItem(l.itemId);
      if (!it) return;
      tot = round2(tot + round2(n(l.qty) * n(l.price)));
      txPush('items_purchases', { id: uid('items_purchases'), name: l.name, qty: s(l.qty), price: s(l.price),
        total: s(round2(l.qty * l.price)), confirm: '1', supplier: sup, date: date, user: currentUserName() });
      txSet(it, 'count', s(round2(n(it.count) + l.qty)));
      if (l.price > 0) txSet(it, 'itemCost', s(round2(l.price)));
    });
    /* رصيد المورد بيزيد بقيمة الفاتورة (زي ما مرتجع الشراء بيخصم) */
    supplierAddBalance(sup, round2(tot));
    /* 2.1.62: المدفوع بيتخصم من الرصيد وبيتسجل كدفعة في كشف الحساب */
    var paidNow = Math.min(Math.max(0, n(S.ui.purPaid || 0)), round2(tot));
    if (paidNow > 0){
      var acc = (T('b2b_accounts') || []).filter(function(x){ return customerNorm(x.name) === customerNorm(sup); })[0];
      if (acc){
        txSet(acc, 'paid', s(round2(n(acc.paid) + paidNow)));
        txSet(acc, 'remain', s(round2(n(acc.total) - n(acc.paid))));
        txPush('b2b_payments', row('b2b_payments', { id: uid('b2b_payments'), name: sup, phone: acc.phone || '',
          paid: s(paidNow), description: 'مدفوع مع فاتورة توريد', pay_date: date }));
      }
    }
    auditAdd('فاتورة توريد', 'purchase', sup, '', fmt(round2(tot)) + ' · ' + lines.length + ' سطر', '');
    return true;
  }, 'supplierPayment');
  S.ui.purLines = []; S.ui.purSup = ''; S.ui.purDate = ''; S.ui.purPaid = '0';
  closeModal(); render(); toast('تم حفظ فاتورة التوريد — ' + fmt(round2(tot)), 'ok');
};
ACT.purNew = function(){
  var opts = T('item').slice().sort(function(a, b){ return String(a.name).localeCompare(String(b.name), 'ar'); })
    .map(function(it){ return '<option value="' + esc(it.id) + '">' + esc(it.name) + ' (متاح ' + fmt(it.count) + ')</option>'; }).join('');
  openModal({
    title: 'إضافة مشتريات',
    body: '<div class="field"><label>الصنف</label><select class="inp" id="pu-item" data-autofocus>' + opts + '</select></div>' +
      '<div class="grid2"><div class="field"><label>الكمية</label><input class="inp" id="pu-qty" inputmode="decimal" data-dec="3" value="1"></div>' +
      '<div class="field"><label>سعر الشراء للواحد</label><input class="inp" id="pu-price" inputmode="decimal" value="0"></div></div>' +
      '<div class="field"><label>المورد</label><input class="inp" id="pu-sup"></div>' +
      '<label class="chk"><input type="checkbox" id="pu-cost" checked> تحديث سعر الشراء في الصنف</label>',
    actions: '<button class="btn" data-act="modalClose">إلغاء</button><button class="btn primary" data-act="purSave">حفظ</button>'
  });
};
ACT.purSave = function(){
  var id = document.getElementById('pu-item').value;
  var it = findItem(id);
  var qty = n(document.getElementById('pu-qty').value);
  var price = n(document.getElementById('pu-price').value);
  if (!it || qty <= 0) return toast('اكتب كمية صحيحة', 'bad');
  var updCost = document.getElementById('pu-cost').checked;
  var warnCost = updCost && price > 0 && n(it.itemSellPrice) > 0 && price > n(it.itemSellPrice);
  var pu = savePurchase({ itemId: id, name: it.name, qty: qty, price: price, supplier: document.getElementById('pu-sup').value.trim(), updateCost: document.getElementById('pu-cost').checked });
  if (!pu) return;
  closeModal(); render();
  if (warnCost) toast('تمت الإضافة — تنبيه: سعر الشراء (' + fmt(price) + ') أعلى من سعر البيع (' + fmt(n(it.itemSellPrice)) + ') بفرق ' + fmt(price - n(it.itemSellPrice)) + ' ج.م', 'warn');
  else toast('تمت إضافة المشتريات وتحديث المخزون', 'ok');
};

/* ---------------- المصروفات ---------------- */
SCREENS.expenses = function(){
  var __expFirst = (T('expense').map(function(r){ return String(r.date||'').slice(0,10); }).filter(Boolean).sort()[0]) || monthStart(nowISO());
  var from = S.ui.expFrom || __expFirst, to = S.ui.expTo || nowISO();
  var rows = expensesInRange(from, to).sort(function(a, b){ return String(b.date) > String(a.date) ? 1 : -1; });
  var real = rows.filter(function(e){ return String(e.status || '').trim() !== 'مرتجع بيع'; });
  var legacy = rows.filter(function(e){ return String(e.status || '').trim() === 'مرتجع بيع'; });
  var legacyNote = legacy.length
    ? '<div class="note info" style="margin-bottom:8px">سطور «مرتجع بيع» هنا <b>للعرض بس</b> — مش مصروف حقيقي، ومش محسوبة في إجمالي المصروفات ولا في صافي الربح. قيمتها بتتخصم من المبيعات في شاشة المرتجعات.</div>'
    : '';
  var typeF = S.ui.expType || '';
  if (typeF) real = real.filter(function(e){ return String(e.status || '').trim() === typeF; });
  var total = sumBy(real, 'price');
  var types = {};
  expensesRealInRange(from, to).forEach(function(e){ var k = String(e.status || 'أخرى').trim(); types[k] = (types[k] || 0) + 1; });
  var h = pageHead('المصروفات', fmt(total) + ' مصروف من ' + fmtDate(from) + ' إلى ' + fmtDate(to) +
    (legacy.length ? ' · ' + countNoun(legacy.length, ['مرتجع واحد', 'مرتجعان', 'مرتجعات', 'مرتجعًا', 'مرتجع']) + ' مسجَّل هنا ومحسوب في المرتجعات (' + fmt(sumBy(legacy, 'price')) + ')' : ''),
    '<button class="btn primary sm" data-act="expNew">＋ مصروف</button>' +
    '<button class="btn sm" data-act="expPrint">طباعة</button>');
  h += legacyNote;
  h += '<div class="card tight"><div class="grid2">' +
    '<div class="field" style="margin:0"><label>من</label>' + dateInputHTML(from, 'expFromChange') + '</div>' +
    '<div class="field" style="margin:0"><label>إلى</label>' + dateInputHTML(to, 'expToChange') + '</div>' +
  '</div></div>';
  var typeKeys = Object.keys(types);
  h += '<div class="tabs" style="margin-bottom:8px">' +
    '<button class="tab ' + (!typeF ? 'on' : '') + '" data-act="expType" data-k="">الكل (' + fmt(rows.length) + ')</button>' +
    typeKeys.map(function(k){
      return '<button class="tab ' + (typeF === k ? 'on' : '') + '" data-act="expType" data-k="' + esc(k) + '">' + esc(k) + ' (' + fmt(types[k]) + ')</button>';
    }).join('') + '</div>';
  var shown = real.slice(0, 300);
  var trs = shown.map(function(r){
    return { attrs: ' class="rowlink" data-act="expEdit" data-id="' + esc(r.id) + '"',
      cells: [ fmtDate(r.date), esc(r.name),
               '<span class="pill ' + (r.status === 'مرتجع بيع' ? 'warn' : 'gray') + '">' + esc(r.status || 'مصروف') + '</span>',
               '<b>' + fmt(r.price) + '</b>', esc(PAY_LABEL[r.pay_method] || r.pay_method || '—'), esc(r.user || '—'),
               '<button class="btn sm ghost" data-act="expDel" data-id="' + esc(r.id) + '">حذف</button>' ] };
  });
  h += '<div class="card">' + tableHTML([{label:'التاريخ'},{label:'البيان'},{label:'النوع'},{label:'المبلغ',cls:'num'},{label:'طريقة الدفع'},{label:'المستخدم'},{label:''}], trs, {icon:'wallet', empty:'لا توجد مصروفات في هذه الفترة'}) + '</div>';
  return h;
};
ACT.expFromChange = function(d, el){ var v = parseDateText(el.value); if (v) S.ui.expFrom = v; render(); };
ACT.expToChange = function(d, el){ var v = parseDateText(el.value); if (v) S.ui.expTo = v; render(); };
ACT.expType = function(d){ S.ui.expType = d.k || ''; render(); };
function expForm(r){
  if (typeof need === 'function' && !need('expenses', 'المصروفات')) return;
  var types = T('expenses_types').map(function(t){ return '<option value="' + esc(t.name) + '">' + esc(t.name) + '</option>'; }).join('') + '<option value="أخرى">أخرى</option>';
  var isNew = !r;
  var v = r || { status: '', name: '', price: '', date: nowISO(), pay_method: 'cash' };
  openModal({
    title: isNew ? 'مصروف جديد' : 'تعديل مصروف',
    body: '<div class="field"><label>النوع</label><select class="inp" id="ex-type">' + types + '</select></div>' +
      '<div class="field"><label>البيان</label><input class="inp" id="ex-name" data-autofocus placeholder="مثال: فاتورة كهرباء" value="' + esc(v.name || '') + '"></div>' +
      '<div class="grid2"><div class="field"><label>المبلغ</label><input class="inp" id="ex-price" inputmode="decimal" value="' + esc(v.price || '') + '"></div>' +
      '<div class="field"><label>التاريخ</label><input class="inp date-inp" type="text" inputmode="numeric" dir="ltr" id="ex-date" value="' + fmtDate(v.date || nowISO()) + '"></div></div>' +
      '<div class="field"><label>طريقة الدفع</label><select class="inp" id="ex-method">' +
        [['cash', 'نقدي'], ['instapay', 'انستا باي'], ['vodafone', 'فودافون كاش'], ['bank', 'تحويل بنكي']].map(function(o){
          return '<option value="' + o[0] + '"' + (String(v.pay_method || 'cash') === o[0] ? ' selected' : '') + '>' + o[1] + '</option>';
        }).join('') + '</select></div>',
    actions: '<button class="btn" data-act="modalClose">إلغاء</button><button class="btn primary" data-act="expSave" data-id="' + esc(v.id || '') + '">حفظ</button>'
  });
  var sel = document.getElementById('ex-type');
  if (sel && v.status) sel.value = v.status;
}
ACT.expNew = function(){ expForm(null); };
ACT.expEdit = function(d){
  var r = T('expense').filter(function(x){ return String(x.id) === String(d.id); })[0];
  if (r) expForm(r);
};
ACT.expSave = function(d){
  if (typeof need === 'function' && !need('expenses', 'المصروفات')) return;
  var type = document.getElementById('ex-type').value;
  var name = document.getElementById('ex-name').value.trim() || type;
  var price = n(document.getElementById('ex-price').value);
  var date = parseDateText(document.getElementById('ex-date').value) || nowISO();
  var method = document.getElementById('ex-method').value;
  if (price <= 0) return toast('اكتب المبلغ', 'bad');
  if (d && d.id){
    var r = T('expense').filter(function(x){ return String(x.id) === String(d.id); })[0];
    if (!r) return;
    var before = r.name + ' · ' + fmt(r.price);
    txSet(r, 'name', name); txSet(r, 'price', s(round2(price))); txSet(r, 'status', type);
    txSet(r, 'date', date); txSet(r, 'pay_method', method); txSet(r, 'user', currentUserName());
    auditAdd('تعديل مصروف', 'expense', name, before, fmt(price), '');
    save(); closeModal(); render(); toast('تم تعديل المصروف', 'ok');
    return;
  }
  var newEx = row('expense', { id: uid('expense'), name: name, price: s(round2(price)), status: type,
    date: date, pay_method: method, user: currentUserName() });
  T('expense').push(newEx);
  auditAdd('إضافة مصروف', 'expense', name, '', fmt(price) + ' · ' + type, '');
  focusNewRow('expense', newEx.id);
  save(); closeModal(); render(); toast('تم حفظ المصروف', 'ok');
};
ACT.expDel = function(d){
  if (typeof need === 'function' && !need('expenses', 'المصروفات')) return;
  var r = T('expense').filter(function(x){ return String(x.id) === String(d.id); })[0];
  if (!r) return;
  confirmBox('حذف مصروف', 'هيتحذف «' + esc(r.name) + '» بمبلغ ' + fmt(r.price) + ' ج.م نهائيًا. تمام؟', 'حذف', function(){
    cur().tables.expense = T('expense').filter(function(x){ return x !== r; });
    auditAdd('حذف مصروف', 'expense', r.name, fmt(r.price), 'محذوف', '');
    save(); closeModal(); render(); toast('تم الحذف', 'ok');
  }, true);
};
ACT.expPrint = function(){
  var from = S.ui.expFrom || monthStart(nowISO()), to = S.ui.expTo || nowISO();
  var rows = expensesRealInRange(from, to);
  var info = shopInfo();
  var body = '<div class="a4"><h2>' + esc(info.name || '') + '</h2><div class="meta">تقرير المصروفات — من ' + fmtDate(from) + ' إلى ' + fmtDate(to) + '</div>' +
    '<table><thead><tr><th>التاريخ</th><th>البيان</th><th>النوع</th><th>طريقة الدفع</th><th>المستخدم</th><th>المبلغ</th></tr></thead><tbody>';
  rows.forEach(function(r){
    body += '<tr><td>' + fmtDate(r.date) + '</td><td>' + esc(r.name) + '</td><td>' + esc(r.status || '') + '</td><td>' +
      esc(PAY_LABEL[r.pay_method] || r.pay_method || 'غير محدد') + '</td><td>' + esc(r.user || 'غير محدد') + '</td><td>' + fmt(r.price) + '</td></tr>';
  });
  body += '</tbody><tfoot><tr><td colspan="5">الإجمالي</td><td>' + fmt(sumBy(rows, 'price')) + '</td></tr></tfoot></table></div>';
  printA4(body);
};

/* ---------------- حسابات العملاء ---------------- */
SCREENS.customers = function(){
  var tab = S.ui.custTab || 'pay';
  var h = pageHead('حسابات العملاء', '', '<button class="btn sm" data-act="custAdd">＋ عميل جديد</button><button class="btn primary sm" data-act="payNew">＋ تسجيل دفعة</button>');
  h += '<div class="tabs">' +
    '<button class="tab ' + (tab === 'pay' ? 'on' : '') + '" data-act="custTab" data-t="pay">الدفعات</button>' +
    '<button class="tab ' + (tab === 'debt' ? 'on' : '') + '" data-act="custTab" data-t="debt">الديون (آجل)</button>' +
    '<button class="tab ' + (tab === 'cust' ? 'on' : '') + '" data-act="custTab" data-t="cust">العملاء</button>' +
    '<button class="tab ' + (tab === 'receipts' ? 'on' : '') + '" data-act="custTab" data-t="receipts">سندات القبض</button>' +
  '</div>';
  if (tab === 'receipts') return h + receiptsTabHTML();
  if (tab === 'pay'){
    var q = (S.ui.payQ || '').trim().toLowerCase();
    var rows = T('customer_payment').slice().sort(function(a, b){ var da = String(b.pay_date || b.date || ''), db = String(a.pay_date || a.date || ''); return da > db ? 1 : -1; });
    if (q) rows = rows.filter(function(r){ return String(r.name).toLowerCase().indexOf(q) >= 0 || String(r.invoice).toLowerCase().indexOf(q) >= 0; });
    h += '<div class="search"><input class="inp" placeholder="بحث بالاسم أو رقم الفاتورة" value="' + esc(S.ui.payQ || '') + '" data-act="payQ"></div>';
    var trs = rows.slice(0, 200).map(function(r){
      return { cells: [ fmtDate(r.pay_date || r.date), esc(r.name), esc(r.invoice), '<b>' + fmt(payAmt(r)) + '</b>' ] };
    });
    h += '<div class="card">' + tableHTML([{label:'التاريخ'},{label:'العميل'},{label:'الفاتورة'},{label:'المبلغ',cls:'num'}], trs, {icon:'users', empty:'لا توجد دفعات'}) + '</div>';
  } else if (tab === 'debt'){
    var debts = T('debt');
    var open = debts.filter(function(r){ return n(r.remain) > 0; });
    var tot = sumBy(open, 'remain');
    h += '<div class="kpis" style="grid-template-columns:repeat(2,1fr)">' + kpi('إجمالي المتأخر', fmt(tot), open.length + ' عميل', 'bad') + kpi('عدد الفواتير الآجلة', fmt(debts.length), '') + '</div>';
    var trs2 = debts.slice(0, 200).map(function(r){
      return { attrs: ' class="rowlink" data-act="debtPay" data-id="' + esc(r.id) + '"', cells: [ fmtDate(r.date), esc(r.name), HIDE_PHONES ? '—' : esc(r.phone), esc(r.invoice), fmt(r.allmoney), fmt(r.paid), '<b>' + fmt(r.remain) + '</b>' ] };
    });
    h += '<div class="card">' + tableHTML([{label:'التاريخ'},{label:'العميل'},{label:'التليفون'},{label:'الفاتورة'},{label:'الإجمالي',cls:'num'},{label:'المدفوع',cls:'num'},{label:'المتبقي',cls:'num'}], trs2, {icon:'wallet', empty:'لا توجد ديون'}) + '</div>';
  } else {
    var cq = (S.ui.custQ || '').trim().toLowerCase();
    var cs = T('customers');
    if (cq) cs = cs.filter(function(r){ return String(r.name).toLowerCase().indexOf(cq) >= 0 || String(r.phone || '').indexOf(cq) >= 0; });
    h += '<div class="search"><input class="inp" placeholder="بحث بالاسم أو الموبايل" value="' + esc(S.ui.custQ || '') + '" data-act="custQ"></div>';
    var trs3 = cs.map(function(r){
      var bal = customerBalance(r);
      return { attrs: ' class="rowlink" data-act="custStatement" data-id="' + esc(r.id) + '"',
        cells: [ '<b>' + esc(r.name) + '</b>', HIDE_PHONES ? '—' : esc(r.phone),
                 bal > 0 ? '<b style="color:#b45309">' + fmt(bal) + '</b>' : fmt(0) ] };
    });
    h += '<div class="card">' + tableHTML([{label:'العميل'},{label:'التليفون'},{label:'عليه',cls:'num'}], trs3, {icon:'users', empty:'لا يوجد عملاء مسجلين'}) + '</div>';
  }
  return h;
};
/* إضافة عميل: الجدول الأصلي فيه name وphone بس — مفيش حقل جديد */
ACT.custAdd = function(){
  openModal({
    title: 'إضافة عميل',
    body: '<div class="field"><label>اسم العميل</label><input class="inp" id="cu-name" data-autofocus></div>' +
          '<div class="field"><label>التليفون</label><input class="inp" id="cu-phone" inputmode="tel" dir="ltr" placeholder="01xxxxxxxxx"></div>',
    actions: '<button class="btn" data-act="modalClose">إلغاء</button><button class="btn primary" data-act="custSave">حفظ</button>'
  });
};
ACT.custSave = function(){
  var nm = String((document.getElementById('cu-name') || {}).value || '').trim();
  var ph = String((document.getElementById('cu-phone') || {}).value || '').trim();
  if (!nm) return toast('اكتب اسم العميل', 'bad');
  var dup = (T('customers') || []).filter(function(c){ return customerNorm(c.name) === customerNorm(nm); })[0];
  if (dup) return toast('العميل <b>' + esc(nm) + '</b> موجود بالفعل', 'bad');
  var rec = row('customers', { id: uid('customers'), name: nm, phone: ph || 'لايوجد' });
  T('customers').push(rec);
  try { auditAdd('إضافة عميل', 'customer', nm, '', ph || '', ''); } catch(e){}
  save(); closeModal();
  S.ui.custTab = 'cust';
  render();
  toast('تم إضافة العميل: ' + nm, 'ok');
};
ACT.custTab = function(d){ S.ui.custTab = d.t; render(); };
ACT.custQ = function(d, el){ S.ui.custQ = el.value; clearTimeout(S.ui.custT); S.ui.custT = setTimeout(render, 220); };
/* رصيد العميل = مجموع المتبقي في فواتير الآجل */
function customerBalance(c){
  if (!c) return 0;
  var p = normPhone(c.phone) || '';
  return round2(T('debt').filter(function(d){
    if (p && normPhone(d.phone) === p) return true;
    return customerNorm(d.name) === customerNorm(c.name);
  }).reduce(function(a, d){ return a + n(d.remain); }, 0));
}
ACT.custStatement = function(d){
  var c = (T('customers') || []).filter(function(x){ return String(x.id) === String(d.id); })[0];
  if (!c) return;
  var p = normPhone(c.phone) || '';
  function mine(row){
    if (p && normPhone(row.phone) === p) return true;
    return customerNorm(row.name) === customerNorm(c.name);
  }
  var debts = T('debt').filter(mine).sort(function(a, b){ return String(b.date) > String(a.date) ? 1 : -1; });
  var pays = T('customer_payment').filter(mine).sort(function(a, b){ return String(b.pay_date || b.date) > String(a.pay_date || a.date) ? 1 : -1; });
  var bal = customerBalance(c);
  var body = '<div class="kpis" style="grid-template-columns:repeat(3,1fr)">' +
    kpi('عليه', fmt(bal), 'متبقي آجل', bal > 0 ? 'bad' : 'ok') +
    kpi('فواتير آجلة', fmt(debts.length), '') +
    kpi('دفعات', fmt(pays.length), '') + '</div>';
  body += '<div class="card"><div class="card-h"><h2>فواتير الآجل</h2></div>' +
    tableHTML([{label:'التاريخ'},{label:'الفاتورة'},{label:'الإجمالي',cls:'num'},{label:'دفع',cls:'num'},{label:'متبقي',cls:'num'}],
      debts.map(function(x){ return { cells: [ fmtDate(x.date), esc(x.invoice), fmt(x.allmoney), fmt(x.paid), '<b>' + fmt(x.remain) + '</b>' ] }; }),
      {icon:'receipt', empty:'مفيش فواتير آجلة'}) + '</div>';
  body += '<div class="card"><div class="card-h"><h2>الدفعات</h2></div>' +
    tableHTML([{label:'التاريخ'},{label:'الفاتورة'},{label:'المبلغ',cls:'num'}],
      pays.map(function(x){ return { cells: [ fmtDate(x.pay_date || x.date), esc(x.invoice || '—'), '<b>' + fmt(payAmt(x)) + '</b>' ] }; }),
      {icon:'wallet', empty:'مفيش دفعات'}) + '</div>';
  openModal({ title: 'كشف حساب — ' + c.name + (c.phone && c.phone !== 'لايوجد' ? ' · ' + c.phone : ''), body: body,
    actions: '<button class="btn" data-act="modalClose">إغلاق</button>' +
             '<button class="btn" data-act="custStmtPreview" data-id="' + esc(c.id) + '">معاينة</button>' +
             '<button class="btn" data-act="custStmtPrint" data-id="' + esc(c.id) + '">طباعة</button>' +
             '<button class="btn primary" data-act="custPay" data-id="' + esc(c.id) + '">سداد دفعة</button>' });
};
/* مستند كشف الحساب (A4) — نفس أرقام الشاشة */
function custStatementHTML(c){
  var p = normPhone(c.phone) || '';
  function mine(row){
    if (p && normPhone(row.phone) === p) return true;
    return customerNorm(row.name) === customerNorm(c.name);
  }
  var debts = T('debt').filter(mine).sort(function(a, b){ return String(b.date) > String(a.date) ? 1 : -1; });
  var pays = T('customer_payment').filter(mine).sort(function(a, b){ return String(b.pay_date || b.date) > String(a.pay_date || a.date) ? 1 : -1; });
  var info = shopInfo();
  var h = '<div class="a4"><h2>' + esc(cleanShopName(info.name) || '') + '</h2>' +
    '<div class="meta">كشف حساب — ' + esc(c.name) + (c.phone && c.phone !== 'لايوجد' ? ' · ' + esc(c.phone) : '') + ' · ' + fmtDate(nowISO()) + '</div>';
  h += '<table><thead><tr><th>التاريخ</th><th>الفاتورة</th><th>الإجمالي</th><th>مدفوع</th><th>متبقي</th></tr></thead><tbody>';
  debts.forEach(function(x){
    h += '<tr><td>' + fmtDate(x.date) + '</td><td>' + esc(x.invoice) + '</td><td>' + fmt(x.allmoney) + '</td><td>' + fmt(x.paid) + '</td><td>' + fmt(x.remain) + '</td></tr>';
  });
  if (!debts.length) h += '<tr><td colspan="5">مفيش فواتير آجلة</td></tr>';
  h += '</tbody></table>';
  h += '<table style="margin-top:10px"><thead><tr><th>التاريخ</th><th>الفاتورة</th><th>المبلغ</th></tr></thead><tbody>';
  pays.forEach(function(x){
    h += '<tr><td>' + fmtDate(x.pay_date || x.date) + '</td><td>' + esc(x.invoice || '—') + '</td><td>' + fmt(payAmt(x)) + '</td></tr>';
  });
  if (!pays.length) h += '<tr><td colspan="3">مفيش دفعات</td></tr>';
  h += '</tbody></table>';
  h += '<div style="margin-top:10px;font-size:14px"><b>المتبقي على العميل: ' + fmt(customerBalance(c)) + ' ج.م</b></div>';
  h += '<div style="margin-top:16px;font-size:12px">التوقيع: ................................</div></div>';
  return h;
}
function custById(id){ return (T('customers') || []).filter(function(x){ return String(x.id) === String(id); })[0]; }
ACT.custStmtPreview = function(d){
  var c = custById(d.id);
  if (!c) return;
  previewDoc(custStatementHTML(c), 'معاينة كشف حساب — ' + c.name);
};
ACT.custStmtPrint = function(d){
  var c = custById(d.id);
  if (!c) return;
  closeModal();
  setTimeout(function(){ printA4(custStatementHTML(c)); }, 200);
};
ACT.custPay = function(d){
  var c = (T('customers') || []).filter(function(x){ return String(x.id) === String(d.id); })[0];
  if (!c) return;
  var bal = customerBalance(c);
  openModal({
    title: 'سداد دفعة — ' + c.name,
    body: '<div class="note info">عليه: <b>' + fmt(bal) + '</b></div>' +
      '<div class="field"><label>المبلغ</label><input class="inp" id="cp-amt" data-autofocus inputmode="decimal"></div>' +
      '<div class="field"><label>طريقة الدفع</label><select class="inp" id="cp-method">' +
        [['cash','نقدي'],['instapay','انستا باي'],['vodafone','فودافون كاش']].map(function(o){ return '<option value="'+o[0]+'">'+o[1]+'</option>'; }).join('') +
      '</select></div>' +
      '<div class="field"><label>البيان</label><input class="inp" id="cp-desc" value="سداد على الحساب"></div>',
    actions: '<button class="btn" data-act="modalClose">إلغاء</button><button class="btn primary" data-act="custPaySave" data-id="' + esc(c.id) + '">حفظ</button>'
  });
};
ACT.custPaySave = function(d){
  var c = (T('customers') || []).filter(function(x){ return String(x.id) === String(d.id); })[0];
  if (!c) return;
  var amt = n(document.getElementById('cp-amt').value);
  if (amt <= 0) return toast('اكتب المبلغ', 'bad');
  var method = document.getElementById('cp-method').value;
  var desc = (document.getElementById('cp-desc').value || 'سداد').trim();
  /* الدفعة تتسجل في customer_payment الأصلي وتتخصم من أقدم فاتورة آجلة */
  T('customer_payment').push(row('customer_payment', { id: uid('customer_payment'), name: c.name,
    phone: (c.phone && c.phone !== 'لايوجد') ? c.phone : 'لايوجد', paid: s(round2(amt)),
    description: desc + ' · ' + (PAY_LABEL[method] || method), pay_date: nowISO(), invoice: '' }));
  var left = amt;
  var p = normPhone(c.phone) || '';
  T('debt').filter(function(x){ return (p && normPhone(x.phone) === p) || customerNorm(x.name) === customerNorm(c.name); })
    .sort(function(a, b){ return String(a.date) > String(b.date) ? 1 : -1; })
    .forEach(function(x){
      if (left <= 0) return;
      var take = Math.min(left, n(x.remain));
      if (take <= 0) return;
      txSet(x, 'paid', s(round2(n(x.paid) + take)));
      txSet(x, 'remain', s(round2(n(x.remain) - take)));
      left = round2(left - take);
    });
  auditAdd('سداد عميل', 'customer', c.name, '', fmt(amt) + ' · ' + (PAY_LABEL[method] || method), '');
  save(); closeModal(); render(); toast('تم تسجيل سداد ' + fmt(amt) + ' من ' + c.name, 'ok');
};
ACT.payQ = function(d, el){ S.ui.payQ = el.value; clearTimeout(S.ui.payT); S.ui.payT = setTimeout(render, 250); };
ACT.payNew = function(){
  openModal({
    title: 'تسجيل دفعة',
    body: '<div class="field"><label>اسم العميل</label><input class="inp" id="pm-name" data-autofocus></div>' +
      (HIDE_PHONES ? '' : '<div class="grid2"><div class="field"><label>التليفون</label><input class="inp" id="pm-phone" inputmode="tel"></div>' +
      '<div class="field"><label>المبلغ</label><input class="inp" id="pm-paid" inputmode="decimal"></div></div>') +
      (HIDE_PHONES ? '<div class="field"><label>المبلغ</label><input class="inp" id="pm-paid" inputmode="decimal"></div>' : '') +
      '<div class="field"><label>البيان</label><input class="inp" id="pm-desc" placeholder="دفعة نقدية"></div>' +
      '<div class="field"><label>التاريخ</label><input class="inp date-inp" type="text" inputmode="numeric" dir="ltr" id="pm-date" value="' + fmtDate(nowISO()) + '"></div>',
    actions: '<button class="btn" data-act="modalClose">إلغاء</button><button class="btn primary" data-act="paySave">حفظ</button>'
  });
};
ACT.paySave = function(){
  var name = document.getElementById('pm-name').value.trim();
  var paid = n(document.getElementById('pm-paid').value);
  if (!name) return toast('اكتب اسم العميل', 'bad');
  var phEl = document.getElementById('pm-phone');
  if (phEl && !phoneOK(phEl.value)) return toast(PHONE_MSG, 'bad');
  var phone = (HIDE_PHONES || !phEl) ? '' : (normPhone(phEl.value) || '');
  var out = customerOutstanding(name, phone);
  var res = collectCustomerPayment(name, phone, paid, out, document.getElementById('pm-desc').value.trim() || 'دفعة',
                                   parseDateText(document.getElementById('pm-date').value) || nowISO());
  if (!res.ok) return toast(res.why, 'bad');
  save(); closeModal(); render(); toast('تم تسجيل الدفعة — اتخصمت من المتبقي', 'ok');
};
ACT.debtPay = function(d){
  var debt = T('debt').filter(function(r){ return String(r.id) === String(d.id); })[0];
  if (!debt) return;
  openModal({
    title: 'تحصيل من ' + debt.name,
    body: '<div class="note info">المتبقي على العميل: <b>' + fmt(debt.remain) + '</b></div>' +
      '<div class="field"><label>المبلغ المحصّل</label><input class="inp" id="dp-paid" inputmode="decimal" data-autofocus value="' + fmt(debt.remain) + '"></div>',
    actions: '<button class="btn" data-act="modalClose">إلغاء</button><button class="btn primary" data-act="debtPaySave" data-id="' + esc(d.id) + '">حفظ</button>'
  });
};
ACT.debtPaySave = function(d){
  var debt = T('debt').filter(function(r){ return String(r.id) === String(d.id); })[0];
  if (!debt) return;
  var paid = n(document.getElementById('dp-paid').value);
  if (!(paid > 0)) return toast('اكتب مبلغ أكبر من صفر', 'bad');
  if (paid > n(debt.remain) + 0.001) return toast('المبلغ أكبر من المتبقي (' + fmt(debt.remain) + ')', 'bad');
  debt.paid = s(round2(n(debt.paid) + paid));
  debt.remain = s(round2(n(debt.remain) - paid));
  T('customer_payment').push(row('customer_payment', {
    id: uid('customer_payment'), name: debt.name, phone: debt.phone || 'لايوجد', paid: s(round2(paid)),
    description: 'تحصيل فاتورة آجلة ' + debt.invoice, pay_date: nowISO(), invoice: debt.invoice
  }));
  save(); closeModal(); render(); toast('تم التحصيل', 'ok');
};

/* سندات القبض — على جدول recipts + recipt_pay الأصلي */
function receiptsTabHTML(){
  var rows = T('recipts').slice().sort(function(a, b){ return String(b.invoice_date) > String(a.invoice_date) ? 1 : -1; });
  var tot = sumBy(rows, 'total'), paid = sumBy(rows, 'paid'), rem = sumBy(rows, 'remain');
  var h = '<div class="kpis" style="grid-template-columns:repeat(3,1fr)">' +
    kpi('إجمالي السندات', fmt(tot), rows.length + ' سند') +
    kpi('المحصّل', fmt(paid), 'من السندات', 'ok') +
    kpi('المتبقي', fmt(rem), 'لم يُحصَّل', rem > 0 ? 'bad' : 'ok') + '</div>';
  h += '<div style="margin-bottom:8px"><button class="btn primary sm" data-act="reciptNew">＋ سند قبض</button></div>';
  var trs = rows.slice(0, 300).map(function(r){
    return { attrs: ' class="rowlink" data-act="reciptPay" data-id="' + esc(r.id) + '"',
      cells: [ fmtDate(r.invoice_date), '<b>' + esc(r.name) + '</b>', esc(r.invoice || '—'),
               fmt(r.total), fmt(r.paid), '<b>' + fmt(r.remain) + '</b>',
               '<button class="btn sm ghost" data-act="reciptPrint" data-id="' + esc(r.id) + '">طباعة</button>' ] };
  });
  h += '<div class="card">' + tableHTML([{label:'التاريخ'},{label:'الاسم'},{label:'المرجع'},{label:'المبلغ',cls:'num'},{label:'المحصّل',cls:'num'},{label:'المتبقي',cls:'num'},{label:''}],
    trs, {icon:'receipt', empty:'لا توجد سندات'}) + '</div>';
  return h;
}
ACT.reciptNew = function(){
  if (typeof need === 'function' && !need('customerPayment', 'سندات القبض')) return;
  openModal({
    title: 'سند قبض جديد',
    body: '<div class="field"><label>الاسم</label><input class="inp" id="rc-name" data-autofocus></div>' +
      '<div class="grid2"><div class="field"><label>المرجع / الفاتورة</label><input class="inp" id="rc-inv"></div>' +
      '<div class="field"><label>التاريخ</label><input class="inp date-inp" type="text" inputmode="numeric" dir="ltr" id="rc-date" value="' + fmtDate(nowISO()) + '"></div></div>' +
      '<div class="grid2"><div class="field"><label>المبلغ</label><input class="inp" id="rc-total" inputmode="decimal"></div>' +
      '<div class="field"><label>المدفوع الآن</label><input class="inp" id="rc-paid" inputmode="decimal" value="0"></div></div>',
    actions: '<button class="btn" data-act="modalClose">إلغاء</button><button class="btn primary" data-act="reciptSave">حفظ</button>'
  });
};
ACT.reciptSave = function(){
  var name = (document.getElementById('rc-name').value || '').trim();
  var total = n(document.getElementById('rc-total').value);
  var paid = n(document.getElementById('rc-paid').value);
  if (!name) return toast('اكتب الاسم', 'bad');
  if (total <= 0) return toast('اكتب المبلغ', 'bad');
  if (paid > total) paid = total;
  T('recipts').push(row('recipts', { id: uid('recipts'), name: name, invoice: (document.getElementById('rc-inv').value || '').trim(),
    invoice_date: parseDateText(document.getElementById('rc-date').value) || nowISO(),
    total: s(round2(total)), paid: s(round2(paid)), remain: s(round2(total - paid)) }));
  auditAdd('سند قبض', 'recipts', name, '', fmt(total), '');
  save(); closeModal(); render(); toast('تم حفظ السند', 'ok');
};
ACT.reciptPay = function(d){
  var r = T('recipts').filter(function(x){ return String(x.id) === String(d.id); })[0];
  if (!r) return;
  openModal({
    title: 'تحصيل على سند — ' + r.name,
    body: '<div class="note info">المتبقي على السند: <b>' + fmt(r.remain) + '</b></div>' +
      '<div class="field"><label>المبلغ المحصّل</label><input class="inp" id="rp-amt" data-autofocus inputmode="decimal" value="' + fmt(r.remain) + '"></div>',
    actions: '<button class="btn" data-act="modalClose">إلغاء</button><button class="btn primary" data-act="reciptPaySave" data-id="' + esc(r.id) + '">حفظ</button>'
  });
};
ACT.reciptPaySave = function(d){
  var r = T('recipts').filter(function(x){ return String(x.id) === String(d.id); })[0];
  if (!r) return;
  var amt = n(document.getElementById('rp-amt').value);
  if (amt <= 0) return toast('اكتب المبلغ', 'bad');
  if (amt > n(r.remain)) amt = n(r.remain);
  T('recipt_pay').push(row('recipt_pay', { id: uid('recipt_pay'), name: r.name, invoice: r.invoice || '',
    pay_date: nowISO(), total: s(n(r.total)), paid: s(round2(amt)), remain: s(round2(n(r.remain) - amt)) }));
  txSet(r, 'paid', s(round2(n(r.paid) + amt)));
  txSet(r, 'remain', s(round2(n(r.remain) - amt)));
  auditAdd('تحصيل سند', 'recipts', r.name, '', fmt(amt), '');
  save(); closeModal(); render(); toast('تم التحصيل', 'ok');
};
ACT.reciptPrint = function(d){
  var r = T('recipts').filter(function(x){ return String(x.id) === String(d.id); })[0];
  if (!r) return;
  var info = shopInfo();
  var h = '<style>@page{size:80mm auto;margin:2mm}.receipt{width:74mm !important;margin:0 auto}</style><div class="receipt">' +
    '<div class="rc-head"><h2>' + esc(cleanShopName(info.name) || 'المحل') + '</h2></div>' +
    '<div style="text-align:center;font-weight:800;font-size:13px;margin:4px 0">سند قبض</div>' +
    '<div style="display:flex;justify-content:space-between;font-size:11.5px"><span>' + esc(r.name) + '</span><span>' + fmtDate(r.invoice_date) + '</span></div>' +
    (r.invoice ? '<div style="font-size:11.5px">المرجع: ' + esc(r.invoice) + '</div>' : '') +
    '<div class="sep"></div>' +
    '<div style="display:flex;justify-content:space-between;font-size:12px"><span>المبلغ</span><span>' + fmt(r.total) + '</span></div>' +
    '<div style="display:flex;justify-content:space-between;font-size:12px"><span>المدفوع</span><span>' + fmt(r.paid) + '</span></div>' +
    '<div style="display:flex;justify-content:space-between;font-size:12px"><span>المتبقي</span><span>' + fmt(r.remain) + '</span></div>' +
    '<div class="sep"></div>' +
    (info.phone ? '<div class="rc-foot">ت: ' + esc(info.phone) + '</div>' : '') +
    (info.address ? '<div class="rc-foot">' + esc(info.address) + '</div>' : '') +
    '<div class="thx">' + esc(String(info.thanks || 'شكرًا لزيارتكم')) + '</div></div>';
  printHTML(h);
};

/* ---------------- الفواتير المعلقة ---------------- */
SCREENS.held = function(){
  var rows = T('suspesion');
  var groups = {};
  rows.forEach(function(r){
    var k = r.suspession_recipt || r.customer || '1';
    if (!groups[k]) groups[k] = { code: k, count: 0, total: 0, items: [] };
    groups[k].count += n(r.count);
    groups[k].total += n(r.total);
    groups[k].items.push(r);
  });
  var keys = Object.keys(groups);
  var h = pageHead('الفواتير المعلقة', keys.length + ' فاتورة');
  if (!keys.length) return h + '<div class="card">' + emptyBox('pause', 'لا توجد فواتير معلقة') + '</div>';
  keys.forEach(function(k){
    var g = groups[k];
    h += '<div class="card"><div class="card-h"><h2>فاتورة معلقة ' + esc(k) + '</h2><div class="spacer"></div><b>' + fmt(g.total) + '</b></div>' +
      '<div class="tsub" style="margin-bottom:8px">' + g.items.length + ' صنف · ' + fmt(g.count) + ' قطعة</div>' +
      '<div class="btn-row"><button class="btn primary sm" data-act="heldResume" data-code="' + esc(k) + '">استكمال</button>' +
      '<button class="btn sm" data-act="heldRename" data-code="' + esc(k) + '">تغيير الاسم</button>' +
      '<button class="btn danger sm" data-act="heldDel" data-code="' + esc(k) + '">حذف</button></div></div>';
  });
  return h;
};
ACT.heldResume = function(d){
  var rows = T('suspesion').filter(function(r){ return String(r.suspession_recipt || r.customer) === String(d.code); });
  S.cart = rows.map(function(r){
    var it = findItem(r.item_id);
    return { itemId: r.item_id, name: it ? it.name : 'صنف', code: it ? it.code : '', qty: n(r.count), price: n(r.price), cost: it ? n(it.itemCost) : 0, disc: n(r.discount) };
  });
  go('pos');
  toast('تم استكمال الفاتورة المعلقة ' + d.code, 'ok');
};
ACT.heldRename = function(d){
  var oldCode = String(d.code);
  openModal({
    title: 'تغيير اسم الفاتورة المعلقة',
    body: '<div class="field"><label>الاسم الجديد</label><input class="inp" id="hr-name" data-autofocus value="' + esc(oldCode) + '"></div>' +
      '<div class="tsub">إذا كان الاسم الجديد موجودًا، سيُسأل: تُكمل على الموجودة أم تغيّر الاسم؟</div>',
    actions: '<button class="btn" data-act="modalClose">إلغاء</button>' +
             '<button class="btn primary" data-act="heldRenameGo" data-old="' + esc(oldCode) + '">حفظ</button>'
  });
};
ACT.heldRenameGo = function(d){
  var oldCode = String(d.old);
  var nm = String((document.getElementById('hr-name') || {}).value || '').trim();
  if (!nm) return toast('اكتب اسمًا جديدًا', 'bad');
  var rows = T('suspesion').filter(function(r){ return String(r.suspession_recipt || r.customer) === oldCode; });
  var key = holdNorm(nm);
  var clash = Object.keys(holdGroups()).filter(function(k){ return k === key && holdGroups()[k].label !== oldCode; })[0];
  function apply(){
    rows.forEach(function(r){ r.suspession_recipt = nm; r.customer = nm; });
    save(); closeModal(); render(); toast('تم تغيير الاسم إلى «' + nm + '»', 'ok');
  }
  if (clash && holdNorm(oldCode) !== key){
    return confirmBox('اسم مكرر', 'فيه فاتورة معلقة اسمها «' + esc(holdGroups()[clash].label) + '» — تُكمل عليها أم تغيّر الاسم؟',
      'إكمال على الموجودة', function(){
        rows.forEach(function(r){
          var db = cur();
          db.tables.suspesion = T('suspesion').filter(function(x){ return x !== r; });
        });
        save(); closeModal(); render(); toast('تمت الإضافة على «' + nm + '»', 'ok');
      }, false);
  }
  apply();
};
ACT.heldDel = function(d){
  confirmBox('حذف فاتورة معلقة', 'هل تُحذف الفاتورة المعلقة ' + esc(d.code) + '؟', 'حذف', function(){
    var db = cur();
    db.tables.suspesion = T('suspesion').filter(function(r){ return String(r.suspession_recipt || r.customer) !== String(d.code); });
    save(); render(); toast('تم الحذف', 'ok');
  }, true);
};

/* ---------------- التقارير ---------------- */
SCREENS.reports = function(){
  var tab = S.ui.repTab || 'daily';
  var from = S.ui.repFrom || monthStart(nowISO());
  var to = S.ui.repTo || nowISO();
  var h = pageHead('التقارير', fmtDate(from) + ' → ' + fmtDate(to),
    '<button class="btn sm" data-act="repPrint">طباعة</button>');
  h += '<div class="card tight"><div class="grid2">' +
    '<div class="field" style="margin:0"><label>من</label>' + dateInputHTML(from, 'repFromChange') + '</div>' +
    '<div class="field" style="margin:0"><label>إلى</label>' + dateInputHTML(to, 'repToChange') + '</div>' +
  '</div></div>';
  h += '<div class="tabs">' +
    '<button class="tab ' + (tab === 'daily' ? 'on' : '') + '" data-act="repTab" data-t="daily">تقرير يومي</button>' +
    '<button class="tab ' + (tab === 'items' ? 'on' : '') + '" data-act="repTab" data-t="items">تقرير الأصناف</button>' +
    '<button class="tab ' + (tab === 'stock' ? 'on' : '') + '" data-act="repTab" data-t="stock">المخزون</button>' +
  '</div>';
  var rep = buildReport(tab, from, to);
  h += '<div class="card">' + rep.html + '</div>';
  S.ui.repData = rep;
  return h;
};
function buildReport(tab, from, to){
  if (tab === 'daily'){
    var sales = salesInRange(from, to);
    var days = {};
    sales.forEach(function(r){
      var d = String(r.date).slice(0,10);
      if (!days[d]) days[d] = { date: d, total: 0, profit: 0, disc: 0, qty: 0, invs: {} };
      days[d].total += n(r.total); days[d].profit += n(r.profit); days[d].disc += n(r.discount); days[d].qty += n(r.count);
      days[d].invs[r.invoice] = 1;
    });
    var exps = expensesRealInRange(from, to);
    var legacyExp = sumBy(expensesLegacyReturnsInRange(from, to), 'price');
    exps.forEach(function(e){
      var d = String(e.date).slice(0,10);
      if (!days[d]) days[d] = { date: d, total: 0, profit: 0, disc: 0, qty: 0, invs: {}, exp: 0 };
      days[d].exp = (days[d].exp || 0) + n(e.price);
    });
    /* الإجمالي من رأس الفاتورة: نستبدل مجموع السطور بإجمالي الرأس لنفس اليوم */
    var headByDay = {}, headAll = 0;
    invoicesInRange(from, to).forEach(function(h){
      var d = String(h.invoice_date || '').slice(0,10);
      headByDay[d] = round2((headByDay[d] || 0) + n(h.total));
      headAll = round2(headAll + n(h.total));
    });
    var linesAll = 0;
    Object.keys(days).forEach(function(k){ linesAll = round2(linesAll + days[k].total); });
    Object.keys(headByDay).forEach(function(k){
      if (!days[k]) days[k] = { date: k, total: 0, profit: 0, disc: 0, qty: 0, invs: {}, exp: 0 };
      days[k].headTotal = headByDay[k];
    });
    keys = Object.keys(days).sort();
    var T1 = { total:0, profit:0, disc:0, qty:0, exp:0, invs:0 };
    var trs = keys.map(function(k){
      var d = days[k];
      var dayTotal = (d.headTotal !== undefined) ? d.headTotal : d.total;
      T1.total += dayTotal; T1.profit += d.profit; T1.disc += d.disc; T1.qty += d.qty; T1.exp += (d.exp || 0); T1.invs += Object.keys(d.invs).length;
      return { cells: [ fmtDate(d.date), dayName(d.date), fmt(Object.keys(d.invs).length), fmt(d.qty), fmt(dayTotal), fmt(d.disc), fmt(d.profit), fmt(d.exp || 0), '<b>' + fmt(round2(dayTotal - (d.exp || 0))) + '</b>' ] };
    });
    var html = tableHTML([{label:'التاريخ'},{label:'اليوم'},{label:'فواتير',cls:'num'},{label:'قطع',cls:'num'},{label:'المبيعات',cls:'num'},{label:'الخصم',cls:'num'},{label:'الربح',cls:'num'},{label:'مصروفات',cls:'num'},{label:'الصافي',cls:'num'}], trs, {icon:'chart', empty:'لا توجد حركة في هذه الفترة'});
    html += '<div class="list-row" style="margin-top:8px"><div class="g"><b>الإجمالي</b><span>' + fmt(T1.invs) + ' فاتورة · ' + fmt(T1.qty) + ' قطعة</span></div><b>' + fmt(T1.total) + '</b></div>';
    html += '<div class="list-row"><div class="g"><b>الربح</b><span>بعد الخصم</span></div><b>' + fmt(T1.profit) + '</b></div>';
    var headLinesDiff = round2(T1.total - linesAll);
    if (Math.abs(headLinesDiff) > 0.01){
      html += '<div class="list-row"><div class="g"><b>فرق رأس الفاتورة عن أسطرها</b><span>موجود في بيانات البرنامج القديم — مش من البرنامج · الأسطر ' + fmt(linesAll) + '</span></div><b style="color:#b45309">' + fmt(headLinesDiff) + '</b></div>';
    }
    var retTotal = sumBy(returnsInRange(from, to), 'total');
    if (retTotal) html += '<div class="list-row"><div class="g"><b>المرتجعات</b><span>بتتخصم من صافي البيع</span></div><b style="color:#b45309">− ' + fmt(retTotal) + '</b></div>';
    var invDiscTotal = sumBy(T('invs').filter(function(h){ var d = String(h.invoice_date || '').slice(0,10); return d >= from && d <= to; }), 'discount');
    var extraDisc = round2(n(invDiscTotal) - n(T1.disc));
    if (extraDisc > 0.004) html += '<div class="list-row"><div class="g"><b>خصم على الفواتير</b><span>خصم إجمالي مطبّق بعد السطور</span></div><b>' + fmt(extraDisc) + '</b></div>';
    html += '<div class="list-row"><div class="g"><b>المصروفات</b><span>بدون المرتجعات</span></div><b>' + fmt(T1.exp) + '</b></div>';
    if (legacyExp) html += '<div class="list-row"><div class="g"><b>مرتجع بيع مسجَّل في المصروفات</b><span>محسوب في المرتجعات — مش في المصروفات</span></div><b>' + fmt(legacyExp) + '</b></div>';
    if (retTotal) html += '<div class="list-row"><div class="g"><b>الربح بعد المرتجعات</b><span>الربح − المرتجعات</span></div><b>' + fmt(round2(T1.profit - retTotal)) + '</b></div>';
    html += '<div class="list-row"><div class="g"><b>الصافي</b><span>مبيعات − مرتجعات − مصروفات</span></div><b style="font-size:16px">' + fmt(round2(T1.total - retTotal - T1.exp)) + '</b></div>';
    return { html: html, kind:'daily', from: from, to: to, totals: T1, rows: keys.map(function(k){ return days[k]; }) };
  }
  if (tab === 'items'){
    var sales2 = salesInRange(from, to);
    var by = {};
    sales2.forEach(function(r){
      var k = r.item_name || '—';
      if (!by[k]) by[k] = { name: k, qty: 0, total: 0, profit: 0, back: 0 };
      by[k].qty += n(r.count); by[k].total += n(r.total); by[k].profit += n(r.profit); by[k].back += n(r.back_count);
    });
    var arr = Object.keys(by).map(function(k){ return by[k]; }).sort(function(a, b){ return b.total - a.total; });
    var trs2 = arr.map(function(x){
      return { cells: [ '<b>' + esc(x.name) + '</b>', fmt(x.qty), fmt(x.back), fmt(x.total), fmt(x.profit) ] };
    });
    var html2 = tableHTML([{label:'الصنف'},{label:'الكمية',cls:'num'},{label:'مرتجع',cls:'num'},{label:'المبيعات',cls:'num'},{label:'الربح',cls:'num'}], trs2, {icon:'chart', empty:'لا توجد مبيعات في هذه الفترة'});
    return { html: html2, kind:'items', from: from, to: to, rows: arr };
  }
  var items = T('item').slice().sort(function(a, b){ return n(b.count) * n(b.itemCost) - n(a.count) * n(a.itemCost); });
  var trs3 = items.map(function(it){
    return { cells: [ '<b>' + esc(it.name) + '</b>', esc(it.code), fmt(it.count), fmt(it.itemCost), fmt(round2(n(it.count) * n(it.itemCost))), fmt(it.itemSellPrice), fmt(round2(n(it.count) * n(it.itemSellPrice))) ] };
  });
  var html3 = tableHTML([{label:'الصنف'},{label:'الكود'},{label:'الكمية',cls:'num'},{label:'الشراء',cls:'num'},{label:'قيمة التكلفة',cls:'num'},{label:'البيع',cls:'num'},{label:'قيمة البيع',cls:'num'}], trs3, {icon:'box'});
  return { html: html3, kind:'stock', from: from, to: to, rows: items };
}
ACT.repTab = function(d){ S.ui.repTab = d.t; render(); };
ACT.repFromChange = function(d, el){ var v = parseDateText(el.value); if (v) S.ui.repFrom = v; render(); };
ACT.repToChange = function(d, el){ var v = parseDateText(el.value); if (v) S.ui.repTo = v; render(); };
ACT.repPrint = function(){
  var tab = S.ui.repTab || 'daily', from = S.ui.repFrom || monthStart(nowISO()), to = S.ui.repTo || nowISO();
  var info = shopInfo();
  var rep = buildReport(tab, from, to);
  var title = tab === 'daily' ? 'تقرير المبيعات اليومي' : (tab === 'items' ? 'تقرير الأصناف' : 'تقرير المخزون');
  var body = '<div class="a4"><h2>' + esc(info.name || '') + '</h2><div class="meta">' + title + ' — من ' + fmtDate(from) + ' إلى ' + fmtDate(to) + '</div>';
  if (tab === 'daily'){
    body += '<table><thead><tr><th>التاريخ</th><th>فواتير</th><th>قطع</th><th>المبيعات</th><th>الخصم</th><th>الربح</th><th>مصروفات</th><th>الصافي</th></tr></thead><tbody>';
    rep.rows.forEach(function(d){
      body += '<tr><td>' + fmtDate(d.date) + '</td><td>' + Object.keys(d.invs).length + '</td><td>' + fmt(d.qty) + '</td><td>' + fmt(d.total) + '</td><td>' + fmt(d.disc) + '</td><td>' + fmt(d.profit) + '</td><td>' + fmt(d.exp || 0) + '</td><td>' + fmt(d.total - (d.exp || 0)) + '</td></tr>';
    });
    body += '</tbody><tfoot><tr><td>الإجمالي</td><td>' + fmt(rep.totals.invs) + '</td><td>' + fmt(rep.totals.qty) + '</td><td>' + fmt(rep.totals.total) + '</td><td>' + fmt(rep.totals.disc) + '</td><td>' + fmt(rep.totals.profit) + '</td><td>' + fmt(rep.totals.exp) + '</td><td>' + fmt(rep.totals.total - rep.totals.exp) + '</td></tr></tfoot></table>';
  } else if (tab === 'items'){
    body += '<table><thead><tr><th>الصنف</th><th>الكمية</th><th>مرتجع</th><th>المبيعات</th><th>الربح</th></tr></thead><tbody>';
    rep.rows.forEach(function(x){ body += '<tr><td>' + esc(x.name) + '</td><td>' + fmt(x.qty) + '</td><td>' + fmt(x.back) + '</td><td>' + fmt(x.total) + '</td><td>' + fmt(x.profit) + '</td></tr>'; });
    body += '</tbody></table>';
  } else {
    body += '<table><thead><tr><th>الصنف</th><th>الكود</th><th>الكمية</th><th>الشراء</th><th>قيمة التكلفة</th><th>البيع</th><th>قيمة البيع</th></tr></thead><tbody>';
    rep.rows.forEach(function(it){ body += '<tr><td>' + esc(it.name) + '</td><td>' + esc(it.code) + '</td><td>' + fmt(it.count) + '</td><td>' + fmt(it.itemCost) + '</td><td>' + fmt(round2(n(it.count) * n(it.itemCost))) + '</td><td>' + fmt(it.itemSellPrice) + '</td><td>' + fmt(round2(n(it.count) * n(it.itemSellPrice))) + '</td></tr>'; });
    body += '</tbody></table>';
  }
  body += '<div style="font-size:11px;color:#555;margin-top:6px">طُبع في ' + fmtDate(nowISO()) + '</div>';
  body += '</div>';
  printA4(body);
};
