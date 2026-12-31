import { ctx, clamp, eio, lerp } from '../../core/lib.js';
import { wall, softSpot, sheet, P, PALETTES, setPalette, mix, shade, circlePath, ribbon, closedSmooth } from '../../core/paper.js';
import { sitter } from '../wren.js';

const ease = (t,a,b) => eio(clamp((t-a)/(b-a)));
const healed = t => ease(t,2,5.5);
const cut = (p,c,seed,z=.54,extra={}) => sheet(p,c,{seed,z,shadowScale:.65,...extra});
const path = (d,...args) => cut(new Path2D(d),...args);
const dot = (x,y,r,...args) => cut(circlePath(x,y,r),...args);
function rect(x,y,w,h,r,...args) { const p=new Path2D(); p.roundRect(x,y,w,h,r); cut(p,...args); }
function oval(x,y,rx,ry,...args) { const p=new Path2D(); p.ellipse(x,y,rx,ry,0,0,Math.PI*2); cut(p,...args); }
function at(x,y,r,s,fn) { ctx.save(); ctx.translate(x,y); ctx.rotate(r); ctx.scale(s,s); fn(); ctx.restore(); }
const fine = {shadowScale:.24,rim:.5};
const amber = ['#AD733A','#D8A25D','#F3CF91','#FFEDC2'];

