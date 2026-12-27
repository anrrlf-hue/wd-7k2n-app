# Isolated Windows smoke/benchmark: official release, no credentials, no production writes.
param(
  [string]$Version = 'v0.2.9',
  [string]$InstallDir = (Join-Path $env:RUNNER_TEMP 'obscura-windows-smoke'),
  [string]$ReportPath = (Join-Path $env:RUNNER_TEMP 'obscura-windows-report.json')
)
$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'
$report = [ordered]@{
  tested_utc = (Get-Date).ToUniversalTime().ToString('o')
  os = [System.Runtime.InteropServices.RuntimeInformation]::OSDescription
  release = $Version
  source = 'https://github.com/h4ckf0r0day/obscura'
  install = 'not_started'
  details = [ordered]@{}
}
function Save-Report {
  $report | ConvertTo-Json -Depth 7 | Set-Content -Path $ReportPath -Encoding UTF8
  Write-Host ('REPORT_JSON=' + ($report | ConvertTo-Json -Compress -Depth 7))
}
try {
  New-Item -ItemType Directory -Force -Path $InstallDir | Out-Null
  $zipFile = Join-Path $InstallDir 'obscura-official.zip'
  $download = "https://github.com/h4ckf0r0day/obscura/releases/download/$Version/obscura-x86_64-windows.zip"
  Write-Host "OFFICIAL_DOWNLOAD=$download"
  Invoke-WebRequest -Uri $download -OutFile $zipFile -MaximumRedirection 10
  $zipInfo = Get-Item $zipFile
  if ($zipInfo.Length -lt 100000) { throw "Too small for Windows archive: $($zipInfo.Length) bytes" }
  $report.details.zip_bytes = $zipInfo.Length
  $report.details.zip_sha256 = (Get-FileHash $zipFile -Algorithm SHA256).Hash
  $unzip = Join-Path $InstallDir 'files'
  Expand-Archive -LiteralPath $zipFile -DestinationPath $unzip -Force
  $exe = Get-ChildItem -LiteralPath $unzip -Filter obscura.exe -File -Recurse | Select-Object -First 1
  $worker = Get-ChildItem -LiteralPath $unzip -Filter obscura-worker.exe -File -Recurse | Select-Object -First 1
  if (-not $exe) { throw 'obscura.exe missing in official archive' }
  if (-not $worker) { throw 'obscura-worker.exe missing in official archive' }
  $report.install = 'extracted'
  $report.details.binary_sha256 = (Get-FileHash $exe.FullName -Algorithm SHA256).Hash
  $report.details.worker_sha256 = (Get-FileHash $worker.FullName -Algorithm SHA256).Hash
  $report.details.dll_count = @((Get-ChildItem $exe.DirectoryName -Filter '*.dll' -File)).Count
  Write-Host "OBSCURA_BINARY=$($exe.FullName)"
  $help = (& $exe.FullName --help 2>&1 | Out-String)
  if ($LASTEXITCODE -ne 0 -or $help -notmatch 'fetch') { throw 'CLI --help not functioning' }
  $report.install = 'cli_help_pass'
  $obscuraTimes = @()
  for ($i = 0; $i -lt 3; $i++) {
    $sw = [System.Diagnostics.Stopwatch]::StartNew()
    $res = (& $exe.FullName fetch 'https://example.com' --eval 'document.title' --quiet 2>&1 | Out-String)
    $exit = $LASTEXITCODE
    $sw.Stop()
    if ($exit -ne 0 -or $res -notmatch 'Example Domain') {
      throw "Obscura fetch failed: exit=$exit / output=$($res.Substring(0,[Math]::Min(600,$res.Length)))"
    }
    $obscuraTimes += [math]::Round($sw.Elapsed.TotalMilliseconds, 1)
  }
  $report.details.obscura_example_ms = $obscuraTimes
  $report.install = 'example_fetch_pass'
  try {
    $sw = [System.Diagnostics.Stopwatch]::StartNew()
    $site = (& $exe.FullName fetch 'https://undonsaju.com/celebrities' --eval 'document.title' --quiet 2>&1 | Out-String)
    $code = $LASTEXITCODE
    $sw.Stop()
    $report.details.undon_title = $site.Trim().Substring(0,[math]::Min(200,$site.Trim().Length))
    $report.details.undon_elapsed_ms = [math]::Round($sw.Elapsed.TotalMilliseconds,1)
    $report.details.undon_pass = $code -eq 0 -and $site -match '운|궁합|celebr'
  } catch {
    $report.details.undon_pass = $false
    $report.details.undon_error = $_.Exception.Message
  }
  $chromePaths = @(
    (Join-Path $env:ProgramFiles 'Google\Chrome\Application\chrome.exe'),
    (Join-Path ([Environment]::GetFolderPath('ProgramFilesX86')) 'Google\Chrome\Application\chrome.exe')
  )
  $chrome = $chromePaths | Where-Object { Test-Path $_ } | Select-Object -First 1
  if ($chrome) {
    $chromeTimes = @()
    for ($i = 0; $i -lt 3; $i++) {
      $sw = [System.Diagnostics.Stopwatch]::StartNew()
      $p = Start-Process -FilePath $chrome -ArgumentList @(
        '--headless=new','--disable-gpu','--no-first-run','--no-default-browser-check',
        '--disable-extensions','--dump-dom','https://example.com'
      ) -NoNewWindow -RedirectStandardOutput (Join-Path $InstallDir "chrome$i.html") -RedirectStandardError (Join-Path $InstallDir "chrome$i.err") -Wait -PassThru
      $sw.Stop()
      $html = Get-Content (Join-Path $InstallDir "chrome$i.html") -Raw -ErrorAction SilentlyContinue
      if ($p.ExitCode -ne 0 -or $html -notmatch 'Example Domain') { throw "Chrome baseline failed: exit=$($p.ExitCode)" }
      $chromeTimes += [math]::Round($sw.Elapsed.TotalMilliseconds,1)
    }
    $report.details.chrome_example_ms = $chromeTimes
    $report.details.chrome_available = $true
  } else { $report.details.chrome_available = $false }
  $report.install = 'passed'
  Save-Report
} catch {
  $report.install = 'failed'
  $report.details.error = $_.Exception.Message
  Save-Report
  throw
}
