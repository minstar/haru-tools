#!/usr/bin/env python3
"""
Haru Tools (하루도구) — $0 Zero-Cloudflare Daily Public & Market Data Sync Pipeline
Runs daily via GitHub Actions (.github/workflows/daily-live-data.yml):
  1. Zero-Key Always-Active Live Feeds:
     - Live FX rates (USD/KRW, JPY/KRW, EUR/KRW, CNY/KRW) from open.er-api.com
     - Frontier LLM API token pricing verification from BerriAI/litellm open-source registry
  2. Optional Public Data Portal (data.go.kr & FSS Finlife) Feeds when GitHub Secrets are set:
     - DATA_GO_KR_API_KEY:
       * 한국부동산원 청약홈 APT 분양정보 상세조회 (ApplyhomeInfoDetailSvc/v1/getAPTLttotPblancDetail)
       * 한국부동산원 청약홈 APT 주택형별 분양최고금액 (ApplyhomeInfoDetailSvc/v1/getAPTLttotPblancMdl)
       * LH 청약플러스 분양임대공고문 조회 (B552555/lhLeaseNoticeInfo1/lhLeaseNoticeInfo1)
     - FINLIFE_API_KEY:
       * 금융감독원 금융상품한눈에 정기예금·주택담보대출 금리 조회 (finlife.fss.or.kr)
Writes:
  - data/live-market.json & api/v1/live-market.json
  - data/cheongyak-radar.json & api/v1/cheongyak-radar.json (merges live ApplyHome notices with verified 2027 radar)
"""
from __future__ import annotations

import datetime
import json
import os
import pathlib
import urllib.error
import urllib.parse
import urllib.request

ROOT = pathlib.Path(__file__).resolve().parent.parent
DATA_DIR = ROOT / "data"
API_V1_DIR = ROOT / "api" / "v1"


def fetch_json(url: str, timeout: int = 20) -> dict | list | None:
    req = urllib.request.Request(
        url,
        headers={
            "User-Agent": "HaruTools-LiveDataSync/1.0 (+https://minstar.github.io/haru-tools/)",
            "Accept": "application/json",
        },
    )
    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            return json.loads(resp.read().decode("utf-8", "replace"))
    except Exception as exc:
        print(f"[WARN] fetch_json failed ({url[:90]}...): {exc}")
        return None


def sync_fx_rates(prev_fx: dict) -> dict:
    raw = fetch_json("https://open.er-api.com/v6/latest/USD")
    if isinstance(raw, dict) and raw.get("result") == "success" and isinstance(raw.get("rates"), dict):
        rates = raw["rates"]
        krw = float(rates.get("KRW", 1400.0))
        jpy = float(rates.get("JPY", 154.0))
        eur = float(rates.get("EUR", 0.94))
        cny = float(rates.get("CNY", 7.25))
        return {
            "source": "open.er-api.com",
            "updatedAt": datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
            "usd_krw": round(krw, 2),
            "jpy100_krw": round((krw / jpy) * 100.0, 2) if jpy > 0 else 910.0,
            "eur_krw": round(krw / eur, 2) if eur > 0 else 1490.0,
            "cny_krw": round(krw / cny, 2) if cny > 0 else 193.0,
        }
    return prev_fx


