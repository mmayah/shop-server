/* ============================================================
   screens (4): الإحصائيات والتقارير
   ============================================================ */

function yearStart(iso){ return String(iso).slice(0, 4) + '-01-01'; }
function weekStart(iso){
  var d = new Date(iso + 'T00:00:00');
  var wd = d.getDay(); // 0=Sun
  return addDays(iso, -wd);
}

function statsPeriod(){
  var to = S.ui.stTo || nowISO();
  var from = S.ui.stFrom || yearStart(to);
  return { from: from, to: to };
}

function statsTotals(from, to){
  var sales = salesInRange(from, to);
  var t = {};
  /* الإجمالي من رأس الفاتورة (invs) — الأسطر للتفاصيل والأصناف والربح بس */
  t.sales = invoiceSalesInRange(from, to);
  t.lines = sumBy(sales, 'total');
  t.headLinesDiff = round2(t.sales - t.lines);
  t.profit = sumBy(sales, 'profit');
  t.discount = sumBy(sales, 'discount');
  t.qty = sumBy(sales, 'count');
  t.invoices = countInvoices(from, to);
  t.returns = sumBy(returnsInRange(from, to), 'total');
  var exps = expensesRealInRange(from, to);
  t.expenses = sumBy(exps, 'price');
  t.expLegacy = sumBy(expensesLegacyReturnsInRange(from, to), 'price');
  t.purchases = sumBy(T('items_purchases'), 'total');
  t.net = round2(t.profit - t.expenses);
  t.cash = round2(t.sales - t.returns);
  return t;
}

function monthBars(year){
  var rows = T('daily_sales'), sums = [];
  for (var m = 0; m < 12; m++) sums.push(0);
  for (var i = 0; i < rows.length; i++){
    var d = String(rows[i].date).slice(0, 10);
    if (d.slice(0, 4) !== String(year)) continue;
    var mi = parseInt(d.slice(5, 7), 10) - 1;
    if (mi >= 0 && mi < 12) sums[mi] += n(rows[i].total);
  }
  return sums;
}

function chartHTML(year){
  var sums = monthBars(year);
  var mx = Math.max.apply(null, sums.concat([1]));
  var h = '<div class="dots" style="height:120px;align-items:flex-end;gap:5px">';
  sums.forEach(function(v, i){
    var pct = Math.round((v / mx) * 100);
    h += '<div style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%">' +
      '<div style="font-size:9px;color:var(--muted);margin-bottom:2px;white-space:nowrap">' + (v ? fmt(Math.round(v / 1000)) + 'ك' : '') + '</div>' +
      '<div style="width:100%;background:' + (v ? 'var(--brand)' : '#e2e8f0') + ';height:' + Math.max(pct, 2) + '%;border-radius:4px 4px 0 0"></div>' +
      '<div style="font-size:9.5px;color:var(--muted);margin-top:3px">' + AR_MONTHS[i].slice(0, 3) + '</div>' +
    '</div>';
  });
  h += '</div>';
  return h;
}

function topItems(from, to, key, limit){
  var rows = salesInRange(from, to), by = {};
  rows.forEach(function(r){
    var k = r.item_name || '—';
    if (!by[k]) by[k] = { name: k, qty: 0, total: 0, profit: 0 };
    by[k].qty += n(r.count);
    by[k].total += n(r.total);
    by[k].profit += n(r.profit);
  });
  return Object.keys(by).map(function(k){ return by[k]; })
    .sort(function(a, b){ return b[key] - a[key]; }).slice(0, limit || 10);
}

