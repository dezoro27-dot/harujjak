// 모모 성격(s.persona)에 따라 공부방 곳곳의 모모 말을 바꾼다. 'coach'(해결책 주는 모모)는 원래 문장 그대로다.
// 각 기능의 함수를 감싸서, 같은 실제 기록을 쓰되 문장만 성격에 맞게 바꾼다. 숫자는 원래처럼 실제 기록에서만 가져온다.
const P=()=>persona();
const isCoach=()=>P()==='coach';
const pickBy=map=>map[P()];
const dayPick=list=>list[Math.floor(+new Date(day()+'T00:00')/86400000)%list.length];
const noteQ=()=>s.note?'“'+esc(s.note)+'”':'';
function setBubble(html){const b=$('sheet')?.querySelector('.bubble');if(b)b.innerHTML=html}

// ── 공부방 맨 위 한마디 ──
const baseEncouragementV=encouragement;
encouragement=function(){
  if(isCoach())return baseEncouragementV();
  const type=s.running?.type,studied=minutes('공부'),c=config(),back=returnsToday(),due=wrongDue().length,note=noteQ(),left=Math.max(0,c.goal-studied);
  const L={
    warm:{studying:'천천히 해도 돼. 나는 옆에서 조용히 응원할게.',meal:'맛있게, 천천히 먹고 와. 서두르지 않아도 돼.',hospital:'병원 다녀오느라 힘들겠다. 몸이 먼저야, 천천히 다녀와.',away:'조심히 다녀와. 네 자리는 늘 여기 있어.',rest:'푹 쉬어. 쉬는 것도 잘하는 거야.',
      goal:'오늘 '+dur(c.goal)+' 다 채웠어. 정말 애썼다. 이제 푹 쉬자.',backStudied:'오늘 '+back+'번이나 다시 돌아왔어. 그렇게 쌓은 '+dur(studied)+', 하나하나 다 소중해.',back:'다시 와줘서 고마워. 그것만으로도 충분히 잘한 거야.',
      studied:'오늘 '+dur(studied)+' 애썼어. 너무 무리하지 말고 네 속도로 가자.',note:'왔구나. 아까 '+note+'에 표시해둔 거, 마음 내킬 때 같이 보자.',due:'오늘 다시 볼 오답이 '+due+'개 있어. 천천히, 하나씩만 하자.',
      start:['왔구나, 반가워. 오늘은 네 속도대로 가자.','책상 앞에 와준 것만으로도 고마워.','천천히 시작해도 괜찮아. 나 여기 있을게.','오늘 하루는 어땠어? 숨 한 번 고르고 시작하자.']},
    kind:{studying:'열공 중이구나! 멋지다, 옆에서 응원하고 있을게!',meal:'맛있게 먹고 와! 든든하게 먹어야 힘이 나지!',hospital:'병원 잘 다녀와! 다녀오면 반갑게 맞아줄게.',away:'잘 다녀와! 기다리고 있을게!',rest:'쉬는 시간이다! 기지개 쭉 켜자!',
      goal:'우와, 오늘 목표 '+dur(c.goal)+' 달성! 진짜 최고야!',backStudied:'오늘 '+back+'번이나 돌아오다니 대단해! 벌써 '+dur(studied)+'이야!',back:'다시 와줬구나, 반가워! 한 문제만 같이 해볼까?',
      studied:'오늘 벌써 '+dur(studied)+' 했어! 정말 잘하고 있어!',note:'어서 와! '+note+'부터 같이 보자, 금방 할 수 있을 거야!',due:'오늘 볼 오답 '+due+'개! 같이 하나씩 해치우자!',
      start:['어서 와! 오늘도 만나서 반가워!','오늘도 와줘서 고마워! 같이 해보자!','좋은 하루 시작! 첫 문제부터 같이 펴볼까?','책상에 앉은 거 벌써 잘했어! 오늘도 화이팅!']},
    smart:{studying:'공부 중. 끝날 때까지 방해 안 할게.',meal:'식사 중. 돌아와서 바로 풀 문제 하나 정해두면 복귀가 빨라.',hospital:'병원 일정. 오늘 기록은 그대로 유지돼.',away:'외출 중. 돌아오면 이어서 하자.',rest:'휴식 중. 10~15분 안에 돌아오는 게 효율적이야.',
      goal:'오늘 목표 '+dur(c.goal)+' 달성. 추가 공부는 복습 위주로.',backStudied:'오늘 복귀 '+back+'회, 공부 '+dur(studied)+'. 끊겨도 돌아오는 게 핵심이야.',back:'복귀 확인. 가장 쉬운 문제 하나로 다시 시작해.',
      studied:'오늘 공부 '+dur(studied)+(left?', 목표까지 '+dur(left)+'.':'.'),note:'이어볼 곳: '+note+'. 거기서 바로 시작해.',due:'오늘 복습할 오답 '+due+'개. 능동 회상부터 하자.',
      start:['시작 전에 오늘 할 범위 하나만 정해.','첫 25분은 가장 쉬운 걸로. 시작 비용을 줄여.','오늘 목표 '+dur(c.goal)+'. 25분 단위로 나눠서 가자.','어제 이어볼 곳부터 확인하고 시작해.']}
  }[P()];
  if(!s.running&&typeof nextExam==='function'){const e=nextExam(),nm=e?.name||'시험';
    if(e&&e.left===0)return pickBy({warm:'오늘 '+nm+'이야. 지금까지 정말 애썼어. 편안하게 다녀와.',kind:'오늘 '+nm+' 날! 넌 할 수 있어, 잘 다녀와!',smart:'오늘 '+nm+'. 컨디션 관리하고 아는 문제부터 풀어.'});
    if(e&&MILESTONES[e.left])return pickBy({warm:'시험까지 '+e.left+'일. 남은 날은 걱정 말고, 오늘 하루만 천천히 채우자.',kind:'시험까지 '+e.left+'일! 여기까지 온 너 정말 멋져. 오늘도 같이 힘내자!',smart:'시험까지 '+e.left+'일. 남은 범위를 일수로 나누면 오늘 분량이 나와.'})}
  if(type==='공부')return L.studying;
  if(type==='식사')return L.meal;
  if(type==='병원')return L.hospital;
  if(AWAY_TYPES.includes(type))return L.away;
  if(type)return L.rest;
  if(c.goal&&studied>=c.goal)return L.goal;
  if(back&&studied)return L.backStudied;
  if(back)return L.back;
  if(studied)return L.studied;
  if(s.note)return L.note;
  if(due)return L.due;
  return dayPick(L.start);
};

