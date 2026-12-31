'use strict';
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const make=(type,txt,cls='')=>{let el=document.createElement(type);if(cls)el.className=cls;if(txt!==''&&txt!==null&&txt!==undefined)el.textContent=txt;return el};
let storageOK=true;
function get(k,d=''){try{return localStorage.getItem('haru.'+k)??d}catch{storageOK=false;return d}}
function save(k,v){try{localStorage.setItem('haru.'+k,v)}catch{storageOK=false}}
let alertTime;
function say(text){const el=$('#status');if(!el)return;el.textContent=text;el.hidden=false;clearTimeout(alertTime);alertTime=setTimeout(()=>{el.hidden=true},3200)}
function large(active){const b=$('#bigger');if(!b)return;document.documentElement.classList.toggle('large',active);b.setAttribute('aria-pressed',String(active));b.textContent=active?'보통 글씨':'큰 글씨'}
if($('#bigger')){large(get('large')==='1');$('#bigger').onclick=()=>{let active=!document.documentElement.classList.contains('large');large(active);save('large',active?'1':'0')};}
let stars=new Set(get('saved').split(',').filter(Boolean));
function starState(){for(const btn of $$('[data-star]')){const on=stars.has(btn.dataset.star);btn.setAttribute('aria-pressed',String(on));btn.setAttribute('title',on?'저장 취소':'도구 저장');let label=btn.querySelector('span');if(label)label.textContent=on?'저장됨':'도구 저장'}if($('#nstar'))$('#nstar').textContent=stars.size}
for(const b of $$('[data-star]'))b.onclick=()=>{const id=b.dataset.star,del=stars.has(id);del?stars.delete(id):stars.add(id);save('saved',[...stars].join(','));starState();say(storageOK?(del?'저장을 취소했습니다.':'이 브라우저에 도구를 저장했습니다.'):'이 화면에서만 기억합니다.');if($('#cards'))filter()};
starState();
window.addEventListener('pageshow',()=>{stars=new Set(get('saved').split(',').filter(Boolean));starState();if($('#cards'))filter()});
window.addEventListener('storage',()=>{stars=new Set(get('saved').split(',').filter(Boolean));starState();if($('#cards'))filter()});
function simplify(s){return s.toLowerCase().normalize('NFC').replace(/[^a-z가-힣0-9]/g,'')}
const AGE_LABELS={'age:3040':'30·40대 내집마련·청약·레버리지','age:20s':'20대 첫월급·전월세 독립·이직','age:4050':'40·50대 상급지 갈아타기·대환·절세','age:5060':'50·60대+ 은퇴·퇴직금·연금·건보료','age:ai':'AI·개발자 FinOps'};
let scope='all';
function matchesScope(a){
 if(scope==='all')return true;
 if(scope==='star')return stars.has(a.dataset.id);
 if(scope.startsWith('age:'))return (a.dataset.age||'').split(',').includes(scope.slice(4));
 return scope===a.dataset.cat;
}
function filter(){
 let keys=$('#finder').value.trim().split(/\s+/).filter(Boolean).map(simplify),nPrimary=0,nEveryday=0;
 const primaryCards=$$('#cards .card'),everydayCards=$$('#everydayCards .card');
 for(const a of primaryCards){let show=matchesScope(a)&&keys.every(k=>simplify(a.textContent+' '+a.dataset.words).includes(k));a.hidden=!show;if(show)nPrimary++}
 for(const a of everydayCards){let show=matchesScope(a)&&keys.every(k=>simplify(a.textContent+' '+a.dataset.words).includes(k));a.hidden=!show;if(show)nEveryday++}
 const drawer=$('#everydayDrawer'),drawerCnt=$('#everydayCount');
 if(drawer){
   if(drawerCnt)drawerCnt.textContent=nEveryday;
   if(nEveryday===0){drawer.hidden=true;}
   else{
     drawer.hidden=false;
     if(keys.length>0||scope==='star'||(!scope.startsWith('age:')&&scope!=='all'&&nPrimary===0))drawer.open=true;
     else if(keys.length===0&&scope==='all'&&drawer.dataset.userToggled!=='1')drawer.open=false;
   }
 }
 const totalShown=(keys.length>0||scope==='star'||(nPrimary===0&&nEveryday>0))?(nPrimary+nEveryday):nPrimary;
 $('#count').textContent=totalShown;$('#zero').hidden=!!(nPrimary+nEveryday);$('#clear').hidden=!$('#finder').value;$$('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',String(scope===b.dataset.filter)));if($('#category')&&Array.from($('#category').options).some(o=>o.value===scope))$('#category').value=scope;$('#subtitle').textContent=scope==='star'?'저장한 도구':scope==='all'?(drawer?'연령대별 핵심 의사결정 계산기':'모든 도구'):(AGE_LABELS[scope]||scope)
}
if($('#cards')){
 const drawerEl=$('#everydayDrawer');
 if(drawerEl){drawerEl.querySelector('summary')?.addEventListener('click',()=>{drawerEl.dataset.userToggled='1';});}
 const pick=k=>{scope=k;if(drawerEl&&k==='all')drawerEl.dataset.userToggled='0';filter()};
 for(const b of $$('[data-filter]'))b.onclick=()=>{pick(b.dataset.filter);if(b.dataset.filter==='star'||b.classList.contains('age-tab'))$('#topics').scrollIntoView({block:'start'})};
 $('#category').onchange=e=>pick(e.target.value);
 $('#finder').oninput=filter;$('#finder').onkeydown=e=>{if(e.key==='Enter'){$('#topics').scrollIntoView({block:'start'});$('#cards .card:not([hidden]) a')?.focus({preventScroll:true})}};
 $('#clear').onclick=()=>{$('#finder').value='';filter();$('#finder').focus()};
 $('#again').onclick=()=>{$('#finder').value='';pick('all');$('#finder').focus()};
 for(const e of $$('.try'))e.onclick=()=>{$('#finder').value=e.textContent;pick('all');$('#topics').scrollIntoView({block:'start'})};

 /* Support SearchAction query parameters (?q=... & ?cat=...) */
 const sp=new URLSearchParams(location.search);
 const qParam=sp.get('q')||sp.get('query');
 const catParam=sp.get('cat')||sp.get('topic');
 if(qParam){$('#finder').value=qParam;}
 if(catParam && Array.from($('#category').options).some(o=>o.value===catParam)){scope=catParam;}
 if(location.hash.startsWith('#topic-')&&$('#category').options[Number(location.hash.slice(7))+1]){pick($('#category').options[Number(location.hash.slice(7))+1].value);$('#topics').scrollIntoView()}
 else if(location.hash==='#saved'){pick('star');$('#topics').scrollIntoView()}
 else {filter();if(qParam||catParam)$('#topics').scrollIntoView({block:'start'});}

 /* Recently Used Calculators strip (localStorage only, zero PII) */
 const renderRecentStrip=()=>{
   const existing=$('#recentWrap');
   if(existing)existing.remove();
   const anchor=$('.trend-strip')?.closest('section');
   if(!anchor)return;
   let list=[];
   try{list=JSON.parse(get('recent_tools','[]'))||[];}catch{list=[];}
   if(!Array.isArray(list))return;
   list=list.filter(it=>it&&typeof it.slug==='string'&&typeof it.title==='string'&&/^[a-z0-9-]+$/i.test(it.slug));
   if(!list.length)return;
   const isEnDir=(document.documentElement.lang||'ko').toLowerCase().startsWith('en');
   const dirSlugs=new Set($$('#cards .card h3 a, #everydayCards .card h3 a').map(a=>(a.getAttribute('href')||'').replace(/\.html$/,'')));
   const wrapSec=make('section','','wrap recent-wrap');
   wrapSec.id='recentWrap';
   wrapSec.setAttribute('aria-label',isEnDir?'Recently used calculators':'최근 사용한 계산기');
   const strip=make('div','','recent-strip');
   strip.append(make('span',isEnDir?'Recent':'최근 사용','rc-badge'));
   list.slice(0,6).forEach(it=>{
     const a=make('a',it.title);
     a.href=dirSlugs.has(it.slug)?(it.slug+'.html'):(isEnDir?('../'+it.slug+'.html'):(it.slug+'.html'));
     strip.append(a);
   });
   const clr=make('button',isEnDir?'Clear':'지우기','rc-clear');
   clr.type='button';
   clr.onclick=()=>{save('recent_tools','[]');wrapSec.remove();};
   strip.append(clr);
   wrapSec.append(strip);
   anchor.after(wrapSec);
 };
 renderRecentStrip();
 window.addEventListener('pageshow',renderRecentStrip);

 /* Monthly Seasonal Tool Rotation onto .trend-strip (Korean & English Directories) */
 (function mountSeasonalStrip(){
   const isEnDir=(document.documentElement.lang||'ko').toLowerCase().startsWith('en');
   const strip=$('.trend-strip');
   if(!strip||strip.dataset.seasonalMounted==='1')return;
   strip.dataset.seasonalMounted='1';
   const m=new Date(Date.now()+32400000).getUTCMonth()+1;
   const SEASONAL_KO={
     1:[['dual-income-tax-optimizer','맞벌이 연말정산 몰아주기'],['njob-side-hustle-nhis-tax','직장인 N잡·건보료 2천만'],['year-end-tax-refund','연말정산 카드 25%']],
     2:[['dual-income-tax-optimizer','맞벌이 연말정산 몰아주기'],['year-end-tax-refund','연말정산 2월 환급'],['seoul-home-fee','봄 이사 복비 상한']],
     3:[['seoul-class-commute','통학·통근 시간'],['seokchon-loop','석촌호수 산책'],['exam-dates','자격시험 일정표']],
     4:[['easter-dates','부활절·봄 일정'],['palace-arrival','고궁 관람 도착'],['weekend-ballpark','야구장 주말 예산']],
     5:[['freelance-tax-reserve','3.3% 5월 종소세'],['sole-vs-corp-tax','개인 vs 1인 법인'],['child-museum-sessions','어린이박물관 회차']],
     6:[['cooling-load','에어컨 냉방 전기료'],['energy-bill-plan','누진세 전기요금'],['banpo-fountain-wait','반포 분수 대기']],
     7:[['airport-fares','인천공항 버스·주차'],['korea-esim-exchange','환전·eSIM 절약'],['haeundae-capsule-fare','해운대 캡슐열차']],
     8:[['cooling-load','에어컨 냉방 전기료'],['forest-room-split','휴양림 객실 분담'],['jagalchi-bill-split','자갈치시장 정산']],
     9:[['gift-tax-marriage','추석·혼인 증여세'],['rail-day','명절 기차 이동'],['seorak-turnaround','설악산 단풍 회차']],
     10:[['seorak-turnaround','설악산 단풍 회차'],['festival-stages','가을 축제 동선'],['pension-irp-tax','연금·IRP 세액공제']],
     11:[['korea-customs-duty','블프 직구 관부가세'],['pension-irp-tax','연말 IRP 900만 절세'],['coat-length','겨울 코트 기장']],
     12:[['paycheck-2027-impact','2027 월급·세금 변화'],['youth-future-savings','2027 청년미래적금'],['korea-customs-duty','연말 직구 관부가세']]
   };
   const SEASONAL_EN={
     1:[['dual-income-tax-optimizer','Dual-Income Tax Split'],['njob-side-hustle-nhis-tax','Side-Hustle Extra NHIS'],['year-end-tax-refund','Year-End Tax 25%']],
     2:[['dual-income-tax-optimizer','Dual-Income Tax Split'],['jeonse-vs-wolse','Jeonse vs. Wolse'],['korea-f27-visa-points','F-2-7 Visa Points']],
     3:[['palace-arrival','Seoul Palace Hours'],['korea-transit-pass','Seoul Climate Card'],['salary-net-pay','Korea Net Salary']],
     4:[['palace-arrival','Spring Palace Timing'],['korea-esim-exchange','Korea FX & eSIM'],['korea-tax-refund','Korea VAT Refund']],
     5:[['sole-vs-corp-tax','May Global Tax · Corp'],['expat-flat-tax-breakeven','19% Flat Tax B/E'],['korea-esim-exchange','Korea FX & eSIM']],
     6:[['korea-esim-exchange','Summer FX & eSIM'],['haeundae-capsule-fare','Busan Sky Capsule'],['jagalchi-bill-split','Jagalchi Bill Split']],
     7:[['haeundae-capsule-fare','Busan Sky Capsule'],['incheon-transit-window','ICN Layover Tour'],['korea-tax-refund','Korea VAT Refund']],
     8:[['jagalchi-bill-split','Jagalchi Bill Split'],['airport-fares','ICN Bus vs. Taxi'],['korea-esim-exchange','Korea FX & eSIM']],
     9:[['gift-tax-marriage','Gift Tax ₩300M'],['korea-transit-pass','Autumn Climate Card'],['gwangjang-order-card','Gwangjang Order Card']],
     10:[['pension-irp-tax','IRP 16.5% Credit'],['korea-tax-refund','Korea VAT Refund'],['palace-arrival','Autumn Palace Hours']],
     11:[['korea-customs-duty','Black Friday Duty $200'],['return-cost','Overseas Return Loss'],['pension-irp-tax','Year-End IRP Credit']],
     12:[['paycheck-2027-impact','2027 Korea Pay Impact'],['coding-agent-team-cost','AI Coding Team ROI'],['korea-customs-duty','Korea Customs $150/$200']]
   };
   const dirSlugs=new Set($$('#cards .card h3 a, #everydayCards .card h3 a').map(a=>(a.getAttribute('href')||'').replace(/\.html.*$/,'')));
   const existing=new Set(Array.from(strip.querySelectorAll('a')).map(a=>(a.getAttribute('href')||'').replace(/\.html.*$/,'')));
   const srcMap=isEnDir?SEASONAL_EN:SEASONAL_KO;
   const picks=(srcMap[m]||[]).filter(([slug])=>!existing.has(slug)&&(!dirSlugs.size||dirSlugs.has(slug))).slice(0,3);
   if(!picks.length)return;
   const monEn=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][m-1];
   strip.append(make('span',isEnDir?(monEn+' Picks'):(m+'월 시즌'),'tr-season'));
   picks.forEach(([slug,label])=>{
     const a=make('a',label,'seasonal-pick');
     a.href=slug+'.html';
     strip.append(a);
   });
 })();
}

