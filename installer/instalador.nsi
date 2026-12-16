; Instalador do PerastroLib
;
; Este script é compilado por scripts/gerar-instalador.mjs usando o makensis.
; O instalador é por usuário (não pede administrador), instala em
; %LOCALAPPDATA%\Programs\PerastroLib e preserva os dados do aplicativo
; (%APPDATA%\PerastroLib.exe), que contêm o acervo e as configurações.
;
; Por padrão empacota a versão oficial em Neutralinojs (release-neutralino).
; A alternativa opcional em C# + WebView2 é ativada com HOST_BUILD
; (node scripts/gerar-instalador.mjs --host).
;
; Para gerar manualmente:
;   makensis /NOCD /INPUTCHARSET UTF8 /DAPP_VERSION=1.0.0 installer/instalador.nsi

Unicode true
SetCompressor /SOLID lzma
SetCompressorDictSize 16

!include "MUI2.nsh"
!include "LogicLib.nsh"

!define APP_NAME "PerastroLib"
!define APP_PUBLISHER "Murilo Perastro"
!define APP_ID "com.perastrolib.app"
!define APP_EXE "PerastroLib.exe"
!define APP_REG "Software\PerastroLib"
!define UNINST_REG "Software\Microsoft\Windows\CurrentVersion\Uninstall\PerastroLib"

!ifndef APP_VERSION
    !define APP_VERSION "1.0.0"
!endif

!ifndef APP_VERSION_4
    !define APP_VERSION_4 "1.0.0.0"
!endif

!ifndef APP_SIZE_KB
    !define APP_SIZE_KB "3600"
!endif

!ifndef BUILD_DIR
    !define BUILD_DIR "release-neutralino\perastrolib"
!endif

!ifndef OUTPUT_DIR
    !define OUTPUT_DIR "release-neutralino"
!endif

!ifndef OUTPUT_SUFFIX
    !define OUTPUT_SUFFIX ""
!endif

!define ICON_FILE "public\assets\perastrolib-icon.ico"
!define INSTALL_DIR "$LOCALAPPDATA\Programs\PerastroLib"
!define APP_DATA_DIR "$APPDATA\PerastroLib.exe"
!define WEBVIEW2_GUID "{F3017226-FE2A-4295-8BDF-00C3A9A7E4C5}"

Name "${APP_NAME}"
OutFile "${OUTPUT_DIR}\${APP_NAME} Setup ${APP_VERSION}${OUTPUT_SUFFIX}.exe"
InstallDir "${INSTALL_DIR}"
InstallDirRegKey HKCU "${APP_REG}" "InstallDir"
RequestExecutionLevel user
BrandingText "${APP_NAME} ${APP_VERSION}"
ShowInstDetails show
ShowUninstDetails show

VIProductVersion "${APP_VERSION_4}"
VIAddVersionKey "ProductName" "${APP_NAME}"
VIAddVersionKey "ProductVersion" "${APP_VERSION}"
VIAddVersionKey "CompanyName" "${APP_PUBLISHER}"
VIAddVersionKey "FileDescription" "Instalador do ${APP_NAME}"
VIAddVersionKey "FileVersion" "${APP_VERSION_4}"
VIAddVersionKey "LegalCopyright" "Copyright (c) 2026 Murilo Perastro"

!define MUI_ICON "${ICON_FILE}"
!define MUI_UNICON "${ICON_FILE}"
!define MUI_ABORTWARNING
!define MUI_WELCOMEPAGE_TITLE "Bem-vindo ao instalador do ${APP_NAME}"
!define MUI_WELCOMEPAGE_TEXT "Este assistente instalará o ${APP_NAME}, o sistema de gerenciamento de biblioteca escolar.$\r$\n$\r$\nO programa é leve e usa o Microsoft Edge WebView2 já presente no Windows. Seus dados ficam salvos no computador e não são apagados ao desinstalar."
!define MUI_FINISHPAGE_RUN "$INSTDIR\${APP_EXE}"
!define MUI_FINISHPAGE_RUN_TEXT "Abrir o ${APP_NAME} agora"
!define MUI_FINISHPAGE_LINK "Abrir a pasta de instalação"
!define MUI_FINISHPAGE_LINK_LOCATION "$INSTDIR"

!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_DIRECTORY
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH

!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES

!insertmacro MUI_LANGUAGE "PortugueseBR"

; Verifica se o Microsoft Edge WebView2 Runtime está instalado.
; A chave de registro é a forma oficial de detecção usada pela Microsoft.
!macro DetectarWebView2 RESULTADO
    StrCpy ${RESULTADO} ""
    ReadRegStr ${RESULTADO} HKLM "SOFTWARE\WOW6432Node\Microsoft\EdgeUpdate\Clients\${WEBVIEW2_GUID}" "pv"
    ${If} ${RESULTADO} == ""
        ReadRegStr ${RESULTADO} HKLM "SOFTWARE\Microsoft\EdgeUpdate\Clients\${WEBVIEW2_GUID}" "pv"
    ${EndIf}
    ${If} ${RESULTADO} == ""
        ReadRegStr ${RESULTADO} HKCU "SOFTWARE\Microsoft\EdgeUpdate\Clients\${WEBVIEW2_GUID}" "pv"
    ${EndIf}
!macroend