function flame(x,y,s,t,k,seed) {
  const flicker=1+(1-k)*(.12*Math.sin(9*t+seed)+.07*Math.sin(17*t));
  at(x,y,(1-k)*.12*Math.sin(8*t),s,()=>{
    ctx.scale(1,flicker);
    path('M0 0 C-32 -9 -20 -42 0 -70 C0 -39 38 -12 0 0Z',amber[1],seed,.48,fine);
    path('M0 -3 C-14 -8 -8 -25 2 -42 C6 -25 16 -9 0 -3Z',amber[3],seed+1,.51,fine);
  });
}
function lantern(t) {
  const k=healed(t), c=P.name==='amber'?['#6A4C34','#805B39','#B68B55']: [P.leafFront,P.leaf[0],P.leaf[1]];
  const bright=mix('#937650',amber[3],.22+.64*k);
  at(-30,0,-.035*(1-k),1,()=>{
    cut(ribbon([[-49,-94],[-50,-151],[-19,-174],[18,-168],[49,-146],[48,-95]],14),c[0],101);
    rect(-90,-82,180,205,35,c[0],102);
    rect(-72,-69,144,170,22,bright,103);
    path(`M-69 66 Q-12 ${54+18*k} 69 ${39-20*k} L69 107 Q65 117 49 117 L-51 117 Q-65 115 -69 102Z`,mix(c[0],bright,.29+.23*k),104,.43,fine);
    rect(-19,38,38,65,7,amber[3],105,.55,fine);
    flame(0,37,.54+.48*k,t,k,106);softSpot(0,3,175,amber[2],.10+.35*k);
    rect(-88,-73,13,180,5,c[2],108,.55,fine);
    rect(75,-73,13,180,5,c[1],109,.55,fine);
    rect(-34,-118,68,34,8,c[0],110);
    path('M-109 -72 Q-72 -111 0 -110 Q75 -111 109 -72 Q114 -65 102 -63 L-103 -63 Q-117 -63 -109 -72Z',c[1],111);
    rect(-109,104,218,31,9,c[1],112); rect(-116,130,232,19,8,c[0],113);
  });
  if(k>.01) {
    at(118,143,0,k,()=>{
      oval(0,-3,38,9,c[0],114,.4);
      rect(-23,-53,46,47,10,amber[3],115);
      oval(0,-53,23,7,amber[2],116,.51,fine);
      rect(-2,-64,4,10,2,c[0],117,.51,fine);
      flame(0,-63,.65,t,1,118);
    });
  }
}
function envelope(t) {
  const k=healed(t), lift=1-k, c=P.leaf;
  at(0,9,0,1,()=>{
    const top=-65-37*lift, bottom=92+30*lift;
    path(`M-162 ${top} Q0 ${top-24*lift} 162 ${top} L166 ${bottom-12} Q161 ${bottom} 145 ${bottom} L-145 ${bottom} Q-166 ${bottom} -166 ${bottom-15} Z`,c[0],201);
    // The three crowded pieces descend into the envelope and settle as the flap closes.
    for(let i=0;i<3;i++) {
      const x=(i-1)*40*lift, y=top+18-(58+i*12)*lift, rot=(i-1)*.16*lift;
      if(lift>.02) at(x,y,rot,1,()=>{
        path(`M-119 -45 L-73 ${-45-14*lift} L-26 -45 L9 ${-44+9*lift} L118 -44 L118 77 L-122 77 Z`,mix(P.cream,c[3],i*.16),202+i,.5);
        path(`M-95 -17 L-47 ${-15+8*lift} L10 -17 L83 -14 L83 -10 L-94 -10Z`,c[2],207+i,.51,fine);
        path(`M-95 5 L-38 7 L-1 ${5-5*lift} L59 5 L58 10 L-95 10Z`,c[2],213+i,.51,fine);
      });
    }
    path(`M-166 ${top} Q-75 20 41 47 L-149 ${bottom} Q-166 ${bottom} -166 ${bottom-15}Z`,c[2],219);
    path(`M166 ${top} Q75 20 -41 47 L149 ${bottom} Q166 ${bottom} 166 ${bottom-15}Z`,mix(c[2],c[1],.16),220);
    path(`M-161 ${bottom-5} Q-70 ${24-15*lift} 0 ${12+6*lift} Q70 ${24-15*lift} 161 ${bottom-5} Q157 ${bottom+2} 144 ${bottom+2} L-148 ${bottom+2} Q-161 ${bottom+2} -161 ${bottom-5}Z`,c[3],221);
    path(`M-162 ${top} Q-65 ${top+13*lift} 0 ${top+14*lift} Q64 ${top+11*lift} 162 ${top} L${35+9*lift} ${-17-32*lift} Q0 ${6-47*lift} ${-35-9*lift} ${-17-32*lift} Z`,mix(c[1],c[3],.39),222,.62);
    cut(ribbon([[-2,top+2],[10,top/2],[1,-14],[9,38],[-5,bottom]],4),mix(P.earth,P.cream,.48),223,.66,fine);
    oval(0,-4-31*lift,22,18,c[0],224,.69);
    dot(0,-5-31*lift,10,c[2],225,.70,fine);
    cut(ribbon([[0,5-31*lift],[-26,13-23*lift],[-42,4-20*lift],[-29,-6-21*lift],[0,5-31*lift],[29,-5-21*lift],[43,4-24*lift],[27,13-25*lift],[0,5-31*lift]],4),mix(P.earth,P.cream,.53),226,.72,fine);
  });
}
const pores=[[-117,-31,15],[-80,-46,9],[-43,-18,15],[-99,28,17],[-52,43,7],[-6,31,14],[3,-38,9],[42,-7,16],[70,-39,12],[90,32,19],[125,-20,10],[45,44,8]];
function sponge(t) {
  const k=healed(t), swell=1-k, c=mix('#BC8E42','#E9C977',.46+.42*k);
  const silhouette='M-160 -46 Q-154 -77 -100 -69 Q-11 -52 81 -73 Q163 -87 165 -43 L159 43 Q154 79 99 70 Q28 54 -87 74 Q-164 82 -165 42Z';
  const depth=17+22*swell;
  if(swell>.03) {
    for(let i=0;i<3;i++) {
      const x=-118+118*i, phase=(t*.57+i*.24)%1, y=95+depth+phase*42;
      at(x,y,0,(1-.3*phase)*swell,()=>path('M0 -22 C-39 21 -15 32 0 32 C15 32 39 21 0 -22Z',P.leaf[2],340+i));
    }
  }
  ctx.save();ctx.translate(0,10* k);ctx.scale(1+.035*swell,1+.19*swell);
  at(0,depth,0,1,()=>path(silhouette,mix(P.leaf[0],c,.3),301));
  at(0,depth*.56,0,1,()=>path(silhouette,shade(c,-.16),302));
  path(silhouette,c,303);
  for(const [i,[x,y,r]] of pores.entries()){
    oval(x,y,r*(.78+.22*swell),r*(.81+.28*swell),mix('#A27F42',c,.2+.4*k),305+i,.56,fine);
    oval(x+1.4,y+2,r*.45,r*.38,mix('#72582D',c,.28+.39*k),320+i,.57,fine);
  }
  ctx.restore();
}
function curtain(t) {
  const k=healed(t), c=P.leaf;
  rect(-155,-139,310,265,18,c[0],401); rect(-138,-121,276,229,7,mix(P.wallDeep,P.cream,.16+.55*k),402);
  rect(-6,-121,12,229,4,mix(P.earth,P.cream,.33),403,.52,fine);
  rect(-137,-5,274,12,4,mix(P.earth,P.cream,.33),404,.52,fine);
  if(k>.01) {
    path(`M${-12-25*k} 110 L${12+25*k} 110 L${74+38*k} 151 L${-74-38*k} 151Z`, mix(P.cream,'#F8DAA0',.33),405,.45,{alpha:.25+.36*k,noShadow:true});
  }
  if(k>0)softSpot(0,5,186,amber[3],.54*k);rect(-161,120,322,17,6,c[0],406);
  rect(-123,129,30,26,5,c[0],407); rect(93,129,30,26,5,c[0],408);
  for(const side of [-1,1]) {
    ctx.save();ctx.scale(side,1);
    const gap=28*k, gather=87*k, hem=46*k;
    path(`M${gap} -117 L140 -117 Q141 -38 142 9 Q145 90 145 121 Q${65+29*k} 132 ${hem} 120 Q${gather} 38 ${gather} -3 Q${17+31*k} -67 ${gap} -117Z`,c[0],412+side);
    for(let j=0;j<3;j++) {
      const start=gap+(144-gap)*(j+.35)/3, waist=gather+(144-gather)*(j+.45)/3, end=hem+(145-hem)*(j+.35)/3;
      cut(closedSmooth([[start-12,-117],[start+13,-117],[waist+8,-4],[end+14,118],[end-9,124],[waist-8,-4]]),j===1?c[2]:c[1],416+j,.58,fine);
    }
    if(k>.05) rect(gather-2,-3,145-gather,17,8,mix(P.earth,P.cream,.34),422,.65);
    ctx.restore();
  }
  rect(-167,-142,334,13,6,P.hair,425);
  for(const side of [-1,1]) dot(side*171,-136,12,P.hair,426+side);
  for(let j=0;j<8;j++) rect(-133+j*37,-142,9,24,4,c[0],429+j,.61,fine);
}
const objects={lantern,envelope,sponge,curtain};
export function object(t,v,x,y,scale=1) { if(objects[v]) at(x,y,0,scale,()=>objects[v](t)); }