/* Analytics, AI Agent Referrer Attribution, Beacon Telemetry & Directory AdSense Loader */
(function initDirectoryMonetization(){
 const cfg=window.HARU_SITE||{};
 const isEn=(document.documentElement.lang||'ko').toLowerCase().startsWith('en');
 const AI_AGENTS=[['chatgpt',/chatgpt\.com|openai\.com/i],['perplexity',/perplexity\.ai/i],['claude',/claude\.ai|anthropic\.com/i],['gemini',/gemini\.google\.com/i],['copilot',/copilot\.microsoft\.com|bing\.com\/chat/i],['grok',/grok\.com|x\.ai/i],['deepseek',/deepseek\.com/i],['genspark',/genspark\.ai/i],['felo',/felo\.ai/i],['wrtn',/wrtn\.ai/i],['liner',/getliner\.com|liner\.com/i],['phind',/phind\.com/i],['you',/you\.com/i],['kagi',/kagi\.com/i]];
 const SEARCH_ENGINES=[['google',/google\./i],['bing',/bing\.com/i],['naver',/naver\.com/i],['brave',/search\.brave\.com/i],['duckduckgo',/duckduckgo\.com/i]];
 const COMMUNITIES=[['github',/github\.com/i],['reddit',/reddit\.com/i],['hackernews',/news\.ycombinator\.com/i],['velog',/velog\.io/i],['tistory',/tistory\.com/i],['brunch',/brunch\.co\.kr/i]];
 const BOT_UA=[['openai','OAI-SearchBot',/OAI-SearchBot/i],['openai','ChatGPT-User',/ChatGPT-User/i],['openai','GPTBot',/GPTBot/i],['perplexity','PerplexityBot',/PerplexityBot|Perplexity-User/i],['anthropic','ClaudeBot',/Claude-SearchBot|Claude-User|ClaudeBot|anthropic-ai/i],['google','Google-Extended',/Google-Extended|GoogleOther|Google-InspectionTool|Google-Read-Aloud|Storebot-Google|FeedFetcher-Google|APIs-Google|Google-Safety/i],['google','Google-Lighthouse',/Chrome-Lighthouse|PageSpeed|Google-PageRenderer|PTST\//i],['google','Mediapartners-AdSense',/Mediapartners-Google|AdsBot-Google/i],['google','Googlebot',/Googlebot/i],['microsoft','Bingbot',/bingbot|adidxbot|BingPreview/i],['naver','Naver-Yeti',/Yeti|NaverBot/i],['apple','Applebot',/Applebot/i],['ai_search','AI-Crawler',/ExaBot|Tavily|Firecrawl|Jina|CCBot|YouBot|Phind|DuckAssistBot|Bytespider|Amazonbot|meta-externalagent|FacebookBot|AhrefsBot|SemrushBot|MJ12bot|DotBot|PetalBot|DataForSeoBot|Barkrowler|Archive\.org|ia_archiver/i],['feed','Feed-Fetcher',/Feedly|Inoreader|NewsBlur|urlscan|Prerender|Rendertron/i]];
 const sp=new URLSearchParams(location.search);
 const utmSource=(sp.get('utm_source')||'').trim();
 const utmMedium=(sp.get('utm_medium')||'').trim();
 const src=(utmSource||sp.get('ref')||sp.get('source')||document.referrer||'').trim();
 const ua=navigator.userAgent||'';
 let botMatch=null;for(const [bf,bn,rx] of BOT_UA){if(rx.test(ua)){botMatch={family:bf,name:bn};break;}}
 const detectHeadless=()=>{
   try{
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
 };
 const isRapidSweep=()=>{
   try{
     const now=Date.now();
     const raw=JSON.parse(sessionStorage.getItem('haru.ext_sweep')||'[]');
     const recent=raw.filter(t=>now-t<30000);
     recent.push(now);
     sessionStorage.setItem('haru.ext_sweep',JSON.stringify(recent.slice(-12)));
     return recent.length>=5;
   }catch{return false;}
 };
 let isWebdriver=Boolean(botMatch)||detectHeadless();
 let agent='',channel='direct',sourceName='direct';
 for(const [n,rx] of AI_AGENTS){if(rx.test(src)){agent=n;channel='web_ai_agent';sourceName=n;break;}}
 if(botMatch){channel='wrs_crawler';sourceName=botMatch.name;}
 else if(isWebdriver){channel='browser_agent';sourceName=agent||'headless_browser';}
 else if(/^haru_feed$/i.test(utmSource)||/^feed$/i.test(utmMedium)){channel='syndication_feed';sourceName='atom_json_feed';}
 else if(!agent){
   let sameHost=false;
   if(document.referrer){try{sameHost=(new URL(document.referrer).hostname===location.hostname);}catch{}}
   if(sameHost){channel='internal_nav';sourceName='haru_internal';}
   else{
     for(const [n,rx] of SEARCH_ENGINES){if(rx.test(src)){channel='search_engine';sourceName=n;break;}}
     if(channel==='direct'){for(const [n,rx] of COMMUNITIES){if(rx.test(src)){channel='community';sourceName=n;break;}}}
     if(channel==='direct' && !document.referrer && [...sp.keys()].filter(k=>!/^(utm_|ref$|source$|fbclid$|gclid$)/i.test(k)).length>=1){
       if(isRapidSweep()){channel='browser_agent';sourceName='automated_scanner';isWebdriver=true;}
       else{channel='dark_agent_deeplink';sourceName='dark_app_or_cli';}
     }
     if(channel==='direct' && src){channel='referral';sourceName=src.replace(/^https?:\/\//,'').split('/')[0].slice(0,40);}
   }
 }
 const rawName=(location.pathname.split('/').pop()||'index').replace(/\.html$/,'')||'index';
 const surface=rawName==='widgets'?'widgets_hub':(rawName.startsWith('hub-')?'hub':(rawName.startsWith('table-')?'lookup_table':(isEn?'en_directory':(rawName==='about'?'about':'ko_directory'))));
 const slugVal=isEn&&rawName==='index'?'en/index':(isEn?'en/'+rawName:rawName);
 const isLocal=location.protocol==='file:'||/^(localhost|127\.0\.0\.1)$/i.test(location.hostname);
 const sendDirBeacon=(evType,pKeysOverride)=>{
   const pKeys=pKeysOverride!==undefined?pKeysOverride:[...sp.keys()].slice(0,6).join(',');
   const payload={
     ts:new Date().toISOString(),event_type:botMatch?'bot_crawl':evType,slug:slugVal,
     surface,lang:isEn?'en':'ko',channel,source_name:sourceName,bot_family:botMatch?botMatch.family:'',tool_id:0,
     has_compare:0,param_count:[...sp.keys()].length,param_keys:pKeys,is_webdriver:isWebdriver?1:0
   };
   try{
     const prev=JSON.parse(localStorage.getItem('haru.telemetry_log')||'[]');
     prev.unshift(payload);if(prev.length>60)prev.length=60;
     localStorage.setItem('haru.telemetry_log',JSON.stringify(prev));
   }catch{}
   let endpoint=(cfg.statsEndpoint||'').trim();
   if(!endpoint){try{endpoint=(localStorage.getItem('haru.stats_endpoint')||'').trim();}catch{}}
   if(endpoint && /^https?:\/\//i.test(endpoint)){
     const url=endpoint.replace(/\/$/,'')+'/api/stats/collect',body=JSON.stringify(payload);
     setTimeout(()=>{try{if(navigator.sendBeacon)navigator.sendBeacon(url,new Blob([body],{type:'text/plain;charset=UTF-8'}));else fetch(url,{method:'POST',body,headers:{'Content-Type':'text/plain;charset=UTF-8'},keepalive:true,mode:'cors'}).catch(()=>{});}catch{}},0);
   }
   if(!isLocal){
     const ns=(cfg.counterNamespace||'').trim();
     if(ns){
       const dayKey=payload.ts.slice(0,10);
       setTimeout(()=>{
         const safeNs=ns.replace(/[^a-zA-Z0-9_-]/g,'');
         const keys=[];
         if(evType==='pageview'){
           if(botMatch){keys.push('bot_total','bot_'+sourceName,'surf_'+surface,'d_bot_'+dayKey);}
           else if(isWebdriver){keys.push('headless_total','bot_total','surf_'+surface,'d_bot_'+dayKey);}
           else{
             keys.push('pv_total','surf_'+surface,'d_pv_'+dayKey);
             if(channel!=='internal_nav')keys.push('ext_total','src_'+sourceName);
             if(isEn)keys.push('en_total');
             if(['web_ai_agent','dark_agent_deeplink'].includes(channel))keys.push('ai_total','d_ai_'+dayKey);
             if(channel==='dark_agent_deeplink')keys.push('dark_total');
           }
         }else if(evType==='ad_filled'){
           keys.push('ad_filled_total');
           if(['web_ai_agent','dark_agent_deeplink'].includes(channel))keys.push('ai_ad_filled_total');
         }else if(evType==='ad_viewable'){
           keys.push('ad_viewable_total');
           if(['web_ai_agent','dark_agent_deeplink'].includes(channel))keys.push('ai_ad_viewable_total');
         }
         for(const k of keys){
           const sk=String(k).replace(/[^a-zA-Z0-9_-]/g,'_').slice(0,60);
           try{fetch('https://abacus.jasoncameron.dev/hit/'+safeNs+'/'+sk,{method:'GET',keepalive:true,mode:'cors'}).catch(()=>{});}catch{}
         }
       },0);
     }
   }
 };
 if(rawName!=='stats')sendDirBeacon('pageview');
 if(cfg.gaMeasurementId && !window.__haruGaLoaded){
   window.__haruGaLoaded=true;
   const s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtag/js?id='+encodeURIComponent(cfg.gaMeasurementId);document.head.appendChild(s);
   window.dataLayer=window.dataLayer||[];window.gtag=function(){window.dataLayer.push(arguments)};
   window.gtag('js',new Date());window.gtag('config',cfg.gaMeasurementId,{anonymize_ip:true});
   if(agent)window.gtag('event','ai_agent_referral',{agent_source:agent,page:surface});
 }
 const isHub=rawName.startsWith('hub-')||rawName.startsWith('table-');
 const isSpecial=rawName==='stats'||rawName==='advertise'||rawName==='about'||rawName==='widgets';
 const isAdSenseCrawler=/Mediapartners-Google|AdsBot-Google/i.test(ua);
 const allowAdSense=(!botMatch && !isWebdriver) || isAdSenseCrawler;
 let mountedBottomDirAd=false;

 if(cfg.adsenseClient && /^ca-pub-\d{10,20}$/.test(cfg.adsenseClient) && !isSpecial && allowAdSense){
   const slots=cfg.adsenseSlots||{};
   const formats=cfg.adsenseFormats||{};
   const hasDirSlot=Boolean(slots.directoryMid||slots.hubMid||slots.hubPreFaq);
   if((cfg.adsenseAutoAds!==false || hasDirSlot) && !window.__haruAdScript && !document.querySelector('script[src*="adsbygoogle.js"]')){
     window.__haruAdScript=true;
     const ad=document.createElement('script');ad.async=true;ad.crossOrigin='anonymous';ad.src='https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client='+cfg.adsenseClient;document.head.appendChild(ad);
   }
   const watchDirViewable=(wrap,slotName)=>{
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
               sendDirBeacon('ad_viewable',slotName);
             }
             io.disconnect();
           },1000);
         }
       }else if(timer){clearTimeout(timer);timer=null;}
     },{threshold:0.5});
     io.observe(wrap);
   };
   const mountDirSlot=(slotId,target,where,extraCls='',opts={})=>{
     if(!slotId||!target)return false;
     const lazy=Boolean(opts.lazy);
     const slotName=opts.name||'dir_slot';
     const fmt=(opts.format||'auto').toLowerCase();
     const wrap=make('aside','',('ad-dir '+extraCls).trim());wrap.setAttribute('aria-label',isEn?'Advertisement':'광고');
     const cap=make('span',isEn?'ADVERTISEMENT':'ADVERTISEMENT · 광고','ad-dir-label');
     const ins=document.createElement('ins');ins.className='adsbygoogle';ins.style.display='block';
     ins.dataset.adClient=cfg.adsenseClient;ins.dataset.adSlot=String(slotId);
     if(fmt==='in-article'){
       ins.dataset.adLayout='in-article';ins.dataset.adFormat='fluid';ins.style.textAlign='center';
     }else if(fmt==='autorelaxed'){
       ins.dataset.adFormat='autorelaxed';
     }else{
       ins.dataset.adFormat=fmt||'auto';ins.dataset.fullWidthResponsive='true';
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
             sendDirBeacon('ad_filled',slotName);
           }
           watchDirViewable(wrap,slotName);
         }
       };
       new MutationObserver(syncSt).observe(ins,{attributes:true,attributeFilter:['data-ad-status']});
     }
     if(where==='before')target.before(wrap); else target.after(wrap);
     const pushWhenReady=()=>{
       if(ins.dataset.haruPushed==='1')return;
       const doPush=()=>{
         if(ins.dataset.haruPushed==='1')return;
         if(wrap.getBoundingClientRect().width<120)return false;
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
   if(isHub){
     mountDirSlot(slots.hubMid||slots.directoryMid,$('#matrix'),'before','',{lazy:false,name:'hubMid',format:formats.hubMid||formats.directoryMid});
     if(mountDirSlot(slots.hubPreFaq||slots.directoryMid,$('#faq'),'before','',{lazy:true,name:'hubPreFaq',format:formats.hubPreFaq||formats.directoryMid}))mountedBottomDirAd=true;
   }else if($('#topics')){
     mountDirSlot(slots.directoryMid,$('#topics'),'before','wrap',{lazy:false,name:'directoryMid',format:formats.directoryMid});
     if(mountDirSlot(slots.directoryMid,$('footer'),'before','wrap',{lazy:true,name:'directoryBottom',format:formats.directoryMid}))mountedBottomDirAd=true;
   }
 }

 if(cfg.ethicalAdsPublisher && (isEn || rawName==='hub-ai-finops' || rawName==='table-llm-pricing' || rawName==='hub-korea-travel') && !isSpecial){
   if(!window.__haruEaScript){
     window.__haruEaScript=true;
     const ea=document.createElement('script');ea.async=true;ea.src='https://media.ethicalads.io/media/client/ethicalads.min.js';document.head.appendChild(ea);
   }
   const eaTarget=isHub?($('#faq')||$('footer')):$('footer');
   if(eaTarget){
     const eaWrap=make('aside','',isHub?'ad-dir compact':'wrap ad-dir compact');
     const eaDiv=document.createElement('div');eaDiv.className='flat';eaDiv.dataset.eaPublisher=String(cfg.ethicalAdsPublisher);eaDiv.dataset.eaType='text';
     eaWrap.append(eaDiv);eaTarget.before(eaWrap);mountedBottomDirAd=true;
   }
 }

 if(!isSpecial){
   const spTarget=isHub?($('#faq')||$('.hub-foot-note')||$('footer')):$('footer');
   const catKey=(rawName==='hub-ai-finops'||rawName==='table-llm-pricing')?'ai-finops':((rawName==='hub-finance-tax'||rawName==='hub-korea-tax-finance'||rawName==='table-salary-net-pay'||rawName==='table-sole-vs-corp'||rawName==='table-gift-tax'||rawName==='table-deposit-interest'||rawName==='table-expat-tax-visa'||rawName==='table-year-end-tax-2027'||rawName==='table-irp-retirement-annuity')?'finance-tax':((rawName==='hub-housing-living'||rawName==='table-home-acquisition-tax')?'housing-loan':((rawName==='hub-korea-travel'||rawName==='table-korea-travel-vat-pass')?'korea-travel':'directory')));
   const pMap=cfg.partnerCampaigns||{};
   const camp=pMap[catKey]||pMap.default;
   const campUrl=camp?(isEn?(camp.urlEn||camp.url):camp.url):'';
   if(spTarget && (campUrl || (!mountedBottomDirAd && cfg.sponsorFallback!==false))){
     const box=make('aside','',isHub?'sponsor-dir':'wrap sponsor-dir');
     box.setAttribute('aria-label',campUrl?(isEn?'Partner recommendation':'파트너 제휴 안내'):(isEn?'Sponsorship information':'스폰서 제휴 안내'));
     const left=make('div','');
     const btn=make('a','','sp-btn');
     if(campUrl){
       left.append(
         make('span',isEn?(camp.tagEn||camp.tag||'FEATURED PARTNER · SPONSORED'):(camp.tag||'공식 파트너 · 제휴 안내'),'sp-tag'),
         make('strong',isEn?(camp.titleEn||camp.title):camp.title),
         make('span',isEn?(camp.subEn||camp.sub||''):(camp.sub||''))
       );
       btn.textContent=isEn?(camp.ctaEn||camp.cta||'Learn more →'):(camp.cta||'자세히 보기 →');
       btn.href=campUrl;btn.target='_blank';btn.rel='sponsored noopener noreferrer';
     }else{
       left.append(
         make('span',isEn?'DIRECT CATEGORY SPONSORSHIP · MEDIA KIT':'카테고리 스폰서 배너 · 실시간 미디어킷','sp-tag'),
         make('strong',isEn?'Reach high-intent users & AI-referred sessions across 213 interactive calculators, 7 playbooks & 20 master tables':'213개 인터랙티브 계산기 · 7대 플레이북 · 20종 마스터 조회표의 고관여 사용자에게 도달하세요'),
         make('span',isEn?'Zero-cookie contextual sponsorship · Live verified traffic & AI agent telemetry':'쿠키 무사용 문맥 광고 · 실시간 검증된 에이전트·방문자 DB 지표를 투명하게 공개합니다')
       );
       btn.textContent=isEn?'Advertise · Live Media Kit →':'광고·스폰서 미디어킷 →';
       btn.href=(isEn?'../advertise.html?lang=en&cat=':'advertise.html?cat=')+catKey;
     }
     btn.onclick=()=>{
       const ns=(cfg.counterNamespace||'').trim();
       if(ns && location.protocol!=='file:' && !/^(localhost|127\.0\.0\.1)$/i.test(location.hostname)){
         const safeNs=ns.replace(/[^a-zA-Z0-9_-]/g,'');
         const k=campUrl?'partner_click_total':'sponsor_click_total';
         try{fetch('https://abacus.jasoncameron.dev/hit/'+safeNs+'/'+k,{method:'GET',keepalive:true,mode:'cors'}).catch(()=>{});}catch{}
       }
     };
     box.append(left,btn);
     spTarget.before(box);
   }
 }
})();

