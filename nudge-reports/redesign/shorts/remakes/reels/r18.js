// 18 Two burger stands, the sequel to reel 5 (SCRIPTS-batch2.md)
REELDEF(W=>{const N='MADE-UP NUMBERS, REAL MATH',P0=TLJ.lines.find(l=>l.id=='b').t1;
const fc=(k,h,y)=>{ctx.save();const q=new Path2D();q.rect(-320,-900,640,970);ctx.clip(q);art(k,h,{y});ctx.restore()};
const A=(s='$3')=>{fc('s17_1',390,-100);stand(C.red,CR,s)},Bb=(s='$18')=>{fc('s17_5',390,-100);stand(C.navy,C.sky,s,{wood:C.brownD,sf:INK,sc:C.yellow})};
const num=(n,f)=>()=>{E(0,0,74,74,f,10);text(n,0,5,104,CR,{lw:16})};
const coins=(n,c)=>{for(let i=0;i<n;i++)at((i%c-(c-1)/2)*104,(Math.floor(i/c)-(Math.ceil(n/c)-1)/2)*92,1,0,()=>coin(46))};
const two=(a,b)=>[p(-262,360,500,620,()=>at(0,10,.96,0,()=>A(a))),p(262,360,500,620,()=>at(0,10,.96,0,()=>Bb(b)))];
return[
{at:'a',sheet:'s_sky',note:N,hot:'two burger stands.',hero:'burger',parts:two('BURGER','BURGER')},
{at:'a:3',sheet:'s_night',note:N,hot:'last expensive one won.',hero:'expensive',parts:[sti(-190,330,'s01_2',620),sti(250,250,'s01_6',420,{z:80}),p(230,590,340,170,()=>tag('$20',{w:320,h:150,z:115}),{z:90,r:5})]},
{at:'a:9',sheet:'s_burst',note:N,hot:'who wins this time?',hero:'who',parts:two('?','?')},
{at:'b',turn:1,sheet:'s_burst2',note:N,hot:'pick one.',hero:'pick',parts:[...two('$3','$18'),p(-262,690,170,170,num('1',C.red),{z:92,t:W('b')}),p(262,690,170,170,num('2',C.navy),{z:92,t:W('b')+.15}),
 p(0,330,190,190,t=>{const u=clamp((t-P0)/1.15);E(0,0,86,86,CR,10);ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,72,-Math.PI/2,-Math.PI/2+TAU*(1-u));ctx.closePath();ctx.fillStyle=C.red;ctx.fill();E(0,0,12,12,INK,0)},{live:1,z:96,t:W('b')+.1})],sfx:[[W('b')+.05,'pop-medium-in',-10],[P0,'time-clock-fast',-12]]},
{at:'c',sheet:'s_red',note:N,hot:'three-dollar burger.',hero:'three-dollar',parts:[p(-80,320,620,740,()=>at(0,20,1.2,0,()=>A())),sti(330,480,'s17_3',290,{tilt:6,z:90})]},
{at:'c:6',sheet:'s_sky',note:N,hot:'four hundred people',hero:'four',parts:[sti(20,570,'s01_5',330,{z:20}),sti(-40,340,'s01_5',390,{flip:1,z:40,t:W('c:7')}),sti(10,80,'s01_5',450,{z:60,t:W('c:8')-.05})],sfx:[[W('c:7'),'foley-card-touch',-13],[W('c:8'),'foley-card-touch',-11]]},
{at:'d',sheet:'s_kraft',note:N,hot:'eighteen-dollar burger.',hero:'eighteen-dollar',parts:[p(0,320,620,740,()=>at(0,20,1.2,0,()=>Bb()))]},
{at:'d:6',sheet:'s_ink',note:N,hot:'truffles. tiny flag.',hero:'truffles',parts:[sti(0,330,'s17_2',720)],sfx:[[W('d:7'),'shimmer-medium-bright',-12],[W('d:13'),'foley-card-touch',-12]]},
{at:'e',sheet:'s_cream',note:N,hot:'fifty customers.',hero:'fifty',parts:[p(-190,330,520,660,()=>at(0,20,1,0,()=>Bb())),p(280,360,380,300,()=>sign('50',340,250,{f:C.yellow,c:INK,z:220}),{z:80,r:4})]},
{at:'e:4',sheet:'s_night',note:N,hot:'dave. hi, dave.',hero:'dave',parts:[sti(0,330,'s17_4',740)],sfx:[[W('e:9'),'notification-failure-wobble',-12]]},
{at:'f',sheet:'s_ink',note:N,hot:'closing',hero:'closing',parts:[p(0,330,520,640,t=>{at(0,20,1.05,0,()=>{stand(C.navy,C.sky,'$18',{wood:C.brownD,sf:INK,sc:C.yellow});const k=soft(t,W('f')+.05,.5);ctx.save();const q=new Path2D();q.rect(-200,-212,400,270);ctx.clip(q);for(let i=0;i<7;i++)R(-201,-212-280*(1-k)+i*40,402,40,0,'#9aa3aa',6);ctx.restore();if(k>.98)at(0,-80,1,-5,()=>sign('CLOSED',270,100,{f:CR,c:C.red}))})},{live:1})],sfx:[[W('f')+.1,'mechanical-slider-light',-10]]},
{at:'f:2',sheet:'s_sky',note:N,hot:"eight dollars that's four hundred.",hero:'four',parts:[sti(-230,300,'s17_5',560),p(250,540,460,200,()=>coins(8,4),{t:W('f:5'),z:60}),p(250,240,400,190,()=>sign('$400',380,170,{f:C.yellow,c:INK}),{t:W('f:10')-.05,z:92,r:3})],sfx:[[W('f:5'),'money-coin-drop',-10],[W('f:10'),'impact-medium-firm',-9]]},
{at:'g',sheet:'s_red',note:N,hot:"dollar fifty. that's six hundred.",hero:'six',parts:[sti(-230,300,'s17_1',560),p(250,530,380,190,()=>tag('$1.50',{w:360,h:160,z:110}),{t:W('g:4')-.05,z:60,r:-3}),p(250,240,400,190,()=>sign('$600',380,170,{f:C.yellow,c:INK}),{t:W('g:7')-.05,z:92,r:-3})],sfx:[[W('g:4'),'money-coin-drop',-11],[W('g:7'),'impact-medium-firm',-8]]},
{at:'h',turn:1,sheet:'s_burst',note:N,hot:'cheap wins? no.',hero:'cheap',parts:[sti(0,320,'s17_1',660)]},
{at:'h:4',sheet:'s_kraft',note:N,hot:'cheap won today.',hero:'today',parts:[p(0,320,520,660,()=>nud('skeptical',640))],sfx:[[W('h:6'),'impact-light-firm',-11]]},
{at:'i',sheet:'s_cream',note:N,hot:'never just price.',hero:'price',parts:[p(0,360,640,320,()=>at(0,0,1.5,0,()=>tag('$$$',{w:400,h:190,z:150}))),p(0,360,700,360,()=>{for(const[w,c]of[[60,INK],[38,C.red]])L('M-300,130 L300,-130',w,c)},{b:0,z:90,t:W('i:1')})],sfx:[[W('i:1'),'impact-light-firm',-12]]},
{at:'i:5',sheet:'s_sky',note:N,hot:'keep, times people back.',hero:'back',parts:[p(-250,360,420,520,()=>{box(-195,-240,390,480,18,C.yellow);text('WHAT',0,-160,74,INK);fit('YOU KEEP',0,-86,74,340,INK);at(0,90,1,0,()=>coin(96))}),p(0,360,130,130,()=>{E(0,0,56,56,C.navy,9);L('M-22,-22 L22,22 M22,-22 L-22,22',14,C.yellow)},{z:92,t:W('i:9')-.05}),p(250,360,420,520,()=>{box(-195,-240,390,480,18,CR);text('WHO',0,-160,74,INK);fit('COMES BACK',0,-86,60,340,INK);for(let i=0;i<3;i++)at(-110+i*110,130,.34,0,()=>head({...FOLK[i*2],mouth:'smile'}))},{t:W('i:10')-.05,z:80})],sfx:[[W('i:9'),'foley-card-touch',-12],[W('i:10'),'foley-card-touch',-11]]},
{at:'j',turn:1,sheet:'s_red',note:N,hot:"dave's back.",hero:"dave's",parts:[sti(0,320,'s17_6',720,{mv:t=>({x:260*(1-soft(t,W('j')-.05,1))})})],sfx:[[W('j')-.03,'impact-medium-firm',-9]]}]});
