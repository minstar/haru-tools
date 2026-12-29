<#
.SYNOPSIS
  Zero-Cloudflare Global Telemetry Rollup Archiver (GitHub Actions / Local Sync)
  Merges live events from ntfy.sh JSON buffer + Abacus permanent counters into api/v1/telemetry-snapshot.json
#>
$ErrorActionPreference = "Stop"
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
$utf8NoBom = New-Object System.Text.UTF8Encoding($false)

$root = Split-Path -Parent $PSScriptRoot
$cfg = [System.IO.File]::ReadAllText((Join-Path $root "site.config.json"), [System.Text.Encoding]::UTF8) | ConvertFrom-Json
$snapPath = Join-Path $root "api\v1\telemetry-snapshot.json"
$snap = [System.IO.File]::ReadAllText($snapPath, [System.Text.Encoding]::UTF8) | ConvertFrom-Json

$ns = ([string]$cfg.counterNamespace).Trim()
$topic = ([string]$cfg.streamTopic).Trim()
if (-not $topic) { Write-Host "[SKIP] streamTopic empty"; exit 0 }

function ConvertTo-Hashtable($obj) {
  $h = @{}
  if ($null -eq $obj) { return $h }
  foreach ($p in $obj.PSObject.Properties) { $h[$p.Name] = $p.Value }
  return $h
}

$seenSet = New-Object 'System.Collections.Generic.HashSet[string]'
$seenList = New-Object 'System.Collections.Generic.List[string]'
foreach ($id in @($snap.seenEventIds)) {
  if ($id) { [void]$seenSet.Add([string]$id); [void]$seenList.Add([string]$id) }
}

$dailyHuman = ConvertTo-Hashtable $snap.dailyHuman
$dailyBots  = ConvertTo-Hashtable $snap.dailyBots
$byAgent    = ConvertTo-Hashtable $snap.byAgent
$byBot      = ConvertTo-Hashtable $snap.byBot
$bySurface  = ConvertTo-Hashtable $snap.bySurface
$topTools   = ConvertTo-Hashtable $snap.topTools
$topParams  = ConvertTo-Hashtable $snap.topParams
$recentEvents = New-Object 'System.Collections.Generic.List[object]'
foreach ($e in @($snap.recentEvents)) { [void]$recentEvents.Add($e) }
$recentBots = New-Object 'System.Collections.Generic.List[object]'
foreach ($b in @($snap.recentBots)) { [void]$recentBots.Add($b) }

$kpis = ConvertTo-Hashtable $snap.kpis
$newCount = 0

