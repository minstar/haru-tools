/**
 * Haru Tools — $0 Serverless Agent & Visitor Telemetry Collector (Cloudflare Workers + D1 Free Tier)
 *
 * Dual-Mode Architecture:
 * 1. Standalone Beacon & Dashboard API (works immediately via https://haru-stats.<you>.workers.dev):
 *    - POST /api/stats/collect       -> Receives zero-PII client beacons from tool.js & haru.js
 *    - GET  /api/stats/pixel.gif     -> Optional 1x1 noscript fallback pixel
 *    - GET  /api/stats/summary?days= -> Serves aggregated SQL metrics to /stats.html
 * 2. Transparent Edge Bot Logger (when attached as a Worker Route on your Custom Domain in Cloudflare Free DNS):
 *    - Intercepts non-JS Search Agent & CLI fetches (OAI-SearchBot, ChatGPT-User, PerplexityBot, ClaudeBot,
 *      Google-Extended, Googlebot, Bingbot, Naver Yeti, curl, python-httpx, MCP, etc.) hitting /llms.txt,
 *      /api/v1/*, /en/*, and /*.html, logs asynchronously via ctx.waitUntil() with 0ms latency impact,
 *      and proxies straight to origin (GitHub Pages).
 */

const BOT_PATTERNS = [
  ['openai', 'OAI-SearchBot', /OAI-SearchBot/i],
  ['openai', 'ChatGPT-User', /ChatGPT-User/i],
  ['openai', 'GPTBot', /GPTBot/i],
  ['perplexity', 'PerplexityBot', /PerplexityBot/i],
  ['perplexity', 'Perplexity-User', /Perplexity-User/i],
  ['anthropic', 'Claude-SearchBot', /Claude-SearchBot/i],
  ['anthropic', 'Claude-User', /Claude-User/i],
  ['anthropic', 'ClaudeBot', /ClaudeBot|anthropic-ai/i],
  ['google', 'Google-Extended', /Google-Extended|GoogleOther/i],
  ['google', 'Mediapartners-AdSense', /Mediapartners-Google|AdsBot-Google/i],
  ['google', 'Googlebot', /Googlebot/i],
  ['microsoft', 'Bingbot', /bingbot|adidxbot/i],
  ['naver', 'Naver-Yeti', /Yeti/i],
  ['apple', 'Applebot', /Applebot/i],
  ['brave', 'Brave-Crawler', /Brave/i],
  ['ai_search', 'Exa-Tavily-Jina', /ExaBot|Tavily|Firecrawl|Jina|CCBot|YouBot|Phind/i],
  ['cli_sdk', 'Python-HTTP', /python-httpx|python-requests|aiohttp|urllib/i],
  ['cli_sdk', 'Node-MCP-Fetch', /node-fetch|undici|axios|haru-tools-mcp/i],
  ['cli_sdk', 'cURL-Go-CLI', /\bcurl\/|Go-http-client|Wget/i]
];

const GIF_1X1 = new Uint8Array([
  71,73,70,56,57,97,1,0,1,0,128,0,0,0,0,0,255,255,255,33,249,4,1,0,0,0,0,44,0,0,0,0,1,0,1,0,0,2,2,68,1,0,59
]);

function corsHeaders(env, origin) {
  const allowed = (env.ALLOWED_ORIGIN || '*').trim();
  const allowOrigin = allowed === '*' ? '*' : (allowed.split(',').map(s => s.trim()).includes(origin) ? origin : allowed.split(',')[0]);
  return {
    'Access-Control-Allow-Origin': allowOrigin || '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Cache-Control': 'no-store'
  };
}

function classifyBot(ua) {
  if (!ua) return null;
  for (const [family, name, rx] of BOT_PATTERNS) {
    if (rx.test(ua)) return { family, name };
  }
  return null;
}

