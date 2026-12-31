<#
.SYNOPSIS
  GitHub Pages + Custom Domain + Multi-Network Ads (Google AdSense / Auto Ads / EthicalAds / Kakao AdFit / Direct Sponsor) 설정 스크립트
.EXAMPLE
  powershell -ExecutionPolicy Bypass -File .\scripts\configure-site.ps1 -Domain "harutools.kr" -AdSenseClient "ca-pub-1234567890123456"
#>
param(
  [string]$Domain = "",
  [string]$BaseUrl = "",
  [AllowEmptyString()][string]$AdSenseClient = "",
  [switch]$ClearAdSense,
  [bool]$AdSenseAutoAds = $true,
  [AllowEmptyString()][string]$PostResultSlot = "",
  [AllowEmptyString()][string]$MidContentSlot = "",
  [AllowEmptyString()][string]$PreRelatedSlot = "",
  [AllowEmptyString()][string]$DirectoryMidSlot = "",
  [AllowEmptyString()][string]$HubMidSlot = "",
  [AllowEmptyString()][string]$HubPreFaqSlot = "",
  [AllowEmptyString()][string]$EthicalAdsPublisher = "",
  [AllowEmptyString()][string]$KakaoAdFitUnit = "",
  [bool]$SponsorFallback = $false,
  [AllowEmptyString()][string]$GaMeasurementId = "",
  [AllowEmptyString()][string]$StatsEndpoint = "",
  [AllowEmptyString()][string]$CounterNamespace = "",
  [AllowEmptyString()][string]$GoogleVerifyCode = "",
  [AllowEmptyString()][string]$NaverVerifyCode = "",
  [AllowEmptyString()][string]$BingVerifyCode = "",
  [AllowEmptyString()][string]$IndexNowKey = ""
)

$ErrorActionPreference = "Stop"
$utf8NoBom = New-Object System.Text.UTF8Encoding($false)
$root = Split-Path -Parent $PSScriptRoot
$cfgPath = Join-Path $root "site.config.json"
$cfg = Get-Content $cfgPath -Raw -Encoding UTF8 | ConvertFrom-Json
$oldBase = $cfg.baseUrl.TrimEnd('/')

foreach ($prop in @(
  @('counterNamespace', 'haru-tools-minstar-v1'),
  @('adsenseAutoAds', $true),
  @('ethicalAdsPublisher', ''),
  @('kakaoAdFitUnit', ''),
  @('sponsorFallback', $false),
  @('partnerCampaigns', ([PSCustomObject]@{})),
  @('googleVerifyCode', ''),
  @('naverVerifyCode', '')
)) {
  if (-not $cfg.PSObject.Properties[$prop[0]]) {
    $cfg | Add-Member -NotePropertyName $prop[0] -NotePropertyValue $prop[1]
  }
}
foreach ($sp in @('postResult','midContent','preRelated','directoryMid','hubMid','hubPreFaq')) {
  if (-not $cfg.adsenseSlots.PSObject.Properties[$sp]) {
    $cfg.adsenseSlots | Add-Member -NotePropertyName $sp -NotePropertyValue ''
  }
}
if (-not $cfg.PSObject.Properties['adsenseFormats'] -or $null -eq $cfg.adsenseFormats) {
  $cfg | Add-Member -NotePropertyName 'adsenseFormats' -NotePropertyValue ([PSCustomObject]@{}) -Force
}
foreach ($fp in @('postResult','midContent','preRelated','directoryMid','hubMid','hubPreFaq')) {
  if (-not $cfg.adsenseFormats.PSObject.Properties[$fp]) {
    $cfg.adsenseFormats | Add-Member -NotePropertyName $fp -NotePropertyValue 'auto'
  }
}

if ($Domain -ne "") {
  $cleanDomain = ($Domain -replace '^https?://', '').TrimEnd('/')
  $cfg.customDomain = $cleanDomain
  $cfg.baseUrl = "https://$cleanDomain"
  [System.IO.File]::WriteAllText((Join-Path $root "CNAME"), "$cleanDomain`n", $utf8NoBom)
  Write-Host "[OK] CNAME 생성 완료: $cleanDomain"
} elseif ($BaseUrl -ne "") {
  $cfg.baseUrl = $BaseUrl.TrimEnd('/')
  if ($cfg.baseUrl -match 'github\.io/') {
    $cfg.customDomain = ""
    if (Test-Path (Join-Path $root "CNAME")) { Remove-Item (Join-Path $root "CNAME") -Force }
  }
}

