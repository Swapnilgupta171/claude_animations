import re
p='kit/board.js';s=open(p,encoding='utf8').read()
def r(a,b):
    global s
    assert s.count(a)==1,(a[:80],s.count(a));s=s.replace(a,b)
r("// one slow push per scene, pages gliding one way. What belongs to a scene is already on the page when it arrives; only words and later story beats come in.",
  "// Scenes change with a clean cut on the word (never a sideways slide: the owner said it looked like a ppt). The camera slowly pushes in or pulls back, the main picture lands softly after the cut,\n// and at REEL.turns (two or three story turns) the camera pushes through into the next scene.")
r("s.at=[i*1350,0];s.cam=[[0,0,1,0],[0,0,1.03,0]];","s.at=[i*4000,0];let ln=0;")
r("if(o.t!=null&&o.t<=s.T+.45)delete o.t;else if(o.t!=null)o.a='in'}}});","if(o.t!=null&&o.t<=s.T+.45){if(i&&!/^(c_|.*src$|.*c\\d$)/.test(e[0])){o.t=s.T+.05*ln++;o.a='land'}else delete o.t}else if(o.t!=null)o.a='in'}}});")
a=s.index("const G0=.38");b=s.index("function view(t){if(CALM)")
s=s[:a]+"""const turn=j=>j>0&&j<S.length&&(REEL.turns||[]).some(q=>Math.abs(S[j].T-q)<.3);
// [zoom from, zoom to, y from, y to]: in, out, tilt up, in from below; no sideways moves
const MOVES=[[1,1.075,0,0],[1.08,1.005,10,0],[1.045,1.06,-34,26],[1,1.07,22,-10],[1.075,1.01,-16,8]];
function calmView(t){let i=S.length-1;while(i&&S[i].T>t)i--;const s=S[i],l=t-s.T,k=cl(l/(s.end-s.T)),[z0,z1,y0,y1]=MOVES[i%5],q=mix(k,k*k*(3-2*k),.5);let z=mix(z0,z1,q),y=mix(y0,y1,q);
 if(i)z*=turn(i)?1-.16*(1-out5(l/.7)):1+.035*(1-out3(l/.6));
 if(turn(i+1)){const u=cl(1-(s.end-t)/.34);z*=1+.42*u*u*u}
 return[s.at[0],s.at[1]+y,z,0]}
"""+s[b:]
r("s.g.visible=t>s.T-(CALM?.4:.3)&&t<s.end+(CALM?.34:.3));","s.g.visible=CALM?t>=s.T-1e-6&&t<s.end-1e-6||i==S.length-1&&t>=s.T:t>s.T-.3&&t<s.end+.3);")
r("if(CALM){const q=out3((l+.06)/.45);","if(CALM&&o.a=='land'){const q=out3((l+.02)/.6);k=mix(.93,1,q);y-=(1-q)*34;al=ss(0,1,(l+.05)/.1)}\n   else if(CALM){const q=out3((l+.06)/.45);")
open(p,'w',encoding='utf8').write(s)
q='reels/preview1/reel.js';t=open(q,encoding='utf8').read();assert t.count('Object.assign(REEL,{hero:{}')==1
open(q,'w',encoding='utf8').write(t.replace('Object.assign(REEL,{hero:{}','Object.assign(REEL,{turns:[10.72,33.03,43.7],hero:{}'))
