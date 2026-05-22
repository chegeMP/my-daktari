# Quick check before git add/commit — no secrets in tracked paths.
$ErrorActionPreference = "Stop"
$root = Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path)
Set-Location $root

$mustIgnore = @(".env", "frontend\.env")
$ok = $true

Write-Host "Checking gitignore coverage..."
foreach ($rel in $mustIgnore) {
  $full = Join-Path $root ($rel -replace '\\', [IO.Path]::DirectorySeparatorChar)
  if (-not (Test-Path $full)) {
    Write-Host "  skip (missing): $rel"
    continue
  }
  $out = git check-ignore -v $rel 2>$null
  if (-not $out) {
    Write-Host "  FAIL: $rel exists but is NOT ignored by .gitignore"
    $ok = $false
  } else {
    Write-Host "  OK: $rel -> $out"
  }
}

Write-Host "`nScanning tracked/staged files for env paths..."
$staged = @(git diff --cached --name-only 2>$null)
$tracked = @(git ls-files 2>$null)
$all = ($staged + $tracked) | Select-Object -Unique
$bad = $all | Where-Object {
  $_ -match '(^|/)\.env(\.|$)' -and $_ -notmatch '\.env\.example$'
}
if ($bad) {
  Write-Host "  FAIL: secret paths in index:"
  $bad | ForEach-Object { Write-Host "    $_" }
  $ok = $false
} else {
  Write-Host "  OK: no .env files staged or tracked"
}

if (-not $ok) {
  Write-Host "`nFix .gitignore or run: git rm --cached <file>" -ForegroundColor Red
  exit 1
}
Write-Host "`nSecrets safety check passed." -ForegroundColor Green
