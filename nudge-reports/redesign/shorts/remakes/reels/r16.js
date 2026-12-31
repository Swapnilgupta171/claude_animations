// 16 Praying for Coke (SCRIPTS-batch2.md). Plain red and blue cans, no logos.
REELDEF(W=>{const S='ROGER ENRICO, EX-PEPSI CEO',H='HARVARD CASE: 1975 TO MID-1990S';
return[
{at:'a',sheet:'s_sky',hot:"boss pepsi",hero:'boss',src:S,parts:[sti(0,330,'s15_1',700)]},
{at:'a:6',sheet:'s_night',hot:"coke didn't exist,",hero:"didn't",src:S,parts:[p(0,340,480,700,()=>{ctx.save();ctx.setLineDash([24,18]);R(-150,-270,300,540,50,null,12,CR);ctx.restore();text('?',0,10,300,C.yellow)})],sfx:[[W('a:9'),'faller-1s-soft',-12]]},
{at:'a:11',sheet:'s_burst',hot:'pray someone invent',hero:'pray',src:S,parts:[sti(0,310,'s15_1',620,{z:80}),p(0,690,260,200,()=>at(0,30,1,0,()=>{E(0,0,120,34,null,30);E(0,0,120,34,null,16,C.yellow)}),{b:0,z:90})],sfx:[[W('a:12'),'shimmer-medium-bright',-10]]},
{at:'b',sheet:'s_red',hot:"his rival.",hero:'rival',parts:[sti(-230,320,'s15_2',520),sti(230,320,'s15_3',520)]},
{at:'b:3',sheet:'s_kraft',hot:'praying opposite.',hero:'opposite',parts:[p(0,320,520,660,()=>nud('confused',640))],sfx:[[W('b:8'),'notification-failure-wobble',-13]]},
{at:'c',turn:1,sheet:'s_burst2',hot:'happens fight.',hero:'fight',parts:[sti(-220,320,'s15_2',560,{mv:t=>({x:26*go(t,W('c:6'),.5)})}),sti(220,320,'s15_3',560,{mv:t=>({x:-26*go(t,W('c:6'),.5)})})],sfx:[[W('c:7'),'impact-medium-firm',-10]]},
{at:'c:8',sheet:'s_cream',hot:'coke makes ad.',hero:'coke',parts:[p(0,340,820,700,()=>at(0,-180,1,0,()=>tv(740,440,()=>art('s15_2',350,{y:0}))))],sfx:[[W('c:8'),'mechanical-switch-heavy',-13]]},
{at:'c:12',sheet:'s_sky',hot:'pepsi makes fun',hero:'fun',parts:[p(0,340,820,700,()=>at(0,-180,1,0,()=>tv(740,440,()=>{art('s15_3',350,{x:-120});text('HA!',150,-40,110,C.red)},{f:C.navy})))],sfx:[[W('c:12'),'mechanical-switch-heavy',-13]]},
{at:'c:17',sheet:'s_night',hot:'uncle picks side dinner.',hero:'uncle',parts:[sti(0,330,'s15_4',680)],sfx:[[W('c:19'),'foley-card-touch',-12]]},
{at:'d',sheet:'s_cream',hot:'twenty years, both growing.',hero:'both',src:H,note:'NOT TO SCALE',parts:[p(0,320,900,640,t=>{bars2(t,W('d:7'),W('d:13')-W('d:7')+.6)},{live:1})],sfx:[[W('d:9'),'data-countup-medium',-12]]},
{at:'d:14',sheet:'s_red',hot:'around ten percent year.',hero:'ten',src:H,parts:[sti(-250,300,'s15_2',400),sti(250,300,'s15_3',400),p(0,600,560,220,()=>sign('10% A YEAR',540,190,{f:C.yellow,c:INK}),{z:90,r:-2,t:W('d:15')-.05})],sfx:[[W('d:15'),'impact-light-firm',-10]]},
{at:'e',turn:1,sheet:'s_ink',hot:'never coke against pepsi.',hero:'never',parts:[p(0,250,900,620,()=>{for(const x of[-400,400])box(x-22,-270,44,500,8,x<0?C.red:C.navy,10);for(const y of[-210,-110,-10]){L(`M-400,${y} H400`,18);L(`M-400,${y} H400`,8,CR)}box(-440,200,880,80,8,C.sky,10)}),sti(-160,360,'s15_2',420,{z:80}),sti(160,360,'s15_3',420,{z:82})]},
{at:'f',sheet:'s_sky',hot:'cola everything else fridge.',hero:'cola',parts:[sti(230,340,'s15_5',680),sti(-350,270,'s15_2',290,{z:80}),sti(-130,270,'s15_3',290,{z:82}),p(-190,560,420,170,()=>bubble('VS.',240,110,{z:80,f:C.yellow,side:-1}),{z:85})],sfx:[[W('f:4'),'foley-card-touch',-11]]},
{at:'g',sheet:'s_kraft',hot:'nobody argument water better.',hero:'water',parts:[sti(0,320,'s15_6',640)]},
{at:'h',sheet:'s_burst2',hot:'you picked side.',hero:'side',parts:[sti(-230,330,'s15_2',540),sti(230,330,'s15_3',540),p(-230,650,150,130,()=>P('M-56,-50 H56 L0,50Z',C.yellow,10),{z:90,live:1,mv:t=>({x:460*go(t,W('h:1'),.6)})})],sfx:[[W('h:1'),'mechanical-slider-light',-11]]},
{at:'i',turn:1,sheet:'s_red',hot:'either bought cola.',hero:'cola',parts:[sti(0,300,'s01_6',560),sti(-330,260,'s15_2',330,{z:80}),sti(330,260,'s15_3',330,{z:82})],sfx:[[W('i:5')-.03,'impact-medium-hard',-8],[W('i:5')+.1,'money-coin-drop',-10]]}]});
