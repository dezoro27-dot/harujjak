// '기타' 활동을 고르면 무엇을 하는지(샤워, 요리 등) 적게 한다. 적은 이름은 기록의 label에 남는다(기존 기록 형식 그대로).
// 자주 쓰는 이름은 s.etcRecent에 최근 것부터 6개까지 기억해 버튼으로 보여준다. 마지막에 로드해서 모모 말까지 감싼다.
const ETC_DEFAULTS=['샤워','요리','청소','운동','장보기','통화','빨래'];
const etcRecent=()=>Array.isArray(s.etcRecent)?s.etcRecent:[];
function etcRemember(label){if(!label)return;s.etcRecent=[label,...etcRecent().filter(x=>x!==label)].slice(0,6)}
function etcChips(){return [...new Set([...etcRecent(),...ETC_DEFAULTS])].slice(0,9)}
function etcCleanLabel(v){return String(v||'').replace(/\s+/g,' ').trim().slice(0,20)}
function etcForm(){
  pop('무엇을 할 거야?','<p class="bubble">'+etcVoice('ask')+'</p><form id="etcForm"><label>하는 일<input id="etcLabel" maxlength="20" placeholder="예: 샤워, 요리" autocomplete="off"></label>'+
    '<div class="buttons etcChips">'+etcChips().map(x=>'<button type="button" data-etc="'+esc(x)+'">'+esc(x)+'</button>').join('')+'</div>'+
    '<button class="primary">시작하기</button></form>');
  document.querySelectorAll('[data-etc]').forEach(b=>b.onclick=()=>{$('etcLabel').value=b.dataset.etc;$('etcForm').requestSubmit()});
  $('etcForm').onsubmit=e=>{e.preventDefault();const label=etcCleanLabel($('etcLabel').value);etcRemember(label);start('기타',label||undefined)};
  setTimeout(()=>$('etcLabel')?.focus(),50);
}
function etcVoice(kind,L=''){
  const p=typeof persona==='function'?persona():'coach';
  return ({
    ask:{coach:'뭐 하고 올 거야? 적어두면 나중에 하루 흐름에서 보기 쉬워.',warm:'뭐 하고 올 거야? 편하게 적어줘. 천천히 다녀와도 돼.',kind:'뭐 하러 가? 적어주면 내가 기억해둘게!',smart:'활동 이름을 적어. 하루 흐름과 분석에 그대로 남아.'},
    now:{coach:L+' 시간이구나. 끝나면 바로 이어서 하자.',warm:L+' 시간이구나. 천천히 해, 네 자리는 그대로 있어.',kind:L+' 시간! 끝나면 반갑게 다시 만나자!',smart:L+' 중. 끝나면 바로 다음 할 일로 복귀해.'}
  })[kind][p]||'';
}
// 활동 전환 창의 '기타' 버튼 → 이름 적기
const baseActivityEtc=activity;
activity=function(){
  baseActivityEtc();
  const b=[...$('sheet').querySelectorAll('button')].find(x=>x.textContent==='기타');
  if(b){b.removeAttribute('onclick');b.onclick=etcForm;b.textContent='기타…'}
};
// 공부방 위쪽 활동 칩과 모모 한마디에 적은 이름 보여주기
const baseHomeEtc=home;
home=function(){
  const html=baseHomeEtc(),r=s.running;
  return r?.type==='기타'&&r.label?html.replace('<span class="chip">기타</span>','<span class="chip">'+esc(r.label)+'</span>'):html;
};
const baseEncouragementEtc=encouragement;
encouragement=function(){
  const r=s.running;
  if(r?.type==='기타'&&r.label)return etcVoice('now',esc(r.label));
  return baseEncouragementEtc();
};
// 지난 활동 기록·일정 잡기에서도 '기타'를 고르면 이름 칸이 나온다
const baseLogFormEtc=logForm;
logForm=function(planned=false){
  baseLogFormEtc(planned);
  const kind=$('kind');if(!kind)return;
  kind.closest('label').insertAdjacentHTML('afterend','<label id="etcWrap" hidden>하는 일<input id="etcLogLabel" maxlength="20" placeholder="예: 샤워, 요리" autocomplete="off"></label>');
  const sync=()=>{$('etcWrap').style.display=kind.value==='기타'?'':'none'};kind.addEventListener('change',sync);sync();
  const form=$('log'),orig=form.onsubmit;
  form.onsubmit=e=>{
    const list=planned?s.plan:s.logs,n=list.length,label=etcCleanLabel($('etcLogLabel').value);
    orig(e);
    if(kind.value==='기타'&&label&&list.length>n){list[list.length-1].label=label;etcRemember(label);save();render()}
  };
};
// 시간 분석 '어디에 시간을 썼을까?'에서 기타를 적은 이름별로 나눠 보여준다(이름 없이 기록한 건 '이름 없음')
function etcBreakdown(n){
  const [a,b]=bounds(n),m=new Map();
  for(const x of items()){if(x.type!=='기타')continue;const v=Math.max(0,Math.min(x.end,b)-Math.max(x.start,a));if(!v)continue;const k=x.label||'';m.set(k,(m.get(k)||0)+v)}
  return [...m].map(([k,v])=>[k,Math.round(v/60000)]).filter(x=>x[1]>0).sort((x,y)=>y[1]-x[1]);
}
const baseReportEtc=report;
report=function(){
  const html=baseReportEtc();if(demo)return html;
  const rows=etcBreakdown(period);if(!rows.some(([k])=>k))return html;
  const top=rows[0][1];
  const sub='<div class="etcSplit">'+rows.map(([k,v])=>'<div class="row"><span>'+(k?esc(k):'<span class="muted">이름 없음</span>')+'</span><small>'+dur(v)+'</small></div><div class="bar thin"><i style="width:'+(v/top*100)+'%"></i></div>').join('')+'</div>';
  return html.replace(/(<div class="row"><b>기타<\/b>[^<]*<\/div><div class="bar"><i style="width:[^"]*"><\/i><\/div>)/,'$1'+sub);
};
document.head.insertAdjacentHTML('beforeend','<style>.etcSplit{margin:-6px 0 12px 14px;padding-left:10px;border-left:2px solid #e2e4d6}.etcSplit .row{font-size:14px}.etcSplit .bar.thin i{background:#b8c4a8}.etcSplit .muted{color:#8a9283}</style>');
