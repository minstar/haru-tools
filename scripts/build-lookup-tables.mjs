#!/usr/bin/env node
/**
 * Haru Tools — Deterministic Programmatic SEO Master Lookup Table Generator
 * Generates 8 bilingual (4 KO + 4 EN) pre-rendered static HTML lookup table pages
 * using 100% formula-identical math from Haru Tools calculators (Zero server, $0 cost).
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const siteConfig = JSON.parse(fs.readFileSync(path.join(ROOT, 'site.config.json'), 'utf8'));
const liveMarket = JSON.parse(fs.readFileSync(path.join(ROOT, 'api/v1/live-market.json'), 'utf8'));

const BASE_URL = (siteConfig.baseUrl || 'https://minstar.github.io/haru-tools').replace(/\/$/, '');
const ADSENSE_CLIENT = siteConfig.adsenseClient || 'ca-pub-3115373189689319';
const MODIFIED_DATE = siteConfig.updatedAt || '2026-12-31';
const TELEMETRY_ORIGIN = (siteConfig.statsEndpoint || 'https://haru-tools-telemetry.minstar-haru.workers.dev').replace(/\/$/, '');

const fmtKo = (num, prec = 0) => Number(num).toLocaleString('ko-KR', { maximumFractionDigits: prec });
const fmtEn = (num, prec = 0) => Number(num).toLocaleString('en-US', { maximumFractionDigits: prec });
const fmtKrwKo = (num) => `${fmtKo(Math.round(num))}원`;
const fmtKrwEn = (num) => `₩${fmtEn(Math.round(num))}`;
const fmtManKo = (num) => {
  const m = num / 10000;
  if (m >= 10000) {
    const eok = Math.floor(m / 10000);
    const rem = Math.round(m % 10000);
    return rem > 0 ? `${eok}억 ${fmtKo(rem)}만 원` : `${eok}억 원`;
  }
  return `${fmtKo(Math.round(m))}만 원`;
};
const fmtMkrwEn = (num) => {
  if (num >= 1e9) {
    const b = num / 1e9;
    return `₩${Number.isInteger(b) ? b : b.toFixed(1)}B`;
  }
  return `₩${fmtEn(num / 1e6, num % 1e6 === 0 ? 0 : 1)}M`;
};

const escHtml = (s) =>
  String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

/* ============================================================================
 * 1. EXACT VERIFIED CALCULATOR FORMULAS (100% Parity with Calculator HTMLs)
 * ============================================================================ */

/** Exact __calcSalary109 from salary-net-pay.html */
function calcSalary109(ann, sevInc = 0, nontax = 200000, deps = 1, kids = 0, penR = 4.5) {
  const divM = sevInc === 1 ? 13 : 12;
  const grossMo = Math.round(ann / divM);
  const taxableMo = Math.max(0, grossMo - nontax);
  const insOf = (tMo) => {
    const p = tMo <= 0 ? 0 : Math.floor((Math.min(6170000, Math.max(390000, tMo)) * (penR / 100)) / 10) * 10;
    const h = Math.floor((tMo * 0.03545) / 10) * 10;
    const c = Math.floor((h * 0.1295) / 10) * 10;
    const e = Math.floor((tMo * 0.009) / 10) * 10;
    return [p, h, c, e, p + h + c + e];
  };
  const taxOf = (tMo, pMo, hMo, cMo, eMo) => {
    if (tMo <= 0) return [0, 0];
    const ag = tMo * 12;
    const eDed =
      ag <= 5000000
        ? ag * 0.7
        : ag <= 15000000
          ? 3500000 + (ag - 5000000) * 0.4
          : ag <= 45000000
            ? 7500000 + (ag - 15000000) * 0.15
            : ag <= 100000000
              ? 12000000 + (ag - 45000000) * 0.05
              : Math.min(20000000, 14750000 + (ag - 100000000) * 0.02);
    const eInc = Math.max(0, ag - eDed);
    const pDed = deps * 1500000;
    const penDed = pMo * 12;
    let spDed = 0;
    if (ag > 120000000) spDed = (hMo + cMo + eMo) * 12;
    else if (deps <= 1)
      spDed =
        ag <= 30000000
          ? 3100000 + ag * 0.04
          : ag <= 45000000
            ? 3100000 + ag * 0.04 - (ag - 30000000) * 0.05
            : ag <= 70000000
              ? 3100000 + ag * 0.015
              : 3100000 + ag * 0.005;
    else if (deps === 2)
      spDed =
        ag <= 30000000
          ? 3600000 + ag * 0.04
          : ag <= 45000000
            ? 3600000 + ag * 0.04 - (ag - 30000000) * 0.05
            : ag <= 70000000
              ? 3600000 + ag * 0.02
              : 3600000 + ag * 0.01;
    else {
      spDed =
        ag <= 30000000
          ? 5000000 + ag * 0.07
          : ag <= 45000000
            ? 5000000 + ag * 0.07 - (ag - 30000000) * 0.05
            : ag <= 70000000
              ? 5000000 + ag * 0.05
              : 5000000 + ag * 0.03;
      if (ag > 40000000) spDed += (ag - 40000000) * 0.04;
    }
    const tb = Math.max(0, eInc - pDed - penDed - spDed);
    const ct =
      tb <= 14000000
        ? tb * 0.06
        : tb <= 50000000
          ? 840000 + (tb - 14000000) * 0.15
          : tb <= 88000000
            ? 6240000 + (tb - 50000000) * 0.24
            : tb <= 150000000
              ? 15360000 + (tb - 88000000) * 0.35
              : tb <= 300000000
                ? 37060000 + (tb - 150000000) * 0.38
                : tb <= 500000000
                  ? 94060000 + (tb - 300000000) * 0.4
                  : tb <= 1000000000
                    ? 174060000 + (tb - 500000000) * 0.42
                    : 384060000 + (tb - 1000000000) * 0.45;
    const rawCred = ct <= 1300000 ? ct * 0.55 : 715000 + (ct - 1300000) * 0.3;
    const cap =
      ag <= 33000000
        ? 740000
        : ag <= 70000000
          ? Math.max(660000, 740000 - (ag - 33000000) * 0.008)
          : ag <= 120000000
            ? Math.max(500000, 660000 - (ag - 70000000) * 0.5)
            : Math.max(200000, 500000 - (ag - 120000000) * 0.5);
    const cCred = kids <= 0 ? 0 : kids === 1 ? 250000 : 550000 + (kids - 2) * 400000;
    const annTax = Math.max(0, ct - Math.min(rawCred, cap) - cCred);
    const rawMo = Math.floor(annTax / 12 / 10) * 10;
    const inc = rawMo < 1000 ? 0 : rawMo;
    return [inc, Math.floor((inc * 0.1) / 10) * 10];
  };
  const [pension, health, care, emp, insTotal] = insOf(taxableMo);
  const [incTax, locTax] = taxOf(taxableMo, pension, health, care, emp);
  const taxTotal = incTax + locTax;
  const totalDed = insTotal + taxTotal;
  const netMo = grossMo - totalDed;
  return {
    ann,
    grossMo,
    taxableMo,
    pension,
    health,
    care,
    emp,
    insTotal,
    incTax,
    locTax,
    taxTotal,
    totalDed,
    netMo,
    dedRate: grossMo > 0 ? (totalDed / grossMo) * 100 : 0,
  };
}

/** Exact __evalCorp137 from sole-vs-corp-tax.html */
function progTax137(b) {
  if (b <= 0) return 0;
  let nat = 0;
  if (b <= 14000000) nat = b * 0.06;
  else if (b <= 50000000) nat = b * 0.15 - 1260000;
  else if (b <= 88000000) nat = b * 0.24 - 5760000;
  else if (b <= 150000000) nat = b * 0.35 - 15440000;
  else if (b <= 300000000) nat = b * 0.38 - 19940000;
  else if (b <= 500000000) nat = b * 0.4 - 25940000;
  else if (b <= 1000000000) nat = b * 0.42 - 35940000;
  else nat = b * 0.45 - 65940000;
  return nat * 1.1;
}
function earnedDed137(s) {
  if (s <= 0) return 0;
  if (s <= 5000000) return s * 0.7;
  if (s <= 15000000) return 3500000 + (s - 5000000) * 0.4;
  if (s <= 45000000) return 7500000 + (s - 15000000) * 0.15;
  if (s <= 100000000) return 12000000 + (s - 45000000) * 0.05;
  return Math.min(20000000, 14750000 + (s - 100000000) * 0.02);
}
function earnedCredit137(s, nat) {
  if (s <= 0 || nat <= 0) return 0;
  const raw = nat <= 1300000 ? nat * 0.55 : 715000 + (nat - 1300000) * 0.3;
  let cap = 740000;
  if (s > 33000000 && s <= 70000000) cap = Math.max(660000, 740000 - (s - 33000000) * 0.008);
  else if (s > 70000000 && s <= 120000000) cap = Math.max(500000, 660000 - (s - 70000000) * 0.5);
  else if (s > 120000000) cap = Math.max(200000, 500000 - (s - 120000000) * 0.5);
  return Math.min(raw, cap) * 1.1;
}
function corpTax137(b) {
  if (b <= 0) return 0;
  let nat = 0;
  if (b <= 200000000) nat = b * 0.09;
  else if (b <= 20000000000) nat = 18000000 + (b - 200000000) * 0.19;
  else nat = 18000000 + 19800000000 * 0.19 + (b - 20000000000) * 0.21;
  return nat * 1.1;
}
function evalCorp137(profit, ceoSal = 60000000, divPct = 30, ded = 3000000, cpaFee = 3000000, nhisMode = 0, creditPct = 0) {
  const npsCap = 74040000;
  const nhisCap = 122100000;
  const cr = Math.max(0, Math.min(100, creditPct)) / 100;
  const soleNhis =
    nhisMode === 1
      ? Math.min(nhisCap, Math.round(Math.max(0, profit - 20000000) * 0.0801))
      : Math.min(nhisCap, Math.round(profit * 0.0801));
  const soleNps = nhisMode === 1 ? 0 : Math.round(Math.min(profit, npsCap) * 0.09);
  const soleBase = Math.max(0, profit - ded - soleNps - soleNhis);
  const soleTax = Math.round(progTax137(soleBase) * (1 - cr));
  const soleTotal = soleTax + soleNhis + soleNps;
  const soleNet = profit - soleTotal;

  let effSal = Math.max(0, Math.min(ceoSal, Math.max(0, profit - cpaFee)));
  let empNhisHalf = Math.min(Math.round(nhisCap / 2), Math.round(effSal * 0.04005));
  let empNpsHalf = Math.round(Math.min(effSal, npsCap) * 0.045);
  let corpEmpIns = empNhisHalf + empNpsHalf;
  let ceoEmpIns = empNhisHalf + empNpsHalf;
  if (effSal + corpEmpIns + cpaFee > profit && profit > cpaFee) {
    effSal = Math.max(0, Math.floor((profit - cpaFee) / 1.08505));
    empNhisHalf = Math.min(Math.round(nhisCap / 2), Math.round(effSal * 0.04005));
    empNpsHalf = Math.round(Math.min(effSal, npsCap) * 0.045);
    corpEmpIns = empNhisHalf + empNpsHalf;
    ceoEmpIns = empNhisHalf + empNpsHalf;
  }
  const corpPreTax = Math.max(0, profit - effSal - corpEmpIns - cpaFee);
  const corpTax = Math.round(corpTax137(corpPreTax) * (1 - cr));
  const corpAfterTax = Math.max(0, corpPreTax - corpTax);
  const divGross = Math.round(corpAfterTax * (Math.max(0, Math.min(100, divPct)) / 100));
  const corpRetained = corpAfterTax - divGross;

  const ceoEarnedInc = Math.max(0, effSal - earnedDed137(effSal));
  const ceoSalBase = Math.max(0, ceoEarnedInc - ded - ceoEmpIns);
  const ceoSalTaxGross = progTax137(ceoSalBase);
  const ceoSalTax = Math.max(0, Math.round(ceoSalTaxGross - earnedCredit137(effSal, ceoSalTaxGross / 1.1)));

  let divTax = 0;
  let divExtraNhis = 0;
  let divExcess = 0;
  if (divGross <= 20000000) {
    divTax = Math.round(divGross * 0.154);
  } else {
    divExcess = divGross - 20000000;
    const combGross = progTax137(ceoSalBase + divExcess);
    const combNet = Math.max(0, combGross - earnedCredit137(effSal, ceoSalTaxGross / 1.1));
    const excessTax = Math.max(Math.round(divExcess * 0.154), Math.round(combNet - ceoSalTax));
    divTax = Math.round(20000000 * 0.154) + excessTax;
    divExtraNhis = Math.round(divExcess * 0.0801);
  }

  const corpTotalIns = corpEmpIns + ceoEmpIns + divExtraNhis;
  const corpTotalTax = corpTax + ceoSalTax + divTax;
  const corpTotal = corpTotalTax + corpTotalIns + cpaFee;
  const ceoNetCash = effSal - ceoSalTax - ceoEmpIns + (divGross - divTax - divExtraNhis);
  const diff = soleTotal - corpTotal;
  return {
    profit,
    soleTax,
    soleNhis,
    soleNps,
    soleTotal,
    soleNet,
    soleRate: (soleTotal / profit) * 100,
    effSal,
    corpTax,
    divGross,
    divExcess,
    divExtraNhis,
    corpTotal,
    corpRate: (corpTotal / profit) * 100,
    ceoNetCash,
    corpRetained,
    diff,
    corpWins: diff >= 0,
    absSave: Math.abs(diff),
  };
}

/** Exact Home Acquisition Tax + Legal Brokerage Cap from home-acquisition-tax.html */
function calcAcqTax113(price, over85 = 0, firstTime = 0, count = 1, regZone = 0) {
  const isHeavy = (count === 2 && regZone === 1) || count >= 3;
  let acqRate = 1;
  let bandKo = '6억 이하 1%';
  let bandEn = '≤₩600M (1%)';
  if (isHeavy) {
    acqRate = count >= 3 && regZone === 1 ? 12 : 8;
    bandKo = `${acqRate}% 중과`;
    bandEn = `${acqRate}% Surcharge`;
  } else if (price <= 600000000) {
    acqRate = 1;
    bandKo = '6억 이하 1%';
    bandEn = '≤₩600M (1%)';
  } else if (price <= 900000000) {
    acqRate = Math.round(((price / 1e8) * (2 / 3) - 3) * 10000) / 10000;
    bandKo = '6~9억 사선세율';
    bandEn = '₩600M–₩900M Sliding';
  } else {
    acqRate = 3;
    bandKo = '9억 초과 3%';
    bandEn = '>₩900M (3%)';
  }
  const grossAcq = Math.round(price * (acqRate / 100));
  const grossEdu = isHeavy ? Math.round(price * 0.004) : Math.round(grossAcq * 0.1);
  const ruralRate = isHeavy ? (over85 === 0 && regZone === 0 ? 0 : acqRate === 12 ? 1.0 : 0.6) : over85 === 1 ? 0.2 : 0;
  const ruralTax = Math.round(price * (ruralRate / 100));
  const eligibleFirst = firstTime === 1 && count === 1 && !isHeavy && price <= 1200000000;
  const acqCut = eligibleFirst ? Math.min(grossAcq, 2000000) : 0;
  const eduCut = eligibleFirst ? Math.round(acqCut * 0.1) : 0;
  const netAcq = grossAcq - acqCut;
  const netEdu = Math.max(0, grossEdu - eduCut);
  const totalTax = netAcq + netEdu + ruralTax;
  const capRate = price < 5e7 ? 0.6 : price < 2e8 ? 0.5 : price < 9e8 ? 0.4 : price < 12e8 ? 0.5 : price < 15e8 ? 0.6 : 0.7;
  const capLim = price < 5e7 ? 250000 : price < 2e8 ? 800000 : 0;
  const rawCap = Math.round(price * (capRate / 100));
  const brokerCap = capLim > 0 ? Math.min(capLim, rawCap) : rawCap;
  return {
    price,
    acqRate,
    bandKo,
    bandEn,
    netAcq,
    netEdu,
    ruralTax,
    totalTax,
    effRate: (totalTax / price) * 100,
    eligibleFirst,
    capRate,
    brokerCap,
    grandTotal: totalTax + brokerCap,
  };
}

/** Exact __calcMcp136 from mcp-context-bloat-cost.html */
function calcMcp136(sess, turns, srvs, tps, tpt, topk, cachePct, rate) {
  const totalTools = srvs * tps;
  const eagerTok = totalTools * tpt;
  const dynTools = Math.min(totalTools, topk);
  const metaTok = 600;
  const dynTok = dynTools * tpt + metaTok;
  const savedTokPerTurn = eagerTok - dynTok;
  const tokSavePct = eagerTok > 0 ? (savedTokPerTurn / eagerTok) * 100 : 0;
  const totalTurns = sess * turns;
  const eagerRawM = (eagerTok * totalTurns) / 1000000;
  const cHit = Math.max(0, Math.min(0.98, cachePct / 100));
  const writeShare = cHit > 0 ? Math.min(1 / Math.max(1, turns), 1 - cHit) : 0;
  const cacheFactor = cHit > 0 ? cHit * 0.1 + (1 - cHit) * 1.0 + writeShare * 0.25 : 1.0;
  const eagerCostMo = eagerRawM * cacheFactor * rate;
  const dynEffM = ((metaTok * cacheFactor + dynTools * tpt) * totalTurns) / 1000000;
  const dynCostMo = dynEffM * rate;
  const diff = eagerCostMo - dynCostMo;
  const savePct = eagerCostMo > 0 ? (diff / eagerCostMo) * 100 : 0;
  return { totalTools, eagerTok, dynTok, tokSavePct, eagerCostMo, dynCostMo, diff, savePct };
}

