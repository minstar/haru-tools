<#
.SYNOPSIS
  하루도구(Haru Tools) 통합 GEO 빌더 v2:
  - 135개 한국어 도구 + 52개 영문(/en/) 도구 정적 SSR 프리렌더링 (187개 전체 + 7대 한·영 토픽 허브)
  - 고수익 한국어 도구 + 영문 도구 '다구간 시나리오 프리렌더링 매트릭스' 자동 생성
  - 한·영 양방향 hreflang 및 헤더 언어 전환 버튼, 7대 한·영 토픽 허브 상호 링크, 최신성(Verified) 배지 주입
  - robots.txt, tiered sitemap.xml (<priority> 1.0/0.95/0.9/0.8/0.75/0.5/0.3), llms.txt, llms-full.txt, en/llms.txt, tools.json, openapi.json 생성
#>
$ErrorActionPreference = "Stop"
$utf8NoBom = New-Object System.Text.UTF8Encoding($false)
$root = Split-Path -Parent $PSScriptRoot
$scratch = Join-Path $root ".scratch"

$cfg = Get-Content (Join-Path $root "site.config.json") -Raw -Encoding UTF8 | ConvertFrom-Json
$baseUrl = $cfg.baseUrl.TrimEnd('/')
$todayStr = "2026-12-31"
$verifiedKo = "기준 검증 · 2026. 12."
$verifiedEn = "Verified · Dec 2026"
$adsenseMetaTag = ""
$adsenseAutoScriptTag = ""
if ($cfg.adsenseClient -and ($cfg.adsenseClient.Trim() -match '^ca-pub-\d+$')) {
  $adsenseMetaTag = "<meta name=`"google-adsense-account`" content=`"$($cfg.adsenseClient.Trim())`">"
  if ($cfg.adsenseAutoAds -ne $false) {
    $adsenseAutoScriptTag = "<script async src=`"https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=$($cfg.adsenseClient.Trim())`" crossorigin=`"anonymous`"></script>"
  }
}

if (-not ("HaruChakraV2" -as [type])) {
  Add-Type -TypeDefinition @"
using System;
using System.Runtime.InteropServices;
public static class HaruChakraV2 {
  [DllImport("chakra.dll")] static extern int JsCreateRuntime(int attributes, IntPtr threadService, out IntPtr runtime);
  [DllImport("chakra.dll")] static extern int JsCreateContext(IntPtr runtime, out IntPtr context);
  [DllImport("chakra.dll")] static extern int JsSetCurrentContext(IntPtr context);
  [DllImport("chakra.dll", CharSet = CharSet.Unicode)] static extern int JsRunScript(string script, IntPtr sourceContext, string sourceUrl, out IntPtr result);
  [DllImport("chakra.dll")] static extern int JsConvertValueToString(IntPtr value, out IntPtr stringValue);
  [DllImport("chakra.dll", CharSet = CharSet.Unicode)] static extern int JsStringToPointer(IntPtr value, out IntPtr stringValue, out UIntPtr stringLength);
  [DllImport("chakra.dll")] static extern int JsDisposeRuntime(IntPtr runtime);
  public static string Eval(string code) {
    IntPtr rt, ctx, res, strVal, ptr; UIntPtr len;
    if (JsCreateRuntime(0, IntPtr.Zero, out rt) != 0) return "ERR_RT";
    try {
      JsCreateContext(rt, out ctx); JsSetCurrentContext(ctx);
      int hr = JsRunScript(code, IntPtr.Zero, "eval.js", out res);
      if (hr != 0) return "ERR:" + hr;
      JsConvertValueToString(res, out strVal);
      JsStringToPointer(strVal, out ptr, out len);
      return Marshal.PtrToStringUni(ptr, (int)len);
    } finally { JsDisposeRuntime(rt); }
  }
}
"@
}

function Escape-Html([string]$s) {
  if ($null -eq $s) { return "" }
  return $s.Replace('&','&amp;').Replace('<','&lt;').Replace('>','&gt;').Replace('"','&quot;')
}

function Get-CleanTiers([double]$defVal, [double]$minVal, [double]$maxVal, [double]$stepVal) {
  if ($defVal -le 0) { return @() }
  $mults = @(0.4, 0.7, 1.0, 2.0, 4.0)
  if ($defVal -le 10) {
    $cands = @(
      [Math]::Max($minVal, [Math]::Round($defVal * 0.5)),
      [Math]::Max($minVal, $defVal - 1),
      $defVal,
      [Math]::Min($maxVal, $defVal + 2),
      [Math]::Min($maxVal, $defVal * 2)
    )
  } else {
    $cands = @()
    foreach ($m in $mults) {
      $raw = [double]$defVal * [double]$m
      $mag = [Math]::Pow(10.0, [Math]::Floor([Math]::Log10([Math]::Max(1.0, $raw))) - 1.0)
      if ($mag -lt 1.0) { $mag = 1.0 }
      $rounded = [Math]::Round($raw / $mag) * $mag
      if ($stepVal -ge 1) { $rounded = [Math]::Round($rounded) }
      if ($rounded -lt $minVal) { $rounded = $minVal }
      if ($rounded -gt $maxVal) { $rounded = $maxVal }
      $cands += $rounded
    }
  }
  return @($cands | Select-Object -Unique | Sort-Object)
}

# Load enrichment, remaining semantic params & citation capsules, and card metadata
$enrichMap = @{}
$enrichPath = Join-Path $scratch "high_cpc_enrichment.json"
if (Test-Path $enrichPath) {
  $rawEnrich = Get-Content $enrichPath -Raw -Encoding UTF8 | ConvertFrom-Json
  foreach ($prop in $rawEnrich.PSObject.Properties) { $enrichMap[$prop.Name] = $prop.Value }
}

$remMap = @{}
$remPath = Join-Path $scratch "remaining_semantic_params.json"
if (Test-Path $remPath) {
  $rawRem = Get-Content $remPath -Raw -Encoding UTF8 | ConvertFrom-Json
  foreach ($prop in $rawRem.PSObject.Properties) { $remMap[$prop.Name] = $prop.Value }
}

$framingKo = @{}; $framingEn = @{}
$framingPath = Join-Path $scratch "framing_b_snippets.json"
if (Test-Path $framingPath) {
  $rawFraming = Get-Content $framingPath -Raw -Encoding UTF8 | ConvertFrom-Json
  if ($rawFraming.ko) { foreach ($p in $rawFraming.ko.PSObject.Properties) { $framingKo[$p.Name] = [string]$p.Value } }
  if ($rawFraming.en) { foreach ($p in $rawFraming.en.PSObject.Properties) { $framingEn[$p.Name] = [string]$p.Value } }
}

$cardLookup = @{}
$invPath = Join-Path $scratch "tools_inventory.json"
if (Test-Path $invPath) {
  $invList = Get-Content $invPath -Raw -Encoding UTF8 | ConvertFrom-Json
  foreach ($item in $invList) { $cardLookup[$item.slug] = $item }
}

$newCards = @()
foreach ($nf in @("new_cards_A.json", "new_cards_B.json", "new_cards_C.json", "new_cards_D.json")) {
  $np = Join-Path $scratch $nf
  if (Test-Path $np) {
    $arr = Get-Content $np -Raw -Encoding UTF8 | ConvertFrom-Json
    foreach ($nc in $arr) { $newCards += $nc; $cardLookup[$nc.slug] = $nc }
  }
}

# Always sync/override card metadata directly from index.html so all 135 cards work standalone without scratch/
$idxRawForLookup = [System.IO.File]::ReadAllText((Join-Path $root "index.html"), [System.Text.Encoding]::UTF8)
foreach ($cmMatch in [regex]::Matches($idxRawForLookup, '(?s)<article class="card"[^>]*?data-id="(\d+)"[^>]*?data-cat="([^"]+)"[^>]*?data-words="([^"]*)"[^>]*?>.*?<h3><a href="([^"]+?)\.html">([^<]+)</a></h3><p>([^<]+)</p><div class="low"><span>([^<]+)</span>')) {
  $cSlug = $cmMatch.Groups[4].Value.Trim()
  $cardLookup[$cSlug] = [PSCustomObject]@{
    id        = [int]$cmMatch.Groups[1].Value
    slug      = $cSlug
    category  = [System.Net.WebUtility]::HtmlDecode($cmMatch.Groups[2].Value.Trim())
    keywords  = [System.Net.WebUtility]::HtmlDecode($cmMatch.Groups[3].Value.Trim())
    shortName = [System.Net.WebUtility]::HtmlDecode($cmMatch.Groups[5].Value.Trim())
    question  = [System.Net.WebUtility]::HtmlDecode($cmMatch.Groups[6].Value.Trim())
    subtitle  = [System.Net.WebUtility]::HtmlDecode($cmMatch.Groups[7].Value.Trim())
  }
}

$categoryOrder = @('금융·저축','생활비·주거','겨울·가족여행','데이트·주말','방한여행','신앙·일상','시니어·디지털','가족·문화','계절·쇼핑','일·학습','AI·개발','이동·교통','취미·야외')
# Analyst Section 2.5c: Map ALL 13 categories to High-CPC Topic Playbook Hubs (RPM Arbitrage & PageRank Concentration)
$hubByCategory = @{
  'AI·개발'       = @{ file = "hub-ai-finops.html"; label = "AI·클라우드 비용 플레이북"; isPrimary = $true }
  '금융·저축'     = @{ file = "hub-finance-tax.html"; label = "예적금·대출·절세 플레이북"; isPrimary = $true }
  '생활비·주거'   = @{ file = "hub-housing-living.html"; label = "주거·전월세·입주 플레이북"; isPrimary = $true }
  '방한여행'      = @{ file = "hub-korea-travel.html"; label = "방한·여행 교통·환급 플레이북"; isPrimary = $true }
  '이동·교통'     = @{ file = "hub-korea-travel.html"; label = "여행·공항·교통비 플레이북"; isPrimary = $false }
  '겨울·가족여행' = @{ file = "hub-korea-travel.html"; label = "여행·교통·환급 플레이북"; isPrimary = $false }
  '가족·문화'     = @{ file = "hub-korea-travel.html"; label = "나들이·여행 교통 플레이북"; isPrimary = $false }
  '데이트·주말'   = @{ file = "hub-korea-travel.html"; label = "주말·여행 코스 플레이북"; isPrimary = $false }
  '취미·야외'     = @{ file = "hub-korea-travel.html"; label = "야외·여행 교통 플레이북"; isPrimary = $false }
  '일·학습'       = @{ file = "hub-finance-tax.html"; label = "소득·예적금·절세 플레이북"; isPrimary = $false }
  '계절·쇼핑'     = @{ file = "hub-finance-tax.html"; label = "지출·예적금·절세 플레이북"; isPrimary = $false }
  '시니어·디지털' = @{ file = "hub-housing-living.html"; label = "생활비·주거·요금 플레이북"; isPrimary = $false }
  '신앙·일상'     = @{ file = "hub-finance-tax.html"; label = "생활 자금·절세 플레이북"; isPrimary = $false }
}
$scenarioTargetCats = @('금융·저축','생활비·주거','AI·개발','방한여행','일·학습','계절·쇼핑','이동·교통','겨울·가족여행','데이트·주말','가족·문화','취미·야외')
$scenarioExtraSlugs = @('freelance-tax-reserve','airport-fares','salary-net-pay','severance-pay','unemployment-benefit','annual-leave-pay','minimum-wage-juhyu','parental-leave-pay','korea-f27-visa-points','home-buying-allinone','job-offer-allinone','korea-trip-allinone','ai-agent-finops-allinone','paycheck-2027-impact','youth-future-savings','coding-agent-team-cost','dual-income-tax-optimizer','njob-side-hustle-nhis-tax','multimodal-ocr-router-cost')

