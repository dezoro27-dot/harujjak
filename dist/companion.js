// 모모의 포즈·말·건강 루틴·실제 분석. 저장은 모두 기존 s(harujjak-v1)에 필드만 더한다.
const AWAY_TYPES=['이동','약속','병원'];
const HABIT='식사 전에 돌아와서 풀 오답 하나 골라두기';
const REASONS=['다음 공부를 시작하기 부담됐어','그냥 좀 더 쉬고 싶었어','잘 모르겠어'];
const POSE_ALT={study:'책상에 앉아 공부하는 모모',rest:'기지개를 켜는 모모',away:'가방을 메고 나가는 모모',back:'앞발을 흔드는 모모'};
function pose(type){
  if(type==='공부')return 'study';
  if(AWAY_TYPES.includes(type))return 'away';
  if(type)return 'rest';
  return 'back';
}
function returnsToday(){return (s.returns||[]).filter(r=>day(new Date(r.at))===day()).length}
const START_LINES=[
  '왔구나! 옆자리 비워뒀어. 딱 한 문제만 같이 펴볼까?',
  '첫 페이지는 아무 데나 괜찮아. 펴는 게 시작이야.',
  '물 한 모금 마시고, 5분만 같이 앉아 있을까?',
  '책상 앞에 온 것만으로 반은 했어. 나도 책 펼게.',
  '오늘은 지금부터 세면 돼. 가벼운 것부터 하나 고르자.'
];
function encouragement(){
  const type=s.running?.type, studied=minutes('공부'), rested=minutes('휴식'), c=config(), back=returnsToday();
  if(type==='공부')return '나도 옆에서 조용히 내 책 볼게.';
  if(type==='식사')return '천천히 먹고 와. 나도 간식 먹고 있을게.';
  if(type==='병원')return '병원 잘 다녀와. 오늘 기록은 그대로 있어.';
  if(AWAY_TYPES.includes(type))return '잘 다녀와. 네 자리 맡아둘게.';
  if(type)return '어깨 힘 풀자. 나도 기지개 켤게.';
  if(c.goal&&studied>=c.goal)return '오늘 목표 '+dur(c.goal)+' 채웠어. 이제 마음 편히 쉬어도 돼.';
  if(back&&studied)return '오늘 '+back+'번 다시 책상에 돌아왔어. 그렇게 쌓은 '+dur(studied)+'이야.';
  if(back)return '다시 돌아온 거, 그게 제일 어려운 거야. 한 문제만 같이 보자.';
  if(studied)return '오늘 '+dur(studied)+' 공부했어'+(rested>=10?'. 쉬는 시간 '+dur(rested)+'도 잘 챙겼고':'')+'. 그 시간도 네 거야.';
  if(s.note)return '왔어? 아까 “'+esc(s.note)+'”에 표시해뒀지. 거기서부터 볼까?';
  const due=wrongDue().length;if(due)return '오늘 다시 볼 오답이 '+due+'개 있어. 하나만 같이 볼까?';
  return START_LINES[Math.floor(+new Date(day()+'T00:00')/86400000)%START_LINES.length];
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
  // 공부 중에는 팝업으로 끊지 않고 카드에만 띄운다. 공부가 끝나면 그때 한 번 묻는다.
  if(vitaminDue(h)&&h.vitaminPopup!==stamp&&s.running?.type!=='공부'){
    h.vitaminPopup=stamp;save();
    pop('비타민 먹을 시간이야','<img class="welcome" src="back.webp" alt="'+POSE_ALT.back+'"><p class="bubble">오늘 비타민, 챙겨 먹었어?</p><div class="buttons"><button class="primary" onclick="modal.close();vitamin(1)">챙겼어</button><button onclick="modal.close();vitamin(2)">나중에 (30분 뒤)</button><button onclick="modal.close();vitamin(3)">오늘은 건너뛸래</button></div>');
    return;
  }
  if(h.stretchDue&&s.running?.type==='휴식'&&h.stretchPopup!==s.running.start){
    h.stretchPopup=s.running.start;save();
    pop('같이 기지개 켤까?','<img class="welcome" src="rest.webp" alt="'+POSE_ALT.rest+'"><p class="bubble">공부 '+dur(h.interval)+' 넘게 앉아 있었어. 나랑 어깨 좀 펼래?</p><div class="buttons"><button class="primary" onclick="modal.close();clearStretch()">모모랑 같이 할래</button><button onclick="modal.close();clearStretch()">이번엔 그냥 쉴래</button></div>');
  }
}
function routinePanel(){
  const h=s.health||{},v=h.vitaminDay===day()?h.vitaminState:'';
  const due=vitaminDue(h);
  const vitaminText=v==='done'?'오늘 비타민 챙겼어 ✓':v==='skip'?'오늘 비타민은 건너뛰기로 했어':v==='later'?'비타민 · '+clock(h.snooze)+'에 다시 물어볼게':h.vitamin?'비타민 · 매일 '+h.vitamin:'비타민 알림은 꺼져 있어.';
  const stretchText=h.interval?'스트레칭 · 공부 '+dur(h.interval)+'마다, 다음 휴식 때':'스트레칭 알림은 꺼져 있어.';
  return '<section class="card routine"><div class="row"><h2>모모와 몸 챙기기</h2><button class="text" onclick="routineSettings()">루틴 설정</button></div>'+
    (due?'<p>오늘 챙기기로 한 비타민, 먹었어?</p><div class="buttons"><button onclick="vitamin(1)">챙겼어</button><button onclick="vitamin(2)">나중에</button><button onclick="vitamin(3)">오늘은 건너뛸래</button></div>':'<small>'+vitaminText+'</small>')+
    '<br><small>'+stretchText+'</small>'+
    (h.stretchDue&&s.running?.type==='휴식'?'<div class="bubble"><b>나랑 어깨 좀 펼래?</b><div class="buttons"><button onclick="clearStretch()">같이 기지개 켜기</button><button onclick="clearStretch()">이번엔 쉴래</button></div></div>':'')+'</section>';
}
function routineSettings(){
  const h=s.health||{}, choices=[0,30,45,50,60,90,120];
  if(h.interval&&!choices.includes(h.interval))choices.push(h.interval);
  pop('내가 정하는 루틴','<form id="routine"><label><input type="checkbox" id="von" style="display:inline;width:auto"> 비타민 챙기기 켜기</label><label>비타민 알림 시각<input type="time" id="vt"></label><label>스트레칭 간격<select id="st">'+choices.sort((a,b)=>a-b).map(n=>'<option value="'+n+'">'+(n?'공부 '+dur(n)+'마다':'끄기')+'</option>').join('')+'</select></label><small>공부 중에는 방해하지 않아. 간격이 지나면 다음 휴식을 시작할 때 모모가 한 번만 물어볼게. 앱이 열려 있을 때만 알려줘.</small><p id="routineErr"></p><p><button class="primary">저장</button></p></form>');
  $('von').checked=!!h.vitamin;$('vt').value=h.vitamin||'09:00';$('st').value=h.interval||0;
  $('routine').onsubmit=e=>{e.preventDefault();
    const vt=$('von').checked?$('vt').value:'';
    if($('von').checked&&!vt){$('routineErr').textContent='비타민 시각을 골라줘.';return}
    s.health??={};
    if(s.health.interval!==+$('st').value){s.health.anchor=Date.now();s.health.stretchDue=false}
    if(s.health.vitamin!==vt)s.health.vitaminPopup='';
    Object.assign(s.health,{vitamin:vt,interval:+$('st').value});save();modal.close();render()};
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
// 복귀 때 첫마디: 이어볼 메모 + 지난번에 실제로 고른 복귀 방법을 기억해서 묻는다.
function comebackLine(){
  const note=s.note?' 아까 “'+esc(s.note)+'”에 표시해뒀지.':'';
  const last=s.lastReturn;
  if(last==='10분 쉬고 시작')return '왔어?'+note+' 지난번처럼 잠깐 쉴까, 오늘은 바로 한 문제 볼까?';
  if(last==='오답 한 문제부터')return '왔어?'+note+' 지난번처럼 바로 한 문제 볼까, 오늘은 10분 쉬었다 할까?';
  if(last==='오늘 목표 더 줄이기')return '다녀오느라 고생했어.'+note+' 지난번엔 목표를 줄였지. 오늘도 그럴까, 한 문제만 먼저 볼까?';
  if(s.note)return '왔어?'+note+' 물 한 모금 마시고 같이 볼까?';
  if(wrongDue().length)return '다녀왔구나. 오늘 다시 볼 오답이 '+wrongDue().length+'개 있어. 바로 하나 볼까, 10분 쉬었다 할까?';
  return '다녀왔구나, 옆자리 그대로 뒀어. 바로 시작하기 부담되면 10분 쉬어도 괜찮아. 지금 컨디션에 맞는 걸 골라줘.';
}
// ── 실제 분석 ──
function mealReturns(){
  const logs=items().slice().sort((a,b)=>a.start-b.start),pairs=[];
  for(let i=0;i<logs.length;i++){
    const meal=logs[i];if(meal.type!=='식사'||!meal.end)continue;
    for(let j=i+1;j<logs.length;j++){const x=logs[j];if(day(new Date(x.start))!==day(new Date(meal.end))||x.type==='식사')break;
      if(x.type==='공부'){if(x.start>=meal.end)pairs.push({at:meal.end,min:(x.start-meal.end)/MINUTE});break}
    }
  }return pairs;
}
function trialList(){return (s.trials||[]).map(t=>typeof t==='number'?{at:t,method:HABIT}:t)}
function returnStat(rows){
  if(!rows.length)return {text:'기록 없음',n:0};
  const avg=Math.round(rows.reduce((n,x)=>n+x.min,0)/rows.length),days=new Set(rows.map(x=>day(new Date(x.at)))).size;
  return {text:'평균 '+avg+'분 ('+days+'일 · '+rows.length+'회)',avg,n:rows.length};
}
const ENOUGH=3;
function trialResult(t){
  const span=7*86400000,rows=mealReturns(),before=returnStat(rows.filter(x=>x.at>=t.at-span&&x.at<t.at)),after=returnStat(rows.filter(x=>x.at>=t.at&&x.at<t.at+span));
  let verdict;
  if(before.n<ENOUGH||after.n<ENOUGH)verdict='<small>아직 비교할 근거가 부족해. 시작 전·후 각각 '+ENOUGH+'회 이상 기록이 쌓이면 변화를 보여줄게.</small>';
  else{const d=after.avg-before.avg;verdict='<b>'+(d<0?dur(-d)+' 줄었어':d>0?dur(d)+' 늘었어':'변화 없음')+'</b>'}
  return '<div class="trial"><small>'+day(new Date(t.at))+' 시작'+(t.reason?' · 이유: '+esc(t.reason):'')+'</small><b>'+esc(t.method)+'</b><p>식사 뒤 공부 복귀까지<br>시작 전 7일 '+before.text+'<br>시작 후 7일 '+after.text+'</p>'+verdict+'</div>';
}
function experimentPanel(){
  const [from,to]=bounds(period), counts=new Map();
  for(const x of items().filter(x=>x.regret&&x.end>from&&x.start<to)){let v=counts.get(x.type)||{days:new Set(),hits:0};v.days.add(day(new Date(Math.max(from,x.start))));v.hits++;counts.set(x.type,v)}
  const patterns=[...counts].sort((a,b)=>b[1].days.size-a[1].days.size||b[1].hits-a[1].hits).map(([t,v])=>'<div class="row"><b>'+esc(t)+'</b><span>'+v.days.size+'일 반복 · '+v.hits+'회</span></div>').join('');
  const meals=returnStat(mealReturns().filter(x=>x.at>=from&&x.at<to));
  const trials=trialList().filter(t=>t.at+7*86400000>=from).reverse();
  const active=trialList().some(t=>t.at>Date.now()-7*86400000);
  return '<section class="card"><h2>아쉬웠던 시간, 얼마나 반복됐을까</h2>'+(patterns||'<p class="empty">아쉽다고 표시한 기록이 모이면 반복된 날짜 수와 횟수를 따로 보여줄게.</p>')+
    '<p class="sub">식사 뒤 공부 복귀까지 · '+meals.text+'</p></section>'+
    '<section class="card"><h2>'+(period===30?'이번 달 시도한 방법과 변화':'내가 바꿔본 습관')+'</h2>'+(trials.length?trials.map(trialResult).join(''):'<p class="empty">아직 시도한 방법이 없어.</p>')+
    (active?'<small>시도 중 · 이번 식사 전에 돌아와서 풀 문제 하나만 골라봐.</small>':'<button onclick="tryHabit()">식사 뒤 복귀 습관 7일 시도해보기</button>')+'</section>';
}
function tryHabit(){
  pop('식사 뒤에 바로 못 돌아온 건','<p class="bubble">식사 뒤 공부로 돌아오기까지 시간이 걸렸던 날, 어떤 마음이었어?</p><div class="buttons">'+REASONS.map((r,i)=>'<button onclick="pickHabit('+i+')">'+r+'</button>').join('')+'</div>');
}
function pickHabit(i){
  const lines=['시작이 부담되면 시작을 작게 만들자. 밥 먹으러 가기 전에 돌아와서 풀 오답 하나만 골라둘까?','쉬고 싶은 마음도 맞아. 대신 돌아와서 펼 문제를 미리 골라두면 덜 망설여질 거야.','괜찮아, 써보면서 알아가자. 오답 하나만 미리 골라둬 볼까?'];
  pop('이렇게 해볼까?','<p class="bubble">'+lines[i]+'</p><div class="buttons"><button class="primary" id="startHabit">'+HABIT+' · 7일</button><button onclick="modal.close()">다음에 할래</button></div>');
  $('startHabit').onclick=()=>{s.trials=trialList();if(!s.trials.some(t=>t.at>Date.now()-7*86400000))s.trials.push({at:Date.now(),method:HABIT,reason:REASONS[i]});save();modal.close();render()};
}
// 말 걸기 · 기운 넘칠 때. 숫자는 실제 기록에서만 가져온다.
const CHEERS=['오늘 불태워볼래! 🔥','집중 잘 된다!','방금 한 문제 맞혔어!','오늘 목표 꼭 채울 거야','모모, 응원해줘!'];
function cheer(i){
  const c=config(),m=minutes('공부'),left=Math.max(0,c.goal-m),back=returnsToday();
  const studying=s.running?.type==='공부',now=studying?Math.round((Date.now()-s.running.start)/MINUTE):0;
  const msg=[
    m?'좋아, 그 기세 좋다! 오늘 벌써 '+dur(m)+' 했어. '+(left?'목표까지 '+dur(left)+' 남았어. 한 판 더 가볼까?':'목표는 이미 채웠으니 지금부턴 보너스 판이야!'):'좋아, 그 기세 좋다! 첫 판 바로 시작하자. 나도 연필 깎아둘게.',
    studying?'오, 흐름 탔다! 지금 '+dur(now)+'째야. 이 흐름 그대로 가자. 나는 옆에서 조용히 있을게.':'집중 잘 될 때 바로 앉는 게 최고야. 지금 시작하면 딱이야!',
    '와, 맞혔어?! 앞발 하이파이브 🐾 그 감 살아 있을 때 다음 문제도 가보자!',
    left?'좋아, 약속! 목표까지 '+dur(left)+' 남았어. 하나씩 같이 채우자.':'벌써 채웠어! 오늘 목표 '+dur(c.goal)+' 달성. 남은 시간은 다 보너스야!',
    back?(back>1?'오늘 '+back+'번이나':'오늘 멈췄다가도')+' 다시 책상에 돌아왔잖아. 그 힘이면 충분해. 가자!':m?'오늘 쌓은 '+dur(m)+', 내가 다 봤어. 너 진짜 잘하고 있어. 한 판 더 가자!':'내가 제일 큰 소리로 응원할게! 첫 문제만 펴면 그다음은 같이 가.'
  ][i];
  const go=studying?'계속 달릴게!':i===2?'다음 문제 시작':'공부 시작';
  pop('모모의 응원','<img class="welcome" src="back.webp" alt="'+POSE_ALT.back+'"><p class="bubble">'+msg+'</p><div class="buttons"><button class="primary" id="go">'+go+'</button><button onclick="talk()">다른 말 할래</button></div>');
  $('go').onclick=()=>studying?modal.close():start('공부');
}
