// Four paper notes held by Wren, built from the same folded cardstock.
import { ctx, eio, clamp } from '../../core/lib.js';
import { wall, sheet, P, PALETTES, setPalette, mix, shade, circlePath, ribbon, closedSmooth } from '../../core/paper.js';

const CREAM = '#F6D9C5';
const INK = '#5A2026';
const SCARF = '#C73E40';
const ease = (t,a,b) => eio(clamp((t-a)/(b-a),0,1));
const at = (x,y,r,fn) => {ctx.save();ctx.translate(x,y);ctx.rotate(r);fn();ctx.restore();};
const cut = (p,c,n,z=.4,s=1,extra={}) => sheet(p,c,{seed:n,z,shadowScale:s,...extra});
const path = (d,...args) => cut(new Path2D(d),...args);
const dot = (x,y,r,...args) => cut(circlePath(x,y,r),...args);
function rect(x,y,w,h,r,...args) {
  const p=new Path2D();p.roundRect(x,y,w,h,r);cut(p,...args);
}
function oval(x,y,rx,ry,...args) {
  const p=new Path2D();p.ellipse(x,y,rx,ry,0,0,Math.PI*2);cut(p,...args);
}
const hand=(d,n,z=.85)=>cut(new Path2D(d),'#F4D3BE',n,z,.72,{tex:'paper',grain:.48});
const both=fn=>{for(const f of [-1,1]){ctx.save();ctx.scale(f,1);fn();ctx.restore();}};

function scarf(x,y,r=0){
  at(x,y,r,()=>{
    for(let i=0;i<7;i++)rect(-80+23*i,158,13,57+(i%3)*4,5,SCARF,11+i,.55,.35);
    path('M-95 -164 Q0 -145 96 -163 L90 173 Q0 190 -83 173Z',SCARF,19,.56,.8);
    path('M-83 133 Q0 147 91 133 L90 153 Q0 165 -83 153Z',shade(SCARF,-.18),20,.58,.25);
  });
}

function plate(x,y,r,n){
  dot(x,y,r,shade(P.cream,-.12),n,.33);
  dot(x,y,r*.9,P.cream,n+1,.35,.36);
  dot(x,y,r*.76,mix(P.earth,P.cream,.55),n+2,.36,.35);
}
function cup(x,y,s,n){
  at(x,y,.33,()=>{
    ctx.scale(s,s);
    dot(0,0,151,mix(P.cream,P.earth,.2),n,.38);
    rect(79,-37,108,74,30,P.cream,n+1,.45);
    rect(123,-17,39,34,16,P.earth,n+2,.45,.2);
    dot(0,0,118,P.cream,n+3,.48,.5);
    dot(0,0,91,P.hair,n+4,.48,.35);
    dot(-5,-6,81,mix(P.hair,P.earth,.16),n+5,.49,.2);
  });
}

function dinner(){
  rect(-30,-120,1140,2180,25,P.wallLight,100,.22);
  rect(199,-115,682,2175,18,mix(P.wall,P.earth,.14),101,.27);
  for(const x of [213,854])rect(x,-115,7,2160,3,P.leaf[3],102,.28,.16);
  plate(534,640,340,105);
  cup(820,387,.90,110);
  at(161,687,-.07,()=>{
    rect(-54,-230,108,597,17,P.leaf[0],118,.37);
    rect(-18,-10,36,338,15,P.earth,120,.42);
    rect(-38,-134,76,146,24,P.earth,121,.42,.5);
    for(let i=0;i<4;i++)rect(-38+i*21,-201,12,103,4,P.earth,123+i,.42,.2);
  });
  at(935,787,.07,()=>{
    rect(-20,-147,40,379,15,P.earth,129,.42);
    path('M-19 -128 Q-57 -197 -18 -239 Q33 -223 28 -141 L20 -83Z',P.earth,130,.44,.4);
  });
  scarf(495,1770,.12);
}

