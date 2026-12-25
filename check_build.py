#!/usr/bin/env python3
"""فحص إلزامي قبل أي رفع: يرفض أي بناء فيه بيانات محمد الحقيقية.

الاستخدام:
    python3 check_build.py dist/demo.html          # لازم يعدي
    python3 check_build.py dist/shop-real.html     # لازم يترفض

بيقيس:
  * عدد الفواتير (invs) وصفوف البيع (daily_sales) اللي جوه البناء
  * أي رقم تليفون بنمط مصري 01[0125]xxxxxxxx
  * أي رقم موبايل مكتوب بأي شكل تاني (مسافات أو شرطات)

الحدود: أكتر من 300 فاتورة، أو أي رقم تليفون حقيقي = رفض.
البناء المسموح للرفع هو بناء الديمو بس (make_seed.py demo).
"""
import json
import re
import sys

MAX_INVOICES = 300
PHONE_RE = re.compile(r'01[0125][\s\-]?\d{4}[\s\-]?\d{4}')
PHONE_ALLOW = set()  # مافيش استثناءات


def extract_seed(html):
    marker = 'window.__SEED__ ='
    i = html.find(marker)
    if i < 0:
        return None
    i += len(marker)
    # Seed is a JSON object literal terminated by the next ';' at depth 0.
    depth = 0
    in_str = False
    esc = False
    start = None
    for j in range(i, len(html)):
        ch = html[j]
        if in_str:
            if esc:
                esc = False
            elif ch == '\\':
                esc = True
            elif ch == '"':
                in_str = False
            continue
        if ch == '"':
            in_str = True
        elif ch == '{':
            if depth == 0:
                start = j
            depth += 1
        elif ch == '}':
            depth -= 1
            if depth == 0 and start is not None:
                return html[start:j + 1]
    return None


def main():
    if len(sys.argv) < 2:
        print('الاستخدام: python3 check_build.py <file.html>')
        return 2
    path = sys.argv[1]
    html = open(path, encoding='utf-8').read()
    raw = extract_seed(html)
    problems = []
    if raw is None:
        problems.append('مش لاقي بيانات (window.__SEED__) جوه الملف')
        seed = {}
    else:
        seed = json.loads(raw.replace('\\u003c', '<').replace('\\u003e', '>').replace('\\u0026', '&'))
    tables = (seed.get('tables') or {})
    invs = len(tables.get('invs') or [])
    lines = len(tables.get('daily_sales') or [])
    items = len(tables.get('item') or [])
    phones = PHONE_RE.findall(raw or '')
    phones = [p for p in phones if p not in PHONE_ALLOW]
    print('ملف: %s (%.2f ميجا)' % (path, len(html.encode('utf-8')) / 1048576))
    print('أصناف: %d · فواتير: %d · أسطر بيع: %d · باركودات: %d'
          % (items, invs, lines, len(tables.get('barcodes') or [])))
    if invs > MAX_INVOICES:
        problems.append('عدد الفواتير %d أكبر من الحد %d — ده بناء ببيانات حقيقية' % (invs, MAX_INVOICES))
    if phones:
        problems.append('فيه %d رقم تليفون بنمط مصري (أول واحد: %s)' % (len(phones), phones[0]))
    if problems:
        print('\nمرفوع ممنوع — الرفع اتوقف:')
        for p in problems:
            print('  ✗ ' + p)
        print('\nابنِ بالديمو: python3 build.py demo && cp dist/demo.html dist/shop.html')
        return 1
    print('\nالفحص عدّى — البناء ده ديمو وينفع يترفع.')
    return 0


if __name__ == '__main__':
    sys.exit(main())
