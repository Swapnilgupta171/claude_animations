/* C. Five-star reviews. Left column x~810, right column x~2390. */
const REEL={dur:53.8,assets:'women.jpg aisle.jpg store.jpg typist.jpg toaster.png'};
const star=(x,y,r,col=C.red,rot=0,e=0)=>{const p=new Path2D();for(let i=0;i<10;i++){const a=-PI/2+rot+i*PI/5,q=i&1?r*.45:r;i?p.lineTo(x+cos(a)*q,y+sin(a)*q):p.moveTo(x+cos(a)*q,y+sin(a)*q)}p.closePath();if(e){ctx.lineJoin='round';ctx.strokeStyle=C.cream;ctx.lineWidth=e;ctx.stroke(p)}ctx.fillStyle=col;ctx.fill(p)};
function setup(){CUT=6.7;END=50.0;
 KA=[[0,700,735,1.06,-1.4],[3.6,700,742,1.02,-.4,eO],[6.0,700,748,1.05,-.2,eL],[CUT,700,440,5.3,0,eI]];
 KB=[[CUT,2390,520,4.4,-20],[7.55,2390,880,1.0,0,eU],[9.2,2390,888,1.04,0,eL],[9.9,2390,2230,1.0,.8,eS],[13.75,2390,2240,1.07,.8,eL],[14.5,810,2900,1.0,-.8,eS],[18.45,810,2892,1.07,-.8,eL],[19.15,810,4200,1.0,.8,eS],[27.6,810,4212,1.08,.8,eL],[28.35,2390,4420,1.0,-.8,eS],[31.25,2390,4428,1.05,-.8,eL],
 [31.95,2390,5700,1.0,.6,eS],[36.5,2390,5692,1.07,.6,eL],[37.2,810,5900,1.0,-.8,eS],[41.0,810,5910,1.03,-.8,eL],[41.7,810,6020,1.03,-.8,eS],[44.35,810,6025,1.06,-.8,eL],[45.05,810,7300,1.0,.8,eS],[49.9,810,7292,1.07,.8,eL],[51.0,1600,3000,.247,0,eM],[53.8,1600,2985,.257,0,eL]];
 N=[[2390,300],[2390,1640],[810,2300],[810,3610],[2390,3830],[2390,5120],[810,5310],[810,6680]];ST=[0,9.15,13.7,18.4,27.6,31.2,36.5,44.3];
 CR=[[.3,5.0,'Toaster: Daderot, public domain'],[7.4,9.2,'FTC press release, 16 Feb 2023'],[9.8,13.8,'Piggly Wiggly, 1918: Clifford Poland'],[14.4,18.5,'Illustration: Agence Rol, 1921'],[19.1,27.65,'Our sketch, from the FTC release'],[28.3,31.3,'Internal email, quoted by the FTC'],[31.9,36.55,'Piggly Wiggly, 1918: Clifford Poland'],[37.1,41.2,'FTC press release, 16 Feb 2023'],[41.6,44.4,'Company statement to Fox Business'],[45.0,49.9,'G.E. toaster ad photo, 1908']]}
