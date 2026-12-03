// 오답 사진: 문제 사진을 오답에 붙인다. 사진은 용량이 커서 s(localStorage)가 아니라 이 기기의 IndexedDB('harujjak-photos')에 둔다.
// 오답에는 사진 id만 w.photos=[...]로 적는다. 백업 파일에는 사진도 같이 담고, 서버 자동 보관(2MB 한도)에는 넣지 않는다.
const PHOTO_MAX=3,PHOTO_SIDE=1600,PHOTO_Q=0.8;
let photoDb=null;const photoUrls=new Map();
function openPhotos(){return photoDb||(photoDb=new Promise((ok,no)=>{const r=indexedDB.open('harujjak-photos',1);r.onupgradeneeded=()=>r.result.createObjectStore('p');r.onsuccess=()=>ok(r.result);r.onerror=()=>{photoDb=null;no(r.error)}}))}
async function photoReq(mode,fn){const db=await openPhotos();return new Promise((ok,no)=>{const t=db.transaction('p',mode),req=fn(t.objectStore('p'));t.oncomplete=()=>ok(req.result);t.onerror=t.onabort=()=>no(t.error)})}
const photoGet=id=>photoReq('readonly',st=>st.get(id));
const photoPut=(id,blob)=>photoReq('readwrite',st=>st.put(blob,id));
const photoDel=id=>{const u=photoUrls.get(id);if(u){URL.revokeObjectURL(u);photoUrls.delete(id)}return photoReq('readwrite',st=>st.delete(id)).catch(()=>{})};
const newPhotoId=()=>'p'+Date.now().toString(36)+Math.random().toString(36).slice(2,7);
async function photoUrl(id){if(photoUrls.has(id))return photoUrls.get(id);const b=await photoGet(id).catch(()=>null);if(!b)return '';const u=URL.createObjectURL(b);photoUrls.set(id,u);return u}
const allPhotoIds=()=>wrongList().flatMap(w=>w.photos||[]);
// 긴 쪽을 1600px로 줄이고 JPEG로 저장(글씨는 읽히고 한 장 200~400KB 정도)
function shrinkPhoto(file){
  return new Promise((ok,no)=>{const src=URL.createObjectURL(file),img=new Image();
    img.onload=()=>{URL.revokeObjectURL(src);const k=Math.min(1,PHOTO_SIDE/Math.max(img.naturalWidth,img.naturalHeight)),c=document.createElement('canvas');
      c.width=Math.round(img.naturalWidth*k);c.height=Math.round(img.naturalHeight*k);const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(img,0,0,c.width,c.height);
      c.toBlob(b=>b?ok(b):no(Error('blob')),'image/jpeg',PHOTO_Q)};
    img.onerror=()=>{URL.revokeObjectURL(src);no(Error('decode'))};img.src=src});
}
// 화면의 <img data-photo>에 사진 채우기
function fillPhotos(root=document){
  root.querySelectorAll('img[data-photo]:not([src])').forEach(async el=>{const u=await photoUrl(el.dataset.photo);
    if(u)el.src=u;else{el.closest('.photoThumb')?.classList.add('missing');el.removeAttribute('data-photo');el.alt='이 기기에 없는 사진'}});
}
// 오답 적기/고치기 창에 사진 칸 덧붙이기
let formPhotos=[];
const baseWrongForm=wrongForm;
wrongForm=function(id){
  baseWrongForm(id);
  const w=id?wrongList().find(x=>x.id===id):null,f=$('wrongForm'),btn=f.querySelector('button.primary'),text=$('wText');
  formPhotos=(w?.photos||[]).map(pid=>({id:pid}));
  text.removeAttribute('required');
  btn.insertAdjacentHTML('beforebegin','<div class="photoField"><b>문제 사진 (선택, '+PHOTO_MAX+'장까지)</b><div class="photoRow" id="wPhotos"></div><label class="photoAdd" id="wPhotoAdd">📷 사진 붙이기<input type="file" accept="image/*" multiple id="wPhotoIn" hidden></label><small id="wPhotoMsg" class="photoMsg"></small></div>');
  const msg=t=>{$('wPhotoMsg').textContent=t};
  drawFormPhotos();
  $('wPhotoIn').onchange=async e=>{
    const files=[...e.target.files];e.target.value='';
    const room=PHOTO_MAX-formPhotos.length;if(files.length>room)msg('사진은 '+PHOTO_MAX+'장까지야. 앞의 '+room+'장만 붙일게.');else msg('사진 줄이는 중…');
    let failed=0;for(const file of files.slice(0,room)){try{const blob=await shrinkPhoto(file);formPhotos.push({id:newPhotoId(),blob,url:URL.createObjectURL(blob)})}catch{failed++}}
    if(failed)msg('열 수 없는 사진이 '+failed+'장 있었어. 다른 사진으로 해줘.');else if(files.length<=room)msg('');
    drawFormPhotos();
  };
  const baseSubmit=f.onsubmit;
  f.onsubmit=async e=>{
    e.preventDefault();
    if(!text.value.trim()){if(!formPhotos.length){msg('문제를 적거나 사진을 붙여줘.');text.focus();return}text.value='사진 오답 · '+day().slice(5).replace('-','/')}
    btn.disabled=true;
    try{for(const p of formPhotos)if(p.blob){await photoPut(p.id,p.blob);photoUrls.set(p.id,p.url);delete p.blob}}
    catch{btn.disabled=false;msg('사진을 저장하지 못했어. 휴대폰 저장공간을 확인해줘.');return}
    const before=new Set(wrongList().map(x=>x.id));
    baseSubmit(e);
    const target=w||wrongList().find(x=>!before.has(x.id));if(!target)return;
    const old=target.photos||[],now=formPhotos.map(p=>p.id);
    if(now.length)target.photos=now;else delete target.photos;
    save();old.filter(x=>!now.includes(x)).forEach(photoDel);render();
    if(now.length)try{navigator.storage?.persist?.()}catch{}
  };
};
function drawFormPhotos(){
  const row=$('wPhotos');if(!row)return;
  row.innerHTML=formPhotos.map((p,i)=>'<span class="photoThumb"><img '+(p.url?'src="'+p.url+'"':'data-photo="'+p.id+'"')+' alt="붙인 사진 '+(i+1)+'"><button type="button" class="photoX" aria-label="사진 '+(i+1)+' 빼기" onclick="formPhotos.splice('+i+',1);drawFormPhotos()">×</button></span>').join('');
  $('wPhotoAdd').hidden=formPhotos.length>=PHOTO_MAX;
  fillPhotos(row);
}
// 오답 목록에 사진 작게 보여주기
const baseWrongItem=wrongItem;
wrongItem=function(w,mode){
  const html=baseWrongItem(w,mode),ph=w.photos||[];if(!ph.length)return html;
  const row='<div class="photoRow">'+ph.map((id,i)=>'<button type="button" class="photoThumb" onclick="viewPhoto(\''+w.id+'\','+i+')" aria-label="문제 사진 '+(i+1)+' 크게 보기"><img data-photo="'+id+'" alt="문제 사진 '+(i+1)+'"></button>').join('')+'</div>';
  return html.replace('<div class="buttons">',row+'<div class="buttons">');
};
// 크게 보기(두 손가락으로 확대 가능, 여러 장이면 넘기기)
async function viewPhoto(wid,i){
  const w=wrongList().find(x=>x.id===wid),ph=w?.photos||[];if(!ph[i])return;
  const u=await photoUrl(ph[i]);if(!u)return;
  document.querySelector('.photoView')?.remove();
  document.body.insertAdjacentHTML('beforeend','<div class="photoView" role="dialog" aria-label="문제 사진"><img src="'+u+'" alt="'+esc(w.text)+' 사진"><div class="photoBar">'+
    (ph.length>1?'<button type="button" '+(i?'':'disabled')+' onclick="viewPhoto(\''+wid+'\','+(i-1)+')">‹ 이전</button><span>'+(i+1)+' / '+ph.length+'</span><button type="button" '+(i<ph.length-1?'':'disabled')+' onclick="viewPhoto(\''+wid+'\','+(i+1)+')">다음 ›</button>':'<span>'+esc(w.text)+'</span>')+
    '<button type="button" class="photoClose" onclick="this.closest(\'.photoView\').remove()">닫기</button></div></div>');
}
document.addEventListener('keydown',e=>{if(e.key==='Escape')document.querySelector('.photoView')?.remove()});
// 오답을 지우면 사진도 지운다
const baseDeleteWrong=deleteWrong;
deleteWrong=function(id){
  const ph=[...(wrongList().find(x=>x.id===id)?.photos||[])];
  baseDeleteWrong(id);
  const b=$('delWrong');if(!b||!ph.length)return;const go=b.onclick;b.onclick=()=>{go();ph.forEach(photoDel)};
};
// 백업 파일에 사진도 담기
const blobToDataUrl=b=>new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=()=>no(r.error);r.readAsDataURL(b)});
const baseDownloadBackup=downloadBackup;
downloadBackup=async function(){
  const ids=allPhotoIds();if(!ids.length)return baseDownloadBackup();
  const photos={};for(const id of ids){const b=await photoGet(id).catch(()=>null);if(b)photos[id]=await blobToDataUrl(b)}
  const blob=new Blob([JSON.stringify({format:'harujjak-v1',exportedAt:new Date().toISOString(),data:s,snacks:readSnacks(),photos})],{type:'application/json'});
  const url=URL.createObjectURL(blob),link=document.createElement('a');
  link.href=url;link.download='하루짝-기록-'+day()+'.json';link.click();
  setTimeout(()=>URL.revokeObjectURL(url),2000);
};
// 백업을 불러올 때 사진도 이 기기에 넣기
const baseConfirmBackup=confirmBackup;
confirmBackup=function(parsed,afterApply,verb){
  baseConfirmBackup(parsed,afterApply,verb);
  const b=$('doImport');if(!b)return;
  const data=parsed?.format==='harujjak-v1'?parsed.data:parsed,refs=(data?.wrong||[]).flatMap(w=>w.photos||[]).length;
  const photos=parsed?.photos&&typeof parsed.photos==='object'?Object.entries(parsed.photos).filter(([k,v])=>typeof v==='string'&&v.startsWith('data:image/')):[];
  const bubble=$('sheet').querySelector('.bubble');
  if(photos.length)bubble.insertAdjacentHTML('beforeend',' 오답 사진 '+photos.length+'장도 같이 옮길게.');
  else if(refs)bubble.insertAdjacentHTML('beforeend',' 오답 사진은 이 백업에 없어서, 이 기기에 없는 사진은 빈 칸으로 보여.');
  if(!photos.length)return;
  const go=b.onclick;
  b.onclick=async()=>{b.disabled=true;b.textContent='사진 옮기는 중…';
    let fail=0;for(const [id,url] of photos){try{await photoPut(id,await (await fetch(url)).blob())}catch{fail++}}
    try{navigator.storage?.persist?.()}catch{}
    go();
    if(fail)$('sheet')?.querySelector('.bubble')?.insertAdjacentHTML('beforeend',' 다만 오답 사진 '+fail+'장은 옮기지 못했어. 휴대폰 저장공간을 확인하고 다시 불러와줘.')};
};
// 자동 보관 칸에 사진은 안 들어간다고 알려주기
const baseSettings5=settings;
settings=function(){baseSettings5();const box=$('sheet').querySelector('.vaultBox');if(box&&allPhotoIds().length)box.insertAdjacentHTML('beforeend','<small>오답 사진은 용량이 커서 자동 보관에 들어가지 않아. 사진까지 옮기려면 ‘기록 백업 받기’로 파일을 받아둬.</small>')};
const baseRender8=render;
render=function(){baseRender8();fillPhotos()};
render();
