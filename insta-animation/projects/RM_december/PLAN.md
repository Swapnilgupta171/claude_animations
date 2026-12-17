# December remakes: plan (owner-approved direction, 2026-12-06)

Scripts: `SCRIPTS.md`. 2 topics x (4 hooks x 3 middles) x 2 endings = 48 reels (24 Type A, 24 Type B).

## Why
Owner has exams in December, so a large stock of reels is needed. Each part (hook emotion, middle, ending type) appears in
several reels, so 24 h results can be averaged per part: which emotion hooks best, which relationship relates most, which ending works.

## Posting
1-4 PM is blocked by exams. Trial slots: 11 AM, 12 PM, 6 PM, 7:20, 8:40, 10 PM (6/day) + the 7 PM main (best trial so far, Share to profile).
Alternate the two topics; no same hook+middle on the same day.

## Visual direction
- **New visuals, same look:** Soft Paper Cut, built in this lab with `"direction": "world"`. No old renders reused.
- **Hand-off frame:** every part starts and ends on the main character in a mid shot, same world and palette, so any hook joins any middle and any middle joins either ending.
- **Hooks (first 3 s, motion in frame 1):**
  - Pain: close on her face, tear or slump; dusk/plum; sad piano. (Manipulator: she types "I'm sorry" for his mistake. Explaining: a long paragraph deleted.)
  - Aspiration: she straightens, light on her; he cries, she isn't moved; crane up; amber; hopeful.
  - Validation: mirror, tag "TOO SENSITIVE" crossed out, she looks up; teal; emotional piano.
  - Fear: his shadow grows behind her, the tears pull like a thread; tilted frame; ink/red; tense.
- **Middles (look like their own life: phones, real-sounding texts, known places):**
  - Manipulator: partner = home at night, he cries, she comforts, "seen 2:14 AM"; parent = childhood home, Mom cries, photo flips; work = office, coworker cries, others look at her.
  - Explaining: partner = 2 AM paragraph typed/softened/deleted, typing dots; parent = kitchen table, Dad "we did our best", memory of her as a child; friend = group chat joke, her careful reply, "you're too sensitive 😂".
- **Type A ending:** Manipulator turn = scales (her pain heavy, his tears weigh nothing); Explaining turn = phone face down, chat closed. Warm turn to amber, she closes her eyes, slow pull back, calm last line. CTA card: speech bubble with the question + small comment icon, 2 s.
- **Type B ending:** "READ THE CAPTION ↓" banner at the top the whole reel (below Instagram's top bar); after the middle, 4 numbered face-down cards and the question; no turn, no close.
- **Light Indian touches:** chai cups, a kurta on Mom, a family photo wall. Settings stay universal.

## Anti-repetition rotation
- Font: changes every 5 reels.
- Voice: changes every 15 reels. Owner: never the owner's own voice. Picked 2026-12-06 after `voice-test/`:
  **af_nicole** for every reel about pain or self-suppression (pain hooks, Explaining Loop); **af_bella, af_kore, bf_isabella** rotate on the rest.
- Music: 13 Pixabay tracks in `insta-animation/music/pixabay/` (sources.txt); never the same track within 5 reels; hook emotion picks the mood (pain = sad piano, aspiration = hopeful-warm, validation = emotional piano, fear = tense, Type B = ambient/sad).
- Characters per middle: partner = woman + man, parent = girl + woman/elder, work = woman + woman, friend = girl + bob.

## Sound and finish (owner feedback on the sample, 2026-12-06)
- Music must be clearly audible: script.json `"music_norm": "rms"` (new lab mix.py option; tracks levelled by average loudness), `"music_db": -5`, `"music_duck": 0.3`. Music sits about 8-10 dB under the voice.
- Edge-darkening filter (owner's image `insta-animation/assets/vignette.jpg`) on every reel, applied after render with ffmpeg: multiply blend, opacity 0.75.
- Softer editing sounds: script.json `"sfx_soft": true` (lab mix.py option, 2026-12-06; backup `mix.backup-2026-12-06b.py`): harp, bell, chime and paper sounds from `sfx/pixabay`, about 13-18 dB under the voice; heartbeat 6 dB quieter. Sample: `RM01.../renders/RM01_v3_softsfx_preview.mp4`.
- af_nicole is slow: pain reels use speed 1.2 on hook + middle, about 1.0 on the ending, 0.94 on the last line (sample = 53 s).

## Emotion finishes (test in `fx-test/`, 2026-12-06)
Approved by owner: **validation** (neutral, vignette 0.6, dust-blue screen 0.7, soft rain + celestial chime on the reveal),
**aspiration** (slight warm, vignette 0.45, light-leak-burn screen 0.4, wind in leaves + harp up),
**calm close** (warm, vignette 0.35, light-leak-flare + paper texture softlight, rain with wind chimes + harp down). Recipes in `fx-test/build.sh`.
Rejected: pain = rain drops on glass, fear = fog. Replacements tested in `fx-test/build2.sh`; owner picked (2026-12-06):
**pain = Pain A** (cold faded grade, vignette 0.82, soft blurred edges sigma 7, no overlay; rain on window + slow heartbeat),
**fear = Fear A** (dark cold grade, breathing vignette 0.86 +/- 0.08 at ~1.05 s, edge blur sigma 8, no overlay; winter wind + distant thunder + intense heartbeat).
Assets: `insta-animation/sfx/pixabay/` (23 sounds), `insta-animation/assets/overlays/` (7 videos + paper texture), each with sources.txt.

## Build order
1. Voice test (4 voices, same lines).
2. Sample reel: Manipulator H1 + M1 + Type A (`RM01_manip_pain_partner_A`). Owner checks the look.
3. Then all 48, one QA/render at a time (two Chromes in parallel crash).