function build(){
 imgS('women',.72);imgS('aisle',.72);imgS('store',.7);imgS('typist',.72);imgS('toaster',.78,{sb:22});
 bake('st',210,210,()=>star(0,8,88,C.red,0,18),{sb:14});
 label('h1','10,000',290);label('h2','FIVE-STAR REVIEWS',132,{bg:C.red,blk:C.ink});label('h3','FOR A TOASTER',150,{bg:C.cream,fg:C.ink,blk:C.ash});
 typed('ftc',930,560,[['FEDERAL TRADE COMMISSION',0,-60,34,0,0,'center'],['\u201CFTC Charges Supplement',0,30,54,'700 54px Georgia',0,'center'],['Marketer with Hijacking',0,98,54,'700 54px Georgia',0,'center'],['Ratings and Reviews\u2026\u201D',0,166,54,'700 54px Georgia',0,'center'],['headline, 16 February 2023',0,234,27,0,'#6b6357','center']]);
 label('c1','A REAL',170);label('c2','GOVERNMENT CASE',134,{bg:C.red,blk:C.ink});
 label('a0','2020',150,{bg:C.red,blk:C.ink});label('a1',"NATURE'S BOUNTY",132);label('a2','2 NEW SUPPLEMENTS',114,{bg:C.red,blk:C.ink});
 const bot=(n,col,tag)=>bake(n,150,250,()=>{ctx.fillStyle=C.cream;ctx.beginPath();ctx.roundRect(-75,-80,150,205,26);ctx.roundRect(-54,-125,108,58,10);ctx.fill();ctx.fillStyle=col;ctx.beginPath();ctx.roundRect(-67,-72,134,189,20);ctx.fill();ctx.fillStyle=C.ink;ctx.beginPath();ctx.roundRect(-46,-117,92,42,7);ctx.fill();tex(150,250,'tb1',.22);ctx.fillStyle=C.cream;ctx.fillRect(-67,-22,134,88);ctx.font=font(tag.length>3?46:62);ctx.fillStyle=C.ink;ctx.textAlign='center';ctx.fillText(tag,0,tag.length>3?38:44)},{sb:12});bot('bn',C.red,'NEW');bot('bo','#6d655a','KNOWN');
 typed('mail',930,330,[['INTERNAL COMPANY EMAIL',-425,-95,27,0,'#6b6357'],['\u201CUnfortunately people d[id] not',-425,-26,46],['love the [Stress Comfort]',-425,38,46],['product[s]\u201D',-425,102,46]]);label('m1','NOT LOVED',190,{bg:C.red,blk:C.ink});
 typed('pg',950,610,[]);for(const[n,s,o]of[['s1','SAME PAGE'],['s2','SAME STARS',1],['s3','SAME REVIEWS'],['s4','SAME BADGES',1]])label(n,s,112,o?{bg:C.red,blk:C.ink}:{});
 bake('bar',560,120,()=>{ctx.fillStyle=C.cream;ctx.fill(rough(560,120,6));tex(560,120,'tw0',.35);for(let i=0;i<5;i++)star((i-2)*104,4,44)},{sb:10});
 bake('badge',250,92,()=>{ctx.fillStyle=C.ink;ctx.fill(rough(250,92,3));ctx.font=font(54);ctx.fillStyle=C.cream;ctx.textAlign='center';ctx.fillText('BEST SELLER',0,20)},{sb:8});
 typed('ch',930,600,[['our sketch, not to scale',430,268,26,0,'#6b6357','right']]);label('k1','SALES',160);label('k2','SPIKED',240,{bg:C.red,blk:C.ink});typed('kq',930,150,[['\u201Cspiked the second we',0,-14,42,0,0,'center'],['variated the pages\u201D',0,42,42,0,0,'center']]);
 label('q1','CHECK THE STARS',138);label('q2','BUT FIRST:',128,{bg:C.cream,fg:C.ink,blk:C.ash});label('q3','ABOUT THAT THING?',126,{bg:C.red,blk:C.ink});
 typed('ca',440,520,[]);typed('cb',440,520,[]);label('f1','REVIEW',200);label('f2','HIJACKING',202,{bg:C.red,blk:C.ink});label('f3','THE FIRST CASE OF ITS KIND',86,{bg:C.cream,fg:C.ink,blk:C.ash});typed('f4',930,210,[['Paid to settle.',0,-24,48,0,0,'center'],['Says nobody was deceived.',0,46,48,0,0,'center']]);
 label('o1','OPEN THE REVIEWS',134);label('o2','WHAT DID THEY BUY?',122,{bg:C.red,blk:C.ink});
 bake('rv',900,240,()=>{ctx.fillStyle='#F6F1E4';ctx.fill(rough(900,240,12,2));tex(900,240,'tw1',.3);for(let i=0;i<5;i++)star(-372+i*84,-42,36);ctx.font='700 62px Georgia';ctx.fillStyle='#26221d';ctx.textAlign='left';ctx.fillText('\u201CGreat toast!\u201D',-405,74)},{sb:16});
 label('z2',"THAT'S MINE.",190,{bg:C.red,blk:C.ink});label('z3','NUDGE REPORTS',74)}
