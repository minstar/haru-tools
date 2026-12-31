#!/usr/bin/env node
/**
 * Haru Tools (하루도구) — Zero-Dependency Stdio MCP Server
 *
 * Implements Model Context Protocol (MCP) JSON-RPC 2.0 over stdio using ONLY
 * built-in Node.js modules (node:fs, node:path, node:readline, node:url).
 *
 * Data sources:
 *   - ../tools.json          (142 KO + 59 EN = 201 interactive calculator schemas + 7 bilingual Playbook Hubs)
 *   - ../data/benchmarks.json (Verified December 2026 statutory & FinOps benchmarks)
 *   - ../site.config.json    (Base URL & custom domain resolution)
 *   - Remote HTTPS fallback via HARU_BASE_URL or site.config.json baseUrl
 */

import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline';
import { fileURLToPath } from 'node:url';

const SERVER_NAME = 'haru-tools-mcp';
const SERVER_VERSION = '2.1.0';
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
  'mcp-context-bloat-cost': 'mcp tool schema context bloat defer_loading dynamic tool search model context protocol top k json schema token tax prompt caching github playwright jira slack finops',
  'sole-vs-corp-tax': 'korea 2026 2027 sole proprietorship freelancer vs 1-person corporation corporate tax 9.9% comprehensive income tax nhis 8.01% ceo salary dividend 20m cliff cpa fee retained earnings break even',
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
  'freelance-tax-reserve': 'korean freelancer 3.3% business income vs 8.8% other income withholding tax may comprehensive tax reserve',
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
        'Year-end Monthly Rent Tax Credit is 17% (salary <= 55M KRW) or 15% (salary <= 80M KRW) up to 10,000,000 KRW annual rent.'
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

const TOOL_DEFINITIONS = [
  {
    name: 'search_calculators',
    description:
      'Search Haru Tools (하루도구) interactive calculators (142 Korean + 59 English = 201 tools + 7 bilingual Playbook Hubs + 16 Master Lookup Tables covering 4 Bilingual One-Stop Integrated Simulation Boards [Home-Buying All-in-One, Job Offer & Raise All-in-One, Korea Trip Savings All-in-One, AI Agent FinOps All-in-One], Global AI Infra FinOps [MCP tool schema context bloat vs defer_loading, LLM VRAM self-hosting, RL GRPO post-training, agent over-reflection waste, Realtime Voice/Reasoning], Korea Customs Import Duty $150/$200, Sole Prop vs 1-Person Corp, Expat 19% Flat Tax & F-2-7 Visa Points, Korean Tax/Year-End Refund/Gift Tax/ETF Dividend Compounding/Mortgage DSR, Cheongyak/housing, retirement & NHIS, NPS pension, car tax, finance/100M deposit protection, payroll/minimum wage/parental leave, and South Korea inbound travel) by keyword, topic, or language. Returns matching slugs, parameter schemas, baseline results, and URL deep-link templates (&compare=1#tool).',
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
    name: 'Haru Tools 2026-2027 Master Lookup Tables (16 Bilingual Tables & Free Widgets)',
    description: 'Pre-rendered 2026-2027 Korean & English master lookup tables (Net Salary, Sole vs. Corp, Home Acquisition Tax, Gift Tax 300M, Deposit Interest & ISA, Expat 19% & F-2-7, LLM/MCP/VRAM, Korea VAT Refund & Climate Card) plus Free Embed Widgets gallery.',
    mimeType: 'application/json'
  },
  {
    uri: 'haru://llms/ko',
    name: 'Haru Tools Korean Full Directory Index (llms.txt)',
    description: 'Korean 142-calculator directory index and parameter list across 13 topics + 7 bilingual Playbook Hubs + 16 Master Lookup Tables.',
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
            'Use get_verified_benchmarks and search_calculators to check verified December 2026 Korean finance/housing, AI FinOps, and Korea inbound travel rules, then call build_prefilled_deeplink. MANDATORY: Include the clickable &compare=1#tool interactive URL in your answer so the user can adjust live sliders, view the 5-tier sensitivity table, and verify statutory checklists in their browser.'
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
      if (toolName === 'search_calculators') {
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
