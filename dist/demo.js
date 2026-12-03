// 시간 분석 '예시로 둘러보기'. 상태는 이 변수에만 있고 s·localStorage에는 절대 쓰지 않는다.
let demo=null;
const DEMO_WEEK=['월','화','수','목','금','토','일'];
const DEMO_BEFORE={월:35,수:40,금:45}, DEMO_AFTER={월:20,수:15,금:25};
// 예시 화면의 모모 말. voice.js가 성격에 따라 바꾼다(기본은 이 문장 그대로).
function demoVoice(k){
  return {
    today:'병원 다녀오느라 지쳤을 텐데 조정 목표의 96%를 했어. 줄이고 싶다고 고른 건 식사 뒤 영상 45분 하나야. 이번 주에도 그랬는지 볼까?',
    week:'월·수·금 모두 식사 뒤에 영상을 보다가 평균 40분 뒤에 돌아왔어. 그때 어떤 마음이었어?',
    reason0:'시작이 부담되면 시작을 작게 만들자. 밥 먹으러 가기 전에 돌아와서 풀 오답 하나만 골라두면, 앉자마자 그것만 펴면 돼.',
    reason1:'쉬고 싶은 마음도 맞아. 대신 돌아와서 펼 문제를 미리 골라두면 덜 망설여질 거야.',
    reason2:'괜찮아, 써보면서 알아가자. 오답 하나만 미리 골라둬 볼까?',
    result:'식사 뒤 돌아오기까지 평균 40분에서 20분으로 줄었어. 이 방법 한 주 더 써볼까?',
    again:'좋아, 한 주 더 써보자. 예시라서 실제로 저장되지는 않아. 내 기록에서는 ‘내가 바꿔본 습관’에서 시작할 수 있어.'
  }[k]||'';
}
function demoAvg(o){const v=Object.values(o);return {sum:v.reduce((a,b)=>a+b,0),n:v.length,avg:Math.round(v.reduce((a,b)=>a+b,0)/v.length)}}
function openDemo(){demo={step:0,reason:null,method:null,again:false};render();scrollTo(0,0)}
function closeDemo(){demo=null;render();scrollTo(0,0)}
function demoGo(step){demo.step=step;render();scrollTo(0,0)}
function demoSet(k,v){demo[k]=v;render()}
function demoWeek(o,label){
  const a=demoAvg(o);
  return '<div class="week"><h3>'+label+'</h3>'+DEMO_WEEK.map(d=>'<div class="row day"><span>'+d+'</span>'+(o[d]!=null?'<b>'+o[d]+'분</b>':'<small>기록 없음</small>')+'</div>'+(o[d]!=null?'<div class="bar thin"><i style="width:'+o[d]/60*100+'%"></i></div>':'')).join('')+'<p class="sub">기록된 '+a.n+'회 · 합계 '+a.sum+'분 · 평균 <b>'+a.avg+'분</b></p></div>';
}
function demoView(){
  const steps=['오늘','이번 주','다음 주'], d=demo;
  let html=header('시간 분석')+'<div class="demoBanner"><div><b>예시 화면</b><small>가상 기록이야. 눌러도 내 기록·목표·일정·모모의 기억은 그대로야.</small></div><button class="primary" onclick="closeDemo()">내 기록으로<br>돌아가기</button></div><div class="buttons period">'+steps.map((t,i)=>'<button class="'+(i===d.step?'active':'')+'" onclick="demoGo('+i+')">'+(i+1)+'. '+t+'</button>').join('')+'</div>';
  if(d.step===0){
    html+='<section class="card demo"><h2>오늘 · 병원 다녀온 날</h2><div class="goals"><div><small>처음 목표</small><b>6시간</b><span>달성률 72%</span></div><div><small>조정 목표</small><b>4시간 30분</b><span>달성률 96%</span></div><div><small>실제 공부</small><b class="metric">4시간 20분</b></div></div><small>병원 일정이 생겨서 목표를 6시간에서 4시간 30분으로 다시 잡았어.</small></section>'+
    '<section class="card demo"><h2>공부 말고 쓴 시간</h2><div class="entry"><b>병원</b><small>90분</small><span class="tag ok">필요한 일정</span></div><div class="entry"><b>식사</b><small>40분</small><span class="tag ok">필요한 일정</span></div><div class="entry"><b>식사 뒤 영상</b><small>45분</small><span class="tag">줄이고 싶은 시간</span></div><small>‘줄이고 싶은 시간’은 사용자가 직접 고른 것만 표시해. 병원과 식사는 낭비로 세지 않아.</small></section>'+
    '<section class="card demo momo"><img src="back.webp" alt="'+POSE_ALT.back+'"><p class="bubble">'+demoVoice('today')+'</p></section><button class="primary wide" onclick="demoGo(1)">이번 주 보기 →</button>';
  }else if(d.step===1){
    html+='<section class="card demo"><h2>이번 주 · 식사 뒤 공부 복귀까지</h2>'+demoWeek(DEMO_BEFORE,'식사가 끝난 뒤 공부를 다시 시작하기까지')+'<p>반복된 날짜 <b>3일</b> · 활동 <b>3회</b> · 세 번 모두 그 사이에 영상을 봤고, 줄이고 싶다고 표시했어.</p></section>'+
    '<section class="card demo momo"><img src="rest.webp" alt="'+POSE_ALT.rest+'"><div><p class="bubble">'+demoVoice('week')+'</p><div class="buttons">'+REASONS.map((r,i)=>'<button class="'+(d.reason===i?'active':'')+'" onclick="demoSet(\'reason\','+i+')">'+r+'</button>').join('')+'</div></div></section>';
    if(d.reason!=null){
      html+='<section class="card demo"><p class="bubble">'+demoVoice('reason'+d.reason)+'</p><div class="buttons"><button class="'+(d.method?'active':'primary')+'" onclick="demoSet(\'method\',1)">'+(d.method?'✓ ':'')+HABIT+'</button></div></section>';
    }
    if(d.method)html+='<button class="primary wide" onclick="demoGo(2)">한 주 써본 뒤 보기 →</button>';
  }else{
    const a=demoAvg(DEMO_BEFORE),b=demoAvg(DEMO_AFTER);
    html+='<section class="card demo"><h2>다음 주 · 같은 기준으로 비교</h2><small>시도한 방법: '+HABIT+'</small><div class="compare">'+demoWeek(DEMO_BEFORE,'이번 주')+demoWeek(DEMO_AFTER,'다음 주')+'</div><p class="change">식사 뒤 복귀 평균 <b>'+a.avg+'분 → '+b.avg+'분</b> · '+(a.avg-b.avg)+'분 줄었어</p><small>두 주 모두 기록된 3회끼리 비교했어. 기록이 없는 날은 ‘기록 없음’으로 두고 평균에 넣지 않아.</small></section>'+
    '<section class="card demo momo"><img src="study.webp" alt="'+POSE_ALT.study+'"><div><p class="bubble">'+demoVoice(d.again?'again':'result')+'</p>'+(d.again?'':'<div class="buttons"><button class="primary" onclick="demoSet(\'again\',true)">한 주 더 써볼래</button><button onclick="demoGo(1)">다른 이유 다시 고르기</button></div>')+'</div></section>'+
    '<div class="buttons"><button onclick="openDemo()">처음부터 다시</button><button class="primary" onclick="closeDemo()">내 기록으로 돌아가기</button></div>';
  }
  return html;
}
