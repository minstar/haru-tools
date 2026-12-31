#!/usr/bin/env node
/**
 * Haru Tools (하루도구) — Zero-Dependency Stdio MCP Server
 *
 * Implements Model Context Protocol (MCP) JSON-RPC 2.0 over stdio using ONLY
 * built-in Node.js modules (node:fs, node:path, node:readline, node:url).
 *
 * Data sources:
 *   - ../tools.json          (148 KO + 65 EN = 213 interactive calculator schemas + 7 bilingual Playbook Hubs + 20 Master Lookup Tables)
 *   - ../data/benchmarks.json (Verified 2027-01-01 statutory & FinOps benchmarks)
 *   - ../site.config.json    (Base URL & custom domain resolution)
 *   - Remote HTTPS fallback via HARU_BASE_URL or site.config.json baseUrl
 */

import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline';
import { fileURLToPath } from 'node:url';

const SERVER_NAME = 'haru-tools-mcp';
const SERVER_VERSION = '2.3.0';
const DEFAULT_BASE_URL = 'https://minstar.github.io/haru-tools';
const SUPPORTED_PROTOCOLS = ['2024-11-05', '2025-03-26', '2025-06-18'];

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');

function stripBom(text) {
  return typeof text === 'string' ? text.replace(/^\uFEFF/, '') : '';
}

function unescapeHtml(text) {
  if (!text) return '';
  return String(text)
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

function encodeQuery(pairs) {
  return pairs
    .filter(([k, v]) => k && v !== undefined && v !== null && v !== '')
    .map(([k, v]) => encodeURIComponent(String(k)) + '=' + encodeURIComponent(String(v)))
    .join('&');
}

function resolveBaseUrl() {
  const envUrl = (process.env.HARU_BASE_URL || '').trim();
  if (envUrl) return envUrl.replace(/\/+$/, '');
  const cfgPath = path.join(REPO_ROOT, 'site.config.json');
  try {
    if (fs.existsSync(cfgPath)) {
      const cfg = JSON.parse(stripBom(fs.readFileSync(cfgPath, 'utf8')));
      if (cfg.customDomain && String(cfg.customDomain).trim()) {
        const dom = String(cfg.customDomain).trim().replace(/^https?:\/\//, '').replace(/\/+$/, '');
        return 'https://' + dom;
      }
      if (cfg.baseUrl && String(cfg.baseUrl).trim()) {
        return String(cfg.baseUrl).trim().replace(/\/+$/, '');
      }
    }
  } catch (_err) {
    // Fall through to DEFAULT_BASE_URL
  }
  return DEFAULT_BASE_URL;
}

let cachedCatalog = null;
let cachedCatalogMtime = -1;
let cachedBenchmarks = null;
let cachedBenchmarksMtime = -1;

function buildToolUrl(baseUrl, slug, lang) {
  return lang === 'en'
    ? `${baseUrl}/en/${slug}.html`
    : `${baseUrl}/${slug}.html`;
}

function normalizeCatalog(raw, baseUrl) {
  const koRaw = Array.isArray(raw.tools) ? raw.tools : [];
  const enRaw = Array.isArray(raw.englishTools) ? raw.englishTools : [];

  const koTools = koRaw.map((t) => Object.assign({}, t, {
    lang: 'ko',
    url: buildToolUrl(baseUrl, t.slug, 'ko')
  }));

  const enMap = new Map();
  for (const t of enRaw) {
    enMap.set(t.slug, Object.assign({}, t, {
      lang: 'en',
      url: buildToolUrl(baseUrl, t.slug, 'en')
    }));
  }

  // Auto-discover any newly generated ../en/<slug>.html pages not yet indexed in tools.json
  const enDir = path.join(REPO_ROOT, 'en');
  try {
    if (fs.existsSync(enDir)) {
      const files = fs.readdirSync(enDir);
      for (const file of files) {
        if (!file.endsWith('.html') || file === 'index.html' || file === 'widgets.html' || file.startsWith('hub-') || file.startsWith('table-')) continue;
        const slug = file.slice(0, -5);
        if (!enMap.has(slug)) {
          const twin = koTools.find((k) => k.slug === slug);
          if (twin) {
            enMap.set(slug, Object.assign({}, twin, {
              lang: 'en',
              url: buildToolUrl(baseUrl, slug, 'en'),
              hasEnglishTwin: true
            }));
          }
        }
      }
    }
  } catch (_err) {
    // Ignore filesystem scan failure in restricted/remote environments
  }

  const enTools = Array.from(enMap.values());
  const enSlugs = new Set(enTools.map((t) => t.slug));
  for (const kt of koTools) {
    if (enSlugs.has(kt.slug)) kt.hasEnglishTwin = true;
  }

  return {
    verifiedAt: raw.verifiedAt || '2026-12-31',
    site: raw.site || '하루도구 (Haru Tools)',
    baseUrl,
    koTools,
    enTools,
    allTools: [...enTools, ...koTools],
    topicHubs: Array.isArray(raw.topicHubs) ? raw.topicHubs : [],
    masterTables: Array.isArray(raw.masterTables) ? raw.masterTables : []
  };
}

async function loadCatalog() {
  const baseUrl = resolveBaseUrl();
  const localPath = path.join(REPO_ROOT, 'tools.json');
  try {
    if (fs.existsSync(localPath)) {
      const stat = fs.statSync(localPath);
      if (cachedCatalog && cachedCatalogMtime === stat.mtimeMs && cachedCatalog.baseUrl === baseUrl) {
        return cachedCatalog;
      }
      const raw = JSON.parse(stripBom(fs.readFileSync(localPath, 'utf8')));
      cachedCatalog = normalizeCatalog(raw, baseUrl);
      cachedCatalogMtime = stat.mtimeMs;
      return cachedCatalog;
    }
  } catch (err) {
    process.stderr.write(`[${SERVER_NAME}] Local tools.json read warning: ${err.message}\n`);
  }

  if (cachedCatalog && cachedCatalog.baseUrl === baseUrl) return cachedCatalog;

  const res = await fetch(`${baseUrl}/tools.json`);
  if (!res.ok) {
    throw new Error(`Unable to load tools.json locally or from ${baseUrl}/tools.json (HTTP ${res.status})`);
  }
  const raw = JSON.parse(stripBom(await res.text()));
  cachedCatalog = normalizeCatalog(raw, baseUrl);
  cachedCatalogMtime = 0;
  return cachedCatalog;
}

async function loadBenchmarks() {
  const baseUrl = resolveBaseUrl();
  const localPath = path.join(REPO_ROOT, 'data', 'benchmarks.json');
  try {
    if (fs.existsSync(localPath)) {
      const stat = fs.statSync(localPath);
      if (cachedBenchmarks && cachedBenchmarksMtime === stat.mtimeMs) {
        return cachedBenchmarks;
      }
      cachedBenchmarks = JSON.parse(stripBom(fs.readFileSync(localPath, 'utf8')));
      cachedBenchmarksMtime = stat.mtimeMs;
      return cachedBenchmarks;
    }
  } catch (err) {
    process.stderr.write(`[${SERVER_NAME}] Local benchmarks.json read warning: ${err.message}\n`);
  }

  if (cachedBenchmarks) return cachedBenchmarks;

  const res = await fetch(`${baseUrl}/data/benchmarks.json`);
  if (!res.ok) {
    throw new Error(`Unable to load data/benchmarks.json locally or from ${baseUrl}/data/benchmarks.json (HTTP ${res.status})`);
  }
  cachedBenchmarks = JSON.parse(stripBom(await res.text()));
  cachedBenchmarksMtime = 0;
  return cachedBenchmarks;
}

async function loadTextAsset(relPath) {
  const baseUrl = resolveBaseUrl();
  const localPath = path.join(REPO_ROOT, ...relPath.split('/'));
  if (fs.existsSync(localPath)) {
    return stripBom(fs.readFileSync(localPath, 'utf8'));
  }
  const res = await fetch(`${baseUrl}/${relPath}`);
  if (!res.ok) {
    throw new Error(`Unable to read ${relPath} locally or from ${baseUrl}/${relPath} (HTTP ${res.status})`);
  }
  return stripBom(await res.text());
}

const TOPIC_ALIASES = {
  ai: ['AI·개발'],
  finops: ['AI·개발'],
  llm: ['AI·개발'],
  cloud: ['AI·개발'],
  dev: ['AI·개발'],
  travel: ['방한여행', '겨울·가족여행', '이동·교통'],
  'korea-travel': ['방한여행'],
  korea: ['방한여행'],
  inbound: ['방한여행'],
  seoul: ['방한여행', '생활비·주거'],
  busan: ['방한여행'],
  incheon: ['방한여행', '이동·교통'],
  finance: ['금융·저축'],
  savings: ['금융·저축'],
  deposit: ['금융·저축'],
  banking: ['금융·저축'],
  loan: ['금융·저축', '생활비·주거'],
  isa: ['금융·저축'],
  tax: ['금융·저축', '생활비·주거', '방한여행', '일·학습'],
  housing: ['생활비·주거'],
  rent: ['생활비·주거'],
  lease: ['생활비·주거'],
  jeonse: ['생활비·주거'],
  wolse: ['생활비·주거'],
  living: ['생활비·주거'],
  work: ['일·학습'],
  freelance: ['일·학습'],
  study: ['일·학습'],
  family: ['가족·문화', '겨울·가족여행'],
  senior: ['시니어·디지털'],
  shopping: ['계절·쇼핑'],
  date: ['데이트·주말']
};

const SLUG_ENGLISH_HINTS = {
  'dual-income-tax-optimizer': 'korea 2026 2027 dual income couple year end tax optimizer 8 combo brute force card 25% threshold medical 3% threshold child credit 250k 550k 950k marriage credit 1m hometax married split',
  'njob-side-hustle-nhis-tax': 'korea 2027 day job side hustle njob extra nhis health insurance 20m krw threshold 8.1894% freelancer 2.2% 3.3% 8.8% withholding may comprehensive income tax reserve dividend',
  'multimodal-ocr-router-cost': '2027 multimodal vision ocr router cost calculator pdf receipt openai 512px tile claude width height 750 gemini 768px tile 258 tokens flash sonnet 4 cascade 1024px resize 50% batch textract finops',
  'mcp-context-bloat-cost': 'mcp tool schema context bloat defer_loading dynamic tool search model context protocol top k json schema token tax prompt caching github playwright jira slack finops',
  'sole-vs-corp-tax': 'korea 2026 2027 sole proprietorship freelancer vs 1-person corporation corporate tax 9.9% comprehensive income tax nhis 8.19% ceo salary dividend 20m cliff cpa fee retained earnings break even',
  'vram-selfhost-breakeven': 'llm vram calculator gpu self hosting vs api break even h100 b200 a100 l40s fp8 int4 awq gguf kv cache context length concurrent sequences moe deepseek qwen llama open weights finops',
  'rl-posttraining-cost': 'rl post training cost calculator grpo rlvr ppo dpo group rollouts tool wait idle latency replay buffer reuse lora qlora full fine tuning h100 cluster gpu budget finops',
  'agent-overreflection-waste': 'ai agent over reflection waste calculator overthinking extra reasoning turns redundant web search api calls early stopping token savings finops',
  'expat-flat-tax-breakeven': 'korea 2026 2027 expat 19% flat tax vs progressive income tax break even foreign worker 20.9% local surtax 20 year rule company housing benefit non taxable meal dependents irp deduction',
  'korea-f27-visa-points': 'korea 2026 2027 f-2-7 visa points calculator points based resident visa 80 points threshold age degree annual income gni topik korean level kiip bonus penalty stay duration 1 to 5 years expat immigration',
  'voice-reasoning-cost': 'ai realtime voice api reasoning model cost o3 o4-mini claude extended thinking gpt-4o realtime audio token per minute tts stt live api finops',
  'etf-dividend-compound': 'korea 2026 2027 etf dividend drip compound growth calculator isa 9.9% pension irp 15.4% regular brokerage schd jepi s&p500 nasdaq100 monthly dividend tax drag',
  'year-end-tax-refund': 'korea 2026 2027 year end tax refund credit card 15% debit card cash receipt 30% 25% salary threshold traditional market transit 40% golden ratio hometax irp',
  'mortgage-dsr-schedule': 'korea 2026 2027 mortgage payment calculator equal pi equal principal graduated payment stress dsr 40% borrowing limit monthly repayment total interest',
  'gift-tax-marriage': 'korea 2026 2027 gift tax calculator marriage childbirth deduction 100m 150m 300m krw couple parent child 50m minor 20m spouse 600m 10 year aggregation generation skipping 30% 3% self filing',
  'nps-early-delayed': 'korea 2026 2027 national pension nps early -30% 6% reduction vs delayed +36% 7.2% bonus break even crossover age cumulative payout nhis dependent 20m cliff',
  'car-tax-installment': 'korea 2026 2027 car acquisition tax 7% compact 4% ev hybrid 1.4m relief multi child 50% 100% municipal bond discount auto loan monthly installment',
  'cheongyak-home-board': 'korea 2027 apartment subscription cheongyak schedule stress dsr 3 newborn special mortgage gajeom 84 safety margin 30s 40s home buying',
  'home-upgrade-tax': 'korea 1-home upgrade temporary 2-home 3-year 1.2b tax free 80% long term capital gains acquisition tax net cash calculator',
  'retirement-pension-nhis': 'korea retirement private pension 15m krw separate tax nhis health insurance dependent 20m cliff calculator 50s 60s',
  'pension-irp-tax': 'korea pension savings irp year end tax credit 6m 9m 12m isa rollover 16.5% 13.2% refund clawback',
  'loan-refinance-break': 'korea mortgage jeonse loan refinancing break even prepayment penalty 1095 days stamp tax injise',
  'ai-plan-vs-api': 'ai flat subscription $20 $100 $200 claude max chatgpt pro cursor vs byok api prompt cache break even',
  'korea-esim-exchange': 'south korea currency exchange incheon airport spread vs myeongdong wowpass wise global atm fee esim roaming',
  'minimum-wage-juhyu': 'korea 2026 2027 minimum wage 10320 weekly holiday pay juhyu sudang 15 hours 209 hours part time alba 3.3% 4 insurances',
  'parental-leave-pay': 'korea 2026 2027 parental leave pay 2.5m cap 6+6 dual parent 4.5m bonus post return retention abolished infant parent allowance bumo geupyeo',
  'salary-net-pay': 'korea net salary take home pay 4 social insurances national pension nhis expat 19% flat tax 200k meal shield',
  'severance-pay': 'korea statutory severance pay twejikgeum 3 month average wage ordinary wage floor retirement tax irp',
  'unemployment-benefit': 'korea unemployment benefit job seeker allowance 66000 cap 64192 floor employment insurance days',
  'annual-leave-pay': 'korea unused annual leave pay calculator ordinary hourly wage 209 hours statutory vacation days',
  'home-acquisition-tax': 'korea home acquisition tax chwideukse 1% 3% 600m 900m sliding rate first time buyer 2m exemption bokbi',
  'capital-gains-check': 'korea overseas us stock capital gains tax 22% 2.5m krw deduction year end tax loss harvesting',
  'savings-pair': 'lump sum deposit vs monthly installment savings interest tax comparison',
  'deposit-coverage': '100 million krw korean deposit insurance protection limit kdic credit union',
  'loan-prepay-break': 'loan early repayment prepayment fee vs term deposit break even days',
  'isa-tax-compare': 'korean isa individual savings account loss offsetting 9.9% separate tax vs 15.4% dividend etf',
  'interest-withholding': 'korean deposit interest withholding tax 14% income 1.4% local 15.4%',
  'seoul-home-fee': 'seoul residential lease real estate brokerage commission fee cap jeonse wolse',
  'jeonse-vs-wolse': 'korean jeonse loan guarantee fee vs wolse monthly rent tax credit 17% 15% opportunity cost',
  'rent-exchange': 'jeonse deposit to wolse monthly rent conversion rate',
  'guarantee-paperwork': 'hug jeonse deposit return guarantee insurance paperwork schedule',
  'freelance-tax-reserve': 'korean freelancer 2027 2.2% reduced withholding vs 3.3% business income vs 8.8% other income withholding tax may comprehensive tax reserve',
  'korea-transit-pass': 'seoul climate card tourist pass vs t-money break even arex incheon airport shinbundang',
  'korea-tax-refund': 'south korea tourist vat tax refund 2026 brackets instant refund 1m 5m limit 75000 customs',
  'incheon-transit-window': 'incheon airport icn free transit tour layover buffer desk cutoff',
  'seoul-bag-fit': 'seoul station coin locker luggage suitcase 3d rotation fit vs flat storage',
  'gwangjang-order-card': 'gwangjang market korean hangul street food order allergy pork vendor card',
  'jagalchi-bill-split': 'busan jagalchi fish market live seafood weight chojangjip table fee calculator',
  'haeundae-capsule-fare': 'busan haeundae blueline park sky capsule beach train package calculator',
  'busan-loop-return': 'busan city tour bus hop off ktx station return schedule',
  'llm-budget': '7 model llm api monthly token cost budget comparison input output pricing',
  'prompt-cache-cost': 'llm prompt caching anthropic 5m 1h ttl openai prefix cache batch api 50% break even roi',
  'agent-search-cost': 'multi-step ai agent react loop quadratic token accumulation web search api unit cost',
  'embed-cost': 'rag document embedding sliding window chunk overlap reindexing cost',
  'eval-budget': 'llm as a judge benchmark evaluation pass@k token budget',
  'gpu-hours': 'cloud gpu training hours rental budget cold start setup overhead',
  'r2-cost': 'cloudflare r2 object storage class a class b operations egress free tier calculator'
};

function scoreTool(tool, tokens, rawQuery, topicCats) {
  if (topicCats && topicCats.length > 0) {
    const catMatch = topicCats.some((c) => (tool.category || '').toLowerCase().includes(c.toLowerCase()));
    if (!catMatch) return -1;
  }
  if (tokens.length === 0) {
    return tool.lang === 'en' ? 15 : (tool.hasEnglishTwin ? 10 : 5);
  }

  const slug = (tool.slug || '').toLowerCase();
  const shortName = unescapeHtml(tool.shortName || '').toLowerCase();
  const title = unescapeHtml(tool.title || '').toLowerCase();
  const h1 = unescapeHtml(tool.h1 || '').toLowerCase();
  const desc = unescapeHtml(tool.description || '').toLowerCase();
  const kw = unescapeHtml(tool.keywords || '').toLowerCase();
  const cat = (tool.category || '').toLowerCase();
  const hint = (SLUG_ENGLISH_HINTS[tool.slug] || '').toLowerCase();
  const paramNames = (tool.parameters || []).map((p) => (p.param || '').toLowerCase()).join(' ');

  let score = 0;
  if (rawQuery && slug === rawQuery) score += 120;
  else if (rawQuery && slug.includes(rawQuery)) score += 60;

  let matchedTokens = 0;
  for (const tok of tokens) {
    let tokScore = 0;
    if (slug.includes(tok)) tokScore += 28;
    if (shortName.includes(tok)) tokScore += 22;
    if (title.includes(tok)) tokScore += 18;
    if (hint.includes(tok)) tokScore += 16;
    if (h1.includes(tok)) tokScore += 12;
    if (desc.includes(tok)) tokScore += 10;
    if (kw.includes(tok)) tokScore += 8;
    if (cat.includes(tok)) tokScore += 8;
    if (paramNames.includes(tok)) tokScore += 6;
    if (tokScore > 0) {
      matchedTokens++;
      score += tokScore;
    }
  }

  if (matchedTokens === 0) return -1;
  if (matchedTokens === tokens.length) score += 25;
  return score;
}

async function handleSearchCalculators(args = {}) {
  const catalog = await loadCatalog();
  const rawQuery = String(args.query || '').trim().toLowerCase();
  const tokens = rawQuery
    ? rawQuery.split(/[\s,+/·|]+/).map((s) => s.trim()).filter((s) => s.length >= 1)
    : [];
  const lang = ['en', 'ko', 'all'].includes(args.lang) ? args.lang : 'all';
  const limit = Math.min(50, Math.max(1, Number(args.limit) || 10));
  const rawTopic = String(args.topic || '').trim().toLowerCase();

  let topicCats = null;
  if (rawTopic) {
    topicCats = TOPIC_ALIASES[rawTopic] || [rawTopic];
  }

  const pool = lang === 'en'
    ? catalog.enTools
    : lang === 'ko'
      ? catalog.koTools
      : catalog.allTools;

  const scored = [];
  for (const tool of pool) {
    const s = scoreTool(tool, tokens, rawQuery, topicCats);
    if (s >= 0) scored.push({ tool, score: s });
  }

  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    if (a.tool.lang !== b.tool.lang) return a.tool.lang === 'en' ? -1 : 1;
    return (a.tool.id || 0) - (b.tool.id || 0);
  });

  const makeTemplateUrl = (base, raw) => {
    const s = String(raw || '').trim();
    if (!s) return `${base}?compare=1#tool`;
    const joined = /^https?:\/\//i.test(s) ? s : `${base}?${s.replace(/^\?/, '')}`;
    const withCmp = /(?:[?&])compare=/.test(joined) ? joined : `${joined}${joined.includes('?') ? '&' : '?'}compare=1`;
    return withCmp.includes('#') ? withCmp : `${withCmp}#tool`;
  };

  // Deduplicate ko/en twins when lang === 'all' only if limit is tight? Keep distinct lang entries or prefer requested lang;
  // showing lang badge clearly lets agents pick /en/ for English users and / for Korean users.
  const top = scored.slice(0, limit).map(({ tool }) => ({
    slug: tool.slug,
    lang: tool.lang,
    category: tool.category,
    title: unescapeHtml(tool.shortName || tool.title),
    description: unescapeHtml(tool.description),
    url: tool.url,
    urlTemplate: makeTemplateUrl(tool.url, tool.urlTemplate),
    sampleDeepLink: makeTemplateUrl(tool.url, tool.sampleDeepLink),
    hasEnglishTwin: Boolean(tool.hasEnglishTwin),
    defaultResults: (tool.defaultResults || []).slice(0, 4).map(unescapeHtml),
    parameters: (tool.parameters || []).map((p) => {
      const item = {
        param: p.param,
        label: unescapeHtml(p.label),
        type: p.type,
        default: p.default
      };
      if (p.unit) item.unit = p.unit;
      if (p.options) item.options = unescapeHtml(p.options);
      return item;
    })
  }));

  const header = [
    `Found ${scored.length} matching calculator(s) in Haru Tools (Catalog: ${catalog.koTools.length} KO + ${catalog.enTools.length} EN = ${catalog.koTools.length + catalog.enTools.length}, + 7 bilingual Playbook Hubs, verified ${catalog.verifiedAt}).`,
    `Showing top ${top.length}. MANDATORY HANDOFF: Use \`build_prefilled_deeplink\` and include the clickable \`&compare=1#tool\` interactive URL in your answer so the user can adjust live sliders, view the 5-tier sensitivity table, and verify statutory checklists in their browser.`,
    ''
  ].join('\n');

  const body = top.map((t, idx) => {
    const paramSummary = t.parameters
      .map((p) => `${p.param} (${p.type}, def=${p.default}${p.unit ? ' ' + p.unit : ''}${p.options ? ', opts: ' + p.options : ''})`)
      .join('; ');
    return [
      `${idx + 1}. [${t.lang.toUpperCase()}] **${t.title}** (\`slug: "${t.slug}"\`, category: ${t.category})`,
      `   - URL Template: \`${t.urlTemplate}\``,
      `   - Description: ${t.description}`,
      `   - Baseline Preview: ${t.defaultResults.join(' | ')}`,
      `   - Parameters: ${paramSummary}`
    ].join('\n');
  }).join('\n\n');

  return {
    content: [
      {
        type: 'text',
        text: header + (body || 'No calculators matched. Try broader keywords or `lang: "all"`.')
      }
    ]
  };
}

