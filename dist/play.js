// 노는 시간 타이머: 집중 타이머와 따로, '놀기'를 버튼 하나로 켜고 끈다. 활동은 하나만 진행되므로 놀기를 켜면 공부는 거기서 기록이 끝난다.
// 하루 놀 시간 한도(s.playLimitHist 날짜별, 분, 0=없음)를 정하면 다 썼을 때 앱 안에서 한 번 묻고, 앱을 닫아도 푸시로 알려준다.
// '놀기'는 활동 종류에 더해져 시간 분석·지난 기록·일정에도 나오고, 목표 분석에서는 전부 버려진 시간으로 센다.
if(!types.includes('놀기'))types.splice(types.indexOf('기타'),0,'놀기');
function playHist(){if(!Array.isArray(s.playLimitHist)){s.playLimitHist=+s.playLimit>0?[{from:day(),min:+s.playLimit}]:[]}return s.playLimitHist}
function playLimitOn(d){let v=0;for(const x of playHist())if(x.from<=d)v=x.min;return Math.max(0,+v||0)}
const playLimit=()=>playLimitOn(day());
const playPending=()=>playHist().find(x=>x.from>day());
const playWarn=()=>[15,30,60].includes(+s.playWarn)?+s.playWarn:30;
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
    '<form id="plF"><label>하루 놀 시간<select id="plS">'+[0,30,60,90,120,180,240].map(n=>'<option value="'+n+'"'+(n===L?' selected':'')+'>'+(n?dur(n):'정하지 않기')+'</option>').join('')+'</select></label><label>그만 놀라는 알림<select id="pwS">'+[15,30,60].map(n=>'<option value="'+n+'"'+(n===playWarn()?' selected':'')+'>놀기 '+dur(n)+'마다</option>').join('')+'</select></label><small>놀기를 켜 두면 이 간격마다 알려줘. 앱을 닫아도 푸시로 와.</small><p class="strictNote">🔒 한도를 줄이는 건 바로, 늘리거나 없애는 건 내일부터 적용돼. 한도를 넘긴 30분마다 쿠키 1개씩 빠져.'+(playPending()?'<br>내일부터: '+(playPending().min?dur(playPending().min):'정하지 않음'):'')+'</p><button class="primary">저장하기</button></form>');
  $('plF').onsubmit=e=>{e.preventDefault();const v=+$('plS').value,cur=playLimit(),h=playHist().filter(x=>x.from<=day()),tom=addDays(day(),1);
    if(cur&&(v===0||v>cur)){if(v!==cur)h.push({from:tom,min:v})}else{const i=h.findIndex(x=>x.from===day());if(i>=0)h.splice(i,1);h.push({from:day(),min:v})}
    s.playLimitHist=h;delete s.playLimit;s.playWarn=+$('pwS').value;if(s.running?.type==='놀기'){delete s.running.playAsked;delete s.running.playSnooze}save();modal.close();render()};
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
  if(playToday()<L||(r.playSnooze&&Date.now()<r.playSnooze)||(r.playAsked&&!r.playSnooze))return;
  r.playAsked=true;delete r.playSnooze;save();
  pop(playLine('title'),'<img class="welcome" src="study.webp" alt="'+POSE_ALT.study+'"><p class="bubble">'+playLine('over',{limit:L})+'</p><p class="strictNote">🍪 지금부터 30분 더 놀 때마다 쿠키 1개씩 빠져.</p><div class="buttons"><button class="primary" id="plStudy">'+playLine('bStudy')+'</button><button id="plMore">'+playLine('bLater')+'</button></div>');
  $('plStudy').onclick=()=>start('공부');
  $('plMore').onclick=()=>{if(s.running)s.running.playSnooze=Date.now()+10*MINUTE;save();render();playSay('more')};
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
  if(r?.type==='놀기'&&L){
    const at=r.playSnooze||Math.max(r.start,bounds(1)[0])+Math.max(0,L*MINUTE-playDoneMs());
    if(at>Date.now()+5000)list.push({at,title:'하루짝 · 모모',tag:'play',body:playLine('over',{limit:L})});
  }
  const W=playWarn()*MINUTE;
  if(r?.type==='놀기'&&W){let k=Math.max(1,Math.floor((Date.now()+5000-r.start)/W)+1);for(let i=0;i<3;i++,k++){const at=r.start+k*W;if(!list.some(x=>x.tag==='play'&&Math.abs(x.at-at)<2*MINUTE))list.push({at,title:'하루짝 · 모모',tag:'play-warn',body:playWarnLine(k)})}}
  return list.sort((a,b)=>a.at-b.at).slice(0,30);
};
document.head.insertAdjacentHTML('beforeend','<style>.playCard.on{border-color:#e2c27c;background:#fffaf0}.playCard .metric{font-size:26px}.playTimer{color:#a8743a}</style>');

