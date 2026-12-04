// 반복 일정: s.repeats=[{id,type,label,time:'HH:MM',len,days:[0-6],from,until,made:[날짜]}].
// 오늘부터 60일 앞까지 실제 일정(s.plan, rid=반복 id)을 미리 만들어 둔다. 그래서 시간표·알림·고치기가 보통 일정과 똑같이 동작한다.
// 만든 날짜는 made에 적어서, 하루치를 지우거나 아침 계획에서 바꿔도 다시 생기지 않는다.
const REPEAT_AHEAD=60,DOW='일월화수목금토';
const repeatList_=()=>Array.isArray(s.repeats)?s.repeats:(s.repeats=[]);
const repeatOf=id=>repeatList_().find(r=>r.id===id)||null;
const dayShift=(ds,n)=>{const d=new Date(ds+'T00:00');d.setDate(d.getDate()+n);return day(d)};
function repeatDaysText(days){
  const k=[...days].sort().join('');
  return k==='0123456'?'매일':k==='12345'?'평일':k==='06'?'주말':'매주 '+[...days].sort((a,b)=>((a+6)%7)-((b+6)%7)).map(d=>DOW[d]).join('·')+'요일';
}
function repLine(kind,v={}){
  const p=typeof persona==='function'?persona():'coach',w=v.what||'',when=v.when||'';
  return ({
    empty:{coach:'아직 반복 일정이 없어. 일정을 잡을 때 ‘반복’을 고르면 여기에 모여.',warm:'아직 반복 일정이 없어. 매일 하는 일이 있으면 천천히 하나씩 넣어봐.',kind:'아직 반복 일정이 없어! 일정 잡을 때 ‘반복’을 고르면 여기 예쁘게 모아줄게!',smart:'반복 일정 0개. 일정 창의 ‘반복’에서 등록해.'},
    note:{coach:'앞으로 60일치 일정이 미리 만들어지고, 날마다 이어서 채워져. 하루만 바꾸려면 그날 일정의 ‘고치기’를 눌러.',warm:'앞으로 60일치를 미리 잡아두고 날마다 이어서 채워둘게. 하루만 바꾸고 싶으면 그날 ‘고치기’를 눌러줘.',kind:'60일치를 미리 잡아두고 날마다 채워둘게! 하루만 바꾸려면 그날 ‘고치기’를 눌러줘!',smart:'60일치 자동 생성, 매일 갱신. 하루 단위 수정은 해당 일정 ‘고치기’.'},
    made:{coach:when+' '+w+' 잡아뒀어. 시간표에도 들어가고 5분 전에 알려줄게.',warm:when+' '+w+', 잡아뒀어. 매번 꼭 지키지 않아도 괜찮아. 내가 5분 전에 살짝 알려줄게.',kind:when+' '+w+' 잡았어! 매번 5분 전에 꼭 알려줄게!',smart:'등록 완료: '+when+' '+w+'. 60일치 생성, 시작 5분 전 알림.'},
    changed:{coach:'바꿨어. 이 날부터는 '+when+' '+w+'. 지난 일정은 그대로 뒀어.',warm:'바꿔뒀어. 이 날부터는 '+when+' '+w+'. 지난 일정은 그대로 있으니 걱정 마.',kind:'바꿨어! 이 날부터는 '+when+' '+w+'! 지난 일정은 그대로야!',smart:'변경 완료: 이 날부터 '+when+' '+w+'. 이전 일정 유지.'},
    stopAsk:{coach:w+' ('+when+') 반복을 오늘부터 그만할게. 지난 일정은 그대로 남아.',warm:w+' ('+when+') 반복을 오늘부터 쉬어갈게. 그동안 해온 일정은 그대로 남겨둘게.',kind:w+' ('+when+') 반복을 오늘부터 그만할까? 지난 일정은 그대로 남아!',smart:w+' ('+when+') 반복을 오늘부로 종료. 지난 일정은 유지.'},
    stopped:{coach:'반복을 그만했어. 필요하면 언제든 다시 만들 수 있어.',warm:'반복을 멈췄어. 그동안 꾸준히 해온 것만으로도 충분히 잘했어.',kind:'반복을 그만했어! 언제든 다시 만들 수 있어!',smart:'반복 종료됨.'}
  })[kind][p]||'';
}
const repWhat=r=>r.type==='기타'&&r.label?r.label:r.type+(r.label?' · '+r.label:'');
function repeatSaid(kind,r){
  const what=esc(repWhat(r)),when=repeatDaysText(r.days)+' '+r.time+(r.until?' ('+r.until.slice(5).replace('-','/')+'까지)':'');
  pop(kind==='made'?'🔁 반복 일정 잡았어':'🔁 반복 일정 바꿨어','<img class="welcome" src="back.webp" alt="'+POSE_ALT.back+'"><p class="bubble">'+repLine(kind,{what,when})+'</p><div class="buttons"><button class="primary" onclick="modal.close()">좋아</button><button onclick="repeatList()">반복 일정 보기</button></div>');
}
function repeatFields(){
  return '<label>반복<select id="eRep"><option value="">반복 안 함</option><option value="daily">매일</option><option value="weekdays">평일 (월~금)</option><option value="weekly" id="eRepWeekly">매주</option><option value="custom">요일 고르기</option></select></label>'+
    '<div id="eRepDays" class="repDays">'+[1,2,3,4,5,6,0].map(d=>'<label><input type="checkbox" value="'+d+'">'+DOW[d]+'</label>').join('')+'</div>'+
    '<label id="eUntilWrap">끝나는 날 <small>(비워두면 계속)</small><input type="date" id="eUntil"></label>';
}
function repeatFieldsInit(rep,start){
  const dow=new Date(start).getDay(),sel=$('eRep');$('eRepWeekly').textContent='매주 '+DOW[dow]+'요일';sel.dataset.dow=dow;
  if(rep){const k=[...rep.days].sort().join('');sel.value=k==='0123456'?'daily':k==='12345'?'weekdays':rep.days.length===1&&rep.days[0]===dow?'weekly':'custom';
    document.querySelectorAll('#eRepDays input').forEach(c=>c.checked=rep.days.includes(+c.value));$('eUntil').value=rep.until||''}
  else document.querySelectorAll('#eRepDays input').forEach(c=>c.checked=+c.value===dow);
  $('eUntil').min=day(new Date(start));
  const sync=()=>{$('eRepDays').style.display=sel.value==='custom'?'':'none';$('eUntilWrap').style.display=sel.value?'':'none'};sel.onchange=sync;sync();
}
function repeatFieldsRead(){
  const sel=$('eRep'),v=sel.value,dow=+sel.dataset.dow;
  if(!v)return {days:null,until:''};
  const days=v==='daily'?[0,1,2,3,4,5,6]:v==='weekdays'?[1,2,3,4,5]:v==='weekly'?[dow]:[...document.querySelectorAll('#eRepDays input:checked')].map(c=>+c.value);
  if(!days.length)return {error:'반복할 요일을 하나 이상 골라줘.'};
  const until=$('eUntil').value;if(until&&until<$('eUntil').min)return {error:'끝나는 날이 시작하는 날보다 앞이야.'};
  return {days,until};
}
// 오늘부터 60일 앞까지 아직 안 만든 날의 일정을 만든다. 다른 일정과 겹치는 날은 건너뛴다.
function repeatTopUp(){
  const today=day();let changedToday=false;
  s.repeats=repeatList_().filter(r=>!r.until||r.until>=today);
  for(const r of s.repeats){
    r.made=(r.made||[]).filter(d=>d>=today);
    for(let n=0;n<=REPEAT_AHEAD;n++){
      const ds=dayShift(today,n);
      if(ds<r.from||(r.until&&ds>r.until)||r.made.includes(ds))continue;
      const dt=new Date(ds+'T00:00');if(!r.days.includes(dt.getDay()))continue;
      r.made.push(ds);
      const start=+new Date(ds+'T'+r.time),end=start+r.len*60000;
      if(start<Date.now()-60000&&ds===today)continue; // 오늘 이미 지난 시각은 만들지 않는다
      if(s.plan.some(o=>o.start<end&&o.start+o.len*60000>start))continue;
      const o={type:r.type,start,len:r.len,rid:r.id};if(r.label)o.label=r.label;
      s.plan.push(o);if(ds===today)changedToday=true;
    }
  }
  s.plan.sort((a,b)=>a.start-b.start);
  if(changedToday&&config().agenda)refreshAgenda();
  s.repeatDay=today;save();
}
function repeatCreate(rule){
  const r={id:'r'+Date.now().toString(36)+Math.random().toString(36).slice(2,5),type:rule.type,time:rule.time,len:rule.len,days:rule.days,from:rule.from,until:rule.until||'',made:[...(rule.made||[])]};
  if(rule.label)r.label=rule.label;
  repeatList_().push(r);repeatTopUp();return r;
}
// ds(그날)부터 반복을 바꾸거나 그만한다. 그 전 날짜의 일정은 그대로 둔다.
// newRule: 새 규칙(없으면 그만), single: 반복은 그만하고 그날 하나만 남길 일정
// 이미 지난 일정(시작 시각이 지금보다 앞)은 그대로 두고, 앞으로 올 것만 지우고 다시 만든다.
// '이 날만 지우기'로 지운 날은 새 규칙에서도 다시 만들지 않는다.
function repeatChangeFrom(rep,ds,newRule,single){
  const now=Date.now(),onDay=o=>o.rid===rep.id&&day(new Date(o.start))>=ds;
  const deleted=(rep.made||[]).filter(d=>d>=ds&&!s.plan.some(o=>o.rid===rep.id&&day(new Date(o.start))===d));
  s.plan=s.plan.filter(o=>!(onDay(o)&&o.start>=now));
  rep.made=(rep.made||[]).filter(d=>d<ds);
  if(rep.from<ds)rep.until=dayShift(ds,-1);else s.repeats=repeatList_().filter(r=>r!==rep);
  let nr=null;
  if(newRule)nr=repeatCreate({...newRule,from:ds,made:deleted});
  else{if(single){const o={type:single.type,start:single.start,len:single.len};if(single.label)o.label=single.label;s.plan.push(o)}repeatTopUp()}
  s.plan.sort((a,b)=>a.start-b.start);if(config().agenda)refreshAgenda();
  return nr;
}
// 반복의 그날 일정이 없으면(이미 지난 시각이라 안 만들어진 경우 등) 그날 것을 하나 넣는다
function repeatEnsureDay(rep,item){
  const ds=day(new Date(item.start));
  if(s.plan.some(o=>o.rid===rep.id&&day(new Date(o.start))===ds))return;
  const o={type:item.type,start:item.start,len:item.len,rid:rep.id};if(item.label)o.label=item.label;
  s.plan.push(o);s.plan.sort((a,b)=>a.start-b.start);if(!rep.made.includes(ds)&&ds>=day())rep.made.push(ds);
}
function repeatList(){
  const list=repeatList_();
  pop('🔁 반복 일정',(list.length?list.map(r=>'<div class="entry"><small>'+r.time+'</small><b>'+esc(r.type+(r.label?' · '+r.label:''))+'</b><small>'+repeatDaysText(r.days)+' · '+dur(r.len)+(r.until?' · '+r.until.slice(5).replace('-','/')+'까지':'')+'</small><button class="text entryEdit" onclick="repeatStop(\''+r.id+'\')">그만하기</button></div>').join(''):
    '<p class="bubble">'+repLine('empty')+'</p>')+
    '<div class="buttons"><button class="primary" onclick="flowDay=0;editEntry(\'plan\',-1);$(\'eRep\').value=\'daily\';$(\'eRep\').onchange()">＋ 반복 일정 만들기</button><button onclick="modal.close()">닫기</button></div><small>'+repLine('note')+'</small>');
}
function repeatStop(id){
  const r=repeatOf(id);if(!r)return;
  pop('반복을 그만할까?','<p class="bubble">'+repLine('stopAsk',{what:esc(repWhat(r)),when:repeatDaysText(r.days)+' '+r.time})+'</p><div class="buttons"><button class="primary" id="doRepStop">그만하기</button><button onclick="repeatList()">돌아가기</button></div>');
  $('doRepStop').onclick=()=>{repeatChangeFrom(r,day(),null,null);if(config().agenda)refreshAgenda();save();render();pop('반복을 그만했어','<p class="bubble">'+repLine('stopped')+'</p><div class="buttons"><button class="primary" onclick="modal.close()">확인</button><button onclick="repeatList()">반복 일정 보기</button></div>')};
}
// 날이 바뀌면(앱을 연 날마다) 60일 앞까지 이어서 채운다
const baseRenderRepeat=render;
render=function(){if(repeatList_().length&&s.repeatDay!==day())repeatTopUp();baseRenderRepeat()};
document.head.insertAdjacentHTML('beforeend','<style>.repDays{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0}.repDays label{display:flex;align-items:center;gap:3px;margin:0;padding:4px 9px;border:1px solid #d7dbce;border-radius:99px;font-weight:600}.repDays input{width:auto;margin:0}</style>');

