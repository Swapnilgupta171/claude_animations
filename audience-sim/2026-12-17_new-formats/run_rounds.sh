#!/usr/bin/env bash
# Rounds 2-5 of the audience simulation: one ChatGPT thread per viewer, all 5 in parallel each round.
CX="$HOME/.claude/skills/codex-bridge/scripts/cx.py"
D="/d/cluade-animations/audience-sim/2026-12-17_new-formats"
LOG="$D/run_rounds.log"
declare -A T=(
  [meera]=01a282bd-3285-7692-b7da-72e66b93afea
  [nadia]=01a282bd-3303-7e73-a281-18c24700e479
  [zoya]=01a282bd-378d-7bb0-9f9e-b00736cf74c6
  [amira]=01a282bd-372d-77b0-9ff8-0413994f8870
  [jess]=01a282bd-3900-7e63-ae49-5c7e8dff39f0
)
for r in 2 3 4 5; do
  echo "=== round $r start $(date +%T)" >> "$LOG"
  for p in "${!T[@]}"; do
    f="$D/rounds/round-$r/$p.md"
    [ -s "$f" ] && { echo "$p r$r already exists" >> "$LOG"; continue; }
    (
      for try in 1 2; do
        python -I "$CX" send "${T[$p]}" "ROUND $r. Re-read ROUNDS.md: find your mood for round $r and the feed order for round $r. Your previous rounds happened on other days; this is a new day and a new mood, so let it really change how you react. Do round $r exactly as BRIEF.md says and write rounds/round-$r/$p.md. Stay fully in character. Do not end your turn until that file exists (check with a listing). Final reply: one line 'done round $r'." --model gpt-6.1-terra > "$D/.r${r}_$p.out" 2>&1
        [ -s "$f" ] && break
        echo "$p r$r try $try failed: $(grep -E '^(FAILED|TIMEOUT)' "$D/.r${r}_$p.out" | head -1)" >> "$LOG"
      done
      echo "$p r$r $( [ -s "$f" ] && echo ok || echo MISSING ) $(grep -oE '^LIMITS.*' "$D/.r${r}_$p.out" | tail -1)" >> "$LOG"
    ) &
  done
  wait
  echo "=== round $r end $(date +%T)" >> "$LOG"
done
echo "ALL DONE $(date +%T)" >> "$LOG"