// ── 엄격 관리 ──────────────────────────────────────────────
// 1) 쿠키 차감: 그날 한도를 넘겨 논 시간이 30분 찰 때마다 쿠키 1개. 기록에서 매번 다시 계산한다(고쳐도 늘 맞게).
function playPenaltyEvents(at=Date.now()){
  const h=playHist();if(!h.length)return [];
  const ev=[],P=30*MINUTE,last=day(new Date(at));
  for(let d=h[0].from;d<=last;d=addDays(d,1)){
    const L=playLimitOn(d)*MINUTE;if(!L)continue;
    const a=+new Date(d+'T00:00'),b=Math.min(+new Date(addDays(d,1)+'T00:00'),at);
    const iv=items().filter(x=>x.type==='놀기'&&x.end>a&&x.start<b).map(x=>[Math.max(a,x.start),Math.min(b,x.end)]).sort((p,q)=>p[0]-q[0]);
    let end=0,tot=0,k=0;
    for(const [s0,e0] of iv){const s1=Math.max(s0,end);if(e0<=s1)continue;
      while(tot+(e0-s1)>=L+(k+1)*P){k++;ev.push({at:s1+(L+k*P-tot),kind:'penalty'})}
      tot+=e0-s1;end=Math.max(end,e0)}
  }
  return ev;
}
const playPenaltyToday=()=>playPenaltyEvents().filter(e=>day(new Date(e.at))===day()).length;
const baseSnackTotalsPlay=snackTotals;
snackTotals=function(records,history,at=Date.now()){
  const t=baseSnackTotalsPlay(records,history,at);t.penalty=playPenaltyEvents(at).length;t.balance-=t.penalty;return t;
};
if(typeof cookieEvents==='function'){const baseCookieEventsPlay=cookieEvents;cookieEvents=function(){return baseCookieEventsPlay().concat(playPenaltyEvents()).sort((x,y)=>y.at-x.at)}}
// 카드에 오늘 빠진 쿠키
const basePlayCardStrict=playCard;
playCard=function(){const n=playPenaltyToday(),html=basePlayCardStrict();return n?html.replace('</section>','<p class="strictNote">🍪 오늘 한도를 넘겨서 쿠키 '+n+'개가 빠졌어.</p></section>'):html};

// 2) 놀기 기록은 지우거나 줄이거나 다른 활동으로 바꿀 수 없다(늘리는 건 된다)
const baseEditEntryPlay=editEntry;
editEntry=function(kind,i){
  baseEditEntryPlay(kind,i);
  const x=kind==='log'&&i>=0?s.logs[i]:null;if(!x||x.type!=='놀기')return;
  $('eDel')?.remove();
  $('editEntry').insertAdjacentHTML('afterbegin','<p class="strictNote">🔒 놀기 기록은 지우거나 줄일 수 없어. 시각을 옮기거나 늘리는 건 돼.</p>');
  const form=$('editEntry'),orig=form.onsubmit,old=x.end-x.start;
  form.onsubmit=e=>{e.preventDefault();
    if($('eKind').value!=='놀기'){$('eErr').textContent='놀기 기록은 다른 활동으로 바꿀 수 없어.';return}
    if(+$('eLen').value*MINUTE<old-59000){$('eErr').textContent='놀기 기록은 줄일 수 없어. '+dur(Math.round(old/MINUTE))+'보다 짧게는 안 돼.';return}
    orig(e)};
};

