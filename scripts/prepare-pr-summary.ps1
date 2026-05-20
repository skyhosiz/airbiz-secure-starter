# RTE: Prints a Markdown PR summary scaffold from local git metadata.
# Boundary: local read-only helper; does not create PRs, push, call remote APIs, or claim unseen validation.
$ErrorActionPreference = "Stop"

function Get-RepoRoot {
  $root = (& git rev-parse --show-toplevel 2>$null)
  if ($LASTEXITCODE -eq 0 -and -not [string]::IsNullOrWhiteSpace($root)) {
    return $root.Trim()
  }

  return (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
}

$repoRoot = Get-RepoRoot
Push-Location $repoRoot
try {
  $branch = (& git branch --show-current).Trim()
  if ($LASTEXITCODE -ne 0) {
    throw "Failed to read current branch"
  }

  $latestCommit = (& git log -1 --oneline).Trim()
  if ($LASTEXITCODE -ne 0) {
    throw "Failed to read latest commit"
  }

  $statLabel = "main...HEAD"
  $stat = @(& git diff --stat main...HEAD 2>$null)
  if ($LASTEXITCODE -ne 0 -or $stat.Count -eq 0) {
    $statLabel = "working tree"
    $stat = @(& git diff --stat)
  }
  if ($LASTEXITCODE -ne 0 -or $stat.Count -eq 0) {
    $stat = @("(no local diff stat available)")
  }

  $status = @(& git status --short)
  if ($LASTEXITCODE -ne 0 -or $status.Count -eq 0) {
    $status = @("(clean)")
  }
  $untracked = @($status | Where-Object { $_.StartsWith("?? ") } | ForEach-Object { $_.Substring(3) })
  if ($untracked.Count -eq 0) {
    $untracked = @("(none)")
  }

  Write-Host "## Summary"
  Write-Host ""
  Write-Host "Scaffold only: replace every TODO before using this as a PR body."
  Write-Host ""
  Write-Host "TODO: Describe the focused change."
  Write-Host ""
  Write-Host "## What changed"
  Write-Host ""
  Write-Host "- TODO"
  Write-Host ""
  Write-Host "## Security / RBAC / privacy impact"
  Write-Host ""
  Write-Host "- TODO: State whether auth, RBAC, branch scope, privacy, or secrets handling changed."
  Write-Host ""
  Write-Host "## Data / migration impact"
  Write-Host ""
  Write-Host "- TODO: State whether schema, migrations, or DB behavior changed."
  Write-Host ""
  Write-Host "## Validation"
  Write-Host ""
  Write-Host "- TODO: Paste exact command results. Do not claim tests passed unless they ran."
  Write-Host ""
  Write-Host "## Explicitly out of scope"
  Write-Host ""
  Write-Host "- TODO"
  Write-Host ""
  Write-Host "## Risks / follow-ups"
  Write-Host ""
  Write-Host "- TODO"
  Write-Host ""
  Write-Host "## Commit"
  Write-Host ""
  Write-Host "- Branch: ``$branch``"
  Write-Host "- Latest commit: ``$latestCommit``"
  Write-Host ""
  Write-Host "## Changed files / stat ($statLabel)"
  Write-Host ""
  Write-Host '```text'
  $stat | ForEach-Object { Write-Host $_ }
  Write-Host '```'
  Write-Host ""
  Write-Host "## Untracked files not included in diff stat"
  Write-Host ""
  Write-Host '```text'
  $untracked | ForEach-Object { Write-Host $_ }
  Write-Host '```'
  Write-Host ""
  Write-Host "## Local git status"
  Write-Host ""
  Write-Host '```text'
  $status | ForEach-Object { Write-Host $_ }
  Write-Host '```'
} finally {
  Pop-Location
}
