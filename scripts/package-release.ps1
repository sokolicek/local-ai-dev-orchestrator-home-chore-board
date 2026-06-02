[CmdletBinding()]
param(
  [string] $Name = "local-ai-dev-orchestrator-home-chore-board",
  [string] $Version = "2026-06-02"
)

$ErrorActionPreference = "Stop"

$root = Resolve-Path (Join-Path $PSScriptRoot "..")
$dist = Join-Path $root "dist"
$staging = Join-Path $dist "$Name-$Version"
$archive = Join-Path $dist "$Name-$Version.zip"

$excludedDirectories = @(
  ".git",
  "dist",
  "node_modules",
  ".next",
  "coverage",
  "tmp",
  "my-first-app-test"
)

$excludedFiles = @(
  ".env",
  "*.log",
  "*.tmp"
)

function Test-IsExcludedDirectory {
  param([System.IO.DirectoryInfo] $Directory)

  foreach ($excluded in $excludedDirectories) {
    if ($Directory.Name -ieq $excluded) {
      return $true
    }
  }

  return $false
}

function Test-IsExcludedFile {
  param([System.IO.FileInfo] $File)

  foreach ($pattern in $excludedFiles) {
    if ($File.Name -like $pattern) {
      return $true
    }
  }

  return $false
}

if (Test-Path $staging) {
  Remove-Item -LiteralPath $staging -Recurse -Force
}

if (Test-Path $archive) {
  Remove-Item -LiteralPath $archive -Force
}

New-Item -ItemType Directory -Path $staging | Out-Null

$rootPath = (Resolve-Path $root).Path

Get-ChildItem -LiteralPath $rootPath -Force -Recurse | ForEach-Object {
  $item = $_

  if ($item.PSIsContainer -and (Test-IsExcludedDirectory $item)) {
    return
  }

  $relative = [System.IO.Path]::GetRelativePath($rootPath, $item.FullName)

  foreach ($excluded in $excludedDirectories) {
    $parts = $relative -split [regex]::Escape([System.IO.Path]::DirectorySeparatorChar)
    if ($relative -ieq $excluded -or $relative.StartsWith("$excluded\") -or $parts -contains $excluded) {
      return
    }
  }

  $target = Join-Path $staging $relative

  if ($item.PSIsContainer) {
    New-Item -ItemType Directory -Path $target -Force | Out-Null
    return
  }

  if (Test-IsExcludedFile $item) {
    return
  }

  $targetDirectory = Split-Path -Parent $target
  New-Item -ItemType Directory -Path $targetDirectory -Force | Out-Null
  Copy-Item -LiteralPath $item.FullName -Destination $target -Force
}

Compress-Archive -LiteralPath $staging -DestinationPath $archive -Force

Write-Host "Release package created:"
Write-Host $archive
