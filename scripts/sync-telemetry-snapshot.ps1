<#
.SYNOPSIS
  Zero-Cloudflare Global Telemetry Rollup Archiver (Pure Abacus + GitHub Actions Snapshot)
  Reads permanent Abacus KPI, daily, bot, source, surface, and top-calculator counters with gentle rate pacing
  and persists a fast single-JSON historical snapshot to api/v1/telemetry-snapshot.json.
#>
$ErrorActionPreference = "Stop"
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
$utf8NoBom = New-Object System.Text.UTF8Encoding($false)

$root = Split-Path -Parent $PSScriptRoot
$cfg = [System.IO.File]::ReadAllText((Join-Path $root "site.config.json"), [System.Text.Encoding]::UTF8) | ConvertFrom-Json
$snapPath = Join-Path $root "api\v1\telemetry-snapshot.json"
$snap = [System.IO.File]::ReadAllText($snapPath, [System.Text.Encoding]::UTF8) | ConvertFrom-Json

$ns = ([string]$cfg.counterNamespace).Trim()
if (-not $ns) { Write-Host "[SKIP] counterNamespace empty"; exit 0 }

$script:reqCount = 0
function Get-Abacus([string]$Key) {
  $safeKey = ($Key -replace '[^a-zA-Z0-9_-]', '_')
  if ($safeKey.Length -gt 60) { $safeKey = $safeKey.Substring(0, 60) }
  $script:reqCount++
  # Abacus rate limit is 30 req / 10s per IP; pace every 20 requests cleanly when running full batch sync
  if ($script:reqCount % 20 -eq 0) {
    [System.Threading.Thread]::Sleep(4500)
  }
  try {
    $r = Invoke-RestMethod -Uri "https://abacus.jasoncameron.dev/get/$ns/$safeKey" -TimeoutSec 8
    return [int]($r.value)
  } catch {
    return 0
  }
}

function ConvertTo-Hashtable($obj) {
  $h = @{}
  if ($null -eq $obj) { return $h }
  foreach ($p in $obj.PSObject.Properties) { $h[$p.Name] = $p.Value }
  return $h
}

$isV12 = ($snap -and ($snap.schema_version -eq "1.2"))
$kpis       = if ($isV12) { ConvertTo-Hashtable $snap.kpis } else { @{} }
$dailyHuman = if ($isV12) { ConvertTo-Hashtable $snap.dailyHuman } else { @{} }
$dailyBots  = if ($isV12) { ConvertTo-Hashtable $snap.dailyBots } else { @{} }
$byAgent    = if ($isV12) { ConvertTo-Hashtable $snap.byAgent } else { @{} }
$byBot      = if ($isV12) { ConvertTo-Hashtable $snap.byBot } else { @{} }
$bySurface  = if ($isV12) { ConvertTo-Hashtable $snap.bySurface } else { @{} }
$topTools   = if ($isV12) { ConvertTo-Hashtable $snap.topTools } else { @{} }
$topParams  = if ($isV12) { ConvertTo-Hashtable $snap.topParams } else { @{} }

$kpiMap = @{
  pv_total            = "total_human_pageviews"
  ext_total           = "external_human_visits"
  ai_total            = "ai_referred_human_visits"
  dark_total          = "dark_agent_visits"
  headless_total      = "headless_browser_visits"
  bot_total           = "total_bot_crawls"
  bot_noscript        = "noscript_bot_crawls"
  deep_total          = "deeplink_hydrations"
  copy_total          = "viral_copies"
  webmcp_total        = "webmcp_calls"
  en_total            = "en_pageviews"
  ad_filled_total     = "ad_filled_views"
  ad_viewable_total   = "ad_viewable_impressions"
  ai_ad_viewable_total = "ai_ad_viewable_impressions"
}
foreach ($ak in $kpiMap.Keys) {
  $v = Get-Abacus $ak
  $field = $kpiMap[$ak]
  if ($v -gt ([int]$kpis[$field])) { $kpis[$field] = $v }
}
if (([int]$kpis["headless_browser_visits"]) + ([int]$kpis["noscript_bot_crawls"]) -gt ([int]$kpis["total_bot_crawls"])) {
  $kpis["total_bot_crawls"] = ([int]$kpis["headless_browser_visits"]) + ([int]$kpis["noscript_bot_crawls"])
}

