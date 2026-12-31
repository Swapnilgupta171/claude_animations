"""python src/cut.py s01 [...] : img/raw/<s>.png (green sticker sheet, 3x2) -> img/cut/<s>_1.png .. _6.png with clear edges, plus out/cut_<s>.jpg to look at"""
import sys;import numpy as np;from PIL import Image,ImageFilter
def blobs(m):
    """connected groups on a coarse grid (8 px cells): label grid + boxes"""
    H,W=m.shape;q=m[:H//8*8,:W//8*8].reshape(H//8,8,W//8,8).any((1,3));L=np.zeros(q.shape,int);n=0
    for y,x in zip(*np.nonzero(q)):
        if L[y,x]:continue
        n+=1;st=[(y,x)];L[y,x]=n
        while st:
            a,b=st.pop()
            for c in range(max(0,a-1),min(q.shape[0],a+2)):
                for d in range(max(0,b-1),min(q.shape[1],b+2)):
                    if q[c,d] and not L[c,d]:L[c,d]=n;st.append((c,d))
    return L,n
def main(s):
    im=Image.open(f'img/raw/{s}.png').convert('RGB')
    if im.width>2400:im=im.resize((2400,round(im.height*2400/im.width)),Image.LANCZOS)
    im=im.crop((0,0,im.width//8*8,im.height//8*8));a=np.asarray(im).astype(float);g=a[...,1]-np.maximum(a[...,0],a[...,2]);al=np.clip(1-(g-18)/70,0,1);H,W=al.shape
    L,n=blobs(al>.5);full=np.kron(L,np.ones((8,8),int));cells={}
    for i in range(1,n+1):
        ys,xs=np.nonzero(L==i)
        if len(ys)<5:continue
        cy,cx=(ys.min()+ys.max()+1)*4,(xs.min()+xs.max()+1)*4;cells.setdefault(int(cy>H/2)*3+min(2,int(cx/W*3)),[]).append(i)
    rgb=a.copy();rgb[...,1]=np.minimum(a[...,1],np.maximum(a[...,0],a[...,2])+4);sh=Image.new('RGB',(1500,700),(40,60,90))
    for c in range(6):
        if c not in cells:print(s,c+1,'EMPTY');continue
        m=np.isin(full,cells[c]);A=Image.fromarray((al*m*255).astype('u1')).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(.6));bb=A.point(lambda v:255*(v>40)).getbbox();o=Image.merge('RGBA',(*Image.fromarray(rgb.astype('u1')).split(),A)).crop(bb);o.save(f'img/cut/{s}_{c+1}.png')
        t=o.copy();t.thumbnail((480,330));sh.paste(t,(10+c%3*500,10+c//3*350),t);print(s,c+1,o.size,len(cells[c]),'parts','TOUCHES EDGE' if bb[0]<3 or bb[1]<3 or bb[2]>W-3 or bb[3]>H-3 else '')
    sh.save(f'out/cut_{s}.jpg',quality=85)
for s in sys.argv[1:]:main(s)
