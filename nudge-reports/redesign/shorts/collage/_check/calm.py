def sub(p,prs):
    s=open(p,encoding='utf8').read()
    for a,b in prs:
        assert s.count(a)==1,(p,a[:70],s.count(a));s=s.replace(a,b)
    open(p,'w',encoding='utf8').write(s)
# loader: calm by default, ?busy = the first look. Calm softens the old helpers while loading; the files themselves stay untouched
sub('preview.html',[("window.REEL={name:N0,","window.REEL={calm:!Q0.has('busy'),name:N0,"),
("for(const f of[...J0,","""const SOFT=s=>s.replace(/const outBack = .*?;(?= \\/\\/|\\r?\\n)/,'const outBack = u => 1 - (1 - clamp(u)) ** 3;')
 .replace(/const spring = .*?;(?=\\r?\\n)/,'const spring = (u, f = 9, d = 6) => u <= 0 ? 0 : 1 - Math.exp(-d * u);')
 .replace(/const bump = .*?;(?=\\r?\\n)/,'const bump = (t, t0, d = .35) => t < t0 || t > t0 + d * 1.6 ? 0 : .22 * sin((t - t0) / (d * 1.6) * Math.PI) ** 2;')
 .replace(/const wobble = .*?;(?=\\r?\\n)/,'const wobble = () => 0;')
 .replace(/outBack\\(\\(t - t0\\) \\/ dur, k\\)/g,'outBack((t - t0) / (dur * 1.8), k)').replace(/lerp\\(2\\.2, 1, eOut/g,'lerp(1.12, 1, eOut')
 .replace(/\\b(sin|cos)\\(t \\* (\\d+(?:\\.\\d+)?)/g,(m,f,n)=>f+'(t * '+(n>=10?0:n>3?+(n*.4).toFixed(2):n));
const INL=u=>{const x=new XMLHttpRequest();x.open('GET',u,false);x.send();if(x.status!==200)throw Error('missing '+u);document.write('<script>'+SOFT(x.responseText).replace(/<\\/script/g,'<\\\\/script')+'<\\/script>')};
if(REEL.calm)for(const f of J0)INL(f);
for(const f of[...(REEL.calm?[]:J0),""")])
# mascot at 30 drawings a second, decoded only around the moment being shown
sub('kit/auto.js',[("setup();const GF=await J(REEL.dir+'gf.json');","setup();const CF=REEL.calm?30:12,GF=await J(REEL.dir+(REEL.calm?'gf30.json':'gf.json'));"),
("b=await(await fetch(REEL.dir+`g/${k}.bin`)).blob()","b=await(await fetch(REEL.dir+`${REEL.calm?'g30':'g'}/${k}.bin`)).blob()"),
("GB[k]={z:g.z,s:g.s,f:await Promise.all(g.f.map(async([q,o,n,ax,ay])=>({k:q,ax,ay,img:await createImageBitmap(b.slice(o,o+n,'image/webp'))})))}}","GB[k]={z:g.z,s:g.s,f:await Promise.all(g.f.map(async([q,o,n,ax,ay],i)=>{const keep=!REEL.calm||i%12===0,get=()=>createImageBitmap(b.slice(o,o+n,'image/webp'));return{k:q,ax,ay,keep,get,img:keep?await get():null}}))}}\n  window.__prep=(t,ahead=1)=>{if(!REEL.calm)return;const k=Math.floor(t*30+.01),w=[];for(const n in GB)for(const q of GB[n].f){const d=q.k-k;if(d>=-1&&d<=ahead){if(!q.img&&!q.p)q.p=q.get().then(i=>{q.img=i;q.p=null});if(q.p)w.push(q.p)}else if(q.img&&!q.keep&&(d<-8||d>ahead+8)){q.img.close();q.img=null}}return Promise.all(w)};"),
("k=Math.floor(T*12+.001);let f=L[0];for(const q of L)if(","k=Math.floor(T*CF+.001);let f=L[0];for(const q of L)if(q.img&&"),
("const small=document.createElement('canvas');","for(const n of['cap','slab','hero','strip']){const f=window[n];window[n]=(k,...a)=>{const r=f(k,...a);if(CUT[k])CUT[k].word=1;return r}}\nconst small=document.createElement('canvas');"),
("  if(ah<aw*1.25||sc<.9){","  if(!REEL.calm&&(ah<aw*1.25||sc<.9)){")])
sub('kit/board.js',[("await loadReel(load);const S=build(),TOTAL=TOTAL_;","""await loadReel(load);const S=build(),TOTAL=TOTAL_,CALM=!!REEL.calm;
// Calm motion (default since 2026-12-23, owner: fewer moving parts, smoother). After the GSAP presets: power3.out entrances of about .45 s with small travel, no overshoot,
// one slow push per scene, pages gliding one way. What belongs to a scene is already on the page when it arrives; only words and later story beats come in.
if(CALM)S.forEach((s,i)=>{s.at=[i*1350,0];s.cam=[[0,0,1,0],[0,0,1.03,0]];s.e=s.e.filter(e=>!/^(ring|under)/.test(e[0])&&!(REEL.drop||[]).includes(e[0]));
 for(const e of s.e){const o=e[4]=e[4]||{};if(CUT[e[0]]?.word){o.a=o.a=='slam'?'big':'in';o.r=(o.r||0)*.4}else{o.r=(o.r||0)*.6;if(o.t!=null&&o.t<=s.T+.45)delete o.t;else if(o.t!=null)o.a='in'}}});"""),
(" s.e.push([i%2?'tb2':'tw2',"," if(!CALM)s.e.push([i%2?'tb2':'tw2',"),
("function view(t){let i=S.length-1;while(i&&S[i].T>t)i--;","""const G0=.38,G1=.32,glide=x=>x*x*x*(x*(x*6-15)+10);
function calmView(t){let i=S.length-1;while(i&&S[i].T-G0>t)i--;const P=j=>{const s=S[j];return[s.at[0],s.at[1],1+.03*cl((t-s.T+G0)/(s.end-s.T+G0+G1)),0]};const p=P(i);if(!i||t>S[i].T+G1)return p;const k=glide(cl((t-S[i].T+G0)/(G0+G1)));return P(i-1).map((v,q)=>mix(v,p[q],k))}
function view(t){if(CALM)return calmView(t);let i=S.length-1;while(i&&S[i].T>t)i--;"""),
(" vec2 g=floor(v*vec2(120.,213.)+floor(t*12.)*vec2(7.,3.));c+=step(.9994,h(g))*.14;","${CALM?'':' vec2 g=floor(v*vec2(120.,213.)+floor(t*12.)*vec2(7.,3.));c+=step(.9994,h(g))*.14;'}"),
("*13.)-.5)*.05;","*13.)-.5)*${CALM?'.022':'.05'};"),
("const k=Math.floor(t*12+l.ph);if(k==l.k&&!jump)continue;l.k=k;printCut(l.c,Math.max(0,(k-l.ph)/12+.04),Q)","const F=CALM?(QS.has('bare')?30:20):12,ph=CALM?0:l.ph,k=Math.floor(t*F+ph+.001);if(k==l.k&&!jump)continue;l.k=k;printCut(l.c,Math.max(0,(k-ph)/F+(CALM?0:.04)),Q)"),
("s.g.visible=t>s.T-.3&&t<s.end+.3);reprint(t);","s.g.visible=t>s.T-(CALM?.4:.3)&&t<s.end+(CALM?.34:.3));if(CALM&&!QS.has('bare'))__prep?.(t,18);reprint(t);"),
("if(l<0||t>o.end+.12){","if(l<(CALM?-.06:0)||t>o.end+(CALM?0:.12)){"),
("   if(o.a=='slam'){","   if(CALM){const q=out3((l+.06)/.45);al=ss(0,1,(l+.06)/.22);y-=(1-q)*28;if(o.a=='big')k=mix(.95,1,q)}\n   else if(o.a=='slam'){"),
("  if(t>o.end){const q=","  if(CALM&&o.end!=null)al*=1-ss(o.end-.16,o.end,t);else if(t>o.end){const q="),
("  if(!o.soft)r+=.35*","  if(!o.soft&&!CALM)r+=.35*"),
])
sub('kit/pack.py',[("if len(sys.argv)>1:\n    for n in sys.argv[1:]:","A30='--30' in sys.argv;STEP=1 if A30 else 2.5                        # --30 = every drawing (calm motion), into g30\nif len(sys.argv)>1:\n    for n in [a for a in sys.argv[1:] if a!='--30']:"),
("O=ROOT/'reels'/n/'g'","O=ROOT/'reels'/n/('g30' if A30 else 'g')"),("range(math.ceil(ns[0]/2.5),int(ns[-1]/2.5)+1)","range(math.ceil(ns[0]/STEP),int(ns[-1]/STEP)+1)"),("abs(q-k*2.5)","abs(q-k*STEP)"),("(O.parent/'gf.json')","(O.parent/('gf30.json' if A30 else 'gf.json'))"),("method=4","method=2 if A30 else 4")])
sub('kit/render.py',[("&bare'","&bare'+BUSY"),("ROOT=Path(__file__).resolve().parents[1]\n","ROOT=Path(__file__).resolve().parents[1];BUSY='&busy' if '--busy' in sys.argv else ''\n"),
('"([a,b])=>{const c=','"async([a,b])=>{const c='),("{__draw(i/30);","{await window.__prep?.(i/30);__draw(i/30);"),
("k=int(sys.argv[2]) if len(sys.argv)>2 else 3","k=int(sys.argv[2]) if len(sys.argv)>2 and sys.argv[2].isdigit() else 3"),
("f'{n}.mp4'","(f'{n}.mp4' if BUSY else f'{n}-calm.mp4')")])