try {
  $rawLines = (Invoke-WebRequest -Uri "https://ntfy.sh/$topic/json?poll=1&since=all" -UseBasicParsing -TimeoutSec 20).Content -split "`r?`n"
  foreach ($line in $rawLines) {
    if (-not $line.Trim()) { continue }
    $envMsg = $null
    try { $envMsg = $line | ConvertFrom-Json } catch { continue }
    if (-not $envMsg -or $envMsg.event -ne "message" -or -not $envMsg.id) { continue }
    $msgId = [string]$envMsg.id
    if ($seenSet.Contains($msgId)) { continue }
    $ev = $null
    try { $ev = ([string]$envMsg.message) | ConvertFrom-Json } catch { continue }
    if (-not $ev -or $ev.v -ne 1) { continue }

    [void]$seenSet.Add($msgId)
    [void]$seenList.Add($msgId)
    $newCount++

    $ts = if ($ev.ts) { [string]$ev.ts } else { ([DateTimeOffset]::FromUnixTimeSeconds([long]$envMsg.time)).UtcDateTime.ToString("o") }
    $day = $ts.Substring(0, 10)
    $etype = [string]$ev.t
    $slug = if ($ev.s) { [string]$ev.s } else { "index" }
    $surf = if ($ev.surf) { [string]$ev.surf } else { "ko_tool" }
    $lang = if ($ev.l -eq "en") { "en" } else { "ko" }
    $ch   = if ($ev.ch) { [string]$ev.ch } else { "direct" }
    $src  = if ($ev.src) { [string]$ev.src } else { "direct" }
    $bf   = if ($ev.bf) { [string]$ev.bf } else { "crawler" }
    $pc   = [int]($ev.pc)
    $pk   = if ($ev.pk) { [string]$ev.pk } else { "" }
    $cmp  = [int]($ev.cmp)
    $wd   = [int]($ev.wd)

    if ($etype -eq "bot_crawl") {
      $kpis["total_bot_crawls"] = ([int]$kpis["total_bot_crawls"]) + 1
      $dailyBots[$day] = ([int]$dailyBots[$day]) + 1
      $bk = "$src|$bf"
      $byBot[$bk] = ([int]$byBot[$bk]) + 1
      $bySurface[$surf] = ([int]$bySurface[$surf]) + 1
      $recentBots.Insert(0, [ordered]@{ ts = $ts; bot_name = $src; bot_family = $bf; path = $(if ($lang -eq "en" -and -not $slug.StartsWith("en/")) { "/en/$slug.html" } else { "/$slug.html" }); surface_type = $surf })
    } else {
      if (-not $dailyHuman.ContainsKey($day)) {
        $dailyHuman[$day] = [ordered]@{ day = $day; human_views = 0; ai_referrals = 0; deeplinks = 0 }
      } else {
        $curD = $dailyHuman[$day]
        $dailyHuman[$day] = [ordered]@{ day = $day; human_views = [int]$curD.human_views; ai_referrals = [int]$curD.ai_referrals; deeplinks = [int]$curD.deeplinks }
      }
      $tk = "$slug|$lang"
      if (-not $topTools.ContainsKey($tk)) {
        $topTools[$tk] = [ordered]@{ slug = $slug; lang = $lang; views = 0; ai_views = 0; deeplinks = 0; copies = 0 }
      } else {
        $curT = $topTools[$tk]
        $topTools[$tk] = [ordered]@{ slug = $slug; lang = $lang; views = [int]$curT.views; ai_views = [int]$curT.ai_views; deeplinks = [int]$curT.deeplinks; copies = [int]$curT.copies }
      }

      if ($etype -eq "pageview") {
        if ($wd -eq 1) {
          $kpis["headless_browser_visits"] = ([int]$kpis["headless_browser_visits"]) + 1
          $kpis["total_bot_crawls"] = ([int]$kpis["total_bot_crawls"]) + 1
          $dailyBots[$day] = ([int]$dailyBots[$day]) + 1
          $byBot["$src|headless"] = ([int]$byBot["$src|headless"]) + 1
          $bySurface[$surf] = ([int]$bySurface[$surf]) + 1
        } else {
          $kpis["total_human_pageviews"] = ([int]$kpis["total_human_pageviews"]) + 1
          if ($ch -ne "internal_nav") { $kpis["external_human_visits"] = ([int]$kpis["external_human_visits"]) + 1 }
          if ($lang -eq "en") { $kpis["en_pageviews"] = ([int]$kpis["en_pageviews"]) + 1 }
          $dailyHuman[$day].human_views++
          $topTools[$tk].views++
          if ($ch -in @("web_ai_agent","dark_agent_deeplink","webmcp_inbrowser")) {
            $kpis["ai_referred_human_visits"] = ([int]$kpis["ai_referred_human_visits"]) + 1
            $dailyHuman[$day].ai_referrals++
            $topTools[$tk].ai_views++
          }
          if ($ch -eq "dark_agent_deeplink") { $kpis["dark_agent_visits"] = ([int]$kpis["dark_agent_visits"]) + 1 }
          if ($ch -ne "internal_nav") {
            $ak = "$src|$ch"
            $byAgent[$ak] = ([int]$byAgent[$ak]) + 1
          }
        }
      } elseif ($etype -eq "deeplink_hydrated") {
        $kpis["deeplink_hydrations"] = ([int]$kpis["deeplink_hydrations"]) + 1
        $dailyHuman[$day].deeplinks++
        $topTools[$tk].deeplinks++
        if ($pk) { $topParams[$pk] = ([int]$topParams[$pk]) + 1 }
      } elseif ($etype -in @("copy_markdown","copy_deeplink")) {
        $kpis["viral_copies"] = ([int]$kpis["viral_copies"]) + 1
        $topTools[$tk].copies++
      } elseif ($etype -eq "webmcp_execute") {
        $kpis["webmcp_calls"] = ([int]$kpis["webmcp_calls"]) + 1
      }
      $recentEvents.Insert(0, [ordered]@{ ts = $ts; event_type = $etype; slug = $slug; lang = $lang; channel = $ch; source_name = $src; param_count = $pc; has_compare = $cmp })
    }
  }
} catch {
  Write-Host "[WARN] ntfy poll error: $($_.Exception.Message)"
}

