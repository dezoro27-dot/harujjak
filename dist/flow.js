// '오늘의 흐름'의 지난 기록과 예정 일정을 고치거나 지운다(예: 오후 3시 일정을 새벽 3시로 잘못 넣었을 때).
// 지금 하는 중인 활동은 고치지 않는다(멈춘 뒤 고칠 수 있다). 날짜는 원래 날짜 그대로 두고 시각·길이만 바꾼다.
timeline=function(){
  const [a,b]=bounds(1),rows=[];
  const name=x=>x.type+(x.subject?' · '+x.subject:'')+(x.label?' · '+x.label:'');
  s.logs.forEach((x,i)=>{if(x.end>a&&x.start<b)rows.push({t:Math.max(a,x.start),label:name(x),sub:dur(Math.round((Math.min(b,x.end)-Math.max(a,x.start))/60000))+(x.regret?' · 아쉬움':''),edit:'log',i})});
  if(s.running&&s.running.start<b)rows.push({t:Math.max(a,s.running.start),label:name(s.running),sub:dur(Math.round((Date.now()-Math.max(a,s.running.start))/60000))+' · 지금 하는 중'});
  s.plan.forEach((x,i)=>{if(x.start>=a&&x.start<b)rows.push({t:x.start,label:x.type+(x.label?' · '+x.label:''),sub:'예정 · '+dur(x.len),edit:'plan',i})});
  if(!rows.length)return '<p class="empty">첫 공부나 휴식을 시작하면 여기에 기록돼.</p>';
  return rows.sort((p,q)=>p.t-q.t).map(x=>'<div class="entry"><small>'+clock(x.t)+'</small><b>'+esc(x.label)+'</b><small>'+x.sub+'</small>'+
    (x.edit?'<button class="text entryEdit" onclick="editEntry(\''+x.edit+'\','+x.i+')" aria-label="'+esc(x.label)+' 고치기">고치기</button>':'')+'</div>').join('');
};
function editEntry(kind,i){
  const list=kind==='plan'?s.plan:s.logs,x=list[i];if(!x)return;
  const len=kind==='plan'?x.len:Math.max(1,Math.round((x.end-x.start)/60000));
  pop(kind==='plan'?'일정 고치기':'기록 고치기','<form id="editEntry"><label>활동<select id="eKind">'+options()+'</select></label>'+
    '<label id="eEtcWrap">하는 일<input id="eEtc" maxlength="20" placeholder="예: 샤워, 요리" autocomplete="off"></label>'+
    '<label>시작 시각<input type="time" id="eWhen" required></label><label>소요 시간 (분)<input type="number" id="eLen" min="1" max="1440" required></label>'+
    (kind==='log'?'<label><input type="checkbox" id="eRegret" style="display:inline;width:auto"> 다음에 줄이고 싶은 시간이야</label>':'')+
    '<small>'+new Date(x.start).toLocaleDateString('ko-KR',{month:'long',day:'numeric',weekday:'short'})+' 기록이야. 시각과 길이만 바꿀 수 있어.</small>'+
    '<p id="eErr" class="err"></p><button class="primary">저장하기</button></form>'+
    '<div class="buttons"><button id="eDel">'+(kind==='plan'?'일정 지우기':'기록 지우기')+'</button><button onclick="modal.close()">그만두기</button></div>');
  const k=$('eKind');k.value=x.type;$('eWhen').value=clock(x.start);$('eLen').value=len;$('eEtc').value=x.type==='기타'?x.label||'':'';
  if($('eRegret'))$('eRegret').checked=!!x.regret;
  const sync=()=>{$('eEtcWrap').style.display=k.value==='기타'?'':'none'};k.onchange=sync;sync();
  $('editEntry').onsubmit=e=>{
    e.preventDefault();
    const [h,m]=$('eWhen').value.split(':').map(Number),d=new Date(x.start);d.setHours(h,m,0,0);
    const start=+d,n=+$('eLen').value,end=start+n*60000,type=k.value,err=$('eErr');
    if(!Number.isFinite(start)||!(n>=1&&n<=1440)){err.textContent='시각과 길이를 다시 확인해줘.';return}
    if(kind==='log'){
      if(end>Date.now()){err.textContent='끝나는 시각이 아직 오지 않았어. 시작 시각이나 길이를 줄여줘.';return}
      const others=s.logs.filter((_,j)=>j!==i).concat(s.running?[{...s.running,end:Date.now()}]:[]);
      if(others.some(o=>o.start<end&&o.end>start)){err.textContent='다른 활동 기록과 시간이 겹쳐. 시각이나 길이를 조정해줘.';return}
    }else if(s.plan.some((o,j)=>j!==i&&o.start<end&&o.start+o.len*60000>start)){err.textContent='다른 일정과 시간이 겹쳐. 시각이나 길이를 조정해줘.';return}
    const next={...x,type,start};
    if(kind==='plan')next.len=n;else{next.end=end;next.regret=!!$('eRegret')?.checked}
    if(type!==x.type){delete next.subject;delete next.label;delete next.focus}
    if(type==='기타'){const l=etcCleanLabel($('eEtc').value);if(l){next.label=l;etcRemember(l)}else delete next.label}
    list[i]=next;
    if(kind==='plan'){list.sort((p,q)=>p.start-q.start);if(config().agenda)refreshAgenda()}
    save();modal.close();render();
  };
  let sure=false;
  $('eDel').onclick=()=>{
    if(!sure){sure=true;$('eDel').textContent='정말 지울까? 한 번 더 눌러줘';$('eDel').classList.add('primary');return}
    list.splice(i,1);if(kind==='plan'&&config().agenda)refreshAgenda();save();modal.close();render();
  };
}
document.head.insertAdjacentHTML('beforeend','<style>.entryEdit{padding:2px 6px;font-size:13px;white-space:nowrap}.entry small:nth-of-type(2){min-width:0}</style>');
