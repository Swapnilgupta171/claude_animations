#!/bin/bash
# Felt Sense emotion finishes test (2026-12-06). Source: RM01 raw render + its louder mix.
set -e
R=../../RM01_manip_pain_partner_A; V=$R/renders/RM01_manip_pain_partner_A.mp4; A=$R/data/mix.wav
O=../../../assets/overlays; S=../../../sfx/pixabay; VIG=../../../assets/vignette.jpg
FONT="C\:/Windows/Fonts/arialbd.ttf"
COVER="scale=-2:1920,crop=1080:1920"
seg() { # name start look-filters overlay-chain label audio-extra-inputs audio-graph
  name=$1; st=$2; look=$3; ovl=$4; label=$5; ain=$6; agraph=$7
  eval ffmpeg -v error -y -ss $st -t 10 -i "$V" -loop 1 -t 10 -i "$VIG" $ovl -ss $st -t 10 -i "$A" $ain \
   -filter_complex "\"[0:v]$look,format=gbrp[b];[1:v]scale=1080:1920,format=gbrp[vg];$OVF;[b][vg]blend=all_mode=multiply:all_opacity=$VOP[bv];[bv][ov]blend=all_mode=screen:all_opacity=$OOP:shortest=1,format=yuv420p,drawtext=fontfile='$FONT':text='$label':fontsize=40:fontcolor=white:box=1:boxcolor=black@0.55:boxborderw=18:x=(w-tw)/2:y=150[v];$agraph\"" \
   -map "[v]" -map "[a]" -t 10 -r 30 -c:v libx264 -crf 22 -preset veryfast -c:a aac -b:a 160k -ar 48000 -ac 2 $name.mp4
  echo made $name
}
AMB="aresample=48000,aformat=channel_layouts=stereo"
# 1 PAIN: cool + faded, strong vignette, rain drops on glass; rain on window + slow heartbeat
VOP=0.8; OOP=0.45
OVF="[2:v]$COVER,format=gray,curves=all='0/0 0.5/0 0.8/0.6 1/1',format=gbrp,fps=30[ov]"
seg 1_pain 0.2 "colorbalance=rs=-0.04:bs=0.06:rm=-0.02:bm=0.03,eq=saturation=0.85" "-stream_loop -1 -i $O/rain-glass-2.mp4" "PAIN · rain on glass + heartbeat" \
 "-stream_loop -1 -i $S/amb-rain-window.mp3 -stream_loop -1 -i $S/acc-heartbeat-slow.mp3" \
 "[3:a]$AMB[m];[4:a]$AMB,loudnorm=I=-34:TP=-9,afade=t=in:d=1[r];[5:a]$AMB,loudnorm=I=-30:TP=-9,afade=t=in:d=0.5[h];[m][r][h]amix=inputs=3:normalize=0:duration=first[a]"
# 2 FEAR: darker cool, heavier vignette, drifting fog; winter wind + distant thunder + slow clock
VOP=0.88; OOP=0.22
OVF="[2:v]scale=1080:1920,format=gbrp,fps=30[ov]"
seg 2_fear 9.5 "colorbalance=rs=-0.06:bs=0.08,eq=brightness=-0.03:saturation=0.8:contrast=1.06" "-stream_loop -1 -i $O/fog-2.mp4" "FEAR · fog + wind, thunder, clock" \
 "-stream_loop -1 -i $S/amb-wind-winter.mp3 -i $S/amb-thunder-distant.mp3 -stream_loop -1 -i $S/acc-clock-slow.mp3" \
 "[3:a]$AMB[m];[4:a]$AMB,loudnorm=I=-33:TP=-9,afade=t=in:d=1.5[w];[5:a]$AMB,loudnorm=I=-32:TP=-9,adelay=2500|2500[t];[6:a]$AMB,loudnorm=I=-34:TP=-9[c];[m][w][t][c]amix=inputs=4:normalize=0:duration=first[a]"
# 3 VALIDATION: neutral, medium vignette, slow dust; soft rain + celestial chime on the reveal
VOP=0.6; OOP=0.7
OVF="[2:v]$COVER,format=gbrp,fps=30[ov]"
seg 3_validation 24.0 "eq=saturation=0.95" "-stream_loop -1 -i $O/dust-blue.mp4" "VALIDATION · dust + soft rain, chime" \
 "-stream_loop -1 -i $S/amb-rain-soft.mp3 -i $S/soft-chime-celestial.mp3" \
 "[3:a]$AMB[m];[4:a]$AMB,loudnorm=I=-36:TP=-9[r];[5:a]$AMB,atrim=0:6,loudnorm=I=-28:TP=-9,afade=t=out:st=4:d=2,adelay=1100|1100[c];[m][r][c]amix=inputs=3:normalize=0:duration=first[a]"
# 4 ASPIRATION: slightly warm, lighter vignette, warm light leak; soft wind in leaves + harp up
VOP=0.45; OOP=0.4
OVF="[2:v]$COVER,format=gbrp,fps=30[ov]"
seg 4_aspiration 34.0 "colorbalance=rs=0.04:gs=0.01:bs=-0.03,eq=saturation=1.02" "-stream_loop -1 -i $O/light-leak-burn.mp4" "ASPIRATION · warm light leak + harp" \
 "-stream_loop -1 -i $S/amb-wind-leaves.mp3 -i $S/soft-harp-up.mp3" \
 "[3:a]$AMB[m];[4:a]$AMB,loudnorm=I=-34:TP=-9[w];[5:a]$AMB,loudnorm=I=-27:TP=-9,adelay=500|500[h];[m][w][h]amix=inputs=3:normalize=0:duration=first[a]"
# 5 CALM CLOSE: warm, soft vignette, soft window light + paper texture; rain with wind chimes + harp down
VOP=0.35; OOP=0.14
OVF="[2:v]$COVER,format=gbrp,fps=30[lk];[3:v]scale=1080:1920,format=gbrp[pp];[lk][pp]blend=all_mode=softlight:all_opacity=0.35[ov]"
seg 5_calm 43.4 "colorbalance=rs=0.05:bs=-0.04:rh=0.03,eq=saturation=1.0" "-stream_loop -1 -i $O/light-leak-flare.mp4 -loop 1 -t 10 -i $O/paper-texture.jpg" "CALM CLOSE · window light, paper + harp" \
 "-stream_loop -1 -i $S/amb-rain-windchimes.mp3 -i $S/soft-harp-down.mp3" \
 "[4:a]$AMB[m];[5:a]$AMB,loudnorm=I=-34:TP=-9[w];[6:a]$AMB,atrim=0:8,loudnorm=I=-29:TP=-9,afade=t=out:st=6:d=2[h];[m][w][h]amix=inputs=3:normalize=0:duration=first[a]"