if ($ClearAdSense) {
  $cfg.adsenseClient = ""
  $cfg.adsensePublisherId = ""
} elseif ($PSBoundParameters.ContainsKey('AdSenseClient')) {
  $cfg.adsenseClient = $AdSenseClient.Trim()
  if ($cfg.adsenseClient -match '^ca-(pub-\d+)$') {
    $cfg.adsensePublisherId = $Matches[1]
    $adsLine = "google.com, $($cfg.adsensePublisherId), DIRECT, f08c47fec0942fa0`n"
    [System.IO.File]::WriteAllText((Join-Path $root "ads.txt"), $adsLine, $utf8NoBom)
    Write-Host "[OK] ads.txt 갱신 완료: $($cfg.adsensePublisherId)"
  }
}

if ($PSBoundParameters.ContainsKey('GoogleVerifyCode')) { $cfg.googleVerifyCode = $GoogleVerifyCode.Trim() }
if ($PSBoundParameters.ContainsKey('NaverVerifyCode')) { $cfg.naverVerifyCode = $NaverVerifyCode.Trim() }
if ($PSBoundParameters.ContainsKey('BingVerifyCode') -and $BingVerifyCode.Trim() -ne "") {
  $cfg.bingVerifyCode = $BingVerifyCode.Trim()
  $bingXml = "<?xml version=`"1.0`"?>`n<users>`n`t<user>$($cfg.bingVerifyCode)</user>`n</users>`n"
  [System.IO.File]::WriteAllText((Join-Path $root "BingSiteAuth.xml"), $bingXml, $utf8NoBom)
  Write-Host "[OK] BingSiteAuth.xml 생성 완료"
}

if ($PSBoundParameters.ContainsKey('IndexNowKey') -and $IndexNowKey.Trim() -ne "") {
  $oldKeyFile = Join-Path $root "$($cfg.indexNowKey).txt"
  if ($cfg.indexNowKey -and (Test-Path $oldKeyFile)) { Remove-Item $oldKeyFile -Force }
  $cfg.indexNowKey = $IndexNowKey.Trim()
  [System.IO.File]::WriteAllText((Join-Path $root "$($cfg.indexNowKey).txt"), $cfg.indexNowKey, $utf8NoBom)
  Write-Host "[OK] IndexNow 키 파일 갱신 완료: $($cfg.indexNowKey).txt"
}

if ($PSBoundParameters.ContainsKey('AdSenseAutoAds')) { $cfg.adsenseAutoAds = [bool]$AdSenseAutoAds }
if ($PSBoundParameters.ContainsKey('PostResultSlot')) { $cfg.adsenseSlots.postResult = $PostResultSlot.Trim() }
if ($PSBoundParameters.ContainsKey('MidContentSlot')) { $cfg.adsenseSlots.midContent = $MidContentSlot.Trim() }
if ($PSBoundParameters.ContainsKey('PreRelatedSlot')) { $cfg.adsenseSlots.preRelated = $PreRelatedSlot.Trim() }
if ($PSBoundParameters.ContainsKey('DirectoryMidSlot')) { $cfg.adsenseSlots.directoryMid = $DirectoryMidSlot.Trim() }
if ($PSBoundParameters.ContainsKey('HubMidSlot')) { $cfg.adsenseSlots.hubMid = $HubMidSlot.Trim() }
if ($PSBoundParameters.ContainsKey('HubPreFaqSlot')) { $cfg.adsenseSlots.hubPreFaq = $HubPreFaqSlot.Trim() }
if ($PSBoundParameters.ContainsKey('EthicalAdsPublisher')) { $cfg.ethicalAdsPublisher = $EthicalAdsPublisher.Trim() }
if ($PSBoundParameters.ContainsKey('KakaoAdFitUnit')) { $cfg.kakaoAdFitUnit = $KakaoAdFitUnit.Trim() }
if ($PSBoundParameters.ContainsKey('SponsorFallback')) { $cfg.sponsorFallback = [bool]$SponsorFallback }
if ($PSBoundParameters.ContainsKey('GaMeasurementId')) { $cfg.gaMeasurementId = $GaMeasurementId.Trim() }
if ($PSBoundParameters.ContainsKey('StatsEndpoint')) { $cfg.statsEndpoint = $StatsEndpoint.Trim().TrimEnd('/') }
if ($PSBoundParameters.ContainsKey('CounterNamespace')) { $cfg.counterNamespace = $CounterNamespace.Trim() }
$cfg.updatedAt = (Get-Date).ToString("yyyy-MM-dd")