# Sync last 7 days daily counters
for ($i = 6; $i -ge 0; $i--) {
  $d = (Get-Date).ToUniversalTime().AddDays(-$i).ToString("yyyy-MM-dd")
  $dpv  = Get-Abacus "d_pv_$d"
  $dai  = Get-Abacus "d_ai_$d"
  $dbot = Get-Abacus "d_bot_$d"
  $prevD = if ($dailyHuman.ContainsKey($d)) { $dailyHuman[$d] } else { $null }
  $dailyHuman[$d] = [ordered]@{
    day          = $d
    human_views  = [Math]::Max($dpv, $(if ($prevD) { [int]$prevD.human_views } else { 0 }))
    ai_referrals = [Math]::Max($dai, $(if ($prevD) { [int]$prevD.ai_referrals } else { 0 }))
    deeplinks    = $(if ($prevD) { [int]$prevD.deeplinks } else { 0 })
  }
  if ($dbot -gt ([int]$dailyBots[$d])) { $dailyBots[$d] = $dbot }
}

# Sync bot breakdown
$botDefs = @(
  @("Bingbot", "microsoft", "bot_Bingbot"),
  @("OAI-SearchBot", "openai", "bot_OAI-SearchBot"),
  @("ChatGPT-User", "openai", "bot_ChatGPT-User"),
  @("GPTBot", "openai", "bot_GPTBot"),
  @("PerplexityBot", "perplexity", "bot_PerplexityBot"),
  @("ClaudeBot", "anthropic", "bot_ClaudeBot"),
  @("Googlebot", "google", "bot_Googlebot"),
  @("Google-Extended", "google", "bot_Google-Extended"),
  @("Google-Lighthouse", "google", "bot_Google-Lighthouse"),
  @("Naver-Yeti", "naver", "bot_Naver-Yeti"),
  @("Applebot", "apple", "bot_Applebot"),
  @("AI-Crawler", "ai_search", "bot_AI-Crawler"),
  @("Headless-Agent-Browser", "headless", "headless_total"),
  @("NoJS-Crawler-Pixel", "noscript", "bot_noscript")
)
foreach ($bd in $botDefs) {
  $cnt = if ($bd[2] -eq "headless_total") { [int]$kpis["headless_browser_visits"] } elseif ($bd[2] -eq "bot_noscript") { [int]$kpis["noscript_bot_crawls"] } else { Get-Abacus $bd[2] }
  if ($cnt -gt 0) {
    $bk = "$($bd[0])|$($bd[1])"
    if ($cnt -gt ([int]$byBot[$bk])) { $byBot[$bk] = $cnt }
  }
}

# Sync external agent & referrer sources
$srcDefs = @(
  @("chatgpt", "web_ai_agent"),
  @("perplexity", "web_ai_agent"),
  @("claude", "web_ai_agent"),
  @("gemini", "web_ai_agent"),
  @("copilot", "web_ai_agent"),
  @("wrtn", "web_ai_agent"),
  @("liner", "web_ai_agent"),
  @("dark_app_or_cli", "dark_agent_deeplink"),
  @("google", "search_engine"),
  @("bing", "search_engine"),
  @("naver", "search_engine"),
  @("github", "community"),
  @("reddit", "community"),
  @("direct", "direct")
)
foreach ($sd in $srcDefs) {
  $cnt = Get-Abacus "src_$($sd[0])"
  if ($cnt -gt 0) {
    $sk = "$($sd[0])|$($sd[1])"
    if ($cnt -gt ([int]$byAgent[$sk])) { $byAgent[$sk] = $cnt }
  }
}

# Sync surfaces
foreach ($sf in @("ko_tool","en_tool","hub","ko_directory","en_directory")) {
  $cnt = Get-Abacus "surf_$sf"
  if ($cnt -gt 0 -and $cnt -gt ([int]$bySurface[$sf])) { $bySurface[$sf] = $cnt }
}
if (([int]$kpis["noscript_bot_crawls"]) -gt 0) {
  $bySurface["noscript_pixel"] = [Math]::Max(([int]$bySurface["noscript_pixel"]), ([int]$kpis["noscript_bot_crawls"]))
}

