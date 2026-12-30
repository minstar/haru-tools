<#
.SYNOPSIS
  하루도구 무료 에이전트·방문자 통계 수집기(Cloudflare Workers + D1 SQLite 무료 티어, 비용 0원) 원클릭 배포 스크립트
.EXAMPLE
  powershell -ExecutionPolicy Bypass -File .\telemetry-worker\deploy-worker.ps1 -CheckOnly
.EXAMPLE
  powershell -ExecutionPolicy Bypass -File .\telemetry-worker\deploy-worker.ps1
#>
param(
  [string]$ReadToken = "",
  [switch]$CheckOnly
)

$ErrorActionPreference = "Stop"
$utf8NoBom = New-Object System.Text.UTF8Encoding($false)
$workerDir = $PSScriptRoot
$repoRoot = Split-Path -Parent $workerDir
$tomlPath = Join-Path $workerDir "wrangler.toml"

function Invoke-Wrangler {
  param(
    [Parameter(Position = 0, Mandatory = $true)]
    [string[]]$WranglerArgs,
    [switch]$CaptureOutput,
    [string]$StdinText = $null
  )
  $useNpxCmd = [bool](Get-Command "npx.cmd" -ErrorAction SilentlyContinue)
  if (-not $useNpxCmd -and -not (Get-Command "npx" -ErrorAction SilentlyContinue)) {
    throw "Neither npx.cmd nor npx was found in PATH. Please install Node.js."
  }

  if ($CaptureOutput) {
    $prevEap = $ErrorActionPreference
    $ErrorActionPreference = "Continue"
    try {
      if ($null -ne $StdinText) {
        if ($useNpxCmd) {
          $out = $StdinText | & npx.cmd -y wrangler @WranglerArgs 2>&1 | Out-String
        } else {
          $out = $StdinText | & npx -y wrangler @WranglerArgs 2>&1 | Out-String
        }
      } else {
        if ($useNpxCmd) {
          $out = & npx.cmd -y wrangler @WranglerArgs 2>&1 | Out-String
        } else {
          $out = & npx -y wrangler @WranglerArgs 2>&1 | Out-String
        }
      }
      $code = $LASTEXITCODE
    } finally {
      $ErrorActionPreference = $prevEap
    }
    return [PSCustomObject]@{
      ExitCode = $code
      Output   = $out
    }
  }

  if ($null -ne $StdinText) {
    if ($useNpxCmd) {
      $StdinText | & npx.cmd -y wrangler @WranglerArgs
    } else {
      $StdinText | & npx -y wrangler @WranglerArgs
    }
  } else {
    if ($useNpxCmd) {
      & npx.cmd -y wrangler @WranglerArgs
    } else {
      & npx -y wrangler @WranglerArgs
    }
  }
}

