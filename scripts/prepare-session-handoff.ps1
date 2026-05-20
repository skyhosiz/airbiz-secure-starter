# RTE: Prints a compact handoff scaffold from local git evidence.
# Boundary: read-only; does not edit, stage, commit, push, merge, delete branches, or print env values.
$ErrorActionPreference = "Stop"

function Get-RepoRoot {
  $root = (& git rev-parse --show-toplevel 2>$null)
  if ($LASTEXITCODE -eq 0 -and -not [string]::IsNullOrWhiteSpace($root)) {
    return $root.Trim()
  }

  return (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
}

function Get-GitLines {
  param([string[]] $Arguments, [string] $Fallback)

  $previousErrorAction = $ErrorActionPreference
  $ErrorActionPreference = "Continue"
  try {
    $output = @(& git @Arguments 2>$null)
  } finally {
    $ErrorActionPreference = $previousErrorAction
  }

  if ($LASTEXITCODE -ne 0 -or $output.Count -eq 0) {
    return @($Fallback)
  }

  return $output
}

function Get-UntrackedFiles {
  param([string[]] $StatusLines)

  $files = @($StatusLines | Where-Object { $_.StartsWith("?? ") } | ForEach-Object { $_.Substring(3) })
  if ($files.Count -eq 0) {
    return @("(none)")
  }

  return $files
}

$repoRoot = Get-RepoRoot
Push-Location $repoRoot
try {
  $branch = (& git branch --show-current).Trim()
  if ($LASTEXITCODE -ne 0) { throw "Failed to read current branch" }

  $head = (& git rev-parse --short HEAD).Trim()
  if ($LASTEXITCODE -ne 0) { throw "Failed to read HEAD" }

  $subject = (& git log -1 --pretty=%s).Trim()
  if ($LASTEXITCODE -ne 0) { throw "Failed to read latest commit subject" }

  $status = Get-GitLines @("status", "--short") "(clean)"
  $stat = Get-GitLines @("diff", "--stat") "(no working-tree diff stat)"
  $commits = Get-GitLines @("log", "--oneline", "--decorate", "-5") "(no recent commits available)"
  $untracked = Get-UntrackedFiles $status

  Write-Host "# Session Handoff"
  Write-Host ""
  Write-Host "## Verified Local State"
  Write-Host "- Branch: ``$branch``"
  Write-Host "- HEAD: ``$head``"
  Write-Host "- Latest subject: ``$subject``"
  Write-Host ""
  Write-Host "## Working Tree"
  Write-Host '```text'
  $status | ForEach-Object { Write-Host $_ }
  Write-Host '```'
  Write-Host ""
  Write-Host "## Diff Stat"
  Write-Host '```text'
  $stat | ForEach-Object { Write-Host $_ }
  Write-Host '```'
  Write-Host ""
  Write-Host "## Untracked Files Not Included In Diff Stat"
  Write-Host '```text'
  $untracked | ForEach-Object { Write-Host $_ }
  Write-Host '```'
  Write-Host ""
  Write-Host "## Recent Commits"
  Write-Host '```text'
  $commits | ForEach-Object { Write-Host $_ }
  Write-Host '```'
  Write-Host ""
  Write-Host "## Fill From Real Evidence Before Final Handoff"
  Write-Host "- Scope:"
  Write-Host "- Files changed and why:"
  Write-Host "- Validation output:"
  Write-Host "- Skipped tests:"
  Write-Host "- Security/RBAC/privacy/payment impact:"
  Write-Host "- PR/merge/sync/delete-branch state:"
  Write-Host "- Remaining risks:"
  Write-Host "- Safest next step:"
} finally {
  Pop-Location
}
