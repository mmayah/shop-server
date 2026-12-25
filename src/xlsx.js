/* xlsx.js — minimal XLSX read/write (no libraries) for items export/import */

/* ---------- CRC32 + ZIP (store) ---------- */
var __crcTable = (function(){
  var t = new Uint32Array(256);
  for (var n = 0; n < 256; n++){
    var c = n;
    for (var k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
    t[n] = c >>> 0;
  }
  return t;
})();
function crc32(bytes){
  var c = 0xFFFFFFFF;
  for (var i = 0; i < bytes.length; i++) c = __crcTable[(c ^ bytes[i]) & 0xFF] ^ (c >>> 8);
  return (c ^ 0xFFFFFFFF) >>> 0;
}
function strBytes(s){ return new TextEncoder().encode(s); }

function zipStore(files){
  // files: [{name, data:Uint8Array}]
  var chunks = [], central = [], offset = 0;
  files.forEach(function(f){
    var nameB = strBytes(f.name), crc = crc32(f.data), size = f.data.length;
    var lh = new Uint8Array(30 + nameB.length);
    var dv = new DataView(lh.buffer);
    dv.setUint32(0, 0x04034b50, true); dv.setUint16(4, 20, true); dv.setUint16(6, 0x0800, true);
    dv.setUint16(8, 0, true); dv.setUint16(10, 0, true); dv.setUint16(12, 0, true);
    dv.setUint32(14, crc, true); dv.setUint32(18, size, true); dv.setUint32(22, size, true);
    dv.setUint16(26, nameB.length, true); dv.setUint16(28, 0, true);
    lh.set(nameB, 30);
    chunks.push(lh, f.data);
    var ch = new Uint8Array(46 + nameB.length);
    var cv = new DataView(ch.buffer);
    cv.setUint32(0, 0x02014b50, true); cv.setUint16(4, 20, true); cv.setUint16(6, 20, true);
    cv.setUint16(8, 0x0800, true); cv.setUint16(10, 0, true); cv.setUint16(12, 0, true); cv.setUint16(14, 0, true);
    cv.setUint32(16, crc, true); cv.setUint32(20, size, true); cv.setUint32(24, size, true);
    cv.setUint16(28, nameB.length, true); cv.setUint16(30, 0, true); cv.setUint16(32, 0, true);
    cv.setUint16(34, 0, true); cv.setUint16(36, 0, true); cv.setUint32(38, 0, true);
    cv.setUint32(42, offset, true);
    ch.set(nameB, 46);
    central.push(ch);
    offset += lh.length + size;
  });
  var cdStart = offset, cdSize = 0;
  central.forEach(function(c){ cdSize += c.length; });
  var end = new Uint8Array(22), ev = new DataView(end.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(8, files.length, true); ev.setUint16(10, files.length, true);
  ev.setUint32(12, cdSize, true); ev.setUint32(16, cdStart, true);
  var total = cdStart + cdSize + 22;
  var out = new Uint8Array(total), p = 0;
  chunks.concat(central).forEach(function(c){ out.set(c, p); p += c.length; });
  out.set(end, p);
  return out;
}

/* ---------- XLSX write ---------- */
function xmlEsc(s){
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
                  .replace(/"/g, '&quot;').replace(/'/g, '&apos;');
}
function colLetter(i){
  var s = '';
  i = i + 1;
  while (i > 0){ var m = (i - 1) % 26; s = String.fromCharCode(65 + m) + s; i = Math.floor((i - 1) / 26); }
  return s;
}
function xlsxWrite(sheetName, rows){
  var body = rows.map(function(row, ri){
    var cells = row.map(function(v, ci){
      var ref = colLetter(ci) + (ri + 1);
      if (v === null || v === undefined || v === '') return '<c r="' + ref + '"/>';
      if (typeof v === 'number' && isFinite(v)) return '<c r="' + ref + '"><v>' + v + '</v></c>';
      return '<c r="' + ref + '" t="inlineStr"><is><t xml:space="preserve">' + xmlEsc(v) + '</t></is></c>';
    }).join('');
    return '<row r="' + (ri + 1) + '">' + cells + '</row>';
  }).join('');

  var sheet = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">' +
    '<sheetData>' + body + '</sheetData></worksheet>';
  var wb = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" ' +
    'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">' +
    '<sheets><sheet name="' + xmlEsc(sheetName || 'Sheet1') + '" sheetId="1" r:id="rId1"/></sheets></workbook>';
  var wbRels = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
    '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>' +
    '</Relationships>';
  var rels = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
    '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>' +
    '</Relationships>';
  var ct = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
    '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>' +
    '<Default Extension="xml" ContentType="application/xml"/>' +
    '<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>' +
    '<Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>' +
    '</Types>';
  return zipStore([
    { name: '[Content_Types].xml', data: strBytes(ct) },
    { name: '_rels/.rels', data: strBytes(rels) },
    { name: 'xl/workbook.xml', data: strBytes(wb) },
    { name: 'xl/_rels/workbook.xml.rels', data: strBytes(wbRels) },
    { name: 'xl/worksheets/sheet1.xml', data: strBytes(sheet) }
  ]);
}

/* ملف إكسل بعدة شيتات (RTL + عرض أعمدة) */
function xlsxWriteBook(sheets){
  function sheetXml(sh){
    var body = (sh.rows || []).map(function(row, ri){
      var cells = row.map(function(v, ci){
        var ref = colLetter(ci) + (ri + 1);
        if (v === null || v === undefined || v === '') return '<c r="' + ref + '"/>';
        var isNum = (typeof v === 'number' && isFinite(v));
        var bold = (ri === 0) ? '<rPr><b/></rPr>' : '';
        return '<c r="' + ref + '"' + (isNum ? '' : ' t="inlineStr"') + '>' +
          (isNum ? '<v>' + v + '</v>' : '<is><t xml:space="preserve">' + xmlEsc(v) + '</t></is>') + '</c>';
      }).join('');
      return '<row r="' + (ri + 1) + '">' + cells + '</row>';
    }).join('');
    var cols = '';
    if (sh.widths && sh.widths.length){
      cols = '<cols>' + sh.widths.map(function(w, i){
        return '<col min="' + (i + 1) + '" max="' + (i + 1) + '" width="' + w + '" customWidth="1"/>';
      }).join('') + '</cols>';
    }
    return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">' +
      (sh.rtl === false ? '' : '<sheetViews><sheetView rightToLeft="1" workbookViewId="0"/></sheetViews>') +
      cols + '<sheetData>' + body + '</sheetData></worksheet>';
  }
  var n = sheets.length;
  var wb = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" ' +
    'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>' +
    sheets.map(function(sh, i){
      return '<sheet name="' + xmlEsc(sh.name || ('Sheet' + (i + 1))) + '" sheetId="' + (i + 1) + '" r:id="rId' + (i + 1) + '"/>';
    }).join('') + '</sheets></workbook>';
  var wbRels = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
    sheets.map(function(sh, i){
      return '<Relationship Id="rId' + (i + 1) + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet' + (i + 1) + '.xml"/>';
    }).join('') + '</Relationships>';
  var rels = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
    '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>' +
    '</Relationships>';
  var ct = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
    '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>' +
    '<Default Extension="xml" ContentType="application/xml"/>' +
    '<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>' +
    sheets.map(function(sh, i){
      return '<Override PartName="/xl/worksheets/sheet' + (i + 1) + '.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>';
    }).join('') + '</Types>';
  var files = [
    { name: '[Content_Types].xml', data: strBytes(ct) },
    { name: '_rels/.rels', data: strBytes(rels) },
    { name: 'xl/workbook.xml', data: strBytes(wb) },
    { name: 'xl/_rels/workbook.xml.rels', data: strBytes(wbRels) }
  ];
  sheets.forEach(function(sh, i){
    files.push({ name: 'xl/worksheets/sheet' + (i + 1) + '.xml', data: strBytes(sheetXml(sh)) });
  });
  return zipStore(files);
}

/* ---------- XLSX read ---------- */
function unzipEntries(buf){
  var bytes = new Uint8Array(buf), dv = new DataView(buf);
  var eocd = -1;
  for (var i = bytes.length - 22; i >= 0 && i > bytes.length - 66000; i--){
    if (dv.getUint32(i, true) === 0x06054b50){ eocd = i; break; }
  }
  if (eocd < 0) throw new Error('الملف ليس ملف ZIP صالحًا');
  var count = dv.getUint16(eocd + 10, true), cdOff = dv.getUint32(eocd + 16, true);
  var out = {}, p = cdOff;
  for (var k = 0; k < count; k++){
    if (dv.getUint32(p, true) !== 0x02014b50) break;
    var method = dv.getUint16(p + 10, true);
    var csize = dv.getUint32(p + 20, true), usize = dv.getUint32(p + 24, true);
    var nlen = dv.getUint16(p + 28, true), elen = dv.getUint16(p + 30, true), clen = dv.getUint16(p + 32, true);
    var lho = dv.getUint32(p + 42, true);
    var name = new TextDecoder().decode(bytes.subarray(p + 46, p + 46 + nlen));
    out[name] = { method: method, csize: csize, usize: usize, lho: lho };
    p += 46 + nlen + elen + clen;
  }
  return { bytes: bytes, dv: dv, entries: out };
}
async function readEntry(zip, name){
  var e = zip.entries[name];
  if (!e) return null;
  var p = e.lho;
  var nlen = zip.dv.getUint16(p + 26, true), elen = zip.dv.getUint16(p + 28, true);
  var start = p + 30 + nlen + elen;
  var data = zip.bytes.subarray(start, start + e.csize);
  if (e.method === 0) return new TextDecoder().decode(data);
  var ds = new DecompressionStream('deflate-raw');
  var stream = new Blob([data]).stream().pipeThrough(ds);
  var buf = await new Response(stream).arrayBuffer();
  return new TextDecoder().decode(new Uint8Array(buf));
}
function xlsxColIndex(ref){
  var m = /^([A-Z]+)/.exec(ref || '');
  if (!m) return 0;
  var s = m[1], idx = 0;
  for (var i = 0; i < s.length; i++) idx = idx * 26 + (s.charCodeAt(i) - 64);
  return idx - 1;
}
async function xlsxRead(buf){
  var zip = unzipEntries(buf);
  var shared = [];
  var ss = await readEntry(zip, 'xl/sharedStrings.xml');
  if (ss){
    var sis = ss.match(/<si[\s\S]*?<\/si>/g) || [];
    shared = sis.map(function(si){
      var ts = si.match(/<t[^>]*>([\s\S]*?)<\/t>/g) || [];
      return ts.map(function(t){ return t.replace(/<[^>]+>/g, ''); }).join('')
        .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"')
        .replace(/&apos;/g, "'").replace(/&amp;/g, '&');
    });
  }
  var sheet = await readEntry(zip, 'xl/worksheets/sheet1.xml');
  if (!sheet){
    var names = Object.keys(zip.entries).filter(function(x){ return /^xl\/worksheets\/.*\.xml$/.test(x); });
    if (!names.length) throw new Error('لا يوجد شيت في الملف');
    sheet = await readEntry(zip, names[0]);
  }
  var rows = [];
  (sheet.match(/<row[\s\S]*?<\/row>/g) || []).forEach(function(rx){
    var row = [];
    (rx.match(/<c[^>]*\/>|<c[\s\S]*?<\/c>/g) || []).forEach(function(cx){
      var refM = /r="([A-Z]+\d+)"/.exec(cx);
      var ci = refM ? xlsxColIndex(refM[1]) : row.length;
      var val = '';
      var tM = /\st="([^"]+)"/.exec(cx);
      var type = tM ? tM[1] : '';
      if (type === 'inlineStr'){
        var ts = cx.match(/<t[^>]*>([\s\S]*?)<\/t>/g) || [];
        val = ts.map(function(t){ return t.replace(/<[^>]+>/g, ''); }).join('');
      } else if (type === 's'){
        var vm = /<v>([\s\S]*?)<\/v>/.exec(cx);
        val = vm ? (shared[parseInt(vm[1], 10)] || '') : '';
      } else {
        var v2 = /<v>([\s\S]*?)<\/v>/.exec(cx);
        val = v2 ? v2[1] : '';
      }
      val = String(val).replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"')
        .replace(/&apos;/g, "'").replace(/&amp;/g, '&');
      while (row.length < ci) row.push('');
      row[ci] = val;
    });
    rows.push(row);
  });
  return rows;
}
