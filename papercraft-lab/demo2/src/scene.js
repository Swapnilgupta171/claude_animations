// PAPER SPEC: A quiet valley, a pond and one cottage through five changing conditions.
// Warm fibrous cardstock, leaf green / ochre / slate / snow / indigo, inked cut edges.
// 1080x1920, 30fps, 40 seconds; no sound. Hinge transitions, soft side light, long macro lens.
import * as THREE from 'three';
import { imageCard } from 'papercraft/lib/paperkit-3d.js';
import { renderScoreOffline } from 'papercraft/lib/paper-music.js';
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import * as EX from 'papercraft/examples/countryside.js';
import { boxHouse } from 'papercraft/examples/built-ground.js';
import { createLife } from 'papercraft/lib/paper-life.js';
import { polarCameraPos } from 'papercraft/lib/paper-motion.js';
import { createHarness } from './harness.js';
const H=createHarness({ground:'#c7d39d',bounds:{x0:-35,x1:35,z0:-40,z1:30},view:{pitch:48,dist:52,target:[0,1,-4]},subject:[0,-5],autoOpen:false,roam:true});
const images=await Promise.all(Array.from({length:10},async(_,i)=>{let im=new Image();im.src=`./assets/cutouts/piece_${String(i+1).padStart(2,'0')}.png`;await im.decode();return im}));
const card=(i,height,x,z)=>H.popup(null,null,{node:imageCard(images[i],{height,paper:H.paper,rim:0}),height,x,z});
H.setMusicRenderer((sec,sr,from)=>renderScoreOffline({bpm:72,seed:7,bars:[{chord:[36,43,52,55],melody:[[0,60,.23],[2,64,.2]]},{chord:[35,43,50,55],melody:[[1,62,.2],[3,59,.18]]},{chord:[33,40,48,52],melody:[[0,60,.2],[2,57,.18]]},{chord:[29,41,45,52],melody:[[1,57,.2],[3,60,.18]]}]},sec,{sampleRate:sr,from}));
const rnd=P2.rng(89), pop=(pts,paint,o={})=>H.popup(pts,paint,{res:.8,...o});
const pond=Array.from({length:50},(_,i)=>{let a=i*2*Math.PI/50,r=1+.045*Math.sin(a*5);return [Math.cos(a)*6*r,Math.sin(a)*3.8*r+1]});
H.printGround(({g,ppu,X,Z,rnd,washes,water,drifts})=>{washes(['#b8c998','#c9d5a4','#d7dbad']);water(pond,{colors:['#86babb','#609b9f'],rim:'#e9e4c3',density:1});drifts((x,y)=>{g.fillStyle=rnd()<.5?'#f8e9c3':'#df9b81';g.beginPath();g.arc(x,y,2.3,0,7);g.fill()},{n:6500});});
const rise=[], summer=[], autumn=[],winter=[];const add=(arr,p,paint,o)=>{let h=pop(p,paint,o);arr.push(h);return h};
const tree=(leaf)=>[EX.shape.tree(rnd,{w:4.7,h:6.5,lobes:8,canopy:.75,trunk:.26}),EX.paintTree({leaf,trunk:'#856043',ink:'#493e30'},{trunkTop:.24})];
const hill=(color)=>[P2.shape.mound(rnd,{w:13,h:5,lobes:4,depth:.18}),EX.paintHill({ground:color,accent:'#e3e6c8',ink:'#596d51'})];
for(let i=0;i<4;i++)add(rise,...hill(['#789b82','#98b391','#b0c299','#94b196'][i]),{x:-12+i*8,z:-18-i%2*2});
for(const [x,z] of [[-11,-10],[-7,-16],[7,-16],[12,-10],[-13,3],[14,1]]){add(summer,...tree('#6a9861'),{x,z,cross:true,sway:.6});add(autumn,...tree(iColor(x)),{x,z:z+.13,cross:true,sway:.45});add(winter,...tree('#d9e4d1'),{x,z:z+.25,cross:true,sway:.3})}
function iColor(x){return x%2?'#ce794d':'#d9a04c'}
const house=boxHouse({w:5,d:4,wallH:3.8,roofH:2.3,paper:H.paper,colors:{wall:'#edd9b6',roof:'#b36f5b',window:'#e8c277',ink:'#513b30',door:'#608578',trim:'#f7e6c8'},seed:25});let home=pop(null,null,{node:house,height:6.1,x:1,z:-12,yaw:-.2});rise.push(home);H.glowing(home.group);H.lamp(1,2,-9,1,9);
for(let i=0;i<22;i++){let a=i*2.4,rad=8+(i%4)*1.8,x=Math.cos(a)*rad,z=Math.sin(a)*rad+1;if(z < -8 && Math.abs(x)<5)continue;let sh=P2.shape.mound(rnd,{w:2.2,h:1.2,lobes:5,depth:.25});add(rise,sh,EX.paintBush({leaf:i%2?'#719968':'#90a969'},{flowers:i%3===0}),{x,z,sway:.35});}
// Generated art mounted as independently hinged paper cards.
let deer=card(0,4.8,-5,3),fox=card(1,3.5,-11,6),rabbit=card(2,3.1,-5,7),owl=card(3,3.1,10,-8),frog=card(4,2.6,5,4),goose=card(5,2.8,7,7),butterfly=card(6,2.2,-2,0);
// A snowbank and ice are independent cut cards, brought in on their hinges.
for(let i=0;i<4;i++){let sh=P2.shape.mound(rnd,{w:10,h:1.2,lobes:5,depth:.15});add(winter,sh,P=>{P.fill('#e5ede5');P.marks('dot',{color:'#b9d0d2',alpha:.4,size:.08})},{x:-12+i*8,z:10+i%2*3})}
const life=createLife({scene:H.scene,camera:H.camera,heroHeight:3.6,seed:41,box:{w:26,d:26,h:7}});
let leaves=life.fallers({count:55,cut:'leaf',colors:['#d97d4c','#e2b062','#b95942'],size:[.12,.2],land:5});
let rain=life.fallers({count:120,cut:'streak',streak:true,colors:['#d5e8e5'],size:[.08,.14],fall:[2,3],land:0});
let snow=life.fallers({count:90,cut:'disc',colors:['#fff8e8','#e5f1ef'],size:[.07,.14],fall:[.25,.5],land:4});
let flies=life.flyers({count:10,colors:['#f5d16f','#f5e7d2'],anchors:[[-4,0,2],[4,0,4],[0,0,6]],day:1,night:0});
let stars=life.flyers({count:12,colors:['#f7d379'],glow:2,day:0,night:1});
life.flock({size:5,every:8,cross:8,height:3.2,colors:['#f4ead6','#b6a99a']});life.puffs({at:[house.userData.chimneyTop],perEmitter:3,colors:['#e9e6d9'],night:1});life.reset(H.target);
// Upright celestial and weather cutouts hinge up from the far edge of the valley.
const disc=(r,cy)=>Array.from({length:28},(_,i)=>{let a=i*2*Math.PI/28;return [Math.cos(a)*r,cy+Math.sin(a)*r]});
const sun=pop(disc(1.5,2),P=>{P.fill('#f2cb6c');P.marks('dot',{color:'#f8e4a2',alpha:.6,size:.16})},{x:9,z:-22});
const moon=card(7,3,9,-22);
const starCards=[card(8,1.2,-8,-21),card(8,1,0,-23),card(8,1.3,5,-22)];
const clouds=[card(9,2.7,-10,-19),card(9,2.7,0,-20),card(9,2.7,10,-19)];
// Broad paper sheet slides over the page; a cut ice sheet follows the pond contour.
const flat=(pts,color,y)=>{let shape=new THREE.Shape();pts.forEach(([a,b],i)=>i?shape.lineTo(a,b):shape.moveTo(a,b));shape.closePath();let m=new THREE.Mesh(new THREE.ShapeGeometry(shape),new THREE.MeshLambertMaterial({color,side:THREE.DoubleSide}));m.rotation.x=-Math.PI/2;m.position.y=y;H.scene.add(m);return m};
const snowSheet=flat([[-35,-40],[35,-40],[35,30],[-35,30]],'#e6ece2',.035),ice=flat(pond,'#b7d4d7',.045);
snowSheet.position.x=90;ice.position.x=90;
H.cue(.1,()=>{rise.forEach((h,i)=>H.fold(h,true,i*.03));summer.forEach((h,i)=>H.fold(h,true,.3+i*.1));H.fold(deer,true,1);H.fold(goose,true,1.2);H.fold(butterfly,true,1.4);H.fold(sun,true,.5)});
H.cue(8,()=>{summer.forEach((h,i)=>H.fold(h,false,i*.08));autumn.forEach((h,i)=>H.fold(h,true,.25+i*.1));H.fold(deer,false);H.fold(goose,false);H.fold(butterfly,false);H.fold(fox,true,.4)});
H.cue(16,()=>{H.fold(fox,false);H.fold(frog,true,.3);clouds.forEach((h,i)=>H.fold(h,true,i*.15));H.fold(sun,false)});
H.cue(24,()=>{H.fold(frog,false);autumn.forEach((h,i)=>H.fold(h,false,i*.08));winter.forEach((h,i)=>H.fold(h,true,.25+i*.06));H.fold(rabbit,true,.5);clouds.forEach((h,i)=>H.fold(h,false,i*.1))});
H.cue(32,()=>{H.fold(rabbit,false);H.fold(owl,true,.3);H.fold(moon,true,.3);starCards.forEach((h,i)=>H.fold(h,true,.3+i*.15))});
const sm=(a,b,t)=>{let u=Math.max(0,Math.min(1,(t-a)/(b-a)));return u*u*(3-2*u)};
H.onStep((t,dt)=>{life.update(dt,H.target);snowSheet.position.x=90*(1-sm(24,27,t));ice.position.x=90*(1-sm(24.6,27.6,t));leaves.mesh.visible=t>8&&t<24;rain.mesh.visible=t>16&&t<24;snow.mesh.visible=t>24;life.setNight(sm(32,36,t));H.mixMood('day','night',sm(32,36,t));butterfly.group.position.y=1+Math.sin(t*3)*.35;butterfly.group.rotation.y=Math.sin(t*4)*.3;goose.group.position.x=7+Math.sin(t*.8)*2;deer.group.rotation.y=Math.sin(t*2)*.06;fox.group.rotation.y=Math.sin(t*4)*.09;fox.group.position.x=-11+Math.max(0,Math.min(1,(t-9)/6))*18;rabbit.group.position.x=-5+Math.max(0,Math.min(1,(t-25)/6))*8;rabbit.group.position.y=.02+Math.abs(Math.sin((t-25)*2.2))*.45;});
H.setCameraController((t,dt,{camera,target,fitShadow})=>{target.set(3*Math.sin(t/9),1,-4+3*Math.sin(t/12));let p=polarCameraPos({target:target.toArray(),pitchDeg:48,dist:48-9*sm(0,8,t)+7*sm(8,16,t)-8*sm(16,24,t)+5*sm(24,32,t)-5*sm(32,40,t),azim:.17*Math.sin(t/12),time:t,drift:.08});camera.position.set(...p);camera.lookAt(target);});
H.start();


