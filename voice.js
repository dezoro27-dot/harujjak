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
  if(!s.running&&typeof nextExam==='function'){const e=nextExam(),nm=esc(e?.name||'시험');
    if(e&&e.left===0)return pickBy({warm:'오늘은 '+nm+' 날이야. 지금까지 정말 애썼어. 편안하게 다녀와.',kind:'오늘 '+nm+' 날! 넌 할 수 있어, 잘 다녀와!',smart:'오늘 '+nm+'. 컨디션 관리하고 아는 문제부터 풀어.'});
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
    else if(n===0)return pickBy({warm:'좋은 아침. 오늘은 '+(e.name||'시험')+' 날이야. 지금까지 정말 애썼어. 편안하게 다녀와.',kind:'좋은 아침! 오늘 '+(e.name||'시험')+' 날! 넌 할 수 있어, 잘 다녀와!',smart:'오늘 '+(e.name||'시험')+'. 컨디션 관리하고, 아는 문제부터 풀어.'})}}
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
// ── 한 주 돌아보기 ──
const baseWeekLine=weekLine;
weekLine=function(st,prev){
  if(isCoach())return baseWeekLine(st,prev);
  const L=st.mon===mondayOf(day())?'이번 주':st.mon===addDays(mondayOf(day()),-7)?'지난주':'이 주',p=P(),parts=[];
  const PL=L==='이번 주'?'지난주':'그 전 주';
  if(!st.study&&!st.returns)return {warm:L+'는 기록이 거의 없었어. 괜찮아, 쉬어간 주도 필요해. 다음 주는 천천히 시작하자.',kind:L+'는 기록이 거의 없었네! 괜찮아, 다음 주 첫날 같이 시작하자!',smart:L+' 기록 거의 없음. 다음 주는 하루 25분부터 다시 시작해.'}[p];
  const best=st.days.reduce((a,b)=>b.m>a.m?b:a),d=prev&&prev.study?st.study-prev.study:0;
  if(p==='warm'){parts.push(L+' '+st.studyDays+'일 동안 '+dur(st.study)+' 애썼어.');if(best.m)parts.push(best.w+'요일엔 '+dur(best.m)+'이나 했더라. 정말 대단했어.');if(st.returns)parts.push('멈췄다가 다시 돌아온 게 '+st.returns+'번이야. 그 마음이 제일 소중해.');else if(st.rest>=30)parts.push('쉬는 시간도 '+dur(st.rest)+' 잘 챙겼어.');if(Math.abs(d)>=10)parts.push(PL+'보다 '+dur(Math.abs(d))+(d>0?' 더 했어. 정말 애썼다.':' 적었지만 괜찮아. 그런 주도 있어.'))}
  else if(p==='kind'){parts.push(L+' '+st.studyDays+'일 동안 '+dur(st.study)+'이나 했어! 대단해!');if(best.m)parts.push(best.w+'요일엔 '+dur(best.m)+'! 최고 기록이야!');if(st.returns)parts.push('다시 돌아온 게 '+st.returns+'번! 진짜 멋져!');else if(st.rest>=30)parts.push('쉬는 시간도 '+dur(st.rest)+' 잘 챙겼어!');if(Math.abs(d)>=10)parts.push(PL+'보다 '+dur(Math.abs(d))+(d>0?' 더 했어! 쑥쑥 크고 있어!':' 적었지만 괜찮아! 다음 주에 또 해보자!'))}
  else{parts.push(L+' 공부 '+st.studyDays+'일, 총 '+dur(st.study)+'.');if(st.studyDays)parts.push('공부한 날 평균 '+dur(Math.round(st.study/st.studyDays))+'.');if(best.m)parts.push('최다 '+best.w+'요일 '+dur(best.m)+'.');if(st.returns)parts.push('복귀 '+st.returns+'회.');if(Math.abs(d)>=10)parts.push(PL+' 대비 '+(d>0?'+':'-')+dur(Math.abs(d))+'.')}
  return parts.join(' ');
};
const baseWeekView=weekView;
weekView=function(){
  const html=baseWeekView();if(isCoach())return html;
  return html.replace('” 좋아. 다음 주에 내가 기억해둘게.',pickBy({warm:'” 좋은 다짐이야. 무리하지 말고, 내가 옆에서 기억해둘게.',kind:'” 너무 좋다! 다음 주에 내가 꼭 기억해둘게!',smart:'” 확정. 다음 주에 체크할게.'}));
};

// ── 시험 D-day 창 ──
const baseExamSummary=examSummary;
examSummary=function(e){
  const html=baseExamSummary(e);if(isCoach()||!e||e.left>0)return html;
  const nm=esc(e.name||'시험');
  const line=e.left<0?pickBy({warm:nm+' 끝난 지 '+(-e.left)+'일 됐어. 정말 정말 고생 많았어. 푹 쉬어도 돼. 다음 시험이 있으면 날짜를 넣어줘.',kind:nm+' 끝난 지 '+(-e.left)+'일! 끝까지 해낸 너 진짜 최고야! 다음 시험이 있으면 날짜를 넣어줘!',smart:nm+' 종료 후 '+(-e.left)+'일. 다음 시험이 있으면 날짜를 입력해.'})
    :pickBy({warm:'오늘은 '+nm+' 날이야. 지금까지 정말 애썼어. 편안한 마음으로 다녀와.',kind:'오늘 '+nm+' 날! 넌 할 수 있어, 잘 다녀와!',smart:'오늘 '+nm+'. 아는 문제부터 풀고 시간 배분 지켜.'});
  return '<p class="bubble">'+line+'</p>';
};

