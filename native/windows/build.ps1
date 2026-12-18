$ErrorActionPreference = 'Stop'
$root = Get-Location
$version = if ($env:GITHUB_RUN_NUMBER) { $env:GITHUB_RUN_NUMBER } else { '1' }
# ICO directory with a PNG-compressed 192px image.
$png = [IO.File]::ReadAllBytes("$root/icon-192.png")
[byte[]]$header = @(0,0,1,0,1,0,192,192,0,0,1,0,32,0) + [BitConverter]::GetBytes([int]$png.Length) + @(22,0,0,0)
[IO.File]::WriteAllBytes("$root/native/windows/Mizan.ico", [byte[]]($header + $png))
dotnet publish native/windows/Mizan.csproj -c Release -o build/win "-p:Version=1.0.$version"
if ($LASTEXITCODE) { throw 'Windows build failed' }
Copy-Item "$env:USERPROFILE/.nuget/packages/microsoft.web.webview2/1.0.2903.40/runtimes/win-x64/native/WebView2Loader.dll" build/win/ -Force
$compiler = "${env:ProgramFiles(x86)}\Inno Setup 6\ISCC.exe"
if (!(Test-Path $compiler)) { choco install innosetup -y --no-progress }
& $compiler "/DBuildNumber=$version" native/windows/setup.iss
if ($LASTEXITCODE) { throw 'Setup build failed' }
if (!(Test-Path out/Mizan-Setup.exe)) { throw 'Installer missing' }
