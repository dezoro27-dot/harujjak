// 앱을 닫아도 오는 알림(웹 푸시). 앱 상태가 바뀔 때마다 앞으로 보낼 알림 목록을 서버에 통째로 다시 보낸다.
// 보내는 것: 복귀 시각, 10분 휴식 끝, 미뤄둔 비타민, 고정 일정 5분 전, 매일 비타민(챙긴 날은 건너뜀).
// 스트레칭 푸시는 stretch.js에서 더한다(공부 중 정한 간격마다, 루틴 설정에서 끌 수 있음).
const pushConfigured=()=>typeof PUSH_API==='string'&&PUSH_API.startsWith('https://');
const pushSupported=()=>'serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window&&location.protocol==='https:'&&pushConfigured();
const pushOn=()=>!!ui.push;
function deviceId(){if(!ui.deviceId){ui.deviceId=(crypto.randomUUID?.()||Date.now().toString(36)+Math.random().toString(36).slice(2)).replace(/[^a-zA-Z0-9-]/g,'');saveUi()}return ui.deviceId}
function b64uToBytes(str){const b=atob(str.replace(/-/g,'+').replace(/_/g,'/')+'==='.slice((str.length+3)%4));return Uint8Array.from(b,c=>c.charCodeAt(0))}
async function pushSubscription(){
  const reg=await navigator.serviceWorker.ready;
  let sub=await reg.pushManager.getSubscription();
  if(!sub)sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64uToBytes(VAPID_PUBLIC)});
  return sub.toJSON();
}
async function pushPost(path,body){
  const r=await fetch(PUSH_API+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({deviceId:deviceId(),...body})});
  if(!r.ok)throw Error(path+' '+r.status);
  return r.json();
}
function pushShots(){
  const now=Date.now(),shots=[],T='하루짝 · 모모';
  const c=s.comeback;
  if(c&&!c.asked&&c.due>now)shots.push({at:c.due,title:T,tag:'comeback',body:c.afterBreak?'10분 쉬었어. 이제 한 문제만 같이 볼까?'+(s.note?' “'+s.note.slice(0,40)+'”부터!':''):'왔어? 옆자리 그대로 뒀어. 천천히 들어와서 같이 이어 하자.'});
  const h=s.health||{};
  if(h.vitamin&&h.vitaminDay===day()&&h.vitaminState==='later'&&h.snooze>now)shots.push({at:h.snooze,title:T,tag:'vitamin-later',body:'아까 미뤄둔 비타민, 지금 챙겨볼까?'});
  // 미리 잡은 일정도 알림이 가도록 60일 앞까지(가까운 것부터 최대 28개)
  for(const p of [...(s.plan||[])].sort((x,y)=>x.start-y.start)){
    const at=p.start-5*MINUTE;
    if(at>now&&at<now+60*86400000&&shots.length<28)shots.push({at,title:T,tag:'plan',body:clock(p.start)+' '+(p.type==='기타'&&p.label?p.label:p.type)+' 일정 5분 전이야. '+(p.type==='식사'?'맛있게 먹고 와!':'잘 다녀와, 네 자리 맡아둘게.')});
  }
  return shots.sort((a,b)=>a.at-b.at);
}
function pushVitamin(){
  const h=s.health||{};
  if(!h.vitamin)return null;
  const handled=h.vitaminDay===day()&&['done','skip','later'].includes(h.vitaminState);
  return {time:h.vitamin,offset:new Date().getTimezoneOffset(),skipDate:handled?day():''};
}
const weeklyTime=()=>ui.weeklyTime??'20:00';
function pushWeekly(){
  if(!weeklyTime()||typeof mondayOf!=='function')return null;
  const mon=mondayOf(day());
  return {dow:0,time:weeklyTime(),offset:new Date().getTimezoneOffset(),skipDate:s.weeks?.[mon]?.seen?addDays(mon,6):''};
}
// 아침·잘 시간 알림. 문구는 다음 알림 날짜 기준으로 미리 만들어 두고, 앱을 한동안 안 열면 서버가 기본 문구를 보낸다.
const morningTime=()=>ui.morningTime??'08:00';
const bedBefore=()=>ui.bedBefore??30;
function nextDateFor(time){return clock(Date.now())<time?day():addDays(day(),1)}
function shiftTime(time,min){const [h,m]=time.split(':').map(Number);const t=((h*60+m-min)%1440+1440)%1440;return String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0')}
function morningBody(date){
  const wrong=(s.wrong||[]).filter(w=>!w.done&&w.due<=date).length;
  let exam='';if(typeof nextExam==='function'){const e=nextExam();if(e){const n=daysUntil(e.date)-daysUntil(date);if(n>0)exam=(e.name||'시험')+' D-'+n+'. ';else if(n===0)return '좋은 아침! 오늘 '+(e.name||'시험')+' 날이야. 지금까지 쌓은 시간 다 네 편이야. 잘 다녀와!'}}
  return '좋은 아침! '+exam+(s.goal?'오늘 목표는 '+dur(s.goal):'오늘도 옆자리 비워뒀어')+(wrong?(s.goal?', ':'. ')+'다시 볼 오답은 '+wrong+'개':'')+'. 첫 한 문제만 같이 펴보자.';
}
function bedBody(){
  const [a,b]=bounds(1),studied=Math.round(s.logs.filter(x=>x.type==='공부').reduce((n,x)=>n+Math.max(0,Math.min(x.end,b)-Math.max(x.start,a)),0)/60000);
  const left=bedBefore()>=60?'1시간':'30분';
  return (studied?'오늘 '+dur(studied)+' 공부했어. ':'오늘도 수고했어. ')+left+' 뒤면 잘 시간이야. '+(s.note?'“'+s.note.slice(0,30)+'”는 내일 이어보자.':'내일 이어볼 곳 하나만 표시하고 쉬자.');
}
function pushDailies(){
  const off=new Date().getTimezoneOffset(),list=[];
  if(morningTime()){const d=nextDateFor(morningTime());list.push({tag:'morning',time:morningTime(),offset:off,body:morningBody(d),bodyDate:d,fallback:'좋은 아침! 오늘도 옆자리 비워뒀어. 첫 한 문제만 같이 펴보자.'})}
  if(bedBefore()&&s.bed){const t=shiftTime(s.bed,bedBefore()),d=nextDateFor(t);list.push({tag:'bedtime',time:t,offset:off,body:d===day()?bedBody():'',bodyDate:d,fallback:'곧 잘 시간이야. 오늘도 수고했어. 휴대폰 내려놓고 푹 자자.'})}
  return list;
}
let pushSig='',pushBusy=false;
async function pushSync(force){
  if(!pushOn()||!pushSupported()||Notification.permission!=='granted'||pushBusy)return;
  const shots=pushShots(),vitamin=pushVitamin(),weekly=pushWeekly(),dailies=pushDailies(),sig=JSON.stringify([shots,vitamin,weekly,dailies]);
  if(!force&&sig===pushSig)return;
  pushBusy=true;
  try{await pushPost('/sync',{subscription:await pushSubscription(),shots,vitamin,weekly,dailies});pushSig=sig;ui.pushError='';}
  catch(e){ui.pushError=String(e.message||e)}
  pushBusy=false;saveUi();
}
async function enablePush(){
  if(!pushSupported())return pop('알림을 켤 수 없어',pushBlockedReason());
  const perm=await Notification.requestPermission();
  if(perm!=='granted')return pop('알림이 꺼져 있어','<p class="bubble">휴대폰 설정에서 이 앱의 알림을 허용해야 보낼 수 있어. 허용한 뒤 다시 켜줘.</p>');
  ui.push=true;saveUi();
  try{await pushPost('/test',{subscription:await pushSubscription()});await pushSync(true);
    pop('알림 켰어!','<img class="welcome" src="back.webp" alt="'+POSE_ALT.back+'"><p class="bubble">시험 알림 하나 보냈어. 앞으로 앱을 닫아도 아침 8시, 잘 시간 30분 전, 다녀올 시간, 비타민, 일정 5분 전, 일요일 저녁 8시 한 주 돌아보기를 알려줄게. 시각은 하루 설정에서 바꿀 수 있어. 스트레칭 간격을 정해 두면 공부 중에도 알려줄게.</p>');
  }catch(e){ui.push=false;saveUi();pop('지금은 연결이 안 돼','<p class="bubble">알림 서버에 연결하지 못했어. 인터넷을 확인하고 잠시 뒤 다시 켜줘.</p>')}
}
async function disablePush(){
  ui.push=false;saveUi();pushSig='';
  try{await pushPost('/off',{})}catch{}
  try{const reg=await navigator.serviceWorker.ready;(await reg.pushManager.getSubscription())?.unsubscribe()}catch{}
}
function pushBlockedReason(){
  if(isIOS&&!standalone())return '<p class="bubble">아이폰은 <b>홈 화면에 추가한 하루짝</b>에서만 알림을 켤 수 있어. 먼저 홈 화면에 모모를 두고, 그 아이콘으로 열어서 켜줘.</p><button onclick="installHelp()">홈 화면에 두는 방법</button>';
  if(!pushConfigured())return '<p class="bubble">알림 서버가 아직 준비되지 않았어.</p>';
  return '<p class="bubble">이 브라우저는 앱을 닫았을 때 알림을 지원하지 않아. 휴대폰의 크롬이나 사파리(홈 화면 앱)에서 열어줘.</p>';
}
function pushSettingsHtml(){
  const on=pushOn()&&pushSupported()&&Notification.permission==='granted';
  return '<div class="pushBox"><label><input type="checkbox" id="pushOpt" style="display:inline;width:auto"'+(on?' checked':'')+'> 앱을 닫아도 알림 받기</label><small>아침 · 잘 시간 · 다녀올 시간 · 10분 휴식 끝 · 비타민 · 고정 일정 5분 전 · 일요일 저녁 한 주 돌아보기 · 스트레칭(루틴 설정에서 간격을 정한 경우).'+(isIOS&&!standalone()?' 아이폰은 홈 화면 앱에서만 켤 수 있어.':'')+'</small>'+(on?'<label class="inline">아침 알림 <select id="morningOpt">'+['','06:00','06:30','07:00','07:30','08:00','08:30','09:00','10:00'].map(v=>'<option value="'+v+'"'+(v===morningTime()?' selected':'')+'>'+(v||'끄기')+'</option>').join('')+'</select></label><label class="inline">잘 시간 알림 <select id="bedOpt">'+[[0,'끄기'],[30,'30분 전'],[60,'1시간 전']].map(([v,l])=>'<option value="'+v+'"'+(v===bedBefore()?' selected':'')+'>'+l+'</option>').join('')+'</select><small class="hint">취침 '+esc(s.bed||'')+' 기준</small></label><label class="inline">일요일 저녁 돌아보기 알림 <select id="weeklyOpt">'+['','18:00','19:00','20:00','21:00','22:00'].map(v=>'<option value="'+v+'"'+(v===weeklyTime()?' selected':'')+'>'+(v||'끄기')+'</option>').join('')+'</select></label><button type="button" class="text" id="pushTest">시험 알림 보내기</button>':'')+(on&&ui.pushError?'<small class="err">마지막 연결 실패 · 다음에 앱을 열면 다시 시도할게.</small>':'')+'</div>';
}
const baseRender2=render;
render=function(){baseRender2();pushSync()};
const baseSettings2=settings;
settings=function(){
  baseSettings2();
  $('sheet').querySelector('.extra').insertAdjacentHTML('beforeend',pushSettingsHtml());
  $('pushOpt').onchange=async e=>{if(e.target.checked)await enablePush();else await disablePush();if(modal.open&&$('pushOpt'))settings()};
  if($('morningOpt'))$('morningOpt').onchange=e=>{ui.morningTime=e.target.value;saveUi();pushSync(true)};
  if($('bedOpt'))$('bedOpt').onchange=e=>{ui.bedBefore=+e.target.value;saveUi();pushSync(true)};
  if($('weeklyOpt'))$('weeklyOpt').onchange=e=>{ui.weeklyTime=e.target.value;saveUi();pushSync(true)};
  if($('pushTest'))$('pushTest').onclick=async()=>{try{await pushPost('/test',{subscription:await pushSubscription()});$('pushTest').textContent='보냈어! 잠시 뒤 확인해봐'}catch{$('pushTest').textContent='연결 실패 · 다시 눌러줘'}};
};
setInterval(()=>pushSync(),60000);
