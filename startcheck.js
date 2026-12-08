// 공부 시작 시간(s.studyStart, 'HH:MM', 비우면 끔): 시작 15분 뒤에 아무 타이머도 안 돌고 있으면
// 앱을 닫아 두었어도 휴대폰 알림을 보낸다. 알림을 눌러 앱에 들어오면(또는 그냥 앱을 열면) 집중 타이머/노는 타이머 중 고르게 하고,
// 시작 시간부터 지금까지 비어 있던 시간을 노는 시간으로 넣을지 묻는다. 쉬는 요일(목표 설정)에는 묻지 않는다.
const START_GRACE=15;
function startAt(d){if(!s.studyStart)return null;return +new Date(d+'T'+s.studyStart)}
function startOff(d){return !!s.target&&typeof tgRule==='function'&&(()=>{const r=tgRule(d);return r&&(r.off||[]).includes(new Date(d+'T12:00').getDay())})()}
function ampm(t){const [h,m]=t.split(':').map(Number);return (h<12?'오전 ':'오후 ')+((h%12)||12)+'시'+(m?' '+m+'분':'')}
// 그날 시작+15분 시점에 타이머(기록)가 돌고 있었는지
function startCovered(d){const c=startAt(d)+START_GRACE*MINUTE;return items().some(x=>x.start<=c&&x.end>c)}
function startLine(k,d={}){
  const p=typeof persona==='function'?persona():'coach',t=d.t||'',g=t.endsWith('분')?'이':'가';
  return ({
    push:{coach:t+' 공부 시작 시간이 지났어. 아직 타이머가 꺼져 있어. 눌러서 지금 시작하자.',warm:t+g+' 지났어. 오늘 시작이 조금 어렵지? 눌러서 같이 첫 타이머 켜자.',kind:t+' 지났어! 타이머가 아직 안 돌아! 눌러서 같이 시작하자!',smart:'공부 시작 '+t+' + 15분 경과. 타이머 미작동. 눌러서 선택해.'},
    title:{coach:'⏰ '+t+g+' 지났어',warm:'⏰ 좋은 아침, '+t+g+' 지났어',kind:'⏰ '+t+' 지났어!',smart:'⏰ 시작 시각 경과'},
    ask:{coach:'공부 시작 시간 '+t+g+' 지났는데 아무 타이머도 안 돌고 있어. 지금 뭐 할지 골라.',warm:t+g+' 지났는데 아직 시작을 못 했구나. 괜찮아, 지금 고르면 돼.',kind:t+' 지났는데 타이머가 꺼져 있어! 지금 뭐 할래?',smart:'시작 시각 '+t+' 이후 타이머 기록 없음. 다음 행동을 선택해.'},
    gap:{coach:'그동안 아무것도 안 했으면 노는 시간으로 넣자. 솔직하게.',warm:'그동안 아무것도 못 했어도 괜찮아. 노는 시간으로 넣어두고 지금부터 하면 돼.',kind:'그동안 놀았으면 노는 시간으로 넣자! 솔직한 게 최고야!',smart:'미기록 구간은 노는 시간으로 처리하는 게 정확해.'}
  })[k][p];
}
// 푸시: 앞으로 3일치(쉬는 요일 빼고). 지금 타이머가 돌고 있으면 가장 가까운 것은 뺀다(멈추면 다시 계산해서 넣는다).
const basePushShotsStart=pushShots;
pushShots=function(){
  const list=basePushShotsStart();if(!s.studyStart)return list;
  const now=Date.now();let first=true;
  for(let i=0;i<4;i++){const d=addDays(day(),i),at=startAt(d)+START_GRACE*MINUTE;if(at<=now+5000||startOff(d))continue;
    const skip=first&&(s.running||startCovered(d));first=false;if(skip)continue;
    list.push({at,title:'하루짝 · 모모',tag:'start',body:startLine('push',{t:ampm(s.studyStart)})});if(list.filter(x=>x.tag==='start').length>=3)break}
  return list.sort((a,b)=>a.at-b.at).slice(0,30);
};
// 앱에 들어왔을 때 묻기(하루 한 번, 답할 때까지)
function startDue(){
  if(!s.studyStart||s.running||ui.startAsked===day()||startOff(day()))return null;
  const st=startAt(day()),c=st+START_GRACE*MINUTE,now=Date.now();
  if(now<c||now>=bedtime(s.bed||'23:00',st)||startCovered(day()))return null;
  const ends=s.logs.map(x=>x.end).filter(e=>e>st&&e<=now),from=Math.max(st,...ends);
  return {st,from,gap:Math.max(0,Math.round((now-from)/MINUTE))};
}
function askStart(){
  if(modal.open||document.hidden)return;const due=startDue();if(!due)return;
  const t=ampm(s.studyStart);
  pop(startLine('title',{t}),'<img class="welcome" src="study.webp" alt="'+POSE_ALT.study+'"><p class="bubble">'+startLine('ask',{t})+'</p>'+
    (due.gap>=1?'<label class="startGap"><input type="checkbox" id="stGap" checked style="display:inline;width:auto"> '+clock(due.from)+'부터 지금까지 '+dur(due.gap)+'은 아무것도 안 했어 → 노는 시간으로 넣기</label><small>'+startLine('gap')+'</small>':'')+
    '<div class="buttons startBtns"><button class="primary" id="stStudy">📚 집중 타이머 시작</button><button id="stPlay">🎮 노는 타이머 시작</button></div>'+
    '<button class="text" id="stOther">✏️ 다른 일을 했어(기록 넣기)</button>');
  const fill=()=>{const now=Date.now(),d=startDue();if($('stGap')?.checked&&d&&now-d.from>=MINUTE){s.logs.push({type:'놀기',start:d.from,end:now});s.logs.sort((p,q)=>p.start-q.start)}ui.startAsked=day();saveUi();save()};
  $('stStudy').onclick=()=>{fill();start('공부')};
  $('stPlay').onclick=()=>{fill();start('놀기')};
  $('stOther').onclick=()=>{ui.startAsked=day();saveUi();modal.close();logForm()};
}
document.addEventListener('visibilitychange',()=>setTimeout(askStart,700));
setInterval(askStart,15000);
setTimeout(askStart,1200);
// 목표 설정 창에 '공부 시작 시간'
const baseTgFormStart=tgForm;
tgForm=function(){
  baseTgFormStart();
  $('tgErr').insertAdjacentHTML('beforebegin','<label>공부 시작 시간<input id="tgStart" type="time" value="'+(s.studyStart||'')+'"></label><small>정해 두면 15분 뒤에도 타이머가 꺼져 있을 때 휴대폰 알림으로 물어봐. 비워두면 끔. 알림은 하루 설정의 ‘앱을 닫아도 알림 받기’가 켜져 있어야 와.</small>');
  const f=$('tgF'),orig=f.onsubmit;f.onsubmit=e=>{const v=$('tgStart').value;if(v)s.studyStart=v;else delete s.studyStart;if(v!==ui.startTimeSet){ui.startTimeSet=v;delete ui.startAsked;saveUi()}orig(e);if(typeof pushSync==='function')pushSync(true)};
};
// 목표 카드에 표시
const baseTgCardStart=tgCard;
tgCard=function(){const html=baseTgCardStart();return s.target&&s.studyStart?html.replace('부터</small>','부터 · '+ampm(s.studyStart)+' 시작</small>'):html};
// ⚙ 하루 설정에서도 바로 열 수 있게
const baseSettingsStart=settings;
settings=function(){
  baseSettingsStart();const ex=$('sheet').querySelector('.extra');
  if(ex)ex.insertAdjacentHTML('afterbegin','<button type="button" class="tgOpen" onclick="tgForm()">🎯 나의 목표 공부시간 · 공부 시작 시간'+(s.studyStart?' ('+ampm(s.studyStart)+')':'')+'</button>');
};
document.head.insertAdjacentHTML('beforeend','<style>.startGap{font-weight:600;background:#fbf1e1;border-radius:10px;padding:10px;margin:10px 0 4px}.startBtns{margin:12px 0 6px}.startBtns button{flex:1 1 45%}.tgOpen{display:block;width:100%;margin:10px 0;text-align:left}</style>');

