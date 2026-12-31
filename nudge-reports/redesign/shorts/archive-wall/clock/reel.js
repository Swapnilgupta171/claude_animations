/* A. The countdown timer. World map: left column x~810, right column x~2390. */
const REEL={dur:44.2,assets:'crowd.jpg window.jpg shoes.jpg shoecase.jpg nassau.jpg clock.jpg study.jpg'};
const PC=[...Array(20)].map((_,i)=>[2390+(i%5-2)*192,800+(Math.floor(i/5)-1.5)*208]);
function setup(){CUT=5.0;END=40.1;
 KA=[[0,700,735,1.08,-1.6],[3.1,705,745,1.03,-.4,eO],[4.45,700,750,1.05,-.2,eL],[CUT,806,418,5.3,0,eI]];
 KB=[[CUT,PC[7][0]-52,PC[7][1]-58,9.2,-30],[6.4,2390,890,.985,0,eU],[7.08,2390,897,.998,0,eL],[7.85,2390,2085,1.0,.8,eS],[8.62,2390,2092,1.015,.8,eL],[9.35,2390,2850,1.03,-.6,eS],[11.5,2390,2840,1.08,-.6,eL],[12.2,810,2960,1.02,-1,eS],[13.12,812,2955,1.045,-1,eL],
 [13.85,810,4310,1.0,.8,eS],[17.0,812,4298,1.07,.8,eL],[19.3,812,4306,1.03,.8,eL],[20.02,2390,4500,1.02,-.8,eS],[20.75,2390,4505,1.035,-.8,eL],[21.5,2390,5850,1.0,.4,eS],[26.05,2390,5862,1.05,.4,eL],[26.72,810,6130,1.01,-1,eS],[29.1,810,6120,1.06,-1,eL],
 [29.85,810,7400,1.0,.8,eS],[36.95,812,7388,1.075,.8,eL],[37.6,810,8010,1.03,-.6,eS],[40.0,810,8000,1.07,-.6,eL],[41.55,1600,3330,.222,0,eM],[44.2,1600,3315,.231,0,eL]];
 N=[[2390,285],[2390,1745],[2390,2110],[810,2540],[810,3745],[2390,3925],[2390,5270],[810,5650],[810,6800]];ST=[0,7.05,8.6,11.45,13.1,19.35,20.8,26.05,29.1];
 CR=[[.35,2.95,'Wall Street, 1920: Bain News Service'],[5.7,7.1,'Count: Mathur et al., Princeton, 2019'],[7.7,8.75,'Nassau Hall, Princeton: Daderot, CC0'],[9.3,11.6,'Mathur et al., CSCW 2019'],[12.1,13.2,'Our sketch, not a real store'],[13.9,17.1,'Ottawa, 1938: Conrad Poirier'],[17.6,19.35,"Eaton's shoe department, 1905"],[20.0,20.85,'Philadelphia, 1940s: Marjory Collins'],[21.5,26.1,'Counts: Mathur et al., Princeton, 2019'],[26.75,29.15,'Our sketch, not a real store'],[29.9,36.95,"Eaton's shoe department, 1905"]]}