/* v2.1.0 Global Command Palette (Ctrl+K / ⌘K) & Offline PWA Support across Directories, Playbooks & Lookup Tables */
(function initDirectoryPaletteAndPwa(){
 const isEn=(document.documentElement.lang||'ko').toLowerCase().startsWith('en');
 const isSubEn=/\/en\//i.test(location.pathname);
 const relPrefix=isSubEn?'../':'';
 let deferredPwa=null,cmdCatalog=null,dlg=null,inp=null,body=null,activeIdx=0,flatLinks=[];

 const canSw=location.protocol==='https:'||/^(localhost|127\.0\.0\.1)$/i.test(location.hostname);
 if(canSw && 'serviceWorker' in navigator){
   window.addEventListener('load',()=>{navigator.serviceWorker.register(relPrefix+'sw.js').catch(()=>{});},{once:true});
 }
 const navTools=$('header nav.tools');
 let headerPwaBtn=null;
 if(navTools && !$('#cmdOpen')){
   const cmdBtn=make('button','','cmd-pill');
   cmdBtn.type='button';cmdBtn.id='cmdOpen';
   cmdBtn.setAttribute('aria-label',isEn?'Search all tools (Ctrl+K)':'전체 도구 검색 (Ctrl+K)');
   cmdBtn.innerHTML='<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><span>'+(isEn?'Search':'검색')+'</span><kbd>⌘K</kbd>';
   cmdBtn.onclick=()=>openPalette();
   headerPwaBtn=make('button','','pwa-install-btn');
   headerPwaBtn.id='dirPwaBtn';headerPwaBtn.type='button';headerPwaBtn.hidden=true;
   headerPwaBtn.innerHTML='📲 <span>'+(isEn?'Install App':'앱 설치')+'</span>';
   headerPwaBtn.onclick=async()=>{
     if(!deferredPwa)return;
     deferredPwa.prompt();
     try{await deferredPwa.userChoice;}catch{}
     deferredPwa=null;headerPwaBtn.hidden=true;
     const cb=$('#cmdPwaBtn');if(cb)cb.hidden=true;
   };
   navTools.prepend(cmdBtn,headerPwaBtn);
 }
 window.addEventListener('beforeinstallprompt',e=>{
   e.preventDefault();deferredPwa=e;
   if(headerPwaBtn)headerPwaBtn.hidden=false;
   const cb=$('#cmdPwaBtn');if(cb)cb.hidden=false;
 });

 const resolveHref=(slug,isEnItem)=>{
   const clean=String(slug||'').replace(/^en\//,'');
   if(isSubEn)return isEnItem?(clean+'.html'):('../'+clean+'.html');
   return isEnItem?('en/'+clean+'.html'):(clean+'.html');
 };
 const loadCatalog=async()=>{
   if(cmdCatalog)return cmdCatalog;
   try{
     const cached=sessionStorage.getItem('haru.cmd_idx_v23');
     if(cached){cmdCatalog=JSON.parse(cached);return cmdCatalog;}
   }catch{}
   try{
     const res=await fetch(relPrefix+'api/v1/index.json');
     if(res.ok){
       cmdCatalog=await res.json();
       try{sessionStorage.setItem('haru.cmd_idx_v23',JSON.stringify(cmdCatalog));}catch{}
       return cmdCatalog;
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
   body.replaceChildren();flatLinks=[];activeIdx=0;
   const d=cmdCatalog;
   const norm=s=>String(s||'').toLowerCase().normalize('NFC').replace(/\s+/g,'');
   const tokens=String(q||'').trim().split(/\s+/).filter(Boolean).map(norm);
   const addGroup=(title,items)=>{
     if(!items.length)return;
     const grp=make('div','','cmd-group');
     grp.append(make('div',title,'cmd-group-title'));
     items.forEach(it=>{
       const a=make('a','','cmd-item');a.href=it.href;a.setAttribute('role','option');
       const main=make('div','','cmd-item-main');
       main.append(make('strong',it.title));
       if(it.sub)main.append(make('small',it.sub));
       a.append(main,make('span',it.badge||'','cmd-badge'+(it.isBoard?' is-board':'')));
       a.onmouseenter=()=>setHighlight(flatLinks.indexOf(a));
       grp.append(a);flatLinks.push(a);
     });
     body.append(grp);
   };
   if(!tokens.length){
     let rec=[];try{rec=JSON.parse(get('recent_tools','[]'))||[];}catch{rec=[];}
     if(Array.isArray(rec)&&rec.length){
       addGroup(isEn?'Recently Used':'최근 사용한 도구',rec.slice(0,5).map(r=>({
         title:r.title,sub:r.slug,href:resolveHref(r.slug,isSubEn&&r.lang==='en'),badge:isEn?'Recent':'최근'
       })));
     }
     if(d){
       const pool=isEn?(d.english_calculators||[]):(d.korean_calculators||[]);
       const savedIds=new Set(get('saved').split(',').filter(Boolean));
       const savedItems=pool.filter(t=>savedIds.has(String(t.id))).slice(0,6).map(t=>({
         title:t.short_name||t.title,sub:t.question||t.title,href:resolveHref(t.slug,isEn),badge:isEn?'Saved':'저장됨'
       }));
       if(savedItems.length)addGroup(isEn?'Saved Tools':'저장한 도구',savedItems);
       const oneStopSlugs=['home-buying-allinone','job-offer-allinone','korea-trip-allinone','ai-agent-finops-allinone','paycheck-2027-impact','youth-future-savings','coding-agent-team-cost','dual-income-tax-optimizer','njob-side-hustle-nhis-tax','multimodal-ocr-router-cost'];
       const featured=pool.filter(t=>oneStopSlugs.includes(t.slug)).map(t=>({
         title:t.short_name||t.title,sub:t.question||t.title,href:resolveHref(t.slug,isEn),badge:isEn?'All-in-One':'원스톱 보드',isBoard:true
       }));
       const tbls=(d.master_tables||[]).filter(tb=>isEn?tb.lang==='en':tb.lang==='ko').slice(0,4).map(tb=>({
         title:tb.title.split('·')[0].trim(),sub:tb.description,href:resolveHref(tb.slug,tb.lang==='en'),badge:isEn?'Master Table':'조견표'
       }));
       addGroup(isEn?'One-Stop Boards & Master Tables':'원스톱 통합 보드 · 마스터 조회표',[...featured,...tbls]);
     }
     if(!flatLinks.length)body.append(make('p',isEn?'No matching calculators found.':'일치하는 도구가 없습니다.','cmd-empty'));
     else setHighlight(0);
     return;
   }
   if(!d){body.append(make('p',isEn?'Loading catalog...':'도구 목록을 불러오는 중...','cmd-empty'));return;}
   const entries=[],seen=new Set();
   const prim=isEn?(d.english_calculators||[]):(d.korean_calculators||[]);
   const sec=isEn?(d.korean_calculators||[]):(d.english_calculators||[]);
   const pushEntry=(item)=>{
     const hay=norm([item.title,item.sub,item.slug,item.badge,item.extra].join(' '));
     if(tokens.every(tk=>hay.includes(tk)))entries.push(item);
   };
   prim.forEach(t=>{
     seen.add(t.slug);
     const isBoard=/allinone$/.test(t.slug);
     pushEntry({title:t.short_name||t.title,sub:t.question||t.title,slug:t.slug,href:resolveHref(t.slug,isEn),badge:isBoard?(isEn?'All-in-One':'원스톱'):t.category,isBoard,extra:(t.parameters||[]).join(' ')});
   });
   (d.master_tables||[]).filter(tb=>isEn?tb.lang==='en':tb.lang==='ko').forEach(tb=>{
     pushEntry({title:tb.title.split('·')[0].trim(),sub:tb.description,slug:tb.slug,href:resolveHref(tb.slug,tb.lang==='en'),badge:isEn?'Table':'조견표',extra:tb.category});
   });
   (d.topic_hubs||[]).filter(h=>h.slug!=='en'&&(isEn?h.lang==='en':h.lang!=='en')).forEach(h=>{
     pushEntry({title:h.title.split('·')[0].trim(),sub:h.description,slug:h.slug,href:resolveHref(h.slug,h.lang==='en'),badge:isEn?'Playbook':'플레이북',extra:h.category});
   });
   sec.forEach(t=>{
     if(seen.has(t.slug))return;
     pushEntry({title:t.short_name||t.title,sub:t.question||t.title,slug:t.slug,href:resolveHref(t.slug,!isEn),badge:isEn?'KO':'EN',extra:t.category});
   });
   if(entries.length)addGroup((isEn?'Search Results':'검색 결과')+' ('+entries.length+')',entries.slice(0,24));
   else body.append(make('p',isEn?'No matching calculators or tables found.':'일치하는 계산기나 조견표가 없습니다.','cmd-empty'));
   if(flatLinks.length)setHighlight(0);
 };
 const ensureDialog=()=>{
   if(dlg)return;
   dlg=document.createElement('dialog');dlg.id='haruCmdModal';dlg.className='haru-cmd';
   dlg.setAttribute('aria-label',isEn?'Search calculators':'도구 검색');
   const hd=make('div','','cmd-head');
   hd.innerHTML='<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>';
   inp=document.createElement('input');
   inp.type='search';inp.autocomplete='off';
   inp.placeholder=isEn?'Search 213 calculators, 20 tables, playbooks... (ESC to close)':'213개 계산기·20개 조견표·플레이북 즉시 검색... (ESC 닫기)';
   const cls=make('button','ESC','cmd-close');cls.type='button';cls.onclick=()=>dlg.close();
   hd.append(inp,cls);
   body=make('div','','cmd-body');body.setAttribute('role','listbox');
   const ft=make('div','','cmd-foot');
   const keys=make('div','','cmd-keys');
   keys.innerHTML='<kbd>↑</kbd><kbd>↓</kbd> '+(isEn?'Move':'이동')+' · <kbd>Enter</kbd> '+(isEn?'Open':'열기')+' · <kbd>ESC</kbd> '+(isEn?'Close':'닫기');
   const pwaBtn=make('button','','pwa-install-btn');
   pwaBtn.id='cmdPwaBtn';pwaBtn.type='button';pwaBtn.hidden=!deferredPwa;
   pwaBtn.innerHTML='📲 <span>'+(isEn?'Install App (Offline)':'앱 설치 (오프라인)')+'</span>';
   pwaBtn.onclick=async()=>{
     if(!deferredPwa)return;
     deferredPwa.prompt();
     try{await deferredPwa.userChoice;}catch{}
     deferredPwa=null;pwaBtn.hidden=true;if(headerPwaBtn)headerPwaBtn.hidden=true;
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
 const openPalette=async()=>{
   ensureDialog();
   if(!dlg.open)dlg.showModal();
   inp.value='';renderList('');inp.focus();
   if(!cmdCatalog){await loadCatalog();if(dlg.open)renderList(inp.value);}
 };
 window.addEventListener('keydown',e=>{
   if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();dlg&&dlg.open?dlg.close():openPalette();return;}
   if(e.key==='/'&&!e.ctrlKey&&!e.metaKey&&!e.altKey){
     const tag=(document.activeElement?.tagName||'').toUpperCase();
     if(tag!=='INPUT'&&tag!=='TEXTAREA'&&tag!=='SELECT'&&!document.activeElement?.isContentEditable){
       e.preventDefault();
       if($('#finder')){$('#finder').focus();$('#finder').select();}
       else openPalette();
     }
   }
 });
})();
