# verify.sh <reel>: length, streams, loudness, black/frozen parts, 12-frame sheet
cd /d/cluade-animations/nudge-reports/redesign/shorts/collage; n=$1; f=reels/$n/$n${2:-}.mp4
echo "$n $(ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,nb_frames,duration -of csv=p=0 $f | tr '\n' ' ') $(stat -c %s $f)"
ffmpeg -hide_banner -nostats -i $f -vf "scale=270:-2,blackdetect=d=0.15:pix_th=0.05,freezedetect=n=0.0005:d=1" -af ebur128=peak=true -f null - 2>&1 | grep -E "black_start|freeze_start|^ +I:|Peak:" | tr '\n' ' '; echo
d=$(ffprobe -v error -show_entries format=duration -of csv=p=0 $f)
ffmpeg -y -v error -i $f -vf "fps=24/$d,scale=230:-2,tile=12x2" -frames:v 1 _check/mp4_$n${2:-}.jpg
