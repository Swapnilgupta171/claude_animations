/* A. One sentence */
const REEL={dur:30.6,assets:'ss_sum.jpg ss_head.jpg'};
const CD=[...Array(39)].map((_,i)=>[810+((i%8)-3.5)*112-(i>=32?-0:0),3900+(Math.floor(i/8)-2)*138]);
function setup(){CUT=-9;END=26.2;
 KB=[[0,810,700,1.07,-1.4],[3.6,810,712,1.0,-.3,eO],[4.35,810,2650,1.0,.8,eS],[6.3,810,2665,1.04,.8,eL],[6.95,2390,2300,1.0,-.8,eS],[9.0,2390,2320,1.04,-.6,eL],[11.15,2390,2370,1.1,-.4,eL],[11.9,810,3880,1.0,.7,eS],[15.6,810,3890,1.02,.5,eL],[16.2,810,4060,1.0,.3,eS],[21.1,810,4050,1.04,-.3,eL],[21.9,2390,5300,1.0,-.7,eS],[26.05,2390,5315,1.06,-.4,eL],[27.7,1600,3000,.215,0,eM],[30.6,1600,2990,.225,0,eL]];
 N=[[810,60],[1180,1550],[2020,1760],[420,3200],[2750,4650]];ST=[0,3.7,6.0,11.2,21.2];
 CR=[[.3,3.5,'Instagram insights, our other page'],[4.4,6.3,'Real screenshot. The video itself stays secret'],[12.0,21.0,'Forer, 1949. Our drawing, not his sheets']]}
function build(){
 imgS('ss_sum',.9);imgS('ss_head',.965);
 label('num','213,508',250,{bg:C.red,blk:C.ink});label('ppl','PEOPLE',190);label('k43','4.3K SENDS',124,{bg:C.red,blk:C.ink});label('k63','6.3K SAVES',124,{bg:C.cream,fg:C.ink,blk:C.ash});label('fell','FELL FOR',170,{bg:C.cream,fg:C.ink,blk:C.ash});label('one','ONE SENTENCE',150,{bg:C.red,blk:C.ink});
 label('oop','OUR OTHER PAGE',130,{bg:C.red,blk:C.ink});label('ts','THE SENTENCE',120);
 typed('q',920,500,[['\u201cThere\u2019s a rare',0,-40,0,'700 96px Georgia','#141210','center'],['kind of person.\u201d',0,90,0,'700 96px Georgia','#141210','center']]);
 label('me','IS THAT ME?',150,{bg:C.red,blk:C.ink});
 label('y40','1940s',150,{bg:C.red,blk:C.ink});label('s39','39 STUDENTS',160);label('r43','4.3 / 5',250,{bg:C.red,blk:C.ink});label('acc','FOR ACCURACY',120);label('same','SAME PAGE',190,{bg:C.red,blk:C.ink});
 bake('card',98,124,()=>{ctx.fillStyle='#F4EEDF';ctx.fill(rough(98,124,7,2));tex(98,124,'tw1',.3);person(0,-24,.17,'#3a342c');ctx.fillStyle='#9b9283';for(let i=0;i<4;i++)ctx.fillRect(-34,14+i*11,68-(i==3?26:0),5)},{m:20,sb:8});
 bake('same1',98,124,()=>{ctx.fillStyle='#F4EEDF';ctx.fill(rough(98,124,7,2));tex(98,124,'tw1',.3);person(0,-24,.17,'#3a342c');ctx.fillStyle=C.red;for(let i=0;i<4;i++)ctx.fillRect(-34,14+i*11,68-(i==3?26:0),6)},{m:20,sb:8});
 secret('vid2',370,640,'?');label('gets','\u201cIT GETS ME\u201d',120,{bg:C.cream,fg:C.ink,blk:C.ash});label('fit','COULD THIS FIT',150);label('any','ALMOST ANYONE?',128,{bg:C.red,blk:C.ink});
 label('f1','FOLLOW',260,{bg:C.red,blk:C.ink});label('f2','THERE\u2019S MORE YOU\u2019RE FALLING FOR',65,{bg:C.cream,fg:C.ink,blk:C.ash});label('f3','NUDGE REPORTS',100)}
