let chatHistory=[],chatMode='local',chatBusy=false;
function localAnswer(message){
  const study=minutes('공부'),remaining=Math.max(0,config().goal-study);
  if(/외로|외롭|혼자/.test(message))return '혼자 있는 시간이 길었구나. 나도 여기 책 펴둘게. 그냥 조금 같이 앉아 있을까?';
  if(/지쳐|피곤|졸려|쉬고|힘들/.test(message))return '오늘은 힘이 좀 빠졌구나. 물 한 모금 마시고 잠깐 어깨부터 풀어볼까?';
  if(/망했|못 했|못했|불안|조급/.test(message))return study?'오늘 기록에 '+dur(study)+' 공부한 시간이 있어. 지금 제일 마음에 걸리는 문제 하나만 골라볼까?':'오늘 기록은 아직 비어 있어. 책갈피 꽂힌 곳부터 같이 펴볼까?';
  if(/시간|목표|계획/.test(message))return '오늘 목표까지 '+dur(remaining)+' 남았어. 일정이 바뀌었다면 공부방에서 남은 시간표를 같이 보자.';
  return '네 얘기 읽었어. 지금은 같이 쉬고 싶어, 아니면 공부 시작할 힘이 조금 필요해?';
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
  pop(ai?'AI 모모랑 얘기하기':'내 얘기 좀 들어봐','<small id="chatMode"></small><div class="dialogue" id="turns" aria-live="polite"></div><form id="chatForm"><label>모모에게 한마디<textarea required maxlength="350" id="message" rows="2" placeholder="오늘은 책이 잘 안 펴져…"></textarea></label><button class="primary">보내기</button></form><button class="text" id="switchMode" hidden></button>');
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
      if(ai){chatMode='local';ui.chatAi=false;saveUi();return drawChat()}
      if(ui.chatAiOk){chatMode='ai';ui.chatAi=true;saveUi();return drawChat()}
      pop('AI 모모를 켤까?','<img class="welcome" src="study.webp" alt="'+POSE_ALT.study+'"><p class="bubble">AI를 켜면 정해진 말 대신 네 말에 맞춰 대답할게. 대신 이렇게 해.</p><ul class="aiInfo"><li>보낸 메시지, 최근 대화 몇 줄, 오늘 공부 요약(공부 시간·목표·책갈피·기분)을 Cloudflare AI로 보내서 답을 받아.</li><li>서버에는 대화를 저장하지 않아. 무료로 쓰는 거라 하루 60번까지야.</li><li>AI라서 가끔 틀릴 수 있어. 공부 내용은 교재로 꼭 확인해줘.</li><li>정말 힘들 땐 나보다 사람이 먼저야. 자살예방상담전화 109는 24시간 받아.</li></ul><div class="buttons"><button class="primary" id="aiYes">좋아, 켜줘</button><button onclick="drawChat()">그냥 기본 대화</button></div>');
      $('aiYes').onclick=()=>{ui.chatAiOk=true;ui.chatAi=true;saveUi();chatMode='ai';drawChat()};
    };
  }
}
const aiAvailable=()=>typeof pushConfigured==='function'&&pushConfigured();
function openChat(){
  if(aiAvailable()&&ui.chatAi&&ui.chatAiOk&&!chatHistory.length)chatMode='ai';
  drawChat();
}