// ── 말 걸기 버튼 4개 ──
const baseReplyV=reply;
reply=function(i){
  baseReplyV(i);if(isCoach())return;
  const m=minutes('공부'),did=m?'오늘 '+dur(m)+' ':'';
  const msg=pickBy({
    warm:['혼자인 시간이 길었구나. 많이 외로웠지. 나 여기 있어, 그냥 같이 앉아만 있어도 돼.','계획이 밀려도 괜찮아. '+(m?did+'한 것도 소중해. ':'')+'남은 시간은 마음 편한 만큼만 다시 짜자.','막막할 땐 서두르지 않아도 돼. 책만 펴두고 숨 한 번 고르자.','지쳤구나. '+(m?did+'애썼어. ':'')+'아무 생각 말고 푹 쉬자.'],
    kind:['외로웠구나! 이제 내가 꼭 붙어 있을게. 같이 한 문제 해볼까?','계획 좀 밀려도 괜찮아! '+(m?did+'한 것도 멋져! ':'')+'남은 시간 같이 다시 짜보자!','시작이 막막하지? 표시해둔 문제 하나만 같이 펴보자! 할 수 있어!','지쳤구나! '+(m?did+'하느라 ':'오늘 ')+'정말 수고 많았어. 잠깐 쉬고 오자!'],
    smart:['혼자 하면 리듬이 쉽게 깨져. 25분 타이머 켜고 한 문제부터 하자.','오늘 공부 '+dur(m)+'. 남은 시간 기준으로 계획을 다시 짜는 게 현실적이야.','범위가 크면 시작이 어려워. 표시해둔 문제 하나로 범위를 줄여.','피로 누적. 오늘 공부 '+dur(m)+'. 20분 이내로 쉬고 다시 판단하자.']
  })[i];
  setBubble(msg+((i===0||i===2)&&s.note?' 지난번에 남긴 메모는 “'+esc(s.note)+'”야.':''));
};

