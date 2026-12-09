# =====================================================================
#  מערכת חופשות - רכיב עזר מקומי (Vacation Manager local helper)
#
#  Started by "מערכת חופשות.cmd". Do not run directly.
#
#  What it does:
#   * Launch mode (default): finds or starts a hidden helper for this
#     folder and opens the app in its own Edge/Chrome window.
#   * Serve mode (-Serve): a tiny web server bound to 127.0.0.1 only.
#     It serves app\index.html and lets that page read/write ONLY the
#     data\, backups\ and clients\ folders next to the launcher.
#     Every API call must carry a per-user secret token.
#
#  Works with the built-in Windows PowerShell 5.1. No installation,
#  no admin rights, no network ports opened to other computers.
# =====================================================================
param(
  [string]$Launcher = '',
  [switch]$Serve
)

$ErrorActionPreference = 'Stop'
$AppDir      = $PSScriptRoot
$SelfPath    = $PSCommandPath
$RootDir     = [System.IO.Path]::GetFullPath((Split-Path -Parent $AppDir))
$StateDir    = Join-Path $env:LOCALAPPDATA 'VacationManager'
$IdleHours   = 10          # helper exits after this long with no window open
$Utf8NoBom   = New-Object System.Text.UTF8Encoding($false)
$Epoch       = New-Object DateTime(1970, 1, 1, 0, 0, 0, [DateTimeKind]::Utc)
$AllowedDirs = '^(data|backups|clients)$'
$AllowedFile = '^(data|backups|clients)/([A-Za-z0-9._-]{1,150})$'
$SafeName    = '^[A-Za-z0-9._-]{1,150}$'
$LockMaxSeconds  = 20      # a save never takes this long; older locks are released
$script:LockFs    = $null  # exclusive OS lock on data\vacation-manager-oslock-v1.lck
$script:LockOwner = ''
$script:LockAt    = Get-Date

# ---------------------------------------------------------------- helpers
function Get-StatePath([int]$port) { return (Join-Path $StateDir ("server-" + $port + ".json")) }

function Read-State([int]$port) {
  $f = Get-StatePath $port
  if (-not (Test-Path -LiteralPath $f)) { return $null }
  try { return ([System.IO.File]::ReadAllText($f, $Utf8NoBom) | ConvertFrom-Json) } catch { return $null }
}

function Get-BasePort([string]$text) {
  $h = 7
  foreach ($ch in $text.ToLowerInvariant().ToCharArray()) { $h = (($h * 31) + [int]$ch) % 1000003 }
  return (41000 + ($h % 6000))
}

function New-Token {
  $bytes = New-Object byte[] 24
  $rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
  $rng.GetBytes($bytes)
  return (($bytes | ForEach-Object { $_.ToString('x2') }) -join '')
}

function Get-Token([int]$basePort) {
  # The token is kept per user + folder, so windows that are already open
  # reconnect by themselves if the helper is ever restarted.
  $f = Join-Path $StateDir ("token-" + $basePort + ".txt")
  try {
    if (Test-Path -LiteralPath $f) {
      $t = ([System.IO.File]::ReadAllText($f, $Utf8NoBom)).Trim()
      if ($t -match '^[0-9a-f]{32,64}$') { return $t }
    }
  } catch {}
  $t = New-Token
  [System.IO.File]::WriteAllText($f, $t, $Utf8NoBom)
  return $t
}

function Test-PortFree([int]$port) {
  $l = $null
  try {
    $l = New-Object System.Net.Sockets.TcpListener([System.Net.IPAddress]::Loopback, $port)
    $l.Start()
    return $true
  } catch { return $false }
  finally { if ($l) { try { $l.Stop() } catch {} } }
}

