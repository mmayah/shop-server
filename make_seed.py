#!/usr/bin/env python3
"""Convert the MySQL dump into a seed JSON (real or demo) for the offline shop app."""
import json, re, random, sys, datetime

SRC = '/downloads/awgv1-ef04df0f-d7b194ec.sql'

def split_top_level(s):
    out, depth, start, q = [], 0, 0, None
    i = 0
    while i < len(s):
        c = s[i]
        if q:
            if c == '\\':
                i += 2; continue
            if c == q:
                q = None
            i += 1; continue
        if c in "'\"`":
            q = c; i += 1; continue
        if c == '(':
            depth += 1
        elif c == ')':
            depth -= 1
        elif c == ',' and depth == 0:
            out.append(s[start:i]); start = i + 1
        i += 1
    out.append(s[start:])
    return out

def parse_dump(text):
    tables, schemas = {}, {}
    i, L = 0, len(text)
    def skip():
        nonlocal i
        while i < L:
            c = text[i]
            if c in ' \n\r\t':
                i += 1; continue
            if c == '-' and text[i:i+2] == '--':
                j = text.find('\n', i); i = L if j < 0 else j+1; continue
            if c == '#':
                j = text.find('\n', i); i = L if j < 0 else j+1; continue
            if text[i:i+2] == '/*':
                j = text.find('*/', i+2); i = L if j < 0 else j+2; continue
            break
    def stmt():
        nonlocal i
        start, q = i, None
        while i < L:
            c = text[i]
            if q:
                if c == '\\':
                    i += 2; continue
                if c == q:
                    if i+1 < L and text[i+1] == q:
                        i += 2; continue
                    q = None
                i += 1; continue
            if c in "'\"`":
                q = c; i += 1; continue
            if c == ';':
                s = text[start:i]; i += 1; return s
            i += 1
        return text[start:]

    def unquote(tok):
        q, body, out, k = tok[0], tok[1:-1], '', 0
        while k < len(body):
            c = body[k]
            if c == '\\':
                d = body[k+1] if k+1 < len(body) else ''
                out += {'n':'\n','r':'\r','t':'\t','0':'\0'}.get(d, d)
                k += 2; continue
            if c == q and k+1 < len(body) and body[k+1] == q:
                out += q; k += 2; continue
            out += c; k += 1
        return out

    def tuples(s):
        rows, p, n = [], 0, len(s)
        while p < n:
            while p < n and s[p] != '(':
                p += 1
            if p >= n: break
            p += 1
            vals = []
            while p < n:
                while p < n and s[p] in ' \n\r\t,':
                    p += 1
                if p >= n: break
                if s[p] == ')':
                    p += 1; break
                if s[p] in "'\"":
                    q, st, k = s[p], p, p+1
                    while k < n:
                        if s[k] == '\\':
                            k += 2; continue
                        if s[k] == q:
                            if k+1 < n and s[k+1] == q:
                                k += 2; continue
                            k += 1; break
                        k += 1
                    vals.append(unquote(s[st:k])); p = k
                else:
                    st = p
                    while p < n and s[p] not in ',)':
                        p += 1
                    raw = s[st:p].strip()
                    vals.append(None if raw.upper() == 'NULL' else raw)
            rows.append(vals)
        return rows

    while i < L:
        skip()
        if i >= L: break
        st = stmt().lstrip()
        m = re.match(r'CREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?[`"]?([\w$]+)[`"]?\s*\(', st, re.I)
        if m:
            name = m.group(1)
            b0, b1 = st.find('('), st.rfind(')')
            body = st[b0+1:b1]
            cols = []
            for part in split_top_level(body):
                part = part.strip()
                if not part: continue
                if re.match(r'^(PRIMARY|UNIQUE|KEY|INDEX|CONSTRAINT|FULLTEXT|SPATIAL|FOREIGN|CHECK)\b', part, re.I):
                    continue
                mc = re.match(r'^[`"]?([\w$]+)[`"]?\s+', part)
                if mc: cols.append(mc.group(1))
            schemas[name] = cols
            tables.setdefault(name, [])
            continue
        m = re.match(r'INSERT\s+(?:IGNORE\s+)?INTO\s+[`"]?([\w$]+)[`"]?\s*(\([^)]*\))?\s*VALUES\s*', st, re.I)
        if m:
            name = m.group(1)
            cols = None
            if m.group(2):
                cols = [c.strip().strip('`"') for c in m.group(2)[1:-1].split(',')]
            if not schemas.get(name):
                schemas[name] = cols or []
            names = cols or schemas[name]
            tables.setdefault(name, [])
            for vals in tuples(st[m.end():]):
                row = {}
                for idx, c in enumerate(names):
                    row[c] = vals[idx] if idx < len(vals) else ''
                tables[name].append(row)
            continue
    return tables, schemas


