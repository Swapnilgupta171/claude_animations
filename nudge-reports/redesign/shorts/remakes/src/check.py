"""D:/faceless-shorts-home/venv/Scripts/python.exe -B src/check.py r01 [...] : finished video -> size, length, loudness, words heard, and out/<r>_sheet.jpg (one frame per 1.25 s)"""
import sys,subprocess,json,re;from pathlib import Path;P=Path(__file__).resolve().parents[1];S6=P.parent/'format'/'short6'/'src';sys.path.insert(0,str(S6))
import importlib.util;sp=importlib.util.spec_from_file_location('v6',S6/'voice.py');v6=importlib.util.module_from_spec(sp);sp.loader.exec_module(v6);wm=v6.WhisperModel('base.en',device='cpu',compute_type='int8',download_root=v6.LS.WHISPER_ROOT,local_files_only=True)
for r in sys.argv[1:]:
    f=P/'out'/f'{r}.mp4';print(r,subprocess.run(['ffprobe','-v','error','-show_entries','stream=codec_name,width,height,r_frame_rate:format=duration,size','-of','csv=p=0',str(f)],capture_output=True,text=True).stdout.replace('\n',' '))
    e=subprocess.run(['ffmpeg','-hide_banner','-i',str(f),'-af','ebur128=peak=true','-vn','-f','null','-'],capture_output=True,text=True).stderr;print('  LUFS',e.split('I:')[-1].split('LUFS')[0].strip(),'peak',e.split('Peak:')[-1].split('dBFS')[0].strip())
    w=P/'tmp'/f'chk_{r}.wav';subprocess.run(['ffmpeg','-y','-v','error','-i',str(f),'-ar','16000','-ac','1',str(w)],check=True);print('  heard:',' '.join(s.text.strip() for s in wm.transcribe(str(w),language='en',condition_on_previous_text=False)[0]))
    subprocess.run(['ffmpeg','-y','-v','error','-i',str(f),'-vf','fps=0.7,scale=200:-1,tile=12x3','-frames:v','1',str(P/'out'/f'{r}_sheet.jpg')],check=True)
