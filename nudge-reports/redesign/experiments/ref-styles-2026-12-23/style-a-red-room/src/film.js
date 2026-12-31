import {player,cl,mix,ss,out3,out5,rnd,load} from '../../vendor/player.js';
const $=i=>document.getElementById(i),cv=$('c'),gl=cv.getContext('webgl2',{preserveDrawingBuffer:true,antialias:false});
const FS=`#version 300 es
precision highp float;precision highp int;out vec4 o;in vec2 v;
uniform sampler2D uP,uL,uT,uG;uniform vec2 uC,uFit,uPar;uniform vec4 uE,uTV,uLR,uPg,uLens;uniform float uZ,uTime,uTvOn,uTvMode,uStat,uBlur,uEx,uSat,uLOn,uLRot,uPgOn,uOff,uCool,uSpin,uSolid;
uint pcg(uint v){uint s=v*747796405u+2891336453u;uint w=((s>>((s>>28u)+4u))^s)*277803737u;return (w>>22u)^w;}
float h(vec2 p){ivec2 q=ivec2(floor(p*64.));return float(pcg(uint(q.x)+pcg(uint(q.y))))/4294967295.;}
vec3 plate(vec2 q){ if(uBlur<.05)return texture(uP,q).rgb; vec3 s=vec3(0);float a=2.4;
 for(int i=0;i<16;i++){float r=sqrt((float(i)+.5)/16.)*uBlur*.006;s+=textureLod(uP,q+vec2(cos(a),sin(a)*.5625)*r,uBlur*.5).rgb;a+=2.39996;}return s/16.;}
vec3 tv(vec2 u){ // u 0..1 inside the tube
 vec2 d=u-.5;d*=1.+.16*dot(d,d);u=d+.5;
 float roll=h(vec2(floor(u.y*90.),floor(uTime*24.)));u.x+=(roll-.5)*.10*uStat+.0012*sin(u.y*40.+uTime*9.);
 vec3 c;
 if(uTvMode<.5){vec2 p=(u-.5)*vec2(1.28,1.);float r=length(p),a=atan(p.y,p.x);
  float s=sin(a*3.+log(r+.02)*9.-uSpin);float w=fwidth(s)*1.2+.05;c=mix(vec3(.07,.055,.04),vec3(1.,.93,.70),smoothstep(-w,w,s));c=mix(c,vec3(1.,.93,.7),smoothstep(.035,.03,r));}
 else c=texture(uT,vec2(u.x,u.y)).rgb;
 float n=h(floor(u*vec2(220.,165.))+floor(uTime*24.));c=mix(c,vec3(n)*vec3(1.,.95,.85),clamp(uStat,0.,.9));
 c*=.86+.14*sin(u.y*165.*6.283);c*=1.+.10*smoothstep(.12,0.,abs(fract(u.y-uTime*.21)-.5));
 vec2 e=abs(d);c*=smoothstep(.52,.36,max(e.x,e.y))*.45+.55;
 if(uOff>0.){float k=clamp(uOff,0.,1.);float hh=mix(.5,.004,smoothstep(0.,.45,k)),ww=mix(.5,.0,smoothstep(.45,1.,k));float m=smoothstep(hh+.012,hh,e.y)*smoothstep(ww+.02,ww,e.x);c=mix(c,vec3(1.,.96,.85)*1.6,smoothstep(0.,.4,k))*m*step(k,.985);}
 return c;}
void main(){
 vec2 p=vec2(v.x,1.-v.y);vec2 q=uC+(p-.5)/uZ*uFit;
 float dep=1.-smoothstep(.55,1.25,length((q-uE.xy)/uE.zw));q-=uPar*dep;
 vec2 ql=q;float inLens=0.;
 if(uLens.z>0.){vec2 d=(q-uLens.xy)*vec2(1.,1./uLens.w);float r=length(d)/uLens.z;if(r<1.){inLens=1.;ql=uLens.xy+(q-uLens.xy)*mix(.52,.74,r*r*r);}}
 vec3 c=plate(ql);
 if(uPgOn>0.){vec2 g=(ql-uPg.xy)/uPg.zw;if(all(greaterThan(g,vec2(0)))&&all(lessThan(g,vec2(1)))){vec4 t=texture(uG,g);c*=mix(vec3(1),t.rgb,t.a*uPgOn);}}
 if(inLens>0.)c*=1.1;
 vec2 u=(q-uTV.xy)/uTV.zw;
 if(uTvOn>0.){vec2 e=abs(u-.5)*2.;float m=1.-smoothstep(.985,1.0,pow(pow(e.x,9.)+pow(e.y,9.),1./9.));
  float fl=.93+.07*h(vec2(floor(uTime*24.),3.));vec3 t=tv(u)*fl*uTvOn;c=mix(c,c*.35+t*.92,m);
  float dd=length(max(abs((q-uTV.xy-uTV.zw*.5)/uTV.zw)-.5,0.)*uTV.zw*vec2(1.,1.777));float live=uOff>0.?1.-smoothstep(.0,.6,uOff):1.;c+=(1.-m)*vec3(1.,.82,.52)*exp(-dd*13.)*.17*fl*uTvOn*live;}
 float solid=0.;if(uLOn>0.){vec2 l=(q-uLR.xy)*vec2(1.,1.7777);float cs=cos(uLRot),sn=sin(uLRot);l=mat2(cs,-sn,sn,cs)*l*vec2(1.,1./1.7777)/uLR.zw+.5;
  if(all(greaterThan(l,vec2(0)))&&all(lessThan(l,vec2(1)))){vec4 L=texture(uL,l);float A=uSolid>.5?smoothstep(.06,.42,L.a):L.a;L.rgb=L.rgb/max(L.a,.01)*A;solid=A*uSolid;c=c*(1.-A)+L.rgb;}}
 vec3 gl=textureLod(uP,q,5.5).rgb;c+=max(gl-.32,0.)*.55*(1.-solid);                   // halation
 float du=0.;for(int i=0;i<3;i++){float s=5.+float(i)*4.;vec2 g=vec2(p.x*.5625,p.y)*s*1.6+vec2(uTime*.05*(float(i)-1.),uTime*.09+float(i)*7.);vec2 id=floor(g);float r=h(id+float(i)*17.);vec2 f=fract(g)-vec2(.2+.6*r,.2+.6*h(id+4.));du+=step(.72,r)*smoothstep(.028,.0,length(f))*(.5+.5*sin(uTime*1.3+r*40.));}
 c+=du*vec3(1.,.8,.55)*.30;
 c*=uEx;float Y=dot(c,vec3(.3,.59,.11));c=mix(vec3(Y),c,uSat);c=mix(c,c*vec3(.80,.94,1.22),uCool);
 vec2 vv=p-.5;c*=1.-smoothstep(.30,.86,length(vv*vec2(.92,1.)))*.72;
 float g=h(floor(p*vec2(1080.,1920.)*.62)+floor(uTime*24.)*13.)-.5;c+=g*.075*(.35+.65*(1.-Y));
 c=c*(1.+c*.12)/(1.+c*.16);o=vec4(c,1.);}`;
const sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(x));return x};
const P=gl.createProgram();gl.attachShader(P,sh(gl.VERTEX_SHADER,`#version 300 es
in vec2 a;out vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0,1);}`));gl.attachShader(P,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(P);gl.useProgram(P);
gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.bindAttribLocation(P,0,'a');gl.vertexAttribPointer(gl.getAttribLocation(P,'a'),2,gl.FLOAT,false,0,0);
const U={};for(let i=0;i<gl.getProgramParameter(P,gl.ACTIVE_UNIFORMS);i++){const u=gl.getActiveUniform(P,i);U[u.name]=[gl.getUniformLocation(P,u.name),u.type]}
const set=(n,...x)=>{const u=U[n];if(!u)return;x.length==1?(u[1]==gl.SAMPLER_2D?gl.uniform1i(u[0],x[0]):gl.uniform1f(u[0],x[0])):x.length==2?gl.uniform2f(u[0],...x):gl.uniform4f(u[0],...x)};
const tex=(src,pre=false)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,pre);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);gl.generateMipmap(gl.TEXTURE_2D);
 for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.MIRRORED_REPEAT],[gl.TEXTURE_WRAP_T,gl.MIRRORED_REPEAT]])gl.texParameteri(gl.TEXTURE_2D,k,v);t.asp=src.width/src.height;return t};