// 3) 기록 없는 시간: 마지막 기록이 끝난 뒤 30분 넘게 아무 기록이 없으면(잘 시간 전, 오늘, 8시간 이내) 다음에 앱을 열 때 뭐 했는지 묻는다.
//    답할 때까지 앱을 열 때마다 다시 묻는다. 고른 활동으로 그 시간을 채운다.
function playGap(){
  const ends=s.logs.map(x=>x.end).filter(Number.isFinite);if(!ends.length)return null;
  const a=Math.max(...ends),b=s.running?s.running.start:Date.now();
  if(day(new Date(a))!==day()||new Date(a).getHours()<6)return null;
  const bed=bedtime(s.bed||'23:00',a),e=Math.min(b,bed);
  if(a>=bed||e-a<30*MINUTE||b-a>8*3600000)return null;
  if(s.logs.some(x=>x.start<e&&x.end>a))return null;
  return {a,b:e};
}
const GAP_TYPES=[['놀기','🎮 놀았어'],['휴식','☕ 쉬었어'],['식사','🍚 밥 먹었어'],['이동','🚶 이동했어'],['공부','📚 공부했어'],['기타','✏️ 다른 일']];
function askGap(){
  if(modal.open||document.hidden)return;const g=playGap();if(!g)return;
  const d=dur(Math.round((g.b-g.a)/MINUTE)),p=typeof persona==='function'?persona():'coach';
  pop(({coach:'⏳ 빈 시간이 있어',warm:'⏳ 그동안 어떻게 지냈어?',kind:'⏳ 어디 갔었어?',smart:'⏳ 미기록 구간'})[p],'<p class="bubble">'+({
    coach:clock(g.a)+'부터 '+clock(g.b)+'까지 '+d+' 동안 기록이 없어. 그동안 뭐 했어?',
    warm:clock(g.a)+'부터 '+clock(g.b)+'까지 '+d+'가 비어 있어. 솔직하게 알려주면 돼. 혼내려는 거 아니야.',
    kind:clock(g.a)+'~'+clock(g.b)+', '+d+' 동안 뭐 했어? 알려줘!',
    smart:clock(g.a)+'~'+clock(g.b)+' 미기록 '+d+'. 활동을 골라.'})[p].replace(d+'가',d+'이')+'</p>'+
    '<div class="buttons gapBtns">'+GAP_TYPES.map(([t,l])=>'<button data-gap="'+t+'"'+(t==='놀기'?' class="primary"':'')+'>'+l+'</button>').join('')+'</div><small>🔒 답할 때까지 앱을 열 때마다 물어볼게.</small>');
  document.querySelectorAll('[data-gap]').forEach(btn=>btn.onclick=()=>{
    const now=playGap();if(!now||now.a!==g.a){modal.close();return}
    const o={type:btn.dataset.gap,start:now.a,end:now.b};if(o.type==='기타')o.label='기록 없던 시간';
    s.logs.push(o);s.logs.sort((p,q)=>p.start-q.start);save();modal.close();render();
  });
}
document.addEventListener('visibilitychange',()=>setTimeout(askGap,1500));
setTimeout(askGap,2500);
document.head.insertAdjacentHTML('beforeend','<style>.strictNote{font-size:13px;color:#8a5a2b;background:#fbf1e1;border-radius:10px;padding:8px 10px;margin:8px 0}.gapBtns button{flex:1 1 40%}</style>');
