// 11 The missing square (SCRIPTS-batch2.md). Plain purple wrapper, no logo.
REELDEF(W=>{const S='ADWEEK, 2013';
return[
{at:'a',sheet:'s_sky',hot:'ten million missing.',hero:'missing',src:S,parts:[p(0,340,760,520,()=>choco(),{r:-3})]},
{at:'a:11',sheet:'s_red',hot:'on purpose.',hero:'purpose',src:S,parts:[p(0,320,520,660,()=>nud('surprised',640))],sfx:[[W('a:11'),'notification-failure-wobble',-12]]},
{at:'b',sheet:'s_burst2',hot:"open gap.",hero:'gap',parts:[sti(0,320,'s10_1',700)],sfx:[[W('b:6'),'impact-light-firm',-11]]},
{at:'b:7',sheet:'s_night',hot:'somebody ate chocolate.',hero:'ate',parts:[sti(0,320,'s10_5',700)],sfx:[[W('b:8'),'notification-failure-wobble',-13]]},
{at:'c',sheet:'s_kraft',hot:'code pack.',hero:'code',src:S,parts:[p(0,350,820,480,()=>{const q=R(-380,-200,760,400,14,PUR,12);shade(q,-380,-200,760,400,PURD);for(const x of[-380,350])for(let i=0;i<8;i++)R(x,-200+i*50,30,26,0,PURD,0);at(120,40,1,-3,()=>{box(-200,-96,400,192,12,CR,10);text('YOUR CODE',0,-42,58,C.red);ctx.setLineDash([]);for(let i=0;i<5;i++)R(-160+i*68,10,54,54,8,C.yellow,6)});at(-230,-70,1,0,()=>chsq(150))},{r:3})],sfx:[[W('c:3'),'foley-paper-slide',-12]]},
{at:'c:7',turn:1,sheet:'s_sky',hot:'ask square back.',hero:'back',parts:[p(0,250,420,420,()=>at(0,10,1.15,0,()=>gift({open:1})),{z:60}),p(0,490,240,240,()=>chsq(210),{z:50,mv:t=>({y:-170*(1-soft(t,W('c:12'),.7))}),r:6}),p(0,150,360,120,()=>sign('TO: YOU',330,104,{f:CR,c:INK,z:80}),{z:70})],sfx:[[W('c:12'),'pop-medium-in',-11]]},
{at:'d',sheet:'s_red',hot:'send someone love, note.',hero:'love',src:S,parts:[sti(-240,320,'s10_3',600),sti(240,310,'s10_2',600,{t:W('d:6')-.05,z:80})],sfx:[[W('d:6'),'shimmer-medium-bright',-12]]},
{at:'e',turn:1,sheet:'s_ink',hot:'sneaky part.',hero:'sneaky',parts:[p(0,320,520,660,()=>nud('whisper',640))]},
{at:'e:5',sheet:'s_cream',hot:'weighed same always.',hero:'same',src:S,parts:[p(-240,270,440,520,()=>scale2('100 g',()=>at(0,30,.52,0,()=>choco({miss:0})))),p(240,270,440,520,()=>scale2('100 g',()=>at(0,30,.52,0,()=>choco())),{t:W('e:9')-.05})],sfx:[[W('e:9'),'mechanical-switch-heavy',-13]]},
{at:'f',sheet:'s_sky',hot:'other squares bigger.',hero:'bigger',src:S,parts:[p(0,330,860,560,t=>{const k=go(t,W('f:6'),1);choco({bare:1,s:lerp(136,152,k)});if(k>.05){ctx.save();ctx.globalAlpha*=k;for(const s of[-1,1])at(s*405,0,[s,1],0,()=>{P('M-22,-18 H8 V-44 L48,0 L8,44 V18 H-22Z',C.yellow,8)});ctx.restore()}},{live:1})],sfx:[[W('f:6'),'mechanical-slider-light',-11]]},
{at:'g',sheet:'s_burst',hot:'nobody lost',hero:'nobody',parts:[p(-245,360,420,380,()=>at(0,0,.58,0,()=>choco({miss:0}))),p(245,360,420,380,()=>at(0,0,.58,0,()=>choco())),p(0,360,150,150,()=>{for(const y of[-22,22])box(-52,y-12,104,24,4,C.yellow,8)},{z:92,t:W('g:2')-.05})],sfx:[[W('g:2'),'foley-card-touch',-12]]},
{at:'h',sheet:'s_night',hot:'only felt',hero:'felt',parts:[sti(0,310,'s10_4',620,{mv:t=>({x:70*go(t,W('h'),1.6)})})],sfx:[[W('h:2'),'faller-1s-soft',-13]]},
{at:'i',turn:1,sheet:'s_kraft',hot:'feeling something no chocolate bar',hero:'something',parts:[p(150,370,640,460,()=>at(0,0,.9,0,()=>choco()),{r:4}),p(-310,170,320,430,()=>nud('thinking',410),{z:90})]},
{at:'i:14',sheet:'s_red',hot:'another person.',hero:'person',parts:[sti(0,330,'s10_2',720)],sfx:[[W('i:17'),'shimmer-medium-bright',-11]]},
{at:'j',sheet:'s_cream',hot:'full bar eaten.',hero:'eaten',parts:[sti(0,320,'s10_6',700)]},
{at:'k',turn:1,sheet:'s_sky',hot:'missing piece story.',hero:'story',parts:[p(0,440,700,460,()=>at(0,0,.92,0,()=>choco({gc:C.yellow})),{r:-3}),sti(-270,170,'s10_3',400,{z:90}),sti(270,170,'s10_2',400,{z:92})],sfx:[[W('k:5')-.03,'impact-medium-firm',-9]]}]});
