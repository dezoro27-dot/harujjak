// 공부 1시간을 채워 간식(쿠키)이 생기면 "쿠키가 구워졌어" 하고 귀엽게 알려준다.
// 공부 중이면 공부를 끊지 않게 아래쪽에 잠깐 뜨는 쪽지로, 공부 중이 아니면 오븐 창으로 보여준다.
// 몇 개까지 보여줬는지는 ui.cookieSeen에 둔다(처음 켤 때는 지금 개수부터 센다).
document.head.insertAdjacentHTML('beforeend','<style>'+
'.oven{position:relative;height:150px;margin:4px 0 12px;border-radius:18px;background:radial-gradient(circle at 50% 75%,#ffe3b0 0,#f9d79c 35%,#f3e6cf 70%);overflow:hidden}'+
'.oven .tray{position:absolute;left:50%;bottom:22px;width:150px;height:12px;margin-left:-75px;border-radius:8px;background:#b98a4f;box-shadow:0 4px 0 #9a6f3c}'+
'.oven .ck{position:absolute;left:50%;bottom:30px;font-size:64px;line-height:1;margin-left:-32px;animation:ckPop .9s cubic-bezier(.3,1.6,.5,1) both}'+
'.oven .ck.more{font-size:40px;margin-left:12px;bottom:32px;animation-delay:.25s}.oven .ck.more2{font-size:34px;margin-left:-78px;bottom:32px;animation-delay:.4s}'+
'.oven .steam{position:absolute;bottom:100px;width:8px;height:26px;border-radius:8px;background:#fff;opacity:0;animation:ckSteam 2.2s ease-in-out infinite}'+
'.oven .steam:nth-of-type(1){left:44%;animation-delay:.9s}.oven .steam:nth-of-type(2){left:50%;animation-delay:1.3s}.oven .steam:nth-of-type(3){left:56%;animation-delay:1.7s}'+
'.oven .spark{position:absolute;font-size:20px;animation:ckSpark 1.6s ease-in-out infinite}.oven .spark.a{left:18%;top:22%}.oven .spark.b{right:18%;top:30%;animation-delay:.5s}.oven .spark.c{left:30%;bottom:18%;animation-delay:1s}'+
'.oven img{position:absolute;right:6px;bottom:0;height:78px}'+
'.ckDing{display:inline-block;padding:2px 9px;border-radius:99px;background:#bd9150;color:#fff;font-size:13px;font-weight:700;margin-bottom:6px;animation:ckDing .6s ease-out .8s both}'+
'.ckStats{display:flex;gap:8px;margin:10px 0}.ckStats div{flex:1;text-align:center;background:#fcf2df;border-radius:12px;padding:8px 4px}.ckStats b{display:block;font-size:20px;color:#8a6230}.ckStats small{color:#7a6a52}'+
'.ckToast{position:fixed;left:50%;bottom:22px;z-index:50;transform:translateX(-50%);max-width:92vw;padding:11px 16px;border-radius:99px;background:#fff6e6;border:1px solid #e8cf9f;box-shadow:0 6px 20px rgba(120,90,40,.18);font-weight:650;color:#6b4c22;animation:ckToast 5s ease both;pointer-events:none;white-space:nowrap}'+
'@keyframes ckPop{0%{transform:translateY(30px) scale(.2) rotate(-40deg);opacity:0}70%{opacity:1}100%{transform:none;opacity:1}}'+
'@keyframes ckSteam{0%{transform:translateY(0) scaleY(.6);opacity:0}30%{opacity:.85}100%{transform:translateY(-40px) scaleY(1.2);opacity:0}}'+
'@keyframes ckSpark{0%,100%{transform:scale(.6);opacity:.3}50%{transform:scale(1.15);opacity:1}}'+
'@keyframes ckDing{0%{transform:scale(.3) rotate(-10deg);opacity:0}60%{transform:scale(1.15) rotate(4deg);opacity:1}100%{transform:none;opacity:1}}'+
'@keyframes ckToast{0%{transform:translate(-50%,40px);opacity:0}10%,85%{transform:translate(-50%,0);opacity:1}100%{transform:translate(-50%,20px);opacity:0}}'+
'@media(prefers-reduced-motion:reduce){.oven *,.ckDing,.ckToast{animation-duration:.01s!important;animation-iteration-count:1!important}}'+
'</style>');

