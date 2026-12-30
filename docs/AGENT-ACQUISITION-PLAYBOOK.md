# 하루도구(Haru Tools) AI 에이전트 트래픽 획득 및 인용 극대화 기술 플레이북

- **문서 버전**: `v1.3.0` (기준 검증일: `2026-12-30`)
- **대상 아키텍처**: `$0` 정적 인프라 (`GitHub Pages + Fastly CDN + minstar.github.io 루트 도메인 브리지 + Zero-Cloudflare Abacus/GitHub Live Telemetry`) · `121개 한국어 도구 + 38개 영문(/en/) 도구 (총 159종) + 4대 의사결정 플레이북 허브 + /api/v1/ 정적 JSON API & 일일 실시간 그라운딩 피드(/api/v1/live-market.json, /api/v1/cheongyak-radar.json)`
- **수익화 및 전환 목표**: 다양한 클래스의 AI 에이전트가 하루도구를 **발견(Discover) → 검색·추출(Retrieve) → 신뢰·인용(Cite) → 파라미터가 프리필된 비교 딥링크(`?param=...&compare=1`)로 인간 사용자를 핸드오프(Handoff)**하여 유효 AdSense 노출(Viewable Impression)과 재방문 북마크·역링크 루프를 창출하도록 설계

---

## 0. 핵심 요약: 에이전트 시대의 트래픽 방정식과 'Static Anchor + Interactive Delta'

전통적 웹 SEO가 `검색 결과 노출 → 클릭`의 2단계였다면, AI 에이전트 기반 트래픽 획득(Agentic Traffic Acquisition & GEO)은 아래 4단계 조건부 확률의 곱으로 결정됩니다.

$$P(\text{Valid Human Visit}) = P(\text{Discovery}) \times P(\text{Top-}k\text{ Retrieval}) \times P(\text{Citation}) \times P(\text{Deep-Link Click \textbar{} Citation})$$

기존 클라이언트 전용(CSR) 웹 계산기들은 **2단계(비-JS 크롤러가 빈 DOM만 수집하여 수치 토큰 BM25 점수가 0점)**에서 탈락하고, 반대로 단순 텍스트 블로그들은 **4단계(LLM이 본문 숫자를 요약해 버리고 사용자는 원문을 클릭하지 않는 Zero-Click 현상)**에서 트래픽을 잃습니다.

하루도구는 이 딜레마를 **이중 계층(Dual-Layer) 아키텍처**로 해결합니다.

1. **Static Anchor Layer (인용 유인층)**: 비-JS HTTP 페처와 정적 JSON 파서가 첫 **15~38 KB 윈도우** 안에서 즉시 읽을 수 있도록 기본 예시 계산값(`#rows`), 법령·요금 기준표(`#reference`), 5구간 사전 계산 시나리오 매트릭스(`#scenarios`), `FAQPage`+`WebApplication` JSON-LD, 그리고 경량 CORS JSON 엔드포인트(`/api/v1/tools/{slug}.json`, **4~11 KB**)를 정적으로 노출합니다.
2. **Interactive Delta Layer (클릭 강제 핸드오프층, Anti-Zero-Click)**: 정적 레이어는 **기준선(Baseline)과 이산 구간표**만 제공하는 반면, 실제 사용자의 질문(예: 원금 3,700만 원·잔존 412일·세율 1.4%, 또는 8스텝 ReAct 에이전트·캐시 적중률 65%)은 연속 다변수 조합입니다. 에이전트가 `url_template`에 사용자 조건을 채우고 `&compare=1`을 붙여 반환하면, 사용자는 **기준안 대비 내 조건 증감분 자동 하이라이트·민감도 막대 차트(`#graphic`)·체크리스트·인쇄/현장 주문카드(`#showcard`)·마크다운 표 복사(`#copyMd`)**를 확인하기 위해 직접 링크를 클릭하게 됩니다.

```mermaid
flowchart LR
  subgraph Agents["5대 AI 에이전트 클래스"]
    A1["1. 소비자 웹 검색 에이전트\n(ChatGPT, Perplexity, Gemini, Claude, Wrtn)"]
    A2["2. 코딩·CLI 에이전트\n(Claude Code, Codex, Cursor, Antigravity)"]
    A3["3. 워크플로·Action 에이전트\n(Custom GPT, Dify, n8n, LangChain)"]
    A4["4. 인브라우저·OS 에이전트\n(WebMCP, Operator, Computer Use)"]
    A5["5. 피드·지식 어그리게이터\n(Atom/JSON Feed, IndexNow, Awesome)"]
  end

  subgraph Surface["하루도구 $0 정적 디스커버리 표면"]
    S1["SSR HTML + JSON-LD + Scenario Matrix\n(121 KO + 38 EN + 4 Hubs)"]
    S2["llms.txt / en/llms.txt\nskills/SKILL.md + mcp-server/"]
    S3["/api/v1/index.json · benchmarks.json\nlive-market.json · cheongyak-radar.json\n/api/v1/tools/{slug}.json (4~11 KB)"]
    S4[".well-known/ai-plugin.json & mcp.json\nopenapi.json (OpenAPI 3.1)"]
    S5["navigator.modelContext (WebMCP)\nfeed.xml (Atom 1.0) & feed.json"]
  end

  subgraph Handoff["인간 사용자 핸드오프 & 수익화"]
    H1["프리필 비교 딥링크 클릭\n?param=user_val&compare=1"]
    H2["브라우저 로컬 즉시 재계산 (tool.js)\n기준안 대비 Delta + 차트 + 체크리스트"]
    H3["유효 AdSense 노출 (postResult/preRelated)\n+ GA4 ai_agent_referral + #copyMd 역링크"]
  end

  A1 --> S1
  A2 --> S2
  A2 --> S3
  A3 --> S4
  A3 --> S3
  A4 --> S5
  A5 --> S5
  S1 --> H1
  S2 --> H1
  S3 --> H1
  S4 --> H1
  S5 --> H1
  H1 --> H2 --> H3
```

