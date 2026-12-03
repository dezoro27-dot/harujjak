// 과목별 공부시간. 공부 기록(logs·running)에 subject 필드를 더하고, 과목 목록은 s.subjects, 마지막 과목은 s.lastSubject.
function eunNeun(w){const c=w.charCodeAt(w.length-1);return c>=0xAC00&&c<=0xD7A3&&(c-0xAC00)%28?'은':'는'}
const SUBJECT_IDEAS=['내과','외과','소아과','산부인과','정신과','예방의학','의료법규'];
const subjectList=()=>s.subjects||(s.subjects=[]);
const curSubject=()=>s.running?.type==='공부'?s.running.subject||'':s.lastSubject||'';
function subjectMinutes(n){
  const [a,b]=bounds(n),map=new Map();
  for(const x of items()){if(x.type!=='공부')continue;const m=Math.max(0,Math.min(x.end,b)-Math.max(x.start,a));if(!m)continue;const k=x.subject||'';map.set(k,(map.get(k)||0)+m)}
  return [...map].map(([k,v])=>[k,Math.round(v/60000)]).filter(x=>x[1]>0).sort((p,q)=>q[1]-p[1]);
}
function pickSubject(){
  const list=subjectList(),cur=curSubject(),studying=s.running?.type==='공부';
  const ideas=SUBJECT_IDEAS.filter(x=>!list.includes(x));
  pop(studying?'지금 무슨 과목 공부해?':'다음 공부는 무슨 과목?','<div class="buttons subjects">'+list.map((x,i)=>'<button class="'+(x===cur?'active':'')+'" onclick="chooseSubject('+i+')">'+esc(x)+'</button>').join('')+'<button class="'+(cur?'':'active')+'" onclick="chooseSubject(-1)">과목 없이</button></div>'+
    '<form id="subjAdd" class="row"><input id="subjName" maxlength="20" placeholder="새 과목 이름" aria-label="새 과목 이름"><button>추가</button></form>'+
    (ideas.length?'<small>자주 쓰는 과목 · 눌러서 추가</small><div class="buttons ideas">'+ideas.map(x=>'<button class="text" onclick="addSubject(\''+x+'\')">＋ '+x+'</button>').join('')+'</div>':'')+
    (list.length?'<details><summary>과목 목록 정리</summary>'+list.map((x,i)=>'<div class="row"><span>'+esc(x)+'</span><button class="text" onclick="removeSubject('+i+')">목록에서 빼기</button></div>').join('')+'<small>목록에서 빼도 지난 기록의 과목은 그대로 남아.</small></details>':'')+
    (studying?'<small>공부 도중에 과목을 바꾸면 여기서 기록을 나눠서 이어갈게.</small>':''));
  $('subjAdd').onsubmit=e=>{e.preventDefault();addSubject($('subjName').value)};
}
function addSubject(name){name=String(name||'').trim().slice(0,20);if(!name)return;if(!subjectList().includes(name))subjectList().push(name);save();chooseSubject(subjectList().indexOf(name))}
function removeSubject(i){const name=subjectList()[i];s.subjects.splice(i,1);if(s.lastSubject===name)s.lastSubject='';save();render();pickSubject()}
function chooseSubject(i){
  const name=i<0?'':subjectList()[i]||'';
  s.lastSubject=name;
  const r=s.running;
  if(r?.type==='공부'&&(r.subject||'')!==name){
    if(Date.now()-r.start>=60000){finish();s.running={type:'공부',start:Date.now()};if(name)s.running.subject=name}
    else{if(name)r.subject=name;else delete r.subject}
  }
  save();modal.close();render();
}
function subjectChip(){
  const cur=curSubject(),studying=s.running?.type==='공부';
  if(s.running&&!studying)return '';
  return '<button class="subjectChip" onclick="pickSubject()">📚 '+(cur?esc(cur):studying?'과목 고르기':'과목 고르기 (선택)')+' ▾</button>';
}
function subjectCard(){
  const label=['오늘','최근 7일','최근 30일'][[1,7,30].indexOf(period)],rows=subjectMinutes(period),total=rows.reduce((n,x)=>n+x[1],0);
  const named=rows.filter(x=>x[0]),missing=subjectList().filter(x=>!rows.some(r=>r[0]===x));
  let line;
  if(!total)line=label+' 공부 기록이 생기면 과목별로 모아줄게.';
  else if(!named.length)line='과목을 고르고 공부하면 여기서 나눠 보여줄게. 타이머 아래 ‘📚 과목’을 눌러봐.';
  else line=label+' '+esc(named[0][0])+' 공부를 제일 많이 했어('+dur(named[0][1])+').'+(missing.length?' '+missing.slice(0,2).map(esc).join('·')+(missing.length>2?' 등'+'은':eunNeun(missing.slice(0,2).at(-1)))+' '+label+' 기록이 없어. 다음에 한 문제만 볼까?':'');
  return '<section class="card subjCard"><div class="row"><h2>과목별 공부시간</h2><button class="text" onclick="pickSubject()">과목 관리</button></div>'+
    rows.map(([k,m])=>'<div class="row"><b>'+(k?esc(k):'<span class="muted">과목 안 고름</span>')+'</b><span>'+dur(m)+' · '+Math.round(m/total*100)+'%</span></div><div class="bar"><i style="width:'+(m/rows[0][1]*100)+'%"></i></div>').join('')+
    (missing.length&&total?'<small>'+label+' 기록 없음 · '+missing.map(esc).join(', ')+'</small>':'')+
    '<p class="bubble">'+line+'</p></section>';
}
// 기존 화면 함수에 덧붙이기
const baseStart=start;
start=function(type,label){baseStart(type,label);if(type==='공부'&&s.running&&!s.running.subject&&s.lastSubject){s.running.subject=s.lastSubject;save();render()}};
const baseLogForm=logForm;
logForm=function(planned){
  baseLogForm(planned);if(planned)return;
  const list=subjectList();
  $('kind').closest('label').insertAdjacentHTML('afterend','<label id="subjRow">과목<select id="logSubj"><option value="">과목 없이</option>'+list.map(x=>'<option'+(x===s.lastSubject?' selected':'')+'>'+esc(x)+'</option>').join('')+'</select></label>');
  const sync=()=>{$('subjRow').hidden=$('kind').value!=='공부'};$('kind').addEventListener('change',sync);sync();
  const orig=$('log').onsubmit;
  $('log').onsubmit=e=>{const n=s.logs.length,subj=$('logSubj').value;orig(e);const last=s.logs[s.logs.length-1];if(s.logs.length>n&&last.type==='공부'&&subj){last.subject=subj;save();render()}};
};
const baseRender3=render;
render=function(){
  baseRender3();
  if(tab==='home'){const t=document.getElementById('timer');if(t)t.closest('.card').querySelector('.buttons').insertAdjacentHTML('afterend',subjectChip())}
  if(tab==='report'&&!demo){const first=document.querySelector('main section.card');if(first)first.insertAdjacentHTML('afterend',subjectCard())}
};
render();
