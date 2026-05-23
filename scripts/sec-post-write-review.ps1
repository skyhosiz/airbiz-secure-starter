# RTE: Reports post-write security review signals from the current working tree.
# Boundary: report-only; no network/destructive commands, edits, staging, commits, pushes, or secret values.
$ErrorActionPreference = "Stop"
function Get-RepoRoot {
  $root = (& git rev-parse --show-toplevel 2>$null)
  if ($LASTEXITCODE -eq 0 -and -not [string]::IsNullOrWhiteSpace($root)) {
    return $root.Trim()
  }
  return (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
}
function Add-Warning {
  param([System.Collections.Generic.List[object]] $Rows, [string] $Category, [string] $Path, [int] $Line, [string] $Reason)

  $Rows.Add([pscustomobject]@{
    Category = $Category
    Path = $Path
    Line = $Line
    Reason = "$Reason; review manually"
  })
}
function Get-ChangedPath {
  param([string] $StatusLine)
  $path = $StatusLine.Substring(3).Trim()
  if ($path -match " -> ") {
    $path = ($path -split " -> ")[-1].Trim()
  }
  return $path.Replace("\", "/")
}
function Test-WindowHas {
  param([string[]] $Lines, [int] $Index, [int] $LookAhead, [string] $Pattern)
  $end = [math]::Min($Lines.Count - 1, $Index + $LookAhead)
  return (($Lines[$Index..$end] -join "`n") -match $Pattern)
}
function Test-BroadAllowlistLine {
  param([string] $Line)
  if ($Line -notmatch "['""]([^'""]+)['""]") { return $false }
  $value = $Matches[1].Replace("\", "/")
  if ($value -notmatch "^(apps|scripts|docs)/") { return $false }
  if ($value.EndsWith("/")) { return $true }
  return ($value -notmatch "\.[A-Za-z0-9]+$")
}
$repoRoot = (Get-RepoRoot).Replace("/", "\")
$warnings = New-Object System.Collections.Generic.List[object]
Push-Location $repoRoot
try {
  $status = @(& git status --short --untracked-files=all)
  $changedPaths = $status | ForEach-Object { Get-ChangedPath $_ } | Sort-Object -Unique
  $scanPaths = $changedPaths | Where-Object { Test-Path -LiteralPath $_ -PathType Leaf }

  foreach ($path in $scanPaths) {
    if ($path -notmatch "\.(ts|tsx|ps1|md)$") { continue }
    $lines = @(Get-Content -LiteralPath $path)
    for ($i = 0; $i -lt $lines.Count; $i++) {
      $lineNo = $i + 1
      if ($path -like "apps/api/src/*" -and $lines[$i] -match "\.findMany\s*\(") {
        if (-not (Test-WindowHas $lines $i 16 "take\s*:")) {
          Add-Warning $warnings "unbounded list query" $path $lineNo "findMany without nearby take"
        }
        if (Test-WindowHas $lines $i 16 "include\s*:") {
          Add-Warning $warnings "broad include" $path $lineNo "findMany window contains include"
        }
      }
      if ($path -like "apps/api/src/*" -and $lines[$i] -match "(payments|jobs|locations|units)\s*:") {
        if (-not (Test-WindowHas $lines $i 12 "(take|select)\s*:")) {
          Add-Warning $warnings "relation array" $path $lineNo "relation array without nearby take/select"
        }
      }
      if ($path -like "apps/web/e2e/*" -and $lines[$i] -match "page\.waitForResponse") {
        Add-Warning $warnings "SSR E2E anti-pattern" $path $lineNo "waitForResponse in E2E can be flaky for SSR-fetched pages"
      }
      if (($path -like "*safety*.ts" -or $path -like "*safety*.ps1") -and (Test-BroadAllowlistLine $lines[$i])) {
        Add-Warning $warnings "safety allowlist" $path $lineNo "broad dirty-path allowlist entry"
      }
    }
  }

  $diffLines = @(& git diff --no-ext-diff --unified=0) + @(& git diff --cached --no-ext-diff --unified=0)
  $diffPath = ""
  foreach ($line in $diffLines) {
    if ($line -match "^\+\+\+ b/(.+)$") { $diffPath = $Matches[1]; continue }
    if ($diffPath -eq "scripts/sec-post-write-review.ps1") { continue }
    if ($line -notmatch "^\+[^+]") { continue }
    if ($line -match "(?i)([A-Z0-9_]*(KEY|SECRET|TOKEN|PASSWORD|COOKIE|DATABASE_URL|PRIVATE_KEY)[A-Z0-9_]*)") {
      Add-Warning $warnings "secret-looking string" $diffPath 0 "secret-like key name '$($Matches[1])' appears in added diff text"
    } elseif ($line -match "(?i)(sk-[A-Za-z0-9]{16,}|-----BEGIN [A-Z ]*PRIVATE KEY-----)") {
      Add-Warning $warnings "secret-looking string" $diffPath 0 "secret-like value pattern appears in added diff text"
    }
  }
  Write-Host "Security post-write review (report-only)"
  Write-Host "No files were modified. Warnings are review signals, not failures."
  if ($warnings.Count -eq 0) {
    Write-Host "No review warnings found."
  } else {
    $warnings | Sort-Object Category, Path, Line | Format-Table -AutoSize Category, Path, Line, Reason
  }
  Write-Host "Summary: warnings=$($warnings.Count)"
} finally {
  Pop-Location
}
