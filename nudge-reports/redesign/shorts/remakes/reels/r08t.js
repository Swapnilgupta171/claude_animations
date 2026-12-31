// 8 Say it's expensive: a worried shop owner and Nudge, side by side (SCRIPTS-v2.md)
const S1='L\u2019OR\u00c9AL AD, 1973: FAST COMPANY',CT=1360;
const fade=(T,c,fn,dy=26)=>{const u=soft(T,WT(c),.45);if(u<=0)return;ctx.save();ctx.globalAlpha*=clamp(u*1.4);ctx.translate(0,dy*(1-u));fn();ctx.restore()};
const board=(fill,fn)=>at(540,476,1,0,()=>{for(const x of[-300,300])L(`M${x},-210 V-700`,10);box(-450,-220,900,440,20,C.brown,11);const q=R(-422,-192,844,384,10,fill,8);clip(q,()=>{dots(-422,-60,844,260,20,'rgba(5,5,5,.12)',(u,v)=>v);fn()})});
const vase=(f=C.red)=>{const q=P('M-34,-120 H34 L26,-84 C86,-52 92,40 44,96 H-44 C-92,40 -86,-52 -26,-84Z',f,9);shade(q,-95,-120,190,220);P('M-70,-4 q35,30 70,0 q35,-30 70,0',null,12,CR);glint(-44,-20,50,8)};
const words4=(n)=>[['BECAUSE',C.red],['I\u2019M',C.navy],['WORTH',C.red],['IT.',C.navy]].forEach(([w,f],i)=>{const x=-300+i*200;box(x-92,-60,184,120,14,i<n?f:CR,8);let z=62;ctx.font='900 62px Sign';const m=ctx.measureText(w).width;i<n?text(w,x,4,Math.min(z,z*156/m),CR):text('?',x,5,92,INK)});
TALK({kind:'shop',
who:{a:'O',b:'N',c:'O',d:'N',e:'O',f:'N',g:'N',h:'O',i:'N',j:'O',k:'N'},
say:{a:'My price*|scares people*|away.',b:'So say it|first.* Say,|"It\'s expensive."*',c:'That is the|worst* advice|I\'ve ever* heard.',d:'In 1973,*|L\'Or\u00e9al* opened|a hair color ad|by saying it was|the most|expensive*|in the world.',e:'On purpose?*',f:'On purpose.*|If you hide*|the price,|people find it,*|and they feel|tricked.*',g:'If you say it|first,* they stop|asking|"how much?"*|They ask|"why?"*',h:'So what was|their why?*',i:'Four words.*|"Because I\'m*|worth it."*',j:'Wait. That\'s|from a|price* thing?',k:'Fifty years*|later, and you|still know*|the answer.'},
cam:{a:[540,960,1,1.03],b:[545,970,1.03,1.07],c:[525,985,1.08,1.12],d:[540,930,1,1.05],e:[520,985,1.1,1.14],f:[540,930,1.02,1.06],g:[540,930,1,1.04],h:[525,985,1.07,1.11],i:[540,930,1,1.05],j:[520,985,1.07,1.12],k:[540,950,1,1.04]},
capY:1612,ownerAt:[285,1206,1.2],nudgeAt:[770,1490],nudgeS:.86,load:['s07_1','s07_2','s07_3','s07_4','s07_6'],
src:{d:S1,i:S1},
nudge:{a:'listen',b:'tell',c:'smug',d:'up',e:'smug',f:'tell',g:'point',h:'listen',i:'tell',j:'smug',k:'tell'},
base:{look:[.8,0],brow:0,lid:0,wide:1,tilt:0,hat:0,armL:[-120,112,10,'mitt',0],armR:[96,116,26,'mitt',0]},
owner:{a:{look:[.6,.2],brow:.9,tilt:-3,armR:[165,60,40,'open',40]},b:{look:[.8,0],brow:.5},c:{look:[.85,0],brow:-.9,lid:.25,tilt:4,armR:[170,70,40,'open',40]},d:{look:[.5,-1],brow:.8,tilt:-3},e:{look:[.85,0],brow:1.3,wide:1.15,tilt:5},
f:{look:[.7,-.4],brow:.4,rest:'closed'},g:{look:[.5,-.9],brow:.8,tilt:-3},h:{look:[.85,0],brow:.7,tilt:5,armR:[165,60,40,'open',40]},i:{look:[.5,-1],brow:1,wide:1.1,rest:'smile'},j:{look:[.85,0],brow:1.6,wide:1.3,armR:[150,-96,46,'point',4]},k:{look:[.6,-.4],brow:.8,rest:'smile',tilt:-3}},
back(T,id){
 ctx.drawImage(still_('wall8',1880,1700,1.3,()=>{ctx.translate(400,200);ctx.fillStyle=C.sky;ctx.fillRect(-400,-200,1880,1700);dots(-400,500,1880,900,26,C.skyD,(u,v)=>v*1.1-.1);
  for(const y of[880,1150]){box(-420,y,1920,34,6,C.brown,10)}
  [[-60,880,C.yellow],[540,880,C.red],[1120,880,C.navy],[-40,1150,C.red],[545,1150,C.yellow],[1130,1150,C.red]].forEach(([x,y,f])=>at(x,y-92,.95,0,()=>vase(f)))}),-400,-200,1880,1700);
 if(id=='a')board(CR,()=>{at(-320,20,1.3,0,()=>vase(C.red));at(-40,-20,1,-5,()=>tag('$$$',{w:350,h:160,z:130}));fade(T,'a:4',()=>art('s07_3',340,{x:290,y:30}))});
 else if(id=='b'||id=='c')board(C.red,()=>{const u=id=='b'?soft(T,WT('b:5'),.5):1;ctx.save();ctx.globalAlpha*=u;at(0,-4,1,-3,()=>sign('IT\u2019S|EXPENSIVE.',740,310,{f:C.yellow,c:INK,z:122}));ctx.restore();if(u<.5)text('SAY IT FIRST',0,0,96,CR)});
 else if(id=='d'||id=='e')board(C.night,()=>{art('s07_1',350,{x:-270,y:20});const s=T>=WT('d:14');if(s)at(130,10,1,-3,()=>sign('MOST EXPENSIVE|IN THE WORLD',500,210,{f:C.yellow,c:INK}));else{art('s07_2',270,{x:10,y:20});text('1973',265,8,100,C.yellow)}});
 else if(id=='f')board(T<WT('f:7')?C.yellow:C.sky,()=>{if(T<WT('f:7')){art('s07_6',340,{x:-150,y:4});fade(T,'f:3',()=>at(210,0,1,3,()=>sign('HIDDEN',360,130,{f:INK,c:C.yellow})))}else{art('s07_3',360,{x:-190,y:10});fade(T,'f:13',()=>at(190,0,1,4,()=>stamp('TRICKED',400,150)))}});
 else if(id=='g')board(C.sky,()=>{const k=T>=WT('g:11');if(!k)fade(T,'g:8',()=>at(0,-30,1,0,()=>bubble('HOW MUCH?',620,190,{z:110})),14);if(!k&&T>WT('g:9')+.35)L('M-300,60 L300,-120',26,C.red);if(k)at(0,-34,1,0,()=>bubble('WHY?',520,220,{z:170,f:C.yellow}))});
 else if(id=='h')board(C.yellow,()=>{at(0,-6,1,0,()=>text('WHY?',0,0,230,INK))});
 else if(id=='i')board(CR,()=>{const n=[2,3,4,5].filter(k=>T>=WT('i:'+k)).length;at(0,-96,1,0,()=>words4(n));art('s07_1',230,{x:-300,y:92});text('1973',40,96,96,C.red)});
 else if(id=='j')board(CR,()=>{at(0,-96,1,0,()=>words4(4));at(0,92,1,-3,()=>tag('$$$',{w:380,h:150,z:120}))});
 else board(C.red,()=>{text('\u201CBECAUSE I\u2019M',0,-84,104,CR);const y=54;for(const[x,w]of[[-170,330],[210,190]])R(x-w/2,y+46,w,12,4,C.yellow,0);if(T<WT('k:6')+.1)text('?',-170,y,110,C.yellow),text('?',210,y,110,C.yellow);else{text('WORTH',-170,y,104,C.yellow);text('IT.\u201D',210,y,104,C.yellow)}})},
front(T,id){
 ctx.drawImage(still_('ctr',1880,900,1.3,()=>{ctx.translate(400,0);box(-420,40,1920,900,0,C.brown,12);dots(-400,60,1880,840,24,C.brownD,(u,v)=>v*1.2+.05);box(-420,6,1920,62,8,C.creamD,11);dots(-400,34,1880,30,12,C.creamDD,()=>.7);for(let i=0;i<9;i++)L(`M${-330+i*230},74 V900`,6,C.brownD)}),-400,CT-6,1880,900);
 K.shadow(530,CT+18,120,14,.3);at(530,CT-66,.84,0,()=>vase(C.red));const u=id=='a'||id=='b'&&T<WT('b:5');at(530,CT+48,1,-3,()=>u?tag('$$$',{w:230,h:92,z:72}):sign('EXPENSIVE',290,84,{f:C.yellow,c:INK,z:50}))},
turns:W=>[W('i')],
cues:W=>[[W('a:4'),'foley-card-touch',-12],[W('b:5'),'impact-medium-firm',-10],[W('d'),'mechanical-switch-heavy',-12],[W('d:14'),'impact-medium-firm',-9],[W('f:3'),'foley-paper-slide',-13],[W('f:13'),'impact-medium-hard',-9],[W('g:8'),'pop-medium-in',-12],[W('g:11'),'impact-light-firm',-9],[W('i:2'),'foley-card-touch',-12],[W('i:3'),'foley-card-touch',-12],[W('i:4'),'foley-card-touch',-11],[W('i:5'),'shimmer-medium-bright',-10],[W('k:6')+.1,'notification-success-pluck',-9]]});