DEMO_CATS = ['أدوات منزلية', 'بلاستيك', 'ورقيات', 'كهربائيات', 'منظفات', 'أدوات مكتبية', 'ألعاب', 'مستلزمات مطبخ']


def fake_catalogue(rnd, n=5601):
    """كتالوج وهمي بالكامل: أسماء عامة وأسعار مولّدة — مافيش أي اسم أو سعر من بيانات المحل."""
    items, bars, seen_codes = [], [], {}
    for i in range(1, n + 1):
        cat = DEMO_CATS[(i - 1) % len(DEMO_CATS)]
        name = '%s %04d' % (cat, i)
        code = '%06d' % (100000 + i)
        cost = round(rnd.uniform(4, 420), 2)
        sell = round(cost * rnd.uniform(1.2, 1.6), 2)
        if sell < cost:
            sell = round(cost * 1.25, 2)
        expire = 'بدون صلاحية'
        if i % 37 == 0:
            expire = (datetime.date(2026, 10, 1) + datetime.timedelta(days=rnd.randint(0, 420))).isoformat()
        item = {'id': str(i), 'name': name, 'count': str(rnd.randint(6, 45)), 'code': code,
                'expire': expire, 'itemCost': '%.2f' % cost, 'itemSellPrice': '%.2f' % sell,
                'stock': 'المعرض', 'alert': '3' if i % 11 == 0 else '0'}
        # كل 200 صنف بيشاركوا كود واحد عشان تقرير التكرارات يبان فيه شغل
        if i % 200 == 0 and seen_codes:
            item['code'] = list(seen_codes.values())[0]
        else:
            seen_codes[i] = code
        items.append(item)
        if i % 4 == 0:
            bars.append({'id': str(i), 'bars': '2%012d' % (700000000000 + i)})
    return items, bars


