# -*- coding: utf-8 -*-
p = '.github/workflows/build-shop-server.yml'
s = open(p, encoding='utf-8').read()
old = """          $st = (Invoke-WebRequest -Uri "http://127.0.0.1:8090/api/status" -UseBasicParsing).Content | ConvertFrom-Json
          "server port: " + $st.port + "  address: " + ($st.addresses | ForEach-Object { $_.address }) + "  app: " + $st.app_version
          Shot "server-window-shot.png"

          # 3) جهازان: كل واحد بمعرّف مختلف — حفظ من الأول وقراءة من التاني
          $lan = ($st.addresses | ForEach-Object { $_.address } | Select-Object -First 1)
          $base = "http://$lan`:$($st.port)\""""
new = """          $st = (Invoke-WebRequest -Uri "http://127.0.0.1:8090/api/status" -UseBasicParsing).Content | ConvertFrom-Json
          # 1.0.5: /api/status العام مابيرجعش عناوين ولا بورت — بنجيب عنوان الشبكة من الجهاز نفسه
          $lan = (Get-NetIPAddress -AddressFamily IPv4 -ErrorAction SilentlyContinue |
                  Where-Object { $_.IPAddress -notmatch '^(127\\.|169\\.254\\.)' } |
                  Select-Object -First 1).IPAddress
          "server port: 8090  lan: $lan  app: " + $st.app_version
          Shot "server-window-shot.png"

          # 3) جهازان: كل واحد بمعرّف مختلف — حفظ من الأول وقراءة من التاني
          $base = "http://$lan`:8090\""""
assert old in s, 'block'
s = s.replace(old, new, 1)
open(p, 'w', encoding='utf-8').write(s)
print('workflow lan fix applied')
