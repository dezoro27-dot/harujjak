// 기분 체크. s.moods['YYYY-MM-DD']={m,at} (그날 마지막으로 고른 기분). 판단하지 않고, 지금 할 수 있는 것 하나만 제안한다.
const MOODS={proud:['🥰','뿌듯해'],good:['🙂','괜찮아'],tired:['😮‍💨','지쳤어'],anxious:['😟','불안해'],lonely:['🥺','외로워']};
const MOOD_KEYS=Object.keys(MOODS);
const moodOf=d=>(s.moods||{})[d]?.m||'';
function setMood(m){(s.moods||(s.moods={}))[day()]={m,at:Date.now()};save()}
function moodButtons(fn,cur){return '<div class="moods">'+MOOD_KEYS.map(k=>'<button type="button" class="mood'+(k===cur?' active':'')+'" onclick="'+fn+'(\''+k+'\')"><span>'+MOODS[k][0]+'</span>'+MOODS[k][1]+'</button>').join('')+'</div>'}
function moodReply(m){
  const studied=minutes('공부'),rest=minutes('휴식');
  return {
    proud:['뿌듯하다니 나도 꼬리가 절로 흔들려. '+(studied?'오늘 '+dur(studied)+' 한 거 내가 기억해둘게.':'그 마음 오늘 일기에도 남겨두자.'),studied?null:['공부 시작','공부']],
    good:['좋아. 그 마음 그대로 '+(s.note?'“'+esc(s.note)+'”부터':'한 문제')+' 같이 볼까?',['같이 공부 시작','공부']],
    tired:['지쳤구나. 말해줘서 고마워. '+(studied?'오늘 '+dur(studied)+' 한 것도 충분히 애쓴 거야. ':'')+'물 한 모금 마시고 10분만 같이 쉬자.',['10분 쉬기','휴식']],
    anxious:['불안할 땐 큰 그림 말고 지금 한 문제만 보자. '+(s.note?'“'+esc(s.note)+'” 펴볼까?':'제일 마음에 걸리는 거 하나만 골라봐.'),['한 문제 시작','공부']],
    lonely:['혼자라고 느껴졌구나. 나 여기 옆에 있어. '+(rest||studied?'오늘도 같이 '+dur(studied+rest)+' 보냈잖아. ':'')+'같이 책 펴둘까, 그냥 조금 앉아 있을까?',['같이 공부 시작','공부']]
  }[m];
}
function pickMood(m){
  setMood(m);render();
  const [line,act]=moodReply(m),pose=m==='tired'?'rest':m==='lonely'||m==='proud'?'back':'study';
  pop(MOODS[m][0]+' '+MOODS[m][1],'<img class="welcome" src="'+pose+'.webp" alt="'+POSE_ALT[pose]+'"><p class="bubble">'+line+'</p><div class="buttons">'+(act?'<button class="primary" id="moodGo">'+act[0]+'</button>':'')+'<button onclick="modal.close()">'+(m==='lonely'?'조금 더 앉아 있을래':'고마워')+'</button></div><small>오늘 기분은 한 주 돌아보기에 같이 모아둘게. 언제든 다시 바꿀 수 있어.</small>');
  if(act)$('moodGo').onclick=()=>{if(s.running?.type===act[1]&&m!=='tired'){modal.close();return}start(act[1],act[1]==='공부'&&m==='anxious'&&s.note?'한 문제부터':'');if(m==='tired'){s.comeback={type:'휴식',due:Date.now()+10*MINUTE,asked:false,afterBreak:true};save();render()}};
}
function moodSheet(){pop('지금 기분 어때?','<p class="bubble">맞는 걸 하나 골라줘. 정답은 없어.</p>'+moodButtons('pickMood',moodOf(day())))}
// 지치거나 불안한 날이 사흘 이어지면 먼저 쉬어가기를 제안한다(하루 한 번, 닫으면 그날은 다시 안 띄움).
function heavyStreak(){let n=0;for(let i=0;i<7;i++){const m=moodOf(addDays(day(),-i));if(m==='tired'||m==='anxious')n++;else if(i===0&&!m)continue;else break}return n}
function restCard(){
  const n=heavyStreak();
  if(n<3||ui.restCardDay===day())return '';
  const c=config(),studied=minutes('공부');
  return '<section class="card restCard"><div class="momo"><img src="rest.webp" alt="'+POSE_ALT.rest+'"><div><p class="bubble">'+n+'일째 지치거나 불안하다고 했어. 오늘은 목표를 조금 내려놔도 괜찮아. 잘 쉬는 것도 공부야.</p><div class="buttons"><button class="primary" onclick="lightDay()">오늘 목표 절반으로</button><button onclick="restDay()">오늘은 쉬어갈래</button><button class="text" onclick="ui.restCardDay=day();saveUi();render()">괜찮아, 해볼래</button></div></div></div><small>지금 목표 '+dur(c.goal)+' · 오늘 공부 '+dur(studied)+'</small></section>';
}
function lightDay(){const c=config(),m=minutes('공부');c.goal=Math.max(m,Math.round(c.goal/2/10)*10||30);c.adjusted=c.goal!==c.original;if(c.agenda)refreshAgenda();ui.restCardDay=day();saveUi();save();render();
  pop('오늘은 가볍게','<p class="bubble">오늘 목표를 '+dur(c.goal)+'으로 줄였어. 채우면 그걸로 충분해.</p><div class="buttons"><button class="primary" onclick="modal.close()">좋아</button></div>')}
