// 1) 공부 5시간을 못 채운 날: 하루 마감 창과, 다음 날 처음 열 때 모모가 걱정·격려·엄한 말을 한다.
// 2) 하루 노는 시간 3시간 이상: 도깨비가 나타난다. 그 뒤로 공부 1시간을 하면 쫓아낼 수 있다(그날 안에).
const LOW_STUDY=300,DK_PLAY=180,DK_CHASE=60;
function studyOn(d){const a=+new Date(d+'T00:00'),b=+new Date(addDays(d,1)+'T00:00');return minutesIn('공부',a,b)}
function lowLines(m,w){
  const d=dur(m),short=dur(LOW_STUDY-m),p=typeof persona==='function'?persona():'coach';
  return ({
    coach:[w+' 공부 '+d+'. 5시간을 못 채웠어. 솔직히 좀 걱정돼.','그래도 0은 아니야. 내일 첫 1시간만 아침에 끝내 두면 흐름이 달라져.','하지만 이렇게 하루하루 밀리면 시험은 기다려주지 않아. 내일은 5시간, 핑계 없이 채우자.'],
    warm:[w+' '+d+'밖에 못 했네. 혹시 어디 힘든 데 있는 건 아니지? 네가 걱정돼.',w+' 못 한 건 괜찮아. 내일 다시 앉으면 돼. 나는 네가 해낼 거라고 믿어.','그래도 이건 말해야겠어. 계속 이러면 나중에 네가 제일 힘들어져. 내일은 꼭 5시간 채우자.'],
    kind:[w+' '+d+'... 5시간 못 채웠어. 나 조금 걱정돼!','그래도 괜찮아! 내일은 같이 5시간 채우자! 나 옆에서 응원할게!','근데 진짜로! 내일도 이러면 나 삐질 거야. 약속해!'],
    smart:[w+' 공부 '+d+'. 기준 5시간 대비 '+short+' 부족.','부족분은 내일 오전 블록에 먼저 배치하면 회복 가능해.','이 추세가 일주일 이어지면 '+dur((LOW_STUDY-m)*7)+' 손실이야. 내일은 5시간 이상 확보해.']
  })[p].map(x=>w==='어제'?x.replace(/내일/g,'오늘'):x);
}
function lowBox(m,w){const [a,b,c]=lowLines(m,w);return '<div class="lowBox"><p><b>😟</b>'+a+'</p><p><b>💪</b>'+b+'</p><p class="stern"><b>😠</b>'+c+'</p></div>'}
// 하루 마감 창
const baseDiaryLow=diary;
diary=function(){
  baseDiaryLow();const m=minutes('공부');
  if(m<LOW_STUDY){const b=$('sheet').querySelector('.bubble');if(b)b.insertAdjacentHTML('afterend',lowBox(m,'오늘'))}
};
// 다음 날 처음 열 때(하루 한 번): 어제 5시간 못 채웠으면
function checkYesterday(){
  if(modal.open||document.hidden)return;const y=addDays(day(),-1);if(ui.lowSeen===day())return;
  const first=s.logs.length?day(new Date(Math.min(...s.logs.map(x=>x.start)))):null;
  ui.lowSeen=day();saveUi();if(!first||first>y)return;
  const m=studyOn(y);if(m>=LOW_STUDY)return;
  pop('어제 공부 '+dur(m),'<img class="welcome" src="study.webp" alt="'+POSE_ALT.study+'">'+lowBox(m,'어제')+'<div class="buttons"><button class="primary" onclick="start(\'공부\')">📚 지금 바로 시작</button><button onclick="modal.close()">알겠어</button></div>');
}

