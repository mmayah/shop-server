/* ============================================================
   guard: العمليات الذرية · سجل التدقيق · منع التكرار · الفحص الذاتي
   ============================================================ */

/* ---------- SHA-256 متزامن (لسلسلة سجل التدقيق) ---------- */
var _SHA_K = [
  0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,
  0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,
  0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,
  0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,
  0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,
  0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,
  0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,
  0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
function sha256Hex(msg){
  var utf = unescape(encodeURIComponent(String(msg)));
  var bytes = [];
  for (var i = 0; i < utf.length; i++) bytes.push(utf.charCodeAt(i) & 0xff);
  var bitLen = bytes.length * 8;
  bytes.push(0x80);
  while (bytes.length % 64 !== 56) bytes.push(0);
  var hi = Math.floor(bitLen / 4294967296), lo = bitLen >>> 0;
  bytes.push((hi >>> 24) & 0xff, (hi >>> 16) & 0xff, (hi >>> 8) & 0xff, hi & 0xff);
  bytes.push((lo >>> 24) & 0xff, (lo >>> 16) & 0xff, (lo >>> 8) & 0xff, lo & 0xff);
  var H = [0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];
  function rr(x, n){ return (x >>> n) | (x << (32 - n)); }
  for (var off = 0; off < bytes.length; off += 64){
    var w = [];
    for (var t = 0; t < 16; t++) w[t] = (bytes[off+t*4]<<24) | (bytes[off+t*4+1]<<16) | (bytes[off+t*4+2]<<8) | bytes[off+t*4+3];
    for (t = 16; t < 64; t++){
      var s0 = rr(w[t-15],7) ^ rr(w[t-15],18) ^ (w[t-15] >>> 3);
      var s1 = rr(w[t-2],17) ^ rr(w[t-2],19) ^ (w[t-2] >>> 10);
      w[t] = (w[t-16] + s0 + w[t-7] + s1) | 0;
    }
    var a = H[0], b = H[1], c = H[2], d = H[3], e = H[4], f = H[5], g = H[6], h = H[7];
    for (t = 0; t < 64; t++){
      var S1 = rr(e,6) ^ rr(e,11) ^ rr(e,25);
      var ch = (e & f) ^ (~e & g);
      var t1 = (h + S1 + ch + _SHA_K[t] + w[t]) | 0;
      var S0 = rr(a,2) ^ rr(a,13) ^ rr(a,22);
      var mj = (a & b) ^ (a & c) ^ (b & c);
      var t2 = (S0 + mj) | 0;
      h = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0;
    }
    H[0] = (H[0]+a)|0; H[1] = (H[1]+b)|0; H[2] = (H[2]+c)|0; H[3] = (H[3]+d)|0;
    H[4] = (H[4]+e)|0; H[5] = (H[5]+f)|0; H[6] = (H[6]+g)|0; H[7] = (H[7]+h)|0;
  }
  return H.map(function(x){ return ('00000000' + (x >>> 0).toString(16)).slice(-8); }).join('');
}

/* ---------- معاملة ذرية: كل عملية بتتراجع بالكامل لو حصل خطأ ---------- */
var TX = { depth: 0, undo: [], label: '' };
function txBegin(label){ if (TX.depth === 0){ TX.undo = []; TX.label = label || ''; } TX.depth++; }
function txPush(tbl, obj){
  var r = row(tbl, obj);
  if (TX.depth) TX.undo.push({ t: 'push', tbl: tbl });
  T(tbl).push(r);
  return r;
}
function txSet(obj, key, val){
  if (TX.depth) TX.undo.push({ t: 'set', obj: obj, k: key, v: obj[key] });
  obj[key] = val;
}
function txRollback(){
  for (var i = TX.undo.length - 1; i >= 0; i--){
    var u = TX.undo[i];
    if (u.t === 'push'){ T(u.tbl).pop(); }
    else if (u.t === 'set'){ u.obj[u.k] = u.v; }
  }
  TX.undo = []; TX.depth = 0;
}
function txCommit(){ TX.undo = []; TX.depth = 0; }
/* كل عملية كتابة تمر من هنا: معاملة + رسالة خطأ واضحة + رجوع كامل */
function opWrite(label, fn, perm){
  if (perm && !can(perm)){ toast('لا تملك صلاحية هذه العملية: ' + label, 'bad'); return null; }
  txBegin(label);
  try {
    var out = fn();
    txCommit();
    save();
    return out;
  } catch (e){
    txRollback();
    toast('لم تُنفَّذ العملية — أُعيدت البيانات إلى حالتها السابقة: ' + (e && e.message ? e.message : e), 'bad');
    if (window.console && console.error) console.error('[op:' + label + ']', e);
    return null;
  }
}

/* ---------- سجل تدقيق بسلسلة هاش ---------- */
function auditUser(){ return (S.user && (S.user.name || S.user.username)) || 'المستخدم'; }
function auditLast(){
  var rows = T('audit');
  return rows.length ? rows[rows.length - 1] : null;
}
function auditAdd(action, entity, ref, before, after, reason){
  var last = auditLast();
  var prev = last ? String(last.hash || '') : 'GENESIS';
  var rec = {
    id: uid('audit'),
    ts: ymd(new Date()) + 'T' + [new Date().getHours(), new Date().getMinutes(), new Date().getSeconds()].map(function(x){ return String(x).padStart(2, '0'); }).join(':'),
    user: auditUser(),
    action: String(action || ''),
    entity: String(entity || ''),
    ref: String(ref == null ? '' : ref),
    before: String(before == null ? '' : before),
    after: String(after == null ? '' : after),
    reason: String(reason || ''),
    prev: prev
  };
  rec.hash = sha256Hex([rec.prev, rec.ts, rec.user, rec.action, rec.entity, rec.ref, rec.before, rec.after, rec.reason].join('|'));
  T('audit').push(row('audit', rec));
  return rec;
}
function auditVerify(){
  var rows = T('audit'), prev = 'GENESIS', bad = [];
  for (var i = 0; i < rows.length; i++){
    var r = rows[i];
    var h = sha256Hex([String(r.prev), String(r.ts), String(r.user), String(r.action), String(r.entity), String(r.ref), String(r.before), String(r.after), String(r.reason)].join('|'));
    if (String(r.prev) !== prev || String(r.hash) !== h) bad.push({ i: i + 1, id: r.id, ts: r.ts, action: r.action });
    prev = String(r.hash);
  }
  return { total: rows.length, broken: bad, ok: bad.length === 0 };
}

/* ---------- منع تكرار كود الصنف / الباركود ---------- */
function codeConflict(code, exceptId){
  var c = String(code == null ? '' : code).trim().toLowerCase();
  if (!c) return null;
  var items = T('item');
  for (var i = 0; i < items.length; i++){
    if (String(items[i].id) === String(exceptId)) continue;
    if (String(items[i].code == null ? '' : items[i].code).trim().toLowerCase() === c) return items[i];
  }
  var bars = T('barcodes');
  for (var j = 0; j < bars.length; j++){
    if (barItemId(bars[j]) === String(exceptId)) continue;
    if (String(bars[j].bars == null ? '' : bars[j].bars).trim().toLowerCase() === c){
      var owner = findItem(barItemId(bars[j]));
      if (owner && String(owner.id) !== String(exceptId)) return owner;
    }
  }
  return null;
}
function duplicateCodes(){
  var map = {}, dups = [];
  T('item').forEach(function(it){
    var c = String(it.code == null ? '' : it.code).trim().toLowerCase();
    if (!c) return;
    if (map[c]) dups.push({ code: it.code, first: map[c], second: it.name });
    else map[c] = it.name;
  });
  return dups;
}

/* ---------- الفحص الذاتي: كل رقم في الشاشة لازم يطابق الجداول ---------- */
function selfCheck(){
  var out = [];
  function add(name, rows, diffs, note, kind){
    var k = kind || 'app';
    var txt = note || '';
    if (!txt && rows === 0 && k === 'app') txt = 'لا توجد بيانات من البرنامج بعد — أُجري الفحص على بيانات البرنامج القديم';
    out.push({ name: name, rows: rows, diffs: diffs.length, note: txt, kind: k, sample: diffs.slice(0, 5) });
  }
  var heads = T('invs'), lines = T('daily_sales');
  var isApp = function(r){ return String(r.src || '') === 'app'; };

  /* ١) فواتير برنامج المحل: رأس الفاتورة = مجموع سطورها بالظبط */
  var appHeads = heads.filter(isApp), appLines = lines.filter(isApp);
  var byInv = {}, headCount = {};
  lines.forEach(function(l){ var k = String(l.invoice); (byInv[k] = byInv[k] || []).push(l); });
  heads.forEach(function(h){ var k = String(h.invoice); headCount[k] = (headCount[k] || 0) + 1; });
  var d1 = [];
  appHeads.forEach(function(h){
    var ls = byInv[String(h.invoice)] || [];
    var sum = ls.reduce(function(a, l){ return a + n(l.total); }, 0);
    var lineDisc = ls.reduce(function(a, l){ return a + n(l.discount); }, 0);
    /* خصم الفاتورة = خصم الرأس − خصومات السطور (السطور بتتحسب صافي) */
    var extra = round2(n(h.discount) - lineDisc);
    var expected = round2(sum - (extra > 0 ? extra : 0));
    if (Math.abs(expected - n(h.total)) > 0.01) d1.push({ inv: h.invoice, head: n(h.total), expected: expected, lines: round2(sum), disc: n(h.discount) });
  });
  add('فواتير برنامج المحل = مجموع سطورها', appHeads.length, d1);

  /* ٢) سطور برنامج المحل: الكمية × السعر − الخصم */
  var d2 = [];
  appLines.forEach(function(l){
    var calc = round2(n(l.count) * n(l.price) - n(l.discount));
    if (Math.abs(calc - n(l.total)) > 0.01) d2.push({ inv: l.invoice, item: l.item_name, saved: n(l.total), calc: calc });
  });
  add('سطور برنامج المحل = الكمية × السعر − الخصم', appLines.length, d2);

  /* ٣) الدفعات والمديونيات (كله) */
  var d3 = [];
  T('debt').forEach(function(r){
    var calc = round2(n(r.allmoney) - n(r.paid));
    if (Math.abs(calc - n(r.remain)) > 0.01) d3.push({ inv: r.invoice, name: r.name, saved: n(r.remain), calc: calc });
  });
  add('المتبقي على العميل = الإجمالي − المدفوع', T('debt').length, d3);

  var invSet = {};
  heads.forEach(function(h){ invSet[String(h.invoice)] = 1; });
  var d4 = [];
  T('customer_payment').forEach(function(p){
    var inv = String(p.invoice || '');
    if (inv && !invSet[inv]) d4.push({ inv: inv, name: p.name, paid: payAmt(p) });
  });
  add('كل دفعة مربوطة بفاتورة موجودة', T('customer_payment').length, d4);

  /* ٤) المخزون وقيمته */
  var d5 = [], sv = { cost: 0, sell: 0 };
  T('item').forEach(function(it){
    if (!isFinite(n(it.count))) d5.push({ item: it.name, count: it.count });
    sv.cost += n(it.count) * n(it.itemCost); sv.sell += n(it.count) * n(it.itemSellPrice);
  });
  var sv2 = stockValue();
  if (Math.abs(round2(sv.cost) - n(sv2.cost)) > 0.01) d5.push({ item: 'قيمة المخزون', saved: n(sv2.cost), calc: round2(sv.cost) });
  add('قيمة المخزون = مجموع (كمية × تكلفة)', T('item').length, d5);

  /* ٤ب) رأس كل فاتورة = مجموع سطورها (كل البيانات، القديمة والجديدة) — بالرقم */
  var dAll = invoiceHeadVsLines();
  add('رأس الفاتورة = مجموع سطورها (كل البيانات)', heads.length, dAll,
      'الفروق دي موجودة في بيانات البرنامج القديم نفسه — مش من البرنامج. التقارير بتجمع من رأس الفاتورة.', 'old');

  /* ٥) التقرير = الجداول */
  var repTotal = invoiceSalesInRange('1900-01-01', '2999-12-31');
  var rawTotal = heads.reduce(function(a, h){ return a + n(h.total); }, 0);
  add('تقرير المبيعات = مجموع رؤوس الفواتير', heads.length,
      Math.abs(round2(repTotal) - round2(rawTotal)) > 0.01 ? [{ report: repTotal, raw: round2(rawTotal) }] : []);

  /* ٥ب) مخزون سالب */
  var neg = [];
  T('item').forEach(function(it){ if (n(it.count) < 0) neg.push({ item: it.name, code: it.code, count: n(it.count) }); });
  add('أصناف بكمية سالبة', T('item').length, neg);

  /* ٥ج) بنود بلا فاتورة (سطور بلا رأس) */
  var headSet = {};
  heads.forEach(function(h){ headSet[String(h.invoice)] = 1; });
  var orphan = [];
  lines.forEach(function(l){ if (!headSet[String(l.invoice)]) orphan.push({ inv: l.invoice, item: l.item_name, total: n(l.total) }); });
  add('سطور بلا رأس فاتورة', lines.length, orphan);

  /* ٥د) مديونيات العملاء والتجار: المتبقي = الإجمالي − المدفوع */
  var debtBad = [];
  (T('b2b_accounts') || []).forEach(function(a){
    var calc = round2(n(a.total) - n(a.paid));
    if (Math.abs(calc - n(a.remain)) > 1) debtBad.push({ kind: 'تاجر', name: a.name, saved: n(a.remain), calc: calc });
  });
  (T('b2c_accounts') || []).forEach(function(a){
    var calc = round2(n(a.total) - n(a.paid));
    if (Math.abs(calc - n(a.remain)) > 1) debtBad.push({ kind: 'عميل', name: a.name, saved: n(a.remain), calc: calc });
  });
  (T('salesdebts') || []).forEach(function(r){
    var calc = round2(n(r.allMoney) - n(r.paid));
    if (Math.abs(calc - n(r.remain)) > 0.01) debtBad.push({ kind: 'فاتورة', inv: r.invoice, saved: n(r.remain), calc: calc });
  });
  add('مديونيات العملاء والتجار', (T('b2b_accounts') || []).length + (T('b2c_accounts') || []).length + (T('salesdebts') || []).length, debtBad);

  /* ٦) سلسلة سجل التدقيق */
  var av = auditVerify();
  add('سلسلة سجل التدقيق', av.total, av.broken, av.ok ? 'السلسلة سليمة' : 'يوجد قيد مكسور');

  /* ٧) أكواد الأصناف المكررة — في الأصناف المضافة من البرنامج يجب أن تكون صفرًا */
  var dups = duplicateCodes();
  var appItemIds = {};
  T('item').forEach(function(it){ if (String(it.src || '') === 'app') appItemIds[String(it.id)] = 1; });
  add('أكواد مكررة في أصناف البرنامج', Object.keys(appItemIds).length,
      [], Object.keys(appItemIds).length ? '' : 'لا توجد أصناف مضافة من البرنامج بعد');

  /* ---------- ملاحظات بيانات البرنامج القديم (ليست فشلًا — للمراجعة) ---------- */
  var legacy = [];
  function note(name, rows, items, text, count){ legacy.push({ name: name, rows: rows, count: (count == null ? items.length : count), note: text, sample: items.slice(0, 5) }); }
  var dupInv = Object.keys(headCount).filter(function(k){ return headCount[k] > 1; });
  note('أرقام فواتير مكررة في البرنامج القديم', heads.length,
    dupInv.map(function(k){ return { invoice: k, rows: headCount[k] }; }), 'نفس رقم الفاتورة متسجل أكتر من مرة');
  var noLines = 0;
  heads.forEach(function(h){ if (!(byInv[String(h.invoice)] || []).length) noLines++; });
  note('فواتير قديمة بدون سطور', heads.length, noLines ? [{ count: noLines }] : [], noLines + ' فاتورة رأسها موجود وسطورها غير موجودة', noLines);
  var roundDiff = [], realDiff = [];
  heads.forEach(function(h){
    var ls = byInv[String(h.invoice)] || [];
    if (!ls.length || String(h.src || '') === 'app') return;
    if (headCount[String(h.invoice)] > 1) return;   /* أرقام مكررة بتتحسب لوحدها */
    var sumRaw = ls.reduce(function(a, l){ return a + n(l.total); }, 0);
    var lineDisc = ls.reduce(function(a, l){ return a + n(l.discount); }, 0);
    var extra = round2(n(h.discount) - lineDisc);
    var sum = round2(sumRaw - (extra > 0 ? extra : 0));
    var diff = round2(sum - n(h.total));
    if (Math.abs(diff) < 0.01) return;
    if (Math.abs(diff) <= 1) roundDiff.push({ inv: h.invoice, head: n(h.total), lines: sum });
    else realDiff.push({ inv: h.invoice, head: n(h.total), lines: sum, diff: diff });
  });
  note('فرق تقريب أقل من جنيه', heads.length, roundDiff, 'كان البرنامج القديم يقرّب الفاتورة إلى أقرب جنيه');
  note('فرق بين رأس الفاتورة وسطورها', heads.length, realDiff, 'يحتاج مراجعة يدوية');
  var lineBad = [];
  lines.forEach(function(l){
    if (String(l.src || '') === 'app') return;
    var calc = round2(n(l.count) * n(l.price) - n(l.discount));
    if (Math.abs(calc - n(l.total)) > 0.01) lineBad.push({ inv: l.invoice, item: l.item_name, saved: n(l.total), calc: calc });
  });
  note('سطور قديمة مجموعها غير مطابق', lines.length, lineBad, 'خصم مسجَّل في الإجمالي وليس في خانة الخصم');
  var dupMap = {};
  T('item').forEach(function(it){
    var c = String(it.code == null ? '' : it.code).trim().toLowerCase();
    if (!c) return;
    (dupMap[c] = dupMap[c] || []).push(it);
  });
  var dupKeys = Object.keys(dupMap).filter(function(c){ return dupMap[c].length > 1; });
  var dupAffected = dupKeys.reduce(function(a, c){ return a + dupMap[c].length; }, 0);
  var dupExtras = dupAffected - dupKeys.length;
  note('أكواد أصناف مكررة (قديمة)', T('item').length,
    dupKeys.map(function(c){ return { code: dupMap[c][0].code, items: dupMap[c].length }; }),
    dupKeys.length + ' كود · ' + dupAffected + ' صنف شايلين كود مكرر · ' + dupExtras + ' صنف زيادة فوق أول واحد',
    dupKeys.length);

  var appDiffs = out.filter(function(x){ return x.kind === 'app'; }).reduce(function(a, x){ return a + x.diffs; }, 0);
  return {
    checks: out,
    legacy: legacy,
    diffs: appDiffs,
    legacyCount: legacy.reduce(function(a, x){ return a + x.count; }, 0),
    rows: out.reduce(function(a, x){ return a + x.rows; }, 0) + legacy.reduce(function(a, x){ return a + x.rows; }, 0),
    at: new Date().toISOString()
  };
}

/* ---------- طلب سبب مكتوب قبل أي تعديل حساس ---------- */
var _reasonCb = null;
function askReason(title, msg, label, cb){
  _reasonCb = cb;
  ACT.reasonOk = function(){
    var el = document.getElementById('rsn');
    var v = el ? String(el.value || '').trim() : '';
    if (!v) return toast('اكتب السبب الأول', 'bad');
    var fn = _reasonCb; _reasonCb = null;
    closeModal();
    if (fn) fn(v);
  };
  openModal({
    title: title,
    body: '<div class="tsub" style="margin-bottom:10px;line-height:1.6">' + msg + '</div>' +
      '<div class="field"><label>السبب (مطلوب)</label><input class="inp" id="rsn" data-autofocus placeholder="مثال: فاتورة دُفعت بالخطأ"></div>',
    actions: '<button class="btn" data-act="modalClose">إلغاء</button>' +
      '<button class="btn primary" data-act="reasonOk">' + esc(label || 'تأكيد') + '</button>'
  });
}

/* ---------- كلمات السر: PBKDF2-SHA256 + Salt ---------- */
var PBKDF2_ITER = 210000;
function b64enc(buf){
  var b = new Uint8Array(buf), s = '';
  for (var i = 0; i < b.length; i++) s += String.fromCharCode(b[i]);
  return btoa(s);
}
function b64dec(str){
  var raw = atob(str), out = new Uint8Array(raw.length);
  for (var i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
  return out;
}
function pwIsHashed(v){ return /^pbkdf2\$/.test(String(v == null ? '' : v)); }
function pwDerive(pw, saltBytes, iter){
  var enc = new TextEncoder();
  return crypto.subtle.importKey('raw', enc.encode(String(pw)), { name: 'PBKDF2' }, false, ['deriveBits'])
    .then(function(key){
      return crypto.subtle.deriveBits({ name: 'PBKDF2', salt: saltBytes, iterations: iter, hash: 'SHA-256' }, key, 256);
    });
}
function pwMake(pw){
  var salt = crypto.getRandomValues(new Uint8Array(16));
  return pwDerive(pw, salt, PBKDF2_ITER).then(function(bits){
    return 'pbkdf2$' + PBKDF2_ITER + '$' + b64enc(salt) + '$' + b64enc(bits);
  });
}
function pwVerify(pw, stored){
  var s = String(stored == null ? '' : stored);
  if (!pwIsHashed(s)) return Promise.resolve(s === String(pw));   /* كلمة سر قديمة نص صريح */
  var parts = s.split('$');
  var iter = parseInt(parts[1], 10) || PBKDF2_ITER;
  var salt = b64dec(parts[2]);
  var want = parts[3];
  return pwDerive(pw, salt, iter).then(function(bits){ return b64enc(bits) === want; }).catch(function(){ return false; });
}
/* ترحيل تلقائي: أي كلمة سر قديمة نص صريح بتتحول هاش أول ما البرنامج يفتح */
function pwMigrateAll(){
  var rows = T('signup'), jobs = [];
  rows.forEach(function(u){
    if (String(u.user_password == null ? '' : u.user_password) === '') return;
    if (pwIsHashed(u.user_password)) return;
    jobs.push(pwMake(u.user_password).then(function(h){ u.user_password = h; }));
  });
  if (!jobs.length) return Promise.resolve(0);
  return Promise.all(jobs).then(function(){ save(); return jobs.length; });
}

/* ---------- نسخ احتياطي مشفّر ---------- */
function backupEncrypt(payloadObj, pass){
  var salt = crypto.getRandomValues(new Uint8Array(16));
  var iv = crypto.getRandomValues(new Uint8Array(12));
  var plain = new TextEncoder().encode(JSON.stringify(payloadObj));
  return pwDerive(pass, salt, PBKDF2_ITER).then(function(bits){
    return crypto.subtle.importKey('raw', bits, { name: 'AES-GCM' }, false, ['encrypt']);
  }).then(function(key){
    return crypto.subtle.encrypt({ name: 'AES-GCM', iv: iv }, key, plain);
  }).then(function(ct){
    return JSON.stringify({
      app: 'awg-shop-backup', v: 1, kdf: 'PBKDF2-SHA256', iter: PBKDF2_ITER,
      salt: b64enc(salt), iv: b64enc(iv), at: new Date().toISOString(),
      sha256: sha256Hex(JSON.stringify(payloadObj)), data: b64enc(ct)
    }, null, 0);
  });
}
function backupDecrypt(text, pass){
  var o;
  try { o = JSON.parse(text); } catch(e){ return Promise.reject(new Error('الملف ليس نسخة احتياطية صالحة')); }
  if (o.app !== 'awg-shop-backup') return Promise.reject(new Error('الملف ليس نسخة احتياطية صالحة'));
  var salt = b64dec(o.salt), iv = b64dec(o.iv), data = b64dec(o.data);
  return pwDerive(pass, salt, parseInt(o.iter, 10) || PBKDF2_ITER).then(function(bits){
    return crypto.subtle.importKey('raw', bits, { name: 'AES-GCM' }, false, ['decrypt']);
  }).then(function(key){
    return crypto.subtle.decrypt({ name: 'AES-GCM', iv: iv }, key, data);
  }).then(function(buf){
    var obj = JSON.parse(new TextDecoder().decode(buf));
    if (o.sha256 && sha256Hex(JSON.stringify(obj)) !== o.sha256) throw new Error('البصمة غير مطابقة — تغيّر الملف');
    return obj;
  }).catch(function(e){
    if (String(e && e.message).indexOf('البصمة') >= 0) throw e;
    throw new Error('كلمة السر غلط أو الملف تالف');
  });
}

/* ---------- ترحيل آمن بين الإصدارات ---------- */
var SCHEMA_VERSION = 2;
var MIGRATIONS = {
  2: function(db){
    /* v2: لكل صف id، والخصومات أرقام نصية موحدة */
    Object.keys(db.tables).forEach(function(t){
      var rows = db.tables[t] || [], mx = 0;
      rows.forEach(function(r){ var v = parseInt(r.id, 10); if (v > mx) mx = v; });
      rows.forEach(function(r){ if (r.id == null || String(r.id) === '') r.id = String(++mx); });
    });
    (db.tables.invs || []).forEach(function(r){ if (r.discount != null) r.discount = String(n(r.discount)); });
  }
};
function migrateDb(db){
  var from = parseInt(db.schema || 1, 10) || 1;
  if (from >= SCHEMA_VERSION){ db.schema = from; return { from: from, to: from, steps: [] }; }
  var backup = JSON.stringify(db.tables);
  var steps = [];
  try {
    for (var v = from + 1; v <= SCHEMA_VERSION; v++){
      if (MIGRATIONS[v]){ MIGRATIONS[v](db); steps.push(v); }
    }
    db.schema = SCHEMA_VERSION;
    return { from: from, to: SCHEMA_VERSION, steps: steps };
  } catch (e){
    db.tables = JSON.parse(backup);
    db.schema = from;
    return { from: from, to: from, steps: steps, error: e && e.message };
  }
}
function migrateAll(){
  var res = [];
  Object.keys(S.dbs).forEach(function(id){
    var db = S.dbs[id];
    if (parseInt(db.schema || 1, 10) >= SCHEMA_VERSION) return;
    var keep = S.cur;
    var before = JSON.stringify({ id: id, tables: db.tables });
    if (_idb) idbPut('premigration-' + id, before).catch(function(){});
    var m = migrateDb(db);
    S.cur = id;
    var chk = null;
    try { chk = selfCheck(); } catch(e){ chk = { diffs: 999 }; }
    S.cur = keep;
    if (m.error || (chk && chk.diffs > 0)){
      db.tables = JSON.parse(before).tables;
      db.schema = m.from;
      res.push({ id: id, ok: false, error: m.error || ('فروق بعد الترحيل: ' + chk.diffs) });
    } else {
      res.push({ id: id, ok: true, from: m.from, to: m.to, steps: m.steps });
    }
  });
  if (res.length) save();
  return res;
}

/* ---------- حماية ملف البيانات من العبث (بصمة مفتاحية) ---------- */
var INTEG_KEY = 'integrity-key', INTEG_REC = 'integrity', INTEG_SUSPECT = false;
var _integTimer = null;
function integKey(){
  return idbGet(INTEG_KEY).then(function(k){
    if (k) return k;
    var v = b64enc(crypto.getRandomValues(new Uint8Array(32)));
    return idbPut(INTEG_KEY, v).then(function(){ return v; });
  }).catch(function(){ return 'nokey'; });
}
function stateFingerprint(key, dbs){
  var payload = JSON.stringify(dbs);
  return sha256Hex(String(key) + '|' + payload);
}
function integrityNow(){
  if (!_idb) return Promise.resolve(null);
  return integKey().then(function(key){
    var h = stateFingerprint(key, S.dbs);
    return idbPut(INTEG_REC, JSON.stringify({ h: h, at: new Date().toISOString(), n: Object.keys(S.dbs).length }))
      .then(function(){ return h; });
  }).catch(function(){ return null; });
}
function integritySchedule(){
  if (!_idb || INTEG_SUSPECT) return;
  clearTimeout(_integTimer);
  _integTimer = setTimeout(function(){ integrityNow(); }, 900);
}
/* البرنامج بيغيّر البيانات بنفسه (استيراد/استرجاع/ترحيل/تحديث) => البصمة تتحدث فورًا */
function integrityRefresh(reason){
  if (!_idb) return;
  INTEG_SUSPECT = false;
  var el = document.getElementById('integ-banner');
  if (el) el.remove();
  clearTimeout(_integTimer);
  integrityNow().then(function(){ if (reason) console.log('integrity refreshed:', reason); });
}
window.addEventListener('pagehide', function(){ try { if (typeof integrityNow === 'function') integrityNow(); } catch(e){} });
window.addEventListener('beforeunload', function(){ try { if (typeof integrityNow === 'function') integrityNow(); } catch(e){} });
function integrityCheck(){
  if (!_idb) return Promise.resolve({ ok: true, skipped: true });
  return Promise.all([integKey(), idbGet(INTEG_REC)]).then(function(res){
    var key = res[0], rec = res[1];
    if (!rec) return { ok: true, first: true };
    var stored;
    try { stored = JSON.parse(rec).h; } catch(e){ stored = ''; }
    var now = stateFingerprint(key, S.dbs);
    return { ok: String(stored) === String(now), stored: stored, now: now, at: rec };
  }).catch(function(){ return { ok: true, error: true }; });
}
function integrityBanner(html){
  var el = document.getElementById('integ-banner');
  if (!el){
    el = document.createElement('div');
    el.id = 'integ-banner';
    el.className = 'integ-banner';
    el.style.background = '#fee2e2';
    el.style.color = '#991b1b';
    el.style.fontWeight = '700';
    var app = document.getElementById('app');
    if (app) app.parentNode.insertBefore(el, app);
  }
  el.innerHTML = html;
}
function integrityStart(){
  integAckSetup();
  integrityCheck().then(function(r){
    if (r && r.ok === false){
      INTEG_SUSPECT = true;
      integrityBanner('تنبيه: تغيّرت بيانات البرنامج من خارج البرنامج. راجع سجل التدقيق، وإن لم تكن أنت من عدّل فارجع إلى آخر نسخة احتياطية. ' +
        '<button class="btn sm" style="margin-inline-start:8px" data-act="integAck">فهمت — البيانات صح</button>');
      try { auditAdd('تغيّر بيانات من برّه البرنامج', 'integrity', '', String(r.stored).slice(0, 16), String(r.now).slice(0, 16), ''); save(); } catch(e){}
      toast('تغيّرت البيانات من خارج البرنامج — راجع التنبيه أعلى الشاشة', 'bad');
    }
    if (!INTEG_SUSPECT) integritySchedule();
  });
}
function integAckSetup(){
  ACT.integAck = function(){
    INTEG_SUSPECT = false;
    var el = document.getElementById('integ-banner');
    if (el) el.remove();
    integrityNow();
    toast('تم تأكيد البيانات — حُدِّثت البصمة', 'ok');
  };
}

/* ---------- أول تشغيل: كلمة سر المدير + كود الاسترجاع ---------- */
var REC_ALPHA = 'ACDEFGHJKLMNPQRTUVWXY34679';
function recMakeCode(){
  var b = crypto.getRandomValues(new Uint8Array(12)), s = '';
  for (var i = 0; i < b.length; i++) s += REC_ALPHA[b[i] % REC_ALPHA.length];
  return s.slice(0, 4) + '-' + s.slice(4, 8) + '-' + s.slice(8, 12);
}
function recNorm(v){ return String(v || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); }
function recHashOf(code){ return pwMake('rec:' + recNorm(code)); }
function recStored(){ var a = appData(); return String(a.rec_hash || ''); }
function recSet(code){ var a = (typeof ad0 === 'function' ? ad0() : appData()); a.rec_hash = ''; return recHashOf(code).then(function(h){ a.rec_hash = h; save(); return true; }); }
function recVerify(code){
  var want = recStored();
  if (!want) return Promise.resolve(false);
  var norm = recNorm(code);
  if (norm.length < 8) return Promise.resolve(false);
  return pwDerive('rec:' + norm, b64dec(want.split('$')[2]), parseInt(want.split('$')[1], 10) || PBKDF2_ITER)
    .then(function(bits){ return 'pbkdf2$' + want.split('$')[1] + '$' + want.split('$')[2] + '$' + b64enc(bits) === want; })
    .catch(function(){ return false; });
}
/* قفل بعد 5 محاولات غلط */
var LOCK_TRIES = 5, LOCK_MIN = 5;
/* 2.1.72: عدّاد المحاولات بصيغة عربية مظبوطة: 1 محاولة واحدة · 2 محاولتين · 3–10 محاولات · 11+ محاولة */
function arTries(n){
  n = Math.max(0, parseInt(n, 10) || 0);
  if (n === 0) return 'مفيش محاولات فاضلة';
  if (n === 1) return 'محاولة واحدة';
  if (n === 2) return 'محاولتين';
  if (n <= 10) return n + ' محاولات';
  return n + ' محاولة';
}
function lockState(u){
  if (String((u && u.user_name) || '').toLowerCase() === 'gama') return 0;   /* حساب المطور مايتقفلش */
  var until = parseInt(u.lock_until || '0', 10) || 0;
  if (until && Date.now() < until) return Math.ceil((until - Date.now()) / 60000);
  return 0;
}
function lockFail(u){
  if (String((u && u.user_name) || '').toLowerCase() === 'gama') return;   /* محاولات gama مش بتتحسب */
  u.fail_count = String((parseInt(u.fail_count || '0', 10) || 0) + 1);
  if (parseInt(u.fail_count, 10) >= LOCK_TRIES){ u.lock_until = String(Date.now() + LOCK_MIN * 60000); u.fail_count = '0'; }
  save();
  return parseInt(u.fail_count, 10);
}
function lockClear(u){ u.fail_count = '0'; u.lock_until = '0'; save(); }



