/* B. Same page, same day */
const REEL={dur:37.6,assets:'ss_sum.jpg ss_icons.jpg'};
function setup(){CUT=-9;END=33.5;
 KB=[[0,810,700,1.06,-1.2],[2.6,810,708,1.02,-.6,eL],[5.15,810,712,1.0,.2,eL],[5.85,2390,1150,1.0,-.8,eS],[8.15,2390,1165,1.04,-.5,eL],[8.9,810,2300,1.0,.8,eS],[10.7,810,2310,1.05,.6,eL],[11.45,2390,2500,1.0,-.8,eS],[15.25,2390,2520,1.05,-.5,eL],[15.95,810,4000,1.0,.6,eS],[19.95,810,4020,1.05,.4,eL],[20.65,2390,5200,1.0,-.7,eS],[25.3,2390,5215,1.06,-.4,eL],[25.95,810,6500,1.0,.7,eS],[28.3,810,6505,1.06,.5,eL],[29.05,2390,7800,1.0,-.6,eS],[33.35,2390,7815,1.06,-.3,eL],[35.1,1600,4100,.152,0,eM],[37.6,1600,4085,.16,0,eL]];
 N=[[1280,600],[330,1900],[2900,2150],[330,3450],[2900,4750],[330,6150],[2900,7350]];ST=[0,8.2,10.75,15.3,20.0,25.35,28.3];
 CR=[[2.9,5.1,'Posted 13 Nov. Instagram counts, Dec 2026'],[6.0,8.1,'Instagram insights, our other page'],[16.0,19.9,'Real screenshot. Each plane is one send']]}
