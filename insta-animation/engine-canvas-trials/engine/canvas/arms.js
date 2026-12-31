// All points are local to the figure. One wrist feeds sleeve, cuff and hand.
import {ctx,clamp} from '../core/lib.js';
import {P,sheet,shade} from '../core/paper.js';
const pi=Math.PI;
// One human hand for every scene: compact palm, short thumb, four fingers held together.
const HAND='M0 -33 C14 -35 22 -38 31 -45 L46 -58 C56 -66 69 -62 65 -50 C63 -45 59 -41 55 -37 L62 -33 L100 -33 C111 -33 111 -16 100 -16 L106 -16 C118 -16 118 0 106 0 L103 0 C114 0 114 16 103 16 L94 16 C104 16 104 30 94 30 C60 34 30 35 0 33 Z';
export function handPath(dx=0,s=1){const p=new Path2D(),m=new DOMMatrix().translate(dx,0).scale(s,s);p.addPath(new Path2D(HAND),m);return p;}
export function hinge(S,W,a,b,side=1){
  const x=W[0]-S[0],y=W[1]-S[1],d=Math.hypot(x,y);
  if(d<.001 || d>a+b+.01 || d<Math.abs(a-b)-.01) throw Error('Gesture outside reach '+JSON.stringify({S,W,a,b,d}));
  const q=(a*a-b*b+d*d)/(2*d),h=Math.sqrt(Math.max(0,a*a-q*q))*side;
  return [S[0]+(q*x-h*y)/d,S[1]+(q*y+h*x)/d];
}
export function rig(S,W,a,b,side,width,col,seed,goal=null){
  const E=hinge(S,W,a,b,side),angle=Math.atan2(W[1]-E[1],W[0]-E[0]);
  const bend=goal===null?0:clamp(Math.atan2(Math.sin(goal-angle),Math.cos(goal-angle)),-.43,.43);
  return {S,W,E,width,col,seed,angle,rot:angle+bend,side};
}
function segment(A,B,w0,w1,c,n,z){
 const dx=B[0]-A[0],dy=B[1]-A[1],l=Math.hypot(dx,dy);
 ctx.save();ctx.translate(...A);ctx.rotate(Math.atan2(dy,dx));
 const p=new Path2D();p.moveTo(0,-w0);p.lineTo(l,-w1);p.arc(l,0,w1,-pi/2,pi/2);p.lineTo(0,w0);p.arc(0,0,w0,pi/2,3*pi/2);p.closePath();
 sheet(p,c,{seed:n,z,shadowScale:.56});ctx.restore();
}
export function sleeve(j){
 const {S,E,W,width:w,col,seed:n,angle:a}=j;
 segment(S,E,.55*w,.5*w,col,n,.65);
 segment(E,[W[0]-.33*w*Math.cos(a),W[1]-.33*w*Math.sin(a)],.505*w,.435*w,shade(col,.035),n+1,.69);
}
export function cuff(j){
 const {W,width:w,col,angle,seed}=j;
 ctx.save();ctx.translate(...W);ctx.rotate(angle);
 const p=new Path2D();p.roundRect(-.29*w,-.495*w,.385*w,.99*w,.087*w);
 sheet(p,shade(col,.14),{z:.83,seed:seed+2,shadowScale:.45});ctx.restore();
}
export function palm(j,flip=1){
 const {W,rot,width:w,seed}=j;
 ctx.save();ctx.translate(...W);ctx.rotate(rot);ctx.scale(w/108,flip*w/108);
 const skin={tex:'paper',grain:.47,z:.79,shadowScale:.4,rim:1.05,seed:seed+4};
 sheet(handPath(-27),P.skin,skin);
 ctx.restore();cuff(j);
}
export function reach(S,W,a,b,side,w,c,id,goal,flip=1){
 const j=rig(S,W,a,b,side,w,c,id,goal);sleeve(j);palm(j,flip);return j;
}
