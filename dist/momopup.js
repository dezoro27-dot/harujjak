// 움직이는 모모(SVG 인형): 부위별(머리·귀·눈·입·몸·다리·꼬리)로 나눠 그려서 표정과 동작을 바꾼다.
// momoPup(표정, 동작) → svg 문자열. 표정: normal·happy·sad·sleep·eat·dizzy, 동작: idle·walk·jump·sulk·scratch·shake·eat·sleep·spin
// 비숑 모모(하얀 곱슬 털·동그란 안경·올리브 조끼) 모습을 원래 그림에 맞춰 단순하게 옮겼다.
// 사용자 요청(12/8): 새로 그린 인형 대신 원래 모모 그림 4장을 쓰고, 그림 전체 움직임(통통·흔들·고개 숙임 등)만 준다.
function momoPup(ex='normal',act='idle'){
  const pose=act==='walk'?'away':ex==='happy'||ex==='eat'?'back':ex==='sad'||ex==='dizzy'?'study':'rest';
  return '<img class="mi mi-'+act+(ex==='sad'||ex==='dizzy'?' mi-sad':'')+'" src="'+pose+'.webp" alt="모모">';
}
// 상태에 맞는 표정·동작 고르기
function momoPupFor(scene,m,actId){
  if(scene==='bath')return momoPup('happy','shake');
  if(scene==='park')return momoPup('happy','walk');
  if(scene==='kinder')return momoPup('happy','jump');
  if(scene==='spa')return momoPup('sleep','idle');
  if(scene==='hotel')return momoPup('sleep','sleep');
  if(actId==='snack')return momoPup('eat','eat');
  if(actId==='toy')return momoPup('happy','spin');
  if(!m)return momoPup();
  const low=Math.min(m.clean,m.happy,m.full);
  if(low<35){if(m.clean===low)return momoPup('sad','scratch');if(m.full===low)return momoPup('dizzy','sulk');return momoPup('sad','sulk')}
  const avg=(m.clean+m.happy+m.full)/3;
  return avg>=65?momoPup('happy','jump'):momoPup('normal','idle');
}
document.head.insertAdjacentHTML('beforeend','<style>'+
'.mi{width:100%;height:auto;display:block;transform-origin:50% 100%;filter:drop-shadow(0 4px 2px #0002)}.mi-sad{filter:saturate(.55) brightness(.95) drop-shadow(0 4px 2px #0002)}'+
'.mi-idle{animation:miBreath 2.6s ease-in-out infinite}.mi-jump{animation:miJump 1s cubic-bezier(.3,0,.4,1) infinite}.mi-walk{animation:miBob .45s ease-in-out infinite}.mi-spin{animation:miSpin 1.6s ease-in-out infinite;transform-origin:50% 60%}'+
'.mi-sulk{animation:miSulk 3.4s ease-in-out infinite}.mi-scratch{animation:miScratch .22s linear infinite alternate}.mi-shake{animation:miShake .12s linear infinite alternate}.mi-eat{animation:miNom .4s ease-in-out infinite alternate}.mi-sleep{animation:miBreath 3.8s ease-in-out infinite}'+
'@keyframes miBreath{0%,100%{transform:scale(1,1)}50%{transform:scale(1.015,1.03)}}@keyframes miJump{0%,100%{transform:translateY(0) scale(1.05,.94)}15%{transform:scale(.96,1.05)}45%{transform:translateY(-22px)}75%{transform:translateY(0) scale(1.05,.94)}}'+
'@keyframes miBob{0%,100%{transform:translateY(0) rotate(-2deg)}50%{transform:translateY(-6px) rotate(2deg)}}@keyframes miSpin{0%{transform:rotate(0)}40%{transform:rotate(-10deg) translateY(-6px)}70%{transform:rotate(370deg) translateY(-12px)}100%{transform:rotate(360deg)}}'+
'@keyframes miSulk{0%,100%{transform:rotate(-4deg) translateY(4px)}50%{transform:rotate(-7deg) translateY(7px) scale(1.01,.97)}}@keyframes miScratch{from{transform:rotate(-3deg) translateX(-1px)}to{transform:rotate(3deg) translateX(1px)}}@keyframes miShake{from{transform:rotate(-6deg)}to{transform:rotate(6deg)}}@keyframes miNom{from{transform:translateY(0) rotate(0)}to{transform:translateY(5px) rotate(3deg)}}'+
'@media(prefers-reduced-motion:reduce){.mi{animation:none!important}}</style>');
