# RTE: Runs a report-only pnpm dependency vulnerability audit.
# Boundary: no fixes, installs, upgrades, lockfile edits, env loading, staging, commits, pushes, or secret output.
param(
  [switch] $ProdOnly,
  [switch] $All,
  [switch] $ReportOnly
)
$ErrorActionPreference = "Stop"

function Get-RepoRoot {
  $root = (& git rev-parse --show-toplevel 2>$null)
  if ($LASTEXITCODE -eq 0 -and -not [string]::IsNullOrWhiteSpace($root)) { return $root.Trim() }
  return (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
}

function Get-AdvisoryRows {
  param([object] $AuditJson)
  $rows = @()
  if (-not $AuditJson.advisories) { return $rows }
  foreach ($advisory in $AuditJson.advisories.PSObject.Properties) {
    $value = $advisory.Value
    $paths = @()
    foreach ($finding in @($value.findings)) { $paths += @($finding.paths) }
    $rows += [pscustomobject]@{
      Id = $value.id
      Severity = $value.severity
      Module = $value.module_name
      Patched = $value.patched_versions
      Path = ($paths | Select-Object -First 1)
      Title = $value.title
    }
  }
  return $rows
}

if ($ProdOnly -and $All) {
  Write-Host "BLOCKED: choose only one mode: -ProdOnly or -All"
  exit 1
}

$mode = if ($All) { "all" } else { "prod" }
$repoRoot = Get-RepoRoot
Push-Location $repoRoot
try {
  $pnpm = Get-Command pnpm.cmd -ErrorAction SilentlyContinue
  if (-not $pnpm) {
    Write-Host "mode: $mode"
    Write-Host "command: pnpm.cmd audit --audit-level low --json"
    Write-Host "package manager: pnpm.cmd unavailable"
    Write-Host "result: BLOCKED"
    Write-Host "pnpm audit exit code: command-unavailable"
    Write-Host "next action: install or expose pnpm.cmd, then rerun this report-only audit."
    exit 1
  }

  $version = (& pnpm.cmd --version 2>&1) -join "`n"
  $auditArgs = @("audit", "--audit-level", "low", "--json")
  if ($mode -eq "prod") { $auditArgs += "--prod" }
  Write-Host "mode: $mode"
  Write-Host ("command: pnpm.cmd " + ($auditArgs -join " "))
  Write-Host "package manager: pnpm $version"
  Write-Host "report-only: $([bool] $ReportOnly)"

  $output = @(& pnpm.cmd @auditArgs 2>&1)
  $auditExitCode = $LASTEXITCODE
  $joinedOutput = $output -join "`n"
  $auditJson = $null
  try { $auditJson = $joinedOutput | ConvertFrom-Json } catch { $auditJson = $null }
  $rows = @(Get-AdvisoryRows -AuditJson $auditJson)
  if ($rows.Count -gt 0) {
    Write-Host "advisories:"
    $rows | Sort-Object Severity, Module, Id | Format-Table -AutoSize Id, Severity, Module, Patched, Path, Title
    $classification = "FINDINGS"
  } elseif ($auditExitCode -eq 0) {
    $classification = "PASS"
  } else {
    $pattern = "(?i)(network|registry|timeout|timed out|ECONN|ENOTFOUND|EAI_AGAIN|ERR_PNPM_FETCH|E401|E403|certificate|proxy|not recognized)"
    $reason = if ($joinedOutput -match $pattern) { $Matches[1] } else { "audit did not return parseable advisories" }
    Write-Host "blocked reason: $reason"
    if (-not [string]::IsNullOrWhiteSpace($joinedOutput)) {
      Write-Host "audit output:"
      $output | Select-Object -First 40 | ForEach-Object { Write-Host $_ }
    }
    $classification = "BLOCKED"
  }

  Write-Host "result: $classification"
  Write-Host "pnpm audit exit code: $auditExitCode"
  if ($classification -eq "PASS") { Write-Host "next action: no advisories found at audit-level low for mode '$mode'." }
  elseif ($classification -eq "FINDINGS") { Write-Host "next action: triage advisories before pinning or upgrading dependencies." }
  else { Write-Host "next action: fix registry/network/tooling access and rerun; do not claim audit pass/fail yet." }
  if ($ReportOnly) { exit 0 }
  exit $auditExitCode
} finally {
  Pop-Location
}
