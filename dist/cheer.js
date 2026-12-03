// 친구 응원: 응원 링크(cheer.html#box=...)를 친구에게 보내면, 친구가 남긴 응원 한 줄을 모모가 전해준다.
// s.cheer={secret,box,name,seenAt} (secret이 있어야 읽기·지우기 가능), s.cheerMsgs=[{id,from,text,emoji,at}] 받은 응원(이 기기에도 남김).
const cheerOn=()=>!!s.cheer?.secret;
const cheerMsgs=()=>s.cheerMsgs||(s.cheerMsgs=[]);
const iGa=n=>{const c=n.charCodeAt(n.length-1)-0xAC00;return n+(c>=0&&c<11172&&c%28?'이':'가')};
function cheerSecret(){const a='ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789',out=[];for(const b of crypto.getRandomValues(new Uint8Array(64)))if(b<224&&out.length<32)out.push(a[b%56]);return out.join('')}
const cheerLink=()=>location.origin+location.pathname.replace(/[^/]*$/,'')+'cheer.html#box='+s.cheer.box;
async function cheerPost(path,body){
  if(!pushConfigured())throw Error('no server');
  const r=await fetch(PUSH_API+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
  if(!r.ok){const e=Error(path+' '+r.status);e.status=r.status;throw e}
  return r.json();
}
const cheerWhen=t=>{const d=day(new Date(t));return (d===day()?'오늘':d===addDays(day(),-1)?'어제':d.slice(5).replace('-','/'))+' '+clock(t)};
function cheerItem(m,tools){return '<div class="cheerMsg"><span class="cheerEmoji">'+esc(m.emoji)+'</span><div><p>'+esc(m.text)+'</p><small>'+esc(m.from)+' · '+cheerWhen(m.at)+'</small></div>'+(tools?'<button class="text" onclick="deleteCheer(\''+m.id+'\')">지우기</button>':'')+'</div>'}
// 응원함 만들기·링크 보내기
async function openCheer(name){
  const secret=cheerSecret(),r=await cheerPost('/cheer/open',{secret,name,deviceId:deviceId()});
  s.cheer={secret,box:r.box,name,seenAt:Date.now()};save();
}
function cheerStartForm(){
  pop('친구 응원 받기','<img class="welcome" src="back.webp" alt="'+POSE_ALT.back+'"><p class="bubble">응원 링크를 만들어서 친구나 가족에게 보내줘. 링크에 응원 한 줄을 남기면 내가 공부방에서 전해줄게. 응원은 너만 볼 수 있어.</p>'+
    '<form id="cheerStart"><label>친구들이 부를 이름<input id="cheerName" maxlength="12" required placeholder="예: 민정" value="'+esc(s.cheer?.name||ui.cheerName||'')+'"></label><p id="cheerErr" class="err"></p><button class="primary">응원 링크 만들기</button></form>');
  $('cheerStart').onsubmit=async e=>{e.preventDefault();const name=$('cheerName').value.trim(),btn=$('cheerStart').querySelector('button');if(!name)return;
    btn.disabled=true;btn.textContent='만드는 중…';
    try{await openCheer(name);ui.cheerName=name;saveUi();render();cheerShare(true)}
    catch{btn.disabled=false;btn.textContent='응원 링크 만들기';$('cheerErr').textContent='지금은 서버에 연결이 안 돼. 잠시 뒤 다시 해줘.'}};
}
function cheerShare(first){
  const link=cheerLink();
  pop(first?'응원 링크가 생겼어':'응원 링크 보내기','<p class="bubble">'+(first?'이 링크를 응원해줄 사람에게 보내줘. ':'')+'링크를 연 사람은 응원을 남기기만 할 수 있고, 받은 응원은 너만 볼 수 있어.</p><div class="code cheerLink" id="cheerLinkText">'+esc(link)+'</div>'+
    '<div class="buttons">'+(navigator.share?'<button class="primary" id="cheerShareBtn">보내기</button>':'')+'<button id="cheerCopy"'+(navigator.share?'':' class="primary"')+'>링크 복사</button><button onclick="modal.close()">닫기</button></div>'+
    (ui.push?'':'<small>하루 설정에서 앱을 닫아도 오는 알림을 켜두면, 응원이 오자마자 알려줄게.</small>'));
  if($('cheerShareBtn'))$('cheerShareBtn').onclick=()=>navigator.share({title:'하루짝 · 모모의 공부방',text:'모모 공부방에 응원 한 줄 남겨줘!',url:link}).catch(()=>{});
  $('cheerCopy').onclick=async()=>{try{await navigator.clipboard.writeText(link);$('cheerCopy').textContent='복사했어!'}catch{const r=document.createRange();r.selectNodeContents($('cheerLinkText'));getSelection().removeAllRanges();getSelection().addRange(r);$('cheerCopy').textContent='글자를 길게 눌러 복사해줘'}};
}
function cheerRenew(){
  pop('링크를 바꿀까?','<p class="bubble">지금 링크는 더 이상 응원을 받지 않고, 새 링크를 만들게. 이미 받은 응원은 그대로 남아.</p><div class="buttons"><button class="primary" id="doRenew">새 링크 만들기</button><button onclick="modal.close()">그만두기</button></div>');
  $('doRenew').onclick=async()=>{const old=s.cheer;$('doRenew').disabled=true;
    try{await cheerFetch(true);await openCheer(old.name);cheerPost('/cheer/close',{secret:old.secret}).catch(()=>{});render();cheerShare(true)}
    catch{s.cheer=old;save();pop('지금은 못 했어','<p class="bubble">서버에 연결이 안 돼. 잠시 뒤 다시 해줘.</p>')}};
}
function cheerOff(){
  pop('응원 그만 받을까?','<p class="bubble">링크를 닫아서 새 응원은 더 오지 않아. 이미 받은 응원은 이 기기에 남겨둘게.</p><div class="buttons"><button class="primary" id="doCheerOff">그만 받기</button><button onclick="modal.close()">그만두기</button></div>');
  $('doCheerOff').onclick=async()=>{await cheerFetch(true).catch(()=>{});const sec=s.cheer?.secret;delete s.cheer;save();if(sec)cheerPost('/cheer/close',{secret:sec}).catch(()=>{});modal.close();render()};
}
function deleteCheer(id){
  const m=cheerMsgs().find(x=>x.id===id);if(!m)return;
  pop('이 응원을 지울까?','<p class="bubble">'+esc(m.from)+'의 응원 “'+esc(m.text.slice(0,40))+'”을 지울게. 지우면 되돌릴 수 없어.</p><div class="buttons"><button class="primary" id="doDelCheer">지우기</button><button onclick="modal.close()">그만두기</button></div>');
  $('doDelCheer').onclick=()=>{s.cheerMsgs=cheerMsgs().filter(x=>x.id!==id);if(cheerOn()){s.cheerGone=[...new Set([...(s.cheerGone||[]),id])].slice(-200);cheerPost('/cheer/delete',{secret:s.cheer.secret,id}).then(()=>{s.cheerGone=(s.cheerGone||[]).filter(x=>x!==id);save()}).catch(()=>{})}save();modal.close();render()};
}
// 새 응원 가져오기(서버 목록을 이 기기 목록에 더한다. 지운 건 서버에서도 지웠으니 다시 안 온다)
let cheerBusy=false,cheerPending=[];
async function cheerFetch(quiet){
  if(!cheerOn()||cheerBusy||!navigator.onLine)return;
  cheerBusy=true;
  try{
    const r=await cheerPost('/cheer/list',{secret:s.cheer.secret,deviceId:deviceId()});
    // 지웠는데 서버에서 아직 못 지운 응원은 다시 넣지 않고, 서버 지우기를 다시 시도한다
    const gone=new Set(s.cheerGone||[]);
    for(const id of gone){if((r.msgs||[]).some(m=>m.id===id))cheerPost('/cheer/delete',{secret:s.cheer.secret,id}).then(()=>{s.cheerGone=(s.cheerGone||[]).filter(x=>x!==id);save()}).catch(()=>{});else s.cheerGone=s.cheerGone.filter(x=>x!==id)}
    const have=new Set(cheerMsgs().map(m=>m.id)),add=(r.msgs||[]).filter(m=>!have.has(m.id)&&!gone.has(m.id));
    if(s.cheer.gone){delete s.cheer.gone;save()}
    if(add.length){cheerMsgs().push(...add);cheerMsgs().sort((a,b)=>a.at-b.at);save();if(tab==='home'||tab==='cheer')render()}
    const fresh=cheerMsgs().filter(m=>m.at>(s.cheer.seenAt||0));
    if(fresh.length&&!quiet){cheerPending=fresh;showCheers()}
  }catch(e){if(e.status===404&&s.cheer&&!s.cheer.gone){s.cheer.gone=true;save()}}
  finally{cheerBusy=false}
}
function showCheers(){
  const list=cheerPending;if(!list.length||!cheerOn())return;
  if(tab==='cheer'){s.cheer.seenAt=Date.now();save();cheerPending=[];return}
  if(modal.open||document.hidden)return; // 창이 닫히면 다시 시도
  cheerPending=[];s.cheer.seenAt=Date.now();save();
  const names=[...new Set(list.map(m=>m.from))],who=names.length>1?iGa(names[0]).slice(0,-1)+' 말고도 '+(names.length-1)+'명이':iGa(names[0]);
  const studying=s.running?.type==='공부';
  pop('💌 응원이 왔어','<img class="welcome" src="back.webp" alt="'+POSE_ALT.back+'"><p class="bubble">'+esc(who)+' 응원을 남겼어! 내가 잘 받아왔어.</p><div class="cheerList">'+list.slice(-3).reverse().map(m=>cheerItem(m)).join('')+'</div>'+(list.length>3?'<small>외 '+(list.length-3)+'개 더 있어.</small>':'')+
    '<div class="buttons">'+(studying?'<button class="primary" onclick="modal.close()">고마워, 계속 할게</button>':'<button class="primary" id="cheerGo">힘내서 공부 시작</button><button onclick="modal.close()">고마워</button>')+'<button class="text" onclick="tab=\'cheer\';modal.close();render();scrollTo(0,0)">모두 보기</button></div>');
  if($('cheerGo'))$('cheerGo').onclick=()=>{modal.close();start('공부')};
}
modal.addEventListener('close',()=>setTimeout(showCheers,400));
// 받은 응원 화면
function cheerView(){
  const all=[...cheerMsgs()].reverse();
  const line=!cheerOn()?(all.length?'응원 링크는 닫혀 있어. 받은 응원은 여기 그대로 있어.':'응원 링크를 만들어서 보내면, 친구가 남긴 응원을 내가 전해줄게.'):s.cheer.gone?'응원 링크가 오래 쓰이지 않아서 닫혔어. 새 링크를 만들어줘.':all.length?'지금까지 응원 '+all.length+'개 받았어. 힘들 때 꺼내 봐.':'아직 온 응원이 없어. 링크를 한 명에게만 먼저 보내볼까?';
  return '<button class="text back" onclick="tab=\'home\';render()">← 공부방</button>'+header('받은 응원')+
    '<section class="card momo"><img src="back.webp" alt="'+POSE_ALT.back+'"><div><p class="bubble">'+line+'</p><div class="buttons">'+(cheerOn()&&!s.cheer.gone?'<button class="primary" onclick="cheerShare()">링크 보내기</button>':'<button class="primary" onclick="cheerStartForm()">응원 링크 만들기</button>')+'</div></div></section>'+
    (all.length?'<section class="card"><h2>응원 '+all.length+'개</h2><div class="cheerList">'+all.map(m=>cheerItem(m,true)).join('')+'</div></section>':'');
}
function cheerCard(){
  const recent=cheerMsgs().filter(m=>m.at>Date.now()-7*86400000);
  if(!recent.length)return '';const m=recent[recent.length-1];
  return '<section class="card cheerCard row"><div><h3>💌 받은 응원 · 이번 주 '+recent.length+'개</h3><small>'+esc(m.emoji)+' '+esc(m.from)+': '+esc(m.text.length>34?m.text.slice(0,34)+'…':m.text)+'</small></div><button onclick="tab=\'cheer\';render();scrollTo(0,0)">보기</button></section>';
}
function cheerSettingsHtml(){
  if(!pushConfigured())return '';
  return '<div class="vaultBox cheerBox"><b>친구 응원</b>'+(cheerOn()?
    '<small>'+(s.cheer.gone?'링크가 닫혔어. 새 링크를 만들어줘.':'켜짐 · '+esc(s.cheer.name)+'(으)로 받는 중 · 받은 응원 '+cheerMsgs().length+'개')+'</small><div class="buttons">'+(s.cheer.gone?'<button type="button" class="primary" onclick="cheerRenew()">새 링크 만들기</button>':'<button type="button" onclick="cheerShare()">링크 보내기</button><button type="button" onclick="tab=\'cheer\';modal.close();render();scrollTo(0,0)">받은 응원</button><button type="button" class="text" onclick="cheerRenew()">링크 바꾸기</button>')+'<button type="button" class="text" onclick="cheerOff()">그만 받기</button></div>':
    '<small>링크를 친구나 가족에게 보내면, 남겨준 응원을 모모가 전해줘.</small><div class="buttons"><button type="button" class="primary" onclick="cheerStartForm()">응원 링크 만들기</button>'+(cheerMsgs().length?'<button type="button" onclick="tab=\'cheer\';modal.close();render();scrollTo(0,0)">받은 응원 '+cheerMsgs().length+'개</button>':'')+'</div>')+'</div>';
}
// 기존 화면에 덧붙이기
const baseSettings7=settings;
settings=function(){baseSettings7();$('sheet').querySelector('.extra')?.insertAdjacentHTML('beforeend',cheerSettingsHtml())};
if(new URLSearchParams(location.search).get('view')==='cheer'){tab='cheer';history.replaceState(null,'',location.pathname)}
const baseRender10=render;
render=function(){
  if(tab==='cheer'){app.innerHTML=cheerView();document.querySelectorAll('[data-tab]').forEach(b=>b.classList.remove('selected'));return}
  baseRender10();
  if(tab==='home'){const c=cheerCard(),w=document.querySelector('.wrongCard');if(c&&w)w.insertAdjacentHTML('beforebegin',c)}
};
setTimeout(()=>cheerFetch(),2500);
setInterval(()=>{if(!document.hidden)cheerFetch()},3*60000);
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')cheerFetch()});
render();