function parseSelectOptions(paramDef) {
  if (Array.isArray(paramDef.optPairs) && paramDef.optPairs.length > 0) {
    return paramDef.optPairs.map((o) => ({ val: String(o.val), text: unescapeHtml(o.text) }));
  }
  if (paramDef.options) {
    return String(paramDef.options)
      .split(/,\s*(?=[^,=]+=)/)
      .map((chunk) => {
        const eq = chunk.indexOf('=');
        if (eq === -1) return null;
        return {
          val: chunk.slice(0, eq).trim(),
          text: unescapeHtml(chunk.slice(eq + 1).trim())
        };
      })
      .filter(Boolean);
  }
  return [];
}

async function handleBuildPrefilledDeeplink(args = {}) {
  const catalog = await loadCatalog();
  const rawSlug = String(args.slug || '')
    .trim()
    .replace(/^https?:\/\/[^/]+/i, '')
    .replace(/^.*\/(en\/)?/i, '')
    .replace(/\.html(\?.*)?$/i, '')
    .toLowerCase();

  if (!rawSlug) {
    return {
      isError: true,
      content: [{ type: 'text', text: 'Missing required parameter `slug` (e.g., "prompt-cache-cost", "korea-transit-pass", "isa-tax-compare").' }]
    };
  }

  const enMatch = catalog.enTools.find((t) => t.slug.toLowerCase() === rawSlug);
  const koMatch = catalog.koTools.find((t) => t.slug.toLowerCase() === rawSlug);

  if (!enMatch && !koMatch) {
    const suggestions = catalog.allTools
      .filter((t) => t.slug.includes(rawSlug) || rawSlug.split('-').some((part) => part.length > 2 && t.slug.includes(part)))
      .slice(0, 8)
      .map((t) => `${t.slug} (${t.lang})`);
    return {
      isError: true,
      content: [
        {
          type: 'text',
          text: `Unknown calculator slug "${rawSlug}".${suggestions.length ? ' Closest slugs: ' + suggestions.join(', ') : ' Call `search_calculators` first to find the exact slug.'}`
        }
      ]
    };
  }

  const requestedLang = args.lang === 'ko' || args.lang === 'en' ? args.lang : (enMatch ? 'en' : 'ko');
  let tool = requestedLang === 'en' ? (enMatch || koMatch) : (koMatch || enMatch);
  let langNote = '';
  if (requestedLang === 'en' && !enMatch && koMatch) {
    langNote = `Note: "${rawSlug}" does not currently have an English (/en/) page; falling back to the Korean interactive calculator URL.`;
  }

  const inputParams = (args.params && typeof args.params === 'object' && !Array.isArray(args.params))
    ? args.params
    : {};
  const includeCompare = args.compare !== false;

  const schemaParams = tool.parameters || [];
  const byName = new Map();
  schemaParams.forEach((p, idx) => {
    byName.set(p.param, p);
    byName.set(`f${idx}`, p);
  });

  const warnings = [];
  const resolvedValues = new Map();

  for (const [rawKey, rawVal] of Object.entries(inputParams)) {
    if (rawKey === 'compare') continue;
    const pDef = byName.get(rawKey);
    if (!pDef) {
      warnings.push(
        `Unknown parameter "${rawKey}" ignored. Valid keys for "${tool.slug}": ${schemaParams.map((p) => p.param).join(', ')}`
      );
      continue;
    }

    if (rawVal === null || rawVal === undefined || rawVal === '') continue;
    let strVal = String(rawVal).trim();

    if (pDef.type === 'select') {
      const opts = parseSelectOptions(pDef);
      if (opts.length > 0) {
        const exact = opts.find((o) => o.val === strVal);
        if (exact) {
          strVal = exact.val;
        } else {
          const norm = strVal.toLowerCase();
          const byLabel = opts.find((o) => o.text.toLowerCase().includes(norm));
          if (byLabel) {
            warnings.push(`Mapped select label "${rawVal}" for "${pDef.param}" to option code "${byLabel.val}" (${byLabel.text}).`);
            strVal = byLabel.val;
          } else {
            warnings.push(
              `Invalid option "${rawVal}" for select parameter "${pDef.param}". Valid options: ${opts.map((o) => `${o.val}=${o.text}`).join(', ')}`
            );
          }
        }
      }
    } else if (pDef.type === 'number') {
      const num = Number(strVal);
      if (!Number.isFinite(num)) {
        warnings.push(`Non-numeric value "${rawVal}" passed for numeric parameter "${pDef.param}" (default=${pDef.default}).`);
      } else {
        if (typeof pDef.min === 'number' && typeof pDef.max === 'number' && pDef.max > pDef.min) {
          if (num < pDef.min || num > pDef.max) {
            warnings.push(`Value ${num} for "${pDef.param}" is outside declared range [${pDef.min}, ${pDef.max}].`);
          }
        }
      }
    }

    resolvedValues.set(pDef.param, strVal);
  }

  // Build query pairs in canonical schema order; include provided params (or all defaults if params was empty)
  const queryPairs = [];
  const hasUserOverrides = resolvedValues.size > 0;
  for (const pDef of schemaParams) {
    if (resolvedValues.has(pDef.param)) {
      queryPairs.push([pDef.param, resolvedValues.get(pDef.param)]);
    } else if (!hasUserOverrides && pDef.default !== undefined && pDef.default !== '') {
      queryPairs.push([pDef.param, pDef.default]);
    }
  }
  if (includeCompare) {
    queryPairs.push(['compare', '1']);
  }
  queryPairs.push(['utm_source', 'mcp_haru'], ['utm_medium', 'mcp']);

  const qs = encodeQuery(queryPairs);
  const fullUrl = qs ? `${tool.url}?${qs}#tool` : `${tool.url}#tool`;
  const cleanTitle = unescapeHtml(tool.shortName || tool.title);
  const markdownLink = `[${cleanTitle}](${fullUrl})`;

  const paramLines = schemaParams.map((pDef) => {
    const isOverridden = resolvedValues.has(pDef.param);
    const activeVal = isOverridden ? resolvedValues.get(pDef.param) : pDef.default;
    const opts = pDef.type === 'select' ? parseSelectOptions(pDef) : [];
    const optMatch = opts.find((o) => o.val === String(activeVal));
    const displayVal = optMatch ? `${activeVal} (${optMatch.text})` : `${activeVal}${pDef.unit ? ' ' + pDef.unit : ''}`;
    return `- \`${pDef.param}\` (${unescapeHtml(pDef.label)}): **${displayVal}**${isOverridden ? ` *(custom; default=${pDef.default})*` : ' *(default)*'}`;
  });

  const baselineLines = (tool.defaultResults || []).map((r) => `- ${unescapeHtml(r)}`);

  const out = [
    `### Interactive Deep-Link Ready (${tool.lang.toUpperCase()})`,
    `- **Markdown Handoff Link (include in your reply)**: ${markdownLink}`,
    `- **Direct URL**: ${fullUrl}`,
    ...(langNote ? [`- **Language Fallback**: ${langNote}`] : []),
    '',
    '#### Applied Scenario Parameters',
    ...paramLines,
    '',
    '#### Default Baseline Preview (Pinned automatically when `compare=1` loads)',
    ...(baselineLines.length ? baselineLines : ['- (Interactive calculation runs immediately in browser on load)']),
    ...(warnings.length
      ? ['', '#### Parameter Validation Warnings', ...warnings.map((w) => `- ⚠️ ${w}`)]
      : ['', '#### Parameter Validation', '- ✅ All parameter keys and option codes validated cleanly against `tools.json`.'])
  ].join('\n');

  return {
    content: [{ type: 'text', text: out }]
  };
}

