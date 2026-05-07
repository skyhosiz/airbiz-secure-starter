# RTE: Verifies that the current git state is safe for local validation or an allow-listed commit.
# Boundary: read-only git checks; this script must not stage, restore, delete, commit, push, or print secrets.
param(
  [switch] $ForCommit,
  [string[]] $AllowFiles = @()
)

$ErrorActionPreference = "Stop"

function Get-RepoRoot {
  $root = (& git rev-parse --show-toplevel 2>$null)
  if ($LASTEXITCODE -eq 0 -and -not [string]::IsNullOrWhiteSpace($root)) {
    return $root.Trim()
  }

  return (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
}

function Normalize-RepoPath {
  param([string] $Path)
  return $Path.Replace("\", "/").Trim()
}

function Test-AllowMatch {
  param(
    [string] $Path,
    [string[]] $AllowList
  )

  $normalizedPath = Normalize-RepoPath $Path
  foreach ($allowed in $AllowList) {
    $normalizedAllowed = Normalize-RepoPath $allowed
    if ([string]::IsNullOrWhiteSpace($normalizedAllowed)) {
      continue
    }

    if ($normalizedPath -eq $normalizedAllowed) {
      return $true
    }

    if ($normalizedAllowed.EndsWith("/") -and $normalizedPath.StartsWith($normalizedAllowed)) {
      return $true
    }
  }

  return $false
}

function Test-BlockedStagedPath {
  param([string] $Path)

  $normalizedPath = Normalize-RepoPath $Path
  $fileName = Split-Path -Leaf $normalizedPath

  return (
    $fileName -like ".env*" -or
    $normalizedPath -like "*.pem" -or
    $normalizedPath -like "*.key" -or
    $normalizedPath -like "*.tsbuildinfo" -or
    $normalizedPath.StartsWith("apps/web/test-results/") -or
    $fileName -match "(?i)(secret|token|cookie|session|password|private[-_]?key|recovery[-_]?code)"
  )
}

$repoRoot = Get-RepoRoot
Push-Location $repoRoot
try {
  $branch = (& git branch --show-current).Trim()
  if ($LASTEXITCODE -ne 0) {
    throw "Failed to read current branch"
  }

  Write-Host "current branch: $branch"

  $statusOutput = & git status --short
  if ($LASTEXITCODE -ne 0) {
    throw "Failed to read git status"
  }

  Write-Host "git status --short:"
  if ($statusOutput) {
    $statusOutput | ForEach-Object { Write-Host $_ }
  } else {
    Write-Host "(clean)"
  }

  if ($ForCommit -and $branch -eq "main") {
    throw "Commit gate blocked: current branch is main"
  }

  if ($ForCommit -and $AllowFiles.Count -eq 0) {
    throw "Commit gate blocked: -AllowFiles is required"
  }

  $stagedFiles = @(& git diff --cached --name-only)
  if ($LASTEXITCODE -ne 0) {
    throw "Failed to read staged files"
  }

  $blockedFiles = @($stagedFiles | Where-Object { Test-BlockedStagedPath $_ })
  if ($blockedFiles.Count -gt 0) {
    throw ("Blocked staged files:`n" + ($blockedFiles -join "`n"))
  }

  if ($AllowFiles.Count -gt 0) {
    $outsideAllowList = @($stagedFiles | Where-Object { -not (Test-AllowMatch -Path $_ -AllowList $AllowFiles) })
    if ($outsideAllowList.Count -gt 0) {
      throw ("Staged files outside allow-list:`n" + ($outsideAllowList -join "`n"))
    }
  }

  $generatedWarnings = New-Object System.Collections.Generic.List[string]
  foreach ($path in @("apps/api/tsconfig.tsbuildinfo", "apps/web/tsconfig.tsbuildinfo")) {
    if (Test-Path -LiteralPath $path) {
      $generatedWarnings.Add($path)
    }
  }

  $untrackedStatus = @($statusOutput | Where-Object { $_.StartsWith("?? ") } | ForEach-Object { (Normalize-RepoPath $_.Substring(3)) })
  foreach ($path in $untrackedStatus) {
    if ($path.StartsWith("apps/web/test-results/") -or $path -like "*.tsbuildinfo") {
      $generatedWarnings.Add($path)
    }
  }

  if ($generatedWarnings.Count -gt 0) {
    Write-Warning ("Generated artifacts present:`n" + (($generatedWarnings | Select-Object -Unique) -join "`n"))
  }

  Write-Host "worktree safety check passed"
} finally {
  Pop-Location
}
