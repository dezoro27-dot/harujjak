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