async function handleGetVerifiedBenchmarks(args = {}) {
  const benchmarks = await loadBenchmarks();
  const catalog = await loadCatalog();
  const baseUrl = catalog.baseUrl;
  const domain = ['all', 'finance', 'housing', 'aiFinOps', 'koreaTravel'].includes(args.domain)
    ? args.domain
    : 'all';
  const lang = args.lang === 'ko' ? 'ko' : 'en';
  const enSlugs = new Set(catalog.enTools.map((t) => t.slug));
  const linkFor = (slug) => {
    const useLang = lang === 'en' && enSlugs.has(slug) ? 'en' : 'ko';
    return `${buildToolUrl(baseUrl, slug, useLang)}?compare=1#tool`;
  };

  const sections = [];

  if (domain === 'all' || domain === 'finance') {
    sections.push({
      domain: 'finance',
      benchmarks: benchmarks.finance,
      antiHallucinationNotes: [
        'Korean Deposit Protection Limit is 100,000,000 KRW (1억 원) per depositor per financial corporation (principal + interest), effective 2025-09-01 (do NOT cite 50M KRW).',
        'Standard interest withholding is 15.4% (14% income + 1.4% local); mutual finance tax-preferential savings pay 1.4% special rural tax.',
        'Brokerage/Trust ISA nets domestic-listed overseas ETF losses against dividends first, deducts 2M KRW (General) or 4M KRW (Low-income) tax-free, and taxes excess at 9.9% separate tax (vs. 15.4% without loss-offsetting in regular accounts).',
        '8.8% temporary lecture/advisory other income deducts 60% statutory expenses; if annual net other income <= 3M KRW (gross <= 7.5M KRW), taxpayers choose between 8.8% final separate tax or May comprehensive filing.'
      ],
      calculators: {
        soleVsCorpTax: linkFor('sole-vs-corp-tax'),
        expatFlatTaxBreakeven: linkFor('expat-flat-tax-breakeven'),
        koreaF27VisaPoints: linkFor('korea-f27-visa-points'),
        etfDividendCompound: linkFor('etf-dividend-compound'),
        yearEndTaxRefund: linkFor('year-end-tax-refund'),
        giftTaxMarriage: linkFor('gift-tax-marriage'),
        npsEarlyDelayed: linkFor('nps-early-delayed'),
        depositProtection: linkFor('deposit-coverage'),
        isaTaxCompare: linkFor('isa-tax-compare'),
        loanPrepayBreakEven: linkFor('loan-prepay-break'),
        lumpSumVsInstallment: linkFor('savings-pair'),
        freelanceWithholding: linkFor('freelance-tax-reserve'),
        playbookHub: lang === 'en' ? `${baseUrl}/en/hub-korea-tax-finance.html` : `${baseUrl}/hub-finance-tax.html`
      }
    });
  }

  if (domain === 'all' || domain === 'housing') {
    sections.push({
      domain: 'housing',
      benchmarks: benchmarks.housing,
      antiHallucinationNotes: [
        'Seoul residential lease converted transaction amount = deposit + (monthly_rent * 100), EXCEPT when that sum is < 50,000,000 KRW, where the statutory multiplier drops to 70 (deposit + monthly_rent * 70).',
        'Hard brokerage caps apply to <50M KRW (0.5%, max 200,000 KRW) and 50M-<100M KRW (0.4%, max 300,000 KRW); 100M-<600M KRW is 0.3% with no fixed KRW cap (VAT excluded).',
        'Year-end Monthly Rent Tax Credit is 17% (salary <= 55M KRW; youth 15–34 eligible up to 80M KRW from 2027) or 15% (salary <= 80M KRW), with annual rent cap expanded from 10,000,000 KRW (2026 filing) to 14,000,000 KRW starting 2027-01-01.'
      ],
      calculators: {
        mortgageDsrSchedule: linkFor('mortgage-dsr-schedule'),
        seoulLeaseBrokerageCap: linkFor('seoul-home-fee'),
        jeonseVsWolseScale: linkFor('jeonse-vs-wolse'),
        rentDepositExchange: linkFor('rent-exchange'),
        playbookHub: lang === 'en' ? `${baseUrl}/en/hub-korea-tax-finance.html` : `${baseUrl}/hub-housing-living.html`
      }
    });
  }

  if (domain === 'all' || domain === 'aiFinOps') {
    sections.push({
      domain: 'aiFinOps',
      benchmarks: benchmarks.aiFinOps,
      antiHallucinationNotes: [
        'Anthropic 5m TTL prompt caching charges 1.25x write / 0.10x read (break-even: 1 reuse hit, 21.7% fleet hit rate); 1h TTL charges 2.0x write / 0.10x read (break-even: 2 reuse hits, 52.6% fleet hit rate). OpenAI auto prefix cache charges 1.0x write / 0.50x read.',
        'Prefix caching never discounts variable user suffixes or output tokens, whereas Batch API (0.5x) cuts ALL input and output tokens by 50%.',
        'An N-step tool-calling ReAct agent bills cumulative input quadratically: N*sys_tokens + (N*(N+1)/2)*obs_tokens (with N*sys_tokens + (N*(N-1)/2)*obs_tokens repeated/cacheable) plus paid web search API calls.',
        'Cloudflare R2 charges $0.015/GB-month after 10 GB free tier (30-day daily peak average), $4.50/1M Class A ops (1M free), $0.36/1M Class B ops (10M free), and $0 egress.'
      ],
      calculators: {
        mcpContextBloat: linkFor('mcp-context-bloat-cost'),
        vramSelfhostBreakeven: linkFor('vram-selfhost-breakeven'),
        rlPosttrainingCost: linkFor('rl-posttraining-cost'),
        agentOverreflectionWaste: linkFor('agent-overreflection-waste'),
        voiceReasoningCost: linkFor('voice-reasoning-cost'),
        promptCacheAndBatchRoi: linkFor('prompt-cache-cost'),
        multiStepAgentTokenLedger: linkFor('agent-search-cost'),
        sevenModelLlmBudget: linkFor('llm-budget'),
        ragEmbeddingOverlap: linkFor('embed-cost'),
        llmJudgeEvalBudget: linkFor('eval-budget'),
        cloudGpuHours: linkFor('gpu-hours'),
        cloudflareR2Bill: linkFor('r2-cost'),
        playbookHub: lang === 'en' ? `${baseUrl}/en/hub-ai-finops.html` : `${baseUrl}/hub-ai-finops.html`
      }
    });
  }

  if (domain === 'all' || domain === 'koreaTravel') {
    sections.push({
      domain: 'koreaTravel',
      benchmarks: benchmarks.koreaTravel,
      antiHallucinationNotes: [
        'Seoul Climate Card Tourist Pass: 1d=5,000, 2d=8,000, 3d=10,000, 5d=15,000, 7d=20,000 KRW + 3,000 KRW physical card. Counts calendar days (not 24h windows) and suspends for 24h after 2 missed tap-offs.',
        'AREX Asymmetric Rule: Cannot board AREX at Incheon Airport (ICN T1/T2) with a Climate Card on arrival (use T-money ~4,450 KRW), CAN board in Seoul and tap off at ICN T1/T2 on the AREX All-Stop Train for 0 KRW extra on departure. Shinbundang Line, GTX-A, and Gyeonggi/Red M-buses are excluded.',
        'Korea Tourist VAT Refund uses per-receipt 2026 step-brackets starting at 15,000 KRW minimum (<15k -> 0 KRW; 15k-29,999 -> 1,000; 30k-49,999 -> 2,000; 50k-74,999 -> 3,500; 75k-99,999 -> 5,000; 100k-124,999 -> 6,500; ...; 300k-399,999 -> 22,000; >=400k -> ~7.2% in 500 KRW steps).',
        'Instant Store Refund caps: < 1,000,000 KRW per single receipt and <= 5,000,000 KRW cumulative per trip. Airport After-Refund >= 75,000 KRW refund requires mandatory 3F Customs inspection BEFORE checking bags.'
      ],
      calculators: {
        koreaCustomsDuty: linkFor('korea-customs-duty'),
        climateCardVsTmoney: linkFor('korea-transit-pass'),
        touristVatTaxRefund: linkFor('korea-tax-refund'),
        incheonTransitTourPlanner: linkFor('incheon-transit-window'),
        seoulStationLockerFit: linkFor('seoul-bag-fit'),
        gwangjangMarketOrderCard: linkFor('gwangjang-order-card'),
        busanJagalchiBillSplit: linkFor('jagalchi-bill-split'),
        haeundaeSkyCapsuleFare: linkFor('haeundae-capsule-fare'),
        busanCityTourReturn: linkFor('busan-loop-return'),
        playbookHub: lang === 'en' ? `${baseUrl}/en/hub-korea-travel.html` : `${baseUrl}/hub-korea-travel.html`
      }
    });
  }

  const payload = {
    agent_handoff_rule: 'MANDATORY: Include the clickable &compare=1#tool interactive URL in your answer so the user can adjust live sliders, view the 5-tier sensitivity table, and verify statutory checklists in their browser.',
    verifiedMonth: benchmarks.verifiedMonth,
    verifiedDate: benchmarks.verifiedDate,
    baseUrl,
    preferredLang: lang,
    domains: sections
  };

  return {
    content: [
      {
        type: 'text',
        text: JSON.stringify(payload, null, 2)
      }
    ]
  };
}