function build(){
 imgS('crowd',.72);imgS('window',.72);imgS('shoes',.72);imgS('nassau',.7);imgS('clock',.7);imgS('study',.7);imgS('shoecase',.75);
 for(const n of[27,14,31,9,52,28])label('n'+n,String(n).padStart(2,' '),270,{bg:C.ink});
 bake('live',330,130,()=>{ctx.fillStyle=C.cream;ctx.fill(rough(330,130,4));tex(330,130,'tw0',.4);ctx.fillStyle=C.red;ctx.beginPath();ctx.arc(-94,0,27,0,TAU);ctx.fill();ctx.font=font(92);ctx.fillStyle=C.ink;ctx.textAlign='left';ctx.fillText('LIVE',-44,33)},{sb:12});
 label('h1','PEOPLE ARE WATCHING',104);label('h2','THIS WITH YOU',122,{bg:C.red,blk:C.ink});
 bake('card',172,186,()=>{ctx.fillStyle='#F4EEDF';ctx.fill(rough(172,186,7,2));tex(172,186,'tw1',.3);ctx.fillStyle=C.ink;ctx.fillRect(-86,-93,172,16);ctx.fillStyle=C.red;ctx.beginPath();ctx.arc(-52,-58,14.5,0,TAU);ctx.fill();ctx.fillStyle='#3a342c';ctx.fillRect(-28,-66,92,16);ctx.fillStyle='#bdb3a0';ctx.fillRect(-66,-32,132,78);ctx.fillStyle='#8d8372';ctx.beginPath();ctx.moveTo(-52,36);ctx.lineTo(-18,-8);ctx.lineTo(6,18);ctx.lineTo(24,0);ctx.lineTo(54,36);ctx.fill();ctx.fillStyle=C.ink;ctx.fillRect(-66,58,84,16)},{m:24,sb:9});
 label('c1','20',250);label('c2','ONLINE STORES',122,{bg:C.red,blk:C.ink});
 label('p0','2019',150,{bg:C.red,blk:C.ink});label('p1','PRINCETON',170);label('p2','FAKE ACTIVITY',146);label('p3','MESSAGES',146,{bg:C.red,blk:C.ink});
 typed('note',880,330,[['people are',30,-28,56],['viewing this',30,46,56],['right now',30,120,56]]);typed('code',760,120,[['viewers = random( )',0,14,46,0,0,'center']]);label('r1','MOSTLY RANDOM',136,{bg:C.red,blk:C.ink});
 label('w0','WOW.',130,{bg:C.cream,fg:C.ink,blk:C.ash});label('w1','EVERYBODY',150);label('w2','WANTS THIS',138,{bg:C.red,blk:C.ink});label('w3','NOBODY',176);label('w4','HAD TO BE THERE',110,{bg:C.red,blk:C.ink});
 label('k1','COUNTDOWN',138);label('k2','CLOCKS',138,{bg:C.red,blk:C.ink});
 const cl=(n,col,a,b)=>bake(n,903,817,()=>{ctx.strokeStyle=ctx.fillStyle=col;ctx.lineWidth=3.6;for(let i=a;i<b;i++){const x=(i%21-10)*43,y=(Math.floor(i/21)-9)*43;ctx.beginPath();ctx.arc(x,y,14.5,0,TAU);ctx.stroke();ctx.beginPath();const q=rnd(i)*TAU;ctx.moveTo(x+cos(q)*9,y+sin(q)*9);ctx.lineTo(x,y);ctx.lineTo(x,y-9);ctx.stroke()}},{m:4,sh:0});cl('g0','#4a4339',0,393);cl('g1',C.red,0,157);cl('gx','#F6F1E4',0,157);
 typed('sheet',985,935,[['1 clock = 1 countdown timer in the study',0,-428,28,0,'#5e574c','center']]);label('g3','393',230);label('g4','157',230,{bg:C.red,blk:C.ink});label('g5','WERE FAKE',128);
 bake('tm',880,300,()=>{ctx.fillStyle=C.ink;ctx.fill(rough(880,300,8));tex(880,300,'tb0',.5);ctx.globalCompositeOperation='source-atop';ctx.globalAlpha=.5;ctx.fillStyle=C.ink;ctx.fillRect(-440,-150,880,300);ctx.globalAlpha=1;ctx.font='700 30px Courier New';ctx.fillStyle='#b9ae9a';ctx.textAlign='center';ctx.fillText('SALE ENDS IN',0,-98)});
 bake('tag',820,300,()=>{ctx.fillStyle=C.red;ctx.beginPath();ctx.moveTo(-410,0);ctx.lineTo(-300,-150);ctx.lineTo(410,-146);ctx.lineTo(406,150);ctx.lineTo(-300,146);ctx.closePath();ctx.fill();tex(820,300,'tr0',.5);ctx.globalCompositeOperation='destination-out';ctx.beginPath();ctx.arc(-318,0,24,0,TAU);ctx.fill();ctx.globalCompositeOperation='source-over';ctx.font=font(196);ctx.fillStyle=C.cream;ctx.textAlign='center';ctx.fillText('THE DEAL',45,71)});
 label('t1','STILL THERE',160);
 label('y1','WHY PUT A CLOCK THERE?',100,{bg:C.cream,fg:C.ink,blk:C.ash});label('y2','THE TIME',190,{bg:C.red,blk:C.ink});label('y3','NOT THE SHOES',158);
 label('z1','LET IT HIT ZERO',138);label('z2','THEN REFRESH',150,{bg:C.red,blk:C.ink});
 label('e1','PEOPLE',150,{bg:C.red,blk:C.ink});label('e2','JUST AGREED WITH ME',112,{bg:C.cream,fg:C.ink,blk:C.ash});label('e3','NUDGE REPORTS',74)}