// ── 꾸미기 ──
const baseSaveDress=saveDress;
saveDress=async function(){
  await baseSaveDress();if(isCoach())return;
  const it=headItem(dress().head);
  setBubble(it?pickBy({warm:it.name+' 잘 어울려? 고마워, 마음이 포근해졌어.',kind:'와, '+it.name+' 너무 예쁘다! 고마워!',smart:it.name+' 착용 완료.'}):pickBy({warm:'편한 모습 그대로도 좋아. 고마워.',kind:'맨머리도 귀엽지? 헤헤, 고마워!',smart:'장식 해제.'}));
};
const baseCelebrateUnlock=celebrateUnlock;
celebrateUnlock=function(){
  const was=modal.open;baseCelebrateUnlock();if(isCoach()||was||!modal.open||$('sheet').querySelector('h2')?.textContent!=='새 장식이 생겼어!')return;
  const txt=$('sheet').querySelector('.bubble')?.textContent||'',it=HEAD_ITEMS.find(x=>x.id&&txt.includes(x.emoji+' '+x.name));if(!it)return;
  const what=needText(it).split(' · ')[0];
  setBubble(pickBy({warm:what+' 채웠구나. 정말 애썼어. 선물로 '+it.emoji+' '+it.name+' 받았어. 써볼래?',kind:'우와, '+what+' 달성! 선물로 '+it.emoji+' '+it.name+' 받았어! 써볼까?',smart:what+' 달성. 보상: '+it.emoji+' '+it.name+'. 착용할래?'}));
};

// ── 친구 응원 안내 ──
const baseCheerStartForm=cheerStartForm;
cheerStartForm=function(){
  baseCheerStartForm();if(isCoach())return;
  setBubble(pickBy({warm:'응원 링크를 만들어서 너를 아끼는 사람들에게 보내줘. 남겨준 마음은 내가 소중히 전해줄게. 응원은 너만 볼 수 있어.',kind:'응원 링크 만들어서 친구랑 가족한테 보내보자! 응원이 오면 내가 신나게 전해줄게! 응원은 너만 볼 수 있어.',smart:'링크를 만들어 공유하면 받은 응원을 여기서 확인할 수 있어. 읽기는 너만 가능해.'}));
};
const baseCheerShare=cheerShare;
cheerShare=function(first){
  baseCheerShare(first);if(isCoach())return;
  setBubble(pickBy({warm:(first?'이 링크를 응원해줄 사람에게 보내줘. ':'')+'링크를 연 사람은 응원을 남기기만 하고, 받은 응원은 너만 볼 수 있어. 따뜻한 말이 오면 바로 전해줄게.',kind:(first?'이 링크를 응원해줄 사람한테 보내줘! ':'')+'링크를 연 사람은 응원만 남길 수 있고, 받은 응원은 너만 볼 수 있어! 오면 바로 알려줄게!',smart:(first?'아래 링크를 공유해. ':'')+'수신자는 쓰기만 가능, 읽기는 너만 가능해.'}));
};
const baseCheerView=cheerView;
cheerView=function(){
  const html=baseCheerView();if(isCoach())return html;
  const n=cheerMsgs().length,p=P();
  const line=!cheerOn()?(n?{warm:'응원 링크는 닫혀 있어. 받은 마음들은 여기 그대로 있어.',kind:'링크는 닫혀 있지만 받은 응원은 여기 다 있어!',smart:'링크 닫힘. 받은 응원 '+n+'개 보관 중.'}[p]:{warm:'응원 링크를 만들어서 보내면, 친구가 남긴 마음을 내가 전해줄게.',kind:'응원 링크 만들어서 보내보자! 응원 오면 내가 전해줄게!',smart:'링크를 만들어 공유하면 응원이 여기 쌓여.'}[p])
    :s.cheer.gone?{warm:'응원 링크가 오래 쓰이지 않아서 닫혔어. 괜찮으면 새 링크를 만들어줘.',kind:'링크가 오래돼서 닫혔어! 새 링크 만들어볼까?',smart:'링크 만료. 새로 만들어.'}[p]
    :n?{warm:'지금까지 응원 '+n+'개 받았어. 힘들 때 하나씩 꺼내 봐. 다 너를 위한 말이야.',kind:'응원을 '+n+'개나 받았어! 너 정말 사랑받고 있어!',smart:'받은 응원 '+n+'개. 동기 떨어질 때 다시 읽어.'}[p]
    :{warm:'아직 온 응원이 없어. 괜찮아, 한 명에게만 먼저 보내볼까?',kind:'아직 응원이 없네! 한 명한테 먼저 보내볼까?',smart:'응원 0개. 한 명에게 먼저 링크를 보내.'}[p];
  return html.replace(/(<section class="card momo">[\s\S]*?<p class="bubble">)[\s\S]*?(<\/p>)/,'$1'+line+'$2');
};

