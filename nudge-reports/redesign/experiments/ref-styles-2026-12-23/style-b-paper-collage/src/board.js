import * as THREE from '../../vendor/three.module.js';
import {player,cl,mix,ss,out3,out5,back,rnd,load} from '../../vendor/player.js';
const W=(w,n=0)=>{const a=WORDS.filter(x=>x[0].toLowerCase().replace(/[^a-z']/g,'')===w);if(!a[n])throw Error('word '+w);return a[n][1]-.04};
// ---------- the board: [name, x, y, width, {r rotation, t start, a animation, d duration, h height, z depth, o order, uv crop}]
const S=[
{T:0,at:[0,0],cam:[[0,-30,1.10,-3],[0,10,1.0,0]],e:[
 ['grid',-120,560,900,{r:-8}],['tb0',30,-90,1350,{r:5,h:760}],['tr0',-70,-330,1300,{r:-6,h:420}],['starr',380,330,300,{r:10,t:.75,a:'pop'}],
 ['phoneguy',10,-150,860,{a:'slide',fy:-260,t:-.12,d:.6,z:60}],['t_younever',-190,770,560,{t:W('you'),a:'wipe'}],['t_searched',-10,600,860,{r:-3,t:W('searched'),a:'slam',z:90}],['under',0,470,640,{t:.95,a:'draw',d:.3,z:95}],
 ['t_for',-360,-405,230,{t:W('for'),a:'slam',z:80}],['t_isp',-10,-580,940,{r:3,t:W('ishowspeed'),a:'slam',z:110}]]},
{T:2.55,at:[1550,160],cam:[[0,40,1.0,2],[0,-30,1.09,-1.5]],e:[
 ['grid',200,-500,900,{r:12}],['tb1',60,120,1350,{r:-9,h:820}],['tr1',0,-260,1400,{r:7,h:560}],['speed',10,-60,900,{t:2.62,a:'slam',z:70,r:-2}],
 ['t_sowhydo',-160,790,640,{t:W('so'),a:'wipe'}],['t_knowhis',-110,650,640,{r:2,t:W('know'),a:'slam',z:90}],['t_face',-10,-610,900,{r:-4,t:W('face'),a:'slam',z:130}],['ring',10,-40,900,{h:1020,t:3.62,a:'draw',d:.5,z:100}],['c_photo',-190,-800,560,{t:2.7}]]},
{T:4.45,at:[1750,-2150],cam:[[-20,60,1.06,-2],[10,-40,1.0,1]],e:[
 ['tr2',20,300,1400,{r:-4,h:520}],['tb2',0,60,1400,{r:3,h:460}],['tw0',-20,-440,1250,{r:-2,h:760}],['skyline',10,240,1120,{a:'slide',fy:-300,t:4.5,d:.5,z:60}],['grid',180,-480,800,{r:4}],
 ['t_hissh',-160,800,620,{t:W('his',1),a:'wipe'}],['t_stream',-90,665,740,{r:-2,t:W('stream'),a:'wipe',z:80}],['t_more',-230,-75,500,{t:W('more'),a:'wipe',z:60}],['t_5h',-60,-390,760,{t:W('five'),a:'slam',z:110}],['t_hours',150,-640,560,{r:4,t:W('hours'),a:'slam',z:140}],['c_len',-190,-810,560,{t:5.6}]]},
{T:7.62,at:[3350,-2350],cam:[[0,40,1.0,1.5],[0,-30,1.07,-1]],e:[
 ['grid',-200,300,1000,{r:-10}],['tw1',40,-240,1400,{r:6,h:640}],['tr0',120,-330,1300,{r:-8,h:360}],['star',-330,60,360,{r:8,t:8.9,a:'pop'}],['chair',90,-160,860,{a:'slide',fy:-200,t:7.55,d:.5,z:60}],
 ['t_didnt',-210,790,540,{t:W('you',2),a:'wipe'}],['t_sit',-120,545,600,{r:-4,t:W('sit'),a:'slam',z:100}],['t_through',0,350,760,{r:3,t:W('through'),a:'wipe',z:90}],['t_didnt',-240,-545,450,{t:W('you',3),a:'wipe',z:80}],['t_haveto',40,-685,680,{r:-3,t:W('have'),a:'slam',z:120}]]},
{T:10.72,at:[3500,-250],cam:[[30,0,1.12,-2.5],[0,0,1.02,0]],e:[
 ['tr1',0,60,1400,{r:9,h:620}],['tb0',-60,-280,1400,{r:-5,h:640}],['grid',150,500,900,{r:6}],['editor',10,-130,1020,{a:'slide',fx:-420,t:10.68,d:.45,z:60}],
 ['t_somebody',-90,790,760,{t:W('somebody'),a:'wipe'}],['t_else',-20,560,840,{r:-4,t:W('else'),a:'slam',z:120}],['t_did',230,-640,380,{r:4,t:W('did'),a:'slam',z:130}]]},
{T:12.48,at:[5250,-150],cam:[[-40,120,1.05,2],[20,-60,1.0,-1]],e:[
 ['grid',-100,420,1000,{r:5}],['tw2',0,-420,1400,{r:-4,h:760}],['tr2',160,170,1400,{r:-11,h:420}],
 ['film',-430,235,840,{r:-6,uv:[0,.5],a:'slide',fx:-900,t:12.42,d:.4,z:60}],['film',404,150,840,{r:-6,uv:[.5,1],a:'slide',fx:-900,t:12.42,d:.4,z:60,fall:W('cut')+.38}],
 ['scissors',330,190,860,{a:'slide',fx:700,t:12.5,d:.42,z:110,r:78,snip:W('cut')+.38}],
 ['t_they',-360,800,250,{t:W('they'),a:'wipe'}],['t_cutout',-60,655,740,{r:3,t:W('cut')+.12,a:'slam',z:100}],['t_afew',-110,-90,660,{t:W('few'),a:'wipe',z:80}],
 ['t_the',-390,-235,150,{t:W('the'),a:'wipe',z:80}],['t_loudest',-40,-355,820,{t:W('loudest'),a:'slam',z:110}],['wave',-20,-540,860,{t:W('loudest')+.05,a:'wipe',z:70,d:.5}],['t_posted',-20,-730,800,{r:-3,t:W('and',1),a:'wipe',z:130}]]},
{T:15.88,at:[5350,-2300],cam:[[0,0,1.0,-1],[0,-30,1.08,1.5]],e:[
 ['tb1',0,-100,1400,{r:7,h:760}],['tr0',-60,160,1300,{r:-7,h:420}],['grid',200,560,800,{r:-6}],['hand_wht',-250,-190,500,{r:7,a:'slide',fy:-900,t:15.9,d:.4,z:40}],['hand_red',260,-130,520,{r:-6,a:'slide',fy:-900,t:W('account'),d:.4,z:70}],['hand_blk',10,-420,560,{r:1,a:'slide',fy:-900,t:W('then',1),d:.4,z:130}],
 ['t_then',-350,800,270,{t:W('then'),a:'wipe'}],['t_another',-70,660,720,{r:-3,t:W('another'),a:'slam',z:90}],['t_account',-70,515,720,{t:W('account'),a:'wipe',z:80}],['t_another2',-20,-640,900,{r:3,t:W('another',1),a:'slam',z:170}],['c_photo',-190,-810,560,{t:16.2,z:150}]]},
{T:18.55,at:[7050,-2200],cam:[[0,150,1.12,2],[0,-20,1.0,-.5]],e:[
 ['tw0',0,280,1450,{r:4,h:900}],['film',-120,-150,1900,{r:9}],['tb2',30,-520,1400,{r:-4,h:520}],['grid',-160,500,900,{r:-3}],['starr',400,690,300,{r:0,t:19.2,a:'pop'}],
 ['t_theyre',-180,800,580,{t:W("they're"),a:'wipe'}],['t_clip',-10,520,960,{r:-2,t:W('clippers'),a:'slam',z:110}],['t_pers',-10,130,960,{r:-2,t:W('clippers')+.18,a:'slam',z:120}],
 ['tw1',-120,-255,800,{t:W('and',2)-.1,a:'slide',fx:-900,z:60,h:190}],['t_andthis',-130,-255,640,{t:W('and',2),a:'wipe',z:80}],['t_paid',-10,-490,860,{r:-4,t:W('paid'),a:'slam',z:130}],['ring2',-10,-490,1040,{h:480,t:20.75,a:'draw',d:.6,z:140}],['c_digi',-230,-790,480,{t:20}]]},
{T:21.53,at:[7150,-100],cam:[[0,-40,1.0,-2],[0,40,1.13,1]],e:[
 ['tb0',0,-150,1400,{r:-7,h:900}],['tr1',40,-260,1400,{r:8,h:640}],['grid',0,560,900,{r:9}],['nudge_sk',50,-190,720,{a:'slide',fy:-700,t:21.5,d:.45,z:90}],
 ['t_sowhy',-330,770,250,{t:W('so',1),a:'slam'}],['t_why',30,495,790,{r:-3,t:W('why',1),a:'slam',z:120}],['t_doesit',-20,-690,820,{r:3,t:W('does'),a:'wipe',z:130}]]},
{T:23.33,at:[8850,0],cam:[[0,0,1.08,1.5],[0,-20,1.0,-1]],e:[
 ['tr2',0,-80,1400,{r:5,h:560}],['tb1',0,-420,1400,{r:-3,h:700}],['grid',-150,420,1000,{r:-7}],['crowd',0,-330,1260,{a:'slide',fy:-600,t:23.3,d:.5,z:70}],
 ['t_because',-190,790,560,{t:W('because'),a:'wipe'}],['t_never',-90,655,740,{r:-2,t:W('never',1),a:'wipe',z:80}],['t_campaign',-10,400,960,{t:W('campaign'),a:'slam',z:90}],['tw2',30,340,1300,{r:-5,t:25.12,a:'slide',fx:1300,d:.28,z:120,h:260}]]},
{T:25.67,at:[8950,-2200],cam:[[0,60,1.04,-1],[0,-30,1.0,1]],e:[
 ['tw0',0,100,1450,{r:-3,h:1050}],['tr0',0,-120,1400,{r:6,h:420}],['grid',100,-560,900,{r:3}],
 ...[[-320,300,-5,'card_wht'],[5,330,3,'card_red'],[325,285,-3,'card_blk'],[-165,-85,4,'card_red'],[170,-100,-5,'card_wht']].map((c,j)=>[c[3],c[0],c[1],310,{r:c[2],t:25.93+j*.36,a:'slam',z:40+j*14}]),
 ['t_yousee',-270,800,400,{t:W('you',5),a:'wipe'}],['t_oneface',-60,665,760,{r:-2,t:W('one'),a:'slam',z:100}],['t_on',-420,-370,130,{t:W('on'),a:'wipe',z:90}],['t_five',-130,-390,410,{r:-3,t:W('five',1),a:'slam',z:130}],['t_accounts',-20,-560,840,{r:2,t:W('different'),a:'wipe',z:120}],['t_lunch',-40,-715,760,{r:-2,t:W('before'),a:'slam',z:140}],['c_photo',-190,-825,560,{t:26}]]},
{T:28.93,at:[10650,-2100],cam:[[0,40,1.0,1.5],[0,-20,1.10,-1.5]],e:[
 ['tb2',0,40,1450,{r:6,h:900}],['tr1',0,-330,1400,{r:-7,h:520}],['grid',-100,560,900,{r:-4}],['box',0,-330,1060,{t:28.9,a:'slide',fy:-500,d:.45,z:60}],['speed_red',0,-20,560,{r:-3,t:W('got'),a:'rise',fy:-520,d:.4,z:64}],['box',0,-330,1060,{t:28.9,a:'slide',fy:-500,d:.45,z:60,uv:[0,1,.535,1]}],
 ['t_didnt',-210,790,540,{t:W('you',6),a:'wipe'}],['t_findhim',-60,650,720,{r:-2,t:W('find'),a:'slam',z:90}],['t_yougot',-270,480,420,{t:W('you',7),a:'wipe',z:80}],['t_delivered',0,-560,980,{r:-5,t:W('delivered'),a:'slam',z:150}],['ring2',0,-560,1130,{h:480,t:31.5,a:'draw',d:.6,z:155}],['c_photo',-190,-810,560,{t:30.9}]]},
{T:32.85,at:[10750,-80],cam:[[0,0,1.10,-2],[0,0,1.0,0]],e:[
 ['tb0',-280,900,1100,{r:14,h:460}],['tw1',260,-820,1200,{r:-9,h:420}],['grid',0,0,900,{r:2}],['tr2',60,240,900,{r:-6,h:360}],['nudge_rv',10,330,560,{t:33.02,a:'slide',fy:-300,d:.4,z:60}],['t_nudge',0,-60,900,{r:-2,t:33.16,a:'wipe',z:110}],['ring2',0,-60,1040,{h:520,t:33.6,a:'draw',d:.8,z:120}]]}];
// ---------- renderer
const cv=document.getElementById('c'),R=new THREE.WebGLRenderer({canvas:cv,antialias:false,preserveDrawingBuffer:true}),K=new URLSearchParams(location.search).has('bare')?1:.7;R.setSize(1080*K,1920*K,false);R.outputColorSpace=THREE.LinearSRGBColorSpace;R.autoClear=true;
const D=2600,cam=new THREE.PerspectiveCamera(2*Math.atan(960/D)*180/Math.PI,1080/1920,50,9000),scene=new THREE.Scene();scene.background=new THREE.Color(.80,.775,.715);
const names=[...new Set(['bg',...S.flatMap(s=>s.e.map(e=>e[0])),'tw2','tb2'])],T={};
await Promise.all(names.map(async n=>{const t=new THREE.Texture(await load(`tex/${n}.png`));t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;t.anisotropy=4;t.premultiplyAlpha=true;t.needsUpdate=true;T[n]=t}));
T.bg.wrapS=T.bg.wrapT=THREE.MirroredRepeatWrapping;
const VS='varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
const FS=`varying vec2 v;uniform sampler2D m;uniform vec4 uv4;uniform float rev,al,blur,sh,ink;
vec4 s(vec2 p){p=vec2(mix(uv4.x,uv4.y,p.x),1.-mix(uv4.z,uv4.w,1.-p.y));if(p.x<uv4.x||p.x>uv4.y||p.y<0.||p.y>1.)return vec4(0);return blur>.01?textureLod(m,p,blur):texture2D(m,p);}
void main(){vec4 c;
 if(sh>.5){vec2 p=(v-.5)*1.08+.5;c=vec4(0);for(int i=0;i<8;i++){float a=float(i)*.785;c+=s(p+vec2(cos(a),sin(a))*.012)*.125;}c=vec4(0,0,0,c.a*.42);if(v.x>rev)c*=0.;}
 else if(blur>1.){c=vec4(0);float a=0.;for(int i=0;i<14;i++){c+=s(v+vec2(cos(a),sin(a))*sqrt(float(i)/14.)*.012*blur)/14.;a+=2.4;}}
 else c=s(v);
 if(ink>.5){float k=c.r/max(c.a,.001);float on=smoothstep(rev+.004,rev-.004,k)*step(.0001,rev);c=vec4(vec3(.13,.68,.80)*(.92+.08*sin(v.x*90.)),1.)*c.a*on;}
 else if(sh<.5&&rev<1.){float e=.16;if(v.x>rev)c*=0.;else if(v.x>rev-e){c.rgb=mix(c.rgb,vec3(.17,.165,.16)*c.a,1.);}}
 gl_FragColor=c*al;}`;
const G=new THREE.PlaneGeometry(1,1),mat=(t,o={})=>new THREE.ShaderMaterial({vertexShader:VS,fragmentShader:FS,transparent:true,depthTest:false,depthWrite:false,premultipliedAlpha:true,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,uniforms:{m:{value:t},uv4:{value:new THREE.Vector4(0,1,0,1)},rev:{value:1},al:{value:1},blur:{value:0},sh:{value:0},ink:{value:0},...o}});
{const w=24000,h=12000,g=new THREE.PlaneGeometry(w,h),a=g.attributes.uv;for(let i=0;i<a.count;i++)a.setXY(i,a.getX(i)*w/1500,a.getY(i)*h/2665);const b=new THREE.Mesh(g,new THREE.MeshBasicMaterial({map:T.bg,depthTest:false,depthWrite:false}));b.position.set(5400,-1100,-140);b.renderOrder=-1;scene.add(b)}
let ord=0;const E=[];
S.forEach((s,i)=>{const end=S[i+1]?S[i+1].T:TOTAL;s.end=end;const g=new THREE.Group();g.position.set(s.at[0],s.at[1],0);scene.add(g);s.g=g;
 // loose out-of-focus scraps close to the lens
 s.e.push([i%2?'tb2':'tw2',i%2?-800:810,i%2?-900:640,620,{r:40+i*17,z:620,soft:3.2}],[i%2?'tw2':'tb2',i%2?800:-810,i%2?900:-700,560,{r:-30+i*23,z:560,soft:2.8}]);
 for(const[n,x,y,w,o]of s.e){const q=o.uv||[0,1],uv=new THREE.Vector4(q[0],q[1],q[2]??0,q[3]??1),A=TEX[n],hh=(o.h||w/(q[1]-q[0])*A[1]/A[0])*(uv.w-uv.z),yy=y-(o.uv&&q[2]!=null?(uv.z+uv.w-1)/2*(hh/(uv.w-uv.z)):0);
  const m=new THREE.Mesh(G,mat(T[n])),ink=/^(ring|under)/.test(n);m.material.uniforms.uv4.value=uv;m.material.uniforms.ink.value=ink?1:0;m.material.uniforms.blur.value=o.soft||0;let sd=null;
  if(!ink&&n!='grid'&&!o.soft){sd=new THREE.Mesh(G,mat(T[n]));sd.material.uniforms.uv4.value=uv;sd.material.uniforms.sh.value=1;sd.material.uniforms.blur.value=4;sd.renderOrder=ord++;g.add(sd)}
  m.renderOrder=ord++;g.add(m);E.push({m,sd,n,x,y:yy,w,h:hh,o,s,z:o.z||0,sc:1-(o.z||0)/D})}});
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
 for(int i=0;i<14;i++){float f=(float(i)+j)/14.;float a=float(i)*2.4;vec2 o=vel*(f-.5)+vec2(cos(a),sin(a)*.5625)*sqrt(f)*e*.0075;c+=textureLod(m,v+o,e*1.6).rgb/14.;}
 float ca=.0011*e;c.r=mix(c.r,textureLod(m,v+d*ca*4.,e*1.6).r,.5*step(length(vel),.01));
 // blinds
 vec2 p=vec2(v.x*.5625,v.y);p+=cp*.00004;float s=p.y*.92+p.x*.52+.008*sin(t*.8);float w=n(vec2(s*3.+4.,p.x*1.5))*.5;float b=smoothstep(.22,.62,.5+.5*sin(s*27.+w*2.+t*.10));b=mix(b,1.,smoothstep(.75,.2,n(p*2.2+3.)) *.35);
 c*=mix(vec3(.66,.645,.63),vec3(1.06,1.045,1.0),b);
 float Y=dot(c,vec3(.3,.59,.11));c+=(h(floor(v*vec2(1080.,1920.)*.62)+floor(t*24.)*13.)-.5)*.075;
 vec2 g=floor(v*vec2(120.,213.)+floor(t*12.)*vec2(7.,3.));c+=step(.9994,h(g))*.28;
 c*=1.-smoothstep(.42,.86,length(d*vec2(.95,1.)))*.42;c=mix(c,c*c*(3.-2.*c),.35);gl_FragColor=vec4(c,1.);}`});
ps.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),PM));
function draw(t){
 S.forEach((s,i)=>s.g.visible=t>s.T-.3&&t<s.end+.3);
 for(const e of E){if(!e.s.g.visible)continue;const o=e.o,u=e.m.material.uniforms;let x=e.x,y=e.y,r=(o.r||0),k=1,al=1,rev=1,lift=1;const l=t-(o.t??-9),d=o.d||.26;
  if(o.t!=null){if(l<0){e.m.visible=false;if(e.sd)e.sd.visible=false;continue}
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
Object.values(T).forEach(t=>R.initTexture(t));S.forEach(s=>draw((s.T+s.end)/2));   // upload everything before playback
player({total:TOTAL,draw,audio:'audio/mix.mp3'});
