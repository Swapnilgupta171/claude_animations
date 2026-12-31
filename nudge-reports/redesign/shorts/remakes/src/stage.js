// Scene builder for the remakes. A reel file calls REELDEF(W => [scene, ...]).
// scene = {at:'c' | 'c:3' (line c, word 3), sheet, band, src, hot:'words to shout', hero:'the biggest one', top:1 (words above), parts:[p(x,y,w,h,draw,{t,mv,r,z,live,end})], sfx:[[t,id,dB]], turn:1}
// x,y = centre of the cut-out on the page (0,0 = middle of the frame, y up). draw(t) has its origin at the cut-out's centre, y down. t is always the reel's own clock.
let DEF,TLJ,IMG={};const REELDEF=f=>DEF=f,p=(x,y,w,h,draw,o={})=>({x,y,w,h,draw,...o});
const u01=(t,a,d=.5)=>clamp((t-a)/d),go=(t,a,d=.6)=>{const u=u01(t,a,d);return u*u*(3-2*u)},soft=(t,a,d=.6)=>1-(1-u01(t,a,d))**3;
const POSES={neutral:'01-neutral',curious:'02-curious',confused:'03-confused',skeptical:'04-skeptical',surprised:'05-surprised',thinking:'06-thinking',whisper:'07-whispering',aha:'08-aha',reveal:'09-the-reveal'};
async function loadReel(load){for(const f of['900 40px Sign','900 40px Cap','800 40px Body'])await document.fonts.load(f);
 TLJ=await(await fetch(REEL.dir+'voice/'+REEL.name+'.json',{cache:'no-store'})).json();window.TOTAL_=TLJ.end;
 for(const k in POSES)IMG[k]=await load('/nudge-reports/redesign/mascot/gen/B-poses/'+POSES[k]+'.png');
 const need=[...new Set([...(DEF+'').matchAll(/'(s\d\d_\d)'/g)].map(m=>m[1]))];await Promise.all(need.map(async k=>IMG[k]=await load(REEL.dir+'img/cut/'+k+'.png')));}
