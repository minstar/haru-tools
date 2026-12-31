'use strict';
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const IS_EN=(document.documentElement.lang||'ko').toLowerCase().startsWith('en');
const IS_EMBED=new URLSearchParams(location.search).get('embed')==='1';
if(IS_EMBED){document.documentElement.classList.add('is-embed');document.body?.classList.add('is-embed');}
const I18N=IS_EN?{
  fontNormal:'Normal text',fontLarge:'Large text',
  starOn:'Remove saved tool',starOff:'Save tool',saved:'Saved',save:'Save',
  toastStarDel:'Removed from browser saved list.',toastStarAdd:'Saved to this browser.',toastStarMem:'Remembered for this tab only.',
  resetAria:'Reset to default example',checkInput:'Check inputs',
  invalidMsg:'Some fields are empty or out of range. Submit the form to highlight the field.',
  calcCustom:'Custom inputs',calcDefault:'Default example',calcError:'Check values',
  calcErrorMsg:'Please check the number or date ranges and try again.',
  copied:'Copied results to clipboard.',copyManual:'Please copy the highlighted results.',
  copiedBaseUrl:'Copied tool URL.',promptUrl:'Tool URL',
  shareLinkBtn:'Copy Deep-Link',shareLinkTitle:'Copy a URL pre-filled with your exact current inputs',
  copiedDeepLink:'Copied deep-link with your current inputs.',
  copyMdBtn:'Copy Markdown',copyMdTitle:'Copy a Markdown table with a re-calculable source deep-link for blogs, GitHub, or Notion',
  copiedMd:'Copied Markdown table with source link.',
  csvBtn:'Export CSV',csvTitle:'Download inputs and computed results as an Excel-ready UTF-8 CSV with deep-link',
  toastCsv:'Downloaded CSV scenario report.',
  pngBtn:'Save Card PNG',pngTitle:'Download a 1080×1080 shareable summary card image (PNG) locally in your browser',
  toastPng:'Saved 1080×1080 PNG summary card.',
  embedBtn:'Embed Widget',embedTitle:'Copy free responsive iframe embed code for blogs, Notion, or WordPress',
  toastEmbed:'Copied responsive iframe embed code.',
  briefBtn:'3-Line Summary',briefTitle:'Share or copy a clean 3-line summary + recalculable deep-link for chat, Slack, or posts',
  toastBrief:'Copied 3-line summary with deep-link.',
  moreBtn:'Export · Widget ▾',
  homeBtn:'All Tools',homeTitle:'Back to Haru Tools directory',
  cmdBtn:'Search',cmdPlaceholder:'Search 213 calculators, 20 tables, playbooks... (ESC to close)',
  cmdRecent:'Recently Used',cmdSaved:'Saved Tools',cmdBoards:'One-Stop Boards & Master Tables',cmdResults:'Search Results',
  cmdEmpty:'No matching calculators or tables found.',cmdInstall:'Install App (Offline)',
  scenAdd:'+ Save Scenario',scenLoad:'Load Inputs',scenVsLink:'Copy A vs B Link',
  toastVsLink:'Copied A vs B side-by-side comparison URL.',toastScenLoaded:'Loaded saved scenario inputs.',
  scenPersistNote:'Saved scenarios persist locally in this browser and are never sent to any server.',
  profileTitle:'My Saved Numbers',profileLocal:'Local-only',profileSave:'Save',profileApply:'Auto-fill',profileClear:'Clear',
  toastProfileSaved:'Saved your default numbers locally in this browser.',toastProfileApplied:'Applied your saved numbers.',toastProfileCleared:'Cleared local saved numbers.',
  gsTitle:'Reverse Goal-Seek Solver',gsHint:'Find the exact input for your target result',gsRun:'Solve & Apply',
  mdColItem:'Metric',mdColVal:'Result',mdFooterPrefix:'Calculated with Haru Tools — Live interactive scenario: ',
  deepLinkState:'Pre-filled via link',presetSuffix:' · Preset',myCond:'My inputs',initPreset:'Default',
  checkState:'Check inputs',checkDetail:'Review input values',
  noDiff:'Modified metrics will appear here when values change.',
  frozenSuffix:' · Saved baseline',replaceSnap:'+ Save scenario',compareBtn:'Compare results',
  toastSnap:'Saved scenario locally in this browser. Change any input to compare.',
  doneWord:'done',
  deeplinkBanner:'Calculated immediately from your link parameters. Change any input on the left to test other scenarios.',
  adLabel:'ADVERTISEMENT'
}:{
  fontNormal:'보통 글씨',fontLarge:'큰 글씨',
  starOn:'저장 취소',starOff:'도구 저장',saved:'저장됨',save:'도구 저장',
  toastStarDel:'저장을 취소했습니다.',toastStarAdd:'이 브라우저에 도구를 저장했습니다.',toastStarMem:'이 화면에서만 기억합니다.',
  resetAria:'처음 예시로 되돌리기',checkInput:'입력값을 확인하세요',
  invalidMsg:'비어 있거나 범위를 벗어난 항목이 있어요. 입력란 아래 버튼을 눌러 위치를 확인하세요.',
  calcCustom:'입력한 조건으로 계산',calcDefault:'예시 조건으로 계산',calcError:'조건 확인',
  calcErrorMsg:'날짜와 숫자 범위를 확인하고 다시 입력해 주세요.',
  copied:'결과를 복사했습니다.',copyManual:'선택한 결과를 직접 복사해 주세요.',
  copiedBaseUrl:'기본 도구 주소를 복사했습니다.',promptUrl:'도구 주소',
  shareLinkBtn:'조건 링크 복사',shareLinkTitle:'현재 입력된 숫자·선택값이 그대로 열리는 전용 링크를 복사합니다',
  copiedDeepLink:'현재 입력 조건이 담긴 링크를 복사했습니다.',
  copyMdBtn:'표 복사(MD)',copyMdTitle:'블로그·노션·GitHub에 바로 붙여넣을 수 있는 마크다운 결과표와 조건 재계산 링크를 복사합니다',
  copiedMd:'마크다운 표와 조건 링크를 복사했습니다.',
  csvBtn:'CSV 저장',csvTitle:'현재 입력 조건과 계산 결과를 엑셀에서 바로 열리는 UTF-8 CSV 파일로 저장합니다',
  toastCsv:'계산 결과 CSV 파일을 저장했습니다.',
  pngBtn:'카드 저장(PNG)',pngTitle:'카카오톡·블로그·인스타에 바로 공유할 1080×1080 요약 카드 이미지를 브라우저에서 즉시 저장합니다',
  toastPng:'1080×1080 결과 요약 카드(PNG)를 저장했습니다.',
  embedBtn:'위젯 퍼가기',embedTitle:'블로그·티스토리·워드프레스에 바로 삽입하는 무료 반응형 위젯 HTML 코드를 복사합니다',
  toastEmbed:'무료 위젯 퍼가기(iframe) 코드를 복사했습니다.',
  briefBtn:'3줄 요약·공유',briefTitle:'카카오톡·슬랙·블라인드에 바로 공유하거나 붙여넣기 좋은 핵심 3줄 요약과 조건 재계산 링크',
  toastBrief:'카톡·슬랙용 3줄 요약과 재계산 링크를 복사했습니다.',
  moreBtn:'내보내기·위젯 ▾',
  homeBtn:'전체 목록',homeTitle:'하루도구 전체 계산기 목록으로 이동',
  cmdBtn:'검색',cmdPlaceholder:'213개 계산기·20개 조견표·플레이북 즉시 검색... (ESC 닫기)',
  cmdRecent:'최근 사용한 도구',cmdSaved:'저장한 도구',cmdBoards:'원스톱 통합 보드 · 마스터 조회표',cmdResults:'검색 결과',
  cmdEmpty:'일치하는 계산기나 조견표가 없습니다.',cmdInstall:'앱 설치 (오프라인)',
  scenAdd:'+ 시나리오 보관',scenLoad:'입력 불러오기',scenVsLink:'A vs B 비교 링크',
  toastVsLink:'두 시나리오를 나란히 비교하는 A vs B 공유 링크를 복사했습니다.',toastScenLoaded:'보관한 시나리오의 입력값을 불러왔습니다.',
  scenPersistNote:'보관한 시나리오는 이 기기 브라우저에만 자동 저장되며 서버로 전송되지 않습니다.',
  profileTitle:'내 기본 조건',profileLocal:'이 브라우저에만 저장',profileSave:'기억하기',profileApply:'1클릭 채우기',profileClear:'지우기',
  toastProfileSaved:'내 기본 조건을 이 브라우저에 로컬 저장했습니다.',toastProfileApplied:'저장된 내 기본 조건을 자동으로 채웠습니다.',toastProfileCleared:'로컬 기본 조건을 초기화했습니다.',
  gsTitle:'목표값으로 거꾸로 역산 (Goal-Seek)',gsHint:'원하는 결과값을 넣으면 필요한 입력값을 자동 역산',gsRun:'역산 적용',
  mdColItem:'항목',mdColVal:'계산 결과',mdFooterPrefix:'계산 출처 및 조건 바꿔 다시 계산하기: ',
  deepLinkState:'링크 맞춤 조건',presetSuffix:' · 예시',myCond:'내 조건',initPreset:'처음 예시',
  checkState:'입력 점검',checkDetail:'조건을 확인해 주세요',
  noDiff:'같은 이름의 항목에서 달라진 값이 여기에 표시됩니다.',
  frozenSuffix:' · 보관 시나리오',replaceSnap:'+ 시나리오 추가',compareBtn:'결과 비교하기',
  toastSnap:'이 브라우저에 시나리오를 보관했어요. 조건을 바꿔 나란히 비교하세요.',
  doneWord:'완료',
  deeplinkBanner:'전달된 맞춤 조건으로 바로 계산했습니다. 왼쪽 입력값을 바꿔 다른 시나리오와 비교해 보세요.',
  adLabel:'ADVERTISEMENT · 광고'
};

