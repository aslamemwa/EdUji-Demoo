# Menjalankan uji otomatis Stage 3 di Microsoft Edge headless melalui HTTP lokal dan mencetak hasilnya.
# Tidak mengubah file proyek. Memakai profil Edge sementara yang dihapus setelah selesai.
param([int]$Port = 8765, [int]$TimeoutSec = 90)
$ErrorActionPreference = "Stop"
$edge = "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
if (-not (Test-Path $edge)) { $edge = "C:\Program Files\Microsoft\Edge\Application\msedge.exe" }
$root = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path

$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add("http://localhost:$Port/")
$listener.Start()

$profile = Join-Path $env:TEMP ("edge-test-" + [guid]::NewGuid().ToString("N"))
$url = "http://localhost:$Port/tests/stage3-tests.html?port=$Port"
$proc = Start-Process $edge -ArgumentList @(
  "--headless=new",
  "--disable-gpu",
  "--no-first-run",
  "--no-default-browser-check",
  "--user-data-dir=`"$profile`"",
  "--window-size=1500,1000",
  $url
) -PassThru

$sw = [System.Diagnostics.Stopwatch]::StartNew()
$report = $null
$mimeMap = @{
  ".html" = "text/html; charset=utf-8"
  ".js"   = "application/javascript; charset=utf-8"
  ".css"  = "text/css; charset=utf-8"
  ".json" = "application/json; charset=utf-8"
  ".svg"  = "image/svg+xml"
  ".png"  = "image/png"
}

try {
  while ($sw.Elapsed.TotalSeconds -lt $TimeoutSec -and $null -eq $report) {
    $task = $listener.GetContextAsync()
    while (-not $task.Wait(200)) {
      if ($sw.Elapsed.TotalSeconds -ge $TimeoutSec) { break }
    }
    if (-not $task.IsCompleted) { break }
    $ctx = $task.Result
    $reqPath = $ctx.Request.Url.AbsolutePath
    if ($ctx.Request.HttpMethod -eq "POST" -and $reqPath -eq "/__report") {
      $reader = New-Object System.IO.StreamReader($ctx.Request.InputStream, [System.Text.Encoding]::UTF8)
      $report = $reader.ReadToEnd()
      $ctx.Response.StatusCode = 204
      $ctx.Response.Close()
      break
    }
    $rel = $reqPath.TrimStart('/') -replace '/', '\'
    $filePath = Join-Path $root $rel
    if (Test-Path $filePath -PathType Leaf) {
      $ext = [System.IO.Path]::GetExtension($filePath).ToLowerInvariant()
      $ctx.Response.ContentType = if ($mimeMap.ContainsKey($ext)) { $mimeMap[$ext] } else { "application/octet-stream" }
      $bytes = [System.IO.File]::ReadAllBytes($filePath)
      $ctx.Response.ContentLength64 = $bytes.Length
      $ctx.Response.StatusCode = 200
      $ctx.Response.OutputStream.Write($bytes, 0, $bytes.Length)
    } else {
      $ctx.Response.StatusCode = 404
    }
    $ctx.Response.Close()
  }
} finally {
  $listener.Stop()
  $listener.Close()
  Get-CimInstance Win32_Process -Filter "Name='msedge.exe'" -ErrorAction SilentlyContinue |
    Where-Object { $_.CommandLine -like "*$profile*" } |
    ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }
  Start-Sleep -Milliseconds 400
  Remove-Item $profile -Recurse -Force -ErrorAction SilentlyContinue
}

if ($null -ne $report) {
  $report
} else {
  "TIMEOUT: tidak ada hasil dalam $TimeoutSec detik."
}