function beats(t){
 grid(420,330,520,420,86,-8);grid(2820,1400,420,460,80,6);grid(1900,3300,460,300,80,-5);grid(300,4700,420,420,84,7);grid(2850,3900,420,560,88,-4);grid(1500,5600,420,560,90,4);grid(330,2400,380,420,84,6);
 strings(t);
 // 1 hook
 put('pr1',870,520,{r:-5});put('pk2',600,1000,{r:6});put('ss_sum',750,420,{d:16,r:-1.3});at3(750,420,17,()=>{ctx.translate(189,-51);marker(loop(184,86),mv(t,wt(0,1),wt(0,3)+.25,eM),12,C.blue)},-1.3);
 rev('num',790,775,t,-1,{d:70,r:-1.5});rev('ppl',740,990,t,wt(0,4),{d:80,r:2});rev('fell',760,1147,t,wt(0,5),{d:85,r:-2});rev('one',780,1292,t,wt(0,7),{d:90,r:1.2});
 // 2 the other page
 put('pw1',760,2700,{r:6});put('pk1',950,2300,{r:-7});put('ss_head',750,2480,{d:20,r:-1.2});at3(750,2480,21,()=>{const u=mv(t,wt(1,1),wt(1,1)+.45,eM),v=mv(t,wt(1,3),wt(1,3)+.45,eM);ctx.translate(147,252);marker(loop(70,66),u,10,C.blue);ctx.translate(151,0);marker(loop(70,66),v,10,C.red)},-1.2);rev('k43',640,2960,t,wt(1,1)+.15,{d:70,r:-2.5});rev('k63',900,3095,t,wt(1,3)+.15,{d:80,r:2});if(t<11.2||t>22)rev('oop',760,3215,t,wt(1,5),{d:90,r:-1});
 // 3-4 the sentence
 put('pr2',2500,2050,{r:4});put('pk2',2250,2500,{r:-5});put('q',2390,2200,{d:18,r:-1.2});rev('ts',2330,1830,t,wt(2,0),{d:60,r:-2});
 at3(2390,2200,19,()=>{ctx.translate(0,66);marker(loop(392,82),mv(t,wt(3,2),wt(3,4),eM),12,C.blue)},-1.2);rev('me',2390,2585,t,wt(3,5),{d:80,r:-2});
 // 5-7 thirty-nine students
 put('pw2',700,3640,{r:-5});put('pk1',1000,4250,{r:5});rev('y40',720,3458,t,wt(4,2),{d:70,r:-3});
 {const n=Math.floor(39*mv(t,wt(4,7)-.2,wt(4,10)+.2,eL));const m=Math.floor(39*mv(t,wt(6,0),wt(6,5)+.1,eL));CD.forEach(([x,y],i)=>{if(i<n)put(i<m?'same1':'card',x,y,{d:12,r:(rnd(i+4)-.5)*5})})}
 if(t<15.8)rev('s39',800,4420,t,wt(4,7),{d:80,r:1.5});else fallL('s39',800,4420,t,15.8,{d:80,r:1.5});
 if(t<18.8){rev('r43',800,4390,t,wt(5,3),{d:90,r:-2});rev('acc',830,4590,t,wt(5,9),{d:95,r:1.5})}else{fallL('r43',800,4390,t,18.8,{d:90,r:-2});fallL('acc',830,4590,t,18.86,{d:95,r:1.5,dir:-1})}
 rev('same',790,4420,t,wt(6,4),{d:100,r:-2.5});
 // 8 could it fit anyone
 put('pr1',2500,4950,{r:-4});put('pk2',2250,5350,{r:5});put('vid2',2390,5000,{d:20,r:2});
 if(t<24.1)rev('gets',2390,5480,t,wt(7,7),{d:70,r:-2});else fallL('gets',2390,5480,t,24.1,{d:70,r:-2});
 rev('fit',2370,5590,t,wt(7,10),{d:85,r:-1.5});rev('any',2370,5760,t,wt(7,13),{d:95,r:1.2});
 over(t,26.2,()=>{rev('f1',26,-200,t,wt(8,0),{r:-2,d:0});rev('f2',26,30,t,wt(9,1),{r:1,d:0});const h=hop(t,28.9);rev('f3',26,200+h[0],t,28.6,{r:h[1],d:0})},.55)}