function cookieState(){
  const t=snackTotals(items(),readSnacks().history),start=+new Date(day()+'T00:00');
  const today=t.earned-snackTotals(items(),[],start).earned;
  return {...t,today:Math.max(0,today)};
}
const cookiePick=list=>list[Math.floor(Math.random()*list.length)];
function cookieLine(n,t){
  const h=n>1?n+'시간':'1시간',k=n>1?n+'개':'하나';
  const p=typeof persona==='function'?persona():'coach';
  return cookiePick({
    coach:['공부 '+h+' 채워서 쿠키 '+k+' 구워졌어. 보상함에 넣어뒀어. 다음 쿠키도 한 시간이면 돼.','띵! 쿠키 '+k+' 완성. 식기 전에 보상함에서 뭐로 바꿀지 골라봐도 좋아.'],
    warm:[h+' 동안 애쓴 마음으로 쿠키가 노릇노릇 구워졌어. 고생 많았어, 따뜻할 때 챙겨.','오븐에서 고소한 냄새 나지? 네가 버틴 '+h+'이 쿠키 '+k+'가 됐어. 정말 애썼어.'],
    kind:['띵! 쿠키가 다 구워졌어! '+h+' 채운 너한테 주는 선물이야. 보상함에 쏙 넣어둘게!','짜잔, 따끈따끈한 쿠키 '+k+'! 오늘도 진짜 멋지게 해냈어!'],
    smart:['공부 누적 '+h+' 추가 → 쿠키 '+n+'개 지급. 보상함 '+t.balance+'개. 다음 쿠키까지 '+t.remaining+'분.','쿠키 +'+n+'. 오늘 '+t.today+'개째. 다음 쿠키까지 '+t.remaining+'분.'],
  }[p]||[]);
}
function cookieToastLine(n,t){
  const p=typeof persona==='function'?persona():'coach';
  return {coach:'🍪 쿠키 '+(n>1?n+'개':'하나')+' 구워졌어! 보상함 '+t.balance+'개',warm:'🍪 쿠키가 노릇하게 구워졌어. 천천히 이어가자',kind:'🍪 띵! 쿠키 완성! 계속 화이팅!',smart:'🍪 쿠키 +'+n+' · 보상함 '+t.balance+'개'}[p]||'🍪 쿠키가 구워졌어!';
}
function cookieToast(text){
  document.querySelector('.ckToast')?.remove();
  const el=document.createElement('div');el.className='ckToast';el.setAttribute('role','status');el.textContent=text;
  document.body.append(el);setTimeout(()=>el.remove(),5200);
}
function cookieBaked(n,t){
  const title=n>1?'🍪 쿠키 '+n+'개가 구워졌어!':'🍪 오늘의 쿠키가 구워졌어!';
  pop(title,'<div class="oven"><span class="steam"></span><span class="steam"></span><span class="steam"></span><span class="spark a">✨</span><span class="spark b">✨</span><span class="spark c">✨</span>'+
    '<div class="tray"></div><span class="ck">🍪</span>'+(n>1?'<span class="ck more">🍪</span>':'')+(n>2?'<span class="ck more2">🍪</span>':'')+
    '<img src="back.webp" alt="'+POSE_ALT.back+'"></div>'+
    '<span class="ckDing">띵!</span><p class="bubble">'+esc(cookieLine(n,t))+'</p>'+
    '<div class="ckStats"><div><b>'+(t.today||t.earned)+'개</b><small>'+(t.today?'오늘 구운 쿠키':'지금까지 구운 쿠키')+'</small></div><div><b>'+t.balance+'개</b><small>보상함</small></div><div><b>'+t.remaining+'분</b><small>다음 쿠키까지</small></div></div>'+
    '<div class="buttons"><button class="primary" id="ckOk">냠, 고마워</button><button id="ckShop">보상함 열기</button></div>');
  $('ckOk').onclick=()=>modal.close();$('ckShop').onclick=()=>snackShop();
  try{navigator.vibrate?.([40,60,40])}catch{}
}
function checkCookies(){
  if(typeof snackTotals!=='function')return;
  const t=cookieState();
  if(!Number.isFinite(ui.cookieSeen)||t.earned<ui.cookieSeen){ui.cookieSeen=t.earned;saveUi();return}
  const n=t.earned-ui.cookieSeen;if(n<=0||document.hidden)return;
  if(typeof longStudy==='function'&&longStudy())return; // 깜빡한 타이머인지 확인한 뒤에 알려준다
  if(s.running?.type==='공부'){ui.cookieSeen=t.earned;saveUi();cookieToast(cookieToastLine(n,t));return}
  if(modal.open)return; // 다른 창이 닫힌 뒤에 보여준다
  ui.cookieSeen=t.earned;saveUi();cookieBaked(n,t);
}
// 보상함 칸 문구도 오븐 느낌으로
const baseSnackPanel=snackPanel;
snackPanel=function(){
  const t=snackTotals(items(),readSnacks().history);
  return baseSnackPanel().replace(/<small>다음 간식까지 공부 \d+분<\/small>/,'<small>🔥 다음 쿠키 굽는 중 · '+t.remaining+'분 남았어</small>');
};
const baseRenderCookie=render;
render=function(){baseRenderCookie();setTimeout(checkCookies,400)};
modal.addEventListener('close',()=>setTimeout(checkCookies,600));
setInterval(checkCookies,30000);

