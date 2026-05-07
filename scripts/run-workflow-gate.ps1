# RTE: Coordinates safe local workflow gates for validation, cleanup preparation, and optional local commits.
# Boundary: no push, no merge, no force operations, no reset; commit mode is branch-only and allow-list staged.
param(
  [ValidateSet("Validate", "Prepare", "Commit")]
  [string] $Mode = "Validate",
  [string] $Message,
  [string] $PlaywrightSpec,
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
    if ($normalizedPath -eq $normalizedAllowed) {
      return $true
    }

    if ($normalizedAllowed.EndsWith("/") -and $normalizedPath.StartsWith($normalizedAllowed)) {
      return $true
    }
  }

  return $false
}

function Invoke-RepoScript {
  param(
    [string] $ScriptName,
    [string[]] $Arguments = @()
  )

  $scriptPath = Join-Path $repoRoot "scripts/$ScriptName"
  & powershell -ExecutionPolicy Bypass -File $scriptPath @Arguments
  if ($LASTEXITCODE -ne 0) {
    throw "$ScriptName failed"
  }
}

$repoRoot = Get-RepoRoot
Push-Location $repoRoot
try {
  $branch = (& git branch --show-current).Trim()
  if ($LASTEXITCODE -ne 0) {
    throw "Failed to read current branch"
  }

  if ($Mode -eq "Validate") {
    Invoke-RepoScript "verify-worktree-safe.ps1"
    $validationArgs = @()
    if ($PlaywrightSpec) {
      $validationArgs += @("-PlaywrightSpec", $PlaywrightSpec)
    }
    Invoke-RepoScript "run-validation.ps1" $validationArgs
    Write-Host "workflow gate validate passed"
    return
  }

  if ($Mode -eq "Prepare") {
    Invoke-RepoScript "clean-generated.ps1"
    Invoke-RepoScript "verify-worktree-safe.ps1"
    $validationArgs = @()
    if ($PlaywrightSpec) {
      $validationArgs += @("-PlaywrightSpec", $PlaywrightSpec)
    }
    Invoke-RepoScript "run-validation.ps1" $validationArgs
    Write-Host "workflow gate prepare passed"
    return
  }

  if ($Mode -eq "Commit") {
    if ($branch -eq "main") {
      throw "Commit mode blocked: current branch is main"
    }

    if ([string]::IsNullOrWhiteSpace($Message)) {
      throw "Commit mode requires -Message"
    }

    if ($AllowFiles.Count -eq 0) {
      throw "Commit mode requires -AllowFiles"
    }

    Invoke-RepoScript "clean-generated.ps1"

    $validationArgs = @()
    if ($PlaywrightSpec) {
      $validationArgs += @("-PlaywrightSpec", $PlaywrightSpec)
    }
    Invoke-RepoScript "run-validation.ps1" $validationArgs

    $changedFiles = @(& git diff --name-only)
    if ($LASTEXITCODE -ne 0) {
      throw "Failed to read unstaged changed files"
    }
    $changedFiles += @(& git diff --cached --name-only)
    if ($LASTEXITCODE -ne 0) {
      throw "Failed to read staged changed files"
    }
    $changedFiles += @(& git ls-files --others --exclude-standard)
    if ($LASTEXITCODE -ne 0) {
      throw "Failed to read untracked files"
    }
    $changedFiles = @($changedFiles | Where-Object { -not [string]::IsNullOrWhiteSpace($_) } | Select-Object -Unique)
    $outsideAllowList = @($changedFiles | Where-Object { -not (Test-AllowMatch -Path $_ -AllowList $AllowFiles) })
    if ($outsideAllowList.Count -gt 0) {
      throw ("Changed files outside allow-list:`n" + ($outsideAllowList -join "`n"))
    }

    foreach ($path in $changedFiles) {
      & git add -- $path
      if ($LASTEXITCODE -ne 0) {
        throw "Failed to stage $path"
      }
    }

    $verifyArgs = @("-ForCommit", "-AllowFiles") + $AllowFiles
    Invoke-RepoScript "verify-worktree-safe.ps1" $verifyArgs

    Write-Host "staged diff stat:"
    & git diff --cached --stat
    if ($LASTEXITCODE -ne 0) {
      throw "Failed to read staged diff stat"
    }

    & git diff --cached --check
    if ($LASTEXITCODE -ne 0) {
      throw "git diff --cached --check failed"
    }

    & git commit -m $Message
    if ($LASTEXITCODE -ne 0) {
      throw "git commit failed"
    }

    $commitHash = (& git rev-parse --short HEAD).Trim()
    if ($LASTEXITCODE -ne 0) {
      throw "Failed to read commit hash"
    }

    Write-Host "local commit created: $commitHash"
    Write-Host "push: not attempted"
    Write-Host "merge: not attempted"
  }
} finally {
  Pop-Location
}