function Test-Helper([int]$port, [string]$token) {
  # Asks the program on this port who it is. True only if it is our helper, for this folder, with this key.
  $c = New-Object System.Net.Sockets.TcpClient
  try {
    $ar = $c.BeginConnect('127.0.0.1', $port, $null, $null)
    if (-not $ar.AsyncWaitHandle.WaitOne(800)) { return $false }
    $c.EndConnect($ar)
    $c.ReceiveTimeout = 3000
    $c.SendTimeout = 3000
    $ns = $c.GetStream()
    $q = 'GET /api/info HTTP/1.1' + "`r`n" + 'Host: 127.0.0.1:' + $port + "`r`n" + 'X-VM-Token: ' + $token + "`r`nConnection: close`r`n`r`n"
    $qb = [System.Text.Encoding]::ASCII.GetBytes($q)
    $ns.Write($qb, 0, $qb.Length)
    $ms = New-Object System.IO.MemoryStream
    $buf = New-Object byte[] 8192
    while ($ms.Length -lt 65536) {
      $n = $ns.Read($buf, 0, $buf.Length)
      if ($n -le 0) { break }
      $ms.Write($buf, 0, $n)
    }
    $text = $Utf8NoBom.GetString($ms.ToArray())
    if (-not $text.StartsWith('HTTP/1.1 200')) { return $false }
    $ix = $text.IndexOf("`r`n`r`n")
    if ($ix -lt 0) { return $false }
    $info = $text.Substring($ix + 4) | ConvertFrom-Json
    return (([string]$info.root) -ieq $RootDir)
  } catch { return $false }
  finally { try { $c.Close() } catch {} }
}

function Test-ProcessAlive($procId) {
  try { [void](Get-Process -Id ([int]$procId) -ErrorAction Stop); return $true } catch { return $false }
}

function Open-AppWindow([string]$url) {
  foreach ($exe in @('msedge.exe', 'chrome.exe')) {
    try { Start-Process -FilePath $exe -ArgumentList @("--app=$url") -ErrorAction Stop; return } catch {}
  }
  Start-Process $url
}

function New-DesktopShortcut([string]$cmdPath, [int]$basePort) {
  # Creates the desktop icon once per user + folder (not again if the user deletes it).
  try {
    if (-not $cmdPath -or -not (Test-Path -LiteralPath $cmdPath)) { return }
    $marker = Join-Path $StateDir ("shortcut-" + $basePort + ".done")
    if (Test-Path -LiteralPath $marker) { return }
    $desk = [Environment]::GetFolderPath('Desktop')
    if (-not $desk) { return }
    $ws = New-Object -ComObject WScript.Shell
    $baseName = 'מערכת חופשות'
    $lnkPath = Join-Path $desk ($baseName + '.lnk')
    if (Test-Path -LiteralPath $lnkPath) {
      $old = $ws.CreateShortcut($lnkPath)
      if ($old.TargetPath -ieq $cmdPath) { [System.IO.File]::WriteAllText($marker, 'ok'); return }
      $lnkPath = Join-Path $desk ($baseName + ' - ' + (Split-Path -Leaf $RootDir) + '.lnk')
    }
    $lnk = $ws.CreateShortcut($lnkPath)
    $lnk.TargetPath = $cmdPath
    $lnk.WorkingDirectory = $RootDir
    $lnk.WindowStyle = 7
    $lnk.Description = 'מערכת ניהול חופשות'
    $ico = Join-Path $AppDir 'icon.ico'
    if (Test-Path -LiteralPath $ico) { $lnk.IconLocation = $ico + ',0' }
    $lnk.Save()
    [System.IO.File]::WriteAllText($marker, 'ok')
  } catch {}
}

function ConvertTo-JsonString([string]$s) {
  $sb = New-Object System.Text.StringBuilder
  [void]$sb.Append('"')
  foreach ($ch in $s.ToCharArray()) {
    $c = [int]$ch
    if ($c -eq 34) { [void]$sb.Append('\"') }
    elseif ($c -eq 92) { [void]$sb.Append('\\') }
    elseif ($c -lt 32) { [void]$sb.Append(('\u{0:x4}' -f $c)) }
    else { [void]$sb.Append($ch) }
  }
  [void]$sb.Append('"')
  return $sb.ToString()
}