---

## Section 1. 5대 에이전트 검색·호출 클래스별 정량 아키텍처 진단

배포 완료된 정적 파일군(`/api/v1/`, `.well-known/`, `feed.xml`, `feed.json`, `skills/`, `mcp-server/`, `/en/`, 60개 고수익 도구 Scenario Matrix, 4대 토픽 허브)이 각 에이전트의 실제 리트리벌 파이프라인에서 어떻게 작동하는지 정량적으로 진단한 매트릭스입니다.

| 에이전트 클래스 | 대표 시스템 | 페치 방식 및 트렁케이션 한계 | 핵심 랭킹·선택 신호 | 하루도구 대응 아키텍처 (배포 완료) | 페이로드 크기 (실측) | Anti-Zero-Click 핸드오프 기제 |
| --- | --- | --- | --- | --- | --- | --- |
| **1. 소비자용 웹 검색 에이전트** | ChatGPT Search/Deep Research, Perplexity, Gemini Grounding, Claude Web Search, Copilot, Wrtn, Liner | 비-JS HTTP GET (`OAI-SearchBot`, `PerplexityBot`, `Claude-SearchBot`), 상단 **32~64 KB** 청크 우선 색인 | BM25 키워드·수치 일치 + Dense 임베딩 유사도 + Cross-Encoder 답변성 + `dateModified` 최신성 | 159개 전체 계산기 정적 SSR(`#rows`, `#livevalue`), 다구간 `#scenarios` 표, 4대 허브, 한·영 `/en/` 분리(`hreflang`), `FAQPage`+`AssessAction` JSON-LD | 개별 HTML **16~38 KB** (트렁케이션 손실 0%) | 이산 기준표 인용 후 사용자 고유 변수 계산을 위해 `?param=val&compare=1` 맞춤 비교 링크 클릭 유도 |
| **2. 코딩 및 자율 CLI 에이전트** | Claude Code, Codex, Cursor, Windsurf, Cline, Antigravity | `WebFetch`/`curl` (**46~100 KB** 잘림), GitHub 코드·토픽 검색, 로컬 MCP stdio, `SKILL.md` | 컨텍스트 효율성(토큰당 정보 밀도), 결정론적 파라미터 타입·범위 명세, CORS 에러 부재 | `llms.txt`, `en/llms.txt`, `skills/`, `mcp-server/`, `.well-known/mcp.json`, 일일 실시간 피드(`live-market.json`, `cheongyak-radar.json`), 단일 도구 전용 `/api/v1/tools/{slug}.json` (121개) | `mcp.json` **2.5 KB**, 개별 도구 API **4~11 KB** (<1,500 토큰) | `citation_markdown` 및 `interactive_features` 필드로 CLI 출력에 클릭 가능한 검증 링크 강제 삽입 |
| **3. 워크플로 및 GPT Action 에이전트** | Custom GPT Actions, Dify, n8n, Zapier, Flowise, LangChain | OpenAPI 스키마 파싱 및 CORS REST `GET` (`application/json`) | 유효한 OpenAPI 3.1 규격, 무인증(`auth: none`), 명확한 `operationId` 및 쿼리 템플릿 | `.well-known/ai-plugin.json`, `openapi.json` (`open_{slug}`), `/api/v1/benchmarks.json`, `/api/v1/live-market.json`, `/api/v1/cheongyak-radar.json` | `ai-plugin.json` **2.0 KB**, `benchmarks.json` **54.7 KB** | 정적 JSON은 기준 상수·실시간 시세와 `deeplink_template`만 반환하므로 최종 계산 화면은 웹 딥링크로 핸드오프 |
| **4. 인브라우저 및 OS 에이전트** | Chrome Gemini / WebMCP, OpenAI Operator, Claude Computer Use | 실사용자 브라우저 세션 내 DOM 트리·접근성 레이블 조작 또는 `navigator.modelContext` 호출 | 시맨틱 `<label>`-`<input data-param>` 매핑, `aria-live="polite"`, WebMCP 도구 스키마 | `tool.js` 내 `registerWebMcpTool()` (`calculate_{slug}` 자동 등록) + URL 쿼리 원샷 하이드레이션 | 추가 네트워크 **0 B** (`tool.js` 내장) | 실제 사용자 브라우저 뷰포트 안에서 실행되므로 AdSense `adsbygoogle.js`가 정상 로드되어 유효 노출 발생 |
| **5. 피드·지식 어그리게이터** | Feedly, Inoreader, Planet/RSS 봇, IndexNow(Bing/Naver), GitHub Topics | 주기적 `feed.xml`/`feed.json`/`sitemap.xml` 폴링 및 IndexNow Push | RFC 4287 Atom 1.0 / JSON Feed 1.1 유효성, 고유 `<id>`, `<updated>`, 카테고리 태그 | `feed.xml`, `feed.json`, `sitemap.xml` (167 URL), `.github/workflows/indexnow-and-freshness.yml` 및 `minstar.github.io` 루트 브리지 | `feed.xml` **139.2 KB**, `feed.json` **168.2 KB** | 각 피드 엔트리에 `<link rel="related">`로 프리필 시나리오(`&compare=1`) URL 직접 내장 |