function build(){
 imgS('ss_sum',.9);imgS('ss_icons',.965);label('oth','THE OTHER ONE',130);label('big','254,327',240,{bg:C.red,blk:C.ink});label('bvw','VIEWS',170,{bg:C.cream,fg:C.ink,blk:C.ash});
 secret('v1',380,620,'?');secret('v2',380,620,'?');
 label('sp','SAME PAGE',140);label('sd','SAME DAY',140,{bg:C.red,blk:C.ink});label('n1','4,269',140,{bg:C.cream,fg:C.ink,blk:C.ash});label('n2','254,327',136,{bg:C.red,blk:C.ink});label('vw','VIEWS',70);label('vw2','VIEWS',70);
 label('sm','THE SMALL ONE',120);label('th','A THEORY',180,{bg:C.red,blk:C.ink});
 bake('cal',660,600,()=>{ctx.fillStyle='#F4EEDF';ctx.fill(rough(660,600,9,2));tex(660,600,'tw0',.3);ctx.fillStyle=C.red;ctx.fillRect(-330,-300,660,150);ctx.font=font(110,900);ctx.textAlign='center';ctx.fillStyle=C.cream;ctx.fillText('NOVEMBER',0,-188);ctx.strokeStyle='rgba(30,24,16,.4)';ctx.lineWidth=2;for(let i=0;i<30;i++){const x=(i%7)*86-258,y=Math.floor(i/7)*82-90;ctx.strokeRect(x-34,y-32,68,64);ctx.fillStyle='#3a342c';ctx.font='700 30px Courier New';ctx.fillText(i+1,x,y+10)}},{m:44,sb:18});
 label('bg1','THE BIG ONE',120);label('pn','A PERSON',160,{bg:C.red,blk:C.ink});
 bake('who',440,440,()=>{ctx.fillStyle='#F4EEDF';ctx.fill(rough(440,440,5,2));tex(440,440,'tw1',.3);person(0,10,1.35,'#26211c')},{m:44,sb:18});
 typed('q',920,240,[['\u201cThere\u2019s a rare kind of person.\u201d',0,22,0,'700 56px Georgia','#141210','center']]);
 label('t28','THE THEORY: 28',120);label('t43','THE PERSON: 4,292',110,{bg:C.red,blk:C.ink});
 bake('p28',900,140,()=>{for(let i=0;i<28;i++)plane((i%14)*62-403,Math.floor(i/14)*62-31,23,'#141210')},{m:10,sh:0});
 bake('strip',920,190,()=>{ctx.fillStyle='#F4EEDF';ctx.fill(rough(920,190,11,2));tex(920,190,'tw1',.3)},{m:44,sb:18});
 bake('paper',920,640,()=>{ctx.fillStyle='#F4EEDF';ctx.fill(rough(920,640,3,2));tex(920,640,'tw0',.3)},{m:44,sb:18});
 bake('p4k',920,640,()=>{for(let i=0;i<4292;i++)plane(-442+(i%74)*12.1,-304+Math.floor(i/74)*10.6,6.3,i%9?'#5d070c':'#C8202B')},{m:10,sh:0});
 label('og','OUR GUESS',160,{bg:C.red,blk:C.ink});
 typed('read',430,480,[['THEORY',0,-150,0,'900 64px Georgia','#141210','center'],...[...Array(9)].map((_,i)=>['\u2014\u2014\u2014\u2014\u2014\u2014\u2014',0,-80+i*34,28,0,'#8d877c','center'])]);
 bake('mirror',430,480,()=>{ctx.fillStyle=C.ink;ctx.beginPath();ctx.ellipse(0,0,212,238,0,0,TAU);ctx.fill();ctx.fillStyle='#c9d3d6';ctx.beginPath();ctx.ellipse(0,0,182,208,0,0,TAU);ctx.fill();person(0,40,1.05,'#3a342c');ctx.strokeStyle='rgba(255,255,255,.75)';ctx.lineWidth=14;ctx.beginPath();ctx.moveTo(-120,-60);ctx.lineTo(-50,-150);ctx.stroke()},{m:44,sb:18});
 label('yr','YOU READ IT',100,{bg:C.cream,fg:C.ink,blk:C.ash});label('yc','YOU CHECK YOURSELF',82,{bg:C.red,blk:C.ink});
 label('pair','1 PAIR',230);label('np','IS NOT PROOF',150,{bg:C.red,blk:C.ink});label('st','STILL TESTING',140,{bg:C.cream,fg:C.ink,blk:C.ash});
 bake('send',460,460,()=>{ctx.fillStyle=C.red;ctx.beginPath();ctx.arc(0,0,228,0,TAU);ctx.fill();tex(460,460,'tr0',.4);plane(-6,6,128,'#F1ECDF')},{m:44,sb:18});
 label('idea','AN IDEA?',170);label('pic','OR A PICTURE',150,{bg:C.cream,fg:C.ink,blk:C.ash});label('ofme','OF ME?',190,{bg:C.red,blk:C.ink});
 label('f1','FOLLOW',260,{bg:C.red,blk:C.ink});label('f2','SEE WHAT ELSE YOU\u2019RE FALLING FOR',68,{bg:C.cream,fg:C.ink,blk:C.ash});label('f3','NUDGE REPORTS',100)}