# ---------------------------------------------------------------- launch mode
function Invoke-Launch {
  [void][System.IO.Directory]::CreateDirectory($StateDir)
  $basePort = Get-BasePort ($RootDir + '|' + $env:USERNAME)
  $token = Get-Token $basePort

  # 1) A helper for this folder is already running -> just open a window.
  foreach ($sf in @(Get-ChildItem -LiteralPath $StateDir -Filter 'server-*.json' -ErrorAction SilentlyContinue)) {
    if ($sf.Name -notmatch '^server-(\d+)\.json$') { continue }
    $p = [int]$Matches[1]
    $st = Read-State $p
    if ($st -and ([string]$st.root) -ieq $RootDir -and (Test-ProcessAlive $st.pid) -and (Test-Helper $p ([string]$st.token))) {
      Open-AppWindow ('http://127.0.0.1:' + $p + '/#k=' + $st.token)
      New-DesktopShortcut $Launcher $basePort
      return 0
    }
  }

  # Pick a free port: the same one every time when possible (so the browser
  # remembers the last user name), otherwise a few fixed alternatives.
  $candidates = New-Object System.Collections.Generic.List[int]
  for ($i = 0; $i -lt 10; $i++) { $candidates.Add($basePort + $i) }
  for ($j = 1; $j -le 40; $j++) { $candidates.Add(41000 + ((($basePort - 41000) + 149 * $j) % 6000)) }
  $free = 0
  foreach ($p in $candidates) { if (Test-PortFree $p) { $free = $p; break } }
  if ($free -eq 0) { return 1 }

  # 2) Start a new hidden helper and wait until it is listening.
  $env:VM_PORT = [string]$free
  $env:VM_TOKEN = $token
  $exe = (Get-Process -Id $PID).Path
  $argLine = '-NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File "' + $SelfPath + '" -Serve'
  $proc = Start-Process -FilePath $exe -ArgumentList $argLine -WindowStyle Hidden -PassThru
  $deadline = (Get-Date).AddSeconds(25)
  while ((Get-Date) -lt $deadline) {
    Start-Sleep -Milliseconds 150
    if ($proc.HasExited) { return 1 }
    $st = Read-State $free
    if ($st -and [int]$st.pid -eq $proc.Id -and (Test-Helper $free $token)) {
      Open-AppWindow ('http://127.0.0.1:' + $free + '/#k=' + $token)
      New-DesktopShortcut $Launcher $basePort
      return 0
    }
  }
  try { if (-not $proc.HasExited) { $proc.Kill() } } catch {}
  return 1
}

# ---------------------------------------------------------------- serve mode
function Send-Response($ns, [int]$code, [string]$ctype, [byte[]]$body) {
  $reason = 'OK'
  switch ($code) { 400 { $reason = 'Bad Request' } 403 { $reason = 'Forbidden' } 404 { $reason = 'Not Found' }
                   405 { $reason = 'Method Not Allowed' } 413 { $reason = 'Payload Too Large' } 500 { $reason = 'Internal Server Error' } }
  if ($null -eq $body) { $body = New-Object byte[] 0 }
  $head = 'HTTP/1.1 ' + $code + ' ' + $reason + "`r`n" +
          'Content-Type: ' + $ctype + "`r`n" +
          'Content-Length: ' + $body.Length + "`r`n" +
          "Cache-Control: no-store`r`nX-Content-Type-Options: nosniff`r`nX-Frame-Options: DENY`r`nReferrer-Policy: no-referrer`r`nConnection: close`r`n`r`n"
  $hb = [System.Text.Encoding]::ASCII.GetBytes($head)
  $ns.Write($hb, 0, $hb.Length)
  if ($body.Length -gt 0) { $ns.Write($body, 0, $body.Length) }
  $ns.Flush()
}

function Send-Json($ns, [int]$code, [string]$json) {
  Send-Response $ns $code 'application/json; charset=utf-8' ($Utf8NoBom.GetBytes($json))
}

function Send-Error($ns, [int]$code, [string]$kind, [string]$message) {
  Send-Json $ns $code ('{"error":' + (ConvertTo-JsonString $kind) + ',"message":' + (ConvertTo-JsonString $message) + '}')
}

