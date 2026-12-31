#!/bin/bash
# TOP20 remakes batch (2026-12-20). One reel at a time (two Chromes crash). Safe to stop and rerun: finished steps are skipped.
# Phase 1: prep every project (lint, voice, words, lint2, check, cues, mix); TP01T/TP01M get a full draft (QA + contact sheet).
# Phase 2: render (chunked, retried) -> finish.py (vignette + grade) -> package.py (videos/2026-12-20_<project>/).
# Summary: TOP20_remakes/batch.log. Details: <project>/prep.log, render.log, finish.log, package.log.
cd "$(dirname "$0")/.."
LOG=TOP20_remakes/batch.log
# Optional topic filter, e.g. "TP0[1-5]" = topics 01-05 (both versions). Default: all 20.
PAT="${1:-TP[0-9][0-9]}"
echo "$(date '+%d %b %H:%M') START $PAT" >> $LOG
for d in ${PAT}[TM]_*; do
  [ -f "$d/data/mix.wav" ] && continue
  mode=--prep   # no QA draft (owner 2026-12-21: old method, QA not needed)
  t=$(date +%s)
  python ../engine-lab/tools/make.py $d $mode > $d/prep.log 2>&1
  if [ -f "$d/data/mix.wav" ]; then st=ok; else st="PREP FAILED: $(grep -m1 -E 'ERROR|FAILED' $d/prep.log)"; fi
  echo "$(date +%H:%M) prep $d $(( $(date +%s) - t ))s $st" >> $LOG
done
echo "$(date +%H:%M) PREP DONE $PAT" >> $LOG
for d in ${PAT}[TM]_*; do
  out=../videos/2026-12-20_$d
  ls $out/*_voice-only.mp4 >/dev/null 2>&1 && continue
  [ -f "$d/data/mix.wav" ] || { echo "$(date +%H:%M) $d SKIPPED: not prepped" >> $LOG; continue; }
  t=$(date +%s)
  f="$d/renders/$d.mp4"
  if ! ffprobe -v error -show_entries format=duration -of csv=p=0 "$f" >/dev/null 2>&1; then
    ok=""
    for i in 1 2 3 4 5; do timeout 1500 python ../engine-lab/tools/render_chunks.py $d > $d/render.log 2>&1 && { ok=1; break; }; done
    [ -z "$ok" ] && { echo "$(date +%H:%M) $d RENDER FAILED (see $d/render.log)" >> $LOG; continue; }
  fi
  python ../engine-lab/tools/finish.py $d > $d/finish.log 2>&1 || { echo "$(date +%H:%M) $d FINISH FAILED" >> $LOG; continue; }
  python TOP20_remakes/package.py $d > $d/package.log 2>&1 || { echo "$(date +%H:%M) $d PACKAGE FAILED" >> $LOG; continue; }
  rm -rf "$d/renders/parts"
  echo "$(date +%H:%M) $d ok $(( ($(date +%s) - t) / 60 )) min" >> $LOG
done
echo "$(date '+%d %b %H:%M') DONE $PAT" >> $LOG
