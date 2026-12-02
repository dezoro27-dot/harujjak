// 기록 자동 보관. 기록을 복구 코드로 이 기기에서 암호화한 뒤 서버에 맡긴다(서버는 내용을 못 읽는다).
// 복구 코드만 있으면 새 휴대폰에서 되살릴 수 있다. 코드는 이 기기(harujjak-ui)에만 저장한다.
const VAULT_ALPHA='ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const vaultCode=()=>ui.vaultCode||'';
const fmtCode=c=>c.match(/.{1,4}/g).join('-');
const normCode=v=>String(v||'').toUpperCase().replace(/[^A-Z0-9]/g,'');
const validCode=c=>c.length===16&&[...c].every(x=>VAULT_ALPHA.includes(x));
function newCode(){const out=[];while(out.length<16){for(const b of crypto.getRandomValues(new Uint8Array(32)))if(b<248&&out.length<16)out.push(VAULT_ALPHA[b%31])}return out.join('')}
const enc8=new TextEncoder(),hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');
function toB64(bytes){let s='';for(let i=0;i<bytes.length;i+=0x8000)s+=String.fromCharCode(...bytes.subarray(i,i+0x8000));return btoa(s)}
const fromB64=b=>Uint8Array.from(atob(b),c=>c.charCodeAt(0));
async function vaultKeys(code){
  const id=hex(await crypto.subtle.digest('SHA-256',enc8.encode('harujjak-vault-id:'+code)));
  const base=await crypto.subtle.importKey('raw',enc8.encode(code),'PBKDF2',false,['deriveKey']);
  const key=await crypto.subtle.deriveKey({name:'PBKDF2',salt:enc8.encode('harujjak-vault-key'),iterations:150000,hash:'SHA-256'},base,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
  return {id,key};
}
async function pipeBytes(bytes,stream){return new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer())}
async function sealData(obj,key){
  let body=enc8.encode(JSON.stringify(obj)),ver=0;
  if(typeof CompressionStream==='function'){body=await pipeBytes(body,new CompressionStream('gzip'));ver=1}
  const iv=crypto.getRandomValues(new Uint8Array(12)),ct=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},key,body));
  const out=new Uint8Array(13+ct.length);out[0]=ver;out.set(iv,1);out.set(ct,13);return toB64(out);
}
async function openData(b64,key){
  const all=fromB64(b64),ver=all[0];
  let body=new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv:all.subarray(1,13)},key,all.subarray(13)));
  if(ver===1)body=await pipeBytes(body,new DecompressionStream('gzip'));
  return JSON.parse(new TextDecoder().decode(body));
}
async function vaultPost(path,body){
  if(!pushConfigured())throw Error('no server');
  const r=await fetch(PUSH_API+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
  if(!r.ok){const e=Error(path+' '+r.status);e.status=r.status;throw e}
  return r.json();
}
const backupObject=()=>({format:'harujjak-v1',exportedAt:new Date().toISOString(),data:s,snacks:readSnacks()});
let vaultBusy=false;
async function vaultUpload(mode){ // mode: 'force'=무조건, 'soon'=30분 기다리지 않고 바뀐 것만, 없음=30분 간격으로 바뀐 것만
  const force=mode==='force';
  const code=vaultCode();
  if(!code||vaultBusy||!navigator.onLine)return false;
  if(!mode&&Date.now()-(ui.vaultAt||0)<30*60000)return false;
  vaultBusy=true;
  try{
    const sig=hex(await crypto.subtle.digest('SHA-256',enc8.encode(JSON.stringify([s,readSnacks()]))));
    if(sig===ui.vaultSig&&!force){ui.vaultAt=Date.now();saveUi();return false}
    const {id,key}=await vaultKeys(code),obj=backupObject();
    await vaultPost('/vault/put',{id,blob:await sealData(obj,key),savedAt:Date.now()});
    Object.assign(ui,{vaultAt:Date.now(),vaultSig:sig,vaultErr:''});saveUi();return true;
  }catch(e){if(e.status!==429){ui.vaultErr=String(e.message||e);saveUi()}return false}
  finally{vaultBusy=false}
}
const whenText=t=>t?new Date(t).toLocaleString('ko-KR',{month:'long',day:'numeric',hour:'2-digit',minute:'2-digit'}):'아직 없음';
function vaultSettingsHtml(){
  if(!pushConfigured())return '';
  return '<div class="vaultBox"><b>기록 자동 보관</b>'+(vaultCode()?
    '<small>켜짐 · 마지막 보관 '+whenText(ui.vaultAt)+(ui.vaultErr?' · 지난번 보관 실패, 인터넷 되면 다시 할게':'')+'</small><div class="buttons"><button type="button" onclick="vaultNow()">지금 보관</button><button type="button" onclick="showVaultCode()">복구 코드 보기</button><button type="button" class="text" onclick="vaultOff()">끄기</button></div>':
    '<small>기록을 이 기기에서 잠근 뒤 서버에 맡겨둬. 휴대폰을 바꾸거나 기록이 지워져도 복구 코드로 되살릴 수 있어.</small><div class="buttons"><button type="button" class="primary" onclick="vaultOn()">자동 보관 켜기</button><button type="button" onclick="vaultRestoreForm()">복구 코드로 되살리기</button></div>')+'</div>';
}
function codeSheet(code,first){
  pop(first?'복구 코드를 꼭 적어둬':'내 복구 코드','<p class="bubble">이 코드만 있으면 새 휴대폰에서도 기록을 되살릴 수 있어. 잃어버리면 나도 서버도 되찾아줄 수 없어. 다른 사람에게는 보여주지 마.</p><div class="code" id="codeText">'+fmtCode(code)+'</div><div class="buttons"><button type="button" id="copyCode">복사하기</button></div>'+
    (first?'<label><input type="checkbox" id="wrote" style="display:inline;width:auto"> 메모장이나 종이에 적어뒀어</label><button class="primary" id="startVault" disabled>보관 시작</button>':'<button class="primary" onclick="modal.close()">확인</button>'));
  $('copyCode').onclick=async()=>{try{await navigator.clipboard.writeText(fmtCode(code));$('copyCode').textContent='복사했어!'}catch{const r=document.createRange();r.selectNodeContents($('codeText'));getSelection().removeAllRanges();getSelection().addRange(r);$('copyCode').textContent='글자를 길게 눌러 복사해줘'}};
  if(first){$('wrote').onchange=e=>{$('startVault').disabled=!e.target.checked};
    $('startVault').onclick=async()=>{$('startVault').disabled=true;$('startVault').textContent='보관하는 중…';ui.vaultCode=code;ui.vaultSig='';saveUi();
      const ok=await vaultUpload('force');
      pop(ok?'보관 시작!':'코드는 저장했어','<img class="welcome" src="back.webp" alt="앞발을 흔드는 모모"><p class="bubble">'+(ok?'첫 보관 끝! 앞으로 앱을 쓰면 30분에 한 번쯤 바뀐 기록을 알아서 맡겨둘게.':'지금은 서버에 연결이 안 됐어. 인터넷이 되면 내가 알아서 다시 보관할게.')+'</p><div class="buttons"><button class="primary" onclick="modal.close()">확인</button></div>')}}
}
function vaultOn(){codeSheet(newCode(),true)}
function showVaultCode(){codeSheet(vaultCode(),false)}
async function vaultNow(){const ok=await vaultUpload('force');pop(ok?'보관했어':'지금은 못 했어','<p class="bubble">'+(ok?'방금 기록까지 맡겨뒀어. ('+whenText(ui.vaultAt)+')':'서버에 연결이 안 되거나 방금 보관해서 잠깐 기다려야 해. 조금 뒤 다시 눌러줘.')+'</p>')}
function vaultOff(){
  pop('자동 보관을 끌까?','<p class="bubble">서버에 맡겨둔 기록을 지우고 자동 보관을 멈출게. 이 기기의 기록은 그대로야.</p><div class="buttons"><button class="primary" id="doVaultOff">끄고 지우기</button><button onclick="modal.close()">그만두기</button></div>');
  $('doVaultOff').onclick=async()=>{try{const {id}=await vaultKeys(vaultCode());await vaultPost('/vault/delete',{id})}catch{}
    ['vaultCode','vaultAt','vaultSig','vaultErr'].forEach(k=>delete ui[k]);saveUi();modal.close();render()};
}
function vaultRestoreForm(){
  pop('복구 코드로 되살리기','<form id="restoreForm"><label>복구 코드 16자리<input id="restoreCode" autocomplete="off" autocapitalize="characters" placeholder="ABCD-EFGH-JKMN-PQRS" required></label><p id="restoreErr"></p><button class="primary">찾아보기</button></form>');
  $('restoreForm').onsubmit=async e=>{e.preventDefault();const code=normCode($('restoreCode').value),err=$('restoreErr'),btn=$('restoreForm').querySelector('button');
    if(!validCode(code)){err.textContent='코드는 영어 대문자와 숫자 16자리야. 다시 확인해줘.';return}
    btn.disabled=true;btn.textContent='찾는 중…';
    try{const {id,key}=await vaultKeys(code),r=await vaultPost('/vault/get',{id});const parsed=await openData(r.blob,key);
      confirmBackup(parsed,()=>{ui.vaultCode=code;ui.vaultSig='';ui.vaultAt=0;saveUi()},'보관한');
    }catch(ex){btn.disabled=false;btn.textContent='찾아보기';err.textContent=ex.status===404?'이 코드로 맡겨둔 기록이 없어. 코드를 다시 확인해줘.':ex.name==='OperationError'?'코드가 맞지 않아서 열 수 없어.':'지금은 서버에 연결이 안 돼. 잠시 뒤 다시 해줘.'}};
}
const baseSettings4=settings;
settings=function(){baseSettings4();$('sheet').querySelector('.extra').insertAdjacentHTML('beforeend',vaultSettingsHtml())};
// 자동 보관 시점: 앱을 열고 잠시 뒤, 10분마다 확인(30분 간격으로 바뀐 것만), 앱을 내릴 때(2분 지났으면)
setTimeout(()=>vaultUpload(),5000);
setInterval(()=>vaultUpload(),10*60000);
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'&&Date.now()-(ui.vaultAt||0)>2*60000)vaultUpload('soon')});