// ── 기운 넘칠 때 버튼 5개 ──
const baseCheerV=cheer;
cheer=function(i){
  baseCheerV(i);if(isCoach())return;
  const c=config(),m=minutes('공부'),left=Math.max(0,c.goal-m),back=returnsToday(),studying=s.running?.type==='공부',now=studying?Math.round((Date.now()-s.running.start)/MINUTE):0;
  const msg=pickBy({
    warm:[m?'그 마음 좋다. 오늘 '+dur(m)+' 했으니까 무리하지 말고 즐겁게 가자.':'그 마음 좋다. 천천히 첫 판 시작해보자.',studying?'흐름 좋네. 지금 '+dur(now)+'째야. 힘들면 언제든 쉬어도 돼.':'집중 잘 될 때 앉으면 좋지. 편하게 시작해.','맞혔구나, 정말 잘했어. 그 기분 오래 기억하자.',left?'좋아, 목표까지 '+dur(left)+' 남았어. 그래도 너무 애쓰진 말자.':'벌써 채웠어. 오늘은 정말 충분히 잘했어.','언제나 네 편이야. 잘하고 있어, 진짜로.'],
    kind:[m?'와, 기세 최고! 오늘 벌써 '+dur(m)+'이야! '+(left?'목표까지 '+dur(left)+'만 더 가보자!':'목표도 이미 달성! 대단해!'):'와, 기세 최고! 첫 판 바로 가보자!',studying?'우와, 흐름 탔다! 지금 '+dur(now)+'째야! 너무 멋져!':'집중 잘 될 때 바로 시작! 완전 좋아!','맞혔어?! 대박! 진짜 잘했어! 🐾',left?'약속했다! 목표까지 '+dur(left)+'! 내가 끝까지 응원할게!':'벌써 목표 달성! 오늘 진짜 최고야!','당연하지! 세상에서 제일 크게 응원할게! 넌 할 수 있어!'],
    smart:[m?'좋아. 오늘 '+dur(m)+'. '+(left?'목표까지 '+dur(left)+'. 다음 판 바로 시작해.':'목표 달성. 이후는 복습.'):'좋아. 의욕 있을 때 바로 시작하는 게 효율적이야.',studying?'현재 '+dur(now)+'째. 흐름 끊지 말고 이어가.':'집중될 때 시작해. 지금이 적기야.','정답. 감 있을 때 비슷한 유형 하나 더 풀어.',left?'목표까지 '+dur(left)+'. 25분 단위로 쪼개면 '+Math.ceil(left/25)+'판이야.':'목표 '+dur(c.goal)+' 달성. 추가는 복습만.',back?'오늘 '+back+'번 복귀했어. 그게 꾸준함이야. 계속해.':m?'오늘 '+dur(m)+' 했어. 잘하고 있어. 계속해.':'응원한다. 첫 문제부터 시작해.']
  })[i];
  setBubble(msg);
};

// ── 다녀와서 돌아왔을 때 ──
const baseComebackLine=comebackLine;
comebackLine=function(){
  if(isCoach())return baseComebackLine();
  const note=s.note?' 아까 “'+esc(s.note)+'”에 표시해뒀지.':'',last=s.lastReturn,wrong=wrongDue().length;
  return pickBy({
    warm:'다녀왔구나, 수고했어.'+note+(last?' 지난번엔 “'+last+'”로 했지. 오늘은 마음 가는 대로 골라.':' 바로 시작 안 해도 괜찮아. 지금 마음에 맞는 걸 골라줘.'),
    kind:'어서 와! 기다렸어!'+note+(last?' 지난번엔 “'+last+'”로 했었지! 오늘은 어떻게 할까?':' 어떻게 시작해볼까?'),
    smart:'복귀.'+(s.note?' 이어볼 곳: “'+esc(s.note)+'”.':'')+(last?' 지난번 선택: '+last+'.':'')+(wrong?' 복습할 오답 '+wrong+'개.':'')+' 하나 골라.'
  });
};
const baseBreakDone=breakDone;
breakDone=function(){
  baseBreakDone();if(isCoach())return;
  const note=noteQ();
  setBubble(pickBy({warm:'푹 쉬었어? 준비되면 '+(note?note+'부터':'한 문제만')+' 천천히 보자. 더 쉬어도 괜찮아.',kind:'잘 쉬었지? '+(note?note+'부터':'이제 한 문제')+' 같이 해보자!',smart:'휴식 종료. '+(note?note+'부터 시작해.':'오답 한 문제로 재시작해.')}));
};

