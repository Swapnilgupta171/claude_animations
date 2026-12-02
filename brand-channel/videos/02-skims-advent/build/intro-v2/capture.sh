# Captures intro.html (v2) to render/frames with headless Chrome. Usage: bash capture.sh [FROM_FRAME]
# Uses the real GPU (no SwiftShader): software rendering ran at about 1 frame a second on this laptop.
set -u
D=/d/cluade-animations/brand-channel/videos/02-skims-advent/build/intro-v2
PY=C:/Users/Lenovo/AppData/Local/Python/bin/python3.14
CH="/c/Program Files/Google/Chrome/Application/chrome.exe"
PROF="D:/cluade-animations/.cache/chprof_cap_v2"
FROM=${1:-0}
[ "$FROM" = 0 ] && rm -f $D/render/frames/*.jpg
date +%T
$PY -I $D/save_server.py "D:/cluade-animations/brand-channel/videos/02-skims-advent/build/intro-v2" 8793 & SP=$!
sleep 1
"$CH" --headless=new --hide-scrollbars --window-size=1920,1080 --remote-debugging-port=0 --user-data-dir="$PROF" "http://127.0.0.1:8793/intro.html?capture&from=$FROM" >/dev/null 2>&1 &
wait $SP; date +%T
powershell.exe -NoProfile -Command "Get-CimInstance Win32_Process | Where-Object { \$_.CommandLine -like '*chprof_cap_v2*' } | ForEach-Object { Stop-Process -Id \$_.ProcessId -Force -ErrorAction SilentlyContinue }"
ls $D/render/frames | wc -l