const bind=(u,t)=>{gl.activeTexture(gl.TEXTURE0+u);gl.bindTexture(gl.TEXTURE_2D,t)};
const I='img/',[room,back,turn,tvc,face,arch,desk,mag,btn,reg,mic,bl1,bl2]=await Promise.all(['a_room_01','a_room_02','a_room_03','a_room_04','a_room_05','a_props1_01','a_props1_02','a_props1_03','a_props2_01','a_props2_02','a_props2_03','a_blender_01','a_blender_02'].map(n=>load(I+n+'.png')));
await Promise.all([document.fonts.load('80px IB'),document.fonts.load('520 80px Fr'),document.fonts.load('600 20px Inter')]);
const T={};for(const[k,i,p]of Object.entries({room,back,turn,tvc,face,arch,desk,mag,btn,reg,mic,bl1,bl2}).map(([k,i])=>[k,i,['back','turn','mag'].includes(k)]))T[k]=tex(i,p);
// typed page for the desk shot (our own illustration of a video description)
const pg=document.createElement('canvas');pg.width=900;pg.height=1220;{const x=pg.getContext('2d');x.fillStyle='#2a1a10';const M=(s,y,z=34,w='')=>{x.font=`${w} ${z}px "Courier New",monospace`;x.fillText(s,70,y)};
 M('VIDEO DESCRIPTION',120,40,'bold');x.fillRect(70,142,430,3);M('Morning routine, vlog 12',230);M('Thank you all for watching!',290);M('Music, camera, everything',350);M('I use is listed below.',410);M('My favorite blender:',560,36,'bold');
 x.fillStyle='#b01616';M('shop.example/blender',625,38,'bold');M('?ref=CREATOR',680,46,'bold');x.fillRect(70,694,335,4);x.fillStyle='#2a1a10';M('See you next week.',830);M('Bye!',890)}
T.page=tex(pg);
// CRT picture: the description page that scrolls
const tc=document.createElement('canvas');tc.width=1024;tc.height=768;const X=tc.getContext('2d');T.tv=tex(tc);
function screen(t){X.fillStyle='#120b06';X.fillRect(0,0,1024,768);const y=-out3((t-27.55)/.5)*330-ss(28.2,28.75,t)*430;X.save();X.translate(0,y);
 X.drawImage(bl1,60,330,760,520,90,70,844,470);X.fillStyle='#fbe6b8';X.font='800 58px Inter';X.fillText('my favorite blender!!',90,625);X.font='600 40px Inter';X.fillStyle='#c9a978';X.fillText('...more',90,690);
 X.fillStyle='#fbe6b8';X.font='800 46px Inter';X.fillText('Description',90,860);X.font='500 40px Inter';['Thanks for watching!','New video every Friday.','','Blender: shop.example/blender'].forEach((s,i)=>X.fillText(s,90,940+i*62));
 X.fillStyle='#e8382e';const k=ss(28.75,29.0,t);X.fillRect(80,1180,864*k,100);X.fillStyle='#fff2d2';X.font='800 48px Inter';if(k>.5)X.fillText('I get paid if you buy it.',110,1247);X.restore();
 X.fillStyle='#e8382e';X.fillRect(996,40+Math.min(1,-y/760)*440,12,220);bind(2,T.tv);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,tc);gl.generateMipmap(gl.TEXTURE_2D)}
