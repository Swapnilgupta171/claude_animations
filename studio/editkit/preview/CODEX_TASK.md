# Task: a standalone review/comments panel for a browser video preview player

Write these files in this folder (no build step, no npm, no external libraries or CDNs; plain ES2020 + CSS):
- `review-panel.js`  defines `window.ReviewPanel`
- `review-panel.css`
- `demo.html`        a test page with a fake 60 s clock and ~15 fake elements, so the panel can be tried alone
Do not create or edit any other files.

## Interface (must match exactly; another program calls it)
```js
const panel = ReviewPanel.mount(containerElement, {
  version: "v3",                    // shown in the header, stored in notes
  storageKey: "skims-02-intro-v3",  // localStorage key for notes
  saveUrl: "/save-notes",           // optional: POST the notes JSON here (debounced 800 ms) on every change; ignore errors quietly but show a small "saved"/"not saved" status
  loadUrl: "/notes.json",           // optional: GET existing notes on mount (merge with localStorage by note id; newest updatedAt wins)
  getTime: () => seconds,           // current playhead
  seek: (seconds) => {},            // jump the player
  pause: () => {},                  // pause the player (called when a note is being typed)
  elements: [ { id: "clip-K03", t0: 13.0, t1: 15.9, kind: "clip", section: "Cold open", label: "Haylo Hayley: What is this?…", detail: "K03L.mp4 8.36–10.30 + 14.50–15.44, cool grade" } ]
});
panel.update(seconds);   // called by the player ~10x a second
panel.setElements(list); // replace the element list (keep notes)
```
`kind` is one of: section, clip, vo, text, caption, sfx, music, fx, grade.

## What it does
1. **Element list** grouped by `section` (in order of first t0). Each row: a coloured kind chip, the time range as `m:ss.f–m:ss.f`, the label, and the detail in smaller text. Rows active at the current time (t0 <= t < t1) are highlighted, and the list auto-scrolls to keep the first active row visible (unless the user scrolled in the last 3 s). Click a row: `seek(t0)`. Filter chips at the top toggle kinds on/off; a search box filters by label/detail text.
2. **Notes**:
   - Press `N` (when not typing in a field), or click "+ Note at m:ss.f": pauses the player, opens a note box stamped with the current time and the active elements (pre-select the most specific active one: priority caption > text > clip > fx > sfx > vo > music > section; the user can change it with a dropdown of the elements active at that time, or "whole frame").
   - Each note: `{ id, t, tc, elementId, elementLabel, text, status: "open"|"done", createdAt, updatedAt, version }`. Ctrl+Enter or "Save" saves; Esc cancels.
   - Notes list sorted by time; click a note's time to seek; edit, delete (with confirm), and toggle done. Notes also show as small markers on a mini timeline strip (full width, 0..max t1) at the top of the panel; clicking the strip seeks.
   - Persist to localStorage on every change and POST to `saveUrl` if given, as `{ version, storageKey, exportedAt, notes: [...] }`.
3. **Export**: "Copy as text" copies one line per note: `[m:ss.f] (element label) note text`; "Download JSON" downloads `notes_<version>.json`. "Import JSON" merges a file.
4. Keyboard: `N` new note, `J`/`L` seek -2 s/+2 s (call seek), `[`/`]` jump to previous/next element start. Never steal keys while a text field has focus.

## Look
A right-hand sidebar, 420 px wide, full height, dark (#16181B background, #E8E6E3 text, accent #FF5A1F), system UI font (Segoe UI / -apple-system), 13 px rows, compact but readable. Kind chip colours: section grey, clip blue, vo green, text/caption orange, sfx purple, music teal, fx red, grade yellow. Everything in the panel must be keyboard and mouse friendly. No animations longer than 150 ms.

## Done means
`demo.html` opened from a local static server works: the fake clock plays, rows highlight, clicking seeks, notes can be added/edited/deleted/exported, and they survive a reload. Reply with a short summary of the files and any deviation from this interface.
