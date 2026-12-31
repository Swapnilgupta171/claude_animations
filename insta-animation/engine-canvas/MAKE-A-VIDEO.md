# Felt Sense · Make a canvas reel

Use this player for the visual trial from 20 December 2026 to 19 January 2027. The working directory is D:\cluade-animations\insta-animation\engine-canvas. The sibling engine-lab remains the revival player. Work from two JSON files in a fresh project folder on D. Keep the read-only design library, samples, shared engine and other jobs intact.

## One command per example

Run these from PowerShell on this PC. Each make command runs script lint, Kokoro, Whisper word timing, scene lint, player check, cue generation, mix, visual QA, contact sheet, chunk rendering and local delivery. A repeat reuses current speech and completed picture chunks.

~~~powershell
Set-Location D:\cluade-animations\insta-animation\engine-canvas
$python = 'C:\Users\Lenovo\AppData\Local\Python\pythoncore-3.14-64\python.exe'
& $python -B tools/make.py samples/door-last-spoon-trial
& $python -B tools/make.py samples/name-it-heavy-day-trial
~~~

Python 3.14 has Pillow for the cover. The runner selects D:\faceless-shorts-home\venv\Scripts\python.exe for voice, timing and mix. It uses the local Kokoro model, the small.en cache under .runtime/hf and scratch storage on D. Keep Node, Chrome or Edge, FFmpeg and FFprobe available. Use 30 fps on this project.

## Start a new job

1. Read ../SCRIPT-RULES.md and ../../felt-sense-growth/decisions.md and SERIES.md. Confirm the series, exact spoken text, approved term, public number if needed and delivery date. The sample #02 is a demonstration. Use an assigned number only. For a real term check the channel fact-check bank.
2. Pick the closest sample. Create a new private folder with the two JSON files. Replace all sample copy, tag data, sound choice, date, sources and post metadata. Keep the date in publish_date or use a dated project name. The helper below refuses to overwrite a project. When editing an existing job, back up each changed file as filename.backup-YYYY-MM-DD with a suffix on later edits.
3. Plan one physical action per shot. Choose IDs from canvas-catalog.json. Make the cut when the viewer has a reason to look elsewhere. Keep the hand travelling in the same direction across a cut. Stay with most pictures for 6–10 seconds. Aim for 3 seconds on the chest. Keep eye contact and space around faces. For multiple jobs, compare the first frame after each hook and vary the action and distance.
4. Run the draft and inspect review/all.jpg and review/qa.json. The sheet samples each second. Use extra frames for contacts, folds, word highlights and stitched letters. Listen to data/mix.wav. If voice or gaps change, rerun from the beginning. For a shot-only change start at lint2. Use the full command for final delivery, or resume at render after a successful draft with identical inputs.

~~~powershell
& $python -B tools/new.py kitchen-pause --from-example door-last-spoon-trial
# Use the actual path printed by new.py in place of the example below.
$job = '..\projects\2026-12-20_kitchen-pause'
& $python -B tools/make.py $job --draft
node tools/capture.mjs $job frames review/detail "1.2,6.3,12.5,16.7"
& $python -B tools/make.py $job --from lint2 --draft
& $python -B tools/make.py $job --from render
~~~

## script.json

- Use voice af_heart and speed near 1 as a starting point. lead is the initial pause. gap is the time between lines, with an optional gap on an individual line. outro gives the last picture room. The actual duration is in data/lines.json after voice. Use --revoice to force a fresh recording.
- Each lines entry has text and optional caps. Separate caption groups with | and prefix the highlighted word with *. Match spoken words in order. The engine draws the cream band and times highlights from data/words.json. Leave caption_font unset for Fraunces. Set hook_card to a 3–5 word claim and hook_card_t around 1.7 seconds. Check the opening with the actual caption and hook visible.
- Keep music "sad", music_db -17, music_duck 0.45, sfx "earshot". Set reveal to a zero-based spoken line. Allow a gap of at least 0.8 s before that line so the music drop can breathe. The mixer lifts the bed, peaks a riser into the drop and returns more softly. Use at least four lines for the existing automatic arc.
- The end_sound boolean defaults to true for ni and false elsewhere. Both trial examples explicitly play the owner recording. Choose true for a Door only when requested. The full recording ends at the reel boundary. The single source is D:\cluade-animations\felt-sense-growth\end-sound\felt-sense-end.wav.
- Name It uses pillar name_it, series ni and script_method flip. Keep 40–55 seconds. Third-person setup, judgement, reversal, everyday evidence, turn to the viewer, name, closing line, recognition and quiet. Use a final TAG shot spanning the last spoken line and its tail. Allow roughly 8–9 seconds of outro for the piano and stitched ending. The exact script field is shown below. Use OUR NAME FOR IT or A PSYCHOLOGY TERM.
- Door uses pillar door, series qa, st, sc or dt and format short. Keep 20–30 seconds. Name the situation, open the matching card, hold for a screenshot, return to Wren and invite a save. For sc reserve a three-second S-DIM, S-TIGHT or S-GLOW before the reading. Finish without a numbered label.
- Sort uses pillar sort and series sr or ty. Show the same four positions on T-Table or use T-Lantern, T-Envelope, T-Sponge and T-Curtain. Show the cost and the proud side of a type. Include Wren in every reel.

