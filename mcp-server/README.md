# Haru Tools MCP Server (`haru-tools-mcp`)

Live **Remote Streamable-HTTP MCP** (`https://haru-tools-telemetry.minstar-haru.workers.dev/mcp`) and zero-dependency local **stdio MCP** server for **[Haru Tools (하루도구)](https://minstar.github.io/haru-tools/)** — giving Claude Desktop, Claude Code, Cursor, Windsurf, Cline, and Antigravity direct access to **187 interactive calculators (135 Korean + 52 English) + 7 bilingual Playbook Hubs (4 KO + 3 EN)**, **verified December 2026 statutory & FinOps benchmarks**, and **validated pre-filled URL-as-API deep-links (`?param=value&compare=1#tool`)**.

## Why Remote HTTP + Zero-Dependency Stdio?

- **Zero-Install Remote Streamable-HTTP (`https://haru-tools-telemetry.minstar-haru.workers.dev/mcp`)**: Connect any MCP-compatible client over HTTPS immediately—no repo clone, no Node.js setup, and zero API key required.
- **Pure Node.js Local Stdio (`index.mjs`)**: Uses only built-in `node:fs`, `node:path`, `node:readline`, and `node:url` (`Node.js >= 18`) with zero `npm install` dependencies.
- **Interactive Deep-Link Handoff**: Every tool output equips AI assistants to give users a clickable, pre-filled interactive calculator link with `&compare=1` pinned baseline deltas, visual charts, Markdown report copy buttons, and bilingual Korean Hangul vendor show-cards.

---

## 1A. Zero-Install Remote Streamable-HTTP MCP (Recommended)

Connect directly to the live Cloudflare Workers Streamable-HTTP MCP endpoint:

- **Endpoint URL**: `https://haru-tools-telemetry.minstar-haru.workers.dev/mcp`
- **Transport**: `streamable-http` (MCP JSON-RPC 2.0, protocol versions `2025-03-26` & `2024-11-05`)
- **Authentication**: None (read-only public endpoint)

### Claude Code CLI (1-Command Remote Connect)

```bash
claude mcp add --transport http haru-tools https://haru-tools-telemetry.minstar-haru.workers.dev/mcp
```

### Cursor (`.cursor/mcp.json`) / Windsurf / Antigravity / MCP Clients

```json
{
  "mcpServers": {
    "haru-tools": {
      "type": "streamable-http",
      "url": "https://haru-tools-telemetry.minstar-haru.workers.dev/mcp"
    }
  }
}
```

### Quick Discovery Check (`GET /mcp`)

```bash
curl -s https://haru-tools-telemetry.minstar-haru.workers.dev/mcp
```

---

## 1B. Local Stdio Configuration (`mcpServers`)

### Claude Desktop (`claude_desktop_config.json`)

- **macOS**: `~/Library/Application Support/Claude/claude_desktop_config.json`
- **Windows**: `%APPDATA%\Claude\claude_desktop_config.json`

```json
{
  "mcpServers": {
    "haru-tools": {
      "command": "node",
      "args": ["/ABSOLUTE/PATH/TO/haru-tools/mcp-server/index.mjs"]
    }
  }
}
```

*(On Windows, use forward slashes or escaped backslashes, e.g. `"C:/Users/you/haru-tools/mcp-server/index.mjs"`.)*

### Cursor (`.cursor/mcp.json`) / Windsurf / Antigravity (`mcp_config.json`)

```json
{
  "mcpServers": {
    "haru-tools": {
      "command": "node",
      "args": ["./mcp-server/index.mjs"],
      "env": {
        "HARU_BASE_URL": "https://minstar.github.io/haru-tools"
      }
    }
  }
}
```

### Claude Code CLI

```bash
claude mcp add haru-tools -- node /ABSOLUTE/PATH/TO/haru-tools/mcp-server/index.mjs
```

### Standalone Remote Fallback Mode

If `index.mjs` is executed outside a full repository checkout (where `../tools.json` and `../data/benchmarks.json` are not on local disk), it automatically fetches the live catalog and verified benchmarks over HTTPS from `HARU_BASE_URL` (defaulting to `https://minstar.github.io/haru-tools`).

---

## 2. Companion Agent Skills (`skills/*/SKILL.md`)

Coding and personal agents supporting the **Agent Skills** specification (`skills.sh`, Claude Code, Codex, Cursor, Windsurf, Cline, Antigravity) can also install the repository's 3 zero-config skills directly:

```bash
# Install all 3 skills from GitHub
npx skills add minstar/haru-tools

# Or install a single domain skill
npx skills add minstar/haru-tools --skill haru-tools
npx skills add minstar/haru-tools --skill llm-finops-calculator
npx skills add minstar/haru-tools --skill korea-travel-calculator
```

---

## 3. Exposed MCP Tools

### 1) `search_calculators`
Searches all **187 interactive calculators** (**135 Korean** + **52 English** `/en/*`) + **7 bilingual Playbook Hubs** by keyword, domain/topic alias (`"ai"`, `"finops"`, `"korea-travel"`, `"finance"`, `"housing"`, `"tax"`, `"work"`), and language (`"en"`, `"ko"`, `"all"`).
- **Returns**: Matching `slug`, `lang`, `title`, `category`, `urlTemplate`, `sampleDeepLink`, `interactive_url_with_anchor`, `citation_cta_markdown`, `defaultResults`, and full parameter definitions (`param`, `type`, `default`, `unit`, `options`).

### 2) `build_prefilled_deeplink` *(Remote HTTP: `build_prefilled_calculator_link` + `get_calculator_schema`)*
Validates parameter names, numeric ranges, and `select` option codes against `tools.json` and constructs a ready-to-click Markdown deep-link (`?param=value&compare=1#tool`).
- **Inputs**:
  - `slug` *(required)*: e.g., `"vram-selfhost-breakeven"`, `"rl-posttraining-cost"`, `"agent-overreflection-waste"`, `"expat-flat-tax-breakeven"`, `"korea-f27-visa-points"`, `"voice-reasoning-cost"`, `"etf-dividend-compound"`, `"year-end-tax-refund"`, `"gift-tax-marriage"`, `"mortgage-dsr-schedule"`, `"nps-early-delayed"`, `"car-tax-installment"`, `"prompt-cache-cost"`, `"agent-search-cost"`, `"korea-transit-pass"`, `"korea-tax-refund"`, `"isa-tax-compare"`, `"seoul-home-fee"`, `"jeonse-vs-wolse"`
  - `lang`: `"en"` or `"ko"` (automatically falls back to `"ko"` with a notice if a calculator is Korean-only)
  - `params`: key-value object of user inputs (e.g., `{"pass_days": 5, "rides_per_day": 5, "arex_dir": 2}`)
  - `compare`: `true` *(default)* — appends `&compare=1` to pin the baseline snapshot on page load
- **Returns**: Ready-to-paste Markdown link, raw URL, applied vs. default parameter table, baseline result preview, and validation diagnostics.

### 3) `get_verified_benchmarks`
Returns verified **December 2026** statutory and pricing ground-truth thresholds from `data/benchmarks.json`, paired with anti-hallucination rules and direct interactive calculator URLs:
- `finance`: **100,000,000 KRW (1억 원)** Korean deposit protection cap (effective 2025-09-01), 15.4% vs. 1.4% mutual finance interest tax, ISA 2M/4M tax-free + **9.9%** separate tax & loss-offsetting.
- `housing`: Seoul residential lease brokerage caps (including the `< 50M KRW` `× 70` vs. `× 100` monthly rent conversion rule and 200k/300k hard caps) & 17%/15% monthly rent tax credit (10M KRW annual limit).
- `aiFinOps`: Anthropic 5m (`1.25×` write / `0.10×` read) & 1h (`2.0×` write / `0.10×` read) vs. OpenAI (`1.0×` / `0.50×`) prompt caching multipliers, `0.5×` Batch API discount, quadratic $O(N^2)$ agent loop token scaling, and Cloudflare R2 pricing.
- `koreaTravel`: Seoul Climate Card Tourist Pass (`1d=5,000` to `7d=20,000 KRW` + `3,000 KRW` card) & AREX inbound vs. outbound rule, plus Korea Tourist VAT Refund (`15,000 KRW` min receipt, `< 1M` single / `5M` trip Instant Refund cap, `75,000 KRW` Airport Customs inspection threshold).

---

## 4. Exposed MCP Resources

| Resource URI | MIME Type | Description |
| :--- | :--- | :--- |
| `haru://benchmarks/2026` | `application/json` | Raw verified December 2026 benchmarks (`data/benchmarks.json`) |
| `haru://catalog/summary` | `application/json` | Compact catalog of Korean & English calculators and categories |
| `haru://llms/en` | `text/plain` | English LLM index (`en/llms.txt`) |
| `haru://llms/ko` | `text/plain` | Korean 135-tool LLM index (`llms.txt`) |

---

## 5. Directory & Registry Submission Kit

See [`SUBMISSION-KIT.md`](./SUBMISSION-KIT.md) (regenerated anytime via `powershell -ExecutionPolicy Bypass -File .\scripts\setup-launch-kit.ps1`) for automated Official MCP Registry (`registry.modelcontextprotocol.io` via GitHub OIDC), `glama.ai`, `mcpservers.org` (free tier), `awesome-mcp-servers`, `skills.sh`, `directory.llmstxt.cloud`, GitHub repository topics, and IndexNow / Search Console verification checklists.
