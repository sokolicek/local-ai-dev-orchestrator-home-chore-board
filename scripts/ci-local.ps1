Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

function Invoke-Step {
  param(
    [Parameter(Mandatory = $true)] [string] $Name,
    [Parameter(Mandatory = $true)] [scriptblock] $Command
  )

  Write-Host ""
  Write-Host "== $Name =="
  & $Command
}

Invoke-Step "Environment check" { ./scripts/check-env.ps1 }
Invoke-Step "Compose config" { docker compose config | Out-Null }
Invoke-Step "Lint" { make lint }
Invoke-Step "Test" { make test }
Invoke-Step "Smoke" { make smoke }
Invoke-Step "Secrets scan" { ./scripts/secrets-scan.ps1 }
Invoke-Step "Security scan" { ./scripts/security-scan.ps1 }

if (Get-Command act -ErrorAction SilentlyContinue) {
  Invoke-Step "GitHub Actions via act" { act -W .github/workflows/ci.yml }
} else {
  Write-Host ""
  Write-Host "SKIP act - install act to run GitHub Actions locally."
}

Write-Host ""
Write-Host "Local CI completed."
