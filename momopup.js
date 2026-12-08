// 움직이는 모모(SVG 인형): 부위별(머리·귀·눈·입·몸·다리·꼬리)로 나눠 그려서 표정과 동작을 바꾼다.
// momoPup(표정, 동작) → svg 문자열. 표정: normal·happy·sad·sleep·eat·dizzy, 동작: idle·walk·jump·sulk·scratch·shake·eat·sleep·spin
// 비숑 모모(하얀 곱슬 털·동그란 안경·올리브 조끼) 모습을 원래 그림에 맞춰 단순하게 옮겼다.
function momoPupCloud(cx,cy,rx,ry,n,r0,cls,inner){
  // 뭉게뭉게 털 덩어리: 바깥 동그라미에 테두리, 안쪽은 같은 색으로 덮어서 바깥 굴곡만 남긴다
  const c=[];for(let i=0;i<n;i++){const a=i/n*Math.PI*2,r=r0+((i*7)%3)*1.6;c.push([(cx+Math.cos(a)*rx).toFixed(1),(cy+Math.sin(a)*ry).toFixed(1),r])}
  return c.map(([x,y,r])=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" class="'+cls+'O"/>').join('')+c.map(([x,y,r])=>'<circle cx="'+x+'" cy="'+y+'" r="'+(r-2.2)+'" class="'+cls+'"/>').join('')+
    '<ellipse cx="'+cx+'" cy="'+cy+'" rx="'+rx+'" ry="'+ry+'" class="'+cls+'"/>'+(inner||'');
}
function momoPupHead(){
  // 원래 그림처럼 큰 구름 머리 + 안쪽 곱슬 결
  const curls=[[64,48],[86,36],[112,34],[136,46],[150,68],[54,72],[76,60],[100,52],[124,60],[146,90],[52,96],[66,30],[132,28],[100,24]]
    .map(([x,y])=>'<path d="M'+x+' '+y+' q5-6 10 0 q-2 5-6 3" class="mpCurl"/>').join('');
  return momoPupCloud(100,72,54,46,24,14,'mpFur',curls);
}
function momoPupEar(side){
  // 얼굴 옆으로 늘어진 몽실몽실 귀(머리 털과 이어 보이게)
  const x=side<0?50:150;
  return '<g class="mpEar mpEar'+(side<0?'L':'R')+'">'+momoPupCloud(x,104,13,16,9,9,'mpFur','<path d="M'+(x-5)+' 100 q5-5 10 0 M'+(x-4)+' 112 q4-4 8 0" class="mpCurl"/>')+'</g>';
}
function momoPupFace(ex){
  const eyes={
    normal:'<g class="mpBlink"><ellipse cx="84" cy="96" rx="4.6" ry="5.2" class="mpInk"/><ellipse cx="116" cy="96" rx="4.6" ry="5.2" class="mpInk"/><circle cx="85.6" cy="94.2" r="1.6" fill="#fff"/><circle cx="117.6" cy="94.2" r="1.6" fill="#fff"/></g>',
    happy:'<path d="M78 98 q6-7 12 0 M110 98 q6-7 12 0" class="mpLine"/>',
    sad:'<path d="M78 95 q6 5 12 2 M110 97 q6 3 12-2" class="mpLine"/><path d="M77 84 l11 4 M123 84 l-11 4" class="mpLine thin"/>',
    sleep:'<path d="M78 97 q6 4 12 0 M110 97 q6 4 12 0" class="mpLine"/>',
    eat:'<path d="M78 98 q6-7 12 0 M110 98 q6-7 12 0" class="mpLine"/>',
    dizzy:'<path d="M79 92 l9 9 M88 92 l-9 9 M112 92 l9 9 M121 92 l-9 9" class="mpLine thin"/>'
  }[ex]||'';
  const mouth={
    normal:'<path d="M94 110 q3 3 6 0 q3 3 6 0" class="mpLine thin"/>',
    happy:'<path d="M93 109 q7 12 14 0 z" class="mpMouth"/><path d="M96.5 113 q3.5 3.5 7 0" fill="#f08a8a"/>',
    sad:'<path d="M94 114 q6-5 12 0" class="mpLine thin"/>',
    sleep:'<path d="M95 111 q2.5 2 5 0 q2.5 2 5 0" class="mpLine thin"/>',
    eat:'<g class="mpChomp"><path d="M93 109 q7 10 14 0 z" class="mpMouth"/></g>',
    dizzy:'<path d="M93 112 q3-3 6 0 q3 3 6 0 q3-3 6 0" class="mpLine thin"/>'
  }[ex]||'';
  return '<ellipse cx="70" cy="106" rx="9" ry="5.5" class="mpCheek"/><ellipse cx="130" cy="106" rx="9" ry="5.5" class="mpCheek"/>'+
    eyes+'<path d="M95 102.5 q5-2.6 10 0 q-1.4 5-5 5.6 q-3.6-.6-5-5.6z" class="mpInk"/>'+mouth+
    '<circle cx="82" cy="95" r="15" class="mpGlass"/><circle cx="118" cy="95" r="15" class="mpGlass"/><path d="M97 92 q3-3 6 0 M67 92 l-8-3 M133 92 l8-3" class="mpGlassL"/>'+
    (ex==='sad'?'<path class="mpTearD" d="M74 104 q-3 6 0 9 q3-3 0-9z" fill="#7cc4f2"/>':'');
}
function momoPup(ex='normal',act='idle'){
  // 뒷다리(엉덩이 옆 동그란 털), 앞발(몸 앞, 발바닥 젤리 보이게)
  const paw=(cls,x,y,back)=>'<g class="mpLeg '+cls+'">'+momoPupCloud(x,y,9,11,8,7,back?'mpFur2':'mpFur','')+(back?'':'<ellipse cx="'+x+'" cy="'+(y+4)+'" rx="4.2" ry="3.4" class="mpPad"/><circle cx="'+(x-4.5)+'" cy="'+(y-2.5)+'" r="1.7" class="mpPad"/><circle cx="'+x+'" cy="'+(y-4.5)+'" r="1.7" class="mpPad"/><circle cx="'+(x+4.5)+'" cy="'+(y-2.5)+'" r="1.7" class="mpPad"/>')+'</g>';
  return '<svg class="mp ex-'+ex+' a-'+act+'" viewBox="0 0 200 200" aria-hidden="true"><ellipse cx="100" cy="193" rx="50" ry="6" class="mpShadow"/>'+
    '<g class="mpAll">'+
      '<g class="mpTail">'+momoPupCloud(146,150,10,10,8,8,'mpFur','')+'</g>'+
      paw('mpLegBL',70,176,1)+paw('mpLegBR',130,176,1)+
      '<g class="mpBody">'+momoPupCloud(100,156,32,24,14,9,'mpFur','')+
        '<path d="M76 140 q24-10 48 0 l3 24 q-27 10-54 0z" class="mpShirt"/>'+
        '<path d="M78 141 q22-8 44 0 l2 22 q-24 9-48 0z M92 138 l8 16 l8-16" class="mpVest"/>'+
        '<path d="M90 137 l-7 8 l10 2z M110 137 l7 8 l-10 2z" class="mpCollar"/>'+
        '<path d="M80 160 q20 7 40 0" class="mpRib"/></g>'+
      paw('mpLegFL',86,178,0)+paw('mpLegFR',114,178,0)+
      '<g class="mpHead">'+momoPupEar(-1)+momoPupEar(1)+momoPupHead()+momoPupFace(ex)+'</g>'+
    '</g></svg>';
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
'.mp{width:100%;height:auto;display:block;overflow:visible}.mp *{transform-box:fill-box}'+
'.mpFurO{fill:#fffaf0;stroke:#8a7360;stroke-width:2.2}.mpFur{fill:#fffaf0}.mpFur2O{fill:#f6eee0;stroke:#8a7360;stroke-width:2.2}.mpFur2{fill:#f6eee0}.mpCurl{fill:none;stroke:#eadfcd;stroke-width:1.6;stroke-linecap:round}.mpShirt{fill:#f7efe0;stroke:#8a7360;stroke-width:1.8}'+
'.mpInk{fill:#3a2e26}.mpLine{fill:none;stroke:#3a2e26;stroke-width:3;stroke-linecap:round}.mpLine.thin{stroke-width:2.4}.mpMouth{fill:#7a3a32;stroke:#3a2e26;stroke-width:2;stroke-linejoin:round}.mpCheek{fill:#f7b4a0;opacity:.7}'+
'.mpGlass{fill:#ffffff18;stroke:#68764a;stroke-width:2.6}.mpGlassL{fill:none;stroke:#68764a;stroke-width:2.6;stroke-linecap:round}'+
'.mpVest{fill:#7d8a5a;stroke:#56603c;stroke-width:1.8;stroke-linejoin:round}.mpCollar{fill:#fffdf8;stroke:#8a7360;stroke-width:1.6;stroke-linejoin:round}.mpRib{fill:none;stroke:#5f6a43;stroke-width:1.6;stroke-dasharray:2.5 2.5}.mpPad{fill:#f2a99d}.mpShadow{fill:#0000001f}'+
// 기본: 숨쉬기·눈 깜빡·꼬리 흔들기
'.mpAll{transform-origin:50% 100%;animation:mpBreath 2.6s ease-in-out infinite}.mpBlink{transform-origin:center;animation:mpBlink 4.2s infinite}.mpTail{transform-origin:0% 100%;animation:mpWag .35s ease-in-out infinite alternate}.mpHead{transform-origin:50% 90%}.mpEarL{transform-origin:70% 10%}.mpEarR{transform-origin:30% 10%}.mpLeg{transform-origin:50% 0%}'+
// 걷기
'.a-walk .mpAll{animation:mpBob .42s ease-in-out infinite}.a-walk .mpLegFL,.a-walk .mpLegBR{animation:mpStep .42s ease-in-out infinite alternate}.a-walk .mpLegFR,.a-walk .mpLegBL{animation:mpStep .42s ease-in-out infinite alternate-reverse}.a-walk .mpEar{animation:mpFlop .42s ease-in-out infinite alternate}.a-walk .mpTail{animation-duration:.2s}'+
// 깡총깡총
'.a-jump .mpAll{animation:mpJump 1s cubic-bezier(.3,0,.4,1) infinite}.a-jump .mpEar{animation:mpFlap .5s ease-in-out infinite alternate}.a-jump .mpTail{animation-duration:.16s}'+
// 빙글빙글
'.a-spin .mpAll{animation:mpSpin 1.4s ease-in-out infinite;transform-origin:50% 60%}.a-spin .mpTail{animation-duration:.15s}'+
// 시무룩: 고개 숙이고 귀 축 처지고 꼬리 멈춤
'.a-sulk .mpAll{animation:mpSigh 3.4s ease-in-out infinite}.a-sulk .mpHead{transform:translateY(7px) rotate(-5deg)}.a-sulk .mpEarL{transform:rotate(18deg)}.a-sulk .mpEarR{transform:rotate(-18deg)}.a-sulk .mpTail{animation:none;transform:rotate(30deg) translateY(10px)}'+
// 긁적긁적: 뒷다리로 벅벅, 머리 갸웃
'.a-scratch .mpLegBR{animation:mpKick .13s linear infinite alternate}.a-scratch .mpHead{animation:mpTilt .5s ease-in-out infinite alternate}.a-scratch .mpAll{animation:mpJitter .26s linear infinite}.a-scratch .mpTail{animation:none}'+
// 털기(목욕 뒤)
'.a-shake .mpAll{animation:mpShake .11s linear infinite alternate}.a-shake .mpEar{animation:mpFlap .11s linear infinite alternate}'+
// 먹기: 고개 끄덕끄덕 + 냠냠
'.a-eat .mpHead{animation:mpNom .38s ease-in-out infinite alternate}.mpChomp{transform-origin:50% 0%;animation:mpChomp .19s linear infinite alternate}'+
// 잠: 천천히 숨쉬고 고개 기울임
'.a-sleep .mpAll{animation:mpBreath 3.6s ease-in-out infinite}.a-sleep .mpHead{transform:rotate(-8deg) translateY(4px)}.a-sleep .mpTail{animation:none}'+
'.ex-sad .mpTearD{animation:mpTear 1.8s ease-in infinite}'+
'@keyframes mpBreath{0%,100%{transform:scale(1,1)}50%{transform:scale(1.015,1.03)}}@keyframes mpBlink{0%,92%,100%{transform:scaleY(1)}95%{transform:scaleY(.1)}}@keyframes mpWag{from{transform:rotate(-14deg)}to{transform:rotate(16deg)}}'+
'@keyframes mpBob{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}}@keyframes mpStep{from{transform:rotate(-16deg)}to{transform:rotate(16deg)}}@keyframes mpFlop{from{transform:rotate(-8deg)}to{transform:rotate(8deg)}}'+
'@keyframes mpJump{0%,100%{transform:translateY(0) scale(1.06,.92)}15%{transform:translateY(0) scale(.95,1.06)}45%{transform:translateY(-26px) scale(1,1)}75%{transform:translateY(0) scale(1.06,.92)}}@keyframes mpFlap{from{transform:rotate(-20deg)}to{transform:rotate(14deg)}}'+
'@keyframes mpSpin{0%{transform:rotate(0)}40%{transform:rotate(-12deg) translateY(-8px)}70%{transform:rotate(370deg) translateY(-14px)}100%{transform:rotate(360deg)}}'+
'@keyframes mpSigh{0%,100%{transform:translateY(0) scale(1)}50%{transform:translateY(3px) scale(1.02,.97)}}@keyframes mpKick{from{transform:rotate(-30deg) translateX(4px)}to{transform:rotate(20deg) translateX(-2px)}}@keyframes mpTilt{from{transform:rotate(-7deg)}to{transform:rotate(6deg)}}@keyframes mpJitter{0%,100%{transform:translateX(0)}50%{transform:translateX(1.5px)}}'+
'@keyframes mpShake{from{transform:rotate(-7deg)}to{transform:rotate(7deg)}}@keyframes mpNom{from{transform:translateY(0) rotate(0)}to{transform:translateY(8px) rotate(4deg)}}@keyframes mpChomp{from{transform:scaleY(1)}to{transform:scaleY(.3)}}@keyframes mpTear{0%{transform:translateY(0);opacity:0}25%{opacity:1}100%{transform:translateY(20px);opacity:0}}'+
'@media(prefers-reduced-motion:reduce){.mp *{animation:none!important}}</style>');
