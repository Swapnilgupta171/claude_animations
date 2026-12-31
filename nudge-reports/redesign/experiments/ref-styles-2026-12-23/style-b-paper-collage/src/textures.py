"""Builds style B's printed type, tapes, marker strokes, posterised photo and torn-paper pieces into tex/ + tex.json"""
import json, numpy as np
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageChops
H=Path(__file__).resolve().parents[1]; X=H/'tex'; X.mkdir(exist_ok=True); I=H/'img'; F=H.parents[0]/'fonts'; R=H.parents[2]
rg=np.random.default_rng(3); META={}
BLK=(18,18,20);RED=(232,35,47);WHT=(238,234,226);CRM=(207,201,186);GRY=(92,90,86)
def save(im,n,maxw=1400):
    if im.width>maxw: im=im.resize((maxw,round(im.height*maxw/im.width)),Image.LANCZOS)
    im.save(X/f'{n}.png'); META[n]=[im.width,im.height]
def noise(w,h,s,seed=0):
    r=np.random.default_rng(seed+s); a=r.random((h//s+3,w//s+3)); return np.asarray(Image.fromarray((a*255).astype('u1')).resize((w,h),Image.BICUBIC),float)/255
copy=np.asarray(Image.open(I/'b_paper_05.png').convert('L'),float)/255; paper=np.asarray(Image.open(I/'b_paper_01.png').convert('L'),float)/255
def crop(a,w,h):
    im=Image.fromarray((a*255).astype('u1')); s=max(w/im.width,h/im.height,.5)*1.15; im=im.resize((int(im.width*s)+1,int(im.height*s)+1)); x=rg.integers(0,im.width-w+1); y=rg.integers(0,im.height-h+1); return np.asarray(im.crop((x,y,x+w,y+h)),float)/255
def font(sz,wd=68,wg=850): f=ImageFont.truetype(str(F/'Archivo.ttf'),sz); f.set_variation_by_axes([wg,wd]); return f
def mask(txt,sz=300,wd=68,wg=850,tr=0,wob=0,pad=30):
    f=font(sz,wd,wg); xs=0; P=[]
    for i,c in enumerate(txt): P.append(xs); xs+=f.getlength(c)+tr
    b=f.getbbox('H'); top=b[1]; h=b[3]-b[1]; m=Image.new('L',(int(xs)+2*pad,h+2*pad+int(h*.12)),0)
    for i,c in enumerate(txt):
        if c==' ': continue
        g=Image.new('L',m.size,0); ImageDraw.Draw(g).text((pad+P[i],pad-top),c,font=f,fill=255)
        if wob: g=g.rotate(rg.uniform(-wob,wob),center=(pad+P[i]+sz*.25,pad+h/2),resample=Image.BICUBIC,translate=(0,rg.uniform(-wob,wob)*1.6))
        m=ImageChops.lighter(m,g)
    if wob: m=m.filter(ImageFilter.GaussianBlur(sz*.030)).point(lambda v:255 if v>118 else 0)     # scissor-cut corners
    return m
def rough(m,amt=.10):  # worn print
    a=np.asarray(m.filter(ImageFilter.GaussianBlur(1.1)),float)/255; h,w=a.shape; return np.clip((a+(noise(w,h,3)-.5)*amt*2-.5)*5+.5,0,1)
def ink(a,col,wear=.55):
    h,w=a.shape; t=crop(copy,w,h); hi=np.clip((t-np.median(t)-.10)*3,0,1); L=.93+.14*noise(w,h,40,5); rgb=np.stack([np.clip(c*L+hi*wear*(255-c)*(.7 if col!=WHT else -.6),0,255) for c in col],-1); return np.dstack([rgb,a*255]).astype('u1')
def bare(n,txt,col=BLK,shadow=None,off=(9,10),**k):
    m=mask(txt,**k); a=rough(m); im=Image.fromarray(ink(a,col))
    if shadow:
        c=Image.new('RGBA',(im.width+off[0]+4,im.height+off[1]+4)); s=Image.fromarray(ink(a,shadow))
        for j in range(1,11): c.alpha_composite(s,(off[0]*j//10,off[1]*j//10))
        c.alpha_composite(im); im=c
    save(im.crop(im.getbbox()),n)
def sheet(w,h,col,seed=0,edge=5):
    yy,xx=np.mgrid[0:h,0:w]; e=noise(w,h,14,seed)*edge+noise(w,h,4,seed)*2.5; a=np.clip(np.minimum.reduce([xx,yy,w-1-xx,h-1-yy])-e,0,1)
    t=crop(paper,w,h) if col!=BLK else crop(copy,w,h); base=np.median(t); f=1+(t-base)*(1.7 if col!=BLK else 0); g=noise(w,h,60,seed+2); f*=.90+.16*g
    rgb=np.stack([np.clip(c*f+(np.clip((t-base-.05)*2.6,0,1)*120 if col==BLK else 0),0,255) for c in col],-1)
    sp=(noise(w,h,2,seed+9)>.93)&(noise(w,h,50,seed+4)>.52); rgb[sp]*=.55 if col!=BLK else 1; return Image.fromarray(np.dstack([rgb,a*255]).astype('u1'))
def tape(n,txt,bg=BLK,fg=WHT,back=None,wob=0,px=54,py=34,shadow=None,**k):
    m=mask(txt,wob=wob,**k); bb=m.getbbox(); m=m.crop((bb[0]-6,bb[1]-6,bb[2]+6,bb[3]+6)); w,h=m.width+2*px,m.height+2*py; im=sheet(w,h,bg,len(n))
    a=np.zeros((h,w)); a[py:py+m.height,px:px+m.width]=rough(m); 
    if shadow:
        s=Image.fromarray(ink(a,shadow))
        for j in range(1,9): im.alpha_composite(s,(j,j))
    im.alpha_composite(Image.fromarray(ink(a,fg)))
    if back:
        c=Image.new('RGBA',(w+40,h+40)); b=sheet(w,h,back,7).rotate(rg.uniform(-2.4,-1.2),expand=False,resample=Image.BICUBIC); c.alpha_composite(b,(26,24)); c.alpha_composite(im,(8,6)); im=c
    save(im,n)
# ---- photo: IShowSpeed at Chinatown (Portrait) 04, Chin Yu Chu, CC BY-SA 2.0 (cut out, posterised)
sp=Image.open(R/'shorts/format/preview1/photo/speed_cut.png').convert('RGBA'); sp=sp.resize((900,round(sp.height*900/sp.width)),Image.LANCZOS)
al=sp.split()[3].filter(ImageFilter.MinFilter(19)); g=np.asarray(sp.convert('RGB').convert('L').filter(ImageFilter.GaussianBlur(1.6)),float)/255
rgbp=np.asarray(sp.convert('RGB'),float); edge=(rgbp.min(-1)>215)
loc=np.asarray(Image.fromarray((g*255).astype('u1')).filter(ImageFilter.GaussianBlur(70)),float)/255; _b=lambda z,k:np.asarray(Image.fromarray((np.clip(z,0,1)*255).astype('u1')).filter(ImageFilter.GaussianBlur(k)),float)/255
raw=np.asarray(sp.convert('RGB').convert('L'),float)/255; dt=raw-_b(raw,5); sdv=np.sqrt(_b(dt*dt*40,14)/40)+.006; HAIR=np.clip(dt/sdv*.10,-.05,.22)*np.clip((.24-loc)/.10,0,1)
fine=np.asarray(Image.fromarray((g*255).astype('u1')).filter(ImageFilter.GaussianBlur(7)),float)/255; q=g+.35*(g-loc)+1.1*np.clip(g-fine,-.1,.2)+HAIR+(noise(sp.width,sp.height,2)-.5)*.05
def poster(cols,th): 
    o=np.zeros(q.shape+(3,)); o[:]=cols[0]
    for t,c in zip(th,cols[1:]): o[q>t]=c
    return o
def out(cols,th,n):
    o=poster(cols,th); o[edge]=WHT; save(Image.fromarray(np.dstack([o,np.asarray(al.filter(ImageFilter.GaussianBlur(.8)))]).astype('u1')),n)
TH=(.17,.33,.50); out([(16,16,18),(84,82,80),(168,164,158),(240,236,228)],TH,'speed'); out([(16,16,18),(120,12,22),(232,35,47),(245,120,118)],TH,'speed_red')
# 9:16 screen picture for phones / film frames
def screen(n,bg,cols):
    s=Image.new('RGB',(500,1000),bg); o=poster(cols,TH); im=Image.fromarray(np.dstack([o,np.asarray(al)]).astype('u1')); im=im.resize((640,round(im.height*640/im.width))); s.paste(im,(-70,1000-im.height+60),im); save(s.convert('RGBA'),n)
G=[(16,16,18),(84,82,80),(168,164,158),(240,236,228)]
screen('scr_red',RED,G); screen('scr_blk',(24,24,26),[(16,16,18),(120,12,22),(232,35,47),(245,120,118)]); screen('scr_wht',(214,209,198),G)
# cards and phones with the picture on them
for c in('red','blk','wht'):
    s=Image.open(X/f'scr_{c}.png').convert('RGBA'); k=s.crop((0,330,500,1000)); f=sheet(560,730,WHT,len(c)+3); f.paste(k,(30,30),k); save(f,f'card_{c}')
    h0=Image.open(I/'b_cut2_01.png').convert('RGBA'); a=np.asarray(h0,int); ok=(a[...,:3].min(-1)>232)&(a[...,3]>200); cs=np.flatnonzero(ok[int(h0.height*.15):int(h0.height*.45)].mean(0)>.6); x0,x1=cs[0],cs[-1]+1; rs=np.flatnonzero(ok[:,x0+20:x1-20].mean(1)>.6); y0,y1=rs[0],rs[-1]+1; ok[y0+40:y1-40,x0+4:x1-4]=1
    w_,h_=x1-x0,y1-y0; z=max(w_/500,h_/1000); p=s.resize((int(500*z)+1,int(1000*z)+1)); p=p.crop(((p.width-w_)//2,p.height-h_,(p.width-w_)//2+w_,p.height)); m=Image.fromarray((ok[y0:y1,x0:x1]*255).astype('u1')).filter(ImageFilter.MaxFilter(3)); h0.paste(p,(x0,y0),m); save(h0.crop(h0.getbbox()),f'hand_{c}')
# ---- film strip
W=1500;h=430; st=sheet(W,h,BLK,4); d=ImageDraw.Draw(st); f=Image.open(X/'scr_wht.png').convert('RGB'); fr=Image.open(X/'scr_red.png').convert('RGB')
for i in range(25): 
    for y in(22,h-52): d.rounded_rectangle((18+i*60,y,48+i*60,y+30),6,fill=(225,220,208))
for i in range(5): p=(fr if i==2 else f).crop((0,250,500,1000)).resize((272,300)).crop((0,20,272,300)); st.paste(p,(28+i*294,75))
save(st,'film',1500)
# waveform
w=Image.new('L',(1200,420),0); d=ImageDraw.Draw(w)
for i in range(48): a=26+30*rg.random()+ (330*np.exp(-((i-27)/5.0)**2)); d.rounded_rectangle((i*25+3,210-a/2,i*25+17,210+a/2),4,fill=255)
a=rough(w); im=ink(a,BLK); red=np.zeros(a.shape,bool); red[:,19*25:36*25]=1; r=ink(a,RED); im[red]=r[red]; save(Image.fromarray(im),'wave')
# ---- marker strokes: R channel = position along the stroke (0..1), A = coverage
def stroke(n,pts,w,W,Hh):
    o=np.zeros((Hh,W)); par=np.zeros((Hh,W)); N=len(pts); im=Image.new('L',(W,Hh)); 
    for j in range(14):
        lo,hi=int(N*j/14),min(N,int(N*(j+1)/14)+2); L=Image.new('L',(W,Hh)); d=ImageDraw.Draw(L)
        for i in range(lo,hi): x,y=pts[i]; rr=w*(.42+.10*np.sin(i*.05)+.06*rg.random()); d.ellipse((x-rr,y-rr,x+rr,y+rr),fill=255)
        a=np.asarray(L)>0; Y,Xx=np.nonzero(a); 
        if len(Y)==0: continue
        seg=np.array(pts[lo:hi]); step=max(1,len(seg)//24); sg=seg[::step]; dd=((Xx[:,None]-sg[:,0])**2+(Y[:,None]-sg[:,1])**2).argmin(1); v=(lo+dd*step)/N; new=~(o[Y,Xx]>0); par[Y[new],Xx[new]]=v[new]; o[Y,Xx]=1
    a=np.asarray(Image.fromarray((o*255).astype('u1')).filter(ImageFilter.GaussianBlur(1.4)),float)/255; dry=noise(W,Hh,5,8)*.5+noise(W,Hh,2,8)*.5; a=np.clip((a-.5)*4+.5,0,1)*np.clip(1.25-np.clip(dry-.62,0,1)*2.2,0,1)
    save(Image.fromarray(np.dstack([par*255,par*0,par*0,a*235]).astype('u1')),n)
def ell(W,Hh,turn,w,a0=-2.4,dr=.10):
    t=np.linspace(0,1,1500); an=a0+t*turn*2*np.pi; k=1-dr*t; return [(W/2+(W/2-w)*k_*np.cos(z),Hh/2+(Hh/2-w)*k_*np.sin(z)*(1+.03*np.sin(3*z))) for z,k_ in zip(an,k)]
stroke('ring',ell(1100,620,1.12,26),26,1100,620); stroke('ring2',ell(1200,480,1.75,24,-.9,.16),24,1200,480)
t=np.linspace(0,1,700); stroke('under',[(30+940*x,60+26*np.sin(x*3)-20*x) for x in t],26,1000,130)
stroke('cross',[(40+900*x,50+300*x+12*np.sin(x*8)) for x in t],34,980,400)
# ---- torn paper: split each sheet into its three pieces
def pieces(f,n):
    im=Image.open(I/f).convert('RGBA'); a=np.asarray(im.split()[3])>40; rows=a.sum(1)>a.shape[1]*.02; ys=np.flatnonzero(np.diff(np.r_[0,rows.astype(int),0])); k=0
    for y0,y1 in zip(ys[::2],ys[1::2]):
        if y1-y0<90: continue
        p=im.crop((0,y0,im.width,y1)); save(p.crop(p.getbbox()),f'{n}{k}'); k+=1
    print(n,k)
pieces('b_paper_02.png','tw'); pieces('b_paper_03.png','tb'); pieces('b_paper_04.png','tr')
for s,n in(('b_cut1_01','phoneguy'),('b_cut1_02','editor'),('b_cut1_03','scissors'),('b_cut1_04','chair'),('b_cut2_01','hand'),('b_cut2_02','skyline'),('b_cut2_03','box'),('b_cut2_04','crowd')):
    im=Image.open(I/f'{s}.png').convert('RGBA'); bb=im.split()[3].point(lambda v:255 if v>30 else 0).getbbox(); save(im.crop(bb),n); META[n]+= [bb[0]/im.width,bb[1]/im.height,(bb[2]-bb[0])/im.width,(bb[3]-bb[1])/im.height]
save(Image.open(I/'b_paper_01.png').convert('RGBA'),'bg')
# Nudge as a screen-printed sticker
for s,n in(('04-skeptical','nudge_sk'),('09-the-reveal','nudge_rv'),('08-aha','nudge_aha')):
    im=Image.open(R/f'mascot/gen/B-poses/{s}.png').convert('RGBA'); im=im.crop(im.getbbox()); im=im.resize((900,round(im.height*900/im.width)),Image.LANCZOS); p=30; c=Image.new('RGBA',(960,im.height+60)); c.alpha_composite(im,(p,p)); A=c.split()[3]
    wide=A.filter(ImageFilter.MaxFilter(35)).filter(ImageFilter.GaussianBlur(3)).point(lambda v:255 if v>120 else 0); L=np.asarray(c.convert('RGB').convert('L'),float)*(np.asarray(A)/255.)+255*(1-np.asarray(A)/255.)
    y,x=L.shape; ht=noise(x,y,3,2)*70; o=np.where((L>120)[...,None],np.array(WHT,float),np.array(BLK,float)); yy=np.mgrid[0:y,0:x][0]/y; sh=(L>120)&(ht/70+yy*.55>1.02); o[sh]=(168,164,158); save(Image.fromarray(np.dstack([o,np.asarray(wide.filter(ImageFilter.GaussianBlur(.8)))]).astype('u1')),n)
# star + grid
d0=Image.new('L',(700,700)); pts=[(350+(330 if i%2==0 else 165)*np.cos(i*np.pi/9+.1),350+(330 if i%2==0 else 165)*np.sin(i*np.pi/9+.1)) for i in range(18)]; ImageDraw.Draw(d0).polygon(pts,fill=255); save(Image.fromarray(ink(rough(d0),BLK)),'star'); save(Image.fromarray(ink(rough(d0),RED)),'starr')
gr=Image.new('RGBA',(1200,900)); d=ImageDraw.Draw(gr)
for i in range(6): x=100+i*200; d.line((x,rg.integers(0,120),x,900-rg.integers(0,160)),fill=(30,30,30,190),width=3)
for i in range(5): y=80+i*185; d.line((rg.integers(0,120),y,1200-rg.integers(0,200),y),fill=(30,30,30,190),width=3)
save(gr,'grid')
# ---- type
small=dict(sz=150,wd=74,wg=780)
bare('t_younever','YOU NEVER',**small); tape('t_searched','SEARCHED',WHT,RED,GRY,wob=3,sz=250); tape('t_for','FOR',WHT,BLK,GRY,sz=150,px=30,py=20); tape('t_isp','ISHOWSPEED',BLK,WHT,RED,sz=250)
bare('t_sowhydo','SO WHY DO YOU',**small); tape('t_knowhis','KNOW HIS',WHT,BLK,GRY,sz=210); bare('t_face','FACE?',RED,BLK,sz=430,wob=2.5,off=(16,18))
bare('t_hissh','HIS SHANGHAI',**small); tape('t_stream','STREAM RAN',BLK,WHT,sz=210); tape('t_more','MORE THAN',WHT,BLK,GRY,sz=150,px=36,py=22); bare('t_5h','5\u00bd',BLK,sz=640,wd=74); tape('t_hours','HOURS',RED,WHT,GRY,sz=260)
bare('t_didnt','YOU DIDN\u2019T',**small); bare('t_sit','SIT',WHT,BLK,sz=520,wob=2,off=(18,20)); tape('t_through','THROUGH THAT',BLK,WHT,sz=200); tape('t_haveto','HAVE TO.',RED,WHT,GRY,sz=250)
bare('t_somebody','SOMEBODY',sz=280); bare('t_else','ELSE',RED,BLK,sz=520,wob=2.5,off=(16,18)); tape('t_did','DID.',WHT,BLK,GRY,sz=200)
bare('t_they','THEY',**small); tape('t_cutout','CUT OUT',WHT,RED,BLK,wob=3,sz=280); bare('t_afew','A FEW SECONDS',sz=200); bare('t_the','THE',**small); bare('t_loudest','LOUDEST',sz=400,wd=66); bare('t_few','FEW',**small); tape('t_posted','AND POSTED IT',RED,WHT,GRY,sz=210)
bare('t_then','THEN',**small); tape('t_another','ANOTHER',BLK,WHT,RED,sz=260); bare('t_account','ACCOUNT DID IT',sz=190); tape('t_another2','THEN ANOTHER',WHT,RED,BLK,wob=2.5,sz=230)
bare('t_theyre','THEY\u2019RE CALLED',**small); bare('t_andthis','AND THIS CAN BE A',**small); tape('t_paid','PAID JOB',RED,WHT,BLK,sz=330)
bare('t_sowhy','SO',sz=300); bare('t_why','WHY',RED,BLK,sz=640,wob=2.5,off=(20,22)); tape('t_doesit','DOES IT WORK?',BLK,WHT,GRY,sz=210)
bare('t_because','BECAUSE YOU',**small); tape('t_never','NEVER SEE A',WHT,BLK,GRY,sz=210); bare('t_campaign','CAMPAIGN',sz=330,wd=62)
bare('t_yousee','YOU SEE',**small); tape('t_oneface','ONE FACE',BLK,WHT,RED,sz=300); bare('t_on','ON',**small); bare('t_five','FIVE',RED,BLK,sz=420,wob=2.5,off=(14,16)); tape('t_accounts','DIFFERENT ACCOUNTS',WHT,BLK,GRY,sz=180); tape('t_lunch','BEFORE LUNCH',RED,WHT,BLK,sz=230)
tape('t_findhim','FIND HIM.',BLK,WHT,GRY,sz=260); bare('t_yougot','YOU GOT',**small); tape('t_delivered','DELIVERED',RED,WHT,BLK,sz=330)
tape('t_nudge','NUDGE REPORTS',WHT,RED,GRY,sz=230,px=70,py=46)
for n,s in(('c_photo','PHOTO: CHIN YU CHU, CC BY-SA 2.0, CUT OUT'),('c_len','SOURCE: STREAM LENGTH ON YOUTUBE, 5:39:54'),('c_digi','SOURCE: DIGIDAY, 26 MAY 2025')): tape(n,s,WHT,BLK,sz=60,wd=90,wg=650,px=20,py=14)
# CLIPPERS: letters filled with the threshold portrait (red/black)
def filled(n,txt,oy):
    m=mask(txt,sz=620,wd=70); a=rough(m,.06); hh,w=a.shape; s=1.5*w/sp.width; P=Image.fromarray(poster([(16,16,18),(16,16,18),(232,35,47),(232,35,47)],TH).astype('u1')).resize((int(sp.width*s),int(sp.height*s))); x=(P.width-w)//2; p=np.asarray(P.crop((x,oy,x+w,oy+hh)),float); o=np.dstack([p,a*255]).astype('u1'); im=Image.fromarray(o); c=Image.new('RGBA',(w+20,hh+20)); s2=Image.fromarray(ink(a,WHT))
    for j in range(12): c.alpha_composite(s2,(j,j))
    c.alpha_composite(im); save(c.crop(c.getbbox()),n)
filled('t_clip','CLIP',480); filled('t_pers','PERS',900)
(H/'src/tex.js').write_text('window.TEX='+json.dumps(META)+';'); print(len(META),'textures')
