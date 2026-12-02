// 일요일 한 주 돌아보기 (월~일). 기록은 모두 기존 데이터에서 계산하고, 본 표시·다음 주 다짐만 s.weeks[월요일]에 저장한다.
let viewWeek='';
const WEEKDAYS=['월','화','수','목','금','토','일'];
const NEXT_IDEAS=['오답 하루 1개씩 다시 보기','식사 뒤 바로 책상에 돌아오기','자기 전 10분 오늘 정리','쉬는 시간 미리 정하고 쉬기'];
function mondayOf(d){const t=new Date(d+'T00:00');return addDays(d,-((t.getDay()+6)%7))}
const weekData=k=>(s.weeks||(s.weeks={}))[k]||(s.weeks[k]={});
function minutesIn(type,a,b,pred){return Math.round(items().filter(x=>x.type===type&&(!pred||pred(x))).reduce((n,x)=>n+Math.max(0,Math.min(x.end,b)-Math.max(x.start,a)),0)/60000)}
function weekStats(mon){
  const a=+new Date(mon+'T00:00'),b=+new Date(addDays(mon,7)+'T00:00'),inW=t=>t>=a&&t<b;
  const days=WEEKDAYS.map((w,i)=>{const d=addDays(mon,i),da=+new Date(d+'T00:00'),db=+new Date(addDays(d,1)+'T00:00'),m=minutesIn('공부',da,db),g=s.days[d]?.goal;return {d,w,m,goal:g,met:!!g&&m>=g,card:s.cards[d],future:d>day()}});
  const subj=new Map();for(const x of items()){if(x.type!=='공부')continue;const m=Math.max(0,Math.min(x.end,b)-Math.max(x.start,a));if(m)subj.set(x.subject||'',(subj.get(x.subject||'')||0)+m)}
  const wrong=s.wrong||[];
  return {mon,days,study:minutesIn('공부',a,b),rest:minutesIn('휴식',a,b),regret:Math.round(items().filter(x=>x.regret).reduce((n,x)=>n+Math.max(0,Math.min(x.end,b)-Math.max(x.start,a)),0)/60000),
    studyDays:days.filter(x=>x.m>0).length,metDays:days.filter(x=>x.met).length,goalDays:days.filter(x=>x.goal&&!x.future).length,
    returns:(s.returns||[]).filter(r=>inW(r.at)).length,
    subjects:[...subj].map(([k,v])=>[k,Math.round(v/60000)]).filter(x=>x[1]).sort((p,q)=>q[1]-p[1]),
    reviewed:wrong.reduce((n,w)=>n+(w.reviews||[]).filter(r=>inW(r.at)).length,0),added:wrong.filter(w=>inW(w.created)).length,mastered:wrong.filter(w=>w.done&&inW(w.doneAt||0)).length};
}
const shortDate=d=>d.slice(5).replace('-','/');
function weekLine(st,prev){
  const L=st.mon===mondayOf(day())?'이번 주':st.mon===addDays(mondayOf(day()),-7)?'지난주':'이 주';
  if(!st.study&&!st.returns)return L+'는 기록이 거의 없었어. 그런 주도 있어. 다음 주 첫날, 한 문제만 같이 펴보자.';
  const best=st.days.reduce((p,q)=>q.m>p.m?q:p);
  const parts=[L+' '+st.studyDays+'일 동안 '+dur(st.study)+' 공부했어.'];
  if(best.m)parts.push('제일 오래 한 날은 '+best.w+'요일('+dur(best.m)+')이고.');
  if(st.returns)parts.push('멈췄다가 다시 돌아온 게 '+st.returns+'번이야. 그게 제일 어려운 거야.');
  else if(st.rest>=30)parts.push('쉬는 시간도 '+dur(st.rest)+' 잘 챙겼어.');
  if(prev&&prev.study){const d=st.study-prev.study;if(Math.abs(d)>=10)parts.push((L==='이번 주'?'지난주':'그 전 주')+'보다 '+dur(Math.abs(d))+(d>0?' 더 했어.':' 적었는데, 그럴 수 있어.'))}
  return parts.join(' ');
}
function weekView(){
  const mon=viewWeek||mondayOf(day()),st=weekStats(mon),prevMon=addDays(mon,-7),prev=weekStats(prevMon),w=weekData(mon),last=(s.weeks||{})[prevMon]?.next;
  if(!w.seen&&day()>=addDays(mon,6)){w.seen=Date.now();save()} // 주 중간에 미리 본 건 '본 것'으로 치지 않는다(일요일 알림·카드 유지)
  const sun=addDays(mon,6),maxDay=Math.max(...st.days.map(x=>x.m),1);
  return '<button class="text back" onclick="tab=\'album\';render()">← 한 컷 일기</button><div class="title"><small>'+shortDate(mon)+' ~ '+shortDate(sun)+'</small><h1>한 주 돌아보기</h1></div>'+
    '<section class="card momo"><img src="back.webp" alt="'+POSE_ALT.back+'"><p class="bubble">'+weekLine(st,prev.study?prev:null)+'</p></section>'+
    '<section class="card"><h2>일주일 한눈에</h2><div class="weekStrip">'+st.days.map(x=>'<div class="wd'+(x.future?' future':'')+(x.d===day()?' today':'')+'"><small>'+x.w+'</small>'+(x.card?'<img src="'+(x.card.scene||scene(x.card.t))+'.webp" alt="'+esc(x.card.t)+'">':'<span class="noCard">·</span>')+'<i style="height:'+Math.round(x.m/maxDay*44)+'px"></i><b>'+(x.m?dur(x.m).replace('시간 ','h').replace('시간','h').replace('분','m'):'–')+'</b>'+(x.met?'<em>✓</em>':'')+'<span class="wm">'+(typeof moodOf==='function'&&moodOf(x.d)?MOODS[moodOf(x.d)][0]:'')+'</span></div>').join('')+'</div><small>그림은 그날 남긴 한 컷 일기, ✓는 목표를 채운 날, 아래 얼굴은 그날 기분이야.</small></section>'+
    '<section class="card"><h2>이번 주 기록</h2><div class="examSum">'+[
      ['공부',dur(st.study)+' · '+st.studyDays+'일'],
      st.goalDays?['목표 채운 날',st.metDays+'일 / 목표 정한 '+st.goalDays+'일']:null,
      ['다시 돌아온 횟수',st.returns+'번'],
      ['쉬는 시간',dur(st.rest)],
      st.regret?['줄이고 싶다고 표시한 시간',dur(st.regret)]:null,
      (st.reviewed||st.added)?['오답','새로 '+st.added+'개 · 복습 '+st.reviewed+'번'+(st.mastered?' · 다 익힘 '+st.mastered+'개':'')]:null,
      weekMoodText(st.days)?['기분',weekMoodText(st.days)]:null,
      prev.study?['지난주 공부',dur(prev.study)]:['지난주와 비교','지난주 기록이 없어서 아직 비교할 수 없어']
    ].filter(Boolean).map(([k,v])=>'<div class="row"><small>'+k+'</small><b>'+v+'</b></div>').join('')+'</div>'+
    (st.subjects.length?'<h3>과목</h3>'+st.subjects.slice(0,4).map(([k,m])=>'<div class="row"><span>'+(k?esc(k):'과목 안 고름')+'</span><span>'+dur(m)+'</span></div>').join(''):'')+'</section>'+
    '<section class="card"><h2>다음 주에 해볼 한 가지</h2>'+(last?'<p class="sub">지난주에 정한 것 · '+esc(last)+'</p>':'')+
    (w.next?'<p class="bubble">“'+esc(w.next)+'” 좋아. 다음 주에 내가 기억해둘게.</p><button class="text" onclick="weekData(\''+mon+'\').next=\'\';save();render()">다시 고르기</button>':
    '<div class="buttons">'+NEXT_IDEAS.map((x,i)=>'<button onclick="setWeekNext(\''+mon+'\','+i+')">'+x+'</button>').join('')+'<button class="text" onclick="weekNextForm(\''+mon+'\')">✎ 직접 적기</button></div>')+'</section>'+
    '<div class="buttons"><button onclick="viewWeek=\''+prevMon+'\';render();scrollTo(0,0)">← 지난주</button>'+(mon<mondayOf(day())?'<button onclick="viewWeek=\''+addDays(mon,7)+'\';render();scrollTo(0,0)">다음 주 →</button>':'')+'</div>';
}
function weekNextForm(mon){pop('다음 주에 해볼 한 가지','<form id="weekNext"><label>직접 적기<input id="weekNextText" maxlength="40" required placeholder="예: 아침에 오답 하나 먼저"></label><button class="primary">정하기</button></form>');$('weekNext').onsubmit=e=>{e.preventDefault();const v=$('weekNextText').value.trim();if(v){modal.close();setWeekNext(mon,-1,v)}}}
function weekMoodText(days){if(typeof moodOf!=='function')return '';const c={};days.forEach(x=>{const m=moodOf(x.d);if(m)c[m]=(c[m]||0)+1});return MOOD_KEYS.filter(k=>c[k]).map(k=>MOODS[k][0]+' '+MOODS[k][1]+' '+c[k]+'일').join(' · ')}
function setWeekNext(mon,i,text){weekData(mon).next=text??NEXT_IDEAS[i];save();render()}
// 일요일엔 이번 주, 월요일엔 아직 안 본 지난주 돌아보기를 공부방에 띄운다.
function weekCard(today=day()){
  const dow=(new Date(today+'T00:00').getDay()+6)%7;
  const mon=dow===6?mondayOf(today):dow===0?addDays(mondayOf(today),-7):null;
  if(!mon||(s.weeks||{})[mon]?.seen)return '';
  const st=weekStats(mon);
  return '<section class="card weekCard row"><img src="back.webp" alt=""><div><h3>'+(dow===6?'이번 주':'지난주')+' 돌아보기</h3><small>'+(st.study?dur(st.study)+' 공부 · 다시 돌아온 '+st.returns+'번':'일주일을 모모와 같이 정리해볼까?')+'</small></div><button class="primary" onclick="viewWeek=\''+mon+'\';tab=\'week\';render();scrollTo(0,0)">보기</button></section>';
}
// 일요일 알림을 누르고 들어오면(?view=week) 바로 돌아보기를 연다. 월요일에 누르면 지난주.
if(new URLSearchParams(location.search).get('view')==='week'){
  const m=mondayOf(day());viewWeek=(new Date(day()+'T00:00').getDay()===1)?addDays(m,-7):m;tab='week';
  history.replaceState(null,'',location.pathname);
}
const baseRender5=render;
render=function(){
  if(tab==='week'){app.innerHTML=weekView();document.querySelectorAll('[data-tab]').forEach(b=>b.classList.toggle('selected',b.dataset.tab==='album'));
    return}
  baseRender5();
  if(tab==='home'){const t=document.getElementById('timer')?.closest('.grid');if(t)t.insertAdjacentHTML('beforebegin',weekCard())}
  if(tab==='album'){const h=document.querySelector('main .title');if(h)h.insertAdjacentHTML('afterend','<section class="card row weekEntry"><div><h3>한 주 돌아보기</h3><small>일주일 공부·복귀·쉬는 시간과 한 컷 일기를 모아 봐.</small></div><button onclick="viewWeek=mondayOf(day());tab=\'week\';render();scrollTo(0,0)">이번 주 보기</button></section>')}
};
render();
