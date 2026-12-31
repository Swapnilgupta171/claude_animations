// 1 The navy blush (SCRIPTS-v2.md)
REELDEF(W=>{const pinks=['#F7A8B4','#F48A9C','#FBC6CE','#F27488'];
const shelf=()=>{for(let r=0;r<3;r++){box(-430,-120+r*230,860,34,6,C.brown,9);for(let c=0;c<5;c++)if(r*5+c!==7)at(-340+c*170,-208+r*230,1,0,()=>bottle(r*5+c+r,pinks[(r*2+c)%4]))}};
const S='REUTERS, NOV 2026';
return[
{at:'a',sheet:'s_night',hot:'turned thirty',hero:'thirty',src:S,parts:[sti(0,190,'s09_5',480),...['3','0'].map((n,i)=>p(-74+i*148,520,130,210,()=>text(n,0,6,200,C.yellow,{lw:26}),{z:44})),...[0,1].map(i=>p(-74+i*148,672,110,130,t=>flame(t+i,.8),{live:1,z:46}))]},
{at:'a:4',sheet:'s_burst2',hot:'makeup navy',hero:'navy',src:S,parts:[p(0,330,330,620,t=>{const k=soft(t,W('a:9')-.12,.5);at(0,30,1.35,0,()=>{stick({f:'#F7A8B4'});ctx.save();const q=new Path2D();q.rect(-200,260-540*k,400,540);ctx.clip(q);stick();ctx.restore()})},{live:1}),p(-335,240,280,430,()=>nud('curious',400))],sfx:[[W('a:9')-.1,'shimmer-short-bright',-10]]},
{at:'b',sheet:'s_sky',hot:'shelves pink',hero:'pink',parts:[p(0,330,900,740,shelf)]},
{at:'b:5',sheet:'s_sky',hot:'which one first?',hero:'first?',parts:[p(0,330,900,740,shelf),p(0,356,180,280,()=>at(0,24,.56,0,()=>stick()),{mv:t=>({s:1+.4*soft(t,W('b:11'),.6)}),z:90})],sfx:[[W('b:5'),'foley-card-touch',-13]]},
{at:'c',turn:1,sheet:'s_red',hot:'two limited edition',hero:'limited',parts:[p(0,290,330,620,()=>at(0,30,1.35,0,()=>stick()),{z:20}),p(0,300,760,210,()=>stamp('LIMITED EDITION',740,190),{t:W('c:4'),r:-6,z:90})],sfx:[[W('c:4')-.03,'impact-medium-firm',-8]]},
{at:'d',sheet:'s_cream',hot:'weren\'t shopping blush',hero:'blush',parts:[sti(0,310,'s09_1',760)]},
{at:'e',turn:1,sheet:'s_red',hot:"checking sold out",hero:'sold',parts:[p(0,330,480,820,t=>phoneP(440,780,CR,()=>{dots(-220,-390,440,780,22,C.creamD,(u,v)=>v*.7);at(0,-70,1.25,0,()=>stick());const k=t>=W('e:5');R(-180,210,360,110,26,k?C.grey:C.red,9);text(k?'SOLD OUT?':'LOADING...',0,268,k?56:52,CR)}),{live:1}),p(-350,170,280,400,()=>nud('whisper',380),{z:90})],sfx:[[W('e:5')-.02,'impact-medium-hard',-8]]}]});
