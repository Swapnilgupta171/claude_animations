import {reach as jointReach,handPath} from '../arms.js';
// Two things offered across a table. She can decline one and accept the other.
import {ctx,eio,clamp} from '../../core/lib.js';
import {wall,sheet,P,mix,shade,circlePath,closedSmooth,ribbon,softSpot} from '../../core/paper.js';
import {lamp} from '../../core/intuition.js';
import {sitter} from '../wren.js';
const ease=(t,a,b)=>eio(clamp((t-a)/(b-a)));
const cut=(p,c,n,z=.48,shadowScale=.8)=>sheet(Array.isArray(p)?closedSmooth(p):p,c,{seed:n,z,shadowScale});
const hand=(d,n)=>sheet(new Path2D(d),P.skin,{seed:n,z:.79,shadowScale:.62,tex:'paper',grain:.52});
const dot=(x,y,r,...args)=>cut(circlePath(x,y,r),...args);
function oval(x,y,w,h,...args){const p=new Path2D();p.ellipse(x,y,w,h,0,0,Math.PI*2);cut(p,...args);}
function box(x,y,w,h,r,...args){const p=new Path2D();p.roundRect(x,y,w,h,r);cut(p,...args);}
function at(x,y,a,fn){ctx.save();ctx.translate(x,y);ctx.rotate(a);fn();ctx.restore();}

function office(t) {
  const offer=ease(t,.22,2.3), refusal=ease(t,3.12,5.32), reach=ease(t,1.54,2.93);
  wall(t,{color:P.wallLight});
  // Six o'clock. Whole hour marks, cut from the same muted paper as the shelves.
  at(824,272,0,()=>{
    dot(0,0,148,P.wallDeep,20,.29);
    dot(0,0,132,mix(P.cream,P.wall,.27),21,.3);
    for(let i=0;i<12;i++) at(0,0,i*Math.PI/6,()=>box(-4,-119,8,17,4,P.wall,22+i,.3,.25));
    box(-6,-94,12,94,6,P.leafFront,35,.32,.43);
    box(-9,-6,18,77,9,P.leafFront,36,.33,.43);
    dot(0,0,13,P.coatLight,37,.35);
  });
  for(const [x,y] of [[-90,377],[824,880]]) {
    for(let j=0;j<4;j++){
      const dx=x+75*j,h=[299,253,275,263][j];
      box(dx,y-h,71,h,8,mix(P.wallDeep,P.cream,.08+.1*j),40+j,.22);
      box(dx+13,y-h+30,45,91,3,mix(P.wall,P.cream,.66),50+j,.24,.32);
      dot(dx+35,y-39,12,P.wallDeep,60+j,.25,.42);
    }
    box(x-30,y,422,33,7,P.wallDeep,69,.31);
  }
  box(-72,939,1250,420,14,P.wall,70,.36);
  box(-52,929,1210,24,8,P.wallDeep,71,.39);
  sitter(416,851-21*refusal,1.58,t,{sad:.7*(1-refusal),smile:.84*(1-reach),tired:.4,resolve:refusal,
    tilt:.083-.098*refusal,glow:1.30-.84*ease(t,.7,2.25)+.84*refusal,relief:.6*refusal});
  box(-129,1270,1400,860,35,mix(P.earth,P.cream,.25),72,.59);
  box(-160,1640,1410,600,12,mix(P.earth,P.coat,.52),73,.61);
  box(-140,1619,1330,51,9,P.earth,74,.62);
  // A colleague slides a second pile onto her desk. The pile follows her push.
  const x=1185-383*offer+191*refusal;
  at(x,1510,0,()=>{
    for(let j=0;j<4;j++){
      at([0,-8,9,-4][j],-54*j,[.02,-.03,.018,-.03][j],()=>{
        const color=[P.wallDeep,P.wallLight,P.leafFront,P.wall][j];
        box(-194,-18,388,41,6,color,112+j,.65);
        box(-191,-31,386,42,6,P.cream,117+j,.66,.32);
        box(-194,-42,393,21,6,color,122+j,.68,.39);
        box(-158,-28,96,28,7,mix(color,P.cream,.29),129+j,.7,.35);
      });
    }
    cut(new Path2D('M-199 -199 L-142 -284 Q-136 -292 -122 -292 L145 -292 L195 -209Z'),P.wall,136,.69,.31);
    box(-76,-267,148,31,5,P.card,137,.7,.4);
    at(140+327*ease(t,2.26,3.46),-249,-.12,()=>{
      ctx.save();ctx.translate(100,-8);ctx.scale(-1.45,1.45);hand(handPath(0),138);ctx.restore();
      box(72,-64,384,119,24,P.leaf[2],139,.78);
      box(64,-68,52,129,7,P.leaf[3],140,.8);
    });
  });
  const wristX=468+136*reach+191*refusal, wristY=1259-33*reach;
  jointReach([200,1046],[wristX,wristY],338,315,1,125,P.coatLight,891,.12);
  at(205,1514,0,()=>{
    cut(new Path2D('M-246 -12 L-327 -392 Q-333 -432 -290 -432 L210 -432 Q239 -432 243 -398 L301 -12Z'),mix(P.coat,P.wall,.3),151,.82);
    dot(-30,-227,38,mix(P.earth,P.wallLight,.5),152,.84,.42);
    box(-321,-23,694,32,11,P.coatLight,153,.85);
  });
}

