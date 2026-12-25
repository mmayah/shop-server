p='src/screens3.js'; t=open(p,encoding='utf-8').read()
t=t.replace("      if (typeof srvPoll === 'function') srvPoll();\n      if (S.loginRequired && !S.user){ renderLogin(); return; }",
            "      if (S.loginRequired && !S.user){ renderLogin(); return; }",1)
old="  var p = parseHash();\n  S.route = p.route; S.params = p.params;\n  S.ui = S.ui || {};"
assert old in t, 'boot anchor'
t=t.replace(old, old + "\n  /* وضع السيرفر: التحديث التلقائي يبدأ من أول لحظة */\n  if (typeof srvPoll === 'function' && SRV.on) srvPoll();", 1)
open(p,'w',encoding='utf-8').write(t)
print('patched')