// ── 도깨비 ──
const DK_SVG='<svg class="dkSvg" viewBox="0 0 140 150" aria-hidden="true">'+
  '<g class="dkClub"><rect x="104" y="44" width="12" height="62" rx="6" fill="#8a5a2b" transform="rotate(18 110 75)"/><ellipse cx="118" cy="44" rx="15" ry="22" fill="#a86a32" transform="rotate(18 118 44)"/><circle cx="112" cy="34" r="3" fill="#f2d35b"/><circle cx="123" cy="42" r="3" fill="#f2d35b"/><circle cx="115" cy="52" r="3" fill="#f2d35b"/></g>'+
  '<path d="M70 6 L80 34 L60 34 Z" fill="#f2d35b" stroke="#c9a12f" stroke-width="2"/>'+
  '<ellipse cx="68" cy="128" rx="34" ry="18" fill="#f2d35b"/><path d="M40 124 l8 10 M56 128 l6 10 M74 128 l-2 10 M90 124 l-6 10" stroke="#3b3b3b" stroke-width="4" stroke-linecap="round"/>'+
  '<circle cx="68" cy="72" r="42" fill="#e5675a"/>'+
  '<path d="M30 52 q8-22 26-22 q-6 8-2 14 q8-14 26-12 q-4 6 2 12 q10-8 20 2 q-14 0-20 8" fill="#3b3b3b"/>'+
  '<path d="M42 60 l18 6 M94 60 l-18 6" stroke="#3b3b3b" stroke-width="5" stroke-linecap="round"/>'+
  '<circle cx="53" cy="74" r="10" fill="#fff"/><circle cx="83" cy="74" r="10" fill="#fff"/><circle class="dkEye" cx="55" cy="76" r="5" fill="#222"/><circle class="dkEye" cx="85" cy="76" r="5" fill="#222"/>'+
  '<path d="M48 96 q20 16 40 0" fill="#7a2a24"/><path d="M54 97 l4 9 l4-8 M74 98 l4 8 l4-9" fill="#fff"/>'+
  '<circle cx="38" cy="90" r="6" fill="#f29a8c" opacity=".7"/><circle cx="98" cy="90" r="6" fill="#f29a8c" opacity=".7"/></svg>';
// 오늘 놀기 누적이 3시간을 넘긴 시각(없으면 null)
function dkAppear(){
  const [a,b]=bounds(1),now=Math.min(b,Date.now()),L=DK_PLAY*MINUTE;
  const iv=items().filter(x=>x.type==='놀기'&&x.end>a&&x.start<now).map(x=>[Math.max(a,x.start),Math.min(now,x.end)]).sort((p,q)=>p[0]-q[0]);
  let end=0,tot=0;for(const [s0,e0] of iv){const s1=Math.max(s0,end);if(e0<=s1)continue;if(tot+(e0-s1)>=L)return s1+(L-tot);tot+=e0-s1;end=Math.max(end,e0)}
  return null;
}
function dkState(){const at=dkAppear();if(!at)return null;const chased=minutesIn('공부',at,bounds(1)[1]);return {at,chased,gone:chased>=DK_CHASE}}
function dkMomo(){const p=typeof persona==='function'?persona():'coach';
  return ({coach:'도깨비가 왔어! 공부 1시간 하면 쫓아낼 수 있어. 지금 바로 시작하자.',warm:'무서워하지 마, 내가 옆에 있을게. 같이 공부 1시간만 하면 도깨비는 도망가.',kind:'으악 도깨비다! 공부 1시간 하면 쫓아낼 수 있대! 같이 하자!',smart:'도깨비 퇴치 조건: 이후 공부 60분. 즉시 시작해.'})[p]}
function dkGoneLine(){const p=typeof persona==='function'?persona():'coach';
  return ({coach:'공부 1시간으로 도깨비를 쫓아냈어. 이 기세로 계속 가자.',warm:'해냈어. 도깨비도 네 끈기에 놀라서 도망갔어. 정말 대견해.',kind:'도깨비 퇴치 성공! 최고야! 🎉',smart:'도깨비 퇴치 완료. 오늘 남은 시간도 공부로 채워.'})[p]}
