// copy of ../collage/kit/board.js + one line: o.mv(t) moves a cut-out (x,y,r,s,al)
import * as THREE from '/nudge-reports/redesign/shorts/collage/kit/three.module.js';
import {player,cl,mix,ss,out3,out5,back,rnd,load} from '/nudge-reports/redesign/shorts/collage/kit/player.js';
const KIT=REEL.kit+'tex/';
await loadReel(load);const S=build(),TOTAL=TOTAL_,CALM=!!REEL.calm;
// Calm motion (default since 2026-12-23, owner: fewer moving parts, smoother). After the GSAP presets: power3.out entrances of about .45 s with small travel, no overshoot,
// Scenes change with a clean cut on the word (never a sideways slide: the owner said it looked like a ppt). The camera slowly pushes in or pulls back, the main picture lands softly after the cut,
// and at REEL.turns (two or three story turns) the camera pushes through into the next scene.
if(CALM)S.forEach((s,i)=>{s.at=[(i%7)*2600,-(i%3)*1900];let ln=0;s.e=s.e.filter(e=>!/^(ring|under)/.test(e[0])&&!(REEL.drop||[]).includes(e[0]));
 for(const e of s.e){const o=e[4]=e[4]||{};if(CUT[e[0]]?.word){o.a=o.a=='slam'?'big':'in';o.r=(o.r||0)*.4}else{o.r=(o.r||0)*.6;if(o.t!=null&&o.t<=s.T+.45){if(i&&!/^(c_|.*src$|.*c\d$)/.test(e[0])){o.solid=!ln;o.t=s.T+.05*ln++;o.a='land'}else delete o.t}else if(o.t!=null)o.a='in'}}});
// ---------- renderer
const cv=document.getElementById('c'),R=new THREE.WebGLRenderer({canvas:cv,antialias:false,preserveDrawingBuffer:true}),QS=new URLSearchParams(location.search),K=QS.has('lite')?.5:QS.has('bare')?1:.7;R.setSize(1080*K,1920*K,false);R.outputColorSpace=THREE.LinearSRGBColorSpace;R.autoClear=true;
const D=2600,cam=new THREE.PerspectiveCamera(2*Math.atan(960/D)*180/Math.PI,1080/1920,50,9000),scene=new THREE.Scene();scene.background=new THREE.Color(.90,.87,.80);
const names=[...new Set(['bg','tw2','tb2',...S.flatMap(s=>s.e.map(e=>e[0]))])],T={},Q=K==1?1.1:K<.6?.55:.72;
for(const n of['m0','m1'])for(const k of'io')MASK[n+k]=await load(KIT+n+k+'.png');
{const m=Object.fromEntries(S.flatMap(s=>s.e.map(e=>[e[0],s.T])));for(const n in CUT)if(!(n in m))delete CUT[n];else CUT[n].t0=m[n]}
for(const n in CUT){printCut(CUT[n],CUT[n].t0+.3,Q);TEX[n]=[CUT[n].w,CUT[n].h]}
await Promise.all(names.map(async n=>{const t=new THREE.Texture(CUT[n]?CUT[n].B:await load(KIT+n+'.png'));t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;t.anisotropy=4;t.premultiplyAlpha=true;t.needsUpdate=true;T[n]=t}));
T.bg.wrapS=T.bg.wrapT=THREE.MirroredRepeatWrapping;
const VS='varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
const FS=`varying vec2 v;uniform sampler2D m;uniform vec4 uv4;uniform sampler2D pp;uniform vec4 pz;uniform float rev,al,blur,sh,ink;
vec4 s(vec2 p){p=vec2(mix(uv4.x,uv4.y,p.x),1.-mix(uv4.z,uv4.w,1.-p.y));if(p.x<uv4.x||p.x>uv4.y||p.y<0.||p.y>1.)return vec4(0);return blur>.01?textureLod(m,p,blur):texture2D(m,p);}
void main(){vec4 c;
 if(sh>.5){vec2 p=(v-.5)*1.08+.5;c=vec4(0);for(int i=0;i<8;i++){float a=float(i)*.785;c+=s(p+vec2(cos(a),sin(a))*.012)*.125;}c=vec4(0,0,0,c.a*.42);if(v.x>rev)c*=0.;}
 else if(blur>1.){c=vec4(0);float a=0.;for(int i=0;i<14;i++){c+=s(v+vec2(cos(a),sin(a))*sqrt(float(i)/14.)*.012*blur)/14.;a+=2.4;}}
 else c=s(v);
 if(ink>.5){float k=c.r/max(c.a,.001);float on=smoothstep(rev+.004,rev-.004,k)*step(.0001,rev);c=vec4(vec3(.05,.60,.93)*(.94+.06*sin(v.x*90.)),1.)*c.a*on;}
 else if(sh<.5&&rev<1.){float e=.07;if(v.x>rev)c*=0.;else if(v.x>rev-e){float q=(v.x-rev+e)/e;c.rgb=mix(vec3(.97,.94,.88),vec3(.66,.62,.56),q*q)*c.a;}}
 if(sh<.5&&pz.z>0.){float g=texture2D(pp,v*pz.xy+pz.w).g/.79;c.rgb*=mix(1.,g*g,pz.z);}
 gl_FragColor=c*al;}`;