def demo_tables(tables, schemas):
    """Build a demo dataset: fully synthetic catalogue and sales — no real names, prices or phones."""
    rnd = random.Random(7)
    items, bars = fake_catalogue(rnd)
    out = {
        'item': items,
        'barcodes': bars,
        'stock': [dict(r) for r in tables.get('stock', [])] or [{'id': '1', 'name': 'المعرض'}],
        'info': [dict(r) for r in tables.get('info', [])],
        'app_data': [{'id': '1', 'confirm': '1', 'barcode_mode': '1', 'db_path': '', 'sending': '1', 'paper_size': '1', 'barcode_size': '37', 'showItems': '1', 'trial': '1', 'discount': '1'}],
        'signup': [{'id': '1', 'first_name': 'كاشير', 'last_name': '', 'Phone': '', 'user_name': 'المدير', 'user_password': ''}],
        'permissions': [{'id': '1', 'name': 'المدير', 'admin': '1', 'addItem': '1', 'stock': '1', 'home': '1', 'dailySales': '1', 'reports': '1', 'expense': '1', 'customerPayment': '1', 'invoices': '1', 'editOrder': '1', 'supplierPayment': '1', 'editDeleteItem': '1', 'payLater': '1'}],
        'expenses_types': [dict(r) for r in tables.get('expenses_types', [])],
        'customers': [],
        'debt': [],
        'b2c_accounts': [], 'b2b_accounts': [], 'b2b_payments': [], 'salesdebts': [],
        'invs': [], 'daily_sales': [], 'customer_payment': [], 'back_sales': [],
        'back_no': [], 'expense': [], 'items_purchases': [], 'suspesion': [],
    }
    if out['info']:
        out['info'][0]['name'] = 'محل تجريبي'
        out['info'][0]['address'] = 'القاهرة'
        out['info'][0]['phone'] = ''
        out['info'][0]['mail'] = ''
    start = datetime.date(2026, 9, 20)
    inv_no = 1
    idc = {'invs': 1, 'daily_sales': 1, 'customer_payment': 1, 'expense': 1, 'items_purchases': 1, 'back_sales': 1, 'back_no': 1}
    back_no = 1
    for day in range(0, 92):
        d = start + datetime.timedelta(days=day)
        if d.weekday() == 4:  # Friday closed
            continue
        for _ in range(rnd.randint(1, 3)):
            no = 'INV-%05d' % inv_no
            inv_no += 1
            lines = rnd.sample(items, rnd.randint(1, 3))
            total, disc_total = 0.0, 0.0
            for it in lines:
                qty = rnd.randint(1, 2)
                price = float(it['itemSellPrice'] or 0)
                cost = float(it['itemCost'] or 0)
                disc = 0.0
                if rnd.random() < 0.25:
                    disc = round(price * qty * rnd.choice([0.05, 0.1, 0.15]), 2)
                line_total = round(price * qty - disc, 2)
                profit = round((price - cost) * qty - disc, 2)
                total += line_total
                disc_total += disc
                out['daily_sales'].append({
                    'id': str(idc['daily_sales']), 'count': str(qty), 'item_name': it['name'],
                    'price': str(price), 'total': str(line_total), 'date': d.isoformat(),
                    'stat': 'نقدى', 'invoice': no, 'profit': str(profit), 'discount': str(disc),
                    'price_per_one': str(round(line_total / qty, 2)), 'item_id': it['id'],
                    'item_code': it['code'], 'back_count': '0'})
                idc['daily_sales'] += 1
            out['invs'].append({'id': str(idc['invs']), 'invoice': no, 'discount': str(round(disc_total, 2)),
                                'invoice_date': d.isoformat(), 'total': str(round(total, 2))})
            idc['invs'] += 1
            out['customer_payment'].append({
                'id': str(idc['customer_payment']), 'name': 'عميل نقدي', 'phone': 'لايوجد',
                'paid': str(round(total, 2)), 'description': 'اجمالى قيمة الفاتورة رقم ' + no + ' ',
                'pay_date': d.isoformat(), 'invoice': no})
            idc['customer_payment'] += 1
    # expenses
    exp_types = ['كهرباء', 'إيجار', 'مرتبات', 'نقل وبضاعة', 'صيانة']
    for k in range(26):
        d = start + datetime.timedelta(days=rnd.randint(0, 91))
        t = rnd.choice(exp_types)
        amt = {'كهرباء': rnd.randint(300, 900), 'إيجار': 4500, 'مرتبات': rnd.randint(3000, 6000),
               'نقل وبضاعة': rnd.randint(200, 1200), 'صيانة': rnd.randint(150, 700)}[t]
        out['expense'].append({'id': str(idc['expense']), 'name': t, 'price': str(amt), 'status': t, 'date': d.isoformat()})
        idc['expense'] += 1
    # purchases
    for k in range(12):
        it = rnd.choice(items)
        qty = rnd.randint(5, 25)
        price = float(it['itemCost'] or 0)
        out['items_purchases'].append({'id': str(idc['items_purchases']), 'name': it['name'], 'qty': str(qty),
                                       'price': str(price), 'total': str(round(qty * price, 2)), 'confirm': '1', 'supplier': 'المورد الرئيسي'})
        idc['items_purchases'] += 1
    # returns
    for k in range(7):
        it = rnd.choice(items)
        d = start + datetime.timedelta(days=rnd.randint(0, 91))
        no = 'back-%05d' % back_no
        back_no += 1
        price = float(it['itemSellPrice'] or 0)
        out['back_sales'].append({'id': str(idc['back_sales']), 'item': it['name'], 'count': '1', 'price': str(price),
                                  'total': str(price), 'sales_invoice': no, 'back_date': d.isoformat(),
                                  'customer_name': 'نقدى', 'phone': ''})
        idc['back_sales'] += 1
        out['back_no'].append({'id': str(idc['back_no']), 'recipt': no})
        idc['back_no'] += 1
        out['expense'].append({'id': str(idc['expense']), 'name': 'قيمة المرتجعات فى الفاتورة رقم ' + no,
                               'price': str(price), 'status': 'مرتجع بيع', 'date': d.isoformat()})
        idc['expense'] += 1
    # one held invoice
    for k, it in enumerate(rnd.sample(items, 2)):
        out['suspesion'].append({'id': str(k+1), 'count': '1', 'item_id': it['id'],
                                 'price': it['itemSellPrice'], 'total': it['itemSellPrice'],
                                 'customer': '3', 'suspession_recipt': '3', 'discount': '0'})
    return out, schemas


