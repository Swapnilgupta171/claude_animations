import {handPath} from './arms.js';
import {ctx,QA,clamp,eio,rnd,TAU,W,H,setCtx} from '../core/lib.js';
import {initPaper,wall,sheet,closedSmooth,circlePath,ribbon,softSpot,mix,P,PALETTES,setPalette,lerpPalette} from '../core/paper.js';
import {lamp,windowFrame,innerLight,mug} from '../core/intuition.js';
import {branch,leaf} from '../core/kit.js';
import {person} from '../core/people.js';
import {sitter} from './wren.js';
import {startLightFrame,finishLightFrame} from './chest-light.js';
import {depth} from './layers.js';
const cream='#F6D9C5',ink='#5A2026',red='#C73E40';
const ease=(t,a,b)=>eio(clamp((t-a)/(b-a)));
const local=(x,y,a,f)=>{ctx.save();ctx.translate(x,y);ctx.rotate(a);f();ctx.restore()};
const box=(x,y,w,h,r,col,n=13,z=.58,k=1)=>{const p=new Path2D();p.roundRect(x,y,w,h,r);sheet(p,col,{z,seed:n,shadowScale:k})};
const text=(s,x,y,size,w,color=ink)=>{ctx.font='700 '+size+'px Fraunces';ctx.fillStyle=color;ctx.textBaseline='middle';ctx.textAlign='center';ctx.fillText(s,x,y,w)};
function words(str,y,size=66,w=746,prog=1){
  const cells=str.split(' ');ctx.textAlign='left';ctx.textBaseline='middle';ctx.font='700 '+size+'px Fraunces';
  const widths=cells.map(s=>ctx.measureText(s.replace('*','')+' ').width);
  const total=widths.reduce((a,b)=>a+b,0)-ctx.measureText(' ').width;
  local(509,y,0,()=>{ctx.scale(Math.min(1,w/total),1);let x=-total/2;
    cells.forEach((s,i)=>{ctx.fillStyle=s[0]==='*'?red:mix(ink,cream,.5*(1-clamp(prog*cells.length-i)));ctx.fillText(s.replace('*',''),x,0);x+=widths[i]})});
}
export function band(str,t=2){box(91,1318,836,148,24,cream,83,.84);words(str,1393,64,763,clamp(t/1.52))}
function hook(t) {
 const k=ease(t,0,.4)*(1-ease(t,1.58,1.98));if(k<.002)return;
 local(0,-930*(1-k),-.024,()=>{box(111,263,791,242,29,cream,81,.8);words('A *HEAVY DAY',388,89,704)});
}
function tag(t,title,chip,number){
 let k=ease(t,0,.66);if(k<=0)return;
 local(512,1080+(1-k)*900,-.009*k,()=>{
  box(-427,-172,854,328,41,P.leafFront,600,.82);
  box(-418,-185,836,328,39,cream,601,.86,.5);
  const len=2*(758+253),a=ease(t,.36,3.65);
  function pt(d){if(d<758)return [-379+d,-148];d-=758;if(d<253)return [379,d-148];d-=253;if(d<758)return [379-d,105];return [-379,105-(d-758)]}
  for(let i=0;i<76*a;i++){let s=len*i/76;sheet(ribbon([pt(s),pt(s+16)],5),P.leafFront,{seed:1060+i,z:.9,shadowScale:.12,rim:.55})}
  if(a>0&&a<1){let [x,y]=pt(a*len);sheet(ribbon([[x,y],[x+52,y-32],[x+84,y-14],[x+127,y-51]],4),P.leafFront,{seed:300,z:.82,shadowScale:.2});}
  if(t>.45){
    ctx.save();ctx.beginPath();ctx.rect(-365,-130,740*ease(t,.45,2.36),223);ctx.clip();
    text('FELT SENSE #'+number,0,-76,48,673);text(title,0,22,65,695);ctx.restore();
  }
  const m=ease(t,2.3,2.96);if(m>0){ctx.save();ctx.translate(0,183);ctx.scale(1,m);box(-296,-52,592,105,22,P.leafFront,619,.89);text(chip,0,3,40,532,cream);ctx.restore()}
 });
}
function portrait(t,o={},s=1.88,y=915,win=false) {
 wall(t);
 if(win){windowFrame(80,240,380,600,t,{night:true});lamp(820,140,.9,t,.9);branch({x:1120,y:620,ang:-2.6,len:480,leaves:5,leafL:150,leafW:52,seed:5,z:.3,fade:.38},t)}
 else {box(-130,-115,1312,1340,108,mix(P.wall,P.leaf[3],.15),782,.21);box(-70,1190,1220,44,9,P.wallDeep,783,.31)}
 if(o.profile){person(564,y,s,t,{preset:'girl'});innerLight(564+62*s,y+96*s,23*s,t,1.14)}
 else sitter(504,y,s,t,o);
 if(win)for(const [x,ang,leaves,len,seed] of [[-40,-1.36,9,1300,7],[1140,-2.15,6,640,10]])branch({x,y:1960,ang,leaves,len,leafL:240,leafW:84,seed,z:.88,sway:.028,thick:22,bend:.35},t);
}
function star(t,mode){
 let tight=mode==='tight'?1:0,g=mode==='dim'?.44:mode==='glow'?1.44:.73;
 if(mode==='cycle'){
  let b=ease(t,2.84,4.55),c=ease(t,5.82,7.82);
  tight=b*(1-c);g=1-.56*ease(t,.16,1.97)+.30*b+.7*c;
 }
 const safe=clamp((g-.96)*2.2);
 brand(lerpPalette('dusk','amber',safe*.85));
 // The camera is close enough to frame only the scarf and chest.
 const s=6.45+.92*ease(t,0,3)+.22*ease(t,3,9);
 wall(t);sitter(515-46*s,947-116*s,s,t,{sad:.7,glow:g,tight,relief:safe});
}
function brand(p){ p = QA.canvasPalette || p;
 const pal=typeof p==='string'?PALETTES[p]:p;
 setPalette({...pal,skin:'#F4D3BE',blush:'#E47769',hair:'#4B3431',scarf:red,scarfDark:'#A52F38',card:cream,textHi:red});
}
import * as NI from './name/scene.js';
import * as Door from './door/scene.js';
import * as Sort from './sort/scene.js';
function extra(i,t){
 const cut=(d,c,n,z=.67)=>sheet(typeof d==='string'?new Path2D(d):closedSmooth(d),c,{z,seed:n});
 const palm=(x,y,a,s,flip=1)=>local(x,y,a,()=>{ctx.scale(flip*s,s);
   sheet(handPath(-91,1.1),P.skin,{z:.81,seed:57});
   box(-129,-53,55,113,10,P.coatLight,811,.84)});
 if(i===41){
   brand('teal');wall(t);local(475,876,-.10,()=>{
    box(-361,-412,752,840,21,P.earth,19);
    box(-379,-441,746,843,21,cream,21);
    for(let j=0;j<6;j++)box(-279,-285+j*67,[476,537,298,0,500,247][j],15,7,mix(P.earth,P.coatLight,.34),103+j,.64,.16);
    const dx=28*Math.sin(.9*t);local(dx,130,.09,()=>{
     cut([[356,78],[493,91],[827,800],[422,868],[278,176]],P.coat,35);
     cut([[413,107],[324,173],[208,98],[117,76],[55,36],[86,-13],[164,-75],[291,-45]],P.skin,36);
     local(2,18,-.42,()=>{box(4,-19,473,40,14,P.hair,38);box(399,-19,13,40,6,P.earth,39);
      cut('M4 -18 L-40 1 L5 19Z',P.earth,41);cut('M-25 -6 L-44 1 L-25 8Z',P.hair,43)});
     cut([[289,-51],[185,-107],[136,-101],[87,-69],[88,-45],[164,-65],[181,-37],[105,-4],[104,21],[202,14],[297,64]],P.skin,46);
    });
   });mug(851,323,2.34,t,{steam:false});
   local(189,1728,-.14,()=>{box(-102,-262,209,704,15,red,121);box(-102,-234,209,17,5,P.scarfDark,122)});
 }else if(i===42){
   brand('rose');portrait(t,{relief:.8,glow:1.35},1.82,814);
   mug(485,1333,2.69,t,{band:P.earth});
   for(let f of [-1,1]){cut([[530+f*370,1136],[530+f*515,1224],[530+f*316,2020],[530+f*135,1950],[530+f*207,1450],[530+f*238,1255]],P.coatLight,415);palm(492+f*151,1247,f*.05,1.46,-f)}
 }else if(i===43){brand('dusk');Night.draw(t,{opt:()=> 'close'})}
 else if(i===44)portrait(t,{relief:.93,hand:true,glow:1.39},1.95,851);
 else if(i===45){
  brand('plum');wall(t);NI.secondPerson(745,980,1.41,t,{male:true,sad:.85,smile:0,tear:.87,coat:P.coatLight});
  sitter(250,825,1.28,t,{turn:.93,tilt:.06,sad:.4,glow:1.04});
  cut([[29,1091],[82,984],[276,1168],[462,939],[569,1012],[405,1368],[147,1410]],P.coatLight,130);
  palm(534,971,-.46,1.11);
 }else if(i===46){
  brand('amber');wall(t);windowFrame(80,130,393,719,t,{night:false});
  sitter(658,805,1.59,t,{friend:true,turn:.4,smile:.66,tilt:-.09});
  NI.secondPerson(354,1213,1.05,t,{smile:.72,look:.45,coat:P.leaf[0]});
  local(348,937,-.08,()=>{cut([[-155,26],[-147,-15],[-83,-85],[22,-99],[136,-55],[149,45]],P.leaf[2],188);box(-157,2,318,63,23,P.leaf[3],191);sheet(circlePath(9,-103,47),P.leaf[3],{seed:192})});
  cut([[918,979],[956,1142],[819,1367],[591,1323],[557,1220],[745,1199]],P.coatLight,189);palm(549,1234,.23,1,-1);
 }else if(i===47){
   brand('olive');wall(t);NI.secondPerson(313,847,1.39,t,{older:true,smile:.57,coat:P.coat});
   NI.secondPerson(761,943,1.26,t,{male:true,look:-.45,smile:.64,coat:P.leaf[0]});
   for(let f of [-1,1]){let p=new Path2D();p.arc(313+f*65,621,50,0,TAU);p.arc(313+f*65,621,42,0,TAU,true);sheet(p,P.hairLight,{seed:190,z:.66,shadowScale:.21})}
   box(294,612,38,8,3,P.hairLight,199,.62,.2);
 }else if(i===48){brand('rose');portrait(t,{relief:.85,hand:true,glow:1.36},1.63,811);tag(t,'FAWNING','A PSYCHOLOGY TERM','03')}
 else if(i===49){brand('amber');NI.draw(t,'heavy')}
}
import * as Night from './night/scene.js';
export {brand,tag,star,portrait,extra};
