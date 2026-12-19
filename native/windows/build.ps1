$ErrorActionPreference = 'Stop'
$root = Get-Location
$version = ([xml](Get-Content native/windows/Mizan.csproj -Raw)).Project.PropertyGroup.Version
if ($version -notmatch '^\d+\.\d+\.\d+$') { throw 'Invalid release version' }
# ICO directory with a PNG-compressed 192px image.
$png = [IO.File]::ReadAllBytes("$root/icon-192.png")
[byte[]]$header = @(0,0,1,0,1,0,192,192,0,0,1,0,32,0) + [BitConverter]::GetBytes([int]$png.Length) + @(22,0,0,0)
[IO.File]::WriteAllBytes("$root/native/windows/Mizan.ico", [byte[]]($header + $png))
dotnet publish native/windows/Mizan.csproj -c Release -o build/win "-p:Version=$version"
if ($LASTEXITCODE) { throw 'Windows build failed' }
Copy-Item "$env:USERPROFILE/.nuget/packages/microsoft.web.webview2/1.0.2903.40/runtimes/win-x64/native/WebView2Loader.dll" build/win/ -Force
$compiler = "${env:ProgramFiles(x86)}\Inno Setup 6\ISCC.exe"
if (!(Test-Path $compiler)) { choco install innosetup -y --no-progress }
& $compiler "/DReleaseVersion=$version" native/windows/setup.iss
if ($LASTEXITCODE) { throw 'Setup build failed' }
if (!(Test-Path out/Mizan-Setup.exe)) { throw 'Installer missing' }
if (!(Test-Path build/win/Mizan.exe.config)) { throw 'WinForms DPI configuration missing' }
$check = Start-Process -FilePath "$root/build/win/Mizan.exe" -ArgumentList '--check-window' -WorkingDirectory "$root" -PassThru
if (!$check.WaitForExit(25000)) { $check.Kill(); throw "Window test timed out" }
if ($check.ExitCode -ne 0) {
    if (Test-Path window-test-error.txt) { Get-Content window-test-error.txt }
    throw "Window test failed ($($check.ExitCode))"
}
Write-Output 'PerMonitorV2, caption layout, stable viewport and maximize/restore, tray close and restore, centered reminder restore, settings choices and prayer destination passed.'

if ($env:GITHUB_OUTPUT) { Add-Content -Path $env:GITHUB_OUTPUT -Value "version=$version" -Encoding utf8 }
