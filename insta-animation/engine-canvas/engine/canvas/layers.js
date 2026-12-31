import {ctx,rnd,TAU,clamp} from '../core/lib.js';
import {P,mix,sheet,ribbon,closedSmooth,circlePath,softSpot} from '../core/paper.js';
import {leaf,branch} from '../core/kit.js';
// The foreground stays to the sides of Wren, leaving a channel for faces and type.
export function depth(t,m,plane=1){
 const back=plane===0;
 if(m==='autumn'){
   if(!back) for(const [x,y,ang,seed] of [[-27,2010,-1.51,320],[1150,2010,-1.87,521]])
     branch({x,y,ang,seed,leaves:6,len:460,leafL:183,leafW:68,z:.95,bend:.06,sway:.055,thick:20},t);
   for(let i=0;i<(back?17:8);i++){
     const j=i+plane*61,speed=(back?57:136)+rnd(j+64)*59;
     const y=(rnd(j+24)*2330+t*speed)%2330-205;
     const w=(back?42:95)+rnd(j+32)*(back?36:79);
     const s=Math.sin(.8*t+j*2.47), x=(i%2?955:108)+(back?138:88)*s;
     const ang=.7*s+.68*t+j*1.73;
     leaf(x,y,ang,w,.33*w,{squash:.3+.68*Math.abs(Math.cos(.95*t+j)),seed:400+j,z:back?.22:.92,fade:back?.42:0,color:back?P.leaf[3]:[P.leaf[0],P.earth,P.leaf[2],P.leaf[3]][i%4]});
   }
 }
 if(m==='rain'){
  for(let i=0;i<(back?58:19);i++){
   const j=i+plane*80,x=back?rnd(j+721)*1140:(i%2?1010:72)+80*Math.sin(j*7.4);
   const y=(2160*rnd(j+12.7)+t*(back?141:258)+t*rnd(j)*67)%2160-140;
   if(back&&x>215&&x<835&&y>330&&y<1180) continue;
   const L=back?37:86;
   sheet(ribbon([[x,y],[x-L*.24,y+L]],back?3:6),mix(P.leaf[3],P.cream,.24),{z:back?.12:.88,seed:270+j,rim:.5,shadowScale:.2});
  }
 }
 if(m==='night'){
   for(let i=0;i<(back?16:7);i++){
     const j=i+plane*61,x=(i%2?995:78)+Math.sin(j*2+t*.28)*88,y=(rnd(16+j)*2200+2200-t*(back?9:27))%2200-80;
     const r=(back?3:8)+rnd(j)*5;
     softSpot(x,y,r*4.6,P.cream,.19);sheet(circlePath(x,y,r),mix(P.cream,P.wall,back?.53:.26),{seed:95+j,z:back?.2:.89,shadowScale:.35});
   }
 }
}

