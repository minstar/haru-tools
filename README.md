# 하루도구 (Haru Tools)

[도구 137개 둘러보기](https://minstar.github.io/haru-tools/) · [영문 도구 54개(EN)](https://minstar.github.io/haru-tools/en/) · [원격 MCP 엔드포인트](https://haru-tools-telemetry.minstar-haru.workers.dev/mcp) · [에이전트·방문자 통계 대시보드](https://minstar.github.io/haru-tools/stats.html) · [광고·스폰서 미디어킷](https://minstar.github.io/haru-tools/advertise.html) · [운영 및 개인정보·쿠키 안내](https://minstar.github.io/haru-tools/about.html) · [AI 에이전트 색인(llms.txt)](https://minstar.github.io/haru-tools/llms.txt) · [사이트맵](https://minstar.github.io/haru-tools/sitemap.xml)

2026·2027 AI 인프라 FinOps(MCP 툴 스키마 토큰 비대화 vs 동적 툴 검색·LLM VRAM 셀프호스팅 손익분기·RL 사후학습 GRPO 원가·에이전트 과잉반추 토큰 낭비·음성 Realtime API vs STT·LLM·TTS·추론 Thinking 원가·GPT-4.1·Claude Sonnet 4·Gemini 2.5·DeepSeek·$200 구독 vs API)부터 개인사업자 vs 1인 법인 세금·건보료 손익분기·외국인 근로자 19% 단일세율 손익분기·한국 F-2-7 점수제 거주비자(80점)·연말정산 카드 25% 환급·혼인·출산 증여세 3억 공제·ETF 배당 재투자 복리·주담대 스트레스 DSR 40%·국민연금 조기/연기 손익분기·자동차 취등록세/할부, 2027 청약 안전마진·상급지 갈아타기·은퇴연금·건보료, 금융·저축·연금·대환대출, 주거·취득세, 최저시급·주휴수당·육아휴직·연봉·퇴직금·실업급여, 방한 여행(환전·eSIM·기후동행·면세) 등 13개 주제를 **한국어 137개 + 영문 54개 인터랙티브 시뮬레이터 페이지(총 191종) + 한·영 7대 플레이북 허브(한 4 · 영 3)**로 구성한 정적 웹 프로젝트입니다. 모든 도구는 개인 입력 수치를 서버로 전송하지 않고 브라우저에서 즉시 계산하며, **실시간 범위 슬라이더**, **UTF-8 CSV 내보내기**, **URL 쿼리 파라미터 프리필(Deep-Link)**과 **정적 기준표·초기 결과 프리렌더링(SSR)**을 지원해 사람과 AI 검색 에이전트 모두 정확하게 탐색하고 활용할 수 있습니다.

## GitHub Pages + 커스텀 도메인 + Google AdSense 원클릭 설정 (초기 비용 0원)

커스텀 도메인과 Google AdSense 승인 ID(`ca-pub-...`)가 준비되면 아래 PowerShell 명령 한 줄로 `CNAME`, `ads.txt`, 전체 페이지의 `canonical`/`og:url`/JSON-LD, `sitemap.xml`, `robots.txt`, `llms.txt`, 광고 슬롯 설정이 일괄 갱신됩니다.

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\configure-site.ps1 -Domain "예시도메인.com" -AdSenseClient "ca-pub-0000000000000000"
```

- 광고 클라이언트 ID가 비어 있을 때는 빈 광고 영역이 노출되지 않아 심사 전·초기 운영 시에도 화면이 깔끔하게 유지됩니다.
- 슬롯 단위로 수동 배치하려면 `-PostResultSlot`, `-PreRelatedSlot`, `-DirectoryMidSlot`, `-StatsEndpoint`, `-GaMeasurementId "G-XXXXXXXXXX"` 옵션을 함께 전달하세요.
- 도구나 본문을 수정한 뒤 정적 프리렌더링과 `llms.txt`·`tools.json`·`sitemap.xml`·`openapi.json`·정적 API를 다시 생성하려면 `powershell -ExecutionPolicy Bypass -File .\scripts\build-geo.ps1`을 실행하세요.

## 주제별 의사결정 플레이북 & 영문 시뮬레이터 (7 Bilingual Search Agent GEO Hubs)

- [예적금·대출·절세·법인·ETF·은퇴 플레이북 (26선)](https://minstar.github.io/haru-tools/hub-finance-tax.html)
- [청약·갈아타기·전월세 주거 플레이북 (16선)](https://minstar.github.io/haru-tools/hub-housing-living.html)
- [AI·클라우드 FinOps 원가 플레이북 (13선)](https://minstar.github.io/haru-tools/hub-ai-finops.html)
- [방한·국내 여행 교통·환급 플레이북 (11선)](https://minstar.github.io/haru-tools/hub-korea-travel.html)
- [AI & Cloud FinOps Decision Playbook (EN · 13 Tools)](https://minstar.github.io/haru-tools/en/hub-ai-finops.html)
- [Korea Tax, Corp, Visa, Finance & Housing Playbook (EN · 24 Tools)](https://minstar.github.io/haru-tools/en/hub-korea-tax-finance.html)
- [Korea Inbound Travel Playbook (EN · 14 Tools)](https://minstar.github.io/haru-tools/en/hub-korea-travel.html)
- [English Calculators Hub — AI FinOps, Korea Travel, Payroll & Living (54 Tools)](https://minstar.github.io/haru-tools/en/) · [en/llms.txt](https://minstar.github.io/haru-tools/en/llms.txt)

## AI 에이전트·개발자 연동 생태계 (Zero-Cost Agentic Discovery)

- **무설치 원격 Streamable-HTTP MCP 서버**: [`https://haru-tools-telemetry.minstar-haru.workers.dev/mcp`](https://haru-tools-telemetry.minstar-haru.workers.dev/mcp) (`claude mcp add --transport http haru-tools https://haru-tools-telemetry.minstar-haru.workers.dev/mcp`)
- **llms.txt 색인**: [한국어 llms.txt](https://minstar.github.io/haru-tools/llms.txt) · [상세 llms-full.txt](https://minstar.github.io/haru-tools/llms-full.txt) · [영문 en/llms.txt](https://minstar.github.io/haru-tools/en/llms.txt)
- **정적 JSON API & 실시간 그라운딩 피드 (CORS 기본 허용)**: [api/v1/index.json](https://minstar.github.io/haru-tools/api/v1/index.json) · [api/v1/benchmarks.json](https://minstar.github.io/haru-tools/api/v1/benchmarks.json) · [api/v1/live-market.json](https://minstar.github.io/haru-tools/api/v1/live-market.json) · [api/v1/cheongyak-radar.json](https://minstar.github.io/haru-tools/api/v1/cheongyak-radar.json) · `api/v1/tools/{slug}.json`
- **표준 매니페스트 & 피드**: [.well-known/ai-plugin.json](https://minstar.github.io/haru-tools/.well-known/ai-plugin.json) · [.well-known/mcp.json](https://minstar.github.io/haru-tools/.well-known/mcp.json) · [openapi.json](https://minstar.github.io/haru-tools/openapi.json) · [Atom 피드(feed.xml)](https://minstar.github.io/haru-tools/feed.xml) · [JSON 피드(feed.json)](https://minstar.github.io/haru-tools/feed.json)
- **Agent Skills 직접 설치**: `npx skills add minstar/haru-tools` (`skills/haru-tools`, `skills/llm-finops-calculator`, `skills/korea-travel-calculator`)
- **무의존성 로컬 Stdio MCP 서버**: `node mcp-server/index.mjs` ([mcp-server/README.md](mcp-server/README.md) 및 [SUBMISSION-KIT.md](mcp-server/SUBMISSION-KIT.md))
- **에이전트 유입 분석 플레이북**: [docs/AGENT-ACQUISITION-PLAYBOOK.md](docs/AGENT-ACQUISITION-PLAYBOOK.md)

## 분야별 바로가기 (137편)

### 금융·저축 (26)

- [목돈 나란히 · 같은 목돈으로 예금과 적금 비교](https://minstar.github.io/haru-tools/savings-pair.html)
- [응모 달력 · 은행 행사 참여 일정 점검](https://minstar.github.io/haru-tools/promo-window.html)
- [예금 시간표 · 저축은행 예금 기간별 이자표](https://minstar.github.io/haru-tools/term-interest.html)
- [신협 가는 길 · 신협 두 곳의 방문비와 이자 차이](https://minstar.github.io/haru-tools/coop-visit-cost.html)
- [금고 들르기 · 새마을금고 방문 전 통화 메모](https://minstar.github.io/haru-tools/branch-call-sheet.html)
- [적금 한 칸 · 적금 한 회차의 이자와 만기액](https://minstar.github.io/haru-tools/installment-months.html)
- [이체 출석표 · 자동이체 우대 조건 남은 횟수](https://minstar.github.io/haru-tools/autopay-months.html)
- [해지일 비교표 · 예금 해지일별 이자 차이](https://minstar.github.io/haru-tools/early-exit-dates.html)
- [생활비 달력 · 소득 감소와 예금 만기 사이의 생활비](https://minstar.github.io/haru-tools/income-gap.html)
- [하루 이자표 · 잔액 구간별 하루 이자](https://minstar.github.io/haru-tools/balance-tiers.html)
- [이자 명세서 · 예금 이자에서 빠지는 두 세금](https://minstar.github.io/haru-tools/interest-withholding.html)
- [예금보호 수첩 · 두 계좌의 예금보호 한도 점검](https://minstar.github.io/haru-tools/deposit-coverage.html)
- [다시 맡길 때 · 단기 예금 재예치 금리 분기점](https://minstar.github.io/haru-tools/rollover-threshold.html)
- [중도상환 저울 · 대출 중도상환수수료와 예금 운용 손익분기점](https://minstar.github.io/haru-tools/loan-prepay-break.html)
- [절세계좌 명세서 · 일반계좌와 ISA 손익통산·비과세 세후 비교](https://minstar.github.io/haru-tools/isa-tax-compare.html)
- [해외주식 양도세 저울 · 250만 원 기본공제·연내 손익통산(손절 후 재매수)·22% 절세 계산기](https://minstar.github.io/haru-tools/capital-gains-check.html)
- [연금·IRP 세액공제 명세서 · 연금저축 600만·IRP 900만·ISA 만기전환 16.5% 환급 계산기](https://minstar.github.io/haru-tools/pension-irp-tax.html)
- [대환대출 손익분기표 · 주담대·전세대출 갈아타기 중도상환수수료·인지세 회수 개월 계산기](https://minstar.github.io/haru-tools/loan-refinance-break.html)
- [은퇴 연금·건보료 방패 · 사적연금 1,500만 3.3~5.5%·건보 피부양자 연 2,000만·지역가입자 방어](https://minstar.github.io/haru-tools/retirement-pension-nhis.html)
- [연말정산 카드 25% 환급액 · 신용카드 15%·체크카드 30%·전통시장 40% 황금비율 & IRP 합산 환급](https://minstar.github.io/haru-tools/year-end-tax-refund.html)
- [주담대 상환액·DSR 40% · 원리금균등·원금균등·체증식 총이자 비교 & 스트레스 DSR 3단계 한도](https://minstar.github.io/haru-tools/mortgage-dsr-schedule.html)
- [증여세·혼인 3억 공제 · 혼인·출산 1억 추가공제·양가 3억·10년 합산·세대생략·3% 신고공제 계산기](https://minstar.github.io/haru-tools/gift-tax-marriage.html)
- [국민연금 조기 vs 연기 · 조기수령(-30%) vs 연기수령(+36%) 누적 수령액 손익분기 역전 나이 계산기](https://minstar.github.io/haru-tools/nps-early-delayed.html)
- [ETF 배당 재투자·ISA 복리 · 월배당·지수 ETF 배당 재투자(DRIP) 일반 15.4% vs ISA·연금 과세이연 복리 계산기](https://minstar.github.io/haru-tools/etf-dividend-compound.html)
- [외국인 19% 단일세율 손익분기 · 외국인 근로자 19% 단일세율(20.9%) vs 종합소득 누진세율·사택 비과세·공제 비교 계산기](https://minstar.github.io/haru-tools/expat-flat-tax-breakeven.html)
- [개인사업자 vs 1인 법인 손익분기 · 2026·2027 종소세·지역건보 8.01% vs 법인세 9.9%·대표급여·배당 2,000만 손익분기 계산기](https://minstar.github.io/haru-tools/sole-vs-corp-tax.html)

### 생활비·주거 (16)

- [관리비 두 장 · 아파트 관리비를 같은 면적으로 비교](https://minstar.github.io/haru-tools/apartment-bills.html)
- [월세살이 장부 · 두 집의 입주 자금과 거주비](https://minstar.github.io/haru-tools/rent-cashbook.html)
- [서울 복비 수첩 · 서울 주택 임대차 중개보수 상한](https://minstar.github.io/haru-tools/seoul-home-fee.html)
- [보증 준비 달력 · 전세반환보증 서류 준비 일정](https://minstar.github.io/haru-tools/guarantee-paperwork.html)
- [월세 바꿔보기 · 보증금과 월세의 교환 비율](https://minstar.github.io/haru-tools/rent-exchange.html)
- [에너지 잔액표 · 난방비 바우처 잔액과 고지서](https://minstar.github.io/haru-tools/energy-bill-plan.html)
- [냉방 전력노트 · 에어컨 두 대의 여름 전력 사용량](https://minstar.github.io/haru-tools/cooling-load.html)
- [할인 다음 달 · 통신 요금제 할인 종료 후 지출](https://minstar.github.io/haru-tools/mobile-plan-bill.html)
- [먹을 만큼 · 묶음 상품의 실사용 단가](https://minstar.github.io/haru-tools/pack-cost.html)
- [주유 샛길 · 주유소 우회 거리와 절약액](https://minstar.github.io/haru-tools/fuel-detour.html)
- [이사 영수증함 · 서울 청년 이사비 증빙 정리표](https://minstar.github.io/haru-tools/moving-receipts.html)
- [서울 출근표 · 서울 환승 통근비와 출근일 비교](https://minstar.github.io/haru-tools/seoul-transfer-cost.html)
- [전월세 저울 · 전세대출 이자·보증료와 월세·세액공제 월 실부담 비교](https://minstar.github.io/haru-tools/jeonse-vs-wolse.html)
- [취득세 명세서 · 주택 매매 취득세(6~9억 사선세율)·생애최초 200만 감면·복비 합산기](https://minstar.github.io/haru-tools/home-acquisition-tax.html)
- [청약 안전마진 보드 · 2027 청약 안전마진·DSR 자금한도·신생아특례 통합 보드](https://minstar.github.io/haru-tools/cheongyak-home-board.html)
- [상급지 갈아타기 정산서 · 1주택 갈아타기·일시적 2주택 12억 비과세·장특공 80%·순현금 정산](https://minstar.github.io/haru-tools/home-upgrade-tax.html)

### 겨울·가족여행 (10)

- [아산 온천수첩 · 아산 온천 두 곳 비교](https://minstar.github.io/haru-tools/asan-bath-compare.html)
- [썰매표 두 장 · 한강 눈썰매장 가족 요금](https://minstar.github.io/haru-tools/hangang-sled-family.html)
- [방학 달력 두 칸 · 방학과 축제가 겹치는 날](https://minstar.github.io/haru-tools/festival-overlap.html)
- [쉬어가는 개항장 · 인천 개항장 휴식 계획](https://minstar.github.io/haru-tools/incheon-rest-walk.html)
- [낮잠 사이 박물관 · 어린이박물관 회차 고르기](https://minstar.github.io/haru-tools/child-museum-sessions.html)
- [첫빛 출발표 · 해돋이 출발 시각 역산](https://minstar.github.io/haru-tools/sunrise-departure.html)
- [눈 오는 날의 순서 · 눈 예보와 야외 일정 바꾸기](https://minstar.github.io/haru-tools/snow-plan-swap.html)
- [숲속 세 가족 · 세 가족 휴양림 방 배정](https://minstar.github.io/haru-tools/forest-room-split.html)
- [설악 돌아설 때 · 설악산 두 반환점 비교](https://minstar.github.io/haru-tools/seorak-turnaround.html)
- [마지막 전시실 · 국립중앙박물관 늦은 방문](https://minstar.github.io/haru-tools/museum-last-entry.html)

### 데이트·주말 (9)

- [둘의 표값 · 둘이 쓰는 데이트 예산](https://minstar.github.io/haru-tools/date-budget-two.html)
- [광장에서 한 장 · 야외도서관 만남 시간](https://minstar.github.io/haru-tools/reading-date-window.html)
- [조각 사이로 · 올림픽공원 조각 산책 순서](https://minstar.github.io/haru-tools/olympic-sculpture-route.html)
- [따릉이 나란히 · 따릉이 두 대 찾기](https://minstar.github.io/haru-tools/bike-pair-backup.html)
- [반포 물빛 시계 · 반포 분수 다음 회차](https://minstar.github.io/haru-tools/banpo-fountain-wait.html)
- [석촌호수 반걸음 · 석촌호수 한 바퀴와 짧은 왕복](https://minstar.github.io/haru-tools/seokchon-loop.html)
- [둘이 빚은 값 · 둘이 만드는 공예 체험 비용](https://minstar.github.io/haru-tools/couple-craft-cost.html)
- [별마당 책약속 · 별마당도서관 책 교환 데이트](https://minstar.github.io/haru-tools/coex-book-exchange.html)
- [광장시장 가는 아침 · 광장시장 아침 코스 비교](https://minstar.github.io/haru-tools/stream-market-morning.html)

### 방한여행 (9)

- [서울역 짐 한 칸 · 서울역 캐리어 보관함 비교](https://minstar.github.io/haru-tools/seoul-bag-fit.html)
- [광장시장 한마디 · 광장시장 한영 주문 카드](https://minstar.github.io/haru-tools/gwangjang-order-card.html)
- [인천 환승 시계 · 인천공항 환승 투어 시간표](https://minstar.github.io/haru-tools/incheon-transit-window.html)
- [부산 한 곳 산책 · 부산 시티투어 한 곳 들르기](https://minstar.github.io/haru-tools/busan-loop-return.html)
- [해운대 왕복표 · 해운대 캡슐과 열차 조합](https://minstar.github.io/haru-tools/haeundae-capsule-fare.html)
- [자갈치 한 상 · 자갈치시장 일행별 예상 결제액](https://minstar.github.io/haru-tools/jagalchi-bill-split.html)
- [서울 교통패스 저울 · 서울 기후동행카드 관광권·티머니 손익분기점 (Climate Card vs T-money)](https://minstar.github.io/haru-tools/korea-transit-pass.html)
- [방한 면세 환급표 · 외국인 관광객 부가세 즉시·사후 환급 계산기 (Korea Tax Refund)](https://minstar.github.io/haru-tools/korea-tax-refund.html)
- [방한 환전·데이터 계산기 · 공항 환전·ATM vs 트래블카드·명동 환전소 & eSIM·로밍 총비용 비교](https://minstar.github.io/haru-tools/korea-esim-exchange.html)

### 신앙·일상 (9)

- [복음 한 걸음 · 오늘 복음 한 질문](https://minstar.github.io/haru-tools/gospel-question.html)
- [부활 전후 달력 · 부활 대축일 전후 달력](https://minstar.github.io/haru-tools/easter-dates.html)
- [복음서 책갈피 · 네 복음서 읽기표](https://minstar.github.io/haru-tools/gospel-reading-plan.html)
- [아침 묵상 노트 · 아침 다섯 분 묵상](https://minstar.github.io/haru-tools/quiet-morning.html)
- [성경 말주머니 · 장면으로 익히는 성경 낱말](https://minstar.github.io/haru-tools/bible-word-scenes.html)
- [둘러앉은 시간 · 성경 나눔 발언 시간표](https://minstar.github.io/haru-tools/discussion-turns.html)
- [고요한 마루 · 하루 한 번 불교 성찰](https://minstar.github.io/haru-tools/daily-stillness.html)
- [산사 가는 날 · 템플스테이 출발과 짐 꾸리기](https://minstar.github.io/haru-tools/temple-stay-packing.html)
- [법당 첫걸음 · 처음 가는 절 예절 연습](https://minstar.github.io/haru-tools/temple-etiquette.html)

### 시니어·디지털 (8)

- [글씨 맞춤실 · 안드로이드 글자 크기 연습](https://minstar.github.io/haru-tools/android-text-size.html)
- [보내기 전 한 번 · 가족 사진 공유 연습장](https://minstar.github.io/haru-tools/photo-share-practice.html)
- [한 장씩 스캔 · 아이폰 문서 스캔 길잡이](https://minstar.github.io/haru-tools/iphone-scan-steps.html)
- [서류 준비 노트 · 주민등록 등본·초본 준비표](https://minstar.github.io/haru-tools/resident-copy-checklist.html)
- [퇴근 후 한 강 · 퇴근 후 강의 시간표](https://minstar.github.io/haru-tools/evening-course-load.html)
- [서울 배움길 · 서울 50플러스 수업길 비교](https://minstar.github.io/haru-tools/seoul-class-commute.html)
- [연습 카페 · 무인 주문 연습장](https://minstar.github.io/haru-tools/kiosk-order-practice.html)
- [설명서 찾는 집 · 삼성 가전 모델명 찾기](https://minstar.github.io/haru-tools/appliance-label-guide.html)

### 가족·문화 (8)

- [유물 곁 한 층 · 국립중앙박물관 한 층 산책](https://minstar.github.io/haru-tools/museum-one-floor.html)
- [궁궐 오후 시계 · 경복궁 몇 시까지 갈까](https://minstar.github.io/haru-tools/palace-arrival.html)
- [과천 호기심 노트 · 과학관 체험 전후 질문지](https://minstar.github.io/haru-tools/science-visit-notes.html)
- [가족 공방 장부 · 가족 공방 참가비 계산](https://minstar.github.io/haru-tools/workshop-budget.html)
- [전시가 겹치는 날 · 두 전시를 하루에 보는 날](https://minstar.github.io/haru-tools/exhibition-overlap.html)
- [커튼콜 뒤 약속 · 공연 후 약속 시각](https://minstar.github.io/haru-tools/curtain-time.html)
- [손끝 국악 탐정 · 손동작으로 찾는 국악기](https://minstar.github.io/haru-tools/gugak-instruments.html)
- [주말 홈경기 수첩 · 가족 야구장 주말 달력](https://minstar.github.io/haru-tools/weekend-ballpark.html)

### 계절·쇼핑 (6)

- [무릎선 · 롱패딩과 무릎 사이](https://minstar.github.io/haru-tools/coat-length.html)
- [숏패딩 핏 · 숏패딩 품 비교](https://minstar.github.io/haru-tools/jacket-fit.html)
- [재킷 한 벌 · 재킷 한 번 입는 비용](https://minstar.github.io/haru-tools/care-per-wear.html)
- [가방 속 패딩 · 경량패딩 휴대 비교](https://minstar.github.io/haru-tools/packable.html)
- [직구 반품표 · 해외 구매와 반품 비용](https://minstar.github.io/haru-tools/return-cost.html)
- [바짓단 수첩 · 겨울 바지 실측 수첩](https://minstar.github.io/haru-tools/winter-pants.html)

### 일·학습 (14)

- [시험과 지원 사이 · 자격시험과 지원 마감](https://minstar.github.io/haru-tools/exam-dates.html)
- [저녁 수업길 · 퇴근 후 수업 도착표](https://minstar.github.io/haru-tools/after-work.html)
- [공고 세 장 · 채용 공고 세 장의 공통점](https://minstar.github.io/haru-tools/skills.html)
- [출근의 값 · 통근을 포함한 일자리 비교](https://minstar.github.io/haru-tools/work-net.html)
- [자막과 배속 · 내게 맞는 온라인 강의](https://minstar.github.io/haru-tools/course-speed.html)
- [완강 달력 · 완강까지 필요한 진도](https://minstar.github.io/haru-tools/study-pace.html)
- [원천징수 보관함 · 3.3% 사업소득과 8.8% 기타소득 실수령·세금 예비비](https://minstar.github.io/haru-tools/freelance-tax-reserve.html)
- [연봉 실수령 명세서 · 4대보험·간이세액·비과세 식대 월 실수령액 계산기](https://minstar.github.io/haru-tools/salary-net-pay.html)
- [퇴직금 정산서 · 3개월 평균임금·상여금·통상임금 하한 반영 퇴직금 계산기](https://minstar.github.io/haru-tools/severance-pay.html)
- [구직급여 달력 · 실업급여 1일 상·하한액과 연령·가입기간별 총수령액](https://minstar.github.io/haru-tools/unemployment-benefit.html)
- [연차수당 수첩 · 근속연수별 발생 연차와 통상임금 기준 미사용 연차수당](https://minstar.github.io/haru-tools/annual-leave-pay.html)
- [최저시급·주휴수당 명세서 · 2026·2027 최저시급(10,320원)·주 15시간 주휴수당·월 209시간·4대보험 vs 3.3% 실수령](https://minstar.github.io/haru-tools/minimum-wage-juhyu.html)
- [육아휴직급여·6+6 맞돌봄 계산기 · 월 250만 상한·사후지급금 폐지(100% 즉시지급)·6+6 최대 450만·부모급여 합산](https://minstar.github.io/haru-tools/parental-leave-pay.html)
- [F-2-7 점수제 거주비자 계산기 · 나이·학력·연소득(GNI)·TOPIK·KIIP 가점 80점 합격선 & 체류기간 판정기](https://minstar.github.io/haru-tools/korea-f27-visa-points.html)

### AI·개발 (13)

- [일곱 모델 견적서 · GPT-4.1·Claude Sonnet 4·Gemini 2.5·DeepSeek API 요금 계산기](https://minstar.github.io/haru-tools/llm-budget.html)
- [검색 문서 작업실 · 문서 임베딩 견적](https://minstar.github.io/haru-tools/embed-cost.html)
- [GPU 대여 시계 · GPU 대여 가능 시간](https://minstar.github.io/haru-tools/gpu-hours.html)
- [저장소 청구서 · R2 표준 저장 요금 분해](https://minstar.github.io/haru-tools/r2-cost.html)
- [평가 예산표 · 벤치마크 반복 예산](https://minstar.github.io/haru-tools/eval-budget.html)
- [캐시 손익분기표 · LLM 프롬프트 캐싱·배치 할인 손익분기점](https://minstar.github.io/haru-tools/prompt-cache-cost.html)
- [에이전트 토큰 장부 · 멀티스텝 검색 에이전트 누적 토큰·검색 API 원가](https://minstar.github.io/haru-tools/agent-search-cost.html)
- [구독 대 API 손익분기표 · AI 코딩·검색 에이전트 월 정액($20·$200) vs API 종량제(BYOK) 비교기](https://minstar.github.io/haru-tools/ai-plan-vs-api.html)
- [AI 음성 Realtime·추론 원가 · 음성 Realtime API vs STT·LLM·TTS & 숨은 추론 Thinking 토큰 원가 계산기](https://minstar.github.io/haru-tools/voice-reasoning-cost.html)
- [LLM VRAM·셀프호스팅 손익분기 · 오픈웨이트 MoE 가중치·KV캐시 VRAM 산정 & H100/B200 셀프호스팅 vs API 손익분기](https://minstar.github.io/haru-tools/vram-selfhost-breakeven.html)
- [RL 사후학습·GRPO GPU 원가 · 그룹 롤아웃·툴 대기 유휴시간·Replay 재사용·LoRA/Full FT H100 클러스터 원가](https://minstar.github.io/haru-tools/rl-posttraining-cost.html)
- [에이전트 과잉반추 토큰 낭비 · 정답 확정 후 추가 반추 턴·중복 검색 API 월간 토큰 누수 및 조기종료 절감액](https://minstar.github.io/haru-tools/agent-overreflection-waste.html)
- [MCP 스키마 토큰·동적 검색 원가 · 다중 MCP 툴 JSON 스키마 컨텍스트 비대화 vs 동적 툴 검색(defer_loading) 월간 절감액 계산기](https://minstar.github.io/haru-tools/mcp-context-bloat-cost.html)

### 이동·교통 (5)

- [자동차 취등록세·할부 · 신차·중고차 취득세 7%·전기차/다자녀 감면·공채 할인·할부 월 납입금 계산기](https://minstar.github.io/haru-tools/car-tax-installment.html)
- [같이 탄 길 · 왕복 주유비와 정산](https://minstar.github.io/haru-tools/drive-share.html)
- [역과 역 사이 · 기차 여행의 자유 시간](https://minstar.github.io/haru-tools/rail-day.html)
- [공항 가는 길 · 공항 가는 세 가지 비용](https://minstar.github.io/haru-tools/airport-fares.html)
- [예약 마감 수첩 · 여행 취소 마감 시계](https://minstar.github.io/haru-tools/cancel-clock.html)

### 취미·야외 (4)

- [야구 순위 수첩 · 반 게임 차 읽는 법](https://minstar.github.io/haru-tools/baseball-gap.html)
- [두 무대 사이 · 두 공연 사이 이동표](https://minstar.github.io/haru-tools/festival-stages.html)
- [산길 출발 수첩 · 산행 공지 확인 수첩](https://minstar.github.io/haru-tools/park-check.html)
- [유모차와 트렁크 · 유모차가 트렁크에 들어갈까](https://minstar.github.io/haru-tools/stroller-box.html)

## 오류 제보

계산식이나 참고 기준에 정정이 필요하면 공개 이슈에 도구 이름과 조건을 남겨 주세요. 개인 식별 정보나 실제 계좌 내역은 제외해 주세요.