### 1.1 소비자용 웹 검색·그라운딩 에이전트 (BM25 + Dense + Reranker + Freshness)

1. **비-JS HTTP 트렁케이션 방어 및 BM25 수치 앵커링**:
   - 대부분의 실시간 검색 에이전트 렌더러는 지연 시간(Latency SLA < 1.5s)과 비용 때문에 Headless Chromium을 생략하고 Raw HTML만 파싱합니다.
   - 하루도구의 모든 계산기 HTML은 `<h1>`(질문형 제목) 직후 `.brief`의 `#livevalue`와 `<dl id="rows">`에 기본 시나리오 결과값(예: `우대 적용 후 적금 − 예금: -15,440원`, `작업 1건당 총원가: $0.1195`)을 정적 렌더링하고, 하단 `#reference`에 공식 산식표(`13/24 평잔 계수`, `O(N²) 누적 공식 N×sys + N(N+1)/2×obs`, `기후동행카드 1·2·3·5·7일권 요금`, `면세 최소 15,000원·세관 75,000원`)를 배치합니다.
   - 결과적으로 법령·단가 관련 구체 수치 질의(Exact-match BM25 높은 IDF 토큰)에서 일반 설명형 문서 대비 높은 초기 후보군(Top-50 Recall) 점수를 확보합니다.
2. **한·영 이중 언어 벡터 분리 (`/en/` 38개 전략 도구)**:
   - 다국어 임베딩 모델(OpenAI `text-embedding-3`, Cohere, Google Gecko)에서 영어 질의(`"Claude prompt caching 5m vs 1h TTL break even hit rate"`, `"Seoul Climate Card tourist pass vs T-money AREX"`)가 한국어 전용 페이지와 매칭될 때 동일 언어 문서 대비 코사인 유사도가 평균 **0.08~0.15 하락**하여 Top-$k$ 컷오프에서 밀려납니다.
   - 고단가 CPC 버티컬인 **AI/Cloud FinOps, 방한 외국인 여행(Korea Inbound Travel), 한국 급여·청약·은퇴·절세·주거 등 총 38종**을 순수 영문 DOM(`/en/*.html`), 영문 전용 색인(`/en/llms.txt`), 양방향 `hreflang`(`ko`, `en`, `x-default`)으로 분리함으로써 글로벌 개발자·방한 관광객·주한 외국인 에이전트 트래픽을 직접 포착합니다.
3. **Cross-Encoder 리랭킹 및 최신성(Freshness) 스코어링**:
   - 각 페이지 `<head>`의 JSON-LD `@graph`가 `WebApplication`(`potentialAction: AssessAction` + `urlTemplate`), `BreadcrumbList`, `FAQPage`(수치 근거가 포함된 Q&A)를 단일 그래프로 묶어 제공하므로 스니펫 추출기와 Answer-First 리랭커의 신뢰도 점수를 높입니다.
   - `<meta property="article:modified_time" content="2026-12-30">`, JSON-LD `"dateModified": "2026-12-30"`, 본문 `.verified-badge`가 일치하여 금융·세법·API 요금 질의에서 발생하는 구버전 감점(Temporal Decay Penalty)을 방지합니다.

### 1.2 코딩·자율형 CLI 에이전트 및 컨텍스트 윈도우 최적화

