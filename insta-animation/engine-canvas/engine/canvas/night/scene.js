import {chestLight} from '../chest-light.js';
// Night. A small kitchen at two and the messages still afloat in bed.
import {QA, ctx, plane, TAU, eio, clamp} from '../../core/lib.js';
import {P, wall, softSpot, mix, shade, closedSmooth, ribbon, sheet, circlePath} from '../../core/paper.js';
import {blinkAt} from '../../core/people.js';
import {innerLight, mug} from '../../core/intuition.js';

let seed;
const cut = (path, color, z=.45, o={}) => sheet(path,color,{z,seed:seed++,...o});
const form = (pts,...args) => cut(closedSmooth(pts),...args);
const band = (pts,w,...args) => cut(ribbon(pts,w),...args);
const dot = (x,y,r,...args) => cut(circlePath(x,y,r),...args);
function tile(x,y,w,h,r,...args) {
  const p=new Path2D(); p.roundRect(x,y,w,h,r); cut(p,...args);
}
function oval(x,y,w,h,...args) {
  const p=new Path2D(); p.ellipse(x,y,w,h,0,0,TAU); cut(p,...args);
}
function place(x,y,s,a,fn) {
  ctx.save(); ctx.translate(x,y); ctx.rotate(a); ctx.scale(s,s); fn(); ctx.restore();
}
const fine={rim:.5,shadowScale:.22,tex:'paper',grain:.48};
const skin={tex:'paper',grain:.5,shadowScale:.55};
const breath=t=>Math.sin(t*TAU/4.6);
const settle=t=>eio(clamp((t-1.35)/3.3));

function wren(t,bed) {
  const k=settle(t), b=breath(t)*2, turn=bed?1:-.18;
  const H=P.hair, sheen=mix(H,P.hairLight,.48);
  form([[-150,-163],[-180,0],[-228,208],[-182,402],[-31,294],[146,420],[203,282],[164,43],[140,-190],[0,-300]],H);
  form([[-80,0],[-209,78],[-254,263],[-238,735],[223,722],[239,214],[188,70],[80,0]],P.coat);
  form([[-35,-98],[42,-85],[61,55],[-54,49]],shade(P.skin,-.08),.46,skin);
  place(0,b,1,(bed?.19:-.09)+.012*breath(t)-.035*k,()=>{
    form([[-131,27],[-161,-147],[-119,-267],[-7,-310],[117,-258],[157,-122],[147,33],[69,-53],[-73,-43]],H);
    oval(7*turn,-127,119,138,P.skin,.51,skin);
    const transform = ctx.getTransform();
    const centre = transform.transformPoint({x:7*turn,y:-127});
    const rx = Math.hypot(transform.a*119, transform.c*138);
    const ry = Math.hypot(transform.b*119, transform.d*138);
    QA.faces.push([centre.x-rx,centre.y-ry,centre.x+rx,centre.y+ry]);
    for(const f of [-1,1]) {
      const x=turn*26+f*(48-3*turn*f);
      softSpot(16*turn+f*67,-82,44,P.blush,.51);
      const blink=bed?Math.max(blinkAt(t,1.7),eio(clamp((t-3.4)/.52))):blinkAt(t);
      const y=-118+2*turn*f;
      if(blink<.8) {
        oval(x,y,7.1,8.3*(1-blink),P.eye,.55,fine);
        dot(x+2,y-2.9,1.55,P.cream,.56,fine);
      } else {
        band([[x-12,y],[x,y+4],[x+12,y]],3.3,P.eye,.56,fine);
        seed++; // Reserve the open eye's highlight so other sheets keep their grain.
      }
      band([[x-15*f,y-31+k*3],[x+f*1,y-29],[x+16*f,y-24-k*2]],u=>4-u*1.7,H,.55,fine);
    }
    const m=turn*27;
    band([[m-10,-48],[m,-50+5*k],[m+10,-48]],2.6,mix(P.hair,P.blush,.34),.55,fine);
    // A broad swept fringe, with long tapered locks falling either side.
    form([[-119,112],[-161,3],[-162,-156],[-116,-259],[-38,-298],[51,-270],[72,-224],[5,-200],[-81,-155],[-110,-71]],H,.58);
    form([[49,-268],[103,-259],[145,-188],[152,-74],[140,81],[116,99],[121,-72],[108,-167],[70,-214]],H,.58);
    for(let n=0;n<2;n++) band([[-144+n*15,11],[-141+n*13,-140],[-95,-242+17*n],[-10,-272+20*n],[33,-257+19*n]],u=>.3+Math.sin(Math.PI*u)*2,sheen,.59,fine);
  });
  place(0,b,1,0,()=>{
    band([[-26,72],[-34,170],[-15,262],[-18,390]],95,P.scarf,.58);
    form([[-149,25],[-76,-3],[64,-9],[141,15],[156,65],[35,84],[-103,82]],P.scarfDark,.6);
    form([[-168,54],[-63,24],[98,30],[163,62],[154,95],[64,107],[-114,99]],P.scarf,.62);
    const r=bed?19:25;
    const state = QA.canvasStar;
    if (state) chestLight(0,126,r,t,state === 'glow' ? 1.44 : .43,state === 'tight' ? 1 : 0);
    else {
      softSpot(0,126,r*(3+3*k),'#FFDBA6',.1+.45*k);
      innerLight(0,126,r,t,.83+.35*k);
    }
  });
}

