// 홈 화면 설치(오프라인 포함)와 공부 중 화면 꺼짐 막기.
const uiKey='harujjak-ui';
const ui=(()=>{try{return JSON.parse(localStorage.getItem(uiKey))||{}}catch{return {}}})();
const saveUi=()=>{try{localStorage.setItem(uiKey,JSON.stringify(ui))}catch{}};
const standalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
const isIOS=!/Android/.test(navigator.userAgent)&&(/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1));
let installEvent=null;
if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});
addEventListener('beforeinstallprompt',e=>{e.preventDefault();installEvent=e;render()});
addEventListener('appinstalled',()=>{installEvent=null;ui.installed=true;saveUi();render()});

function installHelp(){
  if(installEvent){installEvent.prompt();installEvent.userChoice.finally(()=>{installEvent=null;render()});return}
  pop('홈 화면에 모모 두기',isIOS?
    '<img class="welcome" src="icon-192.png" alt="하루짝 아이콘"><ol class="steps"><li><b>사파리</b>에서 이 페이지를 열어줘.</li><li>아래쪽 <b>공유 버튼</b>(네모에 위 화살표)을 눌러.</li><li><b>홈 화면에 추가</b>를 고르고 <b>추가</b>를 누르면 끝!</li></ol><small>홈 화면 아이콘으로 열면 앱처럼 전체 화면으로 열리고, 인터넷이 약해도 열려. 아이폰은 홈 화면 앱과 사파리가 기록을 따로 저장해. 사파리에서 쓰던 기록은 하루 설정의 ‘기록 백업 받기’로 받은 뒤, 홈 화면 앱에서 ‘백업 파일 불러오기’로 옮기면 돼.</small>':
    '<img class="welcome" src="icon-192.png" alt="하루짝 아이콘"><ol class="steps"><li><b>크롬</b>에서 오른쪽 위 <b>⋮ 메뉴</b>를 눌러.</li><li><b>홈 화면에 추가</b> 또는 <b>앱 설치</b>를 고르면 끝!</li></ol><small>홈 화면 아이콘으로 열면 앱처럼 열리고, 인터넷이 약해도 열려.</small>');
}
function hideInstallHint(){ui.hideHint=true;saveUi();render()}
function installCard(){
  if(standalone()||ui.installed||ui.hideHint)return '';
  return '<section class="card row install"><img src="icon-192.png" alt=""><div><h3>홈 화면에 모모 두기</h3><small>앱처럼 바로 열리고, 인터넷이 약해도 열려.</small></div><div class="buttons"><button class="primary" onclick="installHelp()">'+(installEvent?'설치':'방법 보기')+'</button><button class="text" onclick="hideInstallHint()" aria-label="닫기">닫기</button></div></section>';
}

// ── 공부 중 화면 켜두기 ──
let wakeLock=null,wakeBusy=false;
const keepAwakeOn=()=>s.keepAwake!==false;
async function syncWake(){
  const want=keepAwakeOn()&&s.running?.type==='공부'&&document.visibilityState==='visible'&&'wakeLock' in navigator;
  if(want&&!wakeLock&&!wakeBusy){
    wakeBusy=true;
    try{wakeLock=await navigator.wakeLock.request('screen');wakeLock.addEventListener('release',()=>{wakeLock=null;markAwake()})}catch{wakeLock=null}
    wakeBusy=false;markAwake();
  }else if(!want&&wakeLock){const l=wakeLock;wakeLock=null;l.release().catch(()=>{});markAwake()}
}
function markAwake(){
  const card=document.getElementById('timer')?.closest('.card');if(!card)return;
  let el=card.querySelector('.awake');
  if(wakeLock&&!wakeLock.released){if(!el){el=document.createElement('small');el.className='awake';el.textContent='☀ 공부하는 동안 화면을 켜둘게';card.append(el)}}
  else if(el)el.remove();
}
document.addEventListener('visibilitychange',syncWake);
setInterval(syncWake,3000);

// 기존 화면 함수에 덧붙이기
const baseRender=render;
render=function(){baseRender();if(tab==='home'&&!demo)app.insertAdjacentHTML('beforeend',installCard());markAwake();syncWake()};
const baseSettings=settings;
settings=function(){
  baseSettings();
  $('sheet').insertAdjacentHTML('beforeend','<div class="extra"><label><input type="checkbox" id="awakeOpt" style="display:inline;width:auto"> 공부 중에는 화면 켜두기</label>'+(standalone()?'':'<button type="button" onclick="installHelp()">📱 홈 화면에 모모 두기</button>')+'</div>');
  $('awakeOpt').checked=keepAwakeOn();
  $('awakeOpt').onchange=e=>{s.keepAwake=e.target.checked;save();syncWake()};
};
render();
