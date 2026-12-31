// The $1,000 omelet, a conversation: the owner talks on kraft paper, Nudge talks on blue/night. SCRIPTS-v2.md no. 3
REELDEF(W=>{
const price=(s,w,h,o={})=>()=>tag(s,{w,h,z:h*.62,...o});
const nod=(a,s=1)=>t=>({r:s*1.6*sin((t-a)*5)*Math.exp(-(t-a)*1.1)});
const skyline=()=>{for(let i=0;i<9;i++){const h=180+rnd(i+3)*320,x=-480+i*108;box(x,270-h,100,h,0,[C.navy,C.brownD,C.sky,C.redD][i%4],8);for(let k=0;k<8;k++)if(rnd(i*9+k)>.3)R(x+16+(k%2)*40,270-h+24+Math.floor(k/2)*58,24,30,0,C.yellow,3)}P('M20,-90 L34,-250 L48,-90Z',C.creamDD,7)};
const rows=[['STEAK','$$$'],['SALMON','$$$'],['PASTA','$$'],['TOAST','$']];
return[
{at:'a',sheet:'s_kraft',hot:'everybody cheapest menu.',hero:'cheapest',lim:470,wy:-250,parts:[
 sti(-250,300,'s01_2',640,{mv:nod(.2)}),
 p(250,320,470,590,t=>at(0,0,.9,0,()=>menu(t>W('a:3')?[...rows.slice(0,3),['TOAST','$',1]]:rows,{g:112})),{r:3,live:1})],sfx:[[W('a:3'),'writing-marker-draw',-11]]},
{at:'b',sheet:'s_sky',hot:'$1,000 omelet.',hero:'$1,000',lim:470,wy:-250,parts:[
 p(-290,300,360,500,()=>nud('whisper',480)),
 sti(190,250,'s03_1',330,{t:W('b:3')}),
 p(200,520,440,210,price('$1,000',420,180),{t:W('b:2'),r:-6,z:95})],sfx:[[W('b:2'),'impact-medium-firm',-9]]},
{at:'c',sheet:'s_kraft',hot:'who\'s order that?',hero:'who\'s',lim:470,wy:-250,parts:[
 sti(-130,300,'s01_2',760,{mv:nod(W('c'))}),
 sti(330,250,'s03_1',170,{z:90}),p(330,410,240,120,price('$1,000',220,100),{r:-5,z:95})]},
{at:'d',sheet:'s_night',hot:'doesn\'t matter.',hero:'matter',lim:470,wy:-250,parts:[p(0,320,620,760,()=>nud('skeptical',720))]},
{at:'e',sheet:'s_night',hot:'new york really',hero:'york',src:'NORMA\u2019S, NEW YORK: CBS NEWS, 2004',lim:470,wy:-250,parts:[
 p(0,470,1000,560,skyline),sti(0,230,'s03_2',560,{t:W('e:1')})]},
{at:'f',sheet:'s_red',hot:'lobster, caviar, thousand',hero:'thousand',src:'NORMA\u2019S, NEW YORK: CBS NEWS, 2004',lim:470,wy:-250,parts:[
 sti(-230,470,'s03_6',330),sti(240,480,'s03_5',290,{t:W('f:1')}),sti(-60,170,'s03_1',290,{z:80}),
 p(250,200,400,190,price('$1,000',380,165),{t:W('f:3'),r:-7,z:100})],sfx:[[W('f:1'),'foley-card-touch',-12],[W('f:3'),'impact-medium-firm',-9]]},
{at:'g',sheet:'s_sky',hot:'dared expense',hero:'expense',src:'NORMA\u2019S, NEW YORK: CBS NEWS, 2004',lim:470,wy:-250,parts:[
 p(150,320,520,690,()=>menu([['OMELET','',1],['','$1,000',1]],{g:86})),
 p(150,165,470,200,()=>stamp('EXPENSE THIS',460,170),{t:W('g:5'),r:-7,z:100}),
 p(-320,280,340,460,()=>nud('reveal',440),{z:90})],sfx:[[W('g:5'),'impact-medium-hard',-9]]},
{at:'h',sheet:'s_kraft',hot:'what\'s it for?',hero:'what\'s',lim:470,wy:-250,parts:[
 sti(170,300,'s01_2',760,{mv:nod(W('h'))}),
 p(-300,420,260,340,()=>text('?',0,14,300,C.yellow,{lw:34}),{t:W('h:2'),mv:t=>({r:4*sin(t*2)})})]},
{at:'i',sheet:'s_night',hot:'small version too. hundred dollars.',hero:'hundred',src:'NORMA\u2019S, NEW YORK: CBS NEWS, 2004',lim:470,wy:-250,parts:[
 sti(-200,300,'s03_1',400),p(-200,560,420,190,price('$1,000',400,165),{r:-5,z:90}),
 sti(290,215,'s03_1',190,{t:W('i:3')}),p(290,380,300,150,price('$100',270,130,{f:C.sky}),{t:W('i:7'),r:5,z:95})],sfx:[[W('i:3'),'pop-medium-in',-12],[W('i:7'),'impact-light-firm',-10]]},
{at:'j',sheet:'s_kraft',hot:'hundred\'s not bad.',hero:'bad',lim:470,wy:-250,parts:[
 sti(-170,300,'s01_2',720,{tilt:5,mv:t=>({r:2*sin(t*2.4)})}),
 sti(280,230,'s03_1',230,{z:90}),p(280,430,340,170,price('$100',310,150,{f:C.sky}),{r:5,z:95})]},
{at:'k',turn:1,sheet:'s_red',hot:'omelet.',hero:'omelet',lim:470,wy:-250,parts:[
 sti(0,330,'s03_1',560,{mv:t=>({y:-14*soft(t,W('k'),2.4)})})]},
{at:'l',sheet:'s_kraft',hot:'oh no.',hero:'no',lim:470,wy:-250,parts:[
 p(0,330,900,760,t=>{const q=R(-440,-370,880,740,10,C.creamD,11);clip(q,()=>{const k=1+.12*soft(t,W('l'),1.6);at(0,0,k,0,()=>art('s01_2',1500,{y:360}))});R(-440,-370,880,740,10,null,11)},{live:1})],sfx:[[W('l:1'),'faller-1s-soft',-12]]},
{at:'m',sheet:'s_red',hot:'price anchoring.',hero:'anchoring',lim:470,wy:-250,parts:[
 p(-90,330,520,600,()=>at(0,30,1.15,0,()=>anchorI('$1,000')),{mv:t=>({y:560*(1-soft(t,W('m:2')-.35,.5))})}),
 p(350,250,260,360,()=>nud('aha',340),{z:80})],sfx:[[W('m:2')+.05,'impact-medium-hard',-7]]},
{at:'n',sheet:'s_sky',hot:'one huge number, next cheap.',hero:'cheap',lim:470,wy:-250,parts:[
 p(0,460,960,420,price('$1,000',900,380),{t:W('n:2'),r:-4,z:60}),
 p(0,190,700,330,t=>{const k=soft(t,W('n:9')-.25,.6);at(0,0,1-.45*k,0,price('$100',560,260,{f:C.red,c:CR}))},{t:W('n:6'),r:4,z:90,live:1})],sfx:[[W('n:2'),'impact-medium-firm',-8],[W('n:6'),'foley-card-touch',-11],[W('n:9')-.2,'faller-1s-soft',-14]]}]});
