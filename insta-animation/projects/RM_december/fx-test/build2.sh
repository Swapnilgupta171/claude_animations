#!/bin/bash
set -e
R=../../RM01_manip_pain_partner_A; V=$R/renders/RM01_manip_pain_partner_A.mp4; A=$R/data/mix.wav
S=../../../sfx/pixabay; VIG=../../../assets/vignette.jpg; O=../../../assets/overlays
FONT="C\:/Windows/Fonts/arialbd.ttf"; AMB="aresample=48000,aformat=channel_layouts=stereo"
lab() { echo "drawtext=fontfile='$FONT':text='$1':fontsize=40:fontcolor=white:box=1:boxcolor=black@0.55:boxborderw=18:x=(w-tw)/2:y=150"; }
PAIN_A="[3:a]$AMB[m];[4:a]$AMB,loudnorm=I=-34:TP=-9,afade=t=in:d=1[r];[5:a]$AMB,loudnorm=I=-30:TP=-9,afade=t=in:d=0.5[h];[m][r][h]amix=inputs=3:normalize=0:duration=first[a]"
FEAR_A="[3:a]$AMB[m];[4:a]$AMB,loudnorm=I=-33:TP=-9,afade=t=in:d=1.5[w];[5:a]$AMB,loudnorm=I=-32:TP=-9,adelay=2500|2500[t];[6:a]$AMB,loudnorm=I=-30:TP=-9[c];[m][w][t][c]amix=inputs=4:normalize=0:duration=first[a]"
# edges: blurred copy merged in through the inverted vignette (sharp centre, soft edges)
EDGE="split[s][bl];[bl]gblur=sigma=SIG[bb];[2:v]scale=1080:1920,format=gbrp,negate,curves=all='0/0 0.35/0 1/1'[mk];[s][bb][mk]maskedmerge"
run() { # name start grade sigma vigexpr label ins agraph
  ffmpeg -v error -y -ss $2 -t 10 -i "$V" -loop 1 -t 10 -i "$VIG" -loop 1 -t 10 -i "$VIG" -ss $2 -t 10 -i "$A" $7 \
   -filter_complex "[0:v]$3,format=gbrp,${EDGE//SIG/$4}[e];[1:v]scale=1080:1920,format=gbrp[vg];[e][vg]blend=all_expr='$5',format=yuv420p,$(lab "$6")[v];$8" \
   -map "[v]" -map "[a]" -t 10 -r 30 -c:v libx264 -crf 22 -preset veryfast -c:a aac -b:a 160k -ar 48000 -ac 2 $1.mp4; echo made $1; }
# multiply vignette at opacity o:  A*(1-o) + A*B/255*o
PA="colorbalance=rs=-0.05:bs=0.07:rm=-0.02:bm=0.04,eq=saturation=0.78:contrast=1.04"
run 1a_pain 0.2 "$PA" 7 "A*(1-0.82)+A*B/255*0.82" "PAIN A · cold faded + soft blurred edges" "-stream_loop -1 -i $S/amb-rain-window.mp3 -stream_loop -1 -i $S/acc-heartbeat-slow.mp3" "$PAIN_A"
run 1b_pain 0.2 "$PA,eq=gamma=0.94" 12 "A*(1-0.9)+A*B/255*0.9" "PAIN B · colder + heavy tunnel edges" "-stream_loop -1 -i $S/amb-rain-window.mp3 -stream_loop -1 -i $S/acc-heartbeat-slow.mp3" "$PAIN_A"
FA="colorbalance=rs=-0.07:bs=0.09:rh=-0.03:bh=0.04,eq=brightness=-0.04:saturation=0.7:contrast=1.1"
run 2a_fear 9.5 "$FA" 8 "A*(1-(0.86+0.08*sin(2*PI*T/1.05)))+A*B/255*(0.86+0.08*sin(2*PI*T/1.05))" "FEAR A · dark + vignette breathing" "-stream_loop -1 -i $S/amb-wind-winter.mp3 -i $S/amb-thunder-distant.mp3 -stream_loop -1 -i $S/acc-heartbeat-intense.mp3" "$FEAR_A"
run 2b_fear 9.5 "$FA,hue=s=0.55" 14 "A*(1-(0.9+0.06*sin(2*PI*T/1.05)))+A*B/255*(0.9+0.06*sin(2*PI*T/1.05))" "FEAR B · near-grey + closing-in edges" "-stream_loop -1 -i $S/amb-wind-winter.mp3 -i $S/amb-thunder-distant.mp3 -stream_loop -1 -i $S/acc-heartbeat-intense.mp3" "$FEAR_A"
