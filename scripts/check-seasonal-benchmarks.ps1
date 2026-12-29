<#
.SYNOPSIS
  Haru Tools Seasonal Benchmark Watchdog & Statutory HTML Parity Diagnostic CLI
  Pure Windows PowerShell 5.1 (UTF-8 without BOM, zero external dependencies).
.DESCRIPTION
  Implements Playbook Section 2.3:
    1. Checks data/benchmarks.json verifiedDate staleness (> 35 days warning) and api/v1/benchmarks.json sync.
    2. Verifies every statutory & pricing constant in data/benchmarks.json against live pre-rendered HTML files
       (deposit-coverage.html, seoul-home-fee.html, korea-transit-pass.html, korea-tax-refund.html,
        prompt-cache-cost.html, r2-cost.html, plus isa-tax-compare.html, savings-pair.html, jeonse-vs-wolse.html
        and /en/ twins).
    3. Identifies the current month's High-CPC Seasonal Priority Calculators and outputs ready-to-share
       parameterized &compare=1 deep-links using baseUrl from site.config.json.
.EXAMPLE
  powershell -ExecutionPolicy Bypass -File .\scripts\check-seasonal-benchmarks.ps1
.EXAMPLE
  powershell -ExecutionPolicy Bypass -File .\scripts\check-seasonal-benchmarks.ps1 -Month 5
#>
param(
  [ValidateRange(0, 12)][int]$Month = 0,
  [string]$AsOfDate = "",
  [ValidateRange(1, 365)][int]$StaleDays = 35,
  [switch]$FailOnActionNeeded
)

$ErrorActionPreference = "Stop"

$root = Split-Path -Parent $PSScriptRoot
$cfgPath = Join-Path $root "site.config.json"
$benchPath = Join-Path (Join-Path $root "data") "benchmarks.json"
$apiBenchPath = Join-Path (Join-Path (Join-Path $root "api") "v1") "benchmarks.json"

function Read-Utf8Text([string]$Path) {
  if (-not (Test-Path -LiteralPath $Path)) {
    throw "Required file not found: $Path"
  }
  return [System.IO.File]::ReadAllText($Path, [System.Text.Encoding]::UTF8)
}

function Read-Utf8Json([string]$Path) {
  return (Read-Utf8Text $Path | ConvertFrom-Json)
}

function Format-CommaInt([long]$Num) {
  return $Num.ToString("N0", [System.Globalization.CultureInfo]::InvariantCulture)
}

function Format-PlainDecimal([double]$Num) {
  return $Num.ToString("0.####", [System.Globalization.CultureInfo]::InvariantCulture)
}

function Format-TwoDecimal([double]$Num) {
  return $Num.ToString("0.00", [System.Globalization.CultureInfo]::InvariantCulture)
}

$cfg = Read-Utf8Json $cfgPath
$bench = Read-Utf8Json $benchPath
$baseUrl = ([string]$cfg.baseUrl).TrimEnd('/')
if ([string]::IsNullOrWhiteSpace($baseUrl)) {
  $baseUrl = "https://minstar.github.io/haru-tools"
}

$nowDate = if ([string]::IsNullOrWhiteSpace($AsOfDate)) {
  (Get-Date).Date
} else {
  [datetime]::ParseExact($AsOfDate.Trim(), "yyyy-MM-dd", [System.Globalization.CultureInfo]::InvariantCulture).Date
}

$activeMonth = if ($Month -ge 1 -and $Month -le 12) { $Month } else { $nowDate.Month }

$results = New-Object System.Collections.Generic.List[object]
function Add-CheckResult([string]$Group, [string]$TargetFile, [string]$ConstantSpec, [bool]$Passed, [string]$Detail) {
  $status = if ($Passed) { "[OK]" } else { "[ACTION NEEDED]" }
  [void]$results.Add([pscustomobject]@{
    Status   = $status
    Passed   = $Passed
    Group    = $Group
    Target   = $TargetFile
    Constant = $ConstantSpec
    Detail   = $Detail
  })
}

