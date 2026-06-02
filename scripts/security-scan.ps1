Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

$ran = $false

if (Get-Command trivy -ErrorAction SilentlyContinue) {
  $ran = $true
  trivy fs --severity CRITICAL,HIGH .
  if ($LASTEXITCODE -ne 0) {
    exit $LASTEXITCODE
  }
}

if (Get-Command semgrep -ErrorAction SilentlyContinue) {
  $ran = $true
  semgrep scan --config auto .
  if ($LASTEXITCODE -ne 0) {
    exit $LASTEXITCODE
  }
}

if (-not $ran) {
  Write-Host "SKIP security scan - install trivy or semgrep for local static/security analysis."
}
