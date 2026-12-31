"""real photos -> treated cut-outs and prints in assets/ (hand-traced outlines, nothing repainted)"""
from PIL import Image,ImageDraw,ImageFilter,ImageOps,ImageChops
import math,random,os,sys
Image.MAX_IMAGE_PIXELS=None
os.makedirs('assets',exist_ok=True);random.seed(4)
def tone(g,lo=1,hi=1,gam=1.0,con=1.25):
    g=ImageOps.autocontrast(g,cutoff=(lo,hi));return g.point([max(0,min(255,int(255*((max(0,min(1,(i/255-.5)*con+.5)))**gam)))) for i in range(256)])
def dots(g,p=7,a=.3):                      # fine 45 degree newspaper dots, mixed under the photo
    w,h=g.size;t=Image.new('L',(p*8,p*8));q=t.load()
    for y in range(p*8):
        for x in range(p*8):
            u=(x+y)*math.pi/p;v=(x-y)*math.pi/p;q[x,y]=int(127+63*(math.cos(u)+math.cos(v)))
    T=Image.new('L',(w,h))
    for y in range(0,h,p*8):
        for x in range(0,w,p*8):T.paste(t,(x,y))
    ht=ImageChops.add(g,T,1,-128).point(lambda v:max(0,min(255,int((v-128)*4+128))));return Image.blend(g,ht,a)
def cut(src,out,pts,ox,oy,k,S,tubes=(),tw=0,edge=9,p=6,a=.3,**t):
    P=[(ox+x*k,oy+y*k) for x,y in pts];xs=[x for x,_ in P];ys=[y for _,y in P];TB=[[(ox+x*k,oy+y*k) for x,y in l] for l in tubes]
    for l in TB:xs+=[x for x,_ in l];ys+=[y for _,y in l]
    im=Image.open('photos/'+src).convert('L');x0,y0=max(0,min(xs)-4),max(0,min(ys)-4);x1,y1=min(im.width,max(xs)+4),min(im.height,max(ys)+4)
    g=im.crop((int(x0),int(y0),int(x1),int(y1)));x0,y0=int(x0),int(y0);W,H=int(g.width*S),int(g.height*S);g=g.resize((W,H),Image.LANCZOS)
    M=Image.new('L',(W*2,H*2));d=ImageDraw.Draw(M);f=lambda l:[((x-x0)*S*2,(y-y0)*S*2) for x,y in l];d.polygon(f(P),fill=255)
    for l in TB:
        q=f(l);w=int(tw*k*S*2);d.line(q,fill=255,width=w,joint='curve');[d.ellipse((x-w/2,y-w/2,x+w/2,y+w/2),fill=255) for x,y in q]
    M=M.resize((W,H),Image.LANCZOS).filter(ImageFilter.GaussianBlur(2.2)).point(lambda v:max(0,min(255,(v-128)*3+128)))
    g=dots(tone(g,**t),p,a);m=edge+8;C=Image.new('L',(W+2*m,H+2*m));C.paste(M,(m,m));E=C.filter(ImageFilter.GaussianBlur(edge*.62)).point(lambda v:max(0,min(255,(v-22)*9)))
    o=Image.new('RGBA',E.size,(244,240,230,0));o.putalpha(E);G=Image.new('RGBA',E.size,(0,0,0,0));G.paste(Image.merge('RGB',[g.point(lambda v,c=c:int(14+v*(c-14)/255)) for c in (240,236,226)]),(m,m));o.paste(G,(0,0),C);o.save(f'assets/{out}.png');print(out,o.size)
def prnt(src,out,box,w,b=26,sepia=False,p=5,a=.2,**t):
    im=Image.open('photos/'+src);im=im.crop(box) if box else im;im=im.resize((w,int(im.height*w/im.width)),Image.LANCZOS)
    if sepia:r=im.convert('RGB')
    else:g=dots(tone(im.convert('L'),**t),p,a);r=Image.merge('RGB',[g.point(lambda v,c=c:int(16+v*(c-16)/255)) for c in (238,234,224)])
    o=Image.new('RGB',(r.width+2*b,r.height+2*b),(243,239,229));o.paste(r,(b,b));o.save(f'assets/{out}.jpg',quality=93);print(out,o.size)