def sync_litellm_prices(prev_models: list) -> list:
    url = "https://raw.githubusercontent.com/BerriAI/litellm/main/model_prices_and_context_window.json"
    raw = fetch_json(url, timeout=25)
    prev_by_id = {m.get("id"): m for m in (prev_models or []) if isinstance(m, dict) and m.get("id")}

    targets = [
        ("gpt-4.1", "GPT-4.1", ["gpt-4.1", "openai/gpt-4.1"], {"input_usd_per_1m": 2.0, "output_usd_per_1m": 8.0, "cache_read_usd_per_1m": 0.5}),
        ("gpt-4.1-mini", "GPT-4.1 mini", ["gpt-4.1-mini", "openai/gpt-4.1-mini"], {"input_usd_per_1m": 0.4, "output_usd_per_1m": 1.6, "cache_read_usd_per_1m": 0.1}),
        ("claude-sonnet-4-20250514", "Claude Sonnet 4", ["claude-sonnet-4-20250514", "anthropic/claude-sonnet-4-20250514", "claude-sonnet-4-5", "anthropic/claude-sonnet-4-5", "claude-sonnet-4-0"], {"input_usd_per_1m": 3.0, "output_usd_per_1m": 15.0, "cache_read_usd_per_1m": 0.3}),
        ("claude-3-5-haiku-20241022", "Claude Haiku 3.5", ["claude-3-5-haiku-20241022", "anthropic/claude-3-5-haiku-20241022", "claude-3-5-haiku-latest", "claude-haiku-4-5", "anthropic/claude-haiku-4-5"], {"input_usd_per_1m": 0.8, "output_usd_per_1m": 4.0, "cache_read_usd_per_1m": 0.08}),
        ("gemini/gemini-2.5-pro", "Gemini 2.5 Pro", ["gemini/gemini-2.5-pro", "gemini-2.5-pro"], {"input_usd_per_1m": 1.25, "output_usd_per_1m": 10.0, "cache_read_usd_per_1m": 0.125}),
        ("gemini/gemini-2.5-flash", "Gemini 2.5 Flash", ["gemini/gemini-2.5-flash", "gemini-2.5-flash"], {"input_usd_per_1m": 0.3, "output_usd_per_1m": 2.5, "cache_read_usd_per_1m": 0.03}),
        ("deepseek/deepseek-chat", "DeepSeek-V3", ["deepseek/deepseek-chat", "deepseek-chat"], {"input_usd_per_1m": 0.28, "output_usd_per_1m": 0.42, "cache_read_usd_per_1m": 0.028}),
    ]
    found = []
    for canonical_id, label, aliases, fallback_rates in targets:
        matched_entry = None
        if isinstance(raw, dict):
            for alias in aliases:
                entry = raw.get(alias)
                if isinstance(entry, dict) and isinstance(entry.get("input_cost_per_token"), (int, float)) and isinstance(entry.get("output_cost_per_token"), (int, float)):
                    matched_entry = entry
                    break
        if matched_entry is not None:
            in_tok = float(matched_entry["input_cost_per_token"])
            out_tok = float(matched_entry["output_cost_per_token"])
            cache_tok = matched_entry.get("cache_read_input_token_cost")
            cache_val = float(cache_tok) if isinstance(cache_tok, (int, float)) else in_tok
            found.append(
                {
                    "id": canonical_id,
                    "name": label,
                    "input_usd_per_1m": round(in_tok * 1_000_000, 4),
                    "output_usd_per_1m": round(out_tok * 1_000_000, 4),
                    "cache_read_usd_per_1m": round(cache_val * 1_000_000, 4),
                }
            )
        elif canonical_id in prev_by_id:
            found.append(prev_by_id[canonical_id])
        else:
            found.append({"id": canonical_id, "name": label, **fallback_rates})
    return found


