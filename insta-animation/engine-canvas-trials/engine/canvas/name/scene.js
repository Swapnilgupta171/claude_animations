import {rig,sleeve,palm as fingers,cuff,reach,handPath} from '../arms.js';
// Name It — six moments in Wren's everyday life.
import {ctx, QA, clamp, eio} from '../../core/lib.js';
import {P, wall, sheet, mix, shade, closedSmooth, circlePath, ribbon, softSpot} from '../../core/paper.js';
import {sitter} from '../wren.js';

const ease=(t,a,b)=>eio(clamp((t-a)/(b-a)));
const cut=(p,c,n,z=.48,extra={})=>sheet(Array.isArray(p)?closedSmooth(p):p,c,{seed:n,z,shadowScale:.78,...extra});
const path=(d,c,n,z=.48,extra={})=>cut(new Path2D(d),c,n,z,extra);
const disk=(x,y,r,c,n,z=.48,extra={})=>cut(circlePath(x,y,r),c,n,z,extra);
function box(x,y,w,h,r,c,n,z=.48,extra={}) {
  const p=new Path2D();p.roundRect(x,y,w,h,r);cut(p,c,n,z,extra);
}
function oval(x,y,rx,ry,c,n,z=.48,extra={}) {
  const p=new Path2D();p.ellipse(x,y,rx,ry,0,0,Math.PI*2);cut(p,c,n,z,extra);
}
function at(x,y,a,fn){ctx.save();ctx.translate(x,y);ctx.rotate(a);fn();ctx.restore();}
const skin={tex:'paper',grain:.48,shadowScale:.55};
const line=(pts,width,c,n,z=.64)=>cut(ribbon(pts,width),c,n,z,{rim:0,noShadow:true,grain:.45});
const pale=()=>mix(P.cream,P.wall,.28);
function hand(x,y,a,side=1){
  at(x,y,a,()=>{
    ctx.scale(side,1);
    cut(handPath(-61,1.05),P.skin,17,.75,skin);
  });
}
function arm(pts,width,c,n){cut(ribbon(pts,width),c,n,.72);}
function windowFrame(x,y,w,h,night=false){
  box(x-22,y-23,w+44,h+49,11,P.wallDeep,20,.19);
  box(x,y,w,h,4,night?P.leaf[0]:P.leaf[2],21,.23);
  if(night){
    disk(x+w*.69,y+h*.22,51,P.cream,22,.25);
    for(let j=0;j<4;j++) disk(x+24+j*w*.21,y+40+(j%2)*115,3+j%2,P.leaf[3],30+j,.25);
    for(let j=0;j<6;j++) box(x+j*(w/6),y+h-[116,180,143,91,168,77][j],w/6-4,[116,180,143,91,168,77][j],2,mix(P.leaf[0],P.hair,.25),40+j,.24);
  }else{
    path(`M${x} ${y+h*.75} Q${x+w*.5} ${y+h*.32} ${x+w} ${y+h*.66}V${y+h}H${x}Z`,P.leaf[1],24,.24);
    disk(x+w*.73,y+h*.23,58,pale(),27,.24);
  }
  box(x+w*.5-7,y,15,h,2,P.wallDeep,45,.26);
  box(x,y+h*.47,w,17,2,P.wallDeep,46,.26);
  box(x-35,y+h,w+70,30,5,P.wallDeep,47,.29);
}
function cup(x,y,s,c=P.cream){
  at(x,y,0,()=>{
    ctx.scale(s,s);
    oval(12,66,108,23,mix(P.earth,P.wall,.37),51,.69);
    oval(77,6,39,42,c,52,.71);
    oval(77,6,23,26,P.earth,53,.71,{rim:0});
    path('M-76 -32 Q-68 66 -43 67 L46 67 Q67 60 76 -32Z',c,54,.72);
    oval(0,-32,76,19,mix(P.earth,P.coat,.44),55,.73);
    oval(0,-30,64,11,mix(P.earth,P.hair,.62),56,.74,{rim:0});
  });
}
function table(y,c){
  path(`M-90 ${y+43} Q-42 ${y-40} 540 ${y-38} Q1010 ${y-40} 1170 ${y+43}L1170 2060H-90Z`,c,58,.63);
  box(-100,1660,1280,410,12,shade(c,-.13),59,.65);
  box(-100,1650,1280,32,5,shade(c,-.08),60,.66);
}
export function secondPerson(x,y,s,t,{older=false,male=false,tear=0,sad=.15,look=0,tilt=0,smile=.2,coat=P.leaf[0]}={}){
  at(x,y,tilt,()=>{
    ctx.scale(s,s);
    const hair=older?mix(P.hairLight,P.cream,.48):mix(P.hair,P.earth,.23);
    const bob=Math.sin(t*1.55+.8)*2;
    ctx.translate(0,bob);
    const corners=[[-120,-275],[120,-275],[120,-55],[-120,-55]].map(([x,y])=>ctx.getTransform().transformPoint({x,y}));
    QA.faces.push([Math.min(...corners.map(p=>p.x)),Math.min(...corners.map(p=>p.y)),Math.max(...corners.map(p=>p.x)),Math.max(...corners.map(p=>p.y))]);
    cut([[-156,40],[-246,147],[-252,1000],[244,1000],[248,155],[157,40],[0,-42]],coat,63,.47);
    for(const f of [-1,1]){
      ctx.save();ctx.scale(f,1);
      cut([[-12,24],[58,-30],[137,8],[87,88]],mix(coat,P.cream,.60),65,.52);
      cut([[180,70],[237,149],[251,487],[168,515],[130,274]],shade(coat,.10),66,.54);
      ctx.restore();
    }
    if(older) disk(-75,-302,69,hair,68,.49);
    cut([[-45,-112],[44,-114],[45,5],[-1,40],[-47,3]],shade(P.skin,-.09),69,.52,skin);
    cut([[-132,-98],[-151,-205],[-97,-303],[8,-324],[112,-289],[148,-195],[130,-95],[36,-60],[-50,-72]],hair,70,.53);
    for(let f of [-1,1]) disk(110*f,-152,20,shade(P.skin,-.04),72+f,.56,skin);
    cut([[-113,-179],[-85,-251],[14,-275],[91,-236],[119,-165],[94,-95],[19,-58],[-57,-72],[-102,-114]],P.skin,75,.57,skin);
    for(const f of [-1,1]){
      const ex=f*47+look*15, ey=-164+sad*4;
      softSpot(ex+15*f,-132,38,P.blush,older?.24:.29);
      oval(ex,ey,7,7*(1-.22*sad),P.eye,79+f,.61,{rim:.5,shadowScale:.2});
      line([[ex-19,ey-24+f*4*sad],[ex,ey-28-5*sad],[ex+17,ey-23-f*4*sad]],4.5,hair,81+f);
      if(older) line([[ex-13,-145],[ex+5,-140],[ex+16,-143]],2.5,mix(P.skin,P.hair,.27),84+f);
    }
    line([[-16,-103-5*smile],[-1,-105-5*sad+8*smile],[16,-103-5*smile]],4,mix(P.eye,P.blush,.31),89);
    const fringe=male?[[-136,-178],[-142,-257],[-70,-322],[38,-322],[122,-276],[140,-211],[107,-232],[66,-249],[32,-219],[-44,-236],[-100,-209]]:[[-138,-172],[-151,-262],[-72,-322],[25,-323],[122,-271],[144,-176],[112,-195],[84,-249],[30,-254],[-28,-217],[-94,-205]];
    cut(fringe,hair,93,.62);
    line([[-116,-248],[-66,-294],[22,-305],[103,-269]],4,mix(hair,P.cream,.29),95);
    if(older){for(let i=0;i<3;i++)line([[-110+i*20,-257],[-65+i*32,-287],[31+i*21,-303]],2.8,mix(hair,P.cream,.38),97+i);}
    if(tear>.01){
      at(-47+look*15,-146+23*tear,0,()=>{
        ctx.scale(tear,tear);path('M0 -13 Q6 -4 7 3 Q8 11 0 11 Q-8 11 -7 3Z',P.cream,100,.66,{...skin,rim:.7});
      });
    }
    for(let j=0;j<3;j++) disk(0,105+65*j,6,shade(coat,-.21),104+j,.57);
  });
}
function paragraph(t){
  wall(t,{color:P.wallDeep});
  windowFrame(63,92,504,524,true);
  box(707,200,244,23,5,P.wallLight,111,.25);
  path('M828 206 L828 365Z',P.earth,112,.24);
  box(822,202,12,173,3,P.coat,113,.28);
  cut([[754,397],[792,350],[859,350],[909,397],[933,436],[724,436]],P.leaf[2],114,.29);
  oval(830,436,108,20,P.leaf[3],115,.3);
  softSpot(800,601,380,P.cream,.13);
  const stop=ease(t,5.2,7.5);
  sitter(295,889,1.29,t,{turn:.6,sad:.66+.22*stop,tired:.56,tilt:.06+.05*stop,glow:.62-.25*stop});
  table(1180,mix(P.earth,P.coat,.63));
  // A tilted open laptop. Blank stacked message drafts slowly accumulate on the screen.
  at(731,1002,-.055,()=>{ctx.scale(.88,.90);
    box(-263,-269,511,520,27,P.coat,119,.73);
    box(-239,-244,464,474,14,mix(P.cream,P.leaf[3],.50),120,.74);
    box(-239,-244,464,43,10,P.leaf[1],121,.75);
    disk(-213,-222,7,P.cream,122,.76);
    const reveal=[ease(t,0,.65),ease(t,.9,2.9),ease(t,3.4,5.1)];
    for(let i=0;i<3;i++){
      const h=105*reveal[i];
      if(h>2) box(-207,-178+i*121,372,h,14,P.cream,123+i,.76,{rim:.9,tex:'paper'});
      if(h>35) box(-190,-163+i*121,320,Math.min(14,h-22),5,mix(P.leaf[2],P.cream,.48),127+i,.77,{rim:0,noShadow:true});
      if(h>63) box(-190,-134+i*121,257,12,5,mix(P.leaf[2],P.cream,.55),130+i,.77,{rim:0,noShadow:true});
      if(h>90) box(-190,-108+i*121,173-i*19,12,5,mix(P.leaf[2],P.cream,.57),134+i,.77,{rim:0,noShadow:true});
    }
    path('M-263 252 L248 252 L299 346 L-338 346Z',P.coatLight,138,.77);
    for(let j=0;j<3;j++) box(-225-j*11,266+j*21,424+j*12,12,4,shade(P.coatLight,-.2),140+j,.78,{rim:0});
    box(-328,340,622,24,7,P.coat,143,.8);
  });
  const tap=Math.sin(t*6.4)*4*(1-stop);
  reach([223,1029],[482,1241+tap],185,183,1,103,P.coatLight,701,-.14);
  cup(145,1150,.75,pale());
  oval(100,1765,290,102,shade(P.coatLight,-.18),148,.88);
}
function parent(t){
  wall(t);
  windowFrame(650,103,345,517);
  box(42,178,345,236,9,P.wallDeep,152,.27);
  box(58,194,313,204,4,pale(),153,.29);
  cut([[80,362],[180,274],[270,324],[351,269],[350,380],[79,380]],P.leaf[2],154,.3);
  disk(295,244,28,P.cream,155,.31);
  box(-120,850,1320,600,30,P.leaf[0],156,.35);
  box(-80,813,1240,45,7,P.leaf[1],157,.38);
  const search=ease(t,.3,3.1), pull=ease(t,4.4,7.2);
  secondPerson(766,927,1.13,t,{older:true,look:-.3,sad:.55,pale:true,smile:.02,coat:mix(P.coatLight,P.leaf[1],.50),tilt:-.10});
  sitter(317,962-13*search,1.23,t,{turn:.66,sad:.67+.16*pull,tilt:-.08+.12*search-.06*pull,glow:.58-.2*pull,tired:.28});
  table(1230,mix(P.earth,P.cream,.30));
  // Two places have been set. Wren's hand pauses at her saucer.
  reach([135,1062],[219-26*pull,1213],122,126,1,96,P.coatLight,711,-.08);
  cup(308,1305,.85,pale());
  cup(773,1128,.91,mix(P.leaf[3],P.cream,.43));
  reach([927,1018],[875,1155],143,119,-1,92,mix(P.coatLight,P.leaf[2],.39),719,Math.PI,-1);
  oval(932,1820,238,124,P.leafFront,166,.89);
}
function tears(t){
  wall(t,{color:P.wallDeep});
  box(48,116,356,443,15,P.wall,172,.25);
  box(70,138,312,399,8,pale(),173,.26);
  cut([[91,448],[173,295],[233,389],[361,260],[363,518],[91,519]],P.leaf[2],174,.27);
  disk(280,224,37,P.cream,175,.28);
  box(740,118,241,26,5,P.leaf[0],176,.27);
  cut([[760,143],[772,245],[848,229],[879,145]],P.leaf[2],177,.28);
  line([[820,143],[801,43]],16,P.leaf[0],178,.28);
  const drain=ease(t,2,5.9), drop=ease(t,1.65,3.5);
  box(-102,924,1300,680,88,mix(P.leaf[1],P.coat,.4),179,.36);
  box(-59,983,1180,374,96,P.wallLight,180,.38);
  secondPerson(757,889+14*drop,1.28,t,{male:true,sad:.3+.68*drop,look:-.67,tear:drop,smile:0,tilt:-.09-.06*drop,coat:mix(P.coat,P.leaf[0],.27)});
  sitter(296,955+9*drain,1.25,t,{turn:.67,sad:.2+.35*drain,resolve:.85*(1-drain),smile:.08*drain,relief:.14*drain,tilt:.08-.14*drain,glow:.92-.28*drain});
  reach([136,1064],[357+196*drain,1185-75*drain],230,218,1,112,P.coatLight,727,-.18);
  reach([923,1040],[845,1193],147,137,-1,103,shade(mix(P.coat,P.leaf[0],.27),.1),735,Math.PI,-1);
  box(-98,1495,1290,530,45,P.wall,189,.67);
  box(740,1648,208,88,19,mix(P.leaf[3],P.cream,.43),191,.76);
  path('M780 1651 Q806 1563 850 1609 Q894 1552 915 1651Z',P.cream,192,.78);
}
function phone(t){
  wall(t,{color:P.wallDeep});
  box(625,148,389,288,6,P.leaf[0],201,.26);
  box(645,166,351,254,6,mix(P.leaf[2],P.cream,.24),202,.28);
  disk(856,263,49,P.cream,203,.29);
  cut([[661,369],[762,288],[842,339],[981,308],[980,402],[662,403]],P.leaf[2],204,.30);
  box(7,716,224,400,13,P.wall,205,.25);
  cup(122,683,.66,P.leaf[3]);
  const ping=ease(t,1.04,1.32), sink=ease(t,1.35,4), settle=ease(t,5,7.5);
  sitter(525,881+22*sink,1.62,t,{turn:-.08,sad:.27+.68*sink,tired:.1+.43*sink,tilt:-.03+.15*sink,glow:.98-.72*sink+.09*settle});
  box(-70,1220,1240,850,38,mix(P.earth,P.coat,.5),212,.61);
  const y=1059+57*sink-12*settle;
  const hold=rig([812,1045],[803,y+99],170,135,-1,110,P.coatLight,743,-2.48);
  sleeve(hold);
  at(698,y,-.14-.08*sink,()=>{
    if(ping>.01) softSpot(0,-120,200,P.cream,.18*ping);
    box(-91,-175,183,320,32,P.hair,215,.76);
    box(-81,-161,163,287,25,mix(P.leaf[0],P.cream,.82*ping),216,.77);
    if(ping>.03){
      box(-64,-102,128,112,13,P.cream,217,.79,{tex:'paper'});
      disk(-35,-68,17,P.leaf[2],218,.8);
      box(-9,-73,56,12,5,P.leaf[2],219,.8,{rim:0,noShadow:true});
      box(-45,-33,90,12,5,P.leaf[2],220,.8,{rim:0,noShadow:true});
    }
    box(-24,130,48,7,3,P.hairLight,221,.78);
  });
  fingers(hold,-1);
  reach([255,1083],[368,1202-105*sink],161,158,1,118,P.coatLight,751,-.55);
  box(-44,1710,1168,300,38,P.leaf[0],228,.72);
}
function heavy(t){
  wall(t,{color:mix(P.wall,P.cream,.18)});
  disk(831,218,102,P.cream,230,.19);
  path('M-100 585 Q270 336 535 578 Q830 448 1180 566V1190H-100Z',P.leaf[2],231,.21);
  path('M-100 737 Q266 496 579 765 Q925 536 1180 693V1352H-100Z',P.leaf[1],232,.24);
  const trunk=shade(P.leaf[0],-.1);
  line([[136,1100],[153,555],[120,221],[-40,-42]],67,trunk,233,.28);
  line([[145,518],[282,343],[379,214]],29,trunk,234,.29);
  for(let j=0;j<6;j++) oval([15,175,30,230,360,274][j],[117,120,260,264,180,50][j],130,140,mix(P.leaf[1],P.leaf[3],.14+.1*j),235+j,.29);
  path('M-100 1150 Q213 969 517 1126 Q826 961 1180 1125V1930H-100Z',P.leaf[2],241,.31);
  path('M395 1148 Q535 1188 625 1145 Q698 1384 1117 1920H-47 Q328 1438 395 1148Z',mix(P.earth,P.cream,.42),242,.36);
  // Empty bench, picnic basket and cardigan mark an ordinary pleasant afternoon.
  box(748,806,389,88,12,P.leaf[0],243,.39);
  box(748,906,389,74,11,P.leaf[0],244,.39);
  box(744,1014,380,61,9,shade(P.leaf[0],-.1),245,.42);
  box(800,1029,29,201,7,P.hair,246,.42);
  const slump=ease(t,1.2,6.6);
  sitter(497,908+24*slump,1.48,t,{sad:.62+.28*slump,tired:.58,smile:.25*(1-slump),tilt:-.04+.085*slump,glow:1.12-.67*slump});
  const carry=rig([223,1048+24*slump],[183,1204+14*slump],111,107,1,112,P.coatLight,761,1.49);
  sleeve(carry);
  at(166,1310+14*slump,.08,()=>{
    oval(0,-42,99,101,mix(P.earth,P.hair,.39),250,.74);
    oval(0,-42,72,75,mix(P.earth,P.coat,.56),251,.75);
    cut([[-139,-9],[-111,156],[102,155],[139,-9],[104,-34],[-106,-34]],mix(P.earth,P.leaf[1],.4),252,.76);
    box(-134,-21,270,31,9,P.earth,253,.77);
    for(let j=0;j<4;j++)box(-114,21+j*30,224,10,5,mix(P.earth,P.cream,.39),254+j,.78,{rim:.6});
  });
  fingers(carry);
  for(const [x,y,a] of [[54,1672,-.5],[191,1750,.4],[933,1598,.65],[1000,1812,-.8]]){
    at(x,y,a,()=>{cut([[-58,0],[-13,-24],[64,0],[5,28]],P.leaf[1],260,.82);line([[-58,0],[62,0]],4,P.leaf[0],261,.83);});
  }
}
function friend(t){
  wall(t);
  windowFrame(43,98,468,530,false);
  box(770,257,341,25,4,P.wallDeep,271,.24);
  for(let j=0;j<4;j++)box(788+60*j,98+15*j,53,159-15*j,6,mix(P.leaf[2],P.cream,j*.12),272+j,.25);
  box(-100,890,1320,420,46,P.leaf[0],279,.37);
  const offer=ease(t,.2,2.35), withdraw=ease(t,4.2,7.4);
  secondPerson(754,918,1.18,t,{look:.8,smile:.24,sad:.05,coat:mix(P.leaf[2],P.coat,.34),tilt:.05});
  sitter(313,920+8*withdraw,1.27,t,{turn:.61,sad:.33+.52*withdraw,smile:.52*(1-withdraw),tilt:.05+.06*withdraw,glow:.84-.51*withdraw});
  table(1240,mix(P.earth,P.cream,.22));
  // One cup stands beside its owner's phone. The other has been nudged forwards.
  cup(317,1219-24*offer+20*withdraw,.92,P.cream);
  cup(839,1261,.84,P.leaf[3]);
  reach([144,1052],[287+58*offer-80*withdraw,1194],157,141,1,99,P.coatLight,771,-.21);
  const py=1022+7*Math.sin(t*1.3);
  const read=rig([928,1038],[856,py+114],151,152,-1,103,mix(P.leaf[2],P.coat,.34),781,-2.12);
  sleeve(read);
  at(774,py,.16,()=>{
    box(-55,-108,110,214,17,P.coat,285,.77);
    box(-48,-97,96,179,12,P.leaf[1],286,.78);
    disk(34,-80,10,P.coatLight,287,.79);
  });
  fingers(read,-1);
  oval(56,1790,315,160,P.leafFront,288,.88);
}
const scenes={paragraph,parent,tears,phone,heavy,friend};
export function draw(t,v='paragraph'){(scenes[v]||scenes.paragraph)(t);}