# ---------------------------------------------------------------------------
# 1. Benchmark Freshness (> $StaleDays warning) & Static API Sync Check
# ---------------------------------------------------------------------------
$verifiedDateStr = [string]$bench.verifiedDate
$verifiedDateObj = [datetime]::MinValue
$parsedOk = [datetime]::TryParseExact(
  $verifiedDateStr,
  "yyyy-MM-dd",
  [System.Globalization.CultureInfo]::InvariantCulture,
  [System.Globalization.DateTimeStyles]::None,
  [ref]$verifiedDateObj
)

if (-not $parsedOk) {
  Add-CheckResult "Freshness" "data/benchmarks.json" "verifiedDate format" $false "Invalid or missing verifiedDate: '$verifiedDateStr'"
} else {
  $daysElapsed = [int][math]::Floor(($nowDate - $verifiedDateObj.Date).TotalDays)
  $isFresh = ($daysElapsed -le $StaleDays)
  $ageLabel = if ($daysElapsed -lt 0) {
    "verifiedDate $verifiedDateStr (ahead of clock by $([math]::Abs($daysElapsed))d; limit ${StaleDays}d)"
  } else {
    "verifiedDate $verifiedDateStr (${daysElapsed}d old; threshold <= ${StaleDays}d)"
  }
  $freshDetail = if ($isFresh) { $ageLabel } else { "$ageLabel -> Audit rates & run build-geo.ps1 + build-static-api.ps1" }
  Add-CheckResult "Freshness" "data/benchmarks.json" "verifiedDate <= ${StaleDays}d" $isFresh $freshDetail
}

if (Test-Path -LiteralPath $apiBenchPath) {
  $apiBench = Read-Utf8Json $apiBenchPath
  $apiSyncOk = (
    ([string]$apiBench.verifiedDate -eq [string]$bench.verifiedDate) -and
    ([string]$apiBench.verifiedMonth -eq [string]$bench.verifiedMonth) -and
    ([long]$apiBench.finance.depositProtectionLimitKrw -eq [long]$bench.finance.depositProtectionLimitKrw) -and
    ([double]$apiBench.aiFinOps.cloudflareR2.storageUsdPerGbMonth -eq [double]$bench.aiFinOps.cloudflareR2.storageUsdPerGbMonth) -and
    ([long]$apiBench.koreaTravel.climateCardTouristPassKrw.'5d' -eq [long]$bench.koreaTravel.climateCardTouristPassKrw.'5d')
  )
  $apiDetail = if ($apiSyncOk) {
    "Synced (verifiedDate=$($apiBench.verifiedDate), baseUrl=$($apiBench.baseUrl))"
  } else {
    "Out of sync with data/benchmarks.json -> Run scripts/build-static-api.ps1"
  }
  Add-CheckResult "API Parity" "api/v1/benchmarks.json" "Static API sync" $apiSyncOk $apiDetail
} else {
  Add-CheckResult "API Parity" "api/v1/benchmarks.json" "Static API exists" $false "Missing api/v1/benchmarks.json -> Run scripts/build-static-api.ps1"
}

# ---------------------------------------------------------------------------
# 2. Live Pre-Rendered HTML Statutory & Pricing Constant Verification
# ---------------------------------------------------------------------------
function Test-HtmlPatterns([string]$RelPath, [string]$Group, [string]$ConstantSpec, [string[]]$RequiredLiterals, [string[]]$RequiredRegexes = @()) {
  $fullPath = Join-Path $root $RelPath
  if (-not (Test-Path -LiteralPath $fullPath)) {
    Add-CheckResult $Group $RelPath $ConstantSpec $false "Missing live HTML file: $RelPath"
    return
  }
  $html = Read-Utf8Text $fullPath
  $missing = New-Object System.Collections.Generic.List[string]
  foreach ($lit in $RequiredLiterals) {
    if (-not $html.Contains($lit)) {
      [void]$missing.Add("literal '$lit'")
    }
  }
  foreach ($rx in $RequiredRegexes) {
    if (-not [regex]::IsMatch($html, $rx)) {
      [void]$missing.Add("pattern /$rx/")
    }
  }
  if ($missing.Count -eq 0) {
    Add-CheckResult $Group $RelPath $ConstantSpec $true "Verified in SSR DOM + inline runtime"
  } else {
    Add-CheckResult $Group $RelPath $ConstantSpec $false ("Mismatch/missing: " + ($missing -join ", "))
  }
}

