cd /d/cluade-animations/nudge-reports/redesign/shorts/collage
for n in "$@"; do /d/cluade-animations/papercraft-lab/.venv/Scripts/python.exe kit/render.py $n 4 2>&1 | tail -4; bash _check/verify.sh $n; done