1. **대용량 카탈로그 잘림(Truncation) 문제 해결**:
   - 루트의 전체 카탈로그 `tools.json`은 **약 870 KB(16,739줄)**로, Claude Code·Cursor·Codex 등의 `WebFetch` 단일 응답 한도(통상 46~100 KB)에서 중간 절단됩니다.
   - 이번에 구축한 `scripts/build-static-api.ps1`은 이를 3단계 해상도로 분할했습니다.
     - **1단계 요약 탐색**: `llms.txt` / `en/llms.txt` 또는 `/api/v1/index.json` (**119.6 KB**, Gzip 전송 시 **약 30 KB**)
     - **2단계 도메인 상수 참조**: `/api/v1/benchmarks.json` (**54.7 KB** — 2026.12 검증 법령·요금 상수 + 섹션별 `recommended_calculators` 및 `deeplink_templates` 내장)
     - **3단계 단일 도구 정밀 조회**: `/api/v1/tools/{slug}.json` (**4~11 KB**, 약 800~1,500 토큰) — 한·영 메타데이터, 파라미터 `min`/`max`/`step`/`optPairs`, `default_results`, 즉시 복붙 가능한 `citation_markdown`, 인간 핸드오프 당위성을 명시한 `interactive_features` 포함.
2. **에코시스템 네이티브 통합**:
   - `.well-known/mcp.json`이 저장소 내 `mcp-server/`(로컬 Node stdio MCP 서버), `skills/`(CLI 에이전트용 `SKILL.md`), WebMCP 지원 여부, 정적 API 엔드포인트를 단일 표준 매니페스트로 연결합니다.

### 1.3 워크플로 에이전트 & 1.4 인브라우저(WebMCP) 에이전트

- **Zero-Backend CORS API**: GitHub Pages는 정적 `.json` 응답에 `Access-Control-Allow-Origin: *` 헤더를 기본 부여하며 `.nojekyll`이 루트에 적용되어 있어 `.well-known/ai-plugin.json`과 `.well-known/mcp.json`이 필터링 없이 서빙됩니다. n8n, Dify, Flowise, Custom GPT Action 노드가 별도 프록시 서버($0 비용) 없이 `/api/v1/benchmarks.json`과 `/api/v1/tools/{slug}.json`을 호출해 사용자에게 프리필 딥링크를 반환할 수 있습니다.
- **인브라우저 WebMCP (`navigator.modelContext`)**: `tool.js` 하단 `registerWebMcpTool()`이 모든 계산기 페이지 로드 시 `calculate_{slug}` 도구를 브라우저 컨텍스트에 점진적으로 등록합니다. 사용자의 실제 브라우저 탭 안에서 에이전트가 입력값을 조작하고 결과를 읽으므로, 서버리스 스크래퍼와 달리 **실제 인간의 화면 주시(Viewability)와 정상적인 Google AdSense 수익 정산**이 동시에 이루어집니다.

---

## Section 2. 잔여 고레버리지 실험 과제 및 정밀 코드 감사 발견사항

현재 배포된 정적 GEO·API 인프라 위에서 검색 에이전트 연구자로서 즉시 실험·개선할 수 있는 고레버리지 기술 레버 5가지입니다.

### 2.1 [코드 감사 발견사항 & v1.3.0 해결 현황]

심층 코드 감사(Step 1)에서 식별된 핵심 엔지니어링 과제와 `v1.3.0` 반영 결과입니다.

1. **[해결 완료 · v1.3.0] PowerShell 정규식 `$0` 역참조 아티팩트 제거 (`scripts/build-geo.ps1`)**:
   - **기존 현상**: `agent-search-cost.html`, `prompt-cache-cost.html` 등 달러 금액(`$0.1195`, `$0.0453`)을 포함한 SSR 결과값이 문자열 치환 시 정규식 `$0` 역참조로 해석되어 `<div class="brief">` 및 `<dl id="rows">`가 중복 오염되는 버그가 있었습니다.
   - **적용된 해결책**: `build-geo.ps1`의 `<dl id="rows">`, `<div class="brief">`, `<section id="scenarios">` 치환을 모두 `MatchEvaluator` 스크립트블록(`{ param($m) ... }`) 및 구조적 Lookahead 앵커(`(?=\s*<div id="graphic">)` / `(?=</div>\s*<figure class="art">)`)로 전면 교체하고 오염된 HTML을 복구하여 비-JS 크롤러 파싱 노이즈를 100% 제거했습니다.
2. **[해결 완료 · v1.3.0] 시나리오 매트릭스(`#scenarios`) 민감도(Variance) 기반 스윕 변수 선택 & 일일 실시간 피드 추가**:
   - **민감도 기반 스윕**: `build-geo.ps1`의 Chakra 평가기가 후보 드라이버 중 `focus` 출력값의 변별력이 확인되는 변수를 자동 선택하도록 고도화해 `agent-search-cost` 등에서도 `steps` 구간별 $O(N^2)$ 원가 증가표가 생성됩니다.
   - **일일 실시간 그라운딩 피드 & `minstar.github.io` 루트 도메인 브리지**: `/api/v1/live-market.json`(기준금리·환율·주담대·전세 지표) 및 `/api/v1/cheongyak-radar.json`(2027 수도권 청약 안전마진 레이더)을 추가해 정적 사이트에서도 최신 시장·청약 컨텍스트를 AI 에이전트가 즉시 그라운딩할 수 있으며, `minstar.github.io` 루트 도메인 브리지(`/robots.txt`, `/llms.txt`, `/sitemap.xml` 및 허브 연결)를 통해 프로젝트 하위 경로(`/haru-tools/`) 발견성과 루트 크롤러 진입률을 보강했습니다.