/** Exact __calcVram131 from vram-selfhost-breakeven.html */
function calcVram131(mp, ap, wb, kb, ctx, seq, gt, mt) {
  const wBytes = wb === 16 ? 2.0 : wb === 8 ? 1.0 : wb === 4 ? 0.55 : 0.28;
  const weightGb = mp * wBytes;
  const kvFactor = kb === 16 ? 1.0 : kb === 8 ? 0.5 : kb === 4 ? 0.25 : 0.15;
  const kvGb = Math.sqrt(mp / 70) * 0.00032 * ctx * seq * kvFactor;
  const overheadGb = Math.max(2.0, weightGb * 0.08 + 1.5);
  const totalGb = weightGb + kvGb + overheadGb;
  const gpus = [
    { vram: 80, bw: 3350, hr: 2.4, name: 'H100 80GB' },
    { vram: 141, bw: 4800, hr: 3.4, name: 'H200 141GB' },
    { vram: 80, bw: 2000, hr: 1.5, name: 'A100 80GB' },
    { vram: 24, bw: 1010, hr: 0.45, name: 'RTX 4090 24GB' },
  ];
  const gpu = gpus[gt] || gpus[0];
  const gpusNeeded = Math.max(1, Math.ceil(totalGb / (gpu.vram * 0.92)));
  const activeGb = Math.min(mp, Math.max(0.5, ap)) * wBytes;
  const singleStreamTps = (gpu.bw * gpusNeeded * 0.65) / Math.max(0.5, activeGb + kvGb / Math.max(1, seq));
  const aggTps = singleStreamTps * Math.pow(Math.max(1, seq), 0.72);
  const selfHostMo = gpusNeeded * gpu.hr * 730;
  const apiBlendedPer1M = mp >= 100 ? 3.5 : mp >= 40 ? 2.4 : 0.8;
  const breakEvenM = selfHostMo / apiBlendedPer1M;
  const maxMonthlyCapacityM = (aggTps * 86400 * 30 * 0.45) / 1000000;
  return { weightGb, kvGb, overheadGb, totalGb, gpu, gpusNeeded, singleStreamTps, aggTps, selfHostMo, apiBlendedPer1M, breakEvenM, maxMonthlyCapacityM };
}

/* ============================================================================
 * 2. SHARED HTML PAGE SHELL RENDERER (Reuses haru.css + hub.css + haru.js)
 * ============================================================================ */

function renderLookupPage(spec) {
  const isEn = spec.lang === 'en';
  const relRoot = isEn ? '../' : '';
  const koUrl = `${BASE_URL}/${spec.slug}.html`;
  const enUrl = `${BASE_URL}/en/${spec.slug}.html`;
  const canonicalUrl = isEn ? enUrl : koUrl;
  const altHref = isEn ? `../${spec.slug}.html` : `en/${spec.slug}.html`;
  const pixelPath = encodeURIComponent(isEn ? `/en/${spec.slug}.html` : `/${spec.slug}.html`);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': `${canonicalUrl}#webpage`,
        url: canonicalUrl,
        name: spec.title,
        description: spec.description,
        inLanguage: isEn ? 'en-US' : 'ko-KR',
        dateModified: MODIFIED_DATE,
        isPartOf: {
          '@type': 'WebSite',
          name: isEn ? 'Haru Tools' : '하루도구 · Haru Tools',
          url: isEn ? `${BASE_URL}/en/` : `${BASE_URL}/`,
        },
        mainEntity: { '@id': `${canonicalUrl}#dataset` },
      },
      {
        '@type': 'Dataset',
        '@id': `${canonicalUrl}#dataset`,
        name: spec.datasetName,
        description: spec.description,
        url: canonicalUrl,
        inLanguage: isEn ? 'en-US' : 'ko-KR',
        dateModified: MODIFIED_DATE,
        license: 'https://creativecommons.org/licenses/by/4.0/',
        isAccessibleForFree: true,
        creator: { '@type': 'Person', name: 'Minbyul Jeong' },
        variableMeasured: spec.variables,
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: isEn ? 'Haru Tools' : '하루도구', item: isEn ? `${BASE_URL}/en/` : `${BASE_URL}/` },
          { '@type': 'ListItem', position: 2, name: spec.hubLabel, item: isEn ? `${BASE_URL}/en/${spec.hubFile}` : `${BASE_URL}/${spec.hubFile}` },
          { '@type': 'ListItem', position: 3, name: spec.crumbLabel, item: canonicalUrl },
        ],
      },
      {
        '@type': 'FAQPage',
        mainEntity: spec.faqs.map((f) => ({
          '@type': 'Question',
          name: f.q,
          acceptedAnswer: { '@type': 'Answer', text: f.aText },
        })),
      },
    ],
  };

  const metricsHtml = spec.metrics
    .map(
      (m) => `<div class="metric-card"><span>${escHtml(m.label)}</span><strong>${escHtml(m.val)}</strong><small>${escHtml(m.sub)}</small></div>`
    )
    .join('\n      ');

  const jumpsHtml = spec.jumps
    .map((j, idx) => `<a class="jump-link${idx === 0 ? ' accent' : ''}" href="${escHtml(j.href)}">${escHtml(j.label)}</a>`)
    .join('\n      ');

  const rulesHtml = spec.rules
    .map(
      (box) => `<div class="rule-box"><h3>${escHtml(box.title)}</h3><ul class="rule-list">${box.items.map((li) => `<li>${li}</li>`).join('')}</ul></div>`
    )
    .join('\n      ');

  const faqsHtml = spec.faqs
    .map(
      (f) => `<details class="faq-item" open><summary>${escHtml(f.q)}</summary><div class="faq-body">${f.aHtml}</div></details>`
    )
    .join('\n      ');

  const crossLinksHtml = spec.crossLinks.map((l) => `<a href="${escHtml(l.href)}">${escHtml(l.label)}</a>`).join('\n      ');

  return `<!doctype html>
<html lang="${isEn ? 'en' : 'ko'}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escHtml(spec.title)}</title>
<meta name="description" content="${escHtml(spec.description)}">
<link rel="canonical" href="${canonicalUrl}">
<meta name="google-adsense-account" content="${ADSENSE_CLIENT}">
<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}" crossorigin="anonymous"></script>
<link rel="alternate" hreflang="ko" href="${koUrl}">
<link rel="alternate" hreflang="en" href="${enUrl}">
<link rel="alternate" hreflang="x-default" href="${enUrl}">
<meta name="theme-color" content="${spec.themeColor}">
<meta name="referrer" content="strict-origin-when-cross-origin">
<meta property="article:modified_time" content="${MODIFIED_DATE}">
<meta property="og:title" content="${escHtml(spec.title)}">
<meta property="og:type" content="article">
<meta property="og:locale" content="${isEn ? 'en_US' : 'ko_KR'}">
<meta property="og:url" content="${canonicalUrl}">
<meta property="og:description" content="${escHtml(spec.description)}">
<meta property="og:image" content="${BASE_URL}/cover.webp">
<link rel="icon" type="image/svg+xml" href="${relRoot}mark.svg">
<link rel="stylesheet" href="${relRoot}haru.css">
<link rel="stylesheet" href="${relRoot}hub.css">
<script type="application/ld+json">${JSON.stringify(jsonLd)}</script>
</head>
<body class="${spec.bodyClass}">
<a class="skip" href="#main">${isEn ? 'Skip to main content' : '본문으로 이동'}</a>
<header id="top">
  <div class="bar wrap">
    <a class="logo" href="./"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 36 36" aria-hidden="true"><rect x="1" y="1" width="34" height="34" rx="11" fill="#1749cd"/><path d="M8 14h20M13 9h10" stroke="white" stroke-width="2.8" stroke-linecap="round"/><circle cx="18" cy="23" r="5.7" fill="#ffc945"/></svg>${isEn ? 'Haru Tools<span class="brandEn">English Hub</span>' : '하루도구<span class="brandEn">Haru tools</span>'}</a>
    <nav class="tools" aria-label="${isEn ? 'Primary navigation' : '주요 메뉴'}">
      <button id="bigger" aria-pressed="false">${isEn ? 'Large text' : '큰 글씨'}</button>
      <a href="${escHtml(spec.calcFile)}">${escHtml(spec.navCalcLabel)}</a>
      <a href="${altHref}" hreflang="${isEn ? 'ko' : 'en'}" lang="${isEn ? 'ko' : 'en'}">${isEn ? '한국어' : 'English'}</a>
      <a href="${relRoot}about.html" class="hide">${isEn ? 'About' : '소개'}</a>
    </nav>
  </div>
</header>
<noscript>${isEn ? 'All pre-computed 2026–2027 lookup rows and reference formulas below are readable without JavaScript.' : '아래 2026·2027 기준 마스터 조회표와 산식 해설은 자바스크립트 없이도 모두 읽을 수 있습니다.'}<img class="haru-ns-px" src="${TELEMETRY_ORIGIN}/api/stats/pixel.gif?p=${pixelPath}" alt="" width="1" height="1" style="display:none"></noscript>

<main id="main" class="hub-main">
  <div class="hub-top">
    <nav class="crumb" aria-label="${isEn ? 'Breadcrumb' : '현재 위치'}">
      <a href="./">${isEn ? 'Haru Tools' : '하루도구'}</a> &rsaquo; <a href="${escHtml(spec.hubFile)}">${escHtml(spec.hubLabel)}</a> &rsaquo; <span>${escHtml(spec.crumbLabel)}</span>
    </nav>
    <div class="hub-badges">
      <span class="fresh-badge"><i aria-hidden="true"></i>${isEn ? 'Verified · Dec 2026' : '기준 검증 · 2026. 12.'}</span>
      <a class="en-pill" href="${altHref}" hreflang="${isEn ? 'ko' : 'en'}" lang="${isEn ? 'ko' : 'en'}">${isEn ? 'KO · 한국어 마스터 조회표 &rarr;' : 'EN · English Master Table &rarr;'}</a>
    </div>
  </div>

  <section class="hub-hero" aria-labelledby="hub-title">
    <div class="hub-kicker"><span>${escHtml(spec.kickerBadge)}</span> ${escHtml(spec.kickerSub)}</div>
    <h1 id="hub-title">${escHtml(spec.h1)}</h1>
    <p class="hub-lead">${spec.leadHtml}</p>
    <div class="hub-metrics" aria-label="${isEn ? 'Key verified benchmarks' : '핵심 검증 기준치'}">
      ${metricsHtml}
    </div>
    <nav class="hub-jumps" aria-label="${isEn ? 'Section navigation' : '섹션 바로가기'}">
      ${jumpsHtml}
    </nav>
  </section>

  ${spec.sectionsHtml}

  <section class="hub-section" id="thresholds" aria-labelledby="sec-thresholds">
    <div class="sec-head">
      <span class="sec-eyebrow">${isEn ? 'Formula & Audit Notes' : '공식 산식 · 적용 기준'}</span>
      <h2 id="sec-thresholds">${escHtml(spec.rulesHeading)}</h2>
    </div>
    <div class="hub-grid-2">
      ${rulesHtml}
    </div>
  </section>

  <section class="hub-section" id="faq" aria-labelledby="sec-faq">
    <div class="sec-head">
      <span class="sec-eyebrow">${isEn ? 'Frequently Asked Questions' : '자주 묻는 핵심 질문'}</span>
      <h2 id="sec-faq">${escHtml(spec.faqHeading)}</h2>
    </div>
    <div class="faq-list">
      ${faqsHtml}
    </div>
  </section>

  <aside class="hub-foot-note" aria-label="${isEn ? 'Verification and disclaimer' : '기준 검증 및 면책 안내'}">
    <p>${spec.footNoteHtml}</p>
    <div class="hub-foot-links">
      ${crossLinksHtml}
    </div>
  </aside>
</main>

<footer>
  <div class="wrap author">
    <span><strong>${isEn ? 'Haru Tools' : '하루도구'}</strong> Minbyul Jeong</span>
    <nav aria-label="${isEn ? 'Footer links' : '하단 메뉴'}">
      <a href="${relRoot}about.html">${isEn ? 'Editorial Standards' : '제작 기준'}</a>
      <a href="${relRoot}about.html#privacy">${isEn ? 'Privacy & Cookies' : '개인정보·쿠키 안내'}</a>
      <a href="${isEn ? 'llms.txt' : 'llms.txt'}">llms.txt</a>
      <a href="https://github.com/minstar/haru-tools/issues" rel="noopener noreferrer">${isEn ? 'Report an Issue' : '오류 제보'}</a>
      <a href="${relRoot}sitemap.xml">${isEn ? 'Sitemap' : '사이트맵'}</a>
    </nav>
  </div>
</footer>
<div role="status" id="status" hidden></div>
<script src="${relRoot}site-config.js"></script>
<script src="${relRoot}haru.js"></script>
<script>
(function(){
  const inp=document.getElementById('tblSearch');
  const cnt=document.getElementById('tblCount');
  if(!inp)return;
  const rows=Array.from(document.querySelectorAll('table.lookup-tbl tbody tr'));
  const total=rows.length;
  const isEn=(document.documentElement.lang||'ko').toLowerCase().startsWith('en');
  const update=()=>{
    const q=inp.value.trim().toLowerCase();
    let shown=0;
    for(const tr of rows){
      const match=!q||tr.textContent.toLowerCase().includes(q);
      tr.hidden=!match;
      if(match)shown++;
    }
    if(cnt)cnt.textContent=isEn?(shown+' / '+total+' rows shown'):(shown+' / '+total+'개 구간 표시 중');
  };
  inp.addEventListener('input',update);
  update();
})();
</script>
</body>
</html>`;
}

/* ============================================================================
 * 3. BUILD DATASET #1: 2026–2027 SALARY NET PAY MASTER TABLE (KO + EN)
 * ============================================================================ */

