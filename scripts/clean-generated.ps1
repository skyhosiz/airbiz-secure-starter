# RTE: Cleans only known generated local artifacts that commonly appear after TypeScript and Playwright runs.
# Boundary: explicit safe cleanup only; no recursive repository cleanup and no source/spec/migration deletion.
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
  $lastRunPath = "apps/web/test-results/.last-run.json"
  $trackedLastRun = @(& git ls-files -- $lastRunPath)
  if ($trackedLastRun.Count -gt 0) {
    & git restore -- $lastRunPath
    if ($LASTEXITCODE -ne 0) {
      throw "Failed to restore $lastRunPath"
    }
    Write-Host "restored tracked artifact: $lastRunPath"
  } elseif (Test-Path -LiteralPath $lastRunPath) {
    Remove-Item -LiteralPath $lastRunPath -Force
    Write-Host "removed generated artifact: $lastRunPath"
  } else {
    Write-Host "generated artifact not present: $lastRunPath"
  }

  $generatedFiles = @(
    "apps/api/tsconfig.tsbuildinfo",
    "apps/web/tsconfig.tsbuildinfo"
  )

  foreach ($path in $generatedFiles) {
    if (Test-Path -LiteralPath $path) {
      Remove-Item -LiteralPath $path -Force
      Write-Host "removed generated artifact: $path"
    } else {
      Write-Host "generated artifact not present: $path"
    }
  }
} finally {
  Pop-Location
}
