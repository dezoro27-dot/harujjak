// 나의 목표 공부시간: 하루 목표(예: 10시간)를 한 번 정해 두면, 이번 주·이번 달·이번 분기·올해 동안
// 목표보다 얼마나 더 했는지/덜 했는지 계산하고, 못 채운 날의 '버려진 시간'(긴 휴식·1시간 넘는 식사·이동·폰 사용·
// 아쉬움 표시·기록 없는 빈 시간)을 모아 왜 못 채웠는지 보여준다. 숫자는 실제 기록에서만 계산한다.
// s.target={since:'YYYY-MM-DD', hist:[{from:'YYYY-MM-DD',min,off:[0~6 요일]}]} — 목표를 바꾸면 바꾼 날부터 새 값.
const TG_KINDS=[['w','주'],['m','달'],['q','분기'],['y','년']];
const TG_REST=30,TG_MEAL=60,TG_GAP=30;
let tgOff=0;
const tgKind=()=>TG_KINDS.some(k=>k[0]===ui.tgKind)?ui.tgKind:'w';
function tgFirstDay(){const xs=s.logs.map(x=>x.start).concat(s.running?[s.running.start]:[]);return xs.length?day(new Date(Math.min(...xs))):day()}
function tgRule(d){const h=(s.target?.hist||[]).filter(x=>x.from<=d).sort((a,b)=>a.from<b.from?-1:1);return h[h.length-1]||null}
function tgGoal(d){const r=tgRule(d);if(!r)return 0;const w=new Date(d+'T12:00').getDay();return (r.off||[]).includes(w)?0:r.min}
function tgRange(kind=tgKind(),off=tgOff){
  const t=new Date(day()+'T12:00');let a,b,name;
  if(kind==='w'){const back=(t.getDay()+6)%7;a=addDays(day(),-back+7*off);b=addDays(a,7);
    name=off===0?'이번 주':off===-1?'지난주':a.slice(5).replace('-','/')+' 주'}
  else{const step={m:1,q:3,y:12}[kind];let y=t.getFullYear(),m=kind==='y'?0:kind==='q'?Math.floor(t.getMonth()/3)*3:t.getMonth();
    const st=new Date(y,m+step*off,1),en=new Date(st.getFullYear(),st.getMonth()+step,1);a=day(st);b=day(en);
    const yy=st.getFullYear(),mm=st.getMonth()+1;
    name=kind==='m'?(off===0?'이번 달':off===-1?'지난달':yy+'년 '+mm+'월'):kind==='q'?(off===0?'이번 분기':yy+'년 '+(Math.floor(st.getMonth()/3)+1)+'분기'):(off===0?'올해':yy+'년')}
  return {a,b,name};
}
// 하루 안으로 잘라낸 기록 조각
function tgPieces(da,db){return items().filter(x=>x.end>da&&x.start<db).map(x=>({...x,s0:Math.max(x.start,da),e0:Math.min(x.end,db)})).filter(x=>x.e0>x.s0).sort((p,q)=>p.s0-q.s0)}
// 그날 버려진 시간(분): 종류별
function tgWaste(d){
  const da=+new Date(d+'T00:00'),db=+new Date(addDays(d,1)+'T00:00'),ps=tgPieces(da,db),w={rest:0,meal:0,move:0,phone:0,phoneX:0,play:0,regret:0,gap:0,need:0};
  for(const x of ps){const m=(x.e0-x.s0)/60000;if(x.type==='공부')continue;
    if(x.regret&&!['휴식','식사','이동','폰 사용','놀기'].includes(x.type)){w.regret+=m;continue}
    if(x.type==='폰 사용')w.phone+=m;else if(x.type==='놀기')w.play+=m;else if(x.type==='이동')w.move+=m;
    else if(x.type==='휴식')w.rest+=x.regret?m:Math.max(0,m-TG_REST);
    else if(x.type==='식사')w.meal+=x.regret?m:Math.max(0,m-TG_MEAL);
    else if(x.type==='약속'||x.type==='병원')w.need+=m}
  // 기록과 기록 사이 30분 넘게 비어 있던 시간(잘 시간 전까지만)
  const bed=bedtime(s.bed||'23:00',da+12*3600000);let end=null;
  for(const x of ps){if(end!==null&&x.s0-end>TG_GAP*60000&&end<bed)w.gap+=(Math.min(x.s0,bed)-end)/60000;end=end===null?x.e0:Math.max(end,x.e0)}
  // 스크린 타임(공부 말고 폰 쓴 시간)을 넣은 날: 기록한 폰 사용보다 많은 만큼이 '기록 안 한 폰 사용'.
  // 기록 없이 비어 있던 시간에 폰을 봤을 가능성이 크니, 빈 시간에서 먼저 빼서 두 번 세지 않는다.
  const scr=tgScreen(d);if(scr!=null){const x=Math.max(0,scr-w.phone),g=Math.min(w.gap,x);w.phoneX=x;w.gap-=g}
  for(const k in w)w[k]=Math.round(w[k]);return w;
}
function tgScreen(d){const v=s.screen?.[d];return typeof v==='number'&&v>=0?v:null}
const TG_WHY=[['phone','📱 폰 사용','기록한 것 전부'],['phoneX','📵 기록 안 한 폰 사용','스크린 타임에서 기록 뺀 만큼'],['play','🎮 노는 시간','전부'],['rest','☕ 긴 휴식','한 번에 30분 넘은 만큼'],['meal','🍚 긴 식사','한 번에 1시간 넘은 만큼'],['move','🚶 이동','전부'],['regret','😣 아쉬움 표시한 시간','약속·병원·기타 중 표시한 것'],['gap','❔ 기록 없는 빈 시간','기록 사이 30분 넘게 빈 시간']];
function tgStats(kind,off){
  const R=tgRange(kind,off),since=s.target?.since||tgFirstDay(),today=day(),days=[];
  for(let d=R.a;d<R.b;d=addDays(d,1)){if(d<since||d>today)continue;
    const da=+new Date(d+'T00:00'),db=+new Date(addDays(d,1)+'T00:00'),g=tgGoal(d),m=minutesIn('공부',da,db);days.push({d,g,m,done:d<today})}
  const done=days.filter(x=>x.done),todayRow=days.find(x=>!x.done);
  const goal=done.reduce((n,x)=>n+x.g,0),study=done.reduce((n,x)=>n+x.m,0);
  const shortDays=done.filter(x=>x.m<x.g),metDays=done.filter(x=>x.g&&x.m>=x.g);
  const short=shortDays.reduce((n,x)=>n+x.g-x.m,0),over=done.reduce((n,x)=>n+Math.max(0,x.m-x.g),0);
  const waste={rest:0,meal:0,move:0,phone:0,phoneX:0,play:0,regret:0,gap:0,need:0};
  for(const x of shortDays){const w=tgWaste(x.d);for(const k in w)waste[k]+=w[k]}
  const wasted=TG_WHY.reduce((n,[k])=>n+waste[k],0);
  return {R,days,done,todayRow,goal,study,net:study-goal,shortDays,metDays,short,over,waste,wasted,since};
}
function tgLine(kind,d={}){
  const p=typeof persona==='function'?persona():'coach';
  const L={
    over:{coach:'목표보다 '+d.v+' 더 했어. 이 페이스면 충분해. 무리하지 말고 유지만 하자.',warm:'목표보다 '+d.v+'이나 더 했네. 그만큼 애쓴 거, 내가 다 알아.',kind:'우와, 목표보다 '+d.v+'이나 더 했어! 진짜 대단해!',smart:'목표 대비 +'+d.v+'. 초과분은 복습 비중을 늘리는 데 써.'},
    even:{coach:'딱 목표만큼 했어. 계획대로 가고 있어.',warm:'목표를 딱 맞췄네. 차근차근 잘 걸어가고 있어.',kind:'목표 딱 맞췄어! 완전 정확해!',smart:'목표 대비 ±0. 계획대로 진행 중.'},
    cover:{coach:'못 채운 '+d.short+' 중 버려진 시간이 '+d.w+'이야. 이것만 공부로 돌려도 목표를 다 채울 수 있었어. 제일 큰 건 '+d.top+'.',warm:'못 채운 '+d.short+'은 버려진 시간 '+d.w+' 안에 다 들어 있어. 네 힘이 모자란 게 아니라 '+d.top+' 쪽으로 시간이 새 나갔던 거야.',kind:'못 채운 '+d.short+'! 그런데 버려진 시간이 '+d.w+'이라서, 이것만 줄여도 다 채울 수 있어! 제일 큰 건 '+d.top+'!',smart:'부족 '+d.short+' ≤ 버려진 시간 '+d.w+'. 최대 손실 항목: '+d.top+'. 이 항목부터 줄여.'},
    part:{coach:'못 채운 '+d.short+' 중 버려진 시간은 '+d.w+'이야. 이걸 다 돌려도 '+d.rest+' 모자라. 목표가 지금 생활에 비해 높을 수 있어. 하루 목표를 조금 낮추거나 쉬는 요일을 정해 보자.',warm:'못 채운 '+d.short+' 중 버려진 시간은 '+d.w+'뿐이야. 나머지 '+d.rest+'은 네가 게을러서가 아니라 하루가 원래 빠듯했던 거야. 목표를 조금 내려놔도 괜찮아.',kind:'버려진 시간은 '+d.w+'밖에 안 돼! 그러니까 '+d.rest+'은 목표가 좀 높았던 거야. 목표를 살짝 낮춰도 괜찮아!',smart:'부족 '+d.short+', 버려진 시간 '+d.w+', 설명 안 되는 차이 '+d.rest+'. 목표 과다 또는 필수 일정 과다. 목표 하향 검토.'},
    need:{coach:' 약속·병원처럼 꼭 필요했던 일정도 '+d.v+' 있었어.',warm:' 약속·병원 같은 꼭 필요했던 일도 '+d.v+' 있었잖아.',kind:' 약속·병원도 '+d.v+'이나 있었어!',smart:' 필수 일정(약속·병원) '+d.v+'.'},
    nodata:{coach:'아직 다 끝난 날이 없어. 오늘이 지나면 여기서부터 계산할게.',warm:'아직 하루가 다 지나지 않았어. 오늘을 잘 보내면 내일부터 같이 볼 수 있어.',kind:'아직 계산할 날이 없어! 오늘 끝나면 바로 보여줄게!',smart:'완료된 날 없음. 내일부터 집계 시작.'},
    before:{coach:'이 기간엔 셀 날이 없어. 목표를 세기 시작한 날 이후만 계산해.',warm:'이때는 아직 같이 세기 전이야. 시작한 날부터 차곡차곡 모아둘게.',kind:'이때는 아직 세기 전이야! 시작한 날부터 보여줄게!',smart:'집계 시작일 이전 기간. 데이터 없음.'}
  };
  return L[kind][p]||L[kind].coach;
}
function tgCard(){
  if(!s.target)return '<section class="card tgCard"><div class="row"><h2>🎯 나의 목표 공부시간</h2></div><p>하루 목표를 한 번만 정해 두면, 주·달·분기·년 단위로 목표보다 얼마나 더 했는지, 모자랐다면 어디서 시간이 샜는지 모모가 계산해줄게.</p><button class="primary" onclick="tgForm()">목표 정하기</button></section>';
  const kind=tgKind(),st=tgStats(kind,tgOff),r=tgRule(day())||s.target.hist[s.target.hist.length-1];
  const offTxt=(r.off||[]).length?' · 쉬는 날 '+r.off.map(w=>'일월화수목금토'[w]).join(''):'';
  let html='<section class="card tgCard"><div class="row"><h2>🎯 나의 목표 공부시간</h2><button class="text" onclick="tgForm()">바꾸기</button></div>'+
    '<small>하루 '+dur(r.min)+offTxt+' · '+st.since.replace(/-/g,'.')+'부터</small>'+
    '<div class="buttons period tgKinds">'+TG_KINDS.map(([k,t])=>'<button class="'+(k===kind?'active':'')+'" onclick="ui.tgKind=\''+k+'\';saveUi();tgOff=0;render()">'+t+'</button>').join('')+'</div>'+
    '<div class="tgNav"><button onclick="tgOff--;render()" aria-label="이전">‹</button><b>'+st.R.name+'</b><button onclick="tgOff++;render()" aria-label="다음"'+(tgOff>=0?' disabled':'')+'>›</button></div>';
  if(!st.done.length){
    html+='<p class="bubble">'+tgLine(st.todayRow?'nodata':'before')+'</p>';
  }else{
    const net=st.net,sign=net>0?'over':net<0?'short':'even';
    html+='<div class="tgBig '+sign+'"><small>'+st.done.length+'일 동안 목표 '+dur(st.goal)+' · 실제 '+dur(st.study)+'</small><b>'+(net>0?'+'+dur(net)+' 초과 달성':net<0?dur(-net)+' 부족':'목표 딱 달성')+'</b></div>'+
      '<div class="goals"><div><small>채운 날</small><b>'+st.metDays.length+'일</b><span>+'+dur(st.over)+'</span></div><div><small>못 채운 날</small><b>'+st.shortDays.length+'일</b><span>−'+dur(st.short)+'</span></div><div><small>달성률</small><b class="metric">'+(st.goal?Math.round(st.study/st.goal*100):0)+'%</b></div></div>';
    if(!st.short){html+='<p class="bubble">'+tgLine(net>0?'over':'even',{v:dur(net)})+'</p>'}
    else{
      const rows=TG_WHY.map(([k,t,h])=>[k,t,h,st.waste[k]]).filter(x=>x[3]>0).sort((p,q)=>q[3]-p[3]),top=rows[0];
      let line=st.wasted>=st.short?tgLine('cover',{short:dur(st.short),w:dur(st.wasted),top:top?top[1].replace(/^\S+ /,'')+' '+dur(top[3]):''})
        :tgLine('part',{short:dur(st.short),w:dur(st.wasted),rest:dur(st.short-st.wasted)});
      if(st.waste.need)line+=tgLine('need',{v:dur(st.waste.need)});
      html+='<h3>왜 못 채웠을까? <small>(못 채운 '+st.shortDays.length+'일 기준)</small></h3>'+
        (rows.length?rows.map(([k,t,h,v])=>'<div class="row"><span>'+t+' <small>'+h+'</small></span><b>'+dur(v)+'</b></div><div class="bar thin"><i style="width:'+Math.min(100,v/Math.max(st.short,rows[0][3])*100)+'%"></i></div>').join(''):'<p class="empty">버려진 시간으로 잡힌 기록이 없어.</p>')+
        '<div class="row tgSum"><span>버려진 시간 합계</span><b>'+dur(st.wasted)+' / 부족 '+dur(st.short)+'</b></div>'+
        '<p class="bubble">'+line+'</p>';
      const miss=st.shortDays.filter(x=>tgScreen(x.d)==null).length;
      html+='<div class="tgScr"><small>'+(miss?'못 채운 날 중 '+miss+'일은 스크린 타임이 비어 있어. 넣으면 기록 안 한 폰 시간도 잡혀.':'못 채운 날 스크린 타임을 다 넣었어.')+'</small><button onclick="tgScreenForm()">📱 스크린 타임 넣기</button></div>';
    }
  }
  if(st.todayRow)html+='<small>오늘은 아직 진행 중이라 계산에서 뺐어 · 지금까지 '+dur(st.todayRow.m)+(st.todayRow.g?' / '+dur(st.todayRow.g):' (쉬는 날)')+'</small>';
  return html+'</section>';
}
function tgForm(){
  const r=s.target?(tgRule(day())||s.target.hist[s.target.hist.length-1]):{min:s.goal||600,off:[]},since=s.target?.since||tgFirstDay();
  pop('🎯 나의 목표 공부시간','<p class="bubble">'+({coach:'하루에 몇 시간 할지 한 번만 정해. 매일 다시 안 정해도 돼.',warm:'하루에 이 정도면 좋겠다 싶은 시간을 적어줘. 못 채우는 날이 있어도 괜찮아.',kind:'하루에 몇 시간 할 거야? 한 번만 정하면 내가 계속 세어줄게!',smart:'하루 목표를 정해. 주·월·분기·연 단위 초과/부족을 자동 계산해.'}[typeof persona==='function'?persona():'coach'])+'</p>'+
    '<form id="tgF"><div class="tgHM"><label>하루 목표<input id="tgH" type="number" min="0" max="20" required value="'+Math.floor(r.min/60)+'"></label><span>시간</span><label>&nbsp;<select id="tgM">'+[0,10,20,30,40,50].map(m=>'<option'+(m===r.min%60?' selected':'')+' value="'+m+'">'+m+'</option>').join('')+'</select></label><span>분</span></div>'+
    '<label>쉬는 요일 <small>(그날은 목표 0, 공부하면 전부 초과로 쳐)</small></label><div class="buttons tgDays">'+[1,2,3,4,5,6,0].map(w=>'<button type="button" data-w="'+w+'" class="'+((r.off||[]).includes(w)?'active':'')+'">'+'일월화수목금토'[w]+'</button>').join('')+'</div>'+
    '<label>언제부터 셀까?<input id="tgS" type="date" required max="'+day()+'" value="'+since+'"></label><small>처음 기록한 날이 기본이야. 그 전 날짜는 계산에 넣지 않아.</small>'+
    '<p id="tgErr" class="err"></p><button class="primary">저장하기</button>'+(s.target?' <button type="button" id="tgDel">목표 없애기</button>':'')+'</form>');
  document.querySelectorAll('.tgDays button').forEach(b=>b.onclick=()=>b.classList.toggle('active'));
  if($('tgDel'))$('tgDel').onclick=()=>{if(!confirm('나의 목표를 없앨까? 공부 기록은 그대로야.'))return;delete s.target;save();modal.close();render()};
  $('tgF').onsubmit=e=>{e.preventDefault();
    const min=(+$('tgH').value)*60+(+$('tgM').value),off=[...document.querySelectorAll('.tgDays button.active')].map(b=>+b.dataset.w),since=$('tgS').value;
    if(min<10){$('tgErr').textContent='하루 목표는 10분 이상으로 정해줘.';return}
    if(off.length===7){$('tgErr').textContent='모든 요일을 쉬는 날로 하면 목표가 없어져. 하루는 남겨줘.';return}
    if(!since||since>day()){$('tgErr').textContent='시작 날짜를 다시 골라줘.';return}
    if(!s.target)s.target={since,hist:[{from:since,min,off}]};
    else{s.target.since=since;const h=s.target.hist.filter(x=>x.from<day());
      // 오늘부터 새 목표, 시작 날짜보다 앞선 규칙이 없으면 첫 규칙을 시작 날짜로 당긴다
      h.push({from:day(),min,off});if(h[0].from>since)h[0].from=since;s.target.hist=h}
    // 앞으로 공부방의 '오늘 목표'도 이 시간으로 시작
    s.goal=min;const c=config();if(!c.adjusted&&!c.agenda){c.goal=min;c.original=min}
    save();modal.close();tgOff=0;tab='report';render()};
}
// 스크린 타임 넣기: 끝난 날 최근 14일, 공부 말고 폰 쓴 시간(시간·분). 비워두면 안 넣은 걸로 본다.
function tgScreenDays(){const since=s.target?.since||tgFirstDay(),out=[];for(let i=1;i<=14;i++){const d=addDays(day(),-i);if(d<since)break;out.push(d)}return out}
function tgPhoneRec(d){const da=+new Date(d+'T00:00'),db=+new Date(addDays(d,1)+'T00:00');return minutesIn('폰 사용',da,db)}
function tgScreenForm(){
  const days=tgScreenDays(),p=typeof persona==='function'?persona():'coach';
  if(!days.length)return pop('📱 스크린 타임 넣기','<p class="bubble">아직 끝난 날이 없어. 내일부터 넣을 수 있어.</p>');
  pop('📱 스크린 타임 넣기','<p class="bubble">'+({coach:'휴대폰 스크린 타임을 보고, 공부 말고 폰 쓴 시간을 적어줘. 기록 안 한 폰 시간까지 잡아서 분석할게.',warm:'기록 못 한 폰 시간도 괜찮아. 스크린 타임 보고 적어주면 내가 같이 볼게. 탓하려는 게 아니라 알아두려는 거야.',kind:'스크린 타임 보고 적어줘! 기록 안 한 폰 시간까지 내가 다 찾아줄게!',smart:'스크린 타임 기준 공부 외 사용 시간을 입력. 기록과의 차이를 미기록 폰 사용으로 집계.'}[p])+'</p>'+
    '<details class="tgHow"><summary>스크린 타임은 어디서 봐?</summary><small>아이폰: 설정 → 스크린 타임 → 모든 활동 보기 → 위에서 날짜 고르기<br>안드로이드: 설정 → 디지털 웰빙 → 대시보드(또는 그래프)에서 날짜 고르기<br>인강·공부 앱·하루짝 쓴 시간은 빼고 적어줘. 휴대폰은 보통 최근 1주일만 보여줘.</small></details>'+
    '<form id="tgScrF">'+days.map(d=>{const v=tgScreen(d),w='일월화수목금토'[new Date(d+'T12:00').getDay()],rec=tgPhoneRec(d);
      return '<div class="tgScrRow"><div><b>'+d.slice(5).replace('-','/')+' ('+w+')</b><small>기록한 폰 '+(rec?dur(rec):'없음')+'</small></div><input type="number" min="0" max="24" inputmode="numeric" data-d="'+d+'" data-u="h" placeholder="-" value="'+(v==null?'':Math.floor(v/60))+'"><span>시간</span><input type="number" min="0" max="59" inputmode="numeric" data-d="'+d+'" data-u="m" placeholder="-" value="'+(v==null?'':v%60)+'"><span>분</span></div>'}).join('')+
    '<p id="tgScrErr" class="err"></p><button class="primary">저장하기</button></form>');
  $('tgScrF').onsubmit=e=>{e.preventDefault();const next={...(s.screen||{})};
    for(const d of days){const h=document.querySelector('[data-d="'+d+'"][data-u="h"]').value,m=document.querySelector('[data-d="'+d+'"][data-u="m"]').value;
      if(h===''&&m===''){delete next[d];continue}
      const v=(+h||0)*60+(+m||0);if(!(v>=0&&v<=1440)||+m>59){$('tgScrErr').textContent=d.slice(5).replace('-','/')+' 시간을 다시 확인해줘.';return}
      next[d]=v}
    s.screen=next;save();modal.close();render()};
}
const baseReportTg=report;
report=function(){
  const html=baseReportTg();if(demo)return html;
  const i=html.indexOf('<div class="buttons period">');
  return i<0?html+tgCard():html.slice(0,i)+tgCard()+html.slice(i);
};
document.head.insertAdjacentHTML('beforeend','<style>.tgKinds{margin:12px 0 6px}.tgNav{display:flex;align-items:center;justify-content:center;gap:14px;margin:4px 0 10px}.tgNav button{padding:4px 14px}.tgNav button:disabled{opacity:.35}.tgBig{background:#f4f5ec;border-radius:14px;padding:12px 14px;margin:6px 0 10px}.tgBig b{display:block;font-size:24px}.tgBig.over b{color:#50684b}.tgBig.short b{color:#a0583a}.tgCard .bar.thin{height:7px;margin:4px 0 10px}.tgCard .bar.thin i{background:#c99a7a}.tgSum{border-top:1px dashed #dbdfd3;padding-top:8px;margin-top:4px}.tgHM{display:flex;align-items:flex-end;gap:6px}.tgHM label{flex:1;margin-bottom:12px}.tgHM span{padding-bottom:22px}.tgDays button{min-width:42px}.tgCard h3{margin-top:12px}.tgScr{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:6px}.tgScr button{white-space:nowrap;font-size:14px}.tgScrRow{display:flex;align-items:center;gap:5px;padding:8px 0;border-top:1px dashed #dbdfd3}.tgScrRow>div{flex:1}.tgScrRow b,.tgScrRow small{display:block}.tgScrRow input{width:52px;margin:0;padding:8px 6px;text-align:center}.tgScrRow span{font-size:14px}.tgHow{margin:0 0 8px}.tgHow summary{cursor:pointer;font-size:14px;color:#556d4c}</style>');
// 하루 마감(diary) 창에서도 오늘 스크린 타임을 묻는다. 새벽 5시 전에 마감하면 어제 날짜로 넣는다.
// 도장을 누르면 창이 바로 닫히니 입력할 때마다 바로 저장한다(비우면 안 넣은 걸로).
const baseDiaryTg=diary;
diary=function(){
  baseDiaryTg();
  const d=new Date().getHours()<5?addDays(day(),-1):day(),v=tgScreen(d),rec=tgPhoneRec(d),st=$('sheet').querySelector('.stamps');if(!st)return;
  const p=typeof persona==='function'?persona():'coach';
  st.insertAdjacentHTML('beforebegin','<div class="tgDiary"><p class="talkLabel">'+(d===day()?'오늘':'어제('+d.slice(5).replace('-','/')+')')+' 스크린 타임 <small>공부 말고 폰 쓴 시간</small></p>'+
    '<div class="tgScrRow"><div><small>기록한 폰 '+(rec?dur(rec):'없음')+'</small><small>'+({coach:'몰라도 비워둬도 돼.',warm:'몰라도 괜찮아, 비워둬.',kind:'몰라도 괜찮아!',smart:'미입력 가능.'}[p])+'</small></div>'+
    '<input type="number" min="0" max="24" inputmode="numeric" id="tgDH" placeholder="-" value="'+(v==null?'':Math.floor(v/60))+'"><span>시간</span><input type="number" min="0" max="59" inputmode="numeric" id="tgDM" placeholder="-" value="'+(v==null?'':v%60)+'"><span>분</span></div>'+
    '<small class="tgSaved" id="tgDSaved"></small></div>');
  const keep=()=>{const h=$('tgDH').value,m=$('tgDM').value;s.screen={...(s.screen||{})};
    if(h===''&&m===''){delete s.screen[d];$('tgDSaved').textContent='';save();return}
    const x=(+h||0)*60+(+m||0);if(!(x>=0&&x<=1440)||+m>59||+h<0||+m<0){$('tgDSaved').textContent='시간을 다시 확인해줘.';return}
    s.screen[d]=x;save();$('tgDSaved').textContent='✓ '+dur(x)+' 저장했어'};
  $('tgDH').oninput=keep;$('tgDM').oninput=keep;
};
document.head.insertAdjacentHTML('beforeend','<style>.tgDiary{margin:4px 0 10px}.tgDiary .talkLabel small{font-weight:400;color:#64705e}.tgDiary .tgScrRow{border-top:0;padding:2px 0}.tgSaved{color:#50684b}</style>');
