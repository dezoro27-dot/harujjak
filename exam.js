// 시험 D-day. s.exams=[{name,date:'YYYY-MM-DD'}] (최대 3개). 가장 가까운 시험을 공부방 날짜 옆에 보여준다.
const examList=()=>s.exams||(s.exams=[]);
function nextExam(){
  const list=examList().filter(e=>e.date).map(e=>({...e,left:daysUntil(e.date)})).sort((a,b)=>a.date<b.date?-1:1);
  return list.find(e=>e.left>=0)||list.at(-1)||null; // 다 지났으면 가장 최근 시험(D+)
}
const ddayText=e=>e.left>0?'D-'+e.left:e.left===0?'D-day':'D+'+(-e.left);
function examDateLabel(d){return new Date(d+'T00:00').toLocaleDateString('ko-KR',{month:'long',day:'numeric',weekday:'short'})}
function examBadge(){
  const e=nextExam();
  return e?'<button class="dday'+(e.left<=7&&e.left>=0?' soon':'')+'" onclick="examSheet()">'+esc(e.name||'시험')+' '+ddayText(e)+'</button>':'<button class="dday empty" onclick="examSheet()">＋ 시험 D-day</button>';
}
function examSummary(e){
  if(!e)return '';
  if(e.left<0)return '<p class="bubble">'+esc(e.name||'시험')+' 끝난 지 '+(-e.left)+'일 됐어. 정말 고생 많았어. 다음 시험이 있으면 날짜를 넣어줘.</p>';
  if(e.left===0)return '<p class="bubble">오늘이 '+esc(e.name||'시험')+' 날이야. 지금까지 쌓은 시간 다 네 편이야. 잘 다녀와!</p>';
  const goal=s.goal||0,avg=Math.round(minutes('공부',7)/7),total=Math.round(s.logs.filter(x=>x.type==='공부').reduce((n,x)=>n+(x.end-x.start),0)/60000)+(s.running?.type==='공부'?Math.round((Date.now()-s.running.start)/60000):0);
  const open=(s.wrong||[]).filter(w=>!w.done).length;
  const rows=[
    ['시험까지',e.left+'일 · '+examDateLabel(e.date)],
    goal?['하루 목표대로 매일 '+dur(goal)+'씩 하면','시험 전날까지 약 '+dur(goal*e.left)]:null,
    avg?['최근 7일 하루 평균','공부 '+dur(avg)+' (기록 기준)']:null,
    total?['지금까지 기록된 공부',dur(total)]:null,
    open?['오답 메모장 '+open+'개','하루 '+Math.ceil(open/e.left)+'개씩 보면 시험 전에 한 번씩 다 봐']:null
  ].filter(Boolean);
  return '<div class="examSum">'+rows.map(([k,v])=>'<div class="row"><small>'+k+'</small><b>'+v+'</b></div>').join('')+'</div>';
}
function examSheet(){
  const list=examList();
  pop('시험 D-day',examSummary(nextExam())+'<form id="examForm"><div id="examRows"></div><button type="button" id="addExam">＋ 시험 추가</button><p id="examErr"></p><button class="primary">저장</button></form><small>필기·실기처럼 여러 개를 넣으면 가장 가까운 시험을 공부방에 보여줘. 최대 3개.</small>');
  const add=(e={name:'',date:''})=>{if($('examRows').children.length>=3)return;const row=document.createElement('div');row.className='examrow';
    row.innerHTML='<input aria-label="시험 이름" maxlength="20" placeholder="예: 국시 필기"><input type="date" aria-label="시험 날짜"><button type="button" aria-label="시험 삭제">×</button>';
    row.children[0].value=e.name;row.children[1].value=e.date;row.children[2].onclick=()=>row.remove();$('examRows').append(row)};
  (list.length?list:[{name:'',date:''}]).forEach(add);
  $('addExam').onclick=()=>add();
  $('examForm').onsubmit=ev=>{ev.preventDefault();
    const rows=[...$('examRows').children].map(r=>({name:r.children[0].value.trim(),date:r.children[1].value})).filter(x=>x.name||x.date);
    if(rows.some(x=>!x.date)){$('examErr').textContent='시험 날짜를 골라줘.';return}
    s.exams=rows.map(x=>({name:x.name||'시험',date:x.date}));save();examSheet();render();
  };
}
// 특별한 날에만 모모가 D-day를 먼저 말한다(매일 압박하지 않게).
const MILESTONES={100:'시험까지 100일. 오늘 하루치만 같이 채우자.',50:'시험까지 50일이야. 남은 날보다 오늘 한 칸에 집중하자.',30:'시험까지 한 달. 지금처럼 하루씩이면 돼.',14:'시험까지 2주. 새 것보다 표시해둔 오답부터 다시 보자.',7:'시험까지 일주일. 잠이랑 밥 챙기는 것도 공부야.',3:'시험까지 3일. 아는 걸 다시 확인하는 날이야.',1:'내일이 시험이야. 오늘은 가볍게 보고 일찍 자자. 나도 옆에 있을게.'};
const baseEncouragement=encouragement;
encouragement=function(){
  if(!s.running){const e=nextExam();if(e&&e.left===0)return '오늘이 '+esc(e.name||'시험')+' 날이야. 잘 다녀와! 끝나면 같이 쉬자.';if(e&&MILESTONES[e.left])return MILESTONES[e.left]}
  return baseEncouragement();
};
const baseRender4=render;
render=function(){baseRender4();if(tab==='home'){const t=document.querySelector('main .title small');if(t)t.insertAdjacentHTML('afterend',examBadge())}};
const baseSettings3=settings;
settings=function(){baseSettings3();$('sheet').querySelector('.extra').insertAdjacentHTML('afterbegin','<button type="button" onclick="examSheet()">📅 시험 D-day 설정</button>')};
render();