$checkExitCode = $null
Push-Location $workerDir
try {
  $env:WRANGLER_SEND_METRICS = "false"

  Write-Host "[1/4] Cloudflare 로그인 상태를 확인합니다..."
  $whoRes = Invoke-Wrangler @("whoami") -CaptureOutput
  $who = $whoRes.Output
  $isAuthenticated = ($whoRes.ExitCode -eq 0) -and (-not ($who -match '(?i)not authenticated|please run.*login|wrangler login'))

  if ($CheckOnly) {
    if ($isAuthenticated) {
      Write-Host "[OK] Cloudflare Wrangler 인증 확인 완료:"
      Write-Host $who.Trim()
      $checkExitCode = 0
    } else {
      Write-Host "[UNAUTHENTICATED] Cloudflare Wrangler 인증이 필요합니다. (-CheckOnly 모드: 대화형 로그인 미실행)"
      if (-not [string]::IsNullOrWhiteSpace($who)) {
        Write-Host $who.Trim()
      }
      $checkExitCode = 2
    }
  } else {
    if (-not $isAuthenticated) {
      Write-Host "브라우저에서 Cloudflare 무료 계정 로그인 및 Allow(승인)를 눌러 주세요..."
      Invoke-Wrangler @("login")
      if ($LASTEXITCODE -ne 0) {
        throw "Cloudflare OAuth 로그인이 완료되지 않았습니다 (exit code $LASTEXITCODE)."
      }
    } else {
      Write-Host $who.Trim()
    }

    # Run subsequent D1 & Worker steps completely non-interactively
    $env:CI = "true"
    $env:WRANGLER_SEND_METRICS = "false"

    $toml = [System.IO.File]::ReadAllText($tomlPath, [System.Text.Encoding]::UTF8)
    if ($toml -match 'REPLACE_WITH_YOUR_D1_DATABASE_ID') {
      Write-Host "[2/4] D1 SQLite 무료 데이터베이스(haru-stats-db)를 확인·생성합니다..."
      $listRes = Invoke-Wrangler @("d1", "list", "--json") -CaptureOutput
      $listOut = $listRes.Output
      $dbId = ""
      try {
        $dbs = $listOut | ConvertFrom-Json
        $existing = $dbs | Where-Object { $_.name -eq "haru-stats-db" } | Select-Object -First 1
        if ($existing) { $dbId = $existing.uuid }
      } catch {}
      if (-not $dbId) {
        $createRes = Invoke-Wrangler @("d1", "create", "haru-stats-db") -CaptureOutput
        $out = $createRes.Output
        Write-Host $out
        if ($out -match 'database_id\s*=\s*"([^"]+)"') { $dbId = $Matches[1] }
      }
      if ($dbId) {
        $toml = $toml.Replace('REPLACE_WITH_YOUR_D1_DATABASE_ID', $dbId)
        [System.IO.File]::WriteAllText($tomlPath, $toml, $utf8NoBom)
        Write-Host "[OK] wrangler.toml에 database_id($dbId) 자동 반영 완료"
      } else {
        throw "database_id를 확인하지 못했습니다."
      }
    }

    Write-Host "[3/4] D1 테이블 및 인덱스 스키마를 적용합니다..."
    Invoke-Wrangler @("d1", "execute", "haru-stats-db", "--remote", "--yes", "--file=./schema.sql")

    if ($ReadToken -ne "") {
      Write-Host "[옵션] 대시보드 조회 보호 토큰(STATS_READ_TOKEN)을 설정합니다..."
      Invoke-Wrangler @("secret", "put", "STATS_READ_TOKEN") -StdinText $ReadToken
    }

    Write-Host "[4/4] Cloudflare Worker를 배포합니다..."
    $depRes = Invoke-Wrangler @("deploy") -CaptureOutput
    $depOut = $depRes.Output
    if ($depRes.ExitCode -ne 0 -and $depOut -match 'Could not automatically register') {
      $pkgPath = Join-Path $workerDir "package.json"
      $fallbackPkg = "{`n  `"name`": `"minstar-haru-kr`",`n  `"version`": `"1.4.0`",`n  `"private`": true`n}`n"
      [System.IO.File]::WriteAllText($pkgPath, $fallbackPkg, $utf8NoBom)
      Write-Host "[RETRY] 기본 subdomain이 사용 중이어서 minstar-haru-kr로 재시도합니다..."
      $depRes = Invoke-Wrangler @("deploy") -CaptureOutput
      $depOut = $depRes.Output
    }
    Write-Host $depOut
    if ($depRes.ExitCode -ne 0) {
      throw "Wrangler deploy failed with exit code $($depRes.ExitCode)"
    }
    if ($depOut -match '(https://haru-tools-telemetry\.[a-zA-Z0-9_-]+\.workers\.dev)') {
      $workerUrl = $Matches[1]
      powershell.exe -NoProfile -ExecutionPolicy Bypass -File (Join-Path $repoRoot "scripts\configure-site.ps1") -StatsEndpoint $workerUrl
      powershell.exe -NoProfile -ExecutionPolicy Bypass -File (Join-Path $repoRoot "scripts\build-geo.ps1")
      Write-Host "`n[ALL DONE] 통계 엔드포인트 및 원격 MCP 게이트웨이가 자동 연결되었습니다: $workerUrl"
    }
  }
} finally {
  Pop-Location
}

if ($null -ne $checkExitCode) {
  exit $checkExitCode
}
