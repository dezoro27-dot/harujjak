// 노는 시간 타이머: 집중 타이머와 따로, '놀기'를 버튼 하나로 켜고 끈다. 활동은 하나만 진행되므로 놀기를 켜면 공부는 거기서 기록이 끝난다.
// 하루 놀 시간 한도(s.playLimit, 분, 0=없음)를 정하면 다 썼을 때 앱 안에서 한 번 묻고, 앱을 닫아도 푸시로 알려준다.
// '놀기'는 활동 종류에 더해져 시간 분석·지난 기록·일정에도 나오고, 목표 분석에서는 전부 버려진 시간으로 센다.
if(!types.includes('놀기'))types.splice(types.indexOf('기타'),0,'놀기');
const playLimit=()=>Math.max(0,+s.playLimit||0);
const playWarn=()=>s.playWarn==null?30:Math.max(0,+s.playWarn||0);
const playWarnLine=(k)=>playLine(k>=2?'warn2':'warn1',{v:dur(k*playWarn())});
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
    left:{coach:'남은 놀 시간 '+d.v,warm:'아직 '+d.v+' 더 놀아도 돼',kind:d.v+' 더 놀 수 있어!',smart:'잔여 '+d.v},
    overBy:{coach:'오늘 놀 시간을 '+d.v+' 넘었어',warm:'놀 시간을 '+d.v+' 넘겼어. 괜찮아, 지금 돌아오면 돼',kind:d.v+' 넘었어! 이제 책 펴자!',smart:'한도 초과 +'+d.v},
    title:{coach:'놀 시간 다 썼어',warm:'오늘 놀 시간이 끝났어',kind:'놀 시간 끝!',smart:'놀기 한도 소진'},
    bStudy:{coach:'📚 공부 시작',warm:'📚 천천히 돌아갈게',kind:'📚 같이 공부하자!',smart:'📚 공부 전환'},
    bMore:{coach:'10분만 더',warm:'10분만 더 쉴래',kind:'10분만 더 놀래!',smart:'10분 연장'},
    bOk:{coach:'오늘은 그냥 놀래',warm:'오늘은 푹 쉴래',kind:'오늘은 그냥 놀래!',smart:'오늘 한도 무시'},
    more:{coach:'좋아, 10분 뒤에 다시 부를게.',warm:'응, 10분 더 쉬어. 그다음에 같이 하자.',kind:'10분 더! 10분 뒤에 꼭 와야 해!',smart:'10분 후 재알림.'},
    ok:{coach:'알겠어. 오늘은 쉬고, 내일 첫 한 문제는 꼭 같이 하자.',warm:'오늘은 쉬어가는 날로 하자. 그것도 필요할 때가 있어.',kind:'알겠어! 오늘은 실컷 놀고 내일 같이 하자!',smart:'한도 알림 중지. 30분 경고는 계속 보내.'},
    back:{coach:'잘 돌아왔어. 논 만큼 여기서 채우자.',warm:'돌아와줘서 고마워. 천천히 시작하자.',kind:'돌아왔다! 최고야! 같이 하자!',smart:'놀기 → 공부 전환 완료. 첫 25분 시작해.'},
    stopBtn:{coach:'📚 그만 놀고 공부하기',warm:'📚 이제 공부하러 갈게',kind:'📚 이제 공부할래!',smart:'📚 공부로 전환'},
    warn1:{coach:'놀기 '+d.v+'째야. 이제 그만 놀고 책 펴자.',warm:'놀기 '+d.v+'째야. 충분히 쉬었으면 이제 돌아올까?',kind:d.v+'째 놀고 있어! 이제 그만 놀고 같이 공부하자!',smart:'놀기 '+d.v+' 경과. 공부로 전환해.'},
    warn2:{coach:'벌써 '+d.v+'째 놀고 있어. 지금 멈추고 한 문제만 하자.',warm:'벌써 '+d.v+' 지났어. 아쉬워도 지금 멈추는 게 내일의 너를 돕는 거야.',kind:d.v+'이나 놀았어! 진짜 이제 그만~ 책 펴자!',smart:'놀기 '+d.v+' 경과. 손실 누적 중. 즉시 전환해.'},
    warnTitle:{coach:'⏰ 그만 놀 시간',warm:'⏰ 이제 돌아올까?',kind:'⏰ 그만 놀자!',smart:'⏰ 놀기 경고'},
    bLater:{coach:'조금만 더',warm:'조금만 더 쉴게',kind:'조금만 더!',smart:'계속'},
    card:{coach:'노는 시간도 재야 줄일 수 있어.',warm:'노는 시간도 소중해. 얼마나 놀았는지만 알아두자.',kind:'놀 때도 눌러줘! 내가 같이 세어줄게!',smart:'놀기 시간을 측정하면 공부 시간 손실이 보여.'}
  })[kind][p];
}
function playCard(){
  const r=s.running,on=r?.type==='놀기',m=playToday(),L=playLimit(),over=L&&m>=L;
  return '<section class="card playCard'+(on?' on':'')+'"><div class="row"><h2>🎮 노는 시간</h2><button class="text" onclick="playLimitForm()">'+(L?'한도 바꾸기':'한도 정하기')+'</button></div>'+
    (on?'<div class="timer playTimer" id="playClock">00:00:00</div><small>오늘 논 시간 <b id="playNow">'+dur(m)+'</b>'+(L?' / '+dur(L):'')+'</small>':'<span class="metric" id="playNow">'+dur(m)+'</span> <small>'+(L?'/ '+dur(L):'오늘 논 시간')+'</small>')+
    (L?'<div class="bar"><i style="width:'+Math.min(100,m/L*100)+'%;background:'+(over?'#c9785a':'#d9b26a')+'"></i></div><small>'+(over?playLine('overBy',{v:dur(m-L)}):playLine('left',{v:dur(L-m)}))+'</small>':'<small>'+playLine('card')+'</small>')+
    '<div class="buttons" style="margin-top:10px">'+(on?'<button class="primary" onclick="start(\'공부\')">'+playLine('stopBtn')+'</button><button onclick="stop()">놀기 끝</button>':'<button onclick="start(\'놀기\')">🎮 놀기 시작</button>')+'</div></section>';
}
function playLimitForm(){
  const L=playLimit();
  pop('🎮 하루 놀 시간','<p class="bubble">'+({coach:'하루에 놀 시간을 정해 둬. 다 쓰면 내가 알려줄게.',warm:'노는 시간을 아예 없애진 말자. 하루에 이만큼은 편히 놀아도 돼.',kind:'하루에 얼마나 놀 거야? 다 쓰면 내가 콕 찔러줄게!',smart:'일일 놀기 한도를 설정해. 초과 시 알림.'}[typeof persona==='function'?persona():'coach'])+'</p>'+
    '<form id="plF"><label>하루 놀 시간<select id="plS">'+[0,30,60,90,120,180,240].map(n=>'<option value="'+n+'"'+(n===L?' selected':'')+'>'+(n?dur(n):'정하지 않기')+'</option>').join('')+'</select></label><label>그만 놀라는 알림<select id="pwS">'+[0,15,30,60].map(n=>'<option value="'+n+'"'+(n===playWarn()?' selected':'')+'>'+(n?'놀기 '+dur(n)+'마다':'끄기')+'</option>').join('')+'</select></label><small>놀기를 켜 두면 이 간격마다 알려줘. 앱을 닫아도 푸시로 와.</small><button class="primary">저장하기</button></form>');
  $('plF').onsubmit=e=>{e.preventDefault();s.playLimit=+$('plS').value;s.playWarn=+$('pwS').value;if(s.running?.type==='놀기'){delete s.running.playAsked;delete s.running.playSnooze}save();modal.close();render()};
}
// 공부방: 오늘의 공부 목표 카드 아래에 넣는다
const baseHomePlay=home;
home=function(){
  let html=baseHomePlay();
  if(s.running?.type==='놀기')html=html.replace('<span class="chip">놀기</span>','<span class="chip">시작 전</span>').replace('<button class="primary" onclick="stop()">■ 기록 마치기</button>','<button class="primary" onclick="start(\'공부\')">▷ 공부 시작</button>');
  const card=playCard(),i=html.indexOf('</section></div>',html.indexOf('오늘의 공부 목표'));
  return i<0?html+card:html.slice(0,i+16)+card+html.slice(i+16);
};
const baseEncouragementPlay=encouragement;
encouragement=function(){
  const r=s.running;if(r?.type==='공부'&&r.fromPlay&&Date.now()-r.fromPlay<10*MINUTE)return playLine('back');
  if(r?.type!=='놀기')return baseEncouragementPlay();
  const L=playLimit(),left=playLeft();
  return L&&left<=0?playLine('over',{limit:L}):playLine('now',{left:L?left:null});
};
// 한도를 다 쓰면 앱 안에서 한 번 묻는다(10분만 더 → 10분 뒤 다시)
function checkPlay(){
  const r=s.running,L=playLimit();if(r?.type!=='놀기'||!L||modal.open||document.hidden)return;
  if(playToday()<L||r.playOk||(r.playSnooze&&Date.now()<r.playSnooze)||(r.playAsked&&!r.playSnooze))return;
  r.playAsked=true;delete r.playSnooze;save();
  pop(playLine('title'),'<img class="welcome" src="study.webp" alt="'+POSE_ALT.study+'"><p class="bubble">'+playLine('over',{limit:L})+'</p><div class="buttons"><button class="primary" id="plStudy">'+playLine('bStudy')+'</button><button id="plMore">'+playLine('bMore')+'</button><button id="plOk">'+playLine('bOk')+'</button></div>');
  $('plStudy').onclick=()=>start('공부');
  $('plMore').onclick=()=>{if(s.running)s.running.playSnooze=Date.now()+10*MINUTE;save();render();playSay('more')};
  $('plOk').onclick=()=>{if(s.running)s.running.playOk=true;save();render();playSay('ok')};
}
// 고른 뒤 모모 한마디(2.5초 뒤 저절로 닫힘)
function playSay(k){pop('🐶 모모','<p class="bubble">'+playLine(k)+'</p><div class="buttons"><button class="primary" onclick="modal.close()">응</button></div>');const h=$('sheet').innerHTML;setTimeout(()=>{if(modal.open&&$('sheet').innerHTML===h)modal.close()},2500)}
// 놀다가 공부로 돌아오면 10분 동안 모모가 반겨준다
const baseStartPlay=start;
start=function(type,label){
  const wasPlay=s.running?.type==='놀기';baseStartPlay(type,label);
  if(wasPlay&&type==='공부'&&s.running?.type==='공부'){s.running.fromPlay=Date.now();save();render()}
};
// 놀기 경고: 정한 간격(기본 30분)마다. 앱이 열려 있으면 창으로, 닫혀 있으면 푸시로.
function checkPlayWarn(){
  const r=s.running,W=playWarn()*MINUTE;if(r?.type!=='놀기'||!W||modal.open||document.hidden)return;
  const k=Math.floor((Date.now()-r.start)/W);if(k<1||(r.warned||0)>=k)return;
  r.warned=k;save();
  pop(playLine('warnTitle'),'<img class="welcome" src="study.webp" alt="'+POSE_ALT.study+'"><p class="bubble">'+playWarnLine(k)+'</p><div class="buttons"><button class="primary" id="pwStudy">'+playLine('bStudy')+'</button><button id="pwLater">'+playLine('bLater')+'</button></div>');
  $('pwStudy').onclick=()=>start('공부');$('pwLater').onclick=()=>modal.close();
}
const baseTickPlay=tick;
tick=function(){
  baseTickPlay();const r=s.running;if(r?.type!=='놀기')return;
  const t=$('timer');if(t)t.textContent='00:00:00';
  const c=$('playClock');if(c){const v=Math.max(0,Math.floor((Date.now()-r.start)/1000));c.textContent=[Math.floor(v/3600),Math.floor(v/60)%60,v%60].map(n=>String(n).padStart(2,'0')).join(':')}
};
setInterval(()=>{checkPlayWarn();checkPlay();const el=$('playNow');if(el&&s.running?.type==='놀기')el.textContent=dur(playToday())},5000);
document.addEventListener('visibilitychange',()=>setTimeout(checkPlay,900));
// 앱을 닫아도: 한도를 다 쓰는 시각(또는 10분만 더 끝나는 시각)에 푸시
const basePushShotsPlay=pushShots;
pushShots=function(){
  const list=basePushShotsPlay(),r=s.running,L=playLimit();
  if(r?.type==='놀기'&&L&&!r.playOk){
    const at=r.playSnooze||Math.max(r.start,bounds(1)[0])+Math.max(0,L*MINUTE-playDoneMs());
    if(at>Date.now()+5000)list.push({at,title:'하루짝 · 모모',tag:'play',body:playLine('over',{limit:L})});
  }
  const W=playWarn()*MINUTE;
  if(r?.type==='놀기'&&W){let k=Math.max(1,Math.floor((Date.now()+5000-r.start)/W)+1);for(let i=0;i<3;i++,k++){const at=r.start+k*W;if(!list.some(x=>x.tag==='play'&&Math.abs(x.at-at)<2*MINUTE))list.push({at,title:'하루짝 · 모모',tag:'play-warn',body:playWarnLine(k)})}}
  return list.sort((a,b)=>a.at-b.at).slice(0,30);
};
document.head.insertAdjacentHTML('beforeend','<style>.playCard.on{border-color:#e2c27c;background:#fffaf0}.playCard .metric{font-size:26px}.playTimer{color:#a8743a}</style>');