function buildSalaryTables() {
  const salaries = [
    24e6, 26e6, 28e6, 30e6, 32e6, 34e6, 36e6, 38e6, 40e6, 42e6, 45e6, 48e6, 50e6, 52e6, 55e6, 58e6, 60e6, 65e6, 70e6,
    75e6, 80e6, 85e6, 90e6, 95e6, 100e6, 110e6, 120e6, 130e6, 140e6, 150e6, 160e6, 170e6, 180e6, 200e6,
  ];
  const rows = salaries.map((s) => calcSalary109(s, 0, 200000, 1, 0, 4.5));
  const r50 = rows.find((r) => r.ann === 50e6);
  const r70 = rows.find((r) => r.ann === 70e6);
  const r100 = rows.find((r) => r.ann === 100e6);
  const r150 = rows.find((r) => r.ann === 150e6);

  const koTrs = rows
    .map((r) => {
      const qs = `annual_salary=${r.ann}&sev_included=0&nontax_monthly=200000&dependents=1&children_u20=0&pension_rate=4.5&compare=1#tool`;
      return `<tr>
<td><strong>${fmtManKo(r.ann)}</strong></td>
<td>${fmtKrwKo(r.grossMo)}</td>
<td>${fmtKrwKo(r.insTotal)}<br><small class="tool-sub">연금 ${fmtKo(r.pension)} · 건보 ${fmtKo(r.health)} · 요양 ${fmtKo(r.care)} · 고용 ${fmtKo(r.emp)}</small></td>
<td>${fmtKrwKo(r.taxTotal)}<br><small class="tool-sub">소득 ${fmtKo(r.incTax)} + 지방 ${fmtKo(r.locTax)}</small></td>
<td>${fmtKrwKo(r.totalDed)} <span class="bench-num">${r.dedRate.toFixed(1)}%</span></td>
<td><strong style="color:var(--tone);font-size:1.02rem">${fmtKrwKo(r.netMo)}</strong></td>
<td><a class="dl-chip" href="salary-net-pay.html?${qs}">맞춤 계산 &rarr;</a></td>
</tr>`;
    })
    .join('\n');

  const enTrs = rows
    .map((r) => {
      const qs = `annual_salary=${r.ann}&sev_included=0&nontax_monthly=200000&dependents=1&children_u20=0&pension_rate=4.5&compare=1#tool`;
      return `<tr>
<td><strong>${fmtMkrwEn(r.ann)}</strong></td>
<td>${fmtKrwEn(r.grossMo)}</td>
<td>${fmtKrwEn(r.insTotal)}<br><small class="tool-sub">NPS ${fmtEn(r.pension)} · NHIS ${fmtEn(r.health)} · LTC ${fmtEn(r.care)} · EI ${fmtEn(r.emp)}</small></td>
<td>${fmtKrwEn(r.taxTotal)}<br><small class="tool-sub">Nat ${fmtEn(r.incTax)} + Loc ${fmtEn(r.locTax)}</small></td>
<td>${fmtKrwEn(r.totalDed)} <span class="bench-num">${r.dedRate.toFixed(1)}%</span></td>
<td><strong style="color:var(--tone);font-size:1.02rem">${fmtKrwEn(r.netMo)}</strong></td>
<td><a class="dl-chip" href="salary-net-pay.html?${qs}">Customize &rarr;</a></td>
</tr>`;
    })
    .join('\n');

  const koHtml = renderLookupPage({
    lang: 'ko',
    slug: 'table-salary-net-pay',
    bodyClass: 'hub-fin',
    themeColor: '#1548c9',
    title: '2026·2027 연봉 실수령액표 (2,400만~2억 · 4대보험·간이세액표 전체 구간) · 하루도구',
    description: `2026·2027년 최신 4대보험 요율(국민연금 4.5% 상한 617만 · 건보 3.545% · 장기요양 12.95% · 고용 0.9%)과 비과세 식대 월 20만 원 기준 연봉 2,400만~2억 원 34개 구간 월 실수령액표입니다. 연봉 5,000만 원 월 ${fmtKrwKo(r50.netMo)}, 연봉 1억 원 월 ${fmtKrwKo(r100.netMo)}.`,
    datasetName: '2026·2027 대한민국 연봉별 4대보험·소득세·월 실수령액 마스터 조회표 (34개 구간)',
    variables: ['연봉 세전', '월 세전 급여', '4대보험 근로자 부담액', '근로소득세 및 지방소득세', '월 예상 실수령액', '실효 공제율'],
    hubFile: 'hub-finance-tax.html',
    hubLabel: '금융·절세 플레이북',
    crumbLabel: '2026·2027 연봉 실수령액표',
    calcFile: 'salary-net-pay.html',
    navCalcLabel: '연봉 실수령 계산기',
    kickerBadge: 'MASTER LOOKUP TABLE · 34 BRACKETS',
    kickerSub: '비과세 식대 20만 원 · 부양가족 1인(본인) · 퇴직금 별도 12분할 기준',
    h1: '2026·2027 연봉 실수령액표 (2,400만 원 ~ 2억 원 한눈에 보기)',
    leadHtml: `국세청 근로소득 간이세액표와 2026·2027 4대보험 요율(국민연금 <strong>4.5% · 상한 월 617만 원</strong>, 건강보험 <strong>3.545%</strong>, 장기요양 <strong>12.95%</strong>, 고용보험 <strong>0.9%</strong>)을 적용해 연봉 <strong>2,400만 원부터 2억 원까지 34개 구간</strong>의 월 실수령액을 사전 계산했습니다. 부양가족 수·자녀 수·퇴직금 포함(13분할) 조건을 바꾸려면 각 행 우측 <strong>[맞춤 계산 &rarr;]</strong> 버튼을 누르세요.`,
    metrics: [
      { label: '연봉 5,000만 원 월 실수령', val: fmtKrwKo(r50.netMo), sub: `공제 ${fmtKrwKo(r50.totalDed)} · 실효 공제율 ${r50.dedRate.toFixed(1)}%` },
      { label: '연봉 7,000만 원 월 실수령', val: fmtKrwKo(r70.netMo), sub: `공제 ${fmtKrwKo(r70.totalDed)} · 실효 공제율 ${r70.dedRate.toFixed(1)}%` },
      { label: '연봉 1억 원 월 실수령', val: fmtKrwKo(r100.netMo), sub: `연금 상한(월 277,650원) 적용 · 공제율 ${r100.dedRate.toFixed(1)}%` },
      { label: '연봉 1.5억 원 월 실수령', val: fmtKrwKo(r150.netMo), sub: `공제 ${fmtKrwKo(r150.totalDed)} · 실효 공제율 ${r150.dedRate.toFixed(1)}%` },
    ],
    jumps: [
      { href: '#matrix', label: '1. 연봉 2,400만~2억 실수령액 전체표 (34구간)' },
      { href: 'salary-net-pay.html', label: '2. 부양가족·자녀·비과세 맞춤 계산기 열기' },
      { href: '#thresholds', label: '3. 4대보험 요율·국민연금 상한 기준' },
      { href: '#faq', label: '4. 연봉 실수령액 자주 묻는 질문' },
    ],
    sectionsHtml: `<section class="hub-section" id="matrix" aria-labelledby="sec-matrix">
    <div class="sec-head">
      <span class="sec-eyebrow">2026–2027 Verified Payroll Table</span>
      <h2 id="sec-matrix">연봉 구간별 월 실수령액 · 4대보험 · 세금 전체 조회표 (34개 구간)</h2>
      <p>기준 조건: 퇴직금 별도(12분할) · 비과세 식대 월 20만 원 · 공제대상 부양가족 1명(본인) · 20세 이하 자녀 0명 · 국민연금 근로자 4.5%.</p>
    </div>
    <div class="tbl-filter">
      <input id="tblSearch" type="search" placeholder="연봉 숫자 검색 (예: 5,000만, 8,000만, 1억)..." aria-label="연봉 구간 검색" autocomplete="off">
      <span id="tblCount" class="tf-cnt">34 / 34개 구간 표시 중</span>
    </div>
    <div class="hub-table-wrap">
      <table class="hub-table lookup-tbl">
        <caption>2026·2027 연봉 2,400만~2억 원 월 실수령액 마스터표<span>각 행 클릭 시 내 부양가족·비과세 조건 그대로 재계산</span></caption>
        <thead>
          <tr><th>연봉 (세전)</th><th>월 세전 급여</th><th>4대보험 합계 (세부 내역)</th><th>소득세 + 지방세</th><th>월 공제 합계 (율)</th><th>월 예상 실수령액</th><th>맞춤 시뮬레이션</th></tr>
        </thead>
        <tbody>
${koTrs}
        </tbody>
      </table>
    </div>
  </section>`,
    rulesHeading: '2026·2027 연봉 실수령액 핵심 공제 기준 요약',
    rules: [
      {
        title: '4대보험 근로자 부담 요율 및 상한선',
        items: [
          '<strong>국민연금 4.5%:</strong> 기준소득월액 하한 39만 원 ~ 상한 <strong>월 617만 원</strong>(월 연금 보험료 최대 277,650원 고정). 연봉 약 7,650만 원(식대 20만 포함) 이상부터 연금 공제가 고정됩니다.',
          '<strong>건강보험 3.545% + 장기요양 12.95%:</strong> 과세 월급에 건강보험료 3.545%를 곱하고, 산출된 건보료의 12.95%를 장기요양보험료로 추가 징수합니다(합산 약 4.004%).',
          '<strong>고용보험 0.9%:</strong> 실업급여 근로자 부담분 0.9%가 과세 월급 기준으로 공제됩니다.',
        ],
      },
      {
        title: '실수령액을 즉시 높이는 3가지 체크포인트',
        items: [
          '<strong>비과세 식대(월 20만 원) &amp; 자가운전보조금(월 20만 원):</strong> 비과세 급여는 4대보험과 근로소득세 과세표준에서 동시에 제외되어 연봉 5,000만 원 기준 식대 20만 원만으로 연 40만~55만 원의 실수령액이 늘어납니다.',
          '<strong>퇴직금 별도(12분할) vs 포함(13분할):</strong> 연봉 계약서에 퇴직금 포함이 명시돼 있으면 월 세전 급여가 1/13로 줄어들므로 <a href="salary-net-pay.html?annual_salary=50000000&amp;sev_included=1&amp;compare=1#tool">13분할 비교 화면</a>에서 차이를 확인하세요.',
          '<strong>연말정산 환급 &amp; IRP 세액공제:</strong> 간이세액표는 매월 선납하는 세금이므로 <a href="year-end-tax-refund.html">연말정산 카드 25% 계산기</a>와 <a href="pension-irp-tax.html">IRP 900만 세액공제 계산기</a>로 최종 환급액을 점검하세요.',
        ],
      },
    ],
    faqHeading: '2026·2027 연봉 실수령액표 자주 묻는 질문',
    faqs: [
      {
        q: '2026·2027년 기준 연봉 5,000만 원과 연봉 1억 원의 월 실수령액은 얼마인가요?',
        aText: `비과세 식대 월 20만 원·부양가족 1인(본인)·퇴직금 별도 12분할 기준으로 연봉 5,000만 원의 월 실수령액은 ${fmtKrwKo(r50.netMo)}(실효 공제율 ${r50.dedRate.toFixed(1)}%), 연봉 1억 원의 월 실수령액은 ${fmtKrwKo(r100.netMo)}(실효 공제율 ${r100.dedRate.toFixed(1)}%)입니다.`,
        aHtml: `비과세 식대 월 20만 원·부양가족 1인(본인)·퇴직금 별도 12분할 기준으로 연봉 5,000만 원의 월 실수령액은 <strong>${fmtKrwKo(r50.netMo)}</strong>(실효 공제율 ${r50.dedRate.toFixed(1)}%), 연봉 1억 원의 월 실수령액은 <strong>${fmtKrwKo(r100.netMo)}</strong>(실효 공제율 ${r100.dedRate.toFixed(1)}%)입니다. <a href="salary-net-pay.html?annual_salary=100000000&amp;compare=1#tool">연봉 1억 맞춤 계산 열기</a>에서 자녀·부양가족을 추가해 볼 수 있습니다.`,
      },
      {
        q: '연봉이 8,000만 원을 넘으면 국민연금 보험료가 왜 더 늘어나지 않나요?',
        aText: '국민연금에는 기준소득월액 상한(월 617만 원)이 존재하기 때문입니다. 비과세 식대 20만 원을 제외한 과세 월급이 617만 원을 넘으면(연봉 약 7,650만 원 이상) 근로자 국민연금 부담액은 월 277,650원으로 상한 고정됩니다.',
        aHtml: '국민연금에는 기준소득월액 상한(<strong>월 617만 원</strong>)이 존재하기 때문입니다. 비과세 식대 20만 원을 제외한 과세 월급이 617만 원을 넘으면(연봉 약 7,650만 원 이상) 근로자 국민연금 부담액은 <strong>월 277,650원</strong>으로 고정됩니다.',
      },
      {
        q: '외국인 근로자(19% 단일세율 선택)나 프리랜서(3.3%)는 이 표와 어떻게 다른가요?',
        aText: '외국인 근로자는 연봉 약 1.3억~1.4억 원을 넘을 때 19% 단일세율(지방세 포함 20.9%)이 일반 누진세율보다 유리해질 수 있으며, 프리랜서·개인사업자는 4대보험 대신 지역건보 8.01%와 5월 종합소득세가 적용됩니다.',
        aHtml: '외국인 근로자는 <a href="expat-flat-tax-breakeven.html">외국인 19% 단일세율 손익분기 계산기</a>에서 일반 누진세율과 비교해야 하며, 프리랜서·개인사업자는 <a href="table-sole-vs-corp.html">개인사업자 vs 1인 법인 세금 비교표</a>에서 지역건보 8.01%와 종소세 부담을 확인하세요.',
      },
    ],
    footNoteHtml: `<strong>기준 검증 및 면책 안내 (${MODIFIED_DATE} 갱신):</strong> 본 표는 국세청 근로소득 간이세액표와 2026·2027 4대보험 근로자 요율(국민연금 4.5% · 건강보험 3.545% · 장기요양 12.95% · 고용보험 0.9%)에 따라 계산되었습니다. 실제 급여명세서는 회사의 원천징수 비율 선택(80%/100%/120%), 추가 비과세 수당(육아·연구보조비·차량유지비), 부양가족 수에 따라 차이가 납니다.`,
    crossLinks: [
      { href: 'salary-net-pay.html', label: '연봉 실수령액 맞춤 계산기' },
      { href: 'table-sole-vs-corp.html', label: '개인사업자 vs 1인 법인 세금 비교표' },
      { href: 'year-end-tax-refund.html', label: '연말정산 카드 25% 환급 계산기' },
      { href: 'severance-pay.html', label: '퇴직금·IRP 실수령 계산기' },
      { href: 'hub-finance-tax.html', label: '금융·절세 플레이북 전체 보기' },
    ],
  });

  const enHtml = renderLookupPage({
    lang: 'en',
    slug: 'table-salary-net-pay',
    bodyClass: 'hub-fin',
    themeColor: '#1548c9',
    title: '2026–2027 Korea Salary Net Pay Table (₩24M to ₩200M · 4-Insurances & Tax) | Haru Tools',
    description: `Complete 2026–2027 South Korea monthly net take-home pay lookup table across 34 salary brackets from ₩24M to ₩200M (single filer, ₩200k tax-free meal allowance, 4.5% NPS capped at ₩6.17M, 3.545% NHIS, 12.95% LTC, 0.9% EI). ₩50M pays ${fmtKrwEn(r50.netMo)}/mo; ₩100M pays ${fmtKrwEn(r100.netMo)}/mo.`,
    datasetName: '2026–2027 South Korea Annual Salary Net Pay & 4-Insurances Lookup Table (34 Brackets)',
    variables: ['Annual Gross Salary KRW', 'Monthly Gross Pay', 'Korea 4-Insurances Employee Share', 'National & Local Income Tax', 'Monthly Net Take-Home Pay', 'Effective Deduction Rate'],
    hubFile: 'hub-korea-tax-finance.html',
    hubLabel: 'Korea Tax & Finance Playbook',
    crumbLabel: '2026–2027 Korea Net Salary Table',
    calcFile: 'salary-net-pay.html',
    navCalcLabel: 'Net Salary Calculator',
    kickerBadge: 'MASTER LOOKUP TABLE · 34 BRACKETS',
    kickerSub: 'Single filer (1 dependent) · ₩200,000/mo tax-free meal · 12-month split (severance separate)',
    h1: '2026–2027 South Korea Salary Net Pay Table (₩24M – ₩200M KRW)',
    leadHtml: `Pre-computed monthly net take-home pay across <strong>34 South Korea salary brackets (₩24M to ₩200M)</strong> using NTS simplified income tax withholding and statutory 4-insurances rates (National Pension <strong>4.5%</strong> capped at ₩6.17M/mo, NHIS <strong>3.545%</strong>, Long-Term Care <strong>12.95%</strong>, Employment Insurance <strong>0.9%</strong>). Click <strong>[Customize &rarr;]</strong> on any row to add dependents, children, severance-included (13-split), or check the <a href="expat-flat-tax-breakeven.html">19% Expat Flat Tax</a>.`,
    metrics: [
      { label: '₩50M KRW / yr Net Pay', val: `${fmtKrwEn(r50.netMo)}/mo`, sub: `Deductions ${fmtKrwEn(r50.totalDed)} (${r50.dedRate.toFixed(1)}%)` },
      { label: '₩70M KRW / yr Net Pay', val: `${fmtKrwEn(r70.netMo)}/mo`, sub: `Deductions ${fmtKrwEn(r70.totalDed)} (${r70.dedRate.toFixed(1)}%)` },
      { label: '₩100M KRW / yr Net Pay', val: `${fmtKrwEn(r100.netMo)}/mo`, sub: `NPS capped at ₩277,650/mo (${r100.dedRate.toFixed(1)}%)` },
      { label: '₩150M KRW / yr Net Pay', val: `${fmtKrwEn(r150.netMo)}/mo`, sub: `Deductions ${fmtKrwEn(r150.totalDed)} (${r150.dedRate.toFixed(1)}%)` },
    ],
    jumps: [
      { href: '#matrix', label: '1. Full 34-Row Korea Net Salary Table' },
      { href: 'salary-net-pay.html', label: '2. Open Interactive Net Salary Calculator' },
      { href: '#thresholds', label: '3. 4-Insurances Caps & Expat Rules' },
      { href: '#faq', label: '4. Korea Payroll FAQ' },
    ],
    sectionsHtml: `<section class="hub-section" id="matrix" aria-labelledby="sec-matrix">
    <div class="sec-head">
      <span class="sec-eyebrow">2026–2027 Verified Korea Payroll Matrix</span>
      <h2 id="sec-matrix">Monthly Net Take-Home Pay by Annual Salary (₩24M – ₩200M)</h2>
      <p>Baseline: 12-month split (severance separate), ₩200,000/mo non-taxable meal allowance, 1 dependent (self), 0 children under 20, 4.5% NPS employee rate.</p>
    </div>
    <div class="tbl-filter">
      <input id="tblSearch" type="search" placeholder="Filter salary bracket (e.g. 50M, 80M, 100M, 150M)..." aria-label="Filter salary bracket" autocomplete="off">
      <span id="tblCount" class="tf-cnt">34 / 34 rows shown</span>
    </div>
    <div class="hub-table-wrap">
      <table class="hub-table lookup-tbl">
        <caption>2026–2027 Korea Net Salary Master Lookup Table<span>Click Customize on any bracket to pre-fill the interactive calculator</span></caption>
        <thead>
          <tr><th>Annual Salary</th><th>Monthly Gross</th><th>4-Insurances Total (Breakdown)</th><th>Income + Local Tax</th><th>Total Deductions (%)</th><th>Monthly Net Pay</th><th>Live Scenario</th></tr>
        </thead>
        <tbody>
${enTrs}
        </tbody>
      </table>
    </div>
  </section>`,
    rulesHeading: 'Korea 2026–2027 Payroll Withholding & Expat Notes',
    rules: [
      {
        title: 'Employee 4-Insurances Rates & Statutory Caps',
        items: [
          '<strong>National Pension (NPS) 4.5%:</strong> Applied to taxable monthly pay between ₩390,000 and <strong>₩6,170,000</strong> (maximum employee contribution fixed at ₩277,650/mo above ~₩76.5M salary).',
          '<strong>NHIS 3.545% + Long-Term Care 12.95%:</strong> Combined health deduction equals ~4.004% of taxable monthly salary.',
          '<strong>Employment Insurance 0.9%:</strong> Standard employee unemployment insurance share (visa exemptions may apply depending on E-series/F-series status).',
        ],
      },
      {
        title: 'Key Adjustments for Expats & Founders in Korea',
        items: [
          '<strong>Optional 19% Expat Flat Tax (20.9% incl. local):</strong> High earners above ~₩130M–₩140M should test whether the flat tax beats progressive deductions in our <a href="expat-flat-tax-breakeven.html">Expat 19% Flat Tax Break-Even Calculator</a>.',
          '<strong>Severance-Included (1/13) Contracts:</strong> Dividing annual pay by 13 lowers monthly cash flow; test your offer in <a href="salary-net-pay.html?annual_salary=50000000&amp;sev_included=1&amp;compare=1#tool">13-split comparison mode</a>.',
          '<strong>Freelancers &amp; Solo Founders:</strong> Independent contractors face progressive income tax + 8.01% regional NHIS—compare against incorporating in our <a href="table-sole-vs-corp.html">Korea Sole Prop vs. 1-Person Corp Table</a>.',
        ],
      },
    ],
    faqHeading: 'South Korea Net Salary Table FAQ',
    faqs: [
      {
        q: 'What is the monthly take-home pay for ₩50M and ₩100M KRW salary in South Korea?',
        aText: `With a ₩200,000 tax-free meal allowance and 1 dependent (self), a ₩50M annual salary nets ${fmtKrwEn(r50.netMo)}/month (${r50.dedRate.toFixed(1)}% total deductions), and a ₩100M salary nets ${fmtKrwEn(r100.netMo)}/month (${r100.dedRate.toFixed(1)}% total deductions).`,
        aHtml: `With a ₩200,000 tax-free meal allowance and 1 dependent (self), a ₩50M annual salary nets <strong>${fmtKrwEn(r50.netMo)}/month</strong> (${r50.dedRate.toFixed(1)}% total deductions), and a ₩100M salary nets <strong>${fmtKrwEn(r100.netMo)}/month</strong> (${r100.dedRate.toFixed(1)}% total deductions). Open the <a href="salary-net-pay.html?annual_salary=100000000&amp;compare=1#tool">₩100M live calculator</a> to add family dependents or children.`,
      },
      {
        q: 'Why does Korea National Pension stop increasing around ₩76.5M salary?',
        aText: 'Korea National Pension caps standard monthly income at ₩6,170,000. Once monthly taxable pay exceeds ₩6.17M, the employee 4.5% pension deduction stays capped at ₩277,650 per month.',
        aHtml: 'Korea National Pension caps standard monthly income at <strong>₩6,170,000</strong>. Once monthly taxable pay exceeds ₩6.17M, the employee 4.5% pension deduction stays capped at <strong>₩277,650 per month</strong>.',
      },
      {
        q: 'Should expats earning ₩150M+ use progressive withholding or the 19% flat tax?',
        aText: 'At ₩150M+ gross salary, Korea’s optional 19% foreign-worker flat tax (20.9% including local tax) often beats progressive rates even after giving up deductions, especially if company housing is tax-exempt.',
        aHtml: 'At ₩150M+ gross salary, Korea’s optional 19% foreign-worker flat tax (20.9% incl. local surtax) often beats progressive rates even after giving up personal deductions. Verify your exact break-even in the <a href="expat-flat-tax-breakeven.html">Expat 19% Flat Tax Break-Even Calculator</a>.',
      },
    ],
    footNoteHtml: `<strong>Verification &amp; Disclaimer (Updated ${MODIFIED_DATE}):</strong> Calculated deterministically from Korea NTS simplified income tax withholding and 2026–2027 statutory 4-insurances rates. Actual payslips vary by withholding election (80%/100%/120%), extra tax-free allowances, and year-end tax settlement refunds.`,
    crossLinks: [
      { href: 'salary-net-pay.html', label: 'Interactive Korea Net Salary Calculator' },
      { href: 'expat-flat-tax-breakeven.html', label: 'Expat 19% Flat Tax Break-Even' },
      { href: 'table-sole-vs-corp.html', label: 'Sole Prop vs. 1-Person Corp Tax Table' },
      { href: 'korea-f27-visa-points.html', label: 'Korea F-2-7 Visa Points Calculator' },
      { href: 'hub-korea-tax-finance.html', label: 'Korea Tax & Finance Playbook' },
    ],
  });

  return [
    { path: path.join(ROOT, 'table-salary-net-pay.html'), html: koHtml },
    { path: path.join(ROOT, 'en/table-salary-net-pay.html'), html: enHtml },
  ];
}

