// 노는 시간 타이머: 집중 타이머와 따로, '놀기'를 버튼 하나로 켜고 끈다. 활동은 하나만 진행되므로 놀기를 켜면 공부는 거기서 기록이 끝난다.
// 하루 놀 시간 한도(s.playLimit, 분, 0=없음)를 정하면 다 썼을 때 앱 안에서 한 번 묻고, 앱을 닫아도 푸시로 알려준다.
// '놀기'는 활동 종류에 더해져 시간 분석·지난 기록·일정에도 나오고, 목표 분석에서는 전부 버려진 시간으로 센다.
if(!types.includes('놀기'))types.splice(types.indexOf('기타'),0,'놀기');
const playLimit=()=>Math.max(0,+s.playLimit||0);
function playToday(){const [a,b]=bounds(1);return minutesIn('놀기',a,b)}
// 오늘 끝난 놀기 기록만(ms) — 푸시 시각을 매번 같은 값으로 계산하려고 반올림 없이
function playDoneMs(){const [a,b]=bounds(1);return s.logs.filter(x=>x.type==='놀기').reduce((n,x)=>n+Math.max(0,Math.min(x.end,b)-Math.max(x.start,a)),0)}
function playLeft(){const L=playLimit();return L?L-playToday():null}
function playLine(kind,d={}){
  const p=typeof persona==='function'?persona():'coach';
  return ({
    now:{coach:'노는 중. '+(d.left!=null?'오늘 놀 시간 '+dur(d.left)+' 남았어. 다 쓰면 알려줄게.':'실컷 놀고 와. 끝나면 바로 한 문제 하자.'),
      warm:'잘 노는 것도 필요해. '+(d.left!=null?'오늘은 '+dur(d.left)+' 더 놀 수 있어.':'편하게 놀다 와.'),
      kind:'신나게 놀자! '+(d.left!=null?dur(d.left)+' 남았어!':'다 놀면 같이 공부하자!'),
      smart:'놀기 기록 중. '+(d.left!=null?'잔여 '+dur(d.left)+'.':'끝낼 시각을 정해두면 복귀가 빨라.')},
    over:{coach:'오늘 놀 시간 '+dur(d.limit||0)+' 다 썼어. 이제 책 펴자. 딱 한 문제부터.',
      warm:'오늘 놀 시간을 다 썼어. 아쉬워도 이제 조금씩 돌아와 볼까? 한 문제면 충분해.',
      kind:'놀 시간 끝! 이제 같이 공부하자! 나 책 펴고 기다릴게!',
      smart:'놀기 한도 '+dur(d.limit||0)+' 소진. 공부로 전환해.'},
    card:{coach:'노는 시간도 재야 줄일 수 있어.',warm:'노는 시간도 소중해. 얼마나 놀았는지만 알아두자.',kind:'놀 때도 눌러줘! 내가 같이 세어줄게!',smart:'놀기 시간을 측정하면 공부 시간 손실이 보여.'}
  })[kind][p];
}
function playCard(){
  const r=s.running,on=r?.type==='놀기',m=playToday(),L=playLimit(),over=L&&m>=L;
  return '<section class="card playCard'+(on?' on':'')+'"><div class="row"><h2>🎮 노는 시간</h2><button class="text" onclick="playLimitForm()">'+(L?'한도 바꾸기':'한도 정하기')+'</button></div>'+
    '<span class="metric" id="playNow">'+dur(m)+'</span> <small>'+(L?'/ '+dur(L):'오늘 논 시간')+'</small>'+
    (L?'<div class="bar"><i style="width:'+Math.min(100,m/L*100)+'%;background:'+(over?'#c9785a':'#d9b26a')+'"></i></div><small>'+(over?'오늘 놀 시간을 '+dur(m-L)+' 넘었어':'남은 놀 시간 '+dur(L-m))+'</small>':'<small>'+playLine('card')+'</small>')+
    '<div class="buttons" style="margin-top:10px">'+(on?'<button class="primary" onclick="start(\'공부\')">📚 그만 놀고 공부하기</button><button onclick="stop()">놀기 끝</button>':'<button onclick="start(\'놀기\')">🎮 놀기 시작</button>')+'</div></section>';
}
function playLimitForm(){
  const L=playLimit();
  pop('🎮 하루 놀 시간','<p class="bubble">'+({coach:'하루에 놀 시간을 정해 둬. 다 쓰면 내가 알려줄게.',warm:'노는 시간을 아예 없애진 말자. 하루에 이만큼은 편히 놀아도 돼.',kind:'하루에 얼마나 놀 거야? 다 쓰면 내가 콕 찔러줄게!',smart:'일일 놀기 한도를 설정해. 초과 시 알림.'}[typeof persona==='function'?persona():'coach'])+'</p>'+
    '<form id="plF"><label>하루 놀 시간<select id="plS">'+[0,30,60,90,120,180,240].map(n=>'<option value="'+n+'"'+(n===L?' selected':'')+'>'+(n?dur(n):'정하지 않기')+'</option>').join('')+'</select></label><button class="primary">저장하기</button></form>');
  $('plF').onsubmit=e=>{e.preventDefault();s.playLimit=+$('plS').value;if(s.running?.type==='놀기'){delete s.running.playAsked;delete s.running.playSnooze}save();modal.close();render()};
}
// 공부방: 오늘의 공부 목표 카드 아래에 넣는다
const baseHomePlay=home;
home=function(){
  const html=baseHomePlay(),card=playCard(),i=html.indexOf('</section></div>',html.indexOf('오늘의 공부 목표'));
  return i<0?html+card:html.slice(0,i+16)+card+html.slice(i+16);
};
const baseEncouragementPlay=encouragement;
encouragement=function(){
  if(s.running?.type!=='놀기')return baseEncouragementPlay();
  const L=playLimit(),left=playLeft();
  return L&&left<=0?playLine('over',{limit:L}):playLine('now',{left:L?left:null});
};
// 한도를 다 쓰면 앱 안에서 한 번 묻는다(10분만 더 → 10분 뒤 다시)
function checkPlay(){
  const r=s.running,L=playLimit();if(r?.type!=='놀기'||!L||modal.open||document.hidden)return;
  if(playToday()<L||r.playOk||(r.playSnooze&&Date.now()<r.playSnooze)||(r.playAsked&&!r.playSnooze))return;
  r.playAsked=true;delete r.playSnooze;save();
  pop('놀 시간 다 썼어','<img class="welcome" src="study.webp" alt="'+POSE_ALT.study+'"><p class="bubble">'+playLine('over',{limit:L})+'</p><div class="buttons"><button class="primary" id="plStudy">📚 공부 시작</button><button id="plMore">10분만 더</button><button id="plOk">오늘은 그냥 놀래</button></div>');
  $('plStudy').onclick=()=>start('공부');
  $('plMore').onclick=()=>{if(s.running)s.running.playSnooze=Date.now()+10*MINUTE;save();modal.close();render()};
  $('plOk').onclick=()=>{if(s.running)s.running.playOk=true;save();modal.close();render()};
}
setInterval(()=>{checkPlay();const el=$('playNow');if(el&&s.running?.type==='놀기')el.textContent=dur(playToday())},5000);
document.addEventListener('visibilitychange',()=>setTimeout(checkPlay,900));
// 앱을 닫아도: 한도를 다 쓰는 시각(또는 10분만 더 끝나는 시각)에 푸시
const basePushShotsPlay=pushShots;
pushShots=function(){
  const list=basePushShotsPlay(),r=s.running,L=playLimit();
  if(r?.type==='놀기'&&L&&!r.playOk){
    const at=r.playSnooze||Math.max(r.start,bounds(1)[0])+Math.max(0,L*MINUTE-playDoneMs());
    if(at>Date.now()+5000)list.push({at,title:'하루짝 · 모모',tag:'play',body:playLine('over',{limit:L})});
  }
  return list.sort((a,b)=>a.at-b.at).slice(0,30);
};
document.head.insertAdjacentHTML('beforeend','<style>.playCard.on{border-color:#e2c27c;background:#fffaf0}.playCard .metric{font-size:26px}</style>');