const G=new THREE.PlaneGeometry(1,1),mat=(t,o={})=>new THREE.ShaderMaterial({vertexShader:VS,fragmentShader:FS,transparent:true,depthTest:false,depthWrite:false,premultipliedAlpha:true,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,uniforms:{m:{value:t},uv4:{value:new THREE.Vector4(0,1,0,1)},rev:{value:1},al:{value:1},blur:{value:0},sh:{value:0},ink:{value:0},pp:{value:T.bg},pz:{value:new THREE.Vector4()},...o}});
{const w=42000,h=14000,g=new THREE.PlaneGeometry(w,h),a=g.attributes.uv;for(let i=0;i<a.count;i++)a.setXY(i,a.getX(i)*w/1500,a.getY(i)*h/2665);const b=new THREE.Mesh(g,new THREE.MeshBasicMaterial({map:T.bg,color:new THREE.Color(1.13,1.12,1.13),depthTest:false,depthWrite:false}));b.position.set(8500,-1100,-140);b.renderOrder=-1;scene.add(b)}
let ord=0;const E=[];
S.forEach((s,i)=>{const end=S[i+1]?S[i+1].T:TOTAL;s.end=end;const g=new THREE.Group();g.position.set(s.at[0],s.at[1],0);scene.add(g);s.g=g;
 // loose out-of-focus scraps close to the lens
 if(!CALM)s.e.push([i%2?'tb2':'tw2',i%2?-800:810,i%2?-900:640,620,{r:40+i*17,z:620,soft:3.2}],[i%2?'tw2':'tb2',i%2?800:-810,i%2?900:-700,560,{r:-30+i*23,z:560,soft:2.8}]);
 for(let[n,x,y,w,o]of s.e){if(!TEX[n])throw Error('no picture '+n);if(!w)w=TEX[n][0];const q=o.uv||[0,1],uv=new THREE.Vector4(q[0],q[1],q[2]??0,q[3]??1),A=TEX[n],hh=(o.h||w/(q[1]-q[0])*A[1]/A[0])*(uv.w-uv.z),yy=y-(o.uv&&q[2]!=null?(uv.z+uv.w-1)/2*(hh/(uv.w-uv.z)):0);
  const m=new THREE.Mesh(G,mat(T[n])),ink=/^(ring|under)/.test(n);m.material.uniforms.uv4.value=uv;m.material.uniforms.ink.value=ink?1:0;m.material.uniforms.blur.value=o.soft||0;let sd=null;
  if(!ink&&n!='grid'&&!o.soft){sd=new THREE.Mesh(G,mat(T[n]));sd.material.uniforms.uv4.value=uv;sd.material.uniforms.sh.value=1;sd.material.uniforms.blur.value=4;sd.renderOrder=ord++;g.add(sd)}
  m.material.uniforms.pz.value.set(w/1100,hh/1955,CUT[n]?.55:0,rnd(ord));m.renderOrder=ord++;g.add(m);E.push({m,sd,n,x,y:yy,w,h:hh,o,s,z:o.z||0,sc:1-(o.z||0)/D})}});
