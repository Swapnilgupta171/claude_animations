// Paint the loss of light on the same paper that takes the warm glow.
// Local coordinates for the scarf, screen coordinates for the edge falloff.
import {ctx,W,H,clamp,TAU} from '../core/lib.js';
import {P,softSpot,sheet,mix,shadowRGBA} from '../core/paper.js';
import {innerLight} from '../core/intuition.js';

let edge=null;
export function startLightFrame(){edge=null;}
export function chestLight(x,y,r,t,glow,tight=0) {
  const level=Math.max(0,glow);
  const u=clamp((.96-level)/.48);
  const lost=Math.max(tight*.86,u*u*(3-2*u));
  if(lost>0){
    const m=ctx.getTransform();
    edge={x:m.a*x+m.c*y+m.e,y:m.b*x+m.d*y+m.f,lost};
    const ink='#'+P.shadow.map(c=>Math.round(c).toString(16).padStart(2,'0')).join('');
    ctx.save();
    ctx.globalCompositeOperation='multiply';
    softSpot(x,y,r*(6.4+2.9*lost),ink,.55*lost);
    softSpot(x,y,r*(3.4+1.8*lost),ink,.74*lost);
    ctx.restore();
  }
  // At full light these are exactly the two passes used in Round 2.
  softSpot(x,y,r*145/24,'#FFDFAD',.46*clamp((level-.66)/.74));

  const heat=clamp((level-1.04)/.38);
  if(heat>0){
    softSpot(x,y,r*19,'#FFDE9B',.31*heat);
    softSpot(x,y,r*8,'#FFCB72',.36*heat);
  }
  // Six creased petals swing inward. The opening never covers the spark.
  if(tight>.001){
    ctx.save();ctx.translate(x,y);ctx.scale(r/24,r/24);
    for(let i=0;i<6;i++){
      ctx.save();ctx.rotate(i*Math.PI/3+.22*tight);
      ctx.translate(0,-(204-101*tight));ctx.scale(1.53-.53*tight,.7+.30*tight);
      const base=mix(P.coatLight,P.wallDeep,.53),lit=mix(base,P.earth,.46);
      sheet(new Path2D('M-54 14 Q-6 -11 52 14 L34 54 L-1 81 L-46 61Z'),base,{seed:551+i,z:.77,shadowScale:.52});
      sheet(new Path2D('M-54 14 L-1 81 L-46 61Z'),lit,{seed:561+i,z:.79,shadowScale:.32});
      sheet(new Path2D('M-54 14 Q0 -9 52 14 L36 30 L-2 20Z'),mix(base,P.cream,.17),{seed:571+i,z:.8,shadowScale:.32});
      ctx.restore();
    }
    ctx.restore();
  }
  innerLight(x,y,r,t,level*(1-.27*tight));
  if(lost>0){
    const g=ctx.createRadialGradient(x,y,0,x,y,r*3.5);
    g.addColorStop(0,shadowRGBA(.52*lost*(1-tight*.85)));
    g.addColorStop(.44,shadowRGBA(.46*lost*(1-tight*.85)));
    g.addColorStop(1,shadowRGBA(0));
    ctx.save();ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r*3.5,0,TAU);ctx.fill();ctx.restore();
  }
}
export function finishLightFrame(){
  if(!edge)return;
  const {x,y,lost}=edge;edge=null;
  ctx.save();ctx.setTransform(1,0,0,1,0,0);
  const g=ctx.createRadialGradient(x,y-125,0,x,y-125,H*.74);
  g.addColorStop(0,shadowRGBA(0));
  g.addColorStop(.32,shadowRGBA(.035*lost));
  g.addColorStop(.68,shadowRGBA(.34*lost));
  g.addColorStop(1,shadowRGBA(.64*lost));
  ctx.fillStyle=g;ctx.fillRect(0,0,W,H);ctx.restore();
}