// ── 보상함에서 쿠키 쓸 때: 바꿀까 창(쿠키 줄 → 보상)과 받은 보상 창(쿠키가 선물상자로 쏙) ──
document.head.insertAdjacentHTML('beforeend','<style>'+
'.ckTrade{display:flex;align-items:center;justify-content:center;gap:10px;margin:6px 0 4px;padding:14px 10px;border-radius:16px;background:#fcf2df;flex-wrap:wrap}'+
'.ckTrade .jar{font-size:26px;letter-spacing:-6px;animation:ckWiggle 1.8s ease-in-out infinite}.ckTrade .jar small{letter-spacing:0;font-size:14px;color:#8a6230;font-weight:700;margin-left:8px}'+
'.ckTrade .arrow{font-size:20px;color:#bd9150;animation:ckNudge 1.2s ease-in-out infinite}.ckTrade .prizeName{font-weight:750;color:#6b4c22;background:#fff;border-radius:12px;padding:6px 10px;border:1px dashed #d9b77c}'+
'.ckLeft{text-align:center;color:#7a6a52;font-size:14px;margin:4px 0 10px}'+
'.giftStage{position:relative;height:140px;margin:4px 0 12px;border-radius:18px;background:radial-gradient(circle at 75% 60%,#ffe7c2 0,#fbe6c8 40%,#f4ecdd 75%);overflow:hidden}'+
'.giftStage .fly{position:absolute;top:58px;font-size:30px;animation:ckFly .8s ease-in both}'+
'.giftStage .box,.giftStage .open{position:absolute;left:70%;top:34px;font-size:60px;line-height:1}'+
'.giftStage .box{animation:ckShake .5s ease-in-out 1.2s 2,ckHide .01s linear 2.3s forwards}.giftStage .open{opacity:0;animation:ckBurst .7s cubic-bezier(.3,1.6,.5,1) 2.3s forwards}'+
'.giftStage .conf{position:absolute;font-size:18px;opacity:0;animation:ckConf 1.4s ease-out 2.4s forwards}'+
'.giftStage img{position:absolute;left:4px;bottom:0;height:74px}'+
'@keyframes ckFly{0%{opacity:0;transform:translateY(10px)}20%{opacity:1;transform:none}100%{left:73%;opacity:0;transform:translateY(-6px) scale(.35) rotate(200deg)}}'+
'@keyframes ckShake{0%,100%{transform:none}25%{transform:rotate(-12deg)}75%{transform:rotate(12deg)}}@keyframes ckHide{to{opacity:0}}'+
'@keyframes ckBurst{0%{opacity:0;transform:scale(.3)}100%{opacity:1;transform:none}}'+
'@keyframes ckConf{0%{opacity:0;transform:translate(0,0)}20%{opacity:1}100%{opacity:0;transform:translate(var(--x),var(--y)) rotate(160deg)}}'+
'@keyframes ckWiggle{0%,100%{transform:none}50%{transform:translateY(-3px)}}@keyframes ckNudge{0%,100%{transform:none}50%{transform:translateX(4px)}}'+
'@media(prefers-reduced-motion:reduce){.ckTrade *,.giftStage *{animation-duration:.01s!important;animation-delay:0s!important;animation-iteration-count:1!important}}'+
'</style>');

