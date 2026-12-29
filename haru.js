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
let scope='all';
function filter(){
 let keys=$('#finder').value.trim().split(/\s+/).filter(Boolean).map(simplify),n=0;
 for(const a of $$('.card')){let show=(scope==='all'||(scope==='star'?stars.has(a.dataset.id):scope===a.dataset.cat))&&keys.every(k=>simplify(a.textContent+' '+a.dataset.words).includes(k));a.hidden=!show;if(show)n++}
 $('#count').textContent=n;$('#zero').hidden=!!n;$('#clear').hidden=!$('#finder').value;$$('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',String(scope===b.dataset.filter)));$('#category').value=scope;$('#subtitle').textContent=scope==='star'?'저장한 도구':scope==='all'?'모든 도구':scope
}
if($('#cards')){
 const pick=k=>{scope=k;filter()};
 for(const b of $$('[data-filter]'))b.onclick=()=>{pick(b.dataset.filter);if(b.dataset.filter==='star')$('#topics').scrollIntoView({block:'start'})};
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
}

/* Analytics, AI Agent Referrer Attribution & Directory AdSense Loader */
(function initDirectoryMonetization(){
 const cfg=window.HARU_SITE||{};
 const AI_AGENTS=[['chatgpt',/chatgpt\.com|openai\.com/i],['perplexity',/perplexity\.ai/i],['claude',/claude\.ai|anthropic\.com/i],['gemini',/gemini\.google\.com/i],['copilot',/copilot\.microsoft\.com/i],['genspark',/genspark\.ai/i],['felo',/felo\.ai/i],['wrtn',/wrtn\.ai/i],['liner',/getliner\.com|liner\.com/i]];
 const sp=new URLSearchParams(location.search);
 const src=(sp.get('utm_source')||sp.get('ref')||document.referrer||'').trim();
 let agent='';
 for(const [n,rx] of AI_AGENTS){if(rx.test(src)){agent=n;break;}}
 if(cfg.gaMeasurementId && !window.__haruGaLoaded){
   window.__haruGaLoaded=true;
   const s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtag/js?id='+encodeURIComponent(cfg.gaMeasurementId);document.head.appendChild(s);
   window.dataLayer=window.dataLayer||[];window.gtag=function(){window.dataLayer.push(arguments)};
   window.gtag('js',new Date());window.gtag('config',cfg.gaMeasurementId,{anonymize_ip:true});
   if(agent)window.gtag('event','ai_agent_referral',{agent_source:agent,page:'directory'});
 }
 if(cfg.adsenseClient && /^ca-pub-\d{10,20}$/.test(cfg.adsenseClient)){
   if(!window.__haruAdScript){
     window.__haruAdScript=true;
     const ad=document.createElement('script');ad.async=true;ad.crossOrigin='anonymous';ad.src='https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client='+cfg.adsenseClient;document.head.appendChild(ad);
   }
   if(cfg.adsenseSlots?.directoryMid && $('#topics')){
     const wrap=make('aside','','wrap ad-dir');wrap.setAttribute('aria-label','광고');
     const cap=make('span','ADVERTISEMENT · 광고','ad-dir-label');
     const ins=document.createElement('ins');ins.className='adsbygoogle';ins.style.display='block';
     ins.dataset.adClient=cfg.adsenseClient;ins.dataset.adSlot=String(cfg.adsenseSlots.directoryMid);ins.dataset.adFormat='auto';ins.dataset.fullWidthResponsive='true';
     wrap.append(cap,ins);$('footer')?.before(wrap);
     try{(window.adsbygoogle=window.adsbygoogle||[]).push({})}catch{}
   }
 }
})();
