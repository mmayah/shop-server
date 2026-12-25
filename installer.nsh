; تسجيل التشغيل التلقائي مع ويندوز عند التثبيت (بدون أدمن — HKCU)
!macro customInstall
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Run" "GAMA SOLUTIONS Server" '"$INSTDIR\GAMA SOLUTIONS Server.exe"'
!macroend

!macro customUnInstall
  DeleteRegValue HKCU "Software\Microsoft\Windows\CurrentVersion\Run" "GAMA SOLUTIONS Server"
!macroend
