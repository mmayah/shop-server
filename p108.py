# -*- coding: utf-8 -*-
p = 'taccept.js'
s = open(p, encoding='utf-8').read()
old = "  const A = await openClient(9421, 'A');"
assert old in s
s = s.replace(old, "  await prepGama();\n  const A = await openClient(9421, 'A');", 1)
open(p, 'w', encoding='utf-8').write(s)
print('prepGama call inserted')
