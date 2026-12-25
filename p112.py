# -*- coding: utf-8 -*-
p = 'trestart.js'
s = open(p, encoding='utf-8').read()
old = """async function prepGama() {
  const l = await fetch(BASE + '/api/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ user: 'gama', pass: 'gama-105' }) });
  const lj = await l.json();
  if (lj.mustChangePass && lj.token) {
    const c = await fetch(BASE + '/api/password', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + lj.token }, body: JSON.stringify({ pass: 'gama-105' }) });
    return (await c.json()).ok === true;
  }
  return true;
}"""
new = """async function prepGama() {
  /* 1.0.5: أول مرة gama بيكتب الكلمة الافتراضية فيتطلب تغييرها، وبعد كده بيدخل بالجديدة */
  for (const pw of ['mm', 'gama-105']) {
    const l = await fetch(BASE + '/api/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ user: 'gama', pass: pw }) });
    const lj = await l.json();
    if (lj.mustChangePass && lj.token) {
      const c = await fetch(BASE + '/api/password', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + lj.token }, body: JSON.stringify({ pass: 'gama-105' }) });
      return (await c.json()).ok === true;
    }
    if (lj.token) return true;
  }
  return false;
}"""
assert old in s, 'prepGama'
s = s.replace(old, new, 1)
open(p, 'w', encoding='utf-8').write(s)
print('trestart prepGama fixed')