# 2A. Finance constants -> deposit-coverage.html, savings-pair.html, isa-tax-compare.html
$depCapRaw = [long]$bench.finance.depositProtectionLimitKrw
$depCapFmt = Format-CommaInt $depCapRaw
$effParts = ([string]$bench.finance.depositProtectionEffectiveDate).Split('-')
$effYear = $effParts[0]
$effMonth = [int]$effParts[1]
$effDay = [int]$effParts[2]
Test-HtmlPatterns "deposit-coverage.html" "Finance" "Deposit cap $depCapFmt KRW ($($bench.finance.depositProtectionEffectiveDate))" `
  @("cap=$depCapRaw", $depCapFmt) `
  @("${effYear}\D+0?${effMonth}\D+0?${effDay}")

$stdTax = Format-PlainDecimal ([double]$bench.finance.standardInterestTaxPct)
$mutTax = Format-PlainDecimal ([double]$bench.finance.mutualFinanceSpecialTaxPct)
Test-HtmlPatterns "savings-pair.html" "Finance" "Withholding tax ${stdTax}% vs Mutual ${mutTax}%" `
  @("value=`"$stdTax`"", "${stdTax}%", "${mutTax}%")

$isaGen = [long]$bench.finance.isaTaxFreeGeneralKrw
$isaLow = [long]$bench.finance.isaTaxFreeLowIncomeKrw
$isaSepTax = Format-PlainDecimal ([double]$bench.finance.isaExcessSeparateTaxPct)
Test-HtmlPatterns "isa-tax-compare.html" "Finance" "ISA tax-free $(Format-CommaInt $isaGen)/$(Format-CommaInt $isaLow) & ${isaSepTax}%" `
  @("$isaGen", "$isaLow", "value=`"$isaSepTax`"", "${isaSepTax}%", "value=`"$stdTax`"")

