// Talking reels: two characters side by side in one drawn place, both with moving mouths. Comic cartoon look (Short 6's draw.js + kit.js, read only).
// A reel file calls TALK({who:{line:'O'|'N'}, say:{line:'Two words|hot* word'}, cam:{line:[x,y,zoom from,zoom to]}, owner:{line:{...}}, nudge:{line:state}, load:[stickers], back(T), front(T), over(T), cues(W)})
var STN=[],CUES=[],TK,WHO={},IM={};
const TALK=o=>{TK=o},soft=(t,a,d=.6)=>1-(1-clamp((t-a)/d))**3;
const WT=c=>{const[a,b]=c.split(':'),l=TL.lines.find(q=>q.id===a);if(!l)throw Error('no line '+a);const w=l.words[+(b||0)];if(!w)throw Error('no word '+c);return w.t0-.05};
const art=(k,h,o={})=>{const i=IM[k],s=h/i.height;at(o.x||0,o.y||0,[(o.flip?-1:1)*s,s],o.r||0,()=>ctx.drawImage(i,-i.width/2,-i.height/2))};
async function talkLoad(load){for(const f of['900 40px Sign','900 40px Cap','800 40px Body'])await document.fonts.load(f);
 const J=await(await fetch(REEL.dir+'voice/'+REEL.v+'.json',{cache:'no-store'})).json(),V=await(await fetch(REEL.dir+'voice/'+REEL.v+'.vis.json',{cache:'no-store'})).json(),G=await(await fetch(REEL.dir+'img/ghost/ghost.json',{cache:'no-store'})).json();
 TOTAL=J.end;TL={lines:J.lines.map(l=>({id:l.id,t0:l.t0,end:l.t1,words:l.words.map(([w,a,b])=>({w,t0:a,t1:b}))})),words:[],vis:V};SHORT.say=TK.say;buildCaptions();Object.assign(GS,G);
 for(const c of CAPS){c.b=Math.min(c.b,c.last+.75);const l=TL.lines.findIndex(q=>q.id===c.line),n=TL.lines[l+1];if(n)c.b=Math.min(c.b,n.t0-.04)}
 CAPS[0].a=-1;CAPS[0].q[0].t0=-1;CAPS.at(-1).b=TOTAL+1;
 await Promise.all([...new Set(Object.values(TK.nudge))].flatMap(s=>['closed','mbp','small','wide','O','teeth','fv','blink'].map(async m=>GI[s+'_'+m]=await load(REEL.dir+'img/ghost/'+s+'_'+m+'.webp'))).concat(TK.load.map(async k=>IM[k]=await load(REEL.dir+'img/cut/'+k+'.png'))));
 ctx=document.getElementById('c').getContext('2d');TL.lines.forEach((l,i)=>l.T=i?l.t0-.05:0);STN=TL.lines.map((l,i)=>[l.T,(TL.lines[i+1]||{T:TOTAL}).T]);CUES=TK.cues(WT);REEL.turns=TK.turns(WT)}
const lineAt=T=>{let i=TL.lines.length-1;while(i&&T<TL.lines[i].T-1e-4)i--;return i};
const speaking=(T,l)=>T>=l.t0-.03&&T<l.end+.03;
// a value that eases from the previous line's to this line's
const eased=(i,T,get,d=.4)=>{const b=get(TL.lines[i].id);if(!i)return b;const a=get(TL.lines[i-1].id),u=soft(T,TL.lines[i].T+.02,d),m=(x,y)=>Array.isArray(y)?y.map((q,k)=>typeof q=='number'&&typeof x?.[k]=='number'?lerp(x[k],q,u):q):lerp(x,y,u);return m(a,b)};
const still_=(k,w,h,z,fn)=>{let c=KC[k];if(!c){c=KC[k]=document.createElement('canvas');c.width=w*z;c.height=h*z;const q=ctx;ctx=c.getContext('2d');ctx.scale(z,z);fn();ctx=q}return c};
// ---------- the owner: our own cartoon cast + hat, moustache and a mouth that follows the voice. origin = base of the neck
const mouthO=(m,x,y)=>{const o=(rx,ry,teeth,tongue)=>{const q=E(x,y+ry*.45,rx,ry,'#3A0A0C',7);clip(q,()=>{if(tongue)E(x,y+ry*1.25,rx*.75,ry*.6,C.red,0);if(teeth)R(x-rx,y-ry,rx*2,ry*.85,0,'#FFF9EC',0)})};
 if(m=='wide')o(34,21,1,1);else if(m=='O')o(17,20,0,1);else if(m=='small')o(21,12,0,1);else if(m=='teeth')o(29,13,1,0);else if(m=='fv')o(24,9,1,0);else if(m=='shock')o(26,30,0,1);else if(m=='smile')L(`M${x-34},${y-4} q34,30 68,0`,8);else if(m=='frown')L(`M${x-24},${y+12} q24,-20 48,0`,8);else L(`M${x-20},${y+3} q20,7 40,0`,8)};
