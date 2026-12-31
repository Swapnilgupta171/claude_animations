// 17 Same wine, two prices (SCRIPTS-batch2.md)
REELDEF(W=>{const S='PNAS, 2008';
const tg=(s,o={})=>()=>tag(s,{w:300,h:140,z:110,...o});
return[
{at:'a',sheet:'s_burst2',hot:'same wine. same bottle.',hero:'same',src:S,parts:[sti(-240,330,'s16_6',540),sti(240,330,'s16_6',540)]},
{at:'a:4',sheet:'s_red',hot:'two price tags.',hero:'two',src:S,parts:[sti(-240,310,'s16_6',500),sti(240,310,'s16_6',500),p(-240,620,320,170,tg('$10'),{t:W('a:4')-.02,z:90,r:-5}),p(240,620,320,170,tg('$90'),{t:W('a:5'),z:92,r:5})],sfx:[[W('a:4'),'foley-card-touch',-12],[W('a:5'),'foley-card-touch',-11]]},
{at:'a:7',sheet:'s_sky',hot:'which one better.',hero:'which',parts:[p(0,320,520,660,()=>nud('curious',640))]},
{at:'b',sheet:'s_cream',hot:"researchers wine ten",hero:'ten',src:S,parts:[sti(-120,320,'s16_2',660),p(290,570,340,180,tg('$10'),{t:W('b:9')-.05,z:90,r:6})],sfx:[[W('b:9'),'foley-card-touch',-10]]},
{at:'c',sheet:'s_night',hot:"same wine ninety.",hero:'ninety',src:S,parts:[sti(120,320,'s16_2',660,{flip:1}),p(-290,570,340,180,tg('$90'),{t:W('c:11')-.05,z:90,r:-6})],sfx:[[W('c:11'),'foley-card-touch',-10]]},
{at:'d',sheet:'s_burst',hot:'liked ninety-dollar more.',hero:'more',src:S,parts:[sti(-90,320,'s16_3',680),p(300,600,320,170,tg('$90'),{z:90,r:6})],sfx:[[W('d:1'),'shimmer-medium-bright',-12]]},
{at:'d:6',sheet:'s_red',hot:'same wine.',hero:'same',src:S,parts:[sti(-270,320,'s16_6',470),sti(270,320,'s16_6',470),p(0,330,170,160,()=>{for(const y of[-28,28])box(-62,y-15,124,30,5,C.yellow,9)},{z:90})],sfx:[[W('d:9'),'impact-medium-firm',-9]]},
{at:'e',turn:1,sheet:'s_sky',hot:'lying brain scanner',hero:'brain',src:S,parts:[sti(0,330,'s16_1',480)],sfx:[[W('e:6'),'mechanical-switch-heavy',-13]]},
{at:'f',sheet:'s_ink',hot:'enjoying light up more.',hero:'light',src:S,note:'DRAWING, NOT A REAL SCAN',parts:[p(0,340,760,640,t=>at(0,20,1.45,0,()=>brain(.25+.75*go(t,W('f:7'),.7))),{live:1})],sfx:[[W('f:7'),'shimmer-medium-bright',-9]]},
{at:'g',turn:1,sheet:'s_kraft',hot:'took prices away.',hero:'away',src:S,parts:[sti(-240,310,'s16_6',500),sti(240,310,'s16_6',500),p(-240,620,320,170,tg('$10'),{end:W('g:4')+.25,z:90,r:-5}),p(240,620,320,170,tg('$90'),{end:W('g:4'),z:92,r:5}),p(-240,620,170,170,()=>{E(0,0,72,72,C.yellow,10);text('?',0,6,110,INK)},{t:W('g:4')+.25,z:93}),p(240,620,170,170,()=>{E(0,0,72,72,C.yellow,10);text('?',0,6,110,INK)},{t:W('g:4'),z:93})],sfx:[[W('g:4'),'pop-medium-in',-12],[W('g:4')+.25,'pop-medium-in',-13]]},
{at:'g:7',sheet:'s_burst2',hot:'favorite cheapest five dollars.',hero:'five',src:S,parts:[sti(-90,320,'s16_3',660),p(300,590,320,170,tg('$5'),{t:W('g:15')-.05,z:90,r:6})],sfx:[[W('g:15'),'impact-medium-firm',-8]]},
{at:'h',sheet:'s_cream',hot:'coffee better nice cup.',hero:'nice',parts:[sti(0,310,'s16_5',560)]},
{at:'i',sheet:'s_night',hot:'thought tasting wine.',hero:'thought',parts:[sti(0,330,'s16_4',700)]},
{at:'j',turn:1,sheet:'s_red',hot:'tasting price tag.',hero:'price',parts:[p(0,330,480,720,()=>at(0,30,1.35,0,()=>glass({fn:()=>at(20,-120,1,-16,()=>tag('$90',{w:250,h:120,z:92}))})))],sfx:[[W('j:4')-.03,'impact-medium-hard',-8]]}]});