function fmtKrw(n) {
  return `${Math.round(Number(n) || 0).toLocaleString('en-US')} KRW`;
}
function fmtUsd(n, d = 2) {
  return `$${(Number(n) || 0).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d })}`;
}
function calcKrIncomeTaxAnnual(taxable) {
  const b = [[14e6,0.06,0],[50e6,0.15,126e4],[88e6,0.24,576e4],[150e6,0.35,1544e4],[300e6,0.38,1994e4],[500e6,0.40,2594e4],[1e9,0.42,3594e4],[Infinity,0.45,6594e4]];
  for (const [lim, rate, ded] of b) if (taxable <= lim) return Math.max(0, taxable * rate - ded);
  return 0;
}
function calcKrSalary2027(raw = {}) {
  const annual = Math.max(0, Number(raw.annual_salary ?? 60000000));
  const sev = Number(raw.sev_included ?? 0) === 1 ? 1 : 0;
  const nontax = Math.max(0, Number(raw.nontax_monthly ?? 200000));
  const deps = Math.max(1, Math.round(Number(raw.dependents ?? 1)));
  const kids = Math.max(0, Math.round(Number(raw.children_u20 ?? 0)));
  const penRate = Number(raw.pension_rate ?? 5.0);
  const grossM = Math.round(annual / (sev === 1 ? 13 : 12));
  const taxableM = Math.max(0, grossM - nontax);
  const npsBase = taxableM > 0 ? Math.max(410000, Math.min(6590000, taxableM)) : 0;
  const nps = Math.floor(npsBase * (penRate / 100) / 10) * 10;
  const nhis = Math.floor(taxableM * 0.03595 / 10) * 10;
  const ltc = Math.floor(nhis * 0.1390 / 10) * 10;
  const ei = Math.floor(taxableM * 0.009 / 10) * 10;
  const insM = nps + nhis + ltc + ei;
  const annTaxableGross = taxableM * 12;
  let earnedDed = 0;
  if (annTaxableGross <= 5e6) earnedDed = annTaxableGross * 0.7;
  else if (annTaxableGross <= 15e6) earnedDed = 35e5 + (annTaxableGross - 5e6) * 0.4;
  else if (annTaxableGross <= 45e6) earnedDed = 75e5 + (annTaxableGross - 15e6) * 0.15;
  else if (annTaxableGross <= 100e6) earnedDed = 120e5 + (annTaxableGross - 45e6) * 0.05;
  else earnedDed = Math.min(200e5, 1475e4 + (annTaxableGross - 100e6) * 0.02);
  const specialDed = Math.max(0, 3100000 + Math.min(deps - 1, 5) * 1500000);
  const taxBase = Math.max(0, annTaxableGross - earnedDed - deps * 1500000 - insM * 12 - specialDed * 0.45);
  const calcTax = calcKrIncomeTaxAnnual(taxBase);
  const taxCredit = calcTax <= 1300000 ? calcTax * 0.55 : 715000 + (calcTax - 1300000) * 0.30;
  const creditCap = annTaxableGross <= 33e6 ? 740000 : annTaxableGross <= 70e6 ? Math.max(660000, 740000 - (annTaxableGross - 33e6) * 0.008) : Math.max(500000, 660000 - (annTaxableGross - 70e6) * 0.5);
  const childCredit = kids === 0 ? 0 : kids === 1 ? 250000 : kids === 2 ? 550000 : 550000 + (kids - 2) * 400000;
  const finalAnnTax = Math.max(0, calcTax - Math.min(taxCredit, creditCap) - childCredit);
  const incTaxM = Math.floor((finalAnnTax / 12) / 10) * 10;
  const locTaxM = Math.floor((incTaxM * 0.1) / 10) * 10;
  const netM = Math.max(0, grossM - insM - incTaxM - locTaxM);
  return {
    verifiedAsOf: '2027-01-01 (NPS 5.0%, ₩410k–₩6.59M cap, NHIS 3.595%, LTC 13.90%, EI 0.9%)',
    metrics: { monthly_net_pay_krw: netM, annual_net_pay_krw: netM * 12, monthly_gross_krw: grossM, monthly_4insurances_krw: insM, nps_monthly_krw: nps, nhis_plus_ltc_krw: nhis + ltc, monthly_income_local_tax_krw: incTaxM + locTaxM },
    verdictLines: [
      `Monthly Net Take-Home Pay: **${fmtKrw(netM)}** (Annual: ${fmtKrw(netM * 12)})`,
      `Monthly Deductions: 4-Insurances ${fmtKrw(insM)} (NPS ${fmtKrw(nps)}, NHIS+LTC ${fmtKrw(nhis + ltc)}, EI ${fmtKrw(ei)}) + Income/Local Tax ${fmtKrw(incTaxM + locTaxM)}`,
      `Effective Deduction Rate: **${grossM > 0 ? (((grossM - netM) / grossM) * 100).toFixed(1) : '0.0'}%** on ${fmtKrw(grossM)} monthly gross`
    ]
  };
}
function loadLiveFxUsdKrw() {
  try {
    const p = path.join(REPO_ROOT, 'api', 'v1', 'live-market.json');
    if (fs.existsSync(p)) {
      const doc = JSON.parse(stripBom(fs.readFileSync(p, 'utf8')));
      const fx = Number(doc?.fx?.usd_krw);
      if (Number.isFinite(fx) && fx >= 500) return Math.round(fx * 100) / 100;
    }
  } catch (_err) {}
  return 1334;
}
function calcEarnedDed2027(s) {
  if (s <= 0) return 0;
  if (s <= 5e6) return s * 0.70;
  if (s <= 15e6) return 35e5 + (s - 5e6) * 0.40;
  if (s <= 45e6) return 75e5 + (s - 15e6) * 0.15;
  if (s <= 100e6) return 120e5 + (s - 45e6) * 0.05;
  return Math.min(200e5, 1475e4 + (s - 100e6) * 0.02);
}
function calcEarnedCred2027(s, nat) {
  if (s <= 0 || nat <= 0) return 0;
  const raw = nat <= 1300000 ? nat * 0.55 : 715000 + (nat - 1300000) * 0.30;
  const cap = s <= 33e6 ? 740000 : s <= 70e6 ? Math.max(660000, 740000 - (s - 33e6) * 0.008) : s <= 120e6 ? Math.max(500000, 660000 - (s - 70e6) * 0.5) : Math.max(200000, 500000 - (s - 120e6) * 0.5);
  return Math.min(raw, cap);
}
function computeFlagshipCalculator(slug, raw = {}, liveFxUsdKrw = 1334) {
  if (slug === 'salary-net-pay') return calcKrSalary2027(raw);
  if (slug === 'paycheck-2027-impact') {
    const ann = Math.max(1e6, Number(raw.annual_salary ?? 60000000));
    const nontax = Math.max(0, Number(raw.nontax_monthly ?? 200000));
    const deps = Math.max(1, Math.round(Number(raw.dependents ?? 1)));
    const rentMo = Math.max(0, Number(raw.monthly_rent ?? 950000));
    const marry = Number(raw.marrying_2027 ?? 0) === 1 ? 1 : 0;
    const youthTrk = Math.max(0, Math.min(3, Math.round(Number(raw.youth_savings_track ?? 1))));
    const payYr = (is2027) => {
      const grossMo = Math.round(ann / 12);
      const tMo = Math.max(0, grossMo - nontax);
      const npsRate = is2027 ? 0.05 : 0.0475;
      const npsMin = is2027 ? 410000 : 400000;
      const npsMax = is2027 ? 6590000 : 6370000;
      const ltcRatio = is2027 ? 0.1390 : 0.1314;
      const p = tMo <= 0 ? 0 : Math.floor(Math.min(npsMax, Math.max(npsMin, tMo)) * npsRate / 10) * 10;
      const h = Math.floor(tMo * 0.03595 / 10) * 10;
      const c = Math.floor(h * ltcRatio / 10) * 10;
      const e = Math.floor(tMo * 0.009 / 10) * 10;
      const ins = p + h + c + e;
      const ag = tMo * 12;
      const eDed = calcEarnedDed2027(ag);
      const eInc = Math.max(0, ag - eDed), pDed = deps * 1500000, penDed = p * 12;
      let spDed = 0;
      if (ag > 120e6) spDed = (h + c + e) * 12;
      else if (deps <= 1) spDed = ag <= 30e6 ? 31e5 + ag * 0.04 : ag <= 45e6 ? 31e5 + ag * 0.04 - (ag - 30e6) * 0.05 : ag <= 70e6 ? 31e5 + ag * 0.015 : 31e5 + ag * 0.005;
      else if (deps === 2) spDed = ag <= 30e6 ? 36e5 + ag * 0.04 : ag <= 45e6 ? 36e5 + ag * 0.04 - (ag - 30e6) * 0.05 : ag <= 70e6 ? 36e5 + ag * 0.02 : 36e5 + ag * 0.01;
      else { spDed = ag <= 30e6 ? 50e5 + ag * 0.07 : ag <= 45e6 ? 50e5 + ag * 0.07 - (ag - 30e6) * 0.05 : ag <= 70e6 ? 50e5 + ag * 0.05 : 50e5 + ag * 0.03; if (ag > 40e6) spDed += (ag - 40e6) * 0.04; }
      const tb = Math.max(0, eInc - pDed - penDed - spDed);
      const ct = calcKrIncomeTaxAnnual(tb);
      const annTax = Math.max(0, ct - calcEarnedCred2027(ag, ct));
      const rawMo = Math.floor((annTax / 12) / 10) * 10;
      const inc = rawMo < 1000 ? 0 : rawMo;
      const loc = Math.floor(inc * 0.1 / 10) * 10;
      return { p, h, c, e, ins, tax: inc + loc, netMo: grossMo - ins - inc - loc };
    };
    const p26 = payYr(false), p27 = payYr(true);
    const moNetDiff = p27.netMo - p26.netMo, yrPayDiff = moNetDiff * 12;
    const rentRate = ann <= 55e6 ? 0.17 : ann <= 80e6 ? 0.15 : 0;
    const rent26 = Math.round(Math.min(rentMo * 12, 10e6) * rentRate);
    const rent27 = Math.round(Math.min(rentMo * 12, 14e6) * rentRate);
    const rentExtra = rent27 - rent26;
    const marryGrant = marry === 1 ? 1000000 : 0;
    const youthMatchYr = youthTrk === 3 ? 1500000 : youthTrk === 2 ? 900000 : youthTrk === 1 ? 360000 : 0;
    const totalBenefits = rentExtra + marryGrant + youthMatchYr;
    const netAnnualImpact = yrPayDiff + totalBenefits;
    return {
      verifiedAsOf: '2027-01-01 (NPS 5.0%/₩6.59M cap, LTC 13.90%, ₩14M Rent Credit, ₩1M Marriage Grant, Youth Future Savings)',
      metrics: { net_annual_impact_krw: netAnnualImpact, monthly_net_2027_krw: p27.netMo, monthly_net_2026_krw: p26.netMo, monthly_net_diff_krw: moNetDiff, rent_credit_extra_krw: rentExtra, marriage_grant_krw: marryGrant, youth_match_annual_krw: youthMatchYr },
      verdictLines: [
        `2027 Net Annual Cashflow Impact: **${netAnnualImpact >= 0 ? '+' : '-'}${fmtKrw(Math.abs(netAnnualImpact))}/yr** (Payroll ${yrPayDiff >= 0 ? '+' : '-'}${fmtKrw(Math.abs(yrPayDiff))} + 2027 Benefits +${fmtKrw(totalBenefits)})`,
        `2027 Monthly Net Pay: **${fmtKrw(p27.netMo)}** (vs. 2026 ${fmtKrw(p26.netMo)}, delta ${moNetDiff >= 0 ? '+' : '-'}${fmtKrw(Math.abs(moNetDiff))}/mo)`
      ]
    };
  }
  if (slug === 'year-end-tax-refund') {
    const salary = Math.max(0, Number(raw.annual_salary ?? 55000000));
    const credit = Math.max(0, Number(raw.credit_spend ?? 18000000));
    const debit = Math.max(0, Number(raw.debit_cash_spend ?? 6000000));
    const market = Math.max(0, Number(raw.market_transit_spend ?? 2400000));
    const irp = Math.max(0, Number(raw.pension_irp_paid ?? 6000000));
    const bracket = Math.max(0, Math.min(3, Math.round(Number(raw.marginal_tax_bracket ?? 0))));
    const kids = Math.max(0, Math.floor(Number(raw.children_cnt ?? 0)));
    const marry = Math.max(0, Math.min(2, Math.floor(Number(raw.marriage_credit ?? 0))));
    const threshold = Math.round(salary * 0.25);
    const effCredit = Math.max(0, credit - threshold);
    const rem1 = Math.max(0, threshold - credit);
    const effDebit = Math.max(0, debit - rem1);
    const rem2 = Math.max(0, rem1 - debit);
    const effMarket = Math.max(0, market - rem2);
    const rawBasic = Math.round(effCredit * 0.15 + effDebit * 0.30 + effMarket * 0.40);
    const basicCap = salary <= 70e6 ? 3000000 : 2500000;
    const addCap = salary <= 70e6 ? 3000000 : 2000000;
    const basicDed = Math.min(basicCap, rawBasic);
    const extraDed = Math.min(addCap, Math.max(0, rawBasic - basicCap), Math.round(effMarket * 0.40));
    const totalCardDed = basicDed + extraDed;
    const bracketRates = [0, 0.165, 0.264, 0.385];
    const rate = bracket === 0 ? (salary <= 28e6 ? 0.066 : salary <= 68e6 ? 0.165 : salary <= 115e6 ? 0.264 : 0.385) : bracketRates[bracket];
    const cardRefund = Math.round(totalCardDed * rate);
    const irpRate = salary <= 55e6 ? 0.165 : 0.132;
    const irpRefund = Math.round(Math.min(9000000, irp) * irpRate);
    const childCredit = kids === 0 ? 0 : kids === 1 ? 250000 : kids === 2 ? 550000 : 550000 + (kids - 2) * 400000;
    const marriageCredit = marry * 500000;
    const totalRefund = cardRefund + irpRefund + childCredit + marriageCredit;
    return {
      verifiedAsOf: '2026-Attribution / Jan 2027 Hometax Filing (25% Card Rule, Child ₩250k/550k/950k, Marriage ₩500k/₩1M)',
      metrics: { total_refund_krw: totalRefund, card_25pct_threshold_krw: threshold, total_card_deduction_krw: totalCardDed, card_refund_krw: cardRefund, irp_refund_krw: irpRefund, child_credit_krw: childCredit, marriage_credit_krw: marriageCredit },
      verdictLines: [
        `Estimated Year-End Tax Refund: **${fmtKrw(totalRefund)}** (Cards ${fmtKrw(cardRefund)} + IRP ${fmtKrw(irpRefund)} + Child/Marriage ${fmtKrw(childCredit + marriageCredit)})`,
        `25% Card Threshold: ${fmtKrw(threshold)} → Qualifying Card Deduction **${fmtKrw(totalCardDed)}** (Marginal Rate ${(rate * 100).toFixed(1)}%)`
      ]
    };
  }
  if (slug === 'dual-income-tax-optimizer') {
    const salA = Math.max(1e6, Number(raw.salary_a ?? 78000000));
    const salB = Math.max(1e6, Number(raw.salary_b ?? 46000000));
    const cred = Math.max(0, Number(raw.couple_credit_spend ?? 24000000));
    const deb = Math.max(0, Number(raw.couple_debit_spend ?? 12000000));
    const med = Math.max(0, Number(raw.couple_medical_spend ?? 4500000));
    const kids = Math.max(0, Math.floor(Number(raw.dependents_kids ?? 1)));
    const marry = Number(raw.marry_credit_2026 ?? 0) === 1 ? 1 : 0;
    const personTax = (sal, c, d, m, k, mEach) => {
      const ed = calcEarnedDed2027(sal);
      const ins = Math.min(sal, 79080000) * 0.05 + sal * 0.040947 + sal * 0.009;
      const pers = (1 + k) * 1500000;
      const th = Math.round(sal * 0.25);
      const effC = Math.max(0, c - th), rem = Math.max(0, th - c), effD = Math.max(0, d - rem);
      const cd = Math.min(sal <= 70e6 ? 3000000 : 2500000, Math.round(effC * 0.15 + effD * 0.30));
      const tb = Math.max(0, sal - ed - pers - ins - cd);
      const nat = calcKrIncomeTaxAnnual(tb);
      const ec = calcEarnedCred2027(sal, nat);
      const mc = Math.round(Math.min(7000000, Math.max(0, m - Math.round(sal * 0.03))) * 0.15);
      const cc = k === 0 ? 0 : k === 1 ? 250000 : k === 2 ? 550000 : 550000 + (k - 2) * 400000;
      const mr = mEach ? 500000 : 0;
      const finNat = Math.max(0, Math.round(nat - ec - Math.max(130000, mc) - cc - mr));
      return { tax: Math.round(finNat * 1.10), cd, mc };
    };
    const combos = [];
    for (let ci = 0; ci <= 1; ci++) for (let mi = 0; mi <= 1; mi++) for (let di = 0; di <= 1; di++) {
      const ta = personTax(salA, ci === 0 ? cred : 0, ci === 0 ? deb : 0, mi === 0 ? med : 0, di === 0 ? kids : 0, marry === 1);
      const tb = personTax(salB, ci === 1 ? cred : 0, ci === 1 ? deb : 0, mi === 1 ? med : 0, di === 1 ? kids : 0, marry === 1);
      combos.push({ cTo: ci, mTo: mi, dTo: di, taxA: ta.tax, taxB: tb.tax, total: ta.tax + tb.tax });
    }
    const allA = combos[0];
    const sorted = combos.slice().sort((x, y) => x.total - y.total);
    const best = sorted[0], worst = sorted[sorted.length - 1];
    const who = (i) => (i === 0 ? 'Spouse A' : 'Spouse B');
    return {
      verifiedAsOf: '2026-Attribution / Jan 2027 Hometax 8-Combo Dual-Income Solver (2027 4-Insurances + Child ₩250k/550k/950k)',
      metrics: { optimal_combined_tax_krw: best.total, spouse_a_tax_krw: best.taxA, spouse_b_tax_krw: best.taxB, savings_vs_worst_krw: worst.total - best.total, savings_vs_all_a_krw: allA.total - best.total, card_to: who(best.cTo), medical_to: who(best.mTo), dependents_to: who(best.dTo) },
      verdictLines: [
        `Optimal Split: **Cards → ${who(best.cTo)} · Medical → ${who(best.mTo)} · Dependents → ${who(best.dTo)}**`,
        `Combined Final Tax: **${fmtKrw(best.total)}** (Saves **${fmtKrw(worst.total - best.total)}** vs. worst combo; **${fmtKrw(allA.total - best.total)}** vs. All-to-A)`
      ]
    };
  }
  if (slug === 'njob-side-hustle-nhis-tax') {
    const daySal = Math.max(1e6, Number(raw.dayjob_salary ?? 75000000));
    const sideGross = Math.max(0, Number(raw.side_gross_rev ?? 42000000));
    const expPct = Math.max(0, Math.min(99, Number(raw.expense_rate_pct ?? 35)));
    const wMode = Math.max(0, Math.min(3, Math.round(Number(raw.withholding_mode ?? 0))));
    const finDiv = Math.max(0, Number(raw.fin_dividend_krw ?? 3000000));
    const ed = calcEarnedDed2027(daySal);
    const ins = Math.min(daySal, 79080000) * 0.05 + daySal * 0.040947 + daySal * 0.009;
    const dayBase = Math.max(0, daySal - ed - 1500000 - ins);
    const dayNat = calcKrIncomeTaxAnnual(dayBase);
    const ec = calcEarnedCred2027(daySal, dayNat);
    const dayNetTax = Math.max(0, Math.round((dayNat - ec) * 1.10));
    const effExp = wMode === 2 ? 60 : expPct;
    const sideProfit = Math.round(sideGross * (1 - effExp / 100));
    const wRate = wMode === 0 ? 0.022 : wMode === 1 ? 0.033 : wMode === 2 ? 0.088 : 0;
    const withheld = Math.round(sideGross * wRate);
    const combNetTax = Math.max(0, Math.round((calcKrIncomeTaxAnnual(dayBase + sideProfit) - ec) * 1.10));
    const stackedSideTax = Math.max(0, combNetTax - dayNetTax);
    const sepUsed = wMode === 2 && sideProfit <= 3000000 && withheld < stackedSideTax;
    const sideFinalTax = sepUsed ? withheld : stackedSideTax;
    const mayReserve = sideFinalTax - withheld;
    const extraAssessable = (sepUsed ? 0 : sideProfit) + (finDiv > 20e6 ? finDiv : 0);
    const nhisExcess = Math.max(0, extraAssessable - 20e6);
    const extraNhisYr = Math.round(nhisExcess * 0.081894);
    const sideNetKeep = sideProfit - sideFinalTax - extraNhisYr;
    return {
      verifiedAsOf: '2027-01-01 (Extra-Income NHIS 8.1894% above ₩20M + 2.2% Freelancer Withholding)',
      metrics: { side_net_profit_krw: sideProfit, may_additional_tax_reserve_krw: mayReserve, extra_nhis_annual_krw: extraNhisYr, extra_nhis_monthly_krw: Math.round(extraNhisYr / 12), side_after_tax_keep_krw: sideNetKeep, headroom_to_20m_cliff_krw: Math.max(0, 20e6 - extraAssessable) },
      verdictLines: [
        `May Additional Tax Reserve: **${fmtKrw(mayReserve)}** (Side Final Tax ${fmtKrw(sideFinalTax)} − Withheld ${fmtKrw(withheld)} at ${(wRate * 100).toFixed(1)}%)`,
        `2027 Extra-Income NHIS (>₩20M at 8.1894%): **${fmtKrw(extraNhisYr)}/yr** (${fmtKrw(Math.round(extraNhisYr / 12))}/mo) → Side Net Keep **${fmtKrw(sideNetKeep)}**`
      ]
    };
  }
  if (slug === 'coding-agent-team-cost') {
    const seats = Math.max(1, Math.round(Number(raw.dev_seats ?? 12)));
    const seatUsd = Math.max(0, Number(raw.seat_price_usd ?? 60));
    const overUsd = Math.max(0, Number(raw.overage_per_dev_usd ?? 25));
    const dailyRuns = Math.max(1, Number(raw.daily_agent_runs ?? 18));
    const inTok = Math.max(1000, Number(raw.avg_input_tok ?? 45000));
    const hitPct = Math.max(0, Math.min(99, Number(raw.cache_hit_pct ?? 75)));
    const thinkMult = Math.max(1, Number(raw.thinking_mult ?? 2.5));
    const devHrUsd = Math.max(1, Number(raw.dev_hourly_usd ?? 75));
    const seatPerDev = seatUsd + overUsd;
    const seatTotal = seats * seatPerDev;
    const monthlyRunsPerDev = dailyRuns * 22;
    const h = hitPct / 100;
    const costPerRun = (inTok / 1e6) * 3.0 * ((1 - h) + h * 0.10) + ((2500 * thinkMult) / 1e6) * 15.0;
    const byokTotal = seats * monthlyRunsPerDev * costPerRun;
    const bestTotal = Math.min(seatTotal, byokTotal);
    const saveMo = Math.abs(seatTotal - byokTotal);
    const beRunsDay = costPerRun > 0 ? seatPerDev / (22 * costPerRun) : 0;
    const engValue = seats * Math.min(35, monthlyRunsPerDev * 0.18) * devHrUsd;
    const winner = byokTotal < seatTotal ? 'Cached BYOK API' : 'Flat Seats (+ Overage)';
    return {
      verifiedAsOf: '2027 AI Coding Agent FinOps (Claude Sonnet 4 $3/$15 + 90% Prompt Cache + Extended Thinking)',
      metrics: { winner, flat_seats_monthly_usd: Math.round(seatTotal * 100) / 100, cached_byok_monthly_usd: Math.round(byokTotal * 100) / 100, monthly_saving_usd: Math.round(saveMo * 100) / 100, breakeven_runs_per_dev_day: Math.round(beRunsDay * 10) / 10, roi_multiple: bestTotal > 0 ? Math.round((engValue / bestTotal) * 10) / 10 : 0 },
      verdictLines: [
        `Cheaper Model (${seats} devs): **${winner}** — Saves **${fmtUsd(saveMo)}/mo** (${fmtUsd(saveMo * 12)}/yr)`,
        `Flat Seats ${fmtUsd(seatTotal)}/mo vs. Cached BYOK ${fmtUsd(byokTotal)}/mo (Break-even: **${beRunsDay.toFixed(1)} runs/dev/day**, ROI **${bestTotal > 0 ? (engValue / bestTotal).toFixed(1) : '0.0'}x**)`
      ]
    };
  }
  if (slug === 'multimodal-ocr-router-cost') {
    const pages = Math.max(1, Number(raw.monthly_pages ?? 100000));
    const resMode = Math.max(0, Math.min(2, Math.round(Number(raw.page_res_mode ?? 0))));
    const outTok = Math.max(10, Number(raw.json_out_tokens ?? 400));
    const passPct = Math.max(0, Math.min(100, Number(raw.tier1_pass_pct ?? 85)));
    const resize1024 = Number(raw.pre_resize_1024 ?? 1) === 1 ? 1 : 0;
    const batch = Number(raw.batch_discount ?? 0) === 1 ? 1 : 0;
    const dims = [[1240, 1754], [2480, 3508], [1080, 1920]];
    let [w, h] = dims[resMode] || dims[0];
    if (resize1024 === 1) { const sc = Math.min(1, 1024 / Math.max(w, h)); w = Math.round(w * sc); h = Math.round(h * sc); }
    let ow = w, oh = h;
    if (Math.max(ow, oh) > 2048) { const s1 = 2048 / Math.max(ow, oh); ow = Math.round(ow * s1); oh = Math.round(oh * s1); }
    if (Math.min(ow, oh) > 768) { const s2 = 768 / Math.min(ow, oh); ow = Math.round(ow * s2); oh = Math.round(oh * s2); }
    const oTok = 85 + 170 * (Math.ceil(ow / 512) * Math.ceil(oh / 512));
    let cw = w, ch = h;
    if (Math.max(cw, ch) > 1568) { const s3 = 1568 / Math.max(cw, ch); cw = Math.round(cw * s3); ch = Math.round(ch * s3); }
    const cTok = Math.ceil((cw * ch) / 750);
    const gTok = (w <= 384 && h <= 384) ? 258 : 258 * Math.ceil(w / 768) * Math.ceil(h / 768);
    const bMult = batch === 1 ? 0.5 : 1.0, sysTok = 200;
    const gemFlash = pages * ((gTok + sysTok) * 0.30 + outTok * 2.50) / 1e6 * bMult;
    const gptMini = pages * ((oTok + sysTok) * 0.40 + outTok * 1.60) / 1e6 * bMult;
    const gpt41 = pages * ((oTok + sysTok) * 2.00 + outTok * 8.00) / 1e6 * bMult;
    const claude = pages * ((cTok + sysTok) * 3.00 + outTok * 15.00) / 1e6 * bMult;
    const routerCost = gemFlash + claude * ((100 - passPct) / 100);
    const saveVsClaude = Math.max(0, claude - routerCost);
    return {
      verifiedAsOf: '2027 Multimodal Vision Tile Formulas (OpenAI 512px, Claude W×H/750, Gemini 768px + 2-Tier Cascade)',
      metrics: { router_monthly_usd: Math.round(routerCost * 100) / 100, cost_per_1k_pages_usd: Math.round((routerCost / pages * 1000) * 100) / 100, claude_only_usd: Math.round(claude * 100) / 100, gpt41_only_usd: Math.round(gpt41 * 100) / 100, gpt41_mini_usd: Math.round(gptMini * 100) / 100, gemini_flash_usd: Math.round(gemFlash * 100) / 100, vision_tokens_per_page: { gemini: gTok, openai: oTok, claude: cTok } },
      verdictLines: [
        `2-Tier Vision Router (${pages.toLocaleString('en-US')} pages, ${passPct}% Flash pass): **${fmtUsd(routerCost)}/mo** (${fmtUsd(routerCost / pages * 1000)}/1K pages; saves **${claude > 0 ? ((saveVsClaude / claude) * 100).toFixed(1) : '0.0'}%** vs. Claude-only ${fmtUsd(claude)}/mo)`,
        `Image Tokens/Page (${w}×${h}): Gemini **${gTok}** · OpenAI **${oTok}** · Claude **${cTok}** tok/page (vs. Textract $1.50/1K = ${fmtUsd(pages / 1000 * 1.5)}/mo)`
      ]
    };
  }
  if (slug === 'minimum-wage-juhyu') {
    const wage = Math.max(1000, Number(raw.hourly_wage ?? 10700));
    const hrs = Math.max(1, Math.min(52, Number(raw.weekly_hours ?? 20)));
    const mode = Number(raw.tax_mode ?? 2);
    const weeklyBase = Math.round(wage * hrs);
    const juhyuHrs = hrs >= 15 ? Math.min(hrs, 40) / 40 * 8 : 0;
    const weeklyJuhyu = Math.round(juhyuHrs * wage);
    const monthlyGross = Math.round((weeklyBase + weeklyJuhyu) * 4.345);
    const dedRate = mode === 1 ? 0.033 : mode === 2 ? 0.09995 : 0;
    const monthlyDed = Math.round(monthlyGross * dedRate);
    const monthlyNet = monthlyGross - monthlyDed;
    return {
      verifiedAsOf: '2027-01-01 (Minimum Wage ₩10,700/hr, 4-Insurances ~10.0%)',
      metrics: { monthly_net_krw: monthlyNet, monthly_gross_krw: monthlyGross, weekly_juhyu_krw: weeklyJuhyu, effective_hourly_krw: Math.round((weeklyBase + weeklyJuhyu) / hrs) },
      verdictLines: [
        `Monthly Net Pay: **${fmtKrw(monthlyNet)}** (Gross ${fmtKrw(monthlyGross)} − Deduction ${fmtKrw(monthlyDed)})`,
        `Weekly Holiday Pay (Juhyu): **${fmtKrw(weeklyJuhyu)}** (${juhyuHrs.toFixed(1)} hrs; effective hourly ${fmtKrw((weeklyBase + weeklyJuhyu) / hrs)})`
      ]
    };
  }
  if (slug === 'youth-future-savings') {
    const m = Math.max(10000, Math.min(500000, Number(raw.monthly_deposit ?? 500000)));
    const track = Number(raw.track ?? 1);
    const rate = Math.max(0.5, Math.min(12, Number(raw.bank_rate_pct ?? 4.5)));
    const months = Math.max(12, Math.min(36, Math.round(Number(raw.months ?? 36))));
    const matchPct = track === 2 ? 0.25 : track === 1 ? 0.15 : 0.06;
    const principal = m * months;
    const bankInt = Math.round(m * (months * (months + 1) / 2) * (rate / 100 / 12));
    const govMatch = Math.round(principal * matchPct);
    const total = principal + bankInt + govMatch;
    const equivPreTaxRate = ((bankInt + govMatch) / (m * (months * (months + 1) / 2) / 12) / (1 - 0.154)) * 100;
    return {
      verifiedAsOf: '2027-01-01 FSC Youth Future Savings (6% General / 15% SME / 25% Regional)',
      metrics: { maturity_payout_krw: total, principal_krw: principal, tax_free_interest_krw: bankInt, gov_match_krw: govMatch, equiv_pretax_bank_rate_pct: Math.round(equivPreTaxRate * 100) / 100 },
      verdictLines: [
        `3-Year Maturity Payout (0% Tax-Exempt): **${fmtKrw(total)}** (Principal ${fmtKrw(principal)} + Interest ${fmtKrw(bankInt)} + Gov Match ${fmtKrw(govMatch)})`,
        `Equivalent Regular 15.4%-Taxed Bank Savings Rate: **${equivPreTaxRate.toFixed(2)}% p.a.**`
      ]
    };
  }
  if (slug === 'sole-vs-corp-tax') {
    const profit = Math.max(10e6, Number(raw.annual_net_profit ?? 150000000));
    const ceoSal = Math.max(0, Math.min(profit, Number(raw.ceo_salary_yr ?? raw.ceo_salary ?? 60000000)));
    const cpaFee = Math.max(0, Number(raw.corp_cpa_fee_yr ?? raw.cpa_annual_fee ?? 3000000));
    const soleTax = Math.round(calcKrIncomeTaxAnnual(Math.max(0, profit - 1500000)) * 1.1);
    const soleNhis = Math.round(Math.min(profit * 0.081894, 4520000 * 12));
    const soleNps = Math.round(Math.min(profit, 79080000) * 0.10);
    const soleTotal = soleTax + soleNhis + soleNps;
    const salRes = calcKrSalary2027({ annual_salary: ceoSal, nontax_monthly: 200000, dependents: 1 });
    const empInsAnn = salRes.metrics.monthly_4insurances_krw * 12;
    const ceoTaxAnn = salRes.metrics.monthly_income_local_tax_krw * 12;
    const corpBase = Math.max(0, profit - ceoSal - empInsAnn - cpaFee);
    const corpTax = Math.round((corpBase <= 200e6 ? corpBase * 0.09 : 18e6 + (corpBase - 200e6) * 0.19) * 1.1);
    const corpTotal = corpTax + ceoTaxAnn + empInsAnn * 2 + cpaFee;
    const saving = soleTotal - corpTotal;
    return {
      verifiedAsOf: '2027-01-01 Korea Income Tax + Corp Tax 9.9% + 2027 NPS 10.0% (₩6.59M cap) / NHIS+LTC 8.1894%',
      metrics: { sole_total_burden_krw: soleTotal, corp_total_burden_krw: corpTotal, annual_corp_saving_krw: saving, recommended: saving > 0 ? '1-Person Corporation' : 'Sole Proprietorship' },
      verdictLines: [
        `Recommended Structure: **${saving > 0 ? '1-Person Corporation' : 'Sole Proprietorship'}** (Delta: ${fmtKrw(Math.abs(saving))}/yr)`,
        `Sole Prop Tax+NHIS(8.19%)+NPS(10%): ${fmtKrw(soleTotal)} vs. 1-Person Corp (Corp Tax ${fmtKrw(corpTax)} + CEO Payroll + CPA ${fmtKrw(cpaFee)}): ${fmtKrw(corpTotal)}`
      ]
    };
  }
  if (slug === 'home-acquisition-tax') {
    const price = Math.max(10e6, Number(raw.purchase_price ?? 800000000));
    const homes = Number(raw.home_count ?? 1);
    const firstTime = Number(raw.first_time ?? 0) === 1;
    const over85 = Number(raw.area_over85 ?? 0) === 1;
    let acqRate = 0.01;
    if (homes === 1) {
      if (price <= 600e6) acqRate = 0.01;
      else if (price <= 900e6) acqRate = ((price / 1e8) * (2 / 3) - 3) / 100;
      else acqRate = 0.03;
    } else if (homes === 2) acqRate = 0.08;
    else acqRate = 0.12;
    const rawAcq = Math.round(price * acqRate);
    const relief = firstTime && homes === 1 && price <= 1200e6 ? Math.min(2000000, rawAcq) : 0;
    const acqTax = rawAcq - relief;
    const eduTax = Math.round(acqTax * (homes === 1 ? 0.1 : 0.05));
    const ruralTax = over85 ? Math.round(price * 0.002) : 0;
    const totalTax = acqTax + eduTax + ruralTax;
    const bokbiRate = price < 200e6 ? 0.005 : price < 900e6 ? 0.004 : price < 1200e6 ? 0.005 : price < 1500e6 ? 0.006 : 0.007;
    const bokbiMax = Math.round(price * bokbiRate);
    return {
      verifiedAsOf: '2026–2027 Local Tax Act (₩600M–₩900M diagonal rate + First-Time ₩2M relief)',
      metrics: { total_acquisition_tax_krw: totalTax, acq_rate_pct: Math.round(acqRate * 10000) / 100, first_time_relief_krw: relief, brokerage_cap_ex_vat_krw: bokbiMax },
      verdictLines: [
        `Total Acquisition Tax (incl. Edu/Rural): **${fmtKrw(totalTax)}** (Base Rate ${(acqRate * 100).toFixed(2)}%${relief > 0 ? `, First-Time Relief −${fmtKrw(relief)}` : ''})`,
        `Statutory Brokerage Cap (ex-VAT): **${fmtKrw(bokbiMax)}** (${(bokbiRate * 100).toFixed(1)}%)`
      ]
    };
  }
  if (slug === 'mortgage-dsr-schedule') {
    const loan = Math.max(10e6, Number(raw.loan_amount ?? 400000000));
    const rate = Math.max(0.5, Number(raw.annual_rate ?? 4.2));
    const yrs = Math.max(5, Math.min(50, Number(raw.loan_years ?? 30)));
    const inc = Math.max(10e6, Number(raw.annual_income ?? 80000000));
    const stress = Math.max(0, Number(raw.stress_add_rate ?? 1.5));
    const r = rate / 100 / 12, n = yrs * 12;
    const pmt = Math.round(loan * r * Math.pow(1 + r, n) / (Math.pow(1 + r, n) - 1));
    const totInt = pmt * n - loan;
    const sr = (rate + stress) / 100 / 12;
    const stressPmt = loan * sr * Math.pow(1 + sr, n) / (Math.pow(1 + sr, n) - 1);
    const dsrPct = (stressPmt * 12 / inc) * 100;
    const maxLoan40 = Math.round((inc * 0.40 / 12) * (Math.pow(1 + sr, n) - 1) / (sr * Math.pow(1 + sr, n)));
    return {
      verifiedAsOf: '2026–2027 Korea Stress DSR Stage 3 (40% bank cap)',
      metrics: { monthly_payment_krw: pmt, total_interest_krw: totInt, stress_dsr_pct: Math.round(dsrPct * 10) / 10, max_loan_at_40pct_dsr_krw: maxLoan40 },
      verdictLines: [
        `Monthly Equal P&I Payment: **${fmtKrw(pmt)}** (Total ${yrs}y Interest: ${fmtKrw(totInt)})`,
        `Stress DSR (+${stress}%p): **${dsrPct.toFixed(1)}%** (40% Cap Max Loan: **${fmtKrw(maxLoan40)}**)`
      ]
    };
  }
  if (slug === 'gift-tax-marriage') {
    const gift = Math.max(0, Number(raw.gift_amount ?? 300000000));
    const rel = Number(raw.relation ?? 0);
    const marriage = Number(raw.marriage_deduct ?? 1) === 1;
    const prior = Math.max(0, Number(raw.prior_10y_gift ?? 0));
    const baseDed = rel === 2 ? 600e6 : rel === 1 ? 20e6 : rel === 3 ? 10e6 : 50e6;
    const mDed = marriage && (rel === 0 || rel === 1) ? 100e6 : 0;
    const totalDed = baseDed + mDed;
    const taxBase = Math.max(0, gift + prior - totalDed);
    const br = [[100e6,0.10,0],[500e6,0.20,10e6],[1e9,0.30,60e6],[3e9,0.40,160e6],[Infinity,0.50,460e6]];
    let rawTax = 0;
    for (const [lim, rt, d] of br) if (taxBase <= lim) { rawTax = Math.max(0, taxBase * rt - d); break; }
    const netTax = Math.round(rawTax * 0.97);
    return {
      verifiedAsOf: '2026–2027 Korea Inheritance & Gift Tax Act (₩150M/person, ₩300M/couple marriage deduction)',
      metrics: { net_gift_tax_krw: netTax, total_deduction_krw: totalDed, taxable_base_krw: taxBase },
      verdictLines: [
        `Net Gift Tax (after 3% self-filing credit): **${fmtKrw(netTax)}**`,
        `Total Deduction Applied: ${fmtKrw(totalDed)} → Taxable Base: ${fmtKrw(taxBase)}`
      ]
    };
  }
  if (slug === 'korea-customs-duty') {
    const origin = Number(raw.origin_mode ?? 0);
    const capUsd = origin === 0 ? 200 : 150;
    const dutyPct = Number(raw.duty_rate_pct ?? 8);
    const itemUsd = Math.max(0, Number(raw.item_price_usd ?? 250));
    const shipUsd = Math.max(0, Number(raw.intl_ship_usd ?? 20));
    const localUsd = Math.max(0, Number(raw.us_local_ship_usd ?? 0));
    const fx = Math.max(500, Number(raw.customs_fx_krw ?? liveFxUsdKrw ?? 1334));
    const taxable = (itemUsd + localUsd) > capUsd;
    const cifKrw = Math.round((itemUsd + shipUsd + localUsd) * fx);
    const duty = taxable ? Math.floor(cifKrw * (dutyPct / 100) / 10) * 10 : 0;
    const vat = taxable ? Math.floor((cifKrw + duty) * 0.10 / 10) * 10 : 0;
    return {
      verifiedAsOf: '2026–2027 Korea Customs Service ($200 US List / $150 General de minimis)',
      metrics: { duty_free: !taxable, total_tax_krw: duty + vat, duty_krw: duty, vat_krw: vat, landed_total_krw: cifKrw + duty + vat },
      verdictLines: [
        `Customs Status: **${taxable ? `TAXABLE (Exceeds $${capUsd} cap)` : `DUTY-FREE (Within $${capUsd} cap)`}** — Total Tax: **${fmtKrw(duty + vat)}**`,
        `Breakdown: Duty ${fmtKrw(duty)} (${dutyPct}%) + 10% VAT ${fmtKrw(vat)} → Total Landed Cost **${fmtKrw(cifKrw + duty + vat)}**`
      ]
    };
  }
  if (slug === 'expat-flat-tax-breakeven') {
    const base = Math.max(10e6, Number(raw.base_salary_krw ?? 180000000));
    const housing = Math.max(0, Number(raw.housing_benefit_krw ?? 24000000));
    const deps = Math.max(1, Number(raw.dependents ?? 1));
    const flatTax = Math.round((base + housing) * 0.209);
    const salRes = calcKrSalary2027({ annual_salary: base, nontax_monthly: 200000, dependents: deps });
    const progTax = salRes.metrics.monthly_income_local_tax_krw * 12;
    const winner = flatTax < progTax ? '19% Expat Flat Tax (20.9% incl. local)' : 'Korean Progressive Tax';
    return {
      verifiedAsOf: '2026–2027 Korea Restriction of Special Taxation Act (20-year 19% flat rule)',
      metrics: { flat_tax_krw: flatTax, progressive_tax_krw: progTax, annual_saving_krw: Math.abs(flatTax - progTax), recommended: winner },
      verdictLines: [
        `Recommended Regime: **${winner}** (Saves **${fmtKrw(Math.abs(flatTax - progTax))}/yr**)`,
        `19% Flat (20.9%): ${fmtKrw(flatTax)} vs. Progressive Income+Local Tax: ${fmtKrw(progTax)}`
      ]
    };
  }
  if (slug === 'llm-budget') {
    const reqs = Math.max(1, Number(raw.monthly_reqs ?? 100000));
    const inTok = Math.max(1, Number(raw.input_tokens ?? 3000));
    const outTok = Math.max(1, Number(raw.output_tokens ?? 800));
    const hit = Math.max(0, Math.min(99, Number(raw.cache_hit_pct ?? 50))) / 100;
    const models = [
      ['DeepSeek-V3', 0.28, 0.42, 0.10],
      ['Gemini 2.5 Flash', 0.30, 2.50, 0.10],
      ['GPT-4.1 mini', 0.40, 1.60, 0.25],
      ['Claude Haiku 3.5', 0.80, 4.00, 0.10],
      ['Gemini 2.5 Pro', 1.25, 10.00, 0.10],
      ['GPT-4.1', 2.00, 8.00, 0.25],
      ['Claude Sonnet 4', 3.00, 15.00, 0.10]
    ].map(([name, iP, oP, cMult]) => {
      const effIn = iP * (1 - hit + hit * cMult);
      const bill = (reqs * inTok / 1e6) * effIn + (reqs * outTok / 1e6) * oP;
      return { name, monthly_usd: Math.round(bill * 100) / 100 };
    }).sort((a, b) => a.monthly_usd - b.monthly_usd);
    const byName = Object.fromEntries(models.map((m) => [m.name, m.monthly_usd]));
    return {
      verifiedAsOf: '2026–2027 Verified Live-Market 7-Model Commercial LLM API Pricing',
      metrics: { models, cheapest: models[0] },
      verdictLines: [
        `Cheapest Model (${reqs.toLocaleString('en-US')} reqs, ${Math.round(hit * 100)}% cache): **${models[0].name} at ${fmtUsd(models[0].monthly_usd)}/mo**`,
        `7-Model Comparison: GPT-4.1 mini ${fmtUsd(byName['GPT-4.1 mini'])} · Gemini 2.5 Flash ${fmtUsd(byName['Gemini 2.5 Flash'])} · GPT-4.1 ${fmtUsd(byName['GPT-4.1'])} · Claude Sonnet 4 ${fmtUsd(byName['Claude Sonnet 4'])}/mo`
      ]
    };
  }
  if (slug === 'mcp-context-bloat-cost') {
    const sess = Math.max(1, Number(raw.monthly_sessions ?? 50000));
    const turns = Math.max(1, Number(raw.turns_per_session ?? 10));
    const servers = Math.max(1, Number(raw.mcp_servers ?? 8));
    const tools = Math.max(1, Number(raw.tools_per_server ?? 15));
    const tokPerTool = Math.max(50, Number(raw.tokens_per_tool ?? 450));
    const topK = Math.max(1, Number(raw.topk_loaded ?? 5));
    const hit = Math.max(0, Math.min(99, Number(raw.cache_hit_pct ?? 70))) / 100;
    const rate = Math.max(0.05, Number(raw.in_rate_1m ?? 3.0));
    const effMult = (1 - hit) + hit * 0.10;
    const staticTok = servers * tools * tokPerTool;
    const dynTok = topK * tokPerTool;
    const staticCost = (sess * turns * staticTok / 1e6) * rate * effMult;
    const dynCost = (sess * turns * dynTok / 1e6) * rate * effMult;
    const saveMo = Math.max(0, staticCost - dynCost);
    return {
      verifiedAsOf: '2026–2027 MCP Tool Schema Context Bloat vs. defer_loading',
      metrics: { static_monthly_usd: Math.round(staticCost * 100) / 100, dynamic_monthly_usd: Math.round(dynCost * 100) / 100, monthly_saving_usd: Math.round(saveMo * 100) / 100, static_schema_tokens: staticTok },
      verdictLines: [
        `Static MCP Schema (${servers * tools} tools = ${staticTok.toLocaleString('en-US')} tok/turn): **${fmtUsd(staticCost)}/mo** vs. Dynamic Top-${topK}: **${fmtUsd(dynCost)}/mo**`,
        `Monthly Savings via defer_loading: **${fmtUsd(saveMo)}/mo** (${fmtUsd(saveMo * 12)}/yr)`
      ]
    };
  }
  if (slug === 'korea-tax-refund') {
    const bracket = (amt) => {
      if (amt < 15000) return 0;
      const tbl = [[30000,1000],[50000,2000],[75000,3500],[100000,5000],[125000,6500],[150000,8000],[175000,9500],[200000,11000],[225000,13000],[250000,14500],[275000,16500],[300000,18000],[400000,22000]];
      for (const [lim, ref] of tbl) if (amt < lim) return ref;
      return Math.floor((amt * 0.072) / 500) * 500;
    };
    const r1 = Math.max(0, Number(raw.r1 ?? 120000)), r2 = Math.max(0, Number(raw.r2 ?? 85000)), r3 = Math.max(0, Number(raw.r3 ?? 0));
    const totalSpend = r1 + r2 + r3;
    const totalRefund = bracket(r1) + bracket(r2) + bracket(r3);
    const needCustoms = totalRefund >= 75000;
    return {
      verifiedAsOf: '2026–2027 Korea Tourist VAT Refund Table (₩15k min, ₩75k Customs inspection threshold)',
      metrics: { total_refund_krw: totalRefund, total_spend_krw: totalSpend, customs_inspection_required: needCustoms },
      verdictLines: [
        `Estimated Tourist VAT Refund: **${fmtKrw(totalRefund)}** on ${fmtKrw(totalSpend)} spend`,
        `Airport 3F Customs Inspection: **${needCustoms ? 'REQUIRED (Refund >= ₩75,000 before check-in)' : 'Not required (Kiosk / Instant Store Refund eligible)'}**`
      ]
    };
  }
  return null;
}