// Gemini sticker (img/cut/<k>.png), h tall, centred on 0,0. o: flip, x, y, r. sti() = a whole cut-out made of one sticker
const art=(k,h,o={})=>{const i=IMG[k],s=h/i.height;at(o.x||0,o.y||0,[(o.flip?-1:1)*s,s],o.r||0,()=>ctx.drawImage(i,-i.width/2,-i.height/2))},aw=(k,h)=>h*(IMG[k]?.width||1)/(IMG[k]?.height||1);
const sti=(x,y,k,h,o={})=>({x,y,w:null,h,k,draw:()=>art(k,h,o),b:0,...o,r:o.tilt||0});
// Nudge, h tall, centred on 0,0
const nud=(k,h=420,flip=1,x=0,y=0)=>{const i=IMG[k];at(x,y,[flip*h/i.height,h/i.height],0,()=>ctx.drawImage(i,-i.width/2,-i.height/2))};
const WT=c=>{const[a,b]=c.split(':'),l=TLJ.lines.find(q=>q.id===a);if(!l)throw Error('no line '+a);const w=l.words[b?+b:0];if(!w)throw Error('no word '+c);return w[1]-.05};
const HERO={s_sky:['red','yellow'],s_skyb:['yellow','red'],s_burst:['red','paper'],s_burst2:['red','paper'],s_red:['yellow','paper'],s_night:['yellow','red'],s_ink:['yellow','red'],s_cream:['red','sky'],s_kraft:['yellow','red'],s_orange:['yellow','paper'],s_grid:['red','sky'],s_ging:['yellow','red'],s_duvet:['red','yellow']};
const bare=w=>w.toLowerCase().replace(/[^a-z0-9$'.%]/g,'').replace(/\.$/,'');
function lettering(ws,s,key,maxW){const cols=HERO[s.sheet],hot=new Set((s.hot||'').split(' ').map(bare)),toks=[];let run=null,n=0;
 for(const[w,a,b]of ws){const S=w.toUpperCase().replace(/[.,]+$/,'').replace(/'/g,'\u2019').replace(/^"/,'\u201C').replace(/"$/,'\u201D').replace(/[.,]\u201D$/,'\u201D'),k=bare(w);
  if(hot.has(k)||bare(s.hero||'')===k){run=null;toks.push({hot:1,s:S,t:a-.04,t1:b,big:bare(s.hero||'')===k})}else if(run&&run.s.length+S.length<16){run.s+=' '+S;run.t1=b}else toks.push(run={s:S,t:a-.04,t1:b});if(/[.?!]"?$/.test(w)){run=null;toks.at(-1).stop=1}}
 for(let i=1;i<toks.length;i++)if(toks[i].hot&&toks[i-1].hot&&!toks[i-1].stop&&!toks[i].big&&!toks[i-1].big&&toks[i].s.length+toks[i-1].s.length<14){toks[i-1].s+=' '+toks[i].s;toks[i-1].t1=toks[i].t1;toks[i-1].stop=toks[i].stop;toks.splice(i--,1)}
 const h0=toks.find(k=>k.big)||toks.filter(k=>k.hot).slice(-1)[0];
 toks.forEach((k,i)=>{k.n=key+'w'+i;const x=k.s;
  if(k===h0){hero(k.n,x,Math.min(maxW,140+x.length*150),x.length<5?230:x.length<8?200:165,C[cols[0]]);k.own=x.length>4;k.r=-2}
  else if(k.hot){(n++%2&&x.length<11)?hero(k.n,x,Math.min(maxW*.8,x.length*105),140,C[cols[1]]):slab(k.n,x,x.length>12?92:112);k.r=n%2?-1.6:1.8}
  else{x.length>12?strip(k.n,x,74,n%2?C.paper:C.sky,C.ink):cap(k.n,x,86);k.r=(rnd(i+toks.length)-.5)*2}
  CUT[k.n].word=1;k.w=CUT[k.n].w;k.h=CUT[k.n].h;if(k.w>maxW){k.h*=maxW/k.w;k.w=maxW}});
 const rows=[];let row=null;for(const k of toks){if(!row||row.stop||row.w+k.w-14>maxW||(k.own&&row.w>maxW*.42)||row.full){row={k:[],w:0,h:0};rows.push(row)}row.k.push(k);row.w+=k.w-(row.k.length>1?14:0);row.h=Math.max(row.h,k.h);if(k.stop)row.stop=1;if(k.own&&k.w>maxW*.7)row.full=1}
 return rows}
function label(n,a,b){probe.font='800 36px Body';const w=probe.measureText(b).width+(a?122:52);CUT[n]={w:w+8,h:78,b:0,draw(){P(`M4,6 L${w},4 l-9,11 9,11 -9,11 9,11 -9,11 9,12 L4,74Z`,C.paper,4);if(a){R(4,5,88,69,0,C.ink,0);text(a,48,41,30,C.paper,{font:'Body',weight:800})}text(b,a?106:26,41,36,C.ink,{align:'left',font:'Body',weight:800})}}}
function build(){const D=DEF(WT),S=[];window.CUES=[];D.forEach((s,i)=>s.T=i?WT(s.at):0);const all=TLJ.lines.flatMap(l=>l.words);REEL.turns=D.filter(s=>s.turn).map(s=>s.T);
 D.forEach((s,i)=>{const key='s'+i,end=D[i+1]?D[i+1].T:TLJ.end,ws=s.quiet?[]:all.filter(w=>w[1]-.05>=s.T-1e-3&&w[1]-.05<end-1e-3),rows=lettering(ws,s,key,880),lim=s.lim||600;
  {const H=rows.reduce((a,r)=>a+r.h*.9,0);if(H>lim&&H<lim*1.35){const z=lim/H;for(const r of rows){r.w=(r.w)*z;r.h*=z;for(const k of r.k){k.w*=z;k.h*=z}}}}
  const pages=[[]];let hh=0;for(const r of rows){if(hh+r.h*.9>lim+2&&pages.at(-1).length){pages.push([]);hh=0}pages.at(-1).push(r);hh+=r.h*.9}
  const hs=pages.map(q=>q.reduce((a,r)=>a+r.h*.9,0)),hw=Math.max(...hs,0),yw=s.top?860:(s.wy??-215);
  const e=[[s.sheet,(rnd(i)-.5)*60,s.sy??80,1330,{h:s.sh||1560,r:(rnd(i+4)-.5)*7}]];
  if(!s.nob)e.push([s.band||['tr2','tb1','tw0','tr0','tb0','tw2'][i%6],20,s.by??(s.top?-640:yw-hw*.5),1400,{r:(i%2?-1:1)*(3+rnd(i)*3),h:Math.max(330,Math.min(520,hw*.8+90))}]);
  s.parts.forEach((q,j)=>{if(q.w==null)q.w=aw(q.k,q.h);const n=key+'p'+j,w=q.w+60,h=q.h+60;CUT[n]={w,h,b:q.b??11,live:q.live?1:0,draw(t){ctx.translate(w/2,h/2);q.draw(t,s)}};if(!q.live)CUT[n].t0=q.shot??0;
   e.push([n,q.x,q.y,w,{r:q.r||0,z:q.z??30+j*6,...(q.t!=null?{t:q.t}:{}),...(q.end!=null?{end:q.end}:{}),...(q.mv?{mv:q.mv}:{})}])});
  pages.forEach((pg,pi)=>{const E=pages[pi+1]?pages[pi+1][0].k[0].t:null;let y=yw-(hw-hs[pi])*(s.top?0:.5);
   pg.forEach((r,ri)=>{let x=-r.w/2+(ri%2?18:-18)*(r.w<700?1:0);const cy=y-r.h*.45;for(const k of r.k){e.push([k.n,x+k.w/2,cy+(k.hot?0:6),k.w,{r:k.r,z:k.hot?115:95,...(i||pi?{t:k.t,a:k.hot?'slam':'wipe'}:{}),...(E?{end:E}:{})}]);x+=k.w-14}y-=r.h*.9})});
  if(s.src){label(key+'src','SRC',s.src);const w=Math.min(CUT[key+'src'].w,900);e.push([key+'src',-500+w/2,905,w,{r:-1,z:60}])}
  if(s.note){label(key+'c0','',s.note);const w=CUT[key+'c0'].w*.9;e.push([key+'c0',505-w/2,s.src?820:905,w,{r:.8,z:60}])}
  if(i)CUES.push([s.T,s.turn?'whoosh-fast-soft':'foley-paper-slide',s.turn?-13:-17]);for(const c of s.sfx||[])CUES.push(c);
  S.push({T:s.T,at:[0,0],cam:[[0,0,1,0],[0,0,1,0]],e})});return S}
