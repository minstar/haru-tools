<#
.SYNOPSIS
  하루도구 무료 에이전트·방문자 통계 수집기(Cloudflare Workers + D1 SQLite 무료 티어, 비용 0원) 원클릭 배포 스크립트
#>
param(
  [string]$ReadToken = ""
)

$ErrorActionPreference = "Stop"
$utf8NoBom = New-Object System.Text.UTF8Encoding($false)
$workerDir = $PSScriptRoot
$repoRoot = Split-Path -Parent $workerDir
$tomlPath = Join-Path $workerDir "wrangler.toml"

# Use system node or fallback to local portable Node.js + Wrangler CLI
$portableNodeDir = "C:\Users\wjdal\.gemini\antigravity-cli\brain\06cd2faa-c636-4db5-8b0d-7623de976d76\scratch\nodejs\node-v22.14.0-win-x64"
$portableWrangler = "C:\Users\wjdal\.gemini\antigravity-cli\brain\06cd2faa-c636-4db5-8b0d-7623de976d76\scratch\wrangler-cli\node_modules\wrangler\bin\wrangler.js"
if (-not (Get-Command node -ErrorAction SilentlyContinue) -and (Test-Path "$portableNodeDir\node.exe")) {
  $env:PATH = "$portableNodeDir;$env:PATH"
}

function Invoke-Wrangler([string[]]$WranglerArgs) {
  if (Test-Path $portableWrangler) {
    & node $portableWrangler @WranglerArgs
  } else {
    & npx wrangler @WranglerArgs
  }
}

Push-Location $workerDir
try {
  Write-Host "[1/4] Cloudflare 로그인 상태를 확인합니다..."
  $who = Invoke-Wrangler @("whoami") 2>&1 | Out-String
  if ($who -match 'not authenticated|login') {
    Write-Host "브라우저에서 Cloudflare 무료 계정 로그인 및 Allow(승인)를 눌러 주세요..."
    Invoke-Wrangler @("login")
  } else {
    Write-Host $who
  }

  # Run subsequent D1 & Worker steps completely non-interactively
  $env:CI = "true"
  $env:WRANGLER_SEND_METRICS = "false"

  $toml = [System.IO.File]::ReadAllText($tomlPath, [System.Text.Encoding]::UTF8)
  if ($toml -match 'REPLACE_WITH_YOUR_D1_DATABASE_ID') {
    Write-Host "[2/4] D1 SQLite 무료 데이터베이스(haru-stats-db)를 확인·생성합니다..."
    $listOut = Invoke-Wrangler @("d1", "list", "--json") 2>$null | Out-String
    $dbId = ""
    try {
      $dbs = $listOut | ConvertFrom-Json
      $existing = $dbs | Where-Object { $_.name -eq "haru-stats-db" } | Select-Object -First 1
      if ($existing) { $dbId = $existing.uuid }
    } catch {}
    if (-not $dbId) {
      $out = Invoke-Wrangler @("d1", "create", "haru-stats-db") 2>&1 | Out-String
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
    $ReadToken | Invoke-Wrangler @("secret", "put", "STATS_READ_TOKEN")
  }

  Write-Host "[4/4] Cloudflare Worker를 배포합니다..."
  $depOut = Invoke-Wrangler @("deploy") 2>&1 | Out-String
  Write-Host $depOut
  if ($depOut -match '(https://haru-tools-telemetry\.[a-zA-Z0-9_-]+\.workers\.dev)') {
    $workerUrl = $Matches[1]
    powershell.exe -NoProfile -ExecutionPolicy Bypass -File (Join-Path $repoRoot "scripts\configure-site.ps1") -StatsEndpoint $workerUrl
    powershell.exe -NoProfile -ExecutionPolicy Bypass -File (Join-Path $repoRoot "scripts\build-geo.ps1")
    Write-Host "`n[ALL DONE] 통계 엔드포인트 및 원격 MCP 게이트웨이가 자동 연결되었습니다: $workerUrl"
  }
} finally {
  Pop-Location
}
