[CmdletBinding()]
param()

$ErrorActionPreference = "Stop"

$root = Resolve-Path (Join-Path $PSScriptRoot "..")
$rootPath = $root.Path
$failed = $false

$requiredFiles = @(
  "README.md",
  "LICENSE",
  "AGENTS.md",
  "CONTRIBUTING.md",
  "SECURITY.md",
  "docs\INSTALL.md",
  "docs\USAGE.md",
  "docs\PUBLICATION-GITHUB.md",
  "docs\PUBLICATION-CHECKLIST.md",
  "my-first-app\README.md",
  "my-first-app\.env.example",
  "my-first-app\compose.yaml",
  "my-first-app\Makefile"
)

$forbiddenPublishPaths = @(
  ".env",
  "my-first-app\.env",
  "my-first-app\node_modules",
  "dist",
  "my-first-app-test"
)

function Write-Check {
  param(
    [bool] $Ok,
    [string] $Message
  )

  if ($Ok) {
    Write-Host "OK  $Message"
    return
  }

  Write-Host "NO  $Message"
  $script:failed = $true
}

Write-Host "Checking required public files..."
foreach ($file in $requiredFiles) {
  Write-Check (Test-Path (Join-Path $rootPath $file)) $file
}

Write-Host ""
Write-Host "Checking common local-only paths..."
foreach ($path in $forbiddenPublishPaths) {
  $exists = Test-Path (Join-Path $rootPath $path)
  if ($exists) {
    Write-Host "WARN local-only path exists and must stay out of Git/package: $path"
  } else {
    Write-Host "OK  not present: $path"
  }
}

Write-Host ""
Write-Host "Scanning file names for likely secrets..."
$secretNamePatterns = @(
  "*.pem",
  "*.key",
  "*secret*",
  "*password*",
  "*token*"
)

$allowedSecretNameMatches = @(
  "scripts\secrets-scan.ps1"
)

$matches = @()
foreach ($pattern in $secretNamePatterns) {
  $matches += Get-ChildItem -LiteralPath $rootPath -Recurse -Force -File -Filter $pattern |
    Where-Object {
      $relative = [System.IO.Path]::GetRelativePath($rootPath, $_.FullName)
      $_.FullName -notlike "*\node_modules\*" -and
      $_.FullName -notlike "*\dist\*" -and
      $_.FullName -notlike "*\.git\*" -and
      $allowedSecretNameMatches -notcontains $relative
    }
}

Write-Check ($matches.Count -eq 0) "no suspicious secret-like file names"

if ($matches.Count -gt 0) {
  $matches | ForEach-Object {
    Write-Host "    $([System.IO.Path]::GetRelativePath($rootPath, $_.FullName))"
  }
}

if ($failed) {
  throw "Publication preparation checks failed."
}

Write-Host ""
Write-Host "Publication preparation checks passed."
