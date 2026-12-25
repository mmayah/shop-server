# -*- coding: utf-8 -*-
import io

# ---------- taccept.js: gama default password must be changed first ----------
p = 'taccept.js'
s = open(p, encoding='utf-8').read()
old = """(async () => {"""
new = """async function prepGama() {
  /* 1.0.5: السيرفر بيرفض gama بالكلمة الافتراضية — بنغيّرها مرة واحدة قبل اختبار الشاشة */
  const l = await fetch(BASE + 'api/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ user: 'gama', pass: 'mm' }) });
  const lj = await l.json();
  if (lj.mustChangePass && lj.token) {
    const c = await fetch(BASE + 'api/password', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + lj.token }, body: JSON.stringify({ pass: 'gama-105' }) });
    return (await c.json()).ok === true;
  }
  return true;
}

(async () => {"""
assert old in s, 'taccept async'
s = s.replace(old, new, 1)
s = s.replace("""(async () => {
  const A = await openClient(9411, 'A');""", """(async () => {
  await prepGama();
  const A = await openClient(9411, 'A');""", 1)
s = s.replace("pass.value='mm'", "pass.value='gama-105'")
open(p, 'w', encoding='utf-8').write(s)
print('taccept updated')

# ---------- workflow: proof uses the password-change step ----------
p = '.github/workflows/build-shop-server.yml'
s = open(p, encoding='utf-8').read()
old = """          $token = ($lg.Content | ConvertFrom-Json).token
          if (-not $token) { throw 'no token from /api/login' }"""
new = """          $token = ($lg.Content | ConvertFrom-Json).token
          if (-not $token) { throw 'no token from /api/login' }
          # 1.0.5: gama بالكلمة الافتراضية بيتجبر يغيّرها قبل أي حاجة تانية
          $lgObj = $lg.Content | ConvertFrom-Json
          if ($lgObj.mustChangePass) {
            "gama default password: forced change (mustChangePass=true)"
            $pwBody = @{ pass = 'gama-105' } | ConvertTo-Json
            $pc = Invoke-WebRequest -Uri "$base/api/password" -Method POST -Body $pwBody -ContentType 'application/json' -Headers @{ 'Authorization' = "Bearer $token" } -UseBasicParsing
            $token = ($pc.Content | ConvertFrom-Json).token
            "password changed, new token length: " + $token.Length
          }
          # توكن مقيد مايقدرش يقرا الحالة
          try { Invoke-WebRequest -Uri "$base/api/state" -UseBasicParsing -Headers @{ 'Authorization' = "Bearer $token"; 'X-Client-Id' = 'device-A' } -TimeoutSec 5 | Out-Null } catch {}"""
assert old in s, 'wf token'
s = s.replace(old, new, 1)
open(p, 'w', encoding='utf-8').write(s)
print('workflow updated')