function overhead(t) {
  wall(t,{color:P.leafFront});
  oval(512,795,748,802,P.wallDeep,501,.3);
  oval(512,765,739,790,mix(P.leaf[2],P.cream,.38),502,.32);
  for(const [v,x,y,angle,s] of [['lantern',276,450,-.11,1.07],['envelope',746,471,.12,1.07],['sponge',276,940,-.09,1.06],['curtain',746,945,.03,1.03]]) {
    at(x,y,angle,s,()=>object(v==="curtain"?4:Math.min(t,1.5),v,0,0));
  }
  const red=PALETTES.dusk, k=ease(t,.55,3.3)-.07*ease(t,4.4,6.2);
  at(288,1772,.13,1,()=>{
    path('M-85 -112 Q0 -105 87 -112 L109 278 L-102 278Z',red.scarf,504,.75);
    rect(-82,-118,167,31,8,red.scarfDark,505,.78);
    for(let i=0;i<7;i++) rect(-82+i*24,-174,14,68,6,red.scarf,507+i,.76);
  });
  at(863-69*k,1510-283*k,-.30-.30*k,1,()=>{
    path('M-60 244 Q-108 120 -128 119 Q-164 96 -142 82 Q-127 78 -82 115 L-82 -41 C-83 -70 -47 -75 -42 -40 L-40 74 L-29 21 Q-22 -8 6 7 L12 67 L24 36 Q36 14 59 34 L64 79 Q86 62 99 95 Q107 181 65 248Z',P.skin,520,.78,{tex:'paper'});
    path('M-86 214 Q0 192 90 220 L201 852 L-181 852Z',P.coat,521,.81);
    rect(-96,211,197,60,15,P.coatLight,522,.86);
    dot(64,240,11,P.coat,523,.88,fine);
  });
}
const family={table:'teal',lantern:'amber',envelope:'dusk',sponge:'teal',curtain:'plum'};
export function draw(t,v) {
  if(v && typeof v==='object') v=v.opt?.('variant','table') || 'table';
  v=family[v]?v:'table'; 
  if(v==='table') { overhead(t); return; }
  const k=healed(t);
  wall(t,{color:P.wall});
  // One quiet, layered arch isolates the figure. The table remains open below the objects.
  path('M146 879 L146 455 Q146 135 540 135 Q934 135 934 455 L934 879Z',mix(P.wall,P.leaf[3],.27),601,.2);
  path('M182 879 L182 463 Q182 174 540 174 Q898 174 898 463 L898 879Z',mix(P.wall,P.wallDeep,.32),602,.24);
  sitter(527,561,1.11,t,{sad:.64*(1-k),tired:.28*(1-k),smile:.52*k,relief:k,resolve:.65*k,hand:false,tilt:-.055*(1-k),glow:.46+.87*k});
  path('M-120 950 Q540 841 1200 950 L1200 1920 L-120 1920Z',mix(P.wallDeep,P.wall,.18),603,.42);
  path('M-120 928 Q540 824 1200 928 L1200 1910 L-120 1910Z',mix(P.wall,P.leaf[3],.42),604,.48);
  // The soft disk reads as a small paper mat rather than a pedestal.
  oval(540,1168,343,82,mix(P.wallLight,P.cream,.34),605,.53);
  oval(540,1151,343,84,mix(P.wallLight,P.cream,.60),606,.55);
  // Two folded sleeves and fingertips rest at the rear edge of the table.
  for(const side of [-1,1]) {
    ctx.save();ctx.translate(540,0);ctx.scale(side,1);
    path('M286 866 Q339 868 371 901 Q363 951 283 978 L181 965 Q164 938 185 911Z',P.coat,608+side,.63);
    path('M202 912 Q233 895 265 912 L280 951 Q248 960 215 968Z',P.coatLight,611+side,.65);
    path('M193 917 Q151 918 131 940 Q125 951 146 956 Q159 956 182 949 Q180 965 196 968 L220 962 L208 918Z',P.skin,614+side,.67,{tex:'paper'});
    ctx.restore();
  }
  const scale=v==='curtain'?1.42:v==='lantern'?1.48:1.42;
  const y=v==='curtain'?1025:v==='sponge'?1035:v==='envelope'?1082:1020;
  object(t,v,540,y,scale);
}
