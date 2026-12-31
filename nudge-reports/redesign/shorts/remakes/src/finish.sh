# bash src/finish.sh r13 r14 ... : for each reel, once its voice is recorded: line it up, stills, sound, video, checks. Results in tmp/fin_<r>.log
for r in "$@"; do n=$r; [ -f reels/${r}t.js ] && n=${r}t; until grep -q "DONE $r" tmp/record.log; do sleep 5; done
{ D:/faceless-shorts-home/venv/Scripts/python.exe -B src/nudge_voice.py $r 2>&1 | grep -E "OK  |CHECK|==|Error|PAUSE" | sed 's/| spans.*//'; W=230 N=9 python src/shots.py $n; python src/mix.py $n; python src/render.py $n 2; D:/faceless-shorts-home/venv/Scripts/python.exe -B src/check.py $n 2>&1 | grep -v -i warn; } > tmp/fin_$r.log 2>&1
echo "$n finished"; grep -E "CHECK|ERR|FAILED|PAUSE|Error|LUFS|MB" tmp/fin_$r.log; done