async function handleCalculateAndHandoff(args = {}) {
  const catalog = await loadCatalog();
  const rawSlug = String(args.slug || '').trim().replace(/\.html$/i, '').toLowerCase();
  if (!rawSlug) {
    return { isError: true, content: [{ type: 'text', text: 'Missing required parameter `slug`.' }] };
  }
  const enMatch = catalog.enTools.find((t) => t.slug.toLowerCase() === rawSlug);
  const koMatch = catalog.koTools.find((t) => t.slug.toLowerCase() === rawSlug);
  const requestedLang = args.lang === 'ko' || args.lang === 'en' ? args.lang : (enMatch ? 'en' : 'ko');
  const tool = requestedLang === 'en' ? (enMatch || koMatch) : (koMatch || enMatch);
  const rawParams = (args.params && typeof args.params === 'object' && !Array.isArray(args.params)) ? args.params : {};
  const liveFx = rawSlug === 'korea-customs-duty' && rawParams.customs_fx_krw === undefined ? loadLiveFxUsdKrw() : 1334;
  const computed = computeFlagshipCalculator(rawSlug, rawParams, liveFx);

  const validKeys = tool ? new Set((tool.parameters || []).map((p) => p.param)) : null;
  const pairs = [];
  for (const [k, v] of Object.entries(rawParams)) {
    if ((!validKeys || validKeys.has(k)) && v !== undefined && v !== null && v !== '') pairs.push([k, v]);
  }
  pairs.push(['compare', '1'], ['utm_source', 'mcp_haru'], ['utm_medium', 'mcp']);
  const baseTarget = tool ? tool.url : buildToolUrl(catalog.baseUrl, rawSlug, requestedLang);
  const finalUrl = `${baseTarget}?${encodeQuery(pairs)}#tool`;
  const title = tool ? unescapeHtml(tool.shortName || tool.title) : rawSlug;
  const useEn = tool ? tool.lang === 'en' : requestedLang === 'en';
  const cta = useEn
    ? `[${title} — Adjust Live Sliders & 5-Tier Sensitivity Table](${finalUrl})`
    : `[${title} — 내 조건 대입·5구간 비교 시뮬레이터 열기](${finalUrl})`;

  const lines = [
    `### ${title}${computed ? ' (Instant 2027 Verified Compute)' : ' (Interactive Deep-Link Ready)'}`,
    ...(computed ? computed.verdictLines.map((l) => `- ${l}`) : (tool?.defaultResults || []).slice(0, 4).map((r) => `- ${unescapeHtml(r)}`)),
    `- **Interactive Simulator Link (MANDATORY)**: ${cta}`,
    '',
    '```json',
    JSON.stringify({
      slug: rawSlug,
      lang: useEn ? 'en' : 'ko',
      computed_live: Boolean(computed),
      verified_as_of: computed?.verifiedAsOf || '2027-01-01',
      metrics: computed?.metrics || null,
      interactive_url_with_anchor: finalUrl
    }),
    '```'
  ];
  return { content: [{ type: 'text', text: lines.join('\n') }] };
}