function cookieJar(n){return '🍪'.repeat(Math.min(n,6))+(n>6?'<small>×'+n+'</small>':'')}
function spendLine(kind,name,cost,left){
  const p=typeof persona==='function'?persona():'coach',q='‘'+name+'’';
  return ({
    ask:{coach:q+', 쿠키 '+cost+'개로 바꿀까? 바꾸면 '+left+'개 남아.',warm:q+', 기다렸지? 쿠키 '+cost+'개 쓰면 '+left+'개 남아. 편하게 정해.',kind:q+' 고를래? 쿠키 '+cost+'개면 돼! 바꾸고 나면 '+left+'개 남아!',smart:q+' = 쿠키 '+cost+'개. 교환 후 잔액 '+left+'개.'},
    done:{coach:'쿠키 '+cost+'개로 '+q+' 교환 완료! 마음 편히 즐기고 와. 다녀와서 다음 쿠키 같이 굽자.',warm:'애써 모은 쿠키 '+cost+'개로 '+q+' 받았어. 미안해하지 말고 푹 즐기고 와. 넌 그럴 자격 충분해.',kind:'냠냠! 쿠키 '+cost+'개로 '+q+' 획득! 신나게 즐기고 와!',smart:'쿠키 '+cost+'개 사용 → '+q+'. 남은 쿠키 '+left+'개. 끝나는 시각을 정해두고 즐기면 복귀가 쉬워.'}
  })[kind][p]||'';
}
confirmSnack=function(id){
  const item=readSnacks().menu.find(x=>x.id===id);if(!item)return snackShop();
  const bal=snackTotals(items(),readSnacks().history).balance;
  pop('🍪 쿠키로 바꿀까?','<div class="ckTrade"><span class="jar">'+cookieJar(item.cost)+'</span><span class="arrow">➜</span><span class="prizeName">'+esc(item.name)+'</span></div>'+
    '<p class="ckLeft">지금 '+bal+'개 → 바꾸면 '+(bal-item.cost)+'개</p><p class="bubble">'+esc(spendLine('ask',item.name,item.cost,bal-item.cost))+'</p>'+
    '<div class="buttons"><button id="redeem" class="primary">🍪 쿠키 쓰기</button><button onclick="snackShop()">다시 고르기</button></div>');
  $('redeem').onclick=e=>{e.currentTarget.disabled=true;
    changeSnacks(data=>{const current=data.menu.find(x=>x.id===id);
      if(!current||current.name!==item.name||current.cost!==item.cost)return '보상이 바뀌었어. 다시 골라줘.';
      if(snackTotals(items(),data.history).balance<current.cost)return '아직 간식이 조금 더 필요해.';
      data.history.push({...current,at:Date.now()});return '교환했어! '+current.name+', 즐겁게 다녀와.'})};
};
function cookieSpent(item){
  const left=snackTotals(items(),readSnacks().history).balance,n=Math.min(item.cost,5);
  const fly=Array.from({length:n},(_,i)=>'<span class="fly" style="left:'+(16+i*9)+'%;animation-delay:'+(i*.18)+'s">🍪</span>').join('');
  const conf=[['-60px','-40px','🎉'],['50px','-46px','✨'],['-30px','40px','⭐'],['46px','36px','🎊'],['0px','-56px','💛']].map(([x,y,e])=>'<span class="conf" style="left:76%;top:56px;--x:'+x+';--y:'+y+'">'+e+'</span>').join('');
  pop('🎁 보상 도착!','<div class="giftStage"><img src="back.webp" alt="'+POSE_ALT.back+'">'+fly+'<span class="box">🎁</span><span class="open">🥳</span>'+conf+'</div>'+
    '<p class="bubble">'+esc(spendLine('done',item.name,item.cost,left))+'</p>'+
    '<div class="ckStats"><div><b>'+item.cost+'개</b><small>쓴 쿠키</small></div><div><b>'+left+'개</b><small>남은 쿠키</small></div></div>'+
    '<div class="buttons"><button class="primary" id="ckGo">즐기고 올게!</button><button id="ckBack">보상함 보기</button></div>');
  $('ckGo').onclick=()=>modal.close();$('ckBack').onclick=()=>snackShop();
  try{navigator.vibrate?.([30,40,30,40,60])}catch{}
}
const baseSnackShopCookie=snackShop;
snackShop=function(message=''){
  if(String(message).startsWith('교환했어!')){const last=readSnacks().history.at(-1);if(last)return cookieSpent(last)}
  const r=baseSnackShopCookie(message);
  $('sheet')?.querySelector('#sheet > details, details')?.insertAdjacentHTML('beforebegin','<button id="ckHistBtn" onclick="cookieHistory()">📜 쿠키 기록 보기</button>');
  return r;
};

