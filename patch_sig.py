import sys
root = sys.argv[1]
p = root + '/src/ui.js'
s = open(p, encoding='utf-8').read()

old = "function printA4(html){ return printDoc(html, 'receipt', { dialog: true }); }"
new = """function printA4(html){
  /* توقيع المطور على A4 بس (فاتورة/كشف/تقرير) — مش على الحرارية ولا الملصقات */
  try {
    if (typeof devSigHTML === 'function' && String(html).indexOf('class="devsig') < 0){
      html = String(html) + '<div class="a4sig">' + devSigHTML('a') + '</div>';
    }
  } catch(e){}
  return printDoc(html, 'receipt', { dialog: true });
}"""
assert old in s, 'printA4 anchor'
s = s.replace(old, new, 1)

# دفاع: أي مستند مش A4 (حرارية/ملصق) يتشال منه التوقيع لو دخل بالغلط
old2 = "function printDoc(html, kind, opts){"
new2 = """function printDoc(html, kind, opts){
  /* 2.1.68: التوقيع ممنوع على الفاتورة الحرارية والملصقات */
  try {
    if (!(opts && opts.dialog) && String(html).indexOf('devsig') >= 0){
      html = String(html).replace(/<div class="a4sig">[\\s\\S]*?<\\/div><\\/div>/g, '').replace(/<div class="devsig[\\s\\S]*?<\\/div><\\/div>/g, '');
    }
  } catch(e){}"""
assert old2 in s, 'printDoc anchor'
s = s.replace(old2, new2, 1)
open(p, 'w', encoding='utf-8').write(s)
print('signature rule applied to', p)
