// 20 Two coffee shops (SCRIPTS-batch2.md). A story, labelled on every scene.
REELDEF(W=>{const N='A STORY, NOT A REAL CASE';
const F1=(o={})=>front('GREAT COFFEE',{f:C.red,...o}),F2=(o={})=>front('LATE? WE\u2019RE FAST.',{f:C.navy,sf:C.yellow,sc:INK,...o});
return[
{at:'a',sheet:'s_sky',note:N,hot:'two coffee shops same street.',hero:'two',parts:[p(-250,340,480,640,()=>front('COFFEE',{f:C.red})),p(250,340,480,640,()=>front('COFFEE',{f:C.navy}))]},
{at:'a:8',sheet:'s_cream',note:N,hot:'everybody.',hero:'everybody',parts:[p(0,470,480,600,()=>at(0,0,.88,0,()=>front('COFFEE',{f:C.red})),{z:20}),sti(0,170,'s01_5',420,{z:70})]},
{at:'a:12',sheet:'s_burst2',note:N,hot:'people late.',hero:'late',parts:[p(-230,400,480,620,()=>at(0,0,.95,0,()=>front('COFFEE',{f:C.navy}))),sti(220,280,'s18_5',520,{z:80,flip:1})],sfx:[[W('a:18'),'foley-card-touch',-11]]},
{at:'b',sheet:'s_red',note:N,hot:'sign. "great coffee."',hero:'great',parts:[p(0,320,620,720,()=>at(0,-10,1.25,0,()=>F1()))],sfx:[[W('b:5'),'foley-card-touch',-12]]},
{at:'b:7',sheet:'s_ink',note:N,hot:'every other shop street.',hero:'every',parts:[...[0,1,2,3,4,5].map(i=>p(-310+(i%3)*310,560-Math.floor(i/3)*380,300,370,()=>at(0,0,.6,0,()=>F1({f:[C.red,C.sky,C.navy,C.yellow,C.red,C.navy][i],sc:i==3?INK:CR})),{t:W('b:7')+i*.12,z:40+i}))],sfx:[[W('b:7'),'foley-card-touch',-13],[W('b:7')+.36,'foley-card-touch',-13]]},
{at:'c',turn:1,sheet:'s_kraft',note:N,hot:'late? fast."',hero:'fast',parts:[p(0,320,620,720,()=>at(0,-10,1.25,0,()=>F2()))],sfx:[[W('c:6'),'impact-light-firm',-10]]},
{at:'d',sheet:'s_sky',note:N,hot:'no chairs. one window.',hero:'one',parts:[sti(0,330,'s18_6',660)]},
{at:'d:4',sheet:'s_night',note:N,hot:'lids already on.',hero:'already',parts:[p(0,320,900,440,()=>{for(let i=0;i<4;i++)at(-318+i*212,20,1,0,()=>cup(300,{f:[C.red,C.yellow,C.sky,C.red][i],eyes:1}))})],sfx:[[W('d:4'),'foley-card-touch',-12],[W('d:8'),'foley-card-touch',-12]]},
{at:'e',turn:1,sheet:'s_ink',note:N,hot:'eight fifty-two.',hero:'fifty-two',parts:[p(0,330,520,520,()=>clock(8,52,230))],sfx:[[W('e'),'time-clock-fast',-13]]},
{at:'e:3',sheet:'s_burst2',note:N,lim:660,hot:'running. shoe',hero:'shoe',parts:[sti(0,330,'s18_5',700,{mv:t=>({x:-150*(1-soft(t,W('e:3'),1.2))})})],sfx:[[W('e:8'),'notification-failure-wobble',-13]]},
{at:'f',sheet:'s_sky',note:N,hot:'runs past great coffee.',hero:'past',wy:-240,lim:520,parts:[...[0,1,2,3].map(i=>p(-300+i*480,430,440,580,()=>at(0,0,.92,0,()=>F1({f:[C.red,C.sky,C.navy,C.red][i]})),{z:20+i,mv:t=>({x:-560*go(t,W('f'),W('f:9')-W('f')+.6)})})),sti(20,150,'s18_5',430,{z:80,mv:t=>({y:8*sin(t*5)})})],sfx:[[W('f:2'),'whoosh-fast-soft',-14],[W('f:7'),'whoosh-fast-soft',-14]]},
{at:'g',turn:1,sheet:'s_red',note:N,hot:"stops sign about her.",hero:'her',parts:[p(130,400,540,640,()=>at(0,-10,1.1,0,()=>F2())),sti(-290,200,'s18_5',420,{z:80})],sfx:[[W('g:2'),'impact-light-firm',-10]]},
{at:'h',sheet:'s_kraft',note:N,hot:'scared losing people,',hero:'scared',parts:[sti(0,310,'s19_1',560)]},
{at:'h:7',sheet:'s_burst',note:N,hot:'talked all them.',hero:'all',parts:[sti(0,330,'s19_4',680)],sfx:[[W('h:9'),'pop-medium-in',-11]]},
{at:'h:14',sheet:'s_night',note:N,hot:'nobody looked up.',hero:'nobody',parts:[sti(0,320,'s19_3',440)]},
{at:'i',sheet:'s_cream',note:N,hot:'"everybody" never bought',hero:'never',parts:[p(0,470,480,600,()=>at(0,0,.88,0,()=>F1()),{z:20}),sti(0,170,'s19_1',330,{z:70})]},
{at:'j',turn:1,sheet:'s_red',note:N,hot:'late people every morning.',hero:'late',parts:[sti(130,330,'s19_6',680,{z:80}),sti(-300,300,'s19_2',430,{z:40})],sfx:[[W('j:1')-.03,'impact-medium-firm',-8]]}]});