// ── 비타민·스트레칭 ──
const baseRemindHealth=remindHealth;
remindHealth=function(){
  const was=modal.open;baseRemindHealth();if(isCoach()||was||!modal.open)return;
  const h2=$('sheet').querySelector('h2')?.textContent||'',h=s.health||{};
  if(h2==='비타민 먹을 시간이야')setBubble(pickBy({warm:'오늘 비타민 챙겼어? 몸도 마음도 잘 챙기자.',kind:'비타민 먹을 시간! 챙겨 먹었어?',smart:'비타민 시간. 복용했어?'}));
  else if(h2==='같이 기지개 켤까?')setBubble(pickBy({warm:'오래 앉아 있었지. 몸이 힘들었을 거야. 같이 어깨 펴자.',kind:'공부 '+dur(h.interval)+' 넘게 했어! 같이 쭉쭉 기지개 켜자!',smart:'연속 '+dur(h.interval)+' 착석. 2분 스트레칭이 집중력 회복에 좋아.'}));
};

// ── 집중 타이머 끝 ──
const baseFocusDoneV=focusDone;
focusDone=function(){
  const f=focusDue(),was=modal.open;
  baseFocusDoneV();
  if(isCoach()||!f||was||!modal.open||!f.done)return;
  const studied=Math.round((Date.now()-s.running.start)/MINUTE),sub=s.running.subject?esc(s.running.subject)+' ':'';
  setBubble(pickBy({
    warm:sub+f.len+'분 동안 정말 애썼어. 몸이 굳었을 거야, 잠깐 쉬자.',
    kind:sub+f.len+'분 집중 성공!'+(f.round>1?' 벌써 '+f.round+'번째라니 대단해!':'')+' 잠깐 기지개 켜자!',
    smart:sub+f.len+'분 완료'+(f.round>1?' ('+f.round+'번째)':'')+'. '+(studied>=1?'누적 '+dur(studied)+'. ':'')+'5~10분 쉬고 다음 판.'
  }));
};

// ── 기분 체크 답 ──
const baseMoodReply=moodReply;
moodReply=function(m){
  const r=baseMoodReply(m);if(isCoach())return r;
  const studied=minutes('공부'),note=noteQ();
  const line=pickBy({
    warm:{proud:'뿌듯하구나. 그 마음 소중히 안아두자.'+(studied?' 오늘 '+dur(studied)+' 정말 애썼어.':''),good:'괜찮다니 다행이야. 오늘은 네 속도대로 가자.',tired:'많이 지쳤구나. 말해줘서 고마워. 오늘은 쉬어도 정말 괜찮아. 10분만 같이 쉬자.',anxious:'불안했구나. 그런 마음 드는 거 당연해. 숨 천천히 쉬고, 마음이 좀 가라앉으면 한 문제만 보자.',lonely:'외로웠구나. 나 여기 있어, 아무 데도 안 가. 같이 앉아 있자.'},
    kind:{proud:'우와, 뿌듯하구나! 나도 너무 기뻐!'+(studied?' 오늘 '+dur(studied)+' 진짜 멋져!':''),good:'괜찮다니 좋다! 그 기분으로 같이 해보자!',tired:'지쳤구나! 오늘 고생 많았어. 10분만 쉬고 오자!',anxious:'불안할 땐 나를 봐! 넌 잘하고 있어. '+(note?note+'부터':'한 문제만')+' 같이 해보자!',lonely:'외로웠구나! 내가 꼭 붙어 있을게. 같이 하자!'},
    smart:{proud:'좋아. 이 상태를 기억해둬.'+(studied?' 오늘 '+dur(studied)+'.':''),good:'좋은 컨디션. 어려운 과목부터 하는 게 효율적이야.',tired:'피로 상태. 10분 쉬고 복습 위주로 전환하자.',anxious:'불안은 범위가 클 때 생겨. '+(note?note:'가장 작은 단위 하나')+'부터 시작해.',lonely:'혼자 공부할 땐 리듬이 중요해. 25분 타이머로 같이 시작하자.'}
  })[m];
  return [line,r[1]];
};

