# Reel Lab workspace

The data for the `reel-lab` skill (`~/.claude/skills/reel-lab`): the trial-reel method for any Instagram page.
Ask Claude: "use reel lab with this idea: …", "score my trials", "what do I post today", "reel lab status".

- `pages/<page>/page.json`: slots, timezone, baseline, thresholds, capacity
- `pages/<page>/profile.md`: brand, arc, how the page renders
- `pages/<page>/playbook.md`: learnings
- `pages/<page>/ledger.json`: state (written only by lab.py)
- `pages/<page>/ideas/<ID>/pack.md`: idea packs

Tool: `python ~/.claude/skills/reel-lab/lab.py -h`. It is separate from the studio engine and Content OS on purpose (decided 2026-11-20).
