// 움직이는 모모(SVG 인형): 부위별(머리·귀·눈·입·몸·다리·꼬리)로 나눠 그려서 표정과 동작을 바꾼다.
// momoPup(표정, 동작) → svg 문자열. 표정: normal·happy·sad·sleep·eat·dizzy, 동작: idle·walk·jump·sulk·scratch·shake·eat·sleep·spin
// 비숑 모모(하얀 곱슬 털·동그란 안경·올리브 조끼) 모습을 원래 그림에 맞춰 단순하게 옮겼다.
function momoPupHead(){
  // 구름 모양 머리: 바깥 동그라미들을 테두리로 그리고 가운데를 채워 안쪽 선을 덮는다
  const ring=[];for(let i=0;i<14;i++){const a=i/14*Math.PI*2,x=100+Math.cos(a)*44,y=76+Math.sin(a)*40;ring.push([x.toFixed(1),y.toFixed(1),(17+(i%3)*2)])}
  return ring.map(([x,y,r])=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" class="mpFurO"/>').join('')+
    ring.map(([x,y,r])=>'<circle cx="'+x+'" cy="'+y+'" r="'+(r-2.4)+'" class="mpFur"/>').join('')+'<ellipse cx="100" cy="78" rx="46" ry="42" class="mpFur"/>'+
    '<path d="M70 52 q6-6 12 0 M108 44 q6-6 12 0 M88 40 q5-5 10 0 M126 58 q5-5 10 0 M60 74 q4-5 9-1" class="mpCurl"/>';
}
function momoPupEar(side){
  const x=side<0?50:150,cs=[[0,0,14],[side*-2,15,13],[side*1,28,11]];
  return '<g class="mpEar mpEar'+(side<0?'L':'R')+'">'+cs.map(([dx,dy,r])=>'<circle cx="'+(x+dx)+'" cy="'+(84+dy)+'" r="'+r+'" class="mpFurO"/>').join('')+cs.map(([dx,dy,r])=>'<circle cx="'+(x+dx)+'" cy="'+(84+dy)+'" r="'+(r-2.4)+'" class="mpFur2"/>').join('')+'</g>';
}
function momoPupFace(ex){
  const eyes={
    normal:'<g class="mpBlink"><ellipse cx="83" cy="86" rx="3.4" ry="4.4" class="mpInk"/><ellipse cx="117" cy="86" rx="3.4" ry="4.4" class="mpInk"/><circle cx="84.3" cy="84.4" r="1.2" fill="#fff"/><circle cx="118.3" cy="84.4" r="1.2" fill="#fff"/></g>',
    happy:'<path d="M77 88 q6-7 12 0 M111 88 q6-7 12 0" class="mpLine"/>',
    sad:'<path d="M77 85 q6 5 12 2 M111 87 q6 3 12-2" class="mpLine"/><path d="M75 74 l12 4 M125 74 l-12 4" class="mpLine thin"/>',
    sleep:'<path d="M77 88 q6 4 12 0 M111 88 q6 4 12 0" class="mpLine"/>',
    eat:'<path d="M77 88 q6-7 12 0 M111 88 q6-7 12 0" class="mpLine"/>',
    dizzy:'<path d="M78 82 l9 9 M87 82 l-9 9 M113 82 l9 9 M122 82 l-9 9" class="mpLine thin"/>'
  }[ex]||'';
  const mouth={
    normal:'<path d="M94 104 q6 5 12 0" class="mpLine thin"/>',
    happy:'<path d="M92 103 q8 13 16 0 z" class="mpMouth"/><path d="M96 108 q4 4 8 0" fill="#f08a8a"/>',
    sad:'<path d="M93 109 q7-6 14 0" class="mpLine thin"/>',
    sleep:'<path d="M96 105 q4 2 8 0" class="mpLine thin"/>',
    eat:'<g class="mpChomp"><path d="M92 103 q8 10 16 0 z" class="mpMouth"/></g>',
    dizzy:'<path d="M93 106 q3-3 6 0 q3 3 6 0 q3-3 6 0" class="mpLine thin"/>'
  }[ex]||'';
  return '<ellipse cx="72" cy="100" rx="8" ry="4.5" class="mpCheek"/><ellipse cx="128" cy="100" rx="8" ry="4.5" class="mpCheek"/>'+
    eyes+'<ellipse cx="100" cy="97" rx="5" ry="3.6" class="mpInk"/>'+mouth+
    '<circle cx="83" cy="86" r="13" class="mpGlass"/><circle cx="117" cy="86" r="13" class="mpGlass"/><path d="M96 84 q4-3 8 0 M70 83 l-9-3 M130 83 l9-3" class="mpGlassL"/>'+
    (ex==='sad'?'<path class="mpTearD" d="M74 96 q-3 6 0 9 q3-3 0-9z" fill="#7cc4f2"/>':'');
}
function momoPup(ex='normal',act='idle'){
  const leg=(cls,x,y,h,back)=>'<g class="mpLeg '+cls+'"><rect x="'+(x-9)+'" y="'+y+'" width="18" height="'+h+'" rx="9" class="'+(back?'mpFur2O':'mpFurO')+'"/><ellipse cx="'+x+'" cy="'+(y+h-3)+'" rx="10" ry="6.5" class="'+(back?'mpFur2O':'mpFurO')+'"/>'+(back?'':'<ellipse cx="'+x+'" cy="'+(y+h-2)+'" rx="4" ry="2.4" class="mpPad"/>')+'</g>';
  return '<svg class="mp ex-'+ex+' a-'+act+'" viewBox="0 0 200 200" aria-hidden="true"><ellipse cx="100" cy="192" rx="52" ry="6" class="mpShadow"/>'+
    '<g class="mpAll">'+
      '<g class="mpTail"><circle cx="150" cy="138" r="14" class="mpFurO"/><circle cx="160" cy="128" r="10" class="mpFurO"/><circle cx="150" cy="138" r="11.6" class="mpFur"/><circle cx="160" cy="128" r="7.6" class="mpFur"/></g>'+
      leg('mpLegBL',68,156,32,1)+leg('mpLegBR',132,156,32,1)+
      '<g class="mpBody"><ellipse cx="100" cy="146" rx="40" ry="32" class="mpFurO"/><ellipse cx="100" cy="146" rx="37.6" ry="29.6" class="mpFur"/>'+
        '<path d="M70 128 q30-14 60 0 l4 30 q-34 12-68 0z" class="mpVest"/><path d="M90 122 l10 14 l10-14 z" class="mpCollar"/><path d="M74 156 q26 8 52 0" class="mpRib"/></g>'+
      leg('mpLegFL',86,160,28,0)+leg('mpLegFR',114,160,28,0)+
      '<g class="mpHead">'+momoPupHead()+momoPupEar(-1)+momoPupEar(1)+momoPupFace(ex)+'</g>'+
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
'.mpFurO{fill:#fffaf1;stroke:#5b4a3a;stroke-width:2.6}.mpFur{fill:#fffaf1}.mpFur2O{fill:#f4ead9;stroke:#5b4a3a;stroke-width:2.6}.mpFur2{fill:#f4ead9}.mpCurl{fill:none;stroke:#d9c9b0;stroke-width:2;stroke-linecap:round}'+
'.mpInk{fill:#3a2e26}.mpLine{fill:none;stroke:#3a2e26;stroke-width:3;stroke-linecap:round}.mpLine.thin{stroke-width:2.4}.mpMouth{fill:#7a3a32;stroke:#3a2e26;stroke-width:2;stroke-linejoin:round}.mpCheek{fill:#f6b8a8;opacity:.75}'+
'.mpGlass{fill:#ffffff22;stroke:#6b7a4a;stroke-width:3}.mpGlassL{fill:none;stroke:#6b7a4a;stroke-width:3;stroke-linecap:round}'+
'.mpVest{fill:#7f8b5e;stroke:#4d5636;stroke-width:2.4;stroke-linejoin:round}.mpCollar{fill:#fff;stroke:#5b4a3a;stroke-width:2}.mpRib{fill:none;stroke:#5f6a43;stroke-width:2;stroke-dasharray:3 3}.mpPad{fill:#f0a7a0}.mpShadow{fill:#0000001f}'+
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
