# Mizan one-click backup for Windows (PowerShell 5.1 or newer, no Node needed).
# Downloads a full backup from the server, checks that it is complete, keeps the newest 12 in
#   Documents\MizanBackups
# The admin key is asked once; you may let Windows store it encrypted for your user account only (DPAPI).
# The backup holds password hashes and encrypted user data: keep the folder private.
param(
  [string]$Server = 'https://mizan-server.enzonic.dev',
  [string]$Folder = (Join-Path ([Environment]::GetFolderPath('MyDocuments')) 'MizanBackups'),
  [ValidateRange(1, 2147483647)][int]$Keep = 12,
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

# Verify the actual NDJSON objects before renaming a download or rotating old files.
# These columns mirror storage.js. The test suite checks the two schemas together.
function Test-Backup([string]$Path) {
  $columns = @{
    mz_kv = @('k', 'v')
    mz_groups = @('code', 'name', 'owner', 'rules', 'kind', 'created_at')
    mz_members = @('id', 'code', 'name', 'token_hash', 'snapshot', 'updated_at', 'created_at')
    mz_accounts = @('acct', 'salt', 'hash', 'created_at')
    mz_blobs = @('acct', 'k', 'v', 'n', 'ver', 's')
  }
  $seen = @{}
  foreach ($table in $columns.Keys) { $seen[$table] = 0 }
  $header = $false
  $complete = $false
  $total = 0
  $utf8 = [Text.UTF8Encoding]::new($false, $true)
  # PowerShell 5.1 can leave a ReadLines enumerator open after a validation exception.
  $reader = [IO.StreamReader]::new($Path, $utf8, $false)
  try {
    while ($null -ne ($line = $reader.ReadLine())) {
      if (-not $line) { continue }
      if ($complete) { throw 'Unexpected data after completion line.' }
      if ($line -notmatch '^\s*\{.*\}\s*$') { throw 'Expected a JSON object.' }
      try { $item = ConvertFrom-Json -InputObject $line -ErrorAction Stop }
      catch { throw 'Invalid JSON in the downloaded backup.' }
      if (-not $header) {
        if ($item.mizan_backup -isnot [long] -and $item.mizan_backup -isnot [int]) { throw 'Invalid backup header.' }
        if ($item.mizan_backup -ne 1 -or $item.tables -isnot [array] -or $item.tables.Length -ne $columns.Count) { throw 'Invalid backup header.' }
        foreach ($table in $columns.Keys) {
          if ($item.tables -cnotcontains $table) { throw 'Incomplete backup table list.' }
        }
        $header = $true
        continue
      }
      $fields = @($item.PSObject.Properties.Name)
      if ($fields -ccontains 'end') {
        if ($fields.Count -ne 2 -or $fields -cnotcontains 'counts' -or $item.end -isnot [bool] -or -not $item.end -or $item.counts -isnot [pscustomobject]) { throw 'Invalid completion line.' }
        $names = @($item.counts.PSObject.Properties.Name)
        if ($names.Count -ne $columns.Count) { throw 'Incomplete table counts.' }
        foreach ($table in $columns.Keys) {
          $n = $item.counts.$table
          if ($names -cnotcontains $table -or ($n -isnot [long] -and $n -isnot [int]) -or $n -ne $seen[$table]) {
            throw "Row count mismatch in $table."
          }
        }
        $complete = $true
        continue
      }
      $table = $item.t
      if ($fields.Count -ne 2 -or $fields -cnotcontains 't' -or $fields -cnotcontains 'r' -or $table -isnot [string] -or $columns.Keys -cnotcontains $table -or $item.r -isnot [pscustomobject]) {
        throw 'Invalid table or row.'
      }
      $names = @($item.r.PSObject.Properties.Name)
      foreach ($column in $columns[$table]) {
        if ($names -cnotcontains $column) { throw "Missing field in $table." }
        $value = $item.r.$column
        if ($column -in 'created_at','updated_at') { continue }
        if ($column -in 'owner','rules','kind','snapshot' -and $null -eq $value) { continue }
        if ($column -in 'n','ver','s') {
          if ($value -isnot [int] -and $value -isnot [long]) { throw "Invalid number in $table." }
        } elseif ($value -isnot [string]) { throw "Invalid text field in $table." }
      }
      $seen[$table]++
      $total++
    }
  } finally {
    $reader.Dispose()
  }
  if (-not $complete) { throw 'Incomplete download (no completion line).' }
  return $total
}

New-Item -ItemType Directory -Force $Folder | Out-Null
$key = Get-AdminKey
$body = @{ key = $key } | ConvertTo-Json -Compress
$name = 'mizan-backup-{0}.ndjson' -f (Get-Date -Format 'yyyy-MM-dd_HH-mm-ss-fffffff')
$final = Join-Path $Folder $name
$part = "$final.part"
$url = ($Server.TrimEnd('/')) + '/api/admin/backup?_m=GET'

try {
  Write-Host "Downloading from $Server ..."
  Invoke-WebRequest -Uri $url -Method Post -Body $body -ContentType 'text/plain' -OutFile $part -UseBasicParsing | Out-Null
  $rows = Test-Backup $part
  Move-Item $part $final
  Write-Host ("OK: {0} rows saved to {1}" -f $rows, $final) -ForegroundColor Green
} catch {
  $msg = $_.Exception.Message
  if (Test-Path -LiteralPath $part) { Remove-Item -LiteralPath $part -Force -ErrorAction Continue }
  if ($_.Exception.Response) {
    $code = [int]$_.Exception.Response.StatusCode
    try { $msg = (New-Object IO.StreamReader $_.Exception.Response.GetResponseStream()).ReadToEnd() } catch {}
    if ($code -eq 403) { $msg += "`nThe key was rejected. Run again with -ForgetKey to enter it afresh." }
  }
  Write-Host "FAILED: $msg" -ForegroundColor Red
  exit 1
}

# keep only the newest $Keep backups
Get-ChildItem -LiteralPath $Folder -File -Filter 'mizan-backup-*.ndjson' |
  Where-Object { $_.Name -match '^mizan-backup-\d{4}-\d{2}-\d{2}_\d{2}-\d{2}(-\d{2}-\d{7})?\.ndjson$' } |
  Sort-Object Name -Descending | Select-Object -Skip $Keep | Remove-Item -Force