// ── 하루 중 타이머가 15분 넘게 꺼져 있으면 알림 ──
// 마지막 기록이 끝난 뒤 아무 타이머도 안 돌면 15분·45분·75분 뒤에 푸시(앱을 닫아도). 타이머를 켜면 다시 계산돼서 취소된다.
// 하루 일과 안에서만: 공부 시작 시간(없으면 아침 7시)부터 잘 시간 전까지, 쉬는 요일·잡아 둔 일정 시간은 빼고. s.idleAlert=false면 끔.
const IDLE_AT=[15,45,75];
const idleOn=()=>s.idleAlert!==false;
function idleLine(m){const p=typeof persona==='function'?persona():'coach',d=dur(m);
  return ({coach:'타이머가 '+d+'째 꺼져 있어. 지금 뭐 하는지 눌러서 기록하자.',warm:d+'째 타이머가 쉬고 있어. 괜찮아, 눌러서 지금 할 일 하나만 켜자.',kind:'타이머 꺼진 지 '+d+'! 지금 뭐 해? 눌러서 알려줘!',smart:'미기록 '+d+' 경과. 눌러서 활동을 기록해.'})[p]}
function idleShots(){
  if(!idleOn()||s.running)return [];
  const ends=s.logs.map(x=>x.end).filter(Number.isFinite);if(!ends.length)return [];
  const last=Math.max(...ends),d=day(new Date(last));if(d!==day()||startOff(d))return [];
  const from=s.studyStart?startAt(d):+new Date(d+'T07:00'),bed=bedtime(s.bed||'23:00',last),now=Date.now();
  return IDLE_AT.map(m=>({m,at:last+m*MINUTE})).filter(x=>x.at>now+5000&&x.at>=from&&x.at<bed-10*MINUTE&&!(s.plan||[]).some(p=>p.start<=x.at&&p.start+p.len*MINUTE>x.at))
    .map(x=>({at:x.at,title:'하루짝 · 모모',tag:'idle',body:idleLine(x.m)}));
}
const basePushShotsIdle=pushShots;
pushShots=function(){return basePushShotsIdle().concat(idleShots()).sort((a,b)=>a.at-b.at).slice(0,30)};
// 목표 설정 창에 스위치
const baseTgFormIdle=tgForm;
tgForm=function(){
  baseTgFormIdle();
  $('tgErr').insertAdjacentHTML('beforebegin','<label><input type="checkbox" id="tgIdle" style="display:inline;width:auto"'+(idleOn()?' checked':'')+'> 하루 중 타이머가 15분 넘게 꺼져 있으면 알림</label><small>15분·45분·1시간 15분째에 알려줘. 공부 시작 시간(없으면 아침 7시)부터 잘 시간 전까지만.</small>');
  const f=$('tgF'),orig=f.onsubmit;f.onsubmit=e=>{s.idleAlert=$('tgIdle').checked;orig(e)};
};
