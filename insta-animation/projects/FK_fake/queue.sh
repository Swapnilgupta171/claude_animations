#!/bin/bash
# 2026-12-13 queue: render FK01-08, then prep + render GF02-08 (v2, unique designs). One Chrome at a time.
cd "$(dirname "$0")/.."
LOG=FK_fake/queue.log; PK=FK_fake/package.py
one() {  # render + finish + package one project
  d=$1; t=$(date +%s); ok=""
  [ -f ../videos/2026-12-13_$d/caption.txt ] && return   # already done (safe to restart)
  for i in 1 2 3 4 5; do timeout 1500 python ../engine-lab/tools/render_chunks.py $d > $d/render.log 2>&1 && { ok=1; break; }; done
  [ -z "$ok" ] && { echo "$(date +%H:%M) $d RENDER FAILED" >> $LOG; return; }
  python ../engine-lab/tools/finish.py $d > $d/finish.log 2>&1 || echo "$(date +%H:%M) $d finish failed" >> $LOG
  python $PK $d > $d/package.log 2>&1 && { rm -rf $d/renders/parts; echo "$(date +%H:%M) $d ok $(( ($(date +%s)-t)/60 )) min" >> $LOG; } || echo "$(date +%H:%M) $d PACKAGE FAILED" >> $LOG
}
echo "$(date '+%d %b %H:%M') START" >> $LOG
for d in FK0*_*; do one $d; done
for d in GF0[2-8]_*; do
  [ -f ../videos/2026-12-13_$d/caption.txt ] && continue
  python ../engine-lab/tools/make.py $d --prep > $d/prep.log 2>&1
  grep -q "CHECK OK" $d/prep.log && [ -f $d/data/mix.wav ] || { echo "$(date +%H:%M) $d PREP FAILED" >> $LOG; continue; }
  (cd $d && node ../../engine-lab/tools/capture.mjs . sheet review/sheet.jpg 3 7 > /dev/null 2>&1)
  one $d
done
echo "$(date '+%d %b %H:%M') DONE" >> $LOG
