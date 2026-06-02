param(
  [Parameter(Mandatory = $true)] [ValidateSet("web-app", "web-postgres-app")] [string] $Template,
  [Parameter(Mandatory = $true)] [string] $Name,
  [string] $Destination = "."
)

Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

$source = Join-Path "templates" $Template
$target = Join-Path $Destination $Name

if (-not (Test-Path $source)) {
  Write-Error "Template not found: $source"
}

if (Test-Path $target) {
  Write-Error "Target already exists: $target"
}

New-Item -ItemType Directory -Force -Path $target | Out-Null
Copy-Item -Path (Join-Path $source "*") -Destination $target -Recurse -Force

Write-Host "Created project '$Name' from template '$Template'."
Write-Host "Next steps:"
Write-Host "  cd $target"
Write-Host "  copy .env.example .env"
Write-Host "  make up"