function letterDesk(){
  rect(-30,-100,1140,2100,22,P.wallLight,141,.21);
  at(538,1040,-.04,()=>{
    rect(-424,-665,848,1395,104,P.leaf[0],142,.32);
    rect(-409,-650,818,1365,96,mix(P.wall,P.leaf[2],.54),143,.32,.5);
  });
  at(302,405,-.18,()=>{
    rect(-175,-91,350,213,18,P.leaf[2],144,.42);
    path('M-170 -85 L-3 -204 Q0 -206 7 -202 L170 -85Z',P.leaf[1],145,.4,.4);
    rect(-130,-147,260,210,12,P.cream,146,.46);
    for(let j=0;j<3;j++)rect(-109,-115+30*j,j===2?158:218,8,4,P.leaf[2],148+j,.48,.2);
    path('M-174 -81 L19 32 L174 -81 L174 120 L-174 120Z',P.leaf[2],152,.5);
    path('M-172 117 L0 -17 L172 117Z',P.leaf[3],153,.5,.35);
  });
  cup(817,400,.68,158);
  at(899,1009,.27,()=>{
    rect(-14,-278,28,556,11,P.leaf[0],167,.47);
    rect(-14,-282,28,35,8,P.earth,168,.48);
    path('M-14 275 L0 313 L14 275Z',P.earth,169,.48);
    path('M-4 301 L0 313 L4 301Z',P.hair,170,.49,.3);
  });
  scarf(504,1787,-.08);
}

function sensedLap(){
  oval(523,1220,640,1175,P.wallLight,175,.22);
  oval(523,1200,562,1095,mix(P.wallLight,P.leaf[2],.45),176,.29);
  at(540,1580,0,()=>{
    both(()=>{
      path('M-16 530 Q-92 -224 -345 -398 Q-556 -424 -575 -210 L-591 535Z',P.coat,177,.36);
      path('M-60 456 Q-96 -118 -264 -270 Q-390 -404 -491 -340 Q-570 -126 -501 380Z',P.coatLight,178,.39,.45);
    });
  });
  at(235,445,-.15,()=>{
    dot(0,0,78,P.leaf[0],181,.35);
    dot(0,0,53,P.leaf[1],182,.36,.4);
    dot(-3,-3,29,mix(P.leaf[1],P.leaf[2],.25),183,.38,.3);
  });
  at(530,399,0,()=>{
    for(let j=0;j<3;j++)cut(ribbon([[-65,-64+j*33],[-27,-37+j*19],[23,-37+j*19],[65,-64+j*33]],10),P.leaf[0],184+j,.36,.5);
    for(let j=0;j<3;j++)cut(ribbon([[-65,64-j*24],[-27,37-j*19],[23,37-j*19],[65,64-j*24]],10),P.leaf[0],188+j,.36,.5);
  });
  at(815,445,0,()=>{
    dot(0,0,82,mix(P.leaf[2],P.cream,.28),194,.35);
    dot(0,0,56,mix(P.leaf[3],P.cream,.6),195,.38,.4);
    dot(0,0,31,P.cream,196,.39,.3);
  });
  scarf(530,1783,.05);
}
function bedtime(){
  at(536,470,-.08,()=>{
    rect(-489,-385,978,830,76,P.leaf[0],210,.27);
    rect(-443,-335,886,730,96,P.leaf[3],211,.36);
    path('M-421 237 Q0 314 421 238 L416 302 Q0 389 -416 302Z',mix(P.leaf[3],P.leaf[2],.61),212,.37,.42);
  });
  path('M-50 747 Q517 883 1150 721 L1150 2020 L-50 2020Z',P.leaf[2],213,.4);
  path('M-50 1133 Q530 1266 1150 1091 L1150 2020 L-50 2020Z',P.leaf[1],214,.44);
  path('M-50 1593 Q530 1710 1150 1514 L1150 2060 L-50 2060Z',P.leaf[0],215,.47);
  for(const y of [1320,1540,1770])cut(ribbon([[-50,y],[270,y+35],[550,y+65],[860,y+15],[1150,y-40]],5),P.leaf[2],216+y,.48,.25);
  at(790,468,.16,()=>{
    rect(-92,-180,184,360,29,P.hair,220,.52);
    rect(-79,-165,158,321,20,mix(P.leaf[0],P.hair,.24),221,.54,.4);
    rect(-33,-157,66,12,6,P.hair,222,.55,.2);
    dot(0,-3,39,P.leaf[1],223,.56,.25);
    rect(-21,-15,42,26,8,P.leaf[3],224,.57,.4);
    path('M-23 0 L-8 22 L5 11 L24 11 L24 1Z',P.leaf[3],225,.57,.3);
  });
  scarf(466,1756,-.17);
}

