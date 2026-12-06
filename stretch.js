// 스트레칭 푸시: 공부를 정한 간격(s.health.interval)만큼 이어서 하면, 앱을 닫아도 푸시로 "기지개 켜자"를 보낸다.
// 공부가 계속되면 간격마다 다시 보낸다. 시각은 공부 기록에서 계산해서 매번 같은 값이 나오게 한다(서버 목록이 흔들리지 않게).
// 쉴 때 앱 안에서 묻는 기존 방식은 그대로. ui.stretchPush=false면 끈다(기본 켜짐).
const stretchPushOn=()=>ui.stretchPush!==false;
function stretchTimes(max=2){
  const h=s.health||{},r=s.running,I=(h.interval||0)*MINUTE;if(!I||r?.type!=='공부')return [];
  const anchor=h.anchor||0,before=s.logs.filter(x=>x.type==='공부').reduce((n,x)=>n+Math.max(0,x.end-Math.max(anchor,x.start)),0);
  let at=Math.max(anchor,r.start)+Math.max(0,I-before);const now=Date.now()+5000;
  if(at<=now)at+=Math.ceil((now-at)/I)*I;
  const out=[];for(let i=0;i<max;i++)out.push(at+i*I);return out;
}
function stretchBody(n){
  const d=dur(s.health.interval*n),p=typeof persona==='function'?persona():'coach';
  return ({coach:'공부 '+d+'째야. 1분만 일어나서 목·어깨 돌리고 다시 앉자.',
    warm:'벌써 '+d+'째 앉아 있었네. 몸도 애쓰고 있어. 잠깐 기지개 켜고 와.',
    kind:'공부 '+d+' 돌파! 같이 쭉쭉 기지개 켜자!',
    smart:'연속 공부 '+d+'. 1분 스트레칭 후 재개. 혈류가 돌아야 집중이 유지돼.'})[p];
}
const basePushShotsS=pushShots;
pushShots=function(){
  const list=basePushShotsS();
  if(stretchPushOn()){
    const h=s.health||{},I=(h.interval||0)*MINUTE,r=s.running;
    for(const at of stretchTimes()){
      // 마지막 스트레칭 뒤로 몇 번째 간격인지(문구에 'n시간째'로 쓴다)
      const before=s.logs.filter(x=>x.type==='공부').reduce((n,x)=>n+Math.max(0,x.end-Math.max(h.anchor||0,x.start)),0);
      const n=Math.max(1,Math.round((before+at-Math.max(h.anchor||0,r.start))/I));
      list.push({at,title:'하루짝 · 모모',tag:'stretch',body:stretchBody(n)});
    }
  }
  // 서버는 한 번에 30개까지만 받는다. 넘치면 가장 먼 것부터 뺀다.
  return list.sort((a,b)=>a.at-b.at).slice(0,30);
};
// 루틴 설정에 '공부 중에도 푸시로' 스위치
const baseRoutineSettingsS=routineSettings;
routineSettings=function(){
  baseRoutineSettingsS();
  const sel=$('st');if(!sel)return;
  sel.closest('label').insertAdjacentHTML('afterend','<label id="spWrap"><input type="checkbox" id="sp" style="display:inline;width:auto"'+(stretchPushOn()?' checked':'')+'> 공부 중에도 푸시로 알려주기</label><small id="spHint">앱을 닫아도 정한 간격마다 알림이 와. 푸시는 하루 설정의 ‘앱을 닫아도 알림 받기’가 켜져 있어야 해.</small>');
  const sync=()=>{const on=+sel.value>0;$('spWrap').style.display=on?'':'none';$('spHint').style.display=on?'':'none'};sel.addEventListener('change',sync);sync();
  const form=$('routine'),orig=form.onsubmit;
  form.onsubmit=e=>{ui.stretchPush=$('sp').checked;saveUi();orig(e)};
};
const baseRoutinePanelS=routinePanel;
routinePanel=function(){
  const h=s.health||{};let html=baseRoutinePanelS();
  if(h.interval&&stretchPushOn())html=html.replace('마다, 다음 휴식 때','마다 · 공부 중엔 푸시, 쉴 땐 앱에서');
  return html;
};