// (TK.kind==seller: the new seller in reel 19 is a variant of this one)
// another shop owner (TK.kind=='shop'): no hat, no moustache, round glasses, green apron
function shopOwner(x,y,s,T,q,talk){const l=q.look,b=(T+1.1)%3.7<.13&&!q.wide_?1:0,m=talk?mouthAt(T):q.rest||'closed';
 person({x,y:y+3*sin(T*1.7),s,legs:false,...(TK.kind=='seller'?{skin:C.skin[3],hair:'bun',top:C.red,topD:C.redD}:{skin:C.skin[1],hair:'curls',top:C.yellow,topD:C.yellowD}),noneck:false,mouth:'none',look:l,brow:q.brow,lid:q.lid<.03?0:q.lid,wide:q.wide,blink:b,tilt:q.tilt+(talk?1.8*sin(T*4.1):0),armL:q.armL,armR:q.armR,
 print:()=>{P('M-60,44 H60 L74,330 H-74Z',TK.kind=='seller'?C.navy:'#3f7d4a',8);L('M-58,46 L-52,-10',14);L('M58,46 L52,-10',14)},headgear:()=>{mouthO(m,l[0]*8,-46+(m=='closed'||m=='mbp'?0:2))}})}
function owner(x,y,s,T,q,talk){const l=q.look,b=(T+1.1)%3.7<.13&&!q.wide_?1:0,mv=talk?1:0,m=talk?mouthAt(T):q.rest||'closed';
 person({x,y:y+3*sin(T*1.7),s,legs:false,skin:C.skin[0],hair:'short',hairCol:C.ink,top:CR,topD:C.creamDD,noneck:false,mouth:'none',look:l,brow:q.brow,lid:q.lid<.03?0:q.lid,wide:q.wide,blink:b,tilt:q.tilt+mv*1.8*sin(T*4.1),armL:q.armL,armR:q.armR,
 print:()=>{P('M-60,44 H60 L74,330 H-74Z','#2A2F36',8);L('M-58,46 L-52,-10',14);L('M58,46 L52,-10',14)},
 headgear:()=>{const X=l[0]*8;mouthO(m,X,-46+(m=='closed'||m=='mbp'?0:2));
  const lift=(m=='wide'||m=='shock'?-7:m=='O'?-4:0);P(`M${X},${-84+lift} C${X-22},${-100+lift} ${X-58},${-86+lift} ${X-72},${-62+lift} C${X-84},${-48+lift} ${X-104},${-54+lift} ${X-104},${-72+lift} C${X-116},${-40+lift} ${X-78},${-30+lift} ${X-52},${-44+lift} C${X-30},${-52+lift} ${X-14},${-60+lift} ${X},${-66+lift} C${X+14},${-60+lift} ${X+30},${-52+lift} ${X+52},${-44+lift} C${X+78},${-30+lift} ${X+116},${-40+lift} ${X+104},${-72+lift} C${X+104},${-54+lift} ${X+84},${-48+lift} ${X+72},${-62+lift} C${X+58},${-86+lift} ${X+22},${-100+lift} ${X},${-84+lift}Z`,C.ink,5);
  at(0,-(q.hat||0),1,(q.hat||0)*.12,()=>{const h=P('M-96,-196 L-104,-268 C-176,-276 -170,-372 -92,-362 C-74,-424 40,-430 66,-370 C150,-388 178,-288 104,-268 L96,-196 Q0,-216 -96,-196Z',CR,9);clip(h,()=>dots(-170,-420,340,240,13,C.creamDD,(u,v)=>v*1.0-.2+(1-u)*.25));L('M-46,-272 q-8,-24 2,-44',6,C.creamDD);L('M40,-274 q10,-24 0,-46',6,C.creamDD)})}})}
function drawTalk(T){const i=lineAt(T),l=TL.lines[i],id=l.id,end=STN[i][1],u=clamp((T-l.T)/(end-l.T)),[fx,fy,z0,z1]=TK.cam[id],z=lerp(z0,z1,u*(2-u)),who=TK.who[id],on=speaking(T,l);CUR={T,t0:l.T};
 ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.filter='none';SK=false;ctx.imageSmoothingQuality='high';fillBg(C.ink);
 ctx.save();ctx.translate(540,960);ctx.scale(z,z);ctx.translate(-fx,-fy);TK.back(T,id,i);
 const G=k=>eased(i,T,n=>TK.owner[n]?.[k]??TK.base[k]),q={look:G('look'),brow:G('brow'),lid:G('lid'),wide:G('wide'),tilt:G('tilt'),armL:G('armL'),armR:G('armR'),hat:G('hat'),rest:(TK.owner[id]||{}).rest,wide_:(TK.owner[id]||{}).wide>1.2};
 (TK.kind=='shop'||TK.kind=='seller'?shopOwner:owner)(...TK.ownerAt,T,q,who=='O'&&on);
 nudge(TK.nudge[id],...TK.nudgeAt,{flip:1,s:TK.nudgeS,shadow:false,hop:0,talk:who=='N'&&on,seed:.7,r:who=='N'&&on?1.2*sin(T*3.7):0});
 TK.front(T,id,i);ctx.restore();
 if(TK.src[id]){const same=TK.src[TL.lines[i-1]?.id]===TK.src[id];ctx.save();ctx.globalAlpha=same?1:soft(T,l.T+.15,.4);source(TK.src[id]);ctx.restore()}
 captions(T,{capX:who=='O'?390:600,capW:640,capY:TK.capY,capSize:104});
 ctx.setTransform(1,0,0,1,0,0);finish()}