if(typeof NOTE_ROWS!=='undefined'){
  NOTE_ROWS.push(
    ['반복할 요일을 하나 이상 골라줘.','반복할 요일을 하나만이라도 골라줄래?','반복할 요일을 하나 이상 골라줘!','반복 요일 필수.',1],
    ['끝나는 날이 시작하는 날보다 앞이야.','끝나는 날이 시작하는 날보다 앞이야. 한 번만 다시 봐줄래?','끝나는 날이 시작하는 날보다 앞이야! 다시 골라줘!','종료일이 시작일보다 앞섬.',1],
    ['다른 일정과 시간이 겹쳐. 시각이나 길이를 조정해줘.','다른 일정이랑 시간이 겹쳐. 시각이나 길이를 살짝 바꿔볼까?','다른 일정이랑 겹쳐! 시각이나 길이를 바꿔줘!','일정 겹침. 시각 또는 길이 수정.',1],
    ['다른 활동 기록과 시간이 겹쳐. 시각이나 길이를 조정해줘.','다른 기록이랑 시간이 겹쳐. 시각이나 길이를 살짝 바꿔볼까?','다른 기록이랑 겹쳐! 시각이나 길이를 바꿔줘!','기록 겹침. 시각 또는 길이 수정.',1],
    ['끝나는 시각이 아직 오지 않았어. 시작 시각이나 길이를 줄여줘.','끝나는 시각이 아직 안 왔어. 시작 시각이나 길이를 조금 줄여줄래?','끝나는 시각이 아직 안 왔어! 시작 시각이나 길이를 줄여줘!','종료 시각이 미래. 시작 또는 길이 수정.',1],
    ['시각과 길이를 다시 확인해줘.','시각이랑 길이를 한 번만 다시 봐줄래?','시각이랑 길이를 다시 확인해줘!','시각·길이 오류.',1]
  );
  noteCache=null;
}
