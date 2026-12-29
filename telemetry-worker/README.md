# 하루도구 에이전트·방문자 실시간 통계 수집기 (`$0` Cloudflare Workers + D1)

정적 호스팅(GitHub Pages)은 서버 접속 로그(`access.log`)를 제공하지 않고, 비-JS 서치 에이전트 봇(`OAI-SearchBot`, `PerplexityBot`, `ClaudeBot`)은 브라우저 자바스크립트(`GA4`)를 실행하지 않습니다.

이 디렉터리의 워커는 **신용카드 등록조차 필요 없는 Cloudflare Workers + D1 SQLite 완전 무료 플랜(일 100,000 요청 / 5GB 무료)**만으로 두 가지 통계를 동시에 수집해 [`/stats.html`](../stats.html) 대시보드에 시각화합니다.

1. **브라우저 유입·전환 비콘 (`POST /api/stats/collect`)**:
   - 웹 AI 에이전트 리퍼러 15종(`ChatGPT`, `Perplexity`, `Claude`, `Gemini`, `Copilot`, `Wrtn`, `Liner`, `Grok`, `DeepSeek`, `Genspark`, `Felo` 등)
   - 다크 에이전트 딥링크(`document.referrer`가 없는 데스크톱/모바일/CLI 에이전트발 2개 이상 파라미터 프리필 착지)
   - 브라우저 내장 에이전트 `WebMCP`(`navigator.modelContext`) 함수 호출 및 헤드리스 브라우저(`Playwright`/`Operator`) 구분
   - 일반 검색엔진(`Google`, `Bing`, `Naver`, `Brave`) 및 기술 커뮤니티(`Reddit`, `Hacker News`, `GitHub`, `Velog`) 유입
   - 도구별 체류·비교(`&compare=1`)·바이럴 복사(`표 복사(MD)`, `조건 링크 복사`) 전환율 (※ 쿠키 미사용, 사용자가 입력한 금액 등 민감 수치는 절대 전송·저장하지 않음)
2. **서버 사이드 비-JS 에이전트 봇 크롤링 (`Edge Passthrough Middleware`)**:
   - 향후 커스텀 도메인의 DNS를 Cloudflare 무료 플랜에 올리고 Worker Route(`보유도메인.com/*`)만 연결하면, 지연 시간 `0ms`(`ctx.waitUntil`)로 `OAI-SearchBot`, `ChatGPT-User`, `PerplexityBot`, `ClaudeBot`, `Googlebot`, `Bingbot`, `Naver Yeti`, `Python/curl/MCP`가 `/llms.txt`, `/api/v1/*`, `/en/*`를 긁어가는 횟수를 서버 단에서 실시간 기록합니다.

---

## 2분 무료 배포 및 연결 방법

Node.js가 설치된 환경에서 아래 스크립트 한 줄만 실행하면 DB 생성·스키마 적용·워커 배포·`site-config.js` 연동이 자동 완료됩니다.

```powershell
cd C:\Users\wjdal\haru-tools\telemetry-worker
powershell -ExecutionPolicy Bypass -File .\deploy-worker.ps1
```

- 통계 대시보드를 나만 볼 수 있게 비밀번호(토큰)를 걸고 싶다면 `-ReadToken "나만의비밀토큰"` 옵션을 추가하세요.
- 배포 후 변경된 `site.config.json`과 `site-config.js`를 GitHub에 `git commit` & `git push` 하거나, [`stats.html`](../stats.html) 상단 설정창에 발급된 `https://haru-tools-telemetry.<계정>.workers.dev` 주소를 붙여넣으면 즉시 실시간 집계가 표시됩니다.
