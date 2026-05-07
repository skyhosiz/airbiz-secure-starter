# RTE: Runs the repo's focused local validation commands with optional focused Playwright coverage.
# Boundary: validation only; does not load env files, start long-running servers, stage, commit, push, or merge.
param(
  [string] $PlaywrightSpec
)

$ErrorActionPreference = "Stop"

function Get-RepoRoot {
  $root = (& git rev-parse --show-toplevel 2>$null)
  if ($LASTEXITCODE -eq 0 -and -not [string]::IsNullOrWhiteSpace($root)) {
    return $root.Trim()
  }

  return (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
}

function Invoke-ValidationCommand {
  param(
    [string] $Name,
    [scriptblock] $Command
  )

  Write-Host "running: $Name"
  & $Command
  $exitCode = $LASTEXITCODE
  if ($null -eq $exitCode) {
    $exitCode = 0
  }

  if ($exitCode -ne 0) {
    Write-Host "FAILED: $Name"
    return $false
  }

  Write-Host "PASSED: $Name"
  return $true
}

function Get-PlaywrightCounts {
  param([string[]] $Output)

  $joined = $Output -join "`n"
  $passed = 0
  $failed = 0
  $skipped = 0

  foreach ($match in [regex]::Matches($joined, "(\d+)\s+passed")) {
    $passed += [int] $match.Groups[1].Value
  }
  foreach ($match in [regex]::Matches($joined, "(\d+)\s+failed")) {
    $failed += [int] $match.Groups[1].Value
  }
  foreach ($match in [regex]::Matches($joined, "(\d+)\s+skipped")) {
    $skipped += [int] $match.Groups[1].Value
  }

  $zeroTests = $joined -match "(?i)no tests found|0\s+passed|running\s+0\s+tests"

  return [pscustomobject]@{
    Passed = $passed
    Failed = $failed
    Skipped = $skipped
    ZeroTests = $zeroTests
  }
}

$repoRoot = Get-RepoRoot
$failedSteps = New-Object System.Collections.Generic.List[string]
$playwrightAttempted = $false
$playwrightCounts = $null
$playwrightExitCode = $null

Push-Location $repoRoot
try {
  if (-not (Invoke-ValidationCommand "git diff --check" { & git diff --check })) {
    $failedSteps.Add("git diff --check")
  }

  if (-not (Invoke-ValidationCommand "pnpm.cmd --filter api build" { & pnpm.cmd --filter api build })) {
    $failedSteps.Add("api build")
  }

  if (-not (Invoke-ValidationCommand "pnpm.cmd --filter web exec tsc --noEmit" { & pnpm.cmd --filter web exec tsc --noEmit })) {
    $failedSteps.Add("web tsc --noEmit")
  }

  if ($PlaywrightSpec) {
    $playwrightAttempted = $true
    Write-Host "running: pnpm.cmd --filter web exec playwright test $PlaywrightSpec --workers=1 --reporter=list"
    $playwrightOutput = @(& pnpm.cmd --filter web exec playwright test $PlaywrightSpec --workers=1 --reporter=list 2>&1)
    $playwrightExitCode = $LASTEXITCODE
    $playwrightOutput | ForEach-Object { Write-Host $_ }
    $playwrightCounts = Get-PlaywrightCounts -Output $playwrightOutput

    Write-Host "Playwright summary: passed=$($playwrightCounts.Passed), failed=$($playwrightCounts.Failed), skipped=$($playwrightCounts.Skipped)"

    if ($playwrightCounts.Skipped -gt 0) {
      Write-Host "Skipped tests are not runtime proof."
    }

    if (
      $playwrightExitCode -ne 0 -or
      $playwrightCounts.Failed -gt 0 -or
      $playwrightCounts.Skipped -gt 0 -or
      $playwrightCounts.ZeroTests -or
      (($playwrightCounts.Passed + $playwrightCounts.Failed + $playwrightCounts.Skipped) -eq 0)
    ) {
      $failedSteps.Add("focused Playwright")
    }
  } else {
    Write-Host "Playwright: not attempted"
  }

  Write-Host "running: git status --short"
  & git status --short
  if ($LASTEXITCODE -ne 0) {
    $failedSteps.Add("git status --short")
  }

  $diffStatus = if ($failedSteps.Contains("git diff --check")) { "failed" } else { "passed" }
  $apiStatus = if ($failedSteps.Contains("api build")) { "failed" } else { "passed" }
  $tscStatus = if ($failedSteps.Contains("web tsc --noEmit")) { "failed" } else { "passed" }

  Write-Host "Validation result:"
  Write-Host "  git diff --check: $diffStatus"
  Write-Host "  api build: $apiStatus"
  Write-Host "  web tsc --noEmit: $tscStatus"
  if ($playwrightAttempted) {
    Write-Host "  Playwright: passed=$($playwrightCounts.Passed), failed=$($playwrightCounts.Failed), skipped=$($playwrightCounts.Skipped), exitCode=$playwrightExitCode"
  } else {
    Write-Host "  Playwright: not attempted"
  }

  if ($failedSteps.Count -gt 0) {
    throw ("Validation failed: " + ($failedSteps -join ", "))
  }

  Write-Host "validation passed"
} finally {
  Pop-Location
}