function kitchen(t) {
  wall(t,{color:mix(P.wall,P.wallLight,.32)});
  const light=mix(P.cream,'#FFDCB5',.59);
  plane(.85,()=>{
    // Quiet shelves at the edge. The hands of the clock point to two.
    dot(285,493,98,P.leaf[0],.2);
    dot(285,493,88,mix(P.leaf[3],P.wall,.22),.21);
    for(let i=0;i<12;i++) dot(285+74*Math.sin(i*TAU/12),493-74*Math.cos(i*TAU/12),i%3?2:4,P.wall,.24,fine);
    band([[285,493],[285,432]],6,P.leafFront,.25,fine);
    band([[285,493],[323,471]],9,P.leafFront,.25,fine);
    dot(285,493,7,P.leafFront,.26);
    for(let i=0;i<3;i++) {
      const x=775+i*91,y=734-[104,143,88][i];
      tile(x,y,75,734-y,16,mix(P.leaf[3],P.wall,i*.2+.18),.2);
      tile(x-2,y-8,79,22,6,P.leaf[0],.24);
    }
    tile(732,733,490,27,6,P.wallDeep,.26);
    tile(-100,1106,1300,460,12,P.wallDeep,.2);
    for(let i=0;i<5;i++) {
      const x=i*267-91;
      tile(x,1121,258,382,9,P.wall,.23);
      tile(x+88,1155,82,12,6,P.leaf[2],.26);
    }
    tile(-100,1087,1320,31,6,P.leaf[2],.26);
    // Tea kettle with a high loop handle.
    band([[167,1004],[163,934],[210,896],[263,921],[278,1003]],19,P.leaf[0],.28);
    form([[250,1023],[303,996],[345,949],[353,962],[314,1049],[255,1071]],P.leaf[2],.3);
    form([[131,1069],[151,1001],[183,968],[250,968],[282,1005],[302,1069],[241,1088],[164,1087]],P.leaf[2],.32);
    tile(166,957,99,20,10,P.wallDeep,.34);
    dot(215,950,11,P.leafFront,.35);
    for(let i=0;i<3;i++) {
      const y=1086-i*34;
      form([[775,y-53],[946,y-53],[912,y-3],[811,y-3]],i===1?P.wallLight:P.leaf[2],.34);
    }
    softSpot(546,883,485,light,.42);
    place(550,-24,1,.013*Math.sin(t*.83),()=>{
      tile(-4,-50,8,606,3,P.hair,.28);
      tile(-32,509,64,100,14,P.wallDeep,.3);
      softSpot(0,665,258,light,.6);
      dot(0,661,40,light,.31);
      form([[-151,654],[-75,548],[0,535],[75,548],[151,654],[0,665]],P.leaf[0],.34);
    });
  });
  place(530,1090,.79,0,()=>wren(t,false));
  // The near end of the table is empty. Both hands come up with the cup.
  form([[-260,2010],[-21,1448],[120,1284],[553,1250],[991,1284],[1142,1448],[1390,2010]],P.coatLight,.6);
  oval(530,1337,184,36,P.wallDeep,.62);
  const lift=16*settle(t)+breath(t)*2;
  place(530,1322-lift,1,0,()=>{
    mug(0,0,.94,t,{color:light,band:P.leaf[2],steam:false});
    for(let j=0;j<2;j++) {
      const steam=Array.from({length:8},(_,i)=>[-35+j*15-i*13+Math.sin(i+t*1.2+j)*7,-96-i*18]);
      band(steam,u=>8*(1-u),light,.65,{alpha:.54,shadowScale:.2});
    }
    for(const f of [-1,1]) {
      ctx.save();ctx.scale(f,1);
      form([[169,-134+lift],[202,-36+lift],[179,9+lift],[66,1],[51,-60],[125,-67+lift]],P.coatLight,.68);
      form([[77,-49],[43,-69],[21,-66],[32,-49],[21,-17],[44,-8],[80,-14]],P.skin,.71,skin);
      for(let j=0;j<3;j++) tile(11+j*2,-53+j*15,48-j*3,17,8,P.skin,.72,fine);
      ctx.restore();
    }
  });
  plane(1.15,()=>{
    // Viewed from the hall through two layers of a cut-out doorway.
    for(const inset of [0,42]) {
      const p=new Path2D();
      p.moveTo(-220,-200); p.lineTo(1300,-200); p.lineTo(1300,2160);
      p.lineTo(972+inset,2160);p.lineTo(972+inset,585);
      p.bezierCurveTo(972+inset,50-inset,108-inset,50-inset,108-inset,585);
      p.lineTo(108-inset,2160);p.lineTo(-220,2160);p.closePath();
      cut(p,inset?P.leafFront:P.wallDeep,.9);
    }
  });
}

