# -*- coding: utf-8 -*-
p = 'main.js'
s = open(p, encoding='utf-8').read()
old = """        try {
          const want = String(global.__updDigest || '').replace(/^sha256:/i, '').toLowerCase();
          if (want) {
            const crypto = require('crypto');
            const got = crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
            if (got !== want) {
              resolve({ ok: false, error: 'الملف اللي نزل مش مطابق للبصمة — مااتنفذش' });
              return;
            }
          }
        } catch (e) {}"""
new = """        /* 1.0.5: البصمة إلزامية — غيابها أو أي خطأ في قراءتها = رفض، مش سماح */
        try {
          const want = String(global.__updDigest || '').replace(/^sha256:/i, '').toLowerCase();
          if (!want) { resolve({ ok: false, error: 'مفيش بصمة sha256 للملف — التثبيت مرفوض' }); return; }
          const crypto = require('crypto');
          const got = crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
          if (got !== want) { resolve({ ok: false, error: 'الملف اللي نزل مش مطابق للبصمة — مااتنفذش' }); return; }
        } catch (e) {
          resolve({ ok: false, error: 'تعذّر التحقق من بصمة الملف — التثبيت مرفوض' });
          return;
        }"""
assert old in s, 'digest block'
s = s.replace(old, new, 1)
open(p, 'w', encoding='utf-8').write(s)
print('main.js digest mandatory')
