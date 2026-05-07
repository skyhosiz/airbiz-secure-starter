# RTE: Reports warning-only context budget signals for agent docs, status docs, E2E specs, and large source files.
# Boundary: read-only reporting; does not print file contents, edit files, archive, refactor, stage, commit, push, or fail on thresholds.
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
  return (Get-Content -LiteralPath $Path | Measure-Object -Line).Lines
}

function Get-Status {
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

function Add-ReportRow {
  param(
    [System.Collections.Generic.List[object]] $Rows,
    [string] $Category,
    [string] $Path,
    [int] $Warn,
    [int] $HighWarn,
    [string] $Action
  )

  if (-not (Test-Path -LiteralPath $Path)) {
    return
  }

  $item = Get-Item -LiteralPath $Path
  $lines = Get-LineCount $Path
  $Rows.Add([pscustomobject]@{
    Status = Get-Status -Lines $lines -Warn $Warn -HighWarn $HighWarn
    Lines = $lines
    KB = [math]::Round($item.Length / 1KB, 1)
    Category = $Category
    Path = $Path
    Action = $Action
  })
}

function Get-RepoRelativePath {
  param([string] $FullName)

  $resolved = (Resolve-Path -LiteralPath $FullName).Path
  $prefix = $repoRoot.TrimEnd("\") + "\"
  if ($resolved.StartsWith($prefix, [System.StringComparison]::OrdinalIgnoreCase)) {
    return $resolved.Substring($prefix.Length).Replace("\", "/")
  }

  return $resolved.Replace("\", "/")
}

$repoRoot = (Get-RepoRoot).Replace("/", "\")
$rows = New-Object System.Collections.Generic.List[object]

Push-Location $repoRoot
try {
  Add-ReportRow -Rows $rows -Category "agent entrypoint" -Path "AGENTS.md" -Warn 120 -HighWarn 160 -Action "Keep as short router; move details to docs/agent."

  $compatDocs = @(
    "docs/agent/workflow-rules.md",
    "docs/agent/testing-and-verification-rules.md",
    "docs/agent/frontend-ui-rules.md",
    "docs/agent/release-gates-and-approval-rules.md"
  )

  Get-ChildItem -LiteralPath "docs/agent" -Recurse -File -Filter "*.md" | ForEach-Object {
    $relative = Get-RepoRelativePath $_.FullName
    if ($compatDocs -contains $relative) {
      Add-ReportRow -Rows $rows -Category "agent compatibility doc" -Path $relative -Warn 60 -HighWarn 120 -Action "Keep concise; point to canonical nested docs."
    } else {
      Add-ReportRow -Rows $rows -Category "agent canonical doc" -Path $relative -Warn 120 -HighWarn 180 -Action "Trim or split only when rules become hard to scan."
    }
  }

  Add-ReportRow -Rows $rows -Category "status current" -Path "docs/status/current-status.md" -Warn 180 -HighWarn 250 -Action "Keep current-only; archive historical detail."
  Add-ReportRow -Rows $rows -Category "status work-log" -Path "docs/status/work-log.md" -Warn 800 -HighWarn 1200 -Action "Archive old whole dated sections by month."

  Get-ChildItem -LiteralPath "apps/web/e2e" -File -Filter "*.spec.ts" | ForEach-Object {
    $relative = Get-RepoRelativePath $_.FullName
    Add-ReportRow -Rows $rows -Category "E2E spec" -Path $relative -Warn 500 -HighWarn 800 -Action "Discovery first; extract helpers only when duplication/risk justifies it."
  }

  Get-ChildItem -Path "apps/api/src", "apps/web/app", "apps/web/components" -Recurse -File -Include "*.ts", "*.tsx" | ForEach-Object {
    $relative = Get-RepoRelativePath $_.FullName
    Add-ReportRow -Rows $rows -Category "source file" -Path $relative -Warn 500 -HighWarn 800 -Action "Review architecture before splitting; do not refactor for size alone."
  }

  Get-ChildItem -Path "apps/web/e2e/helpers", "scripts" -Recurse -File -Include "*.ts", "*.ps1" -ErrorAction SilentlyContinue | ForEach-Object {
    $relative = Get-RepoRelativePath $_.FullName
    Add-ReportRow -Rows $rows -Category "helper file" -Path $relative -Warn 350 -HighWarn 500 -Action "Extract only when it reduces real duplication or risk."
  }

  Write-Host "Context budget report (warning-only)"
  Write-Host "No files were modified. Thresholds do not block work in this first version."
  $rows |
    Sort-Object `
      @{ Expression = { if ($_.Status -eq "HIGH WARN") { 0 } elseif ($_.Status -eq "WARN") { 1 } else { 2 } }; Ascending = $true },
      @{ Expression = { $_.Lines }; Descending = $true } |
    Format-Table -AutoSize Status, Lines, KB, Category, Path, Action

  $warnCount = @($rows | Where-Object { $_.Status -eq "WARN" }).Count
  $highWarnCount = @($rows | Where-Object { $_.Status -eq "HIGH WARN" }).Count
  Write-Host "Summary: OK=$(@($rows | Where-Object { $_.Status -eq "OK" }).Count), WARN=$warnCount, HIGH WARN=$highWarnCount"

  if ($highWarnCount -gt 0) {
    Write-Host "Recommended action: plan archive/helper extraction discovery; do not refactor automatically."
  } elseif ($warnCount -gt 0) {
    Write-Host "Recommended action: monitor and consider focused cleanup when touching related files."
  } else {
    Write-Host "Recommended action: no context hygiene action needed."
  }
} finally {
  Pop-Location
}
