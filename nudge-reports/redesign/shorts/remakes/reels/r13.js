// 13 The fake prank (SCRIPTS-batch2.md). Made-up cartoon faces, plain cars, no logos.
REELDEF(W=>{const S1='PEPSI "TEST DRIVE", 2013',S2='"TEST DRIVE 2", 2014';
return[
{at:'a',sheet:'s_burst2',hot:'pepsi caught faking prank.',hero:'faking',src:S1,parts:[sti(0,320,'s20_5',700),p(230,620,420,190,()=>stamp('FAKE',400,170),{t:W('a:3')-.05,z:90,r:9})],sfx:[[W('a:3'),'impact-medium-firm',-9]]},
{at:'a:6',sheet:'s_red',hot:'pranked guy',hero:'pranked',src:S2,parts:[sti(0,330,'s20_2',680)],sfx:[[W('a:8'),'notification-failure-wobble',-12]]},
{at:'b',sheet:'s_sky',hot:'2013, jeff gordon disguise,',hero:'disguise',src:S1,lim:480,wy:-260,parts:[sti(-60,330,'s20_5',680),p(300,150,300,150,()=>sign('2013',280,130,{f:C.yellow,c:INK}),{z:90,r:6})]},
{at:'b:11',sheet:'s_night',hot:'scared car salesman half death',hero:'scared',src:S1,parts:[sti(0,340,'s12_2',700)],sfx:[[W('b:13'),'notification-failure-wobble',-11]]},
{at:'c',sheet:'s_cream',hot:'everybody loved',hero:'loved',parts:[sti(0,290,'s05_4',480),...[-300,0,300].map((x,i)=>p(x,630+(i%2)*40,150,150,()=>P('M0,52 C-90,-10 -60,-70 -22,-58 C-8,-54 0,-40 0,-32 C0,-40 8,-54 22,-58 C60,-70 90,-10 0,52Z',C.red,8),{t:W('c')+.1+i*.12,z:80+i}))],sfx:[[W('c:1'),'pop-medium-in',-12]]},
{at:'d',turn:1,sheet:'s_red',hot:'salesman actor.',hero:'actor',src:'SNOPES',parts:[sti(0,320,'s12_2',660),p(0,170,480,210,()=>stamp('ACTOR',460,190),{t:W('d:5')-.05,z:90,r:-7})],sfx:[[W('d:5'),'impact-medium-hard',-8]]},
{at:'d:6',sheet:'s_sky',hot:'car writer travis said so.',hero:'travis',src:'JALOPNIK, 2013',parts:[sti(-90,300,'s20_1',620),p(290,620,340,230,()=>bubble('FAKE.',300,150,{z:100}),{t:W('d:12')-.05,z:90})],sfx:[[W('d:12'),'pop-medium-in',-11]]},
{at:'e',sheet:'s_ink',hot:'brands send statement.',hero:'statement',parts:[p(0,340,540,660,()=>{box(-250,-310,500,620,8,CR);fit('STATEMENT',0,-230,78,420,C.red);for(let i=0;i<8;i++)R(-200,-150+i*50,[400,370,400,340,390,400,360,210][i],20,8,C.creamDD,0)},{r:-4})]},
{at:'e:6',sheet:'s_burst',hot:'pepsi sent taxi.',hero:'taxi',src:S2,parts:[sti(0,310,'s12_4',400,{mv:t=>({x:-260*(1-soft(t,W('e:6'),1))})})],sfx:[[W('e:9')-.03,'impact-medium-firm',-10]]},
{at:'f',sheet:'s_cream',hot:'travis gets in.',hero:'in',src:S2,parts:[sti(130,280,'s12_4',340),sti(-330,300,'s20_3',430,{z:90})]},
{at:'f:3',sheet:'s_night',hot:"driver been prison.",hero:'prison',src:S2,parts:[sti(0,320,'s12_5',700)],sfx:[[W('f:9'),'impact-light-firm',-11]]},
{at:'g',sheet:'s_sky',hot:'police show up,',hero:'police',src:S2,parts:[sti(0,310,'s12_6',420)],sfx:[[W('g:2'),'mechanical-switch-heavy',-11]]},
{at:'g:5',sheet:'s_red',hot:'driver takes off.',hero:'off',src:S2,parts:[sti(210,480,'s12_4',270,{mv:t=>({x:-90+130*go(t,W('g:5'),1.6)})}),sti(-190,190,'s12_6',290,{z:80,mv:t=>({x:-60+90*go(t,W('g:5'),1.6)})})],sfx:[[W('g:8'),'whoosh-fast-soft',-10]]},
{at:'h',turn:1,sheet:'s_burst2',hot:'jeff gordon. again.',hero:'gordon',src:S2,parts:[sti(0,330,'s13_2',720)],sfx:[[W('h:2'),'impact-medium-hard',-9]]},
{at:'i',sheet:'s_kraft',hot:'everyone involved says real.',hero:'real',note:'SOME VIEWERS STILL DOUBT IT',parts:[p(-120,310,480,660,()=>nud('skeptical',620)),p(270,560,360,200,()=>stamp('REAL?',340,170),{z:90,r:7,t:W('i:6')-.05})],sfx:[[W('i:6'),'foley-card-touch',-11]]},
{at:'j',sheet:'s_night',hot:'biggest critic star next ad.',hero:'star',parts:[p(0,330,820,700,()=>at(0,-180,1,0,()=>tv(740,440,()=>art('s20_2',400,{y:0})))),p(330,640,190,190,()=>P('M0,-84 L24,-28 84,-24 38,16 54,76 0,42 -54,76 -38,16 -84,-24 -24,-28Z',C.yellow,10),{t:W('j:6')-.05,z:90,r:8})],sfx:[[W('j:6'),'shimmer-medium-bright',-10]]},
{at:'k',sheet:'s_cream',hot:'argue calls out.',hero:'argue',parts:[sti(-60,300,'s20_3',640),p(270,630,380,220,()=>bubble('ACTUALLY...',360,140,{z:80}),{z:90})]},
{at:'l',turn:1,sheet:'s_red',hot:'give ride.',hero:'ride',parts:[sti(0,320,'s20_4',700)],sfx:[[W('l:6')-.03,'impact-medium-firm',-8]]}]});
