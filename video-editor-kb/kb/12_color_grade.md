# 12 · Color grade (02:41:35–02:42:43, plus capture settings)

## His (simple) grade
1. Everything is shot in **Sony S-Log3** with correct exposure and white balance. — 02:41:58
2. Apply a **conversion LUT to Rec.709** — he uses **Danny Gevirtz's REC 709 LUT** (creative filmmaking LUTs). — 02:41:58–02:42:20
3. Add **contrast + saturation** to boost colours. "The audience reacts best to a colour palette that **pops**." — 02:42:20
4. Do this for **every clip** so every frame is graded and balanced. — 02:42:20
- With correct exposure + WB in camera, the LUT does most of the work. — 02:42:20
- Show the flat vs graded comparison when reviewing (01:59:57).

## Upstream requirements (so the grade stays easy)
- Same white balance on all cameras (5600 K daylight / 3200 K tungsten). — 00:43:33
- Native ISO (640 / 12,800 on his Sonys). — 00:44:17
- Variable ND ≤ 3 stops (avoid cross-hatching), crop out vignetting. — 00:43:11

## Look notes for animation
- Paper-textured, imperfect, "unfinished" animatic look matches the realism of documentary footage; glossy 3D/Unreal graphics would not fit. — 02:05:54–02:06:42

## Agent rules
- Log footage → apply conversion LUT → per-clip contrast/saturation trim → match shots in a scene.
- Target: punchy, saturated but natural Rec.709; skin tones believable.
- Measured brightness/saturation of the tutorial video itself is in `14_visual_analysis_of_this_video.md`.

## On-screen implementation (02:00:00, 02:42:00)
- The grade sits on **adjustment layers named `BASE REC709` on V7**, spanning the whole timeline in sections, above all footage, animation and titles. Panel: Lumetri Color → Basic Correction (Input LUT / Color / Light), then Creative.
- The grade is done on a duplicate sequence `…_FOR GRADE AND SOUND` after picture lock.
