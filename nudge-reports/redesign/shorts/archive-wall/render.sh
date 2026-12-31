# full 1080p frames, 4 browsers at a time; a second pass fills anything a browser missed
P=D:/cluade-animations/papercraft-lab/.venv/Scripts/python.exe
for r in clock iliad reviews; do for pass in 1 2; do for k in 0 1 2 3; do $P -B shoot.py $r final $k 4 > $r/tmp/r$k.log 2>&1 & sleep 1; done; wait; done; echo "$r $(ls $r/tmp/full | wc -l) $(date +%T)"; done
