set -u
D=/d/cluade-animations/brand-channel/videos/02-skims-advent/style-tests/data-physical
PY=C:/Users/Lenovo/AppData/Local/Python/bin/python3.14
CH="/c/Program Files/Google/Chrome/Application/chrome.exe"; [ -f "$CH" ] || CH="/c/Program Files (x86)/Google/Chrome/Application/chrome.exe"
PROF="C:/Users/Lenovo/AppData/Local/Temp/claude/8d37eaea24a682f2/1adabbdd-f050-4bda-b4c8-32ddc11e84b7/scratchpad/chprof_cap"
rm -f $D/render/frames/*.jpg; date +%T
$PY -I $D/render/save_server.py "D:/cluade-animations/brand-channel/videos/02-skims-advent/style-tests/data-physical" 8792 & SP=$!
sleep 1
"$CH" --headless=new --hide-scrollbars --enable-unsafe-swiftshader --use-angle=swiftshader --window-size=1920,1080 --remote-debugging-port=0 --user-data-dir="$PROF" "http://127.0.0.1:8792/capture.html?preview" >/dev/null 2>&1 &
wait $SP; date +%T
powershell.exe -NoProfile -Command "Get-CimInstance Win32_Process | Where-Object { \$_.CommandLine -like '*chprof_cap*' } | ForEach-Object { Stop-Process -Id \$_.ProcessId -Force -ErrorAction SilentlyContinue }"
ls $D/render/frames | wc -l
ffmpeg -y -loglevel error -framerate 30 -i $D/render/frames/f_%04d.jpg -c:v libx264 -preset slow -crf 16 -pix_fmt yuv420p -movflags +faststart $D/render/promise-vs-box_test.mp4 && ls -la $D/render/promise-vs-box_test.mp4