[System.IO.File]::WriteAllText($cfgPath, ($cfg | ConvertTo-Json -Depth 6), $utf8NoBom)

$autoBool = if ($cfg.adsenseAutoAds) { "true" } else { "false" }
$approvedBool = if ($cfg.adsenseApproved) { "true" } else { "false" }
$sponBool = if ($cfg.sponsorFallback) { "true" } else { "false" }
$partnerJson = if ($null -ne $cfg.partnerCampaigns) { $cfg.partnerCampaigns | ConvertTo-Json -Depth 5 -Compress } else { "{}" }
if ([string]::IsNullOrWhiteSpace($partnerJson) -or $partnerJson -eq "null") { $partnerJson = "{}" }
$siteJs = @"
/* Auto-generated from site.config.json via scripts/configure-site.ps1 */
window.HARU_SITE = {
  siteName: "하루도구",
  baseUrl: "$($cfg.baseUrl)",
  customDomain: "$($cfg.customDomain)",
  counterNamespace: "$($cfg.counterNamespace)",
  statsEndpoint: "$($cfg.statsEndpoint)",
  adsenseClient: "$($cfg.adsenseClient)",
  adsenseAutoAds: $autoBool,
  adsenseApproved: $approvedBool,
  adsenseSlots: {
    postResult: "$($cfg.adsenseSlots.postResult)",
    midContent: "$($cfg.adsenseSlots.midContent)",
    preRelated: "$($cfg.adsenseSlots.preRelated)",
    directoryMid: "$($cfg.adsenseSlots.directoryMid)",
    hubMid: "$($cfg.adsenseSlots.hubMid)",
    hubPreFaq: "$($cfg.adsenseSlots.hubPreFaq)"
  },
  adsenseFormats: {
    postResult: "$($cfg.adsenseFormats.postResult)",
    midContent: "$($cfg.adsenseFormats.midContent)",
    preRelated: "$($cfg.adsenseFormats.preRelated)",
    directoryMid: "$($cfg.adsenseFormats.directoryMid)",
    hubMid: "$($cfg.adsenseFormats.hubMid)",
    hubPreFaq: "$($cfg.adsenseFormats.hubPreFaq)"
  },
  ethicalAdsPublisher: "$($cfg.ethicalAdsPublisher)",
  kakaoAdFitUnit: "$($cfg.kakaoAdFitUnit)",
  sponsorFallback: $sponBool,
  partnerCampaigns: $partnerJson,
  gaMeasurementId: "$($cfg.gaMeasurementId)"
};
"@
[System.IO.File]::WriteAllText((Join-Path $root "site-config.js"), $siteJs, $utf8NoBom)

$newBase = $cfg.baseUrl.TrimEnd('/')
if ($oldBase -ne $newBase) {
  $targets = Get-ChildItem -Path $root -Recurse -File -Force | Where-Object {
    $_.Extension -in @(".html", ".xml", ".txt", ".json", ".md", ".mjs") -and
    $_.Name -notin @("site.config.json", "ads.txt", "benchmarks.json", "$($cfg.indexNowKey).txt") -and
    $_.FullName -notmatch '\\(\.git|assets|scripts)\\'
  }
  $changed = 0
  foreach ($f in $targets) {
    $content = [System.IO.File]::ReadAllText($f.FullName, [System.Text.Encoding]::UTF8)
    if ($content.Contains($oldBase)) {
      $updated = $content.Replace($oldBase, $newBase)
      [System.IO.File]::WriteAllText($f.FullName, $updated, $utf8NoBom)
      $changed++
    }
  }
  Write-Host "[OK] 기본 URL 일괄 변경 ($oldBase -> $newBase): $changed 개 파일 갱신"
}
Write-Host "[DONE] site.config.json 및 site-config.js 설정이 완료되었습니다."