function Get-QueryValue([string]$query, [string]$name) {
  foreach ($pair in $query.Split('&')) {
    $ix = $pair.IndexOf('=')
    if ($ix -gt 0 -and $pair.Substring(0, $ix) -eq $name) {
      return [System.Uri]::UnescapeDataString($pair.Substring($ix + 1))
    }
  }
  return ''
}

function Resolve-DataFile([string]$rel) {
  if ($rel -notmatch $AllowedFile) { return $null }
  $dir = $Matches[1]; $name = $Matches[2]
  if ($name -match '^\.+$') { return $null }
  return [System.IO.Path]::Combine($RootDir, $dir.ToLowerInvariant(), $name)
}

function Resolve-DataDir([string]$rel) {
  if ($rel -notmatch $AllowedDirs) { return $null }
  return [System.IO.Path]::Combine($RootDir, $rel.ToLowerInvariant())
}

function Get-StatJson([string]$path) {
  # Opening the file first makes Windows refresh its cached size/date for network shares.
  $fs = [System.IO.File]::Open($path, [System.IO.FileMode]::Open, [System.IO.FileAccess]::Read,
        ([System.IO.FileShare]::ReadWrite -bor [System.IO.FileShare]::Delete))
  try { $len = $fs.Length } finally { $fs.Dispose() }
  $fi = New-Object System.IO.FileInfo($path)
  $fi.Refresh()
  $mt = [long][Math]::Floor(($fi.LastWriteTimeUtc - $Epoch).TotalMilliseconds)
  return ('{"mtime":' + $mt + ',"size":' + $len + '}')
}

function Read-AllBytesShared([string]$path) {
  $fs = [System.IO.File]::Open($path, [System.IO.FileMode]::Open, [System.IO.FileAccess]::Read,
        ([System.IO.FileShare]::ReadWrite -bor [System.IO.FileShare]::Delete))
  try {
    $len = [int]$fs.Length
    $buf = New-Object byte[] $len
    $off = 0
    while ($off -lt $len) {
      $n = $fs.Read($buf, $off, $len - $off)
      if ($n -le 0) { break }
      $off += $n
    }
    if ($off -lt $len) { throw (New-Object System.IO.IOException('file changed while reading')) }
    return ,$buf
  } finally { $fs.Dispose() }
}

function Write-AtomicFile([string]$path, [byte[]]$bytes) {
  $dir = Split-Path -Parent $path
  [void][System.IO.Directory]::CreateDirectory($dir)
  $tmp = $path + '.' + [Guid]::NewGuid().ToString('N').Substring(0, 10) + '.tmp'
  [System.IO.File]::WriteAllBytes($tmp, $bytes)
  try {
    if ([System.IO.File]::Exists($path)) {
      try { [System.IO.File]::Replace($tmp, $path, $null) }
      catch { [System.IO.File]::Copy($tmp, $path, $true) }
    } else {
      [System.IO.File]::Move($tmp, $path)
    }
  } finally {
    if ([System.IO.File]::Exists($tmp)) { try { [System.IO.File]::Delete($tmp) } catch {} }
  }
}

function Invoke-WithRetry([scriptblock]$action) {
  # Network shares can briefly report "file in use" while another computer saves.
  for ($i = 0; $i -lt 8; $i++) {
    try { return ,(& $action) }   # the comma keeps byte arrays in one piece
    catch [System.IO.FileNotFoundException] { throw }
    catch [System.IO.DirectoryNotFoundException] { throw }
    catch [System.UnauthorizedAccessException] { throw }
    catch [System.IO.IOException] { if ($i -ge 7) { throw }; Start-Sleep -Milliseconds (60 + 40 * $i) }
  }
}

function Close-OsLock {
  if ($script:LockFs) { try { $script:LockFs.Dispose() } catch {} }
  $script:LockFs = $null
  $script:LockOwner = ''
}

