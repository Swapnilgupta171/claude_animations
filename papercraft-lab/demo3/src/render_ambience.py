import numpy as np, wave
from pathlib import Path
p=Path(__file__).resolve().parent; sr=48000; n=40*sr; rng=np.random.default_rng(88); t=np.arange(n)/sr
# Low wind, sparse branches, a brief silence, then one abrupt hit.
noise=rng.normal(0,1,n); smooth=np.convolve(noise,np.ones(600)/600,mode='same'); a=smooth*(.8+.4*np.sin(2*np.pi*.035*t)); a+=.012*np.sin(2*np.pi*48*t)*(.6+.4*np.sin(2*np.pi*.027*t))
for at in (8,16,22,28.6,34):
 i=int(at*sr); m=int(.22*sr); x=rng.normal(0,1,m); env=np.exp(-np.arange(m)/sr*19); a[i:i+m]+=.045*x*env
q=(t>=37.2)&(t<37.4); a[q]=0
i=int(37.4*sr); m=int(.8*sr); x=rng.normal(0,1,m); u=np.arange(m)/sr; a[i:i+m]+=(.36*x+.45*np.sin(2*np.pi*(68*u-22*u*u)))*np.exp(-u*7)
a*=np.minimum(1,np.maximum(0,(40-t)/1.2)); a=np.clip(a,-.9,.9); stereo=np.column_stack((a,a));
with wave.open(str(p/'ambience.wav'),'wb') as f: f.setnchannels(2);f.setsampwidth(2);f.setframerate(sr);f.writeframes((stereo*32767).astype('<i2').tobytes())
