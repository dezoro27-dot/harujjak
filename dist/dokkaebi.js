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
const DK_SVG='<svg class="dkSvg" viewBox="0 0 140 160" aria-hidden="true"><defs>'+
  '<radialGradient id="dkSkin" cx="45%" cy="40%" r="65%"><stop offset="0" stop-color="#9b2d22"/><stop offset=".7" stop-color="#5e1612"/><stop offset="1" stop-color="#2a0806"/></radialGradient>'+
  '<radialGradient id="dkGlow" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#fff7a8"/><stop offset=".45" stop-color="#ffd23a"/><stop offset="1" stop-color="#ff6a00" stop-opacity="0"/></radialGradient>'+
  '<linearGradient id="dkHorn" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#cbb98a"/><stop offset="1" stop-color="#3a2f22"/></linearGradient></defs>'+
  '<g class="dkClub"><path d="M104 150 L112 70" stroke="#6b4426" stroke-width="10" stroke-linecap="round"/><path d="M100 78 q12-46 28-34 q8 20-12 44 z" fill="#6e4426" stroke="#b08458" stroke-width="2"/>'+
  '<path d="M106 52 l-7-4 M118 46 l2-8 M126 56 l8-1 M114 66 l-6 4 M124 70 l7 4" stroke="#b9b2a4" stroke-width="4" stroke-linecap="round"/></g>'+
  '<path d="M44 36 Q30 14 38 0 Q48 20 58 30 Z" fill="url(#dkHorn)" stroke="#1a120c" stroke-width="1.5"/><path d="M96 36 Q110 14 102 0 Q92 20 82 30 Z" fill="url(#dkHorn)" stroke="#1a120c" stroke-width="1.5"/>'+
  '<path d="M18 70 q-4 40 20 62 q30 26 64 0 q24-22 20-62 q-6-44-52-44 q-46 0-52 44z" fill="url(#dkSkin)" stroke="#1a0503" stroke-width="2"/>'+
  '<path d="M14 64 q6-36 26-40 l-4 14 q10-16 22-16 l-2 12 q10-14 24-10 l-4 10 q14-10 26 2 l-8 6 q16-2 22 14 q-14-8-26-6 q-20-12-36-2 q-22-4-40 16z" fill="#120403"/>'+
  '<path d="M30 70 l34 12 M110 70 l-34 12" stroke="#0d0202" stroke-width="7" stroke-linecap="round"/>'+
  '<path d="M36 84 q14-10 26 2 q-12 10-26-2z M78 86 q12-12 26-2 q-14 12-26 2z" fill="#0d0202"/>'+
  '<g class="dkEyes"><circle cx="49" cy="85" r="12" fill="url(#dkGlow)"/><circle cx="91" cy="85" r="12" fill="url(#dkGlow)"/>'+
  '<ellipse cx="49" cy="85" rx="5.5" ry="4.5" fill="#ffe14a"/><ellipse cx="91" cy="85" rx="5.5" ry="4.5" fill="#ffe14a"/><rect class="dkPupil" x="48" y="80.5" width="2" height="9" rx="1" fill="#120202"/><rect class="dkPupil" x="90" y="80.5" width="2" height="9" rx="1" fill="#120202"/></g>'+
  '<path d="M64 92 q6-4 12 0 l3 10 q-9 4-18 0z" fill="#4a100c"/><ellipse cx="65" cy="101" rx="3" ry="2" fill="#0d0202"/><ellipse cx="75" cy="101" rx="3" ry="2" fill="#0d0202"/>'+'<path d="M38 66 l20 36" stroke="#c4342a" stroke-width="2.5" stroke-linecap="round" opacity=".8"/><path d="M42 76 l6-3 M47 85 l6-3 M52 94 l6-3" stroke="#c4342a" stroke-width="1.6" opacity=".8"/>'+
  '<path d="M30 110 q40 34 80 0 q-6 22-40 26 q-34-4-40-26z" fill="#160202"/>'+
  '<path d="M33 112 l5 9 l4-7 l5 10 l4-9 l5 11 l4-10 l5 11 l5-11 l4 10 l5-11 l4 9 l5-10 l4 7 l5-9" fill="none" stroke="#e9e1c8" stroke-width="2.4" stroke-linejoin="round"/>'+
  '<path d="M44 128 l4-8 l4 7 l5-9 l4 9 l5-10 l4 10 l5-9 l4 8 l5-7" fill="none" stroke="#d8cfb2" stroke-width="2.2" stroke-linejoin="round"/>'+
  '<path d="M40 112 l3 16 l3-14 M97 112 l-3 16 l-3-14" fill="#f2ead4" stroke="#bfb495" stroke-width="1"/>'+
  '<path class="dkDrool" d="M84 126 q2 8 0 14 q-3 4-4-1 q1-6 2-12z" fill="#9fd0c8" opacity=".55"/></svg>';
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
// 도깨비 말도 고른 성격에 맞춰: 해결책=대놓고 위협, 따뜻한=속삭이듯 으스스, 상냥한=장난스럽게 무섭게, 똑똑한=차갑게 계산
function dkLine(k){const p=typeof persona==='function'?persona():'coach';return ({
  say:{coach:'크흐흐흐… 오늘 세 시간이나 놀았구나. 책상이 비면 그 자리는 내 거야… 공부 안 하는 아이 방엔 내가 눌러산다. 방망이 뚝딱… 뚝딱…',
    warm:'쉿… 나야. 세 시간 동안 네가 책을 덮어두는 걸 다 지켜봤어… 외로웠지? 이제 내가 곁에 있어 줄게… 영원히… 크흐흐…',
    kind:'까꿍~♪ 도깨비 등장! 세 시간이나 놀았으니까 이제 이 방은 내 놀이터야~ 네 연필도, 공책도 내가 다 가져갈 거야! 히히히…',
    smart:'놀기 누적 3시간 확인. 책상 점유권은 나에게 넘어왔다… 공부 60분이 기록되기 전까진 이 방에서 나가지 않는다. 계산은 정확하지. 크크크…'},
  push:{coach:'👹 크흐흐… 오늘 3시간이나 놀았지? 그 벌로 모모를 혼내 주마! 공부 1시간 해야 모모를 놓아준다…',
    warm:'👹 쉿… 네가 안 오니까 모모가 혼자 나랑 있어… 깨갱 소리 들려? 어서 책상 앞에 앉아…',
    kind:'👹 까꿍~ 3시간 놀았지? 모모 머리에 꿀밤 콩콩! 공부 1시간 하면 멈춰 줄게~ 히히',
    smart:'👹 놀기 3시간 초과. 벌칙: 모모 괴롭히기 개시. 해제 조건: 공부 60분.'},
  bye:{coach:'크윽… 공부 냄새… 오늘은 물러간다. 하지만 또 놀기만 하면 다시 온다…',
    warm:'아… 네가 끝까지 앉아 있었구나… 이번엔 내가 갈게. 다음엔… 몰라… 크흐흐…',
    kind:'에잇, 공부해 버렸잖아! 재미없어~ 오늘은 갈게! 또 놀러 올 거야~',
    smart:'공부 60분 확인. 점유 해제. 단, 다음 3시간 초과 시 자동 재방문한다.'},
  scared:{coach:'무서워…',warm:'무서워…',kind:'히익…',smart:'…알았어'}
})[k][p]}
// ── 모모를 괴롭히는 도깨비: 방망이로 콩! → 모모 깨갱. 공부 1분 = 도깨비 체력 1 깎기(60이면 물리침)
function dkLine2(k){const p=typeof persona==='function'?persona():'coach';return ({
  bully:{coach:'크흐흐… 네가 노는 동안 이 강아지는 내가 혼내 주마! 뚝딱!',warm:'쉿… 네가 안 오니까 이 아이가 대신 혼나고 있어… 들리지?',kind:'히히! 모모 머리에 꿀밤 콩! 공부 안 하면 계속 콩콩!',smart:'벌칙 집행 중. 모모 행복 시간당 -15. 공부 60분이면 중단.'},
  plea:{coach:'깨갱! 아파… 공부해서 도깨비 좀 물리쳐 줘!',warm:'깨갱… 무서워… 네가 와 주면 괜찮을 것 같아…',kind:'으앙 깨갱! 살려 줘! 공부해서 도깨비 혼내 줘!',smart:'깨갱. 구조 요청: 공부 시작 필요.'},
  win:{coach:'도깨비를 물리쳤어! 모모가 꼬리 흔들며 고맙대.',warm:'해냈어. 네가 와 줘서 모모가 이제 안심했어. 정말 고마워.',kind:'도깨비 퇴치! 모모 구출 성공! 최고야!',smart:'도깨비 퇴치 완료. 모모 행복 +25 회복.'}
})[k][p]}
function dkBattle(st,big){
  const hp=Math.max(0,DK_CHASE-st.chased);
  return '<div class="dkBattle'+(big?' big':'')+'"><div class="dkbMomo"><img src="study.webp" alt="혼나는 모모"><span class="dkbTear">💧</span><span class="dkbStars">⭐<i>✨</i>⭐</span></div>'+
    '<div class="dkbOni">'+DK_SVG+'</div><span class="dkbBonk">쾅!</span><span class="dkbYelp">깨갱!</span></div>'+
    '<div class="dkHp"><span>👹 도깨비 체력</span><div><i style="width:'+(hp/DK_CHASE*100)+'%"></i></div><b>'+hp+'/'+DK_CHASE+'</b></div><small class="dkHpTip">공부 1분 = 도깨비 체력 1 깎기 · 0이 되면 물리쳐요</small>';
}
function checkDkWin(){
  const st=dkState();if(!st||!st.gone||ui.dkWin===day()||ui.dkSeen!==day()||modal.open||document.hidden)return;
  ui.dkWin=day();saveUi();if(s.momo){s.momo.happy=Math.min(100,(s.momo.happy||0)+25);save()}
  pop('🎉 도깨비를 물리쳤어!','<div class="dkWinScene"><img src="back.webp" alt="기뻐하는 모모"><span>💛</span><span>✨</span><span>💛</span></div><p class="dkBye">👹 “'+dkLine('bye')+'”</p><p class="bubble">'+dkLine2('win')+'</p><div class="buttons"><button class="primary" onclick="modal.close()">모모야 이제 괜찮아!</button></div>');
}
setInterval(checkDkWin,5000);
function dkCard(){
  const st=dkState();if(!st)return '';
  if(st.gone)return '<section class="card dkCard gone"><div class="row"><b>🎉 도깨비를 물리치고 모모를 구했어!</b></div><p class="dkBye">👹 “'+dkLine('bye')+'”</p><small>'+dkGoneLine()+'</small></section>';
  return '<section class="card dkCard"><h2>👹 도깨비가 모모를 괴롭히고 있어!</h2>'+dkBattle(st)+'<p class="dkSay">👹 “'+dkLine2('bully')+'”</p><p class="bubble">🐶 '+dkLine2('plea')+'</p>'+
    (s.running?.type==='공부'?'<small>공부 중이야! 도깨비 체력이 줄고 있어. '+dur(DK_CHASE-st.chased)+'만 더 하면 물리칠 수 있어.</small>':'<button class="primary" onclick="start(\'공부\')">⚔️ 공부해서 모모 구하기</button>')+'</section>';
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
  pop('👹 도깨비가 나타났다…','<div class="dkPopWrap"><div class="dkPop">'+dkBattle(st,1)+'</div><p class="dkSay">'+dkLine('say')+'</p><p class="dkSay">👹 “'+dkLine2('bully')+'”</p><p class="bubble">🐶 '+dkLine2('plea')+'</p><div class="buttons"><button class="primary" onclick="start(\'공부\')">⚔️ 공부해서 모모 구하기</button><button onclick="modal.close()">'+dkLine('scared')+'</button></div></div>');
  render();
}
// 앱을 닫고 놀아도: 3시간이 차는 시각에 푸시
const basePushShotsDk=pushShots;
pushShots=function(){
  const list=basePushShotsDk(),r=s.running;
  if(r?.type==='놀기'&&!dkAppear()){const at=Math.max(r.start,bounds(1)[0])+Math.max(0,DK_PLAY*MINUTE-playDoneMs());
    if(at>Date.now()+5000&&at<bounds(1)[1])list.push({at,title:'하루짝 · 모모',tag:'dokkaebi',body:dkLine('push')})}
  return list.sort((a,b)=>a.at-b.at).slice(0,30);
};
setInterval(()=>{checkDk();checkYesterday()},5000);
document.addEventListener('visibilitychange',()=>setTimeout(()=>{checkYesterday();checkDk()},1200));
setTimeout(()=>{checkYesterday();checkDk()},3000);
document.head.insertAdjacentHTML('beforeend','<style>'+
  '.lowBox{background:#fbf3ea;border-radius:13px;padding:10px 12px;margin:10px 0}.lowBox p{margin:4px 0;font-size:15px;display:flex;gap:6px}.lowBox .stern{color:#9b3b2a;font-weight:700}'+
  '.dkSvg{width:96px;height:auto;flex:none}.dkCard{border-color:#4a1410;background:radial-gradient(circle at 20% 30%,#3a0f0b,#120605 70%);color:#f3e2d6}.dkCard .bubble{background:#2a1512;color:#f6e6da}.dkCard small,.dkCard b{color:#f0cfc0}.dkCard.gone{background:#f1f6ea;border-color:#c4d3b2;color:#394237}.dkCard.gone b,.dkCard.gone small{color:#50684b}.dkBye{font-size:14px;color:#8a3a2a;margin:6px 0}.dkTop{display:flex;gap:10px;align-items:center}.dkTop h2{margin:0 0 4px;color:#ff5a3c;text-shadow:0 0 8px #ff2a0088}.dkSay{font-size:14px;color:#ffb199;font-weight:600;margin:0;letter-spacing:.5px}.dkPop{background:radial-gradient(circle,#3a0d08 0,#0b0302 70%);border-radius:16px;padding:16px 0 10px;margin:4px 0 10px}.dkPopWrap .dkSay{color:#7a1d10}'+
  '.dkCard .bar{background:#3a1d18}.dkCard .primary,.dkPopWrap .primary{background:#8e1b12;border-color:#8e1b12}.dkCard .bar i{background:#d8261a;box-shadow:0 0 8px #ff3b1f}.dkPop{text-align:center}.dkPop .dkSvg{width:150px;animation:dkPop .5s cubic-bezier(.2,1.6,.4,1),dkShake 2.4s ease-in-out .5s infinite}'+
  '.dkHere{position:relative}.dkPeek{position:absolute;left:52%;bottom:-6px;z-index:2}.dkPeek .dkSvg{width:70px;animation:dkLurk 4s ease-in-out infinite;filter:drop-shadow(0 0 6px #000)}.dkCard .dkSvg{animation:dkShake 3s ease-in-out infinite;filter:drop-shadow(0 0 10px #ff2a0066)}.dkEyes{animation:dkFlicker 2.8s steps(1) infinite}.dkDrool{animation:dkDrip 3s ease-in infinite}'+
  '.dkClub{transform-origin:110px 100px;animation:dkBang 1.2s ease-in-out infinite}'+
  '.dkBattle{position:relative;height:150px;border-radius:14px;background:radial-gradient(circle at 70% 40%,#4a1712,#170605 75%);overflow:hidden;margin:8px 0}.dkBattle.big{height:180px}'+
  '.dkbMomo{position:absolute;left:10%;bottom:2px;width:42%;animation:dkbHit 1.3s ease-in-out infinite;transform-origin:50% 100%}.dkbMomo img{width:100%;display:block;filter:saturate(.45) brightness(.9)}.dkbTear{position:absolute;left:44%;top:40%;font-size:14px;animation:mcTear 1.3s ease-in infinite}.dkbStars{position:absolute;left:30%;top:2%;font-size:14px;opacity:0;animation:dkbStar 1.3s infinite}.dkbStars i{font-style:normal}'+
  '.dkbOni{position:absolute;right:4%;bottom:0;width:44%}.dkbOni .dkSvg{width:100%;animation:none!important;filter:drop-shadow(0 0 10px #ff2a0066)}.dkbOni .dkClub{transform-origin:110px 120px;animation:dkbSwing 1.3s ease-in-out infinite}'+
  '.dkbBonk{position:absolute;left:34%;top:18%;font-weight:900;font-size:22px;color:#ffd23a;text-shadow:2px 2px 0 #8e1b12;opacity:0;animation:dkbPop 1.3s infinite}.dkbYelp{position:absolute;left:4%;top:12%;font-weight:900;font-size:15px;color:#fff;background:#8e1b12;border-radius:10px;padding:1px 8px;opacity:0;animation:dkbPop 1.3s .12s infinite}'+
  '.dkHp{display:grid;grid-template-columns:auto 1fr auto;gap:6px;align-items:center;font-size:13px;margin-top:6px}.dkHp>div{height:12px;background:#3a1d18;border-radius:7px;overflow:hidden;border:1px solid #7a2a20}.dkHp i{display:block;height:100%;background:linear-gradient(90deg,#d8261a,#ff6a3c);transition:width .6s}.dkHpTip{display:block;opacity:.8;margin-top:2px}.dkPop .dkHp,.dkPop .dkHpTip{padding:0 10px}.dkPop .dkHp span,.dkPop .dkHp b,.dkPop .dkHpTip{color:#f0cfc0}.dkPop .dkBattle{margin-top:0}'+
  '.dkWinScene{position:relative;text-align:center}.dkWinScene img{width:55%;animation:miJump 1s infinite}.dkWinScene span{position:absolute;top:10%;font-size:22px;animation:fxHeart 1.8s ease-out infinite}.dkWinScene span:nth-child(2){left:22%}.dkWinScene span:nth-child(3){left:48%;animation-delay:.5s}.dkWinScene span:nth-child(4){right:22%;animation-delay:1s}'+
  '@keyframes dkbSwing{0%,25%{transform:rotate(25deg)}40%{transform:rotate(-70deg)}55%,100%{transform:rotate(25deg)}}@keyframes dkbHit{0%,36%,70%,100%{transform:scale(1,1) translateX(0)}42%{transform:scale(1.08,.86) translateX(-4px)}52%{transform:scale(.97,1.04) translateX(-2px)}}@keyframes dkbPop{0%,36%{opacity:0;transform:scale(.4)}42%{opacity:1;transform:scale(1.2)}62%{opacity:1;transform:scale(1)}75%,100%{opacity:0}}@keyframes dkbStar{0%,40%{opacity:0;transform:rotate(0)}50%{opacity:1}80%{opacity:1;transform:rotate(25deg)}100%{opacity:0}}'+
  '@keyframes dkShake{0%,88%,100%{transform:translate(0,0)}90%{transform:translate(-3px,1px) rotate(-2deg)}92%{transform:translate(3px,-1px) rotate(2deg)}94%{transform:translate(-2px,0)}96%{transform:translate(2px,1px)}}@keyframes dkLurk{0%,100%{transform:translateY(8px);opacity:.75}50%{transform:translateY(-2px);opacity:1}}@keyframes dkFlicker{0%,100%{opacity:1}46%{opacity:.25}48%{opacity:1}50%{opacity:.4}52%{opacity:1}}@keyframes dkDrip{0%,60%{transform:translateY(0);opacity:0}70%{opacity:.6}100%{transform:translateY(8px);opacity:0}}@keyframes dkWob{0%,100%{transform:rotate(-4deg)}50%{transform:rotate(4deg) translateY(-3px)}}@keyframes dkPop{0%{transform:scale(.2) translateY(40px);opacity:0}70%{transform:scale(1.1)}100%{transform:scale(1)}}@keyframes dkBang{0%,100%{transform:rotate(0)}50%{transform:rotate(-14deg)}}'+
  '@media(max-width:700px){.dkPeek{left:auto;right:40%;bottom:-4px}.dkPeek .dkSvg{width:56px}}'+
  '@media(prefers-reduced-motion:reduce){.dkSvg,.dkClub,.dkEyes,.dkDrool{animation:none!important}}</style>');
render();