function restDay(){const c=config(),m=minutes('공부');c.goal=m;c.adjusted=c.goal!==c.original;if(c.agenda)refreshAgenda();ui.restCardDay=day();saveUi();save();render();
  pop('오늘은 쉬어가는 날','<img class="welcome" src="rest.webp" alt="'+POSE_ALT.rest+'"><p class="bubble">'+(m?'오늘 '+dur(m)+'까지 한 걸로 마무리하자. ':'')+'푹 쉬고, 내일 아침에 다시 옆자리 비워둘게.</p><div class="buttons"><button class="primary" onclick="start(\'휴식\')">휴식 시작</button><button onclick="modal.close()">닫기</button></div>')}
// 기존 화면에 덧붙이기
const baseTalk=talk;
talk=function(){baseTalk();$('sheet').querySelector('.bubble').insertAdjacentHTML('afterend','<p class="talkLabel">오늘 기분</p>'+moodButtons('pickMood',moodOf(day())))};
const TALK_MOOD=['lonely','anxious','anxious','tired'];
const baseReply=reply;
reply=function(i){if(TALK_MOOD[i])setMood(TALK_MOOD[i]);baseReply(i)};
let diaryMood='';
const baseDiary=diary;
diary=function(){diaryMood=moodOf(day());baseDiary();$('sheet').querySelector('.bubble').insertAdjacentHTML('afterend','<p class="talkLabel">오늘 기분</p>'+moodButtons('diaryPick',diaryMood))};
function diaryPick(m){diaryMood=m;setMood(m);document.querySelectorAll('#sheet .mood').forEach(b=>b.classList.toggle('active',b.getAttribute('onclick').includes("'"+m+"'")))}
const baseStamp=stamp;
stamp=function(t){baseStamp(t);if(diaryMood&&s.cards[day()]){s.cards[day()].mood=diaryMood;save();render()}};
const baseRender6=render;
render=function(){
  baseRender6();
  if(tab==='home'){
    const hero=document.querySelector('.hero>div');const m=moodOf(day());
    if(hero)hero.querySelector('button')?.insertAdjacentHTML('afterend',' <button class="moodChip" onclick="moodSheet()">'+(m?MOODS[m][0]+' '+MOODS[m][1]:'오늘 기분')+'</button>');
    const rc=restCard();if(rc)document.querySelector('.hero')?.insertAdjacentHTML('afterend',rc);
  }
  if(tab==='album')document.querySelectorAll('.albumGrid .album').forEach(card=>{const d=card.querySelector('small')?.textContent;const m=s.cards[d]?.mood||moodOf(d);if(m)card.querySelector('h2')?.insertAdjacentHTML('afterend','<small class="cardMood">'+MOODS[m][0]+' '+MOODS[m][1]+'</small>')});
};
render();