function beats(t){
 grid(420,330,520,420,86,-8);grid(2820,1500,420,460,80,6);grid(2100,3250,560,300,80,-5);grid(330,3560,420,420,84,7);grid(2830,5080,460,300,78,-6);grid(380,5330,460,360,86,9);grid(2050,6300,420,520,84,-7);grid(1600,2350,420,560,90,4);grid(1580,6050,380,520,88,-3);
 // 1 hook
 put('pr2',820,1000,{r:-5});put('pk1',640,520,{r:5});for(let i=0;i<5;i++){const u=mv(t,-.35+i*.09,-.1+i*.09,eO),b=t>4.2&&t<5?-16*max(0,sin((t-4.25-i*.05)*9))*exp(-(t-4.2)*3):0;put('st',700+(i-2)*188,440+b,{d:50,r:(i-2)*3,s:u,a:u})}
 rev('h1',580,690,t,wt(0,3),{r:-3,d:70});rev('h2',735,875,t,wt(0,5),{r:-1.5,d:80});{const k=mv(t,4.0,4.35,eO),j=t-4.3;put('toaster',730,1180-0*k+360*(1-k),{d:60,r:-4+(j>0?6*sin(j*16)*exp(-j*5):0),s:.92,a:clamp(k*4)})}
 // 2 the case
 put('pk1',2550,1050,{r:-6});put('pw1',2260,560,{r:5});put('ftc',2390,700,{d:14,r:.8});put('st',2390,520,{d:20});rev('c1',2210,1100,t,wt(2,7),{r:-3,d:70});rev('c2',2410,1255,t,wt(2,8),{r:-1.5,d:84});
 // 3 two new products
 put('pr2',2480,1900,{r:5});put('pk2',2300,2500,{r:-5});put('store',2390,1955,{d:14,r:-1});rev('a0',2140,1880,t,wt(3,1),{r:-4,d:70});rev('a1',2380,2230,t,wt(3,8),{r:-2,d:80});for(let i=0;i<2;i++){const u=mv(t,wt(3,10)-.1+i*.18,wt(3,10)+.3+i*.18,eO);put('bn',2290+i*200,2450-70*(1-u),{d:60,r:(i?4:-4),a:clamp(u*3)})}rev('a2',2410,2665,t,wt(3,11),{r:-1.5,d:88});
 // 4 the email
 put('pw2',700,2500,{r:-5});put('pr1',900,3080,{r:4});put('typist',810,2630,{d:14,r:1});{const u=mv(t,15.5,16.0,eO);put('mail',810,3065+60*(1-u),{d:50,r:-1.2,a:clamp(u*3)});at3(810,3065,51,()=>{marker(line(228,-10,402,-14,2),mv(t,wt(4,10),wt(4,10)+.35,eM),9,C.red);marker(line(-425,54,-300,52,2),mv(t,wt(4,11),wt(4,11)+.35,eM),9,C.red)},-1.2)}rev('m1',830,3330,t,wt(4,11)+.1,{r:-2.5,d:90});
 // 5 one shared page
 put('pk1',900,4350,{r:5});put('pr2',640,3850,{r:-5});put('pg',810,3950,{d:14,r:-.8});at3(810,3950,15,()=>{ctx.fillStyle=C.ink;ctx.fillRect(-475,-305,950,54);ctx.fillStyle='#8d8372';ctx.fillRect(-440,-222,360,26);ctx.fillRect(-440,-180,240,18)},-.8);
 for(let i=0;i<3;i++)put('bo',478+i*162,4090,{d:20,r:(i-1)*2});for(let i=0;i<2;i++){const T=wt(5,6)+i*.35,u=mv(t,T,T+.55,eO);put('bn',964+i*162,4090-330*(1-u),{d:40,r:3-i*5+12*(1-u),a:clamp(u*3)})}
 {const g=k=>1+.09*press(t,k);put('bar',620,3860,{d:22,r:-1,s:g(wt(6,2)+.1)});put('badge',1090,3850,{d:22,r:3,s:g(wt(6,6)+.1)})}
 rev('s1',620,4340,t,wt(6,0),{r:-2,d:76});rev('s2',960,4452,t,wt(6,2),{r:-1,d:80});rev('s3',700,4566,t,wt(6,4),{r:-1.5,d:84});rev('s4',930,4682,t,wt(6,6),{r:-1,d:88});
 // 6 the spike
 put('pr1',2500,5250,{r:-5});put('pw1',2300,4000,{r:-5});put('pk2',2480,4650,{r:4});put('ch',2390,4180,{d:14,r:.8});at3(2390,4180,15,()=>{ctx.strokeStyle='rgba(60,50,38,.35)';ctx.lineWidth=2;ctx.beginPath();for(let i=0;i<5;i++){ctx.moveTo(-420,-230+i*112);ctx.lineTo(420,-230+i*112)}ctx.stroke();ctx.strokeStyle=C.ink;ctx.lineWidth=6;ctx.beginPath();ctx.moveTo(-420,-260);ctx.lineTo(-420,222);ctx.lineTo(425,222);ctx.stroke();const p=[];for(let i=0;i<=30;i++)p.push([-405+i*15,180-6*sin(i*.7)-i*.6]);for(let i=1;i<=30;i++)p.push([45+i*8.2,162-360*(i/30)**1.25]);const u=t<wt(7,4)-.1?.5*mv(t,28.2,wt(7,4)-.1,eL):.5+.5*mv(t,wt(7,4)-.1,wt(7,4)+.4,eM);marker(p,u,17,C.red,.95);if(u>.98)marker([[218,-150],[291,-198],[318,-116]],1,17,C.red,.95)},.8);
 rev('k1',2200,4535,t,wt(7,3),{r:-3,d:74});rev('k2',2440,4715,t,wt(7,4),{r:-2,d:88});{const u=mv(t,wt(7,5)-.1,wt(7,5)+.35,eO);put('kq',2390,4915+40*(1-u),{d:80,r:.8,a:clamp(u*3)})}
 // 7 is it about that thing?
 put('pk1',2300,5850,{r:5});put('aisle',2390,5450,{d:14,r:1});put('bar',2390,5830,{d:40,r:-1.5});rev('q1',2385,5955,t,wt(8,1),{r:-2,d:78});at3(2390,5450,15,()=>{ctx.translate(-250,-20);marker(loop(150,130),mv(t,wt(9,4),wt(9,4)+.6,eM),14,C.blue)},1);rev('q2',2240,6090,t,wt(9,0),{r:-2,d:84});rev('q3',2430,6215,t,wt(9,6),{r:-1.2,d:92});
 // 8 review hijacking: the star strip moves house
 put('pk2',900,5600,{r:5});put('pw2',600,6100,{r:-5});put('ca',570,5640,{d:14,r:-1.5});put('cb',1050,5640,{d:14,r:1.5});put('bo',570,5575,{d:24,s:1.15,r:-3});put('bn',1050,5575,{d:24,s:1.15,r:3});{const u=mv(t,wt(10,6)-.15,wt(10,7)+.3,eS);put('bar',lerp(570,1050,u),5815-110*sin(PI*u),{d:40+60*sin(PI*u),s:.72,r:lerp(-1.5,2,u)+7*sin(PI*u)})}
 rev('f1',640,6010,t,wt(10,6),{r:-3,d:76});rev('f2',880,6180,t,wt(10,7),{r:-1.8,d:88});rev('f3',810,6318,t,wt(11,0),{r:-1,d:92});{const u=mv(t,wt(12,0)-.1,wt(12,0)+.35,eO);put('f4',810,6485+40*(1-u),{d:96,r:.6,a:clamp(u*3)})}
 // 9 great toast
 put('pr2',860,7000,{r:-4});put('pk1',700,7500,{r:5});put('women',810,7020,{d:14,r:-1.2});at3(810,7020,15,()=>{ctx.translate(60,6);marker(loop(100,92),mv(t,wt(14,3)+.2,wt(14,3)+.85,eM),14,C.blue)},-1.2);rev('o1',825,7415,t,wt(13,1),{r:-2,d:78});rev('o2',850,7550,t,wt(13,5),{r:-1.2,d:88});{const u=mv(t,wt(14,2)-.2,wt(14,2)+.3,eO);put('rv',800,7735+60*(1-u),{d:92,r:-1.5,s:.94,a:clamp(u*3)})}
 strings(t);
 over(t,50.05,()=>{const u=mv(t,50.2,50.6,eO);put('rv',0,-190-60*(1-u),{r:-1.5,a:clamp(u*3)});rev('z2',0,40,t,wt(15,0),{r:-2,d:0});const k=hop(t,52.45);rev('z3',0,215+k[0],t,52.1,{r:k[1],d:0});const q=mv(t,wt(15,0)-.1,wt(15,0)+.35,eO),j=t-wt(15,0)-.3;if(q>0)put('toaster',-300,800+500*(1-q),{r:-6+(j>0?6*sin(j*16)*exp(-j*5):0),s:.72})})}
const press=(t,k)=>{const u=(t-k)/.24;return u>0&&u<1?sin(u*PI):0};
