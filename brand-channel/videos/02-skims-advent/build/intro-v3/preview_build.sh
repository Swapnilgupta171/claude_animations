# Rebuilds everything the live preview needs, without rendering the picture (about 1 minute).
# timeline -> cue lists + element list -> dialogue stem (audio only) -> music bed -> mix (preview audio = the clock)
set -e; cd "$(dirname "$0")"; EK=../../../../../studio/editkit
python timeline_v3.py > /dev/null && python build_v3.py && bash rebuild.sh
python compose_v3.py --audio-only > /dev/null
$EK/.venv/Scripts/python.exe $EK/musicbed.py music_v3.json stems/music.wav
$EK/.venv/Scripts/python.exe $EK/mix.py mix_v3.json
