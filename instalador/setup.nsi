Unicode true
!define APP "StreamDeck LP"
!ifndef VER
  !define VER "1.37.2"
!endif
!define EXE "StreamDeck LP.exe"
!define UNKEY "Software\Microsoft\Windows\CurrentVersion\Uninstall\StreamDeckLP"
Name "${APP} ${VER}"
OutFile "..\dist\StreamDeck-LP-Setup-${VER}.exe"
InstallDir "$LOCALAPPDATA\Programs\${APP}"
InstallDirRegKey HKCU "Software\StreamDeckLP" "InstallDir"
RequestExecutionLevel user
SetCompressor /SOLID lzma
Icon "..\build\icon.ico"
UninstallIcon "..\build\icon.ico"
VIProductVersion "${VER}.0"
VIAddVersionKey /LANG=1046 "ProductName" "${APP}"
VIAddVersionKey /LANG=1046 "FileDescription" "Instalador do ${APP}"
VIAddVersionKey /LANG=1046 "FileVersion" "${VER}"
VIAddVersionKey /LANG=1046 "ProductVersion" "${VER}"
VIAddVersionKey /LANG=1046 "CompanyName" "Luiz Paulo"
VIAddVersionKey /LANG=1046 "LegalCopyright" "Luiz Paulo"

!include "MUI2.nsh"
!define MUI_ICON "..\build\icon.ico"
!define MUI_UNICON "..\build\icon.ico"
!define MUI_FINISHPAGE_RUN "$INSTDIR\${EXE}"
!define MUI_FINISHPAGE_RUN_TEXT "Abrir o StreamDeck LP agora"
!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_DIRECTORY
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "PortugueseBR"

Function .onInit
  ; o programa precisa estar fechado para atualizar
  FindWindow $0 "" "StreamDeck LP"
  StrCmp $0 0 ok
    MessageBox MB_OK|MB_ICONINFORMATION "Feche o StreamDeck LP antes de continuar (ícone perto do relógio > botão direito > Sair). Depois clique em OK."
  ok:
FunctionEnd

Section "Instalar"
  SetOutPath "$INSTDIR"
  ; tira os arquivos da versão anterior do programa (as teclas ficam em %APPDATA%, não são apagadas)
  RMDir /r "$INSTDIR\resources\app"
  File /r "..\dist\win-unpacked\*.*"
  WriteUninstaller "$INSTDIR\Desinstalar.exe"
  CreateShortcut "$DESKTOP\${APP}.lnk" "$INSTDIR\${EXE}"
  CreateDirectory "$SMPROGRAMS"
  CreateShortcut "$SMPROGRAMS\${APP}.lnk" "$INSTDIR\${EXE}"
  WriteRegStr HKCU "Software\StreamDeckLP" "InstallDir" "$INSTDIR"
  WriteRegStr HKCU "${UNKEY}" "DisplayName" "${APP}"
  WriteRegStr HKCU "${UNKEY}" "DisplayVersion" "${VER}"
  WriteRegStr HKCU "${UNKEY}" "Publisher" "Luiz Paulo"
  WriteRegStr HKCU "${UNKEY}" "DisplayIcon" "$INSTDIR\${EXE}"
  WriteRegStr HKCU "${UNKEY}" "InstallLocation" "$INSTDIR"
  WriteRegStr HKCU "${UNKEY}" "UninstallString" '"$INSTDIR\Desinstalar.exe"'
  WriteRegDWORD HKCU "${UNKEY}" "NoModify" 1
  WriteRegDWORD HKCU "${UNKEY}" "NoRepair" 1
SectionEnd

Section "Uninstall"
  Delete "$DESKTOP\${APP}.lnk"
  Delete "$SMPROGRAMS\${APP}.lnk"
  RMDir /r "$INSTDIR"
  DeleteRegKey HKCU "${UNKEY}"
  DeleteRegKey HKCU "Software\StreamDeckLP"
SectionEnd
