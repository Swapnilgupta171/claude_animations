#!/bin/sh
# One command: The Wanderer's Moon 月下行者 (Moonlit Papercut Diorama demo), 42 s, 1080×1920, 30 fps
set -e
HERE=$(cd "$(dirname "$0")" && pwd)
FILM=$(cd "$HERE/.." && pwd)
LIB=${LIB:-$(cd "$HERE/../../.." && pwd)}
export LIB

echo "Building Moonlit Papercut Diorama demo..."
PY="$LIB/.venv/bin/python"
[ -f "$PY" ] || PY="python3"

# 1. Subtitles and timeline sync
if [ -f "$HERE/tools/timeline.py" ]; then
  "$PY" "$HERE/tools/timeline.py" "$FILM/papercut-diorama.srt" || true
fi

# 2. Render master still for poster and gallery
if [ -f "$LIB/core/render/still.mjs" ]; then
  node "$LIB/core/render/still.mjs" "$HERE" 12.0 --out "$HERE/stills" || true
fi

echo "Done: $FILM/papercut-diorama.srt"
