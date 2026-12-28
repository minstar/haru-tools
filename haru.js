'use strict';
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const dayMs=86400000;
const u={
  n:(num,prec=0)=>Number(num).toLocaleString('ko-KR',{maximumFractionDigits:prec}),
  time:x=>{x=Math.round(x);const d=Math.floor(x/1440),m=x-d*1440;return (d===0?'':d===-1?'전날 ':d===1?'다음 날 ':Math.abs(d)+'일 '+(d<0?'전 ':'후 '))+String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')},
  today:new Date(Date.now()+32400000).toISOString().slice(0,10),
  days:(a,b)=>Math.round((Date.parse(b)-Date.parse(a))/dayMs),
  add:(a,n)=>new Date(Date.parse(a)+n*dayMs).toISOString().slice(0,10),
  wday:d=>new Date(d).getUTCDay()
};
const make=(type,txt,cls='')=>{let el=document.createElement(type);el.className=cls;el.textContent=txt;return el};
const download=(data,file,mime)=>{const a=document.createElement('a');a.download=file;a.href=URL.createObjectURL(new Blob([data],{type:mime}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)};
let storageOK=true;
function get(k,d=''){try{return localStorage.getItem('haru.'+k)??d}catch{storageOK=false;return d}}
function save(k,v){try{localStorage.setItem('haru.'+k,v)}catch{storageOK=false}}
let alertTime;
function say(text){const el=$('#status');el.textContent=text;el.hidden=false;clearTimeout(alertTime);alertTime=setTimeout(()=>{el.hidden=true},3200)}
function large(active){document.documentElement.classList.toggle('large',active);$('#bigger').setAttribute('aria-pressed',String(active));$('#bigger').textContent=active?'보통 글씨':'큰 글씨'}
large(get('large')==='1');$('#bigger').onclick=()=>{let active=!document.documentElement.classList.contains('large');large(active);save('large',active?'1':'0')};
let stars=new Set(get('saved').split(',').filter(Boolean));
function starState(){for(const btn of $$('[data-star]')){const on=stars.has(btn.dataset.star);btn.setAttribute('aria-pressed',String(on));btn.setAttribute('title',on?'저장 취소':'도구 저장');let label=btn.querySelector('span');if(label)label.textContent=on?'저장됨':'도구 저장'}if($('#nstar'))$('#nstar').textContent=stars.size}
for(const b of $$('[data-star]'))b.onclick=()=>{const id=b.dataset.star,del=stars.has(id);del?stars.delete(id):stars.add(id);save('saved',[...stars].join(','));starState();say(storageOK?(del?'저장을 취소했습니다.':'이 브라우저에 도구를 저장했습니다.'):'이 화면에서만 기억합니다.');if($('#cards'))filter()};
starState();
window.addEventListener('pageshow',()=>{stars=new Set(get('saved').split(',').filter(Boolean));starState();if($('#cards'))filter()});
window.addEventListener('storage',()=>{stars=new Set(get('saved').split(',').filter(Boolean));starState();if($('#cards'))filter()});
function simplify(s){return s.toLowerCase().normalize('NFC').replace(/[^a-z가-힣0-9]/g,'')}
let scope='all';
function filter(){
 let keys=$('#finder').value.trim().split(/\s+/).map(simplify),n=0;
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
 if(location.hash.startsWith('#topic-')&&$('#category').options[Number(location.hash.slice(7))+1]){pick($('#category').options[Number(location.hash.slice(7))+1].value);$('#topics').scrollIntoView()}else if(location.hash==='#saved'){pick('star');$('#topics').scrollIntoView()}else filter()
}
function mount(id,calc){
 const crumbs=document.querySelectorAll('.crumb a');const index=['금융·저축','생활비·주거','겨울·가족여행','데이트·주말','방한여행','신앙·일상','시니어·디지털','가족·문화','계절·쇼핑','일·학습','AI·개발','이동·교통','취미·야외'].indexOf(crumbs[1]?.textContent);if(index>=0)crumbs[1].href='./#topic-'+index;
 const box=$('#inputs'),rows=$('#rows'),fields=$$('#inputs input,#inputs select'),state=$('#state');
 const reset=()=>{HTMLFormElement.prototype.reset.call(box);fields.forEach(f=>{if(f.dataset.date)f.value=u.add(u.today,Number(f.dataset.date))});display(false)};
 function display(changed=true){
  $('button#reset').setAttribute('aria-label','처음 예시로 되돌리기');
  const invalid=fields.some(f=>!f.validity.valid);
  if(invalid){state.textContent='입력값을 확인하세요';rows.replaceChildren(make('p','비어 있거나 범위를 벗어난 항목이 있어요. 아래 결과 보기 버튼으로 위치를 확인하세요.'));return}
  const vals=fields.map(f=>f.type==='time'?+f.value.slice(0,2)*60+Number(f.value.slice(3)):['number','select-one'].includes(f.type)?Number(f.value):f.value);
  try{
   let results=calc(vals,u);
   if(!results.length||results.some(x=>/NaN|undefined|Infinity/.test(String(x[1]))))throw Error('invalid');
   state.textContent=changed?'입력한 조건으로 계산':'예시 조건으로 계산';
   if([51,54,57].includes(id))state.textContent=u.today+' · 오늘의 질문';
   rows.replaceChildren(...results.map(([a,b])=>{let item=make('div',''),dd=make('dd',String(b));if(id===60&&a==='읽기 예문'){dd.style.fontSize=vals[0]+'px';dd.style.maxWidth=vals[1]+'px'}item.append(make('dt',a),dd);return item}));
  }catch{state.textContent='조건 확인';rows.replaceChildren(make('p','날짜와 숫자 범위를 확인하고 다시 입력해 주세요.'))}
 }
 box.oninput=()=>display();box.onsubmit=e=>{e.preventDefault();display();$('#results').focus({preventScroll:true});$('#results').scrollIntoView({block:'center',behavior:'smooth'})};
 $('#reset').onclick=reset;$('#print').onclick=()=>print();
 $('#copy').onclick=async()=>{const t=$('h1').textContent+'\n'+[...rows.children].map(el=>el.innerText.replace(/\n+/g,'  ')).join('\n');try{await navigator.clipboard.writeText(t);say('결과를 복사했습니다.')}catch{const r=document.createRange();r.selectNodeContents(rows);window.getSelection().removeAllRanges();window.getSelection().addRange(r);say('선택한 결과를 직접 복사해 주세요.')}};
 $('#share').onclick=async()=>{let url=document.querySelector('link[rel=canonical]').href;try{await navigator.clipboard.writeText(url);say('입력값을 제외한 도구 주소를 복사했습니다.')}catch{prompt('도구 주소',url)}};
 if(id===82)$('#ics').onclick=()=>{
   if(!box.reportValidity())return;let dates=fields.map(f=>f.value);if(dates.slice(0,3).some((v,i)=>v>dates[i+1]))return say('시험 일정 순서를 확인해 주세요.');
   const short=d=>d.replaceAll('-',''),stamp=new Date().toISOString().replace(/[-:]/g,'').split('.')[0]+'Z';
   download(['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Haru//Exam//KO','CALSCALE:GREGORIAN',...dates.flatMap((d,k)=>['BEGIN:VEVENT','UID:haru-'+short(d)+'-'+k+'@minstar.github.io','DTSTAMP:'+stamp,'DTSTART;VALUE=DATE:'+short(d),'DTEND;VALUE=DATE:'+short(u.add(d,1)),'SUMMARY:자격시험 · '+['접수 시작','접수 종료','응시일','결과 발표','입사 지원 마감'][k],'END:VEVENT']),'END:VCALENDAR',''].join('\r\n'),'exam-dates.ics','text/calendar;charset=utf-8')
 };
 reset()
}