~~~json
"canvasTag": {"number":"02","name":"THE HEAVY DAY","chip":"OUR NAME FOR IT"}
~~~

## scenes.json

Set style to canvas. Every shot has a scene ID and a lines array. Cover all zero-based lines once in order. The first picture starts at zero. Each later picture starts at its first spoken line minus lead, which defaults to 0.3 seconds. The next start fixes the previous duration. The final shot extends to the audio boundary. To change a duration, reassign lines, adjust shot lead or change a spoken gap. Keep the line ranges consecutive. Use the actual measured times to check the result.

~~~json
{
  "style":"canvas",
  "shots":[
    {"scene":"C12","lines":[0,1,2],"palette":"teal","options":{
      "star":"tight","cameraStart":[1.04,540,960],"cameraEnd":[1.14,566,952]}},
    {"scene":"D-QA","lines":[3],"options":{
      "cardText":["Do I have room","for one more task?"],"holdSeconds":5}},
    {"scene":"C16","lines":[4,5],"palette":"amber","options":{"star":"glow"}}
  ]
}
~~~

Use this fragment with six matching spoken lines. It illustrates the picture plan. The complete runnable inputs are under samples.

- A shot-level palette overrides the drawing’s own palette. Choose one hue and earthy neutrals. Use shot.palette for the warm turn. Use transition cut for an action or soft for a short blend between places. Keep capY near 1470, within the lower safe band. Keep the right 120 px and bottom 250 px clear of key copy.
- Camera endpoints in options are [scale, centre X, centre Y] on a 1080 × 1920 view. Use scale at least 1. Supply both to replace a preset move. Leave both out for the original camera. A matching pair holds the view still.
- options.star accepts dim, tight or glow. Omit it to keep a drawing’s animated change. C05 moves from dark to warm. Dim should remove light at the scarf and edges. Tight folds paper around the star. Glow warms the scarf, face and room.
- options.depth accepts autumn, rain or night. Use one foreground when relevant. C01 and C02 already have autumn motion. Keep effects away from words and faces. For Sort, options.prop selects table, lantern, envelope, sponge or curtain.
- D-QA, D-ST, D-SC, D-DT and C10 use options.cardText and options.holdSeconds. Supply 1–3 short strings, or precisely two for ST in old/new order. Keep the fully open picture still for 4–6 s. Give the opening another 2–3 s by setting the next line's start. Check the gap after the spoken question. For example, a 7.2 s shot with a 4.6 s hold takes 2.6 s to open.
- C07 and TAG pull all label copy from script.canvasTag. The animation begins 0.6 s after the final voice line ends. Let the last caption clear. Count the stitched label and its chip as a unit.

## Checks and delivery

Look for a clipped face, caption crossing eyes, three text elements, jumps in joint or grip position, dim light without a dark edge, and a card still folding during the screenshot window. Correct the shot or timing that caused a failure. Start with smaller camera travel, a different capY, or a longer gap. Check the whole export at normal speed. Inspect hand contacts slowly. The numeric check samples frames, so a quick defect between samples still needs human review.

The local publish step writes ../videos/YYYY-MM-DD_name/ with the main MP4, a voice-only variant, cover, caption and source JSONs. Use a unique project name. The runner does local file delivery only. Keep publishing to social channels and changes to Content OS with the owner. Read HANDOFF.md for the verified examples and limitations.