3. **[진행 예정] 커스텀 도메인 바인딩을 통한 IndexNow 및 AdSense 게이트 동시 개방**:
   - `site.config.json`의 `customDomain`이 비어 있는 동안에는 `minstar.github.io` 루트 도메인 브리지로 크롤러 디스커버리를 보완하고, 추후 커스텀 도메인 연결 시 아래 명령으로 전체 HTML, `openapi.json`, `/api/v1/*.json`, `.well-known/*.json`, `feed.xml`의 `baseUrl`과 `CNAME`, IndexNow를 일괄 동기화할 수 있습니다.
     ```powershell
     powershell -ExecutionPolicy Bypass -File .\scripts\configure-site.ps1 -Domain "yourdomain.com" -GaMeasurementId "G-XXXXXXXXXX" -AdSenseClient "ca-pub-XXXXXXXXXXXXXXXX"
     powershell -ExecutionPolicy Bypass -File .\scripts\build-static-api.ps1
     ```

### 2.2 GA4 AI 에이전트 리퍼러 세그멘테이션 및 URL-as-API 잠재 질의 역추출 루프

백엔드 DB가 전혀 없는 정적 사이트임에도 **URL 쿼리 파라미터 프리필 아키텍처 자체가 검색 의도 로그(Latent Prompt Telemetry)** 역할을 수행합니다.

1. **`tool.js` 내장 이벤트 파이프라인 활용**:
   - 현재 `tool.js`는 12종 AI 리퍼러(`chatgpt`, `perplexity`, `claude`, `gemini`, `copilot`, `genspark`, `felo`, `wrtn`, `liner`, `phind`, `you`, `kagi`)를 자동 판별해 아래 4개 커스텀 이벤트를 전송합니다.
     - `ai_agent_referral` (`{ agent_source, tool_id, lang, deeplink }`)
     - `deeplink_hydrated` (`{ tool_id, lang, param_count }`)
     - `copy_deeplink` (`{ tool_id, lang }`)
     - `copy_markdown` (`{ tool_id, lang }`)
2. **다크 에이전트 트래픽(Dark Agent Traffic) 분리 기법**:
   - ChatGPT 웹(`?utm_source=chatgpt.com` 자동 부착)과 달리 Claude Desktop 앱, Perplexity 모바일 앱, 로컬 CLI/MCP 에이전트에서 열린 링크는 `document.referrer`가 빈 문자열(`Direct`)로 잡힙니다.
   - GA4 탐색 보고서에서 **`Session default channel = Direct` AND `Event = deeplink_hydrated (param_count >= 2)`** 세그먼트를 별도 정의하면 일반 북마크 유입과 **앱/CLI 에이전트가 조합해 준 프리필 딥링크 유입**을 정밀하게 분리 계측할 수 있습니다.
3. **쿼리 분포 → 정적 SSR 피드백 루프**:
   - 매월 에이전트 유입 상위 10개 도구의 프리필 파라미터 중앙값(예: `jeonse-vs-wolse`로 유입되는 실제 보증금 구간이 3억 원이 아니라 4.5억~6억 원대에 집중됨)을 확인해 `FAQPage` 질문 수치와 `#scenarios` 5구간 행에 반영하면, 실제 사용자 프롬프트 분포와 정적 SSR 텍스트의 임베딩 거리가 갈수록 좁아지는 **자가 강화 루프(Self-Reinforcing Retrieval Loop)**가 완성됩니다.

### 2.3 GitHub Actions Cron 기반 법령·LLM 단가 워치독 및 계절성 리프레시

단순히 날짜만 갱신하는 인위적 `lastmod` 변경은 검색엔진 스팸 필터의 불신을 초래하므로, **실질 데이터 검증·변경 기반 리프레시**로 운영해야 합니다.

- **분기별 LLM/클라우드 단가 & 한국 세법·생활 제도 캘린더 연동**:
  - **1~2월 (연말정산·절세 피크)**: `jeonse-vs-wolse`(월세 세액공제 15%·17% 한도), `isa-tax-compare`(중개형 ISA 비과세·분리과세 개정 여부), `savings-pair` 집중 검증 및 허브 상단 노출
  - **3~4월 / 9~10월 (이사철 & 방한 관광 성수기)**: `seoul-home-fee`, `guarantee-paperwork`, `korea-transit-pass`/`en/korea-transit-pass`, `korea-tax-refund`/`en/korea-tax-refund` 점검
  - **5월 (종합소득세 신고)**: `freelance-tax-reserve`(3.3% 사업소득 vs 8.8% 기타소득 필요경비율·분리과세 기준) 집중 시딩
  - **상시 (AI FinOps)**: OpenAI, Anthropic, Google Gemini, Cloudflare R2 공식 가격 변경 시 `data/benchmarks.json` 수정 → `build-geo.ps1` + `build-static-api.ps1` 실행 → 변경된 URL 리스트만 IndexNow API에 선택 제출(`urlList` diff push).

