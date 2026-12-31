# rebuild reel A's preview: own file server, stills check is separate
cd /d/cluade-animations; P=/d/cluade-animations/papercraft-lab/.venv/Scripts/python.exe
$P -m http.server 8899 --bind 127.0.0.1 --directory D:/cluade-animations > nudge-reports/redesign/shorts/proof-reel/server.log 2>&1 & SV=$!; sleep 2
cd nudge-reports/redesign/shorts/proof-reel; rm -f sentence/tmp/n/*.png sentence/tmp/f/*.jpg; bash preview.sh sentence; kill $SV
