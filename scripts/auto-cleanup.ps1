# RTE: Reports safe repo hygiene signals after local work.
# Boundary: report-only; does not edit, delete, archive, stage, commit, push, merge, reset, or print env values.
$ErrorActionPreference = "Stop"

function Get-RepoRoot {
  $root = (& git rev-parse --show-toplevel 2>$null)
  if ($LASTEXITCODE -eq 0 -and -not [string]::IsNullOrWhiteSpace($root)) {
    return $root.Trim()
  }

  return (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
}

function Get-LineCount {
  param([string] $Path)

  if (-not (Test-Path -LiteralPath $Path)) {
    return $null
  }

  return (Get-Content -LiteralPath $Path | Measure-Object -Line).Lines
}

function Get-BudgetStatus {
  param(
    [int] $Lines,
    [int] $Warn,
    [int] $HighWarn
  )

  if ($Lines -gt $HighWarn) {
    return "HIGH WARN"
  }

  if ($Lines -gt $Warn) {
    return "WARN"
  }

  return "OK"
}

function Get-ArchiveTarget {
  $now = Get-Date
  return "docs/status/archive/{0:yyyy-MM}.md" -f $now
}

function Add-StatusDocRow {
  param(
    [System.Collections.Generic.List[object]] $Rows,
    [string] $Path,
    [int] $Warn,
    [int] $HighWarn
  )

  $lines = Get-LineCount -Path $Path
  if ($null -eq $lines) {
    $Rows.Add([pscustomobject]@{
      Path = $Path
      Lines = "missing"
      Status = "MISSING"
      Recommendation = "Verify the status doc path before cleanup planning."
    })
    return
  }

  $status = Get-BudgetStatus -Lines $lines -Warn $Warn -HighWarn $HighWarn
  $recommendation = "No cleanup action needed."
  if ($status -ne "OK") {
    $recommendation = "Recommendation only: plan explicit-OK cleanup; archive target $((Get-ArchiveTarget)); separate apply step required."
  }

  $Rows.Add([pscustomobject]@{
    Path = $Path
    Lines = $lines
    Status = $status
    Recommendation = $recommendation
  })
}

$repoRoot = Get-RepoRoot

Push-Location $repoRoot
try {
  Write-Host "Auto cleanup report (report-only)"
  Write-Host "No files will be edited, deleted, moved, staged, committed, pushed, merged, or reset."

  $branch = (& git branch --show-current).Trim()
  if ($LASTEXITCODE -ne 0) {
    throw "Failed to read current branch"
  }

  Write-Host ""
  Write-Host "Current branch: $branch"

  $statusOutput = @(& git status --short)
  if ($LASTEXITCODE -ne 0) {
    throw "Failed to read git status"
  }

  Write-Host "Git status summary:"
  if ($statusOutput.Count -eq 0) {
    Write-Host "  clean"
  } else {
    Write-Host "  changed entries: $($statusOutput.Count)"
  }

  Write-Host ""
  Write-Host "Context-budget summary:"
  $budgetScript = Join-Path $repoRoot "scripts/check-context-budget.ps1"
  & powershell -ExecutionPolicy Bypass -File $budgetScript
  if ($LASTEXITCODE -ne 0) {
    throw "check-context-budget.ps1 failed"
  }

  Write-Host ""
  Write-Host "Status-doc line counts:"
  $rows = New-Object System.Collections.Generic.List[object]
  Add-StatusDocRow -Rows $rows -Path "docs/status/current-status.md" -Warn 180 -HighWarn 250
  Add-StatusDocRow -Rows $rows -Path "docs/status/work-log.md" -Warn 800 -HighWarn 1200
  $rows | Format-Table -AutoSize Path, Lines, Status, Recommendation

  Write-Host "Cleanup policy:"
  Write-Host "  Status docs: report-only here; cleanup requires explicit OK and a separate apply step."
  Write-Host "  Source files, E2E specs, helpers, AGENTS.md, DB schema, and migrations: report-only; never auto-cleaned by this script."
  Write-Host "  Archive rule: move whole dated blocks only; never delete or rewrite history."
} finally {
  Pop-Location
}
