# -*- coding: utf-8 -*-
p = 'src/core.js'
s = open(p, encoding='utf-8').read()
old = """function srvPut(snap){
  return fetch(SRV.base + '/api/state', { method: 'POST', cache: 'no-store',
      headers: { 'Content-Type': 'application/json', 'X-Client-Id': SRV.cid },
      body: JSON.stringify({ version: SRV.ver, data: snap }) })
    .then(function(r){ return r.json().then(function(j){ j.__status = r.status; return j; }); })
    .then(function(j){
      SRV.fails = 0; srvBanner(false);
      if (j.__status === 409 || j.conflict){ srvConflict(j); return false; }"""
new = """function srvPut(snap){
  return fetch(SRV.base + '/api/state', { method: 'POST', cache: 'no-store',
      headers: srvAuthHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({ version: SRV.ver, data: snap }) })
    .then(function(r){ return r.json().then(function(j){ j.__status = r.status; return j; }); })
    .then(function(j){
      SRV.fails = 0; srvBanner(false);
      if (j.__status === 401){ srvLogout(); return false; }
      if (j.__status === 403){ try { toast(j.error || 'مش من صلاحيتك', 'bad'); } catch(e){} return false; }
      if (j.__status === 409 || j.conflict){ srvConflict(j); return false; }"""
assert old in s, 'srvPut'
s = s.replace(old, new, 1)
open(p, 'w', encoding='utf-8').write(s)
print('srvPut auth header added')