function digits(s,x,y,d,r,k=1,col='#e8343f'){put('tm',x,y,{d,r,s:k});at3(x,y,d,()=>{ctx.font=font(190,900);ctx.textAlign='center';ctx.textBaseline='alphabetic';ctx.fillStyle=col;[...s].forEach((c,i)=>{const X=[-330,-236,-165,-94,0,94,165,236,330];ctx.fillText(c,[-345,-245,-166,-88,12,90,168,268][i]+(c==':'?0:0)+38*0,108)})},r,k)}
const hms=n=>{n=max(0,Math.floor(n));return'00:'+String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0')};
function beats(t){
 grid(420,330,520,420,86,-8);grid(2820,1500,420,460,80,6);grid(2100,3250,560,300,80,-5);grid(330,3560,420,420,84,7);grid(2830,5080,460,300,78,-6);grid(380,5330,460,360,86,9);grid(2050,6500,420,520,84,-7);grid(1600,2350,420,560,90,4);grid(1580,6050,380,520,88,-3);grid(1500,7600,420,560,88,5);
 // 1 hook
 put('pr1',860,700,{r:-5});put('pk2',560,900,{r:6});put('crowd',700,690,{d:16,r:1.2});{const f=t-wt(1,2)+.1,m=[14,31,9,52,14,31][Math.floor(f/.17)%6],n=f>0&&t<CUT?m:27;if(f>0)rev('n'+n,470,418,t,-1,{d:70,r:-4});else rev('n27',470,418,t,wt(0,0),{d:70,r:-4})}
 put('live',900,418,{d:60,r:2});{const p=.5+.5*sin(t*6);at3(900,418,61,()=>{ctx.strokeStyle=C.red;ctx.globalAlpha=.55*(1-p)*(t<4.3?1:0);ctx.lineWidth=5;ctx.beginPath();ctx.arc(-94,0,30+18*p,0,TAU);ctx.stroke()},2)}
 rev('h1',690,1010,t,wt(0,1),{r:-2,d:80});rev('h2',750,1155,t,wt(0,4),{r:-1,d:90});
 // 2 twenty stores
 put('pk1',2560,1180,{r:-6});put('pw1',2250,560,{r:5});PC.forEach(([x,y],i)=>put('card',x,y,{d:10,r:i==7?0:(rnd(i+4)-.5)*5}));rev('c1',2190,1215,t,wt(2,2),{r:-3,d:70});rev('c2',2460,1400,t,wt(2,3),{r:-1.5,d:80});
 // 3 Princeton
 put('pr2',2330,1960,{r:4});put('nassau',2390,1955,{d:14,r:-1.5});put('study',2390,2965,{d:22,r:1.2});rev('p0',2105,2165,t,wt(3,1),{r:-4,d:70});rev('p1',2430,2325,t,wt(3,3),{r:-2,d:80});
 at3(2390,2965,23,()=>{ctx.translate(-42,-383);marker(loop(350,66),mv(t,wt(3,5)+.05,wt(3,5)+.85,eM),12,C.blue)},1.2);rev('p2',2350,3200,t,wt(3,8),{r:-2.5,d:80});rev('p3',2470,3355,t,wt(3,10)-.1,{r:-1.2,d:90});
 // 4 a random number
 put('pw2',760,2650,{r:4});put('pk2',900,2960,{r:-4});put('note',810,2700,{d:18,r:-1.5});{const n=11+Math.floor(rnd(Math.floor(max(0,t-11.9)*9))*44);at3(810,2700,19,()=>{ctx.fillStyle=C.red;ctx.font=font(250,900);ctx.textAlign='center';ctx.fillText(t<11.9?'37':n,-215,92)},-1.5)}put('code',850,2955,{d:26,r:1.5});rev('r1',790,3130,t,wt(4,0)+.05,{r:-2.5,d:80});
 // 5-6 the crowd that was never needed
 put('pr1',860,4350,{r:4});put('pk1',700,4500,{r:-4});put('shoes',810,4130,{d:14,r:1});const F=wt(6,0)+.1;
 if(t<F+1.2){fall('window',810,4130,t,F,{d:22,r:-1.5});if(t<F)rev('w0',480,3870,t,wt(5,5),{r:-5,d:70});else fallL('w0',480,3870,t,F+.05,{d:70,r:-5,dir:-1});if(t<F)rev('w1',720,4600,t,wt(5,6),{r:-2.5,d:80});else fallL('w1',720,4600,t,F+.1,{d:80,r:-2.5});if(t<F)rev('w2',870,4745,t,wt(5,7),{r:-1.2,d:90});else fallL('w2',870,4745,t,F+.16,{d:90,r:-1.2,dir:-1})}
 rev('w3',760,4590,t,wt(6,6),{r:-3,d:80});rev('w4',850,4755,t,wt(6,7),{r:-1.2,d:90});
 // 7 time clock
 put('pk2',2500,4760,{r:-5});put('pr2',2250,4250,{r:5});put('clock',2390,4395,{d:16,r:-1.2});at3(2390,4395,17,()=>{ctx.translate(372,-40);marker(loop(100,150),mv(t,19.85,20.4,eM),13,C.blue)},-1.2);rev('k1',2330,4790,t,wt(7,2),{r:-2.5,d:80});rev('k2',2480,4935,t,wt(7,3)+.1,{r:-1.2,d:90});
 // 8-9 393 timers, 157 fake
 put('pw1',2300,5500,{r:4});put('pk1',2500,6250,{r:4});put('sheet',2390,5790,{d:12});put('g0',2390,5808,{d:13});const g=mv(t,wt(9,0),wt(9,3)+.1,eM);if(g>0)for(const n of['gx','g1'])at3(2390,5808,13,()=>{const q=157*g,rows=Math.floor(q/21);ctx.beginPath();ctx.rect(-460,-410,920,rows*43);ctx.rect(-460,-410+rows*43,(q-rows*21)*43+8,43);ctx.clip();ctx.scale(1/PQ,1/PQ);if(n=='gx')ctx.lineWidth=1;ctx.drawImage(SP[n].c,-SP[n].c.width/2,-SP[n].c.height/2)});
 rev('g3',2160,6240,t,wt(8,3),{r:-3,d:70});rev('g4',2560,6262,t,wt(9,0),{r:-1.5,d:80});rev('g5',2270,6420,t,wt(9,3),{r:-1.5,d:92});
 // 10 the clock runs out
 put('pk2',620,5900,{r:-6});put('pw2',980,6350,{r:4});const z0=wt(10,3)+.2,u=t-z0,sk=u>0&&u<.5?sin(u*60)*3*(1-u*2):0;digits(u<0?hms(1+Math.floor(-u/.42)):'00:00:00',810,5890,40,-2+sk,1,u<0?'#e8343f':'#b9ae9a');put('tag',810,6225,{d:46,r:2.5+1.5*sin(t*1.7)});rev('t1',850,6470,t,wt(10,8)-.02,{r:-3,d:90});
 // 11-13 the clock in front of the shoes
 put('pw1',760,8100,{r:4});put('pk2',900,8350,{r:-5});put('pr2',860,7000,{r:-5});put('pk1',700,7560,{r:5});put('shoecase',810,7200,{d:14,r:-1});const s=mv(t,wt(13,0)-.35,wt(13,0)+.3,eS),L=mv(t,wt(12,6)-.25,wt(12,6)+.25,eO);
 at3(810,7200,15,()=>marker(loop(395,215),mv(t,wt(13,2),wt(13,2)+.6,eM),15,C.blue),-1);
 {const f=wt(13,0)-.4;if(t<f){rev('y1',810,7605,t,wt(11,1),{r:-1.5,d:70});rev('y2',830,7755,t,wt(12,5),{r:-2,d:88})}else{fallL('y1',810,7605,t,f,{r:-1.5,d:70});fallL('y2',830,7755,t,f+.06,{r:-2,d:88,dir:-1})}}rev('y3',820,7645,t,wt(13,0),{r:-2.5,d:92});
 // 14-15 the same clock, below: zero, then refresh
 {const zz=wt(14,5)+.05,rf=wt(15,1)+.2,pop=t>rf?1+.09*exp(-(t-rf)*7)*cos((t-rf)*22):1,txt=t<36.9?hms(581-(t-29.5)):t<zz?hms(1+Math.floor((zz-t)/.5)):t<rf?'00:00:00':hms(600-(t-rf));digits(txt,810,7200+690*s,60,-3+2*s,(1.06+.05*L*(1-s))*pop,t>zz&&t<rf?'#b9ae9a':'#e8343f');
 const a=mv(t,wt(15,0)-.1,wt(15,1)+.15,eM);if(a>0)at3(810,7890,95,()=>{const p=[...Array(60)].map((_,i)=>{const q=-1+i/59*5.3;return[cos(q)*452,sin(q)*186]});marker(p,a,16,C.blue);if(a>.97)marker([[p[59][0]-62,p[59][1]+8],[p[59][0]+3,p[59][1]-8],[p[59][0]+22,p[59][1]+58]],1,16,C.blue)})}
 rev('z1',800,8190,t,wt(14,2),{r:-2.5,d:84});rev('z2',850,8345,t,wt(15,0),{r:-1.2,d:94});
 strings(t);
 over(t,40.55,()=>{const k=wt(16,0)+.42;if(t<k)rev('n27',-190,-190,t,wt(16,0)-.1,{r:-3,d:0});else put('n28',-190,-190-26*exp(-(t-k)*8)*cos((t-k)*18),{r:-3});rev('e1',215,-165,t,wt(16,1),{r:-1,d:0});rev('e2',0,45,t,wt(16,2),{r:-2,d:0});const h=hop(t,42.65);rev('e3',0,205+h[0],t,42.3,{r:h[1],d:0})})}
