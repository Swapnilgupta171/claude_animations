// Turns an approved Short (its own drawings, words and timing, read from ../format/) into collage stations.
// Every shot: a torn printed sheet + the shot's own live drawing cut out of its background (or a torn panel of the whole shot) + cut-out words on the voice.
const REEL=window.REEL;let CUTM=false;
const isA=REEL.kind==='A';
// ---- "cut mode": skip whatever fills the frame, so only the characters and props remain
class P2 extends Path2D{constructor(d){super(d);if(typeof d==='string')this.d=d}}window.Path2D=P2;
const FULL=d=>{const m=/^\s*M\s*(-?[\d.]+)[, ](-?[\d.]+)/.exec(d);if(!m||+m[1]>5)return false;const xs=[...d.matchAll(/[MLHQC ]\s*(-?[\d.]+)/g)].map(a=>+a[1]);return Math.max(...xs)>=1060};
let KEEP=0;
// long pale floor and wallpaper lines belong to the old background too
const LINES=(d,lw,st)=>{const m=/^\s*M\s*(-?[\d.]+),(-?[\d.]+)\s*L\s*(-?[\d.]+),(-?[\d.]+)\s*$/.exec(d);return m&&lw<=7&&st&&st!==C.ink&&Math.abs(m[4]-m[2])>400};
const paint0=paint;paint=function(p,f,lw,st){if(CUTM&&!KEEP&&p.d&&(FULL(p.d)||(!f&&LINES(p.d,lw,st))))return;return paint0(p,f,lw,st)};
const R0=R;R=function(x,y,w,h,r,f,lw,st){if(CUTM&&!KEEP&&((w>=1000&&x<=30)||(!lw&&h>=1000&&w<120))){const p=new Path2D();p.rect(x,y,w,h);return p}for(const[a,b,c]of REEL.fixR||[])if(x===a&&w===b){x=-c/2;w=c}return R0(x,y,w,h,r,f,lw,st)};
const dotsC=dots;dots=function(x,y,w,h,...a){if(CUTM&&w>=1000&&x<=30)return;return dotsC(x,y,w,h,...a)};
// light writing that sat straight on the old background gets a comic outline (REEL.shots[id].ol lists it)
let OL=null;const text0=text;text=function(t,x,y,z,f,o={}){return CUTM&&OL&&OL.some(q=>String(t).startsWith(q))?text0(t,x,y,z,f===C.ink?C.paper:f,{...o,lw:Math.max(12,z*.28)}):text0(t,x,y,z,f,o)};
const guard=c=>{if(c.__g)return c;c.__g=1;const f=CanvasRenderingContext2D.prototype.fillRect;c.fillRect=function(x,y,w,h){if(CUTM&&w>=1000&&x<=30)return;f.call(this,x,y,w,h)};return c};
{const H=isA?SH._:K,no=()=>{};for(const k of['rays','shadow','speed','vspeed','waves'])if(H[k]){const f=H[k];H[k]=(...a)=>CUTM?no():f(...a)}}
if(typeof photo==='function'){const f=photo;photo=(k,x,y,w,r=0,o={})=>f(k,x,y,w,r,CUTM?{...o,shadow:false}:o)}
if(typeof card==='function'){const f=card;card=(x,y,w,h,r=0,o={})=>f(x,y,w,h,r,CUTM?{...o,shadow:false}:o)}
{const f=tile;tile=(x,y,w,h,k,r=0,o={})=>f(x,y,w,h,k,r,CUTM?{...o,shadow:false}:o)}
let CREDS=new Set();
// ---- the two kinds of source
let LISTC=[];                                                // [{id,t0,d,src,draw(t),groups,close}]
const J=u=>fetch(u,{cache:'no-store'}).then(r=>{if(!r.ok)throw Error('missing '+u);return r.json()});
async function loadReel(load){
 for(const f of['900 40px Sign','900 40px Cap','800 40px Body'])await document.fonts.load(f);
 if(isA){
  TL=await J('../timeline.json');LIST=(await J('../assets/shots.json')).shots;window.TOTAL_=TL.end;
  let sp={};try{sp=await J('../assets/sprites.json')}catch(e){}
  if(typeof SPI!=='undefined'){SPR=sp;for(const n in sp)SPI[n]=await load('../assets/sprites/'+n+'.png')}
  if(PHOTO.files)for(const[k,f]of Object.entries(PHOTO.files))PHI[k]=await load('../photo/'+f);
  setup();const CF=REEL.calm?30:12,GF=await J(REEL.dir+(REEL.calm?'gf30.json':'gf.json'));
  for(const[k,g]of Object.entries(GF)){let b;for(let n=0;;n++)try{b=await(await fetch(REEL.dir+`${REEL.calm?'g30':'g'}/${k}.bin`)).blob();break}catch(e){if(n>4)throw e;await new Promise(r=>setTimeout(r,300))}
   GB[k]={z:g.z,s:g.s,f:await Promise.all(g.f.map(async([q,o,n,ax,ay],i)=>{const keep=!REEL.calm||i%12===0,get=()=>createImageBitmap(b.slice(o,o+n,'image/webp'));return{k:q,ax,ay,keep,get,img:keep?await get():null}}))}}
  window.__prep=(t,ahead=1)=>{if(!REEL.calm)return;const k=Math.floor(t*30+.01),w=[];for(const n in GB)for(const q of GB[n].f){const d=q.k-k;if(d>=-1&&d<=ahead){if(!q.img&&!q.p)q.p=q.get().then(i=>{q.img=i;q.p=null});if(q.p)w.push(q.p)}else if(q.img&&!q.keep&&(d<-8||d>ahead+8)){q.img.close();q.img=null}}return Promise.all(w)};
  window.mascot=(key,x,y,s,r,o={})=>{const g=GB[key],L=g.f,k=Math.floor(T*CF+.001);let f=L[0];for(const q of L)if(q.img&&Math.abs(q.k-k)<Math.abs(f.k-k))f=q;
   let hop=0,sq=o.sq||0;const big=g.s>.7?.35:1;for(const a of ACC){hop+=bump(T,a-.03,.24)*24*big;sq+=wobble(T,a+.17,24,10)*.06*big}
   at(x,y-hop,[1+sq,1-sq],0,()=>{at(0,0,s*(1/g.z)*1,r,()=>ctx.drawImage(f.img,-f.ax,-f.ay));if(o.front)at(0,0,s*g.s,r,o.front)})};
  LISTC=LIST.map(s=>({id:s.id,t0:s.t0,d:s.d,src:s.source,big:s.mascot.key&&GB[s.mascot.key].s>.7,ghost:s.mascot.key,groups:CAPS.filter(c=>c.shot===s),draw(t){T=s.t0+t;SH.cue={[s.id]:s.cues};SH[s.id](Math.max(0,t),s.d)}}));
 }else{
  await buildTimeline();await loadGhosts();if(SHORT.load)await SHORT.load();window.TOTAL_=TOTAL;const n0=nudge;nudge=(a,x,y,o={})=>n0(a,x,y,{...o,shadow:false});
  LISTC=SHOTS.map((s,i)=>({id:'s'+String(i+1).padStart(2,'0'),t0:s.t0,d:s.d,src:s.src,credit:s.credit,big:s.capY>1400,groups:CAPS.filter(c=>c.a>=s.t0-.12&&c.a<s.t0+s.d-.12),draw(t){CUR=s;s.T=s.t0+t;SK=false;s.draw(Math.max(0,t),s.d,s)}}));
 }
}
const drawArt=(s,t,cut)=>{guard(ctx);CUTM=cut;const o=(REEL.shots||{})[s.id]||{};OL=o.ol;KEEP=o.keep;const f=ctx.filter;try{s.draw(clamp(t,0,s.d+.3))}finally{CUTM=false;ctx.filter='none';if(typeof SK!=='undefined')SK=false}};
// where the drawing really sits, measured once over the whole shot
for(const n of['cap','slab','hero','strip']){const f=window[n];window[n]=(k,...a)=>{const r=f(k,...a);if(CUT[k])CUT[k].word=1;return r}}
const small=document.createElement('canvas');small.width=300;small.height=480;
function bounds(s){const c=guard(small.getContext('2d',{willReadFrequently:true})),keep=ctx;let x0=300,y0=480,x1=0,y1=0;ctx=c;
 for(const u of[.18,.4,.6,.8,.96]){c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,300,480);c.setTransform(.25,0,0,.25,15,0);c.save();drawArt(s,u*s.d,true);c.restore();c.setTransform(1,0,0,1,0,0);
  const d=c.getImageData(0,0,300,480).data;for(let y=0;y<480;y++)for(let x=0;x<300;x++)if(d[(y*300+x)*4+3]>90){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}}
 ctx=keep;if(x1<=x0)return[90,240,900,840];const m=16;return[Math.max(-60,(x0-15)*4-m),Math.max(0,y0*4-m),Math.min(1140,(x1-14)*4+m),Math.min(1800,(y1+1)*4+m)]}