# Sync flagship high-CPC & age-cohort calculators leaderboard
$priorityTools = @(
  @("year-end-tax-refund","ko"), @("year-end-tax-refund","en"),
  @("mortgage-dsr-schedule","ko"), @("mortgage-dsr-schedule","en"),
  @("cheongyak-home-board","ko"), @("cheongyak-home-board","en"),
  @("home-upgrade-tax","ko"), @("home-upgrade-tax","en"),
  @("retirement-pension-nhis","ko"), @("retirement-pension-nhis","en"),
  @("minimum-wage-juhyu","ko"), @("minimum-wage-juhyu","en"),
  @("parental-leave-pay","ko"), @("parental-leave-pay","en"),
  @("ai-plan-vs-api","ko"), @("ai-plan-vs-api","en"),
  @("llm-budget","ko"), @("llm-budget","en"),
  @("agent-search-cost","ko"), @("agent-search-cost","en"),
  @("prompt-cache-cost","ko"), @("prompt-cache-cost","en"),
  @("pension-irp-tax","ko"), @("pension-irp-tax","en"),
  @("loan-refinance-break","ko"), @("loan-refinance-break","en"),
  @("salary-net-pay","ko"), @("salary-net-pay","en"),
  @("severance-pay","ko"), @("severance-pay","en"),
  @("home-acquisition-tax","ko"), @("home-acquisition-tax","en"),
  @("unemployment-benefit","ko"), @("annual-leave-pay","ko"), @("capital-gains-check","ko"),
  @("korea-esim-exchange","ko"), @("korea-esim-exchange","en"),
  @("korea-transit-pass","ko"), @("korea-transit-pass","en"),
  @("korea-tax-refund","ko"), @("korea-tax-refund","en"),
  @("isa-tax-compare","ko"), @("isa-tax-compare","en"),
  @("jeonse-vs-wolse","ko"), @("jeonse-vs-wolse","en"),
  @("seoul-home-fee","ko"), @("seoul-home-fee","en"),
  @("loan-prepay-break","ko"), @("loan-prepay-break","en"),
  @("savings-pair","ko"), @("savings-pair","en"),
  @("deposit-coverage","ko"), @("freelance-tax-reserve","ko"), @("rent-exchange","ko")
)
foreach ($pt in $priorityTools) {
  $sl = $pt[0]; $lg = $pt[1]
  $vw = Get-Abacus "t_${lg}_${sl}"
  $aiVw = Get-Abacus "tai_${lg}_${sl}"
  $dl = Get-Abacus "td_${lg}_${sl}"
  $cp = Get-Abacus "tc_${lg}_${sl}"
  if ($vw -gt 0 -or $aiVw -gt 0 -or $dl -gt 0 -or $cp -gt 0) {
    $tk = "$sl|$lg"
    $prevT = if ($topTools.ContainsKey($tk)) { $topTools[$tk] } else { $null }
    $topTools[$tk] = [ordered]@{
      slug      = $sl
      lang      = $lg
      views     = [Math]::Max($vw, $(if ($prevT) { [int]$prevT.views } else { 0 }))
      ai_views  = [Math]::Max($aiVw, $(if ($prevT) { [int]$prevT.ai_views } else { 0 }))
      deeplinks = [Math]::Max($dl, $(if ($prevT) { [int]$prevT.deeplinks } else { 0 }))
      copies    = [Math]::Max($cp, $(if ($prevT) { [int]$prevT.copies } else { 0 }))
    }
  }
}

# Sync top pre-filled deep-link parameter keys
foreach ($pkName in @(
  "loan_amount","annual_rate","credit_spend","debit_cash_spend",
  "total_cash","annual_income","special_track","gajeom_score",
  "old_sell_price","new_buy_price","nps_monthly","private_pension_yr",
  "hourly_wage","weekly_hours","ordinary_wage_a","leave_months_a",
  "annual_salary","purchase_price","loan_balance","pension_contrib","irp_contrib",
  "sub_price_usd","tasks_per_day","monthly_reqs","calls","runs","trip_days","cash_budget_krw"
)) {
  $pkCnt = Get-Abacus "pk_$pkName"
  if ($pkCnt -gt 0 -and $pkCnt -gt ([int]$topParams[$pkName])) {
    $topParams[$pkName] = $pkCnt
  }
}

