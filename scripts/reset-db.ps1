Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

$composeProject = "local-dev-orchestration-template"
$volumeName = "${composeProject}_postgres_data"

Write-Host "This will stop services and remove the local PostgreSQL volume:"
Write-Host "  $volumeName"
Write-Host ""
$confirmation = Read-Host "Type RESET-DB to continue"

if ($confirmation -ne "RESET-DB") {
  Write-Host "Database reset cancelled."
  exit 0
}

docker compose down
docker volume rm $volumeName
docker compose up -d db

Write-Host "Database volume reset complete."
