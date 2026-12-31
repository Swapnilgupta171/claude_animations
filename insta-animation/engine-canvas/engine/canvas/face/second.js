import {rig,sleeve,palm as fingers,cuff,reach} from '../arms.js';
import {sitter} from '../wren.js';
import {ctx, eio, clamp} from '../../core/lib.js';
import {P,sheet,ribbon,wall,shade,mix,circlePath,closedSmooth,softSpot} from '../../core/paper.js';

const cut=(shape,color,seed,z=.6,sh=.72,rim=1.65)=>sheet(Array.isArray(shape)?closedSmooth(shape):shape,color,{seed,z,shadowScale:sh,rim});
function panel(x,y,w,h,r,col,id,z=.6,sh=.72){
  const p=new Path2D();p.roundRect(x,y,w,h,r);
  cut(p,col,id,z,sh);return p;
}
const ease=(t,a,b)=>eio(clamp((t-a)/(b-a)));

// The room is quiet enough to finally stop holding it in.
function mirror(t){
  wall(t);
  for(let i=-1;i<6;i++)for(let j=-1;j<9;j++)
    panel(227*i-38,227*j-42,222,222,14,mix(P.wall,P.cream,.16+.025*Math.sin(2*i+j)),45+i+6*j,.22,.24);
  panel(39,81,1002,1367,[482,482,100,100],P.leaf[0],61,.41,1.1);
  panel(58,99,964,1331,[466,466,84,84],mix(P.earth,P.cream,.33),62,.43);
  const glass=panel(73,115,934,1298,[451,451,71,71],shade(P.wall,-.19),63,.44);
  ctx.save();ctx.clip(glass);
  panel(679,112,350,1145,18,P.wall,64,.45);
  panel(700,134,307,901,14,mix(P.wall,P.cream,.1),65,.45);
  softSpot(477,680,678,P.cream,.17);
  const breakDown=ease(t,.6,2.1),dab=ease(t,1.45,3.55), exhale=ease(t,3.7,5.7);
  sitter(554,979,2.26,t,{
    sad:.48+.5*breakDown-.37*exhale,tired:.72,smile:0,tilt:-.031-.058*dab,
    tear:breakDown*(1-ease(t,3.48,4.1)),closed:ease(t,3.12,3.63)*(1-ease(t,4.34,4.9)),glow:.63-.18*breakDown
  });
  ctx.save();
  const x=242+40*dab-18*exhale,y=1192-428*dab+66*exhale,angle=.20-.21*dab;
  const wx=x-49*Math.cos(angle)-124*Math.sin(angle),wy=y-49*Math.sin(angle)+124*Math.cos(angle);
  // Foreshortened upper arm in the mirror, forearm follows the grip.
  const theta=-1.31+.06*dab;
  const wipe={S:[192,1138],W:[wx,wy],E:[wx-359*Math.cos(theta),wy-359*Math.sin(theta)],angle:theta,width:167,col:P.coatLight,seed:821};
  sleeve(wipe);
  ctx.translate(x,y);ctx.rotate(angle);
  // A single folded tissue. The top corner pauses below her eye.
  cut([[-93,-59],[-54,-154],[4,-171],[110,-131],[143,-65],[93,28],[40,71],[-30,68]],P.cream,66,.7);
  cut([[-54,-154],[4,-171],[53,-149],[32,-99],[-11,-63]],shade(P.cream,-.055),67,.71,.37);
  cut([[-115,150],[-102,19],[-94,-34],[-39,-102],[-15,-106],[-13,-84],
    [-45,-34],[36,-102],[55,-100],[58,-80],[23,-41],[79,-77],[97,-68],[94,-48],[55,-16],
    [95,-30],[110,-19],[102,2],[61,29],[77,42],[58,66],[-4,95],[-29,172]],P.skin,68,.73);
  ctx.restore();cuff(wipe);
  // Parallel glints along the mirror edge, away from her face.
  for(let i=0;i<2;i++) cut(ribbon([[640+62*i,130],[957+62*i,461]],i?14:29),mix(P.cream,P.wall,.48),71+i,.65,.07,.35);
  ctx.restore();
  const china=mix(P.cream,P.leaf[3],.4),steel=mix(P.earth,P.cream,.52);
  panel(-90,1569,1260,479,50,P.leaf[0],73,.79);
  panel(-90,1541,1260,124,16,china,74,.8);
  panel(193,1620,704,341,154,mix(P.wall,P.cream,.45),75,.81);
  panel(226,1646,638,302,126,mix(P.wall,P.cream,.74),76,.82);
  panel(423,1531,230,66,20,shade(steel,-.22),77,.84);
  panel(492,1378,96,200,36,steel,78,.85);
  panel(457,1399,166,149,38,shade(steel,-.13),79,.86);
  panel(475,1411,130,105,31,steel,80,.87);
  panel(507,1512,66,33,12,shade(steel,-.26),81,.88);
  // Toothbrushes and the soap pump belong to the foreground, outside the reflection.
  for (let i=0;i<2;i++){
    ctx.save();ctx.translate(164+i*34,1484);ctx.rotate(i?.24:-.21);
    panel(-13,-297,26,331,12,i?P.leaf[3]:P.wallLight,82+i,.84);
    panel(6,-292,32,80,7,P.cream,84+i,.84);ctx.restore();
  }
  panel(83,1368,188,233,40,P.leaf[2],86,.85);
  panel(74,1364,206,41,17,shade(P.leaf[2],.13),87,.86);
  panel(894,1253,38,92,9,P.coatLight,88,.85);
  panel(806,1242,155,35,12,P.coatLight,89,.85);
  panel(858,1303,108,79,11,P.earth,90,.85);
  panel(811,1347,203,249,46,P.wall,91,.86);
  panel(836,1423,154,94,18,china,92,.87);
}

