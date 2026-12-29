<#
.SYNOPSIS
  하루도구 무료 에이전트·방문자 통계 수집기(Cloudflare Workers + D1 SQLite 무료 티어, 비용 0원) 원클릭 배포 스크립트
.DESCRIPTION
  Node.js(npx)가 설치된 환경에서 실행하면 Cloudflare 무료 계정에 D1 데이터베이스 생성, 스키마 초기화,
  워커 배포, 그리고 site.config.json / site-config.js의 statsEndpoint 연결까지 자동으로 수행합니다.
#>
param(
  [string]$ReadToken = ""
)

$ErrorActionPreference = "Stop"
$utf8NoBom = New-Object System.Text.UTF8Encoding($false)
$workerDir = $PSScriptRoot
$repoRoot = Split-Path -Parent $workerDir
$tomlPath = Join-Path $workerDir "wrangler.toml"

Push-Location $workerDir
try {
  Write-Host "[1/4] Cloudflare 로그인 상태를 확인합니다..."
  npx wrangler whoami

  $toml = [System.IO.File]::ReadAllText($tomlPath, [System.Text.Encoding]::UTF8)
  if ($toml -match 'REPLACE_WITH_YOUR_D1_DATABASE_ID') {
    Write-Host "[2/4] D1 SQLite 무료 데이터베이스(haru-stats-db)를 생성합니다..."
    $out = npx wrangler d1 create haru-stats-db | Out-String
    Write-Host $out
    if ($out -match 'database_id\s*=\s*"([^"]+)"') {
      $dbId = $Matches[1]
      $toml = $toml.Replace('REPLACE_WITH_YOUR_D1_DATABASE_ID', $dbId)
      [System.IO.File]::WriteAllText($tomlPath, $toml, $utf8NoBom)
      Write-Host "[OK] wrangler.toml에 database_id($dbId) 자동 반영 완료"
    } else {
      throw "database_id를 출력에서 찾지 못했습니다. 이미 생성된 경우 `npx wrangler d1 list`에서 ID를 확인해 wrangler.toml에 넣어 주세요."
    }
  }

  Write-Host "[3/4] D1 테이블 및 인덱스 스키마를 적용합니다..."
  npx wrangler d1 execute haru-stats-db --remote --file=./schema.sql

  if ($ReadToken -ne "") {
    Write-Host "[옵션] 대시보드 조회 보호 토큰(STATS_READ_TOKEN)을 설정합니다..."
    $ReadToken | npx wrangler secret put STATS_READ_TOKEN
  }

  Write-Host "[4/4] Cloudflare Worker를 배포합니다..."
  $depOut = npx wrangler deploy | Out-String
  Write-Host $depOut
  if ($depOut -match '(https://haru-tools-telemetry\.[a-zA-Z0-9_-]+\.workers\.dev)') {
    $workerUrl = $Matches[1]
    powershell.exe -NoProfile -ExecutionPolicy Bypass -File (Join-Path $repoRoot "scripts\configure-site.ps1") -StatsEndpoint $workerUrl
    Write-Host "`n[ALL DONE] 통계 엔드포인트가 자동 연결되었습니다: $workerUrl"
    Write-Host "대시보드 확인: stats.html 페이지를 열어 실시간 데이터를 확인하세요!"
  }
} finally {
  Pop-Location
}
