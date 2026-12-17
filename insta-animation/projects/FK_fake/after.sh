#!/bin/bash
# wait for the running queue to finish, then run it again (it only does what is not done yet: GF02, GF03)
cd /d/cluade-animations/insta-animation/projects
until grep -q DONE FK_fake/queue.log; do sleep 60; done
bash FK_fake/queue.sh > FK_fake/queue2.out 2>&1
