; Builds dist\claude-switch-setup.exe with Inno Setup 6.   ISCC /DVersion=1.0.0 packaging\windows.iss
; It unpacks this folder and runs install.ps1, which does the installing, just as install.cmd does.
#ifndef Version
  #error Give the version: ISCC /DVersion=1.0.0 packaging\windows.iss
#endif

[Setup]
AppId={{6E0C2B8A-3B0B-4B51-9C55-8B1C2F0B7D14}
AppName=claude-switch
AppVersion={#Version}
AppPublisher=jakub-nev
AppPublisherURL=https://github.com/jakub-nev/claude-switch
UninstallDisplayName=claude-switch
SourceDir=..
OutputDir=dist
OutputBaseFilename=claude-switch-setup
DefaultDirName={localappdata}\Programs\claude-switch
DisableDirPage=yes
DisableProgramGroupPage=yes
PrivilegesRequired=lowest
; 64-bit mode, so that install.ps1 runs in 64-bit PowerShell: Claude Code's installer refuses a 32-bit one.
ArchitecturesAllowed=x64compatible
ArchitecturesInstallIn64BitMode=x64compatible
Compression=lzma2
SolidCompression=yes
WizardStyle=modern

[Messages]
ReadyLabel2b=Click Install to continue. Node.js and Claude Code are installed too if they are missing.

[Files]
Source: "claude-switch.js"; DestDir: "{app}"
Source: "ui.html"; DestDir: "{app}"
Source: "tray.ps1"; DestDir: "{app}"
Source: "launch.vbs"; DestDir: "{app}"
Source: "install.ps1"; DestDir: "{app}"
Source: "LICENSE"; DestDir: "{app}"
Source: "assets\*"; DestDir: "{app}\assets"; Flags: recursesubdirs

[UninstallRun]
Filename: "{sys}\WindowsPowerShell\v1.0\powershell.exe"; Parameters: "-NoProfile -ExecutionPolicy Bypass -File ""{app}\install.ps1"" -Uninstall"; Flags: runhidden; RunOnceId: "claude-switch"

[Code]
var
  Failed: Boolean;

procedure CurStepChanged(CurStep: TSetupStep);
var
  Code: Integer;
begin
  if CurStep <> ssPostInstall then Exit;
  Failed := not Exec(ExpandConstant('{sys}\WindowsPowerShell\v1.0\powershell.exe'),
    '-NoProfile -ExecutionPolicy Bypass -File "' + ExpandConstant('{app}\install.ps1') + '"',
    ExpandConstant('{app}'), SW_SHOWNORMAL, ewWaitUntilTerminated, Code) or (Code <> 0);
  if Failed then
    SuppressibleMsgBox('claude-switch is not ready yet: Node.js or Claude Code could not be installed.' + #13#10#13#10 +
      'Check your internet connection or install them yourself, then run this setup again.', mbError, MB_OK, IDOK);
end;

procedure CurPageChanged(CurPageID: Integer);
begin
  if (CurPageID = wpFinished) and Failed then
    WizardForm.FinishedLabel.Caption := 'claude-switch is not ready yet. Install Node.js and Claude Code, then run this setup again.';
end;

function GetCustomSetupExitCode: Integer;
begin
  if Failed then Result := 1 else Result := 0;
end;