// ── 오답 다시 보기 ──
const baseReviewWrong=reviewWrong;
reviewWrong=function(id,ok){
  baseReviewWrong(id,ok);if(isCoach())return;
  const w=wrongList().find(x=>x.id===id);if(!w)return;
  const t='“'+esc(w.text)+'”',left=wrongDue().length,next=REVIEW_DAYS[w.step]+'일 뒤('+w.due.slice(5).replace('-','/')+')';
  const main=pickBy({
    warm:ok?(w.done?'세 번이나 다시 봤구나. 정말 애썼어. '+t+'는 다 익힌 문제로 옮겨둘게.':'잘했어. '+next+'에 다시 보자.'):'헷갈려도 괜찮아. 내일 다시 천천히 보자.',
    kind:ok?(w.done?'우와, 다 익혔다! '+t+' 완전 정복!':'좋아, 하나 넘겼어! '+next+'에 또 만나!'):'괜찮아! 내일 다시 보면 꼭 알게 될 거야!',
    smart:ok?(w.done?t+' 3회 복습 완료. 다 익힌 문제로 이동.':'정답. 다음 복습 '+next+'.'):'오답. 복습 단계 초기화, 내일 다시.'
  });
  setBubble(main+(P()==='smart'?(left?' 남은 오답 '+left+'개.':' 오늘 복습 완료.'):(left?' 오늘 남은 오답은 '+left+'개야.':' 오늘 볼 오답은 다 봤어!')));
};

// ── 사흘째 지치거나 불안할 때 카드 ──
const baseRestCard=restCard;
restCard=function(){
  const html=baseRestCard();if(!html||isCoach())return html;
  const n=heavyStreak();
  const line=pickBy({warm:n+'일째 지치거나 불안하다고 했어. 많이 힘들었지. 오늘은 목표 내려놓고 쉬어도 돼.',kind:n+'일째 힘들었구나! 오늘은 목표를 조금 줄여도 괜찮아. 그래도 넌 잘하고 있어!',smart:n+'일 연속 피로·불안. 목표를 낮추는 게 장기적으로 효율적이야.'});
  return html.replace(/<p class="bubble">[\s\S]*?<\/p>/,'<p class="bubble">'+line+'</p>');
};

// ── 친구 응원 도착 ──
const baseShowCheersV=showCheers;
showCheers=function(){
  const was=modal.open;baseShowCheersV();if(isCoach()||was||!modal.open||$('sheet').querySelector('h2')?.textContent!=='💌 응원이 왔어')return;
  const b=$('sheet').querySelector('.bubble');if(!b)return;
  b.textContent=b.textContent.replace(' 응원을 남겼어! 내가 잘 받아왔어.',pickBy({warm:' 응원을 남겼어. 너를 생각해주는 사람이 이렇게 있어.',kind:' 응원을 보냈어! 우와, 너무 좋다!',smart:' 응원 도착. 확인해봐.'}));
};

