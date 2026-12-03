#!/bin/sh
# One command: Rosy in the Cold 冷风里的红脸蛋 (Soft Paper Cut demo), 35.3 s, 1080×1920, 30 fps.
# Needs Node 22+, Chrome, ffmpeg, Python 3 with numpy + scipy. The voice (Kokoro af_heart) is rebuilt with the
# faceless-shorts voice.py when FACELESS is set; otherwise the film renders with music and sound only.
set -e
HERE=$(cd "$(dirname "$0")" && pwd)
LIB=${LIB:-$(cd "$HERE/../../.." && pwd)}
OUT=${OUT:-$HERE/out}
PY="$LIB/.venv/bin/python"; [ -f "$PY" ] || PY=python3
cd "$HERE"
if [ -n "${FACELESS:-}" ] && [ ! -f data/narration.wav ]; then
  "$FACELESS/scripts/py" "$FACELESS/scripts/voice.py" . && "$FACELESS/scripts/py" "$FACELESS/scripts/words.py" .
fi
node tools/capture.mjs check | tail -1
node tools/capture.mjs cues
"$PY" tools/mix.py .
mkdir -p "$OUT"
node tools/capture.mjs video "$OUT/soft-papercut.mp4"
node tools/style_sheet.mjs
echo "Done: $OUT/soft-papercut.mp4 (style sheet: $HERE/../style-sheet.png)"