const TVR=window.TVR={room:[.306,.304,.330,.181],close:[.126,.335,.632,.268]};
// [start, plate, fn(k 0..1, t local, T global) -> settings]
const S=[
[0,'room',(k,l,t)=>({z:1.02+.16*k+.10*(1-out5(l/.7)),c:[.5,.47],tv:TVR.room,layer:['back',.5,.80-.012*k,.46*(1+.10*k)],stat:ss(2.44,2.5,t)*(1-ss(2.75,3.1,t))*.8+(1-ss(0,.25,l))*.8,spin:t*4.2})],
[3.633,'arch',(k,l)=>({z:1.0*Math.pow(1.75,k)+.0*l,c:[.497,.475],roll:0,ex:1.12,blur:(1-ss(0,.25,l))*5})],
[6.833,'desk',(k,l)=>{const m=out3(l/1.5),lx=mix(.86,.365,m),ly=mix(.80,.535,m)+.006*Math.sin(l*2);return{z:1.06+.20*ss(.9,2.8,l)+.03*k,c:[mix(.5,.485,ss(1.1,2.6,l)),mix(.49,.455,ss(.9,2.6,l))],page:[.183,.21,.63,.60],lens:[lx,ly,.195],ex:1.1}}],
[9.667,'btn',(k,l,t)=>{const p=ss(10.40,10.46,t)*(1-ss(10.52,10.8,t));return{z:1.03+.09*k-.03*p,c:[.5,.5],e:[.5,.47,.36,.20],par:[0,.012*p],ex:1+.55*ss(10.42,10.47,t)*(1-ss(10.5,11.1,t))}}],
[11.5,'reg',(k,l)=>({z:1.30-.22*out3(l/1.1),c:[.5,.56],e:[.5,.8,.46,.16],par:[0,-.02*(1-out5((l-.75)/.35))-.004*k],ex:1.12})],
[13.0,'mic',(k,l)=>({z:1.04+.20*k,c:[.5,.44],e:[.5,.55,.09,.4],par:[.006*(k-.5),0],ex:mix(.25,1.12,ss(.02,.12,l))*(1-.25*(ss(.16,.19,l)-ss(.2,.26,l)))})],
[16.067,'face',(k,l,t)=>({z:1.04+.13*k,c:[.5,.5],e:[.5,.55,.42,.40],par:[.01*(k-.5),.004],ex:1.02+.10*(rnd(Math.floor(t*12))-.5),cool:.25})],
[17.833,'bl1',(k)=>({z:1.0+.05*k,c:[.5,.49],e:[.51,.46,.26,.32],par:[.012*(k-.5),0],ex:1.18})],
[20.6,'bl2',(k,l)=>{const m=ss(.0,2.6,l)*.9+.1*k;return{z:mix(1.53,1.02,m),c:[mix(.505,.5,m),mix(.48,.5,m)],e:[.2,.82,.34,.2],par:[-.02*(1-m),0],ex:1.12,cool:.12}}],
[24.067,'bl1',()=>({z:1.05,c:[.5,.49],ex:1.18})],[24.38,'bl2',()=>({z:1.55,c:[.505,.476],ex:1.12,cool:.35})],[24.60,'bl1',()=>({z:1.05,c:[.5,.49],ex:1.18})],[24.80,'bl2',(k)=>({z:1.55+.05*k,c:[.505,.476],ex:1.12,cool:.35})],
[25.3,'tvc',(k,l,t)=>({z:1.0+.14*ss(0,4.2,l),c:[.5,.5],tv:TVR.close,mode:1,stat:(1-ss(0,.3,l))*.9,ex:1.05})],
[29.633,'room',(k,l,t)=>{const tn=t>30.30;return{z:tn?1.34+.02*l:1.14+.03*l,c:[.5,tn?.545:.5],tv:TVR.room,layer:[tn?'turn':'back',.5,tn?.735:.79,tn?.50:.50],stat:(ss(30.2,30.28,t)-ss(30.32,30.55,t))*.9,spin:t*4.2,off:cl((t-32.45)/.5),ex:1-.45*ss(32.5,33,t)+.0}}],
];
const D={z:1,c:[.5,.5],e:[.5,.5,.4,.4],par:[0,0],ex:1.05,sat:1.06,blur:0,stat:0,spin:0,mode:0,off:0,cool:0};
let fw=0;
function film(t){let i=S.length-1;while(i&&S[i][0]>t)i--;const a=S[i][0],b=S[i+1]?S[i+1][0]:TOTAL,o={...D,...S[i][2]((t-a)/(b-a),t-a,t)},pl=T[S[i][1]];
 bind(0,pl);set('uP',0);set('uL',1);set('uT',2);set('uG',3);const f=Math.floor(t*24);
 set('uFit',Math.min(1,.5625/pl.asp),Math.min(1,pl.asp/.5625));set('uZ',o.z*1.008);set('uC',o.c[0]+(rnd(f)-.5)*.0011,o.c[1]+(rnd(f+9)-.5)*.0009);set('uE',...o.e);set('uPar',...o.par);set('uTime',t);
 set('uBlur',o.blur);set('uEx',o.ex);set('uSat',o.sat);set('uCool',o.cool);set('uStat',o.stat);set('uSpin',o.spin);set('uTvMode',o.mode);set('uOff',o.off);
 set('uTvOn',o.tv?1:0);if(o.tv)set('uTV',...o.tv);if(o.mode)screen(t);
 set('uPgOn',o.page?1:0);if(o.page){set('uPg',...o.page);bind(3,T.page)}
 set('uLens',0,0,0,1);set('uLOn',0);set('uSolid',o.layer?1:0);set('uLRot',0);
 if(o.layer){const[n,x,y,w]=o.layer,L=T[n];bind(1,L);set('uLOn',1);set('uLR',x,y,w,w*pl.asp/L.asp)}
 if(o.lens){const[x,y,r]=o.lens,A=pl.asp,w=r/MAG.r,L=T.mag;set('uLens',x,y,r*.93,A);bind(1,L);set('uLOn',1);const hh=w*A/L.asp;set('uLR',x+(.5-MAG.x)*w,y+(.5-MAG.y)*hh,w,hh)}
 gl.viewport(0,0,1080,1920);gl.drawArrays(gl.TRIANGLES,0,3)}
