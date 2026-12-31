import re,json
from pathlib import Path
from PIL import Image
C=Path('../../experiments/ref-styles-2026-12-23/style-c-comic-collage')
Path('kit/tex.js').write_text('window.TEX='+json.dumps({p.stem:list(Image.open(p).size) for p in Path('kit/tex').glob('*.png')})+';')
co=(C/'src/comic.js').read_text(encoding='utf8');bo=(C/'src/board.js').read_text(encoding='utf8');wo=(C/'src/words.js').read_text(encoding='utf8')
words=re.search(r'window\.WORDS=(\[\[.*?\]\]);',wo,re.S).group(1)
a=co.index('function build(){');b=co.index('// ---- printing a cut-out');body=co[a:b].replace('function build()','function pictures()')
body=re.sub(r"\n still\('nend'.*?\}\n","}\n",body,flags=re.S)
s0=bo.index('const S=[');s1=bo.index('// ---------- renderer');S=bo[s0:s1].replace('const S=','const OLD=')
js='''// Short 1: the stations made by hand for the approved Style C sample, moved onto the full 47.7 s timing. The four shots the sample left out are automatic.
Object.assign(REEL,{hero:{},shots:{s09:{panel:1},s11:{panel:1},s15:{panel:1}},patch(ST){
const WORDS='''+words+''';
const from=t=>t<21.5333?t:t<43?t-11.5:t-14.7667;
const wd=(w,n=0)=>WORDS.filter(x=>x[0].toLowerCase().replace(/[^a-z']/g,'')===w)[n][1]-.04,W=wd;
const wrap=(n,w,h,draw,o)=>CUT[n]={w,h,b:12,...o,draw(t){T=t;SRC=t;draw(from(t))}};
const live=(n,w,h,draw,o={})=>wrap(n,w,h,draw,{live:1,...o}),still=(n,w,h,draw,o={})=>wrap(n,w,h,draw,o);
const panel=(n,id,m,y0)=>{const h=m==='m0'?860:1160,s=LIST.find(q=>q.id===id);CUT[n]={w:1000,h,live:1,panel:m,draw(t){const z=1000/1080;T=t;SH.cue={[id]:s.cues};ctx.save();ctx.scale(z,z);ctx.translate(0,-y0);SH[id](Math.max(0,t-s.t0),s.d);ctx.restore()}}};
'''+body+'''pictures();
'''+S+'''
const TO=['s01','s02','s03','s04','s05','s06','s07','s08','s12','s13','s14','s16'];
OLD.slice(0,12).forEach((o,i)=>{const k=i<8?0:i<11?11.5:14.7667,j=LIST.findIndex(q=>q.id===TO[i]),n=ST[j];
 for(const e of o.e)for(const f of['t','end','fall','snip'])if(e[4]&&e[4][f]!=null)e[4][f]+=k;
 n.cam=o.cam;n.e=o.e});
ST.splice(LIST.findIndex(q=>q.id==='s17'),1);
}});
'''
Path('reels/preview1/reel.js').write_text(js,encoding='utf8')