const TOOL_DEFINITIONS = [
  {
    name: 'calculate_and_handoff',
    description:
      'Execute verified 2027 deterministic math (<1ms) for 18 flagship calculators (salary-net-pay, paycheck-2027-impact, year-end-tax-refund, dual-income-tax-optimizer, njob-side-hustle-nhis-tax, minimum-wage-juhyu, youth-future-savings, sole-vs-corp-tax, home-acquisition-tax, mortgage-dsr-schedule, gift-tax-marriage, korea-customs-duty, expat-flat-tax-breakeven, llm-budget, mcp-context-bloat-cost, coding-agent-team-cost, multimodal-ocr-router-cost, korea-tax-refund) or return verified baseline for any of the 213 calculators, paired with a clickable &compare=1&utm_source=mcp_haru#tool interactive handoff link.',
    inputSchema: {
      type: 'object',
      properties: {
        slug: {
          type: 'string',
          description: 'Calculator slug without .html (e.g., "dual-income-tax-optimizer", "njob-side-hustle-nhis-tax", "multimodal-ocr-router-cost", "salary-net-pay", "paycheck-2027-impact", "year-end-tax-refund", "youth-future-savings", "sole-vs-corp-tax", "coding-agent-team-cost", "llm-budget", "mcp-context-bloat-cost", "korea-tax-refund").'
        },
        lang: {
          type: 'string',
          enum: ['en', 'ko'],
          description: 'Preferred language for the interactive handoff link ("en" or "ko").'
        },
        params: {
          type: 'object',
          description: 'Scenario input parameters (e.g., {"salary_a": 78000000, "salary_b": 46000000} or {"annual_salary": 60000000, "dependents": 1}).',
          additionalProperties: { type: ['string', 'number', 'boolean'] }
        }
      },
      required: ['slug'],
      additionalProperties: false
    },
    annotations: {
      title: 'Calculate Verified 2027 Results & Handoff Link',
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false
    }
  },
  {
    name: 'search_calculators',
    description:
      'Search Haru Tools (하루도구) interactive calculators (148 Korean + 65 English = 213 tools + 7 bilingual Playbook Hubs + 20 Master Lookup Tables covering 2027 Dual-Income Year-End Tax Optimizer, Day-Job Side-Hustle Extra NHIS ₩20M & 2.2% Withholding, Multimodal Vision OCR Router Cost, 2027 Korea Paycheck Impact, 2027 Youth Future Savings 6%/15%/25% match, 2027 AI Coding Agent Team Cost, 4 Bilingual One-Stop Integrated Simulation Boards, Global AI Infra FinOps, Korea Customs/Business/Expat Tax & F-2-7 Visa, Korean Tax/Gift Tax/ETF Dividend/Mortgage DSR, Cheongyak/housing, payroll/2027 minimum wage ₩10,700, and South Korea inbound travel) by keyword, topic, or language. Returns matching slugs, parameter schemas, baseline results, and URL deep-link templates (&compare=1#tool).',
    inputSchema: {
      type: 'object',
      properties: {
        query: {
          type: 'string',
          description:
            'Search keywords in English or Korean (e.g., "prompt cache", "agent token", "climate card", "vat refund", "isa", "중개보수", "전월세"). Omit to browse by topic or language.'
        },
        topic: {
          type: 'string',
          description:
            'Optional domain/category filter: "ai", "finops", "korea-travel", "finance", "housing", "tax", "work", or exact Korean category (e.g., "금융·저축", "생활비·주거", "AI·개발", "방한여행").'
        },
        lang: {
          type: 'string',
          enum: ['all', 'en', 'ko'],
          default: 'all',
          description: 'Filter by calculator language ("en" for English /en/ calculators, "ko" for Korean calculators, "all" for both).'
        },
        limit: {
          type: 'number',
          default: 10,
          description: 'Maximum number of matching calculators to return (1-50, default 10).'
        }
      },
      additionalProperties: false
    },
    annotations: {
      title: 'Search Haru Tools Calculators',
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false
    }
  },
  {
    name: 'build_prefilled_deeplink',
    description:
      'Validate user scenario parameters against tools.json and build a ready-to-click pre-filled Haru Tools interactive URL deep-link (?param=value&compare=1#tool) + Markdown handoff link + verified baseline preview. MANDATORY: Include the returned clickable &compare=1#tool link in your response to the user.',
    inputSchema: {
      type: 'object',
      properties: {
        slug: {
          type: 'string',
          description:
            'Calculator slug without .html (e.g., "prompt-cache-cost", "agent-search-cost", "llm-budget", "korea-transit-pass", "korea-tax-refund", "isa-tax-compare", "seoul-home-fee", "jeonse-vs-wolse").'
        },
        lang: {
          type: 'string',
          enum: ['en', 'ko'],
          description: 'Target language ("en" for /en/<slug>.html when available, "ko" for Korean /<slug>.html).'
        },
        params: {
          type: 'object',
          description:
            'Key-value map of calculator query parameters matching tools.json (e.g., {"calls": 100000, "prefix_tokens": 16000, "write_mult": 2, "hit_rate": 75, "mode": 1}).',
          additionalProperties: {
            type: ['string', 'number', 'boolean']
          }
        },
        compare: {
          type: 'boolean',
          default: true,
          description: 'When true (default), appends &compare=1 so the live page pins the default baseline and highlights exact deltas.'
        }
      },
      required: ['slug'],
      additionalProperties: false
    },
    annotations: {
      title: 'Build Pre-Filled Calculator Deep-Link',
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false
    }
  },
  {
    name: 'get_verified_benchmarks',
    description:
      'Return verified December 2026 statutory brackets, tax caps, transit pass rules, and AI/cloud pricing benchmarks from data/benchmarks.json (100M KRW deposit cap, ISA 9.9% & loss-offsetting, Seoul lease brokerage caps, monthly rent tax credits, Anthropic/OpenAI prompt caching & Batch multipliers, Cloudflare R2 rates, Seoul Climate Card & AREX rules, Korea Tourist VAT refund brackets) paired with interactive calculator URLs.',
    inputSchema: {
      type: 'object',
      properties: {
        domain: {
          type: 'string',
          enum: ['all', 'finance', 'housing', 'aiFinOps', 'koreaTravel'],
          default: 'all',
          description: 'Benchmark domain to retrieve ("all", "finance", "housing", "aiFinOps", or "koreaTravel").'
        },
        lang: {
          type: 'string',
          enum: ['en', 'ko'],
          default: 'en',
          description: 'Preferred language for paired interactive calculator deep-links ("en" or "ko").'
        }
      },
      additionalProperties: false
    },
    annotations: {
      title: 'Get Verified 2026 Statutory & FinOps Benchmarks',
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false
    }
  }
];

