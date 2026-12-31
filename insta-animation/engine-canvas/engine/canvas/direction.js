import {ctx,setCtx,QA,clamp,TAU} from '../core/lib.js';
import {wall,sheet,mix,circlePath,ribbon,closedSmooth,P,softSpot,lerpPalette} from '../core/paper.js';
import {leaf,branch} from '../core/kit.js';
import {sitter} from './wren.js';
import {startLightFrame,finishLightFrame} from './chest-light.js';
import * as NI from './name/scene.js';
import * as Night from './night/second.js';
import * as Home from './face/second.js';
import * as Desk from './table/second.js';
import * as Door from './door/scene.js';
import * as Sort from './sort/scene.js';
import {depth} from './layers.js';
let brand,tag,band,words,portrait;
export function connect(x){({brand,tag,band,words,portrait}=x)}
import {reach} from './arms.js';
const smooth=p=>{p=clamp(p);return p*p*p*(10+p*(-15+6*p))};
const ease=(t,a,b)=>smooth((t-a)/(b-a));
const local=(x,y,z,f)=>{ctx.save();ctx.translate(x,y);ctx.scale(z,z);f();ctx.restore()};
function cut(d,c,n,z=.3){sheet(typeof d==='string'?new Path2D(d):closedSmooth(d),c,{z,seed:n})}
function block(x,y,w,h,r,c,n,z=.3){const p=new Path2D();p.roundRect(x,y,w,h,r);sheet(p,c,{z,seed:n})}
// A camera is [zoom, horizontal centre, vertical centre]. Keep a margin at both edges.
export function camera(t,lo,hi,from,to,fn){
 const k=stillCamera?0:ease(t,lo,hi),[z,x,y]=from.map((v,i)=>v+(to[i]-v)*k);
 const cx=clamp(x,540/z,1080-540/z),cy=clamp(y,960/z,1920-960/z);
 ctx.save();ctx.translate(540,960);ctx.scale(z,z);ctx.translate(-cx,-cy);
 try{fn()}finally{ctx.restore()}
}
function park(t){
 const drift=stillCamera?0:ease(t,.3,6.6);wall(t,{color:mix(P.wall,P.cream,.2)});
 local(-11*drift,0,1,()=>{
   sheet(circlePath(798,311,130),P.cream,{z:.13,seed:53});
   cut('M-80 705 Q230 395 558 604 Q806 387 1230 507 V1950 H-80Z',mix(P.leaf[2],P.cream,.24),3);
   cut('M-80 876 Q210 623 518 748 Q857 520 1210 772 V1990 H-80Z',P.leaf[2],4);
   for(let j=0;j<7;j++){
    const x=21+177*j,y=765+50*Math.sin(j*1.6);
    block(x,y-195,15,372,8,P.leaf[1],25+j);
    sheet(circlePath(x,y-198,94+j%3*8),mix(P.leaf[3],P.earth,.2+j%3*.17),{z:.21,seed:j+8});
   }
 });
 local(-42*drift,0,1,()=>{
  cut('M-100 940 Q157 813 548 924 Q793 975 1230 813 V2030 H-100Z',P.leaf[1],16);
  cut('M184 1928 Q954 1368 336 923 L446 919 Q1332 1387 792 2010Z',mix(P.earth,P.cream,.36),25);
  for(const x of [713,1012]) block(x,992,22,271,8,P.hair,64);
  for(let j=0;j<3;j++)block(673,969+j*85,410,63,10,P.leaf[0],68+j,.48);
  for(let j=0;j<19;j++)leaf(43+(j*173)%1110,1265+(j*89)%580,j*3.34,67,24,{z:.44,seed:j+275});
 });
 local(452-37*drift,889,.672,()=>{
  for(const d of [-1,1]){block(d*98-43,945,87,371,29,P.hair,775);block(d*98-67,1262,149,74,33,P.coat,747);}
  sitter(0,0,1,t,{turn:.51,sad:.07+.32*drift,smile:.71-.48*drift,glow:1.22-.12*drift,tilt:.04});
  reach([-172,105],[-214,320],132,123,1,86,P.coatLight,905,1.53);
  block(-330,364,238,188,26,P.earth,875,.79);
  const p=new Path2D();p.arc(-210,364,71,Math.PI,2*Math.PI);p.arc(-210,364,56,2*Math.PI,Math.PI,true);sheet(p,P.earth,{seed:213,z:.8});
  for(let j=0;j<3;j++)block(-324,389+j*54,225,12,5,P.leaf[1],628,.81);
 });
 local(-118*drift,0,1,()=>{
  cut('M-140 -60 H248 Q140 411 185 794 Q176 1327 305 2050 H-170Z',P.leafFront,70,.91);
  branch({x:99,y:544,ang:-.72,len:690,leaves:7,leafL:219,leafW:80,z:.93,seed:7,bend:.17,sway:.026,thick:44},t);
 });
 if(!QA.canvasDepth && !QA.hideFront)depth(t,'autumn');
}
export const starts=[0,7,14,21,28,31,39,46];
function take(n,u){
 const t=clamp(u,0,starts[n+1]-starts[n]);
 startLightFrame();ctx.save();
 if(n===0){brand('amber');camera(t,0,7,[1.015,540,960],[1.062,523,965],()=>park(t))}
 if(n===1){brand('amber');camera(t,.85,6.55,[1.05,530,956],[1.38,500,790],()=>NI.draw(t,'heavy'));if(!QA.canvasDepth && !QA.hideFront)depth(t+7,'autumn')}
 if(n===2){brand('dusk');camera(t,.5,6.55,[1.08,569,977],[1.16,519,907],()=>Night.draw(t*.85,{opt:()=> 'bus'}))}
 if(n===3){brand('teal');camera(t,.4,5.35,[1.02,535,955],[1.145,536,866],()=>Home.draw(t*.80,{opt:()=> 'mirror'}))}
 if(n===4){const a=ease(t,.49,2.58);brand(lerpPalette('teal','amber',a));wall(t);
  const s=6.52+(stillCamera?0:1.05*ease(t,.05,2.69));
  sitter(550-46*s,1040-(stillCamera?0:88*ease(t,.05,2.69))-116*s,s,t,{glow:.43+.99*a,relief:a});}
 if(n===5||n===6){brand('amber');let T=t+(n===6?8:0);
  camera(T,.2,7.55,[1.215,561,879],[1.035,536,954],()=>Home.draw(T*.749,{opt:()=>'home'}))}
 ctx.restore();finishLightFrame();
}
export function showcase(n,t){
 if(n<=6){take(n,t);return}
 startLightFrame();ctx.save();
 if(n===7){brand('plum');camera(t,.35,5.6,[1.015,540,960],[1.105,555,899],()=>NI.draw(t,'tears'))}
 if(n===8){brand('teal');camera(t,.4,6,[1.11,565,921],[1.26,602,810],()=>{NI.draw(t,'friend');cut('M-100 2060 V1348 Q65 1154 313 1312 Q512 1440 535 2060Z',P.coat,503,.90);cut('M-120 400 C96 378 203 893 108 1470 L-130 1844Z',P.hair,504,.96)})}
 if(n===9){brand('teal');camera(t,0,1.92,[1.055,541,961],[1,540,960],()=>Door.draw(t,'qa'))}
 if(n===10){brand('teal');camera(t,.2,3.75,[1,540,960],[1.085,567,913],()=>Sort.draw(t,'table'))}
 if(n===11){brand('teal');camera(t,.3,5.54,[1.085,541,996],[1.23,608,969],()=>Desk.draw(t,{opt:()=>'office'}))}
 if(n===12){brand('dusk');camera(t,.35,5.7,[1.03,527,962],[1.17,498,902],()=>NI.draw(t,'paragraph'))}
 if(n===13){brand('ink');NI.draw(t,'phone')}
 if(n===14){brand('olive');NI.draw(t,'parent')}
 if(n===15){brand('rose');portrait(t,{hand:true,relief:ease(t,.75,5.67),glow:.63+.78*ease(t,.75,5.67)},1.66,856)}
 if(n===16){brand('rose');Desk.draw(t,{opt:()=>'dinner'})}
 ctx.restore();finishLightFrame();
}


export function officeInsert(t){
 startLightFrame();brand('teal');
 camera(t,1.54,5.65,[2.36,590,1218],[2.36,820,1218],()=>Desk.draw(t,{opt:()=>'office'}));
 finishLightFrame();
}
export let stillCamera=false;
export function lockCamera(v){stillCamera=!!v}


