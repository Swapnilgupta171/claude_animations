# Reel Lab: memory

## Status
- 2026-11-20: built. Skill at `~/.claude/skills/reel-lab` (SKILL.md, references/angles|hooks|scoring|pack-template, lab.py). First page: felt-sense (baseline + hit benchmark filled in). No ideas run yet. Dry run on a scratch page passed (idea → plan → record → judge → queue → main → revival).

## Decisions (the user)
- One main feed post a day at 19:30 IST, only ever a judged winner or a revival re-cut. Trials at 08:00, 12:00 and 15:00.
- Per idea: 3 angles (different visuals) x 3 hooks → 9 trials → 1 winner per angle → 3 main posts; the idea's runner-up returns as a re-cut 30-60 days later.
- Kept SEPARATE from the studio engine and Content OS for now: the user will add more Instagram pages and wants it to work like a skill.
- Capacity: ~6 renders a day if packaged in the pipeline. The creative bottleneck is one angle build (visuals) a day.

## Log
- 2026-11-20: v1 built and dry-run tested.
- 2026-11-20: FS-001 "The Pattern-Recognizing Empath" written from scratch (research + SCRIPT-PLAYBOOK §3b): angles A pattern/why_you, B cost/boundaries, C other_side/two_hearts, 3 hooks each (label/sting/contra). build.py in ideas/FS-001 writes studio projects 2026-11-20_fs-001{a,b,c}{1,2,3}. Trials scheduled 27-29 Nov (08/12/15 IST); judging 30 Nov-2 Dec. Content OS got the instagram_trial platform the same day.
- 2026-11-21: concept folder layout (owner's request): ideas/<ID>_<slug>/ holds CONCEPT.md (concept, research, angles, every hook + breakdown, full scripts, results) and one subfolder per angle <L>_<lens>_<title>/ANGLE.md. lab.py idea/angle create it; FS-001 moved to ideas/FS-001_pattern-recognizing-empath/ with docs.py regenerating the docs from build.py + voice timings + ledger. pack.md is gone.
- 2026-12-01: Content OS (Phase 3) now scores and judges Felt Sense trials itself (Insights screen, `app/insights.py`): same score, HIT and judge rule, live baseline, skip rate from the API. It only READS this workspace. SKILL.md Mode 3 and Mode 4 updated to say so (owner approved); old copy: SKILL.before-content-os-2026-12-01.md. This page's ledger.json was never scored (all variants still "scheduled").
