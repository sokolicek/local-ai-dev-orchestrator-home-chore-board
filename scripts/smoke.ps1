Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

$appPort = if ($env:APP_PORT) { $env:APP_PORT } else { "3000" }
$healthUrl = "http://localhost:$appPort/health"

if (-not (Test-Path "./app/package.json")) {
  Write-Host "No ./app/package.json found. Smoke check skipped for template root."
  exit 0
}

Write-Host "Checking $healthUrl ..."

for ($i = 1; $i -le 30; $i++) {
  try {
    $response = Invoke-WebRequest -Uri $healthUrl -UseBasicParsing -TimeoutSec 2
    if ($response.StatusCode -ge 200 -and $response.StatusCode -lt 300) {
      Write-Host "Smoke check passed."
      exit 0
    }
  } catch {
    Start-Sleep -Seconds 2
  }
}

Write-Error "Smoke check failed. App did not respond at $healthUrl."
