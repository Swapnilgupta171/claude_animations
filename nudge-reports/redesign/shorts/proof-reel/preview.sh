# preview.sh REEL : every Nudge frame, every picture frame (4 browsers at most), mix, 720p PREVIEW.html
P=/d/cluade-animations/papercraft-lab/.venv/Scripts/python.exe;r=$1
$P -B nudge.py $r stops
for k in 0 1 2 3; do $P -B nudge.py $r frames $k 4 > $r/tmp/n$k.log 2>&1 & done; wait; echo "$r nudge $(ls $r/tmp/n | wc -l) $(date +%T)"
$P -B mix.py $r > $r/tmp/mix.log 2>&1 &
for k in 0 1 2 3; do $P -B shoot.py $r frames $k 4 > $r/tmp/r$k.log 2>&1 & sleep 1; done; wait; echo "$r frames $(ls $r/tmp/f | wc -l) $(date +%T)"; tail -1 $r/tmp/mix.log
$P -B finish.py $r -r; echo "$r done $(date +%T)"