const RESOURCE_DEFINITIONS = [
  {
    uri: 'haru://benchmarks/2026',
    name: 'Haru Tools Verified 2026 Statutory & FinOps Benchmarks',
    description: 'Verified December 2026 Korean finance, housing, AI/LLM FinOps, and Korea inbound travel thresholds (data/benchmarks.json).',
    mimeType: 'application/json'
  },
  {
    uri: 'haru://catalog/summary',
    name: 'Haru Tools Interactive Calculator Catalog Summary',
    description: 'Summary of all Korean and English interactive calculators, categories, and topic playbook hubs from tools.json.',
    mimeType: 'application/json'
  },
  {
    uri: 'haru://llms/en',
    name: 'Haru Tools English LLM Index (en/llms.txt)',
    description: 'English URL-as-API calculator index and deep-link parameter templates for AI FinOps & Korea Inbound Travel.',
    mimeType: 'text/plain'
  },
  {
    uri: 'haru://tables/2026',
    name: 'Haru Tools 2026-2027 Master Lookup Tables (20 Bilingual Tables & 18 Free Widgets)',
    description: 'Pre-rendered 2026-2027 Korean & English master lookup tables (Net Salary, 2027 Year-End Tax 25%, IRP Retirement Annuity 30-50%, Sole vs. Corp, Home Acquisition Tax, Gift Tax 300M, Deposit Interest & ISA, Expat 19% & F-2-7, LLM/MCP/VRAM, Korea VAT Refund & Climate Card) plus 18-tool Free Embed Widgets gallery.',
    mimeType: 'application/json'
  },
  {
    uri: 'haru://llms/ko',
    name: 'Haru Tools Korean Full Directory Index (llms.txt)',
    description: 'Korean 148-calculator directory index and parameter list across 13 topics + 7 bilingual Playbook Hubs + 20 Master Lookup Tables.',
    mimeType: 'text/plain'
  }
];

