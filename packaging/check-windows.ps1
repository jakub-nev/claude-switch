# Installs dist\claude-switch-setup.exe on this computer, checks it, and removes it again. For the build machine.
$ErrorActionPreference = 'Stop'
function Check($what, $ok) { if (-not $ok) { throw "FAILED: $what" }; Write-Host "ok: $what" }
$app = "$env:LOCALAPPDATA\claude-switch"
$menu = Join-Path ([Environment]::GetFolderPath('Programs')) 'claude-switch.lnk'
$tray = Join-Path ([Environment]::GetFolderPath('Startup')) 'claude-switch tray.lnk'
$settings = "$HOME\.claude\settings.json"
$cmd = "$HOME\.local\bin\claude-switch.cmd"

$p = Start-Process dist\claude-switch-setup.exe '/VERYSILENT', '/SUPPRESSMSGBOXES', '/NORESTART', '/LOG=setup.log' -PassThru
# Not -Wait: that also waits for the tray and the window, which setup leaves running.
$null = $p.Handle  # without this, ExitCode stays empty
if (-not $p.WaitForExit(600000)) { Get-Content setup.log -Tail 10; throw 'FAILED: setup did not end within 10 minutes' }
if ($p.ExitCode) { Get-Content setup.log -Tail 10; Write-Host '--- install.ps1 by itself says:'; powershell -NoProfile -ExecutionPolicy Bypass -File install.ps1 -NoTray }
Check "setup ends without an error ($($p.ExitCode))" ($p.ExitCode -eq 0)
foreach ($f in 'claude-switch.js', 'ui.html', 'tray.ps1', 'launch.vbs') { Check "$f is the one from here" ((Get-FileHash $f).Hash -eq (Get-FileHash "$app\$f").Hash) }
Check 'backgrounds are there' (Test-Path "$app\assets\bg\*.webp")
Check 'Start menu entry and tray at sign-in' ((Test-Path $menu) -and (Test-Path $tray))
Check 'Claude Code is there' (Test-Path "$HOME\.local\bin\claude.exe")
Check 'the command is on the PATH' ([Environment]::GetEnvironmentVariable('Path', 'User') -like "*$HOME\.local\bin*")
Check 'the command runs' ((& $cmd list) -match 'No accounts saved yet')

function TrayRuns { [bool](Get-CimInstance Win32_Process -Filter "Name='powershell.exe'" | Where-Object { $_.CommandLine -like '*claude-switch*tray.ps1*' }) }
for ($i = 0; $i -lt 20 -and -not ((TrayRuns) -and (Test-Path "$HOME\.claude-accounts\ui.json")); $i++) { Start-Sleep 1 }
Check 'the tray icon runs' (TrayRuns)
$ui = Get-Content "$HOME\.claude-accounts\ui.json" -Raw | ConvertFrom-Json
Check 'the window opens its page' ((Invoke-WebRequest $ui.url -UseBasicParsing).Content -match 'claude-switch')
$token = ([Uri]$ui.url).Query -replace '^\?t=', ''
$s = Invoke-RestMethod (New-Object Uri ([Uri]$ui.url), '/api/sessions') -Headers @{ 'x-token' = $token }
Check 'the Sessions list works with the real Claude Code' ($null -ne $s.sessions)

& $cmd auto on
Check 'automatic switching can be turned on' ((Get-Content $settings -Raw) -match 'claude-switch')
$u = Start-Process "$env:LOCALAPPDATA\Programs\claude-switch\unins000.exe" '/VERYSILENT', '/SUPPRESSMSGBOXES' -Wait -PassThru
Check "uninstall ends without an error ($($u.ExitCode))" ($u.ExitCode -eq 0)
for ($i = 0; $i -lt 20 -and (Test-Path "$env:LOCALAPPDATA\Programs\claude-switch"); $i++) { Start-Sleep 1 }
Check 'uninstall leaves no program files' (-not ((Test-Path $app) -or (Test-Path "$env:LOCALAPPDATA\Programs\claude-switch") -or (Test-Path $menu) -or (Test-Path $tray) -or (Test-Path $cmd)))
Check 'uninstall takes its hooks out of the Claude Code settings' (-not ((Get-Content $settings -Raw) -match 'claude-switch'))
Check 'the tray icon is gone' (-not (TrayRuns))