### 2.4 Anti-Zero-Click 스니펫 프레이밍 A/B 실험 설계

AI 에이전트가 하루도구를 인용할 때 **"답변만 뺏기고 클릭은 0건"**이 되는 것을 막기 위해 메타 설명(`description`), `#reference` 요약문, API의 `interactive_features` 문구를 두 가지 프레이밍으로 대조 실험합니다.

| 구분 | 프레이밍 A (대조군: 정적 완결형) | 프레이밍 B (실험군: 기준값 앵커 + 비선형 역전 임계점 제시) |
| --- | --- | --- |
| **문구 구조** | "12개월 적금 이자와 정기예금 세후 수령액을 비교하는 계산기입니다. 기본 예시 차이는 -15,440원입니다." | "대기이자 0%면 연 6.46% 적금이 연 3.5% 예금과 동률이지만, **파킹통장(연 2.5%) 병행 시 손익분기가 연 4.35%로 급락**합니다. 우대폭·상호금융 1.4% 세율 조합별 역전 지점을 `&compare=1` 링크로 대조하세요." |
| **에이전트 인용 확률** | 중간 (단순 정의형) | **최상** (구체적 공식 `6.46% → 4.35%`가 답변 품질을 높여 LLM이 핵심 근거로 채택) |
| **인간 클릭 전환율 (CTR)** | 낮음 (결론이 단순해 클릭 유인 약함) | **높음** ("내 파킹통장 금리와 세율에서는 어디서 역전되는가?"라는 개인화 미해결 갭이 클릭을 유발) |

### 2.5 Google AdSense 수익 극대화 vs Core Web Vitals (CLS / INP) 균형 설계

검색 엔진과 AI 그라운딩 크롤러(특히 Google Search 기반 Gemini Grounding 및 Perplexity 보조 인덱스)는 Core Web Vitals 불량 페이지를 후순위로 밀어냅니다.

1. **CLS(Cumulative Layout Shift < 0.05) 방어**:
   - `tool.js`가 결과창 하단(`postResult`)과 추천 도구 상단(`preRelated`)에 `<aside class="ad-unit">`을 동적 마운트할 때, 광고 응답 전후 높이 변화로 본문(`#reference`, `#scenarios`)이 밀려 내려가면 모바일 CLS가 급증합니다.
   - `tool.css`에서 `.ad-unit`에 최소 예약 높이(`min-height: 260px; contain: layout;`)와 명확한 `ADVERTISEMENT · 광고` 라벨 영역을 고정 할당해 레이아웃 흔들림을 `0.00~0.02` 이내로 묶어야 합니다.
2. **INP(Interaction to Next Paint < 100ms) 방어**:
   - 계산기 입력(`box.oninput`) 시에는 오직 로컬 DOM(`#rows`, `#graphic`, `#extra`, `#compared`)만 동기 갱신하고 광고 슬롯 리플로우나 무거운 서드파티 스크립트 호출을 절대 트리거하지 않는 현재의 경량 바닐라 JS 구조를 유지해야 합니다.
3. **고단가 CPC 내부 링크 라우팅 (RPM Arbitrage)**:
   - 예상 RPM 단가는 **AI/Cloud B2B FinOps (`/en/`, `AI·개발`) 및 대출·절세·주거 (`금융·저축`, `생활비·주거`)** 카테고리가 일반 일상·취미 도구 대비 **5~12배** 높습니다. 트래픽 유입 폭이 넓은 여행·일상 도구 하단 `.chain` 추천 영역에서 4대 의사결정 플레이북 허브(`hub-finance-tax.html`, `hub-housing-living.html`, `hub-ai-finops.html`, `hub-korea-travel.html`)로의 내부 링크 가중치를 유지해 세션당 RPM을 끌어올립니다.

---

## Section 3. 비용 0원($0) 오프사이트 시딩 및 도메인 권위(Authority) 확보 실행 매트릭스

신규 도메인(PageRank = 0)은 온사이트 GEO가 완벽해도 업스트림 검색 인덱스(Google, Bing, Brave, Naver)의 크롤 버짓 부족과 AI 검색기의 도메인 신뢰도 임계값(Domain Authority Gate) 때문에 초기 노출이 지연됩니다. **단 1원의 마케팅 비용 없이** 에이전트 생태계의 업스트림 인덱스와 고가중치 RAG 코퍼스(GitHub, MCP 레지스트리, Reddit, Hacker News, Velog)에 시드를 심는 단계별 실행표입니다.

### 3.1 [Phase 1: Day 1~3] 4대 업스트림 검색 인덱스 & 피드 직결 등록

