#!/usr/bin/env node
/**
 * Haru Tools — Deterministic Programmatic SEO Master Lookup Table Generator
 * Generates 20 bilingual (10 KO + 10 EN) pre-rendered static HTML lookup table pages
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
function calcSalary109(ann, sevInc = 0, nontax = 200000, deps = 1, kids = 0, penR = 5.0) {
  const divM = sevInc === 1 ? 13 : 12;
  const grossMo = Math.round(ann / divM);
  const taxableMo = Math.max(0, grossMo - nontax);
  const insOf = (tMo) => {
    const p = tMo <= 0 ? 0 : Math.floor((Math.min(6590000, Math.max(410000, tMo)) * (penR / 100)) / 10) * 10;
    const h = Math.floor((tMo * 0.03595) / 10) * 10;
    const c = Math.floor((h * 0.1390) / 10) * 10;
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
  const npsCap = 79080000;
  const nhisCap = 122100000;
  const cr = Math.max(0, Math.min(100, creditPct)) / 100;
  const soleNhis =
    nhisMode === 1
      ? Math.min(nhisCap, Math.round(Math.max(0, profit - 20000000) * 0.081894))
      : Math.min(nhisCap, Math.round(profit * 0.081894));
  const soleNps = nhisMode === 1 ? 0 : Math.round(Math.min(profit, npsCap) * 0.1);
  const soleBase = Math.max(0, profit - ded - soleNps - soleNhis);
  const soleTax = Math.round(progTax137(soleBase) * (1 - cr));
  const soleTotal = soleTax + soleNhis + soleNps;
  const soleNet = profit - soleTotal;

  let effSal = Math.max(0, Math.min(ceoSal, Math.max(0, profit - cpaFee)));
  let empNhisHalf = Math.min(Math.round(nhisCap / 2), Math.round(effSal * 0.040947));
  let empNpsHalf = Math.round(Math.min(effSal, npsCap) * 0.05);
  let corpEmpIns = empNhisHalf + empNpsHalf;
  let ceoEmpIns = empNhisHalf + empNpsHalf;
  if (effSal + corpEmpIns + cpaFee > profit && profit > cpaFee) {
    effSal = Math.max(0, Math.floor((profit - cpaFee) / 1.090947));
    empNhisHalf = Math.min(Math.round(nhisCap / 2), Math.round(effSal * 0.040947));
    empNpsHalf = Math.round(Math.min(effSal, npsCap) * 0.05);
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
    divExtraNhis = Math.round(divExcess * 0.081894);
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

/** Exact __calcProg126 & __evalGiftMode126 from gift-tax-marriage.html */
function calcProg126(base) {
  if (base <= 0) return 0;
  if (base <= 100000000) return base * 0.1;
  if (base <= 500000000) return base * 0.2 - 10000000;
  if (base <= 1000000000) return base * 0.3 - 60000000;
  if (base <= 3000000000) return base * 0.4 - 160000000;
  return base * 0.5 - 460000000;
}
function evalGiftMode126(gift, prior = 0, rel = 0, mb = 0, gs = 0, timely = 1) {
  const baseDeds = [50000000, 20000000, 600000000, 50000000, 10000000];
  const baseDed = baseDeds[rel] || 0;
  const ascendant = rel === 0 || rel === 1;
  const totalGift = gift + prior;
  const isCouple = mb === 2 && ascendant;
  let extra = 0,
    totalDed = 0,
    taxBase = 0,
    rawTax = 0,
    surchargeRate = 0,
    calcTax = 0,
    priorTax = 0,
    netCalc = 0,
    credit = 0,
    finalTax = 0;
  if (isCouple) {
    const eachTotal = totalGift / 2;
    const eachPrior = prior / 2;
    const eachDed = baseDed + 100000000;
    extra = 200000000;
    totalDed = eachDed * 2;
    const eachTaxBase = Math.max(0, eachTotal - eachDed);
    taxBase = eachTaxBase * 2;
    const eachRaw = Math.round(calcProg126(eachTaxBase));
    rawTax = eachRaw * 2;
    surchargeRate = gs === 1 ? 0.3 : gs === 2 ? (eachTotal > 2000000000 ? 0.4 : 0.3) : 0;
    const eachCalc = Math.round(eachRaw * (1 + surchargeRate));
    calcTax = eachCalc * 2;
    const eachPriorBase = Math.max(0, eachPrior - eachDed);
    const eachPriorTax = eachPrior > 0 ? Math.round(calcProg126(eachPriorBase) * (1 + surchargeRate)) : 0;
    priorTax = eachPriorTax * 2;
    const eachNet = Math.max(0, eachCalc - eachPriorTax);
    netCalc = eachNet * 2;
    credit = timely === 1 ? Math.round(netCalc * 0.03) : 0;
    finalTax = Math.max(0, netCalc - credit);
  } else {
    extra = mb >= 1 && ascendant ? 100000000 : 0;
    totalDed = baseDed + extra;
    taxBase = Math.max(0, totalGift - totalDed);
    rawTax = Math.round(calcProg126(taxBase));
    surchargeRate = gs === 1 ? 0.3 : gs === 2 ? (totalGift > 2000000000 ? 0.4 : 0.3) : 0;
    calcTax = Math.round(rawTax * (1 + surchargeRate));
    const priorBase = Math.max(0, prior - totalDed);
    priorTax = prior > 0 ? Math.round(calcProg126(priorBase) * (1 + surchargeRate)) : 0;
    netCalc = Math.max(0, calcTax - priorTax);
    credit = timely === 1 ? Math.round(netCalc * 0.03) : 0;
    finalTax = Math.max(0, netCalc - credit);
  }
  const effRate = gift > 0 ? (finalTax / gift) * 100 : 0;
  return { baseDed, extra, totalDed, totalGift, taxBase, calcTax, credit, finalTax, effRate };
}

/** Exact 1-Year Simple Deposit Interest & Tax Wrappers (Standard 15.4% / Mutual 1.4% ≤30M / ISA 2M+9.9%) */
function calcDeposit1Yr(principal, ratePct) {
  const gross = Math.round(principal * (ratePct / 100));
  const stdTax = Math.round(gross * 0.154);
  const stdNet = gross - stdTax;
  const mutEligGross = Math.round(Math.min(principal, 30000000) * (ratePct / 100));
  const mutOverGross = Math.max(0, gross - mutEligGross);
  const mutTax = Math.round(mutEligGross * 0.014) + Math.round(mutOverGross * 0.154);
  const mutNet = gross - mutTax;
  const isaTax = gross <= 2000000 ? 0 : Math.round((gross - 2000000) * 0.099);
  const isaNet = gross - isaTax;
  return { principal, ratePct, gross, stdTax, stdNet, mutTax, mutNet, isaTax, isaNet };
}

/** Exact __progTax134 & __calcExpat134 from expat-flat-tax-breakeven.html + __incPts135 from korea-f27-visa-points.html */
function progTax134(sal, nontax, dep, cardSaved, socEx) {
  const taxableGross = Math.max(0, sal - nontax);
  let earnedDed;
  if (taxableGross <= 5000000) earnedDed = taxableGross * 0.7;
  else if (taxableGross <= 15000000) earnedDed = 3500000 + (taxableGross - 5000000) * 0.4;
  else if (taxableGross <= 45000000) earnedDed = 7500000 + (taxableGross - 15000000) * 0.15;
  else if (taxableGross <= 100000000) earnedDed = 12000000 + (taxableGross - 45000000) * 0.05;
  else earnedDed = Math.min(20000000, 14750000 + (taxableGross - 100000000) * 0.02);
  const nps = socEx === 1 ? 0 : Math.min(sal, 79080000) * 0.05;
  const nhisLtc = sal * 0.040947;
  const ei = socEx === 1 ? 0 : sal * 0.009;
  const socIns = nps + nhisLtc + ei;
  const taxBase = Math.max(0, taxableGross - earnedDed - dep * 1500000 - socIns);
  let natTax;
  if (taxBase <= 14000000) natTax = taxBase * 0.06;
  else if (taxBase <= 50000000) natTax = taxBase * 0.15 - 1260000;
  else if (taxBase <= 88000000) natTax = taxBase * 0.24 - 5760000;
  else if (taxBase <= 150000000) natTax = taxBase * 0.35 - 15440000;
  else if (taxBase <= 300000000) natTax = taxBase * 0.38 - 19940000;
  else if (taxBase <= 500000000) natTax = taxBase * 0.4 - 25940000;
  else if (taxBase <= 1000000000) natTax = taxBase * 0.42 - 35940000;
  else natTax = taxBase * 0.45 - 65940000;
  const cap = taxableGross <= 70000000 ? 660000 : taxableGross <= 120000000 ? 500000 : 200000;
  const earnedCredit = Math.min(cap, natTax * 0.3);
  const natAfter = Math.max(0, natTax - earnedCredit - cardSaved);
  return { progTaxTotal: Math.round(natAfter * 1.1), taxBase: Math.round(taxBase), socIns: Math.round(socIns) };
}
function calcExpat134(sal, house, nontax = 2400000, dep = 1, cardSaved = 1000000, socEx = 0) {
  const flatBase = sal + house;
  const flatTaxTotal = Math.round(flatBase * 0.209);
  const p = progTax134(sal, nontax, dep, cardSaved, socEx);
  let lo = 60000000,
    hi = 800000000;
  for (let i = 0; i < 40; i++) {
    const mid = (lo + hi) / 2;
    const fM = Math.round((mid + house) * 0.209);
    const pM = progTax134(mid, nontax, dep, cardSaved, socEx).progTaxTotal;
    if (fM > pM) lo = mid;
    else hi = mid;
  }
  const breakEven = Math.round((lo + hi) / 2);
  const diff = p.progTaxTotal - flatTaxTotal;
  return {
    sal,
    house,
    flatBase,
    flatTaxTotal,
    progTaxTotal: p.progTaxTotal,
    breakEven,
    diff,
    flatWins: diff > 0,
    savings: Math.abs(diff),
    flatEff: flatBase > 0 ? (flatTaxTotal / flatBase) * 100 : 0,
    progEff: flatBase > 0 ? (p.progTaxTotal / flatBase) * 100 : 0,
    housingPenalty: Math.round(house * 0.209),
  };
}
function incPts135(m) {
  if (m >= 100) return 60;
  if (m >= 90) return 58;
  if (m >= 80) return 56;
  if (m >= 70) return 53;
  if (m >= 60) return 50;
  if (m >= 50) return 45;
  if (m >= 40) return 40;
  if (m >= 30) return 30;
  return 10;
}

/** Exact Retirement Income Tax from severance-pay.html (ID 110) */
function calcSevTax110(grossSev, svcYrs = 15) {
  const tenDed =
    svcYrs <= 5
      ? 1000000 * svcYrs
      : svcYrs <= 10
        ? 5000000 + 2000000 * (svcYrs - 5)
        : svcYrs <= 20
          ? 15000000 + 2500000 * (svcYrs - 10)
          : 40000000 + 3000000 * (svcYrs - 20);
  const convSal = (Math.max(0, grossSev - tenDed) / svcYrs) * 12;
  const convDed =
    convSal <= 8000000
      ? convSal
      : convSal <= 70000000
        ? 8000000 + (convSal - 8000000) * 0.6
        : convSal <= 100000000
          ? 45200000 + (convSal - 70000000) * 0.55
          : convSal <= 300000000
            ? 61700000 + (convSal - 100000000) * 0.45
            : 151700000 + (convSal - 300000000) * 0.35;
  const tb = Math.max(0, convSal - convDed);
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
  let retIncTax = Math.floor(((ct / 12) * svcYrs) / 10) * 10;
  if (retIncTax < 1000) retIncTax = 0;
  const retLocTax = Math.floor((retIncTax * 0.1) / 10) * 10;
  const totTax = retIncTax + retLocTax;
  return {
    grossSev,
    svcYrs,
    tenDed,
    totTax,
    effRate: grossSev > 0 ? (totTax / grossSev) * 100 : 0,
    tax30: Math.round(totTax * 0.7),
    save30: Math.round(totTax * 0.3),
    tax40: Math.round(totTax * 0.6),
    save40: Math.round(totTax * 0.4),
    tax50: Math.round(totTax * 0.5),
    save50: Math.round(totTax * 0.5),
  };
}