// ── 시간 분석 · 모모의 한마디 / 습관 시도 ──
const baseInsight=insight;
insight=function(n){
  if(isCoach())return baseInsight(n);
  const [t,m]=types.map(x=>[x,minutes(x,n,true)]).sort((a,b)=>b[1]-a[1])[0];
  if(!m)return pickBy({warm:'아쉽다고 표시한 시간이 아직 없어. 꼭 필요했던 쉼은 편하게 기록해줘.',kind:'아쉬운 시간이 아직 없어! 잘하고 있어!',smart:'아쉬움 표시 기록 없음. 줄이고 싶은 활동을 표시하면 분석해줄게.'});
  const tip={'폰 사용':'폰 들기 전에 끝낼 시각부터 정해.','식사':'식사 뒤 첫 공부를 한 문제로 고정해.','이동':'이동 중엔 오답 1개만 복습해.'}[t]||'이 활동 뒤 복귀 시각을 미리 정해.';
  return pickBy({warm:'줄이고 싶다고 고른 시간 중 '+iGa(t)+' '+dur(m)+'으로 제일 길었어. 자책하진 말고, 다음엔 조금만 일찍 돌아와 보자.',kind:'줄이고 싶은 시간 중 '+iGa(t)+' '+dur(m)+'으로 제일 길었네! 괜찮아, 다음엔 같이 조금씩 줄여보자!',smart:t+' '+dur(m)+', 줄이고 싶은 시간 1위. '+tip});
};
const basePickHabit=pickHabit;
pickHabit=function(i){
  basePickHabit(i);if(isCoach())return;
  setBubble(pickBy({
    warm:['시작이 부담됐구나. 그럴 수 있어. 밥 먹기 전에 돌아와서 풀 오답 하나만 골라둬 볼까?','쉬고 싶은 마음도 소중해. 돌아와서 펼 문제만 미리 골라두면 마음이 조금 가벼울 거야.','괜찮아, 천천히 알아가자. 오답 하나만 미리 골라둬 볼까?'],
    kind:['시작이 부담됐구나! 그럼 밥 먹기 전에 풀 문제 하나만 골라두자! 금방 할 수 있어!','쉬고 싶을 수 있지! 돌아와서 펼 문제만 미리 골라두면 훨씬 쉬울 거야!','괜찮아! 오답 하나 미리 골라두는 것부터 같이 해보자!'],
    smart:['시작 비용 문제야. 식사 전에 복귀 후 풀 문제를 미리 정해.','휴식 욕구는 정상. 복귀 직후 할 일을 미리 정하면 지연이 줄어.','원인 불명이면 실험해봐. 식사 전 오답 1개 선정, 7일 비교.']
  })[i]);
};

// ── 과목별 공부시간 ──
const baseSubjectCard=subjectCard;
subjectCard=function(){
  const html=baseSubjectCard();if(isCoach())return html;
  const label=['오늘','최근 7일','최근 30일'][[1,7,30].indexOf(period)],rows=subjectMinutes(period),total=rows.reduce((n,x)=>n+x[1],0),named=rows.filter(x=>x[0]),missing=subjectList().filter(x=>!rows.some(r=>r[0]===x)),p=P();
  const ms=missing.slice(0,2).map(esc).join('·')+(missing.length>2?' 등':'');
  let line;
  if(!total)line={warm:label+' 공부 기록이 생기면 과목별로 모아줄게. 천천히 해도 돼.',kind:label+' 기록이 생기면 과목별로 예쁘게 모아줄게!',smart:label+' 기록 없음. 과목을 고르고 공부하면 비중을 계산해줄게.'}[p];
  else if(!named.length)line={warm:'과목을 고르고 공부하면 나눠서 보여줄게. 타이머 아래 ‘📚 과목’을 눌러봐.',kind:'과목 고르고 공부하면 나눠서 보여줄게! 타이머 아래 ‘📚 과목’을 눌러봐!',smart:'과목 미지정. 타이머 아래 ‘📚 과목’에서 지정해.'}[p];
  else{const top=esc(named[0][0]),m=named[0][1];line={warm:label+' '+top+' 공부를 제일 많이 했네('+dur(m)+'). 애썼어.'+(missing.length?' '+ms+(missing.length>2?'은':eunNeun(missing.slice(0,2).at(-1)))+' 쉬엄쉬엄 한 문제만 봐도 좋아.':''),kind:label+' '+top+' 공부를 제일 많이 했어('+dur(m)+')! 멋져!'+(missing.length?' '+ms+'도 한 문제만 같이 해볼까?':''),smart:label+' 최다 '+top+' '+dur(m)+' ('+Math.round(m/total*100)+'%).'+(missing.length?' 기록 없는 과목: '+ms+'. 우선 배정해.':'')}[p]}
  return html.replace(/<p class="bubble">[\s\S]*?<\/p>(<\/section>)$/,'<p class="bubble">'+line+'</p>$1');
};

// ── 오답 메모장 첫마디 ──
const baseWrongView=wrongView;
wrongView=function(){
  const html=baseWrongView();if(isCoach())return html;
  const all=wrongList(),pick=x=>!wrongFilter||x.subject===wrongFilter,due=wrongDue().filter(pick).length,later=all.filter(x=>!x.done&&x.due>day()&&pick(x)).sort((a,b)=>a.due<b.due?-1:1),next=later[0]?later[0].due.slice(5).replace('-','/'):'',p=P();
  const line=!all.length?{warm:'틀린 문제를 적어두면 내일, 3일 뒤, 7일 뒤에 내가 살며시 꺼내줄게.',kind:'틀린 문제 적어두면 1·3·7일 뒤에 내가 꺼내줄게! 같이 정복하자!',smart:'오답은 1·3·7일 간격으로 복습하면 오래 남아. 적어둬.'}[p]
    :due?{warm:'다시 볼 오답이 '+due+'개야. 천천히 하나씩만 보자.',kind:'오늘 다시 볼 오답 '+due+'개! 하나씩 같이 해치우자!',smart:'오늘 복습 대상 '+due+'개. 답을 먼저 떠올린 뒤 확인해.'}[p]
    :{warm:'오늘 볼 오답은 다 봤어. 수고했어.'+(next?' 다음은 '+next+'에 꺼내줄게.':''),kind:'오늘 오답 다 봤어! 대단해!'+(next?' 다음은 '+next+'에 만나!':''),smart:'오늘 복습 완료.'+(next?' 다음 복습 '+next+'.':'')}[p];
  return html.replace(/(<section class="card momo">[\s\S]*?<p class="bubble">)[\s\S]*?(<\/p>)/,'$1'+line+'$2');
};

