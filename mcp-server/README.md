# Haru Tools MCP Server (`haru-tools-mcp`)

Zero-dependency **Model Context Protocol (MCP)** stdio server for **[Haru Tools (하루도구)](https://minstar.github.io/haru-tools/)** — giving Claude Desktop, Claude Code, Cursor, Windsurf, Cline, and Antigravity direct access to **108 Korean + English interactive calculators**, **verified December 2026 statutory & FinOps benchmarks**, and **validated pre-filled URL-as-API deep-links (`?param=value&compare=1`)**.

## Why Zero-Dependency?

- **Pure Node.js ES Module (`index.mjs`)**: Uses only built-in `node:fs`, `node:path`, `node:readline`, and `node:url` (`Node.js >= 18`).
- **No `npm install` Required**: Clone the repository (or download `index.mjs` standalone with `HARU_BASE_URL`) and run `node mcp-server/index.mjs` immediately—zero supply-chain bloat or native build steps.
- **Interactive Deep-Link Handoff**: Every tool output equips AI assistants to give users a clickable, pre-filled interactive calculator link with `&compare=1` pinned baseline deltas, visual charts, Markdown report copy buttons, and bilingual Korean Hangul vendor show-cards.

---

## 1. Quick Configuration (`mcpServers`)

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
Searches all Korean (`108`) and English (`/en/*`) interactive calculators by keyword, domain/topic alias (`"ai"`, `"finops"`, `"korea-travel"`, `"finance"`, `"housing"`, `"tax"`, `"work"`), and language (`"en"`, `"ko"`, `"all"`).
- **Returns**: Matching `slug`, `lang`, `title`, `category`, `urlTemplate`, `sampleDeepLink`, `defaultResults`, and full parameter definitions (`param`, `type`, `default`, `unit`, `options`).

### 2) `build_prefilled_deeplink`
Validates parameter names, numeric ranges, and `select` option codes against `tools.json` and constructs a ready-to-click Markdown deep-link (`?param=value&compare=1`).
- **Inputs**:
  - `slug` *(required)*: e.g., `"prompt-cache-cost"`, `"agent-search-cost"`, `"korea-transit-pass"`, `"korea-tax-refund"`, `"isa-tax-compare"`, `"seoul-home-fee"`, `"jeonse-vs-wolse"`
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
| `haru://llms/ko` | `text/plain` | Korean 108-tool LLM index (`llms.txt`) |

---

## 5. Directory & Registry Submission Kit

See [`SUBMISSION-KIT.md`](./SUBMISSION-KIT.md) (regenerated anytime via `powershell -ExecutionPolicy Bypass -File .\scripts\setup-launch-kit.ps1`) for copy-paste listing payloads for `mcp.so`, `smithery.ai`, `glama.ai`, `awesome-mcp-servers`, `skills.sh`, `llmstxt.site`, GitHub repository topics, and IndexNow / Search Console verification checklists.
