import {reach} from './arms.js';
// Wren, from study A. Each emotion channel is independent and can change with time.
import {ctx, QA, clamp} from '../core/lib.js';
import {P, PALETTES, sheet, mix, shade, closedSmooth, circlePath, ribbon, softSpot} from '../core/paper.js';
import {blinkAt} from '../core/people.js';
import {chestLight} from './chest-light.js';

const cut = (pts, col, seed, z=.56, extra={}) =>
  sheet(Array.isArray(pts) ? closedSmooth(pts) : pts, col, {z, seed, ...extra});
const strip = (pts, width, col, seed) =>
  cut(ribbon(pts,width),col,seed,.6,{rim:0,noShadow:true,grain:.4});
const skin = {tex:'paper',grain:.48,shadowScale:.55,rim:1};
const red={scarf:'#C73E40',scarfDark:'#A52F38'};

// Local coordinates use the jaw/neck pivot from people.js. Mirroring changes the
// direction of the three-quarter pose, not the timing of the expression.
export function sitter(x, y, s, t, {turn=0, friend=false, relief=0, hand=false, tight=0, sad=friend?.13:1-relief, smile=friend?.64:relief, tired=0, closed=0, tear=0, resolve=0, tilt=0, glow=.73+.62*relief}={}) {
  const state=QA.canvasStar;
  if(!friend && state){glow=state==='dim'?.43:state==='tight'?.67:1.44;tight=state==='tight'?1:0;}
  const hair = friend ? mix(P.hair,P.earth,.53) : P.hair;
  const coat = friend ? mix(P.coatLight,P.leaf[1],.42) : P.coat;
  const sleeve = friend ? shade(coat,.1) : P.coatLight;
  const wave = Math.sin(t*1.1), breath = Math.sin(t*1.45+(friend?2:0));
  ctx.save(); ctx.translate(x,y); ctx.scale(friend?-s:s,s);
  if(!friend) {
    cut([[-130,-243],[-170,-120],[-182,33],[-226,258],[-185,432],[-10,350],
      [155,404],[186,285],[149,-61],[109,-261],[19,-328]],hair,11,.46);
  }
  ctx.save(); ctx.translate(0,3*breath+relief*5-6*sad-5*tired);
  cut([[0,-35],[-173,16],[-244,133],[-258,487],[-260,1150],[253,1150],
    [244,465],[223,127],[158,21]],coat,21,.49);
  for (const f of [-1,1]) {
    ctx.save();ctx.scale(f,1);
    cut([[195,94],[249,193],[272,479],[266,1055],[159,1048],[136,427],[139,207]],sleeve,22,.53);
    ctx.restore();
  }
  cut([[-48,-128],[42,-103],[46,15],[0,52],[-48,10]],shade(P.skin,-.08),31,.54,skin);
  if (friend) {
    for (const f of [-1,1]) {
      ctx.save();ctx.scale(f,1);
      cut([[0,42],[52,-25],[128,8],[84,85]],mix(P.earth,P.cream,.54),33,.58);
      ctx.restore();
    }
    for (let j=0;j<4;j++) cut(circlePath(0,97+64*j,6),P.earth,35+j);
  } else {
    const tail=Array.from({length:9},(_,j)=>[42+j*7+wave*j*.65,55+47*j]);
    cut(ribbon(tail,u=>118+u*24),red.scarf,41,.59);
    cut(ribbon(tail.slice(5),u=>34+u*24),red.scarfDark,42,.6);
  }
  ctx.restore();

  ctx.save();ctx.translate(turn*8,-48+breath*1.6-7*relief+8*tired);
  ctx.rotate(tilt+(friend?.125:turn?.064:-.061)+.014*wave+(turn?-.035:.073)*relief);
  ctx.translate(0,48);
  const d=turn*34;
  if(friend) cut(circlePath(-89,-307,68),hair,64,.5);
  cut([[-147,friend?-137:-81],[-152,-227],[-92,-316],[13,-342],[112,-298],[151,-202],
    ...(friend?[[118,-128],[73,-105],[-85,-110]]:[[133,-64],[83,-23],[-89,-27]])],hair,55,.51);
  for(const f of [-1,1]) cut(circlePath(f*112+d*.45,-144,21),shade(P.skin,-.05),52,.54,skin);
  const face=closedSmooth([[-115+d*.8,-181],[-82+d*.56,-263],[5,-292],[98,-251],[117+d*.6,-166],
     [98+d*.8,-95],[17+d,-48],[-50+d,-60],[-100+d*.81,-111]]);
  cut(face,P.skin,51,.55,skin);
const corners=[[-118,-292],[119,-292],[119,-48],[-118,-48]].map(([x,y])=>ctx.getTransform().transformPoint({x,y}));
    QA.faces.push([Math.min(...corners.map(p=>p.x)),Math.min(...corners.map(p=>p.y)),Math.max(...corners.map(p=>p.x)),Math.max(...corners.map(p=>p.y))]);
  // A tired gaze droops. A steady gaze lifts the chin and levels the brow.
  const blink=Math.max(closed,blinkAt(t,friend?1.52:.42));
  const center=d*1.54;
  for(const f of [-1,1]){
    const ex=center+f*(48-turn*6),ey=-172+sad*4+4*tired-3*resolve;
    ctx.save();ctx.clip(face);
    softSpot(ex+f*15,-136,47,P.blush,.49+(sad===.42?.25:0));
    ctx.restore();
    if(blink<.66) {
      ctx.save();ctx.translate(ex,ey);ctx.scale(1-f*turn*.08,(1-.18*sad-.34*tired+.045*smile)*(1-blink*1.38));
      cut(circlePath(0,0,8.1),P.eye,57,.59,{rim:.35,shadowScale:.12,grain:.22});
      cut(circlePath(2,-2.7,1.75),P.cream,58,.6,{rim:0,noShadow:true});
      ctx.restore();
    } else strip([[ex-12,ey],[ex,ey+4],[ex+12,ey]],4,P.eye,59);
    strip([[ex-16*f,ey-24-12*sad+4*resolve-2*smile+4*tired],[ex-2*f,ey-28-2*sad+5*resolve-3*smile+6*tired],[ex+17*f,ey-22+4*sad+5*tired-3*smile]],u=>5-u*2,hair,53);
  }
  const my=-106+3*tired;
  strip([[center-14,my-6*smile+2*sad],[center-7,my+smile-sad],[center,my-2*sad+smile*2],[center+8,my+.2*smile-sad],[center+15,my-6*smile+2*sad]],
    u=>2.8+1.6*Math.sin(Math.PI*u),mix(P.eye,P.blush,.35),54);
  if(tear>.01){
    const tx=center-48+6*turn, ty=-157+sad*4+tired*4+tear*14;
    ctx.save();ctx.translate(tx,ty);ctx.scale(tear,tear);
    cut([[0,-10],[5,-2],[6,4],[3,8],[-4,8],[-6,5],[-5,0]],mix(P.cream,'#FFFFFF',.54),56,.61,skin);
    ctx.restore();
  }

  // Off-centre swept fringe. The second cut at the part follows the far temple.
  const part=42+d*.83;
  cut([[part,-258],[90,-299],[144,-227],[155,-157],[140,friend?-131:-34],[117+d*.4,friend?-144:-88],[116+d*.52,-173],[97+d*.61,-223]],hair,68,.6);
  const ends=friend ? [[-151,-112],[-110,-110]] :
    [[-176,-31],[-154,114+wave*4],[-122,174+wave*3],[-94,51]];
  cut([[part+14,-269],[part-18,-323],[-45,-340],[-130,-288],[-166,-194],...ends,
    [-105+d*.65,-135],[-73+d*.75,-210],[3+d*.65,-241]],hair,61,.61,{grain:.76});
  strip([[part,-307],[-37,-316],[-113,-269],[-146,-181],[-143,friend?-120:36]],u=>5-4*u,mix(hair,P.hairLight,.67),62);
  strip([[part-10,-280],[-39,-268],[-98,-220],[-122,-122]],u=>4-3*u,mix(hair,P.hairLight,.5),63);
  ctx.restore();
  if(!friend) {
    ctx.translate(0,2.5*breath+relief*5-3*tired);
    cut([[-155,-34],[-80,-63],[45,-62],[145,-39],[153,9],[-151,24]],red.scarfDark,70,.63);
    cut([[-178,0],[-120,-38],[-20,-43],[92,-32],[172,-10],[198,34],[176,78],[92,96],[-30,94],[-150,72],[-198,34]],red.scarf,71,.64);
    cut([[-184,38],[-60,56],[80,56],[186,40],[176,78],[92,98],[-30,98],[-152,76]],red.scarfDark,72,.65);
    if(hand) {
      reach([-174,141],[-125+34*relief,321-75*relief],154,128,1,95,sleeve,811,-.64);
    }
  chestLight(46,116,24,t,glow,tight);
  }
  ctx.restore();
}



