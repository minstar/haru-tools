<#
.SYNOPSIS
  Haru Tools (하루도구) 187-Tool GEO Readiness Automated Verification Gate
  Pure Windows PowerShell 5.1 + Node.js stdio JSON-RPC smoke test.
.DESCRIPTION
  Verifies all release gates for the 135 KO + 52 EN (187-tool) + 7 Bilingual Topic Hubs (4 KO + 3 EN) GEO release:
    1. Exact HTML counts (135 KO calculators, 52 EN calculators, 4 KO Topic Hubs, 3 EN Topic Hubs)
    2. Zero SSR corruption across ALL root & en/ HTML files + index.html card regex match (135)
    3. Zero broken internal href links across ALL root & en/ HTML files
    4. Valid JSON-LD (<script type="application/ld+json">) across all calculators, KO & EN hubs, index.html, en/index.html, advertise.html
    5. Valid JSON & 135/52 count consistency across tools.json, openapi.json, api/v1/*, .well-known/*, mcp-server/server.json,
       root-bridge/.well-known/*, tiered XML validation for sitemap.xml (<priority> 0.3 & 0.9) & feed.xml, and 7+ root-bridge files (incl. ads.txt)
    6. Zero illegal ASCII control characters or corrupted patterns in mcp-server/SUBMISSION-KIT.md
    7. Live stdio JSON-RPC smoke test via node against mcp-server/index.mjs
  Exits with code 0 ONLY if all checks pass; exits with code 1 with a clear failure list otherwise.
#>
$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot
$enDir = Join-Path $root "en"
$expectedKo = 148
$expectedEn = 65
$expectedTotal = $expectedKo + $expectedEn
$failures = New-Object System.Collections.Generic.List[string]

function Add-Failure {
  param([string]$Section, [string]$Message)
  [void]$failures.Add("[$Section] $Message")
}

function Read-Utf8Text {
  param([string]$Path)
  return [System.IO.File]::ReadAllText($Path, [System.Text.Encoding]::UTF8)
}

function Parse-JsonFile {
  param([string]$Path, [string]$Section)
  if (-not (Test-Path -LiteralPath $Path -PathType Leaf)) {
    Add-Failure $Section "Missing required JSON file: $Path"
    return $null
  }
  try {
    $raw = Read-Utf8Text $Path
    return ($raw | ConvertFrom-Json)
  } catch {
    Add-Failure $Section "Invalid JSON in ${Path}: $($_.Exception.Message)"
    return $null
  }
}

Write-Host "=== Haru Tools $expectedTotal-Tool GEO Readiness Verification ==="
Write-Host "Workspace: $root"
Write-Host ""

# ==============================================================================
# 1. Exact HTML Counts (135 KO, 52 EN, 4 KO Hubs, 3 EN Hubs)
# ==============================================================================
$rootHtmlFiles = @(Get-ChildItem -LiteralPath $root -Filter "*.html" -File | Sort-Object Name)
$enHtmlFiles = if (Test-Path -LiteralPath $enDir -PathType Container) {
  @(Get-ChildItem -LiteralPath $enDir -Filter "*.html" -File | Sort-Object Name)
} else {
  @()
}

$koExcluded = @("index.html", "about.html", "stats.html", "advertise.html", "widgets.html")
$koCalcFiles = @($rootHtmlFiles | Where-Object {
  ($_.Name -notin $koExcluded) -and ($_.Name -notmatch '^google.*\.html$') -and ($_.Name -notmatch '^hub-') -and ($_.Name -notmatch '^table-')
})
$enCalcFiles = @($enHtmlFiles | Where-Object { ($_.Name -notin @("index.html", "widgets.html")) -and ($_.Name -notmatch '^hub-') -and ($_.Name -notmatch '^table-') })
$hubFiles = @($rootHtmlFiles | Where-Object { $_.Name -match '^hub-.*\.html$' })
$enHubFiles = @($enHtmlFiles | Where-Object { $_.Name -match '^hub-.*\.html$' })
$tableFiles = @($rootHtmlFiles | Where-Object { $_.Name -match '^table-.*\.html$' })
$enTableFiles = @($enHtmlFiles | Where-Object { $_.Name -match '^table-.*\.html$' })

if ($koCalcFiles.Count -ne $expectedKo) {
  Add-Failure "HTML-Counts" "Expected $expectedKo KO calculators, found $($koCalcFiles.Count)"
}
if ($enCalcFiles.Count -ne $expectedEn) {
  Add-Failure "HTML-Counts" "Expected $expectedEn EN calculators, found $($enCalcFiles.Count)"
}
if ($hubFiles.Count -ne 4) {
  Add-Failure "HTML-Counts" "Expected 4 KO Topic Hubs (hub-*.html), found $($hubFiles.Count)"
}
if ($enHubFiles.Count -ne 3) {
  Add-Failure "HTML-Counts" "Expected 3 EN Topic Hubs (en/hub-*.html), found $($enHubFiles.Count)"
}
if ($tableFiles.Count -ne 10) {
  Add-Failure "HTML-Counts" "Expected 10 KO Master Lookup Tables (table-*.html), found $($tableFiles.Count)"
}
if ($enTableFiles.Count -ne 10) {
  Add-Failure "HTML-Counts" "Expected 10 EN Master Lookup Tables (en/table-*.html), found $($enTableFiles.Count)"
}
Write-Host "[1/7] HTML counts: KO=$($koCalcFiles.Count)/$expectedKo, EN=$($enCalcFiles.Count)/$expectedEn, KO-Hubs=$($hubFiles.Count)/4, EN-Hubs=$($enHubFiles.Count)/3, KO-Tables=$($tableFiles.Count)/10, EN-Tables=$($enTableFiles.Count)/10"

# ==============================================================================
# 2. Zero SSR Corruption Across ALL Root & en/ HTML Files + index.html Card Check
# ==============================================================================
$allHtmlFiles = @($rootHtmlFiles) + @($enHtmlFiles)
$ssrIssues = 0
foreach ($f in $allHtmlFiles) {
  $rel = $f.FullName.Substring($root.Length + 1).Replace('\', '/')
  $html = Read-Utf8Text $f.FullName
  $lvCount = ([regex]::Matches($html, 'id="livevalue"')).Count
  if ($lvCount -gt 1) {
    Add-Failure "SSR-Integrity" "$rel has $lvCount occurrences of id=`"livevalue`" (must be <= 1)"
    $ssrIssues++
  }
  if ($html.Contains('</dl>.') -or $html.Contains('</dl>$')) {
    Add-Failure "SSR-Integrity" "$rel contains corrupted </dl>. or </dl>$ sequence"
    $ssrIssues++
  }
  if ($html.Contains('<span> 구독 vs')) {
    Add-Failure "SSR-Integrity" "$rel contains corrupted '<span> 구독 vs' (missing `$200)"
    $ssrIssues++
  }
}

$indexPath = Join-Path $root "index.html"
if (Test-Path -LiteralPath $indexPath -PathType Leaf) {
  $indexHtml = Read-Utf8Text $indexPath
  if (-not $indexHtml.Contains('$200 구독 vs BYOK API')) {
    Add-Failure "SSR-Integrity" "index.html missing literal string '`$200 구독 vs BYOK API'"
    $ssrIssues++
  }
  $cardRegex = '(?s)<article class="card"[^>]*?data-id="(\d+)"[^>]*?data-cat="([^"]+)"[^>]*?data-words="([^"]*)"[^>]*?>.*?<h3><a href="([^"]+?)\.html">([^<]+)</a></h3><p>([^<]+)</p><div class="low"><span>([^<]+)</span>'
  $cardMatches = [regex]::Matches($indexHtml, $cardRegex)
  if ($cardMatches.Count -ne $expectedKo) {
    Add-Failure "SSR-Integrity" "index.html matched $($cardMatches.Count) cards via build-geo.ps1 card regex (expected $expectedKo)"
    $ssrIssues++
  }
} else {
  Add-Failure "SSR-Integrity" "index.html not found"
  $ssrIssues++
}
Write-Host "[2/7] SSR corruption & index.html card regex scan: $($allHtmlFiles.Count) HTML files checked ($ssrIssues issue(s))"

# ==============================================================================
# 3. Zero Broken Internal href Links Across ALL Root & en/ HTML Files
# ==============================================================================
$brokenLinkCount = 0
foreach ($f in $allHtmlFiles) {
  $rel = $f.FullName.Substring($root.Length + 1).Replace('\', '/')
  $html = Read-Utf8Text $f.FullName
  $noScripts = [regex]::Replace($html, '(?is)<script\b[^>]*>.*?</script>', '')
  $baseDir = $f.DirectoryName
  foreach ($m in [regex]::Matches($noScripts, 'href="([^"#?]+)"')) {
    $href = $m.Groups[1].Value.Trim()
    if ([string]::IsNullOrWhiteSpace($href)) { continue }
    if ($href -match '^(?i)(https?:|mailto:|tel:|javascript:|data:|//)') { continue }

    $targetRel = $href
    $resolveBase = $baseDir
    if ($targetRel.StartsWith('/haru-tools/')) {
      $resolveBase = $root
      $targetRel = $targetRel.Substring('/haru-tools/'.Length)
    } elseif ($targetRel.StartsWith('/')) {
      $resolveBase = $root
      $targetRel = $targetRel.TrimStart('/')
    }

    if ($targetRel -eq '' -or $targetRel -eq '.' -or $targetRel -eq './') {
      $candidate = Join-Path $resolveBase 'index.html'
    } elseif ($targetRel.EndsWith('/')) {
      $candidate = Join-Path (Join-Path $resolveBase ($targetRel.Replace('/', '\'))) 'index.html'
    } else {
      $candidate = Join-Path $resolveBase ($targetRel.Replace('/', '\'))
    }

    $resolved = [System.IO.Path]::GetFullPath($candidate)
    if (Test-Path -LiteralPath $resolved -PathType Container) {
      $resolved = Join-Path $resolved 'index.html'
    }
    if (-not (Test-Path -LiteralPath $resolved -PathType Leaf)) {
      Add-Failure "Internal-Links" "Broken href in $rel -> '$href' (resolved: $resolved)"
      $brokenLinkCount++
    }
  }
}
Write-Host "[3/7] Internal href link check across $($allHtmlFiles.Count) HTML files: $brokenLinkCount broken link(s)"

# ==============================================================================
# 4. Valid JSON-LD on Every Calculator, Hub, index.html, en/index.html, advertise.html
# ==============================================================================
$jsonLdTargets = New-Object System.Collections.Generic.List[System.IO.FileInfo]
foreach ($f in $koCalcFiles)  { [void]$jsonLdTargets.Add($f) }
foreach ($f in $enCalcFiles)  { [void]$jsonLdTargets.Add($f) }
foreach ($f in $hubFiles)     { [void]$jsonLdTargets.Add($f) }
foreach ($f in $enHubFiles)   { [void]$jsonLdTargets.Add($f) }
foreach ($f in $tableFiles)   { [void]$jsonLdTargets.Add($f) }
foreach ($f in $enTableFiles) { [void]$jsonLdTargets.Add($f) }
foreach ($extra in @("index.html", "en\index.html", "advertise.html", "widgets.html", "en\widgets.html")) {
  $ep = Join-Path $root $extra
  if (Test-Path -LiteralPath $ep -PathType Leaf) {
    [void]$jsonLdTargets.Add((Get-Item -LiteralPath $ep))
  } else {
    Add-Failure "JSON-LD" "Missing expected JSON-LD target page: $extra"
  }
}

$jsonLdErrors = 0
foreach ($tf in $jsonLdTargets) {
  $rel = $tf.FullName.Substring($root.Length + 1).Replace('\', '/')
  $html = Read-Utf8Text $tf.FullName
  $blocks = [regex]::Matches($html, '(?is)<script\s+type="application/ld\+json"\s*>(.*?)</script>')
  if ($blocks.Count -lt 1) {
    Add-Failure "JSON-LD" "$rel has no <script type=`"application/ld+json`"> block"
    $jsonLdErrors++
    continue
  }
  $bIdx = 0
  foreach ($b in $blocks) {
    $bIdx++
    $payload = $b.Groups[1].Value.Trim()
    try {
      $null = $payload | ConvertFrom-Json
    } catch {
      Add-Failure "JSON-LD" "$rel JSON-LD block #$bIdx failed ConvertFrom-Json: $($_.Exception.Message)"
      $jsonLdErrors++
    }
  }
}
Write-Host "[4/7] JSON-LD validation: $($jsonLdTargets.Count) pages checked ($jsonLdErrors error(s))"

# ==============================================================================
# 5. JSON, XML, Count Consistency (135 KO / 52 EN), and root-bridge/ Completeness
# ==============================================================================
# 5a. tools.json
$toolsObj = Parse-JsonFile (Join-Path $root "tools.json") "JSON-Consistency"
if ($null -ne $toolsObj) {
  $koArrCount = if ($toolsObj.tools) { @($toolsObj.tools).Count } else { 0 }
  $enArrCount = if ($toolsObj.englishTools) { @($toolsObj.englishTools).Count } else { 0 }
  if ($koArrCount -ne $expectedKo) { Add-Failure "JSON-Consistency" "tools.json tools.Count is $koArrCount (expected $expectedKo)" }
  if ($enArrCount -ne $expectedEn) { Add-Failure "JSON-Consistency" "tools.json englishTools.Count is $enArrCount (expected $expectedEn)" }
  if ($null -ne $toolsObj.totalKoreanTools -and [int]$toolsObj.totalKoreanTools -ne $expectedKo) {
    Add-Failure "JSON-Consistency" "tools.json totalKoreanTools is $($toolsObj.totalKoreanTools) (expected $expectedKo)"
  }
  if ($null -ne $toolsObj.totalEnglishTools -and [int]$toolsObj.totalEnglishTools -ne $expectedEn) {
    Add-Failure "JSON-Consistency" "tools.json totalEnglishTools is $($toolsObj.totalEnglishTools) (expected $expectedEn)"
  }
}

# 5b. openapi.json
$openApiObj = Parse-JsonFile (Join-Path $root "openapi.json") "JSON-Consistency"
if ($null -ne $openApiObj) {
  $pathNames = @($openApiObj.paths.PSObject.Properties | ForEach-Object { $_.Name })
  $htmlPaths = @($pathNames | Where-Object { $_ -match '^/[^/]+\.html$' })
  if ($htmlPaths.Count -ne $expectedKo) {
    Add-Failure "JSON-Consistency" "openapi.json has $($htmlPaths.Count) calculator HTML paths (expected $expectedKo)"
  }
  foreach ($reqPath in @("/api/v1/index.json", "/api/v1/benchmarks.json", "/api/v1/live-market.json", "/api/v1/cheongyak-radar.json", "/api/v1/tools/{slug}.json")) {
    if ($reqPath -notin $pathNames) {
      Add-Failure "JSON-Consistency" "openapi.json missing required path '$reqPath'"
    }
  }
  $oaDesc = [string]$openApiObj.info.description
  if (($oaDesc -notmatch "\b$expectedKo\b") -or ($oaDesc -notmatch "\b$expectedEn\b")) {
    Add-Failure "JSON-Consistency" "openapi.json info.description does not reflect $expectedKo KO / $expectedEn EN"
  }
}

# 5c. api/v1/index.json
$apiIdxObj = Parse-JsonFile (Join-Path $root "api\v1\index.json") "JSON-Consistency"
if ($null -ne $apiIdxObj) {
  if ([int]$apiIdxObj.counts.korean_calculators -ne $expectedKo) {
    Add-Failure "JSON-Consistency" "api/v1/index.json counts.korean_calculators is $($apiIdxObj.counts.korean_calculators) (expected $expectedKo)"
  }
  if ([int]$apiIdxObj.counts.english_calculators -ne $expectedEn) {
    Add-Failure "JSON-Consistency" "api/v1/index.json counts.english_calculators is $($apiIdxObj.counts.english_calculators) (expected $expectedEn)"
  }
  if (@($apiIdxObj.korean_calculators).Count -ne $expectedKo) {
    Add-Failure "JSON-Consistency" "api/v1/index.json korean_calculators array has $(@($apiIdxObj.korean_calculators).Count) items (expected $expectedKo)"
  }
  if (@($apiIdxObj.english_calculators).Count -ne $expectedEn) {
    Add-Failure "JSON-Consistency" "api/v1/index.json english_calculators array has $(@($apiIdxObj.english_calculators).Count) items (expected $expectedEn)"
  }
}

# 5d. api/v1/benchmarks.json, live-market.json, cheongyak-radar.json
$benchObj = Parse-JsonFile (Join-Path $root "api\v1\benchmarks.json") "JSON-Consistency"
if ($null -ne $benchObj) {
  foreach ($sec in @("finance", "housing", "aiFinOps", "koreaTravel")) {
    if ($null -eq $benchObj.$sec) {
      Add-Failure "JSON-Consistency" "api/v1/benchmarks.json missing section '$sec'"
    }
  }
}

$liveObj = Parse-JsonFile (Join-Path $root "api\v1\live-market.json") "JSON-Consistency"
if ($null -ne $liveObj) {
  if ($null -eq $liveObj.fx -or $null -eq $liveObj.koreaFinanceRates -or @($liveObj.llmModels).Count -lt 4) {
    Add-Failure "JSON-Consistency" "api/v1/live-market.json missing expected fx / koreaFinanceRates / llmModels data"
  }
}

$radarObj = Parse-JsonFile (Join-Path $root "api\v1\cheongyak-radar.json") "JSON-Consistency"
if ($null -ne $radarObj) {
  if (@($radarObj.complexes).Count -lt 1) {
    Add-Failure "JSON-Consistency" "api/v1/cheongyak-radar.json has no complexes entries"
  }
}

# 5e. api/v1/tools/*.json (135 files, all valid JSON)
$apiToolsDir = Join-Path $root "api\v1\tools"
if (-not (Test-Path -LiteralPath $apiToolsDir -PathType Container)) {
  Add-Failure "JSON-Consistency" "Missing directory: api\v1\tools"
} else {
  $toolJsonFiles = @(Get-ChildItem -LiteralPath $apiToolsDir -Filter "*.json" -File)
  if ($toolJsonFiles.Count -ne $expectedKo) {
    Add-Failure "JSON-Consistency" "api/v1/tools/*.json count is $($toolJsonFiles.Count) (expected $expectedKo)"
  }
  foreach ($tjf in $toolJsonFiles) {
    $null = Parse-JsonFile $tjf.FullName "JSON-Consistency"
  }
}

# 5f. .well-known/mcp.json & .well-known/ai-plugin.json
$wkMcp = Parse-JsonFile (Join-Path $root ".well-known\mcp.json") "JSON-Consistency"
if ($null -ne $wkMcp) {
  $desc = [string]$wkMcp.description
  if (($desc -notmatch "\b$expectedKo\b") -or ($desc -notmatch "\b$expectedEn\b")) {
    Add-Failure "JSON-Consistency" ".well-known/mcp.json description does not reflect $expectedKo KO / $expectedEn EN"
  }
}

$wkPlugin = Parse-JsonFile (Join-Path $root ".well-known\ai-plugin.json") "JSON-Consistency"
if ($null -ne $wkPlugin) {
  foreach ($field in @("description_for_human", "description_for_model")) {
    $val = [string]$wkPlugin.$field
    if (($val -notmatch "\b$expectedKo\b") -or ($val -notmatch "\b$expectedEn\b")) {
      Add-Failure "JSON-Consistency" ".well-known/ai-plugin.json $field does not reflect $expectedKo KO / $expectedEn EN"
    }
  }
}

# 5g. mcp-server/server.json
$serverJson = Parse-JsonFile (Join-Path $root "mcp-server\server.json") "JSON-Consistency"
if ($null -ne $serverJson) {
  $sDesc = [string]$serverJson.description
  if (($sDesc -notmatch "\b$expectedKo\b") -or ($sDesc -notmatch "\b$expectedEn\b")) {
    Add-Failure "JSON-Consistency" "mcp-server/server.json description does not reflect $expectedKo KO / $expectedEn EN"
  }
  $pubMeta = $serverJson._meta.'io.modelcontextprotocol.registry/publisher-provided'
  if ($null -ne $pubMeta -and $null -ne $pubMeta.catalog) {
    if ([int]$pubMeta.catalog.koreanCalculators -ne $expectedKo) {
      Add-Failure "JSON-Consistency" "mcp-server/server.json catalog.koreanCalculators is $($pubMeta.catalog.koreanCalculators) (expected $expectedKo)"
    }
    if ([int]$pubMeta.catalog.englishCalculators -ne $expectedEn) {
      Add-Failure "JSON-Consistency" "mcp-server/server.json catalog.englishCalculators is $($pubMeta.catalog.englishCalculators) (expected $expectedEn)"
    }
    if ([int]$pubMeta.catalog.totalCalculators -ne $expectedTotal) {
      Add-Failure "JSON-Consistency" "mcp-server/server.json catalog.totalCalculators is $($pubMeta.catalog.totalCalculators) (expected $expectedTotal)"
    }
  }
}

# 5h. root-bridge/ (7+ expected files including optional ads.txt + JSON validation)
$bridgeExpected = @(
  "root-bridge\robots.txt",
  "root-bridge\llms.txt",
  "root-bridge\.nojekyll",
  "root-bridge\a7f9c4e28b1d46e09c3a5f72e81b04d6.txt",
  "root-bridge\.well-known\mcp.json",
  "root-bridge\.well-known\ai-plugin.json",
  "root-bridge\index.fallback.html"
)
foreach ($bf in $bridgeExpected) {
  $bp = Join-Path $root $bf
  if (-not (Test-Path -LiteralPath $bp -PathType Leaf)) {
    Add-Failure "Root-Bridge" "Missing expected bridge file: $bf"
  }
}
$bridgeAllFiles = @(Get-ChildItem -LiteralPath (Join-Path $root "root-bridge") -Recurse -File -Force -ErrorAction SilentlyContinue)
if ($bridgeAllFiles.Count -lt 7) {
  Add-Failure "Root-Bridge" "root-bridge/ contains $($bridgeAllFiles.Count) files (expected 7+)"
}

$rbKeyPath = Join-Path $root "root-bridge\a7f9c4e28b1d46e09c3a5f72e81b04d6.txt"
if (Test-Path -LiteralPath $rbKeyPath -PathType Leaf) {
  $keyRaw = Read-Utf8Text $rbKeyPath
  if ($keyRaw -ne "a7f9c4e28b1d46e09c3a5f72e81b04d6") {
    Add-Failure "Root-Bridge" "root-bridge IndexNow key file has unexpected content or trailing characters"
  }
}

$rbMcp = Parse-JsonFile (Join-Path $root "root-bridge\.well-known\mcp.json") "Root-Bridge"
if ($null -ne $rbMcp) {
  if ([string]$rbMcp.version -notmatch '^([2-9]\.\d+\.\d+|1\.[3-9]\.\d+)$') {
    Add-Failure "Root-Bridge" "root-bridge/.well-known/mcp.json version is '$($rbMcp.version)' (expected >= '1.3.0')"
  }
  $rbDesc = [string]$rbMcp.description
  if (($rbDesc -notmatch "\b$expectedKo\b") -or ($rbDesc -notmatch "\b$expectedEn\b")) {
    Add-Failure "Root-Bridge" "root-bridge/.well-known/mcp.json description does not reflect $expectedKo KO / $expectedEn EN"
  }
  if ([string]$rbMcp.discovery.live_market -ne "https://minstar.github.io/haru-tools/api/v1/live-market.json") {
    Add-Failure "Root-Bridge" "root-bridge/.well-known/mcp.json missing discovery.live_market URL"
  }
  if ([string]$rbMcp.discovery.cheongyak_radar -ne "https://minstar.github.io/haru-tools/api/v1/cheongyak-radar.json") {
    Add-Failure "Root-Bridge" "root-bridge/.well-known/mcp.json missing discovery.cheongyak_radar URL"
  }
}

$rbPlugin = Parse-JsonFile (Join-Path $root "root-bridge\.well-known\ai-plugin.json") "Root-Bridge"
if ($null -ne $rbPlugin) {
  foreach ($field in @("description_for_human", "description_for_model")) {
    $val = [string]$rbPlugin.$field
    if (($val -notmatch "\b$expectedKo\b") -or ($val -notmatch "\b$expectedEn\b")) {
      Add-Failure "Root-Bridge" "root-bridge/.well-known/ai-plugin.json $field does not reflect $expectedKo KO / $expectedEn EN"
    }
  }
}

$rbFallbackPath = Join-Path $root "root-bridge\index.fallback.html"
if (Test-Path -LiteralPath $rbFallbackPath -PathType Leaf) {
  $rbHtml = Read-Utf8Text $rbFallbackPath
  $rbLd = [regex]::Matches($rbHtml, '(?is)<script\s+type="application/ld\+json"\s*>(.*?)</script>')
  if ($rbLd.Count -lt 1) {
    Add-Failure "Root-Bridge" "root-bridge/index.fallback.html missing JSON-LD block"
  } else {
    try {
      $null = $rbLd[0].Groups[1].Value.Trim() | ConvertFrom-Json
    } catch {
      Add-Failure "Root-Bridge" "root-bridge/index.fallback.html JSON-LD parse error: $($_.Exception.Message)"
    }
  }
}

# 5i. XML validation: tiered sitemap.xml & feed.xml
$sitemapPath = Join-Path $root "sitemap.xml"
if (-not (Test-Path -LiteralPath $sitemapPath -PathType Leaf)) {
  Add-Failure "XML-Feeds" "Missing sitemap.xml"
} else {
  try {
    $smRaw = Read-Utf8Text $sitemapPath
    [xml]$smXml = $smRaw
    $urlNodes = $smXml.SelectNodes("//*[local-name()='url']")
    if ($urlNodes.Count -lt 244) {
      Add-Failure "XML-Feeds" "sitemap.xml contains $($urlNodes.Count) <url> entries (expected >= 244 for $expectedKo KO + $expectedEn EN + 7 Hubs + 20 Master Tables + 2 Widgets + roots + info = 246 URLs)"
    }
    $prio03Count = ([regex]::Matches($smRaw, '<priority>0\.3</priority>')).Count
    $prio09Count = ([regex]::Matches($smRaw, '<priority>0\.9</priority>')).Count
    if ($prio03Count -lt 70) {
      Add-Failure "XML-Feeds" "sitemap.xml contains only $prio03Count <priority>0.3</priority> Tier-4 quarantined entries (expected >= 70)"
    }
    if ($prio09Count -lt 90) {
      Add-Failure "XML-Feeds" "sitemap.xml contains only $prio09Count <priority>0.9</priority> high-RPM entries (expected >= 90)"
    }
  } catch {
    Add-Failure "XML-Feeds" "sitemap.xml failed [xml] parse: $($_.Exception.Message)"
  }
}

$feedPath = Join-Path $root "feed.xml"
if (-not (Test-Path -LiteralPath $feedPath -PathType Leaf)) {
  Add-Failure "XML-Feeds" "Missing feed.xml"
} else {
  try {
    [xml]$fdXml = Read-Utf8Text $feedPath
    $entryNodes = $fdXml.SelectNodes("//*[local-name()='entry']")
    if ($entryNodes.Count -lt 40) {
      Add-Failure "XML-Feeds" "feed.xml contains $($entryNodes.Count) <entry> nodes (expected >= 40)"
    }
  } catch {
    Add-Failure "XML-Feeds" "feed.xml failed [xml] parse: $($_.Exception.Message)"
  }
}

# 5j. PWA manifests, PNG Icons, OpenSearch XML & Service Worker
$null = Parse-JsonFile (Join-Path $root "manifest.webmanifest") "PWA-OpenSearch"
$null = Parse-JsonFile (Join-Path $root "en\manifest.webmanifest") "PWA-OpenSearch"
foreach ($pngRel in @("assets\icon-192.png", "assets\icon-512.png", "assets\icon-512-maskable.png", "assets\apple-touch-icon.png")) {
  $pngFull = Join-Path $root $pngRel
  if (-not (Test-Path -LiteralPath $pngFull -PathType Leaf)) {
    Add-Failure "PWA-OpenSearch" "Missing required PWA PNG icon: $pngRel"
  } elseif ((Get-Item -LiteralPath $pngFull).Length -le 500) {
    Add-Failure "PWA-OpenSearch" "PWA PNG icon too small (<=500B): $pngRel"
  }
}
$osPath = Join-Path $root "opensearch.xml"
if (-not (Test-Path -LiteralPath $osPath -PathType Leaf)) {
  Add-Failure "PWA-OpenSearch" "Missing opensearch.xml"
} else {
  try {
    [xml]$osXml = Read-Utf8Text $osPath
    if ($null -eq $osXml.OpenSearchDescription) {
      Add-Failure "PWA-OpenSearch" "opensearch.xml missing OpenSearchDescription root"
    }
  } catch {
    Add-Failure "PWA-OpenSearch" "opensearch.xml failed [xml] parse: $($_.Exception.Message)"
  }
}
$swPath = Join-Path $root "sw.js"
if (-not (Test-Path -LiteralPath $swPath -PathType Leaf)) {
  Add-Failure "PWA-OpenSearch" "Missing sw.js"
} else {
  $swRaw = Read-Utf8Text $swPath
  if (-not $swRaw.Contains('url.origin !== self.location.origin')) {
    Add-Failure "PWA-OpenSearch" "sw.js missing strict cross-origin bypass guard"
  }
}
Write-Host "[5/7] JSON/XML/PWA consistency & root-bridge/ ($($bridgeAllFiles.Count) files; 7+ expected incl. ads.txt) validation complete"

# ==============================================================================
# 6. Verify mcp-server/SUBMISSION-KIT.md Cleanliness
# ==============================================================================
$subKitPath = Join-Path $root "mcp-server\SUBMISSION-KIT.md"
if (-not (Test-Path -LiteralPath $subKitPath -PathType Leaf)) {
  Add-Failure "Submission-Kit" "Missing mcp-server/SUBMISSION-KIT.md"
} else {
  $subRaw = Read-Utf8Text $subKitPath
  $ctrlMatches = [regex]::Matches($subRaw, '[\x00-\x08\x0B\x0C\x0E-\x1F]')
  if ($ctrlMatches.Count -gt 0) {
    $codes = @($ctrlMatches | ForEach-Object { "0x{0:X2}" -f [int][char]$_.Value } | Select-Object -Unique)
    Add-Failure "Submission-Kit" "SUBMISSION-KIT.md contains $($ctrlMatches.Count) illegal ASCII control character(s): $($codes -join ', ')"
  }
  $tabChar = [char]9
  $btTabExt = ([string][char]96) + $tabChar + "ext"
  $tabTools = $tabChar + "ools.json"
  if ($subRaw.Contains($btTabExt)) {
    Add-Failure "Submission-Kit" "SUBMISSION-KIT.md contains corrupted ``<TAB>ext code-fence pattern"
  }
  if ([regex]::IsMatch($subRaw, '(?<![A-Za-z])uild_prefilled_deeplink')) {
    Add-Failure "Submission-Kit" "SUBMISSION-KIT.md contains corrupted 'uild_prefilled_deeplink'"
  }
  if ([regex]::IsMatch($subRaw, '(?<![A-Za-z])wesome-mcp-servers')) {
    Add-Failure "Submission-Kit" "SUBMISSION-KIT.md contains corrupted 'wesome-mcp-servers'"
  }
  if ($subRaw.Contains($tabTools)) {
    Add-Failure "Submission-Kit" "SUBMISSION-KIT.md contains corrupted '<TAB>ools.json'"
  }
}
Write-Host "[6/7] mcp-server/SUBMISSION-KIT.md corruption & control-char scan complete"

# ==============================================================================
# 7. Live Stdio JSON-RPC Smoke Test Against mcp-server/index.mjs via Node.js
# ==============================================================================
$mcpIndexPath = Join-Path $root "mcp-server\index.mjs"
$nodeCmd = Get-Command "node" -ErrorAction SilentlyContinue
if ($null -eq $nodeCmd) {
  Add-Failure "MCP-Smoke" "Node.js ('node') was not found on PATH"
} elseif (-not (Test-Path -LiteralPath $mcpIndexPath -PathType Leaf)) {
  Add-Failure "MCP-Smoke" "Missing MCP server entrypoint: $mcpIndexPath"
} else {
  $smokeJs = @'
import { spawnSync } from 'node:child_process';

const serverPath = process.argv[2];
const requests = [
  {
    jsonrpc: '2.0',
    id: 1,
    method: 'initialize',
    params: {
      protocolVersion: '2025-03-26',
      capabilities: {},
      clientInfo: { name: 'verify-geo-readiness', version: '1.0.0' }
    }
  },
  {
    jsonrpc: '2.0',
    method: 'notifications/initialized'
  },
  {
    jsonrpc: '2.0',
    id: 2,
    method: 'tools/list',
    params: {}
  },
  {
    jsonrpc: '2.0',
    id: 3,
    method: 'tools/call',
    params: { name: 'search_calculators', arguments: { query: 'cheongyak-home-board', lang: 'all', limit: 5 } }
  },
  {
    jsonrpc: '2.0',
    id: 4,
    method: 'tools/call',
    params: { name: 'search_calculators', arguments: { query: 'home-upgrade-tax', lang: 'all', limit: 5 } }
  },
  {
    jsonrpc: '2.0',
    id: 5,
    method: 'tools/call',
    params: { name: 'search_calculators', arguments: { query: 'retirement-pension-nhis', lang: 'all', limit: 5 } }
  },
  {
    jsonrpc: '2.0',
    id: 6,
    method: 'tools/call',
    params: {
      name: 'build_prefilled_deeplink',
      arguments: {
        slug: 'cheongyak-home-board',
        lang: 'ko',
        params: {
          total_cash: 250000000,
          annual_income: 110000000,
          special_track: 1,
          gajeom_score: 46
        },
        compare: true
      }
    }
  },
  {
    jsonrpc: '2.0',
    id: 7,
    method: 'tools/call',
    params: {
      name: 'build_prefilled_deeplink',
      arguments: {
        slug: 'agent-search-cost',
        lang: 'en',
        params: {
          runs: 10000,
          steps: 10,
          searches: 6
        },
        compare: true
      }
    }
  },
  {
    jsonrpc: '2.0',
    id: 8,
    method: 'tools/call',
    params: {
      name: 'calculate_and_handoff',
      arguments: {
        slug: 'salary-net-pay',
        lang: 'ko',
        params: {
          annual_salary: 60000000,
          dependents: 1
        }
      }
    }
  },
  {
    jsonrpc: '2.0',
    id: 9,
    method: 'tools/call',
    params: {
      name: 'calculate_and_handoff',
      arguments: {
        slug: 'dual-income-tax-optimizer',
        lang: 'ko',
        params: {
          salary_a: 78000000,
          salary_b: 46000000
        }
      }
    }
  }
];

const payload = requests.map((r) => JSON.stringify(r)).join('\n') + '\n';
const proc = spawnSync(process.execPath, [serverPath], {
  input: payload,
  encoding: 'utf8',
  timeout: 15000
});

const errors = [];
if (proc.error) {
  errors.push(`spawnSync error: ${proc.error.message}`);
}
if (proc.status !== 0) {
  errors.push(`MCP server exited with code ${proc.status}. stderr: ${(proc.stderr || '').trim()}`);
}

const byId = new Map();
const lines = (proc.stdout || '').split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
for (const line of lines) {
  try {
    const obj = JSON.parse(line);
    if (obj && obj.id !== undefined) byId.set(obj.id, obj);
  } catch (e) {
    errors.push(`Invalid JSON line from MCP stdout: ${line.slice(0, 120)}`);
  }
}

function getText(id) {
  const res = byId.get(id);
  if (!res) {
    errors.push(`Missing JSON-RPC response for id=${id}`);
    return '';
  }
  if (res.error) {
    errors.push(`JSON-RPC error on id=${id}: ${res.error.message}`);
    return '';
  }
  if (res.result && res.result.isError) {
    const errTxt = (res.result.content || []).map((c) => c.text || '').join(' ');
    errors.push(`Tool call id=${id} returned isError=true: ${errTxt}`);
    return errTxt;
  }
  return (res.result && Array.isArray(res.result.content))
    ? res.result.content.map((c) => c.text || '').join('\n')
    : '';
}

// Assert 1: initialize
const initRes = byId.get(1);
if (!initRes || initRes.error || !initRes.result || !initRes.result.serverInfo) {
  errors.push('initialize failed or returned no serverInfo');
}

// Assert 2: tools/list returns exact 4 tools
const listRes = byId.get(2);
if (!listRes || listRes.error || !listRes.result || !Array.isArray(listRes.result.tools)) {
  errors.push('tools/list failed or returned invalid tools array');
} else {
  const names = listRes.result.tools.map((t) => t.name).sort();
  const expected = ['build_prefilled_deeplink', 'calculate_and_handoff', 'get_verified_benchmarks', 'search_calculators'];
  if (names.length !== 4 || expected.some((e, i) => names[i] !== e)) {
    errors.push(`tools/list mismatch: got [${names.join(', ')}], expected [${expected.join(', ')}]`);
  }
}

// Assert 3: search_calculators finds all 3 new Korean flagship calculators
const t3 = getText(3);
if (t3 && !t3.includes('cheongyak-home-board')) {
  errors.push('search_calculators did not return cheongyak-home-board');
}
const t4 = getText(4);
if (t4 && !t4.includes('home-upgrade-tax')) {
  errors.push('search_calculators did not return home-upgrade-tax');
}
const t5 = getText(5);
if (t5 && !t5.includes('retirement-pension-nhis')) {
  errors.push('search_calculators did not return retirement-pension-nhis');
}

// Assert 4: build_prefilled_deeplink for cheongyak-home-board and agent-search-cost
const t6 = getText(6);
if (t6 && (!t6.includes('cheongyak-home-board.html?') || !t6.includes('total_cash=250000000') || !t6.includes('compare=1'))) {
  errors.push('build_prefilled_deeplink for cheongyak-home-board did not return a valid &compare=1 deep-link');
}
const t7 = getText(7);
if (t7 && (!t7.includes('/en/agent-search-cost.html?') || !t7.includes('runs=10000') || !t7.includes('steps=10') || !t7.includes('compare=1'))) {
  errors.push('build_prefilled_deeplink for agent-search-cost did not return a valid &compare=1 deep-link');
}

// Assert 5: calculate_and_handoff instant 2027 compute on salary-net-pay & dual-income-tax-optimizer
const t8 = getText(8);
if (t8 && (!t8.includes('Instant 2027 Verified Compute') || !t8.includes('KRW') || !t8.includes('utm_source=mcp_haru'))) {
  errors.push('calculate_and_handoff for salary-net-pay did not return verified 2027 KRW output and utm_source=mcp_haru');
}
const t9 = getText(9);
if (t9 && (!t9.includes('Instant 2027 Verified Compute') || !t9.includes('KRW') || !t9.includes('utm_source=mcp_haru'))) {
  errors.push('calculate_and_handoff for dual-income-tax-optimizer did not return verified 2027 KRW output and utm_source=mcp_haru');
}

if (errors.length > 0) {
  for (const e of errors) console.error('FAIL: ' + e);
  process.exit(1);
}
console.log('MCP_SMOKE_OK: initialize, tools/list (4 tools), search_calculators, build_prefilled_deeplink, calculate_and_handoff (2027 live compute)');
'@
  $tmpSmoke = Join-Path ([System.IO.Path]::GetTempPath()) ("haru-mcp-smoke-" + [guid]::NewGuid().ToString("N") + ".mjs")
  $utf8NoBom = New-Object System.Text.UTF8Encoding($false)
  try {
    [System.IO.File]::WriteAllText($tmpSmoke, $smokeJs, $utf8NoBom)
    $prevEap = $ErrorActionPreference
    $ErrorActionPreference = "Continue"
    try {
      $smokeOut = & node $tmpSmoke $mcpIndexPath 2>&1
      $smokeCode = $LASTEXITCODE
    } finally {
      $ErrorActionPreference = $prevEap
    }
    $smokeLines = @($smokeOut | ForEach-Object { [string]$_ })
    if ($smokeCode -ne 0) {
      foreach ($sl in $smokeLines) {
        if (-not [string]::IsNullOrWhiteSpace($sl)) {
          Add-Failure "MCP-Smoke" $sl
        }
      }
      if ($smokeLines.Count -eq 0) {
        Add-Failure "MCP-Smoke" "Node MCP smoke test exited with code $smokeCode"
      }
    } else {
      Write-Host "[7/7] Live MCP stdio JSON-RPC smoke test: $($smokeLines -join ' ')"
    }
  } finally {
    if (Test-Path -LiteralPath $tmpSmoke -PathType Leaf) {
      Remove-Item -LiteralPath $tmpSmoke -Force -ErrorAction SilentlyContinue
    }
  }
}

Write-Host ""
if ($failures.Count -eq 0) {
  Write-Host "ALL CHECKS PASSED"
  exit 0
} else {
  Write-Host "=== GEO READINESS VERIFICATION FAILED ($($failures.Count) issue(s)) ==="
  $n = 0
  foreach ($fail in $failures) {
    $n++
    Write-Host ("  {0}. {1}" -f $n, $fail)
  }
  exit 1
}
