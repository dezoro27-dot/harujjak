let chatHistory=[],chatMode='local',chatBusy=false;
// 기본 대화: 보낸 말에서 마음을 짐작해 여러 문장 중 하나를 고른다(최근 3개 답은 피함). 숫자는 실제 기록만 쓴다.
let recentLocal=[];
function pickLine(list){const pool=list.filter(Boolean),fresh=pool.filter(x=>!recentLocal.includes(x)),from=fresh.length?fresh:pool.filter(x=>x!==recentLocal.at(-1));const l=from[Math.floor(Math.random()*from.length)]||pool[0];recentLocal=[...recentLocal,l].slice(-3);return l}
function localAnswer(message){
  const m=message.trim(),study=minutes('공부'),goal=config().goal,left=Math.max(0,goal-study),hour=new Date().getHours();
  const note=s.note?'“'+s.note+'”':'',did=study?'오늘 '+dur(study)+' 한 거 내가 봤어.':'';
  let wrong=0,exam=null;try{wrong=wrongDue().length}catch{}try{exam=nextExam()}catch{}
  const studying=s.running?.type==='공부',late=hour>=23||hour<5;
  const R=[
    [/고마|고맙|땡큐|감사/,['나도 고마워. 네 옆에 있는 게 좋아.','언제든 말 걸어줘. 나 여기 있어.','헤헤, 그럼 우리 한 문제만 더 볼까?']],
    [/^(안녕|하이|hi|hello|모모야?|나\s?왔)/i,[studying?'공부 중이구나. 옆에서 조용히 있을게.':'왔어? 네 자리 맡아뒀어.',hour<12?'좋은 아침! 오늘은 뭐부터 펴볼까?':late?'늦게까지 고생이야. 오늘은 무리하지 말자.':'안녕! 오늘 기분은 어때?','반가워. 오늘도 같이 하자.']],
    [/외로|외롭|혼자|심심|쓸쓸|보고\s?싶/,['혼자 있는 시간이 길었구나. 나도 여기 책 펴둘게. 그냥 조금 같이 앉아 있을까?','외로울 때 말 걸어줘서 다행이야. 나 계속 옆자리에 있어.',study?'오늘 '+dur(study)+' 동안 나도 옆에 있었어. 혼자 한 거 아니야.':'오늘은 내가 처음부터 옆에 있을게. 책 한 권만 같이 펴볼까?','친구한테 응원 링크 보내볼래? 한 줄이라도 오면 내가 바로 전해줄게.']],
    [/지쳐|지친|지침|피곤|힘들|힘겨|쉬고\s?싶|번아웃|못\s?하겠/,['오늘은 힘이 좀 빠졌구나. 물 한 모금 마시고 잠깐 어깨부터 풀어볼까?',did?did+' 지칠 만해. 10분만 눈 감고 쉬자.':'지친 날엔 목표보다 회복이 먼저야. 10분만 누워 있다 와도 돼.','힘들다고 말해줘서 고마워. 오늘은 딱 한 문제만 하고 끝내도 괜찮아.','창문 열고 숨 크게 세 번만 쉬자. 그다음 일은 그때 정하자.']],
    [/졸려|졸리|잠\s?와|잠이\s?와|눈이\s?감/,[late?'시간이 많이 늦었어. 오늘은 여기까지 하고 자는 게 내일 공부에 더 좋아.':'졸릴 땐 찬물로 세수 한 번! 그게 제일 빨라.','20분만 알람 맞추고 잠깐 자고 오자. 그 이상은 밤잠을 뺏어.','일어나서 기지개 한 번 크게 켜자. 앉아서 버티는 것보다 나아.']],
    [/망했|망쳤|못\s?했|불안|조급|걱정|떨어질|무서|뒤처|자신\s?없/,[study?'오늘 기록에 '+dur(study)+' 공부한 시간이 있어. 망한 날 아니야.':'오늘 기록은 아직 비어 있어. 그래도 지금 한 문제면 시작한 날이 돼.',note?'큰 그림은 잠깐 덮고 '+note+'만 펴보자.':'불안할 땐 범위 말고 문제 하나만 보자. 제일 걸리는 거 하나 골라볼래?','걱정은 잠깐 미뤄두고 10분만 집중해보자. 10분 뒤에 다시 얘기해.',exam&&exam.left>0?'시험까지 '+exam.left+'일 남았어. 오늘 하루치만 쌓으면 돼.':'']],
    [/틀렸|틀린|오답|헷갈/,['틀린 건 다시 볼 거리가 생긴 거야. 오답 메모장에 적어두면 1·3·7일 뒤에 꺼내줄게.',wrong?'오늘 다시 볼 오답이 '+wrong+'개 있어. 아는 거부터 하나 넘겨볼까?':'헷갈린 거 한 줄로 적어두자. 내가 잊지 않게 해줄게.','헷갈렸다는 걸 아는 게 진짜 공부야. 왜 헷갈렸는지만 한 줄 남기자.']],
    [/끝냈|다\s?했|해냈|뿌듯|잘했|성공|완료|채웠/,[did?'대단해! '+did:'해냈구나! 그 마음 기억해두자.','꼬리가 절로 흔들려. 잠깐 쉬면서 스스로 칭찬해줘.','오늘 한 거 한 컷 일기에 남겨둘까? 힘들 때 꺼내보게.']],
    [/시간|목표|계획|일정|밀렸|늦었/,[left?'오늘 목표까지 '+dur(left)+' 남았어. 지금 한 덩어리만 해볼까?':'오늘 목표는 이미 채웠어! 더 하는 건 덤이야.','계획이 밀렸으면 공부방에서 ‘계획이 바뀌었어’를 눌러봐. 남은 시간에 맞게 다시 짜줄게.','계획은 지키라고만 있는 게 아니라 고치라고도 있는 거야. 남은 시간만 다시 보자.']],
    [/시작|뭐\s?부터|뭐\s?하지|막막|하기\s?싫|안\s?돼|집중|공부/,[note?note+'부터 딱 5분만 해보자.':'책 펴고 첫 문제만 읽자. 푸는 건 그다음이야.',wrong?'오늘 다시 볼 오답이 '+wrong+'개 있어. 그거부터 가볍게 넘겨볼까?':'','25분 집중 타이머 맞춰볼까? 끝나면 내가 알려줄게.','하기 싫은 게 정상이야. 그래도 앉은 김에 한 줄만 읽자.']],
    [/배고|밥|먹|간식|커피|목말/,['배고프면 집중이 안 돼. 먹고 와, 자리 맡아둘게.','물도 한 컵 같이 마셔.','간식 하나 먹고 다시 앉자. 너무 오래 쉬진 말고!']],
    [/\?|뭐야|어떻게|왜/,['그건 내가 정확히 답하긴 어려워. 교재에서 같이 찾아보자.','좋은 질문이야. 오답 메모장에 적어두고 내일 다시 보자.','AI 모모로 바꾸면 그런 질문에 더 자세히 대답할 수 있어.']]
  ];
  for(const [re,lines] of R)if(re.test(m))return pickLine(lines);
  return pickLine(['네 얘기 읽었어. 지금은 같이 쉬고 싶어, 아니면 공부 시작할 힘이 조금 필요해?','그랬구나. 조금 더 얘기해줄래?','응, 듣고 있어. 지금 마음을 한 단어로 말해줄래?',did?did+' 그거 잊지 마.':'오늘은 어떤 하루였어?',left?'목표까지 '+dur(left)+' 남았어. 천천히 가도 돼.':'','말해줘서 고마워. 나 여기서 계속 들을게.']);
}
function chatRecord(){
  const r={studied:minutes('공부'),goal:config().goal,time:new Date().toLocaleString('ko-KR',{month:'long',day:'numeric',hour:'2-digit',minute:'2-digit'})};
  if(s.running)r.running=s.running.type+(s.running.subject?' ('+s.running.subject+')':'');
  if(s.note)r.note=s.note;
  try{const w=wrongDue().length;if(w)r.wrongDue=w}catch{}
  try{const m=moodOf(day());if(m)r.mood=MOODS[m][1]}catch{}
  try{const e=nextExam();if(e)r.exam=(e.name||'시험')+' '+ddayText(e)}catch{}
  if(s.cheer?.name)r.name=s.cheer.name;
  return r;
}
const AI_NOTE='AI 대화 · 내 메시지와 최근 대화, 오늘 공부 요약만 Cloudflare AI로 보내서 답을 받아. 서버에 대화를 저장하지 않아.';
function drawChat(){
  const ai=chatMode==='ai';
  pop(ai?'AI 모모랑 얘기하기':'내 얘기 좀 들어봐','<small id="chatMode"></small><div class="dialogue" id="turns" aria-live="polite"></div><form id="chatForm"><label>모모에게 한마디<textarea required maxlength="350" id="message" rows="2" placeholder="오늘은 책이 잘 안 펴져…"></textarea></label><button class="primary">보내기</button></form><button type="button" class="modeSwitch" id="switchMode" hidden></button>');
  $('chatMode').textContent=ai?AI_NOTE:'기본 대화 · 이 기기 안에서 모모가 정해진 말로 답해. 내용은 어디에도 보내지 않아.';
  $('turns').innerHTML=chatHistory.map(x=>'<p><b>'+(x.role==='user'?'나':'모모')+'</b> '+esc(x.text)+'</p>').join('')+(chatBusy?'<p class="typing"><b>모모</b> 생각하는 중…</p>':'');
  $('turns').scrollTop=$('turns').scrollHeight;
  $('chatForm').onsubmit=async e=>{
    e.preventDefault();const msg=$('message').value.trim();if(!msg||chatBusy)return;
    chatHistory.push({role:'user',text:msg});chatBusy=true;drawChat();
    let answer;
    try{
      if(chatMode==='ai'){
        const messages=chatHistory.slice(-8).map(x=>({role:x.role,text:x.text.slice(0,350)}));
        while(messages.length&&messages[0].role!=='user')messages.shift();
        const res=await fetch(PUSH_API+'/chat',{method:'POST',headers:{'Content-Type':'application/json'},signal:AbortSignal.timeout(30000),body:JSON.stringify({deviceId:deviceId(),messages,record:chatRecord()})});
        if(res.status===429){const d=await res.json().catch(()=>({}));throw Error(d.error==='device-limit'?'오늘 AI 대화는 여기까지야(하루 60번). 내일 또 얘기하자.':'오늘은 AI 대화가 다 찼어. 내일 다시 얘기하자.')}
        if(!res.ok)throw Error('AI 연결이 잠시 어려워.');
        const data=await res.json();if(!data.reply)throw Error('AI 연결이 잠시 어려워.');answer=data.reply;
      }else answer=localAnswer(msg);
    }catch(err){
      if(err.message.includes('오늘')){chatMode='local';answer=err.message+' 그때까진 기본 대화로 들을게. '+localAnswer(msg)}
      else answer='앗, 지금 AI 연결이 잠깐 끊겼어. 조금 뒤에 다시 보내줄래? 그동안은 이렇게 말할게. '+localAnswer(msg);
    }
    chatHistory.push({role:'momo',text:answer});chatHistory=chatHistory.slice(-24);chatBusy=false;if(modal.open&&$('turns'))drawChat();
  };
  $('chatForm').querySelector('button').disabled=chatBusy;
  if(chatBusy)$('chatForm').querySelector('button').textContent='모모가 듣는 중…';
  if(aiAvailable()){
    const sw=$('switchMode');sw.hidden=false;
    sw.textContent=ai?'AI 끄고 기본 대화로':'✨ AI 모모랑 자유롭게 얘기하기';
    sw.onclick=()=>{
      if(ai){chatMode='local';ui.chatAi=false;ui.chatChoice='local';saveUi();return drawChat()}
      chooseAi();
    };

  }
}
const aiAvailable=()=>typeof pushConfigured==='function'&&pushConfigured();
function chooseAi(){
  if(ui.chatAiOk){chatMode='ai';ui.chatAi=true;ui.chatChoice='ai';saveUi();return drawChat()}
  pop('AI 모모를 켤까?','<img class="welcome" src="study.webp" alt="'+POSE_ALT.study+'"><p class="bubble">AI를 켜면 정해진 말 대신 네 말에 맞춰 대답할게. 대신 이렇게 해.</p><ul class="aiInfo"><li>보낸 메시지, 최근 대화 몇 줄, 오늘 공부 요약(공부 시간·목표·책갈피·기분)을 Cloudflare AI로 보내서 답을 받아.</li><li>서버에는 대화를 저장하지 않아. 무료로 쓰는 거라 하루 60번까지야.</li><li>AI라서 가끔 틀릴 수 있어. 공부 내용은 교재로 꼭 확인해줘.</li><li>정말 힘들 땐 나보다 사람이 먼저야. 자살예방상담전화 109는 24시간 받아.</li></ul><div class="buttons"><button class="primary" id="aiYes">좋아, 켜줘</button><button id="aiNo">그냥 기본 대화</button></div>');
  $('aiYes').onclick=()=>{ui.chatAiOk=true;ui.chatAi=true;ui.chatChoice='ai';saveUi();chatMode='ai';drawChat()};
  $('aiNo').onclick=()=>{ui.chatChoice='local';ui.chatAi=false;saveUi();chatMode='local';drawChat()};
}
function chatChooser(){
  pop('어떻게 얘기할까?','<img class="welcome" src="back.webp" alt="'+POSE_ALT.back+'"><p class="bubble">AI 모모랑 얘기할래, 기본 대화로 할래? 나중에 대화창 아래에서 언제든 바꿀 수 있어.</p><div class="chatPick"><button class="primary" id="pickAi"><b>✨ AI 모모</b><small>네 말에 맞춰 매번 새로 대답해. 메시지와 오늘 공부 요약을 AI로 보내고, 하루 60번까지야.</small></button><button id="pickLocal"><b>🐾 기본 대화</b><small>휴대폰 안에서 정해진 말 중에 골라 답해. 아무 데도 보내지 않아.</small></button></div>');
  $('pickAi').onclick=chooseAi;
  $('pickLocal').onclick=()=>{ui.chatChoice='local';ui.chatAi=false;saveUi();chatMode='local';drawChat()};
}
function openChat(){
  if(aiAvailable()&&!chatHistory.length){
    if(!ui.chatChoice)return chatChooser();
    chatMode=ui.chatAi&&ui.chatAiOk?'ai':'local';
  }
  drawChat();
}