function Invoke-Api($ns, [string]$method, [string]$route, [string]$query, [byte[]]$body, [int]$port) {
  $rel = Get-QueryValue $query 'path'
  switch ($route) {
    '/api/info' {
      Send-Json $ns 200 ('{"ok":true,"version":1,"name":' + (ConvertTo-JsonString (Split-Path -Leaf $RootDir)) +
                         ',"root":' + (ConvertTo-JsonString $RootDir) + ',"port":' + $port + '}')
      return
    }
    '/api/stat' {
      $p = Resolve-DataFile $rel
      if (-not $p) { Send-Error $ns 400 'BadPath' 'path not allowed'; return }
      if (-not [System.IO.File]::Exists($p)) { Send-Error $ns 404 'NotFoundError' 'not found'; return }
      $json = Invoke-WithRetry { Get-StatJson $p }
      Send-Json $ns 200 $json
      return
    }
    '/api/read' {
      $p = Resolve-DataFile $rel
      if (-not $p) { Send-Error $ns 400 'BadPath' 'path not allowed'; return }
      if (-not [System.IO.File]::Exists($p)) { Send-Error $ns 404 'NotFoundError' 'not found'; return }
      $bytes = Invoke-WithRetry { ,(Read-AllBytesShared $p) }
      Send-Response $ns 200 'text/plain; charset=utf-8' $bytes
      return
    }
    '/api/write' {
      if ($method -ne 'PUT') { Send-Error $ns 405 'Method' 'PUT required'; return }
      $p = Resolve-DataFile $rel
      if (-not $p) { Send-Error $ns 400 'BadPath' 'path not allowed'; return }
      Invoke-WithRetry { Write-AtomicFile $p $body } | Out-Null
      $json = Invoke-WithRetry { Get-StatJson $p }
      Send-Json $ns 200 $json
      return
    }
    '/api/delete' {
      if ($method -ne 'DELETE') { Send-Error $ns 405 'Method' 'DELETE required'; return }
      $p = Resolve-DataFile $rel
      if (-not $p) { Send-Error $ns 400 'BadPath' 'path not allowed'; return }
      if (-not [System.IO.File]::Exists($p)) { Send-Error $ns 404 'NotFoundError' 'not found'; return }
      Invoke-WithRetry { [System.IO.File]::Delete($p) } | Out-Null
      Send-Json $ns 200 '{"ok":true}'
      return
    }
    '/api/mkdir' {
      if ($method -ne 'POST') { Send-Error $ns 405 'Method' 'POST required'; return }
      $d = Resolve-DataDir $rel
      if (-not $d) { Send-Error $ns 400 'BadPath' 'path not allowed'; return }
      [void][System.IO.Directory]::CreateDirectory($d)
      Send-Json $ns 200 '{"ok":true}'
      return
    }
    '/api/lock' {
      # Save lock that two computers can never hold at the same time: the file is opened
      # with FileShare.None, which the Windows file server enforces between computers.
      if ($method -ne 'POST') { Send-Error $ns 405 'Method' 'POST required'; return }
      $owner = Get-QueryValue $query 'owner'
      if ($owner -notmatch '^[A-Za-z0-9-]{8,80}$') { Send-Error $ns 400 'BadOwner' 'bad owner'; return }
      if ($script:LockFs) {
        if ($script:LockOwner -eq $owner) { $script:LockAt = Get-Date; Send-Json $ns 200 '{"ok":true}'; return }
        if (((Get-Date) - $script:LockAt).TotalSeconds -lt $LockMaxSeconds) { Send-Error $ns 409 'Busy' 'another window is saving'; return }
        Close-OsLock
      }
      $d = Resolve-DataDir 'data'
      [void][System.IO.Directory]::CreateDirectory($d)
      $lockPath = [System.IO.Path]::Combine($d, 'vacation-manager-oslock-v1.lck')
      try {
        $script:LockFs = [System.IO.File]::Open($lockPath, [System.IO.FileMode]::OpenOrCreate,
                         [System.IO.FileAccess]::ReadWrite, [System.IO.FileShare]::None)
      } catch [System.IO.IOException] {
        Send-Error $ns 409 'Busy' 'another computer is saving'
        return
      }
      $script:LockOwner = $owner
      $script:LockAt = Get-Date
      Send-Json $ns 200 '{"ok":true}'
      return
    }
    '/api/unlock' {
      if ($method -ne 'POST') { Send-Error $ns 405 'Method' 'POST required'; return }
      $owner = Get-QueryValue $query 'owner'
      if ($script:LockFs -and $script:LockOwner -eq $owner) { Close-OsLock }
      Send-Json $ns 200 '{"ok":true}'
      return
    }
    '/api/list' {
      $d = Resolve-DataDir $rel
      if (-not $d) { Send-Error $ns 400 'BadPath' 'path not allowed'; return }
      if (-not [System.IO.Directory]::Exists($d)) { Send-Json $ns 200 '[]'; return }
      $items = New-Object System.Collections.Generic.List[string]
      $di = New-Object System.IO.DirectoryInfo($d)
      foreach ($f in $di.GetFiles()) {
        if ($f.Name -notmatch $SafeName) { continue }
        $mt = [long][Math]::Floor(($f.LastWriteTimeUtc - $Epoch).TotalMilliseconds)
        $items.Add('{"name":"' + $f.Name + '","kind":"file","mtime":' + $mt + ',"size":' + $f.Length + '}')
      }
      Send-Json $ns 200 ('[' + ($items -join ',') + ']')
      return
    }
  }
  Send-Error $ns 404 'NoRoute' 'unknown api'
}

