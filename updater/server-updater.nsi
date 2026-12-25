Unicode true
!include "MUI2.nsh"
!include "LogicLib.nsh"

; محدّث صغير لنسخة السيرفر: بيستبدل app.asar بس — من غير أدمن ومن غير ما يلمس البيانات
Name "تحديث GAMA SOLUTIONS Server"
OutFile "GAMA-SOLUTIONS-Server-Update-__VER__.exe"
RequestExecutionLevel user
InstallDir "$LOCALAPPDATA\Programs\GAMA SOLUTIONS Server"
ShowInstDetails nevershow
SilentInstall normal
BrandingText "GAMA SOLUTIONS Server"

Var INST

Function .onInit
  StrCpy $INST ""
  StrCpy $0 0
  loop:
    EnumRegKey $1 HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall" $0
    ${If} $1 == ""
      Goto doneReg
    ${EndIf}
    ReadRegStr $2 HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\$1" "InstallLocation"
    ${If} $2 != ""
    ${AndIf} ${FileExists} "$2\resources\app.asar"
      StrCpy $INST $2
      Goto doneReg
    ${EndIf}
    IntOp $0 $0 + 1
    Goto loop
  doneReg:

  ${If} $INST == ""
    ${If} ${FileExists} "$LOCALAPPDATA\Programs\GAMA SOLUTIONS Server\resources\app.asar"
      StrCpy $INST "$LOCALAPPDATA\Programs\GAMA SOLUTIONS Server"
    ${EndIf}
  ${EndIf}

  ${IfNot} ${FileExists} "$INST\resources\app.asar"
    MessageBox MB_ICONSTOP "مش لاقي نسخة السيرفر على الجهاز. نزّل المُسطّب الكامل من جديد."
    Abort
  ${EndIf}
FunctionEnd

Section "update"
  ExecWait '"$SYSDIR\taskkill.exe" /IM "GAMA SOLUTIONS Server.exe" /F'
  Sleep 2000
  SetOutPath "$INST\resources"
  File /oname=app.asar "payload\app.asar"
  WriteINIStr "$INST\update.txt" "update" "version" "__VER__"
SectionEnd

Function .onInstSuccess
  ${IfNot} ${Silent}
    MessageBox MB_OK|MB_ICONINFORMATION "تم تحديث السيرفر. البيانات زي ما هي."
  ${EndIf}
FunctionEnd