F2=lambda P,k:[(x*k,y*k) for x,y in P]
HOMER=[(480,170),(540,177),(600,196),(650,228),(700,265),(712,310),(755,345),(810,375),(838,395),(838,440),(855,500),(895,545),(908,590),(900,650),(880,690),(835,700),(790,690),(745,705),(757,735),(750,790),(770,830),(775,870),(755,920),(748,985),(735,1015),(700,1050),(690,1080),(780,1085),(890,1115),(925,1150),(940,1230),(985,1290),(996,1470),(4,1470),(4,1140),(60,1110),(170,1085),(240,1060),(245,1030),(225,995),(225,910),(210,850),(200,800),(210,790),(205,755),(150,755),(110,740),(75,700),(95,640),(70,600),(75,530),(115,490),(125,450),(118,400),(165,390),(185,330),(190,280),(225,245),(290,195),(370,172),(430,168)]
VASE=[(725,4),(728,40),(755,80),(800,120),(838,160),(858,210),(862,270),(850,350),(825,430),(785,510),(735,580),(680,635),(655,664),(330,664),(300,640),(250,580),(200,505),(160,430),(138,350),(125,270),(130,215),(150,170),(190,125),(240,85),(270,50),(275,4)]
TOAST=[(158,148),(310,112),(470,97),(600,82),(720,62),(830,57),(866,68),(872,110),(850,155),(795,300),(880,292),(892,315),(805,347),(800,380),(845,388),(845,412),(815,425),(866,430),(866,456),(822,472),(855,612),(838,627),(790,607),(260,707),(207,737),(190,778),(143,768),(128,680),(83,500),(90,440),(178,397),(163,250)]
J=dict(toaster=lambda:cut('c-toaster.jpg','toaster',F2(TOAST,2.899),0,0,1,.3,edge=16,p=9,a=.25,con=1.3,gam=.9),crowd=lambda:prnt('a-crowd.jpg','crowd',(30,30,1500,925),1300,con=1.15,gam=.85),window=lambda:prnt('a-window.jpg','window',(40,20,1210,920),1300,con=1.1,gam=.85),
shoes=lambda:prnt('a-shoes.jpg','shoes',(10,235,942,750),1300,con=1.05,gam=.95),nassau=lambda:prnt('a-princeton.jpg','nassau',(300,300,5300,3400),1300,con=1.2,gam=.8),
clock=lambda:prnt('a-clock.jpg','clock',(75,75,920,940),1200,con=1.15,gam=.85),
amzsign=lambda:prnt('b-amazon.jpg','amzsign',(1700,2050,5950,4300),1300,con=1.25),amzfull=lambda:prnt('b-amazon.jpg','amzfull',(300,900,7400,5150),1300,con=1.25),
homer=lambda:cut('b-homer.jpg','homer',F2(HOMER,2),0,0,1,.55,edge=10,p=6,a=.32,con=1.4,gam=.95),vase=lambda:cut('b-vase.jpg','vase',F2(VASE,5.472),0,0,1,.25,edge=10,p=6,a=.25,con=1.3,gam=.85),
flax=lambda:prnt('b-flaxman.jpg','flax',(40,40,1480,1110),1300,con=1.25,gam=.95,a=.08),
study=lambda:doc('princeton-2019-1','study',(8,8,1236,1600)),court1=lambda:doc('ftc-v-amazon-1','court1',(136,8,1236,1600)),court47=lambda:doc('ftc-v-amazon-47','court47',(136,8,1236,1420)),
shoecase=lambda:prnt('a-shoes.jpg','shoecase',(640,535,945,745),1300,con=1.1,gam=.95),horse=lambda:prnt('b-horse.jpg','horse',None,1300,con=1.2,gam=.85),women=lambda:prnt('c-toast-women.jpg','women',(300,230,1400,1010),1300,con=1.1,gam=.7),aisle=lambda:prnt('c-aisle.jpg','aisle',(40,40,1490,1170),1300,con=1.15,gam=.85),
store=lambda:prnt('c-store.jpg','store',(40,40,1490,1100),1300,con=1.15,gam=.85),typist=lambda:prnt('c-typist.jpg','typist',(300,250,3150,2250),1300,con=1.15,gam=.85))
def doc(src,out,box):
    im=Image.open(f'clock/tmp/pdf-{src}.png').convert('RGB').crop(box);t=Image.new('RGB',im.size,(247,242,230));ImageChops.multiply(im,t).save(f'assets/{out}.jpg',quality=94);print(out,im.size)
for n in sys.argv[1:]:J[n]()
