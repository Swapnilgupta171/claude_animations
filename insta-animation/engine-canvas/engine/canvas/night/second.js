import {rig,sleeve,palm as fingers,cuff,reach} from '../arms.js';
// Commuting. One hand finds the rail, one stranger makes room.
import {ctx,plane,rnd,eio,clamp} from '../../core/lib.js';
import {P,wall,mix,shade,sheet,ribbon,closedSmooth,softSpot,circlePath} from '../../core/paper.js';
import {sitter} from '../wren.js';

let id;
const cut=(p,c,z=.45,o={})=>sheet(p,c,{z,seed:id++,...o});
const form=(pts,...args)=>cut(closedSmooth(pts),...args);
const band=(pts,w,...args)=>cut(ribbon(pts,w),...args);
const dot=(x,y,r,...args)=>cut(circlePath(x,y,r),...args);
const ease=(t,a,b)=>eio(clamp((t-a)/(b-a)));
const fine={rim:.7,shadowScale:.4};
const skin={tex:'paper',grain:.5,rim:1,shadowScale:.39};
function tile(x,y,w,h,r,...args){
  const p=new Path2D(); p.roundRect(x,y,w,h,r); cut(p,...args);return p;
}
function place(x,y,s,angle,draw){
  ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(s,s);draw();ctx.restore();
}
function city(dx,ground){
  // Uneven roofs and just a few lights left on.
  for(let i=-1;i<9;i++){
    const x=217*i-dx, y=ground-148-rnd(i*23+1)*290;
    tile(x,y,222,ground-y+100,9,mix(P.wallLight,P.leaf[3],.18+.4*rnd(i+75)),.15,fine);
    for(let k=0;k<3;k++){
      tile(x+21+k*63,y+31+Math.floor(rnd(i+3*k)*3)*69,32,45,5,
        rnd(i+k*11+.5)<.42?mix(P.cream,P.skin,.28):P.wallLight,.18,fine);
    }
  }
}
function strap(x,t){
  place(x,153,1,.064*Math.sin(1.66*t+x*.002),()=>{
    tile(-19,-19,38,187,11,P.earth,.34);
    const p=new Path2D('M-28 141 Q0 98 28 141 L85 243 Q103 282 60 283 L-60 283 Q-103 282 -85 243 Z M-56 253 L56 253 L0 154 Z');
    cut(p,P.cream,.36);
    tile(-23,94,46,62,8,P.leaf[2],.37);
    dot(0,118,7,P.leaf[0],.39,fine);
  });
}
function grip(x,y,s,f){
  // Fingers curl over the far side of a vertical rail.
  place(x,y,s,0,()=>{
    ctx.scale(f,1);
    form([[-96,68],[-89,-22],[-60,-59],[13,-60],[30,-35],[25,35],[-22,71]],P.skin,.78,skin);
    for(let i=0;i<4;i++)tile(-25,-51+27*i,79-i*4,29,14,P.skin,.8,skin);
    form([[-88,5],[-66,-46],[-22,-81],[4,-77],[1,-58],[-34,-22],[-49,11]],P.skin,.82,skin);
  });
}
function passenger(x,y,s,flip,bun,t){
  place(x+7*Math.sin(t*1.64),y,s,0,()=>{
    ctx.scale(flip,1);
    const hair=bun?mix(P.hair,P.earth,.33):P.hair;
    form([[-308,720],[-260,246],[-100,130],[112,118],[258,224],[306,890]],P.leafFront,.84);
    form([[-141,176],[-90,113],[151,103],[211,150],[153,213],[-122,241]],P.leaf[1],.85);
    if(bun)dot(-36,-177,102,hair,.86);
    form([[-188,6],[-146,-132],[0,-177],[152,-111],[175,29],[122,141],[-34,171],[-145,129]],hair,.88);
    band([[-139,-19],[-115,-87],[-44,-141],[51,-146]],u=>7-6*u,mix(hair,P.hairLight,.36),.9,fine);
  });
}
function bus(t){
  const k=ease(t,1,4.5), sway=Math.sin(t*1.64);
  wall(t);
  plane(.92,()=>{
    tile(-46,288,1181,870,70,P.leaf[0],.18);
    const pane=tile(-12,326,1108,791,53,P.leaf[3],.2);
    ctx.save();ctx.clip(pane);
    dot(175,553,65,mix(P.cream,P.skin,.13),.21);
    city(t*76,1110);
    ctx.restore();
    tile(278,290,31,858,8,P.leaf[0],.26);
    tile(-88,121,1320,43,16,P.leaf[3],.29);
    for(const x of [132,518,959])strap(x,t);
    tile(-120,1193,1370,962,108,P.leaf[0],.37);
  });
  const dx=15*sway+24*k;
  const px=824,py=952+103*k;
  sitter(467+dx,958+12*k,1.39,t,{sad:.71,tired:.88,smile:0,tilt:.042+.08*k,
    closed:ease(t,3.2,3.65)*(1-ease(t,4.7,5.3)),glow:.96-.42*ease(t,.4,2.9)+.04*ease(t,4.25,5.9)});
  // A canvas tote strap resting on her left shoulder.
  band([[117+dx,1380],[124+dx,1190],[167+dx,1101],[207+dx,1065],[253+dx,1120],[280+dx,1320],[280+dx,1640]],46,P.earth,.7);
  tile(116+dx,1488,332,610,49,mix(P.earth,P.leaf[1],.28),.71);
  tile(px-24,-120,48,2240,18,P.leaf[3],.73);
  tile(px-35,117,70,58,12,P.leaf[2],.74);
  const bar=rig([623+dx,1097],[px-54,py+62],223,218,1,142,P.coatLight,831,-1.23);
  sleeve(bar);grip(px,py,1.1,1);cuff(bar);
  plane(1.12,()=>{
    passenger(10,1453,1.16,1,true,t);
    passenger(1062,1403,1.21,-1,false,t+.38);
  });
}
function rain(t){
  wall(t,{color:mix(P.wall,P.leaf[2],.4)});
  const k=ease(t,.56,3.78),accept=ease(t,1.86,4.67);
  const pole=686-124*k;
  plane(.89,()=>{
    city(64,1289);
    tile(-120,1303,1320,740,8,P.wallDeep,.24);
    for(let i=0;i<62;i++){
      const x=rnd(i+.73)*1330-80,y=(rnd(i*13.2+.54)*2100+t*(135+rnd(i+2)*96))%2100-90;
      band([[x,y],[x-10,y+48]],3+rnd(i+9)*3,mix(P.cream,P.leaf[2],.62),.27,fine);
    }
  });
  softSpot(512,871,666,mix(P.skin,P.cream,.2),.43*accept);
  const bx=279+62*accept, fx=855-84*k;
  sitter(bx,1042,.84,t,{turn:.75,sad:.7*(1-accept),smile:accept*.8,relief:accept,
    tilt:.082-.15*accept,glow:.61+.71*accept,tear:0});
  sitter(fx,1010,.87,t,{friend:true,turn:.75,smile:.68,tilt:.13});
  // The umbrella shifts toward Wren, then she leans in.
  tile(pole-9,351,18,855,9,P.leafFront,.67);
  band([[pole,1133],[pole,1208],[pole+16,1231],[pole+45,1237],[pole+66,1216],[pole+66,1182]],
    24,mix(P.earth,P.skin,.33),.69);
  grip(pole,1106,.7,-1);
  form([[pole+50,1111],[pole+124,1175],[fx+19,1284],[fx+61,1353],[fx-27,1401],
        [pole+57,1261],[pole+12,1150]],mix(P.coatLight,P.leaf[1],.38),.82);
  place(pole,641,1,-.045-.039*k,()=>{
    tile(-14,-389,28,71,14,P.hair,.72);
    // Overlapping canopy gores, each with its own scallop.
    cut(new Path2D('M-519 12 C-483 -196 -245 -343 0 -351 C245 -343 483 -196 519 12 Q410 -63 277 12 Q126 -78 0 12 Q-135 -78 -277 12 Q-409 -63 -519 12Z'),P.leaf[0],.74);
    cut(new Path2D('M-277 12 C-253 -188 -137 -329 0 -351 C137 -329 253 -188 277 12 Q126 -78 0 12 Q-135 -78 -277 12Z'),P.wallDeep,.76);
    cut(new Path2D('M0 12 Q-135 -78 -277 12 C-253 -188 -137 -329 0 -351 Z'),P.wall,.78);
    for(let j=0;j<2;j++){
      const d=((t*.53+.49*j)%1);
      place(j?518:-518,23+146*d*d,.6+.4*(1-d),0,()=>{
        form([[0,-17],[-9,4],[-6,13],[5,13],[9,5]],P.leaf[3],.8,fine);
      });
    }
  });
  // Rain close to the lens passes along either side of the shared shelter.
  for(let i=0;i<12;i++){
    const x=(i%2?966:-25)+rnd(i+.3)*142,y=(rnd(i*2.7+1)*2200+t*288)%2200-140;
    band([[x,y],[x-23,y+94]],7,P.leaf[3],.9,fine);
  }
}
export function draw(t,S){
  id=9100;
  if(S.opt('variant','bus')==='rain')rain(t);
  else bus(t);
}




