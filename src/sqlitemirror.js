/* ============================================================
   sqlitemirror: كتابة ملف SQLite حقيقي من بيانات البرنامج
   البيانات الأساسية تفضل IndexedDB — الملف مرآة تتفتح بأي أداة قياسية
   ============================================================ */
var SQLM_PAGE = 4096;

function sqlmVarint(v){
  if (v < 0) v = 0;
  var out = [];
  do { out.unshift(v % 128); v = Math.floor(v / 128); } while (v > 0);
  for (var i = 0; i < out.length - 1; i++) out[i] |= 0x80;
  return out;
}
function sqlmInt(n){
  if (n === 0) return { t: 8, b: [] };
  if (n >= -128 && n <= 127) return { t: 1, b: [n & 0xff] };
  if (n >= -32768 && n <= 32767) return { t: 2, b: [(n >> 8) & 0xff, n & 0xff] };
  if (n >= -8388608 && n <= 8388607) return { t: 3, b: [(n >> 16) & 0xff, (n >> 8) & 0xff, n & 0xff] };
  if (n >= -2147483648 && n <= 2147483647) return { t: 4, b: [(n >>> 24) & 0xff, (n >> 16) & 0xff, (n >> 8) & 0xff, n & 0xff] };
  var buf = new ArrayBuffer(8), dv = new DataView(buf);
  dv.setFloat64(0, n);
  var b = [];
  for (var i = 0; i < 8; i++) b.push(dv.getUint8(i));
  return { t: 7, b: b };
}
function sqlmVal(v){
  if (v === null || v === undefined) return { t: 0, b: [] };
  if (typeof v === 'number' && isFinite(v)){
    if (Math.floor(v) === v && Math.abs(v) < 1e15) return sqlmInt(v);
    var buf = new ArrayBuffer(8), dv = new DataView(buf);
    dv.setFloat64(0, v);
    var b = [];
    for (var i = 0; i < 8; i++) b.push(dv.getUint8(i));
    return { t: 7, b: b };
  }
  if (typeof v === 'boolean') return sqlmInt(v ? 1 : 0);
  var enc = new TextEncoder().encode(String(v));
  return { t: 13 + enc.length * 2, b: Array.prototype.slice.call(enc) };
}
function sqlmRecord(vals){
  var parts = vals.map(sqlmVal);
  var serBytes = [], body = [];
  parts.forEach(function(p){ serBytes = serBytes.concat(sqlmVarint(p.t)); body = body.concat(p.b); });
  var lenSize = 1, hlen = 1 + serBytes.length;
  while (sqlmVarint(hlen).length !== lenSize){
    lenSize = sqlmVarint(hlen).length;
    hlen = lenSize + serBytes.length;
  }
  return sqlmVarint(hlen).concat(serBytes).concat(body);
}
/* صفحة ورقية للجدول — off = 100 لصفحة ١ (بعد هيدر الملف) */
function sqlmLeafPage(cells, off){
  var buf = new Uint8Array(SQLM_PAGE);
  var dv = new DataView(buf.buffer);
  var hdr = off;
  var ptrBase = hdr + 8;
  var content = SQLM_PAGE, ptrs = [];
  for (var i = 0; i < cells.length; i++){
    content -= cells[i].length;
    buf.set(cells[i], content);
    ptrs.push(content);
  }
  buf[hdr] = 0x0D;
  dv.setUint16(hdr + 1, 0, false);
  dv.setUint16(hdr + 3, cells.length, false);
  dv.setUint16(hdr + 5, content >= 65536 ? 0 : content, false);
  buf[hdr + 7] = 0;
  for (i = 0; i < ptrs.length; i++) dv.setUint16(ptrBase + i * 2, ptrs[i], false);
  return buf;
}
function sqlmInteriorPage(children, off){
  /* children: [{page, lastKey}] — آخر عنصر بيروح في المؤشر اليمين */
  off = off || 0;
  var buf = new Uint8Array(SQLM_PAGE);
  var dv = new DataView(buf.buffer);
  var cells = [], content = SQLM_PAGE, ptrs = [];
  for (var i = 0; i < children.length - 1; i++){
    var pg = children[i].page;
    var cell = [(pg >>> 24) & 0xff, (pg >> 16) & 0xff, (pg >> 8) & 0xff, pg & 0xff].concat(sqlmVarint(children[i].lastKey));
    content -= cell.length;
    buf.set(cell, content);
    ptrs.push(content);
  }
  buf[off] = 0x05;
  dv.setUint16(off + 1, 0, false);
  dv.setUint16(off + 3, children.length - 1, false);
  dv.setUint16(off + 5, content >= 65536 ? 0 : content, false);
  buf[off + 7] = 0;
  dv.setUint32(off + 8, children[children.length - 1].page, false);
  for (i = 0; i < ptrs.length; i++) dv.setUint16(off + 12 + i * 2, ptrs[i], false);
  return buf;
}
function sqlmBuildTree(leaves, alloc, pages){
  /* إذا زادت الأوراق عن سعة صفحة داخلية واحدة، نُنشئ مستوى ثانيًا */
  var level = leaves;
  while (level.length > 1){
    var groups = [], maxCells = 380;
    for (var i = 0; i < level.length; i += maxCells){
      var part = level.slice(i, i + maxCells);
      if (part.length === 1 && groups.length){ groups[groups.length - 1].push(part[0]); continue; }
      groups.push(part);
    }
    if (groups.length === 1){
      var pi = alloc();
      pages[pi - 1] = sqlmInteriorPage(level);
      return pi;
    }
    var next = [];
    groups.forEach(function(g){
      if (g.length === 1){ next.push(g[0]); return; }
      var pg = alloc();
      pages[pg - 1] = sqlmInteriorPage(g);
      next.push({ page: pg, lastKey: g[g.length - 1].lastKey });
    });
    level = next;
  }
  return level[0].page;
}
function sqliteBuild(tables, schemas){
  var names = Object.keys(tables);
  var cols = {};
  names.forEach(function(t){
    var rows = tables[t] || [];
    var c = (schemas && schemas[t]) ? schemas[t].slice() : [];
    rows.slice(0, 40).forEach(function(r){ Object.keys(r).forEach(function(k){ if (c.indexOf(k) < 0) c.push(k); }); });
    if (!c.length) c = ['id'];
    cols[t] = c;
  });
  var pages = [null];
  function alloc(){ pages.push(null); return pages.length; }

  var roots = {};
  names.forEach(function(t){
    var rows = tables[t] || [], c = cols[t];
    var items = [], key = 0;
    rows.forEach(function(r){
      key++;
      var payload = sqlmRecord(c.map(function(k){ return r[k]; }));
      var cell = sqlmVarint(payload.length).concat(sqlmVarint(key)).concat(payload);
      if (cell.length > SQLM_PAGE - 40) return;
      items.push({ cell: cell, key: key });
    });
    var leaves = [], cur = [], used = 8;
    items.forEach(function(it){
      if (used + it.cell.length + 2 > SQLM_PAGE - 8 && cur.length){
        var pg1 = alloc();
        pages[pg1 - 1] = sqlmLeafPage(cur.map(function(x){ return x.cell; }), 0);
        leaves.push({ page: pg1, lastKey: cur[cur.length - 1].key });
        cur = []; used = 8;
      }
      cur.push(it); used += it.cell.length + 2;
    });
    var pg2 = alloc();
    pages[pg2 - 1] = sqlmLeafPage(cur.map(function(x){ return x.cell; }), 0);
    leaves.push({ page: pg2, lastKey: cur.length ? cur[cur.length - 1].key : 0 });
    roots[t] = leaves.length === 1 ? leaves[0].page : sqlmBuildTree(leaves, alloc, pages);
  });

  var master = [], mk = 1;
  names.forEach(function(t){
    var sql = 'CREATE TABLE "' + t + '" (' + cols[t].map(function(c){ return '"' + c + '"'; }).join(',') + ')';
    var rec = sqlmRecord(['table', t, t, roots[t], sql]);
    master.push(sqlmVarint(rec.length).concat(sqlmVarint(mk++)).concat(rec));
  });
  var masterFit = 8 + master.reduce(function(a, c){ return a + c.length + 2; }, 0);
  if (masterFit <= SQLM_PAGE - 100){
    pages[0] = sqlmLeafPage(master, 100);
  } else {
    /* sqlite_master أكبر من صفحة — صفحة ١ تبقى داخلية بتشاور على أوراق */
    var mLeaves = [], curM = [], usedM = 8, lastKeyM = 0, keyM = 0;
    master.forEach(function(cell){
      keyM++;
      if (usedM + cell.length + 2 > SQLM_PAGE - 8 && curM.length){
        var pgm = alloc();
        pages[pgm - 1] = sqlmLeafPage(curM, 0);
        mLeaves.push({ page: pgm, lastKey: lastKeyM });
        curM = []; usedM = 8;
      }
      curM.push(cell); usedM += cell.length + 2; lastKeyM = keyM;
    });
    var pgm2 = alloc();
    pages[pgm2 - 1] = sqlmLeafPage(curM, 0);
    mLeaves.push({ page: pgm2, lastKey: lastKeyM });
    pages[0] = sqlmInteriorPage(mLeaves, 100);
  }

  var file = new Uint8Array(SQLM_PAGE * pages.length);
  pages.forEach(function(p, i){ if (p) file.set(p, i * SQLM_PAGE); });
  var head = 'SQLite format 3\u0000';
  for (var i = 0; i < head.length; i++) file[i] = head.charCodeAt(i);
  var dv = new DataView(file.buffer);
  dv.setUint16(16, SQLM_PAGE, false);
  file[18] = 1; file[19] = 1;
  file[20] = 0; file[21] = 64; file[22] = 32; file[23] = 32;
  dv.setUint32(24, 1, false);
  dv.setUint32(28, pages.length, false);
  dv.setUint32(40, 1, false);
  dv.setUint32(44, 4, false);
  dv.setUint32(56, 1, false);
  dv.setUint32(92, 1, false);
  dv.setUint32(96, 3042000, false);
  return file;
}