// ---------- camera
const pose=(i,t)=>{const s=S[i],k=cl((t-s.T)/(s.end-s.T),-.2,1.2),[a,b]=s.cam,q=1-Math.pow(1-cl(k),1.8);return[s.at[0]+mix(a[0],b[0],q),s.at[1]+mix(a[1],b[1],q),mix(a[2],b[2],q),mix(a[3],b[3],q)]};
const hits=E.filter(e=>e.o.a=='slam'&&e.w>500).map(e=>e.o.t);
const turn=j=>j>0&&j<S.length&&(REEL.turns||[]).some(q=>Math.abs(S[j].T-q)<.3);
// [zoom from, zoom to, y from, y to]: in, out, tilt up, in from below; no sideways moves
const MOVES=[[.98,1.035,0,0],[1.035,.98,10,0],[1.01,1.025,-30,24],[.98,1.035,20,-10],[1.035,.985,-16,8]];
function calmView(t){let i=S.length-1;while(i&&S[i].T>t)i--;const s=S[i],l=t-s.T,k=cl(l/(s.end-s.T)),[z0,z1,y0,y1]=MOVES[i%5],q=mix(k,k*k*(3-2*k),.5);let z=mix(z0,z1,q),y=mix(y0,y1,q);
 if(i)z*=turn(i)?1-.16*(1-out5(l/.7)):1+.035*(1-out3(l/.6));
 if(turn(i+1)){const u=cl(1-(s.end-t)/.34);z*=1+.42*u*u*u}
 return[s.at[0],s.at[1]+y,z,0]}
function view(t){if(CALM)return calmView(t);let i=S.length-1;while(i&&S[i].T>t)i--;let p=pose(i,t);const TR=.2;
 for(const j of[i,i+1])if(S[j]&&j>0&&Math.abs(t-S[j].T)<TR){let k=(t-S[j].T+TR)/(2*TR);k=k<.5?8*k**4:1-Math.pow(-2*k+2,4)/2;const a=pose(j-1,t),b=pose(j,t);p=a.map((v,q)=>mix(v,b[q],k));p[2]-=.16*Math.sin(Math.PI*k)}
 let hit=0;for(const h of hits)if(t>=h+.10&&t<h+.6)hit+=Math.exp(-(t-h-.10)*11);p[2]*=1+.032*Math.min(1,hit);p[0]+=Math.sin(t*61)*5*Math.min(1,hit)+Math.sin(t*.9)*6;p[1]+=Math.cos(t*53)*5*Math.min(1,hit)+Math.cos(t*.7)*6;return p}
