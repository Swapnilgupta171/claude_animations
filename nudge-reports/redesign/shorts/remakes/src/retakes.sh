# bash src/retakes.sh "r02:g r08:h" : waits for the main recording to end, then 3 new takes of each weak line into voice/nudge_<r>/takes/<id>_<seed>.wav
until grep -q "DONE r06" tmp/record.log; do sleep 5; done; sleep 5; P=D:/cluade-animations/nudge-reports/redesign/shorts/remakes; cd /d/cluade-animations/studio/voiceclone
for q in $1; do r=${q%%:*}; chatterbox/.venv/Scripts/python.exe -I $P/src/retake.py refs/nudge_ref.wav $P/voice/nudge_$r/lines.json $P/voice/nudge_$r/takes ${q#*:} 11,23,42 8 2>/dev/null; done