/** Exact krTaxBracket from korea-tax-refund.html */
function krTaxBracket108(a) {
  if (a < 15000) return 0;
  if (a < 30000) return 1000;
  if (a < 50000) return 2000;
  if (a < 75000) return 3500;
  if (a < 100000) return 5000;
  if (a < 125000) return 6500;
  if (a < 150000) return 8000;
  if (a < 175000) return 9500;
  if (a < 200000) return 11000;
  if (a < 250000) return 13500;
  if (a < 300000) return 17000;
  if (a < 400000) return 22000;
  return Math.floor((a * 0.072) / 500) * 500;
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

  const boardMap = {
    'table-salary-net-pay': { href: 'job-offer-allinone.html', ko: '⚡ 이직·연봉협상 원스톱 보드 →', en: '⚡ Job Offer & Raise All-in-One →' },
    'table-sole-vs-corp': { href: 'job-offer-allinone.html', ko: '⚡ 이직·연봉협상 원스톱 보드 →', en: '⚡ Job Offer & Raise All-in-One →' },
    'table-expat-tax-visa': { href: 'job-offer-allinone.html', ko: '⚡ 이직·연봉협상 원스톱 보드 →', en: '⚡ Job Offer & Raise All-in-One →' },
    'table-year-end-tax-2027': { href: 'job-offer-allinone.html', ko: '⚡ 이직·연봉협상 원스톱 보드 →', en: '⚡ Job Offer & Raise All-in-One →' },
    'table-irp-retirement-annuity': { href: 'job-offer-allinone.html', ko: '⚡ 이직·연봉협상 원스톱 보드 →', en: '⚡ Job Offer & Raise All-in-One →' },
    'table-home-acquisition-tax': { href: 'home-buying-allinone.html', ko: '⚡ 내집마련 원스톱 통합 보드 →', en: '⚡ Home-Buying All-in-One Board →' },
    'table-gift-tax': { href: 'home-buying-allinone.html', ko: '⚡ 내집마련 원스톱 통합 보드 →', en: '⚡ Home-Buying All-in-One Board →' },
    'table-deposit-interest': { href: 'home-buying-allinone.html', ko: '⚡ 내집마련 원스톱 통합 보드 →', en: '⚡ Home-Buying All-in-One Board →' },
    'table-llm-pricing': { href: 'ai-agent-finops-allinone.html', ko: '⚡ AI 에이전트 FinOps 원스톱 감사 →', en: '⚡ AI Agent FinOps All-in-One Audit →' },
    'table-korea-travel-vat-pass': { href: 'korea-trip-allinone.html', ko: '⚡ 방한 여행 원스톱 절약 보드 →', en: '⚡ Korea Trip All-in-One Savings →' },
  };
  const boardLink = boardMap[spec.slug];
  const mergedJumps = boardLink && !spec.jumps.some((j) => j.href === boardLink.href)
    ? [...spec.jumps, { href: boardLink.href, label: isEn ? boardLink.en : boardLink.ko }]
    : spec.jumps;
  const mergedCrossLinks = boardLink && !spec.crossLinks.some((l) => l.href === boardLink.href)
    ? [{ href: boardLink.href, label: isEn ? boardLink.en.replace(/^⚡\s*|\s*→$/g, '') : boardLink.ko.replace(/^⚡\s*|\s*→$/g, '') }, ...spec.crossLinks]
    : spec.crossLinks;

  const jumpsHtml = mergedJumps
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

  const crossLinksHtml = mergedCrossLinks.map((l) => `<a href="${escHtml(l.href)}">${escHtml(l.label)}</a>`).join('\n      ');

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
<style>.tbl-copy-btn{padding:7px 12px;border-radius:999px;border:1px solid var(--line,#d8dde8);background:#fff;color:var(--ink,#172033);font:600 .83rem/1 inherit;cursor:pointer;white-space:nowrap;transition:border-color .15s,background .15s}.tbl-copy-btn:hover{border-color:var(--tone,#1749cd);background:#f5f8ff}.smart-match-banner{margin:10px 0 14px;padding:12px 16px;border-radius:14px;border:1px solid color-mix(in srgb,var(--tone,#1749cd) 28%,transparent);background:color-mix(in srgb,var(--tone,#1749cd) 7%,#fff);display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;font-size:.93rem}.smart-match-banner[hidden]{display:none}.smart-match-banner b{color:var(--tone,#1749cd)}.smart-match-banner .sm-btn{display:inline-flex;align-items:center;gap:4px;padding:7px 13px;border-radius:999px;background:var(--tone,#1749cd);color:#fff;text-decoration:none;font-weight:700;font-size:.84rem;white-space:nowrap}table.lookup-tbl tbody tr.smart-hit td{background:color-mix(in srgb,var(--tone,#1749cd) 8%,transparent)}</style>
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
      <a href="${relRoot}about.html${isEn ? '?lang=en' : ''}" class="hide">${isEn ? 'About' : '소개'}</a>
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
      <a href="${relRoot}about.html${isEn ? '?lang=en' : ''}">${isEn ? 'Editorial Standards' : '제작 기준'}</a>
      <a href="${relRoot}about.html${isEn ? '?lang=en' : ''}#privacy">${isEn ? 'Privacy & Cookies' : '개인정보·쿠키 안내'}</a>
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
  const isEn=(document.documentElement.lang||'ko').toLowerCase().startsWith('en');
  const tables=Array.from(document.querySelectorAll('table.lookup-tbl'));
  const allRows=tables.flatMap(t=>Array.from(t.querySelectorAll('tbody tr')));
  const total=allRows.length;
  const filterWrap=inp.closest('.tbl-filter');

  // Inject Copy Markdown button inside .tbl-filter
  if(filterWrap){
    const copyBtn=document.createElement('button');
    copyBtn.type='button';
    copyBtn.className='tbl-copy-btn';
    copyBtn.textContent=isEn?'Copy Table (MD)':'표 복사(MD)';
    copyBtn.addEventListener('click',function(){
      const primary=tables[0];
      if(!primary)return;
      const ths=Array.from(primary.querySelectorAll('thead th')).map(th=>th.textContent.trim());
      const visTrs=Array.from(primary.querySelectorAll('tbody tr')).filter(tr=>!tr.hidden);
      const useTrs=visTrs.length?visTrs:Array.from(primary.querySelectorAll('tbody tr'));
      const lines=['| '+ths.join(' | ')+' |','| '+ths.map(()=>'---').join(' | ')+' |'];
      for(const tr of useTrs){
        const tds=Array.from(tr.children).map(td=>td.textContent.replace(/\s+/g,' ').trim().replace(/\|/g,'/'));
        lines.push('| '+tds.join(' | ')+' |');
      }
      const md=lines.join('\n');
      const done=()=>{
        const orig=isEn?'Copy Table (MD)':'표 복사(MD)';
        copyBtn.textContent=isEn?'✓ Copied ('+useTrs.length+' rows)':'✓ 복사됨 ('+useTrs.length+'행)';
        setTimeout(()=>{copyBtn.textContent=orig;},1800);
      };
      if(navigator.clipboard&&navigator.clipboard.writeText){
        navigator.clipboard.writeText(md).then(done).catch(()=>{});
      }
    });
    filterWrap.appendChild(copyBtn);
  }

  // Inject #tblSmartMatch interpolation banner below .tbl-filter
  let banner=document.getElementById('tblSmartMatch');
  if(!banner&&filterWrap){
    banner=document.createElement('div');
    banner.id='tblSmartMatch';
    banner.className='smart-match-banner';
    banner.hidden=true;
    filterWrap.insertAdjacentElement('afterend',banner);
  }

  const parseKoreanOrNum=(raw,scaleHint)=>{
    if(!raw)return null;
    const s=String(raw).replace(/[,_\s원₩$]/g,'').toLowerCase();
    // Handle "1억5000만" or "1.5억"
    let m=s.match(/^(\d+(?:\.\d+)?)억(?:(\d+(?:\.\d+)?)만?)?$/);
    if(m){
      const eok=parseFloat(m[1])*1e8;
      const man=m[2]?parseFloat(m[2])*1e4:0;
      return eok+man;
    }
    m=s.match(/^(\d+(?:\.\d+)?)만$/);
    if(m)return parseFloat(m[1])*1e4;
    m=s.match(/^(\d+(?:\.\d+)?)b$/);
    if(m)return parseFloat(m[1])*1e9;
    m=s.match(/^(\d+(?:\.\d+)?)m$/);
    if(m)return parseFloat(m[1])*1e6;
    m=s.match(/^(\d+(?:\.\d+)?)k$/);
    if(m)return parseFloat(m[1])*1e3;
    if(/^\d+(?:\.\d+)?$/.test(s)){
      const v=parseFloat(s);
      if(scaleHint==='krw_man'&&v>=10&&v<=99999)return v*1e4;
      if(scaleHint==='krw_m'&&v>=1&&v<=9999)return v*1e6;
      return v;
    }
    return null;
  };

  const extractCellNum=(text)=>{
    const clean=String(text||'').replace(/\s+/g,' ').trim();
    const firstPart=clean.split(/[(\/·→]/)[0].trim();
    let v=parseKoreanOrNum(firstPart,null);
    if(v!==null)return v;
    const mEok=clean.match(/(\d+(?:\.\d+)?)\s*억(?:\s*([\d,]+)\s*만)?/);
    if(mEok)return parseFloat(mEok[1])*1e8+(mEok[2]?parseFloat(mEok[2].replace(/,/g,''))*1e4:0);
    const mMan=clean.match(/([\d,]+(?:\.\d+)?)\s*만/);
    if(mMan)return parseFloat(mMan[1].replace(/,/g,''))*1e4;
    const mMB=clean.match(/[₩$]?([\d,]+(?:\.\d+)?)\s*([BMK])\b/i);
    if(mMB){
      const mult={b:1e9,m:1e6,k:1e3}[mMB[2].toLowerCase()]||1;
      return parseFloat(mMB[1].replace(/,/g,''))*mult;
    }
    const mPlain=clean.match(/[₩$]?([\d,]+(?:\.\d+)?)/);
    if(mPlain)return parseFloat(mPlain[1].replace(/,/g,''));
    return null;
  };

  const primaryRows=tables[0]?Array.from(tables[0].querySelectorAll('tbody tr')):[];
  const indexed=primaryRows.map(tr=>{
    const c0=tr.children[0]?tr.children[0].textContent:'';
    const num=extractCellNum(c0);
    const link=tr.querySelector('a.dl-chip');
    return {tr,num,c0:c0.replace(/\s+/g,' ').trim(),href:link?link.getAttribute('href'):''};
  }).filter(x=>x.num!==null&&isFinite(x.num));
  const isMonotonic=indexed.length>=4&&indexed.every((x,i)=>i===0||x.num>=indexed[i-1].num);
  const maxVal=isMonotonic?indexed[indexed.length-1].num:0;
  const minVal=isMonotonic?indexed[0].num:0;
  const scaleHint=isMonotonic&&maxVal>=5e7&&minVal>=1e7?(isEn?'krw_m':'krw_man'):null;

  // Identify primary output column to interpolate (last numeric bold column before action col, or col 1)
  const thLabels=tables[0]?Array.from(tables[0].querySelectorAll('thead th')).map(th=>th.textContent.trim()):[];
  const pickOutCol=(tr)=>{
    const cells=Array.from(tr.children);
    for(let i=cells.length-2;i>=1;i--){
      const st=cells[i].querySelector('strong');
      if(st&&extractCellNum(st.textContent)!==null)return i;
    }
    return cells.length>2?1:-1;
  };
  const outCol=isMonotonic?pickOutCol(indexed[0].tr):-1;

  const fmtVal=(v)=>{
    if(isEn){
      if(maxVal>=1e6)return '₩'+Math.round(v).toLocaleString('en-US');
      return Math.round(v).toLocaleString('en-US');
    }
    if(maxVal>=1e6)return Math.round(v).toLocaleString('ko-KR')+'원';
    return Math.round(v).toLocaleString('ko-KR');
  };

  const buildPrefillHref=(baseHref,exactNum)=>{
    if(!baseHref)return '';
    return baseHref.replace(/([?&][a-zA-Z0-9_]+=)\d+(?:\.\d+)?/,(_,p)=>p+Math.round(exactNum));
  };

  const update=()=>{
    const rawQ=inp.value.trim();
    const q=rawQ.toLowerCase();
    for(const tr of allRows)tr.classList.remove('smart-hit');
    if(banner)banner.hidden=true;

    if(!q){
      for(const tr of allRows)tr.hidden=false;
      if(cnt)cnt.textContent=isEn?(total+' / '+total+' rows shown'):(total+' / '+total+'개 구간 표시 중');
      return;
    }

    const parsedQ=isMonotonic?parseKoreanOrNum(rawQ,scaleHint):null;
    const isNumericQuery=parsedQ!==null&&parsedQ>0&&parsedQ>=minVal*0.1&&parsedQ<=maxVal*10;

    if(isNumericQuery){
      let lo=indexed[0],hi=indexed[indexed.length-1],exact=null;
      for(let i=0;i<indexed.length;i++){
        if(Math.abs(indexed[i].num-parsedQ)/Math.max(1,parsedQ)<0.0005){exact=indexed[i];break;}
        if(indexed[i].num<=parsedQ)lo=indexed[i];
        if(indexed[i].num>=parsedQ){hi=indexed[i];break;}
      }
      const keep=new Set();
      if(exact){
        keep.add(exact.tr);
        exact.tr.classList.add('smart-hit');
      }else{
        keep.add(lo.tr);
        keep.add(hi.tr);
        lo.tr.classList.add('smart-hit');
        hi.tr.classList.add('smart-hit');
      }
      for(const tr of allRows){
        const textMatch=tr.textContent.toLowerCase().includes(q);
        tr.hidden=!(keep.has(tr)||textMatch);
      }
      const shown=allRows.filter(tr=>!tr.hidden).length;
      if(cnt)cnt.textContent=isEn?(shown+' / '+total+' rows (smart match)'):(shown+' / '+total+'개 구간 (숫자 매칭)');

      if(banner){
        const targetHref=buildPrefillHref((exact||lo).href,parsedQ);
        const colName=outCol>=0&&thLabels[outCol]?thLabels[outCol]:(isEn?'Estimate':'추정 결과');
        let msg='';
        if(exact){
          const outCell=outCol>=0?exact.tr.children[outCol].textContent.replace(/\s+/g,' ').trim():'';
          msg=isEn
            ? '<span>Exact bracket match <b>'+exact.c0+'</b> → '+colName+': <b>'+outCell+'</b></span>'
            : '<span>정확한 구간 일치 <b>'+exact.c0+'</b> → '+colName+': <b>'+outCell+'</b></span>';
        }else if(lo!==hi&&parsedQ>lo.num&&parsedQ<hi.num&&outCol>=0){
          const vLo=extractCellNum(lo.tr.children[outCol].querySelector('strong')?.textContent||lo.tr.children[outCol].textContent);
          const vHi=extractCellNum(hi.tr.children[outCol].querySelector('strong')?.textContent||hi.tr.children[outCol].textContent);
          const ratio=(parsedQ-lo.num)/(hi.num-lo.num);
          const interp=(vLo!==null&&vHi!==null)?(vLo+(vHi-vLo)*ratio):null;
          const interpStr=interp!==null?(' · '+colName+' ≈ <b>'+fmtVal(interp)+'</b>'):'';
          msg=isEn
            ? '<span>Smart match for <b>'+fmtVal(parsedQ)+'</b> between <b>'+lo.c0+'</b> &amp; <b>'+hi.c0+'</b>'+interpStr+'</span>'
            : '<span>입력값 <b>'+fmtVal(parsedQ)+'</b> (<b>'+lo.c0+'</b> ~ <b>'+hi.c0+'</b> 구간 선형 추정)'+interpStr+'</span>';
        }else{
          const near=parsedQ<minVal?indexed[0]:indexed[indexed.length-1];
          msg=isEn
            ? '<span>Input <b>'+fmtVal(parsedQ)+'</b> is outside table range (nearest: <b>'+near.c0+'</b>)</span>'
            : '<span>입력값 <b>'+fmtVal(parsedQ)+'</b>은 표 구간 외 범위입니다 (최근접: <b>'+near.c0+'</b>)</span>';
        }
        const btnHtml=targetHref
          ? '<a class="sm-btn" href="'+targetHref+'">'+(isEn?'Run Exact Input in Calculator →':'이 숫자 그대로 계산기 열기 →')+'</a>'
          : '';
        banner.innerHTML=msg+btnHtml;
        banner.hidden=false;
      }
      return;
    }

    let shown=0;
    for(const tr of allRows){
      const match=tr.textContent.toLowerCase().includes(q);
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
  const rows = salaries.map((s) => calcSalary109(s, 0, 200000, 1, 0, 5.0));
  const r50 = rows.find((r) => r.ann === 50e6);
  const r70 = rows.find((r) => r.ann === 70e6);
  const r100 = rows.find((r) => r.ann === 100e6);
  const r150 = rows.find((r) => r.ann === 150e6);

  const koTrs = rows
    .map((r) => {
      const qs = `annual_salary=${r.ann}&sev_included=0&nontax_monthly=200000&dependents=1&children_u20=0&pension_rate=5&compare=1#tool`;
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
      const qs = `annual_salary=${r.ann}&sev_included=0&nontax_monthly=200000&dependents=1&children_u20=0&pension_rate=5&compare=1#tool`;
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
    title: '2027 연봉 실수령액표 (2,400만~2억 · 국민연금 5.0%·장기요양 13.90% 최신 반영) · 하루도구',
    description: `2027년 1월 1일 시행 4대보험 요율(국민연금 5.0% 상한 659만 · 건보 3.595% · 장기요양 13.90% · 고용 0.9%)과 비과세 식대 월 20만 원 기준 연봉 2,400만~2억 원 34개 구간 월 실수령액표입니다. 연봉 5,000만 원 월 ${fmtKrwKo(r50.netMo)}, 연봉 1억 원 월 ${fmtKrwKo(r100.netMo)}.`,
    datasetName: '2027 대한민국 연봉별 4대보험·소득세·월 실수령액 마스터 조회표 (34개 구간)',
    variables: ['연봉 세전', '월 세전 급여', '4대보험 근로자 부담액', '근로소득세 및 지방소득세', '월 예상 실수령액', '실효 공제율'],
    hubFile: 'hub-finance-tax.html',
    hubLabel: '금융·절세 플레이북',
    crumbLabel: '2027 연봉 실수령액표',
    calcFile: 'salary-net-pay.html',
    navCalcLabel: '연봉 실수령 계산기',
    kickerBadge: 'MASTER LOOKUP TABLE · 2027 RATES · 34 BRACKETS',
    kickerSub: '2027.1.1 시행 국민연금 5.0% (상한 659만) · 비과세 식대 20만 원 · 부양가족 1인 기준',
    h1: '2027 연봉 실수령액표 (2,400만 원 ~ 2억 원 · 국민연금 10% 반영)',
    leadHtml: `국세청 근로소득 간이세액표와 <strong>2027년 1월 1일 시행 4대보험 요율</strong>(국민연금 <strong>5.0% · 상한 월 659만 원</strong>, 건강보험 <strong>3.595%</strong>, 장기요양 <strong>13.90%</strong>, 고용보험 <strong>0.9%</strong>)을 적용해 연봉 <strong>2,400만 원부터 2억 원까지 34개 구간</strong>의 월 실수령액을 사전 계산했습니다. 2026년 요율과 비교하거나 부양가족·자녀 조건을 바꾸려면 <strong>[맞춤 계산 &rarr;]</strong> 버튼을 누르세요.`,
    metrics: [
      { label: '연봉 5,000만 원 월 실수령', val: fmtKrwKo(r50.netMo), sub: `공제 ${fmtKrwKo(r50.totalDed)} · 실효 공제율 ${r50.dedRate.toFixed(1)}%` },
      { label: '연봉 7,000만 원 월 실수령', val: fmtKrwKo(r70.netMo), sub: `공제 ${fmtKrwKo(r70.totalDed)} · 실효 공제율 ${r70.dedRate.toFixed(1)}%` },
      { label: '연봉 1억 원 월 실수령', val: fmtKrwKo(r100.netMo), sub: `연금 상한(월 329,500원) 적용 · 공제율 ${r100.dedRate.toFixed(1)}%` },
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
      <p>기준 조건: 퇴직금 별도(12분할) · 비과세 식대 월 20만 원 · 공제대상 부양가족 1명(본인) · 20세 이하 자녀 0명 · 2027 국민연금 근로자 5.0% (상한 659만).</p>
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
        title: '2027 4대보험 근로자 부담 요율 및 상한선',
        items: [
          '<strong>국민연금 5.0% (총 10.0%):</strong> 기준소득월액 하한 41만 원 ~ 상한 <strong>월 659만 원</strong>(월 연금 보험료 최대 329,500원 고정). 연봉 약 8,148만 원(식대 20만 포함) 이상부터 연금 공제가 고정됩니다.',
          '<strong>건강보험 3.595% + 장기요양 13.90%:</strong> 과세 월급에 건강보험료 3.595%를 곱하고, 산출된 건보료의 13.90%(소득 대비 0.4997%)를 장기요양보험료로 추가 징수합니다(합산 약 4.095%).',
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
        q: '연봉이 8,200만 원을 넘으면 국민연금 보험료가 왜 더 늘어나지 않나요?',
        aText: '국민연금에는 기준소득월액 상한(2026.7~2027.6 기준 월 659만 원)이 존재하기 때문입니다. 비과세 식대 20만 원을 제외한 과세 월급이 659만 원을 넘으면(연봉 약 8,148만 원 이상) 근로자 국민연금 부담액은 2027년 5.0% 기준 월 329,500원으로 상한 고정됩니다.',
        aHtml: '국민연금에는 기준소득월액 상한(<strong>월 659만 원</strong>)이 존재하기 때문입니다. 비과세 식대 20만 원을 제외한 과세 월급이 659만 원을 넘으면(연봉 약 8,148만 원 이상) 근로자 국민연금 부담액은 2027년 5.0% 기준 <strong>월 329,500원</strong>으로 고정됩니다.',
      },
      {
        q: '외국인 근로자(19% 단일세율 선택)나 프리랜서(3.3%)는 이 표와 어떻게 다른가요?',
        aText: '외국인 근로자는 연봉 약 1.3억~1.4억 원을 넘을 때 19% 단일세율(지방세 포함 20.9%)이 일반 누진세율보다 유리해질 수 있으며, 프리랜서·개인사업자는 4대보험 대신 2027년 지역건보 8.19%와 5월 종합소득세가 적용됩니다.',
        aHtml: '외국인 근로자는 <a href="expat-flat-tax-breakeven.html">외국인 19% 단일세율 손익분기 계산기</a>에서 일반 누진세율과 비교해야 하며, 프리랜서·개인사업자는 <a href="table-sole-vs-corp.html">개인사업자 vs 1인 법인 세금 비교표</a>에서 2027년 지역건보 8.19%와 종소세 부담을 확인하세요.',
      },
    ],
    footNoteHtml: `<strong>기준 검증 및 면책 안내 (${MODIFIED_DATE} 갱신):</strong> 본 표는 국세청 근로소득 간이세액표와 2027년 1월 1일 시행 4대보험 근로자 요율(국민연금 5.0% 상한 659만 · 건강보험 3.595% · 장기요양 13.90% · 고용보험 0.9%)에 따라 계산되었습니다. 실제 급여명세서는 회사의 원천징수 비율 선택(80%/100%/120%), 추가 비과세 수당(육아·연구보조비·차량유지비), 부양가족 수에 따라 차이가 납니다.`,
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
    title: '2027 Korea Salary Net Pay Table (₩24M to ₩200M · 5.0% NPS & 13.90% LTC) | Haru Tools',
    description: `Complete 2027 South Korea monthly net take-home pay lookup table across 34 salary brackets from ₩24M to ₩200M (single filer, ₩200k tax-free meal allowance, 5.0% NPS capped at ₩6.59M, 3.595% NHIS, 13.90% LTC, 0.9% EI). ₩50M pays ${fmtKrwEn(r50.netMo)}/mo; ₩100M pays ${fmtKrwEn(r100.netMo)}/mo.`,
    datasetName: '2027 South Korea Annual Salary Net Pay & 4-Insurances Lookup Table (34 Brackets)',
    variables: ['Annual Gross Salary KRW', 'Monthly Gross Pay', 'Korea 4-Insurances Employee Share', 'National & Local Income Tax', 'Monthly Net Take-Home Pay', 'Effective Deduction Rate'],
    hubFile: 'hub-korea-tax-finance.html',
    hubLabel: 'Korea Tax & Finance Playbook',
    crumbLabel: '2027 Korea Net Salary Table',
    calcFile: 'salary-net-pay.html',
    navCalcLabel: 'Net Salary Calculator',
    kickerBadge: 'MASTER LOOKUP TABLE · 2027 RATES · 34 BRACKETS',
    kickerSub: '2027.01.01 NPS 5.0% (₩6.59M cap) · ₩200,000/mo tax-free meal · 12-month split',
    h1: '2027 South Korea Salary Net Pay Table (₩24M – ₩200M KRW)',
    leadHtml: `Pre-computed monthly net take-home pay across <strong>34 South Korea salary brackets (₩24M to ₩200M)</strong> using NTS simplified income tax withholding and official <strong>2027-01-01 4-insurances rates</strong> (National Pension <strong>5.0%</strong> capped at ₩6.59M/mo, NHIS <strong>3.595%</strong>, Long-Term Care <strong>13.90%</strong>, Employment Insurance <strong>0.9%</strong>). Click <strong>[Customize &rarr;]</strong> on any row to add dependents, compare 2026 rates, or check the <a href="expat-flat-tax-breakeven.html">19% Expat Flat Tax</a>.`,
    metrics: [
      { label: '₩50M KRW / yr Net Pay', val: `${fmtKrwEn(r50.netMo)}/mo`, sub: `Deductions ${fmtKrwEn(r50.totalDed)} (${r50.dedRate.toFixed(1)}%)` },
      { label: '₩70M KRW / yr Net Pay', val: `${fmtKrwEn(r70.netMo)}/mo`, sub: `Deductions ${fmtKrwEn(r70.totalDed)} (${r70.dedRate.toFixed(1)}%)` },
      { label: '₩100M KRW / yr Net Pay', val: `${fmtKrwEn(r100.netMo)}/mo`, sub: `NPS capped at ₩329,500/mo (${r100.dedRate.toFixed(1)}%)` },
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
      <p>Baseline: 12-month split (severance separate), ₩200,000/mo non-taxable meal allowance, 1 dependent (self), 0 children under 20, 2027 5.0% NPS employee rate (₩6.59M cap).</p>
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
        title: '2027 Employee 4-Insurances Rates & Statutory Caps',
        items: [
          '<strong>National Pension (NPS) 5.0% (10.0% total):</strong> Applied to taxable monthly pay between ₩410,000 and <strong>₩6,590,000</strong> (maximum employee contribution fixed at ₩329,500/mo above ~₩81.5M salary).',
          '<strong>NHIS 3.595% + Long-Term Care 13.90%:</strong> Combined health deduction equals ~4.095% of taxable monthly salary.',
          '<strong>Employment Insurance 0.9%:</strong> Standard employee unemployment insurance share (visa exemptions may apply depending on E-series/F-series status).',
        ],
      },
      {
        title: 'Key Adjustments for Expats & Founders in Korea',
        items: [
          '<strong>Optional 19% Expat Flat Tax (20.9% incl. local):</strong> High earners above ~₩130M–₩140M should test whether the flat tax beats progressive deductions in our <a href="expat-flat-tax-breakeven.html">Expat 19% Flat Tax Break-Even Calculator</a>.',
          '<strong>Severance-Included (1/13) Contracts:</strong> Dividing annual pay by 13 lowers monthly cash flow; test your offer in <a href="salary-net-pay.html?annual_salary=50000000&amp;sev_included=1&amp;compare=1#tool">13-split comparison mode</a>.',
          '<strong>Freelancers &amp; Solo Founders:</strong> Independent contractors face progressive income tax + 2027 8.19% regional NHIS—compare against incorporating in our <a href="table-sole-vs-corp.html">Korea Sole Prop vs. 1-Person Corp Table</a>.',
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
        q: 'Why does Korea National Pension stop increasing around ₩81.5M salary in 2027?',
        aText: 'Korea National Pension caps standard monthly income at ₩6,590,000 (Jul 2026–Jun 2027). Once monthly taxable pay exceeds ₩6.59M, the 2027 employee 5.0% pension deduction stays capped at ₩329,500 per month.',
        aHtml: 'Korea National Pension caps standard monthly income at <strong>₩6,590,000</strong> (Jul 2026–Jun 2027). Once monthly taxable pay exceeds ₩6.59M, the 2027 employee 5.0% pension deduction stays capped at <strong>₩329,500 per month</strong>.',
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
  let beProfit = 0;
  let pracProfit = 0;
  for (let p = 20000000; p <= 500000000; p += 2000000) {
    const t = evalCorp137(p, 60000000, 30, 3000000, 3000000, 0, 0);
    if (!beProfit && t.diff > 0) beProfit = p;
    if (!pracProfit && t.diff >= 5000000) {
      pracProfit = p;
      break;
    }
  }
  const rPrac = evalCorp137(pracProfit || 84e6, 60000000, 30, 3000000, 3000000, 0, 0);
  const r100 = rows.find((r) => r.profit === 100e6);
  const r150 = rows.find((r) => r.profit === 150e6);
  const r300 = rows.find((r) => r.profit === 300e6);
  const save150Pct = ((r150.absSave / r150.soleTotal) * 100).toFixed(1);
  const save300Pct = ((r300.absSave / r300.soleTotal) * 100).toFixed(1);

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
    title: '2027 개인사업자 vs 1인 법인 세금·건보료 손익분기 비교표 (순이익 3,000만~5억) · 하루도구',
    description: `연 순이익 3,000만~5억 원 전업 개인사업자·프리랜서(2027 지역건보 8.19% · 국민연금 10%)와 1인 법인(대표급여 6,000만 · 배당 30% · 추가 기장료 연 300만)의 종소세·법인세·건보료·유보금 24개 구간 비교표입니다. 연 500만+ 실질 전환 권장선은 ${fmtManKo(pracProfit)}(절세 ${fmtKrwKo(rPrac.absSave)}), 순이익 1.5억 원에서는 연 ${fmtKrwKo(r150.absSave)} 절세됩니다.`,
    datasetName: '2027 개인사업자·프리랜서 vs 1인 법인 세금·건보료·유보금 비교표 (24개 순이익 구간)',
    variables: ['연간 순이익', '개인사업자 총부담액', '1인 법인 총부담액', '연간 법인 전환 절세액', '대표 개인 실수령액', '법인 유보금'],
    hubFile: 'hub-finance-tax.html',
    hubLabel: '금융·절세 플레이북',
    crumbLabel: '개인사업자 vs 1인 법인 비교표',
    calcFile: 'sole-vs-corp-tax.html',
    navCalcLabel: '법인 전환 손익분기 계산기',
    kickerBadge: 'MASTER LOOKUP TABLE · 2027 RATES · 24 PROFIT TIERS',
    kickerSub: '전업 사업자(2027 지역건보 8.19%+연금 10%) vs 1인 법인(급여 6,000만·배당 30%·기장료 +300만)',
    h1: '2027 개인사업자 vs 1인 법인 세금·건보료 구간별 비교표 (순이익 3,000만 ~ 5억)',
    leadHtml: `연 순이익 <strong>3,000만 원부터 5억 원까지 24개 구간</strong>에서 개인사업자(종합소득세 6.6~49.5% + 2027 지역건보 8.19% 필요경비 반영 + 국민연금 10%)와 1인 법인(법인세 9.9%/20.9% + 대표이사 급여 6,000만 + 주주배당 30% + 노사 4대보험 합산 + 법인 추가 기장료 연 300만 원)의 연간 총부담을 공정 비교했습니다. <strong>단순 손익분기는 ${fmtManKo(beProfit)}, 연 500만 원+ 실질 전환 권장선은 ${fmtManKo(pracProfit)}</strong>입니다.`,
    metrics: [
      { label: '실질 법인 전환 권장선 (500만+)', val: `연 순이익 ${fmtManKo(pracProfit)}`, sub: `연 ${fmtKrwKo(rPrac.absSave)} 절세 (법인 총부담 ${rPrac.corpRate.toFixed(1)}%)` },
      { label: '연 순이익 1억 원 절세액', val: `연 ${fmtKrwKo(r100.absSave)}`, sub: `개인 ${fmtManKo(r100.soleTotal)} vs 법인 ${fmtManKo(r100.corpTotal)}` },
      { label: '연 순이익 1.5억 원 절세액', val: `연 ${fmtKrwKo(r150.absSave)}`, sub: `총부담 ${save150Pct}% 절감 · 유보금 ${fmtManKo(r150.corpRetained)}` },
      { label: '연 순이익 3억 원 절세액', val: `연 ${fmtKrwKo(r300.absSave)}`, sub: `총부담 ${save300Pct}% 절감 · 배당 2,000만 관리 필수` },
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
        title: '총부담 공정 비교 원칙 (2027 노사 4대보험 전액 + 추가 기장료)',
        items: [
          '<strong>법인 부담 4대보험 포함:</strong> 1인 법인 대표는 곧 주주이므로 회사가 부담하는 2027년 건보+장기요양(4.0947%)·국민연금(5.0%) 절반까지 모두 총부담에 합산했습니다.',
          '<strong>지역건보료 필요경비 반영:</strong> 개인사업자가 납부하는 2027년 지역건강보험료(8.19% · 건보 7.19%×장기요양 1.139)는 종합소득세 계산 시 필요경비로 공제되는 실제 세법 구조를 그대로 반영했습니다.',
          '<strong>직장인 겸업(부업)은 다릅니다:</strong> 이미 직장에서 건보·연금을 내는 부업자는 보수외소득 2,000만 초과분만 건보가 붙으므로 <a href="njob-side-hustle-nhis-tax.html">직장인 부업 보수외 건보료 계산기</a>나 <a href="sole-vs-corp-tax.html?sole_nhis_mode=1&amp;compare=1#tool">겸업 모드</a>에서 따로 검증하세요.',
        ],
      },
      {
        title: '배당 2,000만 원 절벽 & 법인 유보금 인출 전략',
        items: [
          '<strong>연 2,000만 원 배당 상한 관리:</strong> 표에서 순이익 1억 5,000만 원 이상에 배당 30%를 적용하면 배당금이 2,000만 원을 초과해 금융소득종합과세와 추가 건보료(8.19%)가 발생합니다. 배당 비율을 낮춰 연 2,000만 원 이하(15.4% 분리과세 종결)로 맞추면 절세 폭이 더 커집니다.',
          '<strong>법인 유보금 &amp; 가지급금 주의:</strong> 법인 통장에 남은 유보금은 개인 생활비로 바로 쓸 수 없으며, 향후 대표 급여·배당·임원 퇴직금·사업 재투자로 계획 인출해야 합니다.',
          '<strong>창업중소기업 세액감면(50~100%):</strong> 청년·비수도권 창업감면을 받고 있다면 전환 전 감면 승계 요건을 <a href="sole-vs-corp-tax.html?biz_tax_credit_pct=50&amp;compare=1#tool">50% 감면 시뮬레이션</a>과 함께 확인하세요.',
        ],
      },
    ],
    faqHeading: '개인사업자 vs 1인 법인 비교표 자주 묻는 질문',
    faqs: [
      {
        q: '프리랜서·개인사업자가 1인 법인으로 전환하면 실질적으로 이득이 나는 순이익은 얼마부터인가요?',
        aText: `법인 추가 기장료 연 300만 원을 반영했을 때 단순 세금·기장료 손익분기는 연 순이익 ${fmtManKo(beProfit)}이지만, 행정 부담과 유보금 제약을 감안해 연 500만 원 이상 실질 절세가 시작되는 권장 전환선은 연 순이익 ${fmtManKo(pracProfit)}(연 ${fmtKrwKo(rPrac.absSave)} 절세)입니다.`,
        aHtml: `법인 추가 기장료 연 300만 원을 반영했을 때 단순 손익분기는 ${fmtManKo(beProfit)}이지만, 법인 행정 부담과 자금 인출 제약을 감안해 연 500만 원 이상 실질 절세가 시작되는 전환 권장선은 <strong>연 순이익 ${fmtManKo(pracProfit)}(연 ${fmtKrwKo(rPrac.absSave)} 절세)</strong>입니다. 연 순이익 1.5억 원에서는 연간 <strong>${fmtKrwKo(r150.absSave)}</strong> 차이가 납니다.`,
      },
      {
        q: '연 순이익 1억 5,000만 원에서 개인사업자보다 1인 법인의 건보료가 얼마나 줄어드나요?',
        aText: `연 순이익 1.5억 원 전업 개인사업자는 순이익 전체에 2027년 8.19% 지역건보(연 ${fmtManKo(r150.soleNhis)})가 부과되지만, 1인 법인 대표 급여를 6,000만 원으로 설정하면 노사 합산 건보료가 연 약 491만 원으로 줄어 건보료만 연 730만 원 이상 절감됩니다.`,
        aHtml: `연 순이익 1.5억 원 전업 개인사업자는 순이익 전체에 2027년 8.19% 지역건보(연 ${fmtManKo(r150.soleNhis)})가 부과되지만, 1인 법인 대표 급여를 6,000만 원으로 설정하면 노사 합산 건보료가 연 약 491만 원(배당 초과분 제외 시)으로 줄어 건보료만 <strong>연 730만 원 이상</strong> 절감됩니다.`,
      },
      {
        q: '순이익이 2억 원을 넘어가면 법인세율이 오르는데 그래도 1인 법인이 유리한가요?',
        aText: `법인세 과세표준은 순이익에서 대표이사 급여·법인부담 4대보험·기장료를 뺀 금액 기준이므로, 연 순이익 2.5억 원에서도 대표 급여 6,000만 원을 제외하면 법인 과세표준이 2억 원 이하에 머물러 여전히 9.9% 저율 법인세가 적용됩니다.`,
        aHtml: `법인세 9.9% 한도(2억 원)는 순이익에서 대표 급여·법인부담 4대보험·기장료를 뺀 <strong>법인 과세표준</strong> 기준입니다. 따라서 연 순이익 2억 5,000만 원에서도 대표 급여를 6,000만 원 이상 설정하면 법인 과세표준이 2억 원 이하로 유지되어 9.9% 단일 저율 법인세가 적용됩니다.`,
      },
    ],
    footNoteHtml: `<strong>기준 검증 및 면책 안내 (${MODIFIED_DATE} 갱신):</strong> 국세청 2027 종합소득세(6.6~49.5%)·법인세(9.9%/20.9%)·건강보험+장기요양(8.19% · 7.19%×1.139)·국민연금 10%(상한 월 659만 원) 기준으로 계산되었습니다. 실제 법인 전환 시 성실신고확인대상 여부, 지역건보 재산점수, 포괄양수도 취득세 감면 등은 세무사와 함께 최종 검토하세요.`,
    crossLinks: [
      { href: 'sole-vs-corp-tax.html', label: '개인사업자 vs 1인 법인 맞춤 계산기' },
      { href: 'njob-side-hustle-nhis-tax.html', label: '직장인 부업·N잡 보수외 건보료·5월 세금' },
      { href: 'freelance-tax-reserve.html', label: '프리랜서 2.2%·3.3% 5월 종소세 예비비' },
      { href: 'table-salary-net-pay.html', label: '2027 연봉 실수령액표' },
      { href: 'hub-finance-tax.html', label: '금융·절세 플레이북 전체 보기' },
    ],
  });

  const enHtml = renderLookupPage({
    lang: 'en',
    slug: 'table-sole-vs-corp',
    bodyClass: 'hub-fin',
    themeColor: '#15654e',
    title: '2027 Korea Sole Proprietorship vs. 1-Person Corporation Tax Table (₩30M–₩500M) | Haru Tools',
    description: `24-tier Korea business tax & NHIS lookup table comparing Sole Proprietorship (6.6–49.5% progressive + 2027 8.19% regional NHIS + 10% NPS) vs. 1-Person Corporation (9.9% corp tax + ₩60M CEO salary + 30% dividend + ₩3M CPA fee). Practical ₩5M+ savings starts at ${fmtMkrwEn(pracProfit)} (${fmtKrwEn(rPrac.absSave)} saved); ₩150M saves ${fmtKrwEn(r150.absSave)}/yr.`,
    datasetName: '2027 South Korea Sole Proprietorship vs. 1-Person Corporation Tax & NHIS Table (24 Tiers)',
    variables: ['Annual Net Profit KRW', 'Sole Proprietor Total Burden', '1-Person Corp Total Burden', 'Annual Tax & NHIS Savings', 'CEO Net Cash Take-Home', 'Corporate Retained Earnings'],
    hubFile: 'hub-korea-tax-finance.html',
    hubLabel: 'Korea Tax & Finance Playbook',
    crumbLabel: 'Sole Prop vs. 1-Person Corp Table',
    calcFile: 'sole-vs-corp-tax.html',
    navCalcLabel: 'Sole vs. Corp Calculator',
    kickerBadge: 'MASTER LOOKUP TABLE · 2027 RATES · 24 PROFIT TIERS',
    kickerSub: 'Full-time Sole Prop (2027 8.19% NHIS + 10% NPS) vs. 1-Person Corp (₩60M CEO pay · 30% dividend · +₩3M CPA)',
    h1: '2027 Korea Sole Proprietorship vs. 1-Person Corporation Tax Table (₩30M – ₩500M)',
    leadHtml: `Compare total annual tax, social insurance, take-home cash, and corporate retained earnings across <strong>24 profit tiers from ₩30M to ₩500M KRW</strong> using 2027 statutory rates (8.19% NHIS+LTC &amp; 10% NPS capped at ₩6.59M/mo). Practical incorporation (<strong>₩5M+/yr net savings</strong>) begins at <strong>${fmtMkrwEn(pracProfit)} annual net profit</strong>.`,
    metrics: [
      { label: 'Practical Incorporation (₩5M+)', val: `${fmtMkrwEn(pracProfit)} / yr Profit`, sub: `Saves ${fmtKrwEn(rPrac.absSave)}/yr (Corp rate ${rPrac.corpRate.toFixed(1)}%)` },
      { label: 'At ₩100M Net Profit', val: `Saves ${fmtKrwEn(r100.absSave)}`, sub: `Sole ${fmtMkrwEn(r100.soleTotal)} vs. Corp ${fmtMkrwEn(r100.corpTotal)}` },
      { label: 'At ₩150M Net Profit', val: `Saves ${fmtKrwEn(r150.absSave)}`, sub: `${save150Pct}% lower total burden · Retained ${fmtMkrwEn(r150.corpRetained)}` },
      { label: 'At ₩300M Net Profit', val: `Saves ${fmtKrwEn(r300.absSave)}`, sub: `${save300Pct}% lower total burden · Watch ₩20M dividend cliff` },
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
        title: 'Fair All-In Comparison Methodology (2027 Rates)',
        items: [
          '<strong>Both Employer + Employee Social Insurance Included:</strong> Because a solo founder owns 100% of the corporation, both corporate and employee halves of 2027 NHIS+LTC (8.19% combined) and NPS (10% combined) are counted.',
          '<strong>Deductible Regional NHIS for Sole Props:</strong> Sole-proprietor regional NHIS is deducted as a business expense before computing progressive income tax, matching Korean tax law.',
          '<strong>Salaried Side-Hustlers:</strong> If you already pay workplace NHIS/NPS at a day job, check <a href="njob-side-hustle-nhis-tax.html">Side-Hustle Extra NHIS &amp; May Tax</a> or <a href="sole-vs-corp-tax.html?sole_nhis_mode=1&amp;compare=1#tool">Side-Hustle Mode</a> where extra NHIS only hits business profit above ₩20M.',
        ],
      },
      {
        title: 'Managing the ₩20M Dividend Cliff & Retained Cash',
        items: [
          '<strong>Keep Annual Dividends ≤ ₩20M:</strong> Dividends up to ₩20M finalize at 15.4% with zero extra NHIS. Above ₩20M, excess dividends stack onto progressive income tax and trigger an extra 8.19% NHIS charge.',
          '<strong>Retained Earnings Are Corporate Cash:</strong> Profits kept in the corporate bank account cannot be spent personally without creating shareholder loan (가지급금) tax penalties; plan structured withdrawals via salary, dividends, or severance.',
        ],
      },
    ],
    faqHeading: 'Korea Sole Prop vs. 1-Person Corporation FAQ',
    faqs: [
      {
        q: 'At what annual profit does incorporating a 1-person company in Korea actually pay off?',
        aText: `Even after adding ₩3M/yr in extra corporate CPA fees, tax/fee parity occurs at ${fmtMkrwEn(beProfit)}, while meaningful ₩5M+/yr net savings begins at ${fmtMkrwEn(pracProfit)} annual net profit (${fmtKrwEn(rPrac.absSave)} saved). At ₩150M net profit, a 1-person corporation saves ${fmtKrwEn(r150.absSave)}/yr (${save150Pct}%).`,
        aHtml: `Even after ₩3M/yr in extra corporate CPA fees, paper parity occurs at ${fmtMkrwEn(beProfit)}, while practical <strong>₩5M+/yr savings begins at ${fmtMkrwEn(pracProfit)} net profit (${fmtKrwEn(rPrac.absSave)} saved)</strong>. At ₩150M net profit, a 1-person corporation cuts total tax + NHIS burden by <strong>${fmtKrwEn(r150.absSave)}/yr (${save150Pct}%)</strong>.`,
      },
      {
        q: 'Why does a Korean 1-person corporation save so much on NHIS health insurance?',
        aText: 'Full-time sole proprietors pay 2027 8.19% regional NHIS+LTC on their entire business profit, whereas a 1-person corporation pays NHIS only on the CEO’s set salary (plus dividends exceeding ₩20M), leaving corporate retained earnings exempt from NHIS.',
        aHtml: 'Full-time sole proprietors pay 2027 8.19% regional NHIS+LTC on their entire business profit, whereas a 1-person corporation pays NHIS only on the CEO’s set salary (plus dividends exceeding ₩20M), leaving corporate retained earnings exempt from NHIS.',
      },
      {
        q: 'Does the 9.9% corporate tax bracket apply above ₩200M annual profit?',
        aText: 'Yes, up to roughly ₩268M profit, because corporate taxable income is measured after deducting CEO salary, corporate 4-insurances, and CPA fees—keeping taxable corporate income under the ₩200M 9.9% threshold.',
        aHtml: 'Yes, up to roughly ₩268M profit when paying a ₩60M CEO salary, because Korea’s 9.9% corporate tax bracket applies to <strong>post-salary taxable corporate income up to ₩200M</strong>.',
      },
    ],
    footNoteHtml: `<strong>Verification &amp; Disclaimer (Updated ${MODIFIED_DATE}):</strong> Modeled on 2027 NTS progressive income tax (6.6–49.5%), corporate tax (9.9% ≤₩200M / 20.9% >₩200M), combined NHIS+LTC (8.19%: 7.19%×1.139), and NPS 10% (cap ₩6.59M/mo). Consult a licensed Korean tax accountant (세무사) for property-score NHIS and asset-transfer structuring.`,
    crossLinks: [
      { href: 'sole-vs-corp-tax.html', label: 'Interactive Sole Prop vs. 1-Person Corp Calculator' },
      { href: 'njob-side-hustle-nhis-tax.html', label: 'Korea Side-Hustle Extra NHIS & May Tax' },
      { href: 'table-salary-net-pay.html', label: '2027 Korea Net Salary Table' },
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
 * 7. BUILD DATASET #5: 2026–2027 GIFT TAX & MARRIAGE 300M MASTER TABLE (KO + EN)
 * ============================================================================ */

function buildGiftTaxTables() {
  const amounts = [
    50e6, 70e6, 80e6, 100e6, 120e6, 150e6, 180e6, 200e6, 250e6, 300e6, 350e6, 400e6, 450e6, 500e6, 600e6, 700e6,
    800e6, 900e6, 1000e6, 1200e6, 1500e6, 2000e6, 2500e6, 3000e6,
  ];
  const rows = amounts.map((amt) => ({
    amt,
    adult: evalGiftMode126(amt, 0, 0, 0, 0, 1),
    minor: evalGiftMode126(amt, 0, 1, 0, 0, 1),
    marriage: evalGiftMode126(amt, 0, 0, 1, 0, 1),
    couple: evalGiftMode126(amt, 0, 0, 2, 0, 1),
    spouse: evalGiftMode126(amt, 0, 2, 0, 0, 1),
  }));
  const r200 = rows.find((r) => r.amt === 200e6);
  const r300 = rows.find((r) => r.amt === 300e6);
  const r500 = rows.find((r) => r.amt === 500e6);
  const r1000 = rows.find((r) => r.amt === 1000e6);

  const koTrs = rows
    .map((r) => {
      const qs = `gift_amount=${r.amt}&prior_gift_10yr=0&donor_relation=0&marriage_birth_ded=1&gen_skip=0&timely_filing=1&compare=1#tool`;
      const mSave = r.adult.finalTax - r.marriage.finalTax;
      const cSave = r.adult.finalTax - r.couple.finalTax;
      return `<tr>
<td><strong>${fmtManKo(r.amt)}</strong></td>
<td>${fmtKrwKo(r.adult.finalTax)} <span class="bench-num">${r.adult.effRate.toFixed(1)}%</span></td>
<td>${fmtKrwKo(r.minor.finalTax)}</td>
<td><strong style="color:var(--tone)">${fmtKrwKo(r.marriage.finalTax)}</strong>${mSave > 0 ? `<br><small class="tool-sub">-${fmtManKo(mSave)} 절세</small>` : ''}</td>
<td><strong style="color:#14684f">${fmtKrwKo(r.couple.finalTax)}</strong>${cSave > 0 ? `<br><small class="tool-sub">-${fmtManKo(cSave)} 절세</small>` : ''}</td>
<td>${fmtKrwKo(r.spouse.finalTax)}</td>
<td><a class="dl-chip" href="gift-tax-marriage.html?${qs}">맞춤 계산 &rarr;</a></td>
</tr>`;
    })
    .join('\n');

  const enTrs = rows
    .map((r) => {
      const qs = `gift_amount=${r.amt}&prior_gift_10yr=0&donor_relation=0&marriage_birth_ded=1&gen_skip=0&timely_filing=1&compare=1#tool`;
      const mSave = r.adult.finalTax - r.marriage.finalTax;
      const cSave = r.adult.finalTax - r.couple.finalTax;
      return `<tr>
<td><strong>${fmtMkrwEn(r.amt)}</strong></td>
<td>${fmtKrwEn(r.adult.finalTax)} <span class="bench-num">${r.adult.effRate.toFixed(1)}%</span></td>
<td>${fmtKrwEn(r.minor.finalTax)}</td>
<td><strong style="color:var(--tone)">${fmtKrwEn(r.marriage.finalTax)}</strong>${mSave > 0 ? `<br><small class="tool-sub">Saves ${fmtMkrwEn(mSave)}</small>` : ''}</td>
<td><strong style="color:#14684f">${fmtKrwEn(r.couple.finalTax)}</strong>${cSave > 0 ? `<br><small class="tool-sub">Saves ${fmtMkrwEn(cSave)}</small>` : ''}</td>
<td>${fmtKrwEn(r.spouse.finalTax)}</td>
<td><a class="dl-chip" href="gift-tax-marriage.html?${qs}">Customize &rarr;</a></td>
</tr>`;
    })
    .join('\n');

  const koHtml = renderLookupPage({
    lang: 'ko',
    slug: 'table-gift-tax',
    bodyClass: 'hub-fin',
    themeColor: '#14684f',
    title: '2026·2027 증여세 조견표 · 혼인·출산 3억 공제 세액표 (5,000만~30억 · 3% 신고공제 반영) · 하루도구',
    description: `2026·2027 상속세 및 증여세법 기준 증여금액 5,000만~30억 원 24개 구간 증여세 마스터 조견표입니다. 성년 자녀(5천만)·미성년(2천만)·혼인/출산 1인 1.5억·양가 분산 3억 무세금·배우자 6억 공제 및 3% 자진신고 세액공제를 모두 반영했습니다. 2억 혼인 증여 ${fmtKrwKo(r200.marriage.finalTax)}, 양가 3억 ${fmtKrwKo(r300.couple.finalTax)}.`,
    datasetName: '2026·2027 대한민국 증여세 · 혼인·출산 3억 공제 마스터 조견표 (24개 구간)',
    variables: ['증여금액', '성년 자녀 일반 증여세', '미성년 자녀 증여세', '본인 혼인·출산 1.5억 공제 증여세', '양가 분산 3억 공제 증여세', '배우자 6억 공제 증여세'],
    hubFile: 'hub-finance-tax.html',
    hubLabel: '금융·절세 플레이북',
    crumbLabel: '2026·2027 증여세 조견표',
    calcFile: 'gift-tax-marriage.html',
    navCalcLabel: '증여세·혼인 3억 계산기',
    kickerBadge: 'MASTER LOOKUP TABLE · 24 GIFT TIERS',
    kickerSub: '10년 사전증여 0원 · 3개월 자진신고 3% 세액공제 반영 · 세대생략 할증(30%/40%) 별도',
    h1: '2026·2027 증여세 조견표 · 혼인·출산 3억 공제 세액표 (5,000만 원 ~ 30억 원)',
    leadHtml: `증여금액 <strong>5,000만 원부터 30억 원까지 24개 구간</strong>에서 <strong>성년 자녀 일반(5,000만)</strong>, <strong>미성년 자녀(2,000만)</strong>, <strong>혼인·출산 추가공제(1인 1.5억)</strong>, <strong>신랑·신부 양가 분산(최대 3억 무세금)</strong>, <strong>배우자(6억)</strong> 증여 시 3개월 기한 내 자진신고 3% 세액공제까지 반영한 최종 납부 증여세를 한눈에 비교합니다.`,
    metrics: [
      { label: '2억 증여 · 혼인 1.5억 공제', val: fmtKrwKo(r200.marriage.finalTax), sub: `일반(${fmtKrwKo(r200.adult.finalTax)}) 대비 1,455만 원 절세` },
      { label: '3억 증여 · 양가 3억 분산', val: fmtKrwKo(r300.couple.finalTax), sub: `일반(${fmtKrwKo(r300.adult.finalTax)}) 대비 3,880만 원 전액 절세` },
      { label: '5억 증여 · 성년 vs 양가 3억', val: `${fmtManKo(r500.adult.finalTax)} → ${fmtManKo(r500.couple.finalTax)}`, sub: '양가 각 2.5억 분산 시 5,820만 원 절세' },
      { label: '배우자 10억 증여 (6억 공제)', val: fmtKrwKo(r1000.spouse.finalTax), sub: '6억 이하 0원 · 3% 신고세액공제 반영' },
    ],
    jumps: [
      { href: '#matrix', label: '1. 5,000만~30억 증여세 전체 조견표 (24구간)' },
      { href: 'gift-tax-marriage.html', label: '2. 10년 사전증여·세대생략 할증 맞춤 계산기' },
      { href: '#thresholds', label: '3. 혼인·출산 3억 공제 & 차용증 2.17억 기준' },
      { href: '#faq', label: '4. 증여세·혼인 공제 자주 묻는 질문' },
    ],
    sectionsHtml: `<section class="hub-section" id="matrix" aria-labelledby="sec-matrix">
    <div class="sec-head">
      <span class="sec-eyebrow">2026–2027 Verified Gift Tax Matrix</span>
      <h2 id="sec-matrix">증여금액 구간별 최종 납부 증여세 마스터 조견표 (3% 신고세액공제 반영)</h2>
      <p>기준: 최근 10년 동일인 사전증여 0원 · 일반 증여(세대생략 없음) · 증여월 말일부터 3개월 이내 자진신고 3% 세액공제 적용.</p>
    </div>
    <div class="tbl-filter">
      <input id="tblSearch" type="search" placeholder="증여금액 검색 (예: 1억, 2억, 3억, 5억, 10억)..." aria-label="증여금액 구간 검색" autocomplete="off">
      <span id="tblCount" class="tf-cnt">24 / 24개 구간 표시 중</span>
    </div>
    <div class="hub-table-wrap">
      <table class="hub-table lookup-tbl">
        <caption>2026·2027 증여세 · 혼인·출산 3억 공제 24개 구간 조견표<span>각 행 클릭 시 10년 사전증여 합산 · 조부모 세대생략 30%/40% 할증 즉시 계산</span></caption>
        <thead>
          <tr><th>증여금액</th><th>성년 자녀 (5천 공제)</th><th>미성년 자녀 (2천 공제)</th><th>혼인·출산 1인 (1.5억)</th><th>양가 분산 (3억 공제)</th><th>배우자 (6억 공제)</th><th>맞춤 시뮬레이션</th></tr>
        </thead>
        <tbody>
${koTrs}
        </tbody>
      </table>
    </div>
  </section>`,
    rulesHeading: '혼인·출산 3억 공제 및 세대생략·차용증 핵심 세법 기준',
    rules: [
      {
        title: '혼인·출산 추가공제 1억(양가 3억) 필수 요건 3가지',
        items: [
          '<strong>기간 요건:</strong> 혼인신고일 전후 2년(총 4년) 또는 자녀 출생·입양일로부터 2년 이내에 직계존속(부모·조부모)으로부터 증여받아야 합니다(혼인+출산 평생 통합 1억 한도).',
          '<strong>양가 3억 분산 원칙:</strong> 시부모→며느리·장인→사위는 기타친족(공제 1,000만 원)이므로 반드시 신랑은 신랑 부모에게, 신부는 신부 부모에게 각 1.5억 원씩 직접 이체해야 3억 전액 비과세됩니다.',
          '<strong>세액 0원도 3개월 내 자진신고 권장:</strong> 아파트 취득 시 자금조달계획서 소명을 위해 세액이 0원이라도 홈택스 증여세 신고서를 접수해 두는 것이 안전합니다.',
        ],
      },
      {
        title: '세대생략 할증(30%·40%) & 부모·자녀 차용증 무이자 한도',
        items: [
          '<strong>조부모→손자녀 세대생략 할증:</strong> 부모 세대를 건너뛰어 증여하면 산출세액에 30%(미성년 손자녀 20억 초과 시 40%)가 할증됩니다. <a href="gift-tax-marriage.html?gift_amount=300000000&amp;donor_relation=0&amp;marriage_birth_ded=0&amp;gen_skip=1&amp;compare=1#tool">3억 세대생략 시뮬레이션</a>에서 확인하세요.',
          '<strong>부모·자녀 차용증 한도:</strong> 상증세법 적정이자율 4.6% 기준 연간 이자차액 1,000만 원 미만(원금 약 <strong>2억 1,739만 원</strong> 이하)은 무이자 차용 시에도 증여이익 과세 제외되나 실제 원금 상환 입증이 필수입니다.',
          '<strong>주택 취득세와 연계:</strong> 증여 자금으로 신혼집을 매수할 때는 <a href="table-home-acquisition-tax.html">주택 취득세·생애최초 감면 조견표</a>로 잔금일 세금을 함께 점검하세요.',
        ],
      },
    ],
    faqHeading: '2026·2027 증여세 조견표 자주 묻는 질문',
    faqs: [
      {
        q: '부모가 성년 자녀에게 2억 원 또는 3억 원을 증여하면 증여세가 얼마나 나오나요?',
        aText: `3% 자진신고 공제 기준 성년 자녀 일반 증여(5천만 공제)는 2억 원 시 ${fmtKrwKo(r200.adult.finalTax)}, 3억 원 시 ${fmtKrwKo(r300.adult.finalTax)}입니다. 반면 혼인·출산 추가공제(1인 1.5억)를 적용하면 2억 원 시 ${fmtKrwKo(r200.marriage.finalTax)}, 신랑·신부 양가 분산(3억 공제) 시 3억 원까지 증여세가 0원입니다.`,
        aHtml: `3% 자진신고 공제 기준 성년 자녀 일반 증여(5천만 공제)는 2억 원 시 <strong>${fmtKrwKo(r200.adult.finalTax)}</strong>, 3억 원 시 <strong>${fmtKrwKo(r300.adult.finalTax)}</strong>입니다. 반면 혼인·출산 공제 적용 시 2억 원은 <strong>${fmtKrwKo(r200.marriage.finalTax)}</strong>, 양가 분산 시 <strong>3억 원까지 0원</strong>입니다.`,
      },
      {
        q: '부모님 두 분(아버지·어머니)에게 각각 5,000만 원씩 총 1억 원을 받으면 모두 비과세인가요?',
        aText: '아닙니다. 세법상 직계존속(아버지·어머니·조부모 모두 포함)은 동일 그룹으로 합산되어 10년간 성년 자녀 1인당 기본공제 5,000만 원이 1회만 적용됩니다.',
        aHtml: '아닙니다. 직계존속(부·모·조부모 전체)은 동일 그룹으로 합산되므로 10년간 기본공제는 성년 자녀 1인당 <strong>총 5,000만 원(혼인·출산 시 1.5억 원)</strong>이 한도입니다.',
      },
      {
        q: '증여세 3% 신고세액공제 기한을 놓치면 어떤 불이익이 있나요?',
        aText: '증여월 말일부터 3개월을 넘기면 3% 신고세액공제가 사라질 뿐 아니라 일반 무신고가산세 20%(부정 40%)와 연 약 8%대 납부지연가산세가 추가로 부과됩니다.',
        aHtml: '증여월 말일부터 3개월을 넘기면 3% 세액공제가 사라지고 <strong>무신고가산세 20%(부정 40%)</strong>와 납부지연가산세가 부과됩니다.',
      },
    ],
    footNoteHtml: `<strong>기준 검증 및 면책 안내 (${MODIFIED_DATE} 갱신):</strong> 상속세 및 증여세법 제53조(10년 공제), 제53조의2(혼인·출산 1억 추가공제), 제56조(10~50% 5단계 누진세율), 제69조(3% 신고세액공제) 기준입니다. 부동산 부담부증여나 비상장주식 평가는 세무사 검토가 필요합니다.`,
    crossLinks: [
      { href: 'gift-tax-marriage.html', label: '증여세·혼인 3억 공제 맞춤 계산기' },
      { href: 'table-home-acquisition-tax.html', label: '주택 취득세·복비 조견표 (25구간)' },
      { href: 'mortgage-dsr-schedule.html', label: '주담대·스트레스 DSR 40% 계산기' },
      { href: 'hub-finance-tax.html', label: '금융·절세 플레이북 전체 보기' },
    ],
  });

  const enHtml = renderLookupPage({
    lang: 'en',
    slug: 'table-gift-tax',
    bodyClass: 'hub-fin',
    themeColor: '#14684f',
    title: '2026–2027 South Korea Gift Tax & Marriage ₩300M Deduction Table (₩50M–₩3B) | Haru Tools',
    description: `Complete 24-tier South Korea gift tax lookup table (₩50M to ₩3B KRW) with 3% timely self-filing credit across Adult Child (₩50M), Minor Child (₩20M), Marriage/Childbirth 1-Side (₩150M), Dual-Parent Couple Split (₩300M tax-free), and Spouse (₩600M). ₩200M marriage gift owes ${fmtKrwEn(r200.marriage.finalTax)}; ₩300M dual-parent split owes ₩0.`,
    datasetName: '2026–2027 South Korea Gift Tax & Marriage/Childbirth ₩300M Exemption Lookup Table (24 Tiers)',
    variables: ['Gift Amount KRW', 'Adult Child Standard Gift Tax', 'Minor Child Gift Tax', 'Marriage/Birth ₩150M Gift Tax', 'Couple Split ₩300M Gift Tax', 'Spouse ₩600M Gift Tax'],
    hubFile: 'hub-korea-tax-finance.html',
    hubLabel: 'Korea Tax & Finance Playbook',
    crumbLabel: 'Korea Gift Tax Table',
    calcFile: 'gift-tax-marriage.html',
    navCalcLabel: 'Gift Tax Calculator',
    kickerBadge: 'MASTER LOOKUP TABLE · 24 GIFT TIERS',
    kickerSub: '₩0 prior 10-yr gifts · 3% timely filing credit applied · Generation-skipping (+30%/40%) separate',
    h1: '2026–2027 South Korea Gift Tax &amp; Marriage ₩300M Exemption Table (₩50M – ₩3B)',
    leadHtml: `Exact South Korean progressive gift tax (10%–50% brackets minus the <strong>3% timely filing credit</strong>) across <strong>24 gift tiers from ₩50M to ₩3B KRW</strong>. Compare <strong>Adult Child (₩50M)</strong>, <strong>Minor Child (₩20M)</strong>, <strong>Marriage/Childbirth Relief (₩150M per spouse)</strong>, <strong>Dual-Parent Couple Split (₩300M tax-free)</strong>, and <strong>Spouse (₩600M)</strong> exemptions side by side.`,
    metrics: [
      { label: '₩200M Gift (Marriage ₩150M)', val: fmtKrwEn(r200.marriage.finalTax), sub: `Saves ₩14.55M vs. standard (${fmtKrwEn(r200.adult.finalTax)})` },
      { label: '₩300M Gift (Couple ₩300M)', val: fmtKrwEn(r300.couple.finalTax), sub: `Saves ₩38.80M vs. standard (${fmtKrwEn(r300.adult.finalTax)})` },
      { label: '₩500M Gift (Adult vs. Couple)', val: `${fmtMkrwEn(r500.adult.finalTax)} → ${fmtMkrwEn(r500.couple.finalTax)}`, sub: 'Splitting ₩250M each saves ₩58.2M' },
      { label: '₩1B Spouse Gift (₩600M Cap)', val: fmtKrwEn(r1000.spouse.finalTax), sub: '₩0 up to ₩600M · 3% credit included' },
    ],
    jumps: [
      { href: '#matrix', label: '1. Full 24-Row Korea Gift Tax Table' },
      { href: 'gift-tax-marriage.html', label: '2. Open Interactive Gift Tax Calculator' },
      { href: '#thresholds', label: '3. Marriage ₩300M & Family Loan Rules' },
      { href: '#faq', label: '4. Korea Gift Tax FAQ' },
    ],
    sectionsHtml: `<section class="hub-section" id="matrix" aria-labelledby="sec-matrix">
    <div class="sec-head">
      <span class="sec-eyebrow">2026–2027 Verified Korea Gift Tax Matrix</span>
      <h2 id="sec-matrix">Net Payable Gift Tax by Relationship &amp; Marriage Relief (3% Filing Credit Applied)</h2>
      <p>Baseline: ₩0 prior 10-year gifts from the same donor group, no generation-skipping surcharge, filed within 3 months of month-end (3% credit).</p>
    </div>
    <div class="tbl-filter">
      <input id="tblSearch" type="search" placeholder="Filter gift amount (e.g. 150M, 200M, 300M, 500M, 1B)..." aria-label="Filter gift amount" autocomplete="off">
      <span id="tblCount" class="tf-cnt">24 / 24 rows shown</span>
    </div>
    <div class="hub-table-wrap">
      <table class="hub-table lookup-tbl">
        <caption>2026–2027 Korea Gift Tax Master Table (₩50M–₩3B)<span>Click Customize on any tier to add 10-year prior gifts or 30%/40% generation-skipping surcharges</span></caption>
        <thead>
          <tr><th>Gift Amount</th><th>Adult Child (₩50M)</th><th>Minor Child (₩20M)</th><th>Marriage 1-Side (₩150M)</th><th>Couple Split (₩300M)</th><th>Spouse (₩600M)</th><th>Live Scenario</th></tr>
        </thead>
        <tbody>
${enTrs}
        </tbody>
      </table>
    </div>
  </section>`,
    rulesHeading: 'Korea Marriage ₩300M Relief & Family Loan Key Rules',
    rules: [
      {
        title: 'How the ₩300M Marriage / Childbirth Exemption Works',
        items: [
          '<strong>Eligibility Window:</strong> Transfers from lineal ascendants (parents/grandparents) within ±2 years of marriage registration or within 2 years after childbirth/adoption qualify for a <strong>₩100M lifetime add-on</strong> on top of the ₩50M 10-year adult exemption.',
          '<strong>Keep Transfers Lineal:</strong> Each spouse must receive up to ₩150M directly from their own parents—in-laws fall under the ₩10M other-relative cap.',
          '<strong>File Even at ₩0 Tax:</strong> Filing within 3 months via Hometax establishes official funding-source proof for Korean home purchases.',
        ],
      },
      {
        title: 'Generation-Skipping Surcharge & ₩217M Interest-Free Loan Cap',
        items: [
          '<strong>Grandparent → Grandchild (+30% / +40%):</strong> Skipping a generation adds a 30% tax surcharge (40% for minor grandchildren receiving over ₩2B)—model it in our <a href="gift-tax-marriage.html?gift_amount=300000000&amp;donor_relation=0&amp;marriage_birth_ded=0&amp;gen_skip=1&amp;compare=1#tool">Generation-Skipping Scenario</a>.',
          '<strong>Parent-Child Loan Safe Harbor:</strong> At Korea’s 4.6% statutory interest benchmark, an interest-free family loan up to ~<strong>₩217.39M</strong> stays under the ₩10M/yr deemed-gift threshold when backed by a formal contract and documented principal repayments.',
        ],
      },
    ],
    faqHeading: 'South Korea Gift Tax Table FAQ',
    faqs: [
      {
        q: 'How much Korean gift tax applies to a ₩200M or ₩300M gift from parents?',
        aText: `With the 3% timely filing credit, a standard adult-child gift owes ${fmtKrwEn(r200.adult.finalTax)} on ₩200M and ${fmtKrwEn(r300.adult.finalTax)} on ₩300M. With the ₩150M marriage/childbirth exemption, ₩200M drops to ${fmtKrwEn(r200.marriage.finalTax)}, and a dual-parent couple split (₩150M each) makes ₩300M completely tax-free (₩0).`,
        aHtml: `With the 3% timely filing credit, a standard adult-child gift owes <strong>${fmtKrwEn(r200.adult.finalTax)}</strong> on ₩200M and <strong>${fmtKrwEn(r300.adult.finalTax)}</strong> on ₩300M. With marriage/childbirth relief, ₩200M drops to <strong>${fmtKrwEn(r200.marriage.finalTax)}</strong>, and splitting ₩150M per spouse makes <strong>₩300M completely ₩0 tax</strong>.`,
      },
      {
        q: 'Do both parents each get a separate ₩50M exemption for the same child?',
        aText: 'No. Under Korean gift tax law, all lineal ascendants (mother, father, and grandparents combined) share a single ₩50M 10-year base exemption per adult recipient.',
        aHtml: 'No. All lineal ascendants (father, mother, and grandparents) share one combined <strong>₩50M 10-year base exemption</strong> (or ₩150M with marriage/childbirth relief) per adult child.',
      },
      {
        q: 'What happens if you miss the 3-month Korean gift tax filing deadline?',
        aText: 'Missing the 3-month deadline (from the end of the gift month) forfeits the 3% self-filing credit and triggers a 20% non-filing penalty (40% for fraud) plus daily late-payment interest.',
        aHtml: 'Missing the 3-month deadline forfeits the 3% credit and triggers a <strong>20% non-filing penalty</strong> plus daily late-payment interest.',
      },
    ],
    footNoteHtml: `<strong>Verification &amp; Disclaimer (Updated ${MODIFIED_DATE}):</strong> Reflects Korea Inheritance and Gift Tax Act Articles 53, 53-2 (Marriage/Childbirth relief), 56 (10%–50% brackets), and 69 (3% timely filing credit). Cross-border residency rules apply differently to non-resident recipients.`,
    crossLinks: [
      { href: 'gift-tax-marriage.html', label: 'Interactive Korea Gift Tax Calculator' },
      { href: 'table-home-acquisition-tax.html', label: 'Korea Home Acquisition Tax Table' },
      { href: 'mortgage-dsr-schedule.html', label: 'Korea Mortgage & Stress DSR 40% Calculator' },
      { href: 'hub-korea-tax-finance.html', label: 'Korea Tax & Finance Playbook' },
    ],
  });

  return [
    { path: path.join(ROOT, 'table-gift-tax.html'), html: koHtml },
    { path: path.join(ROOT, 'en/table-gift-tax.html'), html: enHtml },
  ];
}

/* ============================================================================
 * 8. BUILD DATASET #6: 2026–2027 DEPOSIT INTEREST & ISA TAX TABLE (KO + EN)
 * ============================================================================ */

function buildDepositInterestTables() {
  const principals = [
    10e6, 15e6, 20e6, 25e6, 30e6, 40e6, 50e6, 60e6, 70e6, 80e6, 90e6, 95e6, 97e6, 100e6, 120e6, 150e6, 180e6, 200e6,
    250e6, 300e6, 350e6, 400e6, 450e6, 500e6,
  ];
  const rows = principals.map((p) => ({
    p,
    r30: calcDeposit1Yr(p, 3.0),
    r35: calcDeposit1Yr(p, 3.5),
    r40: calcDeposit1Yr(p, 4.0),
  }));
  const r30m = rows.find((r) => r.p === 30e6);
  const r50m = rows.find((r) => r.p === 50e6);
  const r100m = rows.find((r) => r.p === 100e6);
  const r300m = rows.find((r) => r.p === 300e6);

  const koTrs = rows
    .map((r) => {
      const qs = `monthly=${Math.round(r.p / 12)}&months=12&dep_rate=3.5&dep_bonus=0&sav_rate=4.5&sav_bonus=0&wait_rate=2&tax_rate=15.4&compare=1#tool`;
      const capTag =
        r.p >= 100e6
          ? `<br><small class="tool-sub" style="color:#9e3322;font-weight:700">⚠ 원리금 1억 보호한도 초과 (분산 권장)</small>`
          : r.p === 95e6 || r.p === 97e6
            ? `<br><small class="tool-sub" style="color:#15654e">✓ 1억 예금보호 안전 원금 구간</small>`
            : r.p === 30e6
              ? `<br><small class="tool-sub" style="color:#15654e">✓ 상호금융 1.4% 세금우대 최대 한도</small>`
              : '';
      const mutNote = r.p > 30e6 ? `<br><small class="tool-sub">3천만 1.4% + 초과 15.4%</small>` : `<br><small class="tool-sub">전액 1.4% 농특세만</small>`;
      const isaNote = r.r35.gross <= 2000000 ? `<br><small class="tool-sub">200만 비과세 (세금 0원)</small>` : `<br><small class="tool-sub">200만 비과세 + 초과 9.9%</small>`;
      return `<tr>
<td><strong>${fmtManKo(r.p)}</strong>${capTag}</td>
<td>${fmtKrwKo(r.r30.stdNet)}</td>
<td><strong style="color:var(--tone)">${fmtKrwKo(r.r35.stdNet)}</strong><br><small class="tool-sub">월 환산 ${fmtKrwKo(r.r35.stdNet / 12)}</small></td>
<td>${fmtKrwKo(r.r40.stdNet)}</td>
<td><strong>${fmtKrwKo(r.r35.mutNet)}</strong>${mutNote}</td>
<td><strong style="color:#14684f">${fmtKrwKo(r.r35.isaNet)}</strong>${isaNote}</td>
<td><a class="dl-chip" href="savings-pair.html?${qs}">예·적금 비교 &rarr;</a></td>
</tr>`;
    })
    .join('\n');

  const enTrs = rows
    .map((r) => {
      const qs = `monthly=${Math.round(r.p / 12)}&months=12&dep_rate=3.5&dep_bonus=0&sav_rate=4.5&sav_bonus=0&wait_rate=2&tax_rate=15.4&compare=1#tool`;
      const capTag =
        r.p >= 100e6
          ? `<br><small class="tool-sub" style="color:#9e3322;font-weight:700">⚠ Over ₩100M KDIC Cap (Split banks)</small>`
          : r.p === 95e6 || r.p === 97e6
            ? `<br><small class="tool-sub" style="color:#15654e">✓ Optimal ≤₩100M KDIC Principal</small>`
            : r.p === 30e6
              ? `<br><small class="tool-sub" style="color:#15654e">✓ Max 1.4% Mutual Tax-Favored Cap</small>`
              : '';
      const mutNote = r.p > 30e6 ? `<br><small class="tool-sub">₩30M@1.4% + excess@15.4%</small>` : `<br><small class="tool-sub">Full 1.4% low-tax</small>`;
      const isaNote = r.r35.gross <= 2000000 ? `<br><small class="tool-sub">₩0 tax (≤₩2M free)</small>` : `<br><small class="tool-sub">₩2M free + 9.9% excess</small>`;
      return `<tr>
<td><strong>${fmtMkrwEn(r.p)}</strong>${capTag}</td>
<td>${fmtKrwEn(r.r30.stdNet)}</td>
<td><strong style="color:var(--tone)">${fmtKrwEn(r.r35.stdNet)}</strong><br><small class="tool-sub">${fmtKrwEn(r.r35.stdNet / 12)}/mo</small></td>
<td>${fmtKrwEn(r.r40.stdNet)}</td>
<td><strong>${fmtKrwEn(r.r35.mutNet)}</strong>${mutNote}</td>
<td><strong style="color:#14684f">${fmtKrwEn(r.r35.isaNet)}</strong>${isaNote}</td>
<td><a class="dl-chip" href="savings-pair.html?${qs}">Compare &rarr;</a></td>
</tr>`;
    })
    .join('\n');

  const koHtml = renderLookupPage({
    lang: 'ko',
    slug: 'table-deposit-interest',
    bodyClass: 'hub-fin',
    themeColor: '#21538e',
    title: '2026·2027 정기예금 이자 계산표 (1,000만~5억 · 3.0~4.0% · 15.4% vs 1.4% vs ISA · 1억 예금보호) · 하루도구',
    description: `1,000만~5억 원 24개 원금 구간에서 연 3.0%·3.5%·4.0% 1년 정기예금의 일반과세(15.4%), 상호금융 세금우대(3,000만 한도 1.4%), 중개형 ISA(200만 비과세+9.9%) 세후 실수령 이자와 1억 원 예금자보호 한도를 한눈에 비교하는 조견표입니다. 1억 원 연 3.5% 일반 세후 ${fmtKrwKo(r100m.r35.stdNet)}, ISA 세후 ${fmtKrwKo(r100m.r35.isaNet)}.`,
    datasetName: '2026·2027 대한민국 정기예금 원금별 세후 이자 · 15.4% vs 1.4% vs ISA 비교표 (24구간)',
    variables: ['예치 원금', '연 3.0% 세후 이자', '연 3.5% 세후 이자', '연 4.0% 세후 이자', '상호금융 1.4% 세후 이자', 'ISA 200만 비과세+9.9% 세후 이자'],
    hubFile: 'hub-finance-tax.html',
    hubLabel: '금융·절세 플레이북',
    crumbLabel: '정기예금 세후 이자표',
    calcFile: 'savings-pair.html',
    navCalcLabel: '예금 vs 적금 비교기',
    kickerBadge: 'MASTER LOOKUP TABLE · 24 PRINCIPAL TIERS',
    kickerSub: '1년 만기 단리 기준 · 일반 15.4% vs 상호금융 1.4%(3천만 한도) vs ISA(200만 비과세+9.9%) · 1억 보호한도',
    h1: '2026·2027 정기예금 세후 이자 계산표 (1,000만 원 ~ 5억 원 · 3.0% / 3.5% / 4.0%)',
    leadHtml: `예치 원금 <strong>1,000만 원부터 5억 원까지 24개 구간</strong>에서 1년 만기 정기예금 금리(<strong>연 3.0% · 3.5% · 4.0%</strong>)별 <strong>일반과세(15.4%)</strong> 세후 실수령 이자와, 연 3.5% 기준 <strong>상호금융 세금우대(3,000만 원 한도 1.4%)</strong> 및 <strong>ISA 계좌(200만 비과세 + 초과 9.9%)</strong>의 절세 격차를 한눈에 정리했습니다. 2025년 9월 상향된 <strong>1억 원 예금자보호 한도</strong> 초과 구간도 자동 표시됩니다.`,
    metrics: [
      { label: '3,000만 원 (연 3.5% · 1년)', val: `${fmtKrwKo(r30m.r35.stdNet)} → ${fmtKrwKo(r30m.r35.mutNet)}`, sub: '상호금융 1.4% 적용 시 세후 +147,000원 증가' },
      { label: '5,000만 원 (연 3.5% · 1년)', val: fmtKrwKo(r50m.r35.stdNet), sub: `일반 15.4% · ISA 전액 비과세 시 ${fmtKrwKo(r50m.r35.isaNet)}` },
      { label: '1억 원 (연 3.5% · 1년)', val: fmtKrwKo(r100m.r35.stdNet), sub: `월 환산 ${fmtKrwKo(r100m.r35.stdNet / 12)} · ISA 시 ${fmtKrwKo(r100m.r35.isaNet)}` },
      { label: '3억 원 (연 3.5% · 건보 1천만 주의)', val: fmtKrwKo(r300m.r35.stdNet), sub: `세전 이자 ${fmtManKo(r300m.r35.gross)} (1,000만 초과·건보 반영)` },
    ],
    jumps: [
      { href: '#matrix', label: '1. 1,000만~5억 정기예금 세후 이자표 (24구간)' },
      { href: 'savings-pair.html', label: '2. 예금 vs 적금(+파킹통장) 맞춤 비교기' },
      { href: '#thresholds', label: '3. 1억 예금보호 · 1천만 건보 · 2천만 종소세 기준' },
      { href: '#faq', label: '4. 정기예금 세금·예금보호 FAQ' },
    ],
    sectionsHtml: `<section class="hub-section" id="matrix" aria-labelledby="sec-matrix">
    <div class="sec-head">
      <span class="sec-eyebrow">2026–2027 Verified Deposit After-Tax Matrix</span>
      <h2 id="sec-matrix">원금별 1년 정기예금 세후 실수령 이자 비교표 (일반 15.4% · 상호금융 1.4% · ISA 9.9%)</h2>
      <p>기준: 12개월 만기 단리 · 상호금융 1.4%는 법정 통합 한도 3,000만 원까지 1.4%, 초과분은 15.4% 적용 · ISA는 일반형 순이익 200만 원 비과세 후 9.9% 분리과세(서민형은 400만 원 비과세).</p>
    </div>
    <div class="tbl-filter">
      <input id="tblSearch" type="search" placeholder="예치 원금 검색 (예: 3,000만, 5,000만, 9,500만, 1억, 3억)..." aria-label="예치 원금 검색" autocomplete="off">
      <span id="tblCount" class="tf-cnt">24 / 24개 구간 표시 중</span>
    </div>
    <div class="hub-table-wrap">
      <table class="hub-table lookup-tbl">
        <caption>2026·2027 정기예금 원금 1,000만~5억 원 1년 세후 이자 마스터표<span>각 행 클릭 시 같은 목돈 기준 정기적금+파킹통장과 세후 만기액 즉시 대조</span></caption>
        <thead>
          <tr><th>예치 원금 (보호한도 점검)</th><th>연 3.0% (15.4%)</th><th>연 3.5% (15.4% · 월환산)</th><th>연 4.0% (15.4%)</th><th>연 3.5% 상호금융 1.4%</th><th>연 3.5% ISA (9.9%)</th><th>예·적금 비교</th></tr>
        </thead>
        <tbody>
${koTrs}
        </tbody>
      </table>
    </div>
  </section>`,
    rulesHeading: '목돈 예치 시 반드시 알아야 할 3대 절벽 (1억 · 1천만 · 2천만)',
    rules: [
      {
        title: '1억 원 예금자보호 한도와 최적 분산 원금 (9,500만~9,700만 원)',
        items: [
          '<strong>원금 + 이자 합산 1억 원 한도:</strong> 은행·저축은행·신협·새마을금고·농축협 모두 동일 법인당 원금과 소정의 이자를 합쳐 1억 원까지 보호됩니다. 연 3.5% 1년 예금에 1억 원을 넣으면 세후 원리금이 약 1억 296만 원이 되어 296만 원이 보호 한도를 초과합니다.',
          '<strong>안전 원금 계산:</strong> 1년 연 3.5%~4.0% 기준 <strong>9,500만~9,650만 원</strong> 이하로 기관을 나누면 이자까지 100% 보호됩니다(<a href="deposit-coverage.html">예금보호 수첩</a>에서 2계좌 합산 점검).',
        ],
      },
      {
        title: '이자소득 1,000만 원(건보료) & 2,000만 원(금융소득종합과세) 절벽',
        items: [
          '<strong>연 이자·배당 1,000만 원 초과:</strong> 연 3.5% 기준 원금 약 <strong>2억 8,571만 원</strong>을 넘기면 연간 세전 이자가 1,000만 원을 초과해 지역가입자 건보료 부과 대상 및 직장 피부양자 자격 점검 구간에 들어갑니다.',
          '<strong>연 이자·배당 2,000만 원 초과:</strong> 연 3.5% 기준 원금 약 <strong>5억 7,143만 원</strong> 초과 시 5월 종합소득세 합산 과세(최고 49.5%) 대상이 되므로 <a href="isa-tax-compare.html">중개형 ISA</a>와 <a href="etf-dividend-compound.html">배당·이자 절세 계좌</a>에 분산 예치해야 합니다.',
        ],
      },
    ],
    faqHeading: '정기예금 세후 이자 계산표 자주 묻는 질문',
    faqs: [
      {
        q: '1억 원을 연 3.5% 1년 정기예금에 넣으면 세후 실수령 이자가 얼마인가요?',
        aText: `시중은행 일반과세(15.4%) 기준 세전 이자 350만 원에서 세금 539,000원을 빼고 ${fmtKrwKo(r100m.r35.stdNet)}(월 환산 약 ${fmtKrwKo(r100m.r35.stdNet / 12)})을 받습니다. 같은 연 3.5%를 일반형 ISA(200만 비과세+초과 9.9%)에서 운용하면 세후 ${fmtKrwKo(r100m.r35.isaNet)}으로 390,500원 더 받습니다.`,
        aHtml: `일반과세(15.4%) 기준 세후 <strong>${fmtKrwKo(r100m.r35.stdNet)}</strong>(월 환산 약 ${fmtKrwKo(r100m.r35.stdNet / 12)})이며, 일반형 ISA(200만 비과세+초과 9.9%) 적용 시 <strong>${fmtKrwKo(r100m.r35.isaNet)}</strong>으로 390,500원 절세됩니다.`,
      },
      {
        q: '상호금융(신협·새마을금고·농협) 1.4% 저율과세는 얼마까지 적용되나요?',
        aText: '만 19세 이상 조합원·준조합원은 전체 상호금융기관을 합산해 1인당 원금 3,000만 원 한도까지 이자소득세가 면제되고 농어촌특별세 1.4%만 부과됩니다. 3,000만 원 초과분은 일반 15.4%가 적용됩니다.',
        aHtml: '전체 상호금융 통합 <strong>1인당 원금 3,000만 원 한도</strong>까지 1.4% 농특세만 부과되며, 초과분은 일반 15.4% 세율이 적용됩니다.',
      },
      {
        q: '목돈을 연 3.5% 예금에 한 번에 넣는 것과 연 5.5% 적금에 나눠 넣는 것 중 무엇이 유리한가요?',
        aText: '12개월 적금은 평균 잔액이 원금의 54.17%(13/24)에 불과하므로 대기 자금 이자가 0%라면 연 3.5% 예금이 연 5.5% 적금보다 이자가 많습니다. 미납입 원금을 연 2.5% 이상 파킹통장에 둘 때만 적금 조합이 역전할 수 있습니다.',
        aHtml: '12개월 적금의 실질 평잔은 54.17%(13/24)이므로 대기 자금을 파킹통장에 굴리지 않으면 연 3.5% 예금이 더 유리합니다. <a href="savings-pair.html">예금 vs 적금+파킹통장 계산기</a>에서 정확히 대조해 보세요.',
      },
    ],
    footNoteHtml: `<strong>기준 검증 및 면책 안내 (${MODIFIED_DATE} 갱신):</strong> 소득세법 원천징수(15.4%), 조세특례제한법 상호금융 세금우대(3,000만 원 한도 1.4%) 및 중개형 ISA(일반형 200만 원 비과세 후 9.9%), 예금자보호법 1억 원 한도 기준입니다. 실제 만기 이자는 일수 계산(365/366일) 및 원단위 절사에 따라 수십~수백 원 차이가 날 수 있습니다.`,
    crossLinks: [
      { href: 'savings-pair.html', label: '예금 vs 적금+파킹통장 세후 비교기' },
      { href: 'deposit-coverage.html', label: '1억 예금자보호 한도 2계좌 점검' },
      { href: 'isa-tax-compare.html', label: '중개형 ISA vs 일반계좌 세후 비교' },
      { href: 'hub-finance-tax.html', label: '금융·절세 플레이북 전체 보기' },
    ],
  });

  const enHtml = renderLookupPage({
    lang: 'en',
    slug: 'table-deposit-interest',
    bodyClass: 'hub-fin',
    themeColor: '#21538e',
    title: '2026–2027 South Korea Term Deposit Interest & ISA Tax Table (₩10M–₩500M · ₩100M KDIC Cap) | Haru Tools',
    description: `24-tier South Korea 1-year term deposit after-tax interest table (₩10M to ₩500M KRW at 3.0%, 3.5%, and 4.0%) comparing Standard 15.4% withholding, Mutual Finance 1.4% (₩30M cap), and ISA (₩2M tax-free + 9.9%) alongside Korea’s ₩100M deposit insurance cap.`,
    datasetName: '2026–2027 South Korea Term Deposit After-Tax Interest & Tax Wrapper Lookup Table (24 Tiers)',
    variables: ['Deposit Principal KRW', '3.0% Net Interest (15.4%)', '3.5% Net Interest (15.4%)', '4.0% Net Interest (15.4%)', '3.5% Mutual 1.4% Net', '3.5% ISA 9.9% Net'],
    hubFile: 'hub-korea-tax-finance.html',
    hubLabel: 'Korea Tax & Finance Playbook',
    crumbLabel: 'Korea Deposit Interest Table',
    calcFile: 'savings-pair.html',
    navCalcLabel: 'Deposit vs. Savings Calc',
    kickerBadge: 'MASTER LOOKUP TABLE · 24 PRINCIPAL TIERS',
    kickerSub: '12-month simple interest · Standard 15.4% vs. Mutual 1.4% (≤₩30M) vs. ISA (₩2M free + 9.9%) · ₩100M KDIC Cap',
    h1: '2026–2027 South Korea Term Deposit After-Tax Interest Table (₩10M – ₩500M)',
    leadHtml: `Compare exact 12-month net take-home interest across <strong>24 deposit tiers (₩10M to ₩500M KRW)</strong> at <strong>3.0%, 3.5%, and 4.0% APR</strong> under Korea’s <strong>Standard 15.4% withholding</strong>, <strong>Mutual Finance 1.4% low-tax (₩30M cap)</strong>, and <strong>ISA (₩2M tax-free + 9.9% excess)</strong>—with automatic alerts for Korea’s <strong>₩100M deposit protection limit</strong>.`,
    metrics: [
      { label: '₩30M Deposit (3.5% / 1 yr)', val: `${fmtKrwEn(r30m.r35.stdNet)} → ${fmtKrwEn(r30m.r35.mutNet)}`, sub: 'Mutual 1.4% adds +₩147,000 net interest' },
      { label: '₩50M Deposit (3.5% / 1 yr)', val: fmtKrwEn(r50m.r35.stdNet), sub: `Standard 15.4% · ISA ₩0 tax pays ${fmtKrwEn(r50m.r35.isaNet)}` },
      { label: '₩100M Deposit (3.5% / 1 yr)', val: fmtKrwEn(r100m.r35.stdNet), sub: `${fmtKrwEn(r100m.r35.stdNet / 12)}/mo · ISA pays ${fmtKrwEn(r100m.r35.isaNet)}` },
      { label: '₩300M Deposit (3.5% · ₩10M NHIS)', val: fmtKrwEn(r300m.r35.stdNet), sub: `Gross ${fmtMkrwEn(r300m.r35.gross)} crosses ₩10M NHIS cliff` },
    ],
    jumps: [
      { href: '#matrix', label: '1. Full 24-Row Deposit After-Tax Interest Table' },
      { href: 'savings-pair.html', label: '2. Compare Term Deposit vs. Monthly Savings' },
      { href: '#thresholds', label: '3. ₩100M KDIC Cap & ₩10M/₩20M Tax Cliffs' },
      { href: '#faq', label: '4. Korea Deposit Tax & KDIC FAQ' },
    ],
    sectionsHtml: `<section class="hub-section" id="matrix" aria-labelledby="sec-matrix">
    <div class="sec-head">
      <span class="sec-eyebrow">2026–2027 Verified Korea Savings &amp; Deposit Matrix</span>
      <h2 id="sec-matrix">1-Year Term Deposit Net Interest by Principal (15.4% vs. 1.4% Mutual vs. ISA)</h2>
      <p>12-month simple interest. Mutual Finance applies 1.4% to the first ₩30M statutory cap and 15.4% above ₩30M. General ISA exempts the first ₩2M net profit and taxes excess at 9.9%.</p>
    </div>
    <div class="tbl-filter">
      <input id="tblSearch" type="search" placeholder="Filter deposit size (e.g. 30M, 50M, 95M, 100M, 300M)..." aria-label="Filter deposit size" autocomplete="off">
      <span id="tblCount" class="tf-cnt">24 / 24 rows shown</span>
    </div>
    <div class="hub-table-wrap">
      <table class="hub-table lookup-tbl">
        <caption>2026–2027 Korea Term Deposit Net Interest Lookup Table (₩10M–₩500M)<span>Click Compare on any row to test Lump-Sum Deposit vs. Installment Savings + Parking Account</span></caption>
        <thead>
          <tr><th>Principal (KDIC Check)</th><th>3.0% (15.4%)</th><th>3.5% (15.4% · /mo)</th><th>4.0% (15.4%)</th><th>3.5% Mutual 1.4%</th><th>3.5% ISA (9.9%)</th><th>Live Tool</th></tr>
        </thead>
        <tbody>
${enTrs}
        </tbody>
      </table>
    </div>
  </section>`,
    rulesHeading: 'Three Critical Korean Deposit Thresholds (₩100M · ₩10M · ₩20M)',
    rules: [
      {
        title: 'Korea’s ₩100M Deposit Insurance Limit (Principal + Interest)',
        items: [
          '<strong>Keep Principal ≤₩95M–₩97M per Bank:</strong> Korea’s expanded ₩100M KDIC limit covers combined principal plus interest per financial institution. A ₩100M deposit at 3.5% matures at ~₩102.96M, leaving ₩2.96M uninsured.',
          '<strong>Split Across Institutions:</strong> Verify combined 2-account principal + interest safety before locking in rates.',
        ],
      },
      {
        title: '₩10M NHIS Cliff & ₩20M Comprehensive Financial Income Tax',
        items: [
          '<strong>₩10M/yr Interest + Dividend Cliff (~₩286M at 3.5%):</strong> Exceeding ₩10M in gross annual interest/dividends exposes the full amount to regional NHIS assessment.',
          '<strong>₩20M/yr Global Tax Cliff (~₩571M at 3.5%):</strong> Above ₩20M, financial income must be combined with salary/business income in May progressive filing—shelter surplus funds inside an <a href="isa-tax-compare.html">ISA</a> or <a href="etf-dividend-compound.html">Pension/IRP</a>.',
        ],
      },
    ],
    faqHeading: 'South Korea Term Deposit Interest FAQ',
    faqs: [
      {
        q: 'How much after-tax interest does a ₩100M KRW deposit earn at 3.5% for 1 year?',
        aText: `Under standard 15.4% Korean interest withholding, ₩100M at 3.5% earns ₩3,500,000 gross and ${fmtKrwEn(r100m.r35.stdNet)} net (~${fmtKrwEn(r100m.r35.stdNet / 12)}/month). Inside a general ISA (₩2M tax-free + 9.9% excess), net interest rises to ${fmtKrwEn(r100m.r35.isaNet)}.`,
        aHtml: `Under standard 15.4% withholding, ₩100M at 3.5% nets <strong>${fmtKrwEn(r100m.r35.stdNet)}</strong> (~${fmtKrwEn(r100m.r35.stdNet / 12)}/mo). Inside a general ISA, net interest rises to <strong>${fmtKrwEn(r100m.r35.isaNet)}</strong>.`,
      },
      {
        q: 'Can foreign residents in Korea use a Brokerage ISA or 1.4% Mutual Finance savings?',
        aText: 'Korean tax residents aged 19+ with an ARC (and no Comprehensive Financial Income Tax liability in the prior 3 years) can open a Korean ISA, and eligible credit-union/cooperative members can access the ₩30M 1.4% low-tax deposit quota.',
        aHtml: 'Korean tax residents aged 19+ with an ARC (who did not trigger Comprehensive Financial Income Tax in the past 3 years) can open a Korean <a href="isa-tax-compare.html">ISA</a>; credit-union members also qualify for the ₩30M 1.4% low-tax cap.',
      },
    ],
    footNoteHtml: `<strong>Verification &amp; Disclaimer (Updated ${MODIFIED_DATE}):</strong> Reflects Korea 15.4% interest withholding, ₩30M 1.4% cooperative tax-favored cap, general ISA (₩2M free + 9.9%), and Korea’s ₩100M KDIC deposit insurance ceiling.`,
    crossLinks: [
      { href: 'savings-pair.html', label: 'Deposit vs. Installment Savings Calculator' },
      { href: 'isa-tax-compare.html', label: 'Korea Brokerage ISA vs. Regular Account' },
      { href: 'etf-dividend-compound.html', label: 'ETF Dividend DRIP & ₩20M Cliff Calculator' },
      { href: 'hub-korea-tax-finance.html', label: 'Korea Tax & Finance Playbook' },
    ],
  });

  return [
    { path: path.join(ROOT, 'table-deposit-interest.html'), html: koHtml },
    { path: path.join(ROOT, 'en/table-deposit-interest.html'), html: enHtml },
  ];
}

/* ============================================================================
 * 9. BUILD DATASET #7: EXPAT 19% FLAT TAX VS PROGRESSIVE & F-2-7 VISA TABLE
 * ============================================================================ */

function buildExpatTaxVisaTables() {
  const salaries = [
    60e6, 70e6, 80e6, 90e6, 100e6, 110e6, 120e6, 130e6, 140e6, 150e6, 160e6, 170e6, 175e6, 180e6, 190e6, 200e6,
    220e6, 240e6, 250e6, 280e6, 300e6, 350e6,
  ];
  const rows = salaries.map((sal) => ({
    sal,
    r0: calcExpat134(sal, 0, 2400000, 1, 1000000, 0),
    r24: calcExpat134(sal, 24000000, 2400000, 1, 1000000, 0),
    f27Pts: incPts135(sal / 1e6),
    gniX: sal / 50e6,
  }));
  const be0 = rows[0].r0.breakEven;
  const be24 = rows[0].r24.breakEven;
  const r150 = rows.find((r) => r.sal === 150e6);
  const r250 = rows.find((r) => r.sal === 250e6);

  const koTrs = rows
    .map((r) => {
      const qsTax = `base_salary_krw=${r.sal}&housing_benefit_krw=0&nontax_meal_child_krw=2400000&dependents_cnt=1&card_irp_tax_saved_krw=1000000&social_ins_exempt=0&work_year_tier=0&compare=1#tool`;
      const qsVisa = `annual_income_m=${Math.round(r.sal / 1e6)}&compare=1#tool`;
      const win0 = r.r0.flatWins
        ? `<strong style="color:var(--tone)">19% 단일 +${fmtManKo(r.r0.savings)}</strong>`
        : `<span style="color:#155e8a;font-weight:700">누진세 +${fmtManKo(r.r0.savings)}</span>`;
      const win24 = r.r24.flatWins
        ? `<strong style="color:var(--tone)">19% 단일 +${fmtManKo(r.r24.savings)}</strong>`
        : `<span style="color:#9e3322;font-weight:700">누진세 +${fmtManKo(r.r24.savings)}</span>`;
      const gniBadge = r.gniX >= 2 ? '일반 F-5 (2x) 충족' : 'F-5-16 (1x) 충족';
      return `<tr>
<td><strong>${fmtManKo(r.sal)}</strong></td>
<td>${fmtKrwKo(r.r0.progTaxTotal)} <span class="bench-num">${r.r0.progEff.toFixed(1)}%</span></td>
<td>${fmtKrwKo(r.r0.flatTaxTotal)}<br><small class="tool-sub">${win0}</small></td>
<td>${fmtKrwKo(r.r24.flatTaxTotal)}<br><small class="tool-sub">${win24}</small></td>
<td><strong>${r.f27Pts}점 / 60</strong><br><small class="tool-sub">${r.gniX.toFixed(2)}x GNI · ${gniBadge}</small></td>
<td><a class="dl-chip" href="expat-flat-tax-breakeven.html?${qsTax}">세금</a> <a class="dl-chip" href="korea-f27-visa-points.html?${qsVisa}">비자</a></td>
</tr>`;
    })
    .join('\n');

  const enTrs = rows
    .map((r) => {
      const qsTax = `base_salary_krw=${r.sal}&housing_benefit_krw=0&nontax_meal_child_krw=2400000&dependents_cnt=1&card_irp_tax_saved_krw=1000000&social_ins_exempt=0&work_year_tier=0&compare=1#tool`;
      const qsVisa = `annual_income_m=${Math.round(r.sal / 1e6)}&compare=1#tool`;
      const win0 = r.r0.flatWins
        ? `<strong style="color:var(--tone)">19% Flat saves ${fmtMkrwEn(r.r0.savings)}</strong>`
        : `<span style="color:#155e8a;font-weight:700">Progressive saves ${fmtMkrwEn(r.r0.savings)}</span>`;
      const win24 = r.r24.flatWins
        ? `<strong style="color:var(--tone)">19% Flat saves ${fmtMkrwEn(r.r24.savings)}</strong>`
        : `<span style="color:#9e3322;font-weight:700">Progressive saves ${fmtMkrwEn(r.r24.savings)}</span>`;
      const gniBadge = r.gniX >= 2 ? 'General F-5 (2x) OK' : 'F-5-16 (1x) OK';
      return `<tr>
<td><strong>${fmtMkrwEn(r.sal)}</strong></td>
<td>${fmtKrwEn(r.r0.progTaxTotal)} <span class="bench-num">${r.r0.progEff.toFixed(1)}%</span></td>
<td>${fmtKrwEn(r.r0.flatTaxTotal)}<br><small class="tool-sub">${win0}</small></td>
<td>${fmtKrwEn(r.r24.flatTaxTotal)}<br><small class="tool-sub">${win24}</small></td>
<td><strong>${r.f27Pts} / 60 pts</strong><br><small class="tool-sub">${r.gniX.toFixed(2)}x GNI · ${gniBadge}</small></td>
<td><a class="dl-chip" href="expat-flat-tax-breakeven.html?${qsTax}">Tax</a> <a class="dl-chip" href="korea-f27-visa-points.html?${qsVisa}">F-2-7</a></td>
</tr>`;
    })
    .join('\n');

  const koHtml = renderLookupPage({
    lang: 'ko',
    slug: 'table-expat-tax-visa',
    bodyClass: 'hub-fin',
    themeColor: '#14684f',
    title: '2026·2027 외국인 19% 단일세율 손익분기표 & F-2-7 비자 소득배점표 (연봉 6,000만~3.5억) · 하루도구',
    description: `연봉 6,000만~3억 5,000만 원 22개 구간에서 외국인 근로자 19% 단일세율(20.9%) vs 일반 누진세율(사택 0원 vs 사택 연 2,400만 함정) 세액 비교와 법무부 F-2-7 점수제 거주비자 연소득 배점(최대 60점)·F-5 영주권 GNI 배수를 한 번에 조회하세요. 사택 0원 손익분기 ${fmtKrwKo(be0)}, 사택 2,400만 시 ${fmtKrwKo(be24)}.`,
    datasetName: '2026·2027 외국인 19% 단일세율 손익분기 & F-2-7 비자 연소득 배점 마스터표 (22구간)',
    variables: ['세전 기본연봉', '일반 누진세 총세액', '19% 단일세율 총세액(사택 0원)', '19% 단일세율(사택 2,400만 함정)', 'F-2-7 연소득 점수(최대 60점)', 'F-5 영주권 GNI 배수'],
    hubFile: 'hub-finance-tax.html',
    hubLabel: '금융·절세 플레이북',
    crumbLabel: '외국인 19% 세율·F-2-7 배점표',
    calcFile: 'expat-flat-tax-breakeven.html',
    navCalcLabel: '외국인 19% 손익분기 계산기',
    kickerBadge: 'MASTER EXPAT TABLE · 22 SALARY TIERS',
    kickerSub: '조특법 제18조의2 (20.9% 단일 vs 누진 · 사택 0원/2,400만) + 법무부 F-2-7 연소득 60점 배점 & F-5 GNI',
    h1: '2026·2027 외국인 19% 단일세율 손익분기표 &amp; F-2-7 비자 연소득 배점표 (6,000만 ~ 3.5억)',
    leadHtml: `연봉 <strong>6,000만 원부터 3억 5,000만 원까지 22개 구간</strong>에서 외국인 근로자의 <strong>일반 누진세율</strong>과 <strong>19% 단일세율(지방세 포함 20.9%)</strong>을 <strong>사택 0원</strong> 및 <strong>회사 사택 연 2,400만 원</strong> 두 조건으로 나란히 비교하고, 동시에 <strong>법무부 F-2-7 점수제 비자 연소득 배점(50~60점)</strong>과 <strong>F-5 영주권 2026 GNI(5,000만 원) 배수</strong>를 한 표에 결합했습니다.`,
    metrics: [
      { label: '사택 0원 손익분기 연봉', val: fmtKrwKo(be0), sub: '단독 1인·식대 240만·공제 100만 기준' },
      { label: '사택 연 2,400만 손익분기', val: fmtKrwKo(be24), sub: `사택 20.9% 과세(+501.6만)로 손익분기 +${fmtManKo(be24 - be0)} 이동` },
      { label: '연봉 2.5억 · 사택 0원 절세', val: `연 ${fmtKrwKo(r250.r0.savings)}`, sub: '19% 단일세가 누진세보다 압도적 유리' },
      { label: 'F-2-7 연소득 만점 · F-5 2x', val: '연 1억 원+ (60점)', sub: '5,000만(1x GNI)=45점 · 6,000만=50점' },
    ],
    jumps: [
      { href: '#matrix', label: '1. 6,000만~3.5억 외국인 세율·F-2-7 전체표 (22구간)' },
      { href: 'expat-flat-tax-breakeven.html', label: '2. 사택·부양가족·국민연금 면제 세금 계산기' },
      { href: 'korea-f27-visa-points.html', label: '3. F-2-7 나이 절벽(-8점)·KIIP 점수 계산기' },
      { href: '#faq', label: '4. 외국인 세금·비자 자주 묻는 질문' },
    ],
    sectionsHtml: `<section class="hub-section" id="matrix" aria-labelledby="sec-matrix">
    <div class="sec-head">
      <span class="sec-eyebrow">2026–2027 Verified Korea Expat Tax &amp; Immigration Matrix</span>
      <h2 id="sec-matrix">연봉 구간별 19% 단일세율 vs 누진세(사택 함정 포함) &amp; F-2-7 소득 배점표</h2>
      <p>기준: 본인 1인 공제 · 비과세 식대 연 240만 원 · 카드/IRP 결정세액 절감 연 100만 원 · 표준 4대보험 가입 · 2026 GNI 참고치 5,000만 원.</p>
    </div>
    <div class="tbl-filter">
      <input id="tblSearch" type="search" placeholder="연봉·점수 검색 (예: 1억, 1억 5,000만, 2억, 2억 5,000만, 60점)..." aria-label="외국인 연봉 구간 검색" autocomplete="off">
      <span id="tblCount" class="tf-cnt">22 / 22개 구간 표시 중</span>
    </div>
    <div class="hub-table-wrap">
      <table class="hub-table lookup-tbl">
        <caption>2026·2027 외국인 근로자 19% 단일세율 vs 누진세 &amp; F-2-7 소득 배점 마스터표<span>각 행 우측 버튼으로 내 사택액·가족수·연령(만 40세 절벽) 즉시 시뮬레이션</span></caption>
        <thead>
          <tr><th>세전 기본연봉</th><th>일반 누진세 (사택 비과세)</th><th>19% 단일세 · 사택 0원</th><th>19% 단일세 · 사택 2,400만</th><th>F-2-7 소득점수 · F-5 GNI</th><th>맞춤 시뮬레이션</th></tr>
        </thead>
        <tbody>
${koTrs}
        </tbody>
      </table>
    </div>
  </section>`,
    rulesHeading: '외국인 근로자 세금·비자 실무에서 가장 자주 놓치는 2가지 절벽',
    rules: [
      {
        title: '회사 제공 사택(법인 임차)의 19% 단일세율 합산 함정',
        items: [
          `<strong>누진세는 비과세, 단일세는 20.9% 전액 과세:</strong> 사택이 연 2,400만 원이면 19% 단일세 선택 시 사택만으로 연 <strong>501.6만 원</strong>이 추가 과세되어 손익분기 연봉이 ${fmtManKo(be0)}에서 ${fmtManKo(be24)}으로 올라갑니다.`,
          '<strong>매년 연말정산마다 재선택 가능:</strong> 국내 최초 근로일부터 20년간 RSU·성과급이 큰 해에만 19%를 고르고 평년에는 누진세를 선택할 수 있습니다.',
        ],
      },
      {
        title: 'F-2-7 연소득 60점 계단과 만 40세 나이 절벽(-8점) 방어',
        items: [
          '<strong>연소득 60점 계단:</strong> 국세청 소득금액증명원 기준 5,000만(45점) → 6,000만(50점) → 7,000만(53점) → 8,000만(56점) → 9,000만(58점) → <strong>1억 원 이상 60점 만점</strong>입니다.',
          '<strong>만 40세 -8점 절벽:</strong> 연령 점수가 35~39세(20점)에서 40~44세(12점)로 급락하므로 <a href="korea-f27-visa-points.html">F-2-7 계산기</a>에서 KIIP 5단계(+10점) 방어 효과를 미리 확인하세요.',
        ],
      },
    ],
    faqHeading: '외국인 19% 단일세율 & F-2-7 비자 배점표 FAQ',
    faqs: [
      {
        q: '연봉 1억 5,000만 원 외국인 근로자는 19% 단일세율이 유리한가요, 일반 누진세가 유리한가요?',
        aText: `사택이 없는 단독 1인(공제 100만) 조건에서도 연봉 1억 5,000만 원은 일반 누진세(${fmtKrwKo(r150.r0.progTaxTotal)})가 19% 단일세(${fmtKrwKo(r150.r0.flatTaxTotal)})보다 연 ${fmtKrwKo(r150.r0.savings)} 저렴합니다. 손익분기는 사택 0원 기준 ${fmtKrwKo(be0)}입니다.`,
        aHtml: `사택 0원·단독 1인 기준에서도 연봉 1억 5,000만 원은 <strong>일반 누진세(${fmtKrwKo(r150.r0.progTaxTotal)})가 19% 단일세(${fmtKrwKo(r150.r0.flatTaxTotal)})보다 연 ${fmtKrwKo(r150.r0.savings)} 저렴</strong>합니다. 정확한 손익분기는 사택 0원 시 <strong>${fmtKrwKo(be0)}</strong>입니다.`,
      },
      {
        q: 'F-2-7 비자에서 F-5 영주권으로 전환할 때 필요한 연소득 GNI 기준은 얼마인가요?',
        aText: '2026년 1인당 GNI 참고치(5,000만 원) 기준으로 일반 F-5는 2배 GNI(약 1억 원)가 필요하지만, F-2-7 3년 이상 유지(F-5-16)나 국내 이공계 박사 트랙은 1배 GNI(약 5,000만 원)로 전환할 수 있습니다.',
        aHtml: '2026 GNI 참고치(5,000만 원) 기준 일반 F-5는 <strong>2배 GNI(약 1억 원)</strong>, F-2-7 3년 체류 전환(F-5-16) 및 국내 이공계 박사 트랙은 <strong>1배 GNI(약 5,000만 원)</strong>를 충족하면 됩니다.',
      },
    ],
    footNoteHtml: `<strong>기준 검증 및 면책 안내 (${MODIFIED_DATE} 갱신):</strong> 조세특례제한법 제18조의2(외국인 19% 단일세율 · 20년 특례), 소득세법 8단계 누진세율, 법무부 하이코리아 F-2-7 점수제 배점표 기준입니다.`,
    crossLinks: [
      { href: 'expat-flat-tax-breakeven.html', label: '외국인 19% 단일세율 손익분기 계산기' },
      { href: 'korea-f27-visa-points.html', label: 'F-2-7 비자 점수·나이 절벽 계산기' },
      { href: 'table-salary-net-pay.html', label: '2026·2027 연봉 실수령액표 (34구간)' },
      { href: 'hub-finance-tax.html', label: '금융·절세 플레이북 전체 보기' },
    ],
  });

  const enHtml = renderLookupPage({
    lang: 'en',
    slug: 'table-expat-tax-visa',
    bodyClass: 'hub-fin',
    themeColor: '#14684f',
    title: '2026–2027 Korea Expat 19% Flat Tax Break-Even & F-2-7 Visa Income Points Table (₩60M–₩350M) | Haru Tools',
    description: `22-tier South Korea expat lookup table (₩60M to ₩350M KRW) comparing 19% Flat Tax (20.9% incl. local) vs. Progressive Income Tax under both ₩0 housing and ₩24M employer-housing trap alongside MOJ F-2-7 Visa income points (up to 60 pts) and F-5 GNI ratios. Break-even is ${fmtKrwEn(be0)} (₩0 housing) and ${fmtKrwEn(be24)} (₩24M housing).`,
    datasetName: '2026–2027 South Korea Expat 19% Flat Tax Break-Even & F-2-7 Visa Income Points Table (22 Tiers)',
    variables: ['Annual Base Salary KRW', 'Progressive Income Tax Total', '19% Flat Tax (₩0 Housing)', '19% Flat Tax (₩24M Housing Trap)', 'F-2-7 Income Points (Max 60)', 'F-5 Permanent Residency GNI Multiple'],
    hubFile: 'hub-korea-tax-finance.html',
    hubLabel: 'Korea Tax & Finance Playbook',
    crumbLabel: 'Expat 19% Flat Tax & F-2-7 Table',
    calcFile: 'expat-flat-tax-breakeven.html',
    navCalcLabel: 'Expat 19% Tax Calculator',
    kickerBadge: 'MASTER EXPAT TABLE · 22 SALARY TIERS',
    kickerSub: 'Art. 18-2 RSTA (20.9% Flat vs. Progressive · ₩0 vs. ₩24M Housing) + MOJ F-2-7 Income Points & F-5 GNI',
    h1: '2026–2027 South Korea Expat 19% Flat Tax Break-Even &amp; F-2-7 Visa Income Points Table',
    leadHtml: `Across <strong>22 expat salary tiers from ₩60M to ₩350M KRW</strong>, compare Korea’s <strong>Progressive Income Tax</strong> against the optional <strong>19% Foreign Worker Flat Tax (20.9% incl. local surtax)</strong>—showing how a <strong>₩24M employer-leased apartment shifts break-even from ${fmtMkrwEn(be0)} to ${fmtMkrwEn(be24)}</strong>—paired with exact <strong>MOJ F-2-7 Visa income points (max 60)</strong> and <strong>F-5 GNI multiples</strong>.`,
    metrics: [
      { label: 'Break-Even (₩0 Housing)', val: fmtKrwEn(be0), sub: 'Single filer · ₩2.4M meal · ₩1M card/IRP credit' },
      { label: 'Break-Even (₩24M Housing)', val: fmtKrwEn(be24), sub: 'Housing taxed at 20.9% (+₩5.02M) pushes B/E up' },
      { label: 'At ₩250M (₩0 Housing)', val: `Saves ${fmtKrwEn(r250.r0.savings)}/yr`, sub: '19% Flat Tax decisively beats progressive' },
      { label: 'F-2-7 Max Income · F-5 2x', val: '₩100M+ (60 pts)', sub: '₩50M (1x GNI)=45 pts · ₩60M=50 pts' },
    ],
    jumps: [
      { href: '#matrix', label: '1. Full 22-Row Expat Tax & F-2-7 Visa Table' },
      { href: 'expat-flat-tax-breakeven.html', label: '2. Customize Housing, Dependents & Tax Treaty' },
      { href: 'korea-f27-visa-points.html', label: '3. Full F-2-7 Points & Age-40 Cliff Calculator' },
      { href: '#faq', label: '4. Korea Expat Tax & Visa FAQ' },
    ],
    sectionsHtml: `<section class="hub-section" id="matrix" aria-labelledby="sec-matrix">
    <div class="sec-head">
      <span class="sec-eyebrow">2026–2027 Verified Korea Expat Tax &amp; Immigration Matrix</span>
      <h2 id="sec-matrix">19% Flat Tax vs. Progressive (₩0 &amp; ₩24M Housing) + F-2-7 Visa Income Points</h2>
      <p>Baseline: 1 dependent (self), ₩2.4M/yr tax-free meal allowance, ₩1M/yr card/IRP credit, standard 4-insurances, 2026 GNI benchmark ₩50M.</p>
    </div>
    <div class="tbl-filter">
      <input id="tblSearch" type="search" placeholder="Filter salary or points (e.g. 100M, 150M, 180M, 250M, 60 / 60)..." aria-label="Filter expat salary tier" autocomplete="off">
      <span id="tblCount" class="tf-cnt">22 / 22 rows shown</span>
    </div>
    <div class="hub-table-wrap">
      <table class="hub-table lookup-tbl">
        <caption>2026–2027 Korea Expat 19% Flat Tax &amp; F-2-7 Income Points Master Table<span>Click Tax or F-2-7 on any row to pre-fill your exact salary tier</span></caption>
        <thead>
          <tr><th>Base Salary</th><th>Progressive Tax (Housing Tax-Free)</th><th>19% Flat · ₩0 Housing</th><th>19% Flat · ₩24M Housing</th><th>F-2-7 Pts · F-5 GNI</th><th>Live Tools</th></tr>
        </thead>
        <tbody>
${enTrs}
        </tbody>
      </table>
    </div>
  </section>`,
    rulesHeading: 'Two Hidden Cliffs Every Expat in Korea Must Model',
    rules: [
      {
        title: 'The Employer-Leased Housing Trap Under 19% Flat Tax',
        items: [
          '<strong>Tax-Free vs. 20.9% Taxed:</strong> Employer-leased housing (Enforcement Decree Art. 38) is ₩0 tax under Progressive rates, yet 100% taxable at 20.9% under the 19% Flat Tax—adding ₩5.02M/yr tax on ₩24M housing.',
          '<strong>Annual Election Flexibility:</strong> Within your 20-year window, you can elect 19% Flat only in high-RSU/bonus years and revert to Progressive filing in normal years.',
        ],
      },
      {
        title: 'MOJ F-2-7 Income Tiers & The Age-40 (-8 pt) Renewal Cliff',
        items: [
          '<strong>Income Brackets (Max 60 pts):</strong> Based on NTS Certificate of Income: ₩50M (45 pts), ₩60M (50), ₩70M (53), ₩80M (56), ₩90M (58), and <strong>₩100M+ (60 pts max)</strong>.',
          '<strong>Defending Against Age 40 (-8 pts):</strong> Age points drop from 20 (35–39) to 12 (40–44)—completing KIIP Level 5 (+10 bonus pts) offsets the drop (<a href="korea-f27-visa-points.html">F-2-7 Calculator</a>).',
        ],
      },
    ],
    faqHeading: 'Korea Expat 19% Flat Tax & F-2-7 Visa FAQ',
    faqs: [
      {
        q: 'Is the 19% Flat Tax better than Progressive tax at a ₩150M KRW salary?',
        aText: `Even with ₩0 company housing, Progressive filing (${fmtKrwEn(r150.r0.progTaxTotal)}) still saves ${fmtKrwEn(r150.r0.savings)}/yr over the 19% Flat Tax (${fmtKrwEn(r150.r0.flatTaxTotal)}) at ₩150M. Exact break-even starts at ${fmtKrwEn(be0)} with ₩0 housing, or ${fmtKrwEn(be24)} with ₩24M employer housing.`,
        aHtml: `Even with ₩0 company housing, <strong>Progressive filing (${fmtKrwEn(r150.r0.progTaxTotal)}) beats 19% Flat (${fmtKrwEn(r150.r0.flatTaxTotal)}) by ${fmtKrwEn(r150.r0.savings)}/yr</strong> at ₩150M. Exact break-even starts at <strong>${fmtKrwEn(be0)}</strong> (₩0 housing) or <strong>${fmtKrwEn(be24)}</strong> (₩24M housing).`,
      },
      {
        q: 'How much income is needed to convert from F-2-7 to F-5 permanent residency?',
        aText: 'Against the 2026 ₩50M GNI reference, general F-5 tracks require 2x GNI (~₩100M), whereas holding F-2-7 for 3+ years (F-5-16) or graduating with a Korean STEM PhD lowers the requirement to 1x GNI (~₩50M).',
        aHtml: 'Against the 2026 ₩50M GNI benchmark, general F-5 requires <strong>2x GNI (~₩100M)</strong>, while F-2-7 3-year holders (F-5-16) and Korean STEM PhDs qualify at <strong>1x GNI (~₩50M)</strong>.',
      },
    ],
    footNoteHtml: `<strong>Verification &amp; Disclaimer (Updated ${MODIFIED_DATE}):</strong> Reflects Korea Restriction of Special Taxation Act Art. 18-2 (20-year window), 8-bracket progressive income tax, and MOJ HiKorea F-2-7 scoring &amp; F-5 GNI rules.`,
    crossLinks: [
      { href: 'expat-flat-tax-breakeven.html', label: 'Expat 19% Flat Tax Break-Even Calculator' },
      { href: 'korea-f27-visa-points.html', label: 'Korea F-2-7 Visa Points Calculator' },
      { href: 'table-salary-net-pay.html', label: 'Korea Net Salary Table (₩24M–₩200M)' },
      { href: 'hub-korea-tax-finance.html', label: 'Korea Tax & Finance Playbook' },
    ],
  });

  return [
    { path: path.join(ROOT, 'table-expat-tax-visa.html'), html: koHtml },
    { path: path.join(ROOT, 'en/table-expat-tax-visa.html'), html: enHtml },
  ];
}

/* ============================================================================
 * 10. BUILD DATASET #8: KOREA TOURIST VAT REFUND & CLIMATE CARD MASTER TABLE
 * ============================================================================ */

function buildKoreaTravelTables() {
  const receipts = [
    15000, 20000, 30000, 40000, 50000, 75000, 100000, 125000, 150000, 175000, 200000, 250000, 300000, 400000, 500000,
    700000, 950000, 1000000, 1500000, 2000000, 3000000, 5000000,
  ];
  const vatRows = receipts.map((amt) => {
    const ref = krTaxBracket108(amt);
    const nomVat = Math.round(amt / 11);
    const feeGap = Math.max(0, nomVat - ref);
    const effPct = (ref / amt) * 100;
    const instantOk = amt < 1000000;
    const needsCustoms = ref >= 75000;
    return { amt, ref, nomVat, feeGap, effPct, instantOk, needsCustoms };
  });

  const passSpecs = [
    { days: 1, price: 5000 },
    { days: 2, price: 8000 },
    { days: 3, price: 10000 },
    { days: 5, price: 15000 },
    { days: 7, price: 20000 },
  ];
  const AREX = 4450;
  const FARE = 1500;
  const passRows = passSpecs.map((p) => {
    const newTotal = p.price + 3000;
    const beNoArexReload = Math.ceil(p.price / FARE);
    const beNoArexNew = Math.ceil(newTotal / FARE);
    const beOutArexNew = Math.max(0, Math.ceil((newTotal - AREX) / FARE));
    const tmoney4d = p.days * 4 * FARE + AREX;
    const save4dOut = tmoney4d - newTotal;
    return { ...p, newTotal, beNoArexReload, beNoArexNew, beOutArexNew, save4dOut };
  });

  const r100k = vatRows.find((r) => r.amt === 100000);
  const r1m = vatRows.find((r) => r.amt === 1000000);
  const p3 = passRows.find((p) => p.days === 3);

  const buildVatTrs = (isEn) =>
    vatRows
      .map((r) => {
        const qs = `r1=${r.amt}&r2=0&r3=0&refund_mode=${r.instantOk ? 0 : 1}&prior_spent=0&compare=1#tool`;
        const instHtml = r.instantOk
          ? `<span style="color:#15654e;font-weight:700">${isEn ? '✓ Instant OK (<₩1M)' : '✓ 매장 즉시환급 가능'}</span>`
          : `<span style="color:#9e3322;font-weight:700">${isEn ? 'Airport Only (≥₩1M)' : '공항 사후환급 전용'}</span>`;
        const custHtml = r.needsCustoms
          ? `<strong style="color:#9e3322">${isEn ? '⚠ Customs Check (≥₩75k)' : '⚠ 세관 실물확인 필수'}</strong>`
          : `<span class="tool-sub">${isEn ? 'Kiosk e-Scan (<₩75k)' : '키오스크 간편 승인'}</span>`;
        return `<tr>
<td><strong>${isEn ? fmtKrwEn(r.amt) : fmtKrwKo(r.amt)}</strong></td>
<td><strong style="color:var(--tone)">${isEn ? fmtKrwEn(r.ref) : fmtKrwKo(r.ref)}</strong> <span class="bench-num">${r.effPct.toFixed(2)}%</span></td>
<td>${isEn ? fmtKrwEn(r.nomVat) : fmtKrwKo(r.nomVat)}<br><small class="tool-sub">${isEn ? 'Fee/step ' : '수수료·절사 '}${isEn ? fmtKrwEn(r.feeGap) : fmtKrwKo(r.feeGap)}</small></td>
<td>${instHtml}</td>
<td>${custHtml}</td>
<td><a class="dl-chip" href="korea-tax-refund.html?${qs}">${isEn ? 'Calc' : '계산'} &rarr;</a></td>
</tr>`;
      })
      .join('\n');

  const buildPassTrs = (isEn) =>
    passRows
      .map((p) => {
        const qs = `pass_days=${p.days}&rides_per_day=4&base_fare=1500&card_cost=3000&arex_dir=2&excluded_rides=0&compare=1#tool`;
        return `<tr>
<td><strong>${isEn ? `${p.days}-Day Tourist Pass` : `관광권 ${p.days}일권`}</strong></td>
<td><strong>${isEn ? fmtKrwEn(p.price) : fmtKrwKo(p.price)}</strong><br><small class="tool-sub">${isEn ? `With new card: ${fmtKrwEn(p.newTotal)}` : `신규 카드 포함 ${fmtKrwKo(p.newTotal)}`}</small></td>
<td>${isEn ? `${p.beNoArexNew} rides (${(p.beNoArexNew / p.days).toFixed(1)}/day)` : `총 ${p.beNoArexNew}회 (일 ${(p.beNoArexNew / p.days).toFixed(1)}회)`}<br><small class="tool-sub">${isEn ? `Reload: ${p.beNoArexReload} rides` : `재충전 시 ${p.beNoArexReload}회`}</small></td>
<td><strong style="color:var(--tone)">${isEn ? `${p.beOutArexNew} city rides (${(p.beOutArexNew / p.days).toFixed(1)}/day)` : `시내 ${p.beOutArexNew}회 (일 ${(p.beOutArexNew / p.days).toFixed(1)}회)`}</strong><br><small class="tool-sub">${isEn ? 'Outbound ICN AREX ₩4,450 free' : '출국 인천공항 하차 4,450원 무료'}</small></td>
<td><strong style="color:#14684f">${isEn ? `Saves ${fmtKrwEn(p.save4dOut)}` : `${fmtKrwKo(p.save4dOut)} 절약`}</strong></td>
<td><a class="dl-chip" href="korea-transit-pass.html?${qs}">${isEn ? 'Compare' : '비교'} &rarr;</a></td>
</tr>`;
      })
      .join('\n');

  const koHtml = renderLookupPage({
    lang: 'ko',
    slug: 'table-korea-travel-vat-pass',
    bodyClass: 'hub-travel',
    themeColor: '#155e8a',
    title: '2026·2027 방한 외국인 면세 환급 구간표(1.5만~500만) & 서울 기후동행카드 관광권 손익분기표 · 하루도구',
    description: `방한 외국인 관광객 부가세 환급 22개 영수증 구간표(15,000원~500만 원 · 매장 즉시환급 <100만/누적 500만 · 공항 세관 확인 ≥75,000원)와 서울 기후동행카드 관광권 1·2·3·5·7일권 티머니 손익분기(출국 인천공항철도 무료 하차 포함)를 한 페이지에서 조회하세요.`,
    datasetName: '2026·2027 대한민국 방한 외국인 부가세 환급표(22구간) & 서울 기후동행카드 관광권 손익분기표',
    variables: ['영수증 결제액', '실제 부가세 환급액', '체감 환급률', '즉시환급 가능 여부', '세관 실물 확인 대상 여부', '기후동행카드 권종별 손익분기 탑승수'],
    hubFile: 'hub-korea-travel.html',
    hubLabel: '방한·국내 여행 플레이북',
    crumbLabel: '면세 환급표 · 기후동행 손익분기표',
    calcFile: 'korea-tax-refund.html',
    navCalcLabel: '방한 면세 환급 계산기',
    kickerBadge: 'MASTER TRAVEL TABLE · VAT REFUND & TRANSIT PASS',
    kickerSub: '영수증 15,000원~500만 원 22구간 환급표 + 서울 기후동행카드 1~7일권 & AREX 출국 무료 손익분기',
    h1: '2026·2027 방한 외국인 면세 환급 구간표 &amp; 서울 기후동행카드 관광권 손익분기표',
    leadHtml: `한국 여행에서 가장 많이 찾는 두 가지 정량 표를 한 페이지에 모았습니다. <strong>(1) 영수증 15,000원~500만 원 22개 구간의 실제 부가세 환급액 · 즉시환급 한도(&lt;100만/총 500만) · 세관 확인 기준(≥75,000원)</strong>과 <strong>(2) 서울 기후동행카드 관광권 1·2·3·5·7일권의 티머니 손익분기 탑승 횟수(인천공항 출국 하차 무료 반영)</strong>를 즉시 확인하세요.`,
    metrics: [
      { label: '10만 원 영수증 환급액', val: fmtKrwKo(r100k.ref), sub: `체감 ${r100k.effPct.toFixed(2)}% · 매장 즉시환급 가능` },
      { label: '100만 원 영수증 (즉시 한도 초과)', val: fmtKrwKo(r1m.ref), sub: '100만 이상 공항 사후환급 · ≥75,000원 세관 확인' },
      { label: '기후동행 3일권 (출국 AREX 포함)', val: `시내 ${p3.beOutArexNew}회 본전`, sub: `10,000+카드 3,000원 · 일 4회 시 ${fmtKrwKo(p3.save4dOut)} 절약` },
      { label: '인천공항철도(AREX) 비대칭 규정', val: '출국 0원 · 입국 4,450원', sub: '서울→ICN 하차 무료 · ICN 탑승 불가(티머니 별도)' },
    ],
    jumps: [
      { href: '#matrix', label: '1. 15,000원~500만 원 면세 환급 구간표 (22구간)' },
      { href: '#pass-table', label: '2. 서울 기후동행카드 1·2·3·5·7일권 손익분기표' },
      { href: 'korea-tax-refund.html', label: '3. 영수증 3장 합산 환급 계산기 열기' },
      { href: '#faq', label: '4. 한국 면세·교통패스 FAQ' },
    ],
    sectionsHtml: `<section class="hub-section" id="matrix" aria-labelledby="sec-matrix">
    <div class="sec-head">
      <span class="sec-eyebrow">Part 1 · Korea Tourist VAT Tax Refund Brackets (22 Tiers)</span>
      <h2 id="sec-matrix">영수증 결제액별 외국인 부가세 실제 환급액 · 즉시환급 · 세관 확인표</h2>
      <p>영수증 1건당 최소 15,000원 이상부터 환급 대상. 매장 즉시환급은 건당 100만 원 미만 &amp; 입국 누적 500만 원 이하, 공항 사후환급은 환급액 75,000원 이상 시 수하물 위탁 전 세관 확인 필수.</p>
    </div>
    <div class="tbl-filter">
      <input id="tblSearch" type="search" placeholder="금액·권종 검색 (예: 50,000원, 100,000원, 1,000,000원, 3일권, 5일권)..." aria-label="면세 환급·교통패스 표 검색" autocomplete="off">
      <span id="tblCount" class="tf-cnt">27 / 27개 구간 표시 중</span>
    </div>
    <div class="hub-table-wrap">
      <table class="hub-table lookup-tbl">
        <caption>2026·2027 한국 외국인 부가세 환급 22개 영수증 구간표<span>각 행 클릭 시 영수증 3장 및 누적 500만 한도 동시 점검</span></caption>
        <thead>
          <tr><th>영수증 결제액</th><th>실제 환급액 (체감율)</th><th>명목 부가세 (수수료·절사)</th><th>매장 즉시환급 한도</th><th>공항 세관 절차</th><th>계산기</th></tr>
        </thead>
        <tbody>
${buildVatTrs(false)}
        </tbody>
      </table>
    </div>
  </section>

  <section class="hub-section" id="pass-table" aria-labelledby="sec-pass">
    <div class="sec-head">
      <span class="sec-eyebrow">Part 2 · Seoul Climate Card Tourist Pass vs. T-money</span>
      <h2 id="sec-pass">서울 기후동행카드 관광권 (1·2·3·5·7일권) 티머니 손익분기표</h2>
      <p>기준: 서울 시내 1회 평균 1,500원 · 신규 실물카드 3,000원 포함 · 인천공항 일반열차(AREX All-Stop 4,450원) 서울→인천공항 출국 하차 무료 반영 · 신분당선 및 입국 AREX는 제외.</p>
    </div>
    <div class="hub-table-wrap">
      <table class="hub-table lookup-tbl">
        <caption>서울 기후동행카드 관광권 5개 권종 손익분기 및 절약액표<span>일 4회 시내 이동 + 출국 AREX 기준 티머니 대비 절약액 비교</span></caption>
        <thead>
          <tr><th>관광권 권종</th><th>권종 요금 (신규 카드 포함)</th><th>시내만 이용 시 본전</th><th>출국 AREX 포함 본전</th><th>일 4회+출국 시 절약액</th><th>계산기</th></tr>
        </thead>
        <tbody>
${buildPassTrs(false)}
        </tbody>
      </table>
    </div>
  </section>`,
    rulesHeading: '방한 여행객이 공항·지하철에서 가장 자주 손해 보는 2가지 함정',
    rules: [
      {
        title: '부가세 환급 75,000원 세관 규칙 & 15,000원 영수증 합산',
        items: [
          '<strong>환급액 75,000원 이상(결제 약 105만 원+):</strong> 항공사 체크인에서 캐리어를 부치기 전에 반드시 3층 출국장 세관 반출 확인대에서 미개봉 물품 확인을 받아야 합니다.',
          '<strong>소액 영수증 묶기:</strong> 12,000원 영수증 2장은 0원이지만 한 매장에서 24,000원 1장으로 결제하면 1,000원 환급됩니다.',
        ],
      },
      {
        title: '기후동행카드 인천공항 비대칭 & 달력 일자(00시~막차) 규칙',
        items: [
          '<strong>입국 T-money · 출국 기후동행:</strong> 인천공항에서는 기후동행카드 탑승이 불가(4,450원 티머니 별도)하지만, 마지막 날 서울역·홍대입구역에서 타서 인천공항 T1/T2에 내리는 출국 편도는 무료입니다.',
          '<strong>24시간이 아닌 달력 날짜 기준:</strong> 밤 9시에 3일권을 개시해도 당일이 1일차로 소진되므로 입국 첫날 밤에는 티머니만 쓰고 다음 날 아침에 개시하세요.',
        ],
      },
    ],
    faqHeading: '방한 면세 환급표 & 기후동행카드 손익분기표 FAQ',
    faqs: [
      {
        q: '한국 부가세는 10%인데 왜 실제 면세 환급률은 5%~7% 수준인가요?',
        aText: '소매가격 110,000원 중 부가세 비중은 원래 10/110(9.09%)이며, 여기서 환급 대행사 수수료(약 1.8~3%p)를 제외한 구간별 정액표를 지급하기 때문입니다.',
        aHtml: '부가세 포함 소매가에서 부가세 비중은 원래 <strong>9.09%(10/110)</strong>이며, 환급 운영사 수수료가 차감된 구간별 정액표(체감 3.3~7.5%)가 적용되기 때문입니다.',
      },
      {
        q: '서울 3일 여행 시 기후동행카드 3일권은 하루에 몇 번 타야 티머니보다 이득인가요?',
        aText: `신규 실물카드(3,000원) 포함 총 13,000원 기준, 시내만 이동하면 총 ${p3.beNoArexNew}회(하루 3회), 마지막 날 인천공항 일반열차 출국 하차(4,450원 무료)까지 활용하면 시내 ${p3.beOutArexNew}회(하루 2회)만 타도 티머니보다 저렴합니다.`,
        aHtml: `신규 카드(3,000원) 포함 13,000원 기준, 시내 단독 이용 시 <strong>총 ${p3.beNoArexNew}회(하루 3회)</strong>, 출국 인천공항 일반열차 무료 하차 포함 시 <strong>시내 ${p3.beOutArexNew}회(하루 2회)</strong>부터 티머니보다 이득입니다.`,
      },
    ],
    footNoteHtml: `<strong>기준 검증 및 면책 안내 (${MODIFIED_DATE} 갱신):</strong> 외국인관광객 부가가치세 특례규정 표준 환급표 및 서울특별시 기후동행카드 관광권 공시 요금 기준입니다.`,
    crossLinks: [
      { href: 'korea-tax-refund.html', label: '방한 면세 환급 계산기 (영수증 3장)' },
      { href: 'korea-transit-pass.html', label: '서울 기후동행카드 vs 티머니 계산기' },
      { href: 'korea-esim-exchange.html', label: '인천공항 환전·ATM vs 트래블카드·eSIM' },
      { href: 'hub-korea-travel.html', label: '방한·국내 여행 플레이북 전체 보기' },
    ],
  });

  const enHtml = renderLookupPage({
    lang: 'en',
    slug: 'table-korea-travel-vat-pass',
    bodyClass: 'hub-travel',
    themeColor: '#155e8a',
    title: '2026–2027 South Korea Tourist VAT Tax Refund Brackets & Seoul Climate Card Break-Even Table | Haru Tools',
    description: `All-in-one South Korea travel cheat sheet: 22-tier Tourist VAT Tax Refund table (₩15,000 to ₩5M · <₩1M/₩5M instant cap · ≥₩75,000 Customs inspection trigger) plus Seoul Climate Card 1/2/3/5/7-Day Pass vs. T-money break-even rides with free outbound Incheon Airport AREX drop-off.`,
    datasetName: '2026–2027 South Korea Tourist VAT Tax Refund Brackets (22 Tiers) & Seoul Climate Card Break-Even Table',
    variables: ['Receipt Amount KRW', 'Actual Tax Refund KRW', 'Effective Refund %', 'Instant Store Refund Eligibility', 'Airport Customs Inspection Trigger', 'Climate Card Break-Even Rides'],
    hubFile: 'hub-korea-travel.html',
    hubLabel: 'Korea Inbound Travel Playbook',
    crumbLabel: 'Korea VAT Refund & Climate Card Table',
    calcFile: 'korea-tax-refund.html',
    navCalcLabel: 'VAT Refund Calculator',
    kickerBadge: 'MASTER TRAVEL TABLE · VAT REFUND & CLIMATE CARD',
    kickerSub: '22 VAT Refund Receipt Tiers (₩15k–₩5M) + Seoul Climate Card 1–7 Day Pass & Free Outbound AREX Math',
    h1: '2026–2027 South Korea Tourist VAT Tax Refund Table &amp; Seoul Climate Card Break-Even Chart',
    leadHtml: `Two essential South Korea visitor lookup charts on one fast page: <strong>(1) Exact VAT Tax Refund payouts across 22 receipt brackets (₩15,000 to ₩5M)</strong> with Instant Store caps (&lt;₩1M single / ₩5M trip) and the <strong>≥₩75,000 airport Customs inspection trigger</strong>, plus <strong>(2) Seoul Climate Card 1/2/3/5/7-Day Pass break-even rides vs. T-money</strong> factoring in free outbound Incheon Airport AREX All-Stop drop-off.`,
    metrics: [
      { label: '₩100,000 Receipt Refund', val: fmtKrwEn(r100k.ref), sub: `${r100k.effPct.toFixed(2)}% eff. · Instant store refund OK` },
      { label: '₩1,000,000 Receipt (Cap)', val: fmtKrwEn(r1m.ref), sub: '≥₩1M requires Airport Kiosk · ≥₩75k Customs check' },
      { label: '3-Day Climate Card (+ICN Out)', val: `${p3.beOutArexNew} City Rides`, sub: `₩10k + ₩3k card · Saves ${fmtKrwEn(p3.save4dOut)} at 4 rides/day` },
      { label: 'ICN AREX Asymmetric Rule', val: 'Outbound ₩0 · Inbound ₩4,450', sub: 'Free drop-off at ICN; cannot board at ICN' },
    ],
    jumps: [
      { href: '#matrix', label: '1. 22-Tier Korea VAT Tax Refund Table' },
      { href: '#pass-table', label: '2. Seoul Climate Card 1–7 Day Break-Even Table' },
      { href: 'korea-tax-refund.html', label: '3. Open 3-Receipt VAT Refund Calculator' },
      { href: '#faq', label: '4. Korea Tax Refund & Climate Card FAQ' },
    ],
    sectionsHtml: `<section class="hub-section" id="matrix" aria-labelledby="sec-matrix">
    <div class="sec-head">
      <span class="sec-eyebrow">Part 1 · Korea Tourist VAT Tax Refund Brackets (22 Tiers)</span>
      <h2 id="sec-matrix">South Korea Tourist VAT Tax Refund Payouts, Instant Caps &amp; Customs Triggers</h2>
      <p>Minimum ₩15,000 per single receipt. Instant store refund covers receipts &lt;₩1,000,000 (₩5,000,000 trip cumulative). Refunds ≥₩75,000 require physical Airport Customs inspection BEFORE bag drop.</p>
    </div>
    <div class="tbl-filter">
      <input id="tblSearch" type="search" placeholder="Filter receipt or pass (e.g. 50,000, 100,000, 1,000,000, 3-Day, 5-Day)..." aria-label="Filter travel tables" autocomplete="off">
      <span id="tblCount" class="tf-cnt">27 / 27 rows shown</span>
    </div>
    <div class="hub-table-wrap">
      <table class="hub-table lookup-tbl">
        <caption>2026–2027 South Korea Tourist VAT Refund Table (₩15k–₩5M)<span>Click Calc on any row to combine up to 3 receipts and check your ₩5M trip limit</span></caption>
        <thead>
          <tr><th>Receipt Spend</th><th>Actual Refund (%)</th><th>Nominal VAT (Fee/Step)</th><th>Instant Store Cap</th><th>Airport Customs Rule</th><th>Live Tool</th></tr>
        </thead>
        <tbody>
${buildVatTrs(true)}
        </tbody>
      </table>
    </div>
  </section>

  <section class="hub-section" id="pass-table" aria-labelledby="sec-pass">
    <div class="sec-head">
      <span class="sec-eyebrow">Part 2 · Seoul Climate Card Tourist Pass vs. T-money</span>
      <h2 id="sec-pass">Seoul Climate Card Tourist Pass (1 / 2 / 3 / 5 / 7-Day) Break-Even Rides</h2>
      <p>Baseline: ₩1,500 avg Seoul ride, ₩3,000 new physical card cost, free outbound AREX All-Stop drop-off at ICN T1/T2 (saves ₩4,450). Inbound AREX &amp; red Shinbundang Line excluded.</p>
    </div>
    <div class="hub-table-wrap">
      <table class="hub-table lookup-tbl">
        <caption>Seoul Climate Card Tourist Pass Break-Even &amp; Savings Matrix<span>Savings column assumes 4 city rides/day + 1 outbound ICN AREX trip vs. pure T-money</span></caption>
        <thead>
          <tr><th>Pass Duration</th><th>Pass Fare (+New Card)</th><th>City-Only Break-Even</th><th>With Outbound AREX</th><th>Savings (4 Rides/d + Out)</th><th>Live Tool</th></tr>
        </thead>
        <tbody>
${buildPassTrs(true)}
        </tbody>
      </table>
    </div>
  </section>`,
    rulesHeading: 'Two Travel Traps to Avoid at Incheon Airport & Seoul Subway',
    rules: [
      {
        title: 'Do NOT Check Bags Before Customs If Refund ≥ ₩75,000',
        items: [
          '<strong>Customs Inspection Trigger:</strong> Any single receipt or combined claim reaching ₩75,000+ in refund (~₩1.05M+ spend) requires showing unused goods to 3F Airport Customs BEFORE checking luggage.',
          '<strong>Combine Basket Items:</strong> Two separate ₩12,000 receipts earn ₩0, whereas one combined ₩24,000 receipt earns ₩1,000.',
        ],
      },
      {
        title: 'Climate Card Calendar-Day & Outbound-Only AREX Rules',
        items: [
          '<strong>Inbound T-money, Outbound Climate Card:</strong> You cannot tap into ICN Airport with a Climate Card (pay ₩4,450 via T-money), yet tapping out at ICN T1/T2 on your departure AREX All-Stop train is ₩0.',
          '<strong>Calendar Days (Not 24h):</strong> Activating a 3-Day pass at 9 PM uses Day 1 immediately—use T-money on a late-night arrival and activate your pass the next morning.',
        ],
      },
    ],
    faqHeading: 'Korea Tourist VAT Tax Refund & Seoul Climate Card FAQ',
    faqs: [
      {
        q: 'Why is a Korea tourist VAT refund 5%–7% instead of 10%?',
        aText: 'Korean retail prices include 10% VAT inside the sticker price, meaning VAT is 10/110 (9.09%) before refund operator fees (~1.8–3 percentage points) and fixed bracket rounding.',
        aHtml: 'Sticker prices already include VAT, so nominal VAT starts at <strong>9.09% (10/110)</strong> before refund agency commission (~1.8–3pp) and fixed step brackets.',
      },
      {
        q: 'How many rides make the 3-Day Seoul Climate Card Tourist Pass worth it?',
        aText: `Including the ₩3,000 card fee (₩13,000 total), you need ${p3.beNoArexNew} city rides (3/day) without airport travel, or just ${p3.beOutArexNew} city rides (2/day) if you also use it for your outbound AREX All-Stop trip to Incheon Airport.`,
        aHtml: `With the ₩3,000 card cost (₩13,000 total), break-even is <strong>${p3.beNoArexNew} city rides (3/day)</strong> city-only, or just <strong>${p3.beOutArexNew} city rides (2/day)</strong> when you include your free outbound AREX drop-off at ICN.`,
      },
    ],
    footNoteHtml: `<strong>Verification &amp; Disclaimer (Updated ${MODIFIED_DATE}):</strong> Reflects official 2026 South Korea Tourist VAT Tax Refund brackets and Seoul Metropolitan Government Climate Card Tourist Pass fares.`,
    crossLinks: [
      { href: 'korea-tax-refund.html', label: 'Korea Tourist VAT Tax Refund Calculator' },
      { href: 'korea-transit-pass.html', label: 'Seoul Climate Card vs. T-money Calculator' },
      { href: 'korea-esim-exchange.html', label: 'Korea Airport FX, ATM & eSIM Calculator' },
      { href: 'hub-korea-travel.html', label: 'Korea Inbound Travel Playbook' },
    ],
  });

  return [
    { path: path.join(ROOT, 'table-korea-travel-vat-pass.html'), html: koHtml },
    { path: path.join(ROOT, 'en/table-korea-travel-vat-pass.html'), html: enHtml },
  ];
}

/* ============================================================================
 * 11. BUILD DATASET #9: 2027 YEAR-END TAX 25% FLOOR & CREDIT MASTER TABLE (KO + EN)
 * ============================================================================ */

function buildYearEndTax2027Tables() {
  const salaries = [
    24e6, 28e6, 30e6, 35e6, 40e6, 45e6, 50e6, 55e6, 60e6, 65e6, 70e6, 72e6,
    75e6, 80e6, 85e6, 90e6, 100e6, 110e6, 120e6, 130e6, 140e6, 150e6, 180e6, 200e6,
  ];
  const rows = salaries.map((sal) => {
    const floor25 = Math.round(sal * 0.25);
    const medFloor3 = Math.round(sal * 0.03);
    const basicCap = sal <= 70e6 ? 3000000 : 2500000;
    const addCap = sal <= 70e6 ? 3000000 : 2000000;
    const margRate = sal <= 28e6 ? 0.066 : sal <= 68e6 ? 0.165 : sal <= 115e6 ? 0.264 : 0.385;
    const irpRate = sal <= 55e6 ? 0.165 : 0.132;
    const irpMax = Math.round(9000000 * irpRate);
    const maxBasicRefund = Math.round(basicCap * margRate);
    const maxFullCardRefund = Math.round((basicCap + addCap) * margRate);
    const gymEligible = sal <= 70e6;
    return {
      sal,
      floor25,
      medFloor3,
      basicCap,
      addCap,
      margRate,
      irpRate,
      irpMax,
      maxBasicRefund,
      maxFullCardRefund,
      gymEligible,
    };
  });

  const r55 = rows.find((r) => r.sal === 55e6);
  const r70 = rows.find((r) => r.sal === 70e6);
  const r100 = rows.find((r) => r.sal === 100e6);

  const koTrs = rows
    .map((r) => {
      const qsYr = `annual_salary=${r.sal}&compare=1#tool`;
      const qsDual = `salary_a=${r.sal}&compare=1#tool`;
      return `<tr>
<td><strong>${fmtManKo(r.sal)}</strong></td>
<td><strong>${fmtKrwKo(r.floor25)}</strong><br><small class="tool-sub">의료비 3% 문턱 ${fmtKrwKo(r.medFloor3)}</small></td>
<td>기본 ${fmtManKo(r.basicCap)} + 추가 ${fmtManKo(r.addCap)}<br><small class="tool-sub">${r.gymEligible ? '수영장·헬스장 30% 대상' : '7,000만 초과 문화·체육 제외'}</small></td>
<td><span class="bench-num">${(r.margRate * 100).toFixed(1)}%</span></td>
<td><strong>${fmtKrwKo(r.irpMax)}</strong><br><small class="tool-sub">900만 × ${(r.irpRate * 100).toFixed(1)}%</small></td>
<td><strong style="color:var(--tone)">${fmtKrwKo(r.maxBasicRefund + r.irpMax)}</strong><br><small class="tool-sub">추가한도 풀달성 시 ${fmtKrwKo(r.maxFullCardRefund + r.irpMax)}</small></td>
<td><a class="dl-chip" href="year-end-tax-refund.html?${qsYr}">환급</a> <a class="dl-chip" href="dual-income-tax-optimizer.html?${qsDual}">맞벌이</a></td>
</tr>`;
    })
    .join('\n');

  const enTrs = rows
    .map((r) => {
      const qsYr = `annual_salary=${r.sal}&compare=1#tool`;
      const qsDual = `salary_a=${r.sal}&compare=1#tool`;
      return `<tr>
<td><strong>${fmtMkrwEn(r.sal)}</strong></td>
<td><strong>${fmtKrwEn(r.floor25)}</strong><br><small class="tool-sub">3% medical floor ${fmtKrwEn(r.medFloor3)}</small></td>
<td>Base ${fmtMkrwEn(r.basicCap)} + Extra ${fmtMkrwEn(r.addCap)}<br><small class="tool-sub">${r.gymEligible ? 'Gym/Pool 30% eligible' : '>₩70M no culture/gym'}</small></td>
<td><span class="bench-num">${(r.margRate * 100).toFixed(1)}%</span></td>
<td><strong>${fmtKrwEn(r.irpMax)}</strong><br><small class="tool-sub">₩9M × ${(r.irpRate * 100).toFixed(1)}%</small></td>
<td><strong style="color:var(--tone)">${fmtKrwEn(r.maxBasicRefund + r.irpMax)}</strong><br><small class="tool-sub">Full extra cap: ${fmtKrwEn(r.maxFullCardRefund + r.irpMax)}</small></td>
<td><a class="dl-chip" href="year-end-tax-refund.html?${qsYr}">Refund</a> <a class="dl-chip" href="dual-income-tax-optimizer.html?${qsDual}">Couple</a></td>
</tr>`;
    })
    .join('\n');

  const koHtml = renderLookupPage({
    lang: 'ko',
    slug: 'table-year-end-tax-2027',
    bodyClass: 'hub-fin',
    themeColor: '#14684f',
    title: '2027년 1월 연말정산(2026귀속) 연봉별 25% 카드 기준선·공제한도·개정 세법 마스터표 (24구간) · 하루도구',
    description: `연봉 2,400만~2억 원 24개 구간별 25% 카드 최저사용선·3% 의료비 문턱·기본/추가 한도·연금 IRP(16.5%/13.2%) 최대 환급액과 2027년 1월 홈택스 신고 개정사항(자녀 25/55/95만 · 수영장/헬스장 30% · 결혼 50/100만 · 초1~2 예체능 15% · 주말부부 월세)을 한눈에 조회하세요.`,
    datasetName: '2027년 1월 연말정산(2026귀속) 연봉별 25% 카드 기준선 · 의료비 3% · IRP 한도 마스터표 (24구간)',
    variables: ['총급여액', '25% 카드 최저사용선', '3% 의료비 공제 문턱', '기본 및 추가 카드공제 한도', 'IRP 900만 최대 세액공제', '카드+IRP 최대 환급 잠재액'],
    hubFile: 'hub-finance-tax.html',
    hubLabel: '금융·절세 플레이북',
    crumbLabel: '2027 연말정산 25%·개정 공제표',
    calcFile: 'year-end-tax-refund.html',
    navCalcLabel: '연말정산 환급 계산기',
    kickerBadge: 'MASTER LOOKUP TABLE · JAN 2027 HOMETAX FILING · 24 TIERS',
    kickerSub: '2026귀속(2027.1월 신고) 자녀 25/55/95만 · 수영장·헬스장 30% · 결혼 50/100만 · 초1~2 예체능 15%',
    h1: '2027년 1월 연말정산(2026귀속) 연봉별 25% 카드 기준선 · 공제 한도표 (24구간)',
    leadHtml: `<strong>1월 15일 국세청 홈택스 연말정산 간소화</strong>를 앞두고 연봉 <strong>2,400만 원~2억 원 24개 구간</strong>의 <strong>카드 25% 문턱 · 의료비 3% 문턱 · 총급여 7,000만 원 한도 절벽 · IRP 5,500만 원 공제율 절벽(16.5% vs 13.2%)</strong>과 <strong>2026귀속 vs 2027지출 개정 세법 비교표</strong>를 한 페이지에 정리했습니다. 맞벌이 부부는 <a href="dual-income-tax-optimizer.html">맞벌이 몰아주기 최적화기</a>에서 8가지 배분 조합을 바로 계산하세요.`,
    metrics: [
      { label: '연봉 5,500만 (16.5% IRP 상한)', val: `25% 문턱 ${fmtKrwKo(r55.floor25)}`, sub: `기본 300만 + IRP 148.5만 = 최대 ${fmtKrwKo(r55.maxBasicRefund + r55.irpMax)}` },
      { label: '연봉 7,000만 (한도·체육 절벽)', val: `25% 문턱 ${fmtKrwKo(r70.floor25)}`, sub: '7,000만 초과 시 기본 250만 · 추가 200만 · 헬스/수영장 제외' },
      { label: '연봉 1억 (26.4% 한계세율)', val: `25% 문턱 ${fmtKrwKo(r100.floor25)}`, sub: `의료비 3% 문턱 ${fmtKrwKo(r100.medFloor3)} · IRP 118.8만` },
      { label: '2026귀속 핵심 인상 세액공제', val: '자녀 25·55·95만 / 결혼 50만', sub: '수영장·헬스장 30% · 초1~2 예체능 15% · 주말부부 각자 월세' },
    ],
    jumps: [
      { href: '#matrix', label: '1. 연봉 2,400만~2억 25% 문턱·환급표 (24구간)' },
      { href: '#law-diff', label: '2. 2026귀속(2027.1월 신고) vs 2027지출 개정표' },
      { href: 'dual-income-tax-optimizer.html', label: '3. 맞벌이 카드·의료비·부양가족 8조합 최적화' },
      { href: '#faq', label: '4. 2027 연말정산 FAQ' },
    ],
    sectionsHtml: `<section class="hub-section" id="matrix" aria-labelledby="sec-matrix">
    <div class="sec-head">
      <span class="sec-eyebrow">Part 1 · 24 Salary Tiers (₩24M – ₩200M)</span>
      <h2 id="sec-matrix">총급여별 카드 25% 최저사용선 · 의료비 3% 문턱 · IRP 최대 환급액표</h2>
      <p>검색창에 본인 연봉 숫자(예: <code>5500</code>, <code>6300만</code>, <code>8500</code>)를 치면 근접 구간 선형 추정과 맞춤 계산 버튼이 바로 열립니다.</p>
    </div>
    <div class="tbl-filter">
      <input id="tblSearch" type="search" placeholder="연봉 숫자 검색 (예: 5500, 7,000만, 8500, 1억)..." aria-label="연말정산 연봉 구간 검색" autocomplete="off">
      <span id="tblCount" class="tf-cnt">24 / 24개 구간 표시 중</span>
    </div>
    <div class="hub-table-wrap">
      <table class="hub-table lookup-tbl">
        <caption>2027년 1월 연말정산 총급여별 25% 문턱·한도·최대 환급액표<span>우측 버튼으로 개인 환급 계산 또는 맞벌이 8조합 최적화 즉시 실행</span></caption>
        <thead>
          <tr><th>총급여 (세전−비과세)</th><th>25% 카드 문턱 (의료비 3%)</th><th>카드 기본+추가 한도</th><th>추정 한계세율</th><th>IRP 900만 최대 환급</th><th>카드기본+IRP 최대 환급</th><th>맞춤 계산</th></tr>
        </thead>
        <tbody>
${koTrs}
        </tbody>
      </table>
    </div>
  </section>

  <section class="hub-section" id="law-diff" aria-labelledby="sec-diff">
    <div class="sec-head">
      <span class="sec-eyebrow">Part 2 · Jan 2027 Filing vs. 2027 Spend Tax Law Changes</span>
      <h2 id="sec-diff">2026귀속(2027년 1월 신고) vs 2027년 지출(2028년 1월 신고) 핵심 세법 변화표</h2>
      <p>혼동하기 쉬운 “이번 2027년 1월 홈택스 신고 반영 항목”과 “2027년 1월 1일 이후 지출·지급분 적용 항목”을 정확히 구분했습니다.</p>
    </div>
    <div class="hub-table-wrap">
      <table class="hub-table lookup-tbl">
        <caption>2026귀속 연말정산 및 2027년 시행 세법 개정 대조표<span>국세청 소득세법·조세특례제한법 개정 기준</span></caption>
        <thead>
          <tr><th>공제 · 세목 항목</th><th>2026귀속 (2027.1월 홈택스 신고)</th><th>2027년 지출·지급분 (2027.1.1 시행)</th><th>실전 체크포인트</th></tr>
        </thead>
        <tbody>
          <tr><td><strong>자녀세액공제</strong></td><td><strong>1명 25만 · 2명 55만 · 3명 95만 원</strong> (+40만/명)</td><td>동일 유지 (출산·입양 30/50/70만 별도)</td><td>2026 경과규정 만 9세 이상(기본공제 대상)</td></tr>
          <tr><td><strong>수영장·체력단련장 소득공제</strong></td><td>총급여 7,000만 이하 <strong>30%</strong> (추가한도 300만 합산)</td><td>지속 적용 (PT·강습 혼재 시 <strong>50%</strong>만 인정)</td><td>지정 체육시설 가맹점 결제분 홈택스 자동 반영</td></tr>
          <tr><td><strong>결혼세액공제</strong></td><td>2024~2026 혼인신고 <strong>1인 50만 (부부 100만)</strong></td><td>2027년 <strong>100만 원 결혼장려금</strong> 체계로 전환</td><td>생애 1회 · 초혼/재혼 무관 · 맞벌이 각자 신청</td></tr>
          <tr><td><strong>초1~2 예체능 학원비</strong></td><td>만 9세 미만(초1~2) <strong>15% 교육비 세액공제</strong> (300만 한도)</td><td>지속 적용 (카드공제와 중복 여부 유의)</td><td>미취학 아동에서 초등 저학년까지 확대 적용</td></tr>
          <tr><td><strong>맞벌이 주말부부 월세공제</strong></td><td>무주택 주말부부 <strong>각자 신청</strong> (부부 합산 <strong>1,000만 한도</strong>)</td><td>2027년 지출분부터 합산 한도 <strong>1,400만 원</strong> 확대</td><td>총급여 8,000만 이하 · 세대주/세대원 요건 확인</td></tr>
          <tr><td><strong>프리랜서 원천징수율</strong></td><td>2026년 지급분 기존 <strong>3.3%</strong> 유지</td><td>2027.1.1 이후 지급분 <strong>2.2% 인하</strong> (일부업종 제외)</td><td>5월 종소세 최종세율 불변 → 예비비 +1.1%p 보관</td></tr>
        </tbody>
      </table>
    </div>
  </section>`,
    rulesHeading: '연말정산 환급액을 결정짓는 2대 핵심 임계선',
    rules: [
      {
        title: '5,500만 · 7,000만 · 8,000만 총급여 3대 절벽',
        items: [
          '<strong>5,500만 원 절벽 (IRP 세액공제율):</strong> 총급여 5,500만 원 이하는 16.5%(900만 납입 시 148.5만 원), 초과 시 13.2%(118.8만 원)로 29.7만 원 차이가 납니다.',
          '<strong>7,000만 원 절벽 (카드 한도 + 수영장·헬스장):</strong> 총급여 7,000만 원을 넘으면 기본한도 300만→250만, 추가한도 300만→200만으로 줄고 도서·공연·수영장·헬스장 30% 공제도 제외됩니다.',
          '<strong>8,000만 원 절벽 (월세 세액공제):</strong> 무주택 세대주/맞벌이 주말부부의 월세 15%(5,500만 이하 17%) 세액공제는 총급여 8,000만 원 이하가 상한입니다.',
        ],
      },
      {
        title: '맞벌이 부부 3대 몰아주기 황금 법칙',
        items: [
          '<strong>부양가족·자녀 기본공제:</strong> 원칙적으로 한계세율이 높은 고소득 배우자에게 배정해 1인당 150만 원 소득공제 효율을 극대화합니다.',
          '<strong>의료비(총급여 3% 문턱):</strong> 총급여가 낮은 배우자에게 몰아야 3% 문턱을 쉽게 넘어 15% 세액공제 대상 금액이 커집니다.',
          '<strong>신용·체크카드(총급여 25% 문턱):</strong> 연봉 격차가 크면 저소득 배우자 카드로 25%를 먼저 돌파하는 쪽이 유리하지만, 한계세율 역전 구간에서는 반드시 <a href="dual-income-tax-optimizer.html">맞벌이 8조합 최적화기</a>로 전수 계산해야 정확합니다.',
        ],
      },
    ],
    faqHeading: '2027년 1월 연말정산 마스터표 자주 묻는 질문',
    faqs: [
      {
        q: '수영장·헬스장(체력단련장) 이용료와 PT 비용은 연말정산에서 얼마나 공제되나요?',
        aText: '총급여 7,000만 원 이하 근로자가 지정 체육시설에 결제한 이용료는 30% 소득공제(도서·공연·전통시장·대중교통 추가한도 300만 원 합산)가 적용되며, 시설이용료와 구분되지 않는 PT·강습 비용은 결제액의 50%만 시설이용료로 인정됩니다.',
        aHtml: '총급여 <strong>7,000만 원 이하</strong> 근로자의 지정 수영장·헬스장 시설이용료는 <strong>30% 소득공제</strong>(추가한도 300만 원 통합)가 적용되며, 시설이용료와 혼재된 <strong>PT·강습 비용은 50%</strong>만 인정됩니다.',
      },
      {
        q: '2026년에 결혼했는데 결혼세액공제는 부부가 각각 받을 수 있나요?',
        aText: '네. 2024~2026년 중 혼인신고를 마친 부부는 맞벌이인 경우 각각 50만 원씩 합산 최대 100만 원의 결혼세액공제를 생애 1회 적용받을 수 있습니다.',
        aHtml: '네. 2024~2026년 혼인신고를 마친 부부는 맞벌이 시 <strong>각자 50만 원씩 부부 합산 최대 100만 원</strong>의 결혼세액공제를 생애 1회 받을 수 있습니다.',
      },
    ],
    footNoteHtml: `<strong>기준 검증 및 면책 안내 (${MODIFIED_DATE} 갱신):</strong> 국세청 소득세법·조세특례제한법 2026귀속(2027년 1월 연말정산) 및 2027년 시행 개정 세법 기준입니다. 실제 환급액은 연간 기납부세액을 한도로 합니다.`,
    crossLinks: [
      { href: 'year-end-tax-refund.html', label: '연말정산 카드 25%·자녀·결혼 환급 계산기' },
      { href: 'dual-income-tax-optimizer.html', label: '맞벌이 연말정산 8조합 몰아주기 최적화기' },
      { href: 'table-salary-net-pay.html', label: '2027 연봉 실수령액표 (34구간)' },
      { href: 'pension-irp-tax.html', label: '연금저축·IRP 900만 세액공제 계산기' },
      { href: 'hub-finance-tax.html', label: '금융·절세 플레이북 전체 보기' },
    ],
  });

  const enHtml = renderLookupPage({
    lang: 'en',
    slug: 'table-year-end-tax-2027',
    bodyClass: 'hub-fin',
    themeColor: '#14684f',
    title: '2027 Korea Year-End Tax Settlement 25% Card Floor, Caps & Tax Law Changes Table (24 Tiers) | Haru Tools',
    description: `Complete 24-bracket South Korea Year-End Tax Settlement (Jan 2027 Hometax filing for 2026 income) lookup table from ₩24M to ₩200M: 25% card threshold, 3% medical floor, ₩70M cap cliff, ₩55M IRP credit cliff (16.5% vs 13.2%), plus Child (₩250k/550k/950k), Marriage (₩500k/1M), and 30% Gym/Pool rules.`,
    datasetName: '2027 South Korea Year-End Tax Settlement 25% Card Threshold, Deduction Caps & Tax Changes Table (24 Tiers)',
    variables: ['Annual Gross Salary KRW', '25% Card Spend Threshold', '3% Medical Expense Floor', 'Card Base & Extra Caps', 'IRP 9M Max Tax Credit', 'Max Card + IRP Refund'],
    hubFile: 'hub-korea-tax-finance.html',
    hubLabel: 'Korea Tax & Finance Playbook',
    crumbLabel: '2027 Year-End Tax & 25% Table',
    calcFile: 'year-end-tax-refund.html',
    navCalcLabel: 'Year-End Tax Calculator',
    kickerBadge: 'MASTER LOOKUP TABLE · JAN 2027 HOMETAX FILING · 24 TIERS',
    kickerSub: '2026 Tax Year (Jan 2027 Filing): Child ₩250k/550k/950k · Gym/Pool 30% · Marriage ₩500k/1M',
    h1: '2027 Korea Year-End Tax Settlement 25% Card Floor &amp; Statutory Credit Table (₩24M – ₩200M)',
    leadHtml: `Prepare for Korea’s <strong>January 15, 2027 Hometax Year-End Tax Simplification</strong> across <strong>24 salary brackets (₩24M to ₩200M)</strong>—showing exact <strong>25% card thresholds, 3% medical floors, the ₩70M cap cliff, and the ₩55M IRP credit cliff</strong> alongside a side-by-side table of 2026 tax year vs. 2027 spend law changes. Dual-income couples can optimize all 8 deduction splits in our <a href="dual-income-tax-optimizer.html">Dual-Income Tax Optimizer</a>.`,
    metrics: [
      { label: '₩55M Salary (16.5% IRP Cliff)', val: `25% Floor ${fmtKrwEn(r55.floor25)}`, sub: `₩3M base + ₩1.485M IRP = up to ${fmtKrwEn(r55.maxBasicRefund + r55.irpMax)}` },
      { label: '₩70M Salary (Cap & Gym Cliff)', val: `25% Floor ${fmtKrwEn(r70.floor25)}`, sub: '>₩70M cuts card caps (2.5M/2M) & excludes 30% gym/pool' },
      { label: '₩100M Salary (26.4% Bracket)', val: `25% Floor ${fmtKrwEn(r100.floor25)}`, sub: `3% medical floor ${fmtKrwEn(r100.medFloor3)} · IRP ₩1.188M` },
      { label: 'Jan 2027 Raised Credits', val: 'Child ₩250k–950k / Marry ₩500k', sub: 'Gym/Pool 30% · Elem Gr 1–2 arts/sports 15% · Weekend rent' },
    ],
    jumps: [
      { href: '#matrix', label: '1. 24-Tier 25% Floor & Max Refund Table' },
      { href: '#law-diff', label: '2. Jan 2027 Filing vs. 2027 Spend Changes' },
      { href: 'dual-income-tax-optimizer.html', label: '3. Dual-Income 8-Combo Deduction Optimizer' },
      { href: '#faq', label: '4. Korea Year-End Tax FAQ' },
    ],
    sectionsHtml: `<section class="hub-section" id="matrix" aria-labelledby="sec-matrix">
    <div class="sec-head">
      <span class="sec-eyebrow">Part 1 · 24 Salary Tiers (₩24M – ₩200M)</span>
      <h2 id="sec-matrix">Korea 25% Card Floor, 3% Medical Floor &amp; IRP Max Refund by Salary</h2>
      <p>Type any salary (e.g. <code>55M</code>, <code>63M</code>, <code>85000000</code>) to linearly interpolate your bracket and launch the calculator pre-filled.</p>
    </div>
    <div class="tbl-filter">
      <input id="tblSearch" type="search" placeholder="Filter or type exact salary (e.g. 55M, 70M, 85M, 120M)..." aria-label="Filter year-end tax salary tier" autocomplete="off">
      <span id="tblCount" class="tf-cnt">24 / 24 rows shown</span>
    </div>
    <div class="hub-table-wrap">
      <table class="hub-table lookup-tbl">
        <caption>2027 Korea Year-End Tax Settlement Master Table (24 Salary Tiers)<span>Click Refund or Couple on any row to pre-fill interactive calculators</span></caption>
        <thead>
          <tr><th>Gross Salary</th><th>25% Card Floor (3% Medical)</th><th>Card Base + Extra Caps</th><th>Est. Marginal Rate</th><th>IRP ₩9M Max Credit</th><th>Max Base Card + IRP</th><th>Live Tools</th></tr>
        </thead>
        <tbody>
${enTrs}
        </tbody>
      </table>
    </div>
  </section>

  <section class="hub-section" id="law-diff" aria-labelledby="sec-diff">
    <div class="sec-head">
      <span class="sec-eyebrow">Part 2 · Jan 2027 Filing vs. 2027 Spend Tax Law Changes</span>
      <h2 id="sec-diff">2026 Tax Year (Jan 2027 Hometax) vs. 2027 Spend / Payout Statutory Changes</h2>
      <p>Distinguish rules active right now for the January 2027 Hometax filing from changes taking effect on January 1, 2027 spending and payouts.</p>
    </div>
    <div class="hub-table-wrap">
      <table class="hub-table lookup-tbl">
        <caption>Korea 2026 Tax Year vs. 2027 Statutory Tax Comparison<span>Verified against NTS Income Tax Act &amp; RSTA amendments</span></caption>
        <thead>
          <tr><th>Tax Provision</th><th>2026 Tax Year (Jan 2027 Filing)</th><th>2027 Spend / Payout (From Jan 1, 2027)</th><th>Key Filing Detail</th></tr>
        </thead>
        <tbody>
          <tr><td><strong>Child Tax Credit</strong></td><td><strong>₩250k (1) · ₩550k (2) · ₩950k (3)</strong> (+₩400k/child)</td><td>Same (Birth/adoption ₩300k/500k/700k separate)</td><td>Applies to dependent children (age ≥9 in 2026 transition)</td></tr>
          <tr><td><strong>Gym &amp; Swimming Pool</strong></td><td><strong>30%</strong> deduction for salary &le;₩70M (₩3M extra cap)</td><td>Continues (mixed PT/lesson fees count at <strong>50%</strong>)</td><td>Auto-reported on Hometax for registered facilities</td></tr>
          <tr><td><strong>Marriage Tax Credit</strong></td><td><strong>₩500k/person (₩1.0M/couple)</strong> for 2024–2026 reg.</td><td>Transitions to <strong>₩1.0M Marriage Cash Grant</strong></td><td>Once in a lifetime; both working spouses claim ₩500k each</td></tr>
          <tr><td><strong>Elem Gr 1–2 Arts/Sports</strong></td><td><strong>15%</strong> education credit (under age 9 · ₩3M/child cap)</td><td>Continues</td><td>Expanded from preschool to elementary grades 1–2</td></tr>
          <tr><td><strong>Weekend Couple Rent Credit</strong></td><td>Both non-homeowner spouses claim (<strong>₩10M combined</strong>)</td><td>Combined rent cap expands to <strong>₩14M</strong> for 2027 spend</td><td>Salary &le;₩80M; 15% credit (17% if &le;₩55M)</td></tr>
          <tr><td><strong>Freelancer Withholding</strong></td><td><strong>3.3%</strong> on 2026 payouts</td><td>Cut to <strong>2.2%</strong> on payouts on/after Jan 1, 2027</td><td>May global tax unchanged → save +1.1%p more reserve</td></tr>
        </tbody>
      </table>
    </div>
  </section>`,
    rulesHeading: 'Three Salary Cliffs & Dual-Income Splitting Rules',
    rules: [
      {
        title: 'The ₩55M, ₩70M & ₩80M Gross Salary Cliffs',
        items: [
          '<strong>₩55M IRP Cliff:</strong> Pension Savings / IRP tax credit drops from 16.5% (₩1.485M max) to 13.2% (₩1.188M max) at ₩55,000,001.',
          '<strong>₩70M Card &amp; Gym Cliff:</strong> Base card cap drops from ₩3.0M to ₩2.5M, extra cap from ₩3.0M to ₩2.0M, and 30% gym/pool/culture eligibility ends.',
          '<strong>₩80M Monthly Rent Cliff:</strong> Eligibility for Korea’s 15%/17% Wolse monthly rent tax credit ends above ₩80M gross salary.',
        ],
      },
      {
        title: 'Optimal Dual-Income Deduction Allocation Rules',
        items: [
          '<strong>Dependents &amp; Child Credits:</strong> Generally assign to the higher-bracket spouse to multiply ₩1.5M deductions by 26.4%–38.5%.',
          '<strong>Medical Expenses (3% Floor):</strong> Concentrate on the lower-earning spouse so spending clears 3% of salary sooner.',
          '<strong>Cards (25% Floor):</strong> Lower-earner clears 25% faster, yet marginal bracket gaps can flip the winner—test all 8 splits in <a href="dual-income-tax-optimizer.html">Dual-Income Tax Optimizer</a>.',
        ],
      },
    ],
    faqHeading: '2027 Korea Year-End Tax Settlement FAQ',
    faqs: [
      {
        q: 'Are gym memberships and personal training (PT) deductible in Korea’s Jan 2027 tax filing?',
        aText: 'Yes for employees earning ₩70M KRW or less: registered gym and swimming pool facility fees qualify for a 30% deduction inside the ₩3M extra cap. Bundled PT/lesson packages where facility fees are not itemized count at 50% of the payment.',
        aHtml: 'Yes for employees earning <strong>₩70M KRW or less</strong>: registered gym and swimming pool facility fees qualify at <strong>30%</strong> (inside the ₩3M extra cap), while bundled PT/lesson fees count at <strong>50%</strong>.',
      },
      {
        q: 'Can foreign workers in Korea claim the 25% card deduction, child credit, and gym deduction?',
        aText: 'Foreign residents filing under Korea’s standard progressive tax rates qualify for card deductions, gym/pool deductions, and child/IRP credits. However, expats electing the 19% (20.9% effective) Foreign Worker Flat Tax forfeit all deductions and credits.',
        aHtml: 'Foreign residents filing under standard progressive rates qualify for card, gym/pool, IRP, and child credits. Those electing the <strong>19% Foreign Flat Tax</strong> forfeit all deductions—verify in <a href="expat-flat-tax-breakeven.html">Expat 19% Flat Tax Break-Even</a>.',
      },
    ],
    footNoteHtml: `<strong>Verification &amp; Disclaimer (Updated ${MODIFIED_DATE}):</strong> Reflects Korea NTS Income Tax Act and RSTA rules for 2026-attribution (Jan 2027 filing) and 2027 statutory revisions. Final refund is capped by total tax withheld during the tax year.`,
    crossLinks: [
      { href: 'year-end-tax-refund.html', label: 'Korea Year-End Tax Refund Calculator' },
      { href: 'dual-income-tax-optimizer.html', label: 'Dual-Income Couple Tax Deduction Optimizer' },
      { href: 'table-salary-net-pay.html', label: '2027 Korea Net Salary Table (34 Brackets)' },
      { href: 'expat-flat-tax-breakeven.html', label: 'Expat 19% Flat Tax Break-Even' },
      { href: 'hub-korea-tax-finance.html', label: 'Korea Tax & Finance Playbook' },
    ],
  });

  return [
    { path: path.join(ROOT, 'table-year-end-tax-2027.html'), html: koHtml },
    { path: path.join(ROOT, 'en/table-year-end-tax-2027.html'), html: enHtml },
  ];
}

/* ============================================================================
 * 12. BUILD DATASET #10: IRP RETIREMENT ANNUITY CAP & 30/40/50% TAX CUT TABLE
 * ============================================================================ */

function buildIrpAnnuityTables() {
  const yearSchedule = [];
  for (let yr = 1; yr <= 10; yr++) {
    const denom = 11 - yr;
    const capPct = (1.2 / denom) * 100;
    const ex200m = Math.round((200000000 / denom) * 1.2);
    yearSchedule.push({
      yrLabelKo: `${yr}년 차`,
      yrLabelEn: `Year ${yr}`,
      formulaKo: `계좌잔액 ÷ ${denom} × 120%`,
      formulaEn: `Balance ÷ ${denom} × 120%`,
      capPctStr: `${capPct.toFixed(1)}%`,
      ex200m,
      cutKo: '30% 감면 (70% 과세)',
      cutEn: '30% Cut (Pay 70%)',
    });
  }
  yearSchedule.push({
    yrLabelKo: '11~20년 차',
    yrLabelEn: 'Years 11–20',
    formulaKo: '연간 인출 한도 폐지 (무제한)',
    formulaEn: 'Annual Cap Lifted (Uncapped)',
    capPctStr: '100%',
    ex200m: 200000000,
    cutKo: '40% 감면 (60% 과세)',
    cutEn: '40% Cut (Pay 60%)',
  });
  yearSchedule.push({
    yrLabelKo: '21년 차 이상 (20년 초과)',
    yrLabelEn: 'Year 21+ (Over 20 Yrs)',
    formulaKo: '연간 인출 한도 폐지 (무제한)',
    formulaEn: 'Annual Cap Lifted (Uncapped)',
    capPctStr: '100%',
    ex200m: 200000000,
    cutKo: '50% 감면 (50% 과세)',
    cutEn: '50% Cut (Pay 50%)',
  });

  const balances = [
    30e6, 40e6, 50e6, 60e6, 70e6, 80e6, 90e6, 100e6, 120e6, 140e6,
    150e6, 180e6, 200e6, 250e6, 300e6, 350e6, 400e6, 450e6, 500e6, 600e6,
  ];
  const balRows = balances.map((b) => calcSevTax110(b, 15));
  const r100 = balRows.find((r) => r.grossSev === 100e6);
  const r200 = balRows.find((r) => r.grossSev === 200e6);
  const r300 = balRows.find((r) => r.grossSev === 300e6);
  const r500 = balRows.find((r) => r.grossSev === 500e6);

  const buildBalTrs = (isEn) =>
    balRows
      .map((r) => {
        const w3m = Math.round((r.grossSev / 15) * 3);
        const qsSev = `service_days=5475&three_mo_wage=${w3m}&three_mo_days=90&annual_bonus=0&unused_leave_pay=0&ordinary_daily=0&compare=1#tool`;
        return `<tr>
<td><strong>${isEn ? fmtMkrwEn(r.grossSev) : fmtManKo(r.grossSev)}</strong></td>
<td><strong>${isEn ? fmtKrwEn(r.totTax) : fmtKrwKo(r.totTax)}</strong> <span class="bench-num">${r.effRate.toFixed(2)}%</span></td>
<td>${isEn ? fmtKrwEn(r.tax30) : fmtKrwKo(r.tax30)}<br><small class="tool-sub">${isEn ? `Saves ${fmtKrwEn(r.save30)}` : `-${fmtKrwKo(r.save30)} 절세`}</small></td>
<td>${isEn ? fmtKrwEn(r.tax40) : fmtKrwKo(r.tax40)}<br><small class="tool-sub">${isEn ? `Saves ${fmtKrwEn(r.save40)}` : `-${fmtKrwKo(r.save40)} 절세`}</small></td>
<td><strong style="color:var(--tone)">${isEn ? fmtKrwEn(r.tax50) : fmtKrwKo(r.tax50)}</strong><br><small class="tool-sub">${isEn ? `Saves ${fmtKrwEn(r.save50)}` : `-${fmtKrwKo(r.save50)} 절세`}</small></td>
<td><a class="dl-chip" href="severance-pay.html?${qsSev}">${isEn ? 'Calc Tax' : '퇴직세'} &rarr;</a></td>
</tr>`;
      })
      .join('\n');

  const buildYrTrs = (isEn) =>
    yearSchedule
      .map(
        (y) => `<tr>
<td><strong>${escHtml(isEn ? y.yrLabelEn : y.yrLabelKo)}</strong></td>
<td><code>${escHtml(isEn ? y.formulaEn : y.formulaKo)}</code></td>
<td><strong>${escHtml(y.capPctStr)}</strong></td>
<td>${isEn ? fmtKrwEn(y.ex200m) : fmtKrwKo(y.ex200m)}</td>
<td><strong style="color:var(--tone)">${escHtml(isEn ? y.cutEn : y.cutKo)}</strong></td>
</tr>`
      )
      .join('\n');

  const koHtml = renderLookupPage({
    lang: 'ko',
    slug: 'table-irp-retirement-annuity',
    bodyClass: 'hub-fin',
    themeColor: '#234e94',
    title: '2026·2027 IRP 퇴직금 연금수령한도(1~11년차+) & 퇴직소득세 30%·40%·50% 감면 마스터표 (3천만~6억) · 하루도구',
    description: `퇴직금 3,000만~6억 원(15년 근속 기준) 20개 구간의 일시금 퇴직소득세 vs IRP 연금수령 30%(1~10년차)·40%(11~20년차)·50%(21년차+) 감면 절세액과 연차별 연금수령한도 산식(잔액÷(11−연차)×120%)을 한눈에 조회하세요. 퇴직금 2억 원 시 21년차+ 50% 감면으로 ${fmtKrwKo(r200.save50)} 절세.`,
    datasetName: '2026·2027 IRP 퇴직금 연금수령한도 & 퇴직소득세 30/40/50% 감면 마스터 조회표 (20개 구간)',
    variables: ['퇴직금 원금', '일시금 퇴직소득세', 'IRP 1~10년차 30% 감면 세액', 'IRP 11~20년차 40% 감면 세액', 'IRP 21년차+ 50% 감면 세액', '연차별 연금수령한도 비율'],
    hubFile: 'hub-finance-tax.html',
    hubLabel: '금융·절세 플레이북',
    crumbLabel: 'IRP 퇴직연금 수령한도·감면표',
    calcFile: 'severance-pay.html',
    navCalcLabel: '퇴직금·IRP 계산기',
    kickerBadge: 'MASTER RETIREMENT TABLE · 30% / 40% / 50% TAX CUT · 20 TIERS',
    kickerSub: '소득세법 이연퇴직소득 연금수령한도(÷(11−n)×120%) · 1~10년차 30% · 11~20년차 40% · 21년차+ 50% 감면',
    h1: '2026·2027 IRP 퇴직금 연금수령한도 &amp; 퇴직소득세 30%·40%·50% 감면표 (3,000만 ~ 6억)',
    leadHtml: `퇴직금을 일시금으로 깰 때와 만 55세 이후 IRP 연금으로 나눠 받을 때의 세금 차이를 <strong>퇴직금 3,000만 원~6억 원 20개 구간(15년 근속 기준)</strong>과 <strong>연차별(1~21년 차+) 연금수령한도 공식</strong>으로 정리했습니다. 특히 <strong>20년 초과(21년 차 이상) 장기·종신 연금수령 시 퇴직소득세 50% 감면</strong>이 적용되며, 퇴직소득 원금은 <strong>사적연금 연 1,500만 원 한도와 건보료에 합산되지 않습니다</strong>.`,
    metrics: [
      { label: '퇴직금 1억 (15년 근속)', val: `일시세 ${fmtKrwKo(r100.totTax)}`, sub: `30% -${fmtManKo(r100.save30)} · 40% -${fmtManKo(r100.save40)} · 50% -${fmtManKo(r100.save50)}` },
      { label: '퇴직금 2억 (15년 근속)', val: `일시세 ${fmtKrwKo(r200.totTax)}`, sub: `50% 감면 시 최대 ${fmtKrwKo(r200.save50)} 절세` },
      { label: '퇴직금 3억 (15년 근속)', val: `일시세 ${fmtKrwKo(r300.totTax)}`, sub: `50% 감면 시 최대 ${fmtKrwKo(r300.save50)} 절세` },
      { label: '퇴직금 5억 (15년 근속)', val: `일시세 ${fmtKrwKo(r500.totTax)}`, sub: `50% 감면 시 최대 ${fmtKrwKo(r500.save50)} 절세` },
    ],
    jumps: [
      { href: '#matrix', label: '1. 퇴직금 3,000만~6억 30/40/50% 감면표 (20구간)' },
      { href: '#cap-schedule', label: '2. IRP 1~11년차+ 연금수령한도 산식표' },
      { href: 'severance-pay.html', label: '3. 내 근속연수·상여금 퇴직소득세 정밀 계산' },
      { href: 'retirement-pension-nhis.html', label: '4. 은퇴 건보 피부양자(2,000만) 방어 시뮬레이터' },
    ],
    sectionsHtml: `<section class="hub-section" id="matrix" aria-labelledby="sec-matrix">
    <div class="sec-head">
      <span class="sec-eyebrow">Part 1 · Severance Balance Tiers (₩30M – ₩600M · 15-Yr Tenure)</span>
      <h2 id="sec-matrix">퇴직금 규모별 일시금 퇴직소득세 vs IRP 연금 30%·40%·50% 감면 절세표</h2>
      <p>기준: 세법상 근속연수 15년(근속연수공제 2,750만 원) · 지방소득세 10% 포함. 퇴직금 원금을 검색창에 치면(예: <code>1.5억</code>, <code>25000만</code>) 선형 보간과 계산기 이동이 가능합니다.</p>
    </div>
    <div class="tbl-filter">
      <input id="tblSearch" type="search" placeholder="퇴직금 금액·연차 검색 (예: 1억, 2억, 3억, 5년 차, 11년 차)..." aria-label="IRP 퇴직금 규모 검색" autocomplete="off">
      <span id="tblCount" class="tf-cnt">32 / 32개 구간 표시 중</span>
    </div>
    <div class="hub-table-wrap">
      <table class="hub-table lookup-tbl">
        <caption>퇴직금 3,000만~6억 원(15년 근속) 일시금 vs IRP 30·40·50% 감면 세액표<span>우측 버튼으로 내 실제 근속일수·상여금 조건 그대로 재계산</span></caption>
        <thead>
          <tr><th>퇴직금 원금</th><th>일시금 퇴직소득세 (실효율)</th><th>IRP 1~10년차 (-30%)</th><th>IRP 11~20년차 (-40%)</th><th>IRP 21년차+ (-50%)</th><th>상세 계산</th></tr>
        </thead>
        <tbody>
${buildBalTrs(false)}
        </tbody>
      </table>
    </div>
  </section>

  <section class="hub-section" id="cap-schedule" aria-labelledby="sec-cap">
    <div class="sec-head">
      <span class="sec-eyebrow">Part 2 · Statutory IRP Annual Withdrawal Cap Schedule</span>
      <h2 id="sec-cap">IRP 연금수령연차별(1~21년 차+) 연간 인출 한도 &amp; 퇴직소득세 감면율표</h2>
      <p>연금수령한도(<code>계좌평가액 ÷ (11 − 연금수령연차) × 120%</code>) 이내 인출분만 퇴직소득세 감면이 적용되며, 한도를 초과해 뽑으면 초과분은 퇴직소득세 100% 원상 과세됩니다.</p>
    </div>
    <div class="hub-table-wrap">
      <table class="hub-table lookup-tbl">
        <caption>소득세법 시행령 제40조의2 연차별 IRP 연금수령한도 및 감면율표<span>잔액 2억 원 기준 연간 인출 가능 상한 예시 포함</span></caption>
        <thead>
          <tr><th>연금수령 연차</th><th>법정 연간 한도 산식</th><th>잔액 대비 연간 한도율</th><th>잔액 2억 시 연 한도</th><th>퇴직소득세 감면율</th></tr>
        </thead>
        <tbody>
${buildYrTrs(false)}
        </tbody>
      </table>
    </div>
  </section>`,
    rulesHeading: 'IRP 퇴직금 인출 전 반드시 알아야 할 2가지 핵심 절세 팁',
    rules: [
      {
        title: '연금수령연차 카운트 팁 & 퇴직소득 원금의 건보료 0원 효과',
        items: [
          '<strong>만 55세 ‘소액 개시’ 연차 쌓기:</strong> 만 55세에 연간 10만 원 등 소액이라도 연금 개시 신청을 해 두면 매년 연금수령연차가 1년씩 올라가 실제 목돈이 필요한 11년 차(40%)·21년 차(50%) 감면과 한도 폐지에 빠르게 도달합니다.',
          '<strong>건보 피부양자 &amp; 1,500만 원 한도 완전 제외:</strong> IRP에 이체한 퇴직금 원금(이연퇴직소득)은 건강보험 피부양자 소득(연 2,000만)에도, 사적연금 1,500만 원 저율과세 한도에도 전혀 합산되지 않습니다(<a href="retirement-pension-nhis.html">은퇴 건보료 계산기</a>).',
        ],
      },
      {
        title: 'IRP 퇴직소득 인출 순서 (법정 비과세 → 퇴직원금 → 세액공제분)',
        items: [
          '<strong>세법상 자동 유리 순서:</strong> IRP에서 연금을 뽑을 때 (1) 세액공제 안 받은 원금(0%) → (2) 이연퇴직소득 원금(30/40/50% 감면 · 건보 0원) → (3) 세액공제 납입분+운용수익(연 1,500만 이하 3.3~5.5%) 순서로 인출됩니다.',
          '<strong>운용수익(1,500만 한도) 관리:</strong> 퇴직금 원금이 모두 소진된 뒤 운용수익 구간에 진입할 때부터는 연간 1,500만 원 이하로 인출 속도를 맞춰야 16.5% 세금 절벽을 피할 수 있습니다.',
        ],
      },
    ],
    faqHeading: 'IRP 퇴직연금 수령한도 & 30·40·50% 감면표 FAQ',
    faqs: [
      {
        q: '퇴직소득세 50% 감면은 정확히 언제부터 적용되나요?',
        aText: 'IRP 계좌에서 연금수령연차가 20년을 초과하는 21년 차 인출분부터(또는 종신계약 요건 충족 시) 이연퇴직소득세의 50%가 감면되어 원래 퇴직소득세의 절반만 납부합니다.',
        aHtml: 'IRP 연금수령연차가 <strong>20년을 초과하는 21년 차 인출분</strong>부터(또는 종신연금 요건 충족 시) 퇴직소득세의 <strong>50%</strong>가 감면됩니다(1~10년차 30%, 11~20년차 40%).',
      },
      {
        q: 'IRP에서 퇴직금을 연금으로 받으면 건강보험 피부양자에서 탈락하나요?',
        aText: '아니요. 국민연금·공무원연금 등 공적연금은 100% 건보 피부양자 소득에 합산되지만, 개인형 IRP와 연금저축에서 나오는 퇴직소득 및 사적연금은 현재 건강보험료 산정 소득에서 전액 제외(0원)됩니다.',
        aHtml: '아니요. 공적연금은 피부양자 소득(연 2,000만)에 100% 합산되지만, <strong>IRP 퇴직연금과 사적연금은 건보료 소득에서 0원으로 제외</strong>됩니다.',
      },
    ],
    footNoteHtml: `<strong>기준 검증 및 면책 안내 (${MODIFIED_DATE} 갱신):</strong> 소득세법 제48조(퇴직소득 근속연수공제)·제129조(연금소득 원천징수 30%/40%/50% 감면) 및 시행령 제40조의2(연금수령한도) 기준입니다. 실제 세액은 개인별 근속연수에 따라 달라집니다.`,
    crossLinks: [
      { href: 'severance-pay.html', label: '퇴직금·퇴직소득세·IRP 정산 계산기' },
      { href: 'retirement-pension-nhis.html', label: '은퇴 사적연금 1,500만·건보 피부양자 계산기' },
      { href: 'pension-irp-tax.html', label: '연금저축·IRP 900만 세액공제 계산기' },
      { href: 'table-year-end-tax-2027.html', label: '2027 연말정산 25% 기준선·공제표' },
      { href: 'hub-finance-tax.html', label: '금융·절세 플레이북 전체 보기' },
    ],
  });

  const enHtml = renderLookupPage({
    lang: 'en',
    slug: 'table-irp-retirement-annuity',
    bodyClass: 'hub-fin',
    themeColor: '#234e94',
    title: '2026–2027 Korea IRP Retirement Annuity Withdrawal Cap & 30%/40%/50% Severance Tax Cut Table | Haru Tools',
    description: `Compare Korea lump-sum retirement income tax vs. IRP annuity 30% (Years 1–10), 40% (Years 11–20), and 50% (Year 21+) tax discounts across 20 severance tiers (₩30M–₩600M, 15-yr tenure) plus the exact annual IRP withdrawal cap formula (Balance ÷ (11 − Year) × 120%).`,
    datasetName: '2026–2027 South Korea IRP Retirement Annuity Withdrawal Cap & 30/40/50% Severance Tax Cut Table',
    variables: ['Gross Severance Principal KRW', 'Lump-Sum Retirement Tax', 'IRP Years 1-10 Tax (-30%)', 'IRP Years 11-20 Tax (-40%)', 'IRP Year 21+ Tax (-50%)', 'Annual IRP Withdrawal Cap %'],
    hubFile: 'hub-korea-tax-finance.html',
    hubLabel: 'Korea Tax & Finance Playbook',
    crumbLabel: 'IRP Annuity Cap & Tax Cut Table',
    calcFile: 'severance-pay.html',
    navCalcLabel: 'Severance & IRP Calculator',
    kickerBadge: 'MASTER RETIREMENT TABLE · 30% / 40% / 50% TAX CUT · 20 TIERS',
    kickerSub: 'Korea Income Tax Act IRP Annuity Cap (÷(11−n)×120%) · Yrs 1–10 (-30%) · Yrs 11–20 (-40%) · Yr 21+ (-50%)',
    h1: '2026–2027 Korea IRP Severance Annuity Cap &amp; 30%/40%/50% Tax Reduction Table',
    leadHtml: `See exactly how much Korean retirement income tax you save by rolling severance into an <strong>Individual Retirement Pension (IRP)</strong> and drawing it as an annuity from age 55+ across <strong>20 severance balances (₩30M–₩600M, 15-yr tenure)</strong>—including Korea’s <strong>50% tax discount starting in Year 21+</strong> and the 10-year annual withdrawal cap formula. Deferred severance principal also counts as <strong>₩0 toward NHIS health insurance</strong> and the ₩15M private pension cliff.`,
    metrics: [
      { label: '₩100M Severance (15 Yrs)', val: `Lump Tax ${fmtKrwEn(r100.totTax)}`, sub: `Saves 30% ${fmtMkrwEn(r100.save30)} · 40% ${fmtMkrwEn(r100.save40)} · 50% ${fmtMkrwEn(r100.save50)}` },
      { label: '₩200M Severance (15 Yrs)', val: `Lump Tax ${fmtKrwEn(r200.totTax)}`, sub: `Up to ${fmtKrwEn(r200.save50)} saved at 50% discount` },
      { label: '₩300M Severance (15 Yrs)', val: `Lump Tax ${fmtKrwEn(r300.totTax)}`, sub: `Up to ${fmtKrwEn(r300.save50)} saved at 50% discount` },
      { label: '₩500M Severance (15 Yrs)', val: `Lump Tax ${fmtKrwEn(r500.totTax)}`, sub: `Up to ${fmtKrwEn(r500.save50)} saved at 50% discount` },
    ],
    jumps: [
      { href: '#matrix', label: '1. ₩30M–₩600M Severance 30/40/50% Tax Table' },
      { href: '#cap-schedule', label: '2. Years 1–21+ Annual Withdrawal Cap Formula' },
      { href: 'severance-pay.html', label: '3. Calculate Your Exact Tenure & Severance Tax' },
      { href: 'retirement-pension-nhis.html', label: '4. Retirement NHIS Dependent Shield Calculator' },
    ],
    sectionsHtml: `<section class="hub-section" id="matrix" aria-labelledby="sec-matrix">
    <div class="sec-head">
      <span class="sec-eyebrow">Part 1 · Severance Balance Tiers (₩30M – ₩600M · 15-Yr Tenure)</span>
      <h2 id="sec-matrix">Lump-Sum Retirement Tax vs. IRP Annuity 30% / 40% / 50% Discount Table</h2>
      <p>Baseline: 15-year service tenure (₩27.5M service deduction) including 10% local income tax. Type any balance (e.g. <code>150M</code>, <code>250M</code>) to interpolate and launch the calculator.</p>
    </div>
    <div class="tbl-filter">
      <input id="tblSearch" type="search" placeholder="Filter balance or year (e.g. 100M, 200M, 300M, Year 5, Year 11)..." aria-label="Filter IRP balance tier" autocomplete="off">
      <span id="tblCount" class="tf-cnt">32 / 32 rows shown</span>
    </div>
    <div class="hub-table-wrap">
      <table class="hub-table lookup-tbl">
        <caption>Korea Severance Lump-Sum vs. IRP 30/40/50% Annuity Tax Table (15-Yr Tenure)<span>Click Calc Tax on any row to adjust exact service days and bonuses</span></caption>
        <thead>
          <tr><th>Severance Balance</th><th>Lump-Sum Tax (Eff. %)</th><th>IRP Yrs 1–10 (-30%)</th><th>IRP Yrs 11–20 (-40%)</th><th>IRP Yr 21+ (-50%)</th><th>Live Tool</th></tr>
        </thead>
        <tbody>
${buildBalTrs(true)}
        </tbody>
      </table>
    </div>
  </section>

  <section class="hub-section" id="cap-schedule" aria-labelledby="sec-cap">
    <div class="sec-head">
      <span class="sec-eyebrow">Part 2 · Statutory IRP Annual Withdrawal Cap Schedule</span>
      <h2 id="sec-cap">IRP Annual Pension Withdrawal Cap &amp; Tax Reduction Schedule (Years 1–21+)</h2>
      <p>Withdrawals within <code>Account Balance ÷ (11 − Year) × 120%</code> receive the statutory tax cut; excess withdrawals forfeit the discount and pay 100% of original retirement income tax.</p>
    </div>
    <div class="hub-table-wrap">
      <table class="hub-table lookup-tbl">
        <caption>Korea Income Tax Act Enforcement Decree Art. 40-2 IRP Cap Schedule<span>Includes sample annual ceiling on a ₩200M account balance</span></caption>
        <thead>
          <tr><th>Annuity Year</th><th>Statutory Cap Formula</th><th>Annual Cap %</th><th>Example Cap (₩200M)</th><th>Severance Tax Discount</th></tr>
        </thead>
        <tbody>
${buildYrTrs(true)}
        </tbody>
      </table>
    </div>
  </section>`,
    rulesHeading: 'Two Key IRP Annuity Mechanics in South Korea',
    rules: [
      {
        title: 'Start the Annuity Clock Early at Age 55 & Keep NHIS at ₩0',
        items: [
          '<strong>Small-Amount Year Counter:</strong> Initiating even a minimal annual annuity withdrawal at age 55 advances your annuity year counter every calendar year toward Year 11 (uncapped + 40% cut) and Year 21 (50% cut).',
          '<strong>Excluded from NHIS &amp; ₩15M Private Pension Cliff:</strong> Deferred severance principal drawn from an IRP counts as ₩0 toward Korea’s ₩20M NHIS Dependent cap and does not consume your ₩15M low-tax private pension quota (<a href="retirement-pension-nhis.html">Retirement NHIS Simulator</a>).',
        ],
      },
      {
        title: 'Tax-Favorable Statutory Withdrawal Order Inside an IRP',
        items: [
          '<strong>Favorable Default Order:</strong> Korea draws IRP funds in the order: (1) non-tax-credited principal (0% tax) → (2) deferred severance principal (30%/40%/50% cut, 0 NHIS) → (3) tax-credited contributions &amp; earnings (3.3%–5.5% up to ₩15M/yr).',
          '<strong>Expat Permanent Departure Exception:</strong> Foreign employees permanently leaving Korea can bypass mandatory IRP lock-up and receive lump-sum severance directly into a regular Korean bank account.',
        ],
      },
    ],
    faqHeading: 'Korea IRP Annuity Cap & 30/40/50% Tax Cut FAQ',
    faqs: [
      {
        q: 'When does Korea’s 50% retirement income tax reduction apply on IRP payouts?',
        aText: 'Withdrawals of deferred severance principal inside an IRP receive a 30% tax cut in Years 1–10, 40% in Years 11–20, and 50% starting in Year 21 (over 20 annuity years) or qualifying life annuities.',
        aHtml: 'Deferred severance withdrawals receive <strong>30% off in Years 1–10</strong>, <strong>40% off in Years 11–20</strong>, and <strong>50% off starting in Year 21+</strong> (over 20 annuity years).',
      },
      {
        q: 'Does drawing IRP severance annuities affect Korean NHIS Dependent status?',
        aText: 'No. While public pensions (NPS) count 100% toward Korea’s ₩20M NHIS Dependent income ceiling, private IRP and Pension Savings payouts currently count as ₩0 for NHIS eligibility and premiums.',
        aHtml: 'No. Public pensions count 100% toward the ₩20M NHIS Dependent cap, whereas <strong>IRP and Pension Savings payouts count as ₩0 for NHIS</strong>.',
      },
    ],
    footNoteHtml: `<strong>Verification &amp; Disclaimer (Updated ${MODIFIED_DATE}):</strong> Reflects Korea Income Tax Act Art. 48 (service-year deduction), Art. 129 (30%/40%/50% annuity tax cuts), and Enforcement Decree Art. 40-2 (annual withdrawal cap).`,
    crossLinks: [
      { href: 'severance-pay.html', label: 'Korea Severance Pay & Tax Calculator' },
      { href: 'retirement-pension-nhis.html', label: 'Retirement Pension 15M & NHIS Shield' },
      { href: 'pension-irp-tax.html', label: 'Korea Pension Savings & IRP Tax Credit' },
      { href: 'table-year-end-tax-2027.html', label: '2027 Year-End Tax 25% Floor Table' },
      { href: 'hub-korea-tax-finance.html', label: 'Korea Tax & Finance Playbook' },
    ],
  });

  return [
    { path: path.join(ROOT, 'table-irp-retirement-annuity.html'), html: koHtml },
    { path: path.join(ROOT, 'en/table-irp-retirement-annuity.html'), html: enHtml },
  ];
}

/* ============================================================================
 * 13. WRITE ALL 20 PAGES (UTF-8 NO BOM) + SANITY VALIDATION
 * ============================================================================ */

const outputs = [
  ...buildSalaryTables(),
  ...buildSoleVsCorpTables(),
  ...buildHomeAcqTaxTables(),
  ...buildLlmFinOpsTables(),
  ...buildGiftTaxTables(),
  ...buildDepositInterestTables(),
  ...buildExpatTaxVisaTables(),
  ...buildKoreaTravelTables(),
  ...buildYearEndTax2027Tables(),
  ...buildIrpAnnuityTables(),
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
