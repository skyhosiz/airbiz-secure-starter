# RTE: Preflights and optionally runs the local full Playwright E2E suite with safe local env defaults.
# Boundary: validation helper only; does not start servers, edit source files, stage, commit, push, or merge.
param(
  [switch] $Run,
  [switch] $DryRun,
  [switch] $AllowMfaTotp
)

$ErrorActionPreference = "Stop"

function Get-RepoRoot {
  $root = (& git rev-parse --show-toplevel 2>$null)
  if ($LASTEXITCODE -eq 0 -and -not [string]::IsNullOrWhiteSpace($root)) {
    return $root.Trim()
  }

  return (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
}

function Write-Check {
  param(
    [string] $Name,
    [string] $Status,
    [string] $Detail = ""
  )

  if ([string]::IsNullOrWhiteSpace($Detail)) {
    Write-Host "$Name`: $Status"
  } else {
    Write-Host "$Name`: $Status - $Detail"
  }
}

function Test-EnvPresent {
  param([string] $Name)

  return -not [string]::IsNullOrWhiteSpace([Environment]::GetEnvironmentVariable($Name, "Process"))
}

function Set-LocalEnvDefault {
  param(
    [string] $Name,
    [string] $Value
  )

  [Environment]::SetEnvironmentVariable($Name, $Value, "Process")
  Write-Check $Name "set" "local process value normalized"
}

function Test-HttpReachable {
  param([string] $Url)

  try {
    $response = Invoke-WebRequest -Uri $Url -UseBasicParsing -TimeoutSec 5 -ErrorAction Stop
    return [pscustomobject]@{
      Reachable = $true
      StatusCode = [int] $response.StatusCode
      Error = $null
    }
  } catch {
    $statusCode = $null
    if ($_.Exception.Response -and $_.Exception.Response.StatusCode) {
      $statusCode = [int] $_.Exception.Response.StatusCode
    }

    if ($null -ne $statusCode) {
      return [pscustomobject]@{
        Reachable = $true
        StatusCode = $statusCode
        Error = $_.Exception.Message
      }
    }

    return [pscustomobject]@{
      Reachable = $false
      StatusCode = $statusCode
      Error = $_.Exception.Message
    }
  }
}

function Get-PlaywrightCounts {
  param([string[]] $Output)

  $joined = $Output -join "`n"
  $passedMatches = [regex]::Matches($joined, "(\d+)\s+passed")
  $failedMatches = [regex]::Matches($joined, "(\d+)\s+failed")
  $skippedMatches = [regex]::Matches($joined, "(\d+)\s+skipped")
  $didNotRunMatches = [regex]::Matches($joined, "(\d+)\s+did not run")

  $passed = 0
  $failed = 0
  $skipped = 0
  $didNotRun = 0

  foreach ($match in $passedMatches) { $passed += [int] $match.Groups[1].Value }
  foreach ($match in $failedMatches) { $failed += [int] $match.Groups[1].Value }
  foreach ($match in $skippedMatches) { $skipped += [int] $match.Groups[1].Value }
  foreach ($match in $didNotRunMatches) { $didNotRun += [int] $match.Groups[1].Value }

  $parseable = ($passedMatches.Count + $failedMatches.Count + $skippedMatches.Count + $didNotRunMatches.Count) -gt 0

  return [pscustomobject]@{
    Parseable = $parseable
    Passed = $passed
    Failed = $failed
    Skipped = $skipped
    DidNotRun = $didNotRun
  }
}

$repoRoot = Get-RepoRoot
$effectiveDryRun = $DryRun -or (-not $Run)
$blockingIssues = New-Object System.Collections.Generic.List[string]

Push-Location $repoRoot
try {
  Write-Host "Airbiz local full E2E helper"
  if ($effectiveDryRun) {
    Write-Host "mode: dry-run / prerequisite check only"
  } else {
    Write-Host "mode: run full E2E"
  }

  $statusOutput = @(& git status --short)
  if ($statusOutput.Count -eq 0) {
    Write-Check "working tree" "clean"
  } else {
    Write-Check "working tree" "dirty" "clean working tree is required before full E2E"
    $statusOutput | ForEach-Object { Write-Host $_ }
    $blockingIssues.Add("working tree is dirty")
  }

  $requiredEnv = @(
    "DATABASE_URL",
    "PLAYWRIGHT_AUTH_EMAIL",
    "PLAYWRIGHT_AUTH_PASSWORD",
    "PLAYWRIGHT_TECHNICIAN_AUTH_EMAIL",
    "PLAYWRIGHT_TECHNICIAN_AUTH_PASSWORD"
  )

  foreach ($name in $requiredEnv) {
    if (Test-EnvPresent $name) {
      Write-Check $name "present"
    } else {
      Write-Check $name "missing" "value not printed"
      $blockingIssues.Add("$name is missing")
    }
  }

  Set-LocalEnvDefault "PLAYWRIGHT_API_URL" "http://127.0.0.1:4000"
  Set-LocalEnvDefault "PLAYWRIGHT_BASE_URL" "http://127.0.0.1:3000"
  Set-LocalEnvDefault "NEXT_PUBLIC_API_URL" "http://127.0.0.1:4000"
  Set-LocalEnvDefault "API_RATE_LIMIT_MAX" "3000"

  if (Test-EnvPresent "MFA_TOTP_ENCRYPTION_KEY") {
    if ($AllowMfaTotp) {
      Write-Check "MFA_TOTP_ENCRYPTION_KEY" "present" "allowed by -AllowMfaTotp; value not printed"
    } else {
      Write-Check "MFA_TOTP_ENCRYPTION_KEY" "present" "default non-MFA full run blocks this; use -AllowMfaTotp only for MFA-specific runs"
      $blockingIssues.Add("MFA_TOTP_ENCRYPTION_KEY is set for the default non-MFA run path")
    }
  } else {
    Write-Check "MFA_TOTP_ENCRYPTION_KEY" "not set" "default non-MFA run path"
  }

  $apiCheck = Test-HttpReachable "http://127.0.0.1:4000/health"
  if ($apiCheck.Reachable) {
    Write-Check "API http://127.0.0.1:4000/health" "reachable" "status $($apiCheck.StatusCode)"
  } else {
    Write-Check "API http://127.0.0.1:4000/health" "unreachable" "start API before -Run"
    $blockingIssues.Add("API is unreachable at 127.0.0.1:4000")
  }

  $webCheck = Test-HttpReachable "http://127.0.0.1:3000"
  if ($webCheck.Reachable) {
    Write-Check "Web http://127.0.0.1:3000" "reachable" "status $($webCheck.StatusCode)"
  } else {
    Write-Check "Web http://127.0.0.1:3000" "unreachable" "start Web before -Run"
    $blockingIssues.Add("Web is unreachable at 127.0.0.1:3000")
  }

  if ($effectiveDryRun) {
    if ($blockingIssues.Count -gt 0) {
      Write-Host "dry-run blockers found for -Run:"
      $blockingIssues | ForEach-Object { Write-Host "  - $_" }
    } else {
      Write-Host "dry-run prerequisites are ready for -Run"
    }

    Write-Host "full E2E was not run. Use -Run after prerequisites are ready."
    Write-Host "full proof requires failed=0, skipped=0, did-not-run=0."
    Write-Host "running: git status --short"
    & git status --short
    exit 0
  }

  if ($blockingIssues.Count -gt 0) {
    Write-Host "cannot run full E2E; blockers:"
    $blockingIssues | ForEach-Object { Write-Host "  - $_" }
    Write-Host "running: git status --short"
    & git status --short
    exit 1
  }

  Write-Host "running: pnpm.cmd --filter web exec playwright test --workers=1 --reporter=list"
  $stdoutPath = [System.IO.Path]::GetTempFileName()
  $stderrPath = [System.IO.Path]::GetTempFileName()
  try {
    $process = Start-Process -FilePath "pnpm.cmd" `
      -ArgumentList @("--filter", "web", "exec", "playwright", "test", "--workers=1", "--reporter=list") `
      -NoNewWindow `
      -Wait `
      -PassThru `
      -RedirectStandardOutput $stdoutPath `
      -RedirectStandardError $stderrPath
    $playwrightExitCode = $process.ExitCode
    $playwrightOutput = @(
      if (Test-Path -LiteralPath $stdoutPath) { Get-Content -LiteralPath $stdoutPath }
      if (Test-Path -LiteralPath $stderrPath) { Get-Content -LiteralPath $stderrPath }
    )
  } finally {
    Remove-Item -LiteralPath $stdoutPath, $stderrPath -Force -ErrorAction SilentlyContinue
  }
  $playwrightOutput | ForEach-Object { Write-Host $_ }
  $counts = Get-PlaywrightCounts -Output $playwrightOutput

  if ($counts.Parseable) {
    Write-Host "E2E summary: passed=$($counts.Passed), failed=$($counts.Failed), skipped=$($counts.Skipped), did-not-run=$($counts.DidNotRun), exitCode=$playwrightExitCode"
    if ($playwrightExitCode -eq 0 -and $counts.Failed -eq 0 -and $counts.Skipped -eq 0 -and $counts.DidNotRun -eq 0) {
      Write-Host "full E2E proof: passed"
    } else {
      Write-Host "full E2E proof: not valid"
    }
  } else {
    Write-Host "E2E counts: not parsed"
    Write-Host "full E2E proof: not valid unless output clearly shows failed=0, skipped=0, did-not-run=0"
  }

  if (Test-Path -LiteralPath "scripts/clean-generated.ps1") {
    Write-Host "running cleanup: powershell -ExecutionPolicy Bypass -File scripts/clean-generated.ps1"
    & powershell -ExecutionPolicy Bypass -File scripts/clean-generated.ps1
  } else {
    Write-Host "cleanup script not present: scripts/clean-generated.ps1"
  }

  Write-Host "running: git status --short"
  & git status --short

  if ($playwrightExitCode -ne 0) {
    exit $playwrightExitCode
  }
} finally {
  Pop-Location
}
