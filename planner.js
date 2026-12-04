// Plan whole minutes. Fixed blocks take priority over flexible study and breaks.
const MINUTE = 60000;
function bedtime(bed, anchor) {
  const end = new Date(day(new Date(anchor)) + 'T' + bed);
  if (end.getHours() < 6 && new Date(anchor).getHours() >= 12) end.setDate(end.getDate() + 1);
  // 새벽(0~6시)인데 잘 시간이 저녁이면, 잘 시간은 어젯밤에 이미 지난 것으로 본다
  else if (end.getHours() >= 12 && new Date(anchor).getHours() < 6) end.setDate(end.getDate() - 1);
  return +end;
}
function buildAgenda(from, end, target, rest, fixed, first) {
  const start = Math.ceil(from / MINUTE) * MINUTE;
  const count = Math.max(0, Math.floor((end - start) / MINUTE));
  const slots = Array(count).fill(null);
  for (const event of fixed) {
    const a = Math.max(0, Math.floor((event.start - start) / MINUTE));
    const b = Math.min(count, Math.ceil((event.start + event.len * MINUTE - start) / MINUTE));
    for (let i = a; i < b; i++) {
      if (!slots[i] || slots[i].type === '공부') slots[i] = event.label ? {type:event.type, fixed:true, label:event.label} : {type:event.type, fixed:true};
    }
  }
  let free = slots.filter(x => !x).length;
  const fixedStudy = slots.filter(x => x?.type === '공부').length;
  const fixedRest = slots.filter(x => x?.type === '휴식').length;
  let breaks = Math.min(free, Math.max(first==='휴식'?10:0, rest-fixedRest, 0));
  let study = Math.min(Math.max(0,target-fixedStudy), free-breaks);
  let run = 0, breakRun = 0;
  const blocks = [];
  slots.forEach((slot, i) => {
    if (!slot) {
      if (breaks && (first==='휴식' && i<10 || !study || run>=50 || breakRun>0)) {
        slot = {type:'휴식'}; breaks--; breakRun++; run=0;
        if (breakRun===10) breakRun=0;
      } else if (study) {
        slot = {type:'공부'}; study--; run++; breakRun=0;
      }
    } else {run=0;breakRun=0}
    if (!slot) return;
    const at = start + i*MINUTE, last = blocks.at(-1);
    if (last && last.type===slot.type && !!last.fixed===!!slot.fixed && last.label===slot.label && last.start+last.len*MINUTE===at) last.len++;
    else blocks.push({...slot,start:at,len:1});
  });
  return blocks;
}
// 일정 창에서 모모가 하는 말. voice.js가 성격에 따라 바꾼다(기본은 이 문장 그대로).
function planVoice(kind,d={}){
  return {
    intro:'오늘 꼭 지킬 일정부터 알려줘. 공부할 자리랑 쉴 시간을 같이 찾아볼게.',
    empty:'취침 전 배치할 시간이 없어. 오늘은 여기까지 해도 좋아.',
    pending:'지금은 '+esc(d.type||'')+' 시간. '+clock(d.due||0)+'쯤 다시 만나자.',
    morningTitle:'오늘은 어떻게 보낼까?',morningIntro:'',
    planTitle:'우리의 오늘 시간표',
    plan:'공부 '+dur(d.study||0)+' 자리를 잡았어. '+(d.achievable<d.goal?'오늘 가능한 목표는 '+dur(d.achievable)+'이야.':'중간에 달라져도 같이 다시 짜자.'),
    replanTitle:'계획이 바뀌었구나',replanResultTitle:'다녀오면 이렇게 하자',
    replan:clock(d.due||0)+'쯤 돌아오면 공부 '+dur(d.study||0)+' 자리를 만들 수 있어. 오늘 목표는 '+dur(d.goal||0)+'으로 잡을까?',
    conflictTitle:'지금 시간표를 보자',
    conflict:'고정 일정과 취침 시간을 지키면 시간표에 이 활동을 넣기 어려워. 시간표를 고칠까, 그냥 시작할까?',
    reduceTitle:'오늘의 나에게 맞추자'
  }[kind]||'';
}
function studyTotal(blocks){return blocks.filter(x=>x.type==='공부').reduce((n,x)=>n+x.len,0)}
function remainingPlan(from=Date.now(),first='',goal=config().goal,rest=config().rest??30){
  return buildAgenda(from,bedtime(s.bed,Date.now()),Math.max(0,goal-minutes('공부')),rest,s.plan,first);
}
function refreshAgenda(){config().agenda=remainingPlan(Math.max(Date.now(),s.comeback?.due||0))}
function blockRows(blocks){
  if (!blocks.length) return '<p class="empty">'+planVoice('empty')+'</p>';
  return blocks.map(b=>'<div class="slot"><time>'+clock(b.start)+'–'+clock(b.start+b.len*MINUTE)+'</time><b>'+esc(b.label||b.type)+'</b><small>'+(b.fixed?'고정 · ':'')+dur(b.len)+'</small></div>').join('');
}
function plannerPanel(){
  const c=config(), pending=s.comeback;
  const blocks=(c.agenda||[]).filter(b=>b.start+b.len*MINUTE>Date.now());
  let html='<section class="card planner"><div class="row"><h2>모모와 함께하는 하루</h2><button class="text" onclick="morning()">'+(c.agenda?'시간표 편집':'하루 계획 짜기')+'</button></div>';
  if(pending) html+='<div class="bubble">'+planVoice('pending',pending)+'<br><button onclick="returnChoices()">다녀왔어</button></div>';
  if(!c.agenda) return html+'<p>'+planVoice('intro')+'</p></section>';
  if(blocks.length){
    const next=blocks[0];
    html+='<p><b>'+clock(next.start)+' · '+esc(next.label||next.type)+'</b> <small>'+dur(next.len)+'</small></p>';
    if(!pending&&!s.running&&next.start<=Date.now()+MINUTE) html+='<button onclick="startScheduled()">예정 활동 시작</button>';
  }
  return html+'<details><summary>남은 시간표 보기 · '+blocks.length+'개</summary>'+blockRows(blocks)+'</details></section>';
}
function startScheduled(){const b=config().agenda?.find(x=>x.start+x.len*MINUTE>Date.now());if(b)start(b.type)}
function morning(){
  const fixed=s.plan.filter(x=>day(new Date(x.start))===day());
  const intro=planVoice('morningIntro');
  pop(planVoice('morningTitle'),(intro?'<p class="bubble">'+intro+'</p>':'')+'<form id="morning"><label>오늘 목표 공부시간 (분)<input id="mg" type="number" min="0" max="1440" required></label><label>취침 시간<input id="mb" type="time" required></label><label>남겨둘 휴식 (분)<input id="mr" type="number" min="0" max="1440" required></label><h3>오늘의 고정 일정</h3><div id="fixed"></div><button type="button" id="addFixed">＋ 고정 일정</button><p id="planerror"></p><button class="primary">시간표 미리 보기</button></form>');
  $('mg').value=config().goal;$('mb').value=s.bed;$('mr').value=config().rest??30;
  const add=(entry={type:'식사',start:Date.now(),len:30})=>{
    const row=document.createElement('div');row.className='fixedrow';
    row.innerHTML='<select aria-label="일정 종류">'+options()+'</select><input type="time" aria-label="시작 시각" required><input type="number" aria-label="소요 시간 (분)" title="소요 시간 (분)" min="1" max="1440" required><button type="button" aria-label="일정 삭제">×</button>';
    row.children[0].value=entry.type;row.children[1].value=clock(entry.start);row.children[2].value=entry.len;row.children[3].onclick=()=>row.remove();row._from=entry.rid||entry.label?entry:null;$('fixed').append(row);
  };
  fixed.forEach(add);$('addFixed').onclick=()=>add();
  $('morning').onsubmit=e=>{
    e.preventDefault();
    const goal=+$('mg').value,bed=$('mb').value,rest=+$('mr').value;
    // 반복 일정 id·기타 이름은 종류가 같으면 그대로 지킨다(시각·길이를 바꾸면 그날만 바꾼 것으로 표시)
    const entries=Array.from($('fixed').children,row=>{const o={type:row.children[0].value,start:+new Date(day()+'T'+row.children[1].value),len:+row.children[2].value},f=row._from;
      if(f&&f.type===o.type){if(f.label)o.label=f.label;if(f.rid){o.rid=f.rid;if(f.edited||f.start!==o.start||f.len!==o.len)o.edited=true}}return o}).sort((a,b)=>a.start-b.start);
    if(entries.some((x,i)=>i&&x.start<entries[i-1].start+entries[i-1].len*MINUTE)){ $('planerror').textContent='고정 일정이 겹쳐. 시작 시각이나 길이를 조정해줘.';return }
    const other=s.plan.filter(x=>day(new Date(x.start))!==day());
    const blocks=buildAgenda(Math.max(Date.now(),s.comeback?.due||0),bedtime(bed,Date.now()),Math.max(0,goal-minutes('공부')),rest,other.concat(entries));
    const achievable=Math.min(goal,minutes('공부')+studyTotal(blocks));
    pop(planVoice('planTitle'),'<p class="bubble">'+planVoice('plan',{study:studyTotal(blocks),achievable,goal,blocks})+'</p>'+blockRows(blocks)+'<button class="primary" id="confirmPlan">이 시간표로 시작</button>');
    $('confirmPlan').onclick=()=>{const c=config();if(!c.agenda&&!c.adjusted)c.original=goal;c.goal=achievable;c.adjusted=c.original!==achievable;c.rest=rest;c.agenda=blocks;s.plan=other.concat(entries);s.bed=bed;save();modal.close();render()};
  };
}
function replan(){
  pop(planVoice('replanTitle'),'<form id="change"><label>새로 생긴 일<select id="cause"><option>약속</option><option>병원</option><option>이동</option><option>휴식</option><option>기타</option></select></label><label>지금부터 몇 분 필요해?<input id="delay" type="number" min="1" max="1440" value="60" required></label><label>돌아온 뒤 지킬 휴식 (분)<input id="rest" type="number" min="0" max="1440" value="'+(config().rest??30)+'" required></label><button class="primary">남은 시간표 보기</button></form>');
  $('change').onsubmit=e=>{
    e.preventDefault();const len=+$('delay').value,rest=+$('rest').value,type=$('cause').value,due=Date.now()+len*MINUTE;
    const blocks=remainingPlan(due,'',config().goal,rest),g=Math.min(config().goal,minutes('공부')+studyTotal(blocks));
    pop(planVoice('replanResultTitle'),'<p class="bubble">'+planVoice('replan',{due,study:studyTotal(blocks),goal:g,type})+'</p>'+blockRows(blocks)+'<button class="primary" id="acceptChange">일정 시작하고 조정</button>');
    $('acceptChange').onclick=()=>{let c=config();c.goal=g;c.adjusted=true;c.rest=rest;c.agenda=blocks;start(type);s.comeback={type,due,asked:false};save();render()};
  };
}
function remindReturn(){
  const p=s.comeback;
  if(!p||p.asked||Date.now()<p.due||modal.open)return;
  p.asked=true;save();
  if(p.afterBreak)breakDone();else returnChoices();
}
function remember(choice){
  s.lastReturn=choice;s.lastReturnAt=Date.now();
  s.returns=(s.returns||[]).concat({at:Date.now(),choice}).slice(-200);
}
function returnChoices(){
  const order=[['takeBreak','10분 쉬고 시작'],['one','오답 한 문제부터'],['reduce','오늘 목표 더 줄이기']];
  const last=order.findIndex(x=>x[1]===s.lastReturn);
  if(last>0)order.unshift(order.splice(last,1)[0]);
  const primary=last>=0?order[0][0]:'one';
  const extend=s.running&&AWAY_TYPES.includes(s.running.type)?'<button id="extend">아직 10분 더 필요해</button>':'';
  pop('돌아왔어? 옆자리 그대로야.','<img class="welcome" src="back.webp" alt="앞발을 흔드는 모모"><p class="bubble">'+comebackLine()+'</p><div class="buttons">'+order.map(([id,label])=>'<button id="'+id+'" class="'+(id===primary?'primary':'')+'">'+(s.lastReturn===label?'지난번처럼 · ':'')+label+'</button>').join('')+extend+'</div>');
  $('takeBreak').onclick=()=>resumeWith('휴식');$('one').onclick=()=>resumeWith('공부');
  if(extend)$('extend').onclick=()=>{if(!s.comeback)s.comeback={type:s.running.type};s.comeback.due=Date.now()+10*MINUTE;s.comeback.asked=false;refreshAgenda();save();modal.close();render()};
  $('reduce').onclick=()=>{const m=minutes('공부');pop(planVoice('reduceTitle'),'<form id="smaller"><label>더 공부할 시간 (분)<input id="left" type="number" min="0" max="'+Math.max(0,config().goal-m)+'" value="0" required></label><button class="primary">새 목표 저장</button></form>');$('smaller').onsubmit=e=>{e.preventDefault();remember('오늘 목표 더 줄이기');finish();delete s.comeback;config().goal=m+(+$('left').value);config().adjusted=true;refreshAgenda();save();modal.close();render()}};
}
function breakDone(){
  pop('10분 쉬었어','<img class="welcome" src="study.webp" alt="책상에 앉은 모모"><p class="bubble">'+(s.note?'“'+esc(s.note)+'”부터 같이 볼까?':'이제 한 문제만 같이 볼까?')+'</p><div class="buttons"><button class="primary" id="go">한 문제 시작</button><button id="more">5분만 더 쉴래</button></div>');
  $('go').onclick=()=>{const w=wrongDue()[0];start('공부',w?'오답 · '+w.text:'오답 한 문제부터')};
  $('more').onclick=()=>{s.comeback={type:'휴식',due:Date.now()+5*MINUTE,asked:false,afterBreak:true};save();modal.close();render()};
}
function resumeWith(type,force){
  const c=config(),label=type==='공부'?'오답 한 문제부터':'10분 쉬고 시작',firstWrong=wrongDue()[0];
  if(c.agenda&&!force){
    const blocks=remainingPlan(Date.now(),type),first=blocks[0];
    if(!first||first.fixed||first.type!==type||first.start>Date.now()+MINUTE||type==='휴식'&&first.len<10){
      pop(planVoice('conflictTitle'),'<p class="bubble">'+planVoice('conflict')+'</p><div class="buttons"><button onclick="morning()">시간표 편집</button><button class="primary" id="anyway">그냥 시작할래</button></div>');
      $('anyway').onclick=()=>resumeWith(type,true);return;
    }
    if(type==='공부')first.label=label;
    c.agenda=blocks;c.goal=Math.min(c.goal,minutes('공부')+studyTotal(blocks));c.adjusted=c.goal!==c.original;
  }
  remember(label);
  start(type,type==='공부'?(firstWrong?'오답 · '+firstWrong.text:label):'');
  if(type==='휴식'){s.comeback={type,due:Date.now()+10*MINUTE,asked:false,afterBreak:true};save();render()}
}
function importBackup(file){
  const reader=new FileReader();
  reader.onload=()=>{
    let parsed;try{parsed=JSON.parse(reader.result)}catch{return pop('불러오지 못했어','<p class="bubble">하루짝 백업 파일(.json)이 맞는지 확인해줘.</p>')}
    confirmBackup(parsed);
  };
  reader.readAsText(file);
}
function confirmBackup(parsed,afterApply,verb='받은'){
    const data=parsed?.format==='harujjak-v1'?parsed.data:parsed;
    if(!data||typeof data!=='object'||!Array.isArray(data.logs)||typeof data.days!=='object')return pop('불러오지 못했어','<p class="bubble">하루짝 기록 형식이 아니야.</p>');
    const n=data.logs.length+(data.running?1:0),cards=Object.keys(data.cards||{}).length,wrong=(data.wrong||[]).length;
    const when=parsed.exportedAt?new Date(parsed.exportedAt).toLocaleString('ko-KR',{month:'long',day:'numeric',hour:'2-digit',minute:'2-digit'})+'에 '+verb+' ':'';
    pop('백업으로 바꿀까?','<p class="bubble">'+when+'백업에는 활동 기록 '+n+'개, 일기 '+cards+'장'+(wrong?', 오답 '+wrong+'개':'')+'가 있어'+(data.running?' (진행 중이던 '+esc(data.running.type)+' 타이머 포함)':'')+'. 지금 이 기기의 기록은 백업 내용으로 바뀌어.</p><div class="buttons"><button class="primary" id="doImport">백업으로 바꾸기</button><button onclick="downloadBackup()">지금 기록 먼저 백업 받기</button><button onclick="modal.close()">그만두기</button></div>');
    $('doImport').onclick=()=>{s=Object.assign({goal:240,bed:'23:00',days:{},logs:[],running:null,plan:[],cards:{}},data);save();if(parsed.snacks)localStorage.setItem(snackKey,JSON.stringify(parsed.snacks));tab='home';render();
      if(afterApply)afterApply();
      pop('기록을 옮겼어','<img class="welcome" src="back.webp" alt="앞발을 흔드는 모모"><p class="bubble">다시 만나서 반가워! 활동 기록 '+n+'개랑 일기 '+cards+'장 그대로 있어.</p><div class="buttons"><button class="primary" onclick="modal.close()">확인</button></div>')};
}
function downloadBackup(){
  const blob=new Blob([JSON.stringify({format:'harujjak-v1',exportedAt:new Date().toISOString(),data:s,snacks:readSnacks()},null,2)],{type:'application/json'});
  const url=URL.createObjectURL(blob),link=document.createElement('a');
  link.href=url;link.download='하루짝-기록-'+day()+'.json';link.click();
  setTimeout(()=>URL.revokeObjectURL(url),2000);
}
