// 오답 메모장: 틀린 문제를 적어두면 1·3·7일 뒤에 다시 꺼내준다. 저장은 s.wrong 배열(기존 형식에 필드 추가).
const REVIEW_DAYS=[1,3,7];
let wrongFilter='',wrongSubjects=[];
const wrongList=()=>s.wrong||(s.wrong=[]);
function addDays(d,n){const [y,m,dd]=d.split('-').map(Number);return day(new Date(y,m-1,dd+n))}
function daysUntil(d){return Math.round((+new Date(d+'T00:00')-+new Date(day()+'T00:00'))/86400000)}
const wrongDue=()=>wrongList().filter(w=>!w.done&&w.due<=day()).sort((a,b)=>a.due<b.due?-1:a.due>b.due?1:a.created-b.created);
function addWrong(text,subject='',memo=''){
  const w={id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),text,subject,memo,created:Date.now(),step:0,due:addDays(day(),REVIEW_DAYS[0]),reviews:[],done:false};
  wrongList().push(w);return w;
}
function reviewWrong(id,ok){
  const w=wrongList().find(x=>x.id===id);if(!w)return;
  w.reviews.push({at:Date.now(),ok});
  if(ok){w.step++;if(w.step>=REVIEW_DAYS.length){w.done=true;w.doneAt=Date.now()}else w.due=addDays(day(),REVIEW_DAYS[w.step])}
  else{w.step=0;w.due=addDays(day(),REVIEW_DAYS[0])}
  save();
  const left=wrongDue().length;
  render();
  pop(ok?(w.done?'다 익혔다!':'좋아, 하나 넘겼어'):'괜찮아, 또 보면 돼','<img class="welcome" src="'+(ok?'back':'study')+'.webp" alt="'+POSE_ALT[ok?'back':'study']+'"><p class="bubble">'+
    (ok?(w.done?'세 번 다시 보고 다 익혔어. “'+esc(w.text)+'”는 다 익힌 문제로 옮겨둘게.':'다음엔 '+REVIEW_DAYS[w.step]+'일 뒤('+w.due.slice(5).replace('-','/')+')에 다시 꺼내줄게.'):'헷갈린다고 알아챈 게 공부야. 내일 다시 꺼내줄게.')+
    (left?' 오늘 남은 오답은 '+left+'개야.':' 오늘 볼 오답은 다 봤어!')+'</p><div class="buttons"><button class="primary" onclick="modal.close()">확인</button></div>');
}
function wrongForm(id){
  const w=wrongList().find(x=>x.id===id),subjects=[...new Set([...(s.subjects||[]),...wrongList().map(x=>x.subject).filter(Boolean)])];
  pop(w?'오답 고치기':'오답 적어두기','<form id="wrongForm"><label>문제<input id="wText" required maxlength="120" placeholder="예: 심장학 12번 · 판막질환"></label><label>과목 (선택)<input id="wSubject" maxlength="20" list="wSubjects" placeholder="예: 내과"><datalist id="wSubjects">'+subjects.map(x=>'<option value="'+esc(x)+'">').join('')+'</datalist></label><label>왜 틀렸는지 한 줄 (선택)<textarea id="wMemo" rows="2" maxlength="300" placeholder="예: 승모판 협착이랑 폐쇄 헷갈림"></textarea></label><button class="primary">'+(w?'저장':'적어두기')+'</button></form>'+(w?'':'<small>내일, 그다음 3일 뒤, 7일 뒤에 다시 꺼내줄게.</small>'));
  if(w){$('wText').value=w.text;$('wSubject').value=w.subject||'';$('wMemo').value=w.memo||''}
  $('wrongForm').onsubmit=e=>{e.preventDefault();const text=$('wText').value.trim();if(!text)return;
    if(w)Object.assign(w,{text,subject:$('wSubject').value.trim(),memo:$('wMemo').value.trim()});else addWrong(text,$('wSubject').value.trim(),$('wMemo').value.trim());
    save();modal.close();render()};
}
function deleteWrong(id){
  const w=wrongList().find(x=>x.id===id);if(!w)return;
  pop('이 오답을 지울까?','<p class="bubble">“'+esc(w.text)+'”를 메모장에서 지울게. 지우면 되돌릴 수 없어.</p><div class="buttons"><button class="primary" id="delWrong">지우기</button><button onclick="modal.close()">그만두기</button></div>');
  $('delWrong').onclick=()=>{s.wrong=wrongList().filter(x=>x.id!==id);save();modal.close();render()};
}
function restoreWrong(id){const w=wrongList().find(x=>x.id===id);if(!w)return;Object.assign(w,{done:false,step:0,due:day()});save();render()}
function wrongItem(w,mode){
  const sub=w.subject?'<span class="tag">'+esc(w.subject)+'</span> ':'';
  const when=mode==='due'?(w.due<day()?'<small>'+(-daysUntil(w.due))+'일 밀렸어</small>':'<small>오늘 · '+(w.step+1)+'번째 복습</small>'):mode==='later'?'<small>'+w.due.slice(5).replace('-','/')+' · '+daysUntil(w.due)+'일 뒤</small>':'<small>다 익힘 · '+day(new Date(w.doneAt||w.created)).slice(5).replace('-','/')+'</small>';
  return '<div class="wrong"><div class="row"><div>'+sub+'<b>'+esc(w.text)+'</b></div><span class="steps3">'+REVIEW_DAYS.map((_,i)=>'<i class="'+(w.done||i<w.step?'on':'')+'"></i>').join('')+'</span></div>'+when+
    (w.memo?(mode==='due'?'<details><summary>내 메모 보기</summary><p>'+esc(w.memo)+'</p></details>':'<p class="memo">'+esc(w.memo)+'</p>'):'')+
    '<div class="buttons">'+(mode==='due'?'<button class="primary" onclick="reviewWrong(\''+w.id+'\',true)">이제 알겠어</button><button onclick="reviewWrong(\''+w.id+'\',false)">아직 헷갈려</button>':'')+(mode==='done'?'<button onclick="restoreWrong(\''+w.id+'\')">다시 꺼내기</button>':'')+'<span class="tools"><button class="text" onclick="wrongForm(\''+w.id+'\')">고치기</button><button class="text" onclick="deleteWrong(\''+w.id+'\')">지우기</button></span></div></div>';
}
function wrongView(){
  const all=wrongList(),subjects=[...new Set(all.map(x=>x.subject).filter(Boolean))];
  if(wrongFilter&&!subjects.includes(wrongFilter))wrongFilter='';
  const pick=x=>!wrongFilter||x.subject===wrongFilter;
  const due=wrongDue().filter(pick),later=all.filter(x=>!x.done&&x.due>day()&&pick(x)).sort((a,b)=>a.due<b.due?-1:1),done=all.filter(x=>x.done&&pick(x)).reverse();
  const line=!all.length?'틀린 문제를 적어두면 내일, 3일 뒤, 7일 뒤에 내가 다시 꺼내줄게.':due.length?'오늘 다시 볼 오답이 '+due.length+'개야. 하나만 같이 볼까?':'오늘 볼 오답은 다 봤어. 다음은 '+(later[0]?later[0].due.slice(5).replace('-','/')+'에 꺼내줄게.':'새 오답이 생기면 적어줘.');
  return '<button class="text back" onclick="tab=\'home\';render()">← 공부방</button>'+header('오답 메모장')+
    '<section class="card momo"><img src="study.webp" alt="'+POSE_ALT.study+'"><div><p class="bubble">'+line+'</p><button class="primary" onclick="wrongForm()">＋ 오답 적어두기</button></div></section>'+
    (subjects.length>1?'<div class="buttons period">'+(wrongSubjects=['',...subjects]).map((x,i)=>'<button class="'+(x===wrongFilter?'active':'')+'" onclick="wrongFilter=wrongSubjects['+i+'];render()">'+(x?esc(x):'전체')+'</button>').join('')+'</div>':'')+
    '<section class="card"><h2>오늘 다시 볼 문제 · '+due.length+'</h2>'+(due.length?due.map(w=>wrongItem(w,'due')).join(''):'<p class="empty">오늘은 다시 볼 문제가 없어.</p>')+'</section>'+
    (later.length?'<section class="card"><h2>다음에 볼 문제 · '+later.length+'</h2>'+later.map(w=>wrongItem(w,'later')).join('')+'</section>':'')+
    (done.length?'<section class="card"><details><summary><b>다 익힌 문제 · '+done.length+'</b></summary>'+done.map(w=>wrongItem(w,'done')).join('')+'</details></section>':'');
}
function wrongCard(){
  const due=wrongDue(),all=wrongList(),open=all.filter(x=>!x.done).length;
  return '<section class="card wrongCard"><div class="row"><h2>오답 메모장</h2><button class="text" onclick="wrongForm()">＋ 적어두기</button></div>'+
    (due.length?'<p>오늘 다시 볼 오답 <b>'+due.length+'개</b> · '+esc(due[0].text)+(due.length>1?' 외':'')+'</p><button class="primary" onclick="tab=\'wrong\';render();scrollTo(0,0)">지금 같이 보기</button>':
    '<small>'+(open?'메모장에 '+open+'개 · 다음 복습 '+all.filter(x=>!x.done).sort((a,b)=>a.due<b.due?-1:1)[0].due.slice(5).replace('-','/')+(all.length>open?' · 다 익힌 문제 '+(all.length-open)+'개':''):all.length?'다 익힌 문제 '+all.length+'개! 새 오답이 생기면 적어줘.':'틀린 문제를 적어두면 1·3·7일 뒤에 모모가 다시 꺼내줘.')+'</small> <button class="text" onclick="tab=\'wrong\';render();scrollTo(0,0)">메모장 열기</button>')+'</section>';
}
