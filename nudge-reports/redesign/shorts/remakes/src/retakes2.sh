# after retakes.sh: three spellings of r09 line d, two takes each
P=D:/cluade-animations/nudge-reports/redesign/shorts/remakes; until [ -s voice/nudge_r08/takes/h_42.wav ]; do sleep 5; done; sleep 5; cd /d/cluade-animations/studio/voiceclone
chatterbox/.venv/Scripts/python.exe -I $P/src/retake.py refs/nudge_ref.wav $P/tmp/r09_d.json $P/voice/nudge_r09/takes dA,dB,dC 7,11 8 2>/dev/null