Function .onInit
    !insertmacro DetectarWebView2 $0

    ${If} $0 == ""
        MessageBox MB_YESNO|MB_ICONQUESTION \
            "O Microsoft Edge WebView2 Runtime não foi encontrado.$\r$\n$\r$\nO ${APP_NAME} precisa desse componente para abrir. Ele já vem instalado no Windows 10 e 11 atualizados.$\r$\n$\r$\nDeseja abrir a página de download agora?" \
            IDYES baixarWebView2 IDNO continuarSemWebView2

        baixarWebView2:
            ExecShell "open" "https://go.microsoft.com/fwlink/p/?LinkId=2124703"
            Goto continuarSemWebView2

        continuarSemWebView2:
    ${EndIf}
FunctionEnd

Section "PerastroLib" SecPrincipal
    SetShellVarContext current

    ; Encerra uma instância em execução para permitir a atualização dos arquivos.
    nsExec::Exec 'taskkill /F /IM ${APP_EXE}'
    Pop $0
    nsExec::Exec 'taskkill /F /IM perastrolib-win_x64.exe'
    Pop $0

    SetOutPath "$INSTDIR"

!ifdef HOST_BUILD
    File "${BUILD_DIR}\${APP_EXE}"
    File "${BUILD_DIR}\Microsoft.Web.WebView2.Core.dll"
    File "${BUILD_DIR}\Microsoft.Web.WebView2.WinForms.dll"
    File "${BUILD_DIR}\WebView2Loader.dll"

    SetOutPath "$INSTDIR\app"
    File /r "${BUILD_DIR}\app\*.*"
!else
    File "/oname=${APP_EXE}" "${BUILD_DIR}\perastrolib-win_x64.exe"
    File "${BUILD_DIR}\resources.neu"
!endif

    WriteUninstaller "$INSTDIR\Uninstall.exe"

    CreateShortCut "$DESKTOP\${APP_NAME}.lnk" "$INSTDIR\${APP_EXE}" "" "$INSTDIR\${APP_EXE}" 0
    CreateDirectory "$SMPROGRAMS\${APP_NAME}"
    CreateShortCut "$SMPROGRAMS\${APP_NAME}\${APP_NAME}.lnk" "$INSTDIR\${APP_EXE}" "" "$INSTDIR\${APP_EXE}" 0
    CreateShortCut "$SMPROGRAMS\${APP_NAME}\Desinstalar ${APP_NAME}.lnk" "$INSTDIR\Uninstall.exe"

    WriteRegStr HKCU "${APP_REG}" "InstallDir" "$INSTDIR"
    WriteRegStr HKCU "${APP_REG}" "Version" "${APP_VERSION}"

    WriteRegStr HKCU "${UNINST_REG}" "DisplayName" "${APP_NAME}"
    WriteRegStr HKCU "${UNINST_REG}" "DisplayVersion" "${APP_VERSION}"
    WriteRegStr HKCU "${UNINST_REG}" "Publisher" "${APP_PUBLISHER}"
    WriteRegStr HKCU "${UNINST_REG}" "DisplayIcon" "$INSTDIR\${APP_EXE}"
    WriteRegStr HKCU "${UNINST_REG}" "InstallLocation" "$INSTDIR"
    WriteRegStr HKCU "${UNINST_REG}" "UninstallString" '"$INSTDIR\Uninstall.exe"'
    WriteRegStr HKCU "${UNINST_REG}" "QuietUninstallString" '"$INSTDIR\Uninstall.exe" /S'
    WriteRegDWORD HKCU "${UNINST_REG}" "NoModify" 1
    WriteRegDWORD HKCU "${UNINST_REG}" "NoRepair" 1
    WriteRegDWORD HKCU "${UNINST_REG}" "EstimatedSize" "${APP_SIZE_KB}"

    DetailPrint "Instalação concluída em $INSTDIR"
SectionEnd

Section "Uninstall"
    SetShellVarContext current

    nsExec::Exec 'taskkill /F /IM ${APP_EXE}'
    Pop $0
    nsExec::Exec 'taskkill /F /IM perastrolib-win_x64.exe'
    Pop $0

    Delete "$INSTDIR\${APP_EXE}"

!ifdef HOST_BUILD
    Delete "$INSTDIR\Microsoft.Web.WebView2.Core.dll"
    Delete "$INSTDIR\Microsoft.Web.WebView2.WinForms.dll"
    Delete "$INSTDIR\WebView2Loader.dll"
    RMDir /r "$INSTDIR\app"
!else
    Delete "$INSTDIR\resources.neu"
!endif

    Delete "$INSTDIR\Uninstall.exe"
    RMDir "$INSTDIR"

    Delete "$DESKTOP\${APP_NAME}.lnk"
    Delete "$SMPROGRAMS\${APP_NAME}\${APP_NAME}.lnk"
    Delete "$SMPROGRAMS\${APP_NAME}\Desinstalar ${APP_NAME}.lnk"
    RMDir "$SMPROGRAMS\${APP_NAME}"

    DeleteRegKey HKCU "${UNINST_REG}"
    DeleteRegKey HKCU "${APP_REG}"

    ; Os dados do aplicativo ficam em ${APP_DATA_DIR} e são preservados
    ; de propósito, para que o acervo não seja perdido ao desinstalar.
SectionEnd
