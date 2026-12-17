#!/bin/bash
# Tonight (2026-12-06): wait for the prep queue, redo the reels whose scenes changed after they were prepped, then render all.
cd "$(dirname "$0")/.."
until grep -q "QUEUE DONE" RM_december/queue.log; do sleep 30; done
LOG=RM_december/queue.log
python ../engine-lab/tools/make.py $(ls -d RM03_*) --draft > $(ls -d RM03_*)/prep.log 2>&1
echo "$(date +%H:%M) RM03 redo --draft: $(grep -c '^DONE' $(ls -d RM03_*)/prep.log)" >> $LOG
for p in RM04 RM11 RM12 RM15 RM16; do
  d=$(ls -d ${p}_*)
  python ../engine-lab/tools/make.py $d --from check --prep > $d/prep2.log 2>&1
  echo "$(date +%H:%M) $p redo from check: $(grep -c '^DONE' $d/prep2.log)" >> $LOG
done
for d in RM[0-9][0-9]_*; do   # anything that failed in the queue gets one more try
  [ -f $d/data/mix.wav ] && [ $d/data/mix.wav -nt $d/scenes.json ] && continue
  python ../engine-lab/tools/make.py $d --prep > $d/prep3.log 2>&1
  echo "$(date +%H:%M) $d retry: $(grep -c '^DONE' $d/prep3.log)" >> $LOG
done
echo "$(date +%H:%M) CHAIN PREP DONE, rendering" >> $LOG
bash RM_december/run_render.sh