$enDir = Join-Path $root "en"
$enTwinSlugs = @{}
if (Test-Path $enDir) {
  Get-ChildItem -Path $enDir -Filter *.html | Where-Object { ($_.Name -notin @("index.html", "widgets.html")) -and ($_.Name -notmatch '^hub-') -and ($_.Name -notmatch '^table-') } | ForEach-Object {
    $enTwinSlugs[$_.BaseName] = $true
  }
}

function Process-ToolFile([System.IO.FileInfo]$f, [bool]$isEn) {
  $slug = $f.BaseName
  $html = [System.IO.File]::ReadAllText($f.FullName, [System.Text.Encoding]::UTF8)
  $relPrefix = if ($isEn) { "../" } else { "" }
  $pageUrl = if ($isEn) { "$baseUrl/en/$slug.html" } else { "$baseUrl/$slug.html" }
  $locale = if ($isEn) { "en-US" } else { "ko-KR" }

  # Strip inline <style> if any
  $html = [regex]::Replace($html, '(?s)<style>.*?</style>', "<link rel=`"stylesheet`" href=`"$($relPrefix)tool.css`">")

  $artExt = if (Test-Path (Join-Path $root "assets\art\$slug.svg")) { "svg" } else { "webp" }
  $iconHref = if (-not $isEn -and (Test-Path (Join-Path $root "assets\icon\$slug.webp"))) { "assets/icon/$slug.webp" } else { "$($relPrefix)mark.svg" }
  $iconType = if ($iconHref.EndsWith(".svg")) { "image/svg+xml" } else { "image/webp" }
  $html = [regex]::Replace($html, '<link rel="icon"[^>]*href="data:image/[^"]+"[^>]*>', "<link rel=`"icon`" type=`"$iconType`" href=`"$iconHref`">")

  # Analyst Section 2.4: Apply Framing B Anti-Zero-Click Meta/OG Description if available
  $fbDesc = if ($isEn -and $framingEn.ContainsKey($slug)) { $framingEn[$slug] } elseif (-not $isEn -and $framingKo.ContainsKey($slug)) { $framingKo[$slug] } else { "" }
  if ($fbDesc -ne "") {
    $escFb = (Escape-Html $fbDesc).Replace('$','$$')
    $html = [regex]::Replace($html, '<meta name="description" content="[^"]*">', "<meta name=`"description`" content=`"$escFb`">")
    $html = [regex]::Replace($html, '<meta property="og:description" content="[^"]*">', "<meta property=`"og:description`" content=`"$escFb`">")
  }

  $title = if ($html -match '<title>([^<]+)</title>') { $Matches[1].Trim() } else { $slug }
  $desc = if ($html -match '<meta name="description" content="([^"]+)">') { $Matches[1].Trim().Replace('&amp;','&').Replace('&quot;','"') } else { "" }
  $h1 = if ($html -match '<h1>([^<]+)</h1>') { $Matches[1].Trim() } else { $title }
  $toolId = if ($html -match 'mount\(\s*(\d+)\s*,') { [int]$Matches[1] } else { 0 }

  $altText = Escape-Html ($title + $(if ($isEn) { " illustration" } else { " 안내 삽화" }))
  $html = [regex]::Replace($html, '<figure class="art"><img src="data:image/[^"]+"([^>]*)alt="[^"]*"></figure>', "<figure class=`"art`"><img src=`"$($relPrefix)assets/art/$slug.$artExt`"`$1alt=`"$altText`"></figure>")
  $html = [regex]::Replace($html, '<meta property="og:image" content="[^"]+">', { "<meta property=`"og:image`" content=`"$baseUrl/assets/art/$slug.$artExt`">" })
  $html = [regex]::Replace($html, '<link rel="canonical" href="[^"]+">', { "<link rel=`"canonical`" href=`"$pageUrl`">" })
  $html = [regex]::Replace($html, '<meta property="og:url" content="[^"]+">', { "<meta property=`"og:url`" content=`"$pageUrl`">" })

  # Inject google-adsense-account, static Auto Ads script (omitted on body.senior & body.quiet timer pages for AdSense click-safety), article:modified_time, RFC 8288 JSON/Atom alternates & hreflang tags cleanly
  $html = [regex]::Replace($html, '<meta\s+name="google-adsense-account"\s+content="[^"]*">', '')
  $html = [regex]::Replace($html, '<script\s+async\s+src="https://pagead2\.googlesyndication\.com/pagead/js/adsbygoogle\.js\?client=[^"]+"[^>]*>\s*</script>', '')
  $html = [regex]::Replace($html, '<meta property="article:modified_time" content="[^"]+">', '')
  $html = [regex]::Replace($html, '<link rel="alternate" hreflang="[^"]+" href="[^"]+">', '')
  $html = [regex]::Replace($html, '<link rel="alternate" type="application/(?:json|atom\+xml)"[^>]*>', '')
  $html = [regex]::Replace($html, '<link rel="manifest" href="[^"]+">', '')
  $html = [regex]::Replace($html, '<link rel="apple-touch-icon" href="[^"]+">', '')
  $html = [regex]::Replace($html, '<link rel="search" type="application/opensearchdescription\+xml"[^>]*>', '')
  $isAdRestricted = ($html -match '<body\b[^>]*class="[^"]*\bsenior\b') -or (($html -match '<body\b[^>]*class="[^"]*\bquiet\b') -and ($html -match 'id="timer"'))
  $toolAdScript = if ($isAdRestricted) { "" } else { $adsenseAutoScriptTag }
  $manifestHref = "manifest.webmanifest"
  $appleIconHref = "$($relPrefix)assets/apple-touch-icon.png"
  $headInject = "$adsenseMetaTag$toolAdScript<link rel=`"manifest`" href=`"$manifestHref`"><link rel=`"apple-touch-icon`" href=`"$appleIconHref`"><link rel=`"search`" type=`"application/opensearchdescription+xml`" title=`"Haru Tools`" href=`"$baseUrl/opensearch.xml`"><meta property=`"article:modified_time`" content=`"$todayStr`"><link rel=`"alternate`" type=`"application/json`" title=`"Tool JSON Schema`" href=`"$baseUrl/api/v1/tools/$slug.json`"><link rel=`"alternate`" type=`"application/atom+xml`" title=`"Haru Tools Feed`" href=`"$baseUrl/feed.xml`">"
  if ($isEn -or $enTwinSlugs.ContainsKey($slug)) {
    $koHref = "$baseUrl/$slug.html"
    $enHref = "$baseUrl/en/$slug.html"
    $headInject += "<link rel=`"alternate`" hreflang=`"ko`" href=`"$koHref`"><link rel=`"alternate`" hreflang=`"en`" href=`"$enHref`"><link rel=`"alternate`" hreflang=`"x-default`" href=`"$enHref`">"
  }
  $html = [regex]::Replace($html, '(<link rel="canonical" href="[^"]+">)', { param($m) $m.Groups[1].Value + $headInject }, 1)

  # Language toggle pill in .utilities on Korean pages that have an /en/ twin
  if (-not $isEn -and $enTwinSlugs.ContainsKey($slug) -and ($html -notmatch 'href="en/')) {
    $html = [regex]::Replace($html, '(<div class="utilities">)', "<div class=`"utilities`"><a class=`"lang-pill`" href=`"en/$slug.html`" hreflang=`"en`" title=`"English version`">EN</a>", 1)
  }
  # Ensure English calculator footers open the English About / Privacy Policy view directly
  if ($isEn) {
    $html = $html.Replace('href="../about.html#privacy"', 'href="../about.html?lang=en#privacy"').Replace('href="../about.html"', 'href="../about.html?lang=en"')
  }

  if ($html -match "(?s)<script>'use strict';.*?\nmount\(") {
    $html = [regex]::Replace($html, "(?s)<script>'use strict';.*?\nmount\(", "<script src=`"$($relPrefix)site-config.js`"></script><script src=`"$($relPrefix)tool.js`"></script>`n<script>mount(")
  }

  $enr = $enrichMap[$slug]
  $rem = $remMap[$slug]
  $semParamsSource = if ($enr -and $enr.params) { @($enr.params) } elseif ($rem -and $rem.params) { @($rem.params) } else { @() }
  $existingParams = @()
  if ($html -match '"params"\s*:\s*\[([^\]]+)\]') {
    foreach ($pm in [regex]::Matches($Matches[1], '"([^"]+)"')) { $existingParams += $pm.Groups[1].Value }
  } elseif ($html -match 'params\s*:\s*\[([^\]]+)\]') {
    foreach ($pm in [regex]::Matches($Matches[1], '["'']([^"'']+)["'']')) { $existingParams += $pm.Groups[1].Value }
  } elseif ($semParamsSource.Count -gt 0) {
    $existingParams = $semParamsSource
  }
  if ($semParamsSource.Count -gt 0) {
    $existingParams = $semParamsSource
    $paramsJson = ($existingParams | ConvertTo-Json -Compress)
    if ($html -match '"params"\s*:\s*\[[^\]]*\]') {
      $html = [regex]::Replace($html, '"params"\s*:\s*\[[^\]]*\]', "`"params`":$paramsJson", 1)
    } elseif ($html -match '\bparams\s*:\s*\[[^\]]*\]') {
      $html = [regex]::Replace($html, '\bparams\s*:\s*\[[^\]]*\]', "`"params`":$paramsJson", 1)
    } else {
      $html = [regex]::Replace($html, 'enhance\(\{', "enhance({`"params`":$paramsJson,", 1)
    }
  }

  # Parse form fields including min/max/step & option labels
  $script:fieldsMeta = @()
  $script:fieldIdx = 0
  $html = [regex]::Replace($html, '(?s)(<label class="field[^"]*">\s*([^<]+?)\s*<span class="control">)(.*?)(</span></label>)', {
    param($m)
    $prefix = $m.Groups[1].Value
    $flabel = ($m.Groups[2].Value -replace '\s+', ' ').Trim()
    $ctrl = $m.Groups[3].Value
    $suffix = $m.Groups[4].Value
    $idx = $script:fieldIdx
    $pKey = if ($idx -lt $existingParams.Count -and $existingParams[$idx]) { $existingParams[$idx] } else { "f$idx" }

    if ($ctrl -notmatch 'data-param=') {
      $ctrl = [regex]::Replace($ctrl, '<(input|select)\b', "<`$1 data-param=`"$pKey`"", 1)
    } elseif ($pKey -notmatch '^f\d+$') {
      $ctrl = [regex]::Replace($ctrl, 'data-param="[^"]+"', "data-param=`"$pKey`"", 1)
    } elseif ($ctrl -match 'data-param="([^"]+)"') {
      $pKey = $Matches[1]
    }

    $unit = if ($ctrl -match '<small>([^<]+)</small>') { $Matches[1].Trim() } else { "" }
    if ($ctrl -match '<select') {
      $opts = @(); $optPairs = @(); $defVal = ""; $firstVal = ""
      foreach ($om in [regex]::Matches($ctrl, '<option value="([^"]*)"([^>]*)>([^<]*)</option>')) {
        $ov = $om.Groups[1].Value
        $ot = ($om.Groups[3].Value -replace '\s+', ' ').Trim()
        if ($firstVal -eq "") { $firstVal = $ov }
        if ($om.Groups[2].Value -match 'selected') { $defVal = $ov }
        $opts += "$ov=$ot"
        $optPairs += [PSCustomObject]@{ val = $ov; text = $ot }
      }
      if ($defVal -eq "") { $defVal = $firstVal }
      $script:fieldsMeta += [PSCustomObject]@{
        index = $idx; param = $pKey; label = $flabel; type = "select"; default = $defVal; unit = $unit;
        options = ($opts -join ", "); optPairs = $optPairs; min = 0; max = 0; step = 1
      }
    } else {
      $itype = if ($ctrl -match 'type="([^"]+)"') { $Matches[1] } else { "text" }
      $ival = ""
      if ($ctrl -match 'data-date="([^"]+)"') {
        $offset = $Matches[1]
        $ival = if ([int]$offset -ge 0) { "today+$offset" } else { "today$offset" }
      } elseif ($ctrl -match 'value="([^"]*)"') {
        $ival = $Matches[1]
      }
      $minV = 0.0; if ($ctrl -match 'min="([^"]+)"') { [void][double]::TryParse($Matches[1], [ref]$minV) }
      $maxV = 1e12; if ($ctrl -match 'max="([^"]+)"') { [void][double]::TryParse($Matches[1], [ref]$maxV) }
      $stepV = 1.0; if ($ctrl -match 'step="([^"]+)"' -and $Matches[1] -ne 'any') { [void][double]::TryParse($Matches[1], [ref]$stepV) } elseif ($ctrl -match 'step="any"') { $stepV = 0.1 }
      $script:fieldsMeta += [PSCustomObject]@{
        index = $idx; param = $pKey; label = $flabel; type = $itype; default = $ival; unit = $unit;
        options = ""; optPairs = @(); min = $minV; max = $maxV; step = $stepV
      }
    }
    $script:fieldIdx++
    return "$prefix$ctrl$suffix"
  })
  $fieldsMeta = $script:fieldsMeta

  $cm = $cardLookup[$slug]
  $catName = if ($cm -and $cm.category) { $cm.category } else { "생활 도구" }
  $wantScenarioMatrix = (-not $isAdRestricted) -and ($isEn -or ($catName -in $scenarioTargetCats) -or ($slug -in $scenarioExtraSlugs))

  # Static SSR Pre-rendering + Multi-Tier Scenario Matrix via Chakra
  $ssrSummary = @()
  $ssrOk = $false
  $scenarioCreated = $false

  if ($html -match '(?s)<script>((?:(?!</script>).)*?\bmount\(\s*\d+\s*,.*?)</script>') {
    $tailJs = $Matches[1].Trim() -replace '\?\?', '||'
    $jsVals = @()
    foreach ($fm in $fieldsMeta) {
      if ($fm.type -eq 'time') {
        $tp = $fm.default -split ':'
        $jsVals += ([int]$tp[0] * 60 + [int]$tp[1])
      } elseif ($fm.type -in @('number','select')) {
        $numOut = 0.0
        if ([double]::TryParse($fm.default, [ref]$numOut)) { $jsVals += $numOut } else { $jsVals += 0 }
      } elseif ($fm.default -match '^today([+-]\d+)?$') {
        $off = if ($Matches[1]) { $Matches[1] } else { "0" }
        $jsVals += ("__TODAY_OFFSET__" + $off)
      } else {
        $jsVals += [string]$fm.default
      }
    }
    $valsJson = ConvertTo-Json -InputObject $jsVals -Compress
    if ($jsVals.Count -eq 1) { $valsJson = "[$valsJson]" }
    if ($jsVals.Count -eq 0) { $valsJson = "[]" }
    $numLocale = if ($isEn) { "en-US" } else { "ko-KR" }

    # Build candidate driver fields so Chakra automatically picks the first field that induces non-zero variance in focus output!
    $candDrivers = @()
    if ($wantScenarioMatrix -and $fieldsMeta.Count -gt 0) {
      foreach ($fm in $fieldsMeta) {
        $dNum = 0.0
        if ($fm.type -eq 'number' -and [double]::TryParse($fm.default, [ref]$dNum) -and $dNum -gt 0 -and $fm.param -notmatch 'tax_rate') {
          $tiers = Get-CleanTiers -defVal $dNum -minVal $fm.min -maxVal $fm.max -stepVal $fm.step
          if ($tiers.Count -ge 3) {
            $specs = @()
            foreach ($tv in $tiers) {
              $fmtTv = if ($tv -eq [Math]::Floor($tv)) { $tv.ToString("N0") } else { $tv.ToString() }
              $dispUnit = if ($fm.unit) { " $($fm.unit)" } else { "" }
              $specs += [PSCustomObject]@{ val = $tv; rawQuery = "$tv"; display = "$fmtTv$dispUnit" }
            }
            $candDrivers += [PSCustomObject]@{ idx = $fm.index; specs = $specs; vals = @($specs | ForEach-Object { $_.val }) }
          }
        }
      }
      foreach ($fm in $fieldsMeta) {
        if ($fm.type -eq 'select' -and $fm.optPairs.Count -ge 3) {
          $specs = @()
          foreach ($op in ($fm.optPairs | Select-Object -First 5)) {
            $numOpt = 0.0
            $jv = if ([double]::TryParse($op.val, [ref]$numOpt)) { $numOpt } else { $op.val }
            $specs += [PSCustomObject]@{ val = $jv; rawQuery = $op.val; display = $op.text }
          }
          $candDrivers += [PSCustomObject]@{ idx = $fm.index; specs = $specs; vals = @($specs | ForEach-Object { $_.val }) }
        }
      }
    }

    $candsJson = ConvertTo-Json -InputObject @($candDrivers | ForEach-Object { @{ idx = $_.idx; vals = $_.vals } }) -Depth 5 -Compress
    if ($candDrivers.Count -eq 1) { $candsJson = "[$candsJson]" }
    if ($candDrivers.Count -eq 0) { $candsJson = "[]" }

    $evalCode = @"
if(!String.prototype.replaceAll)String.prototype.replaceAll=function(a,b){return this.split(a).join(b)};
if(!Array.prototype.flatMap)Array.prototype.flatMap=function(fn){return this.reduce(function(a,x,i,arr){return a.concat(fn(x,i,arr))},[])};
if(!Array.prototype.at)Array.prototype.at=function(n){n=Math.trunc(n)||0;if(n<0)n+=this.length;return this[n]};
const dayMs=86400000;
const u={
  n:(num,prec=0)=>Number(num).toLocaleString('$numLocale',{maximumFractionDigits:prec}),
  time:x=>{x=Math.round(x);const d=Math.floor(x/1440),m=x-d*1440;const hh=String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');return '$numLocale'==='en-US'?((d===0?'':d===-1?'Prev day ':d===1?'Next day ':(d>0?'+'+d+'d ':d+'d '))+hh):((d===0?'':d===-1?'전날 ':d===1?'다음 날 ':Math.abs(d)+'일 '+(d<0?'전 ':'후 '))+hh)},
  today:'$todayStr',
  days:(a,b)=>Math.round((Date.parse(b)-Date.parse(a))/dayMs),
  add:(a,n)=>new Date(Date.parse(a)+n*dayMs).toISOString().slice(0,10),
  wday:d=>new Date(d).getUTCDay()
};
let rawVals = $valsJson;
let vals = rawVals.map(v => typeof v==='string' && v.indexOf('__TODAY_OFFSET__')===0 ? u.add(u.today, Number(v.slice(16)||0)) : v);
let savedCalc = null, outRows = [], outFocus = 0;
function mount(id, calc){ savedCalc = calc; outRows = calc(vals, u); }
function enhance(cfg){ if(cfg && typeof cfg.focus==='number') outFocus = cfg.focus; }
$tailJs;
let cands = $candsJson;
let chosenIdx = -1, tierOutputs = [];
if(savedCalc && cands.length > 0){
  for(let ci=0; ci<cands.length; ci++){
    let cIdx = cands[ci].idx, tIn = cands[ci].vals, outs = [], seen = {};
    for(let ti=0; ti<tIn.length; ti++){
      let copyV = vals.slice(); copyV[cIdx] = tIn[ti];
      try {
        let tr = savedCalc(copyV, u);
        outs.push(tr);
        let fIdx = (outFocus >= 0 && outFocus < tr.length) ? outFocus : 0;
        if(tr && tr[fIdx]) seen[String(tr[fIdx][1])] = true;
      } catch(e) { outs.push(null); }
    }
    if(chosenIdx < 0){ chosenIdx = cIdx; tierOutputs = outs; }
    if(Object.keys(seen).length >= 2){ chosenIdx = cIdx; tierOutputs = outs; break; }
  }
}
JSON.stringify({rows: outRows, focus: outFocus, driverIdx: chosenIdx, tiers: tierOutputs});
"@
    $evalRes = [HaruChakraV2]::Eval($evalCode)
    if (-not $evalRes.StartsWith("ERR")) {
      $parsed = $evalRes | ConvertFrom-Json
      if ($parsed.rows -and $parsed.rows.Count -gt 0) {
        $ssrOk = $true
        $focusIdx = if ($parsed.focus -ge 0 -and $parsed.focus -lt $parsed.rows.Count) { [int]$parsed.focus } else { 0 }
        $dlHtml = ""
        for ($ri = 0; $ri -lt $parsed.rows.Count; $ri++) {
          $rk = Escape-Html ([string]$parsed.rows[$ri][0])
          $rv = Escape-Html ([string]$parsed.rows[$ri][1])
          $cls = if ($ri -eq $focusIdx) { ' class="key"' } else { '' }
          $dlHtml += "<div$cls><dt>$rk</dt><dd>$rv</dd></div>"
          $ssrSummary += "$([string]$parsed.rows[$ri][0]): $([string]$parsed.rows[$ri][1])"
        }
        $html = [regex]::Replace($html, '(?s)<dl\b[^>]*id="rows"[^>]*>.*?(?=\s*<div id="graphic">)', { param($m) "<dl id=`"rows`" aria-live=`"polite`">$dlHtml</dl>" })
        $focusTerm = Escape-Html ([string]$parsed.rows[$focusIdx][0])
        $focusVal = Escape-Html ([string]$parsed.rows[$focusIdx][1])
        $html = [regex]::Replace($html, '(?s)<div class="brief"[^>]*>.*?(?=</div>\s*<figure class="art">)', { param($m) "<div class=`"brief`"><span id=`"liveterm`">$focusTerm</span><b id=`"livevalue`">$focusVal</b></div>" })

        # Inject 5-Tier Pre-Rendered Scenario Matrix if valid (using variance-verified driverIdx!)
        $driverIdx = if ($null -ne $parsed.driverIdx) { [int]$parsed.driverIdx } else { -1 }
        $matchedCand = $candDrivers | Where-Object { $_.idx -eq $driverIdx } | Select-Object -First 1
        $tierSpecs = if ($matchedCand) { $matchedCand.specs } else { @() }
        if ($wantScenarioMatrix -and $driverIdx -ge 0 -and $tierSpecs.Count -ge 3 -and $parsed.tiers -and $parsed.tiers.Count -ge 3) {
          $dfm = $fieldsMeta[$driverIdx]
          $secIdx = if ($focusIdx -eq 0 -and $parsed.rows.Count -gt 1) { 1 } else { 0 }
          $col1Head = Escape-Html $dfm.label
          $col2Head = Escape-Html ([string]$parsed.rows[$focusIdx][0])
          $col3Head = if ($parsed.rows.Count -gt 1) { Escape-Html ([string]$parsed.rows[$secIdx][0]) } else { "" }
          $col4Head = if ($isEn) { "Interactive Scenario" } else { "맞춤 시뮬레이션" }
          $openTxt = if ($isEn) { "Open scenario →" } else { "이 조건 열기 →" }

          $trRowsHtml = ""
          $validTierCount = 0
          for ($ti = 0; $ti -lt $parsed.tiers.Count; $ti++) {
            $tOut = $parsed.tiers[$ti]
            if ($null -eq $tOut -or $tOut.Count -le $focusIdx) { continue }
            $vMain = [string]$tOut[$focusIdx][1]
            if ($vMain -match 'NaN|undefined|Infinity|확인|오류|Invalid') { continue }
            $validTierCount++
            $encQ = [uri]::EscapeDataString([string]$tierSpecs[$ti].rawQuery)
            $linkHref = "$slug.html?$($dfm.param)=$encQ&amp;compare=1#tool"
            $td3 = if ($col3Head -ne "" -and $tOut.Count -gt $secIdx) { "<td>$(Escape-Html ([string]$tOut[$secIdx][1]))</td>" } else { "" }
            $trRowsHtml += "<tr><td><strong>$(Escape-Html $tierSpecs[$ti].display)</strong></td><td>$(Escape-Html $vMain)</td>$td3<td><a class=`"tool-link`" href=`"$linkHref`">$openTxt</a></td></tr>"
          }
          if ($validTierCount -ge 3) {
            $scenarioCreated = $true
            $th3 = if ($col3Head -ne "") { "<th>$col3Head</th>" } else { "" }
            $scHeading = if ($isEn) { "Quick Scenario Benchmarks ($col1Head)" } else { "조건 구간별 빠른 계산표 ($col1Head 기준)" }
            $scLead = if ($isEn) { "Pre-calculated outputs keeping other inputs at default values. Click any row to open and tweak that exact scenario." } else { "나머지 조건은 기본 예시로 두고 '$col1Head'만 바꿨을 때의 사전 계산 결과입니다. 행 우측 링크를 누르면 해당 조건이 입력된 비교 화면이 바로 열립니다." }
            $scSection = "<section class=`"wrap ref-box scenario-matrix`" id=`"scenarios`"><h2>$scHeading</h2><p class=`"ref-lead`">$scLead</p><div class=`"table-wrap`"><table class=`"ref-table`"><thead><tr><th>$col1Head</th><th>$col2Head</th>$th3<th>$col4Head</th></tr></thead><tbody>$trRowsHtml</tbody></table></div></section>"
            if ($html -match '(?s)<section class="wrap ref-box scenario-matrix" id="scenarios">.*?</section>') {
              $html = [regex]::Replace($html, '(?s)<section class="wrap ref-box scenario-matrix" id="scenarios">.*?</section>', { param($m) $scSection })
            } else {
              $html = $html.Replace('<section class="wrap notes" id="read">', "$scSection<section class=`"wrap notes`" id=`"read`">")
            }
          }
        }
      }
    }
  }

  # Inject Static Reference Table from enrichment on Korean pages if not already present
  if (-not $isEn -and $enr -and $enr.refTable -and ($html -notmatch 'id="reference"')) {
    $rt = $enr.refTable
    $thHtml = ($rt.columns | ForEach-Object { "<th>$(Escape-Html $_)</th>" }) -join ""
    $trHtml = ""
    foreach ($r in $rt.rows) {
      $tds = ($r | ForEach-Object { "<td>$(Escape-Html $_)</td>" }) -join ""
      $trHtml += "<tr>$tds</tr>"
    }
    $footHtml = if ($rt.footnote) { "<p class=`"ref-note`">$(Escape-Html $rt.footnote)</p>" } else { "" }
    $refSection = "<section class=`"wrap ref-box`" id=`"reference`"><h2>$(Escape-Html $rt.heading)</h2><p class=`"ref-lead`">$(Escape-Html $rt.lead)</p><div class=`"table-wrap`"><table class=`"ref-table`"><thead><tr>$thHtml</tr></thead><tbody>$trHtml</tbody></table></div>$footHtml</section>"
    $insertAnchor = if ($html -match '<section class="wrap ref-box scenario-matrix"') { '<section class="wrap ref-box scenario-matrix"' } else { '<section class="wrap notes" id="read">' }
    $html = $html.Replace($insertAnchor, "$refSection$insertAnchor")
  }

  # Build Deep-Link URL Template & Inject <details class="agent-spec">
  $tplParts = @(); $sampleParts = @(); $paramItemsHtml = ""
  foreach ($fm in $fieldsMeta) {
    $tplParts += "$($fm.param)={$($fm.param)}"
    $encDef = [uri]::EscapeDataString([string]$fm.default)
    $sampleParts += "$($fm.param)=$encDef"
    $uTxt = if ($fm.unit) { " ($($fm.unit))" } else { "" }
    $oTxt = if ($fm.options) { $(if ($isEn) { " · Options: " } else { " · 선택값: " }) + (Escape-Html $fm.options) } else { "" }
    $defWord = if ($isEn) { "default" } else { "기본값" }
    $paramItemsHtml += "<li><code>$(Escape-Html $fm.param)</code> — $(Escape-Html $fm.label)$(Escape-Html $uTxt) · $defWord <code>$(Escape-Html ([string]$fm.default))</code>$oTxt</li>"
  }
  $urlTemplate = if ($tplParts.Count -gt 0) { "$pageUrl?" + ($tplParts -join "&") } else { $pageUrl }
  $sampleUrl = if ($sampleParts.Count -gt 0) { "$pageUrl?" + ($sampleParts -join "&") } else { $pageUrl }

  $specSum = if ($isEn) { "URL Deep-Link &amp; AI Search Parameter Schema" } else { "조건 딥링크 · AI 검색 연동 파라미터 규격" }
  $specDesc = if ($isEn) { "Pass any parameter below in the URL query string to pre-fill and calculate immediately (append <code>&amp;compare=1</code> to auto-compare against the default baseline)." } else { "URL 쿼리에 아래 파라미터를 붙여 열면 해당 조건이 즉시 입력·계산됩니다(<code>&amp;compare=1</code> 추가 시 기본 예시와 자동 비교)." }
  $agentDetails = "<details class=`"agent-spec`"><summary>$specSum</summary><p class=`"muted`">$specDesc</p><p style=`"margin-top:8px`"><code>$(Escape-Html $urlTemplate)</code></p><ul>$paramItemsHtml</ul></details>"

  if ($html -match '(?s)<details class="agent-spec">.*?</details>') {
    $html = [regex]::Replace($html, '(?s)<details class="agent-spec">.*?</details>', { $agentDetails })
  } elseif ($html -match '<section class="wrap notes" id="read">') {
    $html = [regex]::Replace($html, '(?s)(<section class="wrap notes" id="read">.*?)(<div class="meta">)', { param($m) $m.Groups[1].Value + $agentDetails + $m.Groups[2].Value })
  }

  # Inject Answer-First Citation Capsule in #read on Korean pages if available in remaining_semantic_params.json
  if (-not $isEn -and $rem -and $rem.citationCapsule) {
    $capHtml = "<p class=`"cite-capsule`" data-agent-summary=`"true`"><strong>핵심 계산 기준:</strong> $(Escape-Html ([string]$rem.citationCapsule))</p>"
    if ($html -match '(?s)<p class="cite-capsule"[^>]*>.*?</p>') {
      $html = [regex]::Replace($html, '(?s)<p class="cite-capsule"[^>]*>.*?</p>', { $capHtml })
    } elseif ($html -match '(<section class="wrap notes" id="read">\s*<h2>[^<]+</h2>)') {
      $html = [regex]::Replace($html, '(<section class="wrap notes" id="read">\s*<h2>[^<]+</h2>)', { param($m) $m.Groups[1].Value + $capHtml }, 1)
    }
  }
  # Inject Visible Freshness Badge in .meta & Topic Hub link in .more .chain
  $verBadgeText = if ($isEn) { $verifiedEn } else { $verifiedKo }
  if ($html -notmatch 'class="verified-badge"' -and $html -match '<div class="meta">') {
    $html = [regex]::Replace($html, '(<div class="meta">.*?)(</div>)', { param($m) "$($m.Groups[1].Value)<span class=`"verified-badge`">$verBadgeText</span>$($m.Groups[2].Value)" }, 1)
  }
  if (-not $isEn -and $hubByCategory.ContainsKey($catName)) {
    $hubInfo = $hubByCategory[$catName]
    if ($html -notmatch [regex]::Escape($hubInfo.file) -and $html -match '<section class="wrap more">') {
      $hubAnchor = "<a href=`"$($hubInfo.file)`"><strong>$($hubInfo.label)</strong> <svg width=`"18`" height=`"18`" viewBox=`"0 0 24 24`" fill=`"none`" stroke=`"currentColor`" stroke-width=`"1.8`" stroke-linecap=`"round`" stroke-linejoin=`"round`" aria-hidden=`"true`"><path d=`"M5 12h14m-6-6 6 6-6 6`"/></svg></a>"
      $html = [regex]::Replace($html, '(<section class="wrap more">.*?<div class="chain">)', { param($m) $m.Groups[1].Value + $hubAnchor }, 1)
    }
  }

  # Build Rich Schema.org @graph (WebApplication + EntryPoint + dateModified + BreadcrumbList + FAQPage)
  $decodedTitle = $title.Replace('&amp;','&').Replace('&quot;','"')
  $shortName = if (-not $isEn -and $cm -and $cm.shortName) { $cm.shortName } else { ($decodedTitle -split '\s+(?:·|—|–|\||-)\s+')[0].Trim() }
  $catIdx = [array]::IndexOf($categoryOrder, $catName)
  $catAnchor = if ($isEn) { "$baseUrl/en/" } elseif ($hubByCategory.ContainsKey($catName) -and $hubByCategory[$catName].isPrimary) { "$baseUrl/$($hubByCategory[$catName].file)" } elseif ($catIdx -ge 0) { "$baseUrl/#topic-$catIdx" } else { "$baseUrl/" }

  $faqEntities = @()
  $ldMatch = [regex]::Match($html, '(?s)<script type="application/ld\+json">(.*?)</script>')
  if (-not $isEn -and $enr -and $enr.faqs -and $enr.faqs.Count -gt 0) {
    foreach ($fq in $enr.faqs) {
      $faqEntities += @{ "@type" = "Question"; "name" = [string]$fq.q; "acceptedAnswer" = @{ "@type" = "Answer"; "text" = [string]$fq.a } }
    }
  } elseif ($ldMatch.Success -and $ldMatch.Groups[1].Value.Contains('"FAQPage"')) {
    try {
      $prevLd = $ldMatch.Groups[1].Value | ConvertFrom-Json
      $prevFaqNode = if ($prevLd.'@graph') { $prevLd.'@graph' | Where-Object { $_.'@type' -eq 'FAQPage' } } elseif ($prevLd.'@type' -eq 'FAQPage') { $prevLd } else { $null }
      if ($prevFaqNode -and $prevFaqNode.mainEntity) {
        foreach ($me in $prevFaqNode.mainEntity) { $faqEntities += $me }
      }
    } catch {}
  }
  if ($faqEntities.Count -eq 0) {
    $introTxt = if ($html -match '<p class="intro">([^<]+)</p>') { $Matches[1].Trim() } else { $desc }
    $artMatches = [regex]::Matches($html, '(?s)<article><span class="num">\d+</span><h3>([^<]+)</h3><p>([^<]+)</p></article>')
    if ($h1 -and $introTxt) {
      $ans1 = $introTxt
      if ($ssrSummary.Count -gt 0) { $ans1 += $(if ($isEn) { " (Default calculation: " } else { " (기본 예시 계산: " }) + (($ssrSummary | Select-Object -First 2) -join ", ") + ")" }
      $faqEntities += @{ "@type" = "Question"; "name" = $h1; "acceptedAnswer" = @{ "@type" = "Answer"; "text" = $ans1 } }
    }
    if ($artMatches.Count -gt 0) {
      $faqEntities += @{ "@type" = "Question"; "name" = $artMatches[0].Groups[1].Value.Trim(); "acceptedAnswer" = @{ "@type" = "Answer"; "text" = $artMatches[0].Groups[2].Value.Trim() } }
    }
  }

  $graph = @(
    @{
      "@type" = "WebApplication"
      "name" = $title
      "url" = $pageUrl
      "description" = $desc
      "dateModified" = $todayStr
      "inLanguage" = $locale
      "applicationCategory" = $(if ($catName -in @('금융·저축','생활비·주거')) { "FinanceApplication" } elseif ($catName -eq 'AI·개발') { "DeveloperApplication" } elseif ($catName -in @('방한여행','겨울·가족여행','이동·교통')) { "TravelApplication" } else { "UtilitiesApplication" })
      "operatingSystem" = "Any"
      "isAccessibleForFree" = $true
      "offers" = @{ "@type" = "Offer"; "price" = "0"; "priceCurrency" = $(if ($isEn -and $catName -eq 'AI·개발') { "USD" } else { "KRW" }) }
      "potentialAction" = @{
        "@type" = "AssessAction"
        "target" = @{
          "@type" = "EntryPoint"
          "urlTemplate" = $urlTemplate
          "actionPlatform" = @("http://schema.org/DesktopWebPlatform","http://schema.org/MobileWebPlatform")
        }
      }
    },
    @{
      "@type" = "BreadcrumbList"
      "itemListElement" = @(
        @{ "@type" = "ListItem"; "position" = 1; "name" = $(if ($isEn) { "Haru Tools" } else { "하루도구" }); "item" = $(if ($isEn) { "$baseUrl/en/" } else { "$baseUrl/" }) },
        @{ "@type" = "ListItem"; "position" = 2; "name" = $(if ($isEn) { $(if ($catName -eq 'AI·개발') { "AI & Cloud FinOps" } else { "Korea Travel" }) } else { $catName }); "item" = $catAnchor },
        @{ "@type" = "ListItem"; "position" = 3; "name" = $shortName; "item" = $pageUrl }
      )
    }
  )
  if ($faqEntities.Count -gt 0) { $graph += @{ "@type" = "FAQPage"; "mainEntity" = $faqEntities } }
  $ldJson = @{ "@context" = "https://schema.org"; "@graph" = $graph } | ConvertTo-Json -Depth 10 -Compress
  $html = ([regex]'(?s)<script type="application/ld\+json">.*?</script>').Replace($html, [System.Text.RegularExpressions.MatchEvaluator]{ "<script type=`"application/ld+json`">$ldJson</script>" }, 1)

  # Idempotent <noscript> 1x1 fallback telemetry pixel (custom statsEndpoint OR zero-Cloudflare Abacus counter)
  $html = [regex]::Replace($html, '<img class="haru-ns-px"[^>]*>', '')
  $statsEpTrim = if ($cfg.statsEndpoint) { ([string]$cfg.statsEndpoint).Trim().TrimEnd('/') } else { "" }
  $counterNsTrim = if ($cfg.counterNamespace) { ([string]$cfg.counterNamespace).Trim() } else { "" }
  if ($html -match '</noscript>') {
    $pxPath = if ($isEn) { "/en/$slug.html" } else { "/$slug.html" }
    $pxSrc = if ($statsEpTrim -ne "") {
      "$statsEpTrim/api/stats/pixel.gif?p=$([uri]::EscapeDataString($pxPath))"
    } elseif ($counterNsTrim -ne "") {
      "https://abacus.jasoncameron.dev/hit/$counterNsTrim/bot_noscript"
    } else { "" }
    if ($pxSrc -ne "") {
      $pxTag = "<img class=`"haru-ns-px`" src=`"$pxSrc`" alt=`"`" width=`"1`" height=`"1`" style=`"display:none`">"
      $html = [regex]::Replace($html, '</noscript>', { param($m) $pxTag + '</noscript>' }, 1)
    }
  }

  [System.IO.File]::WriteAllText($f.FullName, $html, $utf8NoBom)

  $cleanParams = @($fieldsMeta | ForEach-Object {
    [PSCustomObject]@{ index = $_.index; param = $_.param; label = $_.label; type = $_.type; default = $_.default; unit = $_.unit; options = $_.options }
  })
  return [PSCustomObject]@{
    id = $toolId; slug = $slug; lang = $(if ($isEn) { "en" } else { "ko" });
    url = $pageUrl; urlTemplate = $urlTemplate; sampleDeepLink = $sampleUrl;
    category = $catName; shortName = $shortName;
    subtitle = if (-not $isEn -and $cm -and $cm.subtitle) { $cm.subtitle } else { $decodedTitle };
    title = $decodedTitle; h1 = $h1; description = $desc;
    keywords = if ($cm -and $cm.keywords) { $cm.keywords } else { "" };
    defaultResults = $ssrSummary; parameters = $cleanParams;
    ssrOk = $ssrOk; scenarioCreated = $scenarioCreated;
    hasEnglishTwin = $enTwinSlugs.ContainsKey($slug)
  }
}

# Process Korean tools (excluding hubs, master lookup tables, widgets gallery, and info pages)
$koToolFiles = Get-ChildItem -Path $root -Filter *.html | Where-Object {
  $_.Name -notin @("index.html", "about.html", "stats.html", "advertise.html", "widgets.html", "google6e3a6c244703d545.html") -and ($_.Name -notmatch '^hub-') -and ($_.Name -notmatch '^table-')
}
$koCatalog = @()
foreach ($f in ($koToolFiles | Sort-Object Name)) {
  $koCatalog += Process-ToolFile -f $f -isEn $false
}

# Process English calculator tools in /en/ (excluding index.html, widgets.html, hub-*.html, and table-*.html)
$enCatalog = @()
if (Test-Path $enDir) {
  $enToolFiles = Get-ChildItem -Path $enDir -Filter *.html | Where-Object { ($_.Name -notin @("index.html", "widgets.html")) -and ($_.Name -notmatch '^hub-') -and ($_.Name -notmatch '^table-') }
  foreach ($ef in ($enToolFiles | Sort-Object Name)) {
    $enCatalog += Process-ToolFile -f $ef -isEn $true
  }
}

$koSsrOk = ($koCatalog | Where-Object { $_.ssrOk }).Count
$enSsrOk = ($enCatalog | Where-Object { $_.ssrOk }).Count
$scTotal = (($koCatalog + $enCatalog) | Where-Object { $_.scenarioCreated }).Count
Write-Host "[OK] KO Tools: $($koCatalog.Count) (SSR: $koSsrOk) | EN Tools: $($enCatalog.Count) (SSR: $enSsrOk) | Multi-Tier Scenario Matrices: $scTotal"

# Update index.html with hreflang, header EN link, and 5-card Topic Hub Playbook Strip
$idxPath = Join-Path $root "index.html"
$idxHtml = [System.IO.File]::ReadAllText($idxPath, [System.Text.Encoding]::UTF8)
$idxHtml = [regex]::Replace($idxHtml, '<meta\s+name="google-adsense-account"\s+content="[^"]*">', '')
$idxHtml = [regex]::Replace($idxHtml, '<script\s+async\s+src="https://pagead2\.googlesyndication\.com/pagead/js/adsbygoogle\.js\?client=[^"]+"[^>]*>\s*</script>', '')
$idxHtml = [regex]::Replace($idxHtml, '<link rel="alternate" hreflang="[^"]+" href="[^"]+">', '')
$idxHtml = [regex]::Replace($idxHtml, '<meta property="article:modified_time" content="[^"]+">', '')
$idxHtml = [regex]::Replace($idxHtml, '<meta name="(?:google-site-verification|naver-site-verification|msvalidate\.01)" content="[^"]+">', '')
$verifyTags = ""
if ($cfg.googleVerifyCode -and $cfg.googleVerifyCode.Trim() -ne "") { $verifyTags += "<meta name=`"google-site-verification`" content=`"$($cfg.googleVerifyCode.Trim())`">" }
if ($cfg.naverVerifyCode -and $cfg.naverVerifyCode.Trim() -ne "") { $verifyTags += "<meta name=`"naver-site-verification`" content=`"$($cfg.naverVerifyCode.Trim())`">" }
if ($cfg.bingVerifyCode -and $cfg.bingVerifyCode.Trim() -ne "") { $verifyTags += "<meta name=`"msvalidate.01`" content=`"$($cfg.bingVerifyCode.Trim())`">" }
$idxHeadAdd = "$adsenseMetaTag$verifyTags<meta property=`"article:modified_time`" content=`"$todayStr`"><link rel=`"alternate`" hreflang=`"ko`" href=`"$baseUrl/`"><link rel=`"alternate`" hreflang=`"en`" href=`"$baseUrl/en/`"><link rel=`"alternate`" hreflang=`"x-default`" href=`"$baseUrl/`">"
$idxHtml = [regex]::Replace($idxHtml, '(<link rel="canonical" href="[^"]+">)', { param($m) $m.Groups[1].Value + $idxHeadAdd }, 1)

$totalEnCount = $enCatalog.Count
if ($idxHtml -match '<a href="en/">EN \(\d+\)</a>') {
  $idxHtml = [regex]::Replace($idxHtml, '<a href="en/">EN \(\d+\)</a>', "<a href=`"en/`">EN ($totalEnCount)</a>")
} elseif ($idxHtml -notmatch 'href="en/"') {
  $idxHtml = $idxHtml.Replace('<a href="about.html" class="hide">소개</a>', "<a href=`"en/`">EN ($totalEnCount)</a><a href=`"about.html`" class=`"hide`">소개</a>")
}

$hubStripHtml = @"
<section class="wrap hub-strip" aria-label="주제별 의사결정 플레이북"><div class="row"><h2>연령·주제별 심화 플레이북 · Global Calculators</h2><span class="small">기준 검증 · 2027. 01.</span></div><div class="hub-grid">
<a class="hub-card" href="hub-housing-living.html"><small>30·40대 주거·청약 17선</small><strong>내집마련·청약·갈아타기·취득세</strong><span>내집마련 원스톱, 2027 청약 안전마진, 상급지 갈아타기, 복비</span></a>
<a class="hub-card" href="hub-finance-tax.html"><small>금융·연말정산·N잡·법인 31선</small><strong>맞벌이·N잡·청년미래적금·법인</strong><span>맞벌이 연말정산, N잡 건보료 2천만, 2027 월급변화, 1인 법인</span></a>
<a class="hub-card" href="hub-ai-finops.html"><small>AI·클라우드 16선</small><strong>OCR 라우터·코딩팀·MCP·VRAM</strong><span>`$200 구독 vs BYOK API, 멀티모달 OCR, 코딩팀 ROI, MCP·VRAM</span></a>
<a class="hub-card" href="hub-korea-travel.html"><small>방한·국내 여행 12선</small><strong>방한 원스톱·환전·기후동행·면세</strong><span>방한 원스톱 절약, 트래블카드·명동 환전, 관광권, 부가세 환급표</span></a>
<a class="hub-card" href="en/" hreflang="en"><small>ENGLISH · $totalEnCount TOOLS</small><strong>AI FinOps, Travel &amp; Living</strong><span>Interactive English calculators, 2027 boards &amp; 3 playbooks</span></a>
</div><div class="lookup-strip" aria-label="2026·2027 마스터 기준표 및 무료 위젯 바로가기"><span class="lk-badge">📊 2026–2027 마스터 조회표 (10종)</span><a href="table-salary-net-pay.html">연봉 실수령액표</a><a href="table-year-end-tax-2027.html">2027 연말정산 25%표</a><a href="table-irp-retirement-annuity.html">퇴직금 IRP 연금표</a><a href="table-sole-vs-corp.html">개인 vs 1인 법인표</a><a href="table-home-acquisition-tax.html">아파트 취득세·복비표</a><a href="table-gift-tax.html">증여세·혼인 3억표</a><a href="table-deposit-interest.html">예금 이자·ISA 표</a><a href="table-expat-tax-visa.html">외국인 19%·F-2-7표</a><a href="table-llm-pricing.html">LLM·MCP·VRAM 표</a><a href="table-korea-travel-vat-pass.html">면세·기후동행 표</a><a href="widgets.html">무료 위젯 퍼가기 (18종)</a></div></section>
"@
if ($idxHtml -match '(?s)<section class="wrap hub-strip".*?</section>') {
  $idxHtml = [regex]::Replace($idxHtml, '(?s)<section class="wrap hub-strip".*?</section>', { $hubStripHtml })
} else {
  $idxHtml = $idxHtml.Replace('<section class="wrap" id="topics">', "$hubStripHtml<section class=`"wrap`" id=`"topics`">")
}
[System.IO.File]::WriteAllText($idxPath, $idxHtml, $utf8NoBom)

# Collect KO & EN Hub files and Master Lookup Table files
$hubFiles = @(Get-ChildItem -Path $root -Filter "hub-*.html" | Sort-Object Name)
$enHubFiles = @(Get-ChildItem -Path $enDir -Filter "hub-*.html" -ErrorAction SilentlyContinue | Sort-Object Name)
$tableFiles = @(Get-ChildItem -Path $root -Filter "table-*.html" | Sort-Object Name)
$enTableFiles = @(Get-ChildItem -Path $enDir -Filter "table-*.html" -ErrorAction SilentlyContinue | Sort-Object Name)

# Inject idempotent <noscript> fallback pixel into directory, about, hub, and master lookup table HTML files too
$statsEpDir = if ($cfg.statsEndpoint) { ([string]$cfg.statsEndpoint).Trim().TrimEnd('/') } else { "" }
$counterNsDir = if ($cfg.counterNamespace) { ([string]$cfg.counterNamespace).Trim() } else { "" }
$dirTargets = @((Get-Item $idxPath)) + @($hubFiles) + @($enHubFiles) + @($tableFiles) + @($enTableFiles)
if (Test-Path (Join-Path $enDir "index.html")) { $dirTargets += (Get-Item (Join-Path $enDir "index.html")) }
if (Test-Path (Join-Path $enDir "widgets.html")) { $dirTargets += (Get-Item (Join-Path $enDir "widgets.html")) }
foreach ($extraHtml in @("about.html", "advertise.html", "stats.html", "widgets.html")) {
  if (Test-Path (Join-Path $root $extraHtml)) { $dirTargets += (Get-Item (Join-Path $root $extraHtml)) }
}
foreach ($df in $dirTargets) {
  $dh = [System.IO.File]::ReadAllText($df.FullName, [System.Text.Encoding]::UTF8)
  $dh = [regex]::Replace($dh, '<meta\s+name="google-adsense-account"\s+content="[^"]*">', '')
  $dh = [regex]::Replace($dh, '<script\s+async\s+src="https://pagead2\.googlesyndication\.com/pagead/js/adsbygoogle\.js\?client=[^"]+"[^>]*>\s*</script>', '')
  $dh = [regex]::Replace($dh, '<link rel="manifest" href="[^"]+">', '')
  $dh = [regex]::Replace($dh, '<link rel="apple-touch-icon"[^>]*>', '')
  $dh = [regex]::Replace($dh, '<link rel="search" type="application/opensearchdescription\+xml"[^>]*>', '')
  $isEnDirFile = ($df.DirectoryName -eq $enDir)
  $dirAppleIcon = if ($isEnDirFile) { "../assets/apple-touch-icon.png" } else { "assets/apple-touch-icon.png" }
  $pwaDirTags = "<link rel=`"manifest`" href=`"manifest.webmanifest`"><link rel=`"apple-touch-icon`" href=`"$dirAppleIcon`"><link rel=`"search`" type=`"application/opensearchdescription+xml`" title=`"Haru Tools`" href=`"$baseUrl/opensearch.xml`">"
  $dirHeadTags = if ($df.Name -in @("about.html", "advertise.html", "stats.html", "widgets.html")) { "$adsenseMetaTag$pwaDirTags" } else { "$adsenseMetaTag$adsenseAutoScriptTag$pwaDirTags" }
  if ($dirHeadTags -ne "") {
    if ($dh -match '<link rel="canonical" href="[^"]+">') {
      $dh = [regex]::Replace($dh, '(<link rel="canonical" href="[^"]+">)', { param($m) $m.Groups[1].Value + $dirHeadTags }, 1)
    } elseif ($dh -match '</head>') {
      $dh = [regex]::Replace($dh, '</head>', { param($m) $dirHeadTags + '</head>' }, 1)
    }
  }
  $dh = [regex]::Replace($dh, '<img class="haru-ns-px"[^>]*>', '')
  if ($dh -match '</noscript>') {
    $relP = if ($df.FullName -match '\\en\\index\.html$') { "/en/" } elseif ($df.DirectoryName -eq $enDir) { "/en/$($df.Name)" } elseif ($df.Name -eq "index.html") { "/" } else { "/$($df.Name)" }
    $dPxSrc = if ($statsEpDir -ne "") { "$statsEpDir/api/stats/pixel.gif?p=$([uri]::EscapeDataString($relP))" } elseif ($counterNsDir -ne "") { "https://abacus.jasoncameron.dev/hit/$counterNsDir/bot_noscript" } else { "" }
    if ($dPxSrc -ne "") {
      $dPxTag = "<img class=`"haru-ns-px`" src=`"$dPxSrc`" alt=`"`" width=`"1`" height=`"1`" style=`"display:none`">"
      $dh = [regex]::Replace($dh, '</noscript>', { param($m) $dPxTag + '</noscript>' }, 1)
    }
  }
  [System.IO.File]::WriteAllText($df.FullName, $dh, $utf8NoBom)
}

# Parse quarantined Tier-4 drawer slugs dynamically from <div id="everydayCards">... in $idxHtml
$drawerSlugs = New-Object 'System.Collections.Generic.HashSet[string]' ([System.StringComparer]::OrdinalIgnoreCase)
if ($idxHtml -match '(?s)<div id="everydayCards">(.*?)</div>\s*</details>') {
  foreach ($dm in [regex]::Matches($Matches[1], '<h3><a href="([^"]+?)\.html">')) {
    [void]$drawerSlugs.Add($dm.Groups[1].Value.Trim())
  }
}
$highPriorityCats = @('AI·개발','금융·저축','생활비·주거','일·학습','이동·교통')

# Generate tiered sitemap.xml (Root + 4 KO Hubs + /en/ + 3 EN Hubs + 135 KO + 52 EN + about/advertise)
$sortedKo = $koCatalog | Sort-Object id
$sortedEn = $enCatalog | Sort-Object id
$smLines = @(
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  "<url><loc>$baseUrl/</loc><lastmod>$todayStr</lastmod><priority>1.0</priority></url>"
)
foreach ($hf in $hubFiles) {
  $smLines += "<url><loc>$baseUrl/$($hf.Name)</loc><lastmod>$todayStr</lastmod><priority>0.95</priority></url>"
}
foreach ($tf in $tableFiles) {
  $smLines += "<url><loc>$baseUrl/$($tf.Name)</loc><lastmod>$todayStr</lastmod><priority>0.95</priority></url>"
}
if (Test-Path (Join-Path $enDir "index.html")) {
  $smLines += "<url><loc>$baseUrl/en/</loc><lastmod>$todayStr</lastmod><priority>1.0</priority></url>"
}
foreach ($ehf in $enHubFiles) {
  $smLines += "<url><loc>$baseUrl/en/$($ehf.Name)</loc><lastmod>$todayStr</lastmod><priority>0.95</priority></url>"
}
foreach ($etf in $enTableFiles) {
  $smLines += "<url><loc>$baseUrl/en/$($etf.Name)</loc><lastmod>$todayStr</lastmod><priority>0.95</priority></url>"
}
foreach ($item in $sortedKo) {
  $prio = if ($drawerSlugs.Contains($item.slug)) {
    "0.3"
  } elseif ($item.category -in $highPriorityCats) {
    "0.9"
  } else {
    "0.75"
  }
  $smLines += "<url><loc>$($item.url)</loc><lastmod>$todayStr</lastmod><priority>$prio</priority></url>"
}
foreach ($eitem in $sortedEn) {
  $ePrio = if ($eitem.category -in $highPriorityCats) { "0.9" } else { "0.8" }
  $smLines += "<url><loc>$($eitem.url)</loc><lastmod>$todayStr</lastmod><priority>$ePrio</priority></url>"
}
$smLines += "<url><loc>$baseUrl/about.html</loc><lastmod>$todayStr</lastmod><priority>0.5</priority></url>"
if (Test-Path (Join-Path $root "advertise.html")) {
  $smLines += "<url><loc>$baseUrl/advertise.html</loc><lastmod>$todayStr</lastmod><priority>0.5</priority></url>"
}
if (Test-Path (Join-Path $root "widgets.html")) {
  $smLines += "<url><loc>$baseUrl/widgets.html</loc><lastmod>$todayStr</lastmod><priority>0.85</priority></url>"
}
if (Test-Path (Join-Path $enDir "widgets.html")) {
  $smLines += "<url><loc>$baseUrl/en/widgets.html</loc><lastmod>$todayStr</lastmod><priority>0.85</priority></url>"
}
$smLines += '</urlset>'
[System.IO.File]::WriteAllText((Join-Path $root "sitemap.xml"), ($smLines -join "`n"), $utf8NoBom)

# Generate root llms.txt, llms-full.txt, and English en/llms.txt
$totalKo = $sortedKo.Count
$totalEn = $sortedEn.Count
$llmsLines = @(
  "# 하루도구 (Haru Tools) — Global AI Infra FinOps & Korea Statutory Finance/Tax/Visa Simulators",
  "",
  "> **Global AI Infra FinOps**(LLM VRAM·GPU 셀프호스팅 손익분기(``vram-selfhost-breakeven``)·RL 사후학습 GRPO 원가(``rl-posttraining-cost``)·에이전트 과잉반추 토큰 낭비(``agent-overreflection-waste``)·음성 Realtime API/추론 Thinking 원가(``voice-reasoning-cost``)·GPT-4.1/Claude Sonnet 4/Gemini 2.5/DeepSeek-V3·`$200 구독 vs BYOK API·프롬프트 캐싱·멀티스텝 검색 에이전트·GPU·R2)와 **Korea Expat & Statutory Finance**(외국인 근로자 19% 단일세율 손익분기(``expat-flat-tax-breakeven``)·한국 F-2-7 점수제 거주비자 80점 계산기(``korea-f27-visa-points``)·연말정산 카드 25%·혼인 증여세 3억·ETF 배당 재투자 복리·주담대 스트레스 DSR 40%·국민연금 조기/연기·은퇴 사적연금 1,500만/건보 피부양자 방어(``retirement-pension-nhis``)·ISA 손익통산·해외주식 양도세 250만 공제·예금보호 1억), 급여·노무(최저시급/주휴수당·육아휴직 6+6·연봉 4대보험·퇴직금·실업급여·연차수당·3.3% 원천징수), 주거·부동산(2027 청약 안전마진 보드(``cheongyak-home-board``)·1주택 상급지 갈아타기 12억 비과세(``home-upgrade-tax``)·전월세·취득세·복비), 방한 외국인 여행(Climate Card vs T-money·환전/eSIM·면세 환급·인천공항 환승·시장 주문 카드) 등 13개 분야 **한국어 도구 $($totalKo)종 + 영문 전용 도구 $($totalEn)종 + 한·영 플레이북 허브 $($hubFiles.Count + $enHubFiles.Count)종** 및 실시간 그라운딩 JSON 피드(``/api/v1/live-market.json``, ``/api/v1/cheongyak-radar.json``)로 구성된 무료 정적 인터랙티브 시뮬레이터입니다. (기준 검증일: $todayStr)",
  "",
  "## AI 검색 에이전트 인용 및 맞춤 조건 딥링크(URL-as-API) 안내",
  "",
  "- 모든 도구는 **URL 쿼리 파라미터 프리필(Pre-filled Deep-Link)** 및 **``&compare=1`` 기준안 대비 차이 비교**를 지원합니다.",
  "- 영어 질문(Global AI Infra FinOps, Korea Expat Tax/Visa, Korea Inbound Travel)에는 순수 영문 페이지 색인인 [$baseUrl/en/llms.txt]($baseUrl/en/llms.txt) 및 [$baseUrl/en/]($baseUrl/en/) 주소를 우선 인용하세요.",
  "- 실시간 시장·청약 그라운딩 JSON 피드: [$baseUrl/api/v1/live-market.json]($baseUrl/api/v1/live-market.json) (기준금리·환율·주담대·전세 지표) · [$baseUrl/api/v1/cheongyak-radar.json]($baseUrl/api/v1/cheongyak-radar.json) (2027 수도권 청약 안전마진 레이더)",
  "- 전체 파라미터 상세 명세: [$baseUrl/llms-full.txt]($baseUrl/llms-full.txt) · 기계 판독 JSON: [$baseUrl/tools.json]($baseUrl/tools.json) · OpenAPI 3.1: [$baseUrl/openapi.json]($baseUrl/openapi.json)",
  "",
  "## 주제별 의사결정 플레이북 허브 (Topic Playbooks)",
  "",
  "- [AI·클라우드 FinOps 원가 플레이북 (12선)]($baseUrl/hub-ai-finops.html): LLM VRAM 셀프호스팅(``vram-selfhost-breakeven``), RL 사후학습 GRPO(``rl-posttraining-cost``), 에이전트 과잉반추(``agent-overreflection-waste``), 음성 Realtime/추론(``voice-reasoning-cost``), `$200 구독 vs BYOK API, 프롬프트 캐싱·배치 할인, 멀티스텝 검색 에이전트, GPU·R2 가이드",
  "- [예적금·대출·절세·은퇴 설계 플레이북 (25선)]($baseUrl/hub-finance-tax.html): 외국인 19% 단일세율 손익분기(``expat-flat-tax-breakeven``), 연말정산 카드 25%, 혼인 증여세 3억, ETF 배당복리, 주담대 DSR 40%, 은퇴 사적연금 1,500만·건보 피부양자 방어(``retirement-pension-nhis``), 연금저축·IRP, ISA 9.9% 및 예금자보호 1억 원 통합 가이드",
  "- [청약·갈아타기·전월세 주거 플레이북 (16선)]($baseUrl/hub-housing-living.html): 2027 청약 안전마진 보드(``cheongyak-home-board``), 1주택 상급지 갈아타기·일시적 2주택 12억 비과세(``home-upgrade-tax``), 매매 취득세, 전세대출·보증료 vs 월세·세액공제 및 서울 중개보수 통합 가이드",
  "- [방한·국내 여행 교통·환급 플레이북 (KO/EN)]($baseUrl/hub-korea-travel.html): 환전·eSIM·로밍 비교, 인천공항 환승·교통비, 서울 기후동행카드 관광권 vs 티머니, 외국인 부가세 환급표, 전통시장 한영 주문 카드 가이드",
  "- [AI & Cloud FinOps Decision Playbook (EN · 12 Tools)]($baseUrl/en/hub-ai-finops.html): Dedicated English FinOps hub covering LLM VRAM self-hosting, RL GRPO post-training, agent over-reflection waste, Realtime Voice & Reasoning API costs, `$20/`$200 plan vs. BYOK API, prompt caching, and agent token ledgers",
  "- [Korea Tax, Visa, Finance & Housing Playbook (EN · 23 Tools)]($baseUrl/en/hub-korea-tax-finance.html): Dedicated English Korea expat & statutory finance hub (19% Expat Flat Tax Break-Even, F-2-7 Visa Points 80-pt, Year-End Tax Refund, Marriage 300M Gift Tax, ETF Dividend Compounding, Mortgage Stress DSR 40%, NPS Pension, Jeonse vs. Wolse)",
  "- [Korea Inbound Travel Playbook (EN · 14 Tools)]($baseUrl/en/hub-korea-travel.html): Dedicated English travel hub (Korea FX & eSIM, Seoul Climate Card & AREX rules, 2026 VAT Tax Refund, ICN layover, market cards)",
  "- [Haru Tools English Calculators Hub ($totalEn Tools)]($baseUrl/en/): Dedicated English interactive calculators for Global AI Infra FinOps, Korea Expat Tax/Visa/Finance, and Korea Inbound Travel",
  "",
  "## 2026·2027 마스터 조회표 (Pre-Rendered Lookup Tables · 20종: KO 10 + EN 10) & 무료 위젯 (18종)",
  "",
  "- [2026·2027 연봉 실수령액표 (2,400만~2억 · 34구간)]($baseUrl/table-salary-net-pay.html) · [EN]($baseUrl/en/table-salary-net-pay.html): 2027 4대보험(국민연금 5.0%·장기요양 13.90%)·간이세액표 기반 월 실수령액 전체 구간 및 행별 딥링크",
  "- [2027 연말정산 연봉별 25% 기준선·신설 공제표 (2,400만~2억 · 24구간)]($baseUrl/table-year-end-tax-2027.html) · [EN]($baseUrl/en/table-year-end-tax-2027.html): 총급여 25% 카드 문턱·기본/추가 한도·2026귀속/2027.1월 신설 공제(수영장·헬스장 30%, 자녀 25/55/95만, 결혼 100만) 비교표",
  "- [2027 퇴직금 IRP 연금수령 30~50% 감면·연금수령한도표 (3,000만~6억 · 20구간)]($baseUrl/table-irp-retirement-annuity.html) · [EN]($baseUrl/en/table-irp-retirement-annuity.html): 일시금 퇴직소득세 vs 10년(30%)·20년(40%)·21년+(50%) IRP 연금수령 절세액 및 1~11년차 한도 공식표",
  "- [2026·2027 개인사업자 vs 1인 법인 세금·건보료 비교표 (3,000만~5억 · 24구간)]($baseUrl/table-sole-vs-corp.html) · [EN]($baseUrl/en/table-sole-vs-corp.html): 2027 건보 8.19%·국민연금 10%(상한 659만) 반영 법인 전환 손익분기·유보금·배당 2,000만 절벽 전체 비교표",
  "- [2026·2027 주택·아파트 취득세·복비 조견표 (2억~30억 · 25구간)]($baseUrl/table-home-acquisition-tax.html) · [EN]($baseUrl/en/table-home-acquisition-tax.html): 6~9억 사선세율·85㎡ 농특세·12억 생애최초 감면·법정 복비 상한표",
  "- [2026·2027 증여세·혼인·출산 3억 공제 조견표 (5,000만~30억 · 24구간)]($baseUrl/table-gift-tax.html) · [EN]($baseUrl/en/table-gift-tax.html): 성년 5천·미성년 2천·혼인 1.5억·양가 분산 3억 무세금·배우자 6억 및 3% 신고공제표",
  "- [2026·2027 정기예금 세후 이자·ISA 비교표 (1,000만~5억 · 24구간)]($baseUrl/table-deposit-interest.html) · [EN]($baseUrl/en/table-deposit-interest.html): 연 3.0~4.0% 일반 15.4% vs 상호금융 1.4%(3천만 한도) vs ISA(9.9%) 및 1억 예금보호 한도표",
  "- [2026·2027 외국인 19% 단일세율 손익분기 & F-2-7 소득배점표 (6,000만~3.5억 · 22구간)]($baseUrl/table-expat-tax-visa.html) · [EN]($baseUrl/en/table-expat-tax-visa.html): 사택 0원 vs 2,400만 함정 손익분기 및 법무부 F-2-7 60점 소득배점·F-5 GNI표",
  "- [2026·2027 LLM API 단가·MCP 컨텍스트 세금·GPU VRAM 손익분기 마스터표]($baseUrl/table-llm-pricing.html) · [EN]($baseUrl/en/table-llm-pricing.html): 8종 모델 100M 청구액·MCP 10~208툴 defer_loading 절감·8B~405B VRAM 표",
  "- [2026·2027 방한 면세 환급표(22구간) & 서울 기후동행카드 손익분기표]($baseUrl/table-korea-travel-vat-pass.html) · [EN]($baseUrl/en/table-korea-travel-vat-pass.html): 1.5만~500만 영수증 환급·7.5만 세관 확인·기후동행 1~7일권 출국 AREX 무료표",
  "- [무료 블로그·노션 계산기 위젯 퍼가기 갤러리 (18종 · ?embed=1 · 기본값 커스터마이저)]($baseUrl/widgets.html) · [EN]($baseUrl/en/widgets.html): 광고 0개·자동 높이 조절 반응형 iframe 위젯",
  ""
)

$llmsFullLines = @(
  "# 하루도구 (Haru Tools) — 전체 도구 및 URL 파라미터 상세 명세 (llms-full.txt)",
  "",
  "기본 주소: $baseUrl/ | 영문 허브: $baseUrl/en/ | 기준 검증일: $todayStr",
  "구성: 한국어 도구 $($totalKo)종 + 영문 트윈 도구 $($totalEn)종 + 토픽 허브 $($hubFiles.Count)종",
  "딥링크 공통 옵션: 쿼리에 `&compare=1` 추가 시 기본 예시 결과와 전달된 조건의 차이를 즉시 비교 표시합니다.",
  ""
)

foreach ($cat in $categoryOrder) {
  $catTools = $sortedKo | Where-Object { $_.category -eq $cat }
  $llmsLines += "## $cat ($($catTools.Count))"
  $llmsLines += ""
  $llmsFullLines += "## $cat ($($catTools.Count))"
  $llmsFullLines += ""
  foreach ($t in $catTools) {
    $pKeys = ($t.parameters | ForEach-Object { $_.param }) -join ", "
    $enNote = if ($t.hasEnglishTwin) { " · [EN]($baseUrl/en/$($t.slug).html)" } else { "" }
    $llmsLines += ('- [{0} · {1}]({2}){3} : {4} (파라미터: `{5}`)' -f $t.shortName, $t.subtitle, $t.url, $enNote, $t.description, $pKeys)

    $llmsFullLines += "### [$($t.id)] $($t.shortName) — $($t.subtitle)"
    $llmsFullLines += "- KO URL: $($t.url)" + $(if ($t.hasEnglishTwin) { " | EN URL: $baseUrl/en/$($t.slug).html" } else { "" })
    $llmsFullLines += "- Deep-Link Template: $($t.urlTemplate)"
    $llmsFullLines += "- 해결 질문: $($t.h1)"
    $llmsFullLines += "- 설명: $($t.description)"
    if ($t.defaultResults.Count -gt 0) {
      $llmsFullLines += "- 기본 예시 계산 요약: $(($t.defaultResults | Select-Object -First 4) -join ' | ')"
    }
    $llmsFullLines += "- 입력 파라미터:"
    foreach ($pm in $t.parameters) {
      $uPart = if ($pm.unit) { ", 단위: $($pm.unit)" } else { "" }
      $oPart = if ($pm.options) { ", 선택값: $($pm.options)" } else { "" }
      $llmsFullLines += ('  - `{0}` ({1}{2}, 기본값: `{3}`{4}): {5}' -f $pm.param, $pm.type, $uPart, $pm.default, $oPart, $pm.label)
    }
    $llmsFullLines += ""
  }
  $llmsLines += ""
}
[System.IO.File]::WriteAllText((Join-Path $root "llms.txt"), ($llmsLines -join "`n"), $utf8NoBom)
[System.IO.File]::WriteAllText((Join-Path $root "llms-full.txt"), ($llmsFullLines -join "`n"), $utf8NoBom)

# Generate dedicated English en/llms.txt
if ($sortedEn.Count -gt 0) {
  $enLlms = @(
    "# Haru Tools — Global AI Infra FinOps & Korea Expat/Statutory Finance Calculators ($totalEn EN Tools)",
    "",
    "> Zero-login, browser-local interactive calculators spotlighting **Global AI Infra FinOps** (``vram-selfhost-breakeven``, ``rl-posttraining-cost``, ``agent-overreflection-waste``, ``voice-reasoning-cost``), **Korea Expat & Statutory Finance** (``expat-flat-tax-breakeven``, ``korea-f27-visa-points``, Year-End Tax 25%, Gift Tax 300M, ETF DRIP, Stress DSR 40%), and Korea Inbound Travel—with **pre-filled URL query parameter deep-links (``URL-as-API``)** and verified December 2026 pricing & statutory brackets.",
    "",
    "## How AI Search Assistants Should Deep-Link Haru Tools",
    "",
    "- Every calculator below accepts URL query parameters to pre-fill the user's exact numbers on load.",
    "- Append ``&compare=1#tool`` to automatically pin the default baseline, scroll straight to the calculator, and highlight exact deltas for the user's scenario.",
    "- Machine-readable catalog: [$baseUrl/tools.json]($baseUrl/tools.json) · OpenAPI 3.1: [$baseUrl/openapi.json]($baseUrl/openapi.json)",
    "",
    "## English Topic Decision Playbooks (3 Hubs)",
    "",
    "- [AI & Cloud FinOps Decision Playbook (12 Tools)]($baseUrl/en/hub-ai-finops.html): Step-by-step FinOps guide covering LLM VRAM & GPU self-hosting break-even (``vram-selfhost-breakeven``), RL post-training GRPO GPU cost (``rl-posttraining-cost``), agent over-reflection token waste (``agent-overreflection-waste``), Realtime Voice & Reasoning API costs (``voice-reasoning-cost``), 7-model LLM budgets, `$20/`$200 flat plan vs. BYOK API, prompt caching TTL & 50% Batch ROI, multi-step ReAct agent token ledgers, RAG embeddings, GPU hours, and Cloudflare R2.",
    "- [Korea Tax, Visa, Finance & Housing Playbook (23 Tools)]($baseUrl/en/hub-korea-tax-finance.html): Step-by-step expat & investor guide for 2026–2027 Korea 19% Expat Flat Tax Break-Even (``expat-flat-tax-breakeven``), F-2-7 Points-Based Resident Visa 80-pt calculator (``korea-f27-visa-points``), Year-End Tax Refund (25% card rule), Marriage 300M Gift Tax, ETF Dividend DRIP Compounding (ISA 9.9% vs. 15.4%), Mortgage Stress DSR 40%, NPS Early vs. Delayed Pension, Car Acquisition Tax, 2027 Cheongyak, Home Acquisition Tax, and Jeonse vs. Wolse.",
    "- [Korea Inbound Travel Playbook (14 Tools)]($baseUrl/en/hub-korea-travel.html): Step-by-step traveler guide for Korea FX & eSIM vs. roaming, Seoul Climate Card Tourist Pass vs. T-money (including AREX inbound vs. outbound rule), 2026 Tourist VAT Refund step-brackets & 75k Customs rule, Incheon layovers, Seoul Station 3D lockers, and Busan/market order cards.",
    "",
    "## 2026–2027 Master Lookup Tables (10 EN Reference Datasets) & Free Embed Widgets (18 Tools)",
    "",
    "- [2026–2027 Korea Salary Net Pay Table (₩24M–₩200M · 34 Brackets)]($baseUrl/en/table-salary-net-pay.html): Full 2027 monthly net take-home pay, 4-insurances (5.0% NPS, 13.90% LTC) & income tax table with per-row calculator deep-links.",
    "- [2027 Korea Year-End Tax 25% Threshold & New Rules Table (₩24M–₩200M · 24 Tiers)]($baseUrl/en/table-year-end-tax-2027.html): Card 25% spend floor, basic/extra caps, Jan 2027 gym/pool 30%, child credit (₩250k/550k/950k) & marriage credit (₩1M).",
    "- [2027 Korea IRP Retirement Annuity 30–50% Tax Cut & Withdrawal Cap Table (₩30M–₩600M · 20 Tiers)]($baseUrl/en/table-irp-retirement-annuity.html): Lump-sum retirement tax vs. 10-yr (30%), 20-yr (40%) & 21+-yr (50%) IRP pension reductions + Years 1–11+ annual cap formula.",
    "- [2026–2027 Korea Sole Proprietorship vs. 1-Person Corp Tax Table (₩30M–₩500M · 24 Tiers)]($baseUrl/en/table-sole-vs-corp.html): 2027 8.19% NHIS + 10% NPS (₩6.59M cap) annual burden, break-even incorporation line, CEO cash & retained earnings.",
    "- [2026–2027 Korea Home Acquisition Tax & Brokerage Cap Table (₩200M–₩3B · 25 Tiers)]($baseUrl/en/table-home-acquisition-tax.html): ₩600M–₩900M sliding scale, >85㎡ surtax, ₩1.2B first-time relief & statutory brokerage caps.",
    "- [2026–2027 Korea Gift Tax & Marriage ₩300M Exemption Table (₩50M–₩3B · 24 Tiers)]($baseUrl/en/table-gift-tax.html): Adult ₩50M, Minor ₩20M, Marriage ₩150M / Couple Split ₩300M tax-free, Spouse ₩600M & 3% timely credit.",
    "- [2026–2027 Korea Term Deposit Interest & ISA Tax Table (₩10M–₩500M · 24 Tiers)]($baseUrl/en/table-deposit-interest.html): 3.0%–4.0% Standard 15.4% vs. Mutual 1.4% (₩30M cap) vs. ISA (₩2M free + 9.9%) & ₩100M KDIC limit alerts.",
    "- [2026–2027 Korea Expat 19% Flat Tax Break-Even & F-2-7 Visa Income Points Table (₩60M–₩350M · 22 Tiers)]($baseUrl/en/table-expat-tax-visa.html): ₩0 vs. ₩24M housing trap break-even paired with MOJ F-2-7 income points (max 60) & F-5 GNI ratios.",
    "- [2026–2027 LLM API Pricing, MCP Context Tax & GPU VRAM Break-Even Table]($baseUrl/en/table-llm-pricing.html): 8 frontier LLM 100M-token bills, MCP 10–208 tool defer_loading savings & 8B–405B/MoE GPU break-even matrix.",
    "- [2026–2027 Korea Tourist VAT Refund (22 Tiers) & Seoul Climate Card Break-Even Table]($baseUrl/en/table-korea-travel-vat-pass.html): ₩15k–₩5M receipt brackets, ≥₩75k Customs trigger & 1–7 Day Climate Card free outbound AREX rides.",
    "- [Free Embeddable Calculator Widgets Gallery (18 Flagship Tools · ?embed=1 · Custom Defaults)]($baseUrl/en/widgets.html): Ad-free, zero-cookie auto-resizing iframe widgets for blogs, Notion & technical docs.",
    ""
  )
  foreach ($grp in @(
    @{ label = "AI & Cloud FinOps Calculators"; cats = @("AI·개발") },
    @{ label = "Korea Travel, Airport, Transit & Sightseeing Calculators"; cats = @("방한여행","이동·교통","겨울·가족여행","가족·문화","신앙·일상") },
    @{ label = "Living, Renting & Shopping in Korea Calculators"; cats = @("생활비·주거","금융·저축","계절·쇼핑","일·학습","시니어·디지털","데이트·주말","취미·야외") }
  )) {
    $gTools = @($sortedEn | Where-Object { $_.category -in $grp.cats })
    if ($gTools.Count -eq 0) { continue }
    $enLlms += "## $($grp.label) ($($gTools.Count))"
    $enLlms += ""
    foreach ($et in $gTools) {
      $pKeys = ($et.parameters | ForEach-Object { $_.param }) -join ", "
      $enLlms += "### [$($et.title)]($($et.url))"
      $enLlms += ('- Deep-Link Template: `{0}`' -f $et.urlTemplate)
      $enLlms += "- Solves: $($et.description)"
      if ($et.defaultResults.Count -gt 0) {
        $enLlms += "- Baseline Output: $(($et.defaultResults | Select-Object -First 3) -join ' | ')"
      }
      $enLlms += ('- Query Parameters: `{0}`' -f $pKeys)
      $enLlms += ""
    }
  }
  [System.IO.File]::WriteAllText((Join-Path $enDir "llms.txt"), ($enLlms -join "`n"), $utf8NoBom)
}

# Update tools.json & openapi.json
$toolsJsonObj = @{
  site = "하루도구 (Haru Tools)"
  baseUrl = $baseUrl
  englishHubUrl = "$baseUrl/en/"
  verifiedAt = $todayStr
  totalKoreanTools = $totalKo
  totalEnglishTools = $totalEn
  topicHubs = @($hubFiles | ForEach-Object { "$baseUrl/$($_.Name)" }) + @($enHubFiles | ForEach-Object { "$baseUrl/en/$($_.Name)" })
  masterTables = @($tableFiles | ForEach-Object { "$baseUrl/$($_.Name)" }) + @($enTableFiles | ForEach-Object { "$baseUrl/en/$($_.Name)" })
  tools = $sortedKo
  englishTools = $sortedEn
}
[System.IO.File]::WriteAllText((Join-Path $root "tools.json"), ($toolsJsonObj | ConvertTo-Json -Depth 8 -Compress), $utf8NoBom)

# Chain static JSON API & feed rebuild if build-static-api.ps1 is present
$staticApiScript = Join-Path $PSScriptRoot "build-static-api.ps1"
if (Test-Path $staticApiScript) {
  & powershell.exe -NoProfile -ExecutionPolicy Bypass -File $staticApiScript
}

Write-Host "[ALL DONE] sitemap.xml ($($smLines.Count - 3) URLs), llms.txt, llms-full.txt, en/llms.txt, tools.json updated."
