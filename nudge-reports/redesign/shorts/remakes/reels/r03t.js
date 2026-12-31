// The $1,000 omelet, both talking side by side at the restaurant counter. Same script and voices as r03.
const S4='NORMA\u2019S, NEW YORK: CBS NEWS, 2004',CT=1360;
const fade=(T,c,fn,dy=26)=>{const u=soft(T,WT(c),.45);if(u<=0)return;ctx.save();ctx.globalAlpha*=clamp(u*1.4);ctx.translate(0,dy*(1-u));fn();ctx.restore()};
const chalk=(rows,g,y0,z)=>rows.forEach(([a,b,h],i)=>{const y=y0+i*g;if(h)R(-396,y-g*.46,792,g*.9,12,C.yellow,6);text(a,-370,y+2,z,h?C.ink:CR,{align:'left'});text(b,370,y+2,z,h?C.ink:CR,{align:'right'});if(!h){ctx.save();ctx.setLineDash([4,16]);L(`M-120,${y+12} H210`,5,'rgba(255,249,236,.45)');ctx.restore()}});
const BASE=[['STEAK','$$$'],['SALMON','$$$'],['PASTA','$$'],['TOAST','$']];
const board=(fill,fn)=>at(540,476,1,0,()=>{for(const x of[-300,300])L(`M${x},-210 V-700`,10);box(-450,-220,900,440,20,C.brown,11);const q=R(-422,-192,844,384,10,fill,8);clip(q,fn)});
const omel=(x,h,T,t0)=>{const u=t0==null?1:soft(T,t0,.4);if(u<=0)return;ctx.save();ctx.globalAlpha*=clamp(u*2);K.shadow(x,CT+18,h*.8,14,.3);art('s03_1',h,{x,y:CT+20-h/2-46*(1-u)});ctx.restore()};
TALK({
who:{a:'O',b:'N',c:'O',d:'N',e:'N',f:'N',g:'N',h:'O',i:'N',j:'O',k:'N',l:'O',m:'N',n:'N'},
say:{a:'Everybody|orders the|cheapest*|thing on|my menu.*',b:'Add a|$1,000*|omelet.*',c:'Who\'s* going|to order that?*',d:'Doesn\'t|matter.*',e:'A hotel|in New York*|really did it.',f:'Lobster,*|caviar,*|a thousand*|dollars.',g:'The menu|dared* you|to expense* it.',h:'Okay. So|what\'s it for?*',i:'They had a|small one* too,|for a hundred*|dollars.',j:'Oh, a|hundred\'s*|not bad.*',k:'It\'s an|omelet.*',l:'Oh no.*',m:'It\'s called|price|anchoring.*',n:'You see one|huge number,*|and the|next one|feels cheap.*'},
// where the camera looks (x, y) and how close
cam:{a:[540,960,1,1.03],b:[545,970,1.04,1.08],c:[525,985,1.09,1.13],d:[560,985,1.1,1.14],e:[540,930,1,1.04],f:[540,905,1.04,1.07],g:[540,925,1.02,1.05],h:[520,985,1.09,1.13],i:[540,905,1.03,1.07],j:[515,1000,1.13,1.18],k:[565,1010,1.17,1.21],l:[500,1010,1.2,1.27],m:[540,940,1.02,1.06],n:[540,950,1,1.04]},
capY:1612,ownerAt:[285,1206,1.2],nudgeAt:[770,1490],nudgeS:.86,load:['s03_1','s03_2','s03_5','s03_6'],
src:{e:S4,f:S4,g:S4,i:S4},
nudge:{a:'listen',b:'tell',c:'smug',d:'shrug',e:'up',f:'tell',g:'tell',h:'smug',i:'tell',j:'listen',k:'dead',l:'smug',m:'point',n:'tell'},
// arms: [hand x, hand y, elbow, hand shape, turn] from the neck, at the owner's own scale
base:{look:[.8,0],brow:0,lid:0,wide:1,tilt:0,hat:0,armL:[-120,112,10,'mitt',0],armR:[96,116,26,'mitt',0]},
owner:{a:{look:[.7,-.2],brow:-.6,lid:.3,tilt:-3,armR:[150,-96,46,'point',4]},b:{look:[.8,.9],brow:.5,wide:1.05},c:{look:[.85,0],brow:-.8,lid:.25,tilt:4,armR:[170,70,40,'open',40]},d:{look:[.85,0],brow:-.6,lid:.3,rest:'frown'},
e:{look:[.5,-1],brow:.8,tilt:-4},f:{look:[.5,-1],brow:1.2,wide:1.15,tilt:-4,rest:'smile'},g:{look:[.5,-1],brow:1,wide:1.1,tilt:-3},h:{look:[.85,0],brow:.7,tilt:5,armR:[165,60,40,'open',40]},
i:{look:[.7,.8],brow:.6,tilt:3},j:{look:[.55,.9],brow:1,tilt:6,rest:'smile',armR:[150,70,34,'point',70]},k:{look:[.85,0],brow:.4,rest:'smile'},l:{look:[0,0],brow:2,wide:1.35,hat:34,rest:'shock',armL:[-132,-118,-70,'open',-8],armR:[132,-118,70,'open',-8]},
m:{look:[.6,-.8],brow:.7,rest:'closed'},n:{look:[.5,-.9],brow:.9,rest:'smile',tilt:-3}},
back(T,id){
 ctx.drawImage(still_('wall',1880,1700,1.3,()=>{ctx.translate(400,200);ctx.fillStyle=C.red;ctx.fillRect(-400,-200,1880,1700);dots(-400,500,1880,900,26,C.redD,(u,v)=>v*1.1-.1);
  ctx.fillStyle=C.redD;ctx.fillRect(-400,1010,1880,500);L('M-400,1010 H1480',10);for(let i=0;i<14;i++)L(`M${-360+i*140},1014 V1500`,6,C.redDD);
  for(const x of[-150,1230]){box(x-110,560,220,300,14,C.creamD,10);const q=R(x-84,586,168,248,6,C.sky,7);clip(q,()=>dots(x-84,586,168,248,16,C.skyD,(u,v)=>v))}}),-400,-200,1880,1700);
 const X=['a','b','c','d'].includes(id);
 if(X)board('#1C2A2E',()=>{const n=id=='a';if(n){text('MENU',0,-148,62,C.yellow);chalk([...BASE.slice(0,3),['TOAST','$',T>WT('a:3')]],68,-72,56)}else{const u=id=='b'?soft(T,WT('b:2'),.5):1;at(0,0,1,0,()=>{chalk(BASE,72,-134+72*u,56)});if(u>0){ctx.save();ctx.globalAlpha*=u;chalk([['OMELET','$1,000',1]],72,-134,60);ctx.restore()}}});
 else if(id=='e')board(C.night,()=>{for(let i=0;i<24;i++)star(-400+rnd(i)*800,-180+rnd(i+40)*150,7,C.yellow,0);for(let i=0;i<10;i++){const h=130+rnd(i+3)*190,x=-440+i*90;box(x,200-h,84,h,0,[C.navy,C.brownD,C.skyD,C.redD][i%4],7);for(let k=0;k<8;k++)if(rnd(i*9+k)>.3)R(x+14+(k%2)*34,200-h+20+Math.floor(k/2)*44,20,24,0,C.yellow,3)}fade(T,'e:1',()=>art('s03_2',350,{x:0,y:30}))});
 else if(id=='f')board(C.sky,()=>{dots(-422,-60,844,260,20,C.skyD,(u,v)=>v);fade(T,'f:0',()=>art('s03_6',250,{x:-250,y:-20}));fade(T,'f:1',()=>art('s03_5',200,{x:110,y:-60}));fade(T,'f:3',()=>at(150,110,1,-4,()=>tag('$1,000',{w:420,h:150,z:104})))});
 else if(id=='g')board('#1C2A2E',()=>{chalk([['OMELET','$1,000',1]],104,-110,84);fade(T,'g:5',()=>at(0,70,1,-4,()=>stamp('EXPENSE THIS',640,170)))});
 // the price on the board is always the price being said: $1,000 on h, only $100 on i, j, k; both together on "Oh no"
 else if(id=='h')board('#1C2A2E',()=>chalk([['OMELET','$1,000',1]],104,-40,84));
 else if(id=='i'||id=='j'||id=='k')board('#1C2A2E',()=>{fade(T,'i:3',()=>text('SMALL OMELET',0,-96,84,CR));fade(T,'i:7',()=>at(0,62,1,-3,()=>tag('$100',{w:470,h:190,z:150,f:C.sky})))});
 else if(id=='l')board('#1C2A2E',()=>chalk([['BIG ONE','$1,000'],['SMALL ONE','$100',1]],104,-60,80));
 else if(id=='m')board(C.sky,()=>{dots(-422,-60,844,260,20,C.skyD,(u,v)=>v);at(0,20-330*(1-soft(T,WT('m:2')-.1,.55)),.86,0,()=>anchorI('$1,000'))});
 else board(C.sky,()=>{dots(-422,-60,844,260,20,C.skyD,(u,v)=>v);fade(T,'n:2',()=>at(-20,-66,1,-3,()=>tag('$1,000',{w:720,h:220,z:180})));fade(T,'n:6',()=>at(130,116,lerp(1,.68,soft(T,WT('n:9')-.2,.6)),3,()=>tag('$100',{w:380,h:140,z:100,f:C.red,c:CR})))})},
front(T,id){
 ctx.drawImage(still_('ctr',1880,900,1.3,()=>{ctx.translate(400,0);box(-420,40,1920,900,0,C.brown,12);dots(-400,60,1880,840,24,C.brownD,(u,v)=>v*1.2+.05);box(-420,6,1920,62,8,C.creamD,11);dots(-400,34,1880,30,12,C.creamDD,()=>.7);for(let i=0;i<9;i++)L(`M${-330+i*230},74 V900`,6,C.brownD)}),-400,CT-6,1880,900);
 if(id=='a')return;const T1=(x,a=1)=>{if(a>0){ctx.save();ctx.globalAlpha*=a;at(x,CT+44,1,-3,()=>tag('$1,000',{w:270,h:92,z:72}));ctx.restore()}},T2=(x,a=1)=>{if(a>0){ctx.save();ctx.globalAlpha*=a;at(x,CT+44,1,3,()=>tag('$100',{w:220,h:90,z:72,f:C.sky}));ctx.restore()}};
 if(id=='b'){omel(520,170,T,WT('b:3'));T1(520,soft(T,WT('b:2'),.4));return}
 if(id<'i'){omel(520,170,T);T1(520);return}
 // the big one is off the counter while the small one is being talked about
 if(id<='k'){omel(520,110,T,id=='i'?WT('i:3'):null);T2(520,id=='i'?soft(T,WT('i:7'),.4):1);return}
 omel(360,170,T);T1(360);omel(690,100,T);T2(695)},
turns:W=>[W('k')],
cues:W=>[[W('a:3'),'writing-marker-draw',-11],[W('b:2'),'impact-light-firm',-11],[W('b:3'),'impact-medium-firm',-10],[W('e:0'),'foley-paper-slide',-15],[W('f:0'),'foley-card-touch',-13],[W('f:1'),'foley-card-touch',-12],[W('f:3'),'impact-medium-firm',-9],[W('g:5'),'impact-medium-hard',-9],[W('i:3'),'pop-medium-in',-12],[W('i:7'),'impact-light-firm',-10],[W('k'),'whoosh-fast-soft',-15],[W('l:1'),'faller-1s-soft',-12],[W('m:2')+.05,'impact-medium-hard',-8],[W('n:2'),'impact-medium-firm',-8],[W('n:6'),'foley-card-touch',-11],[W('n:9')-.2,'faller-1s-soft',-14]]});
