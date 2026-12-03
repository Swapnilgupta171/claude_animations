# Soft Paper Cut — our demo

One example among many. Don't reuse its story, arc, shots, props or timings.

Demo: *Rosy in the Cold* 《冷风里的红脸蛋》 (35.3 s, 1080×1920, 30 fps) · `soft-papercut.mp4` · subtitles `soft-papercut.srt` · source in [`demo/`](demo/) · style sheet [`style-sheet.png`](style-sheet.png) · engine: Canvas2D felt-sheet compositor (`sheet()`), seamless procedural felt and paper grain, depth-scaled soft shadows, a profile character rig with breathing, blinking and wind-driven hair and scarf.

A girl in a red felt scarf stands among swaying red leaves. As the narrator asks why cheeks turn rosy in the cold, a gust blows through the branches; a round window opens in the felt wall into the skin, where blood-vessel ribbons squeeze shut, then flash open as warm cells rush back; the window shrinks back into her blush, and the film ends on her, eyes closed and smiling, in a wide paper landscape. English narration (Kokoro `af_heart`), burned-in English caption tags, bilingual `.srt`.

## Story & structure

Outside → inside → outside: hook on the portrait (blush blooms on "rosy", a gust on "cold"), the wide cold world, the window into the skin (squeeze shut → flash open), back to her cheek, the glow, a still smiling end that loops to the hook.

## Shots

| # | Time | Shot | Camera / transition |
|---|---|---|---|
| S1 | 0.0–4.9 | Portrait: girl in profile among branches; blush blooms on "rosy"; a gust on "cold" (branches lean, hair and scarf stream, leaves fall) | slow push 1.00 → 1.07 |
| S2 | 4.9–7.8 | Wide: cream disc, birds, three foliage bands, the girl small among them; frost stars drifting | leaf sweep in; lateral drift |
| S3 | 7.8–13.5 | Cutaway window: skin strata and four vessel ribbons; vessels squeeze shut on "squeeze"; a felt heart warms and beats on "inside" | iris window from centre; drift down |
| S4 | 13.5–22.2 | Same window, closer: frost on the wall; vessels flash open on "open" (`eob`); warm cells flood on "rush"; the window glows | hard cut closer; slow push 1.12 → 1.22 |
| S5 | 22.2–27.0 | Close on her cheek; the blush deepens on "close" | iris window grown from the cheek; zoom 1.75 → 1.62 |
| S6 | 27.0–30.4 | Portrait medium; the wall warms behind her and felt dust glows on "glow" | hard cut; pull 1.18 → 1.05 |
| S7 | 30.4–35.3 | Wide again: she closes her eyes and smiles; leaves fall; the frame settles to a still hold | leaf sweep in; 1.14 → 1.00, then locked |

Native moves spent: *Blush bloom*, *Wind through the world*, *Window in the wall*, *Leaf sweep*, *Eyes close, small smile*.

## Score structure

- `felt` score in `tools/mix.py`: felt piano rolled chords F – Dm – B♭ – C at 66 bpm, a music-box line from bar 2, low-passed, ducked ~10 dB under the voice.
- Cues: `chime` on "rosy", "glow" and "safe"; `rustle` before "cold"; `swish` on both leaf sweeps and the rush; `whoosh` on both iris windows; `tap` on "squeeze"; `heartbeat` on "inside"; `snip` on "open".
- Master limited to −1 dBFS peak.

## Palette & props

- Palette `red`: wall `#C94C50` / `#A52F38`, leaves `#A52F38 #C94C50 #E47769 #F2A18A`, front leaves `#8E2630`, cream `#F6D9C5`, skin `#F4D3BE`, blush `#E47769`, hair `#4B3431`, coat `#554B3E` / `#6A5E4E`, scarf `#C73E40` / `#A52F38`.
- Props: the girl (`girl()`), 6–8 branches per portrait (4 mid faded, 4 front), foliage bands, cream disc, 4 birds, frost stars, the skin window (`skinCutaway()`), a felt heart.

## Titles, subtitles & end card

Captions on cream felt tags (`core/captions.js`), 1–3 words, one underlined word per line. No title card and no end card: the last line loops to the hook (a vertical short). The `.srt` holds one Chinese and one English line per spoken line.

## Build

`sh demo/build.sh` (set `FACELESS=<path to faceless-shorts>` to regenerate the voice and word timing; `data/lines.json` and `data/words.json` are committed so the picture builds without it). `node tools/capture.mjs check | frames | sheet | video` as in the faceless-shorts skill. `node tools/style_sheet.mjs` redraws `style-sheet.png`.

Which file draws what: `src/core/paper.js` (material, palettes, sheet, grain, wall), `src/core/kit.js` (leaves, branches, girl, world, particles, cutaway), `src/shots.js` (compositions `portrait`, `wide`, `cutaway` + timeline), `src/main.js` (player, transitions), `src/core/captions.js` (tags), `src/sheet.js` (style sheet), `tools/mix.py` (score and cues).
