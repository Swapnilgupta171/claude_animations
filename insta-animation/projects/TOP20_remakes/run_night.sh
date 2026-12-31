#!/bin/bash
# Batches 2-4 of the TOP20 remakes (topics 06-20, 30 reels), one after another. Run at night:
#   bash TOP20_remakes/run_night.sh   (from insta-animation/projects)
# Batch 1 (topics 01-05) ran in the day with: bash TOP20_remakes/run_batch.sh "TP0[1-5]"
cd "$(dirname "$0")"
bash run_batch.sh "TP0[6-9]"; bash run_batch.sh "TP10"     # batch 2: topics 06-10
bash run_batch.sh "TP1[1-5]"                               # batch 3: topics 11-15
bash run_batch.sh "TP1[6-9]"; bash run_batch.sh "TP20"     # batch 4: topics 16-20
