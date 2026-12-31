"""final.py REEL : full 1080p frames + mix -> final/NAME-MASTER.mp4 (highest quality) and final/NAME.mp4 (under 47 MiB, for Telegram and upload)"""
import sys,subprocess as sp;from pathlib import Path
B=Path(__file__).resolve().parent;R=sys.argv[1];F=B/R;sys.dont_write_bytecode=True;sys.path.insert(0,str(F));from acting import DUR
NM={'clock':'01-countdown-timer','iliad':'02-amazon-iliad','reviews':'03-five-star-reviews'}[R];N=int(DUR*30);fs=list((F/'tmp/full').glob('*.jpg'));assert len(fs)==N,(R,len(fs),N)
src=['-framerate','30','-i',str(F/'tmp/full/%04d.jpg')];col=['-vf','scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-color_range','tv'];aud=['-c:a','aac','-b:a','256k','-ar','48000','-movflags','+faststart','-t',str(DUR)];ff=['ffmpeg','-v','error','-y']
O=B/'final';M=O/f'{NM}-MASTER.mp4';T=O/f'{NM}.mp4'
sp.check_call([*ff,*src,'-i',str(F/'tmp/mix.wav'),*col,'-c:v','libx264','-preset','fast','-crf','17','-threads','4','-profile:v','high',*aud,str(M)])
br=int(45.5*2**20*8/DUR-256000-20000);x=['-c:v','libx264','-preset','medium','-b:v',str(br),'-maxrate',str(int(br*1.8)),'-bufsize',str(br*3),'-threads','4','-profile:v','high','-passlogfile',str(F/'tmp/p2')]
sp.check_call([*ff,'-i',str(M),*x,'-pass','1','-an','-f','null','-']);sp.check_call([*ff,'-i',str(M),'-map','0:v','-map','0:a',*x,'-pass','2','-c:a','copy','-movflags','+faststart',str(T)])
print(R,'master MiB',round(M.stat().st_size/2**20,1),'upload MiB',round(T.stat().st_size/2**20,1),'video kbps',br//1000)
