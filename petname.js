// 반려견 이름(애칭): s.petName을 정하면 화면·알림에 나오는 '모모'를 그 이름으로 바꿔 보여준다(조사도 받침에 맞춰: 가/이, 는/은, 를/을, 랑/이랑, 와/과, 야/아, 로/으로).
// 코드 속 문구는 그대로 두고 화면에 그려진 글자만 바꾼다(다른 성격 문구 장치와 같은 방식). 알림은 서버로 보내기 전에 바꾼다.
const petName=()=>{const n=String(s.petName||'').trim();return n&&n!=='모모'?n:''};
function petHasBatchim(w){const c=w.charCodeAt(w.length-1);if(c>=0xAC00&&c<=0xD7A3)return (c-0xAC00)%28;return 0}
function petRl(w){const c=w.charCodeAt(w.length-1);return c>=0xAC00&&c<=0xD7A3&&(c-0xAC00)%28===8}
function petize(str){
  const n=petName();if(!n||!str||str.indexOf('모모')<0)return str;
  const b=petHasBatchim(n);
  return str.replace(/모모(가|는|를|랑|와|야|로)?/g,(_,j)=>{
    if(!j||!b)return n+(j||'');
    return n+({가:'이',는:'은',를:'을',랑:'이랑',와:'과',야:'아',로:petRl(n)?'로':'으로'})[j];
  });
}
// 화면 글자 바꾸기(이미 바꾼 글자는 다시 건드리지 않게 기억)
const petDone=new WeakMap();
function petNode(t){
  if(!petName())return;const v=t.nodeValue;if(!v||v.indexOf('모모')<0||petDone.get(t)===v)return;
  const p=t.parentNode;if(!p||/^(SCRIPT|STYLE|TEXTAREA)$/.test(p.nodeName)||p.isContentEditable)return;
  const out=petize(v);petDone.set(t,out);if(out!==v)t.nodeValue=out;
}
function petWalk(root){
  if(!petName()||!root)return;
  if(root.nodeType===3)return petNode(root);
  const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let t;while((t=w.nextNode()))petNode(t);
  if(root.querySelectorAll)root.querySelectorAll('[alt*="모모"],[aria-label*="모모"],input[placeholder*="모모"]').forEach(el=>{for(const a of ['alt','aria-label','placeholder']){const v=el.getAttribute(a);if(v&&v.includes('모모'))el.setAttribute(a,petize(v))}});
}
new MutationObserver(ms=>{if(!petName())return;for(const m of ms){if(m.type==='characterData')petNode(m.target);else m.addedNodes.forEach(petWalk)}})
  .observe(document.body,{childList:true,subtree:true,characterData:true});
function petApplyTitle(){document.title=petName()?petize('하루짝 · 모모의 공부방'):'하루짝 · 모모의 공부방'}
// 알림: 서버로 보내는 문구도 바꾼다
if(typeof pushPost==='function'){
  const basePushPostPet=pushPost;
  pushPost=function(path,body){
    if(!petName()||path!=='/sync')return basePushPostPet(path,body);
    const fix=v=>typeof v==='string'?petize(v):Array.isArray(v)?v.map(fix):v&&typeof v==='object'&&!(v.endpoint||v.keys)?Object.fromEntries(Object.entries(v).map(([k,x])=>[k,fix(x)])):v;
    return basePushPostPet(path,{...body,shots:fix(body.shots),dailies:fix(body.dailies),weekly:fix(body.weekly),vitamin:fix(body.vitamin)});
  };
}
// ⚙ 하루 설정: 반려견 이름
const baseSettingsPet=settings;
settings=function(){
  baseSettingsPet();
  const ex=$('sheet').querySelector('.extra');if(!ex)return;
  ex.insertAdjacentHTML('afterbegin','<form id="petForm" class="petForm"><label>🐶 반려견 이름(애칭)<input id="petIn" maxlength="10" placeholder="모\u200d모" autocomplete="off" value="'+esc(s.petName||'')+'"></label><button>저장</button></form><small id="petMsg">비워두면 ‘모\u200d모’로 불러. 공부방·모모의 하루·알림에 나오는 이름이 다 바뀌어.</small>');
  $('petForm').onsubmit=e=>{e.preventDefault();
    const v=$('petIn').value.replace(/[<>"'`]/g,'').replace(/\s+/g,' ').trim().slice(0,10);
    if(v&&v!=='모모')s.petName=v;else delete s.petName;
    save();petApplyTitle();render();
    if(typeof pushSync==='function')pushSync(true);
    const nm=v||'모모';$('petMsg').textContent='✓ 이제 '+nm+(petHasBatchim(nm)?'이':'')+'라고 부를게!';
    // 이미 바뀌어 그려진 글자(메뉴 등)까지 새 이름으로 맞추려고 잠시 뒤 다시 연다
    setTimeout(()=>location.reload(),1200);
  };
};
document.head.insertAdjacentHTML('beforeend','<style>.petForm{display:flex;gap:8px;align-items:flex-end;margin:8px 0 2px}.petForm label{flex:1;margin:0}.petForm button{height:42px}</style>');
petApplyTitle();petWalk(document.body);