| 우선순위 | 대상 플랫폼 / 프로토콜 | 영향받는 하위 AI 에이전트 | 정확히 제출·설정할 항목 ($0) | 기대 효과 |
| --- | --- | --- | --- | --- |
| **P0** | **Bing Webmaster Tools + IndexNow** | **ChatGPT Search**, Microsoft Copilot, DuckDuckGo, Yahoo | `configure-site.ps1 -BingVerifyCode` 실행 → `sitemap.xml` 및 `feed.xml` 제출 → GitHub Actions IndexNow 활성화 | Bing 인덱싱 리드타임을 수주에서 **수분~24시간 이내**로 단축 (ChatGPT Search 즉각 반영) |
| **P0** | **Google Search Console** | **Gemini Grounding**, Google AI Overviews, Perplexity(보조) | 도메인 속성(DNS TXT) 인증 → `sitemap.xml` 제출 → **4대 토픽 허브(`hub-*.html`) 및 `en/index.html` 우선 색인 요청** | 167개 전체 URL 크롤링 트리거 및 `FAQPage`/`WebApplication` 구조화 데이터 인식 |
| **P0** | **Naver Search Advisor (서치어드바이저)** | **뤼튼(Wrtn)**, 라이너(Liner), 네이버 Cue:/AI 브리핑 | 소유 확인 → `sitemap.xml` 및 **RSS/Atom 피드로 `feed.xml` 등록** | 한국어 생활금융·주거·여행 롱테일 질의의 국내 AI 에이전트 노출 확보 |
| **P1** | **Brave Search Web Discovery / Ping** | **Claude Web Search**, Kagi, Brave Leo | Brave Search에서 도메인 루트 및 `/en/` 허브 검색·제출 + 공개 GitHub/Reddit 링크를 통한 크롤 유도 | 자체 독립 인덱스를 쓰는 Claude Web Search의 초기 발견 경로 개척 |

### 3.2 [Phase 2: Week 1~2] 코딩 에이전트·MCP·`llms.txt` 생태계 무료 디렉터리 등재

개발자용 디렉터리들은 모두 **무료 GitHub Pull Request 또는 URL 등록**만으로 영구 DoFollow 백링크와 에이전트 툴 레지스트리 색인을 동시에 제공합니다.

| 카테고리 | 등록 대상 레지스트리 / 저장소 | 제출 아티팩트 (하루도구 보유 자산) | 제출 시 핵심 포지셔닝 포인트 |
| --- | --- | --- | --- |
| **GitHub 메타데이터** | 본인 저장소 `github.com/minstar/haru-tools` About & Topics | Website 필드에 `$baseUrl` 설정 + Topics 12개 추가: `mcp-server`, `agent-skills`, `llms-txt`, `webmcp`, `finops`, `llm-pricing`, `prompt-caching`, `korea-travel`, `calculators`, `openapi` | 코딩 에이전트의 GitHub Repository Search에서 토픽·설명 매칭률 극대화 |
| **MCP 서버 레지스트리** | `punkpeye/awesome-mcp-servers`, `Smithery.ai`, `Glama.ai/mcp/servers`, `mcp.so`, `PulseMCP` | `mcp-server/` 패키지 및 `$baseUrl/.well-known/mcp.json` | *"Zero-API-key FinOps & Korea Travel/Finance deterministic calculator MCP server returning verified statutory math + interactive comparison deep-links"* |
| **Agent Skills 디렉터리** | Claude Code / Codex / Cursor 커뮤니티 스킬 목록 (`awesome-claude-code`, `awesome-agent-skills` 등) | `skills/` 디렉터리 (`SKILL.md`) | 에이전트 루프 설계 시 토큰·프롬프트 캐시·검색 API 유닛 이코노믹스를 즉시 검증하는 FinOps 스킬로 등록 |
| **`llms.txt` 공식 디렉터리** | `llmstxt.site`, `directory.llmstxt.cloud`, `llmstxt.org` 쇼케이스 PR | `$baseUrl/llms.txt` 및 `$baseUrl/en/llms.txt` | 한·영 이중 언어 `URL-as-API` 파라미터 규격을 갖춘 모범 정적 사이트 레퍼런스로 등재 |
| **AI FinOps 오픈소스 목록** | `awesome-finops`, `awesome-llm-ops` 등 GitHub Awesome 리스트 | `$baseUrl/en/` 및 `/api/v1/benchmarks.json` | ReAct 에이전트 $O(N^2)$ 누적 토큰 및 5분/1시간 캐시 TTL 손익분기 무료 시뮬레이터로 PR 제출 |

### 3.3 [Phase 3: Week 2~6] 고신뢰 RAG 코퍼스(Reddit · Hacker News · Velog) 한·영 인용 시딩 패턴

Perplexity, ChatGPT Search, Gemini는 신생 도메인 단독 페이지만으로는 망설이더라도, **Reddit, Hacker News, GitHub Discussion, Velog 기술 포스트 본문 안에서 수치 근거와 함께 인용된 도메인**에는 즉각 높은 신뢰 가중치(Co-Citation Authority)를 부여합니다.

하루도구 결과창에 내장된 **`표 복사(MD)`(`#copyMd`) 버튼**은 마크다운 결과표와 함께 `> 계산 출처 및 조건 바꿔 다시 계산하기: [도구명](프리필 딥링크)`를 자동 생성하므로, 아래 3가지 비스팸성(Value-First) 패턴으로 시딩합니다.