// ── 말 걸기 첫마디 · 하루 마감 · 기분 고르기 · 목표 줄이기 · 집중 시간 ──
const baseTalkV=talk;
talk=function(){baseTalkV();if(isCoach())return;setBubble(pickBy({warm:'나 여기 있어. 천천히 얘기해줘. 지금 마음은 어때?',kind:'불렀어? 헤헤, 반가워! 지금 기분 어때?',smart:'응. 무슨 일이야?'}))};
const baseDiaryV=diary;
diary=function(){baseDiaryV();if(isCoach())return;const b=$('sheet').querySelector('.bubble');if(b)b.innerHTML=b.innerHTML.replace('오늘의 너에게 어떤 도장을 줄까?',pickBy({warm:'오늘 하루도 정말 애썼어. 어떤 도장을 줄까?',kind:'오늘도 멋졌어! 어떤 도장을 줄까?',smart:'오늘 도장을 골라.'}))};
const baseMoodSheet=moodSheet;
moodSheet=function(){baseMoodSheet();if(isCoach())return;setBubble(pickBy({warm:'지금 마음에 맞는 걸 골라줘. 어떤 마음이든 괜찮아.',kind:'지금 기분 어때? 골라줘!',smart:'현재 상태를 골라.'}))};
const baseLightDay=lightDay;
lightDay=function(){baseLightDay();if(isCoach())return;const g=dur(config().goal);setBubble(pickBy({warm:'오늘 목표를 '+g+'으로 줄였어. 그것만 해도 충분히 잘한 거야.',kind:'목표를 '+g+'으로 줄였어! 가볍게 해보자!',smart:'목표 '+g+'으로 조정 완료.'}))};
const baseRestDay=restDay;
restDay=function(){baseRestDay();if(isCoach())return;const m=minutes('공부');setBubble(pickBy({warm:(m?'오늘 '+dur(m)+'까지 한 것만으로 충분해. ':'')+'푹 쉬자. 내일 아침에 다시 옆자리 비워둘게.',kind:(m?'오늘 '+dur(m)+' 한 걸로 마무리! ':'')+'푹 쉬고 내일 또 만나자!',smart:(m?'오늘 '+dur(m)+'로 종료. ':'')+'수면 확보하고 내일 재개.'}))};
const basePickFocus=pickFocus;
pickFocus=function(){basePickFocus();if(isCoach())return;setBubble(pickBy({warm:'정한 시간이 끝나면 살며시 알려줄게. 힘들면 언제든 쉬어도 돼.',kind:'시간을 정하면 끝날 때 신나게 알려줄게!',smart:'집중 시간을 정해. 끝나면 알릴게.'}))};
render();

// ── 일정 짜기 창 (planner.js의 planVoice) ──
const basePlanVoice=typeof planVoice==='function'?planVoice:null;
if(basePlanVoice)planVoice=function(kind,d={}){
  if(isCoach())return basePlanVoice(kind,d);
  const T=esc(d.type||''),at=clock(d.due||0),X=dur(d.study||0),G=dur(d.goal||0),A=dur(d.achievable||0),short=d.achievable<d.goal;
  const n=(d.blocks||[]).filter(b=>b.type==='공부'&&!b.fixed).length;
  const L={
    warm:{intro:'오늘 꼭 지켜야 할 일정이 있으면 먼저 알려줘. 그 사이에 무리 없는 공부 자리랑 쉴 틈을 같이 찾아볼게.',
      empty:'자기 전까지 남은 자리가 없네. 오늘은 여기까지만 해도 충분히 잘했어.',
      pending:'지금은 '+T+' 시간이야. 천천히 다녀와, '+at+'쯤 다시 만나자.',
      morningTitle:'오늘 하루, 어떻게 보내고 싶어?',morningIntro:'무리하지 않게 짜자. 쉬는 시간도 꼭 남겨두고.',
      planTitle:'오늘 우리 시간표',plan:'공부 '+X+' 자리를 찾았어. '+(short?'오늘은 '+A+'만 해도 정말 충분해. 남은 건 내일 하자.':'중간에 달라져도 괜찮아. 그때 같이 다시 짜면 돼.'),
      replanTitle:'일이 생겼구나',replanResultTitle:'다녀와서 이렇게 해보자',replan:'다녀오느라 고생 많겠다. '+at+'쯤 돌아오면 공부 '+X+' 자리가 있어. 오늘 목표는 '+G+'으로 편하게 잡을까?',
      conflictTitle:'시간표 같이 볼까?',conflict:'지금 일정이랑 잘 시간을 지키려면 이 활동을 넣을 자리가 빠듯해. 시간표를 고쳐도 되고, 그냥 시작해도 괜찮아.',
      reduceTitle:'오늘은 가볍게 가자'},
    kind:{intro:'오늘 꼭 지킬 일정을 알려줘! 공부할 자리랑 쉬는 시간을 예쁘게 찾아줄게!',
      empty:'자기 전까지 남은 자리가 없어! 오늘 정말 수고했어!',
      pending:'지금은 '+T+' 시간! '+at+'쯤 반갑게 다시 만나자!',
      morningTitle:'오늘 하루 같이 짜볼까?',morningIntro:'목표 시간이랑 잘 시간만 알려주면 나머지는 내가 도와줄게!',
      planTitle:'짜잔, 오늘 시간표!',plan:'공부 '+X+' 자리 찾았어! '+(short?'오늘은 '+A+' 목표로 가보자! 그것도 충분히 멋진 하루야!':'멋진 계획이야! 중간에 바뀌어도 같이 다시 짜자!'),
      replanTitle:'일정이 바뀌었구나!',replanResultTitle:'다녀와서 이렇게 하자!',replan:at+'쯤 돌아오면 공부 '+X+' 할 수 있어! 오늘 목표는 '+G+'으로 할까?',
      conflictTitle:'시간표 한번 볼까?',conflict:'지금 시간표에는 이 활동 넣을 자리가 부족해! 시간표를 고쳐볼까, 아니면 그냥 시작할까?',
      reduceTitle:'오늘 목표 다시 정하자!'},
    smart:{intro:'고정 일정부터 입력해. 남는 시간에 공부와 휴식을 배치할게.',
      empty:'취침 전 배치 가능한 시간 없음. 오늘은 종료하고 수면 확보.',
      pending:T+' 중. 복귀 예정 '+at+'.',
      morningTitle:'오늘 계획',morningIntro:'목표·취침·휴식만 넣으면 공부 최대 50분, 휴식 10분 단위로 배치해.',
      planTitle:'오늘 시간표',plan:'공부 '+X+' 배치'+(n?'('+n+'블록)':'')+'. '+(short?'목표 '+dur(d.goal||0)+' 중 오늘 가능한 건 '+A+'. 나머지는 내일로.':'목표 달성 가능. 변동 생기면 다시 계산해.'),
      replanTitle:'일정 변경',replanResultTitle:'변경 후 시간표',replan:'복귀 '+at+' 기준, 공부 '+X+' 배치 가능. 목표를 '+G+'으로 조정할까?',
      conflictTitle:'시간표 충돌',conflict:'고정 일정·취침 시간 기준으로 이 활동 넣을 자리 없음. 시간표를 수정하거나 그냥 시작해.',
      reduceTitle:'목표 조정'}
  }[P()];
  return L?.[kind]??basePlanVoice(kind,d);
};

