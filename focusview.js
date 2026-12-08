// 집중 화면: 하루 일기 앱과 같은 디자인(파란 그라데이션·큰 원형 타이머·잠깐 멈춤/완료·다른 화면 잠깐 보기).
// 집중 시간(25·50분 등)을 정하고 공부하면 자동으로 뜬다. 자유롭게 공부할 때는 공부방의 '🎯 집중 화면' 버튼으로 연다.
let fvPeek='',fvOpen='';
const fvKey=()=>s.running?s.running.start+':'+(s.running.focus?.round||0):'';
function fvTimed(){const f=s.running?.type==='공부'&&s.running.focus;return f&&!f.done&&f.until>Date.now()?f:null}
function fvShow(){if(s.running?.type!=='공부')return false;const k=fvKey();return fvTimed()?fvPeek!==k:fvOpen===k}
function fvHms(ms){const v=Math.max(0,Math.ceil(ms/1000)),h=Math.floor(v/3600),m=Math.floor(v/60)%60,sec=v%60;return (h?h+':'+String(m).padStart(2,'0'):String(m).padStart(2,'0'))+':'+String(sec).padStart(2,'0')}
function fvRender(){
  let el=$('focusView');
  if(!fvShow()){if(el)el.remove();document.body.classList.remove('fvOn');return}
  const r=s.running,f=fvTimed(),R=118,C=2*Math.PI*R;
  if(!el){el=document.createElement('div');el.id='focusView';el.className='focus-view';el.setAttribute('role','dialog');el.setAttribute('aria-label','집중 타이머');document.body.append(el)}
  document.body.classList.add('fvOn');
  el.innerHTML='<div class="fv-top"><span class="fv-tag">🎯 집중 '+(f?dur(f.len):'자유롭게')+(f&&f.round>1?' · '+f.round+'번째':'')+'</span><span class="fv-area">공부</span></div>'+
    '<p class="fv-name">'+(r.subject?esc(r.subject):'공부')+'</p>'+
    '<div class="fv-ring"><svg viewBox="0 0 260 260" aria-hidden="true"><circle cx="130" cy="130" r="'+R+'" class="fv-ring-bg"/><circle id="fvFg" cx="130" cy="130" r="'+R+'" class="fv-ring-fg" stroke-dasharray="'+C+'" stroke-dashoffset="'+C+'"/></svg>'+
    '<div class="fv-time"><b id="fvTime">00:00</b><small id="fvSub"></small></div></div>'+
    '<p class="fv-momo" id="fvMomo"></p>'+(s.note?'<p class="fv-memo">먼저 할 것 · '+esc(s.note)+'</p>':'')+
    '<div class="fv-actions"><button class="fv-btn" id="fvPause">⏸ 잠깐 멈춤</button><button class="fv-btn solid" id="fvDone">✓ 완료</button></div>'+
    '<button class="fv-peek" id="fvPeekBtn">다른 화면 잠깐 보기</button>';
  $('fvPause').onclick=()=>{fvOpen='';start('휴식')};
  $('fvDone').onclick=()=>{fvOpen='';stop()};
  $('fvPeekBtn').onclick=()=>{const k=fvKey();if(fvTimed())fvPeek=k;else fvOpen='';render()};
  fvTick();
}
function fvTick(){
  const el=$('focusView');if(!el)return;const r=s.running;if(!r)return fvRender();
  const f=fvTimed(),R=118,C=2*Math.PI*R,now=Date.now();
  let pct,txt,sub;
  if(f){const total=f.len*MINUTE,left=Math.max(0,f.until-now);pct=(total-left)/total;txt=fvHms(left);sub=clock(f.until)+'에 끝나요'}
  else{const el2=now-r.start;pct=(el2%3600000)/3600000;txt=fvHms(el2);sub=clock(r.start)+'부터 공부 중'}
  $('fvTime').textContent=txt;const mo=$('fvMomo'),line='🐶 '+fvLine(f,pct,Math.floor((now-r.start)/MINUTE));if(mo&&mo.textContent!==line)mo.textContent=line;$('fvSub').textContent=sub;$('fvFg').setAttribute('stroke-dashoffset',String(C*(1-Math.min(1,Math.max(0,pct)))));
}
// 모모 한마디: 집중 진행에 따라(시작·중간·거의 끝, 자유 공부는 공부한 시간에 따라) 성격별로
function fvLine(f,pct,mins){
  const p=typeof persona==='function'?persona():'coach';
  const ph=f?(pct<.3?'start':pct<.8?'mid':'end'):(mins<30?'free0':mins<90?'free1':'free2');
  return ({
    start:{coach:'폰은 뒤집어 두고, 첫 문제부터 가자.',warm:'천천히 시작해도 돼. 나 옆에 조용히 있을게.',kind:'집중 시작! 나도 연필 들었어!',smart:'시작 직후가 가장 산만해. 첫 5분만 버텨.'},
    mid:{coach:'좋아, 흐름 탔어. 이대로 쭉.',warm:'잘하고 있어. 지금 이 시간이 다 네 거야.',kind:'벌써 반 넘었어! 멋져!',smart:'중반 구간. 어려운 문제는 표시만 하고 넘어가.'},
    end:{coach:'거의 다 왔어. 마지막까지 집중.',warm:'조금만 더. 끝나면 꼭 쉬자.',kind:'곧 끝나! 조금만 더 힘내!',smart:'잔여 구간. 지금 푼 문제 정리까지 마무리해.'},
    free0:{coach:'시간 신경 쓰지 말고 지금 문제에만.',warm:'편하게 해. 나 여기 있어.',kind:'같이 공부하니까 좋다!',smart:'자유 모드. 50분마다 짧게 쉬는 게 효율적이야.'},
    free1:{coach:'한 시간 가까이 했어. 자세 한 번 고쳐 앉자.',warm:'오래 앉아 있었네. 어깨 한 번 펴 줘.',kind:'우와, 벌써 이렇게 했어! 대단해!',smart:'연속 '+mins+'분. 곧 휴식 타이밍이야.'},
    free2:{coach:'꽤 오래 했어. 쉬고 와야 다음 판이 잘 돼.',warm:'정말 애썼어. 이제 잠깐 쉬어도 돼.',kind:'진짜 열공왕이야! 물 한 잔 마시고 와!',smart:'연속 '+mins+'분 초과. 집중력 하락 구간, 휴식 권장.'}
  })[ph][p];
}
function openFocusView(){fvOpen=fvKey();fvPeek='';fvRender()}
const baseRenderFv=render;
render=function(){
  baseRenderFv();fvRender();
  // 공부 중일 때 집중 화면으로 돌아가는 버튼
  if(tab==='home'&&s.running?.type==='공부'&&!fvShow()){const t=$('timer');const btns=t?.closest('.card')?.querySelector('.buttons');if(btns&&!$('fvOpenBtn'))btns.insertAdjacentHTML('beforeend','<button id="fvOpenBtn" onclick="openFocusView()">🎯 집중 화면</button>')}
};
const baseTickFv=tick;
tick=function(){baseTickFv();if(fvShow()!==!!$('focusView'))fvRender();else fvTick()};
document.head.insertAdjacentHTML('beforeend','<style>'+
'.focus-view{position:fixed;inset:0;z-index:50;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:calc(24px + env(safe-area-inset-top,0px)) 24px calc(24px + env(safe-area-inset-bottom,0px));color:#fff;background:linear-gradient(160deg,#1b2448 0%,#2c4486 60%,#4467bd 100%);text-align:center}'+
'.focus-view>*{max-width:432px}.fvOn{overflow:hidden}'+
'.fv-top{display:flex;gap:8px;align-items:center}.fv-tag{font-weight:800;font-size:15px;padding:5px 12px;border-radius:999px;background:rgba(255,255,255,.16)}.fv-area{font-size:13px;opacity:.75}'+
'.fv-name{font-size:22px;font-weight:800;letter-spacing:-.02em;max-width:100%;overflow-wrap:anywhere;margin:0}'+
'.fv-ring{position:relative;width:min(72vw,280px);aspect-ratio:1}.fv-ring svg{width:100%;height:100%;transform:rotate(-90deg)}'+
'.fv-ring-bg{fill:none;stroke:rgba(255,255,255,.15);stroke-width:12}.fv-ring-fg{fill:none;stroke:#fff;stroke-width:12;stroke-linecap:round;transition:stroke-dashoffset .9s linear}'+
'.fv-time{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px}.fv-time b{font-size:clamp(48px,16vw,68px);font-weight:800;font-variant-numeric:tabular-nums;letter-spacing:-.03em;line-height:1.1}.fv-time small{font-size:14px;opacity:.8;color:#fff}'+
'.fv-momo{font-size:15px;font-weight:700;margin:0;padding:8px 14px;border-radius:14px;background:rgba(255,255,255,.12);line-height:1.45}.fv-memo{font-size:14px;opacity:.85;margin:0}.fv-actions{display:grid;grid-template-columns:1fr 1fr;gap:10px;width:100%;margin-top:6px}'+
'.fv-btn{height:54px;border-radius:16px;font-size:16px;font-weight:800;color:#fff;background:rgba(255,255,255,.14);border:1.5px solid rgba(255,255,255,.45)}.fv-btn.solid{background:#fff;color:#1b2448;border-color:#fff}'+
'.fv-peek{font-size:13px;color:#fff;opacity:.7;text-decoration:underline;padding:6px;background:none;border:0;font-weight:400}</style>');
render();
