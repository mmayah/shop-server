#!/usr/bin/env python3
"""Build the single-file offline app."""
import json, os, sys, subprocess

ROOT = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(ROOT, 'src')
DIST = os.path.join(ROOT, 'dist')

JS_ORDER = ['core.js', 'guard.js', 'ui.js', 'screens1.js', 'screens2.js', 'screens3.js', 'screens4.js', 'xlsx.js', 'sqlite.js', 'sqlitemirror.js', 'admin.js', 'srvpage.js', 'awg.js', 'quotes.js']

def fonts_css():
    import base64
    out = []
    for fn, urange in [
        ('cairo-ar.woff2', 'U+0600-06FF,U+0750-077F,U+08A0-08FF,U+FB50-FDFF,U+FE70-FEFF,U+200C-200E,U+2010-2011'),
        ('cairo-lat.woff2', 'U+0000-00FF,U+2000-206F,U+20AC,U+2212'),
    ]:
        p = os.path.join(SRC, fn)
        if not os.path.exists(p):
            continue
        b64 = base64.b64encode(open(p, 'rb').read()).decode('ascii')
        out.append("@font-face{font-family:'CairoX';font-style:normal;font-weight:200 1000;font-display:swap;"
                   "src:url(data:font/woff2;base64,%s) format('woff2');unicode-range:%s}" % (b64, urange))
    return '\n'.join(out)

def build(seed_mode, out_name, title):
    seed_path = '/tmp/seed_%s.json' % seed_mode
    subprocess.check_call([sys.executable, os.path.join(ROOT, 'make_seed.py'), seed_mode, seed_path])
    seed = open(seed_path, encoding='utf-8').read()
    seed = seed.replace('<', '\\u003c').replace('>', '\\u003e').replace('&', '\\u0026')
    css = open(os.path.join(SRC, 'app.css'), encoding='utf-8').read()
    _pos2 = os.path.join(SRC, 'pos2.css')
    if os.path.exists(_pos2): css += '\n' + open(_pos2, encoding='utf-8').read()
    css = css.replace('/*FONTS*/', fonts_css())
    swal_css = ''
    p_css = os.path.join(SRC, 'swal2.min.css')
    if os.path.exists(p_css):
        swal_css = open(p_css, encoding='utf-8').read()
    css = css + '\n/* SweetAlert2 (inline, offline) */\n' + swal_css
    js = '\n;\n'.join(open(os.path.join(SRC, f), encoding='utf-8').read() for f in JS_ORDER)
    p_js = os.path.join(SRC, 'swal2.min.js')
    if os.path.exists(p_js):
        js = open(p_js, encoding='utf-8').read() + '\n;\n' + js
    html = open(os.path.join(SRC, 'index.html'), encoding='utf-8').read()
    html = html.replace('{{TITLE}}', title).replace('{{CSS}}', css).replace('{{SEED}}', seed).replace('{{JS}}', js)
    out = os.path.join(DIST, out_name)
    with open(out, 'w', encoding='utf-8') as f:
        f.write(html)
    print(out_name, 'bytes=%d' % len(html.encode('utf-8')))

if __name__ == '__main__':
    which = sys.argv[1] if len(sys.argv) > 1 else 'all'
    if which in ('all', 'demo'):
        build('demo', 'demo.html', 'GAMA SOLUTIONS')
    if which in ('all', 'online'):
        build('online', 'index.html', 'GAMA SOLUTIONS')
    if which in ('all', 'offline'):
        build('offline', 'shop-real.html', 'GAMA SOLUTIONS')
    if which in ('all', 'empty'):
        build('empty', 'shop.html', 'GAMA SOLUTIONS')