// ── 시간 분석 '예시로 둘러보기' (demo.js의 demoVoice). 예시 숫자는 정해진 가짜 기록 그대로 ──
const baseDemoVoice=typeof demoVoice==='function'?demoVoice:null;
if(baseDemoVoice)demoVoice=function(k){
  if(isCoach())return baseDemoVoice(k);
  const L={
    warm:{today:'병원 다녀오느라 많이 지쳤을 텐데, 그래도 조정 목표의 96%나 했어. 정말 애썼다. 줄이고 싶다고 한 건 식사 뒤 영상 45분 하나뿐이야. 이번 주는 어땠는지 같이 볼까?',
      week:'월·수·금 모두 식사 뒤에 영상을 보다가 평균 40분 뒤에 돌아왔네. 그럴 수 있어. 그때 마음이 어땠어?',
      reason0:'시작이 무겁게 느껴졌구나. 그 마음 충분히 알아. 밥 먹으러 가기 전에 오답 하나만 골라두면, 돌아와서 덜 부담될 거야.',
      reason1:'쉬고 싶었던 거구나. 그 마음도 소중해. 쉬는 건 그대로 두고, 돌아와서 펼 문제만 하나 골라두자.',
      reason2:'모를 수도 있지, 괜찮아. 천천히 써보면서 같이 알아가자. 오답 하나만 미리 골라둬 볼까?',
      result:'식사 뒤 돌아오기까지 평균 40분에서 20분으로 줄었어. 작은 습관 하나가 이렇게 도와줬네. 한 주 더 해볼까?',
      again:'좋아, 한 주 더 천천히 해보자. 예시라서 실제로 저장되지는 않아. 내 기록에서는 ‘내가 바꿔본 습관’에서 시작할 수 있어.'},
    kind:{today:'병원 다녀온 날인데도 조정 목표의 96% 달성! 정말 대단해! 줄이고 싶다고 고른 건 식사 뒤 영상 45분 하나야. 이번 주도 같이 볼까?',
      week:'월·수·금 모두 식사 뒤에 영상을 보다가 평균 40분 뒤에 돌아왔어! 그때 어떤 마음이었는지 알려줄래?',
      reason0:'시작이 부담됐구나! 그럼 시작을 아주 작게 만들어보자! 밥 먹기 전에 오답 하나만 골라두면 돌아와서 바로 펼 수 있어!',
      reason1:'쉬고 싶은 마음도 당연해! 돌아와서 펼 문제만 하나 골라두면 훨씬 수월할 거야!',
      reason2:'괜찮아! 써보면서 같이 알아가면 돼! 오답 하나만 미리 골라둬 볼까?',
      result:'우와, 식사 뒤 돌아오기까지 평균 40분에서 20분으로 줄었어! 정말 잘했어! 한 주 더 해볼까?',
      again:'좋아, 한 주 더 해보자! 예시라서 실제로 저장되지는 않아. 내 기록에서는 ‘내가 바꿔본 습관’에서 시작할 수 있어!'},
    smart:{today:'조정 목표 4시간 30분 중 96% 달성. 줄이고 싶은 시간은 식사 뒤 영상 45분 1건. 이번 주에도 반복되는지 확인하자.',
      week:'월·수·금 3회, 식사 뒤 복귀까지 평균 40분. 모두 영상 시청이 끼어 있었어. 원인부터 골라.',
      reason0:'시작 비용 문제야. 식사 전에 돌아와서 풀 오답 하나를 정해두면 복귀 직후 결정할 게 없어져.',
      reason1:'휴식 욕구 문제야. 휴식은 유지하되, 복귀 후 첫 문제를 미리 정해서 망설이는 시간을 줄여.',
      reason2:'원인 불명이면 일단 한 가지 방법을 1주 적용하고 수치로 확인하자. 오답 하나 미리 골라두기부터.',
      result:'식사 뒤 복귀 평균 40분 → 20분, 20분 단축. 효과 확인됨. 1주 더 적용해서 유지되는지 보자.',
      again:'1주 연장. 예시라 저장은 안 돼. 실제 적용은 ‘내가 바꿔본 습관’에서 시작해.'}
  }[P()];
  return L?.[k]??baseDemoVoice(k);
};

