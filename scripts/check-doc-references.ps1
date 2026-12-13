$ErrorActionPreference = "Stop"

$repoRoot = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
$sourceFiles = @(
  Join-Path $repoRoot "AGENTS.md"
  Join-Path $repoRoot "README.md"
) + @(
  Get-ChildItem (Join-Path $repoRoot "docs") -Recurse -File -Filter "*.md" |
    Select-Object -ExpandProperty FullName
)

$missing = New-Object System.Collections.Generic.List[string]
$seen = New-Object "System.Collections.Generic.HashSet[string]"

function Test-SkippedTarget {
  param([string] $Target)

  return (
    [string]::IsNullOrWhiteSpace($Target) -or
    $Target.StartsWith("#") -or
    $Target -match "^[a-zA-Z][a-zA-Z0-9+.-]*:"
  )
}

function Resolve-ReferencePath {
  param(
    [string] $SourceFile,
    [string] $Target
  )

  $cleanTarget = ($Target -split "#", 2)[0]
  $cleanTarget = ($cleanTarget -split "\?", 2)[0]

  if (Test-SkippedTarget $cleanTarget) {
    return $null
  }

  if ($cleanTarget.StartsWith("/")) {
    return Join-Path $repoRoot $cleanTarget.TrimStart("/")
  }

  if ($cleanTarget -match "^(AGENTS\.md|docs/)") {
    return Join-Path $repoRoot $cleanTarget
  }

  return Join-Path (Split-Path -Parent $SourceFile) $cleanTarget
}

function Test-Reference {
  param(
    [string] $SourceFile,
    [int] $LineNumber,
    [string] $Target
  )

  if (Test-SkippedTarget $Target) {
    return
  }

  $candidate = Resolve-ReferencePath -SourceFile $SourceFile -Target $Target
  if ($null -eq $candidate) {
    return
  }

  $key = "$SourceFile`:$LineNumber`:$Target"
  if (-not $seen.Add($key)) {
    return
  }

  if (-not (Test-Path -LiteralPath $candidate)) {
    $relativeSource = $SourceFile.Substring($repoRoot.Length + 1)
    $missing.Add("$relativeSource`:$LineNumber -> $Target")
  }
}

$markdownLinkPattern = '\[[^\]]+\]\((?<target>[^)]+)\)'
$inlinePathPattern = '`(?<target>(?:AGENTS\.md|docs/[A-Za-z0-9_./-]+\.md))`'
$barePathPattern = '(?<![`A-Za-z0-9_./-])(?<target>(?:AGENTS\.md|docs/[A-Za-z0-9_./-]+\.md))(?![`A-Za-z0-9_./-])'

foreach ($file in $sourceFiles) {
  $lineNumber = 0

  foreach ($line in Get-Content -LiteralPath $file) {
    $lineNumber++

    foreach ($match in [regex]::Matches($line, $markdownLinkPattern)) {
      $target = $match.Groups["target"].Value.Trim()
      Test-Reference -SourceFile $file -LineNumber $lineNumber -Target $target
    }

    foreach ($match in [regex]::Matches($line, $inlinePathPattern)) {
      $target = $match.Groups["target"].Value.Trim()
      if ($target -cne 'docs/status/archive/YYYY-MM.md') {
        Test-Reference -SourceFile $file -LineNumber $lineNumber -Target $target
      }
    }

    foreach ($match in [regex]::Matches($line, $barePathPattern)) {
      $target = $match.Groups["target"].Value.Trim()
      Test-Reference -SourceFile $file -LineNumber $lineNumber -Target $target
    }
  }
}

if ($missing.Count -gt 0) {
  Write-Error ("Broken documentation references found:`n" + ($missing -join "`n"))
}

Write-Host "Documentation references OK: checked $($sourceFiles.Count) files."
