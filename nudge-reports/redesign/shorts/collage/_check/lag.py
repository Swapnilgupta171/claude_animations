import subprocess,numpy as np
def r(f):return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar','8000','-f','f32le','-'],capture_output=True).stdout,np.float32)
for n,a,b in [('short3','format/short3/assets/mix.wav','collage/reels/short3/mix.wav')]+[(f'short{i}',f'format/short{i}/assets/voice.wav',f'format/short{i}/assets/mix.wav') for i in(2,4,5)]:
    x,y=r(a),r(b);N=2**20;c=np.fft.irfft(np.fft.rfft(y,N)*np.conj(np.fft.rfft(x,N)));k=int(np.argmax(np.abs(c)));k=k-N if k>N//2 else k;print(n,'lengths',round(len(x)/8000,2),round(len(y)/8000,2),'lag ms',round(k/8,1))
