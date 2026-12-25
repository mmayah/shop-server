# -*- coding: utf-8 -*-
p = 't105.js'
s = open(p, encoding='utf-8').read()
old = "/\\d{2}-\\d{2}-\\d{3}\\.json$/"
new = "/\\d{2}-\\d{2}\\.\\d{3}\\.json$/"
assert old in s, 'ms regex'
s = s.replace(old, new, 1)
open(p, 'w', encoding='utf-8').write(s)
print('ms regex fixed')
