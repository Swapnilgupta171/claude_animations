#!/bin/bash
# RM_december prep queue (2026-12-06): first-use reels get a full draft (QA + contact sheet), the rest only voice..mix.
# One at a time (two Chromes crash). Summary in queue.log, details in each project's prep.log.
cd "$(dirname "$0")/.."
QA="RM03 RM04 RM05 RM07 RM09 RM11 RM13 RM15"
LOG=RM_december/queue.log; : > $LOG
run() { # project mode
  d=$1; mode=$2; t=$(date +%s)
  python ../engine-lab/tools/make.py $d $mode > $d/prep.log 2>&1
  if grep -q "^DONE" $d/prep.log; then st=ok; else st="FAILED: $(grep -m1 -E 'ERROR|FAILED' $d/prep.log)"; fi
  echo "$(date +%H:%M) $d $mode $(( $(date +%s) - t ))s $st" >> $LOG
}
for p in $QA; do run $(ls -d ${p}_*) --draft; done
for d in RM[0-9][0-9]_*; do
  n=${d%%_*}; [[ " $QA RM01 RM02 " == *" $n "* ]] && continue
  run $d --prep
done
echo "$(date +%H:%M) QUEUE DONE" >> $LOG
