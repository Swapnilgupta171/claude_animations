// 5 Two pizza shops, a "pick one" game (SCRIPTS-v2.md)
REELDEF(W=>{const N='MADE-UP NUMBERS, REAL MATH',P0=TLJ.lines.find(l=>l.id=='b').t1;
const fc=(k,h,y)=>{ctx.save();const q=new Path2D();q.rect(-320,-900,640,970);ctx.clip(q);art(k,h,{y});ctx.restore()};
const A=(s='$6')=>{fc('s01_1',390,-100);stand(C.red,CR,s)},Bb=(s='$20')=>{fc('s01_2',390,-100);stand(C.navy,C.sky,s,{wood:C.brownD,sf:INK,sc:C.yellow})};
const num=(n,f)=>()=>{E(0,0,74,74,f,10);text(n,0,5,104,CR,{lw:16})};
const coins=(n,c)=>{for(let i=0;i<n;i++)at((i%c-(c-1)/2)*104,(Math.floor(i/c)-(Math.ceil(n/c)-1)/2)*92,1,0,()=>coin(46))};
const two=(a,b)=>[p(-262,360,500,620,()=>at(0,10,.96,0,()=>A(a))),p(262,360,500,620,()=>at(0,10,.96,0,()=>Bb(b)))];
return[
{at:'a',sheet:'s_sky',note:N,hot:'two pizza two hundred',hero:'pizza',parts:[p(-262,360,500,620,()=>at(0,10,.96,0,()=>A('PIZZA'))),p(262,360,500,620,()=>at(0,10,.96,0,()=>Bb('PIZZA'))),
 p(-262,690,440,140,()=>sign('200 A DAY',420,120,{f:C.yellow,c:INK}),{t:W('a:5')-.05,z:92,r:-2}),p(262,690,440,140,()=>sign('40 A DAY',420,120,{f:C.yellow,c:INK}),{t:W('a:12')-.05,z:92,r:2})],sfx:[[W('a:5'),'foley-card-touch',-11],[W('a:12'),'foley-card-touch',-11]]},
{at:'b',turn:1,sheet:'s_burst2',note:N,hot:'more money? pick one.',hero:'pick',parts:[...two('200','40'),p(-262,690,170,170,num('1',C.red),{z:92,t:W('b:4')-.05}),p(262,690,170,170,num('2',C.navy),{z:92,t:W('b:4')+.1}),
 p(0,330,190,190,t=>{const u=clamp((t-P0)/1.15);E(0,0,86,86,CR,10);ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,72,-Math.PI/2,-Math.PI/2+TAU*(1-u));ctx.closePath();ctx.fillStyle=C.red;ctx.fill();E(0,0,12,12,INK,0)},{live:1,z:96,t:W('b:4')})],sfx:[[W('b:4'),'pop-medium-in',-10],[P0,'time-clock-fast',-12]]},
{at:'c',sheet:'s_red',note:N,hot:'six bucks.',hero:'six',parts:[p(-60,320,620,740,()=>at(0,20,1.2,0,()=>A())),sti(330,540,'s01_3',290,{tilt:8,z:90,mv:t=>({r:3*sin(t*2)})})]},
{at:'c:5',sheet:'s_burst',note:N,hot:'line around block.',hero:'block',parts:[sti(20,570,'s01_5',330,{z:20}),sti(-40,340,'s01_5',390,{flip:1,z:40,t:W('c:7')}),sti(10,80,'s01_5',450,{z:60,t:W('c:10')-.05})],sfx:[[W('c:7'),'foley-card-touch',-13],[W('c:10'),'foley-card-touch',-11]]},
{at:'d',sheet:'s_cream',note:N,hot:'not sat down breakfast.',hero:'breakfast',parts:[sti(-150,320,'s01_1',640),p(280,500,340,340,t=>clock(8,go(t,W('d'),2)*60*9,160),{live:1,z:80})],sfx:[[W('d'),'time-clock-fast',-14]]},
{at:'e',sheet:'s_night',note:N,hot:'twenty. dave. hi, dave.',hero:'dave',parts:[p(-190,320,560,720,()=>at(0,10,1.08,0,()=>Bb())),sti(300,230,'s01_4',540,{t:W('e:7')-.05,z:90,flip:1})],sfx:[[W('e:7'),'notification-failure-wobble',-12]]},
{at:'f',sheet:'s_ink',note:N,hot:'closing',hero:'closing',parts:[p(0,330,520,640,t=>{at(0,20,1.05,0,()=>{stand(C.red,CR,'$6');const k=soft(t,W('f')+.05,.6);ctx.save();const q=new Path2D();q.rect(-200,-212,400,270);ctx.clip(q);for(let i=0;i<7;i++)R(-201,-212-280*(1-k)+i*40,402,40,0,'#9aa3aa',6);ctx.restore();if(k>.98)at(0,-80,1,-5,()=>sign('CLOSED',270,100,{f:CR,c:C.red}))})},{live:1})],sfx:[[W('f')+.1,'mechanical-slider-light',-10],[W('f')+.6,'impact-light-hard',-13]]},
{at:'f:2',sheet:'s_red',note:N,hot:"dollar every that's two hundred.",hero:'two',parts:[sti(-230,300,'s01_1',560),p(250,500,200,200,()=>coin(88),{t:W('f:5'),z:60}),p(250,240,400,190,()=>sign('$200',380,170,{f:C.yellow,c:INK}),{t:W('f:11')-.05,z:92,r:-3})],sfx:[[W('f:5'),'money-coin-drop',-12],[W('f:11'),'impact-medium-firm',-9]]},
{at:'g',sheet:'s_sky',note:N,hot:'eight. three hundred twenty.',hero:'three',parts:[sti(-230,300,'s01_2',560),p(250,540,460,200,()=>coins(8,4),{t:W('g:3'),z:60}),p(250,240,400,190,()=>sign('$320',380,170,{f:C.yellow,c:INK}),{t:W('g:5')-.05,z:92,r:3})],sfx:[[W('g:3'),'money-coin-drop',-9],[W('g:5'),'impact-medium-firm',-8]]},
{at:'h',sheet:'s_burst2',note:N,hot:'time lunch.',hero:'lunch',parts:[sti(-140,320,'s01_2',640),sti(260,290,'s01_3',350,{z:90,tilt:-6}),p(290,610,300,190,()=>sign('LUNCH',280,120,{f:C.sky,c:INK}),{z:70,r:4})]},
{at:'i',turn:1,sheet:'s_red',note:N,hot:"long line busy.",hero:'busy',parts:[p(0,470,460,560,()=>at(0,30,.86,0,()=>A('$200')),{z:20}),sti(0,170,'s01_5',420,{z:70})]},
{at:'j',sheet:'s_night',note:N,hot:"doesn't rich.",hero:'rich',parts:[p(-210,330,500,620,()=>at(0,10,.98,0,()=>Bb('$320'))),sti(250,250,'s01_6',480,{z:90,t:W('j:5')-.1})],sfx:[[W('j:5')-.06,'impact-medium-hard',-8],[W('j:5')+.1,'money-coin-drop',-10]]}]});
