REELDEF(W=>{const pinks=['#F7A8B4','#F48A9C','#FBC6CE','#F27488'],gap=9;
const shelf=()=>{for(let r=0;r<3;r++){box(-430,-120+r*230,860,34,6,C.brown,9);for(let c=0;c<5;c++)if(r*5+c!==7)at(-340+c*170,-208+r*230,1,0,()=>bottle(r*5+c+r,pinks[(r*2+c)%4]))}};
return[
{at:'a',sheet:'s_burst2',hot:'blush dressed navy',hero:'navy',parts:[
 p(0,330,330,620,()=>at(0,30,1.25,0,()=>stick({f:'#F7A8B4'})),{z:20}),
 p(0,250,330,420,()=>at(0,0,1.25,0,()=>{const q=P('M-92,-96 L-34,-104 L0,-30 L34,-104 L92,-96 L100,160 H-100Z',C.navy,11);shade(q,-100,-104,200,270,C.night);P('M-34,-104 L0,-30 L34,-104 L22,-110 H-22Z',CR,7);P('M-34,-104 L-60,-30 L0,40 L0,-30Z',C.sky,8);P('M34,-104 L60,-30 L0,40 L0,-30Z',C.sky,8);P('M-34,-96 L0,-80 L34,-96 V-58 L0,-74 L-34,-58Z',C.red,7);E(0,80,8,8,CR,5);E(0,122,8,8,CR,5)}),{z:50,mv:t=>{const k=soft(t,W('a:4')-.1,.7);return{y:-(1-k)*560,r:(1-k)*-6}}}),
 p(-330,250,260,430,()=>nud('curious',400))],sfx:[[W('a:4')+.1,'foley-paper-slide',-10]]},
{at:'b',sheet:'s_red',hot:'navy blush?',hero:'navy',parts:[p(-210,330,420,600,()=>nud('skeptical',590)),p(270,330,240,560,()=>at(0,0,1.1,0,()=>stick()),{r:8})]},
{at:'c',sheet:'s_sky',hot:'pink pink. isn\'t see',hero:'see',src:'RHODE LAUNCH: REUTERS, NOV 2026',lim:470,wy:-250,parts:[
 p(0,330,900,740,shelf),p(0,356,180,280,()=>at(0,24,.56,0,()=>stick()),{t:W('c:9'),mv:t=>({s:1+.35*soft(t,W('c:13'),.6)}),z:90})],sfx:[[W('c:9'),'shimmer-short-bright',-14]]},
{at:'d',sheet:'s_night',hot:'only birthday',hero:'birthday',src:'REUTERS, NOV 2026',parts:[sti(0,130,'s09_5',430),p(0,430,180,340,()=>at(0,10,.68,0,()=>stick()),{z:20}),p(0,650,120,150,t=>flame(t),{live:1,z:44}),p(290,480,380,140,()=>stamp('LIMITED',370,130),{t:W('d:2'),r:10,z:90})],sfx:[[W('d:2'),'impact-light-firm',-13]]},
{at:'e',turn:1,sheet:'s_cream',hot:'shopping makeup',hero:'makeup',parts:[sti(0,310,'s09_1',760)]},
{at:'e:5',sheet:'s_red',hot:'just miss',hero:'miss',parts:[p(40,330,620,760,t=>{const k=go(t,W('e:5')+.2,W('e:11')-W('e:5'));doorway(560,720,k*.86,()=>{ctx.fillStyle=C.yellow;ctx.fillRect(-300,-400,600,800);dots(-300,-380,600,760,24,C.yellowD,(u,v)=>v);at(0,60,1.15,0,()=>stick())})},{live:1}),
 p(-330,150,460,150,()=>{limb(-230,60,-80,20,120,0,56,C.yellow,9);hand(160,-4,C.skin[2],90,1,'open',1.3)},{z:90,mv:t=>({x:70*soft(t,W('e:6'),1)})})],sfx:[[W('e:6'),'whoosh-medium-soft',-14],[W('e:11')-.05,'impact-medium-firm',-10]]}]});
