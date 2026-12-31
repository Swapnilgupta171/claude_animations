import * as THREE from '../../vendor/three.module.js';
import {player,cl,mix,ss,out3,out5,back,rnd,load} from '../../vendor/player.js';
await loadComic(load);
const W=(w,n=0)=>{const a=WORDS.filter(x=>x[0].toLowerCase().replace(/[^a-z']/g,'')===w);if(!a[n])throw Error('word '+w);return a[n][1]-.04};
// ---------- the board: [name, x, y, width (0 = natural size), {r rotation, t start, a animation, d duration, h height, z depth, uv crop, end}]
const S=[
{T:0,at:[0,0],cam:[[0,-20,1.10,-3],[0,10,1.0,0]],e:[
 ['s_night',0,240,1280,{h:1240,r:-3}],['tile1',-440,250,0,{r:-9}],['tile2',445,150,0,{r:8}],['kid',0,70,0,{a:'slide',fy:-240,t:-.12,d:.6,z:40}],['s_duvet',0,-530,1300,{r:2,h:700,z:55}],['cat',255,-235,0,{z:70}],
 ['younever',-180,815,0,{t:W('you'),a:'wipe'}],['searched',60,672,0,{r:-3,t:W('searched'),a:'slam',z:80}],['search',0,480,880,{r:2,t:.55,a:'slide',fx:900,d:.35,z:85}],['for',-395,-330,0,{t:W('for'),a:'slam',z:80}],['isp',-5,-500,0,{r:-3,t:W('ishowspeed'),a:'slam',z:110}],['c_photo',-190,-830,560,{z:60}]]},
{T:2.55,at:[1550,160],cam:[[0,40,1.0,2],[0,-20,1.08,-1.5]],e:[
 ['s_burst',0,20,1300,{h:1420,r:4}],['tile0',-430,470,0,{r:-10}],['tile4',440,440,0,{r:9}],['tile3',-455,40,0,{r:7}],['tile1',455,30,0,{r:-8}],['speed_cut',10,90,760,{t:2.62,a:'slam',z:60,r:-2}],
 ['sowhy',-110,820,0,{t:W('so'),a:'wipe'}],['knowhis',40,682,0,{r:2,t:W('know'),a:'slam',z:90}],['nfeed',-330,-470,0,{t:2.72,a:'slide',fy:-600,d:.4,z:110}],['face',140,-500,0,{r:-4,t:W('face'),a:'slam',z:130}],['ring',10,110,900,{h:1040,t:3.62,a:'draw',d:.5,z:100}],['c_photo',-190,-810,560,{t:2.7}]]},
{T:4.45,at:[1750,-2150],cam:[[-20,50,1.05,-2],[10,-30,1.0,1]],e:[
 ['s_red',30,-330,1300,{r:6,h:900}],['p3',0,130,980,{r:-2,t:4.4,a:'slide',fy:-300,d:.45,z:30}],
 ['hissh',-190,825,0,{t:W('his',1),a:'wipe'}],['stream',20,690,0,{r:-2,t:W('stream'),a:'wipe',z:80}],['timer',190,555,0,{r:3,t:4.75,a:'pop',z:90}],['more',-250,-270,0,{r:-3,t:W('more'),a:'wipe',z:60}],['n5',-130,-455,0,{r:-3,t:W('five'),a:'slam',z:110}],['hours',250,-685,0,{r:4,t:W('hours'),a:'slam',z:140}],['c_len',-190,-800,560,{t:5.6}],['c_photo',-190,-855,560,{}]]},
{T:7.62,at:[3350,-2350],cam:[[0,40,1.0,1.5],[0,-30,1.06,-1]],e:[
 ['s_burst2',30,-60,1300,{r:-5,h:1500}],['p4',0,90,1060,{r:1.5,t:7.55,a:'slide',fy:-200,d:.45,z:30}],
 ['didnt',-190,820,0,{t:W('you',2),a:'wipe'}],['sit',-70,640,0,{r:-4,t:W('sit'),a:'slam',z:100}],['through',60,-345,0,{r:3,t:W('through'),a:'wipe',z:90}],['ticket',240,-505,500,{r:-4,t:8.95,a:'pop',z:80}],['didnt2',-290,-520,0,{t:W('you',3),a:'wipe',z:100}],['haveto',20,-700,0,{r:-3,t:W('have'),a:'slam',z:120}]]},
{T:10.72,at:[3500,-250],cam:[[0,30,1.12,-2.5],[0,0,1.0,0]],e:[
 ['s_ink',0,-20,1330,{h:1560,r:2}],['strip6',-420,420,1000,{r:78}],['strip6',455,300,1000,{r:-82}],['sun',0,60,1000,{t:10.68,a:'pop',z:20}],['nwho',10,20,860,{t:10.72,a:'slide',fy:-500,d:.4,z:60}],
 ['somebody',0,770,0,{r:-2,t:W('somebody'),a:'wipe',z:80}],['else',-120,-610,0,{r:-4,t:W('else'),a:'slam',z:120}],['did',370,-660,0,{r:4,t:W('did'),a:'slam',z:130}],['c_photo',-190,-845,560,{z:60}]]},
{T:12.48,at:[5250,-150],cam:[[-30,90,1.05,2],[10,-40,1.0,-1]],e:[
 ['s_skyb',0,120,1320,{r:-3,h:1300}],['tr2',60,-330,1400,{r:-9,h:420}],['clipper',0,215,0,{z:20}],
 ['strip3',-262,-60,0,{r:-3,a:'slide',fx:-900,t:12.42,d:.4,z:60}],['strip2',250,-33,0,{r:-3,a:'slide',fx:-900,t:12.42,d:.4,z:60,fall:W('cut')+.38}],['scis',265,-75,340,{a:'slide',fx:700,t:12.5,d:.42,z:110,r:78,snip:W('cut')+.38}],
 ['they',-400,830,0,{t:W('they'),a:'wipe'}],['cutout',90,780,0,{r:3,t:W('cut')+.12,a:'slam',z:100}],['afew',-30,640,0,{r:-2,t:W('few'),a:'wipe',z:80}],['wave',0,-500,940,{r:2,t:13.7,a:'slide',fy:-500,d:.35,z:70}],
 ['the',-440,-300,0,{t:W('the'),a:'wipe',z:130}],['loudest',70,-300,0,{r:-2,t:W('loudest'),a:'slam',z:120}],['posted',0,-745,0,{r:-3,t:W('and',1),a:'wipe',z:130}],['c_photo',-190,-860,560,{z:60}]]},
{T:15.88,at:[5350,-2300],cam:[[0,20,1.0,-1],[0,-20,1.07,1.5]],e:[
 ['s_burst',0,-60,1320,{r:-4,h:1420}],['hold0',-255,-120,600,{r:5,a:'slide',fy:-900,t:15.9,d:.4,z:40}],['hold1',265,-80,600,{r:-5,a:'slide',fy:-900,t:W('account'),d:.4,z:70}],['hold2',0,-260,640,{r:1,a:'slide',fy:-900,t:W('then',1),d:.4,z:130}],
 ['then',-350,825,0,{t:W('then'),a:'wipe'}],['another',0,690,0,{r:-3,t:W('another'),a:'slam',z:90}],['account',0,540,0,{r:1,t:W('account'),a:'wipe',z:120}],['another2',0,-600,0,{r:3,t:W('another',1),a:'slam',z:170}],['c_photo',-190,-810,560,{t:16.2,z:150}]]},
{T:18.55,at:[7050,-2200],cam:[[0,140,1.12,2],[0,-20,1.0,-.5]],e:[
 ['s_sky',0,-30,1320,{h:1480,r:3}],['tr0',0,-560,1400,{r:-5,h:520}],['worker',90,-40,640,{a:'slide',fx:700,t:18.5,d:.45,z:30}],
 ['theyre',-120,825,0,{t:W("they're"),a:'wipe'}],['clippers',0,640,0,{r:-2,t:W('clippers'),a:'slam',z:110}],['njob',-355,-150,380,{t:18.75,a:'slide',fy:-700,d:.4,z:90}],['andthis',-60,-385,0,{r:-1,t:W('and',2),a:'wipe',z:100}],['paid',-10,-625,0,{r:-4,t:W('paid'),a:'slam',z:130}],['card',325,-60,440,{r:8,t:20.6,a:'slam',z:120}],['ring2',-10,-632,1130,{h:400,t:20.85,a:'draw',d:.55,z:140}],['c_digi',-230,-810,480,{t:20}]]},
{T:21.53,at:[7150,-100],cam:[[0,-30,1.0,-2],[0,30,1.12,1]],e:[
 ['s_red',0,-100,1330,{r:-4,h:1500}],['p9',0,-10,1010,{r:1.5,t:21.48,a:'slide',fy:-600,d:.4,z:40}],
 ['so',-385,800,0,{t:W('so',1),a:'slam',z:90}],['why',60,660,0,{r:-3,t:W('why',1),a:'slam',z:120}],['doesit',0,-640,0,{r:3,t:W('does'),a:'wipe',z:130}]]},
{T:23.33,at:[8850,0],cam:[[0,0,1.07,1.5],[0,-20,1.0,-1]],e:[
 ['s_burst2',0,-60,1320,{r:4,h:1450}],['p10',0,120,1060,{r:-1.5,t:23.3,a:'slide',fy:-500,d:.4,z:30}],['shh',-370,-250,270,{r:-9,t:23.75,a:'pop',z:80}],
 ['because',-150,825,0,{t:W('because'),a:'wipe'}],['never',10,680,0,{r:-2,t:W('never',1),a:'wipe',z:80}],['campaign',0,-500,0,{r:-2,t:W('campaign'),a:'slam',z:90}],['tw2',30,-540,1350,{r:-4,t:25.12,a:'slide',fx:1300,d:.28,z:120,h:360}]]},
{T:25.67,at:[8950,-2200],cam:[[0,50,1.04,-1],[0,-20,1.0,1]],e:[
 ['s_ging',0,0,1330,{r:-2,h:1620}],['plate',0,-95,400,{z:10}],
 ...[[-335,330,-7],[0,365,2],[335,325,7],[-340,-130,-9],[340,-135,9]].map((c,j)=>['acc'+j,c[0],c[1],0,{r:c[2],t:25.93+j*.36,a:'slam',z:40+j*8}]),
 ['yousee',-290,830,0,{t:W('you',5),a:'wipe'}],['oneface',20,690,0,{r:-2,t:W('one'),a:'slam',z:100}],['on',-330,-420,0,{t:W('on'),a:'wipe',z:100}],['five',-60,-405,0,{r:-3,t:W('five',1),a:'slam',z:130}],['clock',360,-400,240,{r:6,t:26.2,a:'pop',z:90}],['accounts',0,-552,0,{r:1.5,t:W('different'),a:'wipe',z:120}],['lunch',0,-722,0,{r:-2,t:W('before'),a:'slam',z:140}],['c_photo',-190,-865,560,{t:26}]]},
{T:28.93,at:[10650,-2100],cam:[[0,40,1.0,1.5],[0,-10,1.08,-1.5]],e:[
 ['s_burst',0,20,1320,{r:3,h:1480}],['tr1',0,-440,1400,{r:-5,h:460}],['jack',170,-10,680,{t:28.9,a:'slide',fy:-500,d:.45,z:50}],['seeker',150,300,0,{t:29.0,a:'slide',fy:-500,d:.4,z:40,end:30.72}],['nsneak',-320,-160,0,{t:29.05,a:'slide',fx:-600,d:.4,z:80,end:30.42}],['ncour',-300,-90,0,{t:30.42,a:'pop',z:80}],
 ['didnt',-190,825,0,{t:W('you',6),a:'wipe'}],['findhim',0,680,0,{r:-2,t:W('find'),a:'slam',z:90}],['yougot',-290,480,0,{t:W('you',7),a:'wipe',z:100}],['delivered',0,-610,0,{r:-4,t:W('delivered'),a:'slam',z:150}],['under',0,-775,900,{h:110,t:31.5,a:'draw',d:.45,z:155}],['c_photo',-190,-865,560,{t:30.9}]]},
{T:32.85,at:[10750,-80],cam:[[0,0,1.10,-2],[0,0,1.0,0]],e:[
 ['s_night',0,120,1300,{r:-3,h:1300}],['sun',0,220,860,{t:32.9,a:'pop'}],['clock',-420,560,260,{r:-9,t:33.2,a:'pop'}],['shh',430,520,250,{r:8,t:33.3,a:'pop'}],['cat',330,-190,420,{t:33.4,a:'pop',z:90}],['nend',0,190,640,{t:33.02,a:'slide',fy:-400,d:.4,z:60}],['nudge',0,-420,0,{r:-2,t:33.16,a:'slam',z:110}],['under',0,-560,900,{h:110,t:33.6,a:'draw',d:.6,z:120}]]}];
// ---------- renderer
const cv=document.getElementById('c'),R=new THREE.WebGLRenderer({canvas:cv,antialias:false,preserveDrawingBuffer:true}),QS=new URLSearchParams(location.search),K=QS.has('lite')?.5:QS.has('bare')?1:.7;R.setSize(1080*K,1920*K,false);R.outputColorSpace=THREE.LinearSRGBColorSpace;R.autoClear=true;
const D=2600,cam=new THREE.PerspectiveCamera(2*Math.atan(960/D)*180/Math.PI,1080/1920,50,9000),scene=new THREE.Scene();scene.background=new THREE.Color(.90,.87,.80);
const names=[...new Set(['bg','tw2','tb2','speed_cut',...S.flatMap(s=>s.e.map(e=>e[0]))])],T={},Q=K==1?1.1:K<.6?.55:.72;TEX.speed_cut=[PHI.speed.width,PHI.speed.height];
for(const n of['m0','m1'])for(const k of'io')MASK[n+k]=await load(`tex/${n+k}.png`);
for(const n in CUT){printCut(CUT[n],0,Q);TEX[n]=[CUT[n].w,CUT[n].h]}
await Promise.all(names.map(async n=>{const t=new THREE.Texture(CUT[n]?CUT[n].B:await load(`tex/${n}.png`));t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;t.anisotropy=4;t.premultiplyAlpha=true;t.needsUpdate=true;T[n]=t}));
T.bg.wrapS=T.bg.wrapT=THREE.MirroredRepeatWrapping;
const VS='varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
const FS=`varying vec2 v;uniform sampler2D m;uniform vec4 uv4;uniform sampler2D pp;uniform vec4 pz;uniform float rev,al,blur,sh,ink;
vec4 s(vec2 p){p=vec2(mix(uv4.x,uv4.y,p.x),1.-mix(uv4.z,uv4.w,1.-p.y));if(p.x<uv4.x||p.x>uv4.y||p.y<0.||p.y>1.)return vec4(0);return blur>.01?textureLod(m,p,blur):texture2D(m,p);}
void main(){vec4 c;
 if(sh>.5){vec2 p=(v-.5)*1.08+.5;c=vec4(0);for(int i=0;i<8;i++){float a=float(i)*.785;c+=s(p+vec2(cos(a),sin(a))*.012)*.125;}c=vec4(0,0,0,c.a*.42);if(v.x>rev)c*=0.;}
 else if(blur>1.){c=vec4(0);float a=0.;for(int i=0;i<14;i++){c+=s(v+vec2(cos(a),sin(a))*sqrt(float(i)/14.)*.012*blur)/14.;a+=2.4;}}
 else c=s(v);
 if(ink>.5){float k=c.r/max(c.a,.001);float on=smoothstep(rev+.004,rev-.004,k)*step(.0001,rev);c=vec4(vec3(.05,.60,.93)*(.94+.06*sin(v.x*90.)),1.)*c.a*on;}
 else if(sh<.5&&rev<1.){float e=.16;if(v.x>rev)c*=0.;else if(v.x>rev-e){c.rgb=mix(c.rgb,vec3(.17,.165,.16)*c.a,1.);}}
 if(sh<.5&&pz.z>0.){float g=texture2D(pp,v*pz.xy+pz.w).g/.79;c.rgb*=mix(1.,g*g,pz.z);}
 gl_FragColor=c*al;}`;
const G=new THREE.PlaneGeometry(1,1),mat=(t,o={})=>new THREE.ShaderMaterial({vertexShader:VS,fragmentShader:FS,transparent:true,depthTest:false,depthWrite:false,premultipliedAlpha:true,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,uniforms:{m:{value:t},uv4:{value:new THREE.Vector4(0,1,0,1)},rev:{value:1},al:{value:1},blur:{value:0},sh:{value:0},ink:{value:0},pp:{value:T.bg},pz:{value:new THREE.Vector4()},...o}});
{const w=24000,h=12000,g=new THREE.PlaneGeometry(w,h),a=g.attributes.uv;for(let i=0;i<a.count;i++)a.setXY(i,a.getX(i)*w/1500,a.getY(i)*h/2665);const b=new THREE.Mesh(g,new THREE.MeshBasicMaterial({map:T.bg,color:new THREE.Color(1.13,1.12,1.13),depthTest:false,depthWrite:false}));b.position.set(5400,-1100,-140);b.renderOrder=-1;scene.add(b)}
let ord=0;const E=[];
S.forEach((s,i)=>{const end=S[i+1]?S[i+1].T:TOTAL;s.end=end;const g=new THREE.Group();g.position.set(s.at[0],s.at[1],0);scene.add(g);s.g=g;
 // loose out-of-focus scraps close to the lens
 s.e.push([i%2?'tb2':'tw2',i%2?-800:810,i%2?-900:640,620,{r:40+i*17,z:620,soft:3.2}],[i%2?'tw2':'tb2',i%2?800:-810,i%2?900:-700,560,{r:-30+i*23,z:560,soft:2.8}]);
 for(let[n,x,y,w,o]of s.e){if(!TEX[n])throw Error('no picture '+n);if(!w)w=TEX[n][0];const q=o.uv||[0,1],uv=new THREE.Vector4(q[0],q[1],q[2]??0,q[3]??1),A=TEX[n],hh=(o.h||w/(q[1]-q[0])*A[1]/A[0])*(uv.w-uv.z),yy=y-(o.uv&&q[2]!=null?(uv.z+uv.w-1)/2*(hh/(uv.w-uv.z)):0);
  const m=new THREE.Mesh(G,mat(T[n])),ink=/^(ring|under)/.test(n);m.material.uniforms.uv4.value=uv;m.material.uniforms.ink.value=ink?1:0;m.material.uniforms.blur.value=o.soft||0;let sd=null;
  if(!ink&&n!='grid'&&!o.soft){sd=new THREE.Mesh(G,mat(T[n]));sd.material.uniforms.uv4.value=uv;sd.material.uniforms.sh.value=1;sd.material.uniforms.blur.value=4;sd.renderOrder=ord++;g.add(sd)}
  m.material.uniforms.pz.value.set(w/1100,hh/1955,CUT[n]||n=='speed_cut'?.55:0,rnd(ord));m.renderOrder=ord++;g.add(m);E.push({m,sd,n,x,y:yy,w,h:hh,o,s,z:o.z||0,sc:1-(o.z||0)/D})}});
// ---------- camera
const pose=(i,t)=>{const s=S[i],k=cl((t-s.T)/(s.end-s.T),-.2,1.2),[a,b]=s.cam,q=1-Math.pow(1-cl(k),1.8);return[s.at[0]+mix(a[0],b[0],q),s.at[1]+mix(a[1],b[1],q),mix(a[2],b[2],q),mix(a[3],b[3],q)]};
const hits=E.filter(e=>e.o.a=='slam'&&e.w>500).map(e=>e.o.t);
function view(t){let i=S.length-1;while(i&&S[i].T>t)i--;let p=pose(i,t);const TR=.2;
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
 float Y=dot(c,vec3(.3,.59,.11));c+=(h(floor(v*vec2(1080.,1920.)*.62)+floor(t*24.)*13.)-.5)*.05;
 vec2 g=floor(v*vec2(120.,213.)+floor(t*12.)*vec2(7.,3.));c+=step(.9994,h(g))*.14;
 c*=1.-smoothstep(.42,.86,length(d*vec2(.95,1.)))*.28;c=mix(c,c*c*(3.-2.*c),.18);gl_FragColor=vec4(c,1.);}`});
ps.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),PM));
// live cut-outs are re-printed 12 times a second (animation 'on twos'), a few per screen refresh so playback stays smooth
const LIVE=[];{const seen=new Set();for(const e of E)if(CUT[e.n]?.live&&!seen.has(e.n)){seen.add(e.n);LIVE.push({n:e.n,c:CUT[e.n],es:E.filter(q=>q.n==e.n),k:-1,ph:LIVE.length%5/5})}}
let lastT=-9;function reprint(t){const jump=Math.abs(t-lastT)>.2;lastT=t;for(const l of LIVE){if(!l.es.some(e=>e.s.g.visible&&(e.o.t==null||t>e.o.t-.1)&&!(e.o.end<t)))continue;const k=Math.floor(t*12+l.ph);if(k==l.k&&!jump)continue;l.k=k;printCut(l.c,Math.max(0,(k-l.ph)/12+.04),Q);T[l.n].needsUpdate=true}}
function draw(t){
 S.forEach((s,i)=>s.g.visible=t>s.T-.3&&t<s.end+.3);reprint(t);
 for(const e of E){if(!e.s.g.visible)continue;const o=e.o,u=e.m.material.uniforms;let x=e.x,y=e.y,r=(o.r||0),k=1,al=1,rev=1,lift=1;const l=t-(o.t??-9),d=o.d||.26;
  if(o.t!=null){if(l<0||t>o.end){e.m.visible=false;if(e.sd)e.sd.visible=false;continue}
   if(o.a=='slam'){const q=cl(l/.12);k=mix(1.75,1,q*q);if(l>.12)k=1+.045*Math.exp(-(l-.12)*16)*Math.cos((l-.12)*50);r+=(1-q)*9;al=cl(l/.05);lift=1+3*(1-q)}
   else if(o.a=='slide'||o.a=='rise'){const q=o.a=='rise'?back(l/d):out5(l/d);x+=(o.fx||0)*(1-q);y+=(o.fy||0)*(1-q);r+=(1-q)*6}
   else if(o.a=='wipe')rev=l/d*1.18;else if(o.a=='draw')rev=ss(0,1,l/d)*1.01;else if(o.a=='pop'){k=back(l/.3);r+=(1-out3(l/.4))*90}else al=cl(l/.15)}
  if(o.fall&&t>o.fall){const f=t-o.fall;y-=Math.min(620,900*f*f)*ss(0,.5,f);y=e.y-Math.min(46,300*f*f);r-=Math.min(9,60*f)}
  if(o.snip&&t>o.snip-.35&&t<o.snip+.5)x-=70*Math.exp(-Math.pow((t-o.snip)*9,2));if(o.snip)x+=ss(.7,1.2,t-o.snip)*900;
  if(!o.soft)r+=.35*Math.sin(t*.7+e.x);
  e.m.visible=true;u.rev.value=rev;u.al.value=al;const sc=e.sc*k;e.m.position.set(x*e.sc,y*e.sc,e.z);e.m.scale.set(e.w*sc,e.h*sc,1);e.m.rotation.z=r*Math.PI/180;
  if(e.sd){e.sd.visible=true;const v=e.sd.material.uniforms;v.rev.value=rev;v.al.value=al/lift;const f=(10+e.z*.09)*lift;e.sd.position.set((x+f)*e.sc,(y-f*1.3)*e.sc,e.z);e.sd.scale.set(e.w*sc*1.08,e.h*sc*1.08,1);e.sd.rotation.z=e.m.rotation.z}}
 const p=view(t),a=view(t-1/90),b=view(t+1/90),z=D/(p[2]*.915);cam.position.set(p[0]+Math.sin(p[3]*.05)*0,p[1],z);cam.rotation.set(0,0,p[3]*Math.PI/180);
 let vx=(b[0]-a[0])*.75/1080,vy=(b[1]-a[1])*.75/1920;const L=Math.hypot(vx,vy);if(L<.004)vx=vy=0;PM.uniforms.vel.value.set(cl(vx,-.16,.16),cl(vy,-.16,.16));PM.uniforms.t.value=t;PM.uniforms.cp.value.set(p[0],p[1]);
 R.setRenderTarget(RT);R.render(scene,cam);R.setRenderTarget(null);R.render(ps,pc)}
Object.values(T).forEach(t=>R.initTexture(t));S.forEach(s=>{draw(s.T+.12);draw((s.T+s.end)/2);draw(s.end-.32)});   // upload everything before playback
player({total:TOTAL,draw,audio:'audio/mix.mp3'});