function beats(t){
 grid(330,200,460,420,86,-8);grid(1700,1500,420,460,80,6);grid(1500,3200,460,300,80,-5);grid(300,5000,420,420,84,7);grid(2850,3600,420,560,88,-4);grid(1600,6100,420,560,90,4);grid(1400,8100,420,420,84,-6);grid(2850,900,380,420,84,6);
 strings(t);
 // 1 same page, same day, two counts
 put('pr1',900,560,{r:-5});put('pk2',600,1100,{r:6});put('v1',568,850,{d:16,r:-2});put('v2',1030,850,{d:16,r:2});
 rev('sp',800,255,t,-1,{d:70,r:-1.5});rev('sd',850,415,t,wt(1,0),{d:80,r:1.5});
 rev('n1',590,1205,t,wt(2,3),{d:80,r:-2.5});rev('vw',590,1335,t,wt(2,5),{d:80,r:1});rev('n2',1040,1210,t,wt(3,3),{d:95,r:2});rev('vw2',1050,1340,t,wt(3,7),{d:95,r:-1});
 put('pr2',2420,820,{r:-4});put('pk1',2300,1500,{r:5});rev('oth',2320,700,t,wt(3,0),{d:60,r:-2});put('ss_sum',2330,1010,{d:16,r:-1.3});at3(2330,1010,17,()=>{ctx.translate(-185,-51);marker(loop(184,86),mv(t,wt(3,3),wt(3,3)+.7,eM),12,C.blue)},-1.3);rev('big',2330,1385,t,wt(3,3)+.25,{d:80,r:-1.5});rev('bvw',2350,1600,t,wt(3,7),{d:90,r:1.5});
 // 2 the theory
 put('pw1',760,2500,{r:5});put('pk1',950,2000,{r:-6});put('cal',810,2270,{d:18,r:-1.5});rev('sm',800,1830,t,wt(4,1),{d:60,r:-2});rev('th',840,2680,t,wt(4,6),{d:85,r:1.5});
 // 3 the person
 put('pr2',2500,2300,{r:4});put('pk2',2250,2850,{r:-5});put('who',2390,2270,{d:18,r:1.5,a:t<9?0:1});rev('bg1',2390,1990,t,wt(5,1),{d:60,r:-2});rev('pn',2440,2590,t,wt(5,6),{d:85,r:-1.5});put('q',2390,2860,{d:30,r:-1,a:mv(t,wt(6,0)-.1,wt(6,0)+.25,eL)});
 // 4 sends
 put('pk1',1050,3650,{r:5});rev('t28',800,3595,t,wt(7,1),{d:50,r:-2});put('strip',810,3752,{d:12,r:.8,a:mv(t,wt(7,4)-.25,wt(7,4),eL)});put('p28',810,3752,{d:14,a:mv(t,wt(7,4)-.1,wt(7,4)+.3,eL)});
 rev('t43',820,3930,t,wt(8,1),{d:60,r:1.5});put('ss_icons',750,4085,{d:20,r:-1,a:mv(t,wt(8,1)-.1,wt(8,1)+.25,eL)});at3(750,4085,21,()=>{ctx.translate(151,3);marker(loop(74,68),mv(t,wt(8,4)-.1,wt(8,4)+.4,eM),11,C.blue)},-1);put('paper',810,4450,{d:10,r:-1,s:.8,a:mv(t,wt(8,2)-.3,wt(8,2),eL)});{const u=mv(t,wt(8,2)-.1,wt(8,4)+.4,eM);if(u>0)at3(810,4450,12,()=>{ctx.beginPath();ctx.rect(-470,-330,940,660*u);ctx.clip();ctx.scale(1/PQ,1/PQ);const q=SP.p4k.c;ctx.drawImage(q,-q.width/2,-q.height/2)},-1,.8)}
 // 5 our guess
 put('pw2',2200,5550,{r:-4});put('pk2',2700,4850,{r:5});rev('og',2390,4740,t,wt(9,0),{d:60,r:-2.5});put('read',2150,5110,{d:18,r:-3,a:mv(t,wt(10,1)-.1,wt(10,1)+.2,eL)});put('mirror',2640,5110,{d:22,r:2,a:mv(t,wt(11,1)-.1,wt(11,1)+.2,eL)});
 rev('yr',2170,5440,t,wt(10,5),{d:80,r:-2});rev('yc',2540,5575,t,wt(11,5),{d:95,r:1.5});
 // 6 not proof yet
 put('pr1',900,6250,{r:-4});put('pk1',700,6850,{r:5});rev('pair',790,6200,t,wt(12,0),{d:60,r:-2.5});rev('np',850,6445,t,wt(12,2),{d:80,r:1.5});rev('st',810,6780,t,wt(13,1),{d:90,r:-1.5});
 at3(810,6780,92,()=>marker(loop(450,125),mv(t,wt(13,4),wt(13,5)+.3,eM),14,C.blue),-1.5);
 // 7 before you send
 put('pw1',2390,8050,{r:4});put('pk2',2200,7450,{r:-6});put('send',2390,7520,{d:20});at3(2390,7520,22,()=>marker(loop(262,262),mv(t,wt(14,4)-.1,wt(14,5),eM),15,C.blue));
 rev('idea',2350,7910,t,wt(15,4),{d:70,r:-2});rev('pic',2410,8100,t,wt(15,7),{d:85,r:1.2});rev('ofme',2450,8295,t,wt(15,9),{d:95,r:-2});
 over(t,33.5,()=>{rev('f1',26,-200,t,wt(16,0),{r:-2,d:0});rev('f2',26,30,t,wt(17,1),{r:1,d:0});const h=hop(t,36.0);rev('f3',26,200+h[0],t,35.7,{r:h[1],d:0})},.55)}
