# compare a final upload file with the approved preview, on every frame
n=$1; r=$2; f=final/$n.mp4; ffprobe -v error -show_entries stream=codec_name,width,height,nb_frames,duration -of csv=p=0 $f | tr '\n' ' '
ffmpeg -hide_banner -i $f -i $r/tmp/draft.mp4 -lavfi "[0:v]scale=180:320:flags=area,format=gray[a];[1:v]scale=180:320:flags=area,format=gray[b];[a][b]ssim=stats_file=$r/tmp/ssim.txt" -an -f null - 2>&1 | grep -o "All:[0-9.]*"
echo "$n worst frames: $(sed -E 's/.*n:([0-9]+).*All:([0-9.]+).*/\2 \1/' $r/tmp/ssim.txt | sort -n | head -3 | tr '\n' ';')"
ffmpeg -hide_banner -i $f -af ebur128=peak=true -vn -f null - 2>&1 | grep -E "^ +(I|Peak):" | tr '\n' ' '; echo