SCREENS.stats = function(){
  var tab = S.ui.stTab || 'over';
  var p = statsPeriod();
  var t = statsTotals(p.from, p.to);
  var year = p.to.slice(0, 4);
  var h = pageHead('الإحصائيات', fmtDate(p.from) + ' → ' + fmtDate(p.to),
    '<button class="btn sm" data-act="stPrint">طباعة</button>' +
    '<button class="btn sm" data-act="stExport">تصدير إكسل</button>');

  // period filter
  h += '<div class="card tight">' +
    '<div class="tabs tabs-grid3" style="margin-bottom:8px">' +
      '<button class="tab" data-act="stQuick" data-k="today">اليوم</button>' +
      '<button class="tab" data-act="stQuick" data-k="week">الأسبوع</button>' +
      '<button class="tab" data-act="stQuick" data-k="month">الشهر</button>' +
      '<button class="tab" data-act="stQuick" data-k="year">السنة</button>' +
      '<button class="tab" data-act="stQuick" data-k="ytd">من أول السنة</button>' +
    '</div>' +
    '<div class="grid2">' +
      '<div class="field" style="margin:0"><label>من تاريخ</label>' + dateInputHTML(p.from, 'stFromChange') + 
        '<div class="tsub" style="margin-top:3px">المختار: <b>' + fmtDate(p.from) + '</b></div></div>' +
      '<div class="field" style="margin:0"><label>إلى تاريخ</label>' + dateInputHTML(p.to, 'stToChange') + 
        '<div class="tsub" style="margin-top:3px">المختار: <b>' + fmtDate(p.to) + '</b></div></div>' +
    '</div></div>';

  h += '<div class="tabs tabs-grid2">' +
    '<button class="tab ' + (tab === 'over' ? 'on' : '') + '" data-act="stTab" data-t="over">نظرة عامة</button>' +
    '<button class="tab ' + (tab === 'daily' ? 'on' : '') + '" data-act="stTab" data-t="daily">تقرير يومي</button>' +
    '<button class="tab ' + (tab === 'items' ? 'on' : '') + '" data-act="stTab" data-t="items">تقرير الأصناف</button>' +
    '<button class="tab ' + (tab === 'stock' ? 'on' : '') + '" data-act="stTab" data-t="stock">المخزون</button>' +
  '</div>';

  if (tab === 'over'){
    h += '<div class="kpis" style="grid-template-columns:repeat(2,1fr)">' +
      kpi('إجمالي المبيعات', fmt(t.sales), t.invoices + ' فاتورة · ' + fmt(t.qty) + ' قطعة', 'brand') +
      (can('profits') ? kpi('إجمالي الأرباح', fmt(t.profit), 'قبل المصروفات', 'ok') : '') +
      kpi('الخصومات', fmt(t.discount), 'خصم العملاء') +
      kpi('المرتجعات', fmt(t.returns), 'مردود للعميل', t.returns ? 'bad' : '') +
      kpi('المشتريات', fmt(t.purchases), 'إجمالي كل المشتريات') +
      kpi('المصروفات', fmt(t.expenses), 'بدون المرتجعات', t.expenses ? 'bad' : '') +
    '</div>' +
    '<div class="tsub" style="margin:-4px 2px 10px;line-height:1.5">المصروفات هنا هي مصروفات حقيقية فقط (إيجار · كهرباء · غيرها). ' +
      'البرنامج القديم سجّل مرتجعات كتير جوه جدول المصروفات بنوع «مرتجع بيع» — دي بتتحسب في المرتجعات' +
      (t.expLegacy ? ' (إجمالي ' + fmt(t.expLegacy) + ' في الفترة دي)' : '') + ' ومش بتتضاف على المصروفات، عشان ما تتحسبش مرتين.</div>';
    if (can('profits')) h += '<div class="card" style="background:linear-gradient(160deg,#0f766e,#115e59);color:#fff;border:0">' +
      '<div class="card-h"><h2 style="color:#fff">صافي الربح</h2><span class="hint" style="color:rgba(255,255,255,.8)">الأرباح − المصروفات</span></div>' +
      '<div style="font-size:30px;font-weight:800;letter-spacing:-.5px">' + fmt(t.net) + ' <span style="font-size:14px;font-weight:600">ج.م</span></div>' +
      '<div style="font-size:12px;opacity:.85;margin-top:2px">كاش بعد المرتجعات: ' + fmt(t.cash) + ' ج.م</div></div>';

    h += '<div class="card"><div class="card-h"><h2>المبيعات شهر بشهر — ' + year + '</h2></div>' + chartHTML(year) + '</div>';

    var bySales = topItems(p.from, p.to, 'total', 10);
    var byProfit = can('profits') ? topItems(p.from, p.to, 'profit', 10) : [];
    h += '<div class="card"><div class="card-h"><h2>أفضل 10 أصناف مبيعًا</h2></div>' +
      tableHTML([{label:'الصنف'},{label:'الكمية',cls:'num'},{label:'المبيعات',cls:'num'}],
        bySales.map(function(x){ return { cells: ['<b>' + esc(x.name) + '</b>', fmt(x.qty), fmt(x.total)] }; }),
        {icon:'chart', empty:'لا توجد مبيعات في هذه الفترة'}) + '</div>';
    if (can('profits')) h += '<div class="card"><div class="card-h"><h2>أفضل 10 أصناف ربحًا</h2></div>' +
      tableHTML([{label:'الصنف'},{label:'الكمية',cls:'num'},{label:'الربح',cls:'num'}],
        byProfit.map(function(x){ return { cells: ['<b>' + esc(x.name) + '</b>', fmt(x.qty), fmt(x.profit)] }; }),
        {icon:'chart', empty:'لا توجد بيانات'}) + '</div>';

    var low = lowStockItems().slice(0, 10);
    h += '<div class="card"><div class="card-h"><h2>أصناف قاربت تخلص</h2><div class="spacer"></div>' +
      '<button class="btn sm ghost" data-act="go" data-route="stock">الكل</button></div>';
    if (!low.length) h += emptyBox('box', 'كل الأصناف متوفرة');
    else low.forEach(function(it){
      h += '<div class="list-row"><div class="g"><b>' + esc(it.name) + '</b><span>كود ' + esc(it.code) + '</span></div>' +
        '<span class="pill ' + (n(it.count) <= 0 ? 'bad' : 'warn') + '">' + fmt(it.count) + ' قطعة</span></div>';
    });
    h += '</div>';
  } else {
    var rep = buildReport(tab, p.from, p.to);
    h += '<div class="card">' + rep.html + '</div>';
  }
  return h;
};

