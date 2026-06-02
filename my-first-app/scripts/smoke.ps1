Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

$port = if ($env:APP_PORT) { $env:APP_PORT } else { "3000" }
$url = "http://localhost:$port/health"

for ($i = 1; $i -le 30; $i++) {
  try {
    $response = Invoke-WebRequest -Uri $url -UseBasicParsing -TimeoutSec 2
    if ($response.StatusCode -ge 200 -and $response.StatusCode -lt 300) {
      Write-Host "Smoke check passed."
      exit 0
    }
  } catch {
    Start-Sleep -Seconds 2
  }
}

Write-Error "Smoke check failed at $url."