$todayKey = (Get-Date).ToUniversalTime().ToString("yyyy-MM-dd")
$sumBotDays = 0
foreach ($bv in $dailyBots.Values) { $sumBotDays += [int]$bv }
if (([int]$kpis["total_bot_crawls"]) -gt $sumBotDays) {
  $dailyBots[$todayKey] = ([int]$dailyBots[$todayKey]) + (([int]$kpis["total_bot_crawls"]) - $sumBotDays)
}

$ghTraffic = if ($snap.githubTraffic) { $snap.githubTraffic } else { [ordered]@{ views14d = 0; uniqueVisitors14d = 0; clones14d = 0; uniqueCloners14d = 0 } }
if ($env:GH_TRAFFIC_TOKEN) {
  try {
    $ghH = @{ Authorization = "Bearer $($env:GH_TRAFFIC_TOKEN)"; Accept = "application/vnd.github+json" }
    $vwRes = Invoke-RestMethod -Uri "https://api.github.com/repos/minstar/haru-tools/traffic/views" -Headers $ghH -TimeoutSec 10
    $clRes = Invoke-RestMethod -Uri "https://api.github.com/repos/minstar/haru-tools/traffic/clones" -Headers $ghH -TimeoutSec 10
    $ghTraffic = [ordered]@{
      views14d          = [int]$vwRes.count
      uniqueVisitors14d = [int]$vwRes.uniques
      clones14d         = [int]$clRes.count
      uniqueCloners14d  = [int]$clRes.uniques
    }
  } catch {}
}

$modeStr = "zero_cloudflare_abacus_rollup"
$recentEventsOut = @($(if ($isV12 -and $snap.recentEvents) { $snap.recentEvents } else { @() }))
$recentBotsOut   = @($(if ($isV12 -and $snap.recentBots) { $snap.recentBots } else { @() }))