// 백업·복구 코드로 기록을 되살리면 원래 있던 쿠키라서 '구워졌어' 창을 띄우지 않는다
const baseConfirmBackupCookie=confirmBackup;
confirmBackup=function(...args){
  const r=baseConfirmBackupCookie(...args),btn=$('doImport');
  if(btn&&btn.onclick){const orig=btn.onclick;btn.onclick=async function(e){delete ui.cookieSeen;saveUi();await orig.call(this,e);afterRestore()}}
  return r;
};

// 기록을 되살린 뒤: 모모 꾸미기·배경을 바로 적용하고, 되살린 기록에 없는 오답 사진은 이 기기에서 지운다
async function afterRestore(){
  try{if(typeof applyBg==='function')applyBg();if(typeof prepareDress==='function'&&s.dress?.head){await prepareDress(s.dress.head);render()}}catch{}
  try{if(typeof photoReq==='function'){const keep=new Set(allPhotoIds()),keys=await photoReq('readonly',st=>st.getAllKeys());for(const k of keys)if(!keep.has(k))await photoDel(k)}}catch{}
}

// ── 쿠키 기록: 공부 기록에서 누적 1시간을 넘긴 순간(구운 쿠키)과 보상함 교환 기록(쓴 쿠키)을 날짜별로 보여준다.
// 구운 시각은 공부 기록에서 매번 다시 계산해서, 기록을 고치거나 지워도 늘 맞게 나온다.
function cookieEvents(){
  const hour=3600000,iv=items().filter(x=>x.type==='공부'&&x.end>x.start).map(x=>[x.start,Math.min(Date.now(),x.end)]).sort((a,b)=>a[0]-b[0]);
  const ev=[];let end=0,total=0,n=0;
  for(const [a0,b] of iv){const a=Math.max(end,a0);if(b<=a){end=Math.max(end,b);continue}
    while(total+(b-a)>=(n+1)*hour){n++;ev.push({at:a+((n*hour)-total),kind:'bake',n})}
    total+=b-a;end=Math.max(end,b)}
  for(const h of readSnacks().history)ev.push({at:h.at,kind:'spend',name:h.name,cost:h.cost});
  return ev.sort((x,y)=>y.at-x.at);
}
function cookieHistLine(t){
  const p=typeof persona==='function'?persona():'coach';
  return {coach:'지금까지 쿠키 '+t.earned+'개를 구웠고, '+t.spent+'개를 보상으로 썼어. 하나하나가 공부한 1시간이야.',
    warm:'쿠키 '+t.earned+'개, 전부 네가 버틴 시간이야. 그중 '+t.spent+'개는 너한테 잘 써줬네. 정말 잘하고 있어.',
    kind:'우와, 지금까지 쿠키 '+t.earned+'개나 구웠어! '+t.spent+'개는 보상으로 냠냠! 최고야!',
    smart:'누적 구운 쿠키 '+t.earned+'개, 사용 '+t.spent+'개, 잔액 '+t.balance+'개.'}[p]||'';
}
function cookieHistory(){
  const all=cookieEvents(),t=snackTotals(items(),readSnacks().history),spent=readSnacks().history.reduce((n,x)=>n+x.cost,0);
  const byDay=new Map();for(const e of all){const k=day(new Date(e.at));if(!byDay.has(k))byDay.set(k,[]);byDay.get(k).push(e)}
  const days=[...byDay].slice(0,30);
  const dayHtml=days.map(([k,list])=>{const bake=list.filter(e=>e.kind==='bake').length,use=list.filter(e=>e.kind==='spend').reduce((n,e)=>n+e.cost,0),pen=list.filter(e=>e.kind==='penalty').length;
    return '<div class="ckDay"><div class="row"><b>'+new Date(k+'T00:00').toLocaleDateString('ko-KR',{month:'long',day:'numeric',weekday:'short'})+'</b><small>'+(bake?'🍪 +'+bake:'')+(bake&&use?' · ':'')+(use?'🎁 −'+use:'')+(pen?((bake||use)?' · ':'')+'🎮 −'+pen:'')+'</small></div>'+
      list.map(e=>'<div class="ckEv"><small>'+clock(e.at)+'</small>'+(e.kind==='bake'?'<span>🍪 쿠키 구움 <small>(공부 누적 '+e.n+'시간)</small></span>':e.kind==='penalty'?'<span>🎮 놀기 한도 넘김 <small>쿠키 1개 빠짐</small></span>':'<span>🎁 '+esc(e.name)+' <small>쿠키 '+e.cost+'개 사용</small></span>')+'</div>').join('')+'</div>'}).join('');
  pop('📜 쿠키 기록','<p class="bubble">'+cookieHistLine({earned:t.earned,spent,balance:t.balance})+'</p>'+
    '<div class="ckStats"><div><b>'+t.earned+'개</b><small>구운 쿠키</small></div><div><b>'+(spent+(t.penalty||0))+'개</b><small>'+(t.penalty?'쓴·빠진 쿠키':'쓴 쿠키')+'</small></div><div><b>'+t.balance+'개</b><small>남은 쿠키</small></div></div>'+
    (days.length?dayHtml:'<p class="empty">아직 쿠키 기록이 없어. 공부 1시간을 채우면 첫 쿠키가 구워져.</p>')+
    (byDay.size>30?'<small>최근 30일치만 보여줘.</small>':'')+
    '<div class="buttons"><button class="primary" onclick="snackShop()">보상함으로</button><button onclick="modal.close()">닫기</button></div>');
}
document.head.insertAdjacentHTML('beforeend','<style>.ckDay{border-top:1px dashed #e2d6bd;padding:8px 0}.ckDay .row b{font-size:15px}.ckDay .row small{color:#8a6230;font-weight:700}.ckEv{display:flex;gap:10px;font-size:14px;padding:2px 0 2px 4px}.ckEv>small{min-width:42px;color:#7a6a52}.ckEv span small{color:#8a8070}#ckHistBtn{margin-top:10px}</style>');
