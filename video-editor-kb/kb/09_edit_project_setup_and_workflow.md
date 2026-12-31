# 09 · Edit: project setup and the cutting workflow (chapter "The Edit", 01:10:00–01:56:25)

NLE: Premiere Pro (the process applies to Resolve, Avid, Final Cut Pro too). — 01:10:38
Total edit time ≈ **7 days**; whole film ≈ 1–1.5 months. — 02:47:20

## A. Drive folder structure (identical on every drive) — 01:11:00–01:15:37
Full tree: `formats/drive_folder_structure.txt`.
| Folder | Contents |
|---|---|
| `Footage/` | `Archival` (from the organisation), `<Name>_Images_CutTo` (quick image cuts), `Day_01…Day_05`, `Freelancer`, `Pickups`, `iPhone` (verticals, little cutaways) |
| `Music/` | Full mixes + **stems** (~5 per track); `<Project>_Tracks_Raw` (ideas) → `<Project>_Tracks/Stems_V1, V2, V3…` |
| `Sound/` | `SFX` (library + stock) and `Raw_Sound_Recordings` (lav per day) |
| `Music_Diegetic/` | Instruments and diegetic sounds that could become a soundtrack |
| `Additionals/` | Anything sourced during the edit, **sorted by date** from edit start to end — keeps team projects linked |
| `Exports/` | Brand review, review for Darren, review for Mr Beast… (never export into the drive root) |
| `Animation/` | Delivered animations |
| `GFX/` | Graphic effects |
| `Final_Exports/` | `4K_YouTube` + `4K_No_Subtitles` (clean) |
Goal: open the project in 2 years with **no "media offline"**.

## B. Sequence settings
**23.976 fps · 4K · Rec.709**, regardless of PAL/NTSC source. — 01:15:37–01:16:00

## C. Bin / sequence structure (set up BEFORE importing) — 01:16:00–01:19:52
| Bin | Purpose |
|---|---|
| `1_Master` | Master story sequence(s): `Master_Story_01`… |
| `2_Selects` | **Largest part.** Footage categorised by **shot type, scene, behind-the-scenes, theme or event**. Look here when you want "a shot like that", instead of searching footage bins. |
| `3_Scenes` | String-outs reduced over and over until each is a congruent scene; scenes are puzzle pieces you rearrange; they don't need to be perfect. |
| `4_Interviews` | Three sequences per person: **Synced → Cut → Selected** |
| `98_Old` / `99_Old` | Old duplicated sequences — the trash can that is **never deleted** |
| `Nested` | Nested sequences |
Import = exact duplicate of the drive structure; ignore the XML importer warning. — 01:19:28

## D. Interview pipeline — 01:17:55–01:19:05, 01:21:06–01:24:28
1. **Synced**: front cam (FX3) + side cam (A7S) + lav synced on the clap.
2. **Cut**: whole interview with "ums", "ahs" and the interviewer's questions removed; false starts handled. Interviews of 45 min → ~5 min.
3. **Selected**: only the best parts, reordered, sentence structure fixed.
4. Place characters on the master; intercut interviews so each sentence complements the others; drop characters that don't serve the film (max ~40 s per minor character).

## E. Selects → Scenes method — 01:24:51–01:26:24
- Duplicate a select sequence as `<Name>_Scene`, put it in Scenes.
- Stack the select sequence on the upper tracks, pull favourite moments down to the lower track (the "legs"); the full clip stays above untouched.
- Example: 10-min hospital select → ~2-min scene → shorter again in the master. Repeat ~40 times.

## F. Building the master — 01:28:14–01:33:14
- Build a **chronological** story start → end first.
- Write the **script while cutting**; include editing prompts; read it in the narrator's inflection; record a **scratch VO** (your voice) to fill gaps and bridge scenes; the narrator records the real VO later.
- Use **wired headphones** — Bluetooth lag ruins cutting to music and VO sync. — 01:29:44–01:30:08
- Play lines back in sequence: problems such as "10 days… 10,000 ft" only show up in playback. — 01:30:33–01:30:55
- Expect back-and-forth; "editing is mostly back and forth". — 01:30:55
- Segment selects by type (exteriors, interiors, machinery, hospital-prior) to find contrast/match-cut pairs fast. — 01:32:02–01:32:26

## G. Working rhythm
- Lock the hardest part first: the **first 1:30**. After that the film is "smooth sailing". — 01:35:38–01:36:29
- Restart a section from scratch if it doesn't hit you on a fresh watch (time away helps). — 01:35:16–01:36:29
- Whiteboard during the edit: after 1:30, write **character arcs** and where each can go; a small whiteboard within arm's reach of the desk. — 01:50:09–01:51:39
- Write down what you'll finish **every 1–2 hours**. — 01:51:39–01:52:02
- Deadlines force finishing ("if there was no deadline would any film get finished?"); balance efficiency vs innovation. — 01:48:58–01:49:24

