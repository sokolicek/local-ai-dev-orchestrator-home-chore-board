[CmdletBinding()]
param(
  [string] $RepoName = "local-ai-dev-orchestrator-home-chore-board",
  [string] $Description = "Local Docker Compose based AI-assisted development orchestrator template with a PostgreSQL-backed Home Chore Board example app.",
  [switch] $Private
)

$ErrorActionPreference = "Stop"

$root = Resolve-Path (Join-Path $PSScriptRoot "..")
$rootPath = $root.Path

$toolPaths = @(
  "C:\Program Files\Git\cmd",
  "C:\Program Files\Git\bin",
  "C:\Program Files\GitHub CLI",
  "C:\ProgramData\chocolatey\bin"
)

foreach ($toolPath in $toolPaths) {
  if ((Test-Path $toolPath) -and ($env:Path -notlike "*$toolPath*")) {
    $env:Path = "$toolPath;$env:Path"
  }
}

function Assert-Command {
  param(
    [string] $Name,
    [string] $InstallHint
  )

  if (-not (Get-Command $Name -ErrorAction SilentlyContinue)) {
    throw "$Name is not available. $InstallHint"
  }
}

Assert-Command "git" "Install Git for Windows and open a new PowerShell."
Assert-Command "gh" "Install GitHub CLI with: choco install gh -y"

Write-Host "Checking GitHub authentication..."
gh auth status | Out-Host

Write-Host "Running publication checks..."
& (Join-Path $PSScriptRoot "prepare-publication.ps1")

Push-Location $rootPath
try {
  if (-not (Test-Path ".git")) {
    git init
  }

  $githubUser = gh api user --jq ".login"
  $currentGitName = git config user.name
  $currentGitEmail = git config user.email
  if (-not $currentGitName) {
    git config user.name $githubUser
  }
  if (-not $currentGitEmail) {
    git config user.email "$githubUser@users.noreply.github.com"
  }

  $gitInfo = Join-Path $rootPath ".git\info"
  $gitExclude = Join-Path $gitInfo "exclude"
  New-Item -ItemType Directory -Path $gitInfo -Force | Out-Null
  $excludeRules = @(
    ".env",
    "**/.env",
    "node_modules/",
    "**/node_modules/",
    "dist/",
    "my-first-app-test/",
    "*.log",
    "*.tmp"
  )
  Add-Content -Path $gitExclude -Value ""
  Add-Content -Path $gitExclude -Value "# Local-only publication excludes"
  foreach ($rule in $excludeRules) {
    Add-Content -Path $gitExclude -Value $rule
  }

  git add .
  git restore --staged .env my-first-app/.env my-first-app/node_modules dist my-first-app-test 2>$null
  git status --short

  git diff --cached --quiet
  $hasStagedChanges = $LASTEXITCODE -ne 0
  if ($hasStagedChanges) {
    git commit -m "Initial public release"
  } else {
    Write-Host "No staged changes to commit."
  }

  git branch -M main

  $visibility = if ($Private) { "--private" } else { "--public" }

  $remoteExists = $false
  git remote get-url origin *> $null
  if ($LASTEXITCODE -eq 0) {
    $remoteExists = $true
  }

  if (-not $remoteExists) {
    $owner = $githubUser
    $repoSlug = "$owner/$RepoName"
    gh repo view $repoSlug *> $null
    if ($LASTEXITCODE -eq 0) {
      git remote add origin "https://github.com/$repoSlug.git"
    } else {
      gh repo create $RepoName $visibility --description $Description --source . --remote origin
    }
  }

  git push -u origin main

  Write-Host "Repository backup is ready."
  git remote get-url origin
}
finally {
  Pop-Location
}
