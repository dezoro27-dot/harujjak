let chatHistory=[],chatMode='local',chatBusy=false;
function localAnswer(message){
  const study=minutes('공부'),remaining=Math.max(0,config().goal-study);
  if(/외로|외롭|혼자/.test(message))return '혼자 있는 시간이 길었구나. 나도 여기 책 펴둘게. 그냥 조금 같이 앉아 있을까?';
  if(/지쳐|피곤|졸려|쉬고|힘들/.test(message))return '오늘은 힘이 좀 빠졌구나. 물 한 모금 마시고 잠깐 어깨부터 풀어볼까?';
  if(/망했|못 했|못했|불안|조급/.test(message))return study?'오늘 기록에 '+dur(study)+' 공부한 시간이 있어. 지금 제일 마음에 걸리는 문제 하나만 골라볼까?':'오늘 기록은 아직 비어 있어. 책갈피 꽂힌 곳부터 같이 펴볼까?';
  if(/시간|목표|계획/.test(message))return '오늘 목표까지 '+dur(remaining)+' 남았어. 일정이 바뀌었다면 공부방에서 남은 시간표를 같이 보자.';
  return '네 얘기 읽었어. 지금은 같이 쉬고 싶어, 아니면 공부 시작할 힘이 조금 필요해?';
}
function drawChat(){
  pop('내 얘기 좀 들어봐','<small id="chatMode"></small><div class="dialogue" id="turns" aria-live="polite"></div><form id="chatForm"><label>모모에게 한마디<textarea required maxlength="350" id="message" rows="2" placeholder="오늘은 책이 잘 안 펴져…"></textarea></label><button class="primary">보내기</button></form><button class="text" id="switchMode" hidden>AI 대화 켜기</button>');
  $('chatMode').textContent=chatMode==='ai'?'AI 대화 · 메시지, 직전 대화, 오늘의 공부 요약을 OpenAI에 전송해.':'기본 대화 · 이 기기 안에서 모모가 답해. 내용은 어디에도 보내지 않아.';
  $('turns').innerHTML=chatHistory.map(x=>'<p><b>'+ (x.role==='user'?'나':'모모')+'</b> '+esc(x.text)+'</p>').join('');
  $('turns').scrollTop=$('turns').scrollHeight;
  $('chatForm').onsubmit=async e=>{
    e.preventDefault();const msg=$('message').value.trim();if(!msg||chatBusy)return;
    const previous=chatHistory.slice(-2).map(x=>({role:x.role,text:x.text.slice(0,160)}));
    chatHistory.push({role:'user',text:msg});chatBusy=true;drawChat();
    let answer;
    try{
      if(chatMode==='ai'){
        const res=await fetch('/api/momo',{method:'POST',headers:{'Content-Type':'application/json'},signal:AbortSignal.timeout(30000),body:JSON.stringify({message:msg,previous,record:{studied:minutes('공부'),goal:config().goal,remainingStudy:studyTotal(remainingPlan())}})});
        if(!res.ok)throw Error(res.status===429?'이번 달 AI 대화 한도에 도달했어.':'AI 연결이 잠시 어려워.');
        const data=await res.json();if(!data.reply)throw Error('AI 답변을 받지 못했어.');answer=data.reply;
      }else answer=localAnswer(msg);
    }catch(err){chatMode='local';answer=(err.message.includes('한도')?err.message:'AI 연결이 잠시 어려워.')+' 기본 대화로 돌아갈게. '+localAnswer(msg)}
    chatHistory.push({role:'momo',text:answer});chatHistory=chatHistory.slice(-24);chatBusy=false;if(modal.open&&$('turns'))drawChat();
  };
  $('chatForm').querySelector('button').disabled=chatBusy;
  if(chatBusy)$('chatForm').querySelector('button').textContent='모모가 듣는 중…';
  if(aiAvailable&&chatMode==='local'){
    $('switchMode').hidden=false;$('switchMode').textContent='메시지·최근 대화·공부 요약을 OpenAI에 보내고 AI 대화 시작';
    $('switchMode').onclick=()=>{chatMode='ai';drawChat()};
  }
}
let aiAvailable=false;
async function openChat(){
  drawChat();
  if(!location.hostname.endsWith('chatgpt.site'))return;
  try{const res=await fetch('/api/momo',{cache:'no-store'});if(res.ok&&res.headers.get('Content-Type')?.includes('application/json'))aiAvailable=(await res.json()).ready===true;
    if(aiAvailable&&modal.open&&$('switchMode')&&chatMode==='local'){const draft=$('message').value;drawChat();$('message').value=draft}
  }catch{}
}