function Invoke-Client($client, [int]$port, [string]$token) {
  $client.ReceiveTimeout = 15000
  $client.SendTimeout = 15000
  $ns = $client.GetStream()
  $latin = [System.Text.Encoding]::GetEncoding(28591)

  # --- read the request head
  $buf = New-Object byte[] 65536
  $ms = New-Object System.IO.MemoryStream
  $headEnd = -1
  while ($headEnd -lt 0) {
    $n = $ns.Read($buf, 0, $buf.Length)
    if ($n -le 0) { return }
    $ms.Write($buf, 0, $n)
    $headEnd = $latin.GetString($ms.GetBuffer(), 0, [int]$ms.Length).IndexOf("`r`n`r`n")
    if ($headEnd -lt 0 -and $ms.Length -gt 65536) { Send-Error $ns 400 'Head' 'request head too large'; return }
  }
  $all = $ms.ToArray()
  $lines = $latin.GetString($all, 0, $headEnd).Split(@("`r`n"), [System.StringSplitOptions]::None)
  $first = $lines[0].Split(' ')
  if ($first.Count -lt 3) { Send-Error $ns 400 'Request' 'bad request line'; return }
  $method = $first[0].ToUpperInvariant()
  $target = $first[1]
  $h = @{}
  for ($i = 1; $i -lt $lines.Count; $i++) {
    $ix = $lines[$i].IndexOf(':')
    if ($ix -gt 0) { $h[$lines[$i].Substring(0, $ix).Trim().ToLowerInvariant()] = $lines[$i].Substring($ix + 1).Trim() }
  }

  # --- read the body (if any)
  [long]$len = 0
  if ($h.ContainsKey('content-length')) { $len = [long]$h['content-length'] }
  if ($len -lt 0 -or $len -gt 60MB) { Send-Error $ns 413 'Size' 'body too large'; return }
  $body = New-Object byte[] ([int]$len)
  $bodyStart = $headEnd + 4
  [long]$have = [Math]::Min([long]($all.Length - $bodyStart), $len)
  if ($have -gt 0) { [System.Array]::Copy($all, $bodyStart, $body, 0, [int]$have) }
  while ($have -lt $len) {
    $n = $ns.Read($body, [int]$have, [int]($len - $have))
    if ($n -le 0) { return }
    $have += $n
  }

  # --- security: only this computer, only our own page
  $hostHeader = [string]$h['host']
  if ($hostHeader -ne ('127.0.0.1:' + $port) -and $hostHeader -ne ('localhost:' + $port)) { Send-Error $ns 403 'Host' 'bad host'; return }
  $site = [string]$h['sec-fetch-site']
  if ($site -and $site -ne 'same-origin' -and $site -ne 'none') { Send-Error $ns 403 'Site' 'cross-site request blocked'; return }

  $route = $target; $query = ''
  $qi = $target.IndexOf('?')
  if ($qi -ge 0) { $route = $target.Substring(0, $qi); $query = $target.Substring($qi + 1) }

  if ($method -eq 'GET' -and ($route -eq '/' -or $route -eq '/index.html')) {
    $page = Join-Path $AppDir 'index.html'
    $bytes = Invoke-WithRetry { ,(Read-AllBytesShared $page) }
    Send-Response $ns 200 'text/html; charset=utf-8' $bytes
    return
  }
  if ($method -eq 'GET' -and $route -eq '/favicon.ico') {
    $ico = Join-Path $AppDir 'icon.ico'
    if ([System.IO.File]::Exists($ico)) { Send-Response $ns 200 'image/x-icon' ([System.IO.File]::ReadAllBytes($ico)) }
    else { Send-Error $ns 404 'NotFoundError' 'no icon' }
    return
  }
  if (-not $route.StartsWith('/api/')) { Send-Error $ns 404 'NoRoute' 'not found'; return }
  if ([string]$h['x-vm-token'] -ne $token) { Send-Error $ns 403 'Token' 'missing or wrong token'; return }

  try {
    Invoke-Api $ns $method $route $query $body $port
  } catch [System.UnauthorizedAccessException] {
    Send-Error $ns 500 'NoPermission' $_.Exception.Message
  } catch [System.IO.FileNotFoundException] {
    Send-Error $ns 404 'NotFoundError' 'not found'
  } catch {
    Send-Error $ns 500 'IOError' $_.Exception.Message
  }
}

