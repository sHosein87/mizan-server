# Mizan one-click backup for Windows (PowerShell 5.1 or newer, no Node needed).
# Downloads a full backup from the server, checks that it is complete, keeps the newest 12 in
#   Documents\MizanBackups
# The admin key is asked once; you may let Windows store it encrypted for your user account only (DPAPI).
# The backup holds password hashes and encrypted user data: keep the folder private.
param(
  [string]$Server = 'https://mizan-server.enzonic.dev',
  [string]$Folder = (Join-Path ([Environment]::GetFolderPath('MyDocuments')) 'MizanBackups'),
  [int]$Keep = 12,
  [switch]$ForgetKey
)
$ErrorActionPreference = 'Stop'
$keyFile = Join-Path $env:APPDATA 'Mizan\admin.key'

if ($ForgetKey -and (Test-Path $keyFile)) { Remove-Item $keyFile -Force; Write-Host 'Stored key removed.' }

function Get-AdminKey {
  if ($env:ADMIN_KEY) { return $env:ADMIN_KEY }
  if (Test-Path $keyFile) {
    try {
      $s = Get-Content $keyFile -Raw | ConvertTo-SecureString
      return [Runtime.InteropServices.Marshal]::PtrToStringAuto([Runtime.InteropServices.Marshal]::SecureStringToBSTR($s))
    } catch { Write-Host 'Stored key could not be read; asking again.' }
  }
  $s = Read-Host 'ADMIN_KEY' -AsSecureString
  $plain = [Runtime.InteropServices.Marshal]::PtrToStringAuto([Runtime.InteropServices.Marshal]::SecureStringToBSTR($s))
  if (-not $plain) { throw 'No key entered.' }
  if ((Read-Host 'Remember it on this PC, encrypted for this Windows user? (y/n)') -eq 'y') {
    New-Item -ItemType Directory -Force (Split-Path $keyFile) | Out-Null
    $s | ConvertFrom-SecureString | Set-Content $keyFile
  }
  return $plain
}

# A backup is complete only if line 1 is the Mizan header, the last line is the completion line,
# and every table's row count matches the counts on that last line.
function Test-Backup([string]$Path) {
  $first = $null; $last = $null; $seen = @{}
  foreach ($line in [IO.File]::ReadLines($Path, [Text.Encoding]::UTF8)) {
    if (-not $line) { continue }
    if ($null -eq $first) { $first = $line; continue }
    $last = $line
    if ($line -match '^\{"t":"(mz_[a-z_]+)"') { $seen[$Matches[1]] = 1 + [int]$seen[$Matches[1]] }
  }
  if ($null -eq $first -or ($first | ConvertFrom-Json).mizan_backup -ne 1) { throw 'Not a Mizan backup file.' }
  $end = $null
  if ($last) { $end = $last | ConvertFrom-Json }
  if (-not $end -or -not $end.end) { throw 'Incomplete download (no completion line).' }
  $total = 0
  foreach ($p in $end.counts.PSObject.Properties) {
    $got = [int]$seen[$p.Name]
    if ($got -ne [int]$p.Value) { throw ("Row count mismatch in {0}: file {1}, expected {2}" -f $p.Name, $got, $p.Value) }
    $total += $got
  }
  return $total
}

New-Item -ItemType Directory -Force $Folder | Out-Null
$key = Get-AdminKey
$body = @{ key = $key } | ConvertTo-Json -Compress
$name = 'mizan-backup-{0}.ndjson' -f (Get-Date -Format 'yyyy-MM-dd_HH-mm')
$final = Join-Path $Folder $name
$part = "$final.part"
$url = ($Server.TrimEnd('/')) + '/api/admin/backup?_m=GET'

try {
  Write-Host "Downloading from $Server ..."
  Invoke-WebRequest -Uri $url -Method Post -Body $body -ContentType 'text/plain' -OutFile $part -UseBasicParsing | Out-Null
  $rows = Test-Backup $part
  Move-Item $part $final -Force
  Write-Host ("OK: {0} rows saved to {1}" -f $rows, $final) -ForegroundColor Green
} catch {
  Remove-Item $part -Force -ErrorAction SilentlyContinue
  $msg = $_.Exception.Message
  if ($_.Exception.Response) {
    $code = [int]$_.Exception.Response.StatusCode
    try { $msg = (New-Object IO.StreamReader $_.Exception.Response.GetResponseStream()).ReadToEnd() } catch {}
    if ($code -eq 403) { $msg += "`nThe key was rejected. Run again with -ForgetKey to enter it afresh." }
  }
  Write-Host "FAILED: $msg" -ForegroundColor Red
  exit 1
}

# keep only the newest $Keep backups
Get-ChildItem $Folder -Filter 'mizan-backup-*.ndjson' | Sort-Object Name -Descending | Select-Object -Skip $Keep | Remove-Item -Force
