; Dark Modern UI styling for DonPollo Music NSIS Installer
!define MUI_BGCOLOR "0D141F"
!define MUI_TEXTCOLOR "F2F3F5"
!define MUI_INSTFILESPAGE_COLORS "F2F3F5 0D141F"
!define MUI_HEADERIMAGE_RIGHT
!define MUI_CUSTOMFUNCTION_GUIINIT onDonPolloGuiInit

Function onDonPolloGuiInit
  ; Apply dark midnight slate background & crisp light text to the installer frame
  SetCtlColors $HWNDPARENT 0xF2F3F5 0x0D141F
  GetDlgItem $0 $HWNDPARENT 1037
  SetCtlColors $0 0xF2F3F5 0x0D141F
  GetDlgItem $0 $HWNDPARENT 1038
  SetCtlColors $0 0x94A3B8 0x0D141F
  GetDlgItem $0 $HWNDPARENT 1028
  SetCtlColors $0 0x64748B 0x0D141F
FunctionEnd

; One-time automatic cleanup for legacy perMachine (Program Files) installations
; when migrating to the zero-UAC per-user oneClick installer (%LocalAppData%\Programs).
!macro customInit
  IfFileExists "$PROGRAMFILES64\DonPollo Music\Uninstall DonPollo Music.exe" 0 +2
    ExecShellWait "runas" "$PROGRAMFILES64\DonPollo Music\Uninstall DonPollo Music.exe" "/S _?=$PROGRAMFILES64\DonPollo Music"
  IfFileExists "$PROGRAMFILES32\DonPollo Music\Uninstall DonPollo Music.exe" 0 +2
    ExecShellWait "runas" "$PROGRAMFILES32\DonPollo Music\Uninstall DonPollo Music.exe" "/S _?=$PROGRAMFILES32\DonPollo Music"
!macroend

; Prompt the user during manual uninstall (never during silent auto-updates)
; asking whether to also remove the cached/downloaded audio files.
!macro customUnInstall
  IfSilent skip_audio_cache_delete
  IfFileExists "$APPDATA\donpollo-music-desktop\AudioCache\*.*" 0 skip_audio_cache_delete
    MessageBox MB_YESNO|MB_ICONQUESTION "Do you want to delete your downloaded audio cache as well?$\r$\n$\r$\n($APPDATA\donpollo-music-desktop\AudioCache)" IDNO skip_audio_cache_delete
    RMDir /r "$APPDATA\donpollo-music-desktop\AudioCache"
  skip_audio_cache_delete:
!macroend