ACT.stTab = function(d){ S.ui.stTab = d.t; render(); };
ACT.stFromChange = function(d, el){ var v = parseDateText(el.value); if (v) S.ui.stFrom = v; render(); };
ACT.stToChange = function(d, el){ var v = parseDateText(el.value); if (v) S.ui.stTo = v; render(); };
ACT.stQuick = function(d){
  var today = nowISO(), k = d.k;
  if (k === 'today'){ S.ui.stFrom = today; S.ui.stTo = today; }
  else if (k === 'week'){ S.ui.stFrom = weekStart(today); S.ui.stTo = today; }
  else if (k === 'month'){ S.ui.stFrom = monthStart(today); S.ui.stTo = today; }
  else if (k === 'year'){ S.ui.stFrom = yearStart(today); S.ui.stTo = today; }
  else { S.ui.stFrom = yearStart(today); S.ui.stTo = today; }
  render();
};

ACT.stPrint = function(){
  var tab = S.ui.stTab || 'over';
  var p = statsPeriod();
  var info = shopInfo();
  var logoA4 = (String(info.logo_print) === '1' && validLogo(info.logo))
    ? '<div class="rc-logo-a4"><img src="' + esc(info.logo) + '" alt="" onerror="this.parentNode.style.display=\'none\'"></div>' : '';
  var body = '<div class="a4">' + logoA4 + '<h2>' + esc(info.name || '') + '</h2>' +
    '<div class="meta">إحصائيات — من ' + fmtDate(p.from) + ' إلى ' + fmtDate(p.to) + '</div>';
  if (tab === 'over'){
    var t = statsTotals(p.from, p.to);
    body += '<table><tbody>' +
      '<tr><td>إجمالي المبيعات</td><td>' + fmt(t.sales) + '</td><td>عدد الفواتير</td><td>' + fmt(t.invoices) + '</td></tr>' +
      (can('profits') ? '<tr><td>إجمالي الأرباح</td><td>' + fmt(t.profit) + '</td><td>الخصومات</td><td>' + fmt(t.discount) + '</td></tr>' : '<tr><td>الخصومات</td><td>' + fmt(t.discount) + '</td><td></td><td></td></tr>') +
      '<tr><td>المرتجعات</td><td>' + fmt(t.returns) + '</td><td>المصروفات</td><td>' + fmt(t.expenses) + '</td></tr>' +
      '<tr><td>المشتريات</td><td>' + fmt(t.purchases) + '</td>' + (can('profits') ? '<td>صافي الربح</td><td>' + fmt(t.net) + '</td>' : '<td></td><td></td>') + '</tr>' +
    '</tbody></table>';
    body += '<table><thead><tr><th>الشهر</th><th>المبيعات</th></tr></thead><tbody>';
    var sums = monthBars(p.to.slice(0, 4));
    sums.forEach(function(v, i){ body += '<tr><td>' + AR_MONTHS[i] + '</td><td>' + fmt(v) + '</td></tr>'; });
    body += '</tbody></table>';
    var top = topItems(p.from, p.to, 'total', 10);
    body += '<table><thead><tr><th>الصنف</th><th>الكمية</th><th>المبيعات</th><th>الربح</th></tr></thead><tbody>';
    top.forEach(function(x){ body += '<tr><td>' + esc(x.name) + '</td><td>' + fmt(x.qty) + '</td><td>' + fmt(x.total) + '</td><td>' + fmt(x.profit) + '</td></tr>'; });
    body += '</tbody></table>';
  } else {
    var rep = buildReport(tab, p.from, p.to);
    var box = document.createElement('div');
    box.innerHTML = rep.html;
    var tbl = box.querySelector('table');
    if (tbl) body += tbl.outerHTML;
  }
  body += '<div style="font-size:11px;color:#555;margin-top:6px">طُبع في ' + fmtDate(nowISO()) + '</div>';
  body += '</div>';
  printA4(body);
};

