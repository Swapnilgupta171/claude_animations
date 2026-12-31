# bash src/ready.sh r02 [page name] : wait until that reel's voice is recorded, then line it up with the script and make stills
r=$1; n=${2:-$1}; until grep -q "DONE $r" tmp/record.log; do sleep 4; done
D:/faceless-shorts-home/venv/Scripts/python.exe -B src/nudge_voice.py $r 2>&1 | grep -v -i warn | grep -E "OK|CHECK|==|Error|assert"; W=300 N=7 python src/shots.py $n
