Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

$required = @(
  @{ Name = "docker"; Command = "docker"; Hint = "Install Docker Desktop." },
  @{ Name = "docker compose"; Command = "docker"; Args = @("compose", "version"); Hint = "Install Docker Compose v2." },
  @{ Name = "make"; Command = "make"; Hint = "Install Make through Chocolatey, Scoop, Git Bash, or another package manager." }
)

$optional = @(
  @{ Name = "pre-commit"; Command = "pre-commit"; Hint = "Install with pipx or pip." },
  @{ Name = "act"; Command = "act"; Hint = "Install act to run GitHub Actions locally." },
  @{ Name = "gitleaks"; Command = "gitleaks"; Hint = "Install gitleaks for local secrets scans." },
  @{ Name = "trivy"; Command = "trivy"; Hint = "Install Trivy for local security scans." },
  @{ Name = "semgrep"; Command = "semgrep"; Hint = "Optional static analysis alternative." }
)

function Test-Tool {
  param(
    [Parameter(Mandatory = $true)] [hashtable] $Tool
  )

  if ($Tool.Name -eq "docker compose") {
    try {
      $previousErrorActionPreference = $ErrorActionPreference
      $ErrorActionPreference = "Continue"
      docker compose version *> $null
      $ErrorActionPreference = $previousErrorActionPreference
      return ($LASTEXITCODE -eq 0)
    } catch {
      $ErrorActionPreference = $previousErrorActionPreference
      return $false
    }
  }

  $cmd = Get-Command $Tool.Command -ErrorAction SilentlyContinue
  if (-not $cmd) {
    return $false
  }

  if ($Tool.ContainsKey("Args")) {
    try {
      $arguments = foreach ($arg in $Tool.Args) { [string] $arg }
      $previousErrorActionPreference = $ErrorActionPreference
      $ErrorActionPreference = "Continue"
      & $Tool.Command @arguments *> $null
      $ErrorActionPreference = $previousErrorActionPreference
      return ($LASTEXITCODE -eq 0)
    } catch {
      $ErrorActionPreference = $previousErrorActionPreference
      return $false
    }
  }

  return $true
}

$missingRequired = @()

Write-Host "Checking required tools..."
foreach ($tool in $required) {
  if (Test-Tool -Tool $tool) {
    Write-Host "OK  $($tool.Name)"
  } else {
    Write-Host "NO  $($tool.Name) - $($tool.Hint)"
    $missingRequired += $tool.Name
  }
}

Write-Host ""
Write-Host "Checking optional tools..."
foreach ($tool in $optional) {
  if (Test-Tool -Tool $tool) {
    Write-Host "OK  $($tool.Name)"
  } else {
    Write-Host "SKIP $($tool.Name) - $($tool.Hint)"
  }
}

if ($missingRequired.Count -gt 0) {
  Write-Error "Missing required tools: $($missingRequired -join ', ')"
}

Write-Host ""
Write-Host "Environment check complete."