function doorMark(){
  at(0,0,0,()=>{
    const p=new Path2D('M-23 20 L-23 -32 Q0 -55 23 -32 L23 20Z');
    cut(p,mix(CREAM,P.leaf[0],.68),265,.88,.22,{tex:'paper',grain:.58});
    path('M-11 20 L-11 -29 Q-1 -37 13 -30 L13 20Z',mix(CREAM,P.leaf[0],.32),266,.89,.2,{tex:'paper'});
    dot(7,-3,2.8,INK,267,.91,.1,{tex:'paper'});
    rect(-29,20,58,3,2,INK,268,.91,.12,{tex:'paper'});
  });
}
function type(line,y,size,w=735){
  ctx.font='600 '+size+'px Fraunces, Georgia, serif';
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=INK;
  ctx.fillText(line,0,y,w);
}
function panel(top,back=false){
  const p=top?'M-416 0 L-422 -290 Q-421 -319 -392 -317 Q-97 -309 391 -317 Q423 -317 422 -288 L416 0Z':
    'M-416 0 L-421 284 Q-422 315 -391 317 Q0 306 391 317 Q422 315 422 285 L416 0Z';
  cut(new Path2D(p),back?shade(CREAM,-.13):CREAM,top?271:272,.81,.72,{tex:'paper',grain:.72});
}

function holder(v,t,lines){
  const lift=ease(t,0,1.38);
  const open=ease(t,.55,2.56);
  const x=540,y=1010+(1-lift)*320;
  at(x,y,-.027*(1-lift),()=>{
    const slide=v==='st'? -310*(1-ease(t,1.16,2.56)):0;
    both(()=>{
      ctx.translate(0,slide);
      hand('M306 488 Q308 413 297 344 Q282 290 326 224 L398 143 Q433 120 456 165 Q510 263 481 452 L466 527Z',281);
      path('M276 441 Q404 407 511 490 L676 1241 L170 1241Z',P.coat,282,.76);
      path('M267 425 Q380 397 521 475 L507 564 Q387 503 259 516Z',P.coatLight,283,.80);
    });
    const sy=-Math.cos(Math.PI*open);
    if(v==='st'){
      panel(true);
      type(lines[0],-158,66);
      const strike=ease(t,.35,1.16);
      if(strike>.002){
        const end=-307+614*strike; cut(ribbon([[-307,-147],[(end-307)/2,-141],[end,-159]],12),mix(CREAM,P.leaf[0],.82),285,.91,.25,{tex:'paper',grain:.4});
      }
      const reveal=ease(t,1.16,2.56);
      if(reveal>.002){
        ctx.save();ctx.scale(1,reveal);
        panel(false);
        if(reveal>.05){
          type(lines[1],108,68);
          at(0,233,0,doorMark);
          type('T H E  D O O R',272,26);
        }
        ctx.restore();
      }
    }else{
      panel(false);
      type(lines.at(-1),100,68);
      at(0,233,0,doorMark);
      type('T H E  D O O R',272,26);
      if(Math.abs(sy)>.002){
        ctx.save();ctx.scale(1,sy);
        panel(true,sy<0);
        if(sy>0){
          lines.slice(0,-1).forEach((line,i)=>type(line,-207+121*i,68));
        }
        ctx.restore();
      }
    }
    ctx.save();ctx.translate(0,slide);both(()=>hand('M443 304 C406 303 348 279 328 221 C308 173 353 153 385 185 Q424 219 453 229 Q478 262 443 304Z',287,.92));ctx.restore();
  });
}

export function draw(t,v,lines) {
  const key={qa:'amber',st:'teal',sc:'plum',dt:'dusk'}[v]||'amber';

  wall(0,{color:P.wallDeep});
  if(v==='qa')dinner();
  else if(v==='st')letterDesk();
  else if(v==='sc')sensedLap();
  else if(v==='dt')bedtime();
  holder(v,t,lines);
}