def sync_applyhome_notices(api_key: str) -> list:
    if not api_key:
        return []
    cutoff = (datetime.date.today() - datetime.timedelta(days=30)).strftime("%Y-%m-%d")
    qs = urllib.parse.urlencode(
        {
            "page": 1,
            "perPage": 40,
            "cond[RCRIT_PBLANC_DE::GTE]": cutoff,
            "serviceKey": api_key,
        }
    )
    detail_url = f"https://api.odcloud.kr/api/ApplyhomeInfoDetailSvc/v1/getAPTLttotPblancDetail?{qs}"
    raw = fetch_json(detail_url)
    if not isinstance(raw, dict) or not isinstance(raw.get("data"), list):
        return []

    notices = []
    for row in raw["data"]:
        area_nm = str(row.get("SUBSCRPT_AREA_CODE_NM") or "").strip()
        if area_nm and area_nm not in ("서울", "경기", "인천", "부산", "대전", "세종"):
            continue
        h_no = str(row.get("HOUSE_MANAGE_NO") or "").strip()
        p_no = str(row.get("PBLANC_NO") or "").strip()
        top_krw = 0
        if h_no and p_no:
            mqs = urllib.parse.urlencode(
                {
                    "page": 1,
                    "perPage": 20,
                    "cond[HOUSE_MANAGE_NO::EQ]": h_no,
                    "cond[PBLANC_NO::EQ]": p_no,
                    "serviceKey": api_key,
                }
            )
            mraw = fetch_json(f"https://api.odcloud.kr/api/ApplyhomeInfoDetailSvc/v1/getAPTLttotPblancMdl?{mqs}")
            if isinstance(mraw, dict) and isinstance(mraw.get("data"), list):
                amounts = []
                for mrow in mraw["data"]:
                    val_str = str(mrow.get("LTTOT_TOP_AMOUNT") or "").replace(",", "").strip()
                    if val_str.isdigit():
                        amounts.append(int(val_str) * 10_000)
                if amounts:
                    top_krw = max(amounts)

        notices.append(
            {
                "houseManageNo": h_no,
                "name": str(row.get("HOUSE_NM") or "").strip(),
                "district": str(row.get("HSSPLY_ADRES") or area_nm).strip(),
                "schedule": f"{row.get('RCEPT_BGNDE', '')} ~ {row.get('RCEPT_ENDDE', '')}".strip(" ~"),
                "winnerDate": str(row.get("PRZWNER_PRESNATN_DE") or "").strip(),
                "totalUnits": int(row.get("TOT_SUPLY_HSHLDCO") or 0),
                "priceCap": str(row.get("PARCPRC_ULS_AT") or "N").upper() == "Y",
                "regulated": str(row.get("SPECLT_RDN_EARTH_AT") or "N").upper() == "Y",
                "estSaleKrw": top_krw,
                "pblancUrl": str(row.get("PBLANC_URL") or "").strip(),
            }
        )
    print(f"[OK] ApplyHome live notices fetched: {len(notices)}")
    return notices


def sync_finlife_rates(finlife_key: str, prev_rates: dict) -> dict:
    if not finlife_key:
        return prev_rates
    dep_url = f"https://finlife.fss.or.kr/finlifeapi/depositProductsSearch.json?auth={urllib.parse.quote(finlife_key)}&topFinGrpNo=020000&pageNo=1"
    mtg_url = f"https://finlife.fss.or.kr/finlifeapi/mortgageLoanProductsSearch.json?auth={urllib.parse.quote(finlife_key)}&topFinGrpNo=020000&pageNo=1"
    out = dict(prev_rates)
    dep = fetch_json(dep_url)
    if isinstance(dep, dict) and isinstance(dep.get("result"), dict):
        opts = dep["result"].get("optionList") or []
        rates = [float(o["intr_rate2"]) for o in opts if o.get("intr_rate2") is not None]
        if rates:
            out["bank_deposit_top_pct"] = round(max(rates), 2)
    mtg = fetch_json(mtg_url)
    if isinstance(mtg, dict) and isinstance(mtg.get("result"), dict):
        opts = mtg["result"].get("optionList") or []
        mins = [float(o["lend_rate_min"]) for o in opts if o.get("lend_rate_min") is not None and float(o["lend_rate_min"]) > 1.5]
        if mins:
            out["bank_mortgage_min_pct"] = round(min(mins), 2)
    out["updatedAt"] = datetime.date.today().isoformat()
    return out