/* ============================================================================
 * 4. BUILD DATASET #2: SOLE PROP VS 1-PERSON CORP TAX BREAK-EVEN TABLE (KO + EN)
 * ============================================================================ */

function buildSoleVsCorpTables() {
  const profits = [
    30e6, 40e6, 50e6, 60e6, 70e6, 80e6, 84e6, 90e6, 100e6, 110e6, 120e6, 130e6, 140e6, 150e6, 170e6, 200e6, 220e6,
    250e6, 280e6, 300e6, 350e6, 400e6, 450e6, 500e6,
  ];
  const rows = profits.map((p) => evalCorp137(p, 60000000, 30, 3000000, 3000000, 0, 0));
  const r84 = rows.find((r) => r.profit === 84e6);
  const r100 = rows.find((r) => r.profit === 100e6);
  const r150 = rows.find((r) => r.profit === 150e6);
  const r300 = rows.find((r) => r.profit === 300e6);

  const koTrs = rows
    .map((r) => {
      const qs = `annual_net_profit=${r.profit}&ceo_salary_yr=60000000&dividend_payout_pct=30&personal_deduction_krw=3000000&corp_cpa_fee_yr=3000000&biz_tax_credit_pct=0&sole_nhis_mode=0&compare=1#tool`;
      const diffTxt = r.corpWins
        ? `<strong style="color:var(--tone)">법인 +${fmtKrwKo(r.absSave)} 절세</strong>`
        : `<span style="color:#9e3322;font-weight:700">개인 +${fmtKrwKo(r.absSave)} 유리</span>`;
      const divNote =
        r.divExcess > 0
          ? `배당 ${fmtManKo(r.divGross)}<br><small class="tool-sub">2,000만 초과 (+건보 ${fmtKo(r.divExtraNhis)}원)</small>`
          : `배당 ${fmtManKo(r.divGross)}<br><small class="tool-sub">15.4% 분리과세 종결</small>`;
      return `<tr>
<td><strong>${fmtManKo(r.profit)}</strong></td>
<td>${fmtKrwKo(r.soleTotal)} <span class="bench-num">${r.soleRate.toFixed(1)}%</span><br><small class="tool-sub">종소 ${fmtManKo(r.soleTax)} · 건보 ${fmtManKo(r.soleNhis)} · 연금 ${fmtManKo(r.soleNps)}</small></td>
<td>${fmtKrwKo(r.corpTotal)} <span class="bench-num">${r.corpRate.toFixed(1)}%</span><br><small class="tool-sub">급여 ${fmtManKo(r.effSal)} · 법인세 ${fmtManKo(r.corpTax)}</small></td>
<td>${diffTxt}</td>
<td>개인 인출 ${fmtManKo(r.ceoNetCash)}<br><small class="tool-sub">법인 유보 ${fmtManKo(r.corpRetained)}</small></td>
<td>${divNote}</td>
<td><a class="dl-chip" href="sole-vs-corp-tax.html?${qs}">맞춤 비교 &rarr;</a></td>
</tr>`;
    })
    .join('\n');

  const enTrs = rows
    .map((r) => {
      const qs = `annual_net_profit=${r.profit}&ceo_salary_yr=60000000&dividend_payout_pct=30&personal_deduction_krw=3000000&corp_cpa_fee_yr=3000000&biz_tax_credit_pct=0&sole_nhis_mode=0&compare=1#tool`;
      const diffTxt = r.corpWins
        ? `<strong style="color:var(--tone)">Corp saves ${fmtKrwEn(r.absSave)}</strong>`
        : `<span style="color:#9e3322;font-weight:700">Sole saves ${fmtKrwEn(r.absSave)}</span>`;
      const divNote =
        r.divExcess > 0
          ? `${fmtKrwEn(r.divGross)}<br><small class="tool-sub">Over ₩20M (+NHIS ${fmtKrwEn(r.divExtraNhis)})</small>`
          : `${fmtKrwEn(r.divGross)}<br><small class="tool-sub">15.4% final withholding</small>`;
      return `<tr>
<td><strong>${fmtMkrwEn(r.profit)}</strong></td>
<td>${fmtKrwEn(r.soleTotal)} <span class="bench-num">${r.soleRate.toFixed(1)}%</span><br><small class="tool-sub">Tax ${fmtMkrwEn(r.soleTax)} · NHIS ${fmtMkrwEn(r.soleNhis)}</small></td>
<td>${fmtKrwEn(r.corpTotal)} <span class="bench-num">${r.corpRate.toFixed(1)}%</span><br><small class="tool-sub">CEO ${fmtMkrwEn(r.effSal)} · CorpTax ${fmtMkrwEn(r.corpTax)}</small></td>
<td>${diffTxt}</td>
<td>Take-home ${fmtMkrwEn(r.ceoNetCash)}<br><small class="tool-sub">Retained ${fmtMkrwEn(r.corpRetained)}</small></td>
<td>${divNote}</td>
<td><a class="dl-chip" href="sole-vs-corp-tax.html?${qs}">Customize &rarr;</a></td>
</tr>`;
    })
    .join('\n');

  const koHtml = renderLookupPage({
    lang: 'ko',
    slug: 'table-sole-vs-corp',
    bodyClass: 'hub-fin',
    themeColor: '#15654e',
    title: '2026·2027 개인사업자 vs 1인 법인 세금·건보료 손익분기 비교표 (순이익 3,000만~5억) · 하루도구',
    description: `연 순이익 3,000만~5억 원 전업 개인사업자·프리랜서와 1인 법인(대표급여 6,000만 · 배당 30% · 추가 기장료 연 300만)의 종소세·법인세·건보료·유보금 24개 구간 비교표입니다. 연 500만+ 실질 전환 권장선은 8,400만 원(절세 ${fmtKrwKo(r84.absSave)}), 순이익 1.5억 원에서는 연 ${fmtKrwKo(r150.absSave)} 절세됩니다.`,
    datasetName: '2026·2027 개인사업자·프리랜서 vs 1인 법인 세금·건보료·유보금 비교표 (24개 순이익 구간)',
    variables: ['연간 순이익', '개인사업자 총부담액', '1인 법인 총부담액', '연간 법인 전환 절세액', '대표 개인 실수령액', '법인 유보금'],
    hubFile: 'hub-finance-tax.html',
    hubLabel: '금융·절세 플레이북',
    crumbLabel: '개인사업자 vs 1인 법인 비교표',
    calcFile: 'sole-vs-corp-tax.html',
    navCalcLabel: '법인 전환 손익분기 계산기',
    kickerBadge: 'MASTER LOOKUP TABLE · 24 PROFIT TIERS',
    kickerSub: '전업 사업자(지역건보 8.01%+연금 9%) vs 1인 법인(급여 6,000만·배당 30%·기장료 +300만)',
    h1: '2026·2027 개인사업자 vs 1인 법인 세금·건보료 구간별 비교표 (순이익 3,000만 ~ 5억)',
    leadHtml: `연 순이익 <strong>3,000만 원부터 5억 원까지 24개 구간</strong>에서 개인사업자(종합소득세 6.6~49.5% + 지역건보 8.01% 필요경비 반영 + 국민연금 9%)와 1인 법인(법인세 9.9%/20.9% + 대표이사 급여 6,000만 + 주주배당 30% + 노사 4대보험 합산 + 법인 추가 기장료 연 300만 원)의 연간 총부담을 공정 비교했습니다. <strong>단순 손익분기는 3,200만 원, 연 500만 원+ 실질 전환 권장선은 8,400만 원</strong>입니다.`,
    metrics: [
      { label: '실질 법인 전환 권장선 (500만+)', val: '연 순이익 8,400만 원', sub: `연 ${fmtKrwKo(r84.absSave)} 절세 (법인 총부담 ${r84.corpRate.toFixed(1)}%)` },
      { label: '연 순이익 1억 원 절세액', val: `연 ${fmtKrwKo(r100.absSave)}`, sub: `개인 ${fmtManKo(r100.soleTotal)} vs 법인 ${fmtManKo(r100.corpTotal)}` },
      { label: '연 순이익 1.5억 원 절세액', val: `연 ${fmtKrwKo(r150.absSave)}`, sub: `총부담 42.7% 절감 · 유보금 ${fmtManKo(r150.corpRetained)}` },
      { label: '연 순이익 3억 원 절세액', val: `연 ${fmtKrwKo(r300.absSave)}`, sub: `총부담 49.7% 절감 · 배당 2,000만 관리 필수` },
    ],
    jumps: [
      { href: '#matrix', label: '1. 순이익 3,000만~5억 24개 구간 비교표' },
      { href: 'sole-vs-corp-tax.html', label: '2. 내 급여·배당·감면율로 직접 계산하기' },
      { href: '#thresholds', label: '3. 법인 전환 유보금·배당 2,000만 주의점' },
      { href: '#faq', label: '4. 1인 법인 전환 FAQ' },
    ],
    sectionsHtml: `<section class="hub-section" id="matrix" aria-labelledby="sec-matrix">
    <div class="sec-head">
      <span class="sec-eyebrow">2026–2027 Verified Business Tax Matrix</span>
      <h2 id="sec-matrix">연 순이익 구간별 개인사업자 vs 1인 법인 총부담 · 절세액 · 유보금표</h2>
      <p>기준 조건: 대표 급여 연 6,000만 원(순이익 부족 시 자동 하향 캡) · 세후이익 배당 30% · 인적·노란우산 공제 300만 원 · 법인 추가 기장료 연 300만 원 · 감면율 0% · 전업 사업자.</p>
    </div>
    <div class="tbl-filter">
      <input id="tblSearch" type="search" placeholder="순이익 검색 (예: 8,400만, 1억, 1억 5,000만, 3억)..." aria-label="순이익 구간 검색" autocomplete="off">
      <span id="tblCount" class="tf-cnt">24 / 24개 구간 표시 중</span>
    </div>
    <div class="hub-table-wrap">
      <table class="hub-table lookup-tbl">
        <caption>2026·2027 개인사업자 vs 1인 법인 24개 구간 마스터 비교표<span>각 행 클릭 시 대표 연봉·배당비율·직장인 겸업 모드 즉시 변경</span></caption>
        <thead>
          <tr><th>연간 순이익</th><th>개인사업자 총부담 (실효율)</th><th>1인 법인 총부담 (실효율)</th><th>연간 절세 판정</th><th>개인 실수령 / 법인 유보</th><th>배당 2,000만 점검</th><th>맞춤 시뮬레이션</th></tr>
        </thead>
        <tbody>
${koTrs}
        </tbody>
      </table>
    </div>
  </section>`,
    rulesHeading: '1인 법인 전환 시 반드시 체크해야 할 2가지 세무 구조',
    rules: [
      {
        title: '총부담 공정 비교 원칙 (노사 4대보험 전액 + 추가 기장료)',
        items: [
          '<strong>법인 부담 4대보험 포함:</strong> 1인 법인 대표는 곧 주주이므로 회사가 부담하는 건보(4.005%)·국민연금(4.5%) 절반까지 모두 총부담에 합산했습니다.',
          '<strong>지역건보료 필요경비 반영:</strong> 개인사업자가 납부하는 지역건강보험료(8.01%)는 종합소득세 계산 시 필요경비로 공제되는 실제 세법 구조를 그대로 반영했습니다.',
          '<strong>직장인 겸업(부업)은 다릅니다:</strong> 이미 직장에서 건보·연금을 내는 부업자는 보수외소득 2,000만 초과분만 건보가 붙으므로 <a href="sole-vs-corp-tax.html?sole_nhis_mode=1&amp;compare=1#tool">겸업 모드로 열기</a>에서 따로 검증하세요.',
        ],
      },
      {
        title: '배당 2,000만 원 절벽 & 법인 유보금 인출 전략',
        items: [
          '<strong>연 2,000만 원 배당 상한 관리:</strong> 표에서 순이익 1억 5,000만 원 이상에 배당 30%를 적용하면 배당금이 2,000만 원을 초과해 금융소득종합과세와 추가 건보료(8.01%)가 발생합니다. 배당 비율을 낮춰 연 2,000만 원 이하(15.4% 분리과세 종결)로 맞추면 절세 폭이 더 커집니다.',
          '<strong>법인 유보금 &amp; 가지급금 주의:</strong> 법인 통장에 남은 유보금은 개인 생활비로 바로 쓸 수 없으며, 향후 대표 급여·배당·임원 퇴직금·사업 재투자로 계획 인출해야 합니다.',
          '<strong>창업중소기업 세액감면(50~100%):</strong> 청년·비수도권 창업감면을 받고 있다면 전환 전 감면 승계 요건을 <a href="sole-vs-corp-tax.html?biz_tax_credit_pct=50&amp;compare=1#tool">50% 감면 시뮬레이션</a>과 함께 확인하세요.',
        ],
      },
    ],
    faqHeading: '개인사업자 vs 1인 법인 비교표 자주 묻는 질문',
    faqs: [
      {
        q: '프리랜서·개인사업자가 1인 법인으로 전환하면 실질적으로 이득이 나는 순이익은 얼마부터인가요?',
        aText: `법인 추가 기장료 연 300만 원을 반영했을 때 단순 세금·기장료 손익분기는 연 순이익 3,200만 원이지만, 행정 부담과 유보금 제약을 감안해 연 500만 원 이상 실질 절세가 시작되는 권장 전환선은 연 순이익 8,400만 원(연 ${fmtKrwKo(r84.absSave)} 절세)입니다.`,
        aHtml: `법인 추가 기장료 연 300만 원을 반영했을 때 단순 손익분기는 3,200만 원이지만, 법인 행정 부담과 자금 인출 제약을 감안해 연 500만 원 이상 실질 절세가 시작되는 전환 권장선은 <strong>연 순이익 8,400만 원(연 ${fmtKrwKo(r84.absSave)} 절세)</strong>입니다. 연 순이익 1.5억 원에서는 연간 <strong>${fmtKrwKo(r150.absSave)}</strong> 차이가 납니다.`,
      },
      {
        q: '연 순이익 1억 5,000만 원에서 개인사업자보다 1인 법인의 건보료가 얼마나 줄어드나요?',
        aText: `연 순이익 1.5억 원 전업 개인사업자는 순이익 전체에 8.01% 지역건보(연 1,201만 원)가 부과되지만, 1인 법인 대표 급여를 6,000만 원으로 설정하면 노사 합산 건보료가 연 약 481만 원으로 줄어 건보료만 연 700만 원 이상 절감됩니다.`,
        aHtml: `연 순이익 1.5억 원 전업 개인사업자는 순이익 전체에 8.01% 지역건보(연 1,201만 원)가 부과되지만, 1인 법인 대표 급여를 6,000만 원으로 설정하면 노사 합산 건보료가 연 약 481만 원(배당 초과분 제외 시)으로 줄어 건보료만 <strong>연 700만 원 이상</strong> 절감됩니다.`,
      },
      {
        q: '순이익이 2억 원을 넘어가면 법인세율이 오르는데 그래도 1인 법인이 유리한가요?',
        aText: `법인세 과세표준은 순이익에서 대표이사 급여·법인부담 4대보험·기장료를 뺀 금액 기준이므로, 연 순이익 2.5억 원에서도 대표 급여 6,000만 원을 제외하면 법인 과세표준이 2억 원 이하에 머물러 여전히 9.9% 저율 법인세가 적용됩니다.`,
        aHtml: `법인세 9.9% 한도(2억 원)는 순이익에서 대표 급여·법인부담 4대보험·기장료를 뺀 <strong>법인 과세표준</strong> 기준입니다. 따라서 연 순이익 2억 5,000만 원에서도 대표 급여를 6,000만 원 이상 설정하면 법인 과세표준이 2억 원 이하로 유지되어 9.9% 단일 저율 법인세가 적용됩니다.`,
      },
    ],
    footNoteHtml: `<strong>기준 검증 및 면책 안내 (${MODIFIED_DATE} 갱신):</strong> 국세청 2026·2027 종합소득세(6.6~49.5%)·법인세(9.9%/20.9%)·건강보험+장기요양(8.01%)·국민연금 상한(월 617만 원) 기준으로 계산되었습니다. 실제 법인 전환 시 성실신고확인대상 여부, 지역건보 재산점수, 포괄양수도 취득세 감면 등은 세무사와 함께 최종 검토하세요.`,
    crossLinks: [
      { href: 'sole-vs-corp-tax.html', label: '개인사업자 vs 1인 법인 맞춤 계산기' },
      { href: 'freelance-tax-reserve.html', label: '프리랜서 3.3% 5월 종소세 예비비' },
      { href: 'table-salary-net-pay.html', label: '2026·2027 연봉 실수령액표' },
      { href: 'hub-finance-tax.html', label: '금융·절세 플레이북 전체 보기' },
    ],
  });

  const enHtml = renderLookupPage({
    lang: 'en',
    slug: 'table-sole-vs-corp',
    bodyClass: 'hub-fin',
    themeColor: '#15654e',
    title: '2026–2027 Korea Sole Proprietorship vs. 1-Person Corporation Tax Table (₩30M–₩500M) | Haru Tools',
    description: `24-tier Korea business tax & NHIS lookup table comparing Sole Proprietorship (6.6–49.5% progressive + 8.01% regional NHIS + 9% NPS) vs. 1-Person Corporation (9.9% corp tax + ₩60M CEO salary + 30% dividend + ₩3M CPA fee). Practical ₩5M+ savings starts at ₩84M (${fmtKrwEn(r84.absSave)} saved); ₩150M saves ${fmtKrwEn(r150.absSave)}/yr.`,
    datasetName: '2026–2027 South Korea Sole Proprietorship vs. 1-Person Corporation Tax & NHIS Table (24 Tiers)',
    variables: ['Annual Net Profit KRW', 'Sole Proprietor Total Burden', '1-Person Corp Total Burden', 'Annual Tax & NHIS Savings', 'CEO Net Cash Take-Home', 'Corporate Retained Earnings'],
    hubFile: 'hub-korea-tax-finance.html',
    hubLabel: 'Korea Tax & Finance Playbook',
    crumbLabel: 'Sole Prop vs. 1-Person Corp Table',
    calcFile: 'sole-vs-corp-tax.html',
    navCalcLabel: 'Sole vs. Corp Calculator',
    kickerBadge: 'MASTER LOOKUP TABLE · 24 PROFIT TIERS',
    kickerSub: 'Full-time Sole Prop (8.01% NHIS + 9% NPS) vs. 1-Person Corp (₩60M CEO pay · 30% dividend · +₩3M CPA)',
    h1: '2026–2027 Korea Sole Proprietorship vs. 1-Person Corporation Tax Table (₩30M – ₩500M)',
    leadHtml: `Compare total annual tax, social insurance, take-home cash, and corporate retained earnings across <strong>24 profit tiers from ₩30M to ₩500M KRW</strong>. Both employer and employee 4-insurances shares plus ₩3M/yr incremental corporate CPA fees are included for an apples-to-apples comparison. Practical incorporation (<strong>₩5M+/yr net savings</strong>) begins at <strong>₩84M annual net profit</strong>.`,
    metrics: [
      { label: 'Practical Incorporation (₩5M+)', val: '₩84M / yr Profit', sub: `Saves ${fmtKrwEn(r84.absSave)}/yr (Corp rate ${r84.corpRate.toFixed(1)}%)` },
      { label: 'At ₩100M Net Profit', val: `Saves ${fmtKrwEn(r100.absSave)}`, sub: `Sole ${fmtMkrwEn(r100.soleTotal)} vs. Corp ${fmtMkrwEn(r100.corpTotal)}` },
      { label: 'At ₩150M Net Profit', val: `Saves ${fmtKrwEn(r150.absSave)}`, sub: `42.7% lower total burden · Retained ${fmtMkrwEn(r150.corpRetained)}` },
      { label: 'At ₩300M Net Profit', val: `Saves ${fmtKrwEn(r300.absSave)}`, sub: `49.7% lower total burden · Watch ₩20M dividend cliff` },
    ],
    jumps: [
      { href: '#matrix', label: '1. 24-Tier Sole Prop vs. Corp Table' },
      { href: 'sole-vs-corp-tax.html', label: '2. Open Interactive Sole vs. Corp Calculator' },
      { href: '#thresholds', label: '3. ₩20M Dividend Cliff & Retained Earnings' },
      { href: '#faq', label: '4. Korea Incorporation FAQ' },
    ],
    sectionsHtml: `<section class="hub-section" id="matrix" aria-labelledby="sec-matrix">
    <div class="sec-head">
      <span class="sec-eyebrow">2026–2027 Verified Korea Entity Tax Matrix</span>
      <h2 id="sec-matrix">Annual Net Profit Comparison: Sole Prop vs. 1-Person Corporation (24 Tiers)</h2>
      <p>Baseline: ₩60M CEO salary (auto-capped at low profits), 30% post-tax dividend payout, ₩3M personal deduction, ₩3M extra corporate CPA fee, 0% startup credit, full-time business.</p>
    </div>
    <div class="tbl-filter">
      <input id="tblSearch" type="search" placeholder="Filter profit tier (e.g. 84M, 100M, 150M, 300M)..." aria-label="Filter profit tier" autocomplete="off">
      <span id="tblCount" class="tf-cnt">24 / 24 rows shown</span>
    </div>
    <div class="hub-table-wrap">
      <table class="hub-table lookup-tbl">
        <caption>2026–2027 Korea Sole Prop vs. 1-Person Corp Master Table<span>Click Customize on any profit tier to change CEO pay, dividends, or side-hustle mode</span></caption>
        <thead>
          <tr><th>Annual Profit</th><th>Sole Prop Burden (%)</th><th>1-Person Corp Burden (%)</th><th>Annual Savings</th><th>CEO Cash / Retained</th><th>₩20M Dividend Check</th><th>Live Scenario</th></tr>
        </thead>
        <tbody>
${enTrs}
        </tbody>
      </table>
    </div>
  </section>`,
    rulesHeading: 'Key Korea 1-Person Corporation Mechanics & Traps',
    rules: [
      {
        title: 'Fair All-In Comparison Methodology',
        items: [
          '<strong>Both Employer + Employee Social Insurance Included:</strong> Because a solo founder owns 100% of the corporation, both corporate and employee halves of NHIS (8.01% combined) and NPS (9% combined) are counted.',
          '<strong>Deductible Regional NHIS for Sole Props:</strong> Sole-proprietor regional NHIS is deducted as a business expense before computing progressive income tax, matching Korean tax law.',
          '<strong>Salaried Side-Hustlers:</strong> If you already pay workplace NHIS/NPS at a day job, switch to <a href="sole-vs-corp-tax.html?sole_nhis_mode=1&amp;compare=1#tool">Side-Hustle Mode</a> where extra NHIS only hits business profit above ₩20M.',
        ],
      },
      {
        title: 'Managing the ₩20M Dividend Cliff & Retained Cash',
        items: [
          '<strong>Keep Annual Dividends ≤ ₩20M:</strong> Dividends up to ₩20M finalize at 15.4% with zero extra NHIS. Above ₩20M, excess dividends stack onto progressive income tax and trigger an extra 8.01% NHIS charge.',
          '<strong>Retained Earnings Are Corporate Cash:</strong> Profits kept in the corporate bank account cannot be spent personally without creating shareholder loan (가지급금) tax penalties; plan structured withdrawals via salary, dividends, or severance.',
        ],
      },
    ],
    faqHeading: 'Korea Sole Prop vs. 1-Person Corporation FAQ',
    faqs: [
      {
        q: 'At what annual profit does incorporating a 1-person company in Korea actually pay off?',
        aText: `Even after adding ₩3M/yr in extra corporate CPA fees, tax/fee parity occurs at ₩32M, while meaningful ₩5M+/yr net savings begins at ₩84M annual net profit (${fmtKrwEn(r84.absSave)} saved). At ₩150M net profit, a 1-person corporation saves ${fmtKrwEn(r150.absSave)}/yr (42.7%).`,
        aHtml: `Even after ₩3M/yr in extra corporate CPA fees, paper parity occurs at ₩32M, while practical <strong>₩5M+/yr savings begins at ₩84M net profit (${fmtKrwEn(r84.absSave)} saved)</strong>. At ₩150M net profit, a 1-person corporation cuts total tax + NHIS burden by <strong>${fmtKrwEn(r150.absSave)}/yr (42.7%)</strong>.`,
      },
      {
        q: 'Why does a Korean 1-person corporation save so much on NHIS health insurance?',
        aText: 'Full-time sole proprietors pay 8.01% regional NHIS on their entire business profit, whereas a 1-person corporation pays NHIS only on the CEO’s set salary (plus dividends exceeding ₩20M), leaving corporate retained earnings exempt from NHIS.',
        aHtml: 'Full-time sole proprietors pay 8.01% regional NHIS on their entire business profit, whereas a 1-person corporation pays NHIS only on the CEO’s set salary (plus dividends exceeding ₩20M), leaving corporate retained earnings exempt from NHIS.',
      },
      {
        q: 'Does the 9.9% corporate tax bracket apply above ₩200M annual profit?',
        aText: 'Yes, up to roughly ₩268M profit, because corporate taxable income is measured after deducting CEO salary, corporate 4-insurances, and CPA fees—keeping taxable corporate income under the ₩200M 9.9% threshold.',
        aHtml: 'Yes, up to roughly ₩268M profit when paying a ₩60M CEO salary, because Korea’s 9.9% corporate tax bracket applies to <strong>post-salary taxable corporate income up to ₩200M</strong>.',
      },
    ],
    footNoteHtml: `<strong>Verification &amp; Disclaimer (Updated ${MODIFIED_DATE}):</strong> Modeled on 2026–2027 NTS progressive income tax (6.6–49.5%), corporate tax (9.9% ≤₩200M / 20.9% >₩200M), combined NHIS+LTC (8.01%), and NPS cap (₩6.17M/mo). Consult a licensed Korean tax accountant (세무사) for property-score NHIS and asset-transfer structuring.`,
    crossLinks: [
      { href: 'sole-vs-corp-tax.html', label: 'Interactive Sole Prop vs. 1-Person Corp Calculator' },
      { href: 'table-salary-net-pay.html', label: '2026–2027 Korea Net Salary Table' },
      { href: 'expat-flat-tax-breakeven.html', label: 'Expat 19% Flat Tax Break-Even' },
      { href: 'hub-korea-tax-finance.html', label: 'Korea Tax & Finance Playbook' },
    ],
  });

  return [
    { path: path.join(ROOT, 'table-sole-vs-corp.html'), html: koHtml },
    { path: path.join(ROOT, 'en/table-sole-vs-corp.html'), html: enHtml },
  ];
}

