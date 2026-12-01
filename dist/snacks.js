const snackKey='harujjak-snacks-v1';
const defaultMenu=[
  {id:'walk',name:'모모와 1시간 산책',cost:5},
  {id:'video',name:'유튜브 20분 보기',cost:1}
];
function readSnacks(){
  const value=localStorage.getItem(snackKey);
  return value?JSON.parse(value):{menu:defaultMenu.map(x=>({...x})),history:[]};
}
function snackTotals(records,history,at=Date.now()){
  const intervals=records.filter(x=>x.type==='공부'&&x.start<at&&x.end>x.start)
    .map(x=>[x.start,Math.min(at,x.end)]).sort((a,b)=>a[0]-b[0]);
  let end=0,total=0;
  for(const [a,b] of intervals){total+=Math.max(0,b-Math.max(end,a));end=Math.max(b,end)}
  const hour=3600000,earned=Math.floor(total/hour);
  return {earned,balance:earned-history.reduce((n,x)=>n+x.cost,0),progress:(total%hour)/hour,remaining:Math.ceil((hour-total%hour)/60000)};
}
function snackPanel(){
  const t=snackTotals(items(),readSnacks().history);
  return '<section class="card snack"><div class="row"><h2>🍪 모모의 간식 보상함</h2><b>간식 '+t.balance+'개</b></div><div class="bar"><i style="width:'+t.progress*100+'%"></i></div><div class="row"><small>다음 간식까지 공부 '+t.remaining+'분</small><button onclick="snackShop()">보상함 열기</button></div></section>';
}
function snackShop(message=''){
  const data=readSnacks(),t=snackTotals(items(),data.history);
  pop('모모의 간식 보상함','<p class="bubble">누적 공부 1시간마다 🍪 하나! 지금 쓸 수 있는 간식은 <b>'+t.balance+'개</b>야.</p>'+
  (message?'<p role="status">'+esc(message)+'</p>':'')+
  data.menu.map(x=>'<div class="prize"><b>'+esc(x.name)+'</b><div class="buttons"><button class="text" onclick="editSnack(\''+x.id+'\')">편집</button><button '+(t.balance<x.cost?'disabled':'')+' onclick="confirmSnack(\''+x.id+'\')">🍪 '+x.cost+'개 교환</button></div></div>').join('')+
  '<button onclick="editSnack()">＋ 내 보상 만들기</button><details><summary>교환 기록 · '+data.history.length+'건</summary>'+
  (data.history.length?data.history.slice().reverse().map(x=>'<p>'+day(new Date(x.at))+' · '+esc(x.name)+' · 🍪 '+x.cost+'개</p>').join(''):'<small>첫 보상을 고르면 여기에 남겨줄게.</small>')+'</details>');
}
async function changeSnacks(fn){
  const run=()=>{const data=readSnacks();const message=fn(data);
    localStorage.setItem(snackKey,JSON.stringify(data));render();snackShop(message)};
  if(navigator.locks)await navigator.locks.request(snackKey,run);else run();
}
function editSnack(id){
  const item=readSnacks().menu.find(x=>x.id===id);
  pop(item?'보상 편집':'내 보상 만들기','<form id="prizeForm"><label>무엇을 하고 싶어?<input id="prizeName" required maxlength="60" placeholder="강아지와 바닷가 산책"></label><label>필요한 간식 개수<input id="prizeCost" required type="number" min="1" max="999" step="1"></label><button class="primary">저장</button></form>');
  $('prizeName').value=item?.name||'';$('prizeCost').value=item?.cost||1;
  $('prizeForm').onsubmit=e=>{e.preventDefault();const name=$('prizeName').value.trim(),cost=+$('prizeCost').value;
    if(!name||!Number.isInteger(cost)||cost<1||cost>999)return;
    changeSnacks(data=>{const old=data.menu.find(x=>x.id===id);
      if(old)Object.assign(old,{name,cost});else data.menu.push({id:crypto.randomUUID(),name,cost});return '보상을 저장했어.'})};
}
function confirmSnack(id){
  const item=readSnacks().menu.find(x=>x.id===id);if(!item)return snackShop();
  pop('간식으로 바꿀까?','<p class="bubble">'+esc(item.name)+' · 🍪 '+item.cost+'개</p><div class="buttons"><button id="redeem" class="primary">교환 확정</button><button onclick="snackShop()">다시 고르기</button></div>');
  $('redeem').onclick=e=>{e.currentTarget.disabled=true;
    changeSnacks(data=>{const current=data.menu.find(x=>x.id===id);
      if(!current||current.name!==item.name||current.cost!==item.cost)return '보상이 바뀌었어. 다시 골라줘.';
      if(snackTotals(items(),data.history).balance<current.cost)return '아직 간식이 조금 더 필요해.';
      data.history.push({...current,at:Date.now()});return '교환했어! '+current.name+', 즐겁게 다녀와.'})};
}
window.addEventListener('storage',e=>{if(e.key===snackKey)render()});
