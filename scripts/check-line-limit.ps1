# RTE: Reports repo files over the configured line limit and can enforce once legacy files are split.
# Boundary: read-only reporting; does not edit, delete, archive, stage, commit, push, or print file contents.
param(
  [int] $MaxLines = 100,
  [switch] $Enforce
)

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
  return (Get-Content -LiteralPath $Path).Count
}

function Get-RepoRelativePath {
  param([string] $FullName, [string] $RepoRoot)

  $resolved = (Resolve-Path -LiteralPath $FullName).Path
  $prefix = $RepoRoot.TrimEnd("\") + "\"
  if ($resolved.StartsWith($prefix, [System.StringComparison]::OrdinalIgnoreCase)) {
    return $resolved.Substring($prefix.Length).Replace("\", "/")
  }

  return $resolved.Replace("\", "/")
}

function Get-Category {
  param([string] $Path)

  if ($Path -like "docs/status/archive/*") { return "status archive" }
  if ($Path -like "docs/*") { return "docs" }
  if ($Path -like "apps/web/e2e/*.spec.ts") { return "e2e spec" }
  if ($Path -like "apps/web/e2e/helpers/*") { return "e2e helper" }
  if ($Path -like "scripts/*") { return "script" }
  if ($Path -like "apps/api/*") { return "api source" }
  if ($Path -like "apps/web/*") { return "web source" }
  return "other"
}

$repoRoot = (Get-RepoRoot).Replace("/", "\")
$extensions = @("*.ts", "*.tsx", "*.js", "*.jsx", "*.json", "*.md", "*.ps1")
$excludedPattern = "\\node_modules\\|\\.next\\|\\test-results\\|\\dist\\|\\coverage\\|\\.git\\"
$violations = New-Object System.Collections.Generic.List[object]

Push-Location $repoRoot
try {
  Get-ChildItem -Path "apps", "docs", "scripts" -Recurse -File -Include $extensions -ErrorAction SilentlyContinue |
    Where-Object { $_.FullName -notmatch $excludedPattern } |
    ForEach-Object {
      $relative = Get-RepoRelativePath -FullName $_.FullName -RepoRoot $repoRoot
      $lines = Get-LineCount -Path $_.FullName
      if ($lines -gt $MaxLines) {
        $violations.Add([pscustomobject]@{
          Lines = $lines
          Category = Get-Category -Path $relative
          Path = $relative
        })
      }
    }

  Write-Host "Line limit report"
  Write-Host "Max lines per file: $MaxLines"
  Write-Host "Mode: $(if ($Enforce) { "enforce" } else { "report-only" })"
  Write-Host "No files were modified."

  $violations |
    Sort-Object @{ Expression = { $_.Lines }; Descending = $true }, Path |
    Format-Table -AutoSize Lines, Category, Path

  $violations |
    Group-Object Category |
    Sort-Object Count -Descending |
    ForEach-Object {
      [pscustomobject]@{
        Category = $_.Name
        Count = $_.Count
        MaxLines = ($_.Group | Measure-Object Lines -Maximum).Maximum
      }
    } |
    Format-Table -AutoSize Category, Count, MaxLines

  Write-Host "Summary: over-limit=$($violations.Count)"

  if ($Enforce -and $violations.Count -gt 0) {
    throw "Line limit failed: $($violations.Count) files exceed $MaxLines lines."
  }
} finally {
  Pop-Location
}
