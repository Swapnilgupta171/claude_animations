#!/bin/bash
# RM_december overnight render (2026-12-06): every RM reel without a _final.mp4 -> render (chunked, retried) -> finish.
# One at a time. Plug the laptop in. Summary in render_queue.log. Safe to stop and start again: finished reels are skipped,
# finished chunks are kept.
cd "$(dirname "$0")/.."
LOG=RM_december/render_queue.log
echo "$(date '+%d %b %H:%M') START" >> $LOG
for d in RM[0-9][0-9]_*; do
  f="$d/renders/${d}_final.mp4"
  if [ -f "$f" ]; then ffprobe -v error -show_entries format=duration -of csv=p=0 "$f" >/dev/null 2>&1 && continue; rm -f "$f"; fi   # a half-written file (power cut) is redone
  [ -f "$d/data/mix.wav" ] || { echo "$(date +%H:%M) $d SKIPPED: not prepped (no data/mix.wav)" >> $LOG; continue; }
  t=$(date +%s); ok=""
  for i in 1 2 3 4 5; do
    timeout 1500 python ../engine-lab/tools/render_chunks.py $d > $d/render.log 2>&1 && { ok=1; break; }
  done
  if [ -z "$ok" ]; then echo "$(date +%H:%M) $d RENDER FAILED (see $d/render.log)" >> $LOG; continue; fi
  if python ../engine-lab/tools/finish.py $d > $d/finish.log 2>&1; then
    rm -rf "$d/renders/parts"   # chunks are only needed until the join (about 100 MB per reel)
    echo "$(date +%H:%M) $d ok $(( ($(date +%s) - t) / 60 )) min" >> $LOG
  else echo "$(date +%H:%M) $d FINISH FAILED (see $d/finish.log)" >> $LOG; fi
done
echo "$(date '+%d %b %H:%M') DONE" >> $LOG