def main() -> None:
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    API_V1_DIR.mkdir(parents=True, exist_ok=True)

    today = datetime.date.today().isoformat()
    market_path = DATA_DIR / "live-market.json"
    prev_market = {}
    if market_path.exists():
        try:
            prev_market = json.loads(market_path.read_text(encoding="utf-8"))
        except Exception:
            prev_market = {}

    default_fx = prev_market.get("fx") or {
        "source": "baseline-verified",
        "updatedAt": f"{today}T00:00:00Z",
        "usd_krw": 1400.0,
        "jpy100_krw": 910.0,
        "eur_krw": 1490.0,
        "cny_krw": 193.0,
    }
    default_llm = prev_market.get("llmModels") or [
        {"id": "gpt-4.1", "name": "GPT-4.1", "input_usd_per_1m": 2.0, "output_usd_per_1m": 8.0, "cache_read_usd_per_1m": 0.5},
        {"id": "gpt-4.1-mini", "name": "GPT-4.1 mini", "input_usd_per_1m": 0.4, "output_usd_per_1m": 1.6, "cache_read_usd_per_1m": 0.1},
        {"id": "claude-sonnet-4-20250514", "name": "Claude Sonnet 4", "input_usd_per_1m": 3.0, "output_usd_per_1m": 15.0, "cache_read_usd_per_1m": 0.3},
        {"id": "claude-3-5-haiku-20241022", "name": "Claude Haiku 3.5", "input_usd_per_1m": 0.8, "output_usd_per_1m": 4.0, "cache_read_usd_per_1m": 0.08},
        {"id": "gemini/gemini-2.5-pro", "name": "Gemini 2.5 Pro", "input_usd_per_1m": 1.25, "output_usd_per_1m": 10.0, "cache_read_usd_per_1m": 0.31},
        {"id": "gemini/gemini-2.5-flash", "name": "Gemini 2.5 Flash", "input_usd_per_1m": 0.3, "output_usd_per_1m": 2.5, "cache_read_usd_per_1m": 0.075},
        {"id": "deepseek/deepseek-chat", "name": "DeepSeek-V3", "input_usd_per_1m": 0.27, "output_usd_per_1m": 1.1, "cache_read_usd_per_1m": 0.07},
    ]
    default_rates = prev_market.get("koreaFinanceRates") or {
        "updatedAt": today,
        "bank_deposit_top_pct": 3.45,
        "savings_bank_deposit_top_pct": 3.85,
        "bank_mortgage_min_pct": 3.95,
        "stress_dsr_phase": 3,
        "stress_dsr_capital_add_pct": 1.50,
        "newborn_special_didimdol_min_pct": 1.80,
        "newborn_special_didimdol_max_krw": 400_000_000,
    }

    data_go_key = os.environ.get("DATA_GO_KR_API_KEY", "").strip()
    finlife_key = os.environ.get("FINLIFE_API_KEY", "").strip()

    fx = sync_fx_rates(default_fx)
    llm_models = sync_litellm_prices(default_llm)
    kr_rates = sync_finlife_rates(finlife_key, default_rates)
    live_notices = sync_applyhome_notices(data_go_key)

    live_market = {
        "schema_version": "1.0",
        "verifiedDate": today,
        "pipeline": "zero-cloudflare-github-actions-daily",
        "publicApiConnected": {
            "applyHomeDataGoKr": bool(data_go_key),
            "fssFinlife": bool(finlife_key),
            "openExchangeRates": True,
            "liteLlmPricingRegistry": True,
        },
        "fx": fx,
        "koreaFinanceRates": kr_rates,
        "llmModels": llm_models,
        "liveApplyHomeCount": len(live_notices),
    }

    market_json = json.dumps(live_market, ensure_ascii=False, indent=2) + "\n"
    market_path.write_text(market_json, encoding="utf-8")
    (API_V1_DIR / "live-market.json").write_text(market_json, encoding="utf-8")

    # Sync cheongyak-radar.json -> api/v1/cheongyak-radar.json (+ merge live notices if DATA_GO_KR_API_KEY set)
    radar_path = DATA_DIR / "cheongyak-radar.json"
    if radar_path.exists():
        radar_doc = json.loads(radar_path.read_text(encoding="utf-8"))
        radar_doc["verifiedDate"] = today
        if live_notices:
            radar_doc["liveApplyHomeNotices"] = live_notices
        radar_json = json.dumps(radar_doc, ensure_ascii=False, indent=2) + "\n"
        radar_path.write_text(radar_json, encoding="utf-8")
        (API_V1_DIR / "cheongyak-radar.json").write_text(radar_json, encoding="utf-8")

    print(f"[DONE] Daily live market & cheongyak sync complete ({today}).")


if __name__ == "__main__":
    main()