# 2B. Housing constants -> seoul-home-fee.html (all 5 brokerage cap tiers) & jeonse-vs-wolse.html
$seoulLiterals = New-Object System.Collections.Generic.List[string]
$seoulRegexes = New-Object System.Collections.Generic.List[string]
foreach ($tier in $bench.housing.seoulLeaseBrokerageCaps) {
  $rateStr = Format-PlainDecimal ([double]$tier.ratePct)
  $perMille = [int][math]::Round(([double]$tier.ratePct) * 10)
  $capVal = if ($null -eq $tier.capKrw) { 0 } else { [long]$tier.capKrw }
  [void]$seoulLiterals.Add("${rateStr}%")
  [void]$seoulLiterals.Add("[${perMille},${capVal}]")
}
Test-HtmlPatterns "seoul-home-fee.html" "Housing" "Seoul 5-tier lease brokerage rates & 200k/300k caps" `
  $seoulLiterals.ToArray() $seoulRegexes.ToArray()

$rentCredit55 = [int]$bench.housing.monthlyRentTaxCredit.under55mPct
$rentCredit80 = [int]$bench.housing.monthlyRentTaxCredit.under80mPct
$rentAnnualLim = [long]$bench.housing.monthlyRentTaxCredit.annualLimitKrw
Test-HtmlPatterns "jeonse-vs-wolse.html" "Housing" "Rent tax credit ${rentCredit55}%/${rentCredit80}% (cap $(Format-CommaInt $rentAnnualLim))" `
  @("option value=`"$rentCredit55`"", "option value=`"$rentCredit80`"", "$rentAnnualLim", (Format-CommaInt $rentAnnualLim))

# 2C. Korea Inbound Travel constants -> korea-transit-pass.html & korea-tax-refund.html (+ /en/ twins)
$cc = $bench.koreaTravel.climateCardTouristPassKrw
$ccMapLiteral = "passMap={1:$($cc.'1d'),2:$($cc.'2d'),3:$($cc.'3d'),5:$($cc.'5d'),7:$($cc.'7d')}"
$ccLiterals = @(
  $ccMapLiteral,
  (Format-CommaInt ([long]$cc.'1d')),
  (Format-CommaInt ([long]$cc.'2d')),
  (Format-CommaInt ([long]$cc.'3d')),
  (Format-CommaInt ([long]$cc.'5d')),
  (Format-CommaInt ([long]$cc.'7d')),
  "option value=`"$($cc.physicalCardKrw)`"",
  (Format-CommaInt ([long]$cc.physicalCardKrw))
)
Test-HtmlPatterns "korea-transit-pass.html" "KoreaTravel" "Climate Card 1/2/3/5/7d fares + $(Format-CommaInt ([long]$cc.physicalCardKrw)) card" $ccLiterals
Test-HtmlPatterns "en/korea-transit-pass.html" "KoreaTravel" "EN Climate Card 1/2/3/5/7d fares + card fee" $ccLiterals

$tr = $bench.koreaTravel.taxRefund
$trMin = [long]$tr.minReceiptKrw
$trSingle = [long]$tr.instantSingleLimitKrw
$trTrip = [long]$tr.instantTripLimitKrw
$trCustoms = [long]$tr.customsInspectionRefundThresholdKrw
Test-HtmlPatterns "korea-tax-refund.html" "KoreaTravel" "VAT refund min $(Format-CommaInt $trMin), caps 1M/5M, customs $(Format-CommaInt $trCustoms)" `
  @("a<$trMin", (Format-CommaInt $trMin), "x>=$trSingle", "cumTrip>$trTrip", "totalRefund>=$trCustoms", (Format-CommaInt $trCustoms))
Test-HtmlPatterns "en/korea-tax-refund.html" "KoreaTravel" "EN VAT refund min $(Format-CommaInt $trMin), caps 1M/5M, customs $(Format-CommaInt $trCustoms)" `
  @("a<$trMin", (Format-CommaInt $trMin), "x>=$trSingle", "cumTrip>$trTrip", "totalRefund>=$trCustoms", (Format-CommaInt $trCustoms))

# 2D. AI & Cloud FinOps constants -> prompt-cache-cost.html & r2-cost.html (+ /en/ twins)
$pc = $bench.aiFinOps.promptCaching
$w5m = Format-PlainDecimal ([double]$pc.anthropic5m.writeMultiplier)
$r5m = Format-PlainDecimal ([double]$pc.anthropic5m.readMultiplier)
$w1hTwo = Format-TwoDecimal ([double]$pc.anthropic1h.writeMultiplier)
$r1hTwo = Format-TwoDecimal ([double]$pc.anthropic1h.readMultiplier)
$wOaiTwo = Format-TwoDecimal ([double]$pc.openaiAuto.writeMultiplier)
$rOaiTwo = Format-TwoDecimal ([double]$pc.openaiAuto.readMultiplier)
$batchMult = Format-PlainDecimal ([double]$pc.batchDiscountMultiplier)
$pcLiterals = @(
  "value=`"$w5m`"",
  "value=`"$r5m`"",
  $w1hTwo,
  $r1hTwo,
  $wOaiTwo,
  $rOaiTwo,
  "mode===1?${batchMult}:1"
)
Test-HtmlPatterns "prompt-cache-cost.html" "AIFinOps" "Prompt cache 5m(${w5m}x/${r5m}x), 1h(${w1hTwo}x), OpenAI, Batch ${batchMult}x" $pcLiterals
Test-HtmlPatterns "en/prompt-cache-cost.html" "AIFinOps" "EN Prompt cache 5m/1h/OpenAI/Batch multipliers" $pcLiterals

$r2 = $bench.aiFinOps.cloudflareR2
$r2Store = Format-PlainDecimal ([double]$r2.storageUsdPerGbMonth)
$r2Free = [int]$r2.freeStorageGb
$r2ClassA = Format-PlainDecimal ([double]$r2.classAUsdPerMillion)
$r2ClassATwo = Format-TwoDecimal ([double]$r2.classAUsdPerMillion)
$r2ClassB = Format-PlainDecimal ([double]$r2.classBUsdPerMillion)
$r2Egress = [int]$r2.egressUsdPerGb
$r2Literals = @(
  "value=`"$r2Store`"",
  "`$$r2Store",
  "Math.ceil(l)-$r2Free",
  "$r2Free GB",
  "value=`"$r2ClassA`"",
  "`$$r2ClassATwo",
  "value=`"$r2ClassB`"",
  "`$$r2ClassB",
  "`$$r2Egress"
)
Test-HtmlPatterns "r2-cost.html" "AIFinOps" "R2 `$$r2Store/GB (free ${r2Free}GB), Class A `$$r2ClassATwo/M, B `$$r2ClassB/M, Egress `$$r2Egress" $r2Literals
Test-HtmlPatterns "en/r2-cost.html" "AIFinOps" "EN R2 storage, free tier, Class A/B & zero egress" $r2Literals

# ---------------------------------------------------------------------------
# 3. Seasonal High-CPC Priority Calculator Calendar (Playbook Section 2.3)
# ---------------------------------------------------------------------------
$seasonalCalendar = @{
  "JanFeb" = @{
    WindowLabel = "Jan-Feb | Year-End Tax Settlement & Tax-Shield Accounts Peak"
    AuditFocus  = "Verify Restriction of Special Taxation Act monthly rent tax credit (17%/15%, 10M KRW cap), ISA tax-free cap revisions, and Q1 bank/mutual special rates."
    Priorities  = @(
      @{ Slug = "jeonse-vs-wolse"; Role = "Monthly Rent 17%/15% Tax Credit vs. Jeonse Loan"; Links = @(
          "$baseUrl/jeonse-vs-wolse.html?jeonse_dep=300000000&my_cash=100000000&loan_rate=4.1&guar_rate=0.15&wolse_dep=50000000&wolse_rent=950000&opp_rate=3.2&tax_credit=17&compare=1"
      )},
      @{ Slug = "isa-tax-compare"; Role = "Brokerage ISA Loss-Offsetting & 9.9% Separate Tax"; Links = @(
          "$baseUrl/isa-tax-compare.html?isa_type=0&div_gain=5500000&etf_loss=1500000&kr_stock_gain=1000000&normal_tax=15.4&isa_excess_tax=9.9&compare=1"
      )},
      @{ Slug = "savings-pair"; Role = "Lump-Sum Deposit vs. Installment + Parking Account + 1.4% Mutual Tax"; Links = @(
          "$baseUrl/savings-pair.html?dep_org=0&sav_org=2&monthly=1000000&months=12&dep_rate=3.3&dep_bonus=0.2&sav_rate=4.5&sav_bonus=0.5&wait_rate=2.5&tax_rate=15.4&compare=1"
      )},
      @{ Slug = "agent-search-cost (Always-On FinOps)"; Role = "Multi-Step Agent O(N^2) Token & Search API COGS"; Links = @(
          "$baseUrl/en/agent-search-cost.html?runs=10000&steps=10&sys_tokens=3500&obs_tokens=2200&step_out=450&searches=6&in_price=2.5&out_price=10&cache_hit=60&search_fee=10&compare=1"
      )}
    )
  }
  "SpringFall" = @{
    WindowLabel = "Mar-Apr & Sep-Oct | Moving Season & Korea Inbound Travel Peak"
    AuditFocus  = "Verify Seoul residential brokerage fee ordinance, HUG/HF guarantee timelines, Seoul Climate Card Tourist Pass fares/AREX coverage, and Korea Tourist VAT refund brackets."
    Priorities  = @(
      @{ Slug = "seoul-home-fee"; Role = "Seoul Lease Brokerage Fee Cap (70x/100x & 300k Cap)"; Links = @(
          "$baseUrl/seoul-home-fee.html?deposit=50000000&monthly_rent=950000&quoted_fee=500000&compare=1",
          "$baseUrl/en/seoul-home-fee.html?deposit=10000000&monthly_rent=750000&quoted_fee=340000&compare=1"
      )},
      @{ Slug = "jeonse-vs-wolse & guarantee-paperwork"; Role = "Lease Contract Cost & HUG Return Guarantee Prep"; Links = @(
          "$baseUrl/jeonse-vs-wolse.html?jeonse_dep=300000000&my_cash=100000000&loan_rate=4.1&guar_rate=0.15&wolse_dep=50000000&wolse_rent=950000&opp_rate=3.2&tax_credit=15&compare=1",
          "$baseUrl/guarantee-paperwork.html?apply_type=0&house_type=0&prep_days=5&buffer_days=7&deposit_changed=0&compare=1"
      )},
      @{ Slug = "korea-transit-pass"; Role = "Seoul Climate Card Tourist Pass vs. T-money + ICN AREX Rule"; Links = @(
          "$baseUrl/en/korea-transit-pass.html?pass_days=5&rides_per_day=5&base_fare=1500&card_cost=3000&arex_dir=2&excluded_rides=2&compare=1"
      )},
      @{ Slug = "korea-tax-refund & incheon-transit-window"; Role = "Tourist VAT Refund Brackets (15k/75k) & ICN Layover Buffer"; Links = @(
          "$baseUrl/en/korea-tax-refund.html?r1=85000&r2=240000&r3=12000&refund_mode=0&prior_spent=0&compare=1",
          "$baseUrl/en/incheon-transit-window.html?terminal=0&arr_time=07:15&dep_time=18:40&dep_day=0&tour_start=10:00&tour_day=0&tour_dur_min=240&clear_min=85&reboard_min=180&compare=1"
      )}
    )
  }
  "May" = @{
    WindowLabel = "May | Comprehensive Income Tax Filing Peak (3.3% Business vs. 8.8% Other Income)"
    AuditFocus  = "Verify National Tax Service (NTS) simple expense rates, 8.8% other-income 60% deemed expense & 3M KRW separate-tax threshold, and financial income comprehensive tax rules."
    Priorities  = @(
      @{ Slug = "freelance-tax-reserve"; Role = "3.3% Freelance Business Income vs. 8.8% Lecture/Advisory Tax Reserve"; Links = @(
          "$baseUrl/freelance-tax-reserve.html?income_type=0&gross_pay=24000000&expense_rate=45&marginal_rate=26.4&compare=1",
          "$baseUrl/freelance-tax-reserve.html?income_type=1&gross_pay=6000000&expense_rate=60&marginal_rate=38.5&compare=1"
      )},
      @{ Slug = "isa-tax-compare"; Role = "20M KRW Financial Income Tax Shield via ISA Separate Taxation"; Links = @(
          "$baseUrl/isa-tax-compare.html?isa_type=0&div_gain=25000000&etf_loss=3000000&kr_stock_gain=0&normal_tax=15.4&isa_excess_tax=9.9&compare=1"
      )},
      @{ Slug = "interest-withholding"; Role = "14% Income Tax + 1.4% Local Tax Truncation Verifier"; Links = @(
          "$baseUrl/interest-withholding.html?gross_interest=850000&income_tax_rate=14&local_tax_ratio=10&actual_net_interest=719100&compare=1"
      )},
      @{ Slug = "prompt-cache-cost (Always-On FinOps)"; Role = "LLM Prompt Cache 5m (21.8%) vs. 1h TTL (52.7%) Break-Even"; Links = @(
          "$baseUrl/en/prompt-cache-cost.html?calls=50000&prefix_tokens=12000&var_tokens=600&out_tokens=500&in_price=3&out_price=15&write_mult=2.0&read_mult=0.1&hit_rate=55&mode=0&compare=1"
      )}
    )
  }
  "Summer" = @{
    WindowLabel = "Jun-Aug | Summer Cooling Load, Inbound Summer Travel & Mid-Year Deposit Rollover"
    AuditFocus  = "Verify KEPCO summer residential progressive electricity tiers (Jul-Aug), short-term deposit rollover spreads, and summer Korea travel pass/refund updates."
    Priorities  = @(
      @{ Slug = "cooling-load"; Role = "Inverter vs. Older AC Monthly kWh & Progressive Tier Bill"; Links = @(
          "$baseUrl/cooling-load.html?watts_a=1150&watts_b=890&hours_per_day=10&days_per_month=25&rate_per_kwh=280&capacity_match=0&compare=1"
      )},
      @{ Slug = "rollover-threshold & deposit-coverage"; Role = "6-Month Deposit Rollover Break-Even Rate & 100M KRW Entity Cap"; Links = @(
          "$baseUrl/rollover-threshold.html?principal=30000000&total_days=365&first_days=180&gap_days=2&single_rate=3.2&first_rate=3.5&second_rate=3&tax_rate=15.4&compare=1",
          "$baseUrl/deposit-coverage.html?org_type=1&entity_rel=0&prin_a=60000000&int_a=2100000&prin_b=40000000&int_b=1400000&compare=1"
      )},
      @{ Slug = "korea-transit-pass & korea-tax-refund"; Role = "Summer Inbound Seoul Transit Pass & Shopping VAT Refund"; Links = @(
          "$baseUrl/en/korea-transit-pass.html?pass_days=3&rides_per_day=4&base_fare=1500&card_cost=3000&arex_dir=2&excluded_rides=1&compare=1",
          "$baseUrl/en/korea-tax-refund.html?r1=1400000&r2=320000&r3=65000&refund_mode=0&prior_spent=0&compare=1"
      )}
    )
  }
  "NovDec" = @{
    WindowLabel = "Nov-Dec | Year-End Loan Prepayment Waiver Reset, ISA Cap & Annual FinOps Budgeting"
    AuditFocus  = "Verify bank real-cost prepayment fee rates & Jan 1 annual 10% waiver reset rules, year-end ISA contribution/maturity rules, and LLM/Cloud R2 pricing tables."
    Priorities  = @(
      @{ Slug = "loan-prepay-break"; Role = "Loan Prepayment Fee + Annual Exemption vs. Term Deposit Net Interest"; Links = @(
          "$baseUrl/loan-prepay-break.html?amount=20000000&loan_rate=4.6&fee_rate=0.7&total_days=1095&left_days=540&free_pct=50&hold_months=12&dep_rate=3.3&tax_rate=15.4&compare=1"
      )},
      @{ Slug = "isa-tax-compare & deposit-coverage"; Role = "Year-End ETF Tax-Loss Harvesting in ISA & 100M KRW Protection Split"; Links = @(
          "$baseUrl/isa-tax-compare.html?isa_type=0&div_gain=5500000&etf_loss=1500000&kr_stock_gain=1000000&normal_tax=15.4&isa_excess_tax=9.9&compare=1",
          "$baseUrl/deposit-coverage.html?org_type=1&entity_rel=1&prin_a=60000000&int_a=2100000&prin_b=40000000&int_b=1400000&compare=1"
      )},
      @{ Slug = "agent-search-cost & prompt-cache-cost"; Role = "Annual AI Agent O(N^2) Token, Search API & Prefix Cache Budgeting"; Links = @(
          "$baseUrl/en/agent-search-cost.html?runs=10000&steps=12&sys_tokens=3500&obs_tokens=3000&step_out=450&searches=8&in_price=2.5&out_price=10&cache_hit=60&search_fee=10&compare=1",
          "$baseUrl/en/prompt-cache-cost.html?calls=50000&prefix_tokens=12000&var_tokens=600&out_tokens=500&in_price=3&out_price=15&write_mult=2.0&read_mult=0.1&hit_rate=55&mode=0&compare=1"
      )},
      @{ Slug = "r2-cost"; Role = "Cloudflare R2 Zero-Egress vs. Class A/B Operations Audit"; Links = @(
          "$baseUrl/en/r2-cost.html?peak_gb_first=80&first_days=10&peak_gb_rest=170&ops_class_a=1300000&ops_class_b=12000000&rate_gb_month=0.015&rate_class_a=4.5&rate_class_b=0.36&compare=1"
      )}
    )
  }
}

$seasonKey = switch ($activeMonth) {
  1  { "JanFeb" }
  2  { "JanFeb" }
  3  { "SpringFall" }
  4  { "SpringFall" }
  5  { "May" }
  6  { "Summer" }
  7  { "Summer" }
  8  { "Summer" }
  9  { "SpringFall" }
  10 { "SpringFall" }
  11 { "NovDec" }
  12 { "NovDec" }
}
$activeSeason = $seasonalCalendar[$seasonKey]
$monthName = (New-Object System.Globalization.CultureInfo("en-US")).DateTimeFormat.GetMonthName($activeMonth)

# ---------------------------------------------------------------------------
# 4. Render Diagnostic Report
# ---------------------------------------------------------------------------
Write-Host ""
Write-Host "==========================================================================================" -ForegroundColor Cyan
Write-Host " HARU TOOLS - SEASONAL BENCHMARK WATCHDOG & STATUTORY HTML PARITY CHECK" -ForegroundColor Cyan
Write-Host "==========================================================================================" -ForegroundColor Cyan
Write-Host (" Run Date : {0}   |   Active Month : {1} ({2})   |   Base URL : {3}" -f $nowDate.ToString("yyyy-MM-dd"), $activeMonth, $monthName, $baseUrl)
Write-Host (" Source   : data/benchmarks.json (verifiedMonth={0}, verifiedDate={1})" -f $bench.verifiedMonth, $bench.verifiedDate)
Write-Host "------------------------------------------------------------------------------------------"

Write-Host ""
Write-Host ("[1/2] STATUTORY & PRICING CONSTANT VERIFICATION TABLE ({0} checks)" -f $results.Count) -ForegroundColor Yellow
Write-Host ("{0,-16} {1,-12} {2,-28} {3}" -f "STATUS", "DOMAIN", "TARGET FILE", "CHECK & LIVE DETAIL")
Write-Host ("{0,-16} {1,-12} {2,-28} {3}" -f "---------------", "-----------", "---------------------------", "--------------------------------------------------")

foreach ($r in $results) {
  $color = if ($r.Passed) { "Green" } else { "Red" }
  $line = "{0,-16} {1,-12} {2,-28} {3} -> {4}" -f $r.Status, $r.Group, $r.Target, $r.Constant, $r.Detail
  Write-Host $line -ForegroundColor $color
}

$okCount = @($results | Where-Object { $_.Passed }).Count
$failCount = @($results | Where-Object { -not $_.Passed }).Count

Write-Host ""
Write-Host ("[2/2] HIGH-CPC SEASONAL PRIORITY CALCULATORS FOR {0} ({1})" -f $monthName.ToUpperInvariant(), $activeSeason.WindowLabel) -ForegroundColor Yellow
Write-Host (" Regulatory / Rate Audit Focus : {0}" -f $activeSeason.AuditFocus)
Write-Host ""

$idx = 1
foreach ($item in $activeSeason.Priorities) {
  Write-Host ("  {0}. [{1}] {2}" -f $idx, $item.Slug, $item.Role) -ForegroundColor Cyan
  foreach ($lnk in $item.Links) {
    Write-Host ("     -> {0}" -f $lnk)
  }
  $idx++
}

Write-Host ""
Write-Host "------------------------------------------------------------------------------------------"
if ($failCount -eq 0) {
  Write-Host (" SUMMARY: [OK] All {0}/{0} benchmark freshness and live HTML parity checks passed." -f $okCount) -ForegroundColor Green
} else {
  Write-Host (" SUMMARY: [ACTION NEEDED] {0} check(s) require attention ({1} passed)." -f $failCount, $okCount) -ForegroundColor Red
  Write-Host " Remediation:" -ForegroundColor Yellow
  Write-Host "   1. Update data/benchmarks.json (and verifiedDate / verifiedMonth) after checking official notices."
  Write-Host "   2. powershell -ExecutionPolicy Bypass -File .\scripts\build-geo.ps1"
  Write-Host "   3. powershell -ExecutionPolicy Bypass -File .\scripts\build-static-api.ps1"
}
Write-Host "==========================================================================================" -ForegroundColor Cyan
Write-Host ""

if ($FailOnActionNeeded -and $failCount -gt 0) {
  exit 1
}
exit 0