# Reconcile lifetime Abacus counters (including <noscript> non-JS bot hits!)
$abacusChanged = $false
if ($ns) {
  $map = @{
    pv_total       = "total_human_pageviews"
    ext_total      = "external_human_visits"
    ai_total       = "ai_referred_human_visits"
    dark_total     = "dark_agent_visits"
    headless_total = "headless_browser_visits"
    bot_total      = "total_bot_crawls"
    bot_noscript   = "noscript_bot_crawls"
    deep_total     = "deeplink_hydrations"
    copy_total     = "viral_copies"
    webmcp_total   = "webmcp_calls"
    en_total       = "en_pageviews"
  }
  foreach ($ak in $map.Keys) {
    try {
      $r = Invoke-RestMethod -Uri "https://abacus.jasoncameron.dev/get/$ns/$ak" -TimeoutSec 8
      $val = [int]($r.value)
      $targetField = $map[$ak]
      if ($val -gt ([int]$kpis[$targetField])) {
        $kpis[$targetField] = $val
        $abacusChanged = $true
      }
    } catch {}
  }
}

if ($seenList.Count -gt 2000) {
  $seenList = $seenList.GetRange($seenList.Count - 2000, 2000)
}
while ($recentEvents.Count -gt 40) { $recentEvents.RemoveAt($recentEvents.Count - 1) }
while ($recentBots.Count -gt 40) { $recentBots.RemoveAt($recentBots.Count - 1) }

if ($newCount -gt 0 -or $abacusChanged) {
  $outDoc = [ordered]@{
    schema_version   = "1.0"
    mode             = "zero_cloudflare_rollup"
    updatedAt        = (Get-Date).ToUniversalTime().ToString("yyyy-MM-ddTHH:mm:ssZ")
    counterNamespace = $ns
    streamTopic      = $topic
    githubTraffic    = $(if ($snap.githubTraffic) { $snap.githubTraffic } else { [ordered]@{ views14d = 0; uniqueVisitors14d = 0; clones14d = 0; uniqueCloners14d = 0 } })
    seenEventIds     = @($seenList.ToArray())
    kpis             = $kpis
    dailyHuman       = $dailyHuman
    dailyBots        = $dailyBots
    byAgent          = $byAgent
    byBot            = $byBot
    bySurface        = $bySurface
    topTools         = $topTools
    topParams        = $topParams
    recentEvents     = @($recentEvents.ToArray())
    recentBots       = @($recentBots.ToArray())
  }
  [System.IO.File]::WriteAllText($snapPath, (($outDoc | ConvertTo-Json -Depth 10) + "`n"), $utf8NoBom)
  Write-Host "[OK] Merged $newCount new stream events (Abacus updated=$abacusChanged) into api/v1/telemetry-snapshot.json"
} else {
  Write-Host "[NOOP] No new telemetry events since last snapshot."
}
