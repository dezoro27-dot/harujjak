// '오늘의 흐름'의 지난 기록과 예정 일정을 고치거나 지운다(예: 오후 3시 일정을 새벽 3시로 잘못 넣었을 때).
// 지금 하는 중인 활동은 고치지 않는다(멈춘 뒤 고칠 수 있다). 날짜는 원래 날짜 그대로 두고 시각·길이만 바꾼다.
// ‹ › 로 지난 날(최대 60일 전)로 넘겨서 그날 기록도 보고, 고치고, 빠진 기록을 더할 수 있다(flowDay: 0=오늘, 1=어제…).
// 앞으로 날(최대 60일 뒤, flowDay 음수)에는 일정만 미리 잡을 수 있다.
let flowDay=0;const FLOW_MAX=60;
function flowBounds(){const a=new Date();a.setHours(0,0,0,0);a.setDate(a.getDate()-flowDay);const b=new Date(a);b.setDate(b.getDate()+1);return [+a,+b]}
function flowGo(step){flowDay=Math.min(FLOW_MAX,Math.max(-FLOW_MAX,flowDay+step));render();document.getElementById('flowCard')?.scrollIntoView({block:'nearest'})}
timeline=function(){
  const [a,b]=flowBounds(),rows=[];
  const name=x=>x.type+(x.subject?' · '+x.subject:'')+(x.label?' · '+x.label:'');
  s.logs.forEach((x,i)=>{if(x.end>a&&x.start<b)rows.push({t:Math.max(a,x.start),label:name(x),sub:dur(Math.round((Math.min(b,x.end)-Math.max(a,x.start))/60000))+(x.regret?' · 아쉬움':''),edit:'log',i})});
  if(s.running&&s.running.start<b&&Date.now()>a)rows.push({t:Math.max(a,s.running.start),label:name(s.running),sub:dur(Math.round((Math.min(b,Date.now())-Math.max(a,s.running.start))/60000))+' · 지금 하는 중'});
  s.plan.forEach((x,i)=>{if(x.start>=a&&x.start<b)rows.push({t:x.start,label:x.type+(x.label?' · '+x.label:''),sub:(x.rid?'🔁 ':'')+(x.start+x.len*60000<Date.now()?'일정 · ':'예정 · ')+dur(x.len),edit:'plan',i})});
  if(!rows.length)return '<p class="empty">'+(flowDay<0?'아직 잡은 일정이 없어. 미리 정해두면 그날 5분 전에 알려줄게.':flowDay?'이 날은 기록이 없어. 빠진 기록이 있으면 더할 수 있어.':'첫 공부나 휴식을 시작하면 여기에 기록돼.')+'</p>';
  return rows.sort((p,q)=>p.t-q.t).map(x=>'<div class="entry"><small>'+clock(x.t)+'</small><b>'+esc(x.label)+'</b><small>'+x.sub+'</small>'+
    (x.edit?'<button class="text entryEdit" onclick="editEntry(\''+x.edit+'\','+x.i+')" aria-label="'+esc(x.label)+' 고치기">고치기</button>':'')+'</div>').join('');
};
function editEntry(kind,i){
  const list=kind==='plan'?s.plan:s.logs,adding=i<0;
  // 새로 더할 때: 지난/앞으로 날은 낮 12시, 오늘 기록은 30분 전, 오늘 일정은 30분 뒤(10분 단위)
  const base=flowBounds()[0],T10=600000;
  const st=flowDay?base+12*3600000:kind==='plan'?Math.ceil((Date.now()+1800000)/T10)*T10:Math.max(base,Date.now()-1800000);
  const x=adding?(kind==='plan'?{type:'약속',start:st,len:30}:{type:'공부',start:st,end:st+1800000}):list[i];if(!x)return;
  const len=kind==='plan'?x.len:Math.max(1,Math.round((x.end-x.start)/60000));
  const rep=kind==='plan'&&x.rid?repeatOf(x.rid):null;
  pop(adding?(kind==='plan'?(flowDay===0?'일정 잡기':flowDay<0?'이 날 일정 잡기':'이 날 일정 더하기'):'이 날 기록 더하기'):kind==='plan'?(rep?'🔁 반복 일정 고치기':'일정 고치기'):'기록 고치기','<form id="editEntry"><label>활동<select id="eKind">'+options()+'</select></label>'+
    '<label id="eEtcWrap">하는 일<input id="eEtc" maxlength="20" placeholder="예: 샤워, 요리" autocomplete="off"></label>'+
    '<label>시작 시각<input type="time" id="eWhen" required></label><label>소요 시간 (분)<input type="number" id="eLen" min="1" max="'+(kind==='log'?10080:1440)+'" required></label>'+
    (kind==='log'?'<label><input type="checkbox" id="eRegret" style="display:inline;width:auto"> 다음에 줄이고 싶은 시간이야</label>':repeatFields())+
    '<small>'+new Date(x.start).toLocaleDateString('ko-KR',{month:'long',day:'numeric',weekday:'short'})+(adding?(kind==='plan'?' 일정으로 더해.':' 기록으로 더해.'):kind==='plan'?' 일정이야.':' 기록이야. 시각과 길이만 바꿀 수 있어.')+'</small>'+
    '<p id="eErr" class="err"></p><div id="eScope" class="buttons" style="display:none"><button type="button" id="eOne">이 날만 바꾸기</button><button type="button" class="primary" id="eAll">이 날부터 전부 바꾸기</button></div><button class="primary" id="eSave">저장하기</button></form>'+
    '<div class="buttons">'+(adding?'':rep?'<button id="eDel">이 날만 지우기</button><button id="eDelAll">반복 전체 그만하기</button>':'<button id="eDel">'+(kind==='plan'?'일정 지우기':'기록 지우기')+'</button>')+'<button onclick="modal.close()">그만두기</button></div>');
  const k=$('eKind');k.value=x.type;$('eWhen').value=clock(x.start);$('eLen').value=len;$('eEtc').value=x.type==='기타'?x.label||'':'';
  if($('eRegret'))$('eRegret').checked=!!x.regret;
  if(kind==='plan')repeatFieldsInit(rep,x.start);
  const sync=()=>{$('eEtcWrap').style.display=k.value==='기타'?'':'none'};k.onchange=sync;sync();
  let scope='';
  $('eOne').onclick=()=>{scope='one';$('editEntry').requestSubmit()};
  $('eAll').onclick=()=>{scope='all';$('editEntry').requestSubmit()};
  $('editEntry').onsubmit=e=>{
    e.preventDefault();
    const [h,m]=$('eWhen').value.split(':').map(Number),d=new Date(x.start);d.setHours(h,m,0,0);
    const start=+d,n=+$('eLen').value,end=start+n*60000,type=k.value,err=$('eErr');
    if(!Number.isFinite(start)||!(n>=1&&n<=(kind==='log'?10080:1440))){err.textContent='시각과 길이를 다시 확인해줘.';return}
    if((kind==='plan'?s.plan:s.logs)!==list||!list.includes(x)){err.textContent='다른 창에서 기록이 바뀌었어. 이 창을 닫고 다시 열어줘.';return}
    const label=type==='기타'?etcCleanLabel($('eEtc').value):'';
    if(kind==='log'){
      if(end>Date.now()){err.textContent='끝나는 시각이 아직 오지 않았어. 시작 시각이나 길이를 줄여줘.';return}
      const others=s.logs.filter((_,j)=>j!==i).concat(s.running?[{...s.running,end:Date.now()}]:[]);
      if(others.some(o=>o.start<end&&o.end>start)){err.textContent='다른 활동 기록과 시간이 겹쳐. 시각이나 길이를 조정해줘.';return}
    }else{
      const rv=repeatFieldsRead();if(rv.error){err.textContent=rv.error;return}
      if(s.plan.some((o,j)=>j!==i&&!(rep&&scope==='all'&&o.rid===x.rid)&&o.start<end&&o.start+o.len*60000>start)){err.textContent='다른 일정과 시간이 겹쳐. 시각이나 길이를 조정해줘.';return}
      // 반복 일정 하나를 고칠 때는 이 날만인지, 이 날부터 전부인지 묻는다
      if(rep&&!scope){$('eScope').style.display='';$('eSave').style.display='none';err.textContent='';return}
      if(label)etcRemember(label);
      const rule={type,label,time:$('eWhen').value,len:n,days:rv.days,until:rv.until};
      if(rep&&scope==='all'){
        const nr=repeatChangeFrom(rep,day(new Date(x.start)),rv.days?rule:null,null),still=s.plan.indexOf(x);
        if(still>=0)s.plan.splice(still,1); // 이미 지난 그날 일정도 고친 값으로 바꾼다
        if(nr)repeatEnsureDay(nr,{type,label,start,len:n});else{const o={type,start,len:n};if(label)o.label=label;s.plan.push(o);s.plan.sort((p,q)=>p.start-q.start)}
        if(config().agenda)refreshAgenda();save();render();if(nr)repeatSaid('changed',nr);else modal.close();return}
      if(rv.days&&!rep){ // 새 반복 일정 만들기(일반 일정을 반복으로 바꾸는 경우 포함)
        if(!adding)s.plan.splice(s.plan.indexOf(x),1);
        const nr=repeatCreate({...rule,from:day(new Date(start))});repeatEnsureDay(nr,{type,label,start,len:n});if(config().agenda)refreshAgenda();save();render();repeatSaid('made',nr);return}
    }
    const next={...x,type,start};
    if(kind==='plan'){next.len=n;delete next.end;if(rep)next.edited=true}else{next.end=end;next.regret=!!$('eRegret')?.checked}
    if(type!==x.type){delete next.subject;delete next.label;delete next.focus}
    if(type==='기타'){if(label){next.label=label;if(kind==='log')etcRemember(label)}else delete next.label}
    if(adding){list.push(next);list.sort((p,q)=>p.start-q.start)}else list[list.indexOf(x)]=next;
    if(kind==='plan'){list.sort((p,q)=>p.start-q.start);if(config().agenda)refreshAgenda()}
    save();modal.close();render();
  };
  let sure=false;
  if($('eDel'))$('eDel').onclick=()=>{
    if(!sure){sure=true;$('eDel').textContent='정말 지울까? 한 번 더 눌러줘';$('eDel').classList.add('primary');return}
    const j=(kind==='plan'?s.plan:s.logs)===list?list.indexOf(x):-1;if(j<0){modal.close();render();return}
    list.splice(j,1);if(kind==='plan'&&config().agenda)refreshAgenda();save();modal.close();render();
  };
  let sureAll=false;
  if($('eDelAll'))$('eDelAll').onclick=()=>{
    if(!sureAll){sureAll=true;$('eDelAll').textContent='이 날부터 반복을 그만할까? 한 번 더 눌러줘';$('eDelAll').classList.add('primary');return}
    if(s.plan!==list){modal.close();render();return}
    repeatChangeFrom(rep,day(new Date(x.start)),null,null);save();modal.close();render();
  };
}
document.head.insertAdjacentHTML('beforeend','<style>.entryEdit{padding:2px 6px;font-size:13px;white-space:nowrap}.entry small:nth-of-type(2){min-width:0}</style>');
// 카드 머리: ‹ 날짜 › 넘기기, 지난 날에는 '이 날 기록 더하기'
const baseHomeFlow=home;
home=function(){
  const html=baseHomeFlow();
  const [a]=flowBounds(),label=flowDay===0?'오늘의 흐름':flowDay===1?'어제의 흐름':flowDay===-1?'내일의 흐름':new Date(a).toLocaleDateString('ko-KR',{month:'long',day:'numeric',weekday:'short'});
  const nav='<div class="flowNav"><button class="text" onclick="flowGo(1)" aria-label="하루 전"'+(flowDay>=FLOW_MAX?' disabled':'')+'>‹</button><h2>'+label+'</h2><button class="text" onclick="flowGo(-1)" aria-label="하루 뒤"'+(flowDay<=-FLOW_MAX?' disabled':'')+'>›</button></div>';
  const add=flowDay<0?'<button class="text" onclick="editEntry(\'plan\',-1)">＋ 이 날 일정 잡기</button>':flowDay?'<button class="text" onclick="editEntry(\'log\',-1)">＋ 이 날 기록 더하기</button>':'<button class="text" onclick="logForm()">＋ 지난 활동 기록</button>';
  let out=html.replace('<section class="card"><div class="row"><h2>오늘의 흐름</h2><button class="text" onclick="logForm()">＋ 지난 활동 기록</button></div>','<section class="card" id="flowCard"><div class="row">'+nav+add+'</div>');
  if(!flowDay)out=out.replace('<button onclick="schedule()">＋ 일정 잡기</button>','<button onclick="editEntry(\'plan\',-1)">＋ 일정 잡기</button><button onclick="repeatList()">🔁 반복 일정</button>');
  if(flowDay)out=out.replace('<div class="buttons"><button onclick="replan()">계획이 바뀌었어</button><button onclick="schedule()">＋ 일정 잡기</button></div>','<div class="buttons">'+(flowDay>0?'<button onclick="editEntry(\'plan\',-1)">＋ 이 날 일정 더하기</button>':'')+'<button onclick="flowDay=0;render()">오늘로 돌아가기</button></div>');
  return out;
};
document.head.insertAdjacentHTML('beforeend','<style>.flowNav{display:flex;align-items:center;gap:4px}.flowNav h2{margin:0}.flowNav button{font-size:20px;padding:0 8px;line-height:1.2}.flowNav button:disabled{opacity:.3}</style>');