// A cat climbs into the crook of her arm and nudges her cheek.
function cat(t,k){
  const dark=shade(P.hair,.07), fur=mix(P.earth,P.cream,.74);
  const tip=27*Math.sin(t*1.34);
  cut(ribbon([[-66,439],[-177,499],[-271,418],[-275+tip,299],[-242+tip,219]],u=>74-u*38),dark,205,.61);
  cut(circlePath(-242+tip,219,18),dark,206,.61,.04,.4);
  cut([[-149,413],[-165,287],[-104,124],[-59,45],[93,51],[102,195],[77,403],[-9,478]],dark,207,.62);
  cut([[-39,123],[64,73],[95,204],[58,348],[-8,269]],fur,208,.64);
  ctx.save();ctx.translate(46*k,-53*k);ctx.rotate(-.18+.27*k);
  cut([[-114,-33],[-108,-146],[-32,-95],[20,-97],[106,-145],[104,-29],[122,22],[82,95],[13,122],[-73,103],[-131,37]],dark,209,.66);
  cut([[-97,-113],[-55,-84],[-98,-57]],P.earth,210,.67,.22);
  cut([[91,-114],[81,-62],[46,-84]],P.earth,211,.67,.22);
  cut([[50,-43],[84,5],[113,24],[92,78],[37,109],[-17,91],[-39,39],[13,4]],fur,212,.68,.3);
  for(let i=0;i<2;i++) cut(ribbon([[-42+i*100,2],[-23+i*100,9],[-5+i*100,2]],6),i?dark:fur,213+i,.69,.1,.25);
  cut([[23,31],[49,29],[38,44]],P.hair,215,.7,.25);
  ctx.restore();
}

function home(t){
  wall(t);
  panel(54,-214,759,2240,20,P.wallDeep,170,.27);
  panel(86,-208,691,2210,10,shade(P.wall,.06),171,.3);
  panel(143,-49,577,689,14,mix(P.wall,P.cream,.31),172,.31);
  for(let i=0;i<3;i++){
    panel(169+176*i,-40,164,645,7,mix(P.leaf[3],P.cream,.53),173+i,.32);
  }
  panel(143,715,577,1150,21,mix(P.wall,P.wallLight,.5),176,.32);
  softSpot(430,340,728,P.cream,.29);
  panel(826,351,386,93,17,P.earth,177,.32);
  for(let x of [902,1044])cut(circlePath(x,393,26),P.hair,178,.35);
  cut(ribbon([[863,811],[900,393],[985,809]],21),P.coatLight,179,.36);
  panel(801,776,289,461,37,P.coatLight,180,.38);
  panel(834,918,227,196,29,P.coat,181,.39);
  const snuggle=ease(t,.84,3.52),rock=8*Math.sin(t*1.4);
  ctx.save();ctx.translate(rock,4*Math.sin(t*1.65));
  sitter(657,898,1.36,t,{turn:0,smile:.38+.62*snuggle,sad:0,tear:0,relief:.72,
     closed:ease(t,1.55,2.3)*(1-ease(t,4.4,5.51)),tilt:-.08-.187*snuggle,glow:.96+.37*snuggle});
  ctx.save();ctx.translate(291+24*snuggle,915-70*snuggle);cat(t,snuggle);ctx.restore();
  const y=1292-64*snuggle;
  cut([[269,y-74],[168,y+64],[219,y+156],[513,y+111],[525,y-2]],P.coatLight,220,.74);
  cut([[754,y-68],[500,y-41],[366,y-96],[337,y-84],[339,y-62],
    [383,y-34],[272,y-41],[251,y-28],[260,y-9],[239,y+8],[257,y+26],[266,y+43],
    [292,y+50],[327,y+72],[473,y+83],[665,y+111]],P.skin,221,.75);
  cut([[519,y-72],[771,y-49],[865,1105],[973,1094],[987,y+120],[887,y+209],[508,y+113]],P.coatLight,222,.76);
  cut([[490,y-70],[567,y-75],[563,y+139],[476,y+111]],shade(P.coatLight,.11),223,.77);
  ctx.restore();
}

export function draw(t,S){
  if(S.opt('variant','mirror')==='home')home(t);
  else mirror(t);
}