def main():
    mode = sys.argv[1] if len(sys.argv) > 1 else 'real'
    out_path = sys.argv[2] if len(sys.argv) > 2 else '/tmp/seed.json'
    text = open(SRC, encoding='utf-8', errors='replace').read()
    tables, schemas = parse_dump(text)
    demo_copy = None
    if mode == 'demo':
        tables, schemas = demo_tables(tables, schemas)
    if mode == 'empty':
        # بناء التثبيت: كل الجداول موجودة بالهيكل بدون صفوف + إعدادات افتراضية + مدير واحد
        ad = (tables.get('app_data') or [{}])[0]
        ad_row = {k: ad.get(k, '') for k in (schemas.get('app_data') or list(ad.keys()))}
        ad_row['id'] = ad_row.get('id') or '1'
        ad_row['gama_default_pw'] = '1'
        ad_row['bk_keep'] = '5'
        schemas = dict(schemas)
        schemas['app_data'] = list(schemas.get('app_data') or list(ad_row.keys())) + ['gama_default_pw', 'bk_keep']
        admin = {'id': 'user-admin', 'first_name': 'مدير', 'last_name': '', 'Phone': '',
                 'user_name': 'gama', 'user_password': 'mm', 'active': '1',
                 'fail_count': '0', 'lock_until': '0'}
        demo_copy, _ = demo_tables({t: list(v) for t, v in tables.items()}, schemas)
        tables = {t: [] for t in tables}
        tables['app_data'] = [ad_row]
        tables['signup'] = [admin]
        if 'info' in tables:
            tables['info'] = []
    online = (mode == 'online')
    seed = {
        'mode': mode,
        'demo': mode == 'demo',
        'empty': mode == 'empty',
        'demoTables': (demo_copy if mode == 'empty' else None),
        'loginRequired': True,   # الدخول إجباري في كل النسخ — البرنامج ما يفتحش من غير مستخدم وكلمة سر
        'hidePhones': online,
        'note': 'نسخة عرض — البيانات محفوظة على جهازك الأصلي' if online else '',
        'name': ((tables.get('info') or [{}])[0].get('name') if tables.get('info') else None) or ('محل جديد' if mode == 'empty' else 'المحل'),
        'tables': tables,
        'schemas': schemas,
    }
    with open(out_path, 'w', encoding='utf-8') as f:
        json.dump(seed, f, ensure_ascii=False, separators=(',', ':'))
    total = sum(len(v) for v in tables.values())
    print(mode, 'tables=%d rows=%d bytes=%d' % (len(tables), total, len(json.dumps(seed, ensure_ascii=False))))

if __name__ == '__main__':
    main()
