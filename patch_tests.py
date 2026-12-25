import re
p='/workspace/shop-server/tsrv.js'; s=open(p,encoding='utf-8').read()
old = """    const raceB = await B.ev(`(function(){
      T('item').push("""
new = """    const raceB = await B.ev(`(function(){
      window.__toasts = [];
      if (!window.__toastHook){ var _t = toast; toast = function(m){ try{ window.__toasts.push(String(m)); }catch(e){} return _t.apply(null, arguments); }; window.__toastHook = 1; }
      T('item').push("""
assert old in s
s = s.replace(old, new, 1)
old2 = """               msg: /في تعديل من جهاز تاني/.test(document.body.innerText || ''), ver: SRV.ver };"""
new2 = """               msg: (window.__toasts || []).some(function(m){ return /في تعديل من جهاز تاني/.test(m); }), toasts: window.__toasts, ver: SRV.ver };"""
assert old2 in s
s = s.replace(old2, new2, 1)
open(p,'w',encoding='utf-8').write(s)

p2='/workspace/shop-server/server.js'; t=open(p2,encoding='utf-8').read()
t = t.replace("console.log('GAMA SOLUTIONS server on http://' + (r.addresses[0] || '127.0.0.1') + ':' + r.port);",
              "console.log('GAMA SOLUTIONS server on http://' + ((r.addresses[0] && r.addresses[0].address) || '127.0.0.1') + ':' + r.port);")
open(p2,'w',encoding='utf-8').write(t)
print('ok')