function dinner(t){
  const welcome=ease(t,.4,2.3),pour=ease(t,2.14,3.35),settle=ease(t,3.42,5.54);
  const lift=welcome*(1-settle*.66);
  wall(t,{color:P.wall});
  box(-102,710,1297,561,18,P.wallDeep,203,.25);
  box(-132,695,1359,29,9,P.leaf[1],204,.27);
  for(const [x,y,s] of [[101,324,.88],[917,387,1.1]]){
    at(x,y,.02,()=>{
      ctx.scale(s,s);
      box(-135,-142,270,284,12,P.leaf[1],211,.27);
      box(-116,-124,232,248,5,P.leaf[2],212,.29);
      dot(34,-39,44,P.leaf[3],213,.3);
      cut([[-111,56],[-51,2],[19,50],[111,23],[109,113],[-108,114]],P.wall,214,.31);
    });
  }
  lamp(540,228,1.7,t,1);
  softSpot(530,691,500,P.cream,.23);
  sitter(548,820+7*settle,1.08,t,{sad:.9-.83*pour,smile:.75*settle,relief:pour,tilt:-.07+.11*settle,
    glow:.57+.76*pour,closed:.97*Math.sin(Math.PI*settle)});
  oval(540,1560,970,484,P.earth,218,.62);
  oval(540,1534,970,484,mix(P.earth,P.cream,.36),219,.63);
  oval(540,1188,229,54,P.cream,220,.66);
  oval(540,1186,205,38,P.earth,221,.66,.45);
  const bowl=1152-65*lift;
  for(const side of [-1,1]) {
    at(540,bowl,0,()=>{
      ctx.scale(side,1);
      cut([[239,-143+lift*50],[296,-111+lift*54],[314,17],[247,72],[171,55],[166,-28]],P.coatLight,225,.68);
    });
  }
  at(540,bowl,0,()=>{
    cut(new Path2D('M-170 -69 C-163 104 146 124 170 -69Z'),P.card,231,.71);
    oval(0,-68,170,42,mix(P.earth,P.cream,.28),232,.71,.44);
    if(pour>.03) oval(0,-59,147*pour,30*pour,mix(P.earth,'#db9e46',.65),233,.72,.35);
    for(const side of [-1,1]) {
      ctx.save();ctx.scale(side,1);
      hand('M211 -18 Q167 -74 145 -50 Q137 -42 148 -24 L99 -19 Q78 -8 100 4 L137 3 L93 8 Q72 23 103 32 L133 30 Q104 49 139 55 Q195 54 212 24Z',235);
      ctx.restore();
    }
  });
  // The nearest guest reaches in with a ladle. Wren gets served first.
  const ladleX=260+226*welcome-258*settle,ladleY=974-68*welcome+89*settle;
  const soup=mix(P.earth,'#db9e46',.65);
  const stream=ease(t,2.34,2.73)*(1-ease(t,3.16,3.4));
  if(stream>.001) cut(ribbon([[ladleX+62,ladleY],[535,960],[523,bowl-59]],u=>stream*(24-10*u)),soup,243,.74,.35);
  cut(ribbon([[57,1177],[ladleX-58,ladleY+8]],30),P.hairLight,244,.75);
  at(ladleX,ladleY,.65*(pour-settle),()=>{
    cut(new Path2D('M-85 -17 Q-63 108 54 53 Q76 29 85 -17Z'),P.earth,247,.76);
    oval(0,-17,85,23,P.cream,248,.76,.5);
    oval(0,-17,74,16,mix(soup,P.earth,pour),249,.78,.39);
  });
  at(135,1133-17*welcome+28*settle,-.56,()=>{
    hand('M-87 -47 Q-29 -39 10 -70 C37 -82 48 -57 21 -41 L65 -40 Q87 -39 85 -9 L74 33 Q64 54 25 56 L-87 37Z',252);
    box(-283,-80,280,168,27,P.leaf[0],253,.8);
  });
  for(const [x,y,s] of [[107,1464,1.2],[913,1396,1.06],[517,1902,1.36]]){
    oval(x,y,210*s,76*s,P.card,256,.73);
    oval(x,y,172*s,55*s,mix(P.cream,P.earth,.43),257,.75,.45);
  }
  // Shoulders and the backs of two heads frame the far place setting.
  for(const side of [-1,1]) {
    at(side<0?-120:1200,side<0?893:795,side*.07,()=>{
      const c=side<0?P.leaf[0]:P.coatLight,h=side<0?mix(P.hair,P.earth,.47):P.hair;
      if(side<0)dot(-6,-257,158,h,261,.8);
      oval(0,0,276,347,h,262,.85);
      oval(-side*247,65,45,73,shade(P.skin,-.11),263,.86);
      cut([[-303,1354],[-255,373],[0,234],[256,366],[360,694],[407,1302]],c,264,.88);
      cut([[-236,239],[0,210],[211,263],[174,338],[-6,308],[-238,333]],shade(c,.15),265,.89);
    });
  }
}
export function draw(t,S){if(S.opt('variant','office')==='dinner') dinner(t);else office(t);}


