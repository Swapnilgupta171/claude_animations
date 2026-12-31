// 12 The streak (SCRIPTS-batch2.md). Our own brown owl, not the app's.
REELDEF(W=>{const S='PULSE 2.0, AUG 2026',O='JUNE 1 TO 30, 2026';
const fl=(k,n,h=520)=>{art(k,h);if(n!=null)at(0,h*.6,1,0,()=>sign(n,300,150,{f:C.yellow,c:INK,z:130}))};
return[
{at:'a',sheet:'s_sky',hot:'duolingo millions come back,',hero:'millions',src:S,parts:[sti(0,340,'s11_5',430)],sfx:[[W('a:2'),'foley-card-touch',-12]]},
{at:'a:8',sheet:'s_red',hot:'something already had.',hero:'already',parts:[sti(0,500,'s11_4',360,{z:50,mv:t=>({y:-150*(1-soft(t,W('a:11'),.7))})}),p(0,230,440,340,()=>at(0,-30,1.15,0,()=>gift({f:C.navy,open:1})),{z:60})],sfx:[[W('a:11'),'pop-medium-in',-11]]},
{at:'b',sheet:'s_cream',hot:'miss one day.',hero:'one',parts:[p(0,330,620,640,t=>cal(t<W('b:5')?16:17,t<W('b:6')?-1:17),{live:1,shot:0})],sfx:[[W('b:6'),'impact-light-firm',-11]]},
{at:'b:9',sheet:'s_night',hot:'two-hundred-day streak gone.',hero:'gone',parts:[p(0,380,560,760,()=>fl('s11_4','200',430),{end:W('b:12')}),p(0,380,560,760,()=>fl('s11_3','0',430),{t:W('b:12'),z:60})],sfx:[[W('b:12'),'faller-1s-soft',-10]]},
{at:'c',sheet:'s_ink',hot:"spanish career over.",hero:'over',parts:[sti(-110,300,'s11_2',560),p(270,590,440,260,()=>bubble('ADI\u00d3S.',380,160,{z:110}),{t:W('c:4'),z:90})],sfx:[[W('c:4'),'notification-failure-wobble',-12]]},
{at:'d',turn:1,sheet:'s_burst2',hot:'june, owl offer.',hero:'offer',src:O,parts:[sti(0,330,'s11_1',720)]},
{at:'d:8',sheet:'s_sky',hot:'three lessons,',hero:'three',src:'FOR STREAKS OF 30+ DAYS',parts:[...[1,2,3].map(i=>p(0,590-(i-1)*215,400,190,()=>{box(-185,-80,370,160,18,CR);fit('LESSON '+i,-48,4,56,220,INK);E(126,0,42,42,'#3f9a47',8);L('M106,0 L120,16 L148,-18',14,CR)},{t:W('d:'+(7+i))-.05,z:60+i}))],sfx:[[W('d:8'),'foley-card-touch',-12],[W('d:9'),'foley-card-touch',-12],[W('d:10'),'foley-card-touch',-12]]},
{at:'d:11',sheet:'s_kraft',hot:'old streak back.',hero:'streak',src:'FOR STREAKS OF 30+ DAYS',parts:[p(0,380,560,760,()=>fl('s11_4','200',430))],sfx:[[W('d:16'),'notification-success-pluck',-10]]},
{at:'e',sheet:'s_red',hot:'fifteen million',hero:'fifteen',src:S,parts:[sti(0,280,'s11_5',400),p(0,620,640,200,()=>sign('15 MILLION',600,170,{f:C.yellow,c:INK}),{t:W('e')+.1,z:90,r:-2})],sfx:[[W('e')+.1,'impact-medium-firm',-10]]},
{at:'f',sheet:'s_night',hot:'half no streak',hero:'half',src:S,parts:[p(0,350,960,560,t=>{for(let i=0;i<10;i++){const x=-376+(i%5)*188,y=i<5?-130:130,g=i>=5&&t>W('f:7');at(x,y,1,0,()=>{ctx.save();if(g){ctx.globalAlpha*=.95}art(g?'s11_3':'s11_4',210);ctx.restore()})}},{live:1})],sfx:[[W('f:7'),'faller-1s-soft',-12]]},
{at:'g',turn:1,sheet:'s_kraft',hot:'think about that.',hero:'think',parts:[p(0,320,520,660,()=>nud('thinking',640))]},
{at:'g:3',sheet:'s_burst',hot:'prize number. own number.',hero:'number',parts:[p(0,300,620,700,()=>{at(0,200,1,0,()=>{box(-230,-60,460,200,8,C.navy);fit('YOUR PRIZE',0,40,84,390,CR)});at(0,-60,1,-3,()=>sign('200',460,280,{f:C.yellow,c:INK,z:250}));for(const s of[-1,1])P(`M${s*200},-250 l${s*22},44 48,6 -36,34 10,48 -44,-24 -44,24 10,-48 -36,-34 48,-6Z`,C.red,8)})],sfx:[[W('g:6'),'shimmer-medium-bright',-11]]},
{at:'h',sheet:'s_ink',hot:'loss aversion.',hero:'loss',src:'KAHNEMAN & TVERSKY, 1979',lim:640,parts:[p(0,330,520,660,()=>nud('aha',640))]},
{at:'h:4',sheet:'s_cream',lim:660,hot:'losing hurts more good.',hero:'hurts',src:'KAHNEMAN & TVERSKY, 1979',parts:[p(0,330,900,680,t=>balance(-go(t,W('h:6'),.8),()=>at(0,-20,1,0,()=>sign('LOSE',210,96,{f:C.red})),()=>at(0,-20,1,0,()=>sign('GET',190,96,{f:C.yellow,c:INK}))),{live:1})],sfx:[[W('h:6'),'mechanical-slider-light',-11]]},
{at:'i',sheet:'s_sky',hot:"weren't scared spanish.",hero:"weren't",parts:[p(120,340,520,600,()=>book('HOLA|SPANISH','',C.red),{r:6}),p(-310,170,320,430,()=>nud('neutral',410),{z:90})]},
{at:'j',turn:1,sheet:'s_red',hot:'scared losing number.',hero:'number',parts:[sti(0,330,'s11_6',720,{}),p(66,214,300,160,()=>text('200',0,0,120,INK),{b:0,z:95,r:-5})],sfx:[[W('j:6')-.03,'impact-medium-hard',-8]]}]});
