<#
.SYNOPSIS
  Sync Haru Tools Origin-Root Discovery Bridge into minstar.github.io (Origin Root).
  Pure Windows PowerShell 5.1 (UTF-8 without BOM, safe preservation of existing personal homepage & robots.txt).
.DESCRIPTION
  Publishes origin-root crawler and AI agent discovery files from root-bridge\ into the
  GitHub Pages user site repository (https://minstar.github.io/):
    - robots.txt (preserves existing rules if present; appends Haru Tools Sitemap if missing)
    - ads.txt (syncs from root-bridge\ads.txt if present; preserves any extra existing entries)
    - llms.txt
    - .nojekyll (0-byte file so GitHub Pages serves .well-known/*)
    - a7f9c4e28b1d46e09c3a5f72e81b04d6.txt (IndexNow key)
    - .well-known\mcp.json & .well-known\ai-plugin.json
    - BingSiteAuth.xml (optional, when -BingVerifyCode is provided)
    - index.html (copied from index.fallback.html ONLY when target index.html does not exist;
      injects/updates Google, Naver, and Bing verification <meta> tags when codes are supplied)
.EXAMPLE
  powershell -ExecutionPolicy Bypass -File .\scripts\sync-root-github-io.ps1 -CloneIfMissing
.EXAMPLE
  powershell -ExecutionPolicy Bypass -File .\scripts\sync-root-github-io.ps1 -GoogleVerifyCode "abc" -NaverVerifyCode "def" -BingVerifyCode "123" -CommitAndPush
#>
param(
  [string]$TargetDir = "C:\Users\wjdal\minstar.github.io",
  [string]$RemoteUrl = "https://github.com/minstar/minstar.github.io.git",
  [string]$GoogleVerifyCode = "",
  [string]$NaverVerifyCode = "",
  [string]$BingVerifyCode = "",
  [switch]$CloneIfMissing,
  [switch]$CommitAndPush
)

$ErrorActionPreference = "Stop"
$utf8NoBom = New-Object System.Text.UTF8Encoding($false)
$repoRoot = Split-Path -Parent $PSScriptRoot
$bridgeDir = Join-Path $repoRoot "root-bridge"
$sitemapLine = "Sitemap: https://minstar.github.io/haru-tools/sitemap.xml"

if (-not (Test-Path -LiteralPath $bridgeDir -PathType Container)) {
  throw "Origin-root bridge directory not found: $bridgeDir"
}

function Invoke-GitSafe {
  param(
    [string[]]$GitArgs
  )
  $prevEap = $ErrorActionPreference
  $ErrorActionPreference = "Continue"
  try {
    $output = & git @GitArgs 2>&1
    $code = $LASTEXITCODE
  } finally {
    $ErrorActionPreference = $prevEap
  }
  return [PSCustomObject]@{
    ExitCode = $code
    Output   = ($output | ForEach-Object { [string]$_ }) -join "`n"
  }
}

function Write-Utf8NoBom {
  param(
    [string]$Path,
    [string]$Content
  )
  $parent = Split-Path -Parent $Path
  if ($parent -and -not (Test-Path -LiteralPath $parent -PathType Container)) {
    New-Item -ItemType Directory -Path $parent -Force | Out-Null
  }
  [System.IO.File]::WriteAllText($Path, $Content, $utf8NoBom)
}

function Escape-HtmlAttr {
  param([string]$Value)
  if ($null -eq $Value) { return "" }
  return $Value.Replace('&', '&amp;').Replace('"', '&quot;').Replace('<', '&lt;').Replace('>', '&gt;')
}

function Set-MetaVerificationTag {
  param(
    [string]$Html,
    [string]$MetaName,
    [string]$MetaContent
  )
  $escName = [regex]::Escape($MetaName)
  $escVal = Escape-HtmlAttr $MetaContent
  $tag = "<meta name=`"$MetaName`" content=`"$escVal`">"
  $pattern = "(?i)<meta\s+[^>]*name=`"$escName`"[^>]*>"
  if ([regex]::IsMatch($Html, $pattern)) {
    return [regex]::Replace($Html, $pattern, { param($m) $tag }, 1)
  }
  if ([regex]::IsMatch($Html, '(?i)</head>')) {
    return [regex]::Replace($Html, '(?i)</head>', { param($m) "$tag`n" + $m.Value }, 1)
  }
  return "$tag`n$Html"
}

$summary = New-Object System.Collections.Generic.List[string]

# 1. Prepare target directory (clone if requested & missing, else create)
if (-not (Test-Path -LiteralPath $TargetDir)) {
  if ($CloneIfMissing) {
    Write-Host "[INFO] Target directory missing. Cloning $RemoteUrl -> $TargetDir"
    $cloneRes = Invoke-GitSafe -GitArgs @("clone", $RemoteUrl, $TargetDir)
    if ($cloneRes.ExitCode -ne 0) {
      throw "git clone failed (exit $($cloneRes.ExitCode)): $($cloneRes.Output)"
    }
    [void]$summary.Add("repo: cloned $RemoteUrl -> $TargetDir")
  } else {
    New-Item -ItemType Directory -Path $TargetDir -Force | Out-Null
    [void]$summary.Add("dir: created $TargetDir")
  }
} else {
  [void]$summary.Add("dir: using existing $TargetDir")
}

# 2. Safely handle robots.txt (preserve existing rules, append Haru Tools Sitemap if missing)
$srcRobots = Join-Path $bridgeDir "robots.txt"
$dstRobots = Join-Path $TargetDir "robots.txt"
if (Test-Path -LiteralPath $dstRobots -PathType Leaf) {
  $existingRobots = [System.IO.File]::ReadAllText($dstRobots, [System.Text.Encoding]::UTF8)
  if ($existingRobots -match '(?im)^\s*Sitemap:\s*https://minstar\.github\.io/haru-tools/sitemap\.xml\s*$') {
    [void]$summary.Add("robots.txt: preserved existing file (Haru Tools Sitemap already declared)")
  } else {
    $trimmed = $existingRobots.TrimEnd("`r", "`n")
    $updatedRobots = if ([string]::IsNullOrEmpty($trimmed)) {
      "$sitemapLine`n"
    } else {
      "$trimmed`n`n$sitemapLine`n"
    }
    Write-Utf8NoBom -Path $dstRobots -Content $updatedRobots
    [void]$summary.Add("robots.txt: preserved existing rules and appended $sitemapLine")
  }
} else {
  $robotsContent = [System.IO.File]::ReadAllText($srcRobots, [System.Text.Encoding]::UTF8)
  Write-Utf8NoBom -Path $dstRobots -Content $robotsContent
  [void]$summary.Add("robots.txt: copied from root-bridge/robots.txt")
}

# 2b. Safely handle ads.txt (sync from root-bridge/ads.txt if present; preserve any extra lines in existing ads.txt)
$srcAds = Join-Path $bridgeDir "ads.txt"
$dstAds = Join-Path $TargetDir "ads.txt"
if (Test-Path -LiteralPath $srcAds -PathType Leaf) {
  $srcAdsLines = @(
    [System.IO.File]::ReadAllText($srcAds, [System.Text.Encoding]::UTF8) -split "\r?\n" |
      ForEach-Object { $_.Trim() } |
      Where-Object { $_ -ne "" }
  )
  if ($srcAdsLines.Count -gt 0) {
    if (Test-Path -LiteralPath $dstAds -PathType Leaf) {
      $existingAdsText = [System.IO.File]::ReadAllText($dstAds, [System.Text.Encoding]::UTF8)
      $existingAdsLines = @(
        $existingAdsText -split "\r?\n" |
          ForEach-Object { $_.Trim() } |
          Where-Object { $_ -ne "" }
      )
      $existingSet = New-Object 'System.Collections.Generic.HashSet[string]' ([System.StringComparer]::OrdinalIgnoreCase)
      foreach ($el in $existingAdsLines) { [void]$existingSet.Add($el) }
      $missingLines = New-Object System.Collections.Generic.List[string]
      foreach ($sl in $srcAdsLines) {
        if (-not $existingSet.Contains($sl)) {
          [void]$missingLines.Add($sl)
        }
      }
      if ($missingLines.Count -eq 0) {
        [void]$summary.Add("ads.txt: preserved existing file (all root-bridge/ads.txt entries already present)")
      } else {
        $trimmedAds = $existingAdsText.TrimEnd("`r", "`n")
        $appended = ($missingLines.ToArray()) -join "`n"
        $updatedAds = if ([string]::IsNullOrEmpty($trimmedAds)) {
          "$appended`n"
        } else {
          "$trimmedAds`n$appended`n"
        }
        Write-Utf8NoBom -Path $dstAds -Content $updatedAds
        [void]$summary.Add("ads.txt: preserved existing entries and appended $($missingLines.Count) line(s) from root-bridge/ads.txt")
      }
    } else {
      $adsOut = ($srcAdsLines -join "`n") + "`n"
      Write-Utf8NoBom -Path $dstAds -Content $adsOut
      $adsBytes = (Get-Item -LiteralPath $dstAds).Length
      [void]$summary.Add("ads.txt: synced from root-bridge/ads.txt UTF-8 no BOM ($adsBytes bytes)")
    }
  }
}

# 3. Copy discovery files (UTF-8 no BOM)
$copyFiles = @(
  @{ Rel = "llms.txt"; ExactTrim = $false },
  @{ Rel = ".nojekyll"; ExactTrim = $false },
  @{ Rel = "a7f9c4e28b1d46e09c3a5f72e81b04d6.txt"; ExactTrim = $true },
  @{ Rel = ".well-known\mcp.json"; ExactTrim = $false },
  @{ Rel = ".well-known\ai-plugin.json"; ExactTrim = $false },
  @{ Rel = ".well-known\agent-card.json"; ExactTrim = $false },
  @{ Rel = ".well-known\agent.json"; ExactTrim = $false },
  @{ Rel = ".well-known\skills\index.json"; ExactTrim = $false }
)

foreach ($item in $copyFiles) {
  $srcPath = Join-Path $bridgeDir $item.Rel
  $dstPath = Join-Path $TargetDir $item.Rel
  if (-not (Test-Path -LiteralPath $srcPath -PathType Leaf)) {
    throw "Required bridge file missing: $srcPath"
  }
  $text = [System.IO.File]::ReadAllText($srcPath, [System.Text.Encoding]::UTF8)
  if ($item.ExactTrim) {
    $text = $text.Trim()
  }
  Write-Utf8NoBom -Path $dstPath -Content $text
  $byteLen = (Get-Item -LiteralPath $dstPath).Length
  [void]$summary.Add("$($item.Rel.Replace('\','/')): synced UTF-8 no BOM ($byteLen bytes)")
}

# 4. Optional BingSiteAuth.xml
$bingTrim = $BingVerifyCode.Trim()
if ($bingTrim -ne "") {
  $bingXmlPath = Join-Path $TargetDir "BingSiteAuth.xml"
  $bingEsc = Escape-HtmlAttr $bingTrim
  $bingXml = "<?xml version=`"1.0`"?>`n<users>`n`t<user>$bingEsc</user>`n</users>`n"
  Write-Utf8NoBom -Path $bingXmlPath -Content $bingXml
  [void]$summary.Add("BingSiteAuth.xml: generated for Bing verification code")
}

# 5. Safe index.html handling (ONLY copy fallback if missing; never overwrite existing homepage!)
$srcFallback = Join-Path $bridgeDir "index.fallback.html"
$dstIndex = Join-Path $TargetDir "index.html"
$indexCreated = $false
if (-not (Test-Path -LiteralPath $dstIndex -PathType Leaf)) {
  $fallbackHtml = [System.IO.File]::ReadAllText($srcFallback, [System.Text.Encoding]::UTF8)
  Write-Utf8NoBom -Path $dstIndex -Content $fallbackHtml
  $indexCreated = $true
  [void]$summary.Add("index.html: created from root-bridge/index.fallback.html (no prior index.html existed)")
} else {
  [void]$summary.Add("index.html: preserved existing personal homepage (not overwritten)")
}

# Inject/update verification <meta> tags into index.html if codes were provided
$googleTrim = $GoogleVerifyCode.Trim()
$naverTrim = $NaverVerifyCode.Trim()
if ((Test-Path -LiteralPath $dstIndex -PathType Leaf) -and (($googleTrim -ne "") -or ($naverTrim -ne "") -or ($bingTrim -ne ""))) {
  $idxHtml = [System.IO.File]::ReadAllText($dstIndex, [System.Text.Encoding]::UTF8)
  $injected = New-Object System.Collections.Generic.List[string]
  if ($googleTrim -ne "") {
    $idxHtml = Set-MetaVerificationTag -Html $idxHtml -MetaName "google-site-verification" -MetaContent $googleTrim
    [void]$injected.Add("google-site-verification")
  }
  if ($naverTrim -ne "") {
    $idxHtml = Set-MetaVerificationTag -Html $idxHtml -MetaName "naver-site-verification" -MetaContent $naverTrim
    [void]$injected.Add("naver-site-verification")
  }
  if ($bingTrim -ne "") {
    $idxHtml = Set-MetaVerificationTag -Html $idxHtml -MetaName "msvalidate.01" -MetaContent $bingTrim
    [void]$injected.Add("msvalidate.01")
  }
  Write-Utf8NoBom -Path $dstIndex -Content $idxHtml
  [void]$summary.Add("index.html meta tags updated: $($injected -join ', ')")
}

# 6. Optional git stage, commit, and push
if ($CommitAndPush) {
  $gitDir = Join-Path $TargetDir ".git"
  if (Test-Path -LiteralPath $gitDir) {
    $addRes = Invoke-GitSafe -GitArgs @("-C", $TargetDir, "add", "-A")
    if ($addRes.ExitCode -ne 0) {
      throw "git add failed (exit $($addRes.ExitCode)): $($addRes.Output)"
    }
    $statusRes = Invoke-GitSafe -GitArgs @("-C", $TargetDir, "status", "--porcelain")
    if ($statusRes.ExitCode -ne 0) {
      throw "git status failed (exit $($statusRes.ExitCode)): $($statusRes.Output)"
    }
    if ([string]::IsNullOrWhiteSpace($statusRes.Output)) {
      [void]$summary.Add("git: working tree clean (no changes to commit or push)")
    } else {
      $commitMsg = "Sync Haru Tools origin-root discovery bridge (robots, ads.txt, llms, .well-known, IndexNow)"
      $commitRes = Invoke-GitSafe -GitArgs @("-C", $TargetDir, "commit", "-m", $commitMsg)
      if ($commitRes.ExitCode -ne 0) {
        throw "git commit failed (exit $($commitRes.ExitCode)): $($commitRes.Output)"
      }
      $pushRes = Invoke-GitSafe -GitArgs @("-C", $TargetDir, "push")
      if ($pushRes.ExitCode -ne 0) {
        throw "git push failed (exit $($pushRes.ExitCode)): $($pushRes.Output)"
      }
      [void]$summary.Add("git: committed and pushed updates cleanly to origin")
    }
  } else {
    Write-Warning "CommitAndPush was requested, but $gitDir does not exist. Skipping git commit/push."
    [void]$summary.Add("git: skipped (.git directory not found in $TargetDir)")
  }
}

Write-Host ""
Write-Host "=== Haru Tools Origin-Root Bridge Sync Summary ==="
Write-Host "Source : $bridgeDir"
Write-Host "Target : $TargetDir"
foreach ($line in $summary) {
  Write-Host "  [OK] $line"
}
Write-Host "=================================================="
