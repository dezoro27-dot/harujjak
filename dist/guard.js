// 공부 타이머를 깜빡하고 켜둔 경우를 잡는다. 공부가 6시간을 넘었거나, 잘 시간 1시간 뒤까지 이어졌으면
// 기록하기 전에 "정말 이만큼 했어?" 하고 묻고, 끝난 시각을 고칠 수 있게 한다.
// 한 번 "맞아"라고 하면 그 공부에는 다시 묻지 않는다(s.running.longOk).
const LONG_STUDY_MS=6*3600000;
function longStudy(){
  const r=s.running;if(r?.type!=='공부'||r.longOk)return false;
  const ms=Date.now()-r.start;if(ms<2*3600000)return false;
  if(ms>=LONG_STUDY_MS)return true;
  const bed=bedtime(s.bed||'23:00',r.start);
  return bed>r.start&&Date.now()>bed+3600000;
}
function longLine(kind,d){
  const p=typeof persona==='function'?persona():'coach';
  return ({
    ask:{coach:'공부 타이머가 '+d+'째 켜져 있어. 혹시 끄는 걸 깜빡했어? 실제로 끝낸 시각을 알려주면 그만큼만 기록할게.',
      warm:'타이머가 '+d+'째 켜져 있네. 혹시 깜빡했어도 괜찮아. 실제로 끝낸 시각만 알려주면 내가 고쳐둘게.',
      kind:'타이머가 '+d+'째 돌아가고 있어! 혹시 끄는 걸 깜빡했어? 끝낸 시각 알려주면 바로 고쳐줄게!',
      smart:'공부 타이머 '+d+' 경과. 미종료 가능성 있음. 실제 종료 시각을 넣으면 그 시각까지만 기록해.'},
    fixed:{coach:'끝난 시각을 고쳤어. 공부 '+d+'로 기록했어.',warm:'고쳐뒀어. 공부 '+d+', 그것도 충분히 애썼어.',kind:'고쳤어! 공부 '+d+' 기록 완료!',smart:'수정 완료. 공부 '+d+' 기록.'}
  })[kind][p]||'';
}
// then: 확인이 끝난 뒤 이어서 할 일(멈추기, 다른 활동 시작 등). 없으면 계속 공부한다.
function askLongStudy(then){
  const r=s.running,d=dur(Math.round((Date.now()-r.start)/MINUTE));
  const bed=bedtime(s.bed||'23:00',r.start),guess=bed>r.start&&bed<Date.now()?bed:Date.now();
  pop('⏰ 타이머가 아직 켜져 있어','<img class="welcome" src="study.webp" alt="'+POSE_ALT.study+'"><p class="bubble">'+longLine('ask',d)+'</p>'+
    '<p><small>시작 '+new Date(r.start).toLocaleString('ko-KR',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit',hour12:false})+'</small></p>'+
    '<form id="longFix"><label>실제로 끝낸 시각<input id="longEnd" type="time" required></label><p id="longErr" class="err"></p><button class="primary">이 시각까지만 기록</button></form>'+
    '<div class="buttons"><button id="longOk">'+(then?'맞아, '+d+' 다 했어':'아직 공부 중이야')+'</button></div>');
  $('longEnd').value=clock(guess);
  $('longOk').onclick=()=>{if(s.running)s.running.longOk=true;save();modal.close();then?then():render()};
  $('longFix').onsubmit=e=>{e.preventDefault();
    const [h,m]=$('longEnd').value.split(':').map(Number),end=new Date(r.start);end.setHours(h,m,0,0);
    while(+end<=r.start)end.setDate(end.getDate()+1);
    if(+end>Date.now()){$('longErr').textContent='아직 오지 않은 시각이야. 다시 골라줘.';return}
    const run=s.running;if(!run)return modal.close();
    s.logs.push({...run,end:+end});s.running=null;delete s.comeback;save();render();
    pop('기록을 고쳤어','<img class="welcome" src="back.webp" alt="'+POSE_ALT.back+'"><p class="bubble">'+longLine('fixed',dur(Math.round((+end-run.start)/MINUTE)))+'</p><div class="buttons"><button class="primary" id="longDone">확인</button></div>');
    $('longDone').onclick=()=>{modal.close();if(then&&then.next)then.next()};
  };
}
const baseStartG=start;
start=function(type,label){
  if(longStudy()){
    // replan()·resumeWith()는 start 뒤에 돌아올 시각(s.comeback)을 넣는다. 확인이 끝나 실제로 시작할 때 그 값을 다시 넣어준다.
    const cb0=s.comeback,go=()=>{start(type,label);if(go.cb){s.comeback=go.cb;save();render()}};go.next=go;
    setTimeout(()=>{if(s.comeback!==cb0){go.cb=s.comeback;s.comeback=cb0;save()}},0);
    return askLongStudy(go)}
  baseStartG(type,label);
};
const baseStopG=stop;
stop=function(){
  if(longStudy())return askLongStudy(()=>stop());
  baseStopG();
};
const baseChooseSubjectG=chooseSubject;
chooseSubject=function(i){
  if(longStudy())return askLongStudy(()=>chooseSubject(i));
  baseChooseSubjectG(i);
};
// 앱을 다시 열었을 때도 먼저 물어본다(다른 창이 열려 있으면 닫힌 뒤에)
function checkLongStudy(){if(longStudy()&&!modal.open&&!document.hidden&&!s.running.longAsked){s.running.longAsked=true;save();askLongStudy(null)}}
setInterval(checkLongStudy,5000);
document.addEventListener('visibilitychange',()=>setTimeout(checkLongStudy,800));
setTimeout(checkLongStudy,1500);