const dayMs=86400000;
const u={
  n:(num,prec=0)=>Number(num).toLocaleString(IS_EN?'en-US':'ko-KR',{maximumFractionDigits:prec}),
  time:x=>{x=Math.round(x);const d=Math.floor(x/1440),m=x-d*1440;const hhmm=String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');if(IS_EN)return (d===0?'':d===-1?'Prev day ':d===1?'Next day ':(d>0?'+'+d+'d ':d+'d '))+hhmm;return (d===0?'':d===-1?'전날 ':d===1?'다음 날 ':Math.abs(d)+'일 '+(d<0?'전 ':'후 '))+hhmm},
  today:new Date(Date.now()+32400000).toISOString().slice(0,10),
  days:(a,b)=>Math.round((Date.parse(b)-Date.parse(a))/dayMs),
  add:(a,n)=>new Date(Date.parse(a)+n*dayMs).toISOString().slice(0,10),
  wday:d=>new Date(d).getUTCDay()
};
const make=(type,txt,cls='')=>{let el=document.createElement(type);if(cls)el.className=cls;if(txt!==''&&txt!==null&&txt!==undefined)el.textContent=txt;return el};
const download=(data,file,mime)=>{const a=document.createElement('a');a.download=file;a.href=URL.createObjectURL(new Blob([data],{type:mime}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)};
let storageOK=true;
function get(k,d=''){try{return localStorage.getItem('haru.'+k)??d}catch{storageOK=false;return d}}
function save(k,v){try{localStorage.setItem('haru.'+k,v)}catch{storageOK=false}}
let alertTime;
function say(text){const el=$('#status');if(!el)return;el.textContent=text;el.hidden=false;clearTimeout(alertTime);alertTime=setTimeout(()=>{el.hidden=true},3200)}
function large(active){const b=$('#bigger');if(!b)return;document.documentElement.classList.toggle('large',active);b.setAttribute('aria-pressed',String(active));b.textContent=active?I18N.fontNormal:I18N.fontLarge}
if($('#bigger')){large(get('large')==='1');$('#bigger').onclick=()=>{let active=!document.documentElement.classList.contains('large');large(active);save('large',active?'1':'0')};}
let stars=new Set(get('saved').split(',').filter(Boolean));
function starState(){for(const btn of $$('[data-star]')){const on=stars.has(btn.dataset.star);btn.setAttribute('aria-pressed',String(on));btn.setAttribute('title',on?I18N.starOn:I18N.starOff);let label=btn.querySelector('span');if(label)label.textContent=on?I18N.saved:I18N.save}if($('#nstar'))$('#nstar').textContent=stars.size}
for(const b of $$('[data-star]'))b.onclick=()=>{const id=b.dataset.star,del=stars.has(id);del?stars.delete(id):stars.add(id);save('saved',[...stars].join(','));starState();say(storageOK?(del?I18N.toastStarDel:I18N.toastStarAdd):I18N.toastStarMem);};
starState();
window.addEventListener('pageshow',()=>{stars=new Set(get('saved').split(',').filter(Boolean));starState();});
window.addEventListener('storage',()=>{stars=new Set(get('saved').split(',').filter(Boolean));starState();});

/* AI Search Agent, Search Engine, Community & Dark-Agent Referrer Classifier + Beacon Emitter */
const AI_AGENTS=[
  ['chatgpt',/chatgpt\.com|openai\.com/i],
  ['perplexity',/perplexity\.ai/i],
  ['claude',/claude\.ai|anthropic\.com/i],
  ['gemini',/gemini\.google\.com|bard\.google\.com/i],
  ['copilot',/copilot\.microsoft\.com|bing\.com\/chat/i],
  ['grok',/grok\.com|x\.ai/i],
  ['deepseek',/deepseek\.com/i],
  ['mistral',/mistral\.ai/i],
  ['genspark',/genspark\.ai/i],
  ['felo',/felo\.ai/i],
  ['wrtn',/wrtn\.ai/i],
  ['liner',/getliner\.com|liner\.com/i],
  ['phind',/phind\.com/i],
  ['you',/you\.com/i],
  ['kagi',/kagi\.com/i]
];
const SEARCH_ENGINES=[
  ['google',/google\./i],
  ['bing',/bing\.com/i],
  ['naver',/naver\.com/i],
  ['brave',/search\.brave\.com/i],
  ['duckduckgo',/duckduckgo\.com/i],
  ['daum',/daum\.net/i],
  ['yahoo',/yahoo\./i]
];
const COMMUNITIES=[
  ['github',/github\.com/i],
  ['reddit',/reddit\.com/i],
  ['hackernews',/news\.ycombinator\.com/i],
  ['velog',/velog\.io/i],
  ['tistory',/tistory\.com/i],
  ['brunch',/brunch\.co\.kr/i],
  ['devto',/dev\.to/i]
];
const BOT_UA_PATTERNS=[
  ['openai','OAI-SearchBot',/OAI-SearchBot/i],
  ['openai','ChatGPT-User',/ChatGPT-User/i],
  ['openai','GPTBot',/GPTBot/i],
  ['perplexity','PerplexityBot',/PerplexityBot|Perplexity-User/i],
  ['anthropic','ClaudeBot',/Claude-SearchBot|Claude-User|ClaudeBot|anthropic-ai/i],
  ['google','Google-Extended',/Google-Extended|GoogleOther|Google-InspectionTool|Google-Read-Aloud|Storebot-Google|FeedFetcher-Google|APIs-Google|Google-Safety/i],
  ['google','Google-Lighthouse',/Chrome-Lighthouse|PageSpeed|Google-PageRenderer|PTST\//i],
  ['google','Mediapartners-AdSense',/Mediapartners-Google|AdsBot-Google/i],
  ['google','Googlebot',/Googlebot/i],
  ['microsoft','Bingbot',/bingbot|adidxbot|BingPreview/i],
  ['naver','Naver-Yeti',/Yeti|NaverBot/i],
  ['apple','Applebot',/Applebot/i],
  ['ai_search','AI-Crawler',/ExaBot|Tavily|Firecrawl|Jina|CCBot|YouBot|Phind|DuckAssistBot|Bytespider|Amazonbot|meta-externalagent|FacebookBot|AhrefsBot|SemrushBot|MJ12bot|DotBot|PetalBot|DataForSeoBot|Barkrowler|Archive\.org|ia_archiver/i],
  ['feed','Feed-Fetcher',/Feedly|Inoreader|NewsBlur|urlscan|Prerender|Rendertron/i],
  ['social','Preview-Bot',/Slackbot|Twitterbot|facebookexternalhit|Discordbot|kakaotalk-scrap|LinkedInBot|TelegramBot/i]
];
function detectBotUa(ua){
  if(!ua)return null;
  for(const [family,name,rx] of BOT_UA_PATTERNS){if(rx.test(ua))return {family,name};}
  return null;
}
function detectHeadlessEnv(){
  try{
    const ua=navigator.userAgent||'';
    if(Boolean(navigator.webdriver)||/HeadlessChrome|Playwright|Puppeteer|Selenium|PhantomJS|Operator|Cypress|Electron/i.test(ua))return true;
    if(window.outerWidth===0 && window.outerHeight===0)return true;
    if(!navigator.languages || navigator.languages.length===0)return true;
    if(window.innerWidth===800 && window.innerHeight===600 && (!navigator.plugins||navigator.plugins.length===0) && !('ontouchstart' in window) && (navigator.maxTouchPoints||0)===0){
      const c=document.createElement('canvas');
      const gl=c.getContext('webgl')||c.getContext('experimental-webgl');
      const ext=gl&&gl.getExtension('WEBGL_debug_renderer_info');
      const rend=ext?String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)||''):'';
      if(/SwiftShader|llvmpipe|Mesa OffScreen/i.test(rend))return true;
    }
  }catch{}
  return false;
}
function isRapidDarkSweep(){
  try{
    const now=Date.now();
    const raw=JSON.parse(sessionStorage.getItem('haru.ext_sweep')||'[]');
    const recent=raw.filter(t=>now-t<30000);
    recent.push(now);
    sessionStorage.setItem('haru.ext_sweep',JSON.stringify(recent.slice(-12)));
    return recent.length>=5;
  }catch{return false;}
}
function detectAgentSource(){
  const sp=new URLSearchParams(location.search);
  const src=(sp.get('utm_source')||sp.get('ref')||sp.get('source')||document.referrer||'').trim();
  if(!src)return '';
  for(const [name,rx] of AI_AGENTS){if(rx.test(src))return name;}
  return '';
}
function classifyTrafficContext(){
  const sp=new URLSearchParams(location.search);
  const nonUtmKeys=[...sp.keys()].filter(k=>!/^(utm_|ref$|source$|fbclid$|gclid$)/i.test(k));
  const utmSource=(sp.get('utm_source')||'').trim();
  const utmMedium=(sp.get('utm_medium')||'').trim();
  const rawRef=(utmSource||sp.get('ref')||sp.get('source')||document.referrer||'').trim();
  const ua=navigator.userAgent||'';
  const botUa=detectBotUa(ua);
  if(botUa)return {channel:'wrs_crawler',source:botUa.name,botFamily:botUa.family,isBotUa:true,nonUtmKeys,isWebdriver:true};
  const isWebdriver=detectHeadlessEnv();
  const agent=detectAgentSource();
  if(isWebdriver)return {channel:'browser_agent',source:agent||'headless_browser',botFamily:'headless',isBotUa:false,nonUtmKeys,isWebdriver:true};
  if(/^haru_feed$/i.test(utmSource)||/^feed$/i.test(utmMedium))return {channel:'syndication_feed',source:'atom_json_feed',botFamily:'',isBotUa:false,nonUtmKeys,isWebdriver:false};
  if(agent)return {channel:'web_ai_agent',source:agent,botFamily:'',isBotUa:false,nonUtmKeys,isWebdriver:false};
  if(document.referrer){
    try{
      const rh=new URL(document.referrer).hostname;
      if(rh===location.hostname)return {channel:'internal_nav',source:'haru_internal',botFamily:'',isBotUa:false,nonUtmKeys,isWebdriver:false};
    }catch{}
  }
  for(const [n,rx] of SEARCH_ENGINES){if(rx.test(rawRef))return {channel:'search_engine',source:n,botFamily:'',isBotUa:false,nonUtmKeys,isWebdriver:false};}
  for(const [n,rx] of COMMUNITIES){if(rx.test(rawRef))return {channel:'community',source:n,botFamily:'',isBotUa:false,nonUtmKeys,isWebdriver:false};}
  if(!rawRef && nonUtmKeys.length>=2){
    if(isRapidDarkSweep())return {channel:'browser_agent',source:'automated_scanner',botFamily:'headless_scanner',isBotUa:false,nonUtmKeys,isWebdriver:true};
    return {channel:'dark_agent_deeplink',source:'dark_app_or_cli',botFamily:'',isBotUa:false,nonUtmKeys,isWebdriver:false};
  }
  if(rawRef)return {channel:'referral',source:rawRef.replace(/^https?:\/\//,'').split('/')[0].slice(0,40),botFamily:'',isBotUa:false,nonUtmKeys,isWebdriver:false};
  return {channel:'direct',source:'direct',botFamily:'',isBotUa:false,nonUtmKeys,isWebdriver:false};
}
function hitAbacus(ns,keys){
  if(!ns||!keys.length)return;
  const safeNs=ns.replace(/[^a-zA-Z0-9_-]/g,'');
  for(const k of keys){
    const safeKey=String(k).replace(/[^a-zA-Z0-9_-]/g,'_').slice(0,60);
    if(!safeKey)continue;
    try{fetch('https://abacus.jasoncameron.dev/hit/'+safeNs+'/'+safeKey,{method:'GET',keepalive:true,mode:'cors'}).catch(()=>{});}catch{}
  }
}
function emitHaruBeacon(eventType,extra={}){
  const cfg=window.HARU_SITE||{};
  const ctx=classifyTrafficContext();
  const sp=new URLSearchParams(location.search);
  const slug=(location.pathname.split('/').pop()||'index').replace(/\.html$/,'')||'index';
  const surface=IS_EN?'en_tool':'ko_tool';
  const lang=IS_EN?'en':'ko';
  const channel=extra.channel||ctx.channel;
  const sourceName=extra.source_name||ctx.source;
  const hasCompare=sp.get('compare')==='1'?1:0;
  const paramCount=extra.param_count!==undefined?extra.param_count:ctx.nonUtmKeys.length;
  const paramKeys=(extra.param_keys||ctx.nonUtmKeys.slice(0,6).join(',')).slice(0,120);
  const payload={
    ts:new Date().toISOString(),
    event_type:ctx.isBotUa?'bot_crawl':eventType,
    slug:slug,
    surface:surface,
    lang:lang,
    channel:channel,
    source_name:sourceName,
    bot_family:ctx.botFamily||'',
    tool_id:extra.tool_id||0,
    has_compare:hasCompare,
    param_count:paramCount,
    param_keys:paramKeys,
    is_webdriver:ctx.isWebdriver?1:0
  };
  try{
    const prev=JSON.parse(localStorage.getItem('haru.telemetry_log')||'[]');
    prev.unshift(payload);
    if(prev.length>60)prev.length=60;
    localStorage.setItem('haru.telemetry_log',JSON.stringify(prev));
  }catch{}
  const isLocalHost=location.protocol==='file:'||/^(localhost|127\.0\.0\.1)$/i.test(location.hostname);
  let endpoint=(cfg.statsEndpoint||'').trim();
  if(!endpoint){try{endpoint=(localStorage.getItem('haru.stats_endpoint')||'').trim();}catch{}}
  if(endpoint && /^https?:\/\//i.test(endpoint)){
    const url=endpoint.replace(/\/$/,'')+'/api/stats/collect';
    const body=JSON.stringify(payload);
    setTimeout(()=>{
      try{
        if(navigator.sendBeacon){
          navigator.sendBeacon(url,new Blob([body],{type:'text/plain;charset=UTF-8'}));
        }else{
          fetch(url,{method:'POST',body,headers:{'Content-Type':'text/plain;charset=UTF-8'},keepalive:true,mode:'cors'}).catch(()=>{});
        }
      }catch{}
    },0);
  }
  if(!isLocalHost){
    const ns=(cfg.counterNamespace||'').trim();
    if(ns){
      const dayKey=payload.ts.slice(0,10);
      setTimeout(()=>{
        const keys=[];
        if(ctx.isBotUa){
          if(eventType==='pageview')keys.push('bot_total','bot_'+sourceName,'surf_'+surface,'d_bot_'+dayKey);
        }else if(eventType==='pageview'){
          if(ctx.isWebdriver){
            keys.push('headless_total','bot_total','surf_'+surface,'d_bot_'+dayKey);
          }else{
            keys.push('pv_total','surf_'+surface,'d_pv_'+dayKey,'t_'+lang+'_'+slug);
            if(channel!=='internal_nav')keys.push('ext_total','src_'+sourceName);
            if(lang==='en')keys.push('en_total');
            if(['web_ai_agent','dark_agent_deeplink','webmcp_inbrowser'].includes(channel))keys.push('ai_total','d_ai_'+dayKey,'tai_'+lang+'_'+slug);
            if(channel==='dark_agent_deeplink')keys.push('dark_total');
          }
        }else if(eventType==='deeplink_hydrated'){
          keys.push('deep_total','td_'+lang+'_'+slug);
          if(paramKeys){
            for(const pk of String(paramKeys).split(',').filter(Boolean).slice(0,3)){
              const safePk=pk.replace(/[^a-zA-Z0-9_-]/g,'').slice(0,28);
              if(safePk)keys.push('pk_'+safePk);
            }
          }
        }else if(eventType==='copy_markdown'||eventType==='copy_deeplink'||eventType==='copy_embed'||eventType==='copy_brief'||eventType==='copy_vs_link'||eventType==='copy_result'||eventType==='native_share'||eventType==='export_png'||eventType==='export_csv'){
          keys.push('copy_total','tc_'+lang+'_'+slug);
        }else if(eventType==='webmcp_execute'){
          keys.push('webmcp_total');
        }else if(eventType==='ad_filled'){
          keys.push('ad_filled_total');
          if(['web_ai_agent','dark_agent_deeplink','webmcp_inbrowser'].includes(channel))keys.push('ai_ad_filled_total');
        }else if(eventType==='ad_viewable'){
          keys.push('ad_viewable_total');
          if(['web_ai_agent','dark_agent_deeplink','webmcp_inbrowser'].includes(channel))keys.push('ai_ad_viewable_total');
        }
        hitAbacus(ns,keys);
      },0);
    }
  }
}
function trackEvent(eventName,params={}){
  if(typeof window.gtag==='function'){try{window.gtag('event',eventName,params)}catch{}}
}
function initMonetizationAndAnalytics(toolId){
  const cfg=window.HARU_SITE||{};
  const agentSource=detectAgentSource();
  const sp=new URLSearchParams(location.search);
  const nonUtmKeys=[...sp.keys()].filter(k=>!/^(utm_|ref$|source$|fbclid$|gclid$)/i.test(k));
  const hasParams=nonUtmKeys.length>0;
  const isDarkAgent=!agentSource && !document.referrer && nonUtmKeys.length>=2;
  if(cfg.gaMeasurementId && !window.__haruGaLoaded){
    window.__haruGaLoaded=true;
    const s=document.createElement('script');
    s.async=true;
    s.src='https://www.googletagmanager.com/gtag/js?id='+encodeURIComponent(cfg.gaMeasurementId);
    document.head.appendChild(s);
    window.dataLayer=window.dataLayer||[];
    window.gtag=function(){window.dataLayer.push(arguments)};
    window.gtag('js',new Date());
    window.gtag('config',cfg.gaMeasurementId,{anonymize_ip:true});
  }
  emitHaruBeacon('pageview',{tool_id:toolId});
  if(agentSource){
    trackEvent('ai_agent_referral',{agent_source:agentSource,traffic_channel:'web_ai_agent',tool_id:toolId,lang:IS_EN?'en':'ko',deeplink:hasParams,has_compare:sp.get('compare')==='1'});
  }else if(isDarkAgent){
    trackEvent('ai_agent_referral',{agent_source:'dark_app_or_cli_agent',traffic_channel:'dark_agent_deeplink',tool_id:toolId,lang:IS_EN?'en':'ko',deeplink:true,param_count:nonUtmKeys.length,has_compare:sp.get('compare')==='1'});
  }
  if(IS_EMBED)return;
  let mountedPreRelAd=false;
  const isDevOrEn=document.body.classList.contains('lab')||IS_EN;
  const isSenior=document.body.classList.contains('senior');
  const isQuiet=document.body.classList.contains('quiet')&&Boolean($('#timer'));
  const postResTarget=$('#comparison')||$('#results');
  const midTarget=$('#scenarios')||$('#reference');
  const preRelTarget=$('.more');

  const trafficCtx=classifyTrafficContext();
  const isAdSenseCrawler=/Mediapartners-Google|AdsBot-Google/i.test(navigator.userAgent||'');
  const allowAdSense=!isSenior && ((!trafficCtx.isBotUa && !trafficCtx.isWebdriver) || isAdSenseCrawler);

  if(cfg.adsenseClient && /^ca-pub-\d{10,20}$/.test(cfg.adsenseClient) && allowAdSense){
    const slots=cfg.adsenseSlots||{};
    const formats=cfg.adsenseFormats||{};
    const hasAnySlot=isQuiet?Boolean(slots.preRelated):Boolean(slots.postResult||slots.midContent||slots.preRelated);
    if(((!isQuiet && cfg.adsenseAutoAds!==false) || hasAnySlot) && !window.__haruAdScript && !document.querySelector('script[src*="adsbygoogle.js"]')){
      window.__haruAdScript=true;
      const adScript=document.createElement('script');
      adScript.async=true;
      adScript.crossOrigin='anonymous';
      adScript.src='https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client='+cfg.adsenseClient;
      document.head.appendChild(adScript);
    }
    const watchViewable=(wrap,slotName)=>{
      if(isAdSenseCrawler||wrap.__haruViewObs||typeof IntersectionObserver!=='function')return;
      wrap.__haruViewObs=true;
      let timer=null;
      const io=new IntersectionObserver((entries)=>{
        const e=entries[0];
        if(e && e.isIntersecting && e.intersectionRatio>=0.5){
          if(!timer){
            timer=setTimeout(()=>{
              if(!window.__haruAdViewableSent){
                window.__haruAdViewableSent=true;
                emitHaruBeacon('ad_viewable',{tool_id:toolId,param_keys:slotName});
              }
              io.disconnect();
            },1000);
          }
        }else if(timer){clearTimeout(timer);timer=null;}
      },{threshold:0.5});
      io.observe(wrap);
    };
    const mountSlot=(slotId,target,where,extraCls='',opts={})=>{
      if(!slotId||!target)return false;
      const fullWidth=opts.fullWidth!==false;
      const lazy=Boolean(opts.lazy);
      const slotName=opts.name||'slot';
      const fmt=(opts.format||'auto').toLowerCase();
      const wrap=make('aside','',('ad-unit '+extraCls).trim());
      wrap.setAttribute('aria-label',IS_EN?'Advertisement':'광고');
      const cap=make('span',I18N.adLabel,'ad-label');
      const ins=document.createElement('ins');
      ins.className='adsbygoogle';
      ins.style.display='block';
      ins.dataset.adClient=cfg.adsenseClient;
      ins.dataset.adSlot=String(slotId);
      if(fmt==='in-article'){
        ins.dataset.adLayout='in-article';
        ins.dataset.adFormat='fluid';
        ins.style.textAlign='center';
      }else if(fmt==='autorelaxed'){
        ins.dataset.adFormat='autorelaxed';
      }else{
        ins.dataset.adFormat=fmt||'auto';
        ins.dataset.fullWidthResponsive=fullWidth?'true':'false';
      }
      wrap.append(cap,ins);
      if(typeof MutationObserver==='function'){
        const syncSt=()=>{
          const st=ins.getAttribute('data-ad-status');
          wrap.classList.toggle('is-filled',st==='filled');
          wrap.classList.toggle('is-unfilled',st==='unfilled');
          if(st==='filled'){
            if(!isAdSenseCrawler && !window.__haruAdFilledSent){
              window.__haruAdFilledSent=true;
              emitHaruBeacon('ad_filled',{tool_id:toolId,param_keys:slotName});
            }
            watchViewable(wrap,slotName);
          }
        };
        new MutationObserver(syncSt).observe(ins,{attributes:true,attributeFilter:['data-ad-status']});
      }
      if(where==='after')target.after(wrap);
      else if(where==='before')target.before(wrap);
      const pushWhenReady=()=>{
        if(ins.dataset.haruPushed==='1')return;
        const doPush=()=>{
          if(ins.dataset.haruPushed==='1')return;
          const w=wrap.getBoundingClientRect().width;
          if(w<120)return false;
          ins.dataset.haruPushed='1';
          try{(window.adsbygoogle=window.adsbygoogle||[]).push({})}catch{}
          return true;
        };
        requestAnimationFrame(()=>{
          if(doPush())return;
          if(typeof ResizeObserver==='function'){
            const ro=new ResizeObserver(()=>{if(doPush())ro.disconnect();});
            ro.observe(wrap);
          }
          window.addEventListener('load',()=>{doPush();},{once:true});
        });
      };
      if(lazy && !isAdSenseCrawler && typeof IntersectionObserver==='function'){
        const lio=new IntersectionObserver((entries)=>{
          if(entries.some(e=>e.isIntersecting)){lio.disconnect();pushWhenReady();}
        },{rootMargin:'350px 0px'});
        lio.observe(wrap);
      }else{
        pushWhenReady();
      }
      return true;
    };
    const isThinPage=!$('#reference')&&!$('#scenarios');
    const singleBottomOnly=isQuiet||isThinPage||(!cfg.adsenseApproved&&!$('#reference'));
    if(singleBottomOnly){
      if(mountSlot(slots.preRelated,preRelTarget,'before','wrap ad-safe-gap',{fullWidth:true,lazy:true,name:'preRelated',format:formats.preRelated}))mountedPreRelAd=true;
    }else{
      mountSlot(slots.postResult,postResTarget,'after','',{fullWidth:false,lazy:false,name:'postResult',format:formats.postResult});
      const midCls='wrap'+(cfg.adsenseApproved?' ad-approved':'');
      const hasMidAd=mountSlot(slots.midContent,midTarget,'after',midCls,{fullWidth:true,lazy:false,name:'midContent',format:formats.midContent});
      if(mountSlot(slots.preRelated,preRelTarget,'before','wrap',{fullWidth:true,lazy:hasMidAd,name:'preRelated',format:formats.preRelated}))mountedPreRelAd=true;
    }
  }

  if(!isSenior && cfg.ethicalAdsPublisher && isDevOrEn && preRelTarget){
    if(!window.__haruEaScript){
      window.__haruEaScript=true;
      const ea=document.createElement('script');
      ea.async=true;
      ea.src='https://media.ethicalads.io/media/client/ethicalads.min.js';
      document.head.appendChild(ea);
    }
    const eaWrap=make('aside','','ad-unit compact');
    eaWrap.setAttribute('aria-label',IS_EN?'Developer Sponsor':'개발자 스폰서');
    const eaDiv=document.createElement('div');
    eaDiv.className='flat';
    eaDiv.dataset.eaPublisher=String(cfg.ethicalAdsPublisher);
    eaDiv.dataset.eaType='text';
    eaWrap.append(eaDiv);
    preRelTarget.before(eaWrap);
    mountedPreRelAd=true;
  }

  if(!isSenior && cfg.kakaoAdFitUnit && /^DAN-[A-Za-z0-9]+$/.test(cfg.kakaoAdFitUnit) && !IS_EN && preRelTarget){
    const kaWrap=make('aside','','ad-unit compact');
    kaWrap.setAttribute('aria-label','광고');
    kaWrap.append(make('span',I18N.adLabel,'ad-label'));
    const kaIns=document.createElement('ins');
    kaIns.className='kakao_ad_area';
    kaIns.style.display='none';
    kaIns.dataset.adUnit=String(cfg.kakaoAdFitUnit);
    kaIns.dataset.adWidth='320';
    kaIns.dataset.adHeight='100';
    kaWrap.append(kaIns);
    preRelTarget.before(kaWrap);
    if(!window.__haruAdFitScript){
      window.__haruAdFitScript=true;
      const kaS=document.createElement('script');
      kaS.async=true;
      kaS.src='https://t1.daumcdn.net/kas/static/ba.min.js';
      document.body.appendChild(kaS);
    }
    mountedPreRelAd=true;
  }

  const cl=document.body.classList;
  const vKey=toolId===128?'finance-tax':(cl.contains('lab')?'ai-finops':(cl.contains('money')?'finance-tax':(cl.contains('home')?'housing-loan':(cl.contains('travel')||cl.contains('transit')?'korea-travel':(cl.contains('desk')?'payroll-career':'general')))));
  const pMap=cfg.partnerCampaigns||{};
  const camp=pMap[vKey]||pMap.default;
  const campUrl=camp?(IS_EN?(camp.urlEn||camp.url):camp.url):'';

  if(campUrl && !isSenior){
    const partnerBox=make('aside','','sponsor-slot verdict-partner');
    partnerBox.id='partnerCard';
    partnerBox.setAttribute('aria-label',IS_EN?'Partner recommendation':'파트너 제휴 안내');
    const pMeta=make('div','','sp-meta');
    pMeta.append(
      make('span',IS_EN?(camp.tagEn||camp.tag||'FEATURED PARTNER · SPONSORED'):(camp.tag||'공식 파트너 · 제휴 안내'),'sp-tag'),
      make('strong',IS_EN?(camp.titleEn||camp.title):camp.title,'sp-title'),
      make('span',IS_EN?(camp.subEn||camp.sub||''):(camp.sub||''),'sp-sub')
    );
    const pCta=make('a',IS_EN?(camp.ctaEn||camp.cta||'Learn more →'):(camp.cta||'자세히 보기 →'),'sp-cta');
    pCta.href=campUrl;
    pCta.target='_blank';
    pCta.rel='sponsored noopener noreferrer';
    pCta.onclick=()=>{
      emitHaruBeacon('partner_click',{tool_id:toolId,param_keys:vKey});
      const ns=(cfg.counterNamespace||'').trim();
      if(ns && location.protocol!=='file:' && !/^(localhost|127\.0\.0\.1)$/i.test(location.hostname)){
        hitAbacus(ns,['partner_click_total','pc_'+vKey]);
      }
    };
    partnerBox.append(pMeta,pCta);
    if(postResTarget)postResTarget.after(partnerBox);
    else if(preRelTarget)preRelTarget.before(partnerBox);
  }

  if(!campUrl && !mountedPreRelAd && cfg.sponsorFallback!==false && !isSenior && preRelTarget){
    const copyMap=IS_EN?{
      'ai-finops':['SPONSOR THIS AI FINOPS CALCULATOR','Reach AI engineers comparing GPT-4.1, Claude, Prompt Caching, Agents & Cloud GPU/R2 budgets','Zero-cookie contextual placement · View live traffic DB & media kit'],
      'finance-tax':['SPONSOR THIS KOREA FINANCE CALCULATOR','Reach high-intent expats & investors modeling Korean tax, ISA, pension & banking','Zero-cookie contextual placement · View live traffic DB & media kit'],
      'housing-loan':['SPONSOR THIS KOREA HOUSING CALCULATOR','Reach expats & homebuyers calculating Jeonse/Wolse, acquisition tax & brokerage caps','Zero-cookie contextual placement · View live traffic DB & media kit'],
      'korea-travel':['SPONSOR THIS KOREA TRAVEL CALCULATOR','Reach inbound travelers planning Korea eSIMs, FX/WOWPASS, Climate Card & VAT refunds','Zero-cookie contextual placement · View live traffic DB & media kit'],
      'payroll-career':['SPONSOR THIS KOREA PAYROLL CALCULATOR','Reach professionals & HR teams modeling Korean net salary, 4-insurances & severance','Zero-cookie contextual placement · View live traffic DB & media kit'],
      'general':['PARTNER & SPONSORSHIP','Reach high-intent decision-makers right after interactive calculation','Zero-cookie contextual placement · View live traffic DB & media kit']
    }:{
      'ai-finops':['AI · 클라우드 FINOPS 카테고리 스폰서 지면','LLM API·프롬프트 캐싱·에이전트 인프라 의사결정 엔지니어에게 귀사 서비스를 소개하세요','쿠키 무사용 문맥 타깃 · 실시간 통계 DB 기반 미디어킷 보기'],
      'finance-tax':['금융 · 연금 · 절세 카테고리 스폰서 지면','예적금·ISA·IRP 세액공제·대환대출을 직접 계산 중인 고관여 사용자에게 도달하세요','쿠키 무사용 문맥 타깃 · 실시간 통계 DB 기반 미디어킷 보기'],
      'housing-loan':['주거 · 부동산 · 취득세 카테고리 스폰서 지면','전월세·매매 취득세·중개보수를 검증하는 실수요자에게 프롭테크·금융 상품을 알리세요','쿠키 무사용 문맥 타깃 · 실시간 통계 DB 기반 미디어킷 보기'],
      'korea-travel':['방한 · 국내 여행 카테고리 스폰서 지면','교통패스·환전·eSIM·면세 환급을 계산하는 여행자에게 직접 도달하세요','쿠키 무사용 문맥 타깃 · 실시간 통계 DB 기반 미디어킷 보기'],
      'payroll-career':['급여 · 퇴직금 · 세무 카테고리 스폰서 지면','연봉 실수령·퇴직금·실업급여·3.3% 세금을 정산 중인 직장인·프리랜서 타깃 지면','쿠키 무사용 문맥 타깃 · 실시간 통계 DB 기반 미디어킷 보기'],
      'general':['하루도구 카테고리 스폰서 · 제휴 안내','계산 직후 의사결정 순간에 노출되는 비침습 네이티브 파트너 지면입니다','쿠키 무사용 문맥 타깃 · 실시간 통계 DB 기반 미디어킷 보기']
    };
    const [tagTxt,titleTxt,subTxt]=(copyMap[vKey]||copyMap.general);
    const spBox=make('aside','','sponsor-slot wrap');
    spBox.setAttribute('aria-label',IS_EN?'Sponsorship information':'스폰서 제휴 안내');
    const meta=make('div','','sp-meta');
    meta.append(make('span',tagTxt,'sp-tag'),make('strong',titleTxt,'sp-title'),make('span',subTxt,'sp-sub'));
    const cta=make('a',IS_EN?'Advertise · Media Kit →':'광고·스폰서 문의 →','sp-cta');
    cta.href=(IS_EN?'../advertise.html?lang=en&cat=':'advertise.html?cat=')+vKey;
    cta.onclick=()=>{
      emitHaruBeacon('sponsor_click',{tool_id:toolId,param_keys:vKey});
      const ns=(cfg.counterNamespace||'').trim();
      if(ns && location.protocol!=='file:' && !/^(localhost|127\.0\.0\.1)$/i.test(location.hostname)){
        hitAbacus(ns,['sponsor_click_total','sp_'+vKey]);
      }
    };
    spBox.append(meta,cta);
    preRelTarget.before(spBox);
  }
}

let __haruRuntime=null;
function mount(id,calc){
 const box=$('#inputs'),rows=$('#rows'),fields=$$('#inputs input,#inputs select'),state=$('#state');
 const reset=()=>{HTMLFormElement.prototype.reset.call(box);fields.forEach(f=>{if(f.dataset.date)f.value=u.add(u.today,Number(f.dataset.date))});display(false)};
 function display(changed=true){
  if($('button#reset'))$('button#reset').setAttribute('aria-label',I18N.resetAria);
  const invalid=fields.some(f=>!f.validity.valid);
  if(invalid){state.textContent=I18N.checkInput;rows.replaceChildren(make('p',I18N.invalidMsg));return}
  const vals=fields.map(f=>f.type==='time'?+f.value.slice(0,2)*60+Number(f.value.slice(3)):['number','select-one'].includes(f.type)?Number(f.value):f.value);
  try{
   let results=calc(vals,u);
   if(!results.length||results.some(x=>/NaN|undefined|Infinity/.test(String(x[1]))))throw Error('invalid');
   state.textContent=changed?I18N.calcCustom:I18N.calcDefault;
   if([51,54,57].includes(id)&&!IS_EN)state.textContent=u.today+' · 오늘의 질문';
   rows.replaceChildren(...results.map(([a,b])=>{let item=make('div',''),dd=make('dd',String(b));if(id===60&&a==='읽기 예문'){dd.style.fontSize=vals[0]+'px';dd.style.maxWidth=vals[1]+'px'}item.append(make('dt',a),dd);return item}));
  }catch{state.textContent=I18N.calcError;rows.replaceChildren(make('p',I18N.calcErrorMsg))}
 }
 box.oninput=()=>display();box.onsubmit=e=>{e.preventDefault();display();$('#results').focus({preventScroll:true});$('#results').scrollIntoView({block:'center',behavior:'auto'})};
 if($('#reset'))$('#reset').onclick=reset;if($('#print'))$('#print').onclick=()=>print();
 if($('#copy'))$('#copy').onclick=async()=>{const deep=buildDeepLinkUrl(fields);const sep=deep.includes('?')?'&':'?';const attrUrl=deep+sep+'compare=1#tool';const footer=IS_EN?('\n👉 Re-calculate with my inputs: '+attrUrl):('\n👉 내 조건으로 다시 계산: '+attrUrl);const t=$('h1').textContent+'\n'+[...rows.children].map(el=>el.innerText.replace(/\n+/g,'  ')).join('\n')+footer;try{await navigator.clipboard.writeText(t);say(I18N.copied);trackEvent('copy_result',{tool_id:id,lang:IS_EN?'en':'ko'});emitHaruBeacon('copy_result',{tool_id:id});}catch{const r=document.createRange();r.selectNodeContents(rows);window.getSelection().removeAllRanges();window.getSelection().addRange(r);say(I18N.copyManual)}};
 if($('#share'))$('#share').onclick=async()=>{const deep=buildDeepLinkUrl(fields);const sep=deep.includes('?')?'&':'?';const shareUrl=deep+sep+'compare=1#tool';const topEl=rows.querySelector('div');const topTxt=topEl?topEl.innerText.replace(/\n+/g,': ').trim():'';if(typeof navigator.share==='function'){try{await navigator.share({title:document.title,text:($('h1')?.textContent||document.title)+(topTxt?' — '+topTxt:''),url:shareUrl});trackEvent('native_share',{tool_id:id,lang:IS_EN?'en':'ko',origin:'header'});emitHaruBeacon('native_share',{tool_id:id,param_keys:'header'});return;}catch(err){if(err&&err.name==='AbortError')return;}}try{await navigator.clipboard.writeText(shareUrl);say(I18N.copiedDeepLink);trackEvent('copy_deeplink',{tool_id:id,lang:IS_EN?'en':'ko'});emitHaruBeacon('copy_deeplink',{tool_id:id});}catch{prompt(I18N.promptUrl,shareUrl)}};
 if(id===82&&$('#ics'))$('#ics').onclick=()=>{
   if(!box.reportValidity())return;let dates=fields.map(f=>f.value);if(dates.slice(0,3).some((v,i)=>v>dates[i+1]))return say('시험 일정 순서를 확인해 주세요.');
   const short=d=>d.replaceAll('-',''),stamp=new Date().toISOString().replace(/[-:]/g,'').split('.')[0]+'Z';
   const host=(window.HARU_SITE?.customDomain)||'minstar.github.io';
   download(['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Haru//Exam//KO','CALSCALE:GREGORIAN',...dates.flatMap((d,k)=>['BEGIN:VEVENT','UID:haru-'+short(d)+'-'+k+'@'+host,'DTSTAMP:'+stamp,'DTSTART;VALUE=DATE:'+short(d),'DTEND;VALUE=DATE:'+short(u.add(d,1)),'SUMMARY:자격시험 · '+['접수 시작','접수 종료','응시일','결과 발표','입사 지원 마감'][k],'END:VEVENT']),'END:VCALENDAR',''].join('\r\n'),'exam-dates.ics','text/calendar;charset=utf-8')
 };
 __haruRuntime={id,calc,display,reset};
 reset()
}

function buildDeepLinkUrl(fields){
 const base=(document.querySelector('link[rel=canonical]')?.href||location.href.split('?')[0]).split('?')[0];
 const sp=new URLSearchParams();
 fields.forEach((f,i)=>{
   const key=f.dataset.param||('f'+i);
   if(f.value!==''&&f.value!==null&&f.value!==undefined)sp.set(key,f.value);
 });
 const qs=sp.toString();
 return qs?(base+'?'+qs):base;
}

function buildMarkdownReport(fields,resultPairs){
 const title=(document.title||$('h1')?.textContent||'Haru Tools').trim();
 const url=buildDeepLinkUrl(fields);
 const esc=s=>String(s).replace(/\|/g,'\\|').replace(/\r?\n/g,' ');
 const lines=['### '+title,'','| '+I18N.mdColItem+' | '+I18N.mdColVal+' |','| --- | --- |'];
 for(const [k,val] of resultPairs){lines.push('| '+esc(k)+' | **'+esc(val)+'** |');}
 lines.push('','> '+I18N.mdFooterPrefix+'['+esc(title)+']('+url+')');
 return lines.join('\n');
}

function buildCsvReport(fields,resultPairs){
 const title=(document.title||$('h1')?.textContent||'Haru Tools').trim();
 const url=buildDeepLinkUrl(fields);
 const deepUrl=url+(url.includes('?')?'&compare=1#tool':'#tool');
 const q=s=>'"'+String(s??'').replace(/"/g,'""').replace(/\r?\n/g,' ')+'"';
 const out=[[IS_EN?'Section':'구분',IS_EN?'Item':'항목',IS_EN?'Value':'값']];
 out.push([IS_EN?'Report':'리포트',IS_EN?'Calculator':'계산기',title]);
 out.push([IS_EN?'Report':'리포트',IS_EN?'Live Deep-Link':'조건 재계산 링크',deepUrl]);
 fields.forEach((f,i)=>{
   const lbl=(f.closest('label')?.childNodes[0]?.textContent||f.dataset.param||('f'+i)).trim();
   const unit=f.parentElement?.querySelector('small')?.textContent?.trim()||'';
   const val=f.tagName==='SELECT'?(f.options[f.selectedIndex]?.textContent||f.value).trim():(f.value+(unit?' '+unit:''));
   out.push([IS_EN?'Input':'입력 조건',lbl,val]);
 });
 for(const [k,val] of resultPairs){out.push([IS_EN?'Result':'계산 결과',k,val]);}
 return '\uFEFF'+out.map(r=>r.map(q).join(',')).join('\r\n')+'\r\n';
}

function buildEmbedSnippet(fields){
 const fullUrl=buildDeepLinkUrl(fields);
 const sep=fullUrl.includes('?')?'&':'?';
 const embedUrl=fullUrl+sep+'embed=1';
 const liveUrl=fullUrl+sep+'compare=1#tool';
 const rawTitle=($('h1')?.textContent||document.title||'Haru Tools').trim();
 const safeTitle=rawTitle.replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
 const siteName=IS_EN?'Haru Tools':'하루도구';
 const credit=IS_EN
   ?('Powered by <a href="'+liveUrl+'" target="_blank" rel="noopener">'+safeTitle+' — '+siteName+'</a>')
   :('무료 계산기 출처: <a href="'+liveUrl+'" target="_blank" rel="noopener">'+safeTitle+' — '+siteName+' (조건 바꿔 전체 보기)</a>');
 return '<iframe src="'+embedUrl+'" title="'+safeTitle+'" width="100%" height="720" loading="lazy" style="border:1px solid #dbe1e9;border-radius:16px;background:#fff;max-width:100%" referrerpolicy="no-referrer-when-downgrade"></iframe>\n<p style="font-size:13px;margin:8px 0 0;color:#506079">'+credit+'</p>';
}

function buildBriefSummary(fields,resultPairs,focusIdx){
 const title=($('h1')?.textContent||document.title||'Haru Tools').trim();
 const url=buildDeepLinkUrl(fields);
 const sep=url.includes('?')?'&':'?';
 const liveUrl=url+sep+'compare=1#tool';
 const fi=resultPairs[focusIdx]?focusIdx:0;
 const picked=[];
 if(resultPairs[fi])picked.push(resultPairs[fi]);
 for(let i=0;i<resultPairs.length&&picked.length<3;i++){if(i!==fi)picked.push(resultPairs[i]);}
 const head=IS_EN?('📌 [Haru Tools] '+title):('📌 [하루도구] '+title);
 const body=picked.map(([k,val])=>'• '+k+': '+val).join('\n');
 const tail=IS_EN?('👉 Recalculate with your numbers: '+liveUrl):('👉 내 조건으로 바로 비교하기: '+liveUrl);
 return head+'\n'+body+'\n'+tail;
}

function buildVsDeepLinkUrl(fields,baselineInputs){
 const baseUrl=buildDeepLinkUrl(fields);
 const pairs=[];
 if(baselineInputs&&typeof baselineInputs==='object'){
   for(const [k,val] of Object.entries(baselineInputs)){
     if(val!==''&&val!==null&&val!==undefined)pairs.push(encodeURIComponent(k)+':'+encodeURIComponent(String(val)));
   }
 }
 const sep=baseUrl.includes('?')?'&':'?';
 return baseUrl+sep+(pairs.length?('vs='+pairs.join(',')+'&'):'')+'compare=1#tool';
}

function formatKrwWords(val,isEn){
 const n=Math.round(Number(val));
 if(!Number.isFinite(n))return '';
 const sign=n<0?'-':'';
 const a=Math.abs(n);
 if(isEn){
   if(a>=1e9)return sign+'₩'+(a/1e9).toFixed(a%1e9===0?0:2).replace(/\.?0+$/,'')+'B ('+sign+u.n(a)+' KRW)';
   if(a>=1e6)return sign+'₩'+(a/1e6).toFixed(a%1e6===0?0:1).replace(/\.0$/,'')+'M ('+sign+u.n(a)+' KRW)';
   if(a>=1e4)return sign+'₩'+(a/1e3).toFixed(0)+'K';
   return '';
 }
 if(a<10000)return '';
 const jo=Math.floor(a/1e12);
 const eok=Math.floor((a%1e12)/1e8);
 const man=Math.floor((a%1e8)/1e4);
 const rem=a%1e4;
 const parts=[];
 if(jo)parts.push(u.n(jo)+'조');
 if(eok)parts.push(u.n(eok)+'억');
 if(man)parts.push(u.n(man)+'만');
 if(rem&&!jo&&!eok)parts.push(u.n(rem));
 return sign+parts.join(' ')+' 원';
}

function formatFieldReadout(val,unit,isEn){
 const n=Number(val);
 if(!Number.isFinite(n)||n===0)return '';
 const ut=(unit||'').trim();
 if(ut==='원'||ut==='KRW'||ut==='원/월'||ut==='원/년')return formatKrwWords(n,isEn);
 if(ut==='만원'||ut==='만 원')return formatKrwWords(n*10000,isEn);
 if(ut==='M KRW'||ut==='백만원')return isEn?('₩'+u.n(n,1)+'M ('+formatKrwWords(n*1000000,false)+')'):formatKrwWords(n*1000000,false);
 if(ut==='USD'||ut==='$'){
   if(Math.abs(n)>=1e6)return '$'+(n/1e6).toFixed(2).replace(/\.?0+$/,'')+'M ($'+u.n(n)+')';
   if(Math.abs(n)>=1000)return '$'+(n/1e3).toFixed(1).replace(/\.0$/,'')+'K ($'+u.n(n)+')';
   return '';
 }
 if(/토큰|tokens?|회|calls?|runs?|건|세션|sessions?|prompts?/i.test(ut)){
   const a=Math.abs(n);
   if(a>=1e6)return (n/1e6).toFixed(2).replace(/\.?0+$/,'')+'M '+(isEn?ut:('('+u.n(Math.round(n/1e4))+'만 '+ut+')'));
   if(a>=1e4)return isEn?((n/1e3).toFixed(1).replace(/\.0$/,'')+'K '+ut):(u.n(n/1e4,1)+'만 '+ut);
 }
 return '';
}

function parsePrimaryMetric(str){
 const s=String(str||'');
 const m=s.match(/(₩|\$)?(-?\d[\d,]*(?:\.\d+)?)\s*(원|KRW|%|USD|GB|만\s*원|개월|년|회|tok\/s|M)?/);
 if(!m)return null;
 const num=Number(m[2].replace(/,/g,''));
 if(!Number.isFinite(num))return null;
 const unit=(m[1]||'')+(m[3]||'');
 return {num,unit};
}

function parseFirstCurrencyNumber(str,preferDollar=false){
 const s=String(str||'');
 if(preferDollar){
   const dm=s.match(/\$\s*(-?\d[\d,]*(?:\.\d+)?)/);
   if(dm)return Number(dm[1].replace(/,/g,''));
 }
 const km=s.match(/(?:₩\s*)?(-?\d[\d,]*(?:\.\d+)?)\s*(?:원|KRW)/);
 if(km)return Number(km[1].replace(/,/g,''));
 const w2=s.match(/₩\s*(-?\d[\d,]*(?:\.\d+)?)/);
 if(w2)return Number(w2[1].replace(/,/g,''));
 const any=s.match(/(-?\d[\d,]*(?:\.\d+)?)/);
 return any?Number(any[1].replace(/,/g,'')):NaN;
}

function drawSvgCurve(container,cfg){
 if(!container||!cfg||!Array.isArray(cfg.series)||!cfg.series.length)return;
 const W=460,H=168,padL=46,padR=16,padT=18,padB=28;
 const allX=[],allY=[];
 cfg.series.forEach(s=>s.pts.forEach(([x,y])=>{if(Number.isFinite(x)&&Number.isFinite(y)){allX.push(x);allY.push(y);}}));
 if(allX.length<2||allY.length<2)return;
 const minX=Math.min(...allX),maxX=Math.max(...allX);
 const minY=Math.min(0,...allY),maxY=Math.max(...allY)*1.08;
 if(!(maxX>minX)||!(maxY>minY))return;
 const sx=x=>padL+(x-minX)/(maxX-minX)*(W-padL-padR);
 const sy=y=>H-padB-(y-minY)/(maxY-minY)*(H-padT-padB);
 const fmtY=cfg.fmtY||(v=>Math.abs(v)>=1e8?(v/1e8).toFixed(1)+'억':Math.abs(v)>=1e4?(v/1e4).toFixed(0)+'만':u.n(v,0));
 const fmtX=cfg.fmtX||(v=>u.n(v,0));
 const ns='http://www.w3.org/2000/svg';
 const el=(tag,attrs={})=>{const n=document.createElementNS(ns,tag);for(const [k,val] of Object.entries(attrs))n.setAttribute(k,String(val));return n;};
 const wrap=make('div','','haru-svg-chart');
 const h4=make('h4',cfg.title||'');
 if(cfg.subtitle)h4.append(make('small',cfg.subtitle));
 const svg=el('svg',{viewBox:`0 0 ${W} ${H}`,role:'img','aria-label':cfg.title||'Trend chart'});
 [0,0.5,1].forEach(r=>{
   const yy=padT+(1-r)*(H-padT-padB);
   const val=minY+r*(maxY-minY);
   svg.append(el('line',{x1:padL,y1:yy,x2:W-padR,y2:yy,stroke:'#dce3ec','stroke-width':1,'stroke-dasharray':r===0?'':'3 3'}));
   const tx=el('text',{x:padL-6,y:yy+3,'text-anchor':'end',fill:'#64748b','font-size':10,'font-family':'ui-monospace,Consolas,monospace'});
   tx.textContent=fmtY(val);
   svg.append(tx);
 });
 [minX,(minX+maxX)/2,maxX].forEach((xv,idx)=>{
   const tx=el('text',{x:sx(xv),y:H-8,'text-anchor':idx===0?'start':idx===2?'end':'middle',fill:'#64748b','font-size':10,'font-family':'ui-monospace,Consolas,monospace'});
   tx.textContent=fmtX(xv);
   svg.append(tx);
 });
 if(Number.isFinite(cfg.currentX)&&cfg.currentX>=minX&&cfg.currentX<=maxX){
   const cx=sx(cfg.currentX);
   svg.append(el('line',{x1:cx,y1:padT,x2:cx,y2:H-padB,stroke:'#94a3b8','stroke-width':1.3,'stroke-dasharray':'4 3'}));
 }
 cfg.series.forEach(s=>{
   const d=s.pts.map(([x,y],i)=>(i===0?'M':'L')+sx(x).toFixed(1)+','+sy(y).toFixed(1)).join(' ');
   svg.append(el('path',{d,fill:'none',stroke:s.color,'stroke-width':2.4,'stroke-linecap':'round','stroke-linejoin':'round','stroke-dasharray':s.dashed?'5 4':''}));
 });
 if(cfg.breakEven&&Number.isFinite(cfg.breakEven.x)&&Number.isFinite(cfg.breakEven.y)&&cfg.breakEven.x>=minX&&cfg.breakEven.x<=maxX){
   const bx=sx(cfg.breakEven.x),by=sy(cfg.breakEven.y);
   svg.append(el('circle',{cx:bx,cy:by,r:5,fill:'#ffffff',stroke:'#d9480f','stroke-width':2.5}));
   const bl=el('text',{x:Math.min(W-padR-4,Math.max(padL+4,bx)),y:Math.max(padT+10,by-9),'text-anchor':bx>W*0.72?'end':'middle',fill:'#c2410c','font-size':10,'font-weight':700});
   bl.textContent=cfg.breakEven.label||'Break-even';
   svg.append(bl);
 }
 wrap.append(h4,svg);
 const leg=make('div','','haru-svg-legend');
 cfg.series.forEach(s=>{
   const item=make('span','');
   const dot=make('i','');dot.style.background=s.color;
   item.append(dot,s.name);
   leg.append(item);
 });
 wrap.append(leg);
 container.append(wrap);
}

function drawStackedComposition(container,title,segments){
 if(!container||!Array.isArray(segments)||!segments.length)return;
 const total=segments.reduce((a,s)=>a+Math.max(0,s.val),0);
 if(!(total>0))return;
 const wrap=make('div','','haru-svg-chart');
 wrap.append(make('h4',title));
 const bar=make('div','','stacked-bar');
 const leg=make('div','','haru-svg-legend');
 segments.forEach(s=>{
   if(s.val<=0)return;
   const pct=s.val/total*100;
   const seg=make('span','');
   seg.style.width=pct.toFixed(2)+'%';
   seg.style.background=s.color;
   seg.title=s.name+' '+pct.toFixed(1)+'%';
   bar.append(seg);
   const item=make('span','');
   const dot=make('i','');dot.style.background=s.color;
   item.append(dot,s.name+' '+pct.toFixed(1)+'%');
   leg.append(item);
 });
 wrap.append(bar,leg);
 container.append(wrap);
}

let __haruDeferredPwa=null;
function initPwaSupport(){
 if(IS_EMBED)return;
 const canSw=location.protocol==='https:'||/^(localhost|127\.0\.0\.1)$/i.test(location.hostname);
 if(canSw && 'serviceWorker' in navigator){
   window.addEventListener('load',()=>{
     navigator.serviceWorker.register((IS_EN?'../':'')+'sw.js').catch(()=>{});
   },{once:true});
 }
 window.addEventListener('beforeinstallprompt',e=>{
   e.preventDefault();
   __haruDeferredPwa=e;
   const btn=$('#cmdPwaBtn');
   if(btn)btn.hidden=false;
 });
}

let __haruCmdCatalog=null;
function mountCommandPaletteAndHeader(){
 if(IS_EMBED)return;
 const utils=$('header .utilities');
 if(utils && !$('#cmdOpen')){
   const homeA=make('a','','home-pill');
   homeA.href='./';
   homeA.title=I18N.homeTitle;
   homeA.setAttribute('aria-label',I18N.homeTitle);
   homeA.innerHTML='<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5.5v-6.5h-5V21H4a1 1 0 0 1-1-1z"/></svg><span>'+I18N.homeBtn+'</span>';
   const cmdBtn=make('button','','cmd-pill');
   cmdBtn.type='button';cmdBtn.id='cmdOpen';
   cmdBtn.setAttribute('aria-label',I18N.cmdBtn+' (Ctrl+K)');
   cmdBtn.innerHTML='<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><span>'+I18N.cmdBtn+'</span><kbd>⌘K</kbd>';
   utils.prepend(homeA,cmdBtn);
   cmdBtn.onclick=()=>openCmdPalette();
 }
 let dlg=null,inp=null,body=null,activeIdx=0,flatLinks=[];
 const resolveHref=(slug,isEnItem)=>{
   const clean=String(slug||'').replace(/^en\//,'');
   if(IS_EN)return isEnItem?(clean+'.html'):('../'+clean+'.html');
   return isEnItem?('en/'+clean+'.html'):(clean+'.html');
 };
 const loadCatalog=async()=>{
   if(__haruCmdCatalog)return __haruCmdCatalog;
   try{
     const cached=sessionStorage.getItem('haru.cmd_idx_v23');
     if(cached){__haruCmdCatalog=JSON.parse(cached);return __haruCmdCatalog;}
   }catch{}
   try{
     const res=await fetch((IS_EN?'../':'')+'api/v1/index.json');
     if(res.ok){
       const d=await res.json();
       __haruCmdCatalog=d;
       try{sessionStorage.setItem('haru.cmd_idx_v23',JSON.stringify(d));}catch{}
       return d;
     }
   }catch{}
   return null;
 };
 const setHighlight=idx=>{
   if(!flatLinks.length)return;
   activeIdx=(idx+flatLinks.length)%flatLinks.length;
   flatLinks.forEach((a,i)=>{
     a.setAttribute('aria-selected',String(i===activeIdx));
     if(i===activeIdx)a.scrollIntoView({block:'nearest'});
   });
 };
 const renderList=(q='')=>{
   if(!body)return;
   body.replaceChildren();
   flatLinks=[];activeIdx=0;
   const d=__haruCmdCatalog;
   const norm=s=>String(s||'').toLowerCase().normalize('NFC').replace(/\s+/g,'');
   const tokens=String(q||'').trim().split(/\s+/).filter(Boolean).map(norm);
   const addGroup=(title,items)=>{
     if(!items.length)return;
     const grp=make('div','','cmd-group');
     grp.append(make('div',title,'cmd-group-title'));
     items.forEach(it=>{
       const a=make('a','','cmd-item');
       a.href=it.href;
       a.setAttribute('role','option');
       const main=make('div','','cmd-item-main');
       main.append(make('strong',it.title));
       if(it.sub)main.append(make('small',it.sub));
       const badge=make('span',it.badge||'','cmd-badge'+(it.isBoard?' is-board':''));
       a.append(main,badge);
       a.onmouseenter=()=>setHighlight(flatLinks.indexOf(a));
       grp.append(a);
       flatLinks.push(a);
     });
     body.append(grp);
   };
   if(!tokens.length){
     let rec=[];try{rec=JSON.parse(get('recent_tools','[]'))||[];}catch{rec=[];}
     if(Array.isArray(rec)&&rec.length){
       addGroup(I18N.cmdRecent,rec.slice(0,5).map(r=>({
         title:r.title,sub:r.slug,href:resolveHref(r.slug,IS_EN&&r.lang==='en'),badge:IS_EN?'Recent':'최근'
       })));
     }
     if(d){
       const pool=IS_EN?(d.english_calculators||[]):(d.korean_calculators||[]);
       const savedIds=new Set(get('saved').split(',').filter(Boolean));
       const savedItems=pool.filter(t=>savedIds.has(String(t.id))).slice(0,6).map(t=>({
         title:t.short_name||t.title,sub:t.question||t.title,href:resolveHref(t.slug,IS_EN),badge:IS_EN?'Saved':'저장됨'
       }));
       if(savedItems.length)addGroup(I18N.cmdSaved,savedItems);
       const oneStopSlugs=['home-buying-allinone','job-offer-allinone','korea-trip-allinone','ai-agent-finops-allinone','paycheck-2027-impact','youth-future-savings','coding-agent-team-cost','dual-income-tax-optimizer','njob-side-hustle-nhis-tax','multimodal-ocr-router-cost'];
       const featured=pool.filter(t=>oneStopSlugs.includes(t.slug)).map(t=>({
         title:t.short_name||t.title,sub:t.question||t.title,href:resolveHref(t.slug,IS_EN),badge:IS_EN?'All-in-One':'원스톱 보드',isBoard:true
       }));
       const tbls=(d.master_tables||[]).filter(tb=>IS_EN?tb.lang==='en':tb.lang==='ko').slice(0,4).map(tb=>({
         title:tb.title.split('·')[0].trim(),sub:tb.description,href:resolveHref(tb.slug,tb.lang==='en'),badge:IS_EN?'Master Table':'조견표'
       }));
       addGroup(I18N.cmdBoards,[...featured,...tbls]);
     }
     if(!flatLinks.length)body.append(make('p',I18N.cmdEmpty,'cmd-empty'));
     else setHighlight(0);
     return;
   }
   if(!d){body.append(make('p',IS_EN?'Loading catalog...':'도구 목록을 불러오는 중...','cmd-empty'));return;}
   const entries=[];
   const prim=IS_EN?(d.english_calculators||[]):(d.korean_calculators||[]);
   const sec=IS_EN?(d.korean_calculators||[]):(d.english_calculators||[]);
   const seen=new Set();
   const pushEntry=(item)=>{
     const hay=norm([item.title,item.sub,item.slug,item.badge,item.extra].join(' '));
     if(tokens.every(tk=>hay.includes(tk)))entries.push(item);
   };
   prim.forEach(t=>{
     seen.add(t.slug);
     const isBoard=/allinone$/.test(t.slug);
     pushEntry({title:t.short_name||t.title,sub:t.question||t.title,slug:t.slug,href:resolveHref(t.slug,IS_EN),badge:isBoard?(IS_EN?'All-in-One':'원스톱'):t.category,isBoard,extra:(t.parameters||[]).join(' ')});
   });
   (d.master_tables||[]).filter(tb=>IS_EN?tb.lang==='en':tb.lang==='ko').forEach(tb=>{
     pushEntry({title:tb.title.split('·')[0].trim(),sub:tb.description,slug:tb.slug,href:resolveHref(tb.slug,tb.lang==='en'),badge:IS_EN?'Table':'조견표',extra:tb.category});
   });
   (d.topic_hubs||[]).filter(h=>h.slug!=='en'&&(IS_EN?h.lang==='en':h.lang!=='en')).forEach(h=>{
     pushEntry({title:h.title.split('·')[0].trim(),sub:h.description,slug:h.slug,href:resolveHref(h.slug,h.lang==='en'),badge:IS_EN?'Playbook':'플레이북',extra:h.category});
   });
   sec.forEach(t=>{
     if(seen.has(t.slug))return;
     pushEntry({title:t.short_name||t.title,sub:t.question||t.title,slug:t.slug,href:resolveHref(t.slug,!IS_EN),badge:IS_EN?'KO':'EN',extra:t.category});
   });
   if(entries.length)addGroup(I18N.cmdResults+' ('+entries.length+')',entries.slice(0,24));
   else body.append(make('p',I18N.cmdEmpty,'cmd-empty'));
   if(flatLinks.length)setHighlight(0);
 };
 const ensureDialog=()=>{
   if(dlg)return;
   dlg=document.createElement('dialog');
   dlg.id='haruCmdModal';dlg.className='haru-cmd';
   dlg.setAttribute('aria-label',I18N.cmdBtn);
   const hd=make('div','','cmd-head');
   hd.innerHTML='<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>';
   inp=document.createElement('input');
   inp.type='search';inp.placeholder=I18N.cmdPlaceholder;inp.autocomplete='off';inp.setAttribute('aria-label',I18N.cmdBtn);
   const clsBtn=make('button','ESC','cmd-close');clsBtn.type='button';clsBtn.onclick=()=>dlg.close();
   hd.append(inp,clsBtn);
   body=make('div','','cmd-body');body.setAttribute('role','listbox');
   const ft=make('div','','cmd-foot');
   const keys=make('div','','cmd-keys');
   keys.innerHTML='<kbd>↑</kbd><kbd>↓</kbd> '+(IS_EN?'Move':'이동')+' · <kbd>Enter</kbd> '+(IS_EN?'Open':'열기')+' · <kbd>ESC</kbd> '+(IS_EN?'Close':'닫기');
   const pwaBtn=make('button','','pwa-install-btn');
   pwaBtn.id='cmdPwaBtn';pwaBtn.type='button';pwaBtn.hidden=!__haruDeferredPwa;
   pwaBtn.innerHTML='📲 <span>'+I18N.cmdInstall+'</span>';
   pwaBtn.onclick=async()=>{
     if(!__haruDeferredPwa)return;
     __haruDeferredPwa.prompt();
     try{await __haruDeferredPwa.userChoice;}catch{}
     __haruDeferredPwa=null;pwaBtn.hidden=true;
   };
   ft.append(keys,pwaBtn);
   dlg.append(hd,body,ft);
   document.body.append(dlg);
   dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close();});
   inp.addEventListener('input',()=>renderList(inp.value));
   inp.addEventListener('keydown',e=>{
     if(e.key==='ArrowDown'){e.preventDefault();setHighlight(activeIdx+1);}
     else if(e.key==='ArrowUp'){e.preventDefault();setHighlight(activeIdx-1);}
     else if(e.key==='Enter'&&flatLinks[activeIdx]){e.preventDefault();location.href=flatLinks[activeIdx].href;}
   });
 };
 const openCmdPalette=async()=>{
   ensureDialog();
   if(!dlg.open)dlg.showModal();
   inp.value='';
   renderList('');
   inp.focus();
   if(!__haruCmdCatalog){
     await loadCatalog();
     if(dlg.open)renderList(inp.value);
   }
 };
 window.addEventListener('keydown',e=>{
   if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();dlg&&dlg.open?dlg.close():openCmdPalette();return;}
   if(e.key==='/'&&!e.ctrlKey&&!e.metaKey&&!e.altKey){
     const tag=(document.activeElement?.tagName||'').toUpperCase();
     if(tag!=='INPUT'&&tag!=='TEXTAREA'&&tag!=='SELECT'&&!document.activeElement?.isContentEditable){
       e.preventDefault();openCmdPalette();
     }
   }
 });
}

function renderResultCardPng(fields,resultPairs,focusIdx){
 if(!resultPairs||!resultPairs.length)return;
 const W=1080,H=1080;
 const canvas=document.createElement('canvas');
 canvas.width=W;canvas.height=H;
 const ctx=canvas.getContext('2d');
 if(!ctx)return;
 const cs=getComputedStyle(document.documentElement);
 const accent=(cs.getPropertyValue('--accent')||'').trim()||'#15654e';
 const ink=(cs.getPropertyValue('--ink')||'').trim()||'#142b27';
 const shade=(cs.getPropertyValue('--shade')||'').trim()||'#edf4f1';
 const paper=(cs.getPropertyValue('--paper')||'').trim()||'#f8fafc';
 const fontSans='"Pretendard","Apple SD Gothic Neo","Malgun Gothic","Noto Sans KR",system-ui,sans-serif';
 const rr=(x,y,w,h,r)=>{
   ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);
   ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();
 };
 const trunc=(str,maxW)=>{
   let s=String(str??'').replace(/\s+/g,' ').trim();
   if(ctx.measureText(s).width<=maxW)return s;
   while(s.length>1 && ctx.measureText(s+'…').width>maxW)s=s.slice(0,-1);
   return s+'…';
 };
 const wrapLines=(str,maxW,maxLines)=>{
   const chars=Array.from(String(str??'').replace(/\s+/g,' ').trim());
   const lines=[];let cur='';
   for(const ch of chars){
     if(ctx.measureText(cur+ch).width>maxW && cur){
       lines.push(cur.trim());cur=ch===' '?'':ch;
       if(lines.length===maxLines-1)break;
     }else{cur+=ch;}
   }
   const consumed=lines.join('').length+cur.length;
   let tail=cur;
   if(consumed<chars.length){tail=trunc(cur+chars.slice(consumed).join(''),maxW);}
   if(tail.trim())lines.push(tail.trim());
   return lines.slice(0,maxLines);
 };

 ctx.fillStyle=shade;ctx.fillRect(0,0,W,H);
 ctx.fillStyle=accent;ctx.fillRect(0,0,W,18);
 ctx.save();
 ctx.shadowColor='rgba(16,32,48,0.10)';ctx.shadowBlur=32;ctx.shadowOffsetY=12;
 rr(52,54,976,972,34);ctx.fillStyle='#ffffff';ctx.fill();
 ctx.restore();
 rr(52,54,976,972,34);ctx.strokeStyle='#dce3ec';ctx.lineWidth=2;ctx.stroke();

 /* Top badge bar */
 rr(104,100,260,44,22);ctx.fillStyle=accent;ctx.fill();
 ctx.fillStyle='#ffffff';ctx.font='800 21px '+fontSans;ctx.textBaseline='middle';
 ctx.fillText(IS_EN?'HARU TOOLS · 2026–2027':'하루도구 · 2026–2027 검증',126,122);
 ctx.fillStyle='#5c6b7e';ctx.font='600 21px '+fontSans;ctx.textAlign='right';
 ctx.fillText(u.today+' · '+(IS_EN?'100% Client-Side':'로그인 없는 브라우저 계산'),976,122);
 ctx.textAlign='left';

 /* Title */
 const rawTitle=($('h1')?.textContent||document.title||'Haru Tools').trim();
 ctx.fillStyle=ink;ctx.font='800 38px '+fontSans;ctx.textBaseline='top';
 const titleLines=wrapLines(rawTitle,872,2);
 titleLines.forEach((ln,i)=>ctx.fillText(ln,104,168+i*50));

 /* Focus Hero Card */
 const fi=resultPairs[focusIdx]?focusIdx:0;
 const [kLabel,kVal]=resultPairs[fi];
 const heroY=titleLines.length>1?288:246;
 const heroH=196;
 rr(104,heroY,872,heroH,24);ctx.fillStyle=ink;ctx.fill();
 ctx.fillStyle='#cfe3dc';ctx.font='600 23px '+fontSans;ctx.textBaseline='top';
 ctx.fillText(trunc(kLabel,812),138,heroY+28);
 let valSize=46;
 ctx.font='800 '+valSize+'px '+fontSans;
 while(valSize>28 && ctx.measureText(kVal).width>812*1.85){valSize-=3;ctx.font='800 '+valSize+'px '+fontSans;}
 const valLines=wrapLines(kVal,812,2);
 ctx.fillStyle='#b2f2d1';
 valLines.forEach((ln,i)=>ctx.fillText(ln,138,heroY+72+i*(valSize+10)));

 /* Secondary result rows */
 const others=resultPairs.filter((_,idx)=>idx!==fi).slice(0,4);
 let rowY=heroY+heroH+32;
 const rowStep=others.length<=3?88:78;
 others.forEach(([dt,dd],idx)=>{
   if(idx>0){
     ctx.strokeStyle='#e6ecf2';ctx.lineWidth=1.5;
     ctx.beginPath();ctx.moveTo(104,rowY-12);ctx.lineTo(976,rowY-12);ctx.stroke();
   }
   ctx.fillStyle='#596a7e';ctx.font='600 21px '+fontSans;ctx.textBaseline='top';
   ctx.fillText(trunc(dt,872),104,rowY);
   ctx.fillStyle=ink;ctx.font='700 24px '+fontSans;
   ctx.fillText(trunc(dd,872),104,rowY+30);
   rowY+=rowStep;
 });

 /* Compact input snapshot pill box */
 const inChips=[];
 fields.slice(0,4).forEach(f=>{
   const lbl=(f.closest('label')?.childNodes[0]?.textContent||'').trim().split('(')[0].trim();
   const unit=f.parentElement?.querySelector('small')?.textContent?.trim()||'';
   const val=f.tagName==='SELECT'?(f.options[f.selectedIndex]?.textContent||f.value).trim().slice(0,18):(f.value+(unit?' '+unit:''));
   if(lbl)inChips.push(lbl+': '+val);
 });
 if(inChips.length){
   rr(104,864,872,58,14);ctx.fillStyle=paper;ctx.fill();
   ctx.strokeStyle='#e1e8ef';ctx.lineWidth=1;ctx.stroke();
   ctx.fillStyle='#4a5b6e';ctx.font='600 19px '+fontSans;ctx.textBaseline='middle';
   ctx.fillText(trunc((IS_EN?'Inputs · ':'입력 조건 · ')+inChips.join('  |  '),836),122,893);
 }

 /* Footer attribution */
 const slug=(location.pathname.split('/').pop()||'haru-tool').replace(/\.html$/,'');
 const shortUrl='minstar.github.io/haru-tools/'+(IS_EN?'en/':'')+slug+'.html';
 ctx.fillStyle=accent;ctx.font='700 21px ui-monospace,Consolas,monospace';ctx.textBaseline='middle';
 ctx.fillText(shortUrl,104,970);
 ctx.fillStyle='#64748b';ctx.font='600 20px '+fontSans;ctx.textAlign='right';
 ctx.fillText(IS_EN?'Re-calculate live at Haru Tools':'하루도구에서 내 조건으로 바로 재계산',976,970);
 ctx.textAlign='left';

 const fname=slug+'-haru-card.png';
 if(canvas.toBlob){
   canvas.toBlob(blob=>{
     if(!blob)return;
     const a=document.createElement('a');
     a.download=fname;a.href=URL.createObjectURL(blob);a.click();
     setTimeout(()=>URL.revokeObjectURL(a.href),2000);
   },'image/png');
 }else{
   const a=document.createElement('a');
   a.download=fname;a.href=canvas.toDataURL('image/png');a.click();
 }
}

function applyFieldQueryValue(field,rawVal){
 if(rawVal===null||rawVal===undefined||rawVal==='')return false;
 const val=String(rawVal).trim();
 if(field.tagName==='SELECT'){
   const exact=Array.from(field.options).find(o=>o.value===val);
   if(exact){field.value=exact.value;return true;}
   const norm=s=>s.toLowerCase().replace(/\s+/g,'');
   const target=norm(val);
   const byText=Array.from(field.options).find(o=>norm(o.textContent)===target)||Array.from(field.options).find(o=>norm(o.textContent).includes(target));
   if(byText){field.value=byText.value;return true;}
   return false;
 }
 if(field.type==='date'&&/^today([+-]\d+)?$/i.test(val)){
   field.value=u.add(u.today,Number(val.slice(5)||0));
   return true;
 }
 field.value=val;
 if(!field.validity.valid)return false;
 return true;
}

/* Progressive WebMCP Registration (navigator.modelContext) for Browser-Native AI Agents */
function registerWebMcpTool(id,fields,form,getContent){
 const mc=navigator.modelContext;
 if(!mc)return;
 const slug=(location.pathname.split('/').pop()||'tool').replace(/\.html$/,'').replace(/[^a-zA-Z0-9_]/g,'_');
 const props={},req=[];
 fields.forEach((f,i)=>{
   const key=f.dataset.param||('f'+i);
   const label=(f.closest('label')?.childNodes[0]?.textContent||key).trim();
   const unit=f.parentElement?.querySelector('small')?.textContent?.trim()||'';
   if(f.tagName==='SELECT'){
     const opts=Array.from(f.options).map(o=>o.value+'='+o.textContent.trim()).join('; ');
     props[key]={type:'string',description:label+' ('+opts+')'};
   }else if(f.type==='number'){
     props[key]={type:'number',description:label+(unit?' ['+unit+']':'')};
   }else{
     props[key]={type:'string',description:label+(unit?' ['+unit+']':'')};
   }
 });
 const toolDef={
   name:'calculate_'+slug,
   description:(document.querySelector('meta[name="description"]')?.content||document.title)+' Updates the live calculator on screen and returns computed rows.',
   inputSchema:{type:'object',properties:props,required:req},
   execute:async(args={})=>{
     fields.forEach((f,i)=>{
       const key=f.dataset.param||('f'+i);
       if(args[key]!==undefined)applyFieldQueryValue(f,args[key]);
     });
     form.dispatchEvent(new Event('input',{bubbles:true}));
     emitHaruBeacon('webmcp_execute',{tool_id:id,channel:'webmcp_inbrowser',source_name:'navigator_modelContext',param_count:Object.keys(args||{}).length,param_keys:Object.keys(args||{}).slice(0,6).join(',')});
     trackEvent('webmcp_execute',{tool_id:id,lang:IS_EN?'en':'ko'});
     const pairs=getContent();
     return {
       toolId:id,
       deepLink:buildDeepLinkUrl(fields),
       results:Object.fromEntries(pairs)
     };
   }
 };
 try{
   if(typeof mc.registerTool==='function')mc.registerTool(toolDef);
   else if(typeof mc.provideContext==='function')mc.provideContext({tools:[toolDef]});
 }catch{}
}

const NEXT_CHAINS={
 1:[
  {slug:'isa-tax-compare',en:true,ko:'중개형 ISA 9.9% 손익통산·비과세 절세액 비교',enTxt:'Compare Brokerage ISA 9.9% Tax-Loss Netting',map:v=>({div_gain:Math.round(v(2)*v(3)*(v(4)+v(5))/100)})},
  {slug:'loan-prepay-break',en:true,ko:'목돈 대출 중도상환 vs 정기예금 세후 수익 저울',enTxt:'Compare Loan Prepayment vs. Fixed Deposit After-Tax',map:v=>({amount:Math.round(v(2)*v(3)),dep_rate:Math.round((v(4)+v(5))*100)/100})},
  {slug:'pension-irp-tax',en:true,ko:'연금저축·IRP 16.5% 세액공제 환급액 계산',enTxt:'Calculate Pension / IRP 16.5% Tax Credit Refund',map:()=>({})},
  {slug:'table-deposit-interest',en:true,isTable:true,ko:'2026·2027 정기예금 원금별 세후 이자·ISA 조견표 (1,000만~5억)',enTxt:'2026–2027 Korea Term Deposit & ISA Tax Table (₩10M–₩500M)'}
 ],
 80:[
  {slug:'korea-customs-duty',en:true,ko:'이 주문의 해외직구 $150/$200 관부가세 자동 계산',enTxt:'Auto-Calculate Korea $150/$200 Customs Duty & 10% VAT',map:v=>({item_price_usd:v(0),customs_fx_krw:v(1),intl_ship_usd:v(1)>0?Math.round(v(2)/v(1)*10)/10:18})},
  {slug:'korea-tax-refund',en:true,ko:'방한 외국인 부가세 즉시·사후 면세 환급액 계산',enTxt:'Calculate Korea Tourist VAT Tax Refund Brackets',map:v=>({r1:Math.round(v(0)*v(1))})},
  {slug:'korea-esim-exchange',en:true,ko:'공항 환전·트래블카드 환율 스프레드·eSIM 절약액',enTxt:'Compare Korea FX Spread & Travel Card Savings',map:v=>({cash_budget_krw:Math.round(v(0)*v(1))})}
 ],
 89:[
  {slug:'llm-budget',en:true,ko:'GPT-4.1·Claude·Gemini 모델별 월간 토큰 예산',enTxt:'Compare GPT-4.1, Claude & Gemini Monthly API Bills',map:()=>({})},
  {slug:'prompt-cache-cost',en:true,ko:'프롬프트 캐싱 90% 할인·배치 50% 손익분기',enTxt:'Check Prompt Caching TTL & 50% Batch Break-Even',map:()=>({})},
  {slug:'agent-search-cost',en:true,ko:'멀티스텝 검색 에이전트 누적 토큰·API 원가',enTxt:'Model Multi-Step ReAct Agent & Search API Cost',map:()=>({})}
 ],
 90:[
  {slug:'vram-selfhost-breakeven',en:true,ko:'LLM VRAM·KV캐시 산정 & GPU 셀프호스팅 vs API 손익분기',enTxt:'Size LLM VRAM & Check GPU Self-Hosting vs. API Break-Even',map:()=>({})},
  {slug:'rl-posttraining-cost',en:true,ko:'RL 사후학습(GRPO) 그룹 롤아웃·툴 대기 H100 원가',enTxt:'Model RL Post-Training (GRPO) Rollout & H100 GPU Cost',map:()=>({})},
  {slug:'llm-budget',en:true,ko:'자체 GPU 서빙 vs 상용 LLM API 7종 월간 예산',enTxt:'Compare Self-Hosted GPU vs. 7 Commercial LLM APIs',map:()=>({})},
  {slug:'eval-budget',en:true,ko:'파인튜닝 후 LLM-as-a-Judge 반복 벤치마크 예산',enTxt:'Estimate Post-Training LLM-as-a-Judge Eval Budget',map:()=>({})}
 ],
 91:[
  {slug:'llm-budget',en:true,ko:'RAG·서비스용 LLM API 7종 월간 토큰 예산',enTxt:'Compare 7-Model LLM API Monthly Token Budgets',map:()=>({})},
  {slug:'embed-cost',en:true,ko:'RAG 문서 청크 오버랩·월간 재색인 임베딩 비용',enTxt:'Estimate RAG Document Chunk Overlap Embedding Cost',map:()=>({})},
  {slug:'gpu-hours',en:true,ko:'멀티 GPU 학습·셋업 유휴시간 대여 예산 계산',enTxt:'Calculate Cloud GPU Hours & Cold-Start Overhead',map:()=>({})}
 ],
 92:[
  {slug:'prompt-cache-cost',en:true,ko:'평가 루브릭 프롬프트 캐싱·배치 50% 절감액',enTxt:'Cut Eval Rubric Bills with Prompt Caching & Batch 50%',map:()=>({})},
  {slug:'agent-search-cost',en:true,ko:'멀티스텝 검색 에이전트 누적 토큰·검색 API 원가',enTxt:'Model Multi-Step Agent Loop & Search API Cost',map:()=>({})},
  {slug:'llm-budget',en:true,ko:'후보·판정 모델 7종 월간 API 단가 비교',enTxt:'Compare 7 Candidate & Judge LLM API Monthly Costs',map:()=>({})}
 ],
 103:[
  {slug:'loan-refinance-break',en:true,ko:'기존 대출 갈아타기(대환) 수수료·인지세 회수 개월',enTxt:'Check Mortgage Refinancing Break-Even Months',map:()=>({})},
  {slug:'mortgage-dsr-schedule',en:true,ko:'주담대 원리금균등·원금균등 총이자·DSR 40%',enTxt:'Compare Mortgage Schedules & Stress DSR 40% Cap',map:()=>({})},
  {slug:'savings-pair',en:true,ko:'여유 목돈 정기예금 일시예치 vs 적금+파킹통장',enTxt:'Compare Lump-Sum Deposit vs. Installment Savings',map:()=>({})}
 ],
 107:[
  {slug:'korea-trip-allinone',en:true,ko:'방한 여행 환전·기후동행·면세환급 원스톱 절약 보드',enTxt:'Open Korea Trip All-in-One Savings Board (FX + Pass + VAT)',map:v=>({trip_days:v(0),daily_transit_rides:v(1),icn_arex_plan:v(4)})},
  {slug:'korea-esim-exchange',en:true,ko:'이 여행 일수로 공항 환전·로밍 vs 명동·eSIM 절약액',enTxt:'Compare Airport FX & Roaming vs. Myeongdong + eSIM',map:v=>({trip_days:v(0)})},
  {slug:'korea-tax-refund',en:true,ko:'방한 쇼핑 부가세 즉시·사후 면세 환급액 계산',enTxt:'Calculate Korea Tourist VAT Tax Refund Brackets',map:()=>({})},
  {slug:'table-korea-travel-vat-pass',en:true,isTable:true,ko:'방한 면세 환급표(22구간) & 서울 기후동행 손익분기표',enTxt:'Korea VAT Refund (22 Tiers) & Climate Card Master Table'}
 ],
 108:[
  {slug:'korea-trip-allinone',en:true,ko:'이 쇼핑액으로 방한 여행 환전·패스·환급 원스톱 절약 보드',enTxt:'Model Total Korea Trip Savings (FX + Pass + VAT Refund)',map:v=>({shopping_per_person_krw:Math.round(v(0)+v(1)+v(2))})},
  {slug:'korea-esim-exchange',en:true,ko:'이 쇼핑 예산 기준 공항 환전 vs 명동·트래블카드 절약액',enTxt:'Compare Korea FX Spread & eSIM Savings for This Spend',map:v=>({cash_budget_krw:Math.round(v(0)+v(1)+v(2))})},
  {slug:'korea-transit-pass',en:true,ko:'서울 기후동행카드 관광권 vs 티머니 손익분기',enTxt:'Check Seoul Climate Card vs. T-money Break-Even',map:()=>({})},
  {slug:'table-korea-travel-vat-pass',en:true,isTable:true,ko:'방한 면세 환급 구간표(1.5만~500만) & 기후동행표',enTxt:'Korea Tourist VAT Refund & Seoul Climate Card Table'}
 ],
 114:[
  {slug:'isa-tax-compare',en:true,ko:'국내상장 해외ETF 중개형 ISA 9.9% 절세 비교',enTxt:'Compare Brokerage ISA 9.9% Tax-Loss Netting',map:()=>({})},
  {slug:'pension-irp-tax',en:true,ko:'연금저축·IRP 과세이연·16.5% 세액공제 환급',enTxt:'Calculate Pension / IRP 16.5% Tax Credit Refund',map:()=>({})},
  {slug:'year-end-tax-refund',en:true,ko:'연말정산 카드 25% 공제·환급액 합산 계산',enTxt:'Calculate Korea Year-End Tax Refund & 25% Card Rule',map:()=>({})}
 ],
 126:[
  {slug:'home-acquisition-tax',en:true,ko:'증여 자금으로 내집마련 시 매매 취득세·생애최초 감면',enTxt:'Calculate Korea Home Acquisition Tax & First-Time Relief',map:v=>({purchase_price:Math.round(v(0)*3)})},
  {slug:'cheongyak-home-board',en:true,ko:'이 증여 자본 반영 2027 청약 매수가능 분양가 보드',enTxt:'Check 2027 Cheongyak Affordability with Gifted Equity',map:v=>({total_cash:v(0)})},
  {slug:'home-upgrade-tax',en:true,ko:'1주택 상급지 갈아타기 비과세·순현금 정산서',enTxt:'Model 1-Home Upgrade 1.2B Tax Exemption & Net Cash',map:()=>({})},
  {slug:'table-gift-tax',en:true,isTable:true,ko:'2026·2027 증여세·혼인 3억 공제 전체 조견표 (5,000만~30억)',enTxt:'2026–2027 Korea Gift Tax & Marriage ₩300M Table'}
 ],
 127:[
  {slug:'retirement-pension-nhis',en:true,ko:'이 국민연금 수령액으로 건보 피부양자(연 2,000만) 방어',enTxt:'Check NHIS Dependent 20M Cliff with This NPS Pension',map:v=>({nps_monthly:v(0)})},
  {slug:'pension-irp-tax',en:true,ko:'국민연금 보완용 연금저축·IRP 16.5% 세액공제',enTxt:'Optimize Pension Savings / IRP 16.5% Tax Credit',map:()=>({})},
  {slug:'isa-tax-compare',en:true,ko:'중개형 ISA 9.9% 분리과세로 은퇴 건보료 방어',enTxt:'Use Brokerage ISA 9.9% to Shield Retirement NHIS',map:()=>({})}
 ],
 128:[
  {slug:'loan-prepay-break',en:true,ko:'이 자동차 할부원금 조기상환 vs 정기예금 세후 수익',enTxt:'Compare Prepaying This Car Loan vs. Fixed Deposit',map:(v,fs)=>{const byP=k=>Number((fs||[]).find(f=>f.dataset.param===k)?.value??0);return {amount:Math.max(0,byP('vehicle_price')-byP('down_payment')),loan_rate:byP('loan_rate_pct')};}},
  {slug:'year-end-tax-refund',en:true,ko:'신차·중고차(10%) 카드 결제 연말정산 환급 확인',enTxt:'Check Year-End Tax Refund & Card Deduction Impact',map:()=>({})},
  {slug:'savings-pair',en:true,ko:'할부 선수금 목돈 예치 vs 적금+파킹통장 세후 비교',enTxt:'Compare Lump-Sum Deposit vs. Installment Savings',map:()=>({})}
 ],
 129:[
  {slug:'vram-selfhost-breakeven',en:true,ko:'LLM VRAM·KV캐시 산정 & GPU 셀프호스팅 vs API 손익분기',enTxt:'Size LLM VRAM & GPU Self-Hosting vs. API Break-Even',map:()=>({})},
  {slug:'agent-overreflection-waste',en:true,ko:'AI 에이전트 과잉반추(Over-reflection) 월간 토큰 낭비 정산',enTxt:'Audit AI Agent Over-Reflection Token & Search Waste',map:()=>({})},
  {slug:'llm-budget',en:true,ko:'GPT-4.1·Claude·Gemini 모델별 월간 텍스트 API 예산',enTxt:'Compare 7 Commercial Text LLM API Monthly Budgets',map:()=>({})},
  {slug:'agent-search-cost',en:true,ko:'멀티스텝 검색 에이전트 누적 토큰·API 원가',enTxt:'Model Multi-Step ReAct Agent & Search API Cost',map:()=>({})}
 ],
 131:[
  {slug:'rl-posttraining-cost',en:true,ko:'RL 사후학습(GRPO) 그룹 롤아웃·툴 대기 H100 원가',enTxt:'Model RL Post-Training (GRPO) Rollout & H100 GPU Cost',map:()=>({})},
  {slug:'gpu-hours',en:true,ko:'이 모델 규모 기준 멀티 GPU 시간·콜드스타트 예산',enTxt:'Calculate Multi-GPU Per-Second Budget & Cold-Start Overhead',map:v=>({gpu_count:Math.max(1,Math.min(8,Math.ceil(v(0)/40)))})},
  {slug:'agent-overreflection-waste',en:true,ko:'AI 에이전트 과잉반추 중복 추론·검색 API 낭비 정산',enTxt:'Quantify AI Agent Over-Reflection Token & Search Waste',map:()=>({})},
  {slug:'table-llm-pricing',en:true,isTable:true,ko:'LLM API 단가 · MCP 세금 · 8B~405B VRAM 마스터표',enTxt:'LLM API Pricing, MCP Context Tax & GPU VRAM Table'}
 ],
 132:[
  {slug:'vram-selfhost-breakeven',en:true,ko:'학습 완료 모델 VRAM·KV캐시 & GPU 셀프호스팅 손익분기',enTxt:'Size Trained Model VRAM & Self-Hosting vs. API Break-Even',map:()=>({})},
  {slug:'gpu-hours',en:true,ko:'이 H100 클러스터 수·단가로 순수 학습 시간 역산',enTxt:'Check Cloud Multi-GPU Hours & Cold-Start Setup Overhead',map:v=>({gpu_count:v(6),price_per_sec:Math.round(v(7)/3600*100000)/100000})},
  {slug:'agent-overreflection-waste',en:true,ko:'사후학습 에이전트 과잉반추(Over-reflection) 토큰 낭비 점검',enTxt:'Audit Post-Trained Agent Over-Reflection Token Waste',map:()=>({})},
  {slug:'table-llm-pricing',en:true,isTable:true,ko:'LLM API 단가 · MCP 세금 · GPU VRAM 마스터표',enTxt:'LLM API Pricing, MCP Context Tax & GPU VRAM Table'}
 ],
 133:[
  {slug:'ai-agent-finops-allinone',en:true,ko:'AI 에이전트 FinOps 원스톱 감사 보드 (MCP+과잉반추+캐싱 통합)',enTxt:'Open AI Agent FinOps All-in-One Cost & Optimization Board',map:v=>({monthly_sessions:v(0),core_turns:v(1),waste_turns:v(2)})},
  {slug:'mcp-context-bloat-cost',en:true,ko:'이 트래픽·단가로 MCP 스키마 컨텍스트 비대화 절감액',enTxt:'Audit MCP Tool Schema Context Bloat with This Traffic',map:v=>({monthly_sessions:v(0),turns_per_session:Math.max(2,Math.round(v(1)+v(2))),in_rate_1m:v(5)})},
  {slug:'agent-search-cost',en:true,ko:'이 턴 수·단가로 멀티스텝 에이전트 O(N²) 토큰·검색 장부',enTxt:'Model Multi-Step ReAct Agent Cost with These Turns',map:v=>({runs:v(0),steps:Math.max(2,Math.round(v(1)+v(2))),in_price:v(5),out_price:v(6)})},
  {slug:'table-llm-pricing',en:true,isTable:true,ko:'LLM API 단가 · MCP 세금 · GPU VRAM 마스터표',enTxt:'LLM API Pricing, MCP Context Tax & GPU VRAM Table'}
 ],
 134:[
  {slug:'sole-vs-corp-tax',en:true,ko:'개인사업자·프리랜서 vs 1인 법인 세금·건보료 손익분기',enTxt:'Compare Korea Sole Prop vs. 1-Person Corporation Tax & NHIS',map:(v,fs)=>{const s=Number((fs||[]).find(f=>f.dataset.param==='base_salary_krw')?.value??v(0));return s>0?{annual_net_profit:s}:{};}},
  {slug:'year-end-tax-refund',en:true,ko:'일반 누진세율 선택 시 연말정산 카드 25%·IRP 환급액 계산',enTxt:'Estimate Korea Year-End Tax Refund Under Progressive Rates',map:(v,fs)=>{const s=Number((fs||[]).find(f=>f.dataset.param==='base_salary_krw')?.value??v(0));return s>0?{annual_salary:s}:{};}},
  {slug:'korea-f27-visa-points',en:true,ko:'이 연봉 기준 한국 F-2-7 점수제 거주비자(80점) 점수 점검',enTxt:'Score Korea F-2-7 Resident Visa Points with This Annual Income',map:(v,fs)=>{const s=Number((fs||[]).find(f=>f.dataset.param==='base_salary_krw')?.value??v(0));return s>0?{annual_income_m:Math.round(s/1000000)}:{};}},
  {slug:'table-expat-tax-visa',en:true,isTable:true,ko:'외국인 19% 단일세율 손익분기표 & F-2-7 소득배점표 (22구간)',enTxt:'Expat 19% Flat Tax Break-Even & F-2-7 Visa Table'}
 ],
 135:[
  {slug:'expat-flat-tax-breakeven',en:true,ko:'이 연소득으로 외국인 19% 단일세율 vs 누진세율 손익분기 비교',enTxt:'Compare Korea 19% Expat Flat Tax vs. Progressive at This Income',map:(v,fs)=>{const incM=Number((fs||[]).find(f=>f.dataset.param==='annual_income_m')?.value??v(2));return incM>0?{base_salary_krw:incM*1000000}:{};}},
  {slug:'salary-net-pay',en:true,ko:'이 연소득의 한국 4대보험·월 실수령액 명세서 확인',enTxt:'Check Korea Monthly Net Salary & 4-Insurances at This Income',map:(v,fs)=>{const incM=Number((fs||[]).find(f=>f.dataset.param==='annual_income_m')?.value??v(2));return incM>0?{annual_salary:incM*1000000}:{};}},
  {slug:'cheongyak-home-board',en:true,ko:'거주비자 취득 후 2027 청약 매수한도·DSR 자금 보드 점검',enTxt:'Check 2027 Korea Housing Affordability & Stress DSR Board',map:(v,fs)=>{const incM=Number((fs||[]).find(f=>f.dataset.param==='annual_income_m')?.value??v(2));return incM>0?{annual_income:incM*1000000}:{};}},
  {slug:'table-expat-tax-visa',en:true,isTable:true,ko:'외국인 19% 단일세율 손익분기표 & F-2-7 소득배점표 (22구간)',enTxt:'Expat 19% Flat Tax Break-Even & F-2-7 Visa Table'}
 ],
 136:[
  {slug:'ai-agent-finops-allinone',en:true,ko:'AI 에이전트 FinOps 원스톱 감사 보드 (MCP+과잉반추+캐싱+GPU)',enTxt:'Open AI Agent FinOps All-in-One Cost & Optimization Board',map:v=>({monthly_sessions:v(0),core_turns:v(1),mcp_tools_loaded:Math.round(v(2)*v(3)),cache_hit_pct:v(6)})},
  {slug:'prompt-cache-cost',en:true,ko:'이 MCP 스키마 토큰으로 프롬프트 캐싱 90% 손익분기 계산',enTxt:'Model Prompt Caching ROI for This MCP Schema Size',map:v=>({calls:Math.round(v(0)*v(1)),prefix_tokens:Math.round(v(2)*v(3)*v(4)),in_price:v(7),hit_rate:v(6)})},
  {slug:'agent-search-cost',en:true,ko:'이 세션·턴 수로 멀티스텝 에이전트 O(N²) 토큰·검색 장부',enTxt:'Model Multi-Step ReAct Agent Cost with This Session Volume',map:v=>({runs:v(0),steps:v(1),sys_tokens:Math.round(v(2)*v(3)*v(4)),in_price:v(7),cache_hit:v(6)})},
  {slug:'table-llm-pricing',en:true,isTable:true,ko:'LLM API 단가 · MCP 10~208툴 세금 · VRAM 마스터표',enTxt:'LLM API Pricing, MCP 10–208 Tool Tax & VRAM Table'}
 ],
 137:[
  {slug:'njob-side-hustle-nhis-tax',en:true,ko:'직장인 N잡·부업 2,000만 보수외 건보료·5월 예비비 계산기',enTxt:'Check Day-Job + Side-Hustle Extra NHIS (₩20M) & May Tax Reserve',map:(v)=>({side_gross_rev:v(0)})},
  {slug:'freelance-tax-reserve',en:false,ko:'프리랜서 2027 2.2%·3.3% 사업소득 vs 8.8% 기타소득 5월 종소세 예비비',enTxt:'Freelance 2.2%/3.3% vs 8.8% May Income Tax Reserve',map:(v)=>({gross_pay:v(0)})},
  {slug:'salary-net-pay',en:true,ko:'설정한 대표이사 연봉의 4대보험·간이세액 월 실수령액 명세서',enTxt:'Check Monthly Net Take-Home Pay on This CEO Salary',map:(v)=>({annual_salary:v(1)})},
  {slug:'table-sole-vs-corp',en:true,isTable:true,ko:'2026·2027 개인사업자 vs 1인 법인 24개 구간 전체 비교표',enTxt:'2026–2027 Korea Sole Prop vs. 1-Person Corp Tax Table'}
 ],
 138:[
  {slug:'return-cost',en:true,ko:'이 해외직구 주문 반품 시 순손실 vs 그대로 보유 비교',enTxt:'Compare Keeping vs. Returning This Overseas Order',map:v=>{const cap=v(0)===0?200:150;const over=(v(2)+v(4))>cap;const cif=(v(2)+v(3))*v(5);const duty=over?Math.floor(cif*(v(1)/100)/10)*10:0;const vat=over?Math.floor((cif+duty)*0.1/10)*10:0;return {foreign_price:v(2),fx_rate:v(5),ship_fee:Math.round(v(3)*v(5)),duty_tax_fee:duty+vat};}},
  {slug:'korea-tax-refund',en:true,ko:'방한 외국인 부가세 면세 환급액(구간 정액표) 비교',enTxt:'Calculate Korea Tourist VAT Tax Refund Brackets',map:v=>({r1:Math.round(v(2)*v(5))})},
  {slug:'korea-esim-exchange',en:true,ko:'해외결제 환전·트래블카드 환율 스프레드 절약액 계산',enTxt:'Compare Korea FX Spread & Travel Card Savings',map:v=>({cash_budget_krw:Math.round((v(2)+v(3))*v(5))})},
  {slug:'table-korea-travel-vat-pass',en:true,isTable:true,ko:'방한 면세 환급 구간표(1.5만~500만) & 기후동행 손익분기표',enTxt:'Korea Tourist VAT Refund & Seoul Climate Card Table'}
 ],
 139:[
  {slug:'mortgage-dsr-schedule',en:true,ko:'이 대출 조건의 원리금균등·원금균등·체증식 월 상환표',enTxt:'Compare Equal P&I, Principal & Graduated Mortgage Schedules',map:v=>({loan_amount:Math.max(10000000,v(2)-v(0)),annual_rate:v(3),loan_years:v(4),annual_income:v(1),stress_add_rate:v(5)})},
  {slug:'home-acquisition-tax',en:true,ko:'이 매수가 기준 취득세·생애최초 감면·복비 상세 정산',enTxt:'Verify Detailed Home Acquisition Tax & First-Time Relief',map:v=>({purchase_price:v(2),first_time:v(6)===1?1:0,area_over85:v(6)===2?1:0})},
  {slug:'cheongyak-home-board',en:true,ko:'이 자본·연소득으로 2027 수도권 청약 안전마진 보드 점검',enTxt:'Check 2027 Seoul/Metro Cheongyak Affordability Board',map:v=>({total_cash:v(0),annual_income:v(1),loan_rate:v(3)})},
  {slug:'table-home-acquisition-tax',en:true,isTable:true,ko:'2026·2027 아파트 2억~30억 취득세·복비 전체 조견표',enTxt:'2026–2027 Korea Home Acquisition Tax & Brokerage Table'}
 ],
 140:[
  {slug:'salary-net-pay',en:true,ko:'이직 오퍼 연봉의 4대보험·간이세액 월급 명세서 상세',enTxt:'Inspect Full Monthly Net Salary & 4-Insurances Statement',map:v=>({annual_salary:v(1),sev_included:v(5),nontax_monthly:v(3),dependents:v(4)})},
  {slug:'home-buying-allinone',en:true,ko:'이직 연봉으로 내집마련 최대 매수가·DSR 원스톱 시뮬레이션',enTxt:'Check Home-Buying Max Price & DSR with New Offer Salary',map:v=>({annual_income:v(1)+v(2)})},
  {slug:'year-end-tax-refund',en:true,ko:'이직 후 새 연봉 기준 연말정산 카드 25%·IRP 환급 전략',enTxt:'Plan Year-End Tax Refund & 25% Card Split at New Salary',map:v=>({annual_salary:v(1)+v(2)})},
  {slug:'table-salary-net-pay',en:true,isTable:true,ko:'2026·2027 연봉 2,400만~2억 실수령액 전체표 (34구간)',enTxt:'2026–2027 Korea Net Salary Master Table (₩24M–₩200M)'}
 ],
 141:[
  {slug:'korea-transit-pass',en:true,ko:'서울 기후동행카드 관광권 vs 티머니 정밀 손익분기',enTxt:'Detailed Seoul Climate Card vs. T-money Break-Even',map:v=>({pass_days:v(0)>7?7:v(0),rides_per_day:v(4),arex_dir:v(6)})},
  {slug:'korea-tax-refund',en:true,ko:'영수증 3건별 부가세 즉시·공항 사후 환급액 정밀 계산',enTxt:'Calculate Per-Receipt Korea Tourist VAT Refund',map:v=>({r1:Math.round(v(2)*0.5),r2:Math.round(v(2)*0.3),r3:Math.round(v(2)*0.2)})},
  {slug:'korea-esim-exchange',en:true,ko:'공항 환전·로밍 vs 명동·WOWPASS + eSIM 세부 비교',enTxt:'Detailed Korea FX Spread & eSIM vs. Roaming Savings',map:v=>({trip_days:v(0),cash_budget_krw:v(3)})},
  {slug:'table-korea-travel-vat-pass',en:true,isTable:true,ko:'방한 면세 환급 구간표(22구간) & 기후동행 손익분기표',enTxt:'Korea Tourist VAT Refund & Seoul Climate Card Table'}
 ],
 142:[
  {slug:'coding-agent-team-cost',en:true,ko:'2027 AI 코딩 에이전트 팀 원가 (정액 시트 vs 캐싱 BYOK API)',enTxt:'Compare 2027 AI Coding Agent Team Cost (Flat Seats vs. Cached BYOK)',map:()=>({})},
  {slug:'mcp-context-bloat-cost',en:true,ko:'이 MCP 툴 수로 동적 툴 검색(defer_loading) 상세 감사',enTxt:'Deep-Dive MCP Context Bloat vs. Dynamic Tool Search Audit',map:v=>({monthly_sessions:v(0),turns_per_session:v(1)+v(2),mcp_servers:Math.max(1,Math.round(v(3)/12)),tools_per_server:12,cache_hit_pct:v(5)})},
  {slug:'agent-overreflection-waste',en:true,ko:'과잉반추(Over-reflection) 중복 턴·검색 낭비 상세 정산',enTxt:'Deep-Dive AI Agent Over-Reflection Token & Search Audit',map:v=>({monthly_queries:v(0),confirm_turn:v(1),extra_waste_turns:v(2)})},
  {slug:'table-llm-pricing',en:true,isTable:true,ko:'LLM API 단가 · MCP 10~208툴 세금 · VRAM 마스터표',enTxt:'LLM API Pricing, MCP Context Tax & GPU VRAM Table'}
 ],
 143:[
  {slug:'salary-net-pay',en:true,ko:'2027 연봉 4대보험(국민연금 5.0%·장기요양 13.90%) 상세 명세서',enTxt:'Inspect Full 2027 Monthly Net Salary & 4-Insurances Statement',map:v=>({annual_salary:v(0),nontax_monthly:v(1),dependents:v(2)})},
  {slug:'youth-future-savings',en:true,ko:'2027 청년미래적금 6%·15%·25% 정부기여금 만기 수령액 정밀 계산',enTxt:'Calculate 2027 Korea Youth Future Savings (6%/15%/25% Gov Match)',map:()=>({})},
  {slug:'jeonse-vs-wolse',en:true,ko:'2027 월세 세액공제 1,400만 상향 반영 전세 vs 월세 실부담',enTxt:'Compare Jeonse vs. Wolse with 2027 ₩14M Rent Credit Cap',map:v=>({w_rent:v(3)})},
  {slug:'table-salary-net-pay',en:true,isTable:true,ko:'2027 연봉 2,400만~2억 월 실수령액 전체표 (34구간)',enTxt:'2027 Korea Net Salary Master Table (₩24M–₩200M)'}
 ],
 144:[
  {slug:'paycheck-2027-impact',en:true,ko:'2027년 내 월급·월세 1,400만·결혼 100만·적금 종합 변화표',enTxt:'Model 2027 Korea Paycheck, ₩14M Rent Credit & Savings Impact',map:()=>({})},
  {slug:'isa-tax-compare',en:true,ko:'만기 목돈 중개형 ISA 9.9% 비과세·손익통산 굴리기 비교',enTxt:'Roll Maturity Proceeds into Brokerage ISA 9.9% Tax-Loss Netting',map:()=>({})},
  {slug:'savings-pair',en:true,ko:'일반 은행 15.4% 정기예금 vs 적금+파킹통장 세후 수익 비교',enTxt:'Compare Regular 15.4% Bank Deposit vs. Installment Savings',map:()=>({})},
  {slug:'table-deposit-interest',en:true,isTable:true,ko:'예금 15.4% vs 상호금융 1.4% vs ISA 9.9% 세후 비교표',enTxt:'Korea Deposit 15.4% vs. Mutual 1.4% vs. ISA Tax Table'}
 ],
 145:[
  {slug:'multimodal-ocr-router-cost',en:true,ko:'2027 멀티모달 OCR·비전 2단계 라우터 월 비용·타일 토큰 계산기',enTxt:'Model 2027 Multimodal Vision OCR 2-Tier Router & Tile Token Cost',map:()=>({})},
  {slug:'ai-agent-finops-allinone',en:true,ko:'AI 에이전트 FinOps 원스톱 감사 보드 (MCP+과잉반추+캐싱+GPU)',enTxt:'Open AI Agent FinOps All-in-One Cost & Optimization Board',map:()=>({})},
  {slug:'ai-plan-vs-api',en:true,ko:'개인 개발자 $20/$200 월 정액 구독 vs 캐싱 BYOK 손익분기',enTxt:'Compare Individual $20/$200 Flat Plan vs. Cached BYOK API',map:v=>({plan_usd:v(1),cache_hit:v(5)})},
  {slug:'table-llm-pricing',en:true,isTable:true,ko:'LLM API 단가 · MCP 10~208툴 세금 · VRAM 마스터표',enTxt:'LLM API Pricing, MCP Context Tax & GPU VRAM Table'}
 ],
 146:[
  {slug:'year-end-tax-refund',en:true,ko:'고소득 배우자 단독 카드 25%·IRP·자녀·결혼 상세 환급액',enTxt:'Model Detailed Year-End Card 25% & IRP Refund for Primary Earner',map:v=>({annual_salary:v(0),credit_spend:v(2),debit_cash_spend:v(3),children_cnt:v(5),marriage_credit:v(6)})},
  {slug:'pension-irp-tax',en:true,ko:'맞벌이 각자 연금저축·IRP 900만(부부 1,800만) 16.5% 세액공제',enTxt:'Maximize Couple Pension / IRP ₩9M+₩9M Tax Credit Refund',map:v=>({annual_salary:v(1)})},
  {slug:'salary-net-pay',en:true,ko:'2027 연봉 4대보험(국민연금 5.0%·장기요양 13.90%) 월 실수령액',enTxt:'Check 2027 Monthly Net Salary & 4-Insurances Statement',map:v=>({annual_salary:v(0)})},
  {slug:'table-year-end-tax-2027',en:true,isTable:true,ko:'2027 연말정산 연봉별 25% 기준선·한도·신설 공제표 (24구간)',enTxt:'2027 Korea Year-End Tax 25% Threshold & New Rules Table'}
 ],
 147:[
  {slug:'sole-vs-corp-tax',en:true,ko:'부업 순이익 커졌다면 개인 vs 1인 법인 전환 손익분기 비교',enTxt:'Compare Sole Prop vs. 1-Person Corp Tax & 2027 NHIS Break-Even',map:v=>({annual_net_profit:Math.round(v(1)*(1-v(2)/100))})},
  {slug:'freelance-tax-reserve',en:false,ko:'프리랜서 2027 2.2% 인하 원천징수 vs 3.3%·8.8% 5월 예비비',enTxt:'Freelance 2027 2.2% vs. 3.3%/8.8% May Tax Reserve',map:v=>({gross_pay:v(1)})},
  {slug:'salary-net-pay',en:true,ko:'본업 연봉 2027 4대보험·직장건보료 상세 명세서',enTxt:'Inspect Day-Job 2027 Monthly Net Salary & NHIS Breakdown',map:v=>({annual_salary:v(0)})},
  {slug:'table-sole-vs-corp',en:true,isTable:true,ko:'2027 개인사업자 vs 1인 법인 24개 구간 전체 비교표',enTxt:'2027 Korea Sole Prop vs. 1-Person Corp Master Table'}
 ],
 148:[
  {slug:'ai-agent-finops-allinone',en:true,ko:'AI 에이전트 FinOps 원스톱 감사 보드 (캐싱·MCP·과잉반추 통합)',enTxt:'Open AI Agent FinOps All-in-One Cost & Optimization Board',map:()=>({})},
  {slug:'prompt-cache-cost',en:true,ko:'OCR 시스템 프롬프트 캐싱 90% 할인·배치 50% ROI 검증',enTxt:'Verify Prompt Caching 90% & Batch 50% API ROI',map:v=>({calls:v(0)})},
  {slug:'coding-agent-team-cost',en:true,ko:'2027 AI 코딩 에이전트 팀 원가 (정액 시트 vs 캐싱 BYOK)',enTxt:'Compare 2027 AI Coding Agent Team Cost (Seats vs. BYOK)',map:()=>({})},
  {slug:'table-llm-pricing',en:true,isTable:true,ko:'LLM API 7종 단가 · MCP 세금 · GPU VRAM 마스터표',enTxt:'LLM API 7-Model Pricing, MCP Tax & GPU VRAM Table'}
 ],
 106:[
  {slug:'njob-side-hustle-nhis-tax',en:true,ko:'직장인 N잡·부업 2,000만 보수외 건보료·5월 합산 예비비',enTxt:'Check Day-Job + Side-Hustle Extra NHIS (₩20M) & May Reserve',map:v=>({side_gross_rev:v(1),expense_rate_pct:v(2)})},
  {slug:'sole-vs-corp-tax',en:true,ko:'개인사업자·프리랜서 vs 1인 법인 세금·건보료 손익분기 비교',enTxt:'Compare Sole Prop vs. 1-Person Corporation Tax & NHIS',map:(v)=>({annual_net_profit:Math.round(v(1)*(1-v(2)/100))})},
  {slug:'salary-net-pay',en:true,ko:'법인 전환 시 대표이사 급여 4대보험·월 실수령액 명세서',enTxt:'Check Monthly Net Salary & 4-Insurances Breakdown',map:()=>({})},
  {slug:'year-end-tax-refund',en:true,ko:'연말정산 카드 25%·부양가족 공제 환급액 계산',enTxt:'Calculate Korea Year-End Tax Refund & Card 25% Rule',map:()=>({})}
 ],
 130:[
  {slug:'isa-tax-compare',en:true,ko:'이 예상 배당으로 중개형 ISA 9.9% 절세액 비교',enTxt:'Compare Brokerage ISA 9.9% Tax-Loss Netting',map:v=>({div_gain:Math.round(v(0)*(v(4)/100))})},
  {slug:'pension-irp-tax',en:true,ko:'연금저축·IRP 16.5% 세액공제 환급액 계산',enTxt:'Calculate Pension / IRP 16.5% Tax Credit Refund',map:()=>({})},
  {slug:'retirement-pension-nhis',en:true,ko:'이 연 배당으로 은퇴 건보 피부양자(연 2,000만) 방어',enTxt:'Check Retirement 15M Pension & NHIS 20M Dependent Cliff',map:v=>({fin_income_yr:Math.round(v(0)*(v(4)/100))})},
  {slug:'table-deposit-interest',en:true,isTable:true,ko:'예금 15.4% vs 상호금융 1.4% vs ISA 9.9% 세후 비교표',enTxt:'Korea Deposit 15.4% vs. Mutual 1.4% vs. ISA Tax Table'}
 ],
 109:[
  {slug:'job-offer-allinone',en:true,ko:'이직·연봉협상 원스톱 보드 (현 연봉 vs 오퍼 실수령·DSR)',enTxt:'Compare Job Offer Raise, Net Pay & DSR All-in-One',map:v=>({current_salary:v(0),offer_salary:Math.round(v(0)*1.2),nontax_monthly:v(2),dependents:v(3)})},
  {slug:'year-end-tax-refund',en:true,ko:'이 연봉으로 연말정산 카드 25% 환급액 계산',enTxt:'Check Korea Year-End Tax Refund with this salary',map:v=>({annual_salary:v(0)})},
  {slug:'sole-vs-corp-tax',en:true,ko:'개인사업자·프리랜서 vs 1인 법인 세금·건보료 손익분기',enTxt:'Compare Korea Sole Prop vs. 1-Person Corp Tax & NHIS',map:v=>({annual_net_profit:v(0)})},
  {slug:'mortgage-dsr-schedule',en:true,ko:'이 소득으로 주담대 DSR 40% 한도·월 상환액',enTxt:'Check Mortgage Stress DSR 40% limit with this income',map:v=>({annual_income:v(0)})},
  {slug:'table-salary-net-pay',en:true,isTable:true,ko:'2026·2027 연봉 2,400만~2억 월 실수령액 전체표 (34구간)',enTxt:'2026–2027 Korea Net Salary Master Table (₩24M–₩200M)'}
 ],
 124:[
  {slug:'dual-income-tax-optimizer',en:true,ko:'맞벌이 부부 카드·의료비·자녀 8조합 몰아주기 최적화',enTxt:'Optimize Dual-Income Couple Card, Medical & Child Tax Split',map:v=>({salary_a:v(0),couple_credit_spend:v(1),couple_debit_spend:v(2),dependents_kids:v(6)||0,marry_credit_2026:v(7)>0?1:0})},
  {slug:'pension-irp-tax',en:true,ko:'연금·IRP 900만·ISA 전환 추가 세액공제 계산',enTxt:'Optimize IRP 9M + ISA 3M rollover tax credit',map:v=>({annual_salary:v(0)})},
  {slug:'salary-net-pay',en:true,ko:'이 총급여의 4대보험·월 실수령액 명세서',enTxt:'Check monthly net salary & 4-insurances breakdown',map:v=>({annual_salary:v(0)})},
  {slug:'table-year-end-tax-2027',en:true,isTable:true,ko:'2027 연말정산 연봉별 25% 기준선·신설 공제표 (24구간)',enTxt:'2027 Korea Year-End Tax 25% Threshold & New Rules Table'}
 ],
 125:[
  {slug:'home-buying-allinone',en:true,ko:'내집마련 원스톱 보드 (DSR+취득세+복비+최대 매수가 한 번에)',enTxt:'Open Home-Buying All-in-One Board (DSR + Tax + Max Price)',map:v=>({annual_income:v(4),loan_rate_pct:v(1),stress_dsr_mode:v(5)})},
  {slug:'cheongyak-home-board',en:true,ko:'이 소득으로 2027 청약 매수가능 분양가 보드',enTxt:'Check 2027 Cheongyak affordability & safety margin',map:v=>({annual_income:v(4)})},
  {slug:'loan-refinance-break',en:true,ko:'기존 주담대 갈아타기(대환) 손익분기 개월',enTxt:'Check mortgage refinancing break-even months',map:v=>({loan_balance:v(0),old_rate:v(1)})},
  {slug:'loan-prepay-break',en:true,ko:'여유자금 중도상환 vs 정기예금 세후 수익 비교',enTxt:'Compare loan prepayment vs. time deposit after-tax',map:()=>({})}
 ],
 115:[
  {slug:'year-end-tax-refund',en:true,ko:'연말정산 카드 25% 소득공제·환급액 합산 계산',enTxt:'Combine with 25% card deduction Year-End Tax Refund',map:v=>({annual_salary:v(0)})},
  {slug:'isa-tax-compare',en:true,ko:'중개형 ISA 9.9% 손익통산 절세액 비교',enTxt:'Compare Brokerage ISA 9.9% tax-loss netting',map:()=>({})},
  {slug:'retirement-pension-nhis',en:true,ko:'은퇴 후 사적연금 1,500만·건보 피부양자 방어',enTxt:'Check retirement 15M pension & NHIS dependent cliff',map:()=>({})}
 ],
 119:[
  {slug:'mortgage-dsr-schedule',en:true,ko:'원리금균등·원금균등·체증식 월 상환액 비교',enTxt:'Compare Equal P&I vs. Equal Principal mortgage schedule',map:v=>({annual_income:v(1)})},
  {slug:'home-acquisition-tax',en:true,ko:'분양가·매매가별 취득세·생애최초 200만 감면',enTxt:'Calculate Korea home acquisition tax & first-time relief',map:()=>({})},
  {slug:'home-upgrade-tax',en:true,ko:'1주택 상급지 갈아타기 비과세·순현금 정산',enTxt:'Model 1-home upgrade 1.2B tax exemption & net cash',map:()=>({})}
 ],
 120:[
  {slug:'mortgage-dsr-schedule',en:true,ko:'신규 주담대 월 상환액·스트레스 DSR 40% 점검',enTxt:'Check new mortgage payment & Stress DSR 40% cap',map:v=>({loan_amount:v(5)})},
  {slug:'home-acquisition-tax',en:true,ko:'매매 취득세 6~9억 사선세율·복비 상세 계산',enTxt:'Detailed Korea home acquisition tax & brokerage cap',map:v=>({home_price:v(4)})},
  {slug:'loan-refinance-break',en:true,ko:'대환대출 중도상환수수료·인지세 손익분기',enTxt:'Check mortgage refinancing break-even months',map:()=>({})}
 ],
 113:[
  {slug:'home-buying-allinone',en:true,ko:'이 매수가로 내집마련 원스톱 보드 (DSR+취득세+복비+잔금)',enTxt:'Model This Price in Home-Buying All-in-One Board',map:v=>({target_home_price:v(0),available_cash:Math.round(v(0)*0.35)})},
  {slug:'mortgage-dsr-schedule',en:true,ko:'이 매수가 60% 주담대 월 상환액·스트레스 DSR 계산',enTxt:'Check 60% LTV Mortgage Payment & Stress DSR 40%',map:v=>({loan_amount:Math.round(v(0)*0.6)})},
  {slug:'home-upgrade-tax',en:true,ko:'이 매수가로 1주택 상급지 갈아타기 12억 비과세 정산',enTxt:'Calculate 1-Home Upgrade Net Cash at This Purchase Price',map:v=>({new_buy_price:v(0)})},
  {slug:'table-home-acquisition-tax',en:true,isTable:true,ko:'2026·2027 아파트 2억~30억 취득세·복비 전체 조견표',enTxt:'2026–2027 Korea Home Acquisition Tax & Brokerage Table'}
 ],
 116:[
  {slug:'mortgage-dsr-schedule',en:true,ko:'갈아탄 금리 기준 원리금균등 vs 원금균등 총이자',enTxt:'Compare Equal P&I vs. Equal Principal at new rate',map:v=>({loan_amount:v(0),annual_rate:v(2)})},
  {slug:'loan-prepay-break',en:true,ko:'중도상환수수료 vs 정기예금 세후 수익 저울',enTxt:'Compare loan prepayment vs. savings interest',map:()=>({})}
 ],
 105:[
  {slug:'seoul-home-fee',en:true,ko:'서울 전월세 법정 중개보수(복비) 상한 검증',enTxt:'Verify Seoul Jeonse/Wolse legal brokerage fee cap',map:()=>({})},
  {slug:'year-end-tax-refund',en:true,ko:'연말정산 카드 25% 공제·환급액 함께 계산',enTxt:'Calculate Korea Year-End Tax Refund & card 25% rule',map:()=>({})}
 ],
 104:[
  {slug:'pension-irp-tax',en:true,ko:'ISA 만기 연금전환 300만 추가 세액공제 계산',enTxt:'Calculate ISA-to-IRP 3M KRW extra tax credit',map:()=>({})},
  {slug:'savings-pair',en:true,ko:'목돈 정기예금 vs 적금+파킹통장 세후 이자 비교',enTxt:'Compare lump-sum deposit vs. installment savings',map:()=>({})}
 ],
 121:[
  {slug:'pension-irp-tax',en:true,ko:'은퇴 전 연금저축·IRP 16.5% 세액공제 최적화',enTxt:'Optimize pre-retirement Pension & IRP tax credits',map:()=>({})},
  {slug:'isa-tax-compare',en:true,ko:'중개형 ISA 9.9% 분리과세로 건보료 방어',enTxt:'Use Brokerage ISA 9.9% to shield NHIS income',map:()=>({})},
  {slug:'table-irp-retirement-annuity',en:true,isTable:true,ko:'2027 퇴직금 IRP 연금수령 30~50% 감면·연금수령한도표 (20구간)',enTxt:'2027 Korea IRP Retirement Annuity 30–50% Tax Cut & Cap Table'}
 ],
 110:[
  {slug:'retirement-pension-nhis',en:true,ko:'퇴직금 IRP 연금수령 30~50% 절세 · 은퇴 건보료 피부양자 판정',enTxt:'Model IRP Retirement Annuity 30–50% Tax Cut & NHIS Cliff',map:()=>({})},
  {slug:'salary-net-pay',en:true,ko:'연봉 4대보험·월 실수령액 명세서 확인',enTxt:'Check monthly net salary & 4-insurances',map:()=>({})},
  {slug:'unemployment-benefit',en:true,ko:'퇴직 후 실업급여(구직급여) 일액·총액 계산',enTxt:'Estimate Korea unemployment benefit & duration',map:()=>({})},
  {slug:'table-irp-retirement-annuity',en:true,isTable:true,ko:'2027 퇴직금 IRP 일시금 vs 10·20년 연금 절세 조견표 (20구간)',enTxt:'2027 Korea IRP Lump-Sum vs. 10/20-Yr Annuity Tax Table'}
 ],
 122:[
  {slug:'salary-net-pay',en:true,ko:'연봉제 전환 시 4대보험·간이세액 월 실수령액',enTxt:'Check full-time annual salary net take-home pay',map:()=>({})},
  {slug:'annual-leave-pay',en:true,ko:'미사용 연차수당·통상임금 계산기',enTxt:'Calculate unused Korean annual leave payout',map:()=>({})}
 ],
 123:[
  {slug:'salary-net-pay',en:true,ko:'복직 후 부부 연봉 4대보험 실수령액 계산',enTxt:'Check post-leave net salary & 4-insurances',map:()=>({})},
  {slug:'year-end-tax-refund',en:true,ko:'연말정산 카드 25%·부양가족 공제 환급액',enTxt:'Check Year-End Tax Refund & card 25% threshold',map:()=>({})}
 ],
 88:[
  {slug:'prompt-cache-cost',en:true,ko:'프롬프트 캐싱 90% 할인·배치 50% 손익분기',enTxt:'Check Prompt Caching TTL & 50% Batch break-even',map:()=>({})},
  {slug:'ai-plan-vs-api',en:true,ko:'$20/$200 AI 월 구독 vs 캐싱 BYOK API 손익분기',enTxt:'Compare $20/$200 Flat Plan vs. Cached BYOK API',map:()=>({})},
  {slug:'agent-search-cost',en:true,ko:'멀티스텝 검색 에이전트 누적 토큰·API 원가',enTxt:'Model multi-step ReAct agent & search API cost',map:()=>({})}
 ],
 117:[
  {slug:'mcp-context-bloat-cost',en:true,ko:'MCP 툴 스키마 컨텍스트 비대화 vs 동적 툴 검색 토큰 절감',enTxt:'Audit MCP Tool Schema Context Bloat vs. Dynamic Tool Search',map:()=>({})},
  {slug:'prompt-cache-cost',en:true,ko:'프롬프트 캐시 적중률별 API 절감액 검증',enTxt:'Verify exact prompt caching TTL break-even rate',map:()=>({})},
  {slug:'agent-search-cost',en:true,ko:'멀티스텝 코딩·검색 에이전트 1회 실행 원가',enTxt:'Estimate multi-step agent loop token & search cost',map:()=>({})}
 ],
 101:[
  {slug:'mcp-context-bloat-cost',en:true,ko:'MCP 툴 스키마 컨텍스트 비대화 vs 동적 툴 검색 토큰 절감',enTxt:'Audit MCP Tool Schema Context Bloat vs. Dynamic Tool Search',map:()=>({})},
  {slug:'agent-overreflection-waste',en:true,ko:'에이전트 과잉반추(Over-reflection) 중복 턴 토큰 낭비 정산',enTxt:'Audit AI Agent Over-Reflection Token & Search Waste',map:()=>({})},
  {slug:'agent-search-cost',en:true,ko:'멀티스텝 검색 에이전트 누적 토큰·검색 API 원가',enTxt:'Model Multi-Step ReAct Agent Token & Search Cost',map:()=>({})},
  {slug:'vram-selfhost-breakeven',en:true,ko:'고빈도 트래픽 LLM VRAM·GPU 셀프호스팅 vs API 손익분기',enTxt:'Compare GPU Self-Hosting vs. Commercial API Break-Even',map:()=>({})}
 ],
 102:[
  {slug:'mcp-context-bloat-cost',en:true,ko:'MCP 툴 스키마 컨텍스트 비대화 vs 동적 툴 검색 토큰 절감',enTxt:'Audit MCP Tool Schema Context Bloat vs. Dynamic Tool Search',map:()=>({})},
  {slug:'agent-overreflection-waste',en:true,ko:'정답 확정 후 과잉반추(Over-reflection) 중복 턴·검색 낭비',enTxt:'Audit Post-Confirmation Over-Reflection Token & Search Waste',map:()=>({})},
  {slug:'llm-budget',en:true,ko:'베이스 모델별 월간 LLM API 토큰 예산 비교',enTxt:'Compare base LLM API monthly token budgets',map:()=>({})},
  {slug:'ai-plan-vs-api',en:true,ko:'$200 월 정액 구독 vs BYOK API 손익분기점',enTxt:'Compare $200 flat subscription vs. BYOK API',map:()=>({})}
 ],
 118:[
  {slug:'korea-transit-pass',en:true,ko:'이 일정으로 서울 기후동행카드 vs 티머니 비교',enTxt:'Compare Seoul Climate Card vs. T-money for this trip',map:v=>({pass_days:v(0)<=1?1:v(0)<=2?2:v(0)<=4?3:v(0)<=6?5:7})},
  {slug:'korea-tax-refund',en:true,ko:'방한 쇼핑 부가세 즉시·사후 면세 환급액 계산',enTxt:'Calculate Korea Tourist VAT Tax Refund brackets',map:()=>({})},
  {slug:'table-korea-travel-vat-pass',en:true,isTable:true,ko:'방한 면세 환급 구간표(22구간) & 기후동행 손익분기표',enTxt:'Korea Tourist VAT Refund & Seoul Climate Card Table'}
 ],
 50:[
  {slug:'korea-esim-exchange',en:true,ko:'인천공항 환전 vs 명동·트래블카드 + eSIM 절약액',enTxt:'Calculate Korea FX spread & eSIM vs. roaming savings',map:()=>({})},
  {slug:'korea-tax-refund',en:true,ko:'외국인 면세 부가세 환급표 & 7.5만 세관 기준',enTxt:'Check Korea Tourist VAT Refund & 75k KRW rule',map:()=>({})}
 ],
 48:[
  {slug:'korea-esim-exchange',en:true,ko:'명동 환전·WOWPASS vs 공항 환전·로밍 절약액',enTxt:'Compare Airport FX & roaming vs. Myeongdong + eSIM',map:()=>({})},
  {slug:'korea-transit-pass',en:true,ko:'서울 기후동행카드 관광권 vs 티머니 손익분기',enTxt:'Check Seoul Climate Card vs. T-money break-even',map:()=>({})}
 ]
};

const DEFAULT_CHAIN_BY_CLASS={
 lab:[
  {slug:'ai-agent-finops-allinone',en:true,ko:'AI 에이전트 FinOps 원스톱 감사 보드 (캐싱·MCP·GPU 통합)',enTxt:'Open AI Agent FinOps All-in-One Cost & Optimization Board',map:()=>({})},
  {slug:'coding-agent-team-cost',en:true,ko:'2027 AI 코딩 에이전트 팀 원가 (정액 시트 vs 캐싱 BYOK)',enTxt:'Compare 2027 AI Coding Agent Team Cost (Seats vs. BYOK)',map:()=>({})},
  {slug:'prompt-cache-cost',en:true,ko:'프롬프트 캐싱 90% 할인·배치 50% 손익분기',enTxt:'Check Prompt Caching TTL & 50% Batch ROI',map:()=>({})}
 ],
 money:[
  {slug:'paycheck-2027-impact',en:true,ko:'2027년 내 월급·세금·청년미래적금 총변화 원스톱 계산',enTxt:'Calculate 2027 Korea Paycheck, Tax & Youth Savings Impact',map:()=>({})},
  {slug:'youth-future-savings',en:true,ko:'2027 청년미래적금 6%·15%·25% 정부기여금 만기 수령액',enTxt:'Calculate 2027 Korea Youth Future Savings (6%/15%/25% Match)',map:()=>({})},
  {slug:'job-offer-allinone',en:true,ko:'이직·연봉협상 원스톱 보드 (2027 실수령·퇴직금·DSR)',enTxt:'Compare Job Offer Raise, 2027 Net Pay & DSR All-in-One',map:()=>({})}
 ],
 home:[
  {slug:'home-buying-allinone',en:true,ko:'내집마련 원스톱 보드 (취득세·복비·스트레스 DSR 한 번에)',enTxt:'Open Home-Buying All-in-One Board (Tax + Bokbi + DSR)',map:()=>({})},
  {slug:'mortgage-dsr-schedule',en:true,ko:'주담대 원리금균등·원금균등·스트레스 DSR 40%',enTxt:'Compare Mortgage Payments & Stress DSR 40% Cap',map:()=>({})},
  {slug:'home-acquisition-tax',en:true,ko:'주택 매매 취득세 6~9억 사선세율·생애최초 감면',enTxt:'Calculate Korea Home Acquisition Tax & Relief',map:()=>({})}
 ],
 desk:[
  {slug:'job-offer-allinone',en:true,ko:'이직·연봉협상 원스톱 보드 (2027 실수령·퇴직금·DSR)',enTxt:'Compare Job Offer Raise, 2027 Net Pay & DSR All-in-One',map:()=>({})},
  {slug:'paycheck-2027-impact',en:true,ko:'2027년 내 월급·국민연금 5.0%·월세 1,400만 종합 변화표',enTxt:'Model 2027 Korea Paycheck & Revised Tax Law Impact',map:()=>({})},
  {slug:'salary-net-pay',en:true,ko:'2027 연봉 4대보험·간이세액 월 실수령액 명세서',enTxt:'Check 2027 Monthly Net Salary & 4-Insurances Breakdown',map:()=>({})}
 ],
 travel:[
  {slug:'korea-trip-allinone',en:true,ko:'방한 여행 환전·eSIM·기후동행·면세 원스톱 절약 보드',enTxt:'Open Korea Trip All-in-One Savings Board (FX + Pass + VAT)',map:()=>({})},
  {slug:'korea-transit-pass',en:true,ko:'서울 기후동행카드 관광권 vs 티머니 손익분기',enTxt:'Check Seoul Climate Card vs. T-money Break-Even',map:()=>({})},
  {slug:'korea-tax-refund',en:true,ko:'외국인 면세 부가세 환급표 & 7.5만 세관 기준',enTxt:'Calculate Korea Tourist VAT Tax Refund Brackets',map:()=>({})}
 ],
 transit:[
  {slug:'korea-trip-allinone',en:true,ko:'방한 여행 환전·eSIM·기후동행·면세 원스톱 절약 보드',enTxt:'Open Korea Trip All-in-One Savings Board (FX + Pass + VAT)',map:()=>({})},
  {slug:'car-tax-installment',en:true,ko:'자동차 취등록세·공채·할부 월 납입금 계산',enTxt:'Calculate Korea Car Acquisition Tax & Installment',map:()=>({})},
  {slug:'korea-transit-pass',en:true,ko:'서울 기후동행카드 관광권 vs 티머니 손익분기',enTxt:'Check Seoul Climate Card vs. T-money Break-Even',map:()=>({})}
 ],
 default:[
  {slug:'paycheck-2027-impact',en:true,ko:'2027년 내 월급·세금·청년미래적금 총변화 원스톱 계산',enTxt:'Calculate 2027 Korea Paycheck, Tax & Youth Savings Impact',map:()=>({})},
  {slug:'salary-net-pay',en:true,ko:'2027 연봉 4대보험·간이세액 월 실수령액 명세서',enTxt:'Check 2027 Monthly Net Salary & 4-Insurances Breakdown',map:()=>({})},
  {slug:'home-buying-allinone',en:true,ko:'내집마련 원스톱 보드 (취득세·복비·스트레스 DSR 한 번에)',enTxt:'Open Home-Buying All-in-One Board (Tax + Bokbi + DSR)',map:()=>({})}
 ]
};

function mountLiveMarketBar(fields,form,syncSliders){
 const cl=document.body.classList;
 const isFin=cl.contains('money')||cl.contains('home');
 const isTrv=cl.contains('travel');
 const isLab=cl.contains('lab');
 const fxField=Array.isArray(fields)?fields.find(f=>['customs_fx_krw','fx_rate','usd_krw'].includes(f.dataset.param||'')):null;
 const grid=$('#tool .workgrid');
 if(!grid||(!isFin&&!isTrv&&!isLab&&!fxField)||$('#liveMarketBar'))return;
 fetch((IS_EN?'../':'')+'api/v1/live-market.json',{cache:'default'}).then(r=>r.ok?r.json():null).then(d=>{
   if(!d||$('#liveMarketBar'))return;
   const bar=make('div','','live-mkt');
   bar.id='liveMarketBar';
   bar.setAttribute('aria-label',IS_EN?'Daily live benchmark feed':'매일 자동 갱신 기준 지표');
   const dt=d.verifiedDate||'2026-12-31';
   bar.append(make('span',IS_EN?('Live Feed · '+dt):('자동 갱신 · '+dt),'lm-dot'));
   const addItem=(k,v)=>{const sp=make('span','','lm-item');sp.append(k+' ',make('strong',v));bar.append(sp);};
   if(isLab && Array.isArray(d.llmModels) && d.llmModels.length){
     d.llmModels.slice(0,3).forEach(m=>addItem(m.name,'$'+m.input_usd_per_1m+'/$'+m.output_usd_per_1m));
   }else if((isTrv || fxField) && d.fx){
     addItem('USD/KRW',u.n(d.fx.usd_krw,1)+(IS_EN?' KRW':'원'));
     addItem('JPY100',u.n(d.fx.jpy100_krw,1)+(IS_EN?' KRW':'원'));
     addItem('EUR/KRW',u.n(d.fx.eur_krw,0)+(IS_EN?' KRW':'원'));
   }else if(isFin){
     if(d.koreaFinanceRates){
       addItem(IS_EN?'KR Mortgage':'주담대 최저',d.koreaFinanceRates.bank_mortgage_min_pct+'%~');
       addItem(IS_EN?'Bank Deposit':'정기예금 최고',d.koreaFinanceRates.bank_deposit_top_pct+'%');
     }
     if(d.fx)addItem('USD/KRW',u.n(d.fx.usd_krw,1)+(IS_EN?' KRW':'원'));
   }
   if(fxField && d.fx && Number(d.fx.usd_krw)>0){
     const liveFx=Math.round(Number(d.fx.usd_krw));
     const fxBtn=make('button',IS_EN?('⚡ Apply Live FX ('+u.n(liveFx)+')'):('⚡ 실시간 환율 적용 ('+u.n(liveFx)+'원)'),'lm-apply');
     fxBtn.type='button';
     fxBtn.style.cssText='margin-left:auto;padding:4px 11px;border-radius:999px;border:1px solid var(--accent,#1548c9);background:var(--accent,#1548c9);color:#fff;font-size:.76rem;font-weight:700;cursor:pointer';
     fxBtn.onclick=()=>{
       fxField.value=String(liveFx);
       if(typeof syncSliders==='function')syncSliders();
       if(form)form.dispatchEvent(new Event('input',{bubbles:true}));
       say(IS_EN?('Applied live USD/KRW rate: '+u.n(liveFx)+' KRW'):('실시간 USD/KRW 환율('+u.n(liveFx)+'원)을 즉시 적용했습니다.'));
     };
     bar.append(fxBtn);
   }
   if(bar.children.length>1)grid.before(bar);
 }).catch(()=>{});
}

function enhance(config) {
 const {id,presets=[],mode,focus=0,params=[]}=config;
 const form=$('#inputs'),fields=$$('#inputs input,#inputs select'),lines=$('#rows'),state=$('#state');
 const demoButtons=$$('#demos button'),watch=$('#livevalue'),lookup=$('#liveterm'),snap=$('#snap'),daily=[51,54,57].includes(id);
 let sample=0, before=null, fromDeepLink=false;

 fields.forEach((f,i)=>{
   if(params[i])f.dataset.param=params[i];
   else if(!f.dataset.param)f.dataset.param='f'+i;
 });

 const content=()=>Array.from(lines.querySelectorAll('div')).filter(el=>el.querySelector('dt')&&el.querySelector('dd')).map(el=>[el.querySelector('dt').textContent,el.querySelector('dd').textContent]);

 /* 3+1 Primary Share Hub inside #results .actions (Compare + 3-Line Share + PNG Card + Overflow Menu) */
 const actionsBox=$('#results .actions');
 if(actionsBox && !$('#moreActionsMenu')){
   const existingCopy=$('#copy'), existingPrint=$('#print');
   if(!$('#copyBrief')){
     const brBtn=make('button',I18N.briefBtn,'pill');
     brBtn.id='copyBrief';brBtn.type='button';brBtn.title=I18N.briefTitle;
     brBtn.onclick=async()=>{
       const txt=buildBriefSummary(fields,content(),focus);
       const deep=buildDeepLinkUrl(fields);
       const sep=deep.includes('?')?'&':'?';
       const shareUrl=deep+sep+'compare=1#tool';
       if(typeof navigator.share==='function' && (window.matchMedia('(pointer:coarse)').matches || navigator.maxTouchPoints>0)){
         try{
           await navigator.share({title:document.title,text:txt,url:shareUrl});
           trackEvent('native_share',{tool_id:id,lang:IS_EN?'en':'ko',origin:'brief_btn'});
           emitHaruBeacon('native_share',{tool_id:id,param_keys:'brief_btn'});
           return;
         }catch(err){if(err&&err.name==='AbortError')return;}
       }
       try{await navigator.clipboard.writeText(txt);say(I18N.toastBrief);trackEvent('copy_brief',{tool_id:id,lang:IS_EN?'en':'ko'});emitHaruBeacon('copy_brief',{tool_id:id});}
       catch{prompt(I18N.briefBtn,txt)}
     };
     actionsBox.append(brBtn);
   }
   if(!$('#saveCardPng')){
     const pngBtn=make('button',I18N.pngBtn,'pill');
     pngBtn.id='saveCardPng';pngBtn.type='button';pngBtn.title=I18N.pngTitle;
     pngBtn.onclick=()=>{
       renderResultCardPng(fields,content(),focus);
       say(I18N.toastPng);
       trackEvent('export_png',{tool_id:id,lang:IS_EN?'en':'ko'});
       emitHaruBeacon('export_png',{tool_id:id});
     };
     actionsBox.append(pngBtn);
   }
   const moreDet=document.createElement('details');
   moreDet.className='more-actions';moreDet.id='moreActionsMenu';
   const moreSum=document.createElement('summary');
   moreSum.className='pill';moreSum.textContent=I18N.moreBtn;
   const moreMenu=make('div','','more-menu');
   const closeMore=()=>{moreDet.open=false;};

   const dlBtn=make('button',I18N.shareLinkBtn,'pill');
   dlBtn.id='shareLink';dlBtn.type='button';dlBtn.title=I18N.shareLinkTitle;
   dlBtn.onclick=async()=>{
     closeMore();
     const deep=buildDeepLinkUrl(fields);
     const sep=deep.includes('?')?'&':'?';
     const url=deep+sep+'compare=1#tool';
     try{await navigator.clipboard.writeText(url);say(I18N.copiedDeepLink);trackEvent('copy_deeplink',{tool_id:id,lang:IS_EN?'en':'ko'});emitHaruBeacon('copy_deeplink',{tool_id:id});}
     catch{prompt(I18N.promptUrl,url)}
   };
   moreMenu.append(dlBtn);

   if(existingCopy){
     const origCopyClick=existingCopy.onclick;
     existingCopy.onclick=e=>{closeMore();if(origCopyClick)origCopyClick(e);};
     moreMenu.append(existingCopy);
   }

   const mdBtn=make('button',I18N.copyMdBtn,'pill');
   mdBtn.id='copyMd';mdBtn.type='button';mdBtn.title=I18N.copyMdTitle;
   mdBtn.onclick=async()=>{
     closeMore();
     const md=buildMarkdownReport(fields,content());
     try{await navigator.clipboard.writeText(md);say(I18N.copiedMd);trackEvent('copy_markdown',{tool_id:id,lang:IS_EN?'en':'ko'});emitHaruBeacon('copy_markdown',{tool_id:id});}
     catch{prompt('Markdown',md)}
   };
   moreMenu.append(mdBtn);

   const csvBtn=make('button',I18N.csvBtn,'pill');
   csvBtn.id='exportCsv';csvBtn.type='button';csvBtn.title=I18N.csvTitle;
   csvBtn.onclick=()=>{
     closeMore();
     const slug=(location.pathname.split('/').pop()||'haru-tool').replace(/\.html$/,'');
     download(buildCsvReport(fields,content()),slug+'-haru.csv','text/csv;charset=utf-8');
     say(I18N.toastCsv);
     trackEvent('export_csv',{tool_id:id,lang:IS_EN?'en':'ko'});
     emitHaruBeacon('export_csv',{tool_id:id});
   };
   moreMenu.append(csvBtn);

   if(!IS_EMBED && !document.body.classList.contains('senior')){
     const embBtn=make('button',I18N.embedBtn,'pill');
     embBtn.id='copyEmbed';embBtn.type='button';embBtn.title=I18N.embedTitle;
     embBtn.onclick=async()=>{
       closeMore();
       const snip=buildEmbedSnippet(fields);
       try{await navigator.clipboard.writeText(snip);say(I18N.toastEmbed);trackEvent('copy_embed',{tool_id:id,lang:IS_EN?'en':'ko'});emitHaruBeacon('copy_embed',{tool_id:id});}
       catch{prompt(IS_EN?'Embed HTML':'위젯 HTML 코드',snip)}
     };
     moreMenu.append(embBtn);
   }

   if(existingPrint){
     const origPrintClick=existingPrint.onclick;
     existingPrint.onclick=e=>{closeMore();if(origPrintClick)origPrintClick(e);};
     moreMenu.append(existingPrint);
   }

   moreDet.append(moreSum,moreMenu);
   actionsBox.append(moreDet);
   document.addEventListener('click',e=>{if(moreDet.open && !moreDet.contains(e.target))moreDet.open=false;});
 }
 let embedCreditLink=null;
 const postEmbedHeight=()=>{
   if(!IS_EMBED||!window.parent||window.parent===window)return;
   const slug=(location.pathname.split('/').pop()||'haru-tool').replace(/\.html$/,'');
   try{window.parent.postMessage({type:'haru-embed-resize',slug,height:Math.ceil(document.documentElement.scrollHeight)},'*');}catch{}
 };
 if(IS_EMBED && !$('#embedCredit')){
   const ec=make('div','','embed-credit');ec.id='embedCredit';
   const lbl=make('span',IS_EN?'Free interactive widget powered by Haru Tools':'하루도구 무료 인터랙티브 계산기 위젯');
   embedCreditLink=make('a',IS_EN?'Open full calculator & reference tables →':'전체 화면·해설표로 열기 →');
   embedCreditLink.id='embedCreditLink';embedCreditLink.target='_blank';embedCreditLink.rel='noopener';
   ec.append(lbl,embedCreditLink);
   const toolSec=$('#tool');
   if(toolSec)toolSec.after(ec); else document.body.append(ec);
   if(typeof ResizeObserver==='function'){new ResizeObserver(postEmbedHeight).observe(document.body);}
   window.addEventListener('load',postEmbedHeight);
 }

 /* Auto-synced interactive range sliders + live Korean/Global unit readout & quick-add chips (P2) */
 const sliderPairs=[];
 const hintPairs=[];
 const calcSliderMax=(f,defVal,sMin,rawMax,unit)=>{
   if(Number.isFinite(rawMax)&&rawMax<=sMin)return NaN;
   let sMax=Number.isFinite(rawMax)?rawMax:Math.max(defVal*4,sMin+100);
   const isKrw=/^(원|KRW|원\/월|원\/년)$/.test(unit);
   const isUsd=/^(USD|\$)$/.test(unit);
   if(defVal===0){
     if(isKrw&&sMax>=100000000)sMax=Math.min(sMax,500000000);
     else if(isKrw&&sMax>10000000)sMax=Math.min(sMax,100000000);
     else if(isUsd&&sMax>=1000)sMax=Math.min(sMax,10000);
     else if(sMax>1000000)sMax=Math.min(sMax,sMin+50000000);
   }else if(defVal>0&&sMax>Math.max(defVal*5,1000)){
     sMax=Math.min(sMax,Math.ceil(defVal*4));
   }
   return sMax;
 };
 fields.forEach(f=>{
   const fieldBox=f.closest('.field'), ctrl=f.closest('.control');
   if(f.type!=='number'||!fieldBox||!ctrl||fieldBox.classList.contains('enhanced'))return;
   /* Prevent accidental mouse-wheel number mutation while scrolling */
   f.addEventListener('wheel',()=>{if(document.activeElement===f)f.blur();},{passive:true});
   const unit=(ctrl.querySelector('small')?.textContent||'').trim();
   const defVal=Number(f.value);
   const rawMin=f.min!==''?Number(f.min):0;
   const rawMax=f.max!==''?Number(f.max):NaN;
   const sMin=Number.isFinite(rawMin)?rawMin:0;
   let insertAfterEl=ctrl;
   if(!fieldBox.querySelector('.haru-slider')&&Number.isFinite(defVal)&&defVal>=0){
     const sMax=calcSliderMax(f,defVal,sMin,rawMax,unit);
     const span=sMax-sMin;
     if(Number.isFinite(span)&&span>0){
       const rawStep=(f.step&&f.step!=='any')?Number(f.step):NaN;
       let sStep;
       if(Number.isFinite(rawStep)&&rawStep>0&&(span/rawStep)<=400){sStep=rawStep;}
       else{
         const mag=Math.pow(10,Math.floor(Math.log10(span/100)));
         const norm=(span/100)/mag;
         sStep=(norm<1.5?1:norm<3.5?2:norm<7.5?5:10)*mag;
         if(Number.isFinite(rawStep)&&rawStep>0)sStep=Math.max(rawStep,Math.round(sStep/rawStep)*rawStep);
       }
       const sl=document.createElement('input');
       sl.type='range';sl.className='haru-slider';sl.tabIndex=-1;sl.setAttribute('aria-hidden','true');
       sl.min=String(sMin);sl.max=String(sMax);sl.step=String(sStep);sl.value=String(defVal);
       sl.oninput=()=>{f.value=sl.value;f.dispatchEvent(new Event('input',{bubbles:true}));};
       ctrl.after(sl);
       insertAfterEl=sl;
       sliderPairs.push([f,sl]);
     }
   }
   const isKrw=/^(원|KRW|원\/월|원\/년)$/.test(unit);
   const needsAssist=isKrw||/^(만원|만 원|M KRW|백만원|USD|\$)$/.test(unit)||/토큰|tokens?|회|calls?|runs?|건|세션|sessions?|prompts?/i.test(unit);
   if(needsAssist&&!fieldBox.querySelector('.haru-num-assist')){
     const assist=make('div','','haru-num-assist');
     const hint=make('span','','haru-unit-hint');
     hint.setAttribute('aria-live','off');
     assist.append(hint);
     const pName=f.dataset.param||'';
     const wantChips=isKrw&&!IS_EMBED&&(defVal>=1000000||(Number.isFinite(rawMax)&&rawMax>=50000000));
     if(wantChips){
       const chips=make('div','','haru-quick-chips');
       const bigAsset=defVal>=100000000||/price|loan|cash|deposit|asset|gift|profit|sale|buy|bal|home/i.test(pName);
       const steps=bigAsset
         ?(IS_EN?[['+10M',10000000],['+50M',50000000],['+100M',100000000]]:[['+1천만',10000000],['+5천만',50000000],['+1억',100000000]])
         :(IS_EN?[['+1M',1000000],['+5M',5000000],['+10M',10000000]]:[['+100만',1000000],['+500만',5000000],['+1천만',10000000]]);
       steps.forEach(([lbl,delta])=>{
         const cb=make('button',lbl);cb.type='button';
         cb.onclick=()=>{
           const cur=Number(f.value)||0;
           let nxt=cur+delta;
           if(Number.isFinite(rawMax))nxt=Math.min(rawMax,nxt);
           f.value=String(nxt);
           f.dispatchEvent(new Event('input',{bubbles:true}));
         };
         chips.append(cb);
       });
       if(sMin<=0){
         const zb=make('button',IS_EN?'0':'0원','qc-zero');zb.type='button';
         zb.onclick=()=>{f.value='0';f.dispatchEvent(new Event('input',{bubbles:true}));};
         chips.append(zb);
       }
       assist.append(chips);
     }
     insertAfterEl.after(assist);
     hintPairs.push([f,unit,hint,assist]);
   }
 });
 /* 1-click Frontier LLM Model Preset Bar for llm-budget (id 88) */
 if(id===88&&!$('#llmPresetBar')){
   const firstModelField=fields[3]?.closest('.field');
   if(firstModelField){
     let lastModelInput=fields[9]||fields[3];
     fields.slice(3).forEach(mf=>mf.addEventListener('focus',()=>{lastModelInput=mf;}));
     const bar=make('div','','llm-preset-bar');bar.id='llmPresetBar';
     bar.append(make('span',IS_EN?'Quick Model Presets (fills active slot):':'최신 모델 단가 1클릭 채우기:'));
     const modelPresets=[
       ['o3 ($2/$8)','o3, 2.0, 8.0'],
       ['Claude Opus 4 ($15/$75)','Claude Opus 4, 15.0, 75.0'],
       ['Claude Sonnet 4 ($3/$15)','Claude Sonnet 4, 3.0, 15.0'],
       ['GPT-4.1 ($2/$8)','GPT-4.1, 2.0, 8.0'],
       ['Gemini 2.5 Pro ($1.25/$10)','Gemini 2.5 Pro, 1.25, 10.0'],
       ['DeepSeek-R1 ($0.55/$2.19)','DeepSeek-R1, 0.55, 2.19'],
       ['Gemini 2.5 Flash ($0.30/$2.50)','Gemini 2.5 Flash, 0.3, 2.5']
     ];
     modelPresets.forEach(([lbl,val])=>{
       const mb=make('button',lbl);mb.type='button';
       mb.onclick=()=>{
         if(!lastModelInput)return;
         lastModelInput.value=val;
         lastModelInput.dispatchEvent(new Event('input',{bubbles:true}));
         say(IS_EN?('Inserted '+lbl):lbl+' 단가를 입력했습니다.');
       };
       bar.append(mb);
     });
     firstModelField.before(bar);
   }
 }
 const syncSliders=()=>{
   for(const [f,sl] of sliderPairs){
     const cur=Number(f.value);
     if(!Number.isFinite(cur))continue;
     if(cur>Number(sl.max))sl.max=String(cur);
     if(cur<Number(sl.min))sl.min=String(cur);
     sl.value=String(cur);
   }
   for(const [f,unit,hint,assist] of hintPairs){
     const txt=formatFieldReadout(f.value,unit,IS_EN);
     hint.textContent=txt;
     assist.hidden=!txt&&!assist.querySelector('.haru-quick-chips');
   }
 };

 /* Opt-In Browser-Local "My Saved Numbers" Cross-Calculator Profile (P3) */
 const PROFILE_GROUPS=[
   {key:'annual_salary',ko:'연봉',en:'Salary',params:['annual_salary','annual_income','base_salary_krw','gross_pay','annual_net_profit','current_salary','salary_a','dayjob_salary'],scaleParams:{annual_income_m:1e-6}},
   {key:'total_cash',ko:'가용현금',en:'Cash',params:['total_cash','available_cash','my_cash','initial_principal','down_payment','cash_budget_krw','gift_amount']},
   {key:'dependents',ko:'부양가족',en:'Dependents',params:['dependents','dependents_cnt']},
   {key:'children_cnt',ko:'자녀',en:'Children',params:['children_u20','children_cnt','dependents_kids']},
   {key:'loan_rate',ko:'금리',en:'Rate',params:['loan_rate','annual_rate','loan_rate_pct','new_rate']},
   {key:'home_price',ko:'주택가',en:'Home',params:['purchase_price','home_price','target_home_price','new_buy_price']},
   {key:'loan_amount',ko:'대출금',en:'Loan',params:['loan_amount','loan_balance','new_loan_amt']}
 ];
 const matchedProfileFields=[];
 fields.forEach(f=>{
   const pk=f.dataset.param||'';
   for(const g of PROFILE_GROUPS){
     if(g.params.includes(pk)){matchedProfileFields.push({field:f,group:g,scale:1});break;}
     if(g.scaleParams&&g.scaleParams[pk]){matchedProfileFields.push({field:f,group:g,scale:g.scaleParams[pk]});break;}
   }
 });
 if(matchedProfileFields.length&&!IS_EMBED&&!document.body.classList.contains('senior')&&!$('#profileBar')){
   const readProf=()=>{try{return JSON.parse(get('my_profile_v1','{}'))||{};}catch{return {};}};
   const pBar=make('div','','profile-bar');pBar.id='profileBar';
   const pMeta=make('div','','pb-meta');
   const pPreview=make('small','','pb-prev');
   pMeta.append(make('span','⚡ '+I18N.profileTitle),pPreview);
   const pBtns=make('div','','pb-btns');
   const saveBtn=make('button',I18N.profileSave);saveBtn.type='button';
   const applyBtn=make('button',I18N.profileApply,'pb-apply');applyBtn.type='button';
   const clearBtn=make('button',I18N.profileClear);clearBtn.type='button';
   const renderProfUi=()=>{
     const prof=readProf();
     const avail=matchedProfileFields.filter(m=>prof[m.group.key]!==undefined&&prof[m.group.key]!=='');
     applyBtn.hidden=!avail.length;
     clearBtn.hidden=!Object.keys(prof).length;
     if(avail.length){
       const parts=[];const seenG=new Set();
       avail.forEach(m=>{
         if(seenG.has(m.group.key))return;seenG.add(m.group.key);
         const raw=Number(prof[m.group.key]);
         const disp=m.group.key==='loan_rate'?(raw+'%'):(m.group.key==='dependents'||m.group.key==='children_cnt')?(raw+(IS_EN?'':'명')):(formatKrwWords(raw,IS_EN)||u.n(raw));
         parts.push((IS_EN?m.group.en:m.group.ko)+' '+disp);
       });
       pPreview.textContent=parts.slice(0,3).join(' · ')+' · 🔒 '+I18N.profileLocal;
     }else{
       pPreview.textContent='🔒 '+I18N.profileLocal;
     }
   };
   saveBtn.onclick=()=>{
     const prof=readProf();
     matchedProfileFields.forEach(m=>{
       const num=Number(m.field.value);
       if(Number.isFinite(num)&&num>=0)prof[m.group.key]=Math.round((num/m.scale)*1000)/1000;
     });
     save('my_profile_v1',JSON.stringify(prof));
     renderProfUi();
     say(I18N.toastProfileSaved);
   };
   applyBtn.onclick=()=>{
     const prof=readProf();
     let applied=0;
     matchedProfileFields.forEach(m=>{
       if(prof[m.group.key]===undefined)return;
       const vScaled=Math.round(Number(prof[m.group.key])*m.scale*1000)/1000;
       if(Number.isFinite(vScaled)&&applyFieldQueryValue(m.field,String(vScaled)))applied++;
     });
     if(applied){syncSliders();form.dispatchEvent(new Event('input',{bubbles:true}));say(I18N.toastProfileApplied);}
   };
   clearBtn.onclick=()=>{
     save('my_profile_v1','{}');
     renderProfUi();
     say(I18N.toastProfileCleared);
   };
   pBtns.append(applyBtn,saveBtn,clearBtn);
   pBar.append(pMeta,pBtns);
   renderProfUi();
   const fieldsWrap=form.querySelector('.fields');
   if(fieldsWrap)fieldsWrap.before(pBar);
 }

 /* Record recently used calculator locally (slug + title only, zero input PII) */
 (function recordRecentTool(){
   try{
     const slug=(location.pathname.split('/').pop()||'').replace(/\.html$/,'');
     if(!slug||slug==='index')return;
     const markTxt=($('header .mark')?.textContent||'').trim();
     const h1Txt=($('h1')?.textContent||'').trim();
     const title=(markTxt||h1Txt||slug).slice(0,48);
     let list=[];
     try{list=JSON.parse(get('recent_tools','[]'))||[];}catch{list=[];}
     if(!Array.isArray(list))list=[];
     list=list.filter(x=>x&&typeof x.slug==='string'&&x.slug!==slug);
     list.unshift({slug,title,lang:IS_EN?'en':'ko',ts:Date.now()});
     save('recent_tools',JSON.stringify(list.slice(0,6)));
   }catch{}
 })();

 const v=i=>Number(fields[i]?.value??0);
 mountLiveMarketBar(fields,form,syncSliders);
 const updateNextChain=(ok)=>{
   const cl=document.body.classList;
   const fallbackKey=cl.contains('lab')?'lab':(cl.contains('money')?'money':(cl.contains('home')?'home':(cl.contains('desk')?'desk':(cl.contains('travel')?'travel':(cl.contains('transit')?'transit':'default')))));
   const items=NEXT_CHAINS[id]||DEFAULT_CHAIN_BY_CLASS[fallbackKey]||DEFAULT_CHAIN_BY_CLASS.default;
   const rightCol=$('#results')?.parentElement;
   if(!items||!items.length||!rightCol)return;
   const curSlug=(location.pathname.split('/').pop()||'').replace(/\.html$/,'');
   let usable=items.filter(it=>it.slug!==curSlug && (!IS_EN||it.en));
   if(!usable.length)usable=(DEFAULT_CHAIN_BY_CLASS[fallbackKey]||DEFAULT_CHAIN_BY_CLASS.default).filter(it=>it.slug!==curSlug && (!IS_EN||it.en));
   if(!usable.length)return;
   let box=$('#nextChain');
   if(!box){
     box=make('aside','','next-chain');
     box.id='nextChain';
     box.setAttribute('aria-label',IS_EN?'Continue with your numbers':'이어서 계산하기');
     const hd=make('div','','nc-head');
     hd.append(make('strong',IS_EN?'Continue with your numbers':'이 조건 그대로 이어서 계산'),make('span','&compare=1'));
     const list=make('div','','nc-links');
     box.append(hd,list);
     const mutedNote=rightCol.querySelector('.muted');
     if(mutedNote)mutedNote.after(box); else rightCol.append(box);
   }
   const list=box.querySelector('.nc-links');
   list.replaceChildren(...usable.map(it=>{
     const a=make('a','');
     if(it.isTable){
       a.href=it.slug+'.html#matrix';
       a.append(make('span',IS_EN?it.enTxt:it.ko),make('small',IS_EN?'Table →':'전체 조견표 →'));
     }else{
       const q=new URLSearchParams();
       if(ok && typeof it.map==='function'){
         try{
           const mapped=it.map(v,fields)||{};
           for(const [mk,mv] of Object.entries(mapped)){
             if(mv!==''&&mv!==null&&mv!==undefined&&!Number.isNaN(mv)&&Number(mv)>0)q.set(mk,String(Math.round(Number(mv)*100)/100));
           }
         }catch{}
       }
       q.set('compare','1');
       a.href=it.slug+'.html?'+q.toString()+'#tool';
       a.append(make('span',IS_EN?it.enTxt:it.ko),make('small',IS_EN?'Open →':'바로 계산 →'));
     }
     a.onclick=()=>emitHaruBeacon('next_chain_click',{tool_id:id,param_keys:it.slug});
     return a;
   }));
 };
 const draw=(items,title)=>{
   let max=Math.max(...items.map(t=>t[1])); if(!(max>0)||!items.every(t=>Number.isFinite(t[1])&&t[1]>=0))return;
   const g=$('#graphic');g.append(make('h3',title));
   for(const [label,num,unit=IS_EN?'':'원',p=0] of items){
     const line=make('div','','axis'),track=make('div','','track'),bar=make('span','');
     bar.style.width=Math.min(100,num/max*100)+'%';track.append(bar);line.append(make('span',label),track,make('b',u.n(num,p)+unit));g.append(line)
   }
 };
 function renderFlagshipVisual(g){
   if(!g||!__haruRuntime||typeof __haruRuntime.calc!=='function')return;
   const curVals=fields.map(f=>f.type==='time'?+f.value.slice(0,2)*60+Number(f.value.slice(3)):['number','select-one'].includes(f.type)?Number(f.value):f.value);
   if(id===109){
     const out=__haruRuntime.calc(curVals,u);
     const netM=parseFirstCurrencyNumber(out[0]?.[1]), insM=parseFirstCurrencyNumber(out[2]?.[1]), taxM=parseFirstCurrencyNumber(out[3]?.[1]);
     if(netM>0)drawStackedComposition(g,IS_EN?'Monthly Gross Pay Composition':'월 세전 급여 구성 비율',[
       {name:IS_EN?'Net Pay':'실수령액',val:netM,color:'#15654e'},
       {name:IS_EN?'4-Insurances':'4대보험',val:Math.max(0,insM),color:'#2b6cb0'},
       {name:IS_EN?'Income Tax':'소득·지방세',val:Math.max(0,taxM),color:'#c05621'}
     ]);
   }else if(id===137){
     const ptsSole=[],ptsCorp=[];
     let beX=NaN,beY=NaN;
     const maxP=Math.max(300000000,Math.ceil(curVals[0]*1.5/50000000)*50000000);
     for(let p=30000000;p<=maxP;p+=Math.round((maxP-30000000)/10)){
       const tv=curVals.slice();tv[0]=p;
       const r=__haruRuntime.calc(tv,u);
       const sB=parseFirstCurrencyNumber(r[1]?.[1]),cB=parseFirstCurrencyNumber(r[2]?.[1]);
       if(Number.isFinite(sB)&&Number.isFinite(cB)){
         ptsSole.push([p,sB]);ptsCorp.push([p,cB]);
         if(Number.isNaN(beX)&&cB<=sB){beX=p;beY=cB;}
       }
     }
     drawSvgCurve(g,{
       title:IS_EN?'Annual Tax+NHIS Burden Curve (Sole vs. 1-Person Corp)':'연 순이익 구간별 개인 vs 1인 법인 총부담 곡선',
       subtitle:Number.isFinite(beX)?(IS_EN?('Break-even ~₩'+u.n(beX/1e6,0)+'M'):('손익분기 약 '+u.n(beX/1e4,0)+'만 원')):'',
       series:[
         {name:IS_EN?'Sole Prop Burden':'개인사업자 총부담',pts:ptsSole,color:'#c2410c'},
         {name:IS_EN?'1-Person Corp Burden':'1인 법인 총부담',pts:ptsCorp,color:'#15654e'}
       ],
       currentX:curVals[0],
       breakEven:Number.isFinite(beX)?{x:beX,y:beY,label:IS_EN?'Break-Even':'손익분기'}:null,
       fmtX:x=>IS_EN?('₩'+Math.round(x/1e6)+'M'):(Math.round(x/1e4)>=10000?(x/1e8).toFixed(1)+'억':Math.round(x/1e4)+'만'),
       fmtY:y=>IS_EN?('₩'+Math.round(y/1e6)+'M'):(y>=1e8?(y/1e8).toFixed(1)+'억':Math.round(y/1e4)+'만')
     });
   }else if(id===131){
     const ptsSelf=[],ptsApi=[];
     const maxM=Math.max(2000,Math.ceil(curVals[7]*2/500)*500);
     let beX=NaN,beY=NaN;
     for(let m=Math.max(50,Math.round(maxM/10));m<=maxM;m+=Math.round(maxM/10)){
       const tv=curVals.slice();tv[7]=m;
       const r=__haruRuntime.calc(tv,u);
       const sC=parseFirstCurrencyNumber(r[3]?.[1],true),aC=parseFirstCurrencyNumber(r[4]?.[1],true);
       if(Number.isFinite(sC)&&Number.isFinite(aC)){
         ptsSelf.push([m,sC]);ptsApi.push([m,aC]);
         if(Number.isNaN(beX)&&aC>=sC){beX=m;beY=sC;}
       }
     }
     drawSvgCurve(g,{
       title:IS_EN?'GPU Self-Hosting vs. Commercial API Break-Even Curve':'월간 토큰량별 GPU 셀프호스팅 vs 상용 API 손익분기 곡선',
       subtitle:Number.isFinite(beX)?(IS_EN?('Crosses ~'+u.n(beX)+'M tok/mo'):('역전 구간 약 '+u.n(beX)+'M tok/월')):'',
       series:[
         {name:IS_EN?'24/7 GPU Self-Host':'GPU 셀프호스팅(고정)',pts:ptsSelf,color:'#4f46e5',dashed:true},
         {name:IS_EN?'Commercial API':'상용 LLM API',pts:ptsApi,color:'#c2410c'}
       ],
       currentX:curVals[7],
       breakEven:Number.isFinite(beX)?{x:beX,y:beY,label:IS_EN?'Break-Even':'손익분기'}:null,
       fmtX:x=>u.n(x)+'M',
       fmtY:y=>'$'+u.n(y,0)
     });
   }else if(id===130){
     const ptsDef=[],ptsReg=[];
     const yrs=Math.max(2,Math.min(40,Math.round(curVals[2])));
     const step=Math.max(1,Math.ceil(yrs/10));
     for(let y=1;y<=yrs;y+=step){
       const tv=curVals.slice();tv[2]=y;
       const r=__haruRuntime.calc(tv,u);
       const wD=parseFirstCurrencyNumber(r[1]?.[1]),wR=parseFirstCurrencyNumber(r[2]?.[1]);
       if(Number.isFinite(wD)&&Number.isFinite(wR)){ptsDef.push([y,wD]);ptsReg.push([y,wR]);}
     }
     if(ptsDef.length&&ptsDef[ptsDef.length-1][0]!==yrs){
       const r=__haruRuntime.calc(curVals,u);
       const wD=parseFirstCurrencyNumber(r[1]?.[1]),wR=parseFirstCurrencyNumber(r[2]?.[1]);
       if(Number.isFinite(wD)&&Number.isFinite(wR)){ptsDef.push([yrs,wD]);ptsReg.push([yrs,wR]);}
     }
     drawSvgCurve(g,{
       title:IS_EN?'Year-by-Year After-Tax Compounding (ISA/Pension vs. 15.4%)':'연차별 세후 복리 자산 궤적 (ISA·연금 vs 일반 15.4%)',
       series:[
         {name:IS_EN?'ISA / Pension (Deferred)':'절세계좌(ISA·연금)',pts:ptsDef,color:'#15654e'},
         {name:IS_EN?'Regular Account (15.4%)':'일반계좌(15.4%)',pts:ptsReg,color:'#94a3b8',dashed:true}
       ],
       fmtX:x=>x+(IS_EN?'y':'년'),
       fmtY:y=>IS_EN?('₩'+Math.round(y/1e6)+'M'):(y>=1e8?(y/1e8).toFixed(1)+'억':Math.round(y/1e4)+'만')
     });
   }
 }

 function chart(){
   const g=$('#graphic');if(!g)return;g.replaceChildren();
   if(typeof config.chart==='function'){config.chart(draw,v,fields,u);renderFlagshipVisual(g);return;}
   if(id===1){
    const k=v(3),m=v(2),p=k*m,rate=(1-v(9)/100)/1200;
    draw([['예금',p*k*(v(4)+v(5))*rate],['적금',m*k*((k+1)*(v(6)+v(7))+(k-1)*v(8))/2*rate]],'우대 적용 시 세후 이자 · 대기 이자 포함')
   }else if(id===3) draw([6,12,24].map((m,i)=>[m+'개월',v(4)===2?v(0)*((1+v(i+1)/1200)**m-1):v(0)*m*v(i+1)/1200]),'기간별 세전 이자');
   else if(id===14)draw([['A',(v(1)+v(2))/v(0),'원/㎡',1],['B',(v(4)+v(5))/v(3),'원/㎡',1]],'두 항목의 면적당 비용');
   else if(id===15)draw([['A',v(2)+v(3)],['B',v(6)+v(7)]],'월세와 관리비 합계');
   else if(id===20)draw([['A',v(0)*v(2)*v(3)/1000,' kWh',2],['B',v(1)*v(2)*v(3)/1000,' kWh',2]],'한 달 전력 사용량');
   else if(id===26)draw([[fields[0].value||'첫 곳',v(1)*2,'분'],[fields[4].value||'둘째 곳',v(5)*2,'분']],'왕복 걷기');
   else if(id===36)draw([['교통',v(1)+v(2)],['식사',v(3)],['카페',v(4)],['입장료',2*v(6)],['예비비',v(5)]],'두 사람이 쓸 항목별 예산');
   else if(id===39)draw(['A','B','C'].map((a,i)=>[a,v(2*i),'대']),'표시된 자전거 수');
   else if(id===76)draw([['내 옷',v(0),'cm',1],['새 옷',v(1),'cm',1]],'총장');
   else if(id===79)draw([['A',v(0),'g',1],['B',v(4),'g',1]],'무게');
   else if(id===83)draw([['A',v(2),'분'],['B',v(4),'분']],'이동 시간');
   else if(id===88){
     const items=fields.slice(3).map(f=>{const [name,a,b]=f.value.split(',').map(x=>x.trim());return [name,(Number(a)*v(1)+Number(b)*v(2))*v(0)/1e6,' USD',4]});
     draw(items.sort((a,b)=>a[1]-b[1]),IS_EN?'Estimated monthly cost by model':'입력 단가별 월 예상 비용')
   }else if(id===92)draw([[IS_EN?'Generation':'생성',v(0)*v(1)*(v(2)*v(4)+v(3)*v(5))/1e6,' USD',4],[IS_EN?'Judge':'판정',v(0)*v(1)*(v(6)*v(8)+v(7)*v(9))/1e6,' USD',4]],IS_EN?'Cost across repeated runs':'반복 횟수를 반영한 비용');
   else if(id===97)draw([['A팀',v(0),'승'],['B팀',v(3),'승']],'현재 승수');
   renderFlagshipVisual(g);
 }
 function extras(ok,r){
   const box=$('#extra');if(!box)return;box.replaceChildren();if(!ok)return;
   const head=txt=>box.append(make('h3',txt)),row=(k,t)=>{const el=make('div','','extraRow');el.append(make('span',k),make('strong',t));box.append(el)};
   if(typeof config.extras==='function'){config.extras(head,row,v,fields,u,r);return;}
   const money=x=>u.n(x)+(IS_EN?' KRW':'원'),diff=x=>x===0?(IS_EN?'Exact match':'딱 맞아요'):money(Math.abs(x))+(x>0?(IS_EN?' left':' 남음'):(IS_EN?' short':' 부족'));
   const t=n=>+fields[n].value.slice(0,2)*60+Number(fields[n].value.slice(3));
   if(id===1){head('우대 조건을 못 채우면');row('예금 이자 감소',money(v(2)*v(3)**2*v(5)*(1-v(9)/100)/1200));row('적금 이자 감소',money(v(2)*v(3)*(v(3)+1)*v(7)*(1-v(9)/100)/2400))}
   if(id===3){head('만기까지 묶는 돈');row('세 상품 공통 원금',money(v(0)));row('이자 받는 방식',fields[4].options[v(4)].textContent)}
   if(id===12){head('같은 법인인지 구분하기');row('계좌별 합계',money(v(2)+v(3))+' / '+money(v(4)+v(5)));row('확인할 곳',v(1)===2?'계좌 개설 기관 두 곳':'각 통장의 개설 법인명')}
   if(id===14){head(v(6)?'비교 전 기준을 먼저 맞추세요':'같은 면적당 공용비와 개별 비용');row('A · 공용 / 개별',u.n(v(1)/v(0),1)+' / '+u.n(v(2)/v(0),1)+'원/㎡');row('B · 공용 / 개별',u.n(v(4)/v(3),1)+' / '+u.n(v(5)/v(3),1)+'원/㎡')}
   if(id===20){head('하루 한 시간씩 줄이면');row('한 달 A / B',u.n(Math.min(1,v(2))*v(3)*v(0)/1000,2)+' / '+u.n(Math.min(1,v(2))*v(3)*v(1)/1000,2)+' kWh 절약')}
   if(id===26){head('전화로 확인할 내용');row('계단이나 턱',v(8)===0||v(8)===1?'차에서 내려 탕까지 계단이 없나요?':'출입구에서 탕까지 몇 분쯤 걸리나요?');if(v(8)===0||v(8)===2)row('가족탕','갈 날짜에 미리 예약할 수 있나요?')}
   if(id===33){head('가족별로 따로 잔다면');let small=0,big=0,amount=0;for(let i=0;i<3;i++){let fit=v(i)<=v(3)&& (v(4)<=v(6)||v(i)>v(5));amount+=fit?v(4):v(6);if(fit)small++;else big++}row('세 객실 합계',money(amount));row('실제 재고 미확인','작은 방 '+small+'실 · 큰 방 '+big+'실')}
   if(id===36){const left=v(0)-v(1)-v(2)-v(3)-v(4)-v(5)-2*v(6);head('예비비를 빼고 비교하면');row('지금 계획',diff(left));row('카페 생략',diff(left+v(4)));row('무료 전시로 변경',diff(left+2*v(6)))}
   if(id===39){head('수량만으로 비교');row('여유분까지 충족한 후보',[0,2,4].filter(i=>v(i)>=v(6)+2).length+' / 3곳')}
   if(id===47){head(IS_EN?'Timeline (Korea Standard Time)':'한국 시간 · Korea time');row('Registration desk',u.time(t(1)+v(7)));row('Tour starts',u.time(t(4)+v(5)*1440));row('Back at airport',u.time(t(4)+v(5)*1440+v(6)));row('Next departure',u.time(t(2)+v(3)*1440))}
   if(id===68){head('관람 중간에 쉬는 예시');const half=Math.floor((v(2)-v(3))/2);row('첫 구간 마침',u.time(t(1)+half));row('이동과 휴식 후 재개',u.time(t(1)+half+v(3)))}
   if([76,77,81].includes(id)){head('옷을 펴 놓고 잰 길이');for(let i=0;i<(id===76?2:6);i+=2)row((id===76?['총장']:id===77?['어깨너비','가슴 단면','소매 길이']:['안쪽 기장','앞밑위','허리 단면'])[i/2],v(i)+' → '+v(i+1)+'cm')}
   if(id===88){head(IS_EN?'Monthly Token Volume':'한 달 사용량');row(IS_EN?'Input':'입력',u.n(v(0)*v(1))+(IS_EN?' tokens':' 토큰'));row(IS_EN?'Output':'출력',u.n(v(0)*v(2))+(IS_EN?' tokens':' 토큰'))}
   if(id===92){head(IS_EN?'Call Plan':'호출 계획');row(IS_EN?'Gen / Judge':'생성 / 판정',u.n(v(0)*v(1))+(IS_EN?' calls each':'회씩'));row(IS_EN?'Total Input':'전체 입력',u.n(v(0)*v(1)*(v(2)+v(6)))+(IS_EN?' tokens':' 토큰'));row(IS_EN?'Total Output':'전체 출력',u.n(v(0)*v(1)*(v(3)+v(7)))+(IS_EN?' tokens':' 토큰'))}
   if(id===95){head('일행 전체 왕복 비용');row('자차',money((v(1)*v(2)+v(3))*v(6)));row('버스',money(v(4)*v(0)*2));row('택시',money(v(5)*v(6)))}
   if(id===99){head(v(3)===1?'통제된 구간은 제외하세요':'아직 확인이 필요한 항목');const items=['탐방로 통제','예약 조건','교통편'].filter((t,i)=>v(i+3)===2);row('미확인 '+items.length+'건',items.join(' · ')||'출발 전 공지 다시 확인')}
 }

 /* Persistent Multi-Scenario Vault (up to 4 localStorage scenarios + A-vs-B URL + numeric delta badges) (P3) */
 const curSlugForStore=(location.pathname.split('/').pop()||'tool').replace(/\.html$/,'');
 const scenStorageKey='scenarios.'+(IS_EN?'en_':'ko_')+curSlugForStore;
 let savedScenarios=[];
 let activeScenIdx=-1;
 const persistNote=$('#comparison')?.parentElement?.querySelector('.muted');
 if(persistNote && !IS_EMBED)persistNote.textContent=I18N.scenPersistNote;

 const captureInputsObj=()=>{
   const obj={};
   fields.forEach((f,i)=>{obj[f.dataset.param||('f'+i)]=f.value;});
   return obj;
 };
 const saveScenList=()=>{
   if(IS_EMBED)return;
   try{save(scenStorageKey,JSON.stringify(savedScenarios.slice(0,4)));}catch{}
 };
 const renderScenarioChrome=()=>{
   const cmp=$('#comparison');
   if(!cmp)return;
   let tabRow=cmp.querySelector('.scen-tabs');
   let actRow=cmp.querySelector('.scen-actions');
   if(!savedScenarios.length){
     if(tabRow)tabRow.remove();
     if(actRow)actRow.remove();
     return;
   }
   if(!tabRow){tabRow=make('div','','scen-tabs');cmp.querySelector('.row')?.after(tabRow);}
   if(!actRow){actRow=make('div','','scen-actions');tabRow.after(actRow);}
   tabRow.replaceChildren(...savedScenarios.map((sc,idx)=>{
     const b=make('button','','scen-tab');b.type='button';
     b.setAttribute('aria-pressed',String(idx===activeScenIdx));
     b.append(make('span',sc.name));
     const del=make('span','×','st-del');
     del.title=IS_EN?'Remove scenario':'시나리오 삭제';
     del.onclick=e=>{
       e.stopPropagation();
       savedScenarios.splice(idx,1);
       if(!savedScenarios.length){
         activeScenIdx=-1;before=null;
         $('#frozen')?.replaceChildren();$('#compared')?.replaceChildren();
         cmp.hidden=true;if(snap)snap.textContent=I18N.compareBtn;
       }else{
         activeScenIdx=Math.min(activeScenIdx,savedScenarios.length-1);
         selectScenario(activeScenIdx);
       }
       saveScenList();render();
     };
     b.append(del);
     b.onclick=()=>{selectScenario(idx);render();};
     return b;
   }));
   actRow.replaceChildren();
   const activeSc=savedScenarios[activeScenIdx];
   if(activeSc&&activeSc.inputs){
     const loadBtn=make('button',I18N.scenLoad);loadBtn.type='button';
     loadBtn.onclick=()=>{
       fields.forEach((f,i)=>{
         const k=f.dataset.param||('f'+i);
         if(activeSc.inputs[k]!==undefined)applyFieldQueryValue(f,activeSc.inputs[k]);
       });
       syncSliders();form.dispatchEvent(new Event('input',{bubbles:true}));
       say(I18N.toastScenLoaded);
     };
     const vsBtn=make('button',I18N.scenVsLink);vsBtn.type='button';
     vsBtn.onclick=async()=>{
       const vsUrl=buildVsDeepLinkUrl(fields,activeSc.inputs);
       try{await navigator.clipboard.writeText(vsUrl);say(I18N.toastVsLink);emitHaruBeacon('copy_vs_link',{tool_id:id});}
       catch{prompt(I18N.scenVsLink,vsUrl);}
     };
     actRow.append(loadBtn,vsBtn);
   }
 };
 function selectScenario(idx){
   const sc=savedScenarios[idx];
   if(!sc)return;
   activeScenIdx=idx;
   before=sc.results;
   const list=$('#frozen');if(!list)return;list.replaceChildren();
   before.forEach(([a,b])=>{const p=make('div','');p.append(make('dt',a),make('dd',b));list.append(p)});
   if($('#comparison'))$('#comparison').hidden=false;
   if($('#freezeTitle'))$('#freezeTitle').textContent=sc.name+I18N.frozenSuffix;
   if(snap)snap.textContent=I18N.replaceSnap;
   renderScenarioChrome();
 }
 function snapshotCurrent(labelText,persist=true){
  if(!snap)return;
  const rowsNow=content();
  if(!rowsNow.length)return;
  const letters=['A','B','C','D'];
  const autoName=labelText||((IS_EN?'Scenario ':'안 ')+letters[savedScenarios.length%4]+(sample>0&&presets[sample-1]?(' · '+presets[sample-1][0].slice(0,14)):''));
  const entry={id:Date.now(),name:autoName,inputs:captureInputsObj(),results:rowsNow};
  if(savedScenarios.length>=4)savedScenarios.shift();
  savedScenarios.push(entry);
  selectScenario(savedScenarios.length-1);
  if(persist)saveScenList();
 }
 function renderDeltaComparison(result){
   const current=$('#compared');
   if(!current||!before||!snap)return;
   current.replaceChildren();
   for(const [a,b] of result){
     const prev=before.find(t=>t[0]===a);
     if(prev&&prev[1]!==b){
       const rowEl=make('div','','delta-row');
       const left=make('div','');
       left.append(make('strong',a),make('div',prev[1]+'  →  '+b,'muted'));
       rowEl.append(left);
       const pm=parsePrimaryMetric(prev[1]), cm=parsePrimaryMetric(b);
       if(pm&&cm&&pm.unit===cm.unit){
         const diff=cm.num-pm.num;
         const pct=pm.num!==0?(diff/Math.abs(pm.num)*100):0;
         const cls=diff>0?'up':diff<0?'down':'flat';
         const sign=diff>0?'▲ +':diff<0?'▼ ':'';
         const unitDisp=pm.unit==='%'?'%p':pm.unit;
         const diffFmt=(pm.unit==='$'||pm.unit==='₩')?(pm.unit+u.n(Math.abs(diff),Math.abs(diff)<100?2:0)):(u.n(diff,Math.abs(diff)<100?1:0)+unitDisp);
         const badgeTxt=(diff<0&&/^\$|₩/.test(pm.unit)?'▼ -':sign)+diffFmt+(pm.num!==0?(' ('+(diff>0?'+':'')+pct.toFixed(1)+'%)'):'');
         rowEl.append(make('span',badgeTxt,'delta-badge '+cls));
       }
       current.append(rowEl);
     }
   }
   if(!current.children.length)current.append(make('p',I18N.noDiff));
 }

 function render(){
  const result=content(),ok=!!result.length&&!/확인할 항목|입력 확인|조건 확인|다시 입력|입력 오류|사용 방식 확인|시간표 다시 보기|날짜 확인|일자 확인|일정 확인|길이 확인|열차 시각 확인|시간 조정|Check input|Invalid|Review/i.test(result[0][0]);
  extras(ok,result);
  if(snap)snap.disabled=!ok;
  for(const btn of [$('#copy'),$('#copyBrief'),$('#showcard'),$('#shareLink'),$('#copyMd'),$('#exportCsv'),$('#saveCardPng'),$('#copyEmbed')])if(btn)btn.disabled=!ok;
  demoButtons.forEach((b,i)=>b.setAttribute('aria-pressed',String(sample===i)));
  if(ok){
   const n=result[focus]?focus:0;
   Array.from(lines.children).forEach(c=>c.classList.remove('key'));
   if(lines.children[n])lines.children[n].classList.add('key');
   if(lookup)lookup.textContent=result[n][0];
   if(watch)watch.textContent=result[n][1];
   const briefBox=lookup?.closest('.brief');
   if(briefBox)briefBox.hidden=false;
   if(!daily||IS_EN)state.textContent=fromDeepLink?I18N.deepLinkState:sample<0?I18N.myCond:sample===0?I18N.initPreset:(presets[sample-1]?.[0]||'')+I18N.presetSuffix;
   chart();
   updateNextChain(true);
  }else{if(lookup)lookup.textContent=I18N.checkState;if(watch)watch.textContent=I18N.checkDetail;if($('#graphic'))$('#graphic').replaceChildren();updateNextChain(false);}
  renderDeltaComparison(result);
  if(embedCreditLink){
    const dUrl=buildDeepLinkUrl(fields);
    embedCreditLink.href=dUrl+(dUrl.includes('?')?'&compare=1#tool':'?compare=1#tool');
    postEmbedHeight();
  }
 }
 function choose(i){
   fromDeepLink=false;
   $('#reset').click();sample=i;
   if(i>0 && presets[i-1])for(const [k,val] of Object.entries(presets[i-1][1])){
    if(fields[k])fields[k].value=typeof val==='string'&&/^today([+-]\d+)?$/.test(val)?u.add(u.today,Number(val.slice(5)||0)):val;
   }
   syncSliders();form.oninput();render()
 }
 demoButtons.forEach((b,i)=>b.onclick=()=>choose(i));
 form.addEventListener('input',()=>{fromDeepLink=false;sample=-1;syncSliders();render()});
 if($('#reset'))$('#reset').addEventListener('click',()=>{fromDeepLink=false;sample=0;const banner=$('#deeplinkBanner');if(banner)banner.hidden=true;syncSliders();render()});
 form.addEventListener('submit',render);
 syncSliders();
 render();

 /* Restore saved browser-local scenarios if no incoming URL comparison override */
 if(!IS_EMBED && !location.search.includes('vs=')){
   try{
     const stored=JSON.parse(get(scenStorageKey,'[]'))||[];
     if(Array.isArray(stored)&&stored.length){
       savedScenarios=stored.filter(s=>s&&Array.isArray(s.results)&&s.results.length).slice(0,4);
       if(savedScenarios.length){selectScenario(savedScenarios.length-1);render();}
     }
   }catch{}
 }

 /* Hydrate URL Query Parameters (Agent Deep-Link Handoff + A vs B &vs= Comparison) */
 if(location.search.length>1){
   const sp=new URLSearchParams(location.search);
   const presetIdx=Number(sp.get('preset'));
   let hydratedCount=0;
   const vsRaw=sp.get('vs');
   if(vsRaw){
     const vsPairs=vsRaw.split(',').map(p=>p.split(':')).filter(a=>a.length===2);
     let vsHyd=0;
     vsPairs.forEach(([vk,vv])=>{
       const kDec=decodeURIComponent(vk),vDec=decodeURIComponent(vv);
       const tf=fields.find((f,i)=>(f.dataset.param||('f'+i))===kDec);
       if(tf&&applyFieldQueryValue(tf,vDec))vsHyd++;
     });
     if(vsHyd>0){
       syncSliders();form.oninput();render();
       snapshotCurrent(IS_EN?'Shared Scenario A':'공유 기준안 A',false);
     }
   }else if(sp.get('compare')==='1'){
     snapshotCurrent(I18N.initPreset,false);
   }
   if(Number.isInteger(presetIdx)&&presetIdx>=1&&presetIdx<=presets.length){
     choose(presetIdx);
     hydratedCount++;
   }
   fields.forEach((f,i)=>{
     const semKey=f.dataset.param;
     const raw=sp.get(semKey)??sp.get('f'+i)??sp.get('p'+i)??(f.id?sp.get(f.id):null);
     if(raw!==null){
       const prevVal=f.value;
       if(applyFieldQueryValue(f,raw))hydratedCount++;
       else f.value=prevVal;
     }
   });
   if(hydratedCount>0){
     sample=-1;
     fromDeepLink=true;
     syncSliders();
     form.oninput();
     render();
     let banner=$('#deeplinkBanner');
     if(!banner && $('#results')){
       banner=make('p',I18N.deeplinkBanner,'deeplink-note');
       banner.id='deeplinkBanner';
       $('#results').prepend(banner);
     }
     if(!location.hash){try{$('#tool')?.scrollIntoView({block:'start'});}catch{}}
     const hydratedKeys=fields.map((f,i)=>f.dataset.param||('f'+i)).filter((k,i)=>sp.has(k)||sp.has('f'+i)||sp.has('p'+i));
     const channel=detectAgentSource()?'web_ai_agent':(!document.referrer&&hydratedCount>=2?'dark_agent_deeplink':'shared_deeplink');
     trackEvent('deeplink_hydrated',{tool_id:id,lang:IS_EN?'en':'ko',param_count:hydratedCount,has_compare:sp.get('compare')==='1',traffic_channel:channel,param_keys:hydratedKeys.slice(0,6).join(',')});
     emitHaruBeacon('deeplink_hydrated',{tool_id:id,channel:channel,param_count:hydratedCount,param_keys:hydratedKeys.slice(0,6).join(',')});
   }
 }

 if(snap)snap.onclick=()=>{
  snapshotCurrent('',true);render();say(I18N.toastSnap)
 };
 if($('#unsnap'))$('#unsnap').onclick=()=>{savedScenarios=[];activeScenIdx=-1;before=null;saveScenList();$('#frozen').replaceChildren();$('#compared').replaceChildren();$('#comparison').hidden=true;renderScenarioChrome();snap.textContent=I18N.compareBtn;snap.focus()};

 /* Universal Binary-Search Reverse Goal-Seek Solver (P5) */
 const GOAL_SEEK_MAP={
   109:{fieldIdx:0,rowIdx:0,labelKo:'원하는 월 실수령액',labelEn:'Target monthly net pay',unitKo:'원',unitEn:'KRW',min:12000000,max:1000000000,round:10000,defTarget:5000000,dollar:false},
   125:{fieldIdx:0,rowIdx:0,labelKo:'감당 가능한 월 상환액',labelEn:'Target monthly payment',unitKo:'원',unitEn:'KRW',min:10000000,max:3000000000,round:100000,defTarget:2000000,dollar:false},
   130:{fieldIdx:0,rowIdx:0,labelKo:'목표 최종 세후 자산',labelEn:'Target final net wealth',unitKo:'원',unitEn:'KRW',min:0,max:3000000000,round:100000,defTarget:500000000,dollar:false},
   137:{fieldIdx:0,rowIdx:3,labelKo:'목표 연간 세후 소득',labelEn:'Target annual after-tax net',unitKo:'원',unitEn:'KRW',min:20000000,max:1500000000,round:100000,defTarget:120000000,dollar:false},
   126:{fieldIdx:0,rowIdx:1,labelKo:'목표 납부 증여세 이하',labelEn:'Target gift tax cap',unitKo:'원',unitEn:'KRW',min:10000000,max:3000000000,round:100000,defTarget:10000000,dollar:false},
   113:{fieldIdx:0,rowIdx:0,labelKo:'목표 취득세·부대비용',labelEn:'Target acquisition tax',unitKo:'원',unitEn:'KRW',min:100000000,max:5000000000,round:1000000,defTarget:20000000,dollar:false},
   88:{fieldIdx:0,rowIdx:0,labelKo:'월 최저 모델 예산 한도',labelEn:'Target lowest monthly bill',unitKo:'USD',unitEn:'USD',min:100,max:50000000,round:100,defTarget:100,dollar:true},
   101:{fieldIdx:0,rowIdx:0,labelKo:'목표 월 API 예산 한도',labelEn:'Target monthly API budget',unitKo:'USD',unitEn:'USD',min:100,max:50000000,round:100,defTarget:200,dollar:true},
   102:{fieldIdx:0,rowIdx:0,labelKo:'목표 월 에이전트 예산',labelEn:'Target monthly agent budget',unitKo:'USD',unitEn:'USD',min:100,max:10000000,round:100,defTarget:500,dollar:true},
   136:{fieldIdx:0,rowIdx:1,labelKo:'목표 월 MCP 스키마 비용',labelEn:'Target monthly MCP cost',unitKo:'USD',unitEn:'USD',min:100,max:10000000,round:100,defTarget:300,dollar:true},
   139:{fieldIdx:2,rowIdx:4,labelKo:'목표 월 원리금 상환액',labelEn:'Target monthly mortgage payment',unitKo:'원',unitEn:'KRW',min:150000000,max:4000000000,round:1000000,defTarget:2200000,dollar:false},
   140:{fieldIdx:1,rowIdx:0,labelKo:'목표 이직 후 월 실수령 증가액',labelEn:'Target monthly net raise',unitKo:'원',unitEn:'KRW',min:24000000,max:1000000000,round:100000,defTarget:1000000,dollar:false},
   142:{fieldIdx:0,rowIdx:0,labelKo:'최적화 후 목표 월 예산',labelEn:'Target optimized monthly budget',unitKo:'USD',unitEn:'USD',min:100,max:5000000,round:100,defTarget:500,dollar:true},
   143:{fieldIdx:0,rowIdx:1,labelKo:'목표 2027 월 실수령액',labelEn:'Target 2027 monthly net pay',unitKo:'원',unitEn:'KRW',min:24000000,max:500000000,round:100000,defTarget:4500000,dollar:false},
   144:{fieldIdx:0,rowIdx:0,labelKo:'목표 3년 만기 수령액',labelEn:'Target 3-yr maturity payout',unitKo:'원',unitEn:'KRW',min:50000,max:500000,round:10000,defTarget:20000000,dollar:false},
   145:{fieldIdx:0,rowIdx:1,labelKo:'목표 팀 월 AI 코딩 예산',labelEn:'Target team monthly AI coding budget',unitKo:'USD',unitEn:'USD',min:1,max:500,round:1,defTarget:2000,dollar:true},
   146:{fieldIdx:2,rowIdx:1,labelKo:'목표 부부 합산 결정세액',labelEn:'Target combined couple tax',unitKo:'원',unitEn:'KRW',min:0,max:100000000,round:100000,defTarget:6000000,dollar:false},
   147:{fieldIdx:1,rowIdx:4,labelKo:'목표 부업 세후 순수령액',labelEn:'Target side-hustle net keep',unitKo:'원',unitEn:'KRW',min:1000000,max:300000000,round:100000,defTarget:20000000,dollar:false},
   148:{fieldIdx:0,rowIdx:0,labelKo:'목표 월 멀티모달 OCR 예산',labelEn:'Target monthly OCR router budget',unitKo:'USD',unitEn:'USD',min:1000,max:10000000,round:1000,defTarget:500,dollar:true}
 };
 const gsCfg=config.goalSeek||GOAL_SEEK_MAP[id];
 if(gsCfg && __haruRuntime && typeof __haruRuntime.calc==='function' && fields[gsCfg.fieldIdx] && !$('#goalSeekBox')){
   const gsBox=document.createElement('details');
   gsBox.className='goal-seek-box';gsBox.id='goalSeekBox';
   const sum=document.createElement('summary');
   sum.append(make('span','🎯 '+I18N.gsTitle),make('small',IS_EN?gsCfg.labelEn:gsCfg.labelKo));
   const bd=make('div','','goal-seek-body');
   const rowDiv=make('div','','goal-seek-row');
   const ctrlSpan=make('span','','control');
   const gsInp=document.createElement('input');
   gsInp.type='number';gsInp.min='0';gsInp.step='any';gsInp.value=String(gsCfg.defTarget||'');
   gsInp.setAttribute('aria-label',IS_EN?gsCfg.labelEn:gsCfg.labelKo);
   ctrlSpan.append(gsInp,make('small',IS_EN?gsCfg.unitEn:gsCfg.unitKo));
   const gsRun=make('button',I18N.gsRun,'gs-run');gsRun.type='button';
   const gsHint=make('span','','haru-unit-hint');
   const gsMsg=make('div','','goal-seek-msg');
   const syncGsHint=()=>{gsHint.textContent=formatFieldReadout(gsInp.value,IS_EN?gsCfg.unitEn:gsCfg.unitKo,IS_EN);};
   gsInp.addEventListener('input',syncGsHint);syncGsHint();
   gsRun.onclick=()=>{
     const target=Number(gsInp.value);
     if(!Number.isFinite(target)||target<0)return;
     const baseVals=fields.map(f=>f.type==='time'?+f.value.slice(0,2)*60+Number(f.value.slice(3)):['number','select-one'].includes(f.type)?Number(f.value):f.value);
     const evalAt=x=>{
       const tv=baseVals.slice();tv[gsCfg.fieldIdx]=x;
       try{
         const res=__haruRuntime.calc(tv,u);
         if(!res||!res[gsCfg.rowIdx])return NaN;
         if(typeof gsCfg.extract==='function')return gsCfg.extract(res);
         return parseFirstCurrencyNumber(res[gsCfg.rowIdx][1],Boolean(gsCfg.dollar));
       }catch{return NaN;}
     };
     const fEl=fields[gsCfg.fieldIdx];
     const loBound=Math.max(gsCfg.min,fEl.min!==''?Number(fEl.min):gsCfg.min);
     const hiBound=Math.min(gsCfg.max,fEl.max!==''?Number(fEl.max):gsCfg.max);
     const samples=[];
     for(let i=0;i<=16;i++){
       const sx=loBound+(hiBound-loBound)*(i/16);
       const sy=evalAt(sx);
       if(Number.isFinite(sy))samples.push([sx,sy]);
     }
     if(samples.length<2){gsMsg.textContent=IS_EN?'Unable to solve within valid range.':'현재 조건 범위 내에서 역산할 수 없습니다.';return;}
     let lo=loBound,hi=hiBound;
     const asc=samples[samples.length-1][1]>=samples[0][1];
     for(let i=0;i<samples.length-1;i++){
       const y0=samples[i][1],y1=samples[i+1][1];
       if((asc&&y0<=target&&target<=y1)||(!asc&&y0>=target&&target>=y1)){lo=samples[i][0];hi=samples[i+1][0];break;}
     }
     for(let it=0;it<50;it++){
       const mid=(lo+hi)/2;
       const ym=evalAt(mid);
       if(!Number.isFinite(ym))break;
       if(asc){if(ym<target)lo=mid;else hi=mid;}
       else{if(ym>target)lo=mid;else hi=mid;}
     }
     const stepR=gsCfg.round||1;
     const solved=Math.max(loBound,Math.min(hiBound,Math.round(((lo+hi)/2)/stepR)*stepR));
     fEl.value=String(solved);
     syncSliders();
     form.dispatchEvent(new Event('input',{bubbles:true}));
     const solvedFmt=formatFieldReadout(solved,(fEl.parentElement?.querySelector('small')?.textContent||'').trim(),IS_EN)||u.n(solved);
     const fLbl=(fEl.closest('label')?.childNodes[0]?.textContent||'').trim();
     gsMsg.textContent=IS_EN
       ?('Solved '+fLbl+' ≈ '+u.n(solved)+' ('+solvedFmt+') — applied to calculator!')
       :('역산 완료: '+fLbl+' ≈ '+u.n(solved)+' ('+solvedFmt+') → 왼쪽 입력란에 즉시 반영했습니다.');
     say(gsMsg.textContent);
   };
   rowDiv.append(ctrlSpan,gsRun);
   bd.append(rowDiv,gsHint,gsMsg);
   gsBox.append(sum,bd);
   form.append(gsBox);
 }
 const checks=$$('#tasks input');
 function tally(){if(!$('#done')||!$('#meter')||!checks.length)return;const n=checks.filter(c=>c.checked).length;$('#done').textContent=n===checks.length?checks.length+' / '+checks.length+'  '+I18N.doneWord:n+' / '+checks.length;$('#meter').style.width=100*n/checks.length+'%'}
 if(checks.length){checks.forEach(x=>x.onchange=tally);if($('#startOver'))$('#startOver').onclick=()=>{checks.forEach(x=>x.checked=false);tally()};tally();}
 if($('#showcard')){
   const dlg=$('#displaycard');
   $('#showcard').onclick=()=>{
    const display=$('#cardInfo');display.replaceChildren();
    const r=content();let order=id===46?[0,1,2,3,4]:id===50?[4,5,0]:id===45?[4,0]:r.map((x,i)=>i);
    for (const i of order){if(!r[i])continue;const [a,b]=r[i];display.append(make('dt',a),make('dd',b))}
    dlg.showModal()
   };if($('#exitcard'))$('#exitcard').onclick=()=>dlg.close()
 }
 if($('#timer')){
   const time=$('#clock'),go=$('#go'),stop=$('#stop');let handle,finish,remaining=0;
   function show(sec){time.textContent=String(Math.floor(sec/60)).padStart(2,'0')+':'+String(sec%60).padStart(2,'0')}
   function rewind(){clearInterval(handle);handle=0;remaining=(id===57?Math.max(1,Math.min(30,v(1)||1)):id===54?5:1)*60;show(remaining);go.textContent=IS_EN?'Start':'시작'}
   function tick(){remaining=Math.max(0,Math.ceil((finish-Date.now())/1000));show(remaining);if(!remaining){clearInterval(handle);handle=0;go.textContent=IS_EN?'Restart':'다시 시작';say(IS_EN?'Time is up.':'정한 시간이 지났습니다.')}}
   go.onclick=()=>{if(handle){tick();clearInterval(handle);handle=0;go.textContent=remaining?(IS_EN?'Resume':'계속'):(IS_EN?'Restart':'다시 시작')}else{if(!remaining)rewind();finish=Date.now()+remaining*1000;handle=setInterval(tick,250);go.textContent=IS_EN?'Pause':'잠시 멈춤'}};
   stop.onclick=rewind;form.addEventListener('reset',()=>queueMicrotask(rewind));if(id===57&&fields[1])fields[1].addEventListener('input',rewind);rewind()
 }
 if($('#nextPractice'))$('#nextPractice').onclick=()=>{const f=fields[0];f.selectedIndex=(f.selectedIndex+1)%f.options.length;f.dispatchEvent(new Event('input',{bubbles:true}));f.focus()};
 if($('#sheet')){
   const options=$$('#inputs .field select');options.forEach(select=>{
      if(select.options.length>4)return;
      const box=make('div','','keypad'),row=select.closest('.field');row.after(box);box.setAttribute('role','group');box.setAttribute('aria-label',row.firstChild.textContent);row.classList.add('enhanced');
      for(const option of select.options){let b=make('button',option.textContent);b.type='button';b.onclick=()=>{select.value=option.value;select.dispatchEvent(new Event('input',{bubbles:true}))};box.append(b)}
      const sync=()=>Array.from(box.children).forEach((b,i)=>b.setAttribute('aria-pressed',String(i===select.selectedIndex)));sync();
      select.addEventListener('change',sync);select.addEventListener('input',sync);form.addEventListener('reset',()=>queueMicrotask(sync));
   });
 }
 window.addEventListener('pageshow',()=>{tally();if(id===57&&$('#clock')&&!$('#clock').textContent&&$('#stop'))$('#stop').click()});
 mountCommandPaletteAndHeader();
 initPwaSupport();
 registerWebMcpTool(id,fields,form,content);
 initMonetizationAndAnalytics(id);
}
