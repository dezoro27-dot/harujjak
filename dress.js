// 모모 꾸미기: 머리 장식 하나와 공부방 배경색을 고른다. s.dress={head,bg}, 새로 얻은 장식은 s.dressSeen에 적어 한 번만 축하한다.
// 장식은 그림 위에 캔버스로 이모지를 얹은 새 그림을 만들어 모모가 나오는 모든 곳(<img src="study.webp"> 등)에 바꿔 끼운다.
const POSES=['study','rest','away','back'];
// 포즈별 머리 위치(그림 크기 대비 비율): top=정수리 가운데, side=머리 오른쪽 위
const POSE_ANCHOR={study:{top:[.5,.05],side:[.78,.17]},rest:{top:[.33,.33],side:[.47,.37]},away:{top:[.62,.03],side:[.85,.16]},back:{top:[.37,.06],side:[.62,.15]}};
const totalStudy=()=>Math.round(items().filter(x=>x.type==='공부').reduce((t,x)=>t+Math.max(0,x.end-x.start),0)/MINUTE);
const keptDays=()=>Object.values(s.cards||{}).filter(c=>c.t==='목표를 지킨 날').length;
const masteredWrong=()=>(s.wrong||[]).filter(w=>w.done).length;
const HEAD_ITEMS=[
  {id:'',name:'없음'},
  {id:'ribbon',emoji:'🎀',name:'리본',slot:'side',size:.24,rot:-12},
  {id:'flower',emoji:'🌸',name:'꽃 핀',slot:'side',size:.2,rot:0},
  {id:'star',emoji:'⭐',name:'별 핀',slot:'side',size:.19,rot:12,need:()=>[Object.keys(s.cards||{}).length,1,'한 컷 일기','장']},
  {id:'clover',emoji:'🍀',name:'네잎클로버',slot:'side',size:.2,rot:-8,need:()=>[keptDays(),3,'목표 지킨 날','일']},
  {id:'cap',emoji:'🧢',name:'모자',slot:'top',size:.3,rot:-8,need:()=>[Math.floor(totalStudy()/60),10,'공부','시간']},
  {id:'grad',emoji:'🎓',name:'학사모',slot:'top',size:.32,rot:-6,need:()=>[masteredWrong(),5,'다 익힌 오답','개']},
  {id:'crown',emoji:'👑',name:'왕관',slot:'top',size:.28,rot:0,need:()=>[Math.floor(totalStudy()/60),50,'공부','시간']}
];
const BG_THEMES=[['','연두','#e4ead8'],['sky','하늘','#dde9f0'],['pink','분홍','#f5e4e2'],['butter','노랑','#f4ecd0'],['lilac','라벤더','#e7e3f2']];
const dress=()=>s.dress||{};
const headItem=id=>HEAD_ITEMS.find(x=>x.id===id);
const isOpen=it=>{if(!it.need)return true;const [have,goal]=it.need();return have>=goal};
function needText(it){const [have,goal,what,unit]=it.need();return what+' '+goal+unit+(have>=goal?'':' · 지금 '+have+unit)}
// 꾸민 그림 만들기(포즈+장식마다 한 번만)
const baseImgs={},dressedUrls={};
function loadBase(p){return baseImgs[p]||(baseImgs[p]=new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=p+'.webp'}))}
async function dressedUrl(p,id){
  const key=p+':'+id;if(dressedUrls[key])return dressedUrls[key];
  const it=headItem(id),img=await loadBase(p),w=img.naturalWidth,h=img.naturalHeight,c=document.createElement('canvas');c.width=w;c.height=h;
  const g=c.getContext('2d');g.drawImage(img,0,0);
  const S=Math.round(Math.min(w,h)*it.size),[ax,ay]=POSE_ANCHOR[p][it.slot],x=ax*w,y=it.slot==='top'?Math.max(S*.55,ay*h+S*.25):ay*h;
  g.save();g.translate(x,y);g.rotate(it.rot*Math.PI/180);g.font=S+'px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(it.emoji,0,0);g.restore();
  const blob=await new Promise(r=>c.toBlob(r,'image/png'));
  return dressedUrls[key]=URL.createObjectURL(blob);
}
const prepared={};
function prepareDress(id){if(!id)return Promise.resolve();return prepared[id]||(prepared[id]=Promise.all(POSES.map(p=>dressedUrl(p,id))).catch(()=>{delete prepared[id]}))}
// 화면에 새로 나온 모모 그림을 꾸민 그림으로 바꿔 끼우기
const POSE_SRC=/^(study|rest|away|back)\.webp$/;
function wearOn(root){
  const id=dress().head;if(!id||!root.querySelectorAll)return;
  const list=root.matches?.('img')?[root]:root.querySelectorAll('img');
  for(const el of list){const m=(el.getAttribute('src')||'').match(POSE_SRC);if(!m||el.dataset.bare!==undefined)continue;const u=dressedUrls[m[1]+':'+id];if(u)el.src=u}
}
new MutationObserver(ms=>{for(const m of ms)for(const n of m.addedNodes)if(n.nodeType===1)wearOn(n)}).observe(document.body,{childList:true,subtree:true});
function applyBg(){document.body.dataset.momoBg=dress().bg||''}
// 꾸미기 창
let dressDraft=null;
function dressSheet(){
  dressDraft={head:dress().head||'',bg:dress().bg||''};
  const open=HEAD_ITEMS.filter(isOpen).length-1,all=HEAD_ITEMS.length-1;
  pop('모모 꾸미기','<div class="dressPreview" id="dressPreview"><img id="dressImg" data-bare src="back.webp" alt="꾸미는 중인 모모"></div>'+
    '<p class="talkLabel">머리 장식 · '+open+'/'+all+'</p><div class="dressGrid">'+HEAD_ITEMS.map(it=>{const ok=isOpen(it);return '<button type="button" class="dressItem" data-head="'+it.id+'" '+(ok?'onclick="draftHead(\''+it.id+'\')"':'disabled')+'><span>'+(it.id?(ok?it.emoji:'🔒'):'✕')+'</span>'+it.name+(ok?'':'<small>'+needText(it)+'</small>')+'</button>'}).join('')+'</div>'+
    '<p class="talkLabel">공부방 배경</p><div class="dressBgs">'+BG_THEMES.map(([id,name,col])=>'<button type="button" class="dressBg" data-bg="'+id+'" onclick="draftBg(\''+id+'\')"><i style="background:'+col+'"></i>'+name+'</button>').join('')+'</div>'+
    '<div class="buttons"><button class="primary" onclick="saveDress()">이대로 할래</button><button onclick="modal.close()">그만두기</button></div>'+
    (open<all?'<small>잠긴 장식은 공부 기록이 쌓이면 하나씩 열려.</small>':''));
  drawDraft();
}
async function drawDraft(){
  document.querySelectorAll('#sheet .dressItem').forEach(b=>b.classList.toggle('active',b.dataset.head===dressDraft.head));
  document.querySelectorAll('#sheet .dressBg').forEach(b=>b.classList.toggle('active',b.dataset.bg===dressDraft.bg));
  const box=$('dressPreview');if(box)box.style.background=(BG_THEMES.find(x=>x[0]===dressDraft.bg)||BG_THEMES[0])[2];
  const want=dressDraft.head,img=$('dressImg');if(!img)return;
  if(!want){img.src='back.webp';return}
  try{const u=await dressedUrl('back',want);if(dressDraft?.head===want&&$('dressImg'))$('dressImg').src=u}catch{}
}
function draftHead(id){dressDraft.head=id;drawDraft()}
function draftBg(id){dressDraft.bg=id;drawDraft()}
async function saveDress(){
  const d={...dressDraft},it=headItem(d.head);
  if(it&&!isOpen(it))d.head='';
  await prepareDress(d.head);
  s.dress=d;save();applyBg();modal.close();render();
  const line=d.head?it.name+' 어때? 거울 보니까 공부할 맛 난다.':'역시 맨머리가 편하네. 고마워.';
  pop('짠!','<img class="welcome" src="back.webp" alt="'+POSE_ALT.back+'"><p class="bubble">'+line+'</p><div class="buttons"><button class="primary" onclick="modal.close()">좋아</button></div>');
}
// 새로 열린 장식 축하(처음 한 번은 이미 열린 것을 조용히 적어만 둔다)
function newUnlocks(){
  const opened=HEAD_ITEMS.filter(it=>it.need&&isOpen(it)).map(it=>it.id);
  if(!s.dressSeen){s.dressSeen=opened;save();return []}
  return opened.filter(id=>!s.dressSeen.includes(id));
}
function celebrateUnlock(){
  if(modal.open||document.hidden||tab!=='home')return;
  const fresh=newUnlocks();if(!fresh.length)return;
  s.dressSeen.push(...fresh);save();
  const it=headItem(fresh[0]);
  pop('새 장식이 생겼어!','<div class="dressPreview" style="background:'+(BG_THEMES.find(x=>x[0]===(dress().bg||''))||BG_THEMES[0])[2]+'"><img id="unlockImg" data-bare src="back.webp" alt="'+POSE_ALT.back+'"></div><p class="bubble">'+needText(it).split(' · ')[0]+' 채웠어! 기념으로 '+it.emoji+' '+it.name+' 받았어. 써볼까?</p><div class="buttons"><button class="primary" id="wearNew">지금 써보기</button><button onclick="modal.close()">나중에</button></div>');
  dressedUrl('back',it.id).then(u=>{if($('unlockImg'))$('unlockImg').src=u}).catch(()=>{});
  $('wearNew').onclick=async()=>{await prepareDress(it.id);s.dress={...dress(),head:it.id};save();modal.close();render()};
}
// 기존 화면에 덧붙이기
const baseRender9=render;
render=function(){
  baseRender9();
  if(tab==='home'){const hero=document.querySelector('.hero>div');(hero?.querySelector('.moodChip')||hero?.querySelector('button'))?.insertAdjacentHTML('afterend',' <button class="dressChip" onclick="dressSheet()">🎀 꾸미기</button>');setTimeout(celebrateUnlock,800)}
  wearOn(document.getElementById('app'));
};
const baseSettings6=settings;
settings=function(){baseSettings6();$('sheet').querySelector('.extra')?.insertAdjacentHTML('afterbegin','<button type="button" class="dressSet" onclick="dressSheet()">🎀 모모 꾸미기</button>')};
applyBg();
prepareDress(dress().head).then(()=>render());
render();