const MAG={x:.360,y:.342,r:.300};
// captions: * marks the serif words, | a line break; each row takes its words from WORDS in order
const C=[["About *nine* out of|*ten.*",80,250],["That's how many|*didn't* *tell* *you.*",80,250],["Princeton researchers|went through",80,250],["*half* *a* *million*|YouTube videos,",80,250],["looking for|*one* *thing.*",80,70],["*Affiliate* *links.*",80,120],["That's when|you *click,*",80,230],["you *buy,*",80,230],["and the creator|gets *a* *cut.*",80,190],["Getting a cut|is *fine.*",80,360],["You're just|supposed to *say* *so.*",80,360],["But *why* would|anyone *leave*|*it* *out?*",80,190],["Because|*\u201cI* *love* *this\u201d*",80,1385],["is a|*recommendation.*",80,1385],["*\u201cI* *love* *this,*|and I get paid|if you *buy* *it\u201d*",80,1385],["is a|*sales* *pitch.*",80,1385],["Same|*blender.*",80,1385],["So before you trust|somebody's *favorite*|*blender,*",80,210],["*scroll*|down.",80,210],["Read the|*description.*",80,210],["*Yeah.*",80,230],["*Mine* too.",80,80]];
let wi=0;const blocks=C.map(([s,x,y])=>{const d=document.createElement('div');d.className='b';d.style.cssText=`left:${x}px;top:${y}px`;const ws=[];for(const ln of s.split('|')){const l=document.createElement('span');l.className='l';for(const w of ln.split(' ')){const e=document.createElement('span'),r=w[0]=='*';e.className=r?'w s':'w';e.textContent=w.replace(/\*/g,'');l.append(e);ws.push({e,s:r,t:WORDS[wi++][1]})}d.append(l)}$('cap').append(d);return{d,ws,a:ws[0].t}});
if(wi!=WORDS.length)console.error('caption words',wi,'of',WORDS.length);
const cuts=S.map(s=>s[0]);blocks.forEach((b,i)=>{const n=blocks[i+1]?blocks[i+1].a-.03:32.4;const last=b.ws.at(-1).t+.35;b.z=Math.min(n,last+1.6)});
const end=document.createElement('div');end.className='b';end.style.cssText='left:80px;width:800px;top:395px;text-align:center;font-size:88px';end.innerHTML='<span class="l"><span class="w s">Nudge</span></span><span class="l" style="margin-top:-.1em"><span class="w">Reports</span></span>';$('cap').append(end);
const word=(e,k,s,t)=>{const q=out3(k);e.style.opacity=cl(k*1.6);e.style.filter=`blur(${((1-q)*(s?16:9)).toFixed(1)}px)`+(s?' drop-shadow(0 3px 16px #0008)':'');e.style.transform=`translateY(${((1-q)*(s?26:12)).toFixed(1)}px)`;if(s)e.style.backgroundPosition=`${(100-60*q-((t*14)%60)).toFixed(1)}% 0`};
const srcs=[[3.65,9.6,'Mathur, Narayanan & Chetty, arXiv 1803.08488<br>2017 data, written descriptions only'],[17.85,24.0,'Our illustration']];
function draw(t){film(t);for(const b of blocks){const on=t>=b.a-.02&&t<b.z;b.d.style.display=on?'':'none';if(on)for(const w of b.ws)word(w.e,(t-w.t+.03)/(w.s?.42:.26),w.s,t)}
 end.style.display=t>32.75?'':'none';if(t>32.75)[...end.querySelectorAll('.w')].forEach((e,i)=>word(e,(t-32.8-i*.18)/.5,!i,t));
 const s=srcs.find(s=>t>=s[0]&&t<s[1]);$('src').innerHTML=s?s[2]:'';$('src').style.cssText=s&&s[0]>17?'top:110px;bottom:auto':''}
player({total:TOTAL,draw,audio:'audio/mix.mp3'});
