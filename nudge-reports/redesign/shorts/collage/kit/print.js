// Shared: collage lettering (cap, slab, hero, strip) and the cut-out printer. Taken unchanged from the approved Style C sample.
const CUT={},GB={};let SRC=0;const S9='#FFF9EC';
const fontOf=(z,st)=>{ctx.font=`900 ${z}px Sign`;ctx.fontStretch=st||'normal';ctx.textBaseline='alphabetic';ctx.textAlign='left'};
const probe=document.createElement('canvas').getContext('2d');
const widthOf=(s,z,st)=>{const c=ctx;ctx=probe;fontOf(z,st);const w=ctx.measureText(s).width;ctx=c;return w};
function cap(n,s,z=96){const w=widthOf(s,z);CUT[n]={w:w+48,h:z*1.12+30,b:0,draw(){fontOf(z);ctx.lineJoin='round';ctx.lineWidth=z*.27;ctx.strokeStyle=C.ink;ctx.strokeText(s,24,z*.9+14);ctx.fillStyle=C.paper;ctx.fillText(s,24,z*.9+14)}}}
function slab(n,s,z=120,st='semi-condensed'){const w=widthOf(s,z,st);CUT[n]={w:w+100,h:z*1.12+44,b:9,draw(){R(18,18,w+64,z*1.12+8,22,C.ink,0);fontOf(z,st);ctx.fillStyle=C.yellow;ctx.fillText(s,50,z*.93+20)}}}
function hero(n,s,mw,mh,fill,st='condensed',wob=2.2){let z=mh/.74;const tr=z*.02,w0=widthOf(s,z,st)+tr*s.length;if(w0>mw)z*=mw/w0;const xs=[];let x=0;for(const c of s){xs.push(x);x+=widthOf(c,z,st)+z*.02}const e=z*.075,p=z*.09+16,H_=z*.74,dk=fill===C.red?C.redD:fill===C.yellow?C.yellowD:C.creamDD;
 CUT[n]={w:x+2*p+e,h:H_+2*p+e,b:11,draw(){const each=f=>[...s].forEach((c,i)=>{ctx.save();ctx.translate(p+xs[i]+z*.25,p+H_/2);ctx.rotate((rnd(i*3+s.length)-.5)*wob*2*Math.PI/180);ctx.translate(-z*.25,H_/2+(rnd(i+9)-.5)*wob*3);f(c);ctx.restore()});
  fontOf(z,st);ctx.lineJoin='round';ctx.strokeStyle=ctx.fillStyle=C.ink;ctx.lineWidth=z*.085;
  for(let j=8;j>=0;j--)each(c=>{ctx.translate(e*j/8,e*j/8);ctx.strokeText(c,0,0)});ctx.fillStyle=fill;each(c=>ctx.fillText(c,0,0));
  const A=ctx.canvas,B=document.createElement('canvas');B.width=A.width;B.height=A.height;const keep=ctx,m=ctx.getTransform();ctx=B.getContext('2d');ctx.setTransform(m);fontOf(z,st);ctx.fillStyle='#000';each(c=>ctx.fillText(c,0,0));ctx.globalCompositeOperation='source-in';
  const D=document.createElement('canvas');D.width=A.width;D.height=A.height;const q=ctx;ctx=D.getContext('2d');ctx.setTransform(m);dots(0,p,x+2*p,H_,13,dk,(u,v)=>v*1.15-.35);ctx=q;ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(D,0,0);ctx=keep;ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(B,0,0);ctx.restore()}}}
function strip(n,s,z,bg,fg,st='condensed'){const w=widthOf(s,z,st)+110,h=z*1.05+56;CUT[n]={w,h,b:0,draw(){const edge=(o,am,sd)=>{const q=[];const N=Math.round(w/16),M=6;for(let i=0;i<=N;i++)q.push([o+(w-2*o)*i/N,o+rnd(i+sd)*am]);for(let i=1;i<M;i++)q.push([w-o-rnd(i+sd+50)*am,o+(h-2*o)*i/M]);for(let i=N;i>=0;i--)q.push([o+(w-2*o)*i/N,h-o-rnd(i+sd+90)*am]);for(let i=M-1;i>0;i--)q.push([o+rnd(i+sd+150)*am,o+(h-2*o)*i/M]);return'M'+q.map(a=>a.join()).join('L')+'Z'};
  P(edge(2,9,s.length),'#FBF5E8',0);P(edge(10,9,s.length+7),bg,0);fontOf(z,st);ctx.fillStyle=fg;ctx.fillText(s,55,h/2+z*.36)}}}
// halftone fields are the slow part and never change, so each is drawn once and re-used
const DOT0=dots,DOTC=new Map();
dots=function(x,y,w,h,step,col,r,alpha=1){const m=ctx.getTransform(),z=Math.max(.3,Math.min(1.5,Math.ceil(Math.hypot(m.a,m.b)*10)/10)),k=[w,h,step,col,z,r].join('|');let c=DOTC.get(k);
 if(!c){if(DOTC.size>140)DOTC.clear();c=document.createElement('canvas');c.width=Math.ceil((w+4*step)*z);c.height=Math.ceil((h+4*step)*z);const keep=ctx;ctx=c.getContext('2d');ctx.scale(z,z);DOT0(2*step,2*step,w,h,step,col,r);ctx=keep;DOTC.set(k,c)}
 ctx.save();ctx.globalAlpha*=alpha;ctx.drawImage(c,x-2*step,y-2*step,c.width/z,c.height/z);ctx.restore()};
// ---- printing a cut-out: art, then the white paper edge round it
const MASK={};
function printCut(c,t,q){const w=Math.ceil(c.w*q),h=Math.ceil(c.h*q);if(!c.B){c.A=document.createElement('canvas');c.B=document.createElement('canvas');c.M=document.createElement('canvas');for(const x of[c.A,c.B,c.M]){x.width=w;x.height=h}}
 const keep=ctx,A=c.A.getContext('2d'),B=c.B.getContext('2d');SRC=t;ctx=A;A.setTransform(1,0,0,1,0,0);A.clearRect(0,0,w,h);A.setTransform(q,0,0,q,0,0);A.save();c.draw(t);A.restore();ctx=keep;A.setTransform(1,0,0,1,0,0);B.clearRect(0,0,w,h);
 if(c.panel){A.globalCompositeOperation='destination-in';A.drawImage(MASK[c.panel+'i'],0,0,w,h);A.globalCompositeOperation='source-over';const M=c.M.getContext('2d');if(!c.m){c.m=1;M.drawImage(MASK[c.panel+'o'],0,0,w,h);M.globalCompositeOperation='source-in';M.fillStyle='#FBF5E8';M.fillRect(0,0,w,h)}B.drawImage(c.M,0,0)}
 else if(c.b){const M=c.M.getContext('2d'),b=c.b*q;M.globalCompositeOperation='source-over';M.clearRect(0,0,w,h);for(let i=0;i<12;i++)M.drawImage(c.A,Math.cos(i*.5236)*b,Math.sin(i*.5236)*b);M.globalCompositeOperation='source-in';M.fillStyle='#FFFBF0';M.fillRect(0,0,w,h);B.drawImage(c.M,0,0)}
 B.drawImage(c.A,0,0)}
