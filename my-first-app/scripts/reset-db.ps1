Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

$composeProject = "web-postgres-app"
$volumeName = "${composeProject}_postgres_data"

Write-Host "This will remove the local PostgreSQL volume:"
Write-Host "  $volumeName"
$confirmation = Read-Host "Type RESET-DB to continue"

if ($confirmation -ne "RESET-DB") {
  Write-Host "Database reset cancelled."
  exit 0
}

docker compose down
docker volume rm $volumeName
docker compose up -d db

Write-Host "Database reset complete. Run 'make migrate' next."
