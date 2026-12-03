// 집중 타이머 모드. 공부를 시작할 때 정한 시간(s.focusLen분, 0이면 자유)이 지나면 모모가 알려준다.
// 실행 중인 공부에 s.running.focus={len,until,round,done}를 붙인다(기존 기록 형식은 그대로).
const FOCUS_CHOICES=[0,25,50,90];
const focusLen=()=>s.focusLen??0;
const focusSound=()=>ui.focusSound!==false;
const mmss=ms=>{const v=Math.max(0,Math.ceil(ms/1000));return String(Math.floor(v/60)).padStart(2,'0')+':'+String(v%60).padStart(2,'0')};
function attachFocus(len,round=1){if(s.running?.type!=='공부')return;if(len)s.running.focus={len,until:Date.now()+len*MINUTE,round,done:false};else delete s.running.focus}
function pickFocus(){
  const cur=s.running?.type==='공부'?(s.running.focus&&!s.running.focus.done?s.running.focus.len:0):focusLen();
  const opts=FOCUS_CHOICES.includes(cur)?FOCUS_CHOICES:[...FOCUS_CHOICES,cur].sort((a,b)=>a-b);
  pop('집중 타이머','<p class="bubble">정한 시간이 끝나면 내가 알려줄게. 공부 중엔 조용히 옆에 있을게.</p><div class="buttons focusOpts">'+opts.map(n=>'<button class="'+(n===cur?'active':'')+'" onclick="chooseFocus('+n+')">'+(n?n+'분':'자유롭게')+'</button>').join('')+'</div>'+
    '<form id="focusCustom" class="row"><input id="focusMin" type="number" min="5" max="180" placeholder="직접 (분)" aria-label="집중 시간 직접 입력"><button>정하기</button></form>'+
    '<label><input type="checkbox" id="focusSnd" style="display:inline;width:auto"'+(focusSound()?' checked':'')+'> 끝날 때 소리·진동</label>'+
    (s.running?.type==='공부'?'<small>지금 공부에 적용하면 지금부터 시간을 셀게.</small>':'<small>다음 공부부터 이 시간으로 시작해.</small>'));
  $('focusSnd').onchange=e=>{ui.focusSound=e.target.checked;saveUi()};
  $('focusCustom').onsubmit=e=>{e.preventDefault();const n=Math.round(+$('focusMin').value);if(n>=5&&n<=180)chooseFocus(n)};
}
function chooseFocus(n){s.focusLen=n;if(s.running?.type==='공부')attachFocus(n);save();modal.close();render()}
function focusChip(){
  if(s.running&&s.running.type!=='공부')return '';
  const f=s.running?.focus;
  return '<button class="focusChip" onclick="pickFocus()">⏱ '+(f&&!f.done?f.len+'분 집중'+(f.round>1?' · '+f.round+'번째':''):focusLen()?focusLen()+'분 집중':'집중 시간 정하기')+' ▾</button>';
}
let audioCtx=null;
function chime(){
  if(!focusSound())return;
  try{navigator.vibrate?.([200,120,200,120,300])}catch{}
  try{audioCtx=audioCtx||new (window.AudioContext||window.webkitAudioContext)();const t=audioCtx.currentTime;
    [[784,0],[988,.22],[1175,.44]].forEach(([f,d])=>{const o=audioCtx.createOscillator(),g=audioCtx.createGain();o.frequency.value=f;o.type='sine';g.gain.setValueAtTime(0.0001,t+d);g.gain.exponentialRampToValueAtTime(0.25,t+d+0.02);g.gain.exponentialRampToValueAtTime(0.0001,t+d+0.5);o.connect(g).connect(audioCtx.destination);o.start(t+d);o.stop(t+d+0.55)})}catch{}
}
function focusDue(){const f=s.running?.type==='공부'&&s.running.focus;return f&&!f.done&&Date.now()>=f.until?f:null}
function focusDone(){
  const f=focusDue();if(!f||modal.open||document.hidden)return;
  f.done=true;save();chime();render();
  const studied=Math.round((Date.now()-s.running.start)/MINUTE),sub=s.running.subject?esc(s.running.subject)+' ':'';
  pop(f.len+'분 집중 끝!','<img class="welcome" src="rest.webp" alt="'+POSE_ALT.rest+'"><p class="bubble">'+sub+f.len+'분 잘 버텼어'+(f.round>1?', 벌써 '+f.round+'번째야':'')+'.'+(studied>=1?' 지금 공부 '+dur(studied)+'째.':'')+' 잠깐 일어나서 쉬자.</p><div class="buttons"><button class="primary" id="fRest">10분 쉬기</button><button id="fMore">한 판 더 ('+f.len+'분)</button><button id="fFree">시간 신경 안 쓰고 계속</button></div>');
  $('fRest').onclick=()=>{start('휴식');s.comeback={type:'휴식',due:Date.now()+10*MINUTE,asked:false,afterBreak:true};save();render()};
  $('fMore').onclick=()=>{attachFocus(f.len,f.round+1);save();modal.close();render()};
  $('fFree').onclick=()=>{delete s.running.focus;save();modal.close();render()};
}
// 기존 함수에 덧붙이기
const baseStartF=start;
start=function(type,label){
  const prevRound=s.running?.type==='휴식'&&s.lastFocusRound?s.lastFocusRound:0;
  if(s.running?.type==='공부'&&s.running.focus)s.lastFocusRound=s.running.focus.round;
  baseStartF(type,label);
  if(type==='공부'&&s.running&&focusLen()){attachFocus(focusLen(),prevRound?prevRound+1:1);save();render()}
  if(type!=='공부'&&type!=='휴식')delete s.lastFocusRound;
};
const baseTick=tick;
tick=function(){
  baseTick();
  const f=s.running?.type==='공부'&&s.running.focus,el=$('timer');
  if(el&&f&&!f.done){el.textContent=mmss(f.until-Date.now());el.classList.add('countdown');const sub=$('timerSub');if(sub){const m=Math.floor((Date.now()-s.running.start)/MINUTE);sub.textContent='남은 집중 시간'+(m?' · 공부 '+dur(m)+'째':'')}}
  else if(el)el.classList.remove('countdown');
  focusDone();
};
const basePushShots=pushShots;
pushShots=function(){
  const list=basePushShots(),f=s.running?.type==='공부'&&s.running.focus;
  if(f&&!f.done&&f.until>Date.now())list.push({at:f.until,title:'하루짝 · 모모',tag:'focus',body:f.len+'분 집중 끝! 잘 버텼어. 잠깐 일어나서 쉬자.'});
  return list.sort((a,b)=>a.at-b.at);
};
const baseRender7=render;
render=function(){
  baseRender7();
  if(tab==='home'){const t=$('timer');if(t){const f=s.running?.type==='공부'&&s.running.focus&&!s.running.focus.done;if(f)t.insertAdjacentHTML('afterend','<small id="timerSub" class="timerSub"></small>');const chip=t.closest('.card').querySelector('.subjectChip');(chip||t.closest('.card').querySelector('.buttons')).insertAdjacentHTML('afterend',focusChip());tick()}}
};
render();
