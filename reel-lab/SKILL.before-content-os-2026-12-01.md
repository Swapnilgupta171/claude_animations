---
name: reel-lab
description: Run the trial-reel method for any Instagram page - turn one idea into 3 angles x 2-3 hooks of trial reels, schedule them, read the trial insights, pick one winner per angle for the single daily main post, and queue revivals 30-60 days later. Use when the user says "use reel lab", "use the spec/the lab with this idea", "make the trial reels for X", "score my trials", "which hook won", "what do I post today", "what's due", "how much content do I need", "add a new page", or pastes trial-reel insights screenshots.
---

# Reel Lab

One idea becomes several trial reels. Trials go to non-followers only. The best hook of each angle becomes a main feed post, and the runner-up comes back later as a re-cut. This skill does the planning, writing, scheduling and judging. **It does not render.** Each page renders with its own pipeline, as described in its `profile.md`.

- **Workspace (durable data):** `D:\cluade-animations\reel-lab\`
  - `pages/<page>/page.json`: machine settings (slots, timezone, baseline, thresholds)
  - `pages/<page>/profile.md`: brand, voice, arc, length, **how this page renders**
  - `pages/<page>/playbook.md`: what has won or lost on this page so far (read before writing)
  - `pages/<page>/persona.md`: who watches (age, gender, countries from the IG API), the stage of life they are in, 2-3 personas with their inner thoughts and moments, and a persona x arena content map. `pages/<page>/audience/<date>.json` holds the raw snapshot.
  - `pages/<page>/ledger.json`: every idea, angle, variant, result, queue and revival (only `lab.py` writes it)
  - `pages/<page>/ideas/<ID>_<slug>/`: **one folder per concept**
    - `CONCEPT.md`: what the concept is, research, the angles, every hook with its breakdown, the full scripts, schedule, results
    - `<L>_<lens>_<title>/ANGLE.md`: one subfolder per angle (claim, visual world, hooks + breakdown, body script with timings, files, result)
    - optional `build.py` (writes the render projects) and `docs.py` (regenerates CONCEPT.md and the ANGLE.md files from build.py, real voice timings and the ledger; copy FS-001's and adapt)
- **Tool:** `python ~/.claude/skills/reel-lab/lab.py <command> <page> ...`. Run `lab.py -h` to list commands. Set `PYTHONIOENCODING=utf-8`.
- **IDs:** `FS-012` is an idea, `FS-012B` an angle, `FS-012B2` a variant (idea 12, angle B, hook 2). Every file, trial post and result uses the variant ID.

## Which page

If the user names a page, use it. If only one page exists in `pages/`, use that one. Otherwise ask. Always read `page.json`, `profile.md`, `playbook.md` and `persona.md` before writing anything.

## Mode 1: idea → concept folder ("use reel lab with this idea")

1. `lab.py idea <page> "<short title>"` allocates the ID, registers the angle and variant slots (counts come from page.json), and creates the concept folder `ideas/<ID>_<slug>/` with `CONCEPT.md`.
2. **Pick who it's for** from `persona.md`: the persona, the life arena, the stage and the exact moment (time, place, object). Write it in CONCEPT.md → Who it's for. Then **research that moment** (persona.md → Research checklist: five real sentences people use, the psychology term, one study, the one door). Put notes in CONCEPT.md → Research notes. Every script should name a specific moment before it names the psychology, and leave one small thing she can do.
3. **Pick 3 angles** with `references/angles.md`. Each angle comes from a different lens, works on its own, and gets its **own visual world** (setting, palette, central symbol, opening image). Then record each one: `lab.py angle <page> <ID>A --lens pull --title "..." --tag <series>`. This creates the angle subfolder `A_<lens>_<title>/` with `ANGLE.md`.
4. **Write each angle's body script once**, following the page's arc and target length. The body starts right after the hook and is the same for every hook of that angle.
5. **Write the hooks** with `references/hooks.md`. They are 2-3 per angle, each of a different hook type. A hook changes only the first spoken line, the first image and the cover text. If `ig-reel` is installed, score the hooks with its `hookscore.py`; the score is advisory.
6. Write the caption plus one comment question per angle. Strip AI tells (no em dashes; use `ig-human` if it's installed).
7. Fill **every ANGLE.md** (claim, visual world, the hooks table, **a breakdown per hook**: type, words, spoken seconds, hook card, cover, opening image + its first visible change, why it could win, risk; the body script; caption, question, hashtags; sources; files) and **CONCEPT.md** (concept, research, angles table, all hooks + a one-line breakdown each, the full scripts, a **Render handoff** written for this page's pipeline). After rendering, fill in the real spoken seconds from the voice timings.
8. Run `lab.py plan <page> --write` and paste the trial schedule into CONCEPT.md.
9. Tell the user: the 3 angles in one line each, the hook lines, the schedule, and what to render first. Remind them of the variant-ID file names.

## Mode 2: logging along the way

- Rendered: `lab.py ready <page> FS-012A1 FS-012A2 ...`
- Trial posted: `lab.py posted <page> FS-012A1 [--at "2026-11-21 08:00"]`. Without `--at`, the planned slot or the current time is used.
- Main post went out: `lab.py main <page> FS-012A1 [--at ...]`
- Revival went out: `lab.py revived <page> FS-012A2 [--at ...]`
- **If the page has a calendar app** (`profile.md` → Posting says which), mark the same event there too. Felt Sense uses Content OS: platform `instagram_trial` for trials, `instagram` for the 19:30 main post. Reel Lab owns the scores; the calendar owns posting state.

## Mode 3: results ("score my trials", screenshots pasted)

**Felt Sense: most numbers are already in Content OS** (Instagram sync, twice a day). Read the variant's `instagram_trial` stats rows from `D:\cluade-animations\content-os\data\ledger.json` (item `fs:<date>_fs-001a1` etc.): views, saves, shares, likes and avg_watch_s. Convert saves, shares and likes to % of views, and take `--len` from the item's `duration_s`. Only **skip rate** still needs a screenshot. Leave out `--skip` if there isn't one.


1. Read each screenshot: **views, skip rate, average watch time, reel length, share rate, save rate**, and if shown, like rate and follows. Match each screenshot to a variant ID by its hook or cover text; ask if it isn't clear.
2. `lab.py record <page> <VID> --at 72h --views 2402 --skip 32.9 --watch 15.4 --len 48 --share 0.9 --save 1.4 --like 3.8 --follows 10`. Use `--at 24h` for an early check.
3. If `record` prints **HIT**, run `lab.py judge <page> <angle-id>` straight away; don't wait for the other hooks.
4. Once every hook of an angle has 72h data, run `lab.py judge <page> FS-012` (or `FS-012B`). This picks the winners, puts them in the main queue, and schedules the idea's runner-up as a revival.
5. Explain the result in plain words, with ratios against this page's baseline (`references/scoring.md`). Write the scores and the winner into each ANGLE.md → Result and CONCEPT.md → Results (or re-run the concept's `docs.py`). Then add one line to `playbook.md` saying what won and why you think so.

## Mode 4: daily and weekly

- `lab.py today <page>`: trials to post today and their slots, tonight's main post, results due for recording, angles ready to judge, and revivals due.
- `lab.py status <page>`: counts for each stage, days of buffer in the main queue, and **how many new angles to build this week** to keep the buffer at target.
- `lab.py queue <page>`: the main queue with the suggested date for each post.
- **Weekly review** (when asked): read the ledger and update `playbook.md`. Which lenses, hook types, tags and lengths win? What should stop? Mark which persona and arena each winner served, and update persona.md → Content map.
- **Monthly persona refresh** (or when asked "who watches us"): `python D:\cluade-animations\reel-lab\tools\ig_audience.py pages/<page>/audience/<date>.json <content-os token json>` (read-only, never prints the token). Then update persona.md's numbers and anything the new data contradicts. Mark claims as data or as a hypothesis.

## Mode 5: new page

Run `lab.py init <page> --code XX --tz +05:30 --handle @x`. Then fill `profile.md` and `page.json` with the user:
- brand, voice, arc and length
- how the page renders
- main and trial slots
- capacity
- baseline (median of 3-5 typical reels) and any hit as the benchmark
- a first `persona.md` once the page has about 100 followers (the IG demographics API needs that); before then, a hypothesis persona from the niche

Until a real baseline exists, keep the template's thresholds and say that judging is rough.

## Method rules (all pages)

- **One main post a day** at the page's main slot, and only ever a judged winner or a revival. Trials go in the trial slots, at least 4 hours from the main slot.
- **Winner → main:** use Instagram's "share to profile/followers" on the winning trial at the main slot. It keeps the views it already has. Never re-upload the same file.
- **Revival:** 30-60 days after the related main post, post a **re-cut** (new hook line, new cover, new sound, maybe a new ending), never the identical file.
- **Clean tests:** hooks of one angle differ only in the first ~2.5 s and the cover. `plan` rotates slots so that each angle's hooks land at different times of day.
- **Capacity math:** each idea gives `angles` main posts and `angles x hooks` trials. Main posts per week ÷ angles per idea = ideas per week. `status` does this for you.
- **A hit idea gets a family:** when an angle hits, add a new idea with 3 fresh angles on the same feeling, and queue a re-cut of the hit as a revival.
