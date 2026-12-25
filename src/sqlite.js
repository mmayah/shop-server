/* sqlite.js — minimal read-only SQLite (.db) reader: tables → rows (objects) */

function sqliteRead(buf){
  return new Promise(function(resolve, reject){
    try {
      var b = new Uint8Array(buf), dv = new DataView(buf);
      var magic = String.fromCharCode.apply(null, b.subarray(0, 15));
      if (magic !== 'SQLite format 3') throw new Error('الملف ليس قاعدة SQLite');
      var pageSize = dv.getUint16(16, false);
      if (pageSize === 1) pageSize = 65536;
      var usable = pageSize - b[20];
      var pageCount = Math.floor(b.length / pageSize);

      function varint(off){
        var v = 0, i = 0, byte;
        do {
          byte = b[off + i];
          v = (v * 128) + (byte & 0x7f);
          i++;
        } while (byte & 0x80 && i < 9);
        return { value: v, size: i };
      }
      function pageStart(pg){ return (pg - 1) * pageSize; }

      function readPayload(cellOff, payloadLen){
        // payload may spill into overflow pages
        var local = payloadLen;
        var maxLocal = usable - 35;
        if (local > maxLocal){
          var minLocal = Math.floor((usable - 12) * 32 / 255) - 23;
          var k = minLocal + ((payloadLen - minLocal) % (usable - 4));
          local = (k <= maxLocal) ? k : minLocal;
        }
        var out = b.subarray(cellOff, cellOff + local);
        var next = 0;
        if (local < payloadLen){
          next = dv.getUint32(cellOff + local, false);
          var parts = [out];
          var guard = 0;
          while (next && guard++ < 10000){
            var ps = pageStart(next);
            var nxt = dv.getUint32(ps, false);
            var take = Math.min(usable - 4, payloadLen - local);
            parts.push(b.subarray(ps + 4, ps + 4 + take));
            local += take;
            next = nxt;
          }
          var total = parts.reduce(function(a, p){ return a + p.length; }, 0);
          var merged = new Uint8Array(total), o = 0;
          parts.forEach(function(p){ merged.set(p, o); o += p.length; });
          return merged;
        }
        return out;
      }

      function decodeRecord(bytes){
        var dvr = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
        var h = varint2(bytes, 0);
        var headerLen = h.value;
        var types = [], p = h.size;
        while (p < headerLen){
          var v = varint2(bytes, p);
          types.push(v.value);
          p += v.size;
        }
        var vals = [], off = headerLen;
        types.forEach(function(t){
          if (t === 0){ vals.push(null); return; }
          if (t >= 1 && t <= 6){
            var sizes = { 1: 1, 2: 2, 3: 3, 4: 4, 5: 6, 6: 8 };
            var sz = sizes[t], val = 0;
            if (sz === 8){ val = Number(dvr.getBigInt64(off, false)); }
            else {
              for (var i = 0; i < sz; i++) val = val * 256 + bytes[off + i];
              // sign
              var bits = sz * 8, lim = Math.pow(2, bits - 1);
              if (val >= lim) val -= Math.pow(2, bits);
            }
            vals.push(val); off += sz; return;
          }
          if (t === 7){ vals.push(dvr.getFloat64(off, false)); off += 8; return; }
          if (t === 8){ vals.push(0); return; }
          if (t === 9){ vals.push(1); return; }
          if (t >= 12){
            var len = (t % 2 === 1) ? (t - 13) / 2 : (t - 12) / 2;
            if (t % 2 === 1){ vals.push(new TextDecoder().decode(bytes.subarray(off, off + len))); }
            else { vals.push('[blob ' + len + ']'); }
            off += len; return;
          }
          vals.push(null);
        });
        return vals;
      }
      function varint2(bytes, off){
        var v = 0, i = 0, byte;
        do { byte = bytes[off + i]; v = (v * 128) + (byte & 0x7f); i++; } while (byte & 0x80 && i < 9);
        return { value: v, size: i };
      }

      function readTable(rootPage, cb){
        var rows = [];
        function walk(pg, depth){
          if (!pg || depth > 30) return;
          var ps = pageStart(pg);
          var headerOff = (pg === 1) ? 100 : 0;
          var hp = ps + headerOff;
          var type = b[hp];
          var nCells = dv.getUint16(hp + 3, false);
          if (type === 0x0d){
            for (var i = 0; i < nCells; i++){
              var cellPtr = dv.getUint16(hp + 8 + i * 2, false);
              var cOff = ps + cellPtr;
              var pl = varint(cOff);
              var payloadLen = pl.value;
              var rowidOff = cOff + pl.size;
              var rec = decodeRecord(readPayload(rowidOff + varint(rowidOff).size, payloadLen));
              rows.push(rec);
            }
          } else if (type === 0x05){
            for (var j = 0; j < nCells; j++){
              var ptr = dv.getUint16(hp + 12 + j * 2, false);
              var child = dv.getUint32(ps + ptr, false);
              walk(child, depth + 1);
            }
            var right = dv.getUint32(hp + 8, false);
            walk(right, depth + 1);
          }
        }
        walk(rootPage, 0);
        cb(rows);
      }

      // read sqlite_master
      var master = [];
      readTable(1, function(rows){ master = rows; });
      var tables = {};
      var schemas = {};
      master.forEach(function(r){
        if (String(r[0]) !== 'table') return;
        var name = String(r[1]);
        if (name.indexOf('sqlite_') === 0) return;
        var root = r[3];
        var sql = String(r[4] || '');
        var cols = [];
        var colRe = /[`"\[]?([A-Za-z_][\w]*)[`"\]]?\s+([A-Za-z]+)/g, m;
        var inside = sql.slice(sql.indexOf('(') + 1);
        while ((m = colRe.exec(inside))){
          if (/^(PRIMARY|UNIQUE|CHECK|FOREIGN|CONSTRAINT|KEY)$/i.test(m[1])) continue;
          cols.push(m[1]);
        }
        schemas[name] = cols;
        var recs = [];
        readTable(root, function(rows2){ recs = rows2; });
        tables[name] = recs.map(function(vals){
          var o = {};
          cols.forEach(function(c, i){ o[c] = (vals[i] === null || vals[i] === undefined) ? '' : String(vals[i]); });
          if (o.id === undefined && vals.length) o.id = String(vals[0]);
          return o;
        });
      });
      resolve({ tables: tables, schemas: schemas });
    } catch(e){ reject(e); }
  });
}