# Merge live Cloudflare Worker D1 summary when statsEndpoint is configured
$statsEp = if ($cfg.statsEndpoint) { ([string]$cfg.statsEndpoint).Trim().TrimEnd('/') } else { "" }
if ($statsEp -match '^https?://') {
  try {
    $d1 = Invoke-RestMethod -Uri "$statsEp/api/stats/summary" -TimeoutSec 10
    if ($d1 -and $d1.ok -and $d1.kpis) {
      $modeStr = "hybrid_cloudflare_d1_and_abacus"
      $hasV2Filter = ($null -ne $d1.filterVersion) -and ([string]$d1.filterVersion -match '^v2')
      $d1Dark = [int]($d1.kpis.dark_agent_visits)
      $abAi = [int]($kpis["ai_referred_human_visits"])
      $isPollutedBurst = (-not $hasV2Filter) -and ($d1Dark -gt 100) -and ($abAi -lt 20)

      if ($isPollutedBurst) {
        $modeStr = "hybrid_cloudflare_d1_burst_filtered"
        $burstKey = "Automated-DeepLink-Scanner|headless_scanner"
        if ($d1Dark -gt ([int]$byBot[$burstKey])) { $byBot[$burstKey] = $d1Dark }
        $d1BotsTotal = [int]($d1.kpis.total_bot_crawls) + $d1Dark
        if ($d1BotsTotal -gt ([int]$kpis["total_bot_crawls"])) { $kpis["total_bot_crawls"] = $d1BotsTotal }
        foreach ($adField in @("ad_filled_views","ad_viewable_impressions","ai_ad_viewable_impressions","viral_copies","webmcp_calls")) {
          if ($d1.kpis.PSObject.Properties[$adField]) {
            $av = [int]$d1.kpis.$adField
            if ($av -gt ([int]$kpis[$adField])) { $kpis[$adField] = $av }
          }
        }
      } else {
        foreach ($kp in $d1.kpis.PSObject.Properties) {
          $dv = [int]$kp.Value
          if ($dv -gt ([int]$kpis[$kp.Name])) { $kpis[$kp.Name] = $dv }
        }
        foreach ($dh in @($d1.dailyHuman)) {
          if (-not $dh.day) { continue }
          $prevD = if ($dailyHuman.ContainsKey($dh.day)) { $dailyHuman[$dh.day] } else { $null }
          $dailyHuman[$dh.day] = [ordered]@{
            day          = [string]$dh.day
            human_views  = [Math]::Max([int]$dh.human_views, $(if ($prevD) { [int]$prevD.human_views } else { 0 }))
            ai_referrals = [Math]::Max([int]$dh.ai_referrals, $(if ($prevD) { [int]$prevD.ai_referrals } else { 0 }))
            deeplinks    = [Math]::Max([int]$dh.deeplinks, $(if ($prevD) { [int]$prevD.deeplinks } else { 0 }))
          }
        }
        foreach ($ba in @($d1.byAgent)) {
          if (-not $ba.source_name) { continue }
          $ak = "$($ba.source_name)|$($ba.channel)"
          if ([int]$ba.cnt -gt ([int]$byAgent[$ak])) { $byAgent[$ak] = [int]$ba.cnt }
        }
        foreach ($tt in @($d1.topTools)) {
          if (-not $tt.slug) { continue }
          $tk = "$($tt.slug)|$($tt.lang)"
          $prevT = if ($topTools.ContainsKey($tk)) { $topTools[$tk] } else { $null }
          $topTools[$tk] = [ordered]@{
            slug      = [string]$tt.slug
            lang      = [string]$tt.lang
            views     = [Math]::Max([int]$tt.views, $(if ($prevT) { [int]$prevT.views } else { 0 }))
            ai_views  = [Math]::Max([int]$tt.ai_views, $(if ($prevT) { [int]$prevT.ai_views } else { 0 }))
            deeplinks = [Math]::Max([int]$tt.deeplinks, $(if ($prevT) { [int]$prevT.deeplinks } else { 0 }))
            copies    = [Math]::Max([int]$tt.copies, $(if ($prevT) { [int]$prevT.copies } else { 0 }))
          }
        }
        if ($d1.recentEvents -and @($d1.recentEvents).Count -gt 0) {
          $recentEventsOut = @(@($d1.recentEvents) | Select-Object -First 25)
        }
      }

      foreach ($db in @($d1.dailyBots)) {
        if (-not $db.day) { continue }
        if ([int]$db.bot_crawls -gt ([int]$dailyBots[$db.day])) { $dailyBots[$db.day] = [int]$db.bot_crawls }
      }
      foreach ($bb in @($d1.byBot)) {
        if (-not $bb.bot_name) { continue }
        $bk = "$($bb.bot_name)|$($bb.bot_family)"
        if ([int]$bb.cnt -gt ([int]$byBot[$bk])) { $byBot[$bk] = [int]$bb.cnt }
      }
      foreach ($bs in @($d1.bySurface)) {
        if (-not $bs.surface_type) { continue }
        if ([int]$bs.cnt -gt ([int]$bySurface[$bs.surface_type])) { $bySurface[$bs.surface_type] = [int]$bs.cnt }
      }
      if ($d1.recentBots -and @($d1.recentBots).Count -gt 0) {
        $recentBotsOut = @(@($d1.recentBots) | Select-Object -First 25)
      }
    }
  } catch {
    Write-Host "[WARN] Cloudflare D1 summary sync skipped: $($_.Exception.Message)"
  }
}

$outDoc = [ordered]@{
  schema_version   = "1.2"
  mode             = $modeStr
  updatedAt        = (Get-Date).ToUniversalTime().ToString("yyyy-MM-ddTHH:mm:ssZ")
  counterNamespace = $ns
  githubTraffic    = $ghTraffic
  kpis             = $kpis
  dailyHuman       = $dailyHuman
  dailyBots        = $dailyBots
  byAgent          = $byAgent
  byBot            = $byBot
  bySurface        = $bySurface
  topTools         = $topTools
  topParams        = $topParams
  recentEvents     = $recentEventsOut
  recentBots       = $recentBotsOut
}
[System.IO.File]::WriteAllText($snapPath, (($outDoc | ConvertTo-Json -Depth 10) + "`n"), $utf8NoBom)
Write-Host "[OK] Synced telemetry ($modeStr) into api/v1/telemetry-snapshot.json (bot_total=$($kpis['total_bot_crawls']), pv_total=$($kpis['total_human_pageviews']))"