// ---------- post: whip blur, lens-edge blur, window-blind light, grain
const RT=new THREE.WebGLRenderTarget(1080*K,1920*K,{samples:2,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter}),ps=new THREE.Scene(),pc=new THREE.OrthographicCamera(-1,1,1,-1,0,1);
const PM=new THREE.ShaderMaterial({depthTest:false,uniforms:{m:{value:RT.texture},vel:{value:new THREE.Vector2()},t:{value:0},cp:{value:new THREE.Vector2()}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`varying vec2 v;uniform sampler2D m;uniform vec2 vel,cp;uniform float t;
uint pcg(uint v){uint s=v*747796405u+2891336453u;uint w=((s>>((s>>28u)+4u))^s)*277803737u;return (w>>22u)^w;}
float h(vec2 p){ivec2 q=ivec2(floor(p*64.));return float(pcg(uint(q.x)+pcg(uint(q.y))))/4294967295.;}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
void main(){vec2 d=v-.5;float e=smoothstep(.36,.72,length(d*vec2(.95,.98)));vec3 c=vec3(0);float j=h(v*900.);
 for(int i=0;i<14;i++){float f=(float(i)+j)/14.;float a=float(i)*2.4;vec2 o=vel*(f-.5)+vec2(cos(a),sin(a)*.5625)*sqrt(f)*e*.0045;c+=textureLod(m,v+o,e*.7).rgb/14.;}
 float ca=.0011*e;c.r=mix(c.r,textureLod(m,v+d*ca*4.,e*.7).r,.5*step(length(vel),.01));
 // blinds
 vec2 p=vec2(v.x*.5625,v.y);p+=cp*.00004;float s=p.y*.92+p.x*.52+.008*sin(t*.8);float w=n(vec2(s*3.+4.,p.x*1.5))*.5;float b=smoothstep(.22,.62,.5+.5*sin(s*27.+w*2.+t*.10));b=mix(b,1.,smoothstep(.75,.2,n(p*2.2+3.)) *.35);
 c*=mix(vec3(.80,.79,.80),vec3(1.05,1.04,1.01),b);
 float Y=dot(c,vec3(.3,.59,.11));c+=(h(floor(v*vec2(1080.,1920.)*.62)+floor(t*24.)*13.)-.5)*${CALM?'.022':'.05'};
${CALM?'':' vec2 g=floor(v*vec2(120.,213.)+floor(t*12.)*vec2(7.,3.));c+=step(.9994,h(g))*.14;'}
 c*=1.-smoothstep(.42,.86,length(d*vec2(.95,1.)))*.28;c=mix(c,c*c*(3.-2.*c),.18);gl_FragColor=vec4(c,1.);}`});
ps.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),PM));
// live cut-outs are re-printed 12 times a second (animation 'on twos'), a few per screen refresh so playback stays smooth
const LIVE=[];{const seen=new Set();for(const e of E)if(CUT[e.n]?.live&&!seen.has(e.n)){seen.add(e.n);LIVE.push({n:e.n,c:CUT[e.n],es:E.filter(q=>q.n==e.n),k:-1,ph:LIVE.length%5/5})}}
let lastT=-9;function reprint(t){const jump=Math.abs(t-lastT)>.2;lastT=t;for(const l of LIVE){if(!l.es.some(e=>e.s.g.visible&&(e.o.t==null||t>e.o.t-.1)&&!(e.o.end<t)))continue;const F=CALM?(QS.has('bare')?30:20):12,ph=CALM?0:l.ph,k=Math.floor(t*F+ph+.001);if(k==l.k&&!jump)continue;l.k=k;printCut(l.c,Math.max(0,(k-ph)/F+(CALM?0:.04)),Q);T[l.n].needsUpdate=true}}
function draw(t){
 S.forEach((s,i)=>s.g.visible=CALM?t>=s.T-1e-6&&t<s.end-1e-6||i==S.length-1&&t>=s.T:t>s.T-.3&&t<s.end+.3);if(CALM&&!QS.has('bare'))window.__prep?.(t,18);reprint(t);
 for(const e of E){if(!e.s.g.visible)continue;const o=e.o,u=e.m.material.uniforms;let x=e.x,y=e.y,r=(o.r||0),k=1,al=1,rev=1,lift=1;const l=t-(o.t??-9),d=o.d||.26;
  if(o.t!=null){if(l<(CALM?-.06:0)||t>o.end+(CALM?0:.12)){e.m.visible=false;if(e.sd)e.sd.visible=false;continue}
   if(CALM&&o.a=='land'){const q=out3((l+.02)/.6);k=mix(.93,1,q);y-=(1-q)*34;al=o.solid?1:ss(0,1,(l+.05)/.1)}
   else if(CALM){const q=out3((l+.06)/.45);al=ss(0,1,(l+.06)/.22);y-=(1-q)*28;if(o.a=='big')k=mix(.95,1,q)}
   else if(o.a=='slam'){const q=cl(l/.12);k=mix(1.75,1,q*q);if(l>.12)k=1+.045*Math.exp(-(l-.12)*16)*Math.cos((l-.12)*50);r+=(1-q)*9;al=cl(l/.05);lift=1+3*(1-q)}
   else if(o.a=='slide'||o.a=='rise'){const q=o.a=='rise'?back(l/d):out5(l/d);x+=(o.fx||0)*(1-q);y+=(o.fy||0)*(1-q);r+=(1-q)*6}
   else if(o.a=='wipe')rev=l/d*1.18;else if(o.a=='draw')rev=ss(0,1,l/d)*1.01;else if(o.a=='pop'){k=back(l/.3);r+=(1-out3(l/.4))*90}else al=cl(l/.15)}
  if(CALM&&o.end!=null)al*=1-ss(o.end-.16,o.end,t);else if(t>o.end){const q=(t-o.end)/.12;al*=1-q;x-=q*q*260;r-=q*9}
  if(o.fall&&t>o.fall){const f=t-o.fall;y-=Math.min(620,900*f*f)*ss(0,.5,f);y=e.y-Math.min(46,300*f*f);r-=Math.min(9,60*f)}
  if(o.snip&&t>o.snip-.35&&t<o.snip+.5)x-=70*Math.exp(-Math.pow((t-o.snip)*9,2));if(o.snip)x+=ss(.7,1.2,t-o.snip)*900;
  if(!o.soft&&!CALM)r+=.35*Math.sin(t*.7+e.x);
  if(o.mv){const m=o.mv(t)||{};x+=m.x||0;y+=m.y||0;r+=m.r||0;if(m.s!=null)k*=m.s;if(m.al!=null)al*=m.al}
  e.m.visible=true;u.rev.value=rev;u.al.value=al;const sc=e.sc*k;e.m.position.set(x*e.sc,y*e.sc,e.z);e.m.scale.set(e.w*sc,e.h*sc,1);e.m.rotation.z=r*Math.PI/180;
  if(e.sd){e.sd.visible=true;const v=e.sd.material.uniforms;v.rev.value=rev;v.al.value=al/lift;const f=(10+e.z*.09)*lift;e.sd.position.set((x+f)*e.sc,(y-f*1.3)*e.sc,e.z);e.sd.scale.set(e.w*sc*1.08,e.h*sc*1.08,1);e.sd.rotation.z=e.m.rotation.z}}
 const p=view(t),a=view(t-1/90),b=view(t+1/90),z=D/(p[2]*.915);cam.position.set(p[0]+Math.sin(p[3]*.05)*0,p[1],z);cam.rotation.set(0,0,p[3]*Math.PI/180);
 let vx=(b[0]-a[0])*.75/1080,vy=(b[1]-a[1])*.75/1920;const L=Math.hypot(vx,vy);if(CALM||L<.004)vx=vy=0;PM.uniforms.vel.value.set(cl(vx,-.16,.16),cl(vy,-.16,.16));PM.uniforms.t.value=t;PM.uniforms.cp.value.set(p[0],p[1]);
 R.setRenderTarget(RT);R.render(scene,cam);R.setRenderTarget(null);R.render(ps,pc)}
Object.values(T).forEach(t=>R.initTexture(t));S.forEach(s=>{draw(s.T+.12);draw((s.T+s.end)/2);draw(s.end-.32)});   // upload everything before playback
window.__draw=t=>{draw(t);R.getContext().finish()};window.STN=S.map(s=>[s.T,s.end]);
player({total:TOTAL,draw,audio:REEL.mix});
