# -*- coding: utf-8 -*-
p = 'trestart.js'
s = open(p, encoding='utf-8').read()
if 'prepGama' not in s:
    # add helper + change the login password used
    idx = s.index('(async () => {')
    helper = """async function prepGama() {
  const l = await fetch(BASE + '/api/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ user: 'gama', pass: 'mm' }) });
  const lj = await l.json();
  if (lj.mustChangePass && lj.token) {
    const c = await fetch(BASE + '/api/password', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + lj.token }, body: JSON.stringify({ pass: 'gama-105' }) });
    return (await c.json()).ok === true;
  }
  return true;
}

"""
    s = s[:idx] + helper + s[idx:]
    s = s.replace("(async () => {", "(async () => {\n  await prepGama();", 1)
    s = s.replace("pass: 'mm'", "pass: 'gama-105'")
    s = s.replace("'pass': 'mm'", "'pass': 'gama-105'")
    open(p, 'w', encoding='utf-8').write(s)
    print('trestart updated')
else:
    print('trestart already updated')