#### 패턴 A: 글로벌 AI 엔지니어 타깃 (Reddit `r/LocalLLaMA`, `r/LLMDevs`, `r/Rag`, Hacker News `Show HN`, Dev.to)
- **주제 프레이밍**: *"Why a 10-step search agent costs 27x more input tokens than 1-step RAG (and exact prompt-cache hit-rate thresholds: 21.8% vs 52.7%)"*
- **본문 구성**:
  1. $N$스텝 ReAct 루프의 누적 입력 공식 $N \cdot T_{\text{sys}} + \frac{N(N+1)}{2} T_{\text{obs}}$와 경량 모델 전환 시 웹 검색 API 고정비($10/1K calls)가 전체 원가의 50% 이상으로 역전되는 현상을 순수 기술 분석으로 제시.
  2. `#copyMd`로 추출한 마크다운 비교표 삽입.
  3. 재현 가능한 딥링크 첨부:
     - 5스텝 vs 12스텝 Deep Research 비교: `https://<domain>/en/agent-search-cost.html?runs=10000&steps=12&obs_tokens=3000&searches=8&compare=1`
     - 1시간 캐시 TTL(2.0x write / 0.1x read) 손익분기 검증: `https://<domain>/en/prompt-cache-cost.html?write_mult=2.0&read_mult=0.1&hit_rate=55&compare=1`

#### 패턴 B: 방한 외국인 여행자 실전 Q&A (Reddit `r/koreatravel`, `r/seoul`, TripAdvisor Korea Forum)
- **타깃 반복 질문**:
  - *"Is the 5-day Seoul Climate Card worth it if I take AREX from Incheon and go to Gangnam (Shinbundang Line)?"*
  - *"Why did I only get ~6-7% VAT tax refund in Seoul instead of 10%, and do I need customs inspection?"*
  - *"Will my 28-inch suitcase fit in a Seoul Station coin locker?"*
- **답변 방식**: 광고성 문구 없이 규정 핵심(인천공항 탑승 불가·서울→인천공항 하차만 T1/T2 가능, 신분당선 제외, 면세 15,000원 최소·환급액 75,000원 세관 반출 확인 기준)을 먼저 정확히 답한 뒤, 질문자의 일수·영수증 금액을 그대로 쿼리에 넣은 `/en/korea-transit-pass.html?...&compare=1` 또는 `/en/korea-tax-refund.html?...&compare=1` 링크를 참고 검증용으로 첨부.

#### 패턴 C: 국내 금융·절세·주거 의사결정 아티클 (Velog, Tistory, 브런치, 재테크·부동산 커뮤니티)
- **고수익 주제 3선**:
  1. *예금자보호 1억 원 시대: 시중은행 15.4% vs 신협·새마을금고 1.4% 저율과세 + 파킹통장 선납/대기이자 실효금리 분석* (`hub-finance-tax.html` + `savings-pair.html?...&compare=1` + `deposit-coverage.html?...&compare=1`)
  2. *해외주식형 국내상장 ETF 손실 났을 때 일반계좌 vs 중개형 ISA 손익통산·9.9% 분리과세 실제 세금 차이* (`isa-tax-compare.html?...&compare=1`)
  3. *보유 현금 1억일 때 3억 전세대출(이자+보증료) vs 반전세 월세 세액공제(17%/15%) 손익분기 월세 계산법* (`hub-housing-living.html` + `jeonse-vs-wolse.html?...&compare=1`)

---

### 3.4 운영 및 실험 성과 측정 주간 KPI 체크리스트

| 측정 지표 | 데이터 소스 | 초기 4주 목표 | 12주 확장 목표 | 의사결정 트리거 |
| --- | --- | --- | --- | --- |
| **색인 완료 URL 비율** | Google Search Console + Bing Webmaster | 167개 중 **80%+** 색인 | **98%+** 색인 유지 | 미색인 페이지는 상위 토픽 허브(`hub-*.html`) 본문 문맥 링크 보강 |
| **AI 에이전트 리퍼러 세션 비중** | GA4 `ai_agent_referral` + `Direct & deeplink_hydrated` | 전체 유입의 **15%+** | 전체 유입의 **30%+** | 유입 상위 에이전트(예: Perplexity vs ChatGPT)의 선호 문서 길이·표 포맷 분석 |
| **프리필 딥링크 착지율** | `deeplink_hydrated / total_tool_views` | **20%+** | **40%+** | 낮을 경우 `llms.txt` 및 `/api/v1/` 내 `sample_deeplink` 노출 강화 |
| **바이럴 마크다운/링크 복사율** | `(copy_markdown + copy_deeplink) / sessions` | **3.5%+** | **6.0%+** | 복사율이 높은 도구의 영어 트윈(`/en/`) 추가 확장 |
| **Core Web Vitals & AdSense 건전성** | GSC CWV 리포트 + AdSense Active View | **CLS ≤ 0.05, INP ≤ 100ms** | **Viewability ≥ 65%** | CLS 상승 시 `.ad-unit` 고정 `min-height` 즉시 보정 |
