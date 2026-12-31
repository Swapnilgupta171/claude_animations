// 19 How to sell a spoon: a nervous new seller and Nudge, side by side (SCRIPTS-batch2.md)
const CT=1360;
const fade=(T,c,fn,dy=26)=>{const u=soft(T,WT(c),.45);if(u<=0)return;ctx.save();ctx.globalAlpha*=clamp(u*1.4);ctx.translate(0,dy*(1-u));fn();ctx.restore()};
const board=(fill,fn)=>at(540,476,1,0,()=>{for(const x of[-300,300])L(`M${x},-210 V-700`,10);box(-450,-220,900,440,20,C.brown,11);const q=R(-422,-192,844,384,10,fill,8);clip(q,()=>{dots(-422,-60,844,260,20,'rgba(5,5,5,.12)',(u,v)=>v);fn()})});
const TP=(s)=>()=>tag(s,{w:250,h:120,z:92});
TALK({kind:'seller',
who:{a:'O',b:'N',c:'O',d:'N',e:'O',f:'N',g:'O',h:'N',i:'O',j:'N',k:'O',l:'N',m:'N',n:'O',o:'N',p:'O',q:'N'},
say:{a:'How do I sell|a two-dollar*|spoon?*',b:'If it\'s cheap,|sell the|surprise.*|"I didn\'t know|this existed."*',c:'It\'s a spoon.*',d:'It has a hole*|that measures|spaghetti.*',e:'I didn\'t know|that existed.*',f:'See?*',g:'Okay. What about|an expensive*|chair?',h:'Put it next to|a more|expensive* chair.',i:'And if nobody\'s*|heard of|my brand?',j:'Perfect.*|Now it\'s|a secret.*',k:'That\'s the same|problem.*',l:'With better|lighting.*',m:'And if it\'s|a gift,*|talk to the|person paying.*|Not the person|unwrapping* it.',n:'So I never|change the|product?*',o:'You change|the reason*|to want it.*',p:'Can I have|the spoon* back?',q:'No.*'},
cam:{a:[540,960,1,1.03],b:[540,945,1.02,1.06],c:[525,985,1.1,1.13],d:[540,930,1,1.05],e:[520,985,1.1,1.15],f:[560,975,1.08,1.1],g:[540,950,1,1.04],h:[540,930,1.02,1.06],i:[525,970,1.06,1.1],j:[540,940,1,1.04],k:[520,985,1.1,1.13],l:[555,960,1.05,1.08],m:[540,930,1,1.05],n:[525,975,1.07,1.11],o:[540,940,1.02,1.06],p:[520,985,1.1,1.14],q:[565,975,1.1,1.13]},
capY:1612,ownerAt:[285,1206,1.2],nudgeAt:[770,1490],nudgeS:.86,load:['s18_1','s18_2','s18_3','s18_4','s19_5'],src:{},
nudge:{a:'listen',b:'tell',c:'smug',d:'up',e:'smug',f:'smug',g:'listen',h:'up',i:'listen',j:'tell',k:'smug',l:'shrug',m:'tell',n:'listen',o:'point',p:'smug',q:'smug'},
base:{look:[.8,0],brow:0,lid:0,wide:1,tilt:0,hat:0,armL:[-120,112,10,'mitt',0],armR:[96,116,26,'mitt',0]},
owner:{a:{look:[.6,.2],brow:.9,tilt:-3,armR:[165,60,40,'open',40]},b:{look:[.8,0],brow:.5},c:{look:[.85,0],brow:-.7,lid:.25,tilt:4,armR:[170,70,40,'open',40]},d:{look:[.5,-1],brow:.6,tilt:-3},e:{look:[.5,-.8],brow:1.6,wide:1.3,tilt:5},f:{look:[.7,-.3],brow:1.2,wide:1.15},
g:{look:[.85,0],brow:.7,tilt:-3,armR:[165,60,40,'open',40]},h:{look:[.5,-1],brow:.6},i:{look:[.85,0],brow:.9,tilt:5,armR:[165,60,40,'open',40]},j:{look:[.7,-.2],brow:1.2,rest:'smile'},k:{look:[.85,0],brow:-.8,lid:.25,tilt:4,armR:[170,70,40,'open',40]},l:{look:[.6,-.9],brow:.4,lid:.2},m:{look:[.5,-1],brow:.6,tilt:-3},n:{look:[.85,0],brow:.8,tilt:5,armR:[165,60,40,'open',40]},o:{look:[.7,-.4],brow:.9,rest:'smile'},p:{look:[.7,.4],brow:1,tilt:-4,armR:[180,90,30,'open',30]},q:{look:[.85,0],brow:1.2,rest:'frown'}},
back(T,id){
 ctx.drawImage(still_('wall19',1880,1700,1.3,()=>{ctx.translate(400,200);ctx.fillStyle=C.yellow;ctx.fillRect(-400,-200,1880,1700);dots(-400,500,1880,900,26,C.yellowD,(u,v)=>v*1.1-.1);
  for(const y of[880,1150])box(-420,y,1920,34,6,C.brown,10);
  [[-60,880,C.red],[60,880,C.sky],[1030,880,C.red],[1140,880,C.sky],[-50,1150,C.navy],[1130,1150,C.navy],[500,880,C.sky],[590,880,C.red]].forEach(([x,y,f],i)=>at(x,y-52,1,0,()=>i%2?box(-32,-46,64,92,8,f):at(0,-2,.42,0,()=>mug(f))))}),-400,-200,1880,1700);
 if('abc'.includes(id))board(id=='b'&&T>=WT('b:7')?C.red:C.sky,()=>{if(id=='b'&&T>=WT('b:7'))at(0,-24,1,0,()=>bubble('I DIDN\u2019T KNOW|THIS EXISTED.',740,250,{z:100}));else if(id=='b'){text('SURPRISE!',0,0,150,C.red,{lw:14})}else{art('s18_1',330,{x:-150,r:-8});at(240,20,1,4,TP('$2'))}});
 else if('def'.includes(id))board(C.navy,()=>{const k=id=='d'?soft(T,WT('d'),.6):1;at(-90,0,lerp(.8,1,k),0,()=>art('s18_1',360));if(id!='d'||T>=WT('d:6'))at(250,-70,1,5,()=>sign('1 PERSON',260,100,{f:C.yellow,c:INK,z:60}));if(id=='f')at(250,70,1,-4,()=>stamp('SOLD',240,110))});
 else if(id=='g')board(CR,()=>{art('s18_2',350,{x:-120});at(240,40,1,4,TP('$$'))});
 else if(id=='h')board(CR,()=>{art('s18_2',270,{x:-250,y:20});at(-250,150,.7,0,TP('$$'));fade(T,'h:5',()=>{art('s18_3',350,{x:170,y:-14});at(170,140,.95,0,()=>tag('$$$$$',{w:300,h:100,z:78}))})});
 else if(id=='i')board(C.sky,()=>{sign('MY BRAND',520,190,{f:CR,c:INK});[[-335,-90],[335,-90],[-335,90],[335,90]].forEach(([x,y])=>text('?',x,y,130,C.red))});
 else if('jkl'.includes(id))board(C.night,()=>{const lit=id=='l'?soft(T,WT('l:2'),.4):0;if(lit>0){ctx.save();ctx.globalAlpha*=lit*.9;P('M-60,-200 L60,-200 L330,200 H-330Z','rgba(255,225,90,.75)',0);ctx.restore()}const u=id=='j'?soft(T,WT('j:3'),.5):1;ctx.save();ctx.globalAlpha*=u;at(0,-10,1,-3,()=>sign('SHHH...|IT\u2019S A SECRET',640,260,{f:INK,c:C.yellow,z:104}));ctx.restore()});
 else if(id=='m')board(C.sky,()=>{if(T<WT('m:11')){art('s18_4',360,{x:-130});fade(T,'m:9',()=>at(240,0,1,4,()=>sign('TALK TO|GRANDMA',290,190,{f:C.yellow,c:INK,z:66})))}else{art('s19_5',350,{x:-130});at(240,0,1,-4,()=>sign('NOT|HIM',240,190,{f:C.red,z:80}))}});
 else if(id=='n')board(CR,()=>{for(const x of[-210,210])art('s18_1',300,{x,r:x<0?-8:8});text('=',0,0,190,C.red)});
 else if(id=='o')board(C.red,()=>{art('s18_1',330,{x:-240,r:-8});fade(T,'o:3',()=>at(150,-10,1,0,()=>bubble('OH. I WANT|ONE.',440,220,{z:88})))});
 else board(C.navy,()=>{art('s18_1',360,{x:-90});at(250,40,1,-4,()=>stamp('SOLD',240,110))})},
front(T,id){
 ctx.drawImage(still_('ctr19',1880,900,1.3,()=>{ctx.translate(400,0);box(-420,40,1920,900,0,C.brown,12);dots(-400,60,1880,840,24,C.brownD,(u,v)=>v*1.2+.05);box(-420,6,1920,62,8,C.creamD,11);dots(-400,34,1880,30,12,C.creamDD,()=>.7);for(let i=0;i<9;i++)L(`M${-330+i*230},74 V900`,6,C.brownD)}),-400,CT-6,1880,900);
 if(!'pq'.includes(id)){at(480,CT+34,1,62,()=>art('s18_1',210))}at('pq'.includes(id)?530:700,CT+40,.8,-3,()=>'pq'.includes(id)?sign('SOLD',230,84,{f:C.red,z:62}):tag('$2',{w:230,h:92,z:72}))},
turns:W=>[W('g'),W('m')],
cues:W=>[[W('b:7'),'pop-medium-in',-12],[W('d:2'),'foley-card-touch',-11],[W('d:6'),'shimmer-medium-bright',-11],[W('f'),'notification-success-pluck',-10],[W('h:5'),'impact-medium-firm',-10],[W('j:3'),'foley-paper-slide',-12],[W('l:2'),'mechanical-switch-heavy',-10],[W('m:9'),'foley-card-touch',-12],[W('m:11'),'foley-paper-slide',-12],[W('o:3'),'pop-medium-in',-11],[W('q'),'impact-medium-hard',-9]]});