function Invoke-Serve {
  $port = [int]$env:VM_PORT
  $token = [string]$env:VM_TOKEN
  if ($port -le 0 -or $token.Length -lt 32) { exit 2 }
  [void][System.IO.Directory]::CreateDirectory($StateDir)

  $listener = New-Object System.Net.Sockets.TcpListener([System.Net.IPAddress]::Loopback, $port)
  $listener.Start()
  $statePath = Get-StatePath $port
  $state = '{"port":' + $port + ',"pid":' + $PID + ',"token":"' + $token + '","root":' + (ConvertTo-JsonString $RootDir) + '}'
  [System.IO.File]::WriteAllText($statePath, $state, $Utf8NoBom)

  # Browsers open spare connections in advance and may leave them idle.
  # Only connections that actually have data waiting are handled, so an idle
  # connection never blocks the others.
  $waiting = New-Object System.Collections.ArrayList
  $last = Get-Date
  try {
    while ($true) {
      $busy = $false
      while ($listener.Pending()) {
        [void]$waiting.Add(@{ c = $listener.AcceptTcpClient(); t = Get-Date })
        $busy = $true
      }
      foreach ($w in @($waiting)) {
        $c = $w.c
        $ready = $true
        try { $ready = $c.Client.Poll(0, [System.Net.Sockets.SelectMode]::SelectRead) } catch {}
        if ($ready) {
          $waiting.Remove($w)
          try { Invoke-Client $c $port $token } catch {} finally { try { $c.Close() } catch {} }
          $last = Get-Date
          $busy = $true
        } elseif (((Get-Date) - $w.t).TotalSeconds -gt 90) {
          $waiting.Remove($w)
          try { $c.Close() } catch {}
        }
      }
      if ($script:LockFs -and ((Get-Date) - $script:LockAt).TotalSeconds -gt $LockMaxSeconds) { Close-OsLock }
      if (-not $busy) {
        Start-Sleep -Milliseconds 10
        if (((Get-Date) - $last).TotalHours -ge $IdleHours) { break }
      }
    }
  } finally {
    Close-OsLock
    try { $listener.Stop() } catch {}
    try { $st = Read-State $port; if ($st -and [int]$st.pid -eq $PID) { [System.IO.File]::Delete($statePath) } } catch {}
  }
}

# ---------------------------------------------------------------- main
if ($Serve) {
  Invoke-Serve
  exit 0
}
try { $code = [int](Invoke-Launch | Select-Object -Last 1) } catch { $code = 1 }
exit $code