function classifySurface(pathname) {
  if (/llms(-full)?\.txt$/i.test(pathname)) return 'llms_txt';
  if (pathname.startsWith('/api/v1/')) return 'static_api';
  if (pathname.startsWith('/.well-known/') || pathname.endsWith('openapi.json') || pathname.endsWith('tools.json')) return 'manifest_openapi';
  if (pathname.endsWith('feed.xml') || pathname.endsWith('feed.json') || pathname.endsWith('sitemap.xml')) return 'feed_sitemap';
  if (pathname.startsWith('/en/')) return 'en_page';
  if (/\/hub-[^/]+\.html$/i.test(pathname)) return 'topic_hub';
  return 'ko_page';
}

function cleanStr(val, maxLen = 80, fallback = 'unknown') {
  if (val === null || val === undefined) return fallback;
  const s = String(val).replace(/[^\w\-./,:가-힣]/g, '').slice(0, maxLen);
  return s || fallback;
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const origin = request.headers.get('Origin') || '';
    const headers = corsHeaders(env, origin);

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers });
    }

    // 1. Client Beacon Collector: POST /api/stats/collect
    if (url.pathname === '/api/stats/collect' && request.method === 'POST') {
      if (!env.DB) return Response.json({ ok: false, error: 'D1 DB binding missing' }, { status: 500, headers });
      let data = {};
      try { data = JSON.parse(await request.text()); } catch { return Response.json({ ok: false }, { status: 400, headers }); }

      const now = new Date().toISOString();
      const day = now.slice(0, 10);
      const eventType = cleanStr(data.event_type, 32, 'pageview');
      const slug = cleanStr(data.slug, 80, 'index');
      const surface = cleanStr(data.surface, 32, 'ko_tool');
      const lang = data.lang === 'en' ? 'en' : 'ko';
      const channel = cleanStr(data.channel, 32, 'direct');
      const sourceName = cleanStr(data.source_name, 48, 'direct');
      const hasCompare = data.has_compare ? 1 : 0;
      const paramCount = Math.max(0, Math.min(30, Number(data.param_count) || 0));
      const paramKeys = cleanStr(data.param_keys, 120, '');
      const isWebdriver = data.is_webdriver ? 1 : 0;
      const country = cleanStr(request.cf?.country || 'XX', 4, 'XX');

      ctx.waitUntil(
        env.DB.prepare(
          `INSERT INTO client_events (ts, day, event_type, slug, surface, lang, channel, source_name, has_compare, param_count, param_keys, is_webdriver, country)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
        ).bind(now, day, eventType, slug, surface, lang, channel, sourceName, hasCompare, paramCount, paramKeys, isWebdriver, country).run()
      );
      return Response.json({ ok: true }, { status: 202, headers });
    }

    // 2. Fallback Noscript Pixel: GET /api/stats/pixel.gif?p=/slug.html
    if (url.pathname === '/api/stats/pixel.gif') {
      if (env.DB) {
        const now = new Date().toISOString();
        const ua = request.headers.get('User-Agent') || '';
        const bot = classifyBot(ua) || { family: 'noscript', name: 'NoJS-Client' };
        const p = cleanStr(url.searchParams.get('p') || '/', 120, '/');
        const country = cleanStr(request.cf?.country || 'XX', 4, 'XX');
        ctx.waitUntil(
          env.DB.prepare(`INSERT INTO bot_hits (ts, day, bot_family, bot_name, path, surface_type, country) VALUES (?, ?, ?, ?, ?, ?, ?)`)
            .bind(now, now.slice(0, 10), bot.family, bot.name, p, classifySurface(p), country).run()
        );
      }
      return new Response(GIF_1X1, { status: 200, headers: { ...headers, 'Content-Type': 'image/gif' } });
    }

    // 3. Dashboard Summary API: GET /api/stats/summary?days=7
    if (url.pathname === '/api/stats/summary' && request.method === 'GET') {
      if (!env.DB) return Response.json({ ok: false, error: 'D1 DB binding missing' }, { status: 500, headers });
      if (env.STATS_READ_TOKEN) {
        const auth = (request.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '').trim();
        const tokenParam = (url.searchParams.get('token') || '').trim();
        if (auth !== env.STATS_READ_TOKEN && tokenParam !== env.STATS_READ_TOKEN) {
          return Response.json({ ok: false, error: 'Unauthorized: valid STATS_READ_TOKEN required' }, { status: 401, headers });
        }
      }

      const days = Math.max(1, Math.min(90, Number(url.searchParams.get('days')) || 14));
      const sinceDate = new Date(Date.now() - (days - 1) * 86400000).toISOString().slice(0, 10);

      const [kpiRow, dailyHuman, dailyBots, byChannel, byAgent, byBot, bySurface, topTools, topParams, recentEvents, recentBots] = await Promise.all([
        env.DB.prepare(`
          SELECT
            COUNT(CASE WHEN event_type='pageview' AND is_webdriver=0 AND channel!='internal_nav' THEN 1 END) AS external_human_visits,
            COUNT(CASE WHEN event_type='pageview' AND is_webdriver=0 THEN 1 END) AS total_human_pageviews,
            COUNT(CASE WHEN event_type='pageview' AND channel IN ('web_ai_agent','dark_agent_deeplink','webmcp_inbrowser') AND is_webdriver=0 THEN 1 END) AS ai_referred_human_visits,
            COUNT(CASE WHEN event_type='pageview' AND channel='dark_agent_deeplink' AND is_webdriver=0 THEN 1 END) AS dark_agent_visits,
            COUNT(CASE WHEN event_type='pageview' AND is_webdriver=1 THEN 1 END) AS headless_browser_visits,
            COUNT(CASE WHEN event_type='deeplink_hydrated' THEN 1 END) AS deeplink_hydrations,
            COUNT(CASE WHEN event_type IN ('copy_markdown','copy_deeplink') THEN 1 END) AS viral_copies,
            COUNT(CASE WHEN event_type='webmcp_execute' THEN 1 END) AS webmcp_calls,
            COUNT(CASE WHEN event_type='pageview' AND lang='en' AND is_webdriver=0 THEN 1 END) AS en_pageviews
          FROM client_events WHERE day >= ?
        `).bind(sinceDate).first(),
        env.DB.prepare(`
          SELECT day,
            COUNT(CASE WHEN event_type='pageview' AND is_webdriver=0 THEN 1 END) AS human_views,
            COUNT(CASE WHEN event_type='pageview' AND channel IN ('web_ai_agent','dark_agent_deeplink') AND is_webdriver=0 THEN 1 END) AS ai_referrals,
            COUNT(CASE WHEN event_type='deeplink_hydrated' THEN 1 END) AS deeplinks
          FROM client_events WHERE day >= ? GROUP BY day ORDER BY day ASC
        `).bind(sinceDate).all(),
        env.DB.prepare(`
          SELECT day, COUNT(*) AS bot_crawls
          FROM bot_hits WHERE day >= ? GROUP BY day ORDER BY day ASC
        `).bind(sinceDate).all(),
        env.DB.prepare(`
          SELECT channel, COUNT(*) AS cnt
          FROM client_events WHERE day >= ? AND event_type='pageview'
          GROUP BY channel ORDER BY cnt DESC
        `).bind(sinceDate).all(),
        env.DB.prepare(`
          SELECT source_name, channel, COUNT(*) AS cnt
          FROM client_events WHERE day >= ? AND event_type='pageview' AND channel IN ('web_ai_agent','dark_agent_deeplink','browser_agent','search_engine','community')
          GROUP BY source_name, channel ORDER BY cnt DESC LIMIT 20
        `).bind(sinceDate).all(),
        env.DB.prepare(`
          SELECT bot_name, bot_family, COUNT(*) AS cnt
          FROM bot_hits WHERE day >= ?
          GROUP BY bot_name, bot_family ORDER BY cnt DESC LIMIT 20
        `).bind(sinceDate).all(),
        env.DB.prepare(`
          SELECT surface_type, COUNT(*) AS cnt
          FROM bot_hits WHERE day >= ?
          GROUP BY surface_type ORDER BY cnt DESC
        `).bind(sinceDate).all(),
        env.DB.prepare(`
          SELECT slug, lang,
            COUNT(CASE WHEN event_type='pageview' AND is_webdriver=0 THEN 1 END) AS views,
            COUNT(CASE WHEN event_type='pageview' AND channel IN ('web_ai_agent','dark_agent_deeplink') AND is_webdriver=0 THEN 1 END) AS ai_views,
            COUNT(CASE WHEN event_type='deeplink_hydrated' THEN 1 END) AS deeplinks,
            COUNT(CASE WHEN event_type IN ('copy_markdown','copy_deeplink') THEN 1 END) AS copies
          FROM client_events WHERE day >= ?
          GROUP BY slug, lang ORDER BY ai_views DESC, views DESC LIMIT 25
        `).bind(sinceDate).all(),
        env.DB.prepare(`
          SELECT param_keys, COUNT(*) AS cnt
          FROM client_events WHERE day >= ? AND event_type='deeplink_hydrated' AND param_keys != ''
          GROUP BY param_keys ORDER BY cnt DESC LIMIT 12
        `).bind(sinceDate).all(),
        env.DB.prepare(`
          SELECT ts, event_type, slug, lang, channel, source_name, param_count, has_compare, country
          FROM client_events ORDER BY id DESC LIMIT 25
        `).all(),
        env.DB.prepare(`
          SELECT ts, bot_name, bot_family, path, surface_type, country
          FROM bot_hits ORDER BY id DESC LIMIT 25
        `).all()
      ]);

      const totalBotCrawls = (dailyBots.results || []).reduce((acc, r) => acc + (Number(r.bot_crawls) || 0), 0);
      return Response.json({
        ok: true,
        generatedAt: new Date().toISOString(),
        windowDays: days,
        sinceDate,
        kpis: { ...(kpiRow || {}), total_bot_crawls: totalBotCrawls },
        dailyHuman: dailyHuman.results || [],
        dailyBots: dailyBots.results || [],
        byChannel: byChannel.results || [],
        byAgent: byAgent.results || [],
        byBot: byBot.results || [],
        bySurface: bySurface.results || [],
        topTools: topTools.results || [],
        topParams: topParams.results || [],
        recentEvents: recentEvents.results || [],
        recentBots: recentBots.results || []
      }, { status: 200, headers });
    }

    // 4. Transparent Edge Passthrough Mode (when attached to Custom Domain Route on Cloudflare)
    // Logs headless Search Agent & CLI fetches on /llms.txt, /api/v1/*, /en/*, /*.html with 0ms latency!
    if (env.DB && request.method === 'GET') {
      const ua = request.headers.get('User-Agent') || '';
      const bot = classifyBot(ua);
      const isMachineSurface = /llms(-full)?\.txt$|^\/api\/v1\/|^\/\.well-known\/|openapi\.json$|tools\.json$|feed\.(xml|json)$/i.test(url.pathname);
      if (bot || (isMachineSurface && !/Mozilla\/5\.0/i.test(ua))) {
        const now = new Date().toISOString();
        const b = bot || { family: 'custom_agent', name: 'Generic-Agent-Fetch' };
        const country = cleanStr(request.cf?.country || 'XX', 4, 'XX');
        ctx.waitUntil(
          env.DB.prepare(`INSERT INTO bot_hits (ts, day, bot_family, bot_name, path, surface_type, country) VALUES (?, ?, ?, ?, ?, ?, ?)`)
            .bind(now, now.slice(0, 10), b.family, b.name, cleanStr(url.pathname, 120, '/'), classifySurface(url.pathname), country).run()
        );
      }
    }

    // If hit directly on *.workers.dev root, show health JSON; if proxying custom domain, forward to GitHub Pages origin
    if (url.hostname.endsWith('.workers.dev')) {
      return Response.json({
        service: 'haru-tools-telemetry',
        status: 'healthy',
        endpoints: ['/api/stats/collect', '/api/stats/summary?days=14', '/api/stats/pixel.gif']
      }, { status: 200, headers });
    }
    return fetch(request);
  }
};