function bgOf(s){const c=small.getContext('2d'),keep=ctx;ctx=c;c.setTransform(.25,0,0,.25,0,0);c.save();drawArt(s,s.d*.5,false);c.restore();ctx=keep;c.setTransform(1,0,0,1,0,0);const p=c.getImageData(6,40,1,1).data;return[p[0],p[1],p[2]]}
const SHEETS=[['s_sky',[76,188,252]],['s_sky',[191,230,254]],['s_burst2',[252,220,4]],['s_red',[244,4,20]],['s_night',[11,33,56]],['s_ink',[8,8,10]],['s_cream',[254,238,213]],['s_kraft',[200,154,102]],['s_kraft',[148,84,52]],['s_orange',[255,64,7]],['s_grid',[190,200,210]]];
const HERO={s_sky:['red','yellow'],s_skyb:['yellow','red'],s_burst:['red','paper'],s_burst2:['red','paper'],s_red:['yellow','paper'],s_night:['yellow','red'],s_ink:['yellow','red'],s_cream:['red','sky'],s_kraft:['yellow','red'],s_orange:['yellow','paper'],s_grid:['red','sky'],s_ging:['yellow','red']};
// ---- words: runs of plain words become small caps, key words become big cut letters or slabs
function lettering(s,key,maxW,sheet){
 const cols=HERO[sheet];let n=0,heroN=0;const toks=[];
 for(const g of s.groups){let run=null;for(const q of g.q){if(q.hot){run=null;toks.push({hot:1,s:q.s.toUpperCase(),t:q.t0-.04,t1:q.t1,g})}else{if(!run){run={s:q.s.toUpperCase(),t:q.t0-.04,t1:q.t1,g};toks.push(run)}else{run.s+=' '+q.s.toUpperCase();run.t1=q.t1}}}}
 // join neighbours: plain + plain
 for(let i=1;i<toks.length;i++)if(!toks[i].hot&&!toks[i-1].hot&&toks[i-1].s.length+toks[i].s.length<17){toks[i-1].s+=' '+toks[i].s;toks[i-1].t1=toks[i].t1;toks.splice(i--,1)}
 const hot=toks.filter(k=>k.hot),best=(REEL.hero||{})[s.id],h0=hot.find(k=>best&&k.s.includes(best))||hot.slice(-1)[0];
 const fix=x=>x.replace(/'/g,'\u2019').replace(/(^|\s)"/g,'$1\u201C').replace(/"/g,'\u201D').replace(/[?.]\*/,'?');
 toks.forEach((k,i)=>{k.n=key+'w'+i;const x=fix(k.s);
  if(k===h0){hero(k.n,x,Math.min(maxW,140+x.length*150),x.length<5?230:x.length<8?200:165,C[cols[0]]);k.a='slam';k.own=x.length>4;k.r=heroN++%2?2.5:-2.5}
  else if(k.hot){(n++%2&&x.length<11)?hero(k.n,x,Math.min(maxW*.8,x.length*105),140,C[cols[1]]):slab(k.n,x,x.length>12?92:112);k.a='slam';k.r=n%2?-2:2.2}
  else{x.length>12?strip(k.n,x,74,n%2?C.paper:C.sky,C.ink):cap(k.n,x,86);k.a='wipe';k.r=(rnd(i+toks.length)-.5)*3}
  k.w=CUT[k.n].w;k.h=CUT[k.n].h;if(k.w>maxW){k.h*=maxW/k.w;k.w=maxW}});
 // rows, then pages
 const rows=[];let row=null;for(const k of toks){if(!row||row.w+k.w-14>maxW||(k.own&&row.w>maxW*.42)||row.full){row={k:[],w:0,h:0};rows.push(row)}row.k.push(k);row.w+=k.w-(row.k.length>1?14:0);row.h=Math.max(row.h,k.h);if(k.own&&k.w>maxW*.7)row.full=1}
 return rows}
const DECO=[];
function decos(){const d=(n,w,h,f)=>{still_(n,w,h,f);DECO.push(n)};
 d('dStar',230,230,()=>at(115,115,1,8,()=>star(0,0,92,C.yellow,9,9,.55)));d('dBang',210,240,()=>at(105,120,1,-6,()=>{star(0,0,96,C.red,9,9,.6);text('!',0,6,104,S9)}));
 d('dBolt',190,260,()=>P('M110,18 L36,138 L88,138 L62,240 L156,104 L102,104 L140,18Z',C.yellow,9));d('dEye',250,190,()=>{E(125,95,104,70,S9,9);E(140,95,34,38,C.ink,0);E(152,82,10,10,S9,0)});
 d('dArrow',250,190,()=>at(125,95,1,-8,()=>P('M-100,-26 H20 V-66 L104,0 L20,66 V26 H-100Z',C.red,9)));d('dAsk',220,230,()=>{const p=P('M28,24 H192 V150 H118 L78,204 L82,150 H28Z',S9,9);text('?',110,92,104,C.red)});
 d('dDots',240,240,()=>{const p=E(120,120,102,102,C.sky,9);clip(p,()=>dotsC(20,20,200,200,20,C.skyD,(u,v)=>v*1.2-.15))})}
const still_=(n,w,h,draw,o={})=>CUT[n]={w,h,draw,b:11,...o};
function label(n,a,b){probe.font='800 36px Body';const w=probe.measureText(b).width+(a?122:52);CUT[n]={w:w+8,h:78,b:0,draw(){P(`M4,6 L${w},4 l-9,11 9,11 -9,11 9,11 -9,11 9,12 L4,74Z`,C.paper,4);if(a){R(4,5,88,69,0,C.ink,0);text(a,48,41,30,C.paper,{font:'Body',weight:800})}text(b,a?106:26,41,36,C.ink,{align:'left',font:'Body',weight:800})}}}
// ---- stations
function build(){decos();const S=[];let last='';
 const DIR=[[0,-700],[900,0],[0,700],[-900,0]];
 LISTC.forEach((s,i)=>{const o=(REEL.shots||{})[s.id]||{},key=s.id,cut=!o.panel;let sheet=o.sheet;
  if(!sheet){const[r,g,b]=bgOf(s);sheet=SHEETS.map(([n,c])=>[n,Math.hypot(r-c[0],g-c[1],b-c[2])]).sort((a,b)=>a[1]-b[1])[0][0]}
  if(sheet===last)sheet={s_sky:'s_skyb',s_burst2:'s_burst',s_night:'s_ink',s_ink:'s_night',s_red:'s_burst2',s_cream:'s_ging',s_kraft:'s_grid',s_skyb:'s_sky',s_burst:'s_red',s_orange:'s_burst2',s_grid:'s_kraft',s_ging:'s_cream'}[sheet];last=sheet;
  const maxW=o.maxW||850,rows=lettering(s,key,maxW,sheet);
  // pages of words when a line is long
  const lim=o.lim||(s.big?430:640);const pages=[[]];let hh=0;for(const r of rows){if(hh+r.h*.9>lim&&pages.at(-1).length){pages.push([]);hh=0}pages.at(-1).push(r);hh+=r.h*.9}
  if(pages.length>1&&pages.at(-1).reduce((a,r)=>a+r.h*.9,0)<170&&pages.at(-2).length>1)pages.at(-1).unshift(pages.at(-2).pop());
  const hw=Math.max(...pages.map(p=>p.reduce((a,r)=>a+r.h*.9,0)),0);
  PHOTO_USED(true);let[x0,y0,x1,y1]=o.box||bounds(s);const creds=o.credit||PHOTO_USED(false,s);
  const aw=x1-x0,ah=y1-y0,top=880-(s.src?84:0)-(creds.length?creds.length*78:0),bot=-790,sc=o.s||Math.min(1.22,1120/aw,(top-bot-hw+30)/ah),A=key+'art';
  CUT[A]={w:aw,h:ah,live:1,b:cut?12:0,panel:cut?null:ah>aw?'m1':'m0',draw(t){ctx.translate(-x0,-y0);drawArt(s,t-s.t0,cut)}};
  const H=ah*sc,up=o.words==='top';let ya,yw;const free=Math.max(0,top-bot-hw-H);
  if(up){yw=top-free*.3;ya=yw-hw-H/2+20-free*.3}else{ya=top-H/2-free*.35;yw=ya-H/2+14-free*.25}
  const e=[[sheet,(rnd(i)-.5)*60,up?-60:60,1330,{h:1560,r:(rnd(i+4)-.5)*9}]];
  const band=['tr2','tb1','tw0','tr0','tb0','tw2'][i%6];e.push([band,20,yw-hw*.5,1400,{r:(i%2?-1:1)*(4+rnd(i)*4),h:Math.min(420,hw*.8+90)}]);
  const dn=DIR[i%4];
  if(!REEL.calm&&(ah<aw*1.25||sc<.9)){const a=DECO[(i*2)%7],b=DECO[(i*2+3)%7];e.push([a,-470,ya+H*.42,0,{r:-12,t:s.t0+.16,a:'pop',z:10}],[b,470,ya-H*.36,0,{r:11,t:s.t0+.28,a:'pop',z:10}])}
  e.push([A,(((x0+x1)/2-540)*sc*(o.cx==null?1:0))+(o.dx||0),ya+(o.dy||0),aw*sc,{r:cut?(i%2?-1:1)*.8:(i%2?-1.8:1.8),z:45,...(i?{t:s.t0-.08,a:'slide',fx:dn[0],fy:dn[1],d:.36}:{})}]);
  pages.forEach((p,pi)=>{const end=pages[pi+1]?pages[pi+1][0].k[0].t:null;const ph=p.reduce((a,r)=>a+r.h*.9,0);let y=yw-(hw-ph)/2;
   p.forEach((r,ri)=>{let x=-28-r.w/2+(ri%2?22:-22)*(r.w<maxW*.8?1:0);const cy=y-r.h*.45;for(const k of r.k){e.push([k.n,x+k.w/2,cy+(k.hot?0:6),k.w,{r:k.r,t:k.t,a:k.a,d:k.a==='wipe'?Math.min(.3,Math.max(.14,k.t1-k.t)):.26,z:k.hot?115:95,...(end?{end}:{})}]);x+=k.w-14}y-=r.h*.9})});
  let ly=905;if(s.src){label(key+'src','SRC',s.src);const w=Math.min(CUT[key+'src'].w,860);e.push([key+'src',-505+w/2,ly,w,{r:-1,z:60,...(i?{t:s.t0-.1,a:'slide',fx:-500,d:.3}:{})}]);ly-=84}
  creds.forEach((c,j)=>{label(key+'c'+j,'',c);const w=CUT[key+'c'+j].w*.86;e.push([key+'c'+j,505-w/2,ly,w,{r:.8,z:60}]);ly-=74});
  const q=i%4,cx=Math.floor(i/2)*1750,cy=(q===0||q===3)?0:-2250,big=s.d<1.5?.03:.07;
  S.push({T:i?s.t0:0,at:[cx+(rnd(i+7)-.5)*160,cy+(rnd(i+3)-.5)*200],cam:i%2?[[0,-14,1,(rnd(i)-.5)*3],[0,14,1+big,(rnd(i+1)-.5)*3]]:[[0,14,1+big,(rnd(i)-.5)*3],[0,-10,1,(rnd(i+1)-.5)*3]],e})});
 if(REEL.patch)REEL.patch(S);return S}
// photos seen in a shot -> credit slips
const USED=new Set();
function PHOTO_USED(reset,s){if(reset){USED.clear();if(isA)PHOTO.used.clear();return}
 if(isA)return[...PHOTO.used].map(k=>PHOTO.credit[k].join(', ').replace('PHOTO ','Photo: '));return s&&s.credit?[s.credit.join(', ').replace('PHOTO ','Photo: ')]:[]}