ACT.stExport = function(){
  var tab = S.ui.stTab || 'over';
  var p = statsPeriod();
  var rows = [];
  if (tab === 'over'){
    var t = statsTotals(p.from, p.to);
    rows.push(['البند', 'القيمة']);
    rows.push(['من', p.from]); rows.push(['إلى', p.to]);
    rows.push(['إجمالي المبيعات', t.sales]);
    rows.push(['إجمالي الأرباح', t.profit]);
    rows.push(['الخصومات', t.discount]);
    rows.push(['المرتجعات', t.returns]);
    rows.push(['المشتريات', t.purchases]);
    rows.push(['المصروفات', t.expenses]);
    rows.push(['صافي الربح', t.net]);
    rows.push([]);
    rows.push(['الشهر', 'المبيعات']);
    monthBars(p.to.slice(0, 4)).forEach(function(v, i){ rows.push([AR_MONTHS[i], v]); });
    rows.push([]);
    rows.push(['أفضل الأصناف', 'الكمية', 'المبيعات', 'الربح']);
    topItems(p.from, p.to, 'total', 10).forEach(function(x){ rows.push([x.name, x.qty, x.total, x.profit]); });
  } else {
    var rep = buildReport(tab, p.from, p.to);
    rows.push(['من', p.from, 'إلى', p.to]);
    rows.push([]);
    if (tab === 'daily'){
      rows.push(['التاريخ', 'اليوم', 'فواتير', 'قطع', 'المبيعات', 'الخصم', 'الربح', 'مصروفات', 'الصافي']);
      rep.rows.forEach(function(d){
        rows.push([d.date, dayName(d.date), Object.keys(d.invs).length, d.qty, d.total, d.disc, d.profit, d.exp || 0, round2(d.total - (d.exp || 0))]);
      });
    } else if (tab === 'items'){
      rows.push(['الصنف', 'الكمية', 'مرتجع', 'المبيعات', 'الربح']);
      rep.rows.forEach(function(x){ rows.push([x.name, x.qty, x.back, x.total, x.profit]); });
    } else {
      rows.push(['الصنف', 'الكود', 'الكمية', 'سعر الشراء', 'قيمة التكلفة', 'سعر البيع', 'قيمة البيع']);
      rep.rows.forEach(function(it){ rows.push([it.name, it.code, it.count, it.itemCost, round2(n(it.count) * n(it.itemCost)), it.itemSellPrice, round2(n(it.count) * n(it.itemSellPrice))]); });
    }
  }
  var csv = rows.map(function(r){
    return r.map(function(c){ return '"' + String(c == null ? '' : c).replace(/"/g, '""') + '"'; }).join(',');
  }).join('\r\n');
  try {
    var blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'احصائيات-' + p.from + '-الى-' + p.to + '.csv';
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    toast('تم تصدير الملف', 'ok');
  } catch(e){ toast('التصدير غير متاح هنا', 'bad'); }
};
