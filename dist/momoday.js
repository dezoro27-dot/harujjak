// 🐾 모모의 하루: 모모는 공부하는 친구의 반려견. 공부로 구운 쿠키로 모모를 돌본다(샤워·간식·장난감·산책·유치원·스파·호텔).
// 모모 상태 s.momo={clean,happy,full,at,toys:[],log:[{at,act}],hotelUntil} — 게이지(0~100)는 시간이 지나면 조금씩 줄고, 낮으면 모모가 시무룩해진다.
// 쿠키는 보상함과 같은 쿠키(교환 기록 snacks history에 '🐾 모모 …'로 남는다). 게임 화면처럼 장면·움직임을 CSS/SVG로 그린다.
const MOMO_DECAY={clean:30,happy:40,full:35}; // 하루에 줄어드는 양
const MOMO_ACTS=[
  {id:'shower',icon:'🛁',name:'샤워',cost:1,fx:{clean:50},scene:'bath',sec:4},
  {id:'snack',icon:'🦴',name:'간식',cost:1,fx:{full:40},scene:'room',sec:3.5},
  {id:'toy',icon:'🧸',name:'새 장난감',cost:2,fx:{happy:35},scene:'room',sec:4},
  {id:'walk',icon:'🦮',name:'산책',cost:2,fx:{happy:30,clean:-10,full:-10},scene:'park',sec:4.5},
  {id:'kinder',icon:'🏫',name:'강아지 유치원',cost:4,fx:{happy:50,full:-5},scene:'kinder',sec:4.5},
  {id:'spa',icon:'💆',name:'강아지 스파',cost:6,fx:{clean:100,happy:30},scene:'spa',sec:5},
  {id:'hotel',icon:'🏨',name:'강아지 호텔',cost:10,fx:{clean:100,happy:100,full:100},scene:'hotel',sec:5}
];
const MOMO_TOYS=['🎾','🧸','🦆','🥏','🪀','🧶','🦴','🐟','🎈','🪅'];
function momoState(){
  const m=s.momo||(s.momo={clean:70,happy:70,full:70,at:Date.now(),born:Date.now(),toys:[],log:[]});
  const now=Date.now(),h=(now-(m.at||now))/3600000;
  if(h>0){const dk=typeof dkState==='function'?dkState():null,bully=dk&&!dk.gone&&!(m.hotelUntil&&now<m.hotelUntil);for(const k in MOMO_DECAY){if(m.hotelUntil&&now<m.hotelUntil)continue;m[k]=Math.max(0,Math.min(100,(m[k]??70)-MOMO_DECAY[k]*h/24-(bully&&k==='happy'?15*h:0)))}m.at=now}
  return m;
}
const momoAvg=m=>Math.round((m.clean+m.happy+m.full)/3);
function momoMood(m){const a=momoAvg(m),low=Math.min(m.clean,m.happy,m.full);return low<20||a<35?'sad':a<65?'ok':'good'}
const momoAway=m=>m.hotelUntil&&Date.now()<m.hotelUntil;
function momoBalance(){return snackTotals(items(),readSnacks().history).balance}
function momoP(){return typeof persona==='function'?persona():'coach'}
function momoTalk(m){
  const p=momoP();if(momoAway(m))return ({coach:'모모는 호텔에서 푹 쉬는 중. 그동안 너는 공부에 집중!',warm:'모모는 호텔에서 편히 쉬고 있어. 너도 오늘 정말 애썼어.',kind:'모모 호텔에서 호강 중! 내일 아침에 돌아와!',smart:'모모 호텔 체류 중. 내일 오전 복귀 예정.'})[p];
  const low=[['clean','지저분'],['full','배고파'],['happy','심심']].sort((a,b)=>m[a[0]]-m[b[0]])[0];
  const mood=momoMood(m);
  if(mood==='sad')return ({
    clean:{coach:'모모 털이 꼬질꼬질해졌어… 공부해서 쿠키 모아 샤워시켜 주자.',warm:'모모가 좀 지저분해졌어. 네가 공부하는 동안 기다렸나 봐.',kind:'모모 꼬질꼬질해! 쿠키로 뽀득뽀득 씻겨 주자!',smart:'청결 '+Math.round(m.clean)+'%. 샤워(쿠키 1개) 권장.'},
    full:{coach:'모모가 배고프대. 공부 1시간이면 간식 하나 줄 수 있어.',warm:'모모가 배고픈가 봐. 밥그릇 앞에서 너만 보고 있어.',kind:'모모 꼬르륵~ 간식 주세요!',smart:'기운 '+Math.round(m.full)+'%. 간식(쿠키 1개) 필요.'},
    happy:{coach:'모모가 심심해서 시무룩해. 공부하고 산책 가자.',warm:'모모가 혼자 있어서 좀 외로웠나 봐. 같이 놀아 주자.',kind:'모모 심심해… 산책 가고 싶어!',smart:'행복 '+Math.round(m.happy)+'%. 산책·장난감으로 회복해.'}
  })[low[0]][p];
  if(mood==='good')return ({coach:'모모 컨디션 최고! 이 상태 유지하려면 오늘도 공부.',warm:'모모가 아주 행복해 보여. 네 덕분이야.',kind:'모모 꼬리가 프로펠러처럼 돌아가!',smart:'모모 상태 양호. 평균 '+momoAvg(m)+'%.'})[p];
  return ({coach:'모모는 괜찮아. 쿠키 모아서 더 잘 돌봐 주자.',warm:'모모가 네 옆에서 조용히 기다리고 있어.',kind:'모모가 꼬리 살랑살랑! 뭐 해 줄까?',smart:'모모 상태 보통. 가장 낮은 게이지부터 채워.'})[p];
}
function momoDone(a){
  const p=momoP();
  return ({
    shower:{coach:'뽀득뽀득 깨끗해졌어. 좋은 냄새 나!',warm:'따뜻한 물로 씻었더니 모모가 기분 좋아해.',kind:'뽀송뽀송 모모 완성! 향기 폴폴~',smart:'청결 회복 완료.'},
    snack:{coach:'냠냠, 기운 충전 완료!',warm:'맛있게 먹었어. 네가 준 거라 더 맛있대.',kind:'냠냠냠! 최고의 간식이야!',smart:'기운 +40.'},
    toy:{coach:'새 장난감 생겼다! 방에 놔둘게.',warm:'모모가 새 장난감을 꼭 안고 안 놔줘.',kind:'우와 새 장난감! 신난다!',smart:'장난감 추가. 행복 +35.'},
    walk:{coach:'산책 완료! 다리도 튼튼, 기분도 최고.',warm:'바람 쐬고 왔더니 모모 얼굴이 환해졌어.',kind:'산책 너무 좋아! 또 가자!',smart:'산책 완료. 행복 +30, 약간 지저분해짐.'},
    kinder:{coach:'유치원에서 친구 사귀고 왔어!',warm:'유치원에서 잘 놀았대. 친구도 생겼어.',kind:'유치원 최고! 친구 많이 사귀었어!',smart:'사회화 활동 완료. 행복 +50.'},
    spa:{coach:'스파 받고 반짝반짝해졌어!',warm:'스파에서 푹 쉬었더니 모모가 노곤노곤해.',kind:'모모 스파 받고 공주님 됐어!',smart:'청결 100%, 행복 +30.'},
    hotel:{coach:'호텔 체크인! 내일 아침까지 호강하고 올게.',warm:'모모는 호텔에서 쉬고, 너도 마음 편히 공부해.',kind:'호텔이다! 푹신한 침대 최고!',smart:'호텔 체크인. 내일 오전 9시 복귀.'}
  })[a][p];
}
function momoSince(m,acts){const xs=(m.log||[]).filter(x=>acts.includes(x.act)).map(x=>x.at);const last=xs.length?Math.max(...xs):(m.born||null);if(!last)return null;return Math.floor((+new Date(day()+'T00:00')-+new Date(day(new Date(last))+'T00:00'))/86400000)}
function momoComic(m){
  if(momoAway(m))return '';
  const need=[['happy','walk'],['clean','shower'],['full','snack']].filter(([k])=>m[k]<35).sort((a,b)=>m[a[0]]-m[b[0]])[0];if(!need)return '';
  const kind=need[1],a=MOMO_ACTS.find(x=>x.id===kind),p=momoP();
  const n=kind==='walk'?momoSince(m,['walk','kinder']):kind==='shower'?momoSince(m,['shower','spa','hotel']):momoSince(m,['snack','hotel']);
  const ago=n==null?'한참':n<=0?'오늘 하루 종일':n+'일째';
  const P={
    walk:[['창밖만 보고 있어…',ago+' 산책을 못 갔어'],['저기 다른 강아지들은…','신나게 산책 가네'],['나는 언제 가지…','시무룩…']],
    shower:[['벅벅… 가려워…',ago+' 못 씻었어'],['킁킁… 이게 무슨 냄새지?','설마… 나?'],['파리까지 놀러 왔어…','꾸질꾸질…']],
    snack:[['밥그릇이 텅…','빈 그릇만 봐'],['꼬르륵… 꼬르륵…','배에서 소리 나'],['간식 생각만 나…','힘이 없어…']]
  }[kind];
  const ask={walk:{coach:'산책 한 번이면 모모 기분이 확 살아나. 공부 2시간이면 돼.',warm:'모모가 너를 기다리고 있어. 공부하고 같이 바깥바람 쐬자.',kind:'모모랑 산책 가자! 쿠키 2개면 돼!',smart:'행복 '+Math.round(m.happy)+'%. 산책(🍪2)으로 +30.'},
    shower:{coach:'샤워 한 번이면 해결. 공부 1시간이면 쿠키 1개야.',warm:'모모도 깨끗해지고 싶대. 공부 1시간이면 씻겨 줄 수 있어.',kind:'뽀득뽀득 씻겨 주자! 쿠키 1개면 돼!',smart:'청결 '+Math.round(m.clean)+'%. 샤워(🍪1)로 +50.'},
    snack:{coach:'간식 하나면 기운 난대. 공부 1시간이면 돼.',warm:'배고픈 모모한테 간식 하나 줄까? 공부 1시간이면 돼.',kind:'모모한테 맛있는 간식 주자!',smart:'기운 '+Math.round(m.full)+'%. 간식(🍪1)으로 +40.'}}[kind][p];
  const pan=(i,cap,sub,art)=>'<div class="mcPanel"><div class="mcArt mc-'+kind+'-'+i+'">'+art+'</div><b>'+cap+'</b><small>'+sub+'</small></div>';
  const img=x=>'<img src="'+x+'.webp" alt="모모">';
  const art={
    walk:[ '<span class="mcWin"><i></i></span><span class="mcPet">'+momoPup('normal','sulk')+'</span>',
           '<span class="mcWin big"><span class="mcPass">🐕‍🦺</span><span class="mcPass d2">🐩</span></span><span class="mcPet small">'+momoPup('sad','idle')+'</span><span class="mcSweat">💦</span>',
           '<span class="mcGloom"></span><span class="mcRain sm"><b>☁️</b>'+'<i></i>'.repeat(5)+'</span><span class="mcPet">'+momoPup('sad','sulk')+'</span>'],
    shower:['<span class="mcPet">'+momoPup('normal','scratch')+'</span><span class="mcFx">벅벅</span><i class="mdDirt" style="left:40%;top:60%"></i><i class="mdDirt" style="left:56%;top:70%"></i>',
            '<span class="mcPet">'+momoPup('dizzy','idle')+'</span>'+MD_STINK+'<span class="mcQ">❓</span>',
            '<span class="mcPet">'+momoPup('sad','sulk')+'</span>'+MD_STINK+'<span class="mcFly f1">🪰</span><span class="mcFly f2">🪰</span><i class="mdDirt" style="left:40%;top:62%"></i><i class="mdDirt big" style="left:55%;top:74%"></i>'],
    snack:[ '<span class="mcBowl">🥣</span><span class="mcPet small">'+momoPup('sad','idle')+'</span><span class="mcFx sm">텅…</span>',
            '<span class="mcPet">'+momoPup('dizzy','shake')+'</span><span class="mcGrowl in">꼬르륵</span>',
            '<span class="mcPet">'+momoPup('sad','sulk')+'</span><span class="mcThink in"><i></i><i></i><b>🦴</b></span>']
  }[kind];
  return '<section class="card mcCard"><h2>📖 오늘의 모모 만화</h2><div class="mcStrip">'+P.map((x,i)=>pan(i,x[0],x[1],art[i])).join('')+'</div>'+
    '<p class="bubble">🐶 '+ask+'</p><button class="primary" onclick="momoDo(\''+a.id+'\')">'+a.icon+' '+a.name+' 해 주기 (🍪 '+a.cost+')</button></section>';
}
// ── 장면 그리기 ──
const MOMO_IMG={good:'back',ok:'rest',sad:'study'};
function momoScene(scene,m,extra='',actId=''){
  const mood=momoMood(m),img=scene==='park'||scene==='kinder'?'away':scene==='spa'||scene==='hotel'?'rest':MOMO_IMG[mood];
  const toys=scene==='room'?(m.toys||[]).slice(-6).map((t,i)=>'<span class="mdToy" style="left:'+(8+i*14)+'%;animation-delay:'+(i*.3)+'s">'+t+'</span>').join(''):'';
  const room=scene==='room';
  const dirt=room&&m.clean<35?MD_DIRTY:'';
  const cloud=room&&m.happy<35?MD_GLOOM:'';
  const hungry=room&&m.full<35?MD_HUNGRY:'';
  return '<div class="mdStage sc-'+scene+(mood==='sad'&&scene==='room'?' sad':'')+'">'+MD_BG[scene]+toys+
    '<div class="mdMomo'+(scene==='park'?' walk':scene==='room'?' roam':'')+'">'+momoPupFor(scene,m,actId)+dirt+cloud+hungry+'</div>'+extra+'</div>';
}
// 만화 효과: 꾸질꾸질(얼룩·냄새 줄·파리), 우울(비구름·빗방울·그늘 줄·눈물), 배고픔(꼬르륵·생각 풍선)
const MD_STINK='<svg class="mcStink" viewBox="0 0 60 50"><path d="M10 48 q-8-8 0-16 q8-8 0-16 q-6-6 0-12"/><path d="M30 48 q-8-8 0-16 q8-8 0-16 q-6-6 0-12"/><path d="M50 48 q-8-8 0-16 q8-8 0-16 q-6-6 0-12"/></svg>';
const MD_DIRTY='<i class="mdDirt" style="left:30%;top:50%"></i><i class="mdDirt" style="left:58%;top:60%"></i><i class="mdDirt big" style="left:44%;top:74%"></i><i class="mdDirt" style="left:22%;top:78%"></i>'+MD_STINK+'<span class="mcFly f1">🪰</span><span class="mcFly f2">🪰</span><span class="mcTag dirty">꾸질꾸질…</span>';
const MD_GLOOM='<span class="mcGloom"></span><span class="mcRain"><b>☁️</b>'+'<i></i>'.repeat(6)+'</span><span class="mcTear">💧</span><span class="mcTag sad">시무룩…</span>';
const MD_HUNGRY='<span class="mcThink"><i></i><i></i><b>🍖</b></span><span class="mcGrowl">꼬르륵…</span>';
const MD_BG={
  room:'<div class="bgWall"></div><div class="bgWindow"><i></i></div><div class="bgFrame">🖼️</div><div class="bgFloor"></div><div class="bgRug"></div><div class="bgBowl">🥣</div><div class="bgBed"></div>',
  bath:'<div class="bgTile"></div><div class="bgTub"></div><div class="bgShower">🚿</div>',
  park:'<div class="bgSky"></div><div class="bgSun">☀️</div><div class="bgHills"></div><div class="bgTrees"><span>🌳</span><span>🌲</span><span>🌳</span><span>🌷</span><span>🌳</span><span>🌲</span><span>🌼</span><span>🌳</span></div><div class="bgGrass"></div>',
  kinder:'<div class="bgSky"></div><div class="bgSchool"><b>멍멍 유치원</b><i>🏫</i></div><div class="bgGrass"></div><div class="bgPals"><span>🐶</span><span>🐕</span><span>🐩</span></div>',
  spa:'<div class="bgSpa"></div><div class="bgCandle">🕯️</div><div class="bgPlant">🪴</div><div class="bgTowel"></div>',
  hotel:'<div class="bgNight"><i></i><i></i><i></i><i></i><i></i><b>🌙</b></div><div class="bgHotelBed"></div><div class="bgLamp">🛋️</div>'
};
function momoBar(k,icon,name,m){const v=Math.round(m[k]);return '<div class="mdGauge"><span>'+icon+'</span><div><i class="'+(v<35?'low':v<65?'mid':'')+'" style="width:'+v+'%"></i></div><b>'+v+'</b><small>'+name+'</small></div>'}
function momoView(){
  const m=momoState(),dkS=typeof dkState==='function'?dkState():null,dkNow=dkS&&!dkS.gone&&!momoAway(m)?dkS:null,bal=momoBalance(),away=momoAway(m),today=(m.log||[]).filter(x=>day(new Date(x.at))===day());
  save();
  return header('🐾 모모의 하루')+'<section class="mdGame">'+
    '<div class="mdHud"><div class="mdGauges">'+momoBar('clean','🛁','청결',m)+momoBar('happy','💛','행복',m)+momoBar('full','🍖','기운',m)+'</div><div class="mdCoins">🍪 <b>'+bal+'</b></div></div>'+
    (away?momoScene('hotel',m,'<div class="mdLabel">🏨 호텔에서 쉬는 중 · '+clock(m.hotelUntil)+' 복귀</div>'):dkNow?'<div class="mdDk"><b>👹 도깨비가 모모를 괴롭히는 중!</b>'+dkBattle(dkNow,1)+'</div>':momoScene('room',m))+
    '<p class="mdTalk">🐶 '+(dkNow?dkLine2('plea'):momoTalk(m))+'</p>'+(dkNow?(s.running?.type==='공부'?'<small class="mdHint">공부 중! 도깨비 체력이 줄고 있어.</small>':'<button class="primary mdRescue" onclick="tab=\'home\';start(\'공부\')">⚔️ 공부해서 모모 구하기</button>'):'')+
    '<div class="mdActs">'+MOMO_ACTS.map(a=>'<button class="mdAct'+(bal<a.cost||away?' off':'')+'" onclick="momoDo(\''+a.id+'\')"><span>'+a.icon+'</span><b>'+a.name+'</b><small>🍪 '+a.cost+'</small></button>').join('')+'</div>'+
    '<small class="mdHint">쿠키는 공부 1시간마다 1개 구워져. 게이지는 시간이 지나면 조금씩 줄어.'+(bal<1?' 지금은 쿠키가 없어. 공부하고 오자!':'')+'</small></section>'+momoComic(m)+
    '<section class="card"><h2>📔 오늘 모모의 하루</h2>'+(today.length?today.map(x=>{const a=MOMO_ACTS.find(y=>y.id===x.act);return a?'<div class="entry"><small>'+clock(x.at)+'</small><b>'+a.icon+' '+a.name+'</b></div>':''}).join(''):'<p class="empty">오늘은 아직 아무것도 못 했어. 공부해서 쿠키를 구우면 모모랑 놀 수 있어.</p>')+
    ((m.toys||[]).length?'<small>모모의 장난감 · '+m.toys.join(' ')+'</small>':'')+'</section>';
}
// ── 활동 하기: 쿠키 쓰고, 애니메이션 보여주고, 게이지 올리기 ──
function momoDo(id){
  const a=MOMO_ACTS.find(x=>x.id===id),m=momoState();if(!a)return;
  if(momoAway(m))return pop('🏨 모모는 호텔에 있어','<p class="bubble">'+momoTalk(m)+'</p>');
  const bal=momoBalance();
  if(bal<a.cost)return pop('🍪 쿠키가 모자라','<p class="bubble">'+({coach:a.name+'에는 쿠키 '+a.cost+'개가 필요해. 지금 '+Math.max(0,bal)+'개야. 공부 '+(a.cost-Math.max(0,bal))+'시간만 더 하면 돼.',warm:'쿠키가 조금 모자라. 공부 '+(a.cost-Math.max(0,bal))+'시간이면 모모한테 '+a.name+' 해 줄 수 있어.',kind:a.name+' 하려면 쿠키 '+a.cost+'개! 공부 '+(a.cost-Math.max(0,bal))+'시간만 더 하자!',smart:'필요 '+a.cost+' / 보유 '+Math.max(0,bal)+'. 공부 '+(a.cost-Math.max(0,bal))+'시간 추가 필요.'})[momoP()]+'</p><div class="buttons"><button class="primary" onclick="tab=\'home\';start(\'공부\')">📚 공부하러 가기</button><button onclick="modal.close()">닫기</button></div>');
  const data=readSnacks();data.history.push({id:'momo-'+a.id,name:'🐾 모모 '+a.name,cost:a.cost,at:Date.now()});localStorage.setItem(snackKey,JSON.stringify(data));
  for(const k in a.fx)m[k]=Math.max(0,Math.min(100,m[k]+a.fx[k]));
  let gift='';
  if(a.id==='toy'){const have=m.toys||[];gift=MOMO_TOYS.find(t=>!have.includes(t))||MOMO_TOYS[Math.floor(Math.random()*MOMO_TOYS.length)];m.toys=[...have,gift].slice(-10)}
  if(a.id==='hotel'){const t=new Date();t.setDate(t.getDate()+1);t.setHours(9,0,0,0);m.hotelUntil=+t}
  (m.log=m.log||[]).push({at:Date.now(),act:a.id});m.log=m.log.slice(-200);save();
  momoPlay(a,m,gift);
}
const MD_FX={
  bath:'<div class="fxDrops">'+'<i></i>'.repeat(14)+'</div><div class="fxBubbles">'+'<i></i>'.repeat(10)+'</div><div class="fxSay">뽀득뽀득~</div>',
  room_snack:'<div class="fxFall">🦴</div><div class="fxSay late">냠냠냠!</div>',
  room_toy:'<div class="fxGift">🎁</div><div class="fxToy">%GIFT%</div><div class="fxConf">'+'<i></i>'.repeat(16)+'</div>',
  park:'<div class="fxPaws"><span>🐾</span><span>🐾</span><span>🐾</span><span>🐾</span></div><div class="fxSay">신난다~!</div>',
  kinder:'<div class="fxHearts"><span>💛</span><span>💕</span><span>💛</span></div><div class="fxSay">친구야 안녕!</div>',
  spa:'<div class="fxBubbles slow">'+'<i></i>'.repeat(12)+'</div><div class="fxCucumber">🥒🥒</div><div class="fxSparkle">✨</div><div class="fxSay">노곤노곤~</div>',
  hotel:'<div class="fxZzz"><span>Z</span><span>z</span><span>z</span></div><div class="fxSay">푹신푹신~</div>'
};
function momoPlay(a,m,gift){
  const fx=(MD_FX[a.scene==='room'?'room_'+a.id:a.scene]||'').replace('%GIFT%',gift||'🎾');
  pop(a.icon+' 모모 '+a.name,'<div class="mdPlay">'+momoScene(a.scene,m,fx+'<div class="fxDone">'+a.icon+'</div>',a.id)+'</div><p class="bubble mdAfter" id="mdAfter">…</p><div class="buttons"><button class="primary" id="mdOk" disabled>좋아!</button></div>');
  setTimeout(()=>{const el=$('mdAfter');if(el){el.textContent='🐶 '+momoDone(a.id)+(gift?' ('+gift+')':'');$('mdOk').disabled=false}},a.sec*1000);
  $('mdOk').onclick=()=>{modal.close();render()};
}
// ── 탭·공부방 연결 ──
const baseAlbumMomo=album;
album=function(){return tab==='momo'?momoView():baseAlbumMomo()};
(function(){const nav=document.querySelector('header nav');if(!nav||nav.querySelector('[data-tab="momo"]'))return;
  const b=document.createElement('button');b.dataset.tab='momo';b.textContent='🐾 모모';b.onclick=()=>{tab='momo';demo=null;render();scrollTo(0,0)};
  nav.querySelector('[data-tab="home"]').after(b)})();
