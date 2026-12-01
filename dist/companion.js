function pose(type){
  if(type==='공부')return 'study';
  if(type==='휴식'||type==='식사')return 'rest';
  return type?'away':'back';
}
function encouragement(){
  const type=s.running?.type, studied=minutes('공부');
  if(type==='공부')return '나도 옆에서 책 펴고 있을게.';
  if(pose(type)==='rest')return '어깨 힘 풀자. 나도 기지개 켤게.';
  if(type)return '잘 다녀와. 네 자리 맡아둘게.';
  return studied?'오늘 '+dur(studied)+' 공부했어. 여기까지 온 것도 기억해.':'왔구나! 옆자리 비워뒀어.';
}
function vitaminDue(h){
  if(!h.vitamin)return false;
  const today=h.vitaminDay===day();
  if(today&&['done','skip'].includes(h.vitaminState))return false;
  if(today&&h.vitaminState==='later')return Date.now()>=h.snooze;
  return clock(Date.now())>=h.vitamin;
}
function remindHealth(){
  const h=s.health;
  if(!h||modal.open||document.hidden)return;
  const stamp=day()+'/'+h.vitamin+'/'+(h.vitaminDay===day()?h.snooze||0:0);
  if(vitaminDue(h)&&h.vitaminPopup!==stamp){
    h.vitaminPopup=stamp;save();
    pop('비타민 먹을 시간이야','<img class="welcome" src="back.webp" alt="앞발을 흔드는 모모"><p class="bubble">오늘 비타민, 잊지 않고 챙겨 먹었어?</p><div class="buttons"><button class="primary" onclick="modal.close();vitamin(1)">응, 챙겼어</button><button onclick="modal.close();vitamin(2)">30분 뒤에 알려줘</button><button onclick="modal.close();vitamin(3)">오늘은 건너뛸래</button></div>');
    return;
  }
  if(h.stretchDue&&s.running?.type==='휴식'&&h.stretchPopup!==s.running.start){
    h.stretchPopup=s.running.start;save();
    pop('같이 기지개 켤까?','<img class="welcome" src="rest.webp" alt="기지개를 켜는 모모"><p class="bubble">우리 잠깐 어깨 풀자. 나도 옆에서 쭉 펴고 있어.</p><div class="buttons"><button class="primary" onclick="modal.close();clearStretch()">모모랑 같이 할래</button><button onclick="modal.close();clearStretch()">이번엔 그냥 쉴래</button></div>');
  }
}
function routinePanel(){
  const h=s.health||{},v=h.vitaminDay===day()?h.vitaminState:'';
  const due=vitaminDue(h);
  return '<section class="card"><div class="row"><h2>모모와 몸 챙기기</h2><button class="text" onclick="routineSettings()">루틴 설정</button></div>'+
    (due?'<p>오늘 챙기기로 한 비타민, 먹었어?</p><div class="buttons"><button onclick="vitamin(1)">챙겼어</button><button onclick="vitamin(2)">30분 뒤에</button><button onclick="vitamin(3)">오늘은 건너뛸래</button></div>':'<small>'+ (v==='done'?'오늘 비타민 체크 완료':h.vitamin?'비타민 · '+h.vitamin:'원하는 시간에 비타민을 체크해봐.')+'</small>')+
    (h.stretchDue&&s.running?.type==='휴식'?'<div class="bubble"><b>나랑 어깨 좀 펼래?</b><div class="buttons"><button onclick="clearStretch()">같이 기지개 켜기</button><button onclick="clearStretch()">이번엔 쉴래</button></div></div>':'')+'</section>';
}
function routineSettings(){
  const h=s.health||{};
  pop('내가 정하는 루틴','<form id="routine"><label>비타민 알림 시각 (비워두면 끔)<input type="time" id="vt"></label><label>공부 몇 분마다 스트레칭할까? (0은 끔)<input required type="number" min="0" max="1440" id="st"></label><small>앱을 보고 있을 때 모모가 팝업으로 알려줘. 스트레칭은 다음 휴식에 알려줄게.</small><p><button class="primary">저장</button></p></form>');
  $('vt').value=h.vitamin||'';$('st').value=h.interval||0;
  $('routine').onsubmit=e=>{e.preventDefault();s.health??={};if(s.health.interval!==+$('st').value){s.health.anchor=Date.now();s.health.stretchDue=false}Object.assign(s.health,{vitamin:$('vt').value,interval:+$('st').value});save();modal.close();render()};
}
function vitamin(choice){
  s.health.vitaminDay=day();s.health.vitaminState=['','done','later','skip'][choice];s.health.snooze=choice===2?Date.now()+30*MINUTE:0;save();render();
}
function stretchOnTransition(type){
  const h=s.health;if(!h)return;
  h.stretchDue=false;
  if(type!=='휴식'||!h.interval)return;
  const elapsed=s.logs.filter(x=>x.type==='공부').reduce((n,x)=>n+Math.max(0,x.end-Math.max(h.anchor||0,x.start)),0);
  if(elapsed>=h.interval*MINUTE){h.anchor=Date.now();h.stretchDue=true}
}
function clearStretch(){s.health.stretchDue=false;save();render()}
function comebackLine(){
  let text='지금 컨디션에 맞게 골라줘.';
  if(s.lastReturn)text='지난번엔 ‘'+esc(s.lastReturn)+'’를 골랐어. 오늘은 어떻게 할까?';
  if(s.note)text+=' 네가 남긴 메모는 “'+esc(s.note)+'”야.';
  return text;
}
function demo(step=0){
  const labels=['오늘','이번 주','방법 선택','다음 주'];
  const pages=[
    '<h3>실제 공부 4시간 20분</h3><p>처음 목표 6시간의 72% · 조정 목표 4시간 30분의 96%</p><p>병원 90분과 식사 40분은 필요한 일정. 식사 뒤 영상 45분만 아쉽다고 표시했어.</p>',
    '<h3>저녁 식사 뒤 복귀까지</h3><p>월 35분 · 수 40분 · 금 45분</p><p>세 날 합계 120분, 평균 40분이야. 다음 공부가 부담됐어?</p>',
    '<h3>첫 공부를 작게 잡아볼까?</h3><p>밥 먹기 전에 돌아와서 풀 오답 하나를 골라두자. 책상에 앉으면 그 문제만 펴면 돼.</p>',
    '<h3>다음 주에는 평균 20분</h3><p>월 20분 · 수 15분 · 금 25분</p><p>같은 기준으로 세 번씩 비교했어. 식사 후 복귀까지 평균 40분에서 20분으로 줄었네. 한 주 더 해볼까?</p>'
  ];
  pop('예시로 둘러보기','<small>가상 기록 · '+labels[step]+'</small><div class="bubble">'+pages[step]+'</div><div class="buttons">'+(step?'<button onclick="demo('+(step-1)+')">이전</button>':'')+(step<3?'<button class="primary" onclick="demo('+(step+1)+')">'+['이번 주 보기','다음 공부가 부담됐어','이 방법으로 시도해보기'][step]+'</button>':'')+'<button onclick="modal.close()">내 기록으로 돌아가기</button></div>');
}
function mealReturns(){
  const logs=items().slice().sort((a,b)=>a.start-b.start),pairs=[];
  for(let i=0;i<logs.length;i++){
    const meal=logs[i];if(meal.type!=='식사'||!meal.end)continue;
    for(let j=i+1;j<logs.length;j++){const x=logs[j];if(day(new Date(x.start))!==day(new Date(meal.end))||x.type==='식사')break;
      if(x.type==='공부'){if(x.start>=meal.end)pairs.push({at:meal.end,min:(x.start-meal.end)/MINUTE});break}
    }
  }return pairs;
}
function experimentPanel(){
  const from=bounds(period)[0], counts=new Map();
  for(const x of items().filter(x=>x.regret&&x.end>from)){const key=x.type;let v=counts.get(key)||{days:new Set(),hits:0};v.days.add(day(new Date(Math.max(from,x.start))));v.hits++;counts.set(key,v)}
  const patterns=[...counts].sort((a,b)=>b[1].days.size-a[1].days.size).map(([t,v])=>esc(t)+' · '+v.days.size+'일 / '+v.hits+'회').join('<br>');
  const trials=s.trials||[],rows=mealReturns();
  const results=trials.filter(t=>t+7*86400000>=from).map(t=>{
    const span=7*86400000,before=rows.filter(x=>x.at>=t-span&&x.at<t),after=rows.filter(x=>x.at>=t&&x.at<t+span);
    const stat=a=>a.length?Math.round(a.reduce((n,x)=>n+x.min,0)/a.length)+'분 ('+a.length+'회)':'기록 없음';
    return '<p>'+day(new Date(t))+' 시작 · 오답 하나 골라두기<br>식사 뒤 공부 복귀 평균<br>시작 전 7일 '+stat(before)+' / 시작 후 7일 '+stat(after)+'</p>';
  }).join('');
  return '<section class="card"><h2>내가 바꿔본 습관</h2><p>'+(patterns||'아쉽다고 표시한 기록이 모이면 반복된 날짜와 횟수를 보여줄게.')+'</p>'+results+
    (trials.at(-1)>Date.now()-7*86400000?'<small>이번 식사 전에 돌아와서 풀 문제 하나만 골라봐.</small>':'<button onclick="tryHabit()">식사 전 오답 하나 골라두기 · 7일 시도</button>')+'</section>';
}
function tryHabit(){s.trials??=[];if(!(s.trials.at(-1)>Date.now()-7*86400000))s.trials.push(Date.now());save();render()}