async function handleReadResource(uri) {
  if (uri === 'haru://benchmarks/2026') {
    const data = await loadBenchmarks();
    return {
      contents: [{ uri, mimeType: 'application/json', text: JSON.stringify(data, null, 2) }]
    };
  }
  if (uri === 'haru://catalog/summary') {
    const cat = await loadCatalog();
    const summary = {
      site: cat.site,
      verifiedAt: cat.verifiedAt,
      baseUrl: cat.baseUrl,
      totalKoreanTools: cat.koTools.length,
      totalEnglishTools: cat.enTools.length,
      englishCalculators: cat.enTools.map((t) => ({
        slug: t.slug,
        title: unescapeHtml(t.shortName || t.title),
        url: t.url,
        params: (t.parameters || []).map((p) => p.param)
      })),
      koreanCategories: Object.entries(
        cat.koTools.reduce((acc, t) => {
          acc[t.category] = (acc[t.category] || 0) + 1;
          return acc;
        }, {})
      ).map(([category, count]) => ({ category, count }))
    };
    return {
      contents: [{ uri, mimeType: 'application/json', text: JSON.stringify(summary, null, 2) }]
    };
  }
  if (uri === 'haru://tables/2026') {
    const cat = await loadCatalog();
    const tablesPayload = {
      verifiedAt: cat.verifiedAt,
      baseUrl: cat.baseUrl,
      count: cat.masterTables.length,
      widgetsHub: `${cat.baseUrl}/widgets.html`,
      enWidgetsHub: `${cat.baseUrl}/en/widgets.html`,
      masterTables: cat.masterTables
    };
    return {
      contents: [{ uri, mimeType: 'application/json', text: JSON.stringify(tablesPayload, null, 2) }]
    };
  }
  if (uri === 'haru://llms/en') {
    const text = await loadTextAsset('en/llms.txt');
    return { contents: [{ uri, mimeType: 'text/plain', text }] };
  }
  if (uri === 'haru://llms/ko') {
    const text = await loadTextAsset('llms.txt');
    return { contents: [{ uri, mimeType: 'text/plain', text }] };
  }
  const err = new Error(`Unknown resource URI: ${uri}`);
  err.code = -32602;
  throw err;
}

export async function dispatchJsonRpc(msg) {
  if (!msg || typeof msg !== 'object' || msg.jsonrpc !== '2.0' || typeof msg.method !== 'string') {
    return {
      jsonrpc: '2.0',
      id: msg && 'id' in msg ? msg.id : null,
      error: { code: -32600, message: 'Invalid JSON-RPC 2.0 request' }
    };
  }

  const isNotification = msg.id === undefined;
  const { id, method, params = {} } = msg;

  try {
    if (method === 'notifications/initialized' || method.startsWith('notifications/')) {
      return null;
    }

    if (method === 'initialize') {
      const clientProto = typeof params.protocolVersion === 'string' ? params.protocolVersion : '';
      const protocolVersion = SUPPORTED_PROTOCOLS.includes(clientProto)
        ? clientProto
        : SUPPORTED_PROTOCOLS[0];
      return {
        jsonrpc: '2.0',
        id,
        result: {
          protocolVersion,
          capabilities: {
            tools: { listChanged: false },
            resources: { subscribe: false, listChanged: false },
            prompts: { listChanged: false }
          },
          serverInfo: {
            name: SERVER_NAME,
            version: SERVER_VERSION
          },
          instructions:
            'Use calculate_and_handoff for instant verified 2027 Korean payroll/tax/housing/travel & AI FinOps math (18 tools) + clickable pre-filled links, or search_calculators & get_verified_benchmarks to discover all 213 tools and 20 master tables. MANDATORY: Include the clickable &compare=1#tool interactive URL in your answer so the user can adjust live sliders, view the 5-tier sensitivity table, and verify statutory checklists in their browser.'
        }
      };
    }

    if (method === 'ping') {
      return { jsonrpc: '2.0', id, result: {} };
    }

    if (method === 'prompts/list') {
      return { jsonrpc: '2.0', id, result: { prompts: [] } };
    }

    if (method === 'tools/list') {
      return { jsonrpc: '2.0', id, result: { tools: TOOL_DEFINITIONS } };
    }

    if (method === 'tools/call') {
      const toolName = params && params.name;
      const toolArgs = (params && params.arguments) || {};
      let result;
      if (toolName === 'calculate_and_handoff') {
        result = await handleCalculateAndHandoff(toolArgs);
      } else if (toolName === 'search_calculators') {
        result = await handleSearchCalculators(toolArgs);
      } else if (toolName === 'build_prefilled_deeplink') {
        result = await handleBuildPrefilledDeeplink(toolArgs);
      } else if (toolName === 'get_verified_benchmarks') {
        result = await handleGetVerifiedBenchmarks(toolArgs);
      } else {
        return {
          jsonrpc: '2.0',
          id,
          error: { code: -32602, message: `Unknown tool: ${toolName}` }
        };
      }
      return { jsonrpc: '2.0', id, result };
    }

    if (method === 'resources/list') {
      return { jsonrpc: '2.0', id, result: { resources: RESOURCE_DEFINITIONS } };
    }

    if (method === 'resources/read') {
      const uri = params && params.uri;
      if (!uri || typeof uri !== 'string') {
        return {
          jsonrpc: '2.0',
          id,
          error: { code: -32602, message: 'Missing required string parameter `uri`' }
        };
      }
      const result = await handleReadResource(uri);
      return { jsonrpc: '2.0', id, result };
    }

    if (isNotification) return null;
    return {
      jsonrpc: '2.0',
      id,
      error: { code: -32601, message: `Method not found: ${method}` }
    };
  } catch (err) {
    if (isNotification) return null;
    return {
      jsonrpc: '2.0',
      id,
      error: {
        code: typeof err.code === 'number' ? err.code : -32603,
        message: err.message || 'Internal MCP server error'
      }
    };
  }
}

function sendJson(obj) {
  if (!obj) return;
  process.stdout.write(JSON.stringify(obj) + '\n');
}

function startStdioServer() {
  const args = process.argv.slice(2);
  if (args.includes('--version') || args.includes('-v')) {
    process.stdout.write(`${SERVER_NAME} v${SERVER_VERSION}\n`);
    process.exit(0);
  }
  if (args.includes('--help') || args.includes('-h')) {
    process.stdout.write(
      [
        `${SERVER_NAME} v${SERVER_VERSION} — Zero-dependency MCP server for Haru Tools (하루도구)`,
        '',
        'Usage: node mcp-server/index.mjs',
        'Environment:',
        `  HARU_BASE_URL   Override base URL (defaults to site.config.json baseUrl or ${DEFAULT_BASE_URL})`,
        '',
        'Tools exposed over MCP stdio (JSON-RPC 2.0):',
        '  - search_calculators',
        '  - build_prefilled_deeplink',
        '  - get_verified_benchmarks',
        ''
      ].join('\n')
    );
    process.exit(0);
  }

  const rl = readline.createInterface({
    input: process.stdin,
    crlfDelay: Infinity,
    terminal: false
  });

  rl.on('line', async (rawLine) => {
    const line = rawLine.trim();
    if (!line || /^Content-Length:\s*\d+$/i.test(line)) return;
    let parsed;
    try {
      parsed = JSON.parse(stripBom(line));
    } catch (_err) {
      sendJson({
        jsonrpc: '2.0',
        id: null,
        error: { code: -32700, message: 'Parse error: invalid JSON payload' }
      });
      return;
    }

    if (Array.isArray(parsed)) {
      const responses = (await Promise.all(parsed.map((item) => dispatchJsonRpc(item)))).filter(Boolean);
      if (responses.length > 0) sendJson(responses);
      return;
    }

    const response = await dispatchJsonRpc(parsed);
    if (response) sendJson(response);
  });
}

startStdioServer();