// 공부방 맨 위 모모: 시무룩하면(공부 중이 아닐 때) 그 자리에서 모모 모습이 바뀌고, 모모의 방을 들여다봐 달라고 한다.
function momoAsk(m){
  const p=momoP(),bal=Math.max(0,momoBalance()),k=[['clean','dirty'],['full','hungry'],['happy','sad']].sort((a,b)=>m[a[0]]-m[b[0]])[0][1];
  const need={dirty:'샤워',hungry:'간식',sad:'산책'}[k],cost={dirty:1,hungry:1,sad:2}[k];const needV={dirty:'샤워 시켜 ',hungry:'간식 ',sad:'산책 시켜 '}[k];
  const line={
    dirty:{coach:'나 좀 봐… 털이 꼬질꼬질해. 내 방 한 번만 들여다봐 줄래?',warm:'나 요즘 좀 꼬질꼬질해졌어… 시간 날 때 내 방에 와 줄래?',kind:'으앙 나 꼬질꼬질해! 내 방에 와서 봐 줘!',smart:'청결 '+Math.round(m.clean)+'%. 모모의 방 확인 필요.'},
    hungry:{coach:'배고파… 꼬르륵 소리 들려? 내 방 좀 들여다봐 줘.',warm:'나 배가 좀 고파… 내 방에 잠깐 들러 줄래?',kind:'꼬르륵~ 배고파! 내 방에 와 줘!',smart:'기운 '+Math.round(m.full)+'%. 모모의 방 확인 필요.'},
    sad:{coach:'나 산책 못 가서 시무룩해… 내 방 좀 들여다봐 줘.',warm:'요즘 좀 외로웠어… 내 방에 와서 얼굴 보여 줄래?',kind:'심심해… 나랑 놀아 줘! 내 방에 와 줘!',smart:'행복 '+Math.round(m.happy)+'%. 모모의 방 확인 필요.'}
  }[k][p];
  const sub=bal>=cost?({coach:'쿠키 '+bal+'개 있어. '+needV+'주면 바로 기운 날 거야.',warm:'쿠키가 '+bal+'개 있네. '+need+' 해 주면 정말 좋아할 거야.',kind:'쿠키 '+bal+'개 있다! '+need+' 해 줘!',smart:'보유 쿠키 '+bal+'개. '+need+'(🍪'+cost+') 가능.'})[p]
    :({coach:'쿠키가 '+(bal?bal+'개뿐이야':'없어')+'. 공부 '+(cost-bal)+'시간이면 '+needV+'줄 수 있어.',warm:'쿠키가 모자라도 괜찮아. 공부 '+(cost-bal)+'시간이면 '+need+' 해 줄 수 있어.',kind:'쿠키가 없어… 공부해서 쿠키 구워 줘! '+(cost-bal)+'시간이면 돼!',smart:'쿠키 부족. 공부 '+(cost-bal)+'시간 → '+need+'(🍪'+cost+').'})[p];
  return {k,line,sub};
}
const baseHomeMomo=home;
home=function(){
  const html=baseHomeMomo(),m=momoState();
  if(momoMood(m)!=='sad'||momoAway(m)||s.running?.type==='공부')return html;
  const a=html.indexOf('<section class="hero');if(a<0)return html;const b=html.indexOf('</section>',a);if(b<0)return html;
  const ask=momoAsk(m),fx=ask.k==='dirty'?MD_DIRTY:ask.k==='hungry'?MD_HUNGRY:MD_GLOOM;
  let hero=html.slice(a,b)
    .replace(/<h2>[\s\S]*?<\/h2>/,'<h2>'+ask.line+'</h2><p class="heroSub">'+ask.sub+'</p>')
    .replace(/(<button onclick="talk\(\)">[^<]*<\/button>)/,'<button class="heroRoom" onclick="tab=\'momo\';render();scrollTo(0,0)">🐾 모모의 방 들여다보기</button>$1')
    .replace(/<img src="[a-z]+\.webp" alt="[^"]*">(?![\s\S]*<img src="[a-z]+\.webp")/,'<img class="heroSad" src="study.webp" alt="시무룩한 모모"><div class="heroFx fx-'+ask.k+'">'+fx+'</div>');
  return html.slice(0,a)+hero.replace('class="hero','class="hero heroLow')+html.slice(b);
};
document.head.insertAdjacentHTML('beforeend','<style>'+
'.mdGame{background:#fffdf6;border:1px solid #e6dcc4;border-radius:22px;padding:12px;margin-bottom:15px;box-shadow:0 6px 18px #b8996a22}'+
'.mdHud{display:flex;gap:8px;align-items:flex-start;margin-bottom:8px}.mdGauges{flex:1;display:grid;gap:5px}.mdGauge{display:grid;grid-template-columns:20px 1fr 26px 30px;align-items:center;gap:5px;font-size:12px}.mdGauge>div{height:10px;background:#efe6d3;border-radius:6px;overflow:hidden}.mdGauge i{display:block;height:100%;background:#7fbf6a;border-radius:6px;transition:width .6s}.mdGauge i.mid{background:#e8b84a}.mdGauge i.low{background:#e0674f;animation:mdBlink 1s infinite}.mdGauge b{text-align:right}.mdGauge small{color:#8a7e66}'+
'.mdCoins{background:#5b3f22;color:#ffe9b8;border-radius:14px;padding:6px 10px;font-size:15px;white-space:nowrap;box-shadow:inset 0 -3px 0 #3d2913}.mdCoins b{font-size:18px}'+
'.mdStage{position:relative;height:230px;border-radius:16px;overflow:hidden;border:3px solid #5b3f22;box-shadow:inset 0 0 0 3px #f6e2b8}.mdStage>div,.mdStage>span,.mdStage>i{position:absolute}'+
'.bgWall{inset:0 0 38% 0;background:repeating-linear-gradient(90deg,#fde8d2 0 22px,#fbdcc0 22px 44px)}.bgWindow{left:8%;top:10%;width:26%;height:34%;background:linear-gradient(#bfe6ff,#e8f6ff);border:5px solid #fff;border-radius:8px;box-shadow:0 0 0 2px #d9b98f}.bgWindow i{position:absolute;left:50%;top:0;bottom:0;width:4px;background:#fff}.bgFrame{right:12%;top:12%;font-size:30px}.bgFloor{left:0;right:0;bottom:0;height:38%;background:repeating-linear-gradient(90deg,#d9a46a 0 40px,#cf9a5f 40px 80px)}.bgRug{left:30%;right:22%;bottom:7%;height:16%;background:#f3a7a1;border-radius:50%;box-shadow:inset 0 0 0 5px #f8c9c4}.bgBowl{right:8%;bottom:10%;font-size:26px}.bgBed{left:4%;bottom:8%;width:22%;height:16%;background:#8fb3e0;border-radius:40% 40% 20% 20%;box-shadow:inset 0 6px 0 #b8d0ef}'+
'.mdMomo{left:50%;bottom:4%;width:124px;transform:translateX(-50%)}.mdMomo img{width:100%;display:block;filter:drop-shadow(0 4px 2px #0002)}.mdMomo.roam{animation:mdRoam 9s ease-in-out infinite}.mdMomo.walk{animation:mdBob .45s ease-in-out infinite}.sad .mdMomo.roam{animation:mdSulk 3s ease-in-out infinite}'+
'.mdDirt{position:absolute;width:12px;height:9px;background:#7a5a3a;border-radius:50% 40% 55% 45%;opacity:.8}.mdDirt.big{width:18px;height:12px}.mcStink{position:absolute;left:18%;top:-34px;width:64%;height:44px;overflow:visible}.mcStink path{fill:none;stroke:#8fbf4a;stroke-width:4;stroke-linecap:round;opacity:0;animation:mcStink 2s ease-in-out infinite}.mcStink path:nth-child(2){animation-delay:.6s}.mcStink path:nth-child(3){animation-delay:1.2s}.mcFly{position:absolute;font-size:15px;top:10%;left:50%}.mcFly.f1{animation:mcFly1 2.2s linear infinite}.mcFly.f2{animation:mcFly2 2.8s linear infinite}.mcTag{position:absolute;white-space:nowrap;font-weight:900;font-size:13px;padding:2px 8px;border-radius:10px;transform:rotate(-8deg);box-shadow:2px 2px 0 #0003}.mcTag.dirty{right:-34px;top:-10px;background:#c9e29a;color:#4d5f1c}.mcTag.sad{left:-40px;top:6px;background:#c7d3ea;color:#2c3e66;transform:rotate(6deg)}.mcGloom{position:absolute;left:8%;right:8%;top:-6px;height:56%;background:repeating-linear-gradient(90deg,#3a4a6a55 0 3px,transparent 3px 9px);border-radius:40% 40% 0 0;-webkit-mask:linear-gradient(#000,transparent);mask:linear-gradient(#000,transparent)}.mcRain{position:absolute;left:22%;top:-46px;width:60px}.mcRain b{font-size:34px;display:block;animation:mdFloat 2s ease-in-out infinite}.mcRain i{position:absolute;top:30px;width:3px;height:10px;background:#5aa9e6;border-radius:2px;animation:mcRain .7s linear infinite}.mcRain i:nth-child(2){left:10px}.mcRain i:nth-child(3){left:20px;animation-delay:.2s}.mcRain i:nth-child(4){left:30px;animation-delay:.4s}.mcRain i:nth-child(5){left:40px;animation-delay:.1s}.mcRain i:nth-child(6){left:24px;animation-delay:.5s}.mcRain i:nth-child(7){left:14px;animation-delay:.3s}.mcRain.sm{left:30%;top:-4px;width:46px}.mcRain.sm b{font-size:24px}.mcRain.sm i{top:22px}.mcTear{position:absolute;left:40%;top:30%;font-size:14px;animation:mcTear 1.6s ease-in infinite}.mcTear.sm{font-size:11px}.mcThink{position:absolute;right:-30px;top:-34px;width:44px;height:36px;background:#fff;border-radius:50%;display:grid;place-items:center;box-shadow:0 2px 4px #0002;animation:mdFloat 1.8s ease-in-out infinite}.mcThink b{font-size:20px}.mcThink i{position:absolute;background:#fff;border-radius:50%;box-shadow:0 1px 2px #0002}.mcThink i:nth-child(1){width:10px;height:10px;left:2px;bottom:-8px}.mcThink i:nth-child(2){width:6px;height:6px;left:-4px;bottom:-14px}.mcGrowl{position:absolute;left:-44px;top:30%;font-weight:900;font-size:13px;color:#b0602a;background:#fff;border-radius:10px;padding:1px 7px;box-shadow:2px 2px 0 #0002;white-space:nowrap;transform:rotate(-12deg);animation:mcShake .3s infinite alternate}.mdNudgeArt{width:130px;flex:none}.mdNudgeArt .mdStage{height:120px;border-width:2px}.mdNudgeArt .mdMomo{width:62px}.mdNudgeArt .mcTag,.mdNudgeArt .mcGrowl{display:none}.mdNudgeArt .mdToy{font-size:14px}.mcCard h2{margin-bottom:8px}.mcStrip{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}.mcPanel{border:3px solid #222;border-radius:6px;background:#fff;padding:4px;box-shadow:3px 3px 0 #222;display:flex;flex-direction:column}.mcPanel b{font-size:12px;line-height:1.3;margin-top:4px}.mcPanel small{font-size:11px;color:#666;line-height:1.3}.mcArt{position:relative;height:96px;border-radius:3px;overflow:hidden;background:#fdf3e1}.mcArt>*{position:absolute}.mcArt .mcPet{left:50%;bottom:0;width:78px;transform:translateX(-50%)}.mcArt .mcPet img{width:100%;display:block}.mcArt .mcPet.small{width:66px}.mcArt .mcPet.sad img{filter:grayscale(.6) brightness(.9)}.mcArt .mcPet.back{transform:translateX(-50%) scaleX(-1)}.mc-walk-2{background:#d9dfea}.mc-shower-2{background:#eef3dc}.mc-snack-2{background:#f6eadd}.mcWin{left:14%;top:8px;width:46%;height:44px;background:linear-gradient(#bfe6ff,#e8f6ff);border:4px solid #fff;box-shadow:0 0 0 2px #d9b98f;border-radius:4px}.mcWin i{position:absolute;left:50%;top:0;bottom:0;width:3px;background:#fff}.mcWin.big{left:8%;width:84%;height:50px}.mcPass{position:absolute;bottom:0;font-size:20px;animation:mcPass 3s linear infinite}.mcPass.d2{animation-delay:1.5s}.mcSweat{right:16%;top:46%;font-size:14px;animation:mdFloat 1s infinite}.mcPet.itch{animation:mcItch .25s infinite alternate}.mcFx{right:8%;top:14%;font-weight:900;font-size:14px;color:#c0392b;transform:rotate(10deg);animation:mcShake .2s infinite alternate}.mcFx.sm{font-size:12px;color:#7a6a52;right:10%}.mcQ{right:14%;top:12%;font-size:18px;animation:mcShake .4s infinite alternate}.mcArt .mcStink{left:22%;top:20px;width:56%;height:34px}.mcArt .mcFly{top:30%}.mcArt .mcThink{right:6px;top:6px;width:36px;height:30px}.mcArt .mcThink b{font-size:16px}.mcArt .mcGrowl{left:6px;bottom:40%}.mcArt .mcGloom{top:0;left:10%;right:10%;height:70%}.mcBowl{left:12%;bottom:4px;font-size:22px;transform:rotate(-15deg)}.mcPet.shake{animation:mcShake .2s infinite alternate}@keyframes mcStink{0%{opacity:0;transform:translateY(10px)}40%{opacity:.9}100%{opacity:0;transform:translateY(-14px)}}@keyframes mcFly1{0%{transform:translate(-40px,0)}25%{transform:translate(0,-20px)}50%{transform:translate(40px,0)}75%{transform:translate(0,14px)}100%{transform:translate(-40px,0)}}@keyframes mcFly2{0%{transform:translate(30px,10px) scaleX(-1)}33%{transform:translate(-20px,-14px) scaleX(-1)}66%{transform:translate(-36px,16px)}100%{transform:translate(30px,10px) scaleX(-1)}}@keyframes mcRain{from{transform:translateY(0);opacity:1}to{transform:translateY(40px);opacity:0}}@keyframes mcTear{0%{transform:translateY(0);opacity:0}20%{opacity:1}100%{transform:translateY(26px);opacity:0}}@keyframes mcShake{from{transform:rotate(-12deg) translateX(-1px)}to{transform:rotate(-8deg) translateX(1px)}}@keyframes mcItch{from{transform:translateX(-52%) rotate(-3deg)}to{transform:translateX(-48%) rotate(3deg)}}@keyframes mcPass{from{left:-20%}to{left:110%}}.mdCloud{position:absolute;left:20%;top:-30px;font-size:28px;animation:mdFloat 2s ease-in-out infinite}.mdBubble{position:absolute;right:-18px;top:-6px;background:#fff;border-radius:12px;padding:2px 6px;font-size:14px;box-shadow:0 2px 4px #0002;animation:mdFloat 1.6s ease-in-out infinite}'+
'.mdToy{position:absolute;bottom:4%;font-size:22px;animation:mdToy 2.4s ease-in-out infinite}'+
'.bgTile{inset:0;background:repeating-linear-gradient(0deg,#d8f0f4 0 28px,#c6e7ee 28px 30px),#d8f0f4}.bgTub{left:18%;right:18%;bottom:0;height:34%;background:#fff;border-radius:20px 20px 0 0;box-shadow:inset 0 8px 0 #e8f4f7}.bgShower{right:22%;top:4%;font-size:40px;transform:scaleX(-1)}'+
'.bgSky{inset:0;background:linear-gradient(#9fd8ff,#dff3ff)}.bgSun{right:8%;top:6%;font-size:34px;animation:mdSpin 12s linear infinite}.bgHills{left:-10%;right:-10%;bottom:22%;height:30%;background:radial-gradient(ellipse at 30% 100%,#9fd18a 60%,transparent 61%),radial-gradient(ellipse at 80% 100%,#8cc47a 55%,transparent 56%)}.bgTrees{left:0;bottom:20%;white-space:nowrap;font-size:34px;width:200%}.sc-park .bgTrees{animation:mdScroll 6s linear infinite}.bgGrass{left:0;right:0;bottom:0;height:24%;background:repeating-linear-gradient(90deg,#7cc366 0 18px,#74bb5e 18px 36px)}'+
'.bgSchool{left:8%;bottom:22%;width:46%;height:52%;background:#ffd36e;border-radius:10px 10px 0 0;border:3px solid #e2a93a;text-align:center}.bgSchool b{display:block;margin-top:8px;font-size:13px;color:#8a4b12}.bgSchool i{font-size:40px;font-style:normal}.bgPals{right:6%;bottom:8%;font-size:30px;display:flex;gap:4px}.bgPals span{animation:mdHop .7s ease-in-out infinite}.bgPals span:nth-child(2){animation-delay:.2s}.bgPals span:nth-child(3){animation-delay:.4s}'+
'.bgSpa{inset:0;background:linear-gradient(#f4e9ff,#e6f3ee)}.bgCandle{left:8%;bottom:10%;font-size:28px;animation:mdFlicker 1.5s infinite}.bgPlant{right:8%;bottom:8%;font-size:34px}.bgTowel{left:25%;right:25%;bottom:0;height:20%;background:#fff;border-radius:14px 14px 0 0;box-shadow:inset 0 -6px 0 #e7d9f5}'+
'.bgNight{inset:0;background:linear-gradient(#1d2450,#3b3f7a)}.bgNight i{position:absolute;width:3px;height:3px;background:#fff;border-radius:50%;animation:mdTwinkle 2s infinite}.bgNight i:nth-child(1){left:12%;top:14%}.bgNight i:nth-child(2){left:30%;top:28%;animation-delay:.5s}.bgNight i:nth-child(3){left:62%;top:12%;animation-delay:1s}.bgNight i:nth-child(4){left:80%;top:30%;animation-delay:1.4s}.bgNight i:nth-child(5){left:46%;top:8%;animation-delay:.8s}.bgNight b{position:absolute;right:10%;top:8%;font-size:30px}.bgHotelBed{left:15%;right:15%;bottom:0;height:30%;background:#f7f1e6;border-radius:30px 30px 0 0;box-shadow:inset 0 10px 0 #c9a7e8}.bgLamp{left:4%;bottom:6%;font-size:28px}'+
'.mdLabel{left:8px;top:8px;background:#000a;color:#fff;font-size:12px;padding:3px 8px;border-radius:10px}'+
'.mdTalk{background:#fff5df;border:2px solid #f0d9a6;border-radius:14px;padding:9px 12px;margin:10px 0;font-size:15px;position:relative}'+
'.mdActs{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}.mdAct{display:flex;flex-direction:column;align-items:center;gap:0;padding:8px 2px;border-radius:14px;background:linear-gradient(#fff,#fbefd6);border:2px solid #e3c88f;box-shadow:0 3px 0 #d4b06a;transition:transform .1s}.mdAct:active{transform:translateY(2px);box-shadow:0 1px 0 #d4b06a}.mdAct span{font-size:24px}.mdAct b{font-size:12px;line-height:1.2;text-align:center}.mdAct small{font-size:11px;color:#8a5a20}.mdAct.off{opacity:.45;filter:grayscale(.6)}.mdHint{display:block;margin-top:8px}'+
'.mdDk{background:#170605;border-radius:16px;padding:8px;color:#f3e2d6}.mdDk>b{display:block;color:#ff5a3c;font-size:14px;text-align:center}.mdDk .dkHp span,.mdDk .dkHp b{color:#f0cfc0}.mdRescue{display:block;width:100%;margin:-2px 0 8px;background:#8e1b12!important;border-color:#8e1b12!important}.heroLow{background:#e6e3dc;border-color:#cfc8bb}.heroSad{filter:saturate(.5) brightness(.96);animation:miSulk 3.4s ease-in-out infinite;transform-origin:50% 100%}.heroSub{font-size:14px;color:#6d6458;margin:-4px 0 10px}.heroRoom{background:#5b3f22!important;color:#ffe9b8!important;border-color:#5b3f22!important;margin-right:6px}.heroFx{position:absolute;right:3%;bottom:0;width:40%;aspect-ratio:1;pointer-events:none;z-index:2}.heroFx .mcTag{font-size:12px}.heroFx .mcTag.dirty{right:16%;top:2%}.heroFx .mcTag.sad{left:-6%;top:12%}.heroFx .mcRain{left:34%;top:-6%}.heroFx .mcTear{left:46%;top:44%}.heroFx .mcGloom{top:0;height:70%}.heroFx .mcStink{top:-6%}.heroFx .mcThink{right:2%;top:2%}.heroFx .mcGrowl{left:-8%;top:40%}.heroFx .mdDirt{transform:scale(1.4)}.heroFx .mcFly{top:22%}.heroFx .mcStink{left:30%;width:40%}@media(max-width:700px){.heroFx{right:-5%;width:48%}.hero.heroLow>div{width:60%}}'+
'.mdPlay .mdStage{height:250px}.mdAfter{min-height:48px}'+
'.fxDrops,.fxBubbles,.fxConf{inset:0;pointer-events:none}.fxDrops i{position:absolute;top:-10px;width:4px;height:12px;background:#6cc3ff;border-radius:3px;animation:fxDrop .8s linear infinite}'+Array.from({length:14},(_,i)=>'.fxDrops i:nth-child('+(i+1)+'){left:'+(30+i*3)+'%;animation-delay:'+(i*.13%0.8).toFixed(2)+'s}').join('')+
'.fxBubbles i{position:absolute;bottom:10%;width:16px;height:16px;border:2px solid #fff;border-radius:50%;background:#ffffff66;animation:fxBubble 2.2s ease-in infinite}'+Array.from({length:12},(_,i)=>'.fxBubbles i:nth-child('+(i+1)+'){left:'+(28+((i*17)%44))+'%;animation-delay:'+(i*.25).toFixed(2)+'s;transform:scale('+(0.6+(i%3)*.3)+')}').join('')+'.fxBubbles.slow i{animation-duration:3.4s}'+
'.fxSay{position:absolute;left:50%;top:10%;transform:translateX(-50%);background:#fff;border-radius:14px;padding:4px 12px;font-weight:800;color:#5b3f22;box-shadow:0 3px 0 #0002;animation:fxPop .5s ease-out both .6s}.fxSay.late{animation-delay:1.6s}'+
'.fxFall{position:absolute;left:46%;top:-40px;font-size:36px;animation:fxFall 1.4s cubic-bezier(.4,0,.6,1) forwards}'+
'.fxGift{position:absolute;left:42%;top:20%;font-size:56px;animation:fxShake .25s 6 alternate,fxVanish .3s 1.6s forwards}.fxToy{position:absolute;left:44%;top:22%;font-size:52px;opacity:0;animation:fxPopUp .6s 1.8s cubic-bezier(.2,1.6,.4,1) forwards}'+
'.fxConf i{position:absolute;top:30%;left:50%;width:8px;height:8px;opacity:0;animation:fxConf 1.4s 1.8s ease-out forwards}'+Array.from({length:16},(_,i)=>'.fxConf i:nth-child('+(i+1)+'){background:'+['#ff6b6b','#ffd93d','#6bcB77','#4d96ff'][i%4]+';--dx:'+Math.round(Math.cos(i/16*6.28)*140)+'px;--dy:'+Math.round(Math.sin(i/16*6.28)*100)+'px}').join('')+
'.fxPaws{position:absolute;left:0;right:0;bottom:4%;display:flex;justify-content:space-around;font-size:18px}.fxPaws span{opacity:0;animation:fxPaw 1.6s infinite}.fxPaws span:nth-child(2){animation-delay:.4s}.fxPaws span:nth-child(3){animation-delay:.8s}.fxPaws span:nth-child(4){animation-delay:1.2s}'+
'.fxHearts{position:absolute;left:40%;top:30%;font-size:24px}.fxHearts span{position:absolute;animation:fxHeart 1.8s ease-out infinite}.fxHearts span:nth-child(2){left:30px;animation-delay:.5s}.fxHearts span:nth-child(3){left:60px;animation-delay:1s}'+
'.fxCucumber{position:absolute;left:50%;bottom:30%;transform:translateX(-50%);font-size:20px;letter-spacing:6px;opacity:0;animation:fxPop .4s 1.2s forwards}.fxSparkle{position:absolute;right:30%;top:30%;font-size:30px;animation:mdTwinkle 1s infinite}'+
'.fxZzz{position:absolute;left:58%;top:30%;font-weight:900;color:#fff}.fxZzz span{position:absolute;animation:fxZ 2s ease-out infinite;font-size:22px}.fxZzz span:nth-child(2){animation-delay:.6s;font-size:17px}.fxZzz span:nth-child(3){animation-delay:1.2s;font-size:13px}'+
'.fxDone{position:absolute;right:10px;bottom:10px;font-size:26px;opacity:0;animation:fxPop .5s 3s forwards}'+
'@keyframes mdRoam{0%,100%{left:50%}25%{left:35%}50%{left:52%}75%{left:66%}}@keyframes mdSulk{0%,100%{transform:translateX(-50%) rotate(0)}50%{transform:translateX(-50%) rotate(-3deg) translateY(3px)}}@keyframes mdBob{0%,100%{transform:translateX(-50%) translateY(0)}50%{transform:translateX(-50%) translateY(-6px)}}@keyframes mdFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}}@keyframes mdToy{0%,100%{transform:translateY(0) rotate(0)}50%{transform:translateY(-4px) rotate(8deg)}}@keyframes mdBlink{50%{opacity:.4}}@keyframes mdSpin{to{transform:rotate(360deg)}}@keyframes mdScroll{to{transform:translateX(-50%)}}@keyframes mdHop{50%{transform:translateY(-12px)}}@keyframes mdFlicker{50%{opacity:.6}}@keyframes mdTwinkle{50%{opacity:.2;transform:scale(.6)}}'+
'@keyframes fxDrop{to{transform:translateY(170px)}}@keyframes fxBubble{0%{transform:translateY(0) scale(.5);opacity:0}20%{opacity:1}100%{transform:translateY(-160px) scale(1.2);opacity:0}}@keyframes fxPop{from{opacity:0;transform:translateX(-50%) scale(.3)}to{opacity:1;transform:translateX(-50%) scale(1)}}@keyframes fxFall{70%{top:62%}85%{top:56%}100%{top:64%;opacity:0}}@keyframes fxShake{from{transform:rotate(-10deg)}to{transform:rotate(10deg)}}@keyframes fxVanish{to{opacity:0;transform:scale(1.6)}}@keyframes fxPopUp{from{opacity:0;transform:scale(.2) translateY(30px)}to{opacity:1;transform:scale(1) translateY(-10px)}}@keyframes fxConf{0%{opacity:1;transform:translate(0,0)}100%{opacity:0;transform:translate(var(--dx),var(--dy)) rotate(360deg)}}@keyframes fxPaw{0%{opacity:0}30%{opacity:.8}100%{opacity:0}}@keyframes fxHeart{0%{transform:translateY(0) scale(.6);opacity:0}30%{opacity:1}100%{transform:translateY(-70px) scale(1.2);opacity:0}}@keyframes fxZ{0%{transform:translate(0,0);opacity:0}30%{opacity:1}100%{transform:translate(30px,-60px);opacity:0}}'+
'@media(max-width:380px){.mdAct b{font-size:11px}}nav button{white-space:nowrap}@media(max-width:520px){.brand{font-size:0!important;letter-spacing:0}.brand span{font-size:18px;margin-right:0}nav button{font-size:13px!important;padding:6px 5px!important}}'+
'@media(prefers-reduced-motion:reduce){.mdGame *,.mdPlay *{animation-duration:.01s!important;animation-iteration-count:1!important}}</style>');
render();
