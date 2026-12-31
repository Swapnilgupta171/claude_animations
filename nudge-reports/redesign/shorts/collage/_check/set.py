O={'short6':"{fixR:[],hero:{},shots:{s05:{panel:1},s12:{panel:1,box:[-20,300,1060,1190]},s13:{panel:1,box:[160,262,920,1410]}}}",
'short8':"{hero:{},shots:{s14:{credit:['Photo: Tyren Redd, CC BY 4.0, cut out']}}}"}
for n,v in O.items():open(f'reels/{n}/reel.js','w').write('// per-shot choices for this Short: panel = whole old shot as a torn panel, box = its crop, credit = photo slip\nObject.assign(REEL,'+v+');\n')
q='reels/preview1/reel.js';t=open(q,encoding='utf8').read().replace("['theyre',-120,","['theyre',-95,");open(q,'w',encoding='utf8').write(t)