// ── 안내문(삭제 확인·연결 오류·백업/복구·알림·입력 오류). 원래 문장을 화면에 그려질 때 성격 문장으로 바꾼다 ──
// [원래 문장, 따뜻한, 상냥한, 똑똑한, 글자 전체가 같을 때만 바꾸기]. 숫자·이름·사용자가 쓴 글은 그대로 둔다.
const NOTE_ROWS=[
  // 창 제목·버튼(전체가 같을 때만)
  ['이 오답을 지울까?','이 오답, 지워도 될까?','이 오답 지워줄까?','오답 삭제',1],
  ['이 응원을 지울까?','이 응원, 지워도 될까?','이 응원 지워줄까?','응원 삭제',1],
  ['응원 그만 받을까?','이제 응원은 그만 받을까?','응원 그만 받을래?','응원 받기 종료',1],
  ['링크를 바꿀까?','링크를 새로 바꿀까?','새 링크로 바꿔볼까?','링크 교체',1],
  ['지금은 못 했어','지금은 잘 안 됐어','앗, 지금은 안 됐어!','실패',1],
  ['자동 보관을 끌까?','자동 보관, 꺼도 괜찮을까?','자동 보관 끌래?','자동 보관 종료',1],
  ['복구 코드로 되살리기','복구 코드로 기록 되찾기','복구 코드로 되살리자!','복구 코드 입력',1],
  ['복구 코드를 꼭 적어둬','복구 코드, 꼭 적어두자','복구 코드를 꼭 적어줘!','복구 코드 기록 필수',1],
  ['보관 시작!','보관을 시작했어','보관 시작했어!','보관 시작됨',1],
  ['코드는 저장했어','코드는 잘 저장했어','코드 저장 완료!','코드 저장됨 · 보관 대기',1],
  ['보관했어','잘 보관했어','보관 완료!','보관 완료',1],
  ['불러오지 못했어','불러오지 못했어, 미안','앗, 불러오지 못했어!','불러오기 실패',1],
  ['백업으로 바꿀까?','백업으로 바꿔도 될까?','백업으로 바꿔볼까?','백업 적용 확인',1],
  ['기록을 옮겼어','기록을 잘 옮겼어','기록 옮기기 완료!','기록 복원 완료',1],
  ['알림을 켤 수 없어','알림을 켤 수가 없네','앗, 알림을 켤 수 없어!','알림 사용 불가',1],
  ['알림이 꺼져 있어','알림이 꺼져 있네','앗, 알림이 꺼져 있네!','알림 권한 꺼짐',1],
  ['알림 켰어!','알림 켰어. 이제 내가 챙겨줄게','알림 켜졌어! 야호!','알림 켜짐',1],
  ['지금은 연결이 안 돼','지금은 연결이 잘 안 되네','앗, 지금 연결이 안 돼!','연결 실패',1],
  ['보냈어! 잠시 뒤 확인해봐','보냈어. 잠시 뒤에 확인해봐','보냈어! 곧 도착할 거야!','발송 완료 · 수신 확인',1],
  ['연결 실패 · 다시 눌러줘','연결이 안 됐어 · 다시 눌러줄래?','앗, 연결 실패! 다시 눌러줘!','연결 실패 · 재시도',1],
  ['복사했어!','복사했어','복사 완료!','복사됨',1],
  ['글자를 길게 눌러 복사해줘','글자를 길게 눌러서 복사해줄래?','글자를 길게 눌러서 복사해줘!','글자 길게 눌러 복사',1],
  ['시험 날짜를 골라줘.','시험 날짜도 골라줄래?','시험 날짜를 골라줘!','시험 날짜 필수.',1],
  ['비타민 시각을 골라줘.','비타민 시각도 골라줄래?','비타민 시각을 골라줘!','비타민 시각 필수.',1],
  ['문제를 적거나 사진을 붙여줘.','문제를 적거나 사진을 붙여줄래?','문제를 적거나 사진을 붙여줘!','문제 글 또는 사진 필요.',1],
  ['하루짝 기록 형식이 아니야.','하루짝 기록 형식이 아니라서 열 수가 없었어.','앗, 하루짝 기록 형식이 아니야!','하루짝 기록 형식 아님.',1],
  // 문장(글 안에 있으면 바꾸기)
  ['”를 메모장에서 지울게. 지우면 되돌릴 수 없어.','”를 메모장에서 지울게. 한 번 지우면 되돌릴 수 없으니까 천천히 생각해도 돼.','”를 메모장에서 지워줄게! 지우면 되돌릴 수 없으니 확인해줘!','” 삭제. 되돌릴 수 없음.'],
  ['”을 지울게. 지우면 되돌릴 수 없어.','”을 지울게. 한 번 지우면 되돌릴 수 없으니까 천천히 생각해도 돼.','”을 지워줄게! 지우면 되돌릴 수 없으니 확인해줘!','” 삭제. 되돌릴 수 없음.'],
  ['링크를 닫아서 새 응원은 더 오지 않아. 이미 받은 응원은 이 기기에 남겨둘게.','링크를 닫으면 새 응원은 더 오지 않아. 그래도 지금까지 받은 응원은 이 기기에 소중히 남겨둘게.','링크를 닫으면 새 응원은 안 와! 받은 응원은 이 기기에 잘 남겨둘게!','링크 닫힘 → 새 응원 수신 중단. 받은 응원은 이 기기에 유지.'],
  ['지금 링크는 더 이상 응원을 받지 않고, 새 링크를 만들게. 이미 받은 응원은 그대로 남아.','지금 링크는 쉬게 하고 새 링크를 만들게. 받은 응원은 그대로 남아 있으니 걱정 마.','지금 링크 대신 새 링크를 만들어줄게! 받은 응원은 그대로 남아!','기존 링크 수신 중단, 새 링크 생성. 받은 응원은 유지.'],
  ['지금은 서버에 연결이 안 돼. 잠시 뒤 다시 해줘.','지금은 서버랑 연결이 잘 안 되네. 조금 쉬었다가 다시 해보자.','지금은 서버 연결이 안 돼! 조금 뒤에 다시 해줘!','서버 연결 실패. 잠시 후 재시도해.'],
  ['서버에 연결이 안 돼. 잠시 뒤 다시 해줘.','서버랑 연결이 잘 안 되네. 조금 쉬었다가 다시 해보자.','앗, 서버 연결이 안 됐어! 조금 뒤에 다시 해줘!','서버 연결 실패. 잠시 후 재시도해.'],
  ['이 코드만 있으면 새 휴대폰에서도 기록을 되살릴 수 있어. 잃어버리면 나도 서버도 되찾아줄 수 없어. 다른 사람에게는 보여주지 마.','이 코드만 있으면 새 휴대폰에서도 기록을 되찾을 수 있어. 잃어버리면 나도 서버도 찾아줄 수가 없으니, 꼭 소중히 적어두고 다른 사람에게는 보여주지 마.','이 코드만 있으면 새 휴대폰에서도 기록을 되살릴 수 있어! 잃어버리면 나도 서버도 찾을 방법이 없으니 꼭 적어두고, 다른 사람에겐 비밀이야!','이 코드가 기록 복구 열쇠야. 잃어버리면 복구 불가(서버도 못 찾음). 다른 사람에게 공유 금지.'],
  ['첫 보관 끝! 앞으로 앱을 쓰면 30분에 한 번쯤 바뀐 기록을 알아서 맡겨둘게.','첫 보관 잘 끝났어. 이제 앱을 쓰는 동안 30분에 한 번쯤 바뀐 기록을 조용히 맡겨둘게.','첫 보관 완료! 이제 30분에 한 번쯤 바뀐 기록을 내가 알아서 맡겨둘게!','첫 보관 완료. 이후 앱을 쓰는 동안 약 30분 간격으로 바뀐 기록만 자동 보관.'],
  ['지금은 서버에 연결이 안 됐어. 인터넷이 되면 내가 알아서 다시 보관할게.','지금은 서버랑 연결이 안 됐어. 걱정 마, 인터넷이 되면 내가 알아서 다시 보관할게.','지금은 서버 연결이 안 됐어! 인터넷 되면 내가 알아서 다시 보관할게!','서버 연결 실패. 인터넷 연결되면 자동 재시도.'],
  ['방금 기록까지 맡겨뒀어. (','방금 기록까지 잘 맡겨뒀어. 안심해. (','방금 기록까지 맡겨뒀어, 안심해! (','최신 기록까지 보관 완료. ('],
  ['서버에 연결이 안 되거나 방금 보관해서 잠깐 기다려야 해. 조금 뒤 다시 눌러줘.','서버 연결이 안 되거나 방금 보관해서 잠깐 쉬어야 해. 조금 뒤에 다시 눌러줘.','서버 연결이 안 됐거나 방금 보관해서 조금 기다려야 해! 잠시 뒤 다시 눌러줘!','서버 연결 실패 또는 방금 보관함. 잠시 후 재시도.'],
  ['서버에 맡겨둔 기록을 지우고 자동 보관을 멈출게. 이 기기의 기록은 그대로야.','서버에 맡겨둔 기록을 지우고 자동 보관을 멈출게. 이 기기에 있는 기록은 그대로 있으니 걱정 마.','서버에 맡겨둔 기록을 지우고 자동 보관을 멈출게! 이 기기 기록은 그대로야!','서버 보관본 삭제, 자동 보관 중단. 이 기기 기록은 유지.'],
  ['코드는 영어 대문자와 숫자 16자리야. 다시 확인해줘.','코드는 영어 대문자와 숫자 16자리야. 천천히 한 번만 더 봐줄래?','코드는 영어 대문자랑 숫자 16자리야! 다시 한번 확인해줘!','형식 오류: 영어 대문자·숫자 16자리.'],
  ['이 코드로 맡겨둔 기록이 없어. 코드를 다시 확인해줘.','이 코드로 맡겨둔 기록을 못 찾았어. 코드를 천천히 다시 확인해볼까?','이 코드로 맡겨둔 기록이 없어! 코드를 다시 확인해줘!','해당 코드의 보관 기록 없음. 코드 재확인.'],
  ['코드가 맞지 않아서 열 수 없어.','코드가 맞지 않아서 열 수가 없네. 다시 한번 확인해줄래?','코드가 맞지 않아서 열 수 없어! 다시 확인해줘!','코드 불일치. 열 수 없음.'],
  ['하루짝 백업 파일(.json)이 맞는지 확인해줘.','하루짝 백업 파일(.json)이 맞는지 한 번만 봐줄래?','하루짝 백업 파일(.json)이 맞는지 확인해줘!','파일 형식 오류. 하루짝 백업(.json)인지 확인.'],
  ['. 지금 이 기기의 기록은 백업 내용으로 바뀌어.','. 바꾸면 지금 이 기기의 기록이 백업 내용으로 바뀌니까, 천천히 정해도 돼.','. 바꾸면 지금 이 기기 기록이 백업 내용으로 바뀌어! 확인해줘!','. 적용하면 지금 기기 기록은 백업 내용으로 대체됨.'],
  ['다시 만나서 반가워! 활동 기록 ','다시 만나서 정말 반가워. 활동 기록 ','우와, 다시 만나서 너무 반가워! 활동 기록 ','복원 완료. 활동 기록 '],
  ['휴대폰 설정에서 이 앱의 알림을 허용해야 보낼 수 있어. 허용한 뒤 다시 켜줘.','휴대폰 설정에서 이 앱 알림을 허용해줘야 내가 챙겨줄 수 있어. 허용하고 다시 켜줄래?','휴대폰 설정에서 이 앱 알림을 허용해줘! 그다음 다시 켜면 돼!','휴대폰 설정에서 이 앱 알림 허용 후 다시 켜.'],
  ['알림 서버에 연결하지 못했어. 인터넷을 확인하고 잠시 뒤 다시 켜줘.','알림 서버랑 연결이 안 됐어. 인터넷을 확인하고 조금 뒤에 다시 켜보자.','앗, 알림 서버에 연결이 안 됐어! 인터넷 확인하고 다시 켜줘!','알림 서버 연결 실패. 인터넷 확인 후 재시도.'],
  ['시험 알림 하나 보냈어. 앞으로 앱을 닫아도 ','시험 알림 하나 보냈어. 이제 앱을 닫아도 내가 ','시험 알림 하나 보냈어! 이제 앱을 닫아도 ','시험 알림 발송 완료. 앱을 닫아도 '],
  ['이 브라우저는 앱을 닫았을 때 알림을 지원하지 않아. 휴대폰의 크롬이나 사파리(홈 화면 앱)에서 열어줘.','이 브라우저는 앱을 닫았을 때 알림을 보낼 수가 없어. 휴대폰 크롬이나 사파리(홈 화면 앱)에서 열어줄래?','이 브라우저는 앱을 닫으면 알림이 안 돼! 휴대폰 크롬이나 사파리(홈 화면 앱)에서 열어줘!','이 브라우저는 앱을 닫은 뒤 알림 미지원. 휴대폰 크롬 또는 사파리(홈 화면 앱) 사용.'],
  ['끝난 시간과 다른 활동 기록이 겹치는지 확인해줘.','끝난 시간이나 다른 기록이랑 겹치는지 한 번만 봐줄래?','끝난 시간이랑 다른 기록이 겹치는지 확인해줘!','시간 오류: 아직 안 지난 시각이거나 다른 기록과 겹침.'],
  ['고정 일정이 겹쳐. 시작 시각이나 길이를 조정해줘.','고정 일정이 서로 겹쳐. 시작 시각이나 길이를 살짝 바꿔볼까?','고정 일정이 겹쳐! 시작 시각이나 길이를 바꿔줘!','고정 일정 겹침. 시작 시각 또는 길이 수정.'],
  ['사진을 저장하지 못했어. 휴대폰 저장공간을 확인해줘.','사진을 저장하지 못했어. 휴대폰 저장공간을 한 번 봐줄래?','앗, 사진을 저장하지 못했어! 휴대폰 저장공간을 확인해줘!','사진 저장 실패. 저장공간 확인.'],
  ['앗, 지금 AI 연결이 잠깐 끊겼어. 조금 뒤에 다시 보내줄래? 그동안은 이렇게 말할게. ','지금 AI 연결이 잠깐 끊겼어. 미안해, 조금 뒤에 다시 보내줄래? 그동안은 이렇게 말할게. ','앗, AI 연결이 잠깐 끊겼어! 조금 뒤에 다시 보내줘! 그동안은 이렇게 말할게. ','AI 연결 일시 실패. 잠시 후 다시 보내. 그동안 기본 대화로 답할게. '],
  ['오늘 AI 대화는 여기까지야(하루 60번). 내일 또 얘기하자.','오늘 AI 대화는 여기까지야(하루 60번). 오늘 많이 얘기했네, 내일 또 얘기하자.','오늘 AI 대화는 여기까지야(하루 60번)! 내일 또 신나게 얘기하자!','오늘 AI 대화 한도(60번) 도달. 내일 다시 가능.'],
  ['오늘은 AI 대화가 다 찼어. 내일 다시 얘기하자.','오늘은 AI 대화가 다 찼대. 내일 다시 천천히 얘기하자.','오늘은 AI 대화가 다 찼어! 내일 다시 얘기하자!','오늘 전체 AI 대화 한도 도달. 내일 다시 가능.'],
  [' 그때까진 기본 대화로 들을게. ',' 그때까진 기본 대화로 계속 들어줄게. ',' 그때까진 기본 대화로 들을게! ',' 그동안 기본 대화로 전환. '],
  ['AI를 켜면 정해진 말 대신 네 말에 맞춰 대답할게. 대신 이렇게 해.','AI를 켜면 정해진 말 대신 네 말에 맞춰 대답할게. 그 전에 꼭 알아줬으면 하는 게 있어.','AI를 켜면 정해진 말 대신 네 말에 맞춰 대답할 수 있어! 대신 이렇게 해!','AI를 켜면 입력에 맞춰 답을 만들어. 조건은 아래와 같아.'],
  ['AI 모모랑 얘기할래, 기본 대화로 할래? 나중에 대화창 아래에서 언제든 바꿀 수 있어.','AI 모모랑 얘기할래, 기본 대화로 할래? 편한 걸로 골라. 나중에 대화창 아래에서 언제든 바꿀 수 있어.','AI 모모랑 얘기할래, 기본 대화로 할래? 나중에 대화창 아래에서 언제든 바꿀 수 있어!','AI 대화와 기본 대화 중 선택해. 대화창 아래에서 언제든 변경 가능.'],
];
const NOTE_COL={warm:1,kind:2,smart:3};
let noteCache=null;
function noteTable(){
  const p=P(),col=NOTE_COL[p];if(!col)return null;
  if(noteCache?.p===p)return noteCache;
  const exact=new Map(),sub=new Map();
  for(const r of NOTE_ROWS)(r[4]?exact:sub).set(r[0],r[col]);
  const keys=[...sub.keys()].sort((a,b)=>b.length-a.length).map(k=>k.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'));
  return noteCache={p,exact,sub,re:new RegExp(keys.join('|'),'g')};
}
function voiceText(node){
  const t=noteTable();if(!t)return;
  const v=node.nodeValue;if(!v||v.length<3)return;
  const ex=t.exact.get(v.trim());
  const out=ex!=null?v.replace(v.trim(),ex):v.replace(t.re,m=>t.sub.get(m));
  if(out!==v)node.nodeValue=out;
}
function voiceTree(root){
  if(root.nodeType===3)return voiceText(root);
  if(root.nodeType!==1||root.closest?.('textarea,script,style,input'))return;
  const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let n;while((n=w.nextNode()))voiceText(n);
}
new MutationObserver(list=>{
  if(!noteTable())return;
  for(const m of list){
    if(m.type==='characterData')voiceText(m.target);
    else m.addedNodes.forEach(voiceTree);
  }
}).observe(document.documentElement,{childList:true,subtree:true,characterData:true});
