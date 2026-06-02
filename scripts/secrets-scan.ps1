Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

if (Get-Command gitleaks -ErrorAction SilentlyContinue) {
  gitleaks detect --source . --verbose
  exit $LASTEXITCODE
}

Write-Host "SKIP gitleaks - install gitleaks for local secrets scanning."
Write-Host "pre-commit also includes detect-private-key and the gitleaks hook when installed."