## H. Timeline colour coding — 02:40:48–02:41:35
Colour clips by **character/role** to see screen time and map the timeline to the script at a glance:
| Element | Colour |
|---|---|
| Jimmy VO | Orange |
| Jimmy to camera | Light blue |
| Darren | Green |
| Animation | Yellow |
| Dan | Dark blue |
(→ `formats/timeline_color_labels.json`)

## I. Reviews
- First draft → **client review** (here Darren, executive director, has the final say). It's the scariest step. — 01:53:32–01:54:19
- Review notes can be small ("bring that instrument to the front"). — 01:54:45
- Script may be rewritten by stakeholders (Darren + Jimmy took 2 days); the narrator sometimes requests VO changes but rarely changes to-camera lines. — 00:58:50, 01:55:08
- The film shipped at **10:03**, their longest; the goal is longer films that stay engaging. — 02:28:04

## Agent rules
- Never start cutting before the bins exist.
- Every interview must pass Synced → Cut → Selected before going near the master.
- Save every old version into `99_Old`, never delete.

## J. What the screen recordings actually show (read off frames)
**Drive root `NEPAL` (01:15:50; 1.58 TB, footage 1.53 TB)** — numbered folders:
`1_FOOTAGE · 2_MUSIC · 3_SOUND · 4_ADDITIONALS · 5_EXPORTS · 6_ANIMATION · 7_GFX · 8_SOUND MIX · 9_PICKUPS · 10_STOCK OFFLINE · 11_STOCK ONLINE · 12_EDIT LOGS · 13_FINAL SOUND MIX · 14_FINAL GRADE · 15_FINAL EXPORTS · 16_LOCAL PROJECTS · 17_PHOTOS · 18_ABOUT THE PROJECT · 19_VERTICALS ALL`
**SFX library (01:13:40)**: `3_SOUND/SFX/{FROM SHOOT, SFX/{Cymbal Crashes, Down Risers/Booms, Impacts, Risers, Slowmotion, Timelapses, Transitions}}`
**Premiere Team Project "NEPAL BP" at start (01:16:40)**: `1_SEQUENCES/{1_MASTER, 2_SELECTS, 3_SCENES, 4_INTERVIEWS, 99_OLD}` + a `SEQUENCE TEMPLATE` sequence.
**Scene sequences seen as tabs (01:25:10)**: `DAN TRANSPORT - CAR DRIVING`, `LIVING CONDITIONS`, `LANDSCAPE NEPAL`, `SOLAR PANEL CONSTRUCTION`, `DAN HOSPITAL SCENE`; later `MASTER STORY V1/V2`, `NEW HOSPITAL`, `HOSPITAL MATCH CUT SEQUENCE`, `FACES (View only)`, `DRONE ALL` (01:40:40). Read-only selects are marked "(View only)".
**Music bin (01:40:40)**: `3_MUSIC/Nepal Tracks STEMS V1/` → `Track 9 - Glass Bowl`, `Track 10 - Dark Spaces`, `Track 12 - Quiet Storm`, `Track 13 - Looking Down`, `Track 14 - Everest` → stems `Everest - Bass / Clicks / Full Mix / Horns / Percussion / Piano / Strings`. There is also a `JIMMY TEMP VO` bin.
**Final project bins (02:00:00)**, each with its own label colour: `#_BP_END CARD_FILES · 0_JIMMY TO CAM · 1_SEQUENCES · 2_FOOTAGE · 3_MUSIC · 4_SOUND · 5_ANIMATION · 6_NESTED · 7_VFX · 8_MISC · 9_NEW VO · 10_FOUND FOOTAGE · 11_OFFLINE STOCK · z_OLD`.
**Final sequences**: `NEPAL_FINAL_CHANGES_PICTURE LOCK` → `NEPAL_FINAL_4K` → `NEPAL_FINAL_4K_FOR GRADE AND SOUND` → `NEPAL_FINAL_FOR BRAND` (brand-read version). A separate grade/sound copy of the locked picture.
**Track layout of the master (02:00:00)**:
| Track | Content |
|---|---|
| V1 | Main footage (camera clips such as `C0076`) |
| V2 | Stock (`GettyImages…`), nested clips |
| V3 | `MATCH CUT` nest |
| V4 | Title/graphic (`BIG MOUNTAIN`) |
| V5–V6 | Animation (yellow, e.g. `ANIMATION 01 - 4K (WITH ALPHA)`) |
| V7 | **`BASE REC709` adjustment layers** across the whole film = the grade |
| V8 | Locked/disabled spare |
| A1–A3 | Dialogue / VO (cyan) |
| A4+ | SFX (light blue) |
| lower A tracks | Music stems (green) |
Animation is delivered as **4K with alpha** (`…(WITH ALPHA).mov`).
Edit logs are handwritten in notebooks, e.g. "Voxy w/ Darren about INVERTER", "Cute moment with young brother & sister smiling" (00:46:25).