const DK_SAY='흐흐흐~ 오늘 놀기만 3시간 넘게 했구나! 공부 안 하는 아이 방엔 도깨비가 눌러산다~ 방망이 뚝딱!';
function dkCard(){
  const st=dkState();if(!st)return '';
  if(st.gone)return '<section class="card dkCard gone"><div class="row"><b>🎉 도깨비를 쫓아냈어!</b></div><small>'+dkGoneLine()+'</small></section>';
  return '<section class="card dkCard"><div class="dkTop">'+DK_SVG+'<div><h2>👹 도깨비가 나타났어!</h2><p class="dkSay">'+DK_SAY+'</p></div></div><p class="bubble">'+dkMomo()+'</p>'+
    '<div class="row"><small>도깨비 쫓아내기 · 공부</small><b>'+dur(st.chased)+' / 1시간</b></div><div class="bar"><i style="width:'+Math.min(100,st.chased/DK_CHASE*100)+'%"></i></div>'+
    (s.running?.type==='공부'?'<small>공부 중이야. 이대로 '+dur(DK_CHASE-st.chased)+'만 더 하면 쫓아낼 수 있어.</small>':'<button class="primary" onclick="start(\'공부\')">📚 공부해서 쫓아내기</button>')+'</section>';
}
const baseHomeDk=home;
home=function(){
  let html=baseHomeDk();const st=dkState();
  if(st&&!st.gone)html=html.replace('<section class="hero">','<section class="hero dkHere"><div class="dkPeek">'+DK_SVG+'</div>');
  const card=dkCard(),i=html.indexOf('<div class="grid">');
  return card&&i>=0?html.slice(0,i)+card+html.slice(i):html;
};
// 나타나는 순간 한 번 창으로
function checkDk(){
  if(modal.open||document.hidden)return;const st=dkState();if(!st||st.gone||ui.dkSeen===day())return;
  ui.dkSeen=day();saveUi();
  pop('👹 도깨비가 나타났다!','<div class="dkPop">'+DK_SVG+'</div><p class="dkSay">'+DK_SAY+'</p><p class="bubble">'+dkMomo()+'</p><div class="buttons"><button class="primary" onclick="start(\'공부\')">📚 공부해서 쫓아내기</button><button onclick="modal.close()">무서워…</button></div>');
  render();
}
// 앱을 닫고 놀아도: 3시간이 차는 시각에 푸시
const basePushShotsDk=pushShots;
pushShots=function(){
  const list=basePushShotsDk(),r=s.running;
  if(r?.type==='놀기'&&!dkAppear()){const at=Math.max(r.start,bounds(1)[0])+Math.max(0,DK_PLAY*MINUTE-playDoneMs());
    if(at>Date.now()+5000&&at<bounds(1)[1])list.push({at,title:'하루짝 · 모모',tag:'dokkaebi',body:'👹 도깨비가 나타났다! 오늘 3시간이나 놀았지? 공부 1시간 하면 쫓아낼 수 있어.'})}
  return list.sort((a,b)=>a.at-b.at).slice(0,30);
};
setInterval(()=>{checkDk();checkYesterday()},5000);
document.addEventListener('visibilitychange',()=>setTimeout(()=>{checkYesterday();checkDk()},1200));
setTimeout(()=>{checkYesterday();checkDk()},3000);
document.head.insertAdjacentHTML('beforeend','<style>'+
  '.lowBox{background:#fbf3ea;border-radius:13px;padding:10px 12px;margin:10px 0}.lowBox p{margin:4px 0;font-size:15px;display:flex;gap:6px}.lowBox .stern{color:#9b3b2a;font-weight:700}'+
  '.dkSvg{width:96px;height:auto;flex:none}.dkCard{border-color:#e5a79e;background:#fff6f3}.dkCard.gone{background:#f1f6ea;border-color:#c4d3b2}.dkTop{display:flex;gap:10px;align-items:center}.dkTop h2{margin:0 0 4px;color:#b2402f}.dkSay{font-size:14px;color:#7a3a2e;font-weight:600;margin:0}'+
  '.dkCard .bar i{background:#e5675a}.dkPop{text-align:center}.dkPop .dkSvg{width:150px;animation:dkPop .6s ease-out,dkWob 1.6s ease-in-out .6s infinite}'+
  '.dkHere{position:relative}.dkPeek{position:absolute;left:52%;bottom:-6px;z-index:2}.dkPeek .dkSvg{width:70px;animation:dkWob 1.8s ease-in-out infinite}.dkCard .dkSvg{animation:dkWob 2s ease-in-out infinite}'+
  '.dkClub{transform-origin:110px 100px;animation:dkBang 1.2s ease-in-out infinite}'+
  '@keyframes dkWob{0%,100%{transform:rotate(-4deg)}50%{transform:rotate(4deg) translateY(-3px)}}@keyframes dkPop{0%{transform:scale(.2) translateY(40px);opacity:0}70%{transform:scale(1.1)}100%{transform:scale(1)}}@keyframes dkBang{0%,100%{transform:rotate(0)}50%{transform:rotate(-14deg)}}'+
  '@media(max-width:700px){.dkPeek{left:auto;right:40%;bottom:-4px}.dkPeek .dkSvg{width:56px}}'+
  '@media(prefers-reduced-motion:reduce){.dkSvg,.dkClub{animation:none!important}}</style>');
render();
