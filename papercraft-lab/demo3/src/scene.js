// PAPER SPEC: Night forest, matte cut cardstock and layered silhouettes, blue-violet ink and warm lantern.
// 1080x1920 / 30 fps / 40 s. Eye-level 38-degree lens, moving dolly and arc, motivated cuts.
// Generated cutouts are rigid cards; trees are crossed cardstock silhouettes, with a pale cut edge.
import * as THREE from 'three';
const W=Number(new URLSearchParams(location.search).get('size')?.split('x')[0])||1080, H=Number(new URLSearchParams(location.search).get('size')?.split('x')[1])||1920;
const renderer=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});renderer.setSize(W,H);renderer.setPixelRatio(1);renderer.outputColorSpace=THREE.SRGBColorSpace;document.body.appendChild(renderer.domElement);
const scene=new THREE.Scene();scene.background=new THREE.Color('#292342');scene.fog=new THREE.FogExp2('#393453',.035);
const camera=new THREE.PerspectiveCamera(38,W/H,.1,100);const ambient=new THREE.HemisphereLight('#a4a0d0','#17152e',1.25);scene.add(ambient);const moon=new THREE.DirectionalLight('#a9b7ff',2.1);moon.position.set(-5,10,-8);scene.add(moon);
const ground=new THREE.Mesh(new THREE.PlaneGeometry(100,100),new THREE.MeshLambertMaterial({color:'#26253c'}));ground.rotation.x=-Math.PI/2;scene.add(ground);
const path=new THREE.Mesh(new THREE.PlaneGeometry(3.5,80),new THREE.MeshLambertMaterial({color:'#55516a'}));path.rotation.x=-Math.PI/2;path.position.set(0,.008,-16);scene.add(path);
let seed=119;function rand(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}
function card(points,color){let s=new THREE.Shape();points.forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));s.closePath();return new THREE.Mesh(new THREE.ShapeGeometry(s),new THREE.MeshLambertMaterial({color,side:THREE.DoubleSide}));}
function tree(x,z,h,w,variant){let g=new THREE.Group();let pts=[[-w*.12,0],[-w*.14,h*.35],[-w*.43,h*.43],[-w*.18,h*.44],[-w*.16,h*.68],[-w*.44,h*.77],[-w*.15,h*.73],[-w*.08,h],[w*.07,h],[w*.14,h*.73],[w*.43,h*.84],[w*.17,h*.63],[w*.17,h*.42],[w*.40,h*.51],[w*.16,h*.32],[w*.15,0]];let a=card(pts,variant?'#373349':'#47435b');g.add(a);let b=card(pts,'#343148');b.rotation.y=Math.PI/2;g.add(b);let stripe=card([[-w*.08,0],[-w*.1,h*.48],[-w*.04,h*.67],[-w*.025,0]],'#716982');stripe.position.z=.012;g.add(stripe);g.position.set(x,0,z);g.rotation.y=(rand()-.5)*.3;scene.add(g);return g}
for(let i=0;i<72;i++){let z=4-i*.57,x=(rand()<.5?-1:1)*(2.1+rand()*8);tree(x,z,5.7+rand()*4,.65+rand()*.8,i%3===0)}
const loader=new THREE.TextureLoader();const names=['hiker_front','hiker_side','hiker_back','figure','crow','skull','sign'];const tx=await Promise.all(names.map(n=>loader.loadAsync('./assets/cutouts/'+n+'.png')));tx.forEach(t=>{t.colorSpace=THREE.SRGBColorSpace});
function image(n,h,x,z){let t=tx[names.indexOf(n)],w=h*t.image.width/t.image.height;let m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshLambertMaterial({map:t,transparent:true,alphaTest:.12,side:THREE.DoubleSide}));m.position.set(x,h/2,z);scene.add(m);return m}
const back=image('hiker_back',2.15,-.5,-3),side=image('hiker_side',2.15,-.5,-3),front=image('hiker_front',2.15,-.5,-3),figure=image('figure',3.9,.65,-15);const crow=image('crow',.65,-2,-8),skull=image('skull',1.15,2.5,-9),sign=image('sign',1.9,2.2,-5);
const lantern=new THREE.PointLight('#ffc968',30,8,2);scene.add(lantern);const glow=new THREE.Mesh(new THREE.SphereGeometry(.13,12,8),new THREE.MeshBasicMaterial({color:'#ffd383'}));scene.add(glow);
// A single deliberate scare frame: red edge and monochrome grain over the rendered canvas.
const overlay=document.createElement('canvas');overlay.width=W;overlay.height=H;overlay.style.cssText='position:absolute;inset:0;pointer-events:none';const og=overlay.getContext('2d');
let time=0;const ease=(a,b,t)=>{let q=THREE.MathUtils.clamp((t-a)/(b-a),0,1);return q*q*(3-2*q)};
function render(t){time=t;let pos,tar;back.visible=t<21;side.visible=t>=21&&t<29;front.visible=t>=29&&t<37.4;
if(t<14){let q=ease(0,14,t);pos=[.45,1.75,3.5-q*2.5];tar=[0,1.65,-8-q*2];figure.position.set(.75,1.95,-15)}
else if(t<29){let q=ease(14,29,t);pos=[1.1+q*1.5,1.65,1.6-q*1.4];tar=[-.5+q*.6,1.65,-5];figure.position.set(.75,1.95,-9+q*2)}
else if(t<37.4){let q=ease(29,37.4,t);pos=[-1.7+q*.8,1.65,1-q*1.2];tar=[.25,1.8,-5];figure.position.set(.65,1.95,-6.5)}
else{let q=ease(37.4,38,t);pos=[0,1.85,1-q*.3];tar=[.2,2.6,-4];figure.position.set(.2,1.95,-4.3)}
if(t>=28.55&&t<29){tar[0]+=3.0*Math.sin(Math.PI*ease(28.55,29,t));} camera.position.set(...pos);camera.lookAt(...tar);camera.fov=38-2*ease(0,37,t);camera.updateProjectionMatrix();scene.fog.density=.027+.025*ease(5,35,t)-.009*(ease(22,24,t)-ease(27,29,t));
lantern.position.set(-1.15,1.1,-2.9);lantern.intensity=22+2*Math.sin(t*7);glow.position.copy(lantern.position);glow.visible=t<37.4;renderer.render(scene,camera);
og.clearRect(0,0,W,H);if(t>=37.4&&t<37.4334){og.fillStyle='rgba(40,40,40,.62)';og.fillRect(0,0,W,H);let v=og.createRadialGradient(W/2,H/2,H*.05,W/2,H/2,H*.67);v.addColorStop(0,'rgba(80,0,0,0)');v.addColorStop(1,'rgba(190,0,10,.9)');og.fillStyle=v;og.fillRect(0,0,W,H);let s=41;for(let i=0;i<8000;i++){s=(s*1664525+1013904223)>>>0;let x=s%W;s=(s*1664525+1013904223)>>>0;let y=s%H;og.fillStyle=i%2?'rgba(255,255,255,.18)':'rgba(0,0,0,.22)';og.fillRect(x,y,2,2)}}
// Composite the scare overlay onto the WebGL capture canvas for the one-frame effect.
if(t>=37.4&&t<37.4334){renderer.autoClear=false;const tex=new THREE.CanvasTexture(overlay);const sc=new THREE.Scene();const oc=new THREE.OrthographicCamera(-1,1,1,-1,0,2);oc.position.z=1;sc.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.MeshBasicMaterial({map:tex,transparent:true,depthTest:false})));renderer.clearDepth();renderer.render(sc,oc);tex.dispose();renderer.autoClear=true}}
window.__papercraft={ready:true,buildMs:0,pieces:79,hasHero:false,restart(){time=0;render(0)},step(sec){render(time+sec);return time}};render(0);