// The unsent paragraphs become tiny boats on the folds of the duvet.
function boat(x,y,s,a) {
  place(x,y,s,a,()=>{
    cut(new Path2D('M-108 -22 L0 12 L108 -22 L66 28 L-67 28Z'),P.earth,.79);
    cut(new Path2D('M-52 1 L-2 -64 L53 3 L0 19Z'),P.cream,.8);
    cut(new Path2D('M-2 -64 L53 3 L0 19Z'),P.leaf[3],.81);
    cut(new Path2D('M-108 -22 L66 28 L-67 28Z'),mix(P.cream,P.leaf[3],.45),.82);
    cut(new Path2D('M108 -22 L66 28 L-66 28Z'),P.cream,.83);
  });
}
function bed(t) {
  wall(t,{color:P.wallDeep});
  place(464,537,1,-.125,()=>{
    form([[-570,-380],[-42,-431],[522,-385],[496,-17],[534,408],[-28,454],[-544,380],[-512,-22]],P.leaf[2],.26);
    form([[-504,-337],[-14,-385],[476,-335],[450,-8],[483,358],[-21,408],[-495,321],[-472,-20]],mix(P.leaf[3],P.cream,.19),.28);
  });
  place(414,749,1.78,.03,()=>wren(t,true));
  const k=settle(t),b=breath(t);
  softSpot(605,708,510,P.cream,.18*(1-k));
  form([[-220,1190],[110,1120+b*6],[612,1222+b*7],[1140,1060],[1350,2300],[-210,2300]],P.leaf[2],.66);
  form([[-220,1280],[120,1214+b*6],[612,1320+b*7],[1140,1165],[1350,2260],[-210,2260]],P.wall,.69);
  form([[-180,1640],[360,1532+b*6],[766,1585],[1260,1424],[1330,2300],[-240,2270]],P.leaf[0],.72);
  // Phone subtly lowered away from her, its glow ebbs.
  place(683+108*k,1315+222*k+b*8,1,.21+.13*k,()=>{
    softSpot(-42,-148,397,P.cream,.54-.48*k);
    form([[194,5],[231,215],[336,516],[141,565],[51,178],[50,15]],P.skin,.74,skin);
    tile(-122,-239,245,459,42,P.hair,.77);
    tile(-112,-231,225,437,37,P.coatLight,.78);
    tile(-89,-207,82,77,20,P.coat,.79);
    dot(-57,-173,20,P.eye,.8);
    dot(-28,-156,8,P.leaf[3],.8);
    form([[164,-52],[89,-83],[48,-70],[62,-43],[121,-20],[134,109],[190,139],[208,10]],P.skin,.81,skin);
    for(let i=0;i<3;i++) tile(26+12*i,-19+51*i,154-13*i,56,26,P.skin,.83,skin);
    form([[22,178],[203,139],[294,261],[418,740],[92,789],[-18,293]],P.coatLight,.84);
  });
  for(let j=0;j<3;j++) {
    const [x,y,s]=[[404,1416,1.06],[208,1230,.74],[114,1016,.49]][j];
    boat(x-k*(62-j*17),y-104*k+10*Math.sin(t+j),s,-.13+.1*Math.sin(t*1.15+j*2));
  }
}
export function draw(t,S) {
  seed=8900;
  if(S.opt('variant','wide')==='close') bed(t);
  else kitchen(t);
}
