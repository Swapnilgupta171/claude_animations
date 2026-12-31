"""how much the picture changes per frame (small grey frames): busy vs calm"""
import subprocess,sys,numpy as np
def f(p):
    b=subprocess.run(['ffmpeg','-v','error','-i',p,'-vf','scale=135:240,format=gray','-f','rawvideo','-'],capture_output=True).stdout;a=np.frombuffer(b,np.uint8).reshape(-1,240,135).astype(np.float32);d=np.abs(np.diff(a,axis=0)).mean((1,2));j=np.abs(np.diff(d))
    print(p.split('/')[-1],'frames',len(a),'| mean change',round(float(d.mean()),2),'| median',round(float(np.median(d)),2),'| biggest',round(float(d.max()),1),'| jerk (frame to frame jump)',round(float(j.mean()),2),'| still frames',round(float((d<.05).mean()*100),1),'%')
for p in sys.argv[1:]:f(p)