// ── 앱을 닫아도 오는 알림 문구 ──
const VOICE_PUSH={
  warm:{back:'다녀왔어? 수고했어. 천천히 들어와, 기다릴게.',breakEnd:'푹 쉬었어? 준비되면 천천히 돌아와.',vitaminLater:'아까 미뤄둔 비타민, 이제 챙겨볼까?',plan:'천천히 다녀와.',meal:'맛있게, 천천히 먹고 와.',focus:n=>n+'분 동안 정말 애썼어. 잠깐 쉬자.',vitamin:'오늘 비타민 챙겼어? 몸도 잘 챙기자.',weekly:'이번 주도 정말 애썼어. 같이 천천히 돌아보자.',morningFb:'좋은 아침. 오늘도 네 속도대로 가자.',bedFb:'곧 잘 시간이야. 오늘도 애썼어. 푹 자.'},
  kind:{back:'어서 와! 기다리고 있었어!',breakEnd:'잘 쉬었지? 이제 같이 한 문제 해보자!',vitaminLater:'비타민 먹을 시간이야! 잊지 마!',plan:'잘 다녀와!',meal:'맛있게 먹고 와!',focus:n=>n+'분 집중 성공! 기지개 켜자!',vitamin:'비타민 먹을 시간! 눌러서 체크해줘!',weekly:'한 주 수고했어! 같이 돌아보자!',morningFb:'좋은 아침! 오늘도 같이 힘내자!',bedFb:'곧 잘 시간! 오늘도 수고했어, 꿀잠 자!'},
  smart:{back:'복귀 시간. 이어서 시작하자.',breakEnd:'휴식 10분 종료. 공부 재개할 시간이야.',vitaminLater:'미뤄둔 비타민 복용 시간.',plan:'준비해.',meal:'식사 후 바로 풀 문제 하나 정해둬.',focus:n=>n+'분 집중 완료. 휴식 후 다음 판.',vitamin:'비타민 복용 시간. 눌러서 체크.',weekly:'주간 리뷰 시간. 이번 주 기록 확인하자.',morningFb:'아침. 첫 25분 시작하자.',bedFb:'곧 취침 시간. 휴대폰 내려놓자.'}
};
const vp=()=>VOICE_PUSH[P()];
const basePushShotsV=pushShots;
pushShots=function(){
  const list=basePushShotsV();if(isCoach())return list;
  const v=vp(),c=s.comeback;
  return list.map(x=>{
    if(x.tag==='comeback')return {...x,body:c?.afterBreak?v.breakEnd:v.back};
    if(x.tag==='vitamin-later')return {...x,body:v.vitaminLater};
    if(x.tag==='plan')return {...x,body:x.body.replace(/일정 5분 전이야\. .*$/,'일정 5분 전이야. '+(x.body.includes(' 식사 ')?v.meal:v.plan))};
    if(x.tag==='focus'){const n=parseInt(x.body,10);return {...x,body:v.focus(n)}}
    return x;
  });
};
const basePushVitamin=pushVitamin;
pushVitamin=function(){const r=basePushVitamin();if(r&&!isCoach())r.body=vp().vitamin;return r};
const basePushWeekly=pushWeekly;
pushWeekly=function(){const r=basePushWeekly();if(r&&!isCoach())r.body=vp().weekly;return r};
const baseMorningBody=morningBody;
morningBody=function(date){
  if(isCoach())return baseMorningBody(date);
  const wrong=(s.wrong||[]).filter(w=>!w.done&&w.due<=date).length;
  let exam='';
  if(typeof nextExam==='function'){const e=nextExam();if(e){const n=daysUntil(e.date)-daysUntil(date);
    if(n>0)exam=(e.name||'시험')+' D-'+n+'. ';
    else if(n===0)return pickBy({warm:'좋은 아침. 오늘 '+(e.name||'시험')+'이야. 지금까지 정말 애썼어. 편안하게 다녀와.',kind:'좋은 아침! 오늘 '+(e.name||'시험')+' 날! 넌 할 수 있어, 잘 다녀와!',smart:'오늘 '+(e.name||'시험')+'. 컨디션 관리하고, 아는 문제부터 풀어.'})}}
  return pickBy({
    warm:'좋은 아침. '+exam+'오늘도 네 속도대로 가자.'+(wrong?' 다시 볼 오답 '+wrong+'개는 천천히 하자.':''),
    kind:'좋은 아침! '+exam+'오늘도 같이 힘내자!'+(s.goal?' 목표는 '+dur(s.goal)+'!':''),
    smart:exam+(s.goal?'오늘 목표 '+dur(s.goal)+'. ':'')+(wrong?'복습 오답 '+wrong+'개. ':'')+'첫 25분 시작하자.'
  });
};
const baseBedBody=bedBody;
bedBody=function(){
  if(isCoach())return baseBedBody();
  const [a,b]=bounds(1),studied=Math.round(s.logs.filter(x=>x.type==='공부').reduce((n,x)=>n+Math.max(0,Math.min(x.end,b)-Math.max(x.start,a)),0)/60000),left=bedBefore()>=60?'1시간':'30분';
  return pickBy({
    warm:(studied?'오늘 '+dur(studied)+' 애썼어. ':'오늘도 수고 많았어. ')+left+' 뒤면 잘 시간이야. 푹 쉬자.',
    kind:(studied?'오늘 '+dur(studied)+'이나 했어! ':'오늘도 수고했어! ')+left+' 뒤면 잘 시간! 꿀잠 자자!',
    smart:(studied?'오늘 공부 '+dur(studied)+'. ':'')+left+' 뒤 취침. 내일 이어볼 곳 표시해둬.'
  });
};
const basePushDailies=pushDailies;
pushDailies=function(){
  const list=basePushDailies();if(isCoach())return list;
  return list.map(d=>({...d,fallback:d.tag==='morning'?vp().morningFb:d.tag==='bedtime'?vp().bedFb:d.fallback}));
};
render();