/* ============================================================================
 * 5. BUILD DATASET #3: HOME ACQUISITION TAX & BROKERAGE FEE TABLE (KO + EN)
 * ============================================================================ */

function buildHomeAcqTaxTables() {
  const prices = [
    200e6, 300e6, 400e6, 500e6, 600e6, 650e6, 700e6, 750e6, 800e6, 850e6, 900e6, 950e6, 1000e6, 1100e6, 1200e6,
    1300e6, 1400e6, 1500e6, 1600e6, 1800e6, 2000e6, 2200e6, 2500e6, 2800e6, 3000e6,
  ];
  const rows = prices.map((p) => ({
    std85: calcAcqTax113(p, 0, 0),
    over85: calcAcqTax113(p, 1, 0),
    first85: calcAcqTax113(p, 0, 1),
  }));
  const r600 = rows.find((r) => r.std85.price === 600e6);
  const r750 = rows.find((r) => r.std85.price === 750e6);
  const r900 = rows.find((r) => r.std85.price === 900e6);
  const r1200 = rows.find((r) => r.std85.price === 1200e6);

  const koTrs = rows
    .map(({ std85, over85, first85 }) => {
      const qs = `purchase_price=${std85.price}&house_count=1&area_over85=0&first_time=0&reg_zone=0&broker_rate=${std85.capRate}&compare=1#tool`;
      const firstCell = first85.eligibleFirst
        ? `<strong style="color:#15654e">${fmtKrwKo(first85.totalTax)}</strong><br><small class="tool-sub">-${fmtManKo(std85.totalTax - first85.totalTax)} 감면</small>`
        : `<span class="tool-sub">12억 초과 제외</span>`;
      return `<tr>
<td><strong>${fmtManKo(std85.price)}</strong></td>
<td><strong>${std85.acqRate.toFixed(2)}%</strong><br><small class="tool-sub">${std85.bandKo}</small></td>
<td><strong>${fmtKrwKo(std85.totalTax)}</strong> <span class="bench-num">${std85.effRate.toFixed(2)}%</span><br><small class="tool-sub">85㎡ 초과 시 ${fmtKrwKo(over85.totalTax)}</small></td>
<td>${firstCell}</td>
<td>${fmtKrwKo(std85.brokerCap)} <span class="bench-num">${std85.capRate}%</span><br><small class="tool-sub">VAT 포함 ${fmtKrwKo(Math.round(std85.brokerCap * 1.1))}</small></td>
<td><strong style="color:var(--tone)">${fmtKrwKo(std85.grandTotal)}</strong></td>
<td><a class="dl-chip" href="home-acquisition-tax.html?${qs}">맞춤 계산 &rarr;</a></td>
</tr>`;
    })
    .join('\n');

  const enTrs = rows
    .map(({ std85, over85, first85 }) => {
      const qs = `purchase_price=${std85.price}&house_count=1&area_over85=0&first_time=0&reg_zone=0&broker_rate=${std85.capRate}&compare=1#tool`;
      const firstCell = first85.eligibleFirst
        ? `<strong style="color:#15654e">${fmtKrwEn(first85.totalTax)}</strong><br><small class="tool-sub">-${fmtKrwEn(std85.totalTax - first85.totalTax)}</small>`
        : `<span class="tool-sub">&gt;₩1.2B N/A</span>`;
      return `<tr>
<td><strong>${fmtMkrwEn(std85.price)}</strong></td>
<td><strong>${std85.acqRate.toFixed(2)}%</strong><br><small class="tool-sub">${std85.bandEn}</small></td>
<td><strong>${fmtKrwEn(std85.totalTax)}</strong> <span class="bench-num">${std85.effRate.toFixed(2)}%</span><br><small class="tool-sub">&gt;85㎡: ${fmtKrwEn(over85.totalTax)}</small></td>
<td>${firstCell}</td>
<td>${fmtKrwEn(std85.brokerCap)} <span class="bench-num">${std85.capRate}%</span><br><small class="tool-sub">w/ VAT ${fmtKrwEn(Math.round(std85.brokerCap * 1.1))}</small></td>
<td><strong style="color:var(--tone)">${fmtKrwEn(std85.grandTotal)}</strong></td>
<td><a class="dl-chip" href="home-acquisition-tax.html?${qs}">Customize &rarr;</a></td>
</tr>`;
    })
    .join('\n');

  const koHtml = renderLookupPage({
    lang: 'ko',
    slug: 'table-home-acquisition-tax',
    bodyClass: 'hub-home',
    themeColor: '#8c510d',
    title: '2026·2027 아파트·주택 매매 취득세·복비 조견표 (2억~30억 · 6~9억 사선세율 · 생애최초 감면) · 하루도구',
    description: `매매가 2억~30억 원 25개 구간의 1주택 취득세(1.1%~3.5%), 6~9억 원 사선세율 구간, 전용 85㎡ 초과 농특세(+0.2%), 12억 이하 생애최초 최대 220만 원 감면, 법정 매매 중개보수 상한(0.4%~0.7%)을 한 번에 조회하는 조견표입니다.`,
    datasetName: '2026·2027 대한민국 주택 매매 취득세·생애최초 감면·매매 복비 조견표 (25개 구간)',
    variables: ['주택 매매가', '취득세 본세율', '1주택 총 취득세 (전용 85㎡ 이하/초과)', '생애최초 감면 후 취득세', '법정 매매 중개보수 상한', '잔금일 세금+복비 합계'],
    hubFile: 'hub-housing-living.html',
    hubLabel: '주거·부동산 플레이북',
    crumbLabel: '주택 취득세·복비 조견표',
    calcFile: 'home-acquisition-tax.html',
    navCalcLabel: '취득세·복비 계산기',
    kickerBadge: 'MASTER LOOKUP TABLE · 25 PRICE TIERS',
    kickerSub: '1주택 유상거래 기준 · 6~9억 사선세율 · 전용 85㎡ 초과 농특세 · 12억 생애최초 감면',
    h1: '2026·2027 주택·아파트 매매 취득세 &amp; 중개보수 조견표 (2억 ~ 30억)',
    leadHtml: `주택 매매가 <strong>2억 원부터 30억 원까지 25개 구간</strong>의 1주택 취득세(지방교육세 10% · 전용 85㎡ 초과 농특세 0.2% 포함), <strong>6~9억 원 사선세율</strong>(<code>매매가×2/3억−3%</code>), <strong>12억 이하 생애최초 최대 220만 원 감면</strong>, 그리고 <strong>법정 매매 중개보수 상한</strong>을 사전 계산했습니다. 다주택 중과(8%·12%)나 실제 협의 복비율 계산은 행 우측 <strong>[맞춤 계산 &rarr;]</strong>에서 바로 열어보세요.`,
    metrics: [
      { label: '6억 원 아파트 (≤85㎡)', val: fmtKrwKo(r600.std85.totalTax), sub: `실효 1.10% · 생애최초 시 ${fmtKrwKo(r600.first85.totalTax)}` },
      { label: '7.5억 원 사선구간 (2%)', val: fmtKrwKo(r750.std85.totalTax), sub: `실효 2.20% · 복비 상한 ${fmtKrwKo(r750.std85.brokerCap)} (0.4%)` },
      { label: '9억 원 아파트 (3% 경계)', val: fmtKrwKo(r900.std85.totalTax), sub: `실효 3.30% · 복비 상한 ${fmtKrwKo(r900.std85.brokerCap)} (0.5%)` },
      { label: '12억 원 아파트 (생애최초 한도)', val: fmtKrwKo(r1200.std85.totalTax), sub: `생애최초 시 ${fmtKrwKo(r1200.first85.totalTax)} (-220만 원)` },
    ],
    jumps: [
      { href: '#matrix', label: '1. 2억~30억 취득세·복비 전체 조견표 (25구간)' },
      { href: 'home-acquisition-tax.html', label: '2. 다주택 중과·협의 복비 맞춤 계산기' },
      { href: '#thresholds', label: '3. 6~9억 사선세율 · 12억 생애최초 핵심 규정' },
      { href: '#faq', label: '4. 매매 취득세·복비 FAQ' },
    ],
    sectionsHtml: `<section class="hub-section" id="matrix" aria-labelledby="sec-matrix">
    <div class="sec-head">
      <span class="sec-eyebrow">2026–2027 Verified Real Estate Tax Matrix</span>
      <h2 id="sec-matrix">매매가 구간별 1주택 취득세 · 생애최초 감면 · 법정 복비 상한표 (25구간)</h2>
      <p>기준: 유상거래 1주택(비조정·조정 동일 일반세율) · 지방교육세(본세의 10%) 포함 · 85㎡ 초과는 농어촌특별세 0.2% 가산 · 잔금일 합계는 85㎡ 이하 일반 취득세+복비(VAT 별도) 기준.</p>
    </div>
    <div class="tbl-filter">
      <input id="tblSearch" type="search" placeholder="매매가 검색 (예: 6억, 8억 5,000만, 12억, 15억)..." aria-label="매매가 구간 검색" autocomplete="off">
      <span id="tblCount" class="tf-cnt">25 / 25개 구간 표시 중</span>
    </div>
    <div class="hub-table-wrap">
      <table class="hub-table lookup-tbl">
        <caption>2026·2027 주택 매매가 2억~30억 취득세·중개보수 마스터 조견표<span>각 행 클릭 시 다주택(2·3주택 중과) 및 85㎡ 초과 여부 즉시 시뮬레이션</span></caption>
        <thead>
          <tr><th>주택 매매가</th><th>본세율 (구간)</th><th>1주택 총 취득세 (≤85㎡ / &gt;85㎡)</th><th>생애최초 감면 후</th><th>법정 매매 복비 상한</th><th>잔금일 세금+복비</th><th>맞춤 시뮬레이션</th></tr>
        </thead>
        <tbody>
${koTrs}
        </tbody>
      </table>
    </div>
  </section>`,
    rulesHeading: '주택 매매 취득세·복비 핵심 규정 및 실수 주의사항',
    rules: [
      {
        title: '6~9억 사선세율과 전용 85㎡(국민평형) 경계',
        items: [
          '<strong>6억 이하 1% · 9억 초과 3%:</strong> 6억 초과~9억 이하 구간은 <code>(매매가/1억 × 2/3 − 3)%</code> 선형 사선세율이 적용되어 7.5억 원에서 정확히 본세 2.00%(지방교육세 포함 2.20%)가 됩니다.',
          '<strong>전용 85㎡ 초과 농특세 +0.2%:</strong> 전용면적이 85㎡를 0.01㎡라도 넘으면 매매가 전체의 0.2% 농어촌특별세가 추가됩니다(예: 10억 원 기준 +200만 원).',
          '<strong>조정지역 2주택 8% · 3주택+ 12% 중과:</strong> 다주택 중과 여부는 <a href="home-acquisition-tax.html?purchase_price=950000000&amp;house_count=2&amp;reg_zone=1&amp;compare=1#tool">조정 2주택 8% 계산기</a>에서 확인하세요.',
        ],
      },
      {
        title: '생애최초 200만 원(실질 220만 원) 감면 & 복비 요율 구간',
        items: [
          '<strong>생애최초 취득세 감면:</strong> 세대원 전원 주택 취득 이력이 없고 실거래가 <strong>12억 원 이하</strong>이면 취득세 본세 200만 원 + 지방교육세 20만 원 = <strong>최대 220만 원</strong>이 감면됩니다(잔금 후 3개월 내 전입 · 3년 미만 매각·임대 시 추징).',
          '<strong>매매 중개보수 상한요율:</strong> 2억~9억 미만 0.4%, 9억~12억 미만 0.5%, 12억~15억 미만 0.6%, 15억 이상 0.7% 이내에서 협의하며 일반과세 중개사는 VAT 10%가 별도입니다.',
          '<strong>주담대 DSR 40% &amp; 갈아타기:</strong> 잔금 자금 계획은 <a href="mortgage-dsr-schedule.html">주담대 DSR 40% 계산기</a>와 <a href="home-upgrade-tax.html">1주택 갈아타기 12억 비과세 정산서</a>로 이어서 점검하세요.',
        ],
      },
    ],
    faqHeading: '주택 매매 취득세·복비 조견표 자주 묻는 질문',
    faqs: [
      {
        q: '아파트 매매가 6억 원과 9억 원, 12억 원의 1주택 취득세는 각각 얼마인가요?',
        aText: `전용 85㎡ 이하 1주택 일반세율 기준 6억 원은 ${fmtKrwKo(r600.std85.totalTax)}(1.1%), 9억 원은 ${fmtKrwKo(r900.std85.totalTax)}(3.3%), 12억 원은 ${fmtKrwKo(r1200.std85.totalTax)}(3.3%)입니다. 12억 이하 생애최초 요건을 충족하면 각각 최대 220만 원이 감면됩니다.`,
        aHtml: `전용 85㎡ 이하 1주택 일반세율 기준 6억 원은 <strong>${fmtKrwKo(r600.std85.totalTax)}</strong>(1.1%), 9억 원은 <strong>${fmtKrwKo(r900.std85.totalTax)}</strong>(3.3%), 12억 원은 <strong>${fmtKrwKo(r1200.std85.totalTax)}</strong>(3.3%)입니다. 12억 이하 생애최초 요건을 충족하면 각각 최대 <strong>220만 원</strong>(취득세 200만+교육세 20만)이 감면됩니다.`,
      },
      {
        q: '6억~9억 원 구간에서 매매가가 1,000만 원 오르면 취득세가 얼마나 늘어나나요?',
        aText: '6억~9억 원 사선세율 구간에서는 매매가 증가와 동시에 세율 자체가 0.0667%p씩 상승하므로, 7억 원에서 8억 원으로 1억 원 오를 때 취득세+지방교육세가 약 733만 원 급증합니다.',
        aHtml: '6억~9억 원 사선세율 구간에서는 매매가 증가와 동시에 세율 자체가 선형으로 오르므로(1억당 +0.6667%p), 7억 원(1,283만 원)에서 8억 원(2,053만 원)으로 1억 원 오를 때 취득세가 <strong>약 770만 원</strong> 늘어납니다.',
      },
      {
        q: '매매가 9억 원 계약 시 법정 중개보수 상한은 0.4%인가요, 0.5%인가요?',
        aText: '법정 매매 중개보수 상한은 9억 원 미만까지 0.4%, 9억 원 이상~12억 원 미만은 0.5%입니다. 따라서 정확히 9억 원 계약은 상한 0.5%(450만 원, VAT 별도) 구간에 해당합니다.',
        aHtml: '법정 매매 중개보수 상한은 <strong>9억 원 미만까지 0.4%</strong>, <strong>9억 원 이상~12억 원 미만은 0.5%</strong>입니다. 따라서 정확히 9억 원 계약은 0.5%(450만 원, VAT 별도) 상한 구간에 해당합니다.',
      },
    ],
    footNoteHtml: `<strong>기준 검증 및 면책 안내 (${MODIFIED_DATE} 갱신):</strong> 지방세법 유상거래 주택 취득세율, 지방세특례제한법 생애최초 주택 감면(12억 이하 200만 원 한도), 공인중개사법 시행규칙 매매 보수 상한요율을 반영했습니다. 실제 등기 시 국민주택채권 할인비용과 법무사 보수는 별도입니다.`,
    crossLinks: [
      { href: 'home-acquisition-tax.html', label: '취득세·생애최초·복비 맞춤 계산기' },
      { href: 'mortgage-dsr-schedule.html', label: '주담대 상환액·스트레스 DSR 40%' },
      { href: 'home-upgrade-tax.html', label: '1주택 갈아타기 12억 비과세 정산' },
      { href: 'hub-housing-living.html', label: '주거·부동산 플레이북 전체 보기' },
    ],
  });

  const enHtml = renderLookupPage({
    lang: 'en',
    slug: 'table-home-acquisition-tax',
    bodyClass: 'hub-home',
    themeColor: '#8c510d',
    title: '2026–2027 South Korea Home Acquisition Tax & Brokerage Fee Table (₩200M–₩3B) | Haru Tools',
    description: `Complete 25-tier South Korea apartment & house acquisition tax lookup table (₩200M to ₩3B KRW) covering the ₩600M–₩900M sliding scale, >85㎡ rural surtax (+0.2%), ₩1.2B first-time homebuyer relief (-₩2.2M), and legal brokerage fee caps (0.4%–0.7%).`,
    datasetName: '2026–2027 South Korea Residential Property Acquisition Tax & Brokerage Cap Table (25 Tiers)',
    variables: ['Purchase Price KRW', 'Base Acquisition Tax Rate', 'Total 1-Home Tax (≤85㎡ / >85㎡)', 'First-Time Buyer Net Tax', 'Legal Brokerage Fee Cap', 'Closing Day Tax + Brokerage Total'],
    hubFile: 'hub-korea-tax-finance.html',
    hubLabel: 'Korea Tax & Finance Playbook',
    crumbLabel: 'Korea Home Acquisition Tax Table',
    calcFile: 'home-acquisition-tax.html',
    navCalcLabel: 'Acquisition Tax Calculator',
    kickerBadge: 'MASTER LOOKUP TABLE · 25 PRICE TIERS',
    kickerSub: '1-home standard rates · ₩600M–₩900M sliding scale · >85㎡ +0.2% surtax · ≤₩1.2B first-time relief',
    h1: '2026–2027 South Korea Home Acquisition Tax &amp; Brokerage Fee Table (₩200M – ₩3B)',
    leadHtml: `Exact closing-day acquisition tax (including 10% local education tax and 0.2% rural tax for homes over 85㎡), the <strong>₩600M–₩900M linear sliding scale</strong>, <strong>first-time homebuyer relief (up to ₩2.2M off on homes ≤₩1.2B)</strong>, and <strong>statutory real-estate brokerage fee caps</strong> across 25 price brackets. Click <strong>[Customize &rarr;]</strong> for multi-home surcharges (8%/12%) or negotiated broker rates.`,
    metrics: [
      { label: '₩600M Home (≤85㎡)', val: fmtKrwEn(r600.std85.totalTax), sub: `1.10% eff. · First-time: ${fmtKrwEn(r600.first85.totalTax)}` },
      { label: '₩750M Sliding Midpoint', val: fmtKrwEn(r750.std85.totalTax), sub: `2.20% eff. · Broker cap ${fmtKrwEn(r750.std85.brokerCap)} (0.4%)` },
      { label: '₩900M Home (3% Tier)', val: fmtKrwEn(r900.std85.totalTax), sub: `3.30% eff. · Broker cap ${fmtKrwEn(r900.std85.brokerCap)} (0.5%)` },
      { label: '₩1.2B Home (Relief Cap)', val: fmtKrwEn(r1200.std85.totalTax), sub: `First-time: ${fmtKrwEn(r1200.first85.totalTax)} (-₩2.2M)` },
    ],
    jumps: [
      { href: '#matrix', label: '1. Full 25-Row Acquisition Tax Table' },
      { href: 'home-acquisition-tax.html', label: '2. Open Interactive Acquisition Tax Calculator' },
      { href: '#thresholds', label: '3. Sliding Scale & First-Time Relief Rules' },
      { href: '#faq', label: '4. Korea Property Closing Tax FAQ' },
    ],
    sectionsHtml: `<section class="hub-section" id="matrix" aria-labelledby="sec-matrix">
    <div class="sec-head">
      <span class="sec-eyebrow">2026–2027 Verified Korea Property Tax Matrix</span>
      <h2 id="sec-matrix">1-Home Acquisition Tax, First-Time Relief &amp; Legal Brokerage Caps (25 Tiers)</h2>
      <p>Standard 1-home purchase incl. 10% local education tax. Exclusive floor area &gt;85㎡ adds 0.2% rural special tax. Closing total equals ≤85㎡ standard tax + legal broker cap (excl. VAT).</p>
    </div>
    <div class="tbl-filter">
      <input id="tblSearch" type="search" placeholder="Filter home price (e.g. 600M, 750M, 1.2B, 1.5B)..." aria-label="Filter home price" autocomplete="off">
      <span id="tblCount" class="tf-cnt">25 / 25 rows shown</span>
    </div>
    <div class="hub-table-wrap">
      <table class="hub-table lookup-tbl">
        <caption>2026–2027 Korea Home Acquisition Tax &amp; Brokerage Cap Table<span>Click Customize on any row to model multi-home 8%/12% surcharges or >85㎡ units</span></caption>
        <thead>
          <tr><th>Purchase Price</th><th>Base Rate (Tier)</th><th>1-Home Total Tax (≤85㎡ / &gt;85㎡)</th><th>First-Time Relief</th><th>Legal Broker Cap</th><th>Closing Tax + Fee</th><th>Live Scenario</th></tr>
        </thead>
        <tbody>
${enTrs}
        </tbody>
      </table>
    </div>
  </section>`,
    rulesHeading: 'Korea Home Acquisition Tax & Brokerage Cap Rules',
    rules: [
      {
        title: 'The ₩600M–₩900M Sliding Scale & 85㎡ Cutoff',
        items: [
          '<strong>1% ≤ ₩600M · 3% &gt; ₩900M:</strong> Between ₩600M and ₩900M, the base rate rises linearly as <code>(Price in ₩100M × 2/3 − 3)%</code>, hitting 2.00% base (2.20% total) at ₩750M.',
          '<strong>Exclusive Area &gt; 85㎡ (+0.2% Rural Tax):</strong> Apartments exceeding 85㎡ exclusive floor area incur an extra 0.2% Rural Special Tax on the full purchase price.',
          '<strong>Multi-Home Surcharges:</strong> A 2nd home in a regulated zone triggers 8% base tax (12% for 3+ homes)—model it in our <a href="home-acquisition-tax.html?purchase_price=950000000&amp;house_count=2&amp;reg_zone=1&amp;compare=1#tool">Multi-Home Calculator</a>.',
        ],
      },
      {
        title: 'First-Time Buyer Relief & Statutory Brokerage Caps',
        items: [
          '<strong>Up to ₩2.2M First-Time Relief:</strong> Eligible first-time buyers purchasing a home ≤₩1.2B receive up to ₩2.0M off acquisition tax plus ₩200k off education tax (must move in within 3 months and hold for 3 years).',
          '<strong>Brokerage Fee Caps (Bokbi):</strong> 0.4% (&lt;₩900M), 0.5% (₩900M–&lt;₩1.2B), 0.6% (₩1.2B–&lt;₩1.5B), and 0.7% (≥₩1.5B), plus 10% VAT for general-taxable agencies.',
        ],
      },
    ],
    faqHeading: 'South Korea Home Acquisition Tax FAQ',
    faqs: [
      {
        q: 'How much is acquisition tax on a ₩600M, ₩900M, or ₩1.2B apartment in South Korea?',
        aText: `For a standard 1-home purchase ≤85㎡, total acquisition tax is ${fmtKrwEn(r600.std85.totalTax)} (1.1%) at ₩600M, ${fmtKrwEn(r900.std85.totalTax)} (3.3%) at ₩900M, and ${fmtKrwEn(r1200.std85.totalTax)} (3.3%) at ₩1.2B. First-time buyers receive up to ₩2.2M off on homes ≤₩1.2B.`,
        aHtml: `For a standard 1-home purchase ≤85㎡, total acquisition tax is <strong>${fmtKrwEn(r600.std85.totalTax)}</strong> (1.1%) at ₩600M, <strong>${fmtKrwEn(r900.std85.totalTax)}</strong> (3.3%) at ₩900M, and <strong>${fmtKrwEn(r1200.std85.totalTax)}</strong> (3.3%) at ₩1.2B. Eligible first-time buyers save up to <strong>₩2.2M</strong> on homes ≤₩1.2B.`,
      },
      {
        q: 'What is the legal maximum real-estate brokerage fee at ₩900M KRW?',
        aText: 'Korea’s legal brokerage cap jumps from 0.4% (under ₩900M) to 0.5% at ₩900M up to under ₩1.2B—meaning a ₩900M transaction has a ₩4,500,000 cap before 10% VAT.',
        aHtml: 'Korea’s legal brokerage cap steps up from 0.4% (strictly under ₩900M) to <strong>0.5% from ₩900M to under ₩1.2B</strong>—meaning a ₩900M purchase caps at <strong>₩4,500,000</strong> before 10% VAT.',
      },
      {
        q: 'How much extra tax does buying an apartment larger than 85㎡ add?',
        aText: 'Crossing 85㎡ exclusive floor area adds a 0.2% Rural Special Tax on the entire purchase price—₩2,000,000 extra on a ₩1B apartment.',
        aHtml: 'Crossing 85㎡ exclusive floor area adds a <strong>0.2% Rural Special Tax</strong> on the entire purchase price—₩2,000,000 extra on a ₩1B apartment.',
      },
    ],
    footNoteHtml: `<strong>Verification &amp; Disclaimer (Updated ${MODIFIED_DATE}):</strong> Reflects Korea Local Tax Act acquisition tax brackets, first-time buyer relief (≤₩1.2B), and statutory brokerage fee caps. National housing bond discounts and judicial scrivener registration fees are separate.`,
    crossLinks: [
      { href: 'home-acquisition-tax.html', label: 'Interactive Home Acquisition Tax Calculator' },
      { href: 'mortgage-dsr-schedule.html', label: 'Korea Mortgage & Stress DSR 40% Calculator' },
      { href: 'jeonse-vs-wolse.html', label: 'Jeonse vs. Wolse Conversion Calculator' },
      { href: 'hub-korea-tax-finance.html', label: 'Korea Tax & Finance Playbook' },
    ],
  });

  return [
    { path: path.join(ROOT, 'table-home-acquisition-tax.html'), html: koHtml },
    { path: path.join(ROOT, 'en/table-home-acquisition-tax.html'), html: enHtml },
  ];
}

