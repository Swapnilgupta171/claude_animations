// 15 The deleted joke (SCRIPTS-batch2.md). Plain phones, no logos.
REELDEF(W=>{const S='9TO5MAC, AUG 2019';
const tiles=(k)=>{const F=[C.navy,C.red,C.sky,C.yellow];for(let i=0;i<9;i++){const x=(i%3-1)*300,y=(Math.floor(i/3)-1)*205,g=[4,0,7,2,8,3,5,1,6].indexOf(i)<k*9.2;at(x,y,1,0,()=>{if(g){ctx.save();ctx.setLineDash([16,13]);R(-125,-80,250,160,12,null,7,'rgba(255,249,236,.75)');ctx.restore()}else vtile(250,160,F[i%4])})}};
return[
{at:'a',sheet:'s_sky',hot:'samsung made fun headphone jack.',hero:'fun',src:S,parts:[sti(-210,340,'s14_2',560),p(270,250,440,240,()=>at(0,0,.55,0,()=>jack(0)),{z:80,r:-4})],sfx:[[W('a:2'),'pop-medium-in',-12]]},
{at:'a:12',sheet:'s_red',hot:'samsung rid headphone jack.',hero:'samsung',src:S,parts:[p(0,560,820,240,()=>jack(0),{r:-3}),p(0,220,420,520,()=>nud('surprised',480),{z:80})],sfx:[[W('a:12'),'notification-failure-wobble',-10]]},
{at:'b',sheet:'s_burst2',hot:'ads brutal.',hero:'brutal',parts:[p(0,330,840,720,()=>at(0,-190,1,0,()=>tv(740,440,()=>art('s14_2',400,{y:10}))))]},
{at:'b:4',sheet:'s_ink',hot:'iphone, little adapter,',hero:'adapter',parts:[sti(0,330,'s14_1',680)]},
{at:'b:14',sheet:'s_kraft',hot:'sad life.',hero:'sad',parts:[sti(0,300,'s14_1',760,{flip:1})],sfx:[[W('b:15'),'notification-failure-wobble',-13]]},
{at:'c',sheet:'s_cream',hot:'joke promise about you.',hero:'promise',parts:[p(-230,380,440,560,()=>{box(-200,-250,400,500,14,C.sky);text('THEM',0,-180,84,INK);text('HA HA',0,30,110,C.red)}),p(230,380,440,560,()=>{box(-200,-250,400,500,14,C.yellow);text('YOU',0,-180,84,INK);text('NOT US.',0,-10,84,C.red);fit('PROMISE.',0,90,76,340,INK)},{t:W('c:8')-.05,z:80})],sfx:[[W('c:8'),'foley-card-touch',-11]]},
{at:'d',sheet:'s_night',hot:'they took away.',hero:'took',parts:[p(0,350,840,280,()=>at(0,0,1.05,0,()=>jack(0)))]},
{at:'d:4',sheet:'s_sky',hot:'we never would.',hero:'never',parts:[p(0,570,820,250,()=>jack(1,C.navy)),sti(0,210,'s14_6',420,{z:80})],sfx:[[W('d:4'),'notification-success-pluck',-12]]},
{at:'e',turn:1,sheet:'s_burst',hot:'2019, new samsung phone',hero:'2019',src:S,parts:[sti(0,330,'s14_6',700)],sfx:[[W('e:7'),'shimmer-medium-bright',-12]]},
{at:'e:9',sheet:'s_red',hot:"guess didn't have.",hero:"didn't",src:S,parts:[p(0,560,820,240,()=>jack(0,C.navy)),sti(0,240,'s14_3',400,{z:80,mv:t=>({y:30*Math.abs(sin((t-W('e:9'))*2.4))})})],sfx:[[W('e:13'),'impact-medium-hard',-9]]},
{at:'f',sheet:'s_ink',hot:"ads disappearing samsung's own youtube",hero:'disappearing',src:S,parts:[p(0,350,920,640,t=>tiles(clamp((t-W('f:3'))/(W('f:9')-W('f:3')))),{live:1,b:0})],sfx:[[W('f:4'),'faller-1s-soft',-12]]},
{at:'f:10',sheet:'s_night',hot:'very quietly.',hero:'quietly',parts:[sti(0,320,'s14_4',640,{mv:t=>({x:-120+120*go(t,W('f:10')-.1,1.6)})})]},
{at:'g',sheet:'s_burst2',hot:'laugh other guy.',hero:'laugh',parts:[sti(0,330,'s14_2',680)]},
{at:'g:8',sheet:'s_kraft',hot:'check own plans first.',hero:'check',parts:[p(110,360,540,620,()=>{box(-240,-290,480,580,10,CR);fit('OUR PLANS',0,-215,76,400,C.red);['BIGGER SCREEN','NEW COLORS','NO JACK'].forEach((s,i)=>{const y=-110+i*130;R(-205,y-26,52,52,8,null,7);fit(s,-130,y+2,50,340,i==2?C.red:INK,{align:'left'})});E(-40,152,220,62,null,10,C.red)},{r:3}),p(-320,170,320,430,()=>nud('skeptical',410),{z:90})],sfx:[[W('g:11'),'writing-marker-draw',-12]]},
{at:'h',sheet:'s_cream',hot:'deleted joke.',hero:'deleted',parts:[p(0,240,420,480,()=>at(0,20,1.25,0,()=>trash()),{z:60}),p(0,570,300,210,()=>vtile(260,170,C.red),{z:50,r:12,mv:t=>({y:-70*go(t,W('h'),.8)})})],sfx:[[W('h:1'),'impact-light-hard',-11]]},
{at:'i',turn:1,sheet:'s_red',hot:'nobody memory.',hero:'memory',parts:[sti(0,330,'s14_5',720)],sfx:[[W('i:3')-.03,'impact-medium-firm',-8]]}]});
