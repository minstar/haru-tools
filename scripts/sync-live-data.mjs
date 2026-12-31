#!/usr/bin/env node
/**
 * Haru Tools (하루도구) — Zero-Dependency ESM Node.js (>=18) Daily Public & Market Data Sync Pipeline
 * Equivalent to scripts/sync-live-data.py:
 *   1. Zero-Key Always-Active Live Feeds:
 *      - Live FX rates (USD/KRW, JPY/KRW, EUR/KRW, CNY/KRW) from open.er-api.com
 *      - Frontier LLM API token pricing verification from BerriAI/litellm open-source registry
 *   2. Optional Public Data Portal (data.go.kr & FSS Finlife) Feeds when env vars are set:
 *      - DATA_GO_KR_API_KEY: ApplyHome APT notices + top sale price by unit type
 *      - FINLIFE_API_KEY: FSS Finlife bank deposit & mortgage rates
 * Writes UTF-8 JSON with KST (UTC+9) verifiedDate to:
 *   - data/live-market.json & api/v1/live-market.json
 *   - data/cheongyak-radar.json & api/v1/cheongyak-radar.json
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const DATA_DIR = path.join(ROOT, 'data');
const API_V1_DIR = path.join(ROOT, 'api', 'v1');

const KST_OFFSET_MS = 9 * 60 * 60 * 1000;

function getKstDateString(offsetDays = 0) {
  const nowKst = new Date(Date.now() + KST_OFFSET_MS + offsetDays * 86400000);
  return nowKst.toISOString().slice(0, 10);
}

function roundTo(num, decimals) {
  const factor = 10 ** decimals;
  return Math.round((Number(num) + Number.EPSILON) * factor) / factor;
}

async function fetchJson(url, timeoutMs = 20000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const resp = await fetch(url, {
      method: 'GET',
      headers: {
        'User-Agent': 'HaruTools-LiveDataSync/1.0 (+https://minstar.github.io/haru-tools/)',
        Accept: 'application/json',
      },
      signal: controller.signal,
    });
    if (!resp.ok) {
      throw new Error(`HTTP ${resp.status} ${resp.statusText}`);
    }
    return await resp.json();
  } catch (err) {
    console.warn(`[WARN] fetchJson failed (${url.slice(0, 90)}...): ${err && err.message ? err.message : err}`);
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function syncFxRates(prevFx) {
  const raw = await fetchJson('https://open.er-api.com/v6/latest/USD', 20000);
  if (raw && typeof raw === 'object' && raw.result === 'success' && raw.rates && typeof raw.rates === 'object') {
    const rates = raw.rates;
    const krw = Number(rates.KRW ?? 1400.0);
    const jpy = Number(rates.JPY ?? 154.0);
    const eur = Number(rates.EUR ?? 0.94);
    const cny = Number(rates.CNY ?? 7.25);
    if (Number.isFinite(krw) && krw > 0) {
      return {
        source: 'open.er-api.com',
        updatedAt: new Date().toISOString().replace(/\.\d{3}Z$/, 'Z'),
        usd_krw: roundTo(krw, 2),
        jpy100_krw: Number.isFinite(jpy) && jpy > 0 ? roundTo((krw / jpy) * 100.0, 2) : 910.0,
        eur_krw: Number.isFinite(eur) && eur > 0 ? roundTo(krw / eur, 2) : 1490.0,
        cny_krw: Number.isFinite(cny) && cny > 0 ? roundTo(krw / cny, 2) : 193.0,
      };
    }
  }
  return prevFx;
}

async function syncLitellmPrices(prevModels) {
  const url = 'https://raw.githubusercontent.com/BerriAI/litellm/main/model_prices_and_context_window.json';
  const raw = await fetchJson(url, 25000);
  const prevById = new Map();
  if (Array.isArray(prevModels)) {
    for (const m of prevModels) {
      if (m && typeof m === 'object' && m.id) prevById.set(m.id, m);
    }
  }

  const targets = [
    ['gpt-4.1', 'GPT-4.1', ['gpt-4.1', 'openai/gpt-4.1'], { input_usd_per_1m: 2.0, output_usd_per_1m: 8.0, cache_read_usd_per_1m: 0.5 }],
    ['gpt-4.1-mini', 'GPT-4.1 mini', ['gpt-4.1-mini', 'openai/gpt-4.1-mini'], { input_usd_per_1m: 0.4, output_usd_per_1m: 1.6, cache_read_usd_per_1m: 0.1 }],
    ['claude-sonnet-4-20250514', 'Claude Sonnet 4', ['claude-sonnet-4-20250514', 'anthropic/claude-sonnet-4-20250514', 'claude-sonnet-4-5', 'anthropic/claude-sonnet-4-5', 'claude-sonnet-4-0'], { input_usd_per_1m: 3.0, output_usd_per_1m: 15.0, cache_read_usd_per_1m: 0.3 }],
    ['claude-3-5-haiku-20241022', 'Claude Haiku 3.5', ['claude-3-5-haiku-20241022', 'anthropic/claude-3-5-haiku-20241022', 'claude-3-5-haiku-latest', 'claude-haiku-4-5', 'anthropic/claude-haiku-4-5'], { input_usd_per_1m: 0.8, output_usd_per_1m: 4.0, cache_read_usd_per_1m: 0.08 }],
    ['gemini/gemini-2.5-pro', 'Gemini 2.5 Pro', ['gemini/gemini-2.5-pro', 'gemini-2.5-pro'], { input_usd_per_1m: 1.25, output_usd_per_1m: 10.0, cache_read_usd_per_1m: 0.125 }],
    ['gemini/gemini-2.5-flash', 'Gemini 2.5 Flash', ['gemini/gemini-2.5-flash', 'gemini-2.5-flash'], { input_usd_per_1m: 0.3, output_usd_per_1m: 2.5, cache_read_usd_per_1m: 0.03 }],
    ['deepseek/deepseek-chat', 'DeepSeek-V3', ['deepseek/deepseek-chat', 'deepseek-chat'], { input_usd_per_1m: 0.28, output_usd_per_1m: 0.42, cache_read_usd_per_1m: 0.028 }],
  ];

  const found = [];
  const rawObj = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : null;
  for (const [canonicalId, label, aliases, fallbackRates] of targets) {
    let matchedEntry = null;
    if (rawObj) {
      for (const alias of aliases) {
        const entry = rawObj[alias];
        if (entry && typeof entry === 'object' && typeof entry.input_cost_per_token === 'number' && typeof entry.output_cost_per_token === 'number') {
          matchedEntry = entry;
          break;
        }
      }
    }
    if (matchedEntry) {
      const inTok = matchedEntry.input_cost_per_token;
      const outTok = matchedEntry.output_cost_per_token;
      const cacheTok = typeof matchedEntry.cache_read_input_token_cost === 'number' ? matchedEntry.cache_read_input_token_cost : inTok;
      found.push({
        id: canonicalId,
        name: label,
        input_usd_per_1m: roundTo(inTok * 1_000_000, 4),
        output_usd_per_1m: roundTo(outTok * 1_000_000, 4),
        cache_read_usd_per_1m: roundTo(cacheTok * 1_000_000, 4),
      });
    } else if (prevById.has(canonicalId)) {
      found.push(prevById.get(canonicalId));
    } else {
      found.push({ id: canonicalId, name: label, ...fallbackRates });
    }
  }
  return found;
}

async function syncApplyHomeNotices(apiKey) {
  if (!apiKey) return [];
  const cutoff = getKstDateString(-30);
  const qs = new URLSearchParams({
    page: '1',
    perPage: '40',
    'cond[RCRIT_PBLANC_DE::GTE]': cutoff,
    serviceKey: apiKey,
  });
  const detailUrl = `https://api.odcloud.kr/api/ApplyhomeInfoDetailSvc/v1/getAPTLttotPblancDetail?${qs.toString()}`;
  const raw = await fetchJson(detailUrl, 20000);
  if (!raw || typeof raw !== 'object' || !Array.isArray(raw.data)) {
    return [];
  }

  const allowedAreas = new Set(['서울', '경기', '인천', '부산', '대전', '세종']);
  const notices = [];

  for (const row of raw.data) {
    const areaNm = String(row.SUBSCRPT_AREA_CODE_NM || '').trim();
    if (areaNm && !allowedAreas.has(areaNm)) continue;

    const hNo = String(row.HOUSE_MANAGE_NO || '').trim();
    const pNo = String(row.PBLANC_NO || '').trim();
    let topKrw = 0;

    if (hNo && pNo) {
      const mqs = new URLSearchParams({
        page: '1',
        perPage: '20',
        'cond[HOUSE_MANAGE_NO::EQ]': hNo,
        'cond[PBLANC_NO::EQ]': pNo,
        serviceKey: apiKey,
      });
      const mraw = await fetchJson(
        `https://api.odcloud.kr/api/ApplyhomeInfoDetailSvc/v1/getAPTLttotPblancMdl?${mqs.toString()}`,
        20000
      );
      if (mraw && typeof mraw === 'object' && Array.isArray(mraw.data)) {
        const amounts = [];
        for (const mrow of mraw.data) {
          const valStr = String(mrow.LTTOT_TOP_AMOUNT || '').replace(/,/g, '').trim();
          if (/^\d+$/.test(valStr)) {
            amounts.push(Number.parseInt(valStr, 10) * 10_000);
          }
        }
        if (amounts.length > 0) {
          topKrw = Math.max(...amounts);
        }
      }
    }

    const beg = String(row.RCEPT_BGNDE || '').trim();
    const end = String(row.RCEPT_ENDDE || '').trim();
    const schedule = [beg, end].filter(Boolean).join(' ~ ');

    notices.push({
      houseManageNo: hNo,
      name: String(row.HOUSE_NM || '').trim(),
      district: String(row.HSSPLY_ADRES || areaNm).trim(),
      schedule,
      winnerDate: String(row.PRZWNER_PRESNATN_DE || '').trim(),
      totalUnits: Number.parseInt(String(row.TOT_SUPLY_HSHLDCO || '0'), 10) || 0,
      priceCap: String(row.PARCPRC_ULS_AT || 'N').toUpperCase() === 'Y',
      regulated: String(row.SPECLT_RDN_EARTH_AT || 'N').toUpperCase() === 'Y',
      estSaleKrw: topKrw,
      pblancUrl: String(row.PBLANC_URL || '').trim(),
    });
  }

  console.log(`[OK] ApplyHome live notices fetched: ${notices.length}`);
  return notices;
}

async function syncFinlifeRates(finlifeKey, prevRates, todayKst) {
  if (!finlifeKey) return prevRates;
  const auth = encodeURIComponent(finlifeKey);
  const depUrl = `https://finlife.fss.or.kr/finlifeapi/depositProductsSearch.json?auth=${auth}&topFinGrpNo=020000&pageNo=1`;
  const mtgUrl = `https://finlife.fss.or.kr/finlifeapi/mortgageLoanProductsSearch.json?auth=${auth}&topFinGrpNo=020000&pageNo=1`;

  const out = { ...prevRates };
  const dep = await fetchJson(depUrl, 20000);
  if (dep && typeof dep === 'object' && dep.result && Array.isArray(dep.result.optionList)) {
    const rates = dep.result.optionList
      .map((o) => Number(o.intr_rate2))
      .filter((v) => Number.isFinite(v) && v > 0);
    if (rates.length > 0) {
      out.bank_deposit_top_pct = roundTo(Math.max(...rates), 2);
    }
  }

  const mtg = await fetchJson(mtgUrl, 20000);
  if (mtg && typeof mtg === 'object' && mtg.result && Array.isArray(mtg.result.optionList)) {
    const mins = mtg.result.optionList
      .map((o) => Number(o.lend_rate_min))
      .filter((v) => Number.isFinite(v) && v > 1.5);
    if (mins.length > 0) {
      out.bank_mortgage_min_pct = roundTo(Math.min(...mins), 2);
    }
  }

  out.updatedAt = todayKst;
  return out;
}

function readJsonSafe(filePath, fallback) {
  try {
    if (fs.existsSync(filePath)) {
      return JSON.parse(fs.readFileSync(filePath, 'utf8'));
    }
  } catch (err) {
    console.warn(`[WARN] Failed to read ${filePath}: ${err && err.message ? err.message : err}`);
  }
  return fallback;
}

async function main() {
  const dryRun = process.argv.includes('--dry-run');
  const todayKst = getKstDateString(0);

  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.mkdirSync(API_V1_DIR, { recursive: true });

  const marketPath = path.join(DATA_DIR, 'live-market.json');
  const prevMarket = readJsonSafe(marketPath, {});

  const defaultFx = prevMarket.fx || {
    source: 'baseline-verified',
    updatedAt: `${todayKst}T00:00:00Z`,
    usd_krw: 1400.0,
    jpy100_krw: 910.0,
    eur_krw: 1490.0,
    cny_krw: 193.0,
  };

  const defaultLlm = prevMarket.llmModels || [
    { id: 'gpt-4.1', name: 'GPT-4.1', input_usd_per_1m: 2.0, output_usd_per_1m: 8.0, cache_read_usd_per_1m: 0.5 },
    { id: 'gpt-4.1-mini', name: 'GPT-4.1 mini', input_usd_per_1m: 0.4, output_usd_per_1m: 1.6, cache_read_usd_per_1m: 0.1 },
    { id: 'claude-sonnet-4-20250514', name: 'Claude Sonnet 4', input_usd_per_1m: 3.0, output_usd_per_1m: 15.0, cache_read_usd_per_1m: 0.3 },
    { id: 'claude-3-5-haiku-20241022', name: 'Claude Haiku 3.5', input_usd_per_1m: 0.8, output_usd_per_1m: 4.0, cache_read_usd_per_1m: 0.08 },
    { id: 'gemini/gemini-2.5-pro', name: 'Gemini 2.5 Pro', input_usd_per_1m: 1.25, output_usd_per_1m: 10.0, cache_read_usd_per_1m: 0.31 },
    { id: 'gemini/gemini-2.5-flash', name: 'Gemini 2.5 Flash', input_usd_per_1m: 0.3, output_usd_per_1m: 2.5, cache_read_usd_per_1m: 0.075 },
    { id: 'deepseek/deepseek-chat', name: 'DeepSeek-V3', input_usd_per_1m: 0.27, output_usd_per_1m: 1.1, cache_read_usd_per_1m: 0.07 },
  ];

  const defaultRates = prevMarket.koreaFinanceRates || {
    updatedAt: todayKst,
    bank_deposit_top_pct: 3.45,
    savings_bank_deposit_top_pct: 3.85,
    bank_mortgage_min_pct: 3.95,
    stress_dsr_phase: 3,
    stress_dsr_capital_add_pct: 1.5,
    newborn_special_didimdol_min_pct: 1.8,
    newborn_special_didimdol_max_krw: 400_000_000,
  };

  const dataGoKey = String(process.env.DATA_GO_KR_API_KEY || '').trim();
  const finlifeKey = String(process.env.FINLIFE_API_KEY || '').trim();

  const [fx, llmModels, krRates, liveNotices] = await Promise.all([
    syncFxRates(defaultFx),
    syncLitellmPrices(defaultLlm),
    syncFinlifeRates(finlifeKey, defaultRates, todayKst),
    syncApplyHomeNotices(dataGoKey),
  ]);

  const liveMarket = {
    schema_version: '1.0',
    verifiedDate: todayKst,
    pipeline: 'zero-cloudflare-github-actions-daily',
    publicApiConnected: {
      applyHomeDataGoKr: Boolean(dataGoKey),
      fssFinlife: Boolean(finlifeKey),
      openExchangeRates: true,
      liteLlmPricingRegistry: true,
    },
    fx,
    koreaFinanceRates: krRates,
    llmModels,
    liveApplyHomeCount: liveNotices.length,
  };

  const marketJson = `${JSON.stringify(liveMarket, null, 2)}\n`;
  if (!dryRun) {
    fs.writeFileSync(marketPath, marketJson, 'utf8');
    fs.writeFileSync(path.join(API_V1_DIR, 'live-market.json'), marketJson, 'utf8');
  }

  const radarPath = path.join(DATA_DIR, 'cheongyak-radar.json');
  if (fs.existsSync(radarPath)) {
    const radarDoc = readJsonSafe(radarPath, null);
    if (radarDoc && typeof radarDoc === 'object') {
      radarDoc.verifiedDate = todayKst;
      if (liveNotices.length > 0) {
        radarDoc.liveApplyHomeNotices = liveNotices;
      }
      const radarJson = `${JSON.stringify(radarDoc, null, 2)}\n`;
      if (!dryRun) {
        fs.writeFileSync(radarPath, radarJson, 'utf8');
        fs.writeFileSync(path.join(API_V1_DIR, 'cheongyak-radar.json'), radarJson, 'utf8');
      }
    }
  }

  console.log(`[DONE] Daily live market & cheongyak sync complete (${todayKst}${dryRun ? ' · dry-run' : ''}).`);
}

main().catch((err) => {
  console.error('[ERROR] sync-live-data.mjs failed:', err);
  process.exitCode = 1;
});