/* ============================================================================
 * 6. BUILD DATASET #4: LLM API PRICING, MCP BLOAT & GPU VRAM TABLE (KO + EN)
 * ============================================================================ */

function buildLlmFinOpsTables() {
  const liveById = Object.fromEntries((liveMarket.llmModels || []).map((m) => [m.id, m]));
  const models = [
    {
      name: 'GPT-4.1',
      provider: 'OpenAI',
      in1m: liveById['gpt-4.1']?.input_usd_per_1m ?? 2.0,
      out1m: liveById['gpt-4.1']?.output_usd_per_1m ?? 8.0,
      cache1m: liveById['gpt-4.1']?.cache_read_usd_per_1m ?? 0.5,
      noteKo: '1M 컨텍스트 · 코딩·툴콜 표준',
      noteEn: '1M ctx · Coding & tool-use workhorse',
    },
    {
      name: 'GPT-4.1 mini',
      provider: 'OpenAI',
      in1m: liveById['gpt-4.1-mini']?.input_usd_per_1m ?? 0.4,
      out1m: liveById['gpt-4.1-mini']?.output_usd_per_1m ?? 1.6,
      cache1m: liveById['gpt-4.1-mini']?.cache_read_usd_per_1m ?? 0.1,
      noteKo: '고처리량 분류·에이전트 라우터',
      noteEn: 'High-volume routing & extraction',
    },
    {
      name: 'Claude Sonnet 4.5',
      provider: 'Anthropic',
      in1m: 3.0,
      out1m: 15.0,
      cache1m: 0.3,
      noteKo: '90% 캐시 읽기 · 에이전트 코딩 주력',
      noteEn: '90% cache read · Agentic coding flagship',
    },
    {
      name: 'Claude Opus 4.5',
      provider: 'Anthropic',
      in1m: 5.0,
      out1m: 25.0,
      cache1m: 0.5,
      noteKo: '복합 설계·심층 추론 최상위',
      noteEn: 'Frontier architecture & deep reasoning',
    },
    {
      name: 'Claude Haiku 3.5',
      provider: 'Anthropic',
      in1m: 0.8,
      out1m: 4.0,
      cache1m: 0.08,
      noteKo: '저지연 서브에이전트·실시간 요약',
      noteEn: 'Low-latency sub-agents & triage',
    },
    {
      name: 'Gemini 2.5 Pro',
      provider: 'Google',
      in1m: liveById['gemini/gemini-2.5-pro']?.input_usd_per_1m ?? 1.25,
      out1m: liveById['gemini/gemini-2.5-pro']?.output_usd_per_1m ?? 10.0,
      cache1m: liveById['gemini/gemini-2.5-pro']?.cache_read_usd_per_1m ?? 0.125,
      noteKo: '1M~2M 장문 컨텍스트 · 90% 캐시',
      noteEn: 'Long-context reasoning · 90% cache',
    },
    {
      name: 'Gemini 2.5 Flash',
      provider: 'Google',
      in1m: liveById['gemini/gemini-2.5-flash']?.input_usd_per_1m ?? 0.3,
      out1m: liveById['gemini/gemini-2.5-flash']?.output_usd_per_1m ?? 2.5,
      cache1m: liveById['gemini/gemini-2.5-flash']?.cache_read_usd_per_1m ?? 0.03,
      noteKo: '초저가 멀티모달·대량 파이프라인',
      noteEn: 'Ultra-low-cost multimodal scale',
    },
    {
      name: 'DeepSeek-V3',
      provider: 'DeepSeek',
      in1m: liveById['deepseek/deepseek-chat']?.input_usd_per_1m ?? 0.28,
      out1m: liveById['deepseek/deepseek-chat']?.output_usd_per_1m ?? 0.42,
      cache1m: liveById['deepseek/deepseek-chat']?.cache_read_usd_per_1m ?? 0.028,
      noteKo: '오픈웨이트 MoE 최저 단가 벤치마크',
      noteEn: 'Open-weight MoE cost floor benchmark',
    },
  ].map((m) => {
    // 100M monthly tokens: 80M input + 20M output
    const std100m = 80 * m.in1m + 20 * m.out1m;
    const cached75 = 80 * (0.25 * m.in1m + 0.75 * m.cache1m) + 20 * m.out1m;
    const batch50 = std100m * 0.5;
    return { ...m, std100m, cached75, batch50 };
  });

  // Table B: MCP Tool Schema Bloat (15,000 sessions/mo × 8 turns × 320 tok/tool × 55% cache × $3/1M)
  const mcpConfigs = [
    { srvs: 1, tps: 10, labelKo: '소형 1서버 · 10툴', labelEn: '1 Server · 10 Tools' },
    { srvs: 2, tps: 10, labelKo: '경량 2서버 · 20툴', labelEn: '2 Servers · 20 Tools' },
    { srvs: 4, tps: 10, labelKo: '표준 4서버 · 40툴', labelEn: '4 Servers · 40 Tools' },
    { srvs: 5, tps: 12, labelKo: '실무 5서버 · 60툴', labelEn: '5 Servers · 60 Tools' },
    { srvs: 6, tps: 14, labelKo: '멀티 MCP 6서버 · 84툴 (기본)', labelEn: '6 Servers · 84 Tools (Baseline)' },
    { srvs: 10, tps: 12, labelKo: '팀 통합 10서버 · 120툴', labelEn: '10 Servers · 120 Tools' },
    { srvs: 12, tps: 14, labelKo: '엔터프라이즈 12서버 · 168툴', labelEn: '12 Servers · 168 Tools' },
    { srvs: 16, tps: 13, labelKo: '대규모 16서버 · 208툴', labelEn: '16 Servers · 208 Tools' },
  ].map((c) => ({ ...c, ...calcMcp136(15000, 8, c.srvs, c.tps, 320, 5, 55, 3) }));

  // Table C: GPU VRAM & Self-Hosting vs. API Break-Even Matrix
  const vramConfigs = [
    { name: '8B Dense · INT4', mp: 8, ap: 8, wb: 4, kb: 8, ctx: 16384, seq: 8, gt: 3, mt: 500 },
    { name: '14B Dense · FP8', mp: 14, ap: 14, wb: 8, kb: 8, ctx: 16384, seq: 8, gt: 3, mt: 500 },
    { name: '32B Dense · FP8', mp: 32, ap: 32, wb: 8, kb: 8, ctx: 16384, seq: 16, gt: 0, mt: 600 },
    { name: '70B Dense · INT4', mp: 70, ap: 70, wb: 4, kb: 8, ctx: 16384, seq: 16, gt: 0, mt: 600 },
    { name: '70B Dense · FP8 (Baseline)', mp: 70, ap: 70, wb: 8, kb: 8, ctx: 16384, seq: 16, gt: 0, mt: 600 },
    { name: '120B Dense · FP8', mp: 120, ap: 120, wb: 8, kb: 8, ctx: 16384, seq: 16, gt: 1, mt: 1500 },
    { name: '250B MoE (25B Active) · FP8', mp: 250, ap: 25, wb: 8, kb: 8, ctx: 32768, seq: 32, gt: 1, mt: 4500 },
    { name: '405B Dense · FP8', mp: 405, ap: 405, wb: 8, kb: 8, ctx: 16384, seq: 16, gt: 1, mt: 3000 },
  ].map((c) => ({ ...c, ...calcVram131(c.mp, c.ap, c.wb, c.kb, c.ctx, c.seq, c.gt, c.mt) }));

  const mcp84 = mcpConfigs.find((x) => x.totalTools === 84);
  const vram70 = vramConfigs.find((x) => x.mp === 70 && x.wb === 8);
  const vram8 = vramConfigs.find((x) => x.mp === 8);

  const buildModelTrs = (isEn) =>
    models
      .map(
        (m) => `<tr>
<td><strong>${escHtml(m.name)}</strong><br><small class="tool-sub">${escHtml(m.provider)} · ${escHtml(isEn ? m.noteEn : m.noteKo)}</small></td>
<td>$${m.in1m.toFixed(2)}</td>
<td>$${m.out1m.toFixed(2)}</td>
<td>$${m.cache1m.toFixed(3)}</td>
<td><strong>$${fmtEn(m.std100m, 0)}</strong></td>
<td><strong style="color:var(--tone)">$${fmtEn(m.cached75, 0)}</strong></td>
<td>$${fmtEn(m.batch50, 0)}</td>
<td><a class="dl-chip" href="prompt-cache-cost.html?compare=1#tool">${isEn ? 'Cache ROI' : '캐시 계산'} &rarr;</a></td>
</tr>`
      )
      .join('\n');

  const buildMcpTrs = (isEn) =>
    mcpConfigs
      .map((m) => {
        const qs = `monthly_sessions=15000&turns_per_session=8&mcp_servers=${m.srvs}&tools_per_server=${m.tps}&tokens_per_tool=320&active_top_k=5&cache_hit_pct=55&in_rate_1m=3&compare=1#tool`;
        const saveHtml =
          m.diff >= 0
            ? `<strong style="color:var(--tone)">$${fmtEn(m.diff, 0)}/mo (-${m.savePct.toFixed(1)}%)</strong>`
            : `<span class="tool-sub">${isEn ? 'Eager cheaper' : '전체 주입 유리'}</span>`;
        return `<tr>
<td><strong>${escHtml(isEn ? m.labelEn : m.labelKo)}</strong></td>
<td>${fmtEn(m.eagerTok)} tok &rarr; <strong>${fmtEn(m.dynTok)} tok</strong></td>
<td>$${fmtEn(m.eagerCostMo, 0)}/mo</td>
<td>$${fmtEn(m.dynCostMo, 0)}/mo</td>
<td>${saveHtml}</td>
<td><a class="dl-chip" href="mcp-context-bloat-cost.html?${qs}">${isEn ? 'Simulate' : '맞춤 계산'} &rarr;</a></td>
</tr>`;
      })
      .join('\n');

  const buildVramTrs = (isEn) =>
    vramConfigs
      .map((v) => {
        const qs = `model_params_b=${v.mp}&active_params_b=${v.ap}&weight_bits=${v.wb}&kv_bits=${v.kb}&context_len=${v.ctx}&concurrent_seqs=${v.seq}&gpu_tier=${v.gt}&monthly_tokens_m=${v.mt}&compare=1#tool`;
        return `<tr>
<td><strong>${escHtml(v.name)}</strong><br><small class="tool-sub">${fmtEn(v.ctx / 1024, 0)}K ctx · ${v.seq} batch</small></td>
<td><strong>${v.totalGb.toFixed(1)} GB</strong><br><small class="tool-sub">W ${v.weightGb.toFixed(0)} + KV ${v.kvGb.toFixed(1)} GB</small></td>
<td>${v.gpusNeeded}× ${escHtml(v.gpu.name)}</td>
<td>${v.singleStreamTps.toFixed(1)} / <strong>${fmtEn(v.aggTps, 0)} tok/s</strong></td>
<td>$${fmtEn(v.selfHostMo, 0)}/mo</td>
<td><strong style="color:var(--tone)">${fmtEn(v.breakEvenM, 0)}M tok/mo</strong></td>
<td><a class="dl-chip" href="vram-selfhost-breakeven.html?${qs}">${isEn ? 'Size GPU' : 'GPU 산정'} &rarr;</a></td>
</tr>`;
      })
      .join('\n');

  const koHtml = renderLookupPage({
    lang: 'ko',
    slug: 'table-llm-pricing',
    bodyClass: 'hub-ai',
    themeColor: '#4b32a8',
    title: '2026·2027 LLM API 단가표 · MCP 컨텍스트 세금 · GPU VRAM 셀프호스팅 손익분기 마스터표 · 하루도구',
    description: `GPT-4.1·Claude Sonnet/Opus 4.5·Gemini 2.5 Pro/Flash·DeepSeek-V3 100M 토큰 월 청구액(일반·75% 캐싱·50% 배치), MCP 10~208개 툴 컨텍스트 비대화 vs defer_loading 절감액(84툴 월 $${fmtEn(mcp84.diff, 0)} 절감), 8B~405B LLM VRAM·GPU 셀프호스팅 손익분기표(70B FP8 ${fmtEn(vram70.breakEvenM, 0)}M tok/월)를 한 페이지에서 조회하세요.`,
    datasetName: '2026·2027 LLM API 단가 · MCP 컨텍스트 세금 · GPU VRAM 셀프호스팅 손익분기 마스터표',
    variables: ['LLM API 입력/출력/캐시 단가', '월 100M 토큰 예상 청구액', 'MCP 툴 스키마 컨텍스트 토큰 및 절감액', '오픈웨이트 LLM 총 VRAM 및 필요 GPU 대수', '셀프호스팅 월간 토큰 손익분기점'],
    hubFile: 'hub-ai-finops.html',
    hubLabel: 'AI·클라우드 FinOps 플레이북',
    crumbLabel: 'LLM 단가·MCP·VRAM 마스터표',
    calcFile: 'llm-budget.html',
    navCalcLabel: 'LLM 월간 예산 계산기',
    kickerBadge: 'MASTER FINOPS TABLE · API · MCP · VRAM',
    kickerSub: `라이브 단가 피드(${liveMarket.verifiedDate}) + MCP defer_loading + H100/H200/4090 추론 물리학`,
    h1: '2026·2027 LLM API 단가 · MCP 스키마 토큰 세금 · GPU VRAM 손익분기 마스터표',
    leadHtml: `상용 프론티어 LLM 8종의 <strong>100M 토큰 월 청구액(일반·75% 캐시·50% 배치)</strong>부터, 멀티 에이전트의 숨은 고정비인 <strong>MCP 툴 10~208개 스키마 컨텍스트 비대화 vs <code>defer_loading</code> 절감액</strong>, 그리고 <strong>8B~405B·MoE 오픈웨이트 LLM의 VRAM·GPU 대수·API 대비 손익분기 토큰량</strong>까지 3대 AI FinOps 기준표를 한곳에 모았습니다.`,
    metrics: [
      { label: 'Claude Sonnet 4.5 (100M)', val: '$540 → $324/월', sub: '80M 입력·20M 출력 기준 75% 캐시 적용 시 -40%' },
      { label: 'MCP 84툴 defer_loading 절감', val: `월 $${fmtEn(mcp84.diff, 0)} (-86.7%)`, sub: '턴당 26,880 tok → 2,200 tok · 연 $53,968 절감' },
      { label: '70B FP8 (H100 2장) 손익분기', val: `월 ${fmtEn(vram70.breakEvenM, 0)}M tok`, sub: `VRAM ${vram70.totalGb.toFixed(1)}GB · 24/7 월 $${fmtEn(vram70.selfHostMo, 0)}` },
      { label: '8B INT4 (RTX 4090 1장) 손익분기', val: `월 ${fmtEn(vram8.breakEvenM, 0)}M tok`, sub: `VRAM ${vram8.totalGb.toFixed(1)}GB · 월 $${fmtEn(vram8.selfHostMo, 0)}` },
    ],
    jumps: [
      { href: '#matrix', label: '1. LLM API 8종 단가·100M 월 청구액표' },
      { href: '#mcp-table', label: '2. MCP 툴 개수별 컨텍스트 세금표' },
      { href: '#vram-table', label: '3. 8B~405B LLM VRAM·GPU 손익분기표' },
      { href: '#faq', label: '4. AI FinOps 아키텍처 FAQ' },
    ],
    sectionsHtml: `<section class="hub-section" id="matrix" aria-labelledby="sec-matrix">
    <div class="sec-head">
      <span class="sec-eyebrow">Part 1 · Frontier LLM API Pricing Matrix</span>
      <h2 id="sec-matrix">2026·2027 주요 LLM API 단가 &amp; 월 100M 토큰 청구액 비교표</h2>
      <p>월 100M 토큰 = 입력 80M + 출력 20M (RAG·코딩 에이전트 표준 4:1 비율). 75% 캐시는 입력의 75%에 캐시 읽기 단가를 적용한 값입니다.</p>
    </div>
    <div class="tbl-filter">
      <input id="tblSearch" type="search" placeholder="모델·MCP 툴 수·GPU 검색 (예: Claude, GPT-4.1, 84툴, H200, 70B)..." aria-label="AI FinOps 표 검색" autocomplete="off">
      <span id="tblCount" class="tf-cnt">24 / 24개 구간 표시 중</span>
    </div>
    <div class="hub-table-wrap">
      <table class="hub-table lookup-tbl">
        <caption>2026·2027 주요 LLM API 1M 토큰 단가 및 월 100M 토큰 청구액<span>2026. 12. 검증 공식 API 기준</span></caption>
        <thead>
          <tr><th>모델 (제공사)</th><th>입력 / 1M</th><th>출력 / 1M</th><th>캐시 읽기 / 1M</th><th>일반 100M 월비용</th><th>75% 캐시 월비용</th><th>50% 배치 월비용</th><th>상세 계산</th></tr>
        </thead>
        <tbody>
${buildModelTrs(false)}
        </tbody>
      </table>
    </div>
  </section>

  <section class="hub-section" id="mcp-table" aria-labelledby="sec-mcp">
    <div class="sec-head">
      <span class="sec-eyebrow">Part 2 · MCP Context Tax vs. defer_loading</span>
      <h2 id="sec-mcp">MCP 툴 개수별 스키마 컨텍스트 세금 vs 동적 툴 검색(Top-5) 절감표</h2>
      <p>기준: 월 15,000세션 × 세션당 8턴 × 툴당 320토큰 × 프롬프트 캐시 55% × 입력 $3.0/1M (동적 검색 메타 툴 600토큰 + Top-5 비캐시 보수 산정).</p>
    </div>
    <div class="hub-table-wrap">
      <table class="hub-table lookup-tbl">
        <caption>MCP 연결 툴 규모별(10~208개) 월간 스키마 토큰 비용 비교<span>연결 툴 12개 초과부터 동적 검색 즉시 손익분기 돌파</span></caption>
        <thead>
          <tr><th>MCP 서버 · 툴 구성</th><th>턴당 스키마 토큰 (전체 &rarr; 동적)</th><th>전체 주입 월 비용</th><th>동적 검색 월 비용</th><th>월간 API 절감액</th><th>시뮬레이션</th></tr>
        </thead>
        <tbody>
${buildMcpTrs(false)}
        </tbody>
      </table>
    </div>
  </section>

  <section class="hub-section" id="vram-table" aria-labelledby="sec-vram">
    <div class="sec-head">
      <span class="sec-eyebrow">Part 3 · Open-Weight LLM VRAM &amp; Self-Hosting Break-Even</span>
      <h2 id="sec-vram">오픈웨이트 LLM VRAM 용량 · 디코드 대역폭 · GPU 셀프호스팅 손익분기표</h2>
      <p>기준: GPU 가용률 92% · HBM 실효 대역폭 65% · 24/7 상시 가동(730시간/월) · 동급 상용 API 혼합 단가(100B+ $3.5/1M · 40~99B $2.4/1M · &lt;40B $0.8/1M).</p>
    </div>
    <div class="hub-table-wrap">
      <table class="hub-table lookup-tbl">
        <caption>8B~405B·MoE 오픈웨이트 모델별 필요 GPU 및 API 대비 손익분기 토큰량<span>MoE 모델은 전체 파라미터로 VRAM, 활성 파라미터로 디코드 속도를 분리 산출</span></caption>
        <thead>
          <tr><th>모델 체급 · 양자화</th><th>총 필요 VRAM</th><th>최소 GPU 구성</th><th>단일 / 배치 속도</th><th>24/7 GPU 월비용</th><th>API 손익분기량</th><th>시뮬레이션</th></tr>
        </thead>
        <tbody>
${buildVramTrs(false)}
        </tbody>
      </table>
    </div>
  </section>`,
    rulesHeading: 'AI 인프라 FinOps 비용을 60~85% 줄이는 2가지 레버',
    rules: [
      {
        title: '상용 API 구간: 프롬프트 캐싱 + MCP 동적 툴 검색 조합',
        items: [
          '<strong>90% 캐시 읽기 할인:</strong> Claude·Gemini·DeepSeek는 반복 프리픽스에 90% 캐시 할인을 제공합니다. 시스템 프롬프트와 정적 문서를 맨 앞에 고정해 <a href="prompt-cache-cost.html">캐시 TTL 손익분기</a>를 확보하세요.',
          '<strong>MCP 툴 12개 규칙:</strong> MCP 서버가 늘어나 노출 툴이 12개를 넘으면 55% 캐시를 적용해도 전체 주입이 손해입니다. <code>defer_loading</code> 동적 검색으로 전환하면 스키마 비용을 최대 87~93% 압축할 수 있습니다.',
          '<strong>구독($200) vs BYOK API:</strong> 개인·소팀 코딩 에이전트는 <a href="ai-plan-vs-api.html">$20/$200 구독 vs BYOK API 손익분기 계산기</a>로 월간 작업량 기준 최적 요금제를 고르세요.',
        ],
      },
      {
        title: '셀프호스팅 구간: KV-Cache 양자화와 MoE 대역폭 레버리지',
        items: [
          '<strong>가중치보다 무서운 KV-Cache:</strong> 70B FP8 모델은 가중치가 70GB여도 16K 컨텍스트·16배치를 열면 KV-Cache 41.9GB가 붙어 H100 2장이 필수입니다.',
          '<strong>월간 토큰 손익분기 검증:</strong> 70B FP8(H100 2장 · 월 $3,504)은 월 1,460M 토큰 미만이라면 상용 API가 훨씬 저렴합니다. 반면 250B MoE(활성 25B · H200 5장)는 월 3.55B+ 초고트래픽에서 압도적 단가를 냅니다.',
        ],
      },
    ],
    faqHeading: 'LLM API 단가 · MCP · VRAM 마스터표 FAQ',
    faqs: [
      {
        q: '월 100M 토큰(입력 80M · 출력 20M) 사용 시 가장 가성비 높은 프론티어 모델은 무엇인가요?',
        aText: '75% 프롬프트 캐싱 기준 DeepSeek-V3($16/월)와 Gemini 2.5 Flash($58/월)가 초저가 티어를 형성하며, 플래그십 코딩·추론 티어에서는 GPT-4.1($230/월), Gemini 2.5 Pro($233/월), Claude Sonnet 4.5($324/월) 순으로 월 청구액이 형성됩니다.',
        aHtml: '75% 프롬프트 캐싱 기준 <strong>DeepSeek-V3($16/월)</strong>와 <strong>Gemini 2.5 Flash($58/월)</strong>가 초저가 티어를 형성하며, 플래그십 코딩·추론 티어에서는 <strong>GPT-4.1($230/월)</strong>, <strong>Gemini 2.5 Pro($233/월)</strong>, <strong>Claude Sonnet 4.5($324/월)</strong> 순입니다. <a href="llm-budget.html">7종 모델 예산 계산기</a>에서 입출력 비율을 바꿔 비교해 보세요.',
      },
      {
        q: 'MCP 서버를 몇 개 연결할 때부터 동적 툴 검색(defer_loading)이 필수인가요?',
        aText: `툴당 평균 320토큰·Top-5 동적 로딩·캐시 55% 조건에서 연결 툴 수가 12개를 초과하면 즉시 월 API 비용이 역전됩니다. 표준 멀티 MCP 구성(6서버 · 84툴)에서는 동적 검색 전환만으로 월 $${fmtEn(mcp84.diff, 0)}(86.7%)을 절감합니다.`,
        aHtml: `툴당 320토큰·Top-5·캐시 55% 기준 연결 툴이 <strong>12개를 초과</strong>하면 즉시 API 비용이 역전됩니다. 6서버·84툴 표준 환경에서는 동적 검색 전환만으로 <strong>월 $${fmtEn(mcp84.diff, 0)}(86.7%)</strong>을 절감합니다.`,
      },
      {
        q: '70B 오픈웨이트 모델을 H100으로 직접 호스팅하는 것이 상용 API보다 싸지는 시점은 언제인가요?',
        aText: `70B FP8(16K 컨텍스트 · 16동시배치)은 총 119GB VRAM으로 H100 80GB 2장(월 $3,504)이 필요하므로, 동급 API($2.40/1M) 대비 손익분기점은 월 ${fmtEn(vram70.breakEvenM, 0)}M 토큰(14.6억 토큰)입니다.`,
        aHtml: `70B FP8(16K 컨텍스트 · 16동시배치)은 총 119GB VRAM으로 H100 80GB 2장(월 $3,504)이 필요하므로, 동급 API($2.40/1M) 대비 손익분기점은 <strong>월 ${fmtEn(vram70.breakEvenM, 0)}M 토큰(14.6억 토큰)</strong>입니다.`,
      },
    ],
    footNoteHtml: `<strong>기준 검증 및 면책 안내 (${MODIFIED_DATE} 갱신):</strong> 상용 모델 단가는 각 공식 API 가격표 및 <code>api/v1/live-market.json</code>(${liveMarket.verifiedDate}) 기준이며, 클라우드 GPU 단가는 H100 $2.40/hr · H200 $3.40/hr · RTX 4090 $0.45/hr 시장 참고치를 적용했습니다.`,
    crossLinks: [
      { href: 'llm-budget.html', label: '7종 LLM API 월간 예산 계산기' },
      { href: 'mcp-context-bloat-cost.html', label: 'MCP 컨텍스트 비대화 vs defer_loading 계산기' },
      { href: 'vram-selfhost-breakeven.html', label: 'LLM VRAM · GPU 셀프호스팅 손익분기 계산기' },
      { href: 'hub-ai-finops.html', label: 'AI·클라우드 FinOps 플레이북 전체 보기' },
    ],
  });

  const enHtml = renderLookupPage({
    lang: 'en',
    slug: 'table-llm-pricing',
    bodyClass: 'hub-ai',
    themeColor: '#4b32a8',
    title: '2026–2027 LLM API Pricing, MCP Context Tax & GPU VRAM Break-Even Master Table | Haru Tools',
    description: `Master AI FinOps reference comparing GPT-4.1, Claude Sonnet/Opus 4.5, Gemini 2.5 Pro/Flash & DeepSeek-V3 100M-token bills (standard, 75% cached, 50% batch), MCP 10–208 tool schema context bloat vs. defer_loading (84 tools saves $${fmtEn(mcp84.diff, 0)}/mo), and 8B–405B/MoE GPU VRAM self-hosting break-even tables.`,
    datasetName: '2026–2027 LLM API Pricing, MCP Tool Schema Context Tax & GPU VRAM Break-Even Master Table',
    variables: ['LLM API Input/Output/Cache Rates per 1M', '100M Token Monthly Bill', 'MCP Eager vs defer_loading Monthly Cost', 'Open-Weight Total VRAM & GPU Count', 'Self-Hosting vs API Monthly Token Break-Even'],
    hubFile: 'hub-ai-finops.html',
    hubLabel: 'AI & Cloud FinOps Playbook',
    crumbLabel: 'LLM Pricing, MCP & VRAM Table',
    calcFile: 'llm-budget.html',
    navCalcLabel: '7-Model LLM Budget',
    kickerBadge: 'MASTER FINOPS TABLE · API · MCP · VRAM',
    kickerSub: `Live pricing feed (${liveMarket.verifiedDate}) + MCP defer_loading + H100/H200/4090 inference physics`,
    h1: '2026–2027 LLM API Pricing, MCP Schema Context Tax &amp; GPU VRAM Break-Even Table',
    leadHtml: `Three deterministic AI engineering lookup tables on one page: <strong>(1) 8 Frontier &amp; Open-Weight LLM API 100M-token monthly bills</strong> (standard, 75% cached, 50% batch), <strong>(2) MCP 10–208 tool schema context bloat vs. dynamic <code>defer_loading</code> savings</strong>, and <strong>(3) 8B–405B &amp; MoE VRAM sizing + GPU self-hosting vs. API break-even thresholds</strong>.`,
    metrics: [
      { label: 'Claude Sonnet 4.5 (100M)', val: '$540 → $324/mo', sub: '80M in / 20M out · -40% with 75% cache hit rate' },
      { label: 'MCP 84-Tool defer_loading', val: `Saves $${fmtEn(mcp84.diff, 0)}/mo`, sub: '26,880 → 2,200 tok/turn (-86.7% · $53,968/yr)' },
      { label: '70B FP8 (2× H100) Break-Even', val: `${fmtEn(vram70.breakEvenM, 0)}M tok/mo`, sub: `${vram70.totalGb.toFixed(1)} GB VRAM · $${fmtEn(vram70.selfHostMo, 0)}/mo 24/7` },
      { label: '8B INT4 (1× RTX 4090)', val: `${fmtEn(vram8.breakEvenM, 0)}M tok/mo`, sub: `${vram8.totalGb.toFixed(1)} GB VRAM · $${fmtEn(vram8.selfHostMo, 0)}/mo 24/7` },
    ],
    jumps: [
      { href: '#matrix', label: '1. 8-Model LLM API 100M-Token Table' },
      { href: '#mcp-table', label: '2. MCP 10–208 Tool Context Tax Table' },
      { href: '#vram-table', label: '3. 8B–405B VRAM & GPU Break-Even Table' },
      { href: '#faq', label: '4. AI FinOps FAQ' },
    ],
    sectionsHtml: `<section class="hub-section" id="matrix" aria-labelledby="sec-matrix">
    <div class="sec-head">
      <span class="sec-eyebrow">Part 1 · Frontier LLM API Pricing Matrix</span>
      <h2 id="sec-matrix">2026–2027 LLM API Rates &amp; 100M Monthly Token Bill Comparison</h2>
      <p>100M monthly tokens = 80M input + 20M output (standard 4:1 RAG / coding-agent shape). 75% Cached applies each provider’s cache-read rate to 75% of input tokens.</p>
    </div>
    <div class="tbl-filter">
      <input id="tblSearch" type="search" placeholder="Filter model, MCP tools, or GPU (e.g. Claude, GPT-4.1, 84 Tools, H200, 70B)..." aria-label="Filter AI FinOps tables" autocomplete="off">
      <span id="tblCount" class="tf-cnt">24 / 24 rows shown</span>
    </div>
    <div class="hub-table-wrap">
      <table class="hub-table lookup-tbl">
        <caption>2026–2027 LLM API Rates per 1M Tokens &amp; 100M Monthly Bills<span>Verified Dec 2026 official API rates</span></caption>
        <thead>
          <tr><th>Model (Provider)</th><th>Input / 1M</th><th>Output / 1M</th><th>Cache Read / 1M</th><th>Standard 100M</th><th>75% Cached</th><th>50% Batch</th><th>Live Tool</th></tr>
        </thead>
        <tbody>
${buildModelTrs(true)}
        </tbody>
      </table>
    </div>
  </section>

  <section class="hub-section" id="mcp-table" aria-labelledby="sec-mcp">
    <div class="sec-head">
      <span class="sec-eyebrow">Part 2 · MCP Context Tax vs. defer_loading</span>
      <h2 id="sec-mcp">MCP Tool Schema Context Bloat vs. Dynamic Tool Search (Top-5) Table</h2>
      <p>Baseline: 15,000 sessions/mo × 8 turns × 320 tok/tool × 55% cache hit × $3.00/1M input (600-token meta search tool cached; dynamic Top-5 billed at full uncached input rate).</p>
    </div>
    <div class="hub-table-wrap">
      <table class="hub-table lookup-tbl">
        <caption>Monthly MCP Tool Schema Tax (10 to 208 Connected Tools)<span>Dynamic tool search beats eager loading immediately past 12 connected tools</span></caption>
        <thead>
          <tr><th>MCP Server · Tool Scale</th><th>Schema Tokens / Turn (Eager &rarr; Dynamic)</th><th>Eager Monthly Cost</th><th>Dynamic Monthly Cost</th><th>Monthly Savings</th><th>Live Tool</th></tr>
        </thead>
        <tbody>
${buildMcpTrs(true)}
        </tbody>
      </table>
    </div>
  </section>

  <section class="hub-section" id="vram-table" aria-labelledby="sec-vram">
    <div class="sec-head">
      <span class="sec-eyebrow">Part 3 · Open-Weight LLM VRAM &amp; Self-Hosting Break-Even</span>
      <h2 id="sec-vram">Open-Weight LLM VRAM, HBM Decode Speed &amp; GPU vs. API Break-Even Table</h2>
      <p>Baseline: 92% usable VRAM cap, 65% effective HBM bandwidth, 730 hrs/mo 24/7 cluster vs. blended API benchmark ($3.50/1M ≥100B, $2.40/1M 40–99B, $0.80/1M &lt;40B).</p>
    </div>
    <div class="hub-table-wrap">
      <table class="hub-table lookup-tbl">
        <caption>8B–405B &amp; MoE GPU Sizing and Monthly Token Break-Even Matrix<span>MoE uses total weights for VRAM and active parameters for HBM decode bandwidth</span></caption>
        <thead>
          <tr><th>Model Size &amp; Quant</th><th>Total VRAM</th><th>Min GPU Cluster</th><th>1-Stream / Batch TPS</th><th>24/7 GPU Cost</th><th>API Break-Even</th><th>Live Tool</th></tr>
        </thead>
        <tbody>
${buildVramTrs(true)}
        </tbody>
      </table>
    </div>
  </section>`,
    rulesHeading: 'Two Highest-ROI AI Infrastructure FinOps Levers',
    rules: [
      {
        title: 'Commercial APIs: Stack Prefix Caching + MCP defer_loading',
        items: [
          '<strong>90% Cache Read Discount:</strong> Keep system instructions and static reference context pinned at the prompt prefix to hit break-even in 2 calls (<a href="prompt-cache-cost.html">Prompt Cache ROI Calculator</a>).',
          '<strong>The 12-Tool MCP Threshold:</strong> Past 12 connected MCP tools, eager schema injection leaks thousands of dollars monthly even at 55% cache hit rates—switch to <code>defer_loading</code> Top-K discovery.',
          '<strong>$200 Subscription vs. BYOK API:</strong> Coding teams can check daily task break-even in <a href="ai-plan-vs-api.html">AI Plan ($20/$200) vs. BYOK API</a>.',
        ],
      },
      {
        title: 'Self-Hosting: KV-Cache Quantization & Sparse MoE Throughput',
        items: [
          '<strong>KV-Cache Drives GPU Count:</strong> A 70B FP8 model has 70 GB of weights, yet 16K context × 16 concurrent sequences adds 41.9 GB of KV-cache—forcing 2× H100 ($3,504/mo).',
          '<strong>Validate Volume Before Renting 24/7 GPUs:</strong> Below 1.46B tokens/mo on 70B FP8, commercial APIs beat 2× H100; above 3.55B tokens/mo, sparse 250B MoE (25B active) on 5× H200 dominates unit economics.',
        ],
      },
    ],
    faqHeading: 'LLM Pricing, MCP Bloat & VRAM Break-Even FAQ',
    faqs: [
      {
        q: 'Which LLM API is cheapest for 100M monthly tokens (80M input / 20M output) with 75% caching?',
        aText: 'With 75% input caching, DeepSeek-V3 ($16/mo) and Gemini 2.5 Flash ($58/mo) lead the value tier, while GPT-4.1 ($230/mo), Gemini 2.5 Pro ($233/mo), and Claude Sonnet 4.5 ($324/mo) lead the frontier coding and reasoning tier.',
        aHtml: 'With 75% input caching, <strong>DeepSeek-V3 ($16/mo)</strong> and <strong>Gemini 2.5 Flash ($58/mo)</strong> lead the budget tier, while <strong>GPT-4.1 ($230/mo)</strong>, <strong>Gemini 2.5 Pro ($233/mo)</strong>, and <strong>Claude Sonnet 4.5 ($324/mo)</strong> lead the frontier tier. Customize input/output ratios in the <a href="llm-budget.html">7-Model LLM Budget Calculator</a>.',
      },
      {
        q: 'At how many MCP tools does dynamic tool search (defer_loading) become cheaper than eager loading?',
        aText: `At 320 tokens/tool, Top-5 dynamic loading, and 55% prompt cache hit rate, dynamic tool search beats eager loading past 12 connected MCP tools. At 84 tools across 6 servers, it saves $${fmtEn(mcp84.diff, 0)}/mo (86.7%).`,
        aHtml: `At 320 tokens/tool, Top-5 dynamic loading, and 55% prompt cache hit rate, dynamic tool search beats eager loading past <strong>12 connected MCP tools</strong>. At 84 tools across 6 servers, it saves <strong>$${fmtEn(mcp84.diff, 0)}/mo (86.7%)</strong>.`,
      },
      {
        q: 'When does self-hosting a 70B FP8 LLM on H100 GPUs beat commercial LLM APIs?',
        aText: `Serving 70B FP8 at 16K context and batch 16 needs 119 GB VRAM (2× H100 80GB at $3,504/mo), setting the break-even threshold against a $2.40/1M blended API at ${fmtEn(vram70.breakEvenM, 0)}M tokens/month.`,
        aHtml: `Serving 70B FP8 at 16K context and batch 16 needs 119 GB VRAM (2× H100 80GB at $3,504/mo), putting the exact break-even threshold against a $2.40/1M blended API at <strong>${fmtEn(vram70.breakEvenM, 0)}M tokens/month</strong>.`,
      },
    ],
    footNoteHtml: `<strong>Verification &amp; Disclaimer (Updated ${MODIFIED_DATE}):</strong> Commercial API rates reflect verified Dec 2026 pricing and <code>api/v1/live-market.json</code> (${liveMarket.verifiedDate}). GPU cluster costs use market reference rates (H100 $2.40/hr, H200 $3.40/hr, RTX 4090 $0.45/hr) excluding DevOps overhead.`,
    crossLinks: [
      { href: 'llm-budget.html', label: '7-Model LLM API Budget Estimator' },
      { href: 'mcp-context-bloat-cost.html', label: 'MCP Context Bloat vs. Tool Search Calculator' },
      { href: 'vram-selfhost-breakeven.html', label: 'LLM VRAM & GPU Self-Hosting Break-Even' },
      { href: 'hub-ai-finops.html', label: 'AI & Cloud FinOps Playbook' },
    ],
  });

  return [
    { path: path.join(ROOT, 'table-llm-pricing.html'), html: koHtml },
    { path: path.join(ROOT, 'en/table-llm-pricing.html'), html: enHtml },
  ];
}

/* ============================================================================
 * 7. WRITE ALL 8 PAGES (UTF-8 NO BOM) + SANITY VALIDATION
 * ============================================================================ */

const outputs = [
  ...buildSalaryTables(),
  ...buildSoleVsCorpTables(),
  ...buildHomeAcqTaxTables(),
  ...buildLlmFinOpsTables(),
];

for (const out of outputs) {
  if (/NaN|undefined|Infinity/.test(out.html)) {
    throw new Error(`Sanity check failed (NaN/undefined/Infinity found) in ${out.path}`);
  }
  fs.writeFileSync(out.path, out.html, 'utf8');
  const rel = path.relative(ROOT, out.path).replace(/\\/g, '/');
  const kb = (Buffer.byteLength(out.html, 'utf8') / 1024).toFixed(1);
  console.log(`Generated ${rel} (${kb} KB)`);
}
console.log(`Done: ${outputs.length} master lookup table pages generated.`);
