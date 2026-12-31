#!/usr/bin/env bash
# Full analysis of one downloaded video folder (source/vN/video.mp4) into analysis/vN/
# Usage (from sound-design-kb): bash tools/process_video.sh v1
set -e
v=$1; S=source/$v; A=analysis/$v; mkdir -p $A
VPY=../video-editor-kb/tools/venv/Scripts/python.exe
WPY=~/.faceless-shorts/venv/Scripts/python.exe
EAR=../tools/earshot/Scripts/earshot.exe
ffmpeg -v error -y -i $S/video.mp4 -ac 1 -ar 16000 $A/audio16k.wav
ffmpeg -v error -y -i $S/video.mp4 -vn -ac 2 -ar 48000 $A/audio48k.wav
vtt=$(ls $S/*.en-orig.vtt $S/*.en.vtt 2>/dev/null | head -1 || true)
[ -n "$vtt" ] && python -I tools/vtt_clean.py "$vtt" $A/yt_subs_clean.txt
$VPY -I tools/analyze_shots.py $S/video.mp4 $A > $A/shots.log 2>&1
$VPY -I tools/keyframes_and_sheets.py $S/video.mp4 $A $S/video.info.json > $A/sheets.log 2>&1
$VPY -I tools/timed_sheets.py $S/video.mp4 $A 2 > $A/timed.log 2>&1
$WPY -I tools/transcribe.py $A/audio16k.wav $A/transcript > $A/transcribe.log 2>&1
echo "$v done"
