// Future Sense Lantern — Rebuilt Shots Architecture (Phase 4 & 6)
// Driven strictly by L(), Le(), Wd() via the SCENES table. NO typed times.
import { ctx, W, H, TAU, lerp, clamp, seg, eo, eio, eob, rnd, line, circle, keyframeCamera } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import { SCENES } from './core/scenes.js';
import {
  PAL,
  drawScene0_Telephone,
  drawScene1_RoomMood,
  drawScene2_DaysBefore,
  drawScene3_Overthinking,
  drawScene4_IntuitionVsAnxiety,
  drawScene5_QuietAche,
  drawScene6_CarryingFeelings,
  drawScene7_NotBroken,
  drawScene8_NeverAlone
} from './core/kit.js';

export function buildShots() {
  const shots = [];
  const cues = [];

  const add = (sh) => shots.push(sh);
  const cue = (t, type, opts = {}) => cues.push({ t: +t.toFixed(3), type, ...opts });

  // ════════════════════════════════════════════════════════════════════
  // SOUND DESIGN (Anchored to speech actions — NO typed times)
  // Vocabulary: snip, swish, tap, whoosh, woodblock, thud, snap, gong
  // ════════════════════════════════════════════════════════════════════
  cue(Wd('rang', SCENES.S0.lines[1], 's'), 'snip', { gain: 0.65 });
  cue(L(SCENES.S1.lines[0]), 'swish', { gain: 0.45 });
  cue(L(SCENES.S2.lines[0]), 'tap', { gain: 0.55 });
  cue(Wd('overthinking', SCENES.S3.lines[1], 's'), 'whoosh', { gain: 0.70 });
  cue(Wd('intuition', SCENES.S4.lines[1], 's'), 'woodblock', { gain: 0.65 });
  cue(Wd('ache', SCENES.S5.lines[1], 's'), 'swish', { gain: 0.55 });
  cue(L(SCENES.S6.lines[0]), 'thud', { gain: 0.70 });
  cue(Wd('broken', SCENES.S7.lines[0], 's'), 'snap', { gain: 0.75 });
  cue(Wd('alone', SCENES.S8.lines[1], 's'), 'gong', { gain: 0.90 });

  // ════════════════════════════════════════════════════════════════════
  // SCENE 0: Telephone Premonition (Lines 0–1)
  // Line 0: "You knew who was calling"
  // Line 1: "before the phone even rang."
  // ════════════════════════════════════════════════════════════════════
  add({
    id: 'S00',
    at: 0,
    props: ['window', 'shelf', 'phone'],
    camera: () => ({ x: 540, y: 960, zoom: 1.0, rot: 0 }),
    note: "Scene 0a: Premonition hold — 'You knew who was calling'",
    draw(lt, d, t) {
      const sStart = 0;
      const sDur = L(SCENES.S1.lines[0]) - sStart;
      drawScene0_Telephone(t, clamp((t - sStart) / sDur));
    }
  });

  add({
    id: 'S00b',
    at: L(SCENES.S0.lines[1]),
    props: ['window', 'shelf', 'phone', 'ripples'],
    camera: keyframeCamera({
      from: { x: 540, y: 960, zoom: 1.0, rot: 0 },
      to: { x: 562, y: 845, zoom: 1.10, rot: 0 }
    }),
    note: "Scene 0b: Slow push on phone — 'before the phone even rang.'",
    draw(lt, d, t) {
      const sStart = 0;
      const sDur = L(SCENES.S1.lines[0]) - sStart;
      drawScene0_Telephone(t, clamp((t - sStart) / sDur));
    }
  });

  // ════════════════════════════════════════════════════════════════════
  // SCENE 1: Room Mood Threshold (Lines 2–3)
  // Line 2: "You walk into a room and feel the mood"
  // Line 3: "before anyone says a word."
  // Camera: Pan with the walk
  // ════════════════════════════════════════════════════════════════════
  add({
    id: 'S01',
    at: L(SCENES.S1.lines[0]),
    props: ['moonGate', 'archBorder', 'backgroundFigures'],
    camera: keyframeCamera({
      from: { x: 420, y: 960, zoom: 1.05, rot: 0 },
      to: { x: 600, y: 960, zoom: 1.05, rot: 0 }
    }),
    note: 'Scene 1: Moon-gate arch; hero crosses room threshold; lateral pan',
    draw(lt, d, t) {
      const sStart = L(SCENES.S1.lines[0]);
      const sDur = L(SCENES.S2.lines[0]) - sStart;
      drawScene1_RoomMood(t, clamp((t - sStart) / sDur));
    }
  });

  // ════════════════════════════════════════════════════════════════════
  // SCENE 2: Lunar Calendar & Days Before (Line 4)
  // Line 4: "You knew something was off, days before it happened."
  // Camera: Tilt up toward moon
  // ════════════════════════════════════════════════════════════════════
  add({
    id: 'S02',
    at: L(SCENES.S2.lines[0]),
    props: ['moon', 'calendarPages', 'crane', 'groundFissure'],
    camera: keyframeCamera({
      from: { x: 540, y: 1080, zoom: 1.04, rot: 0 },
      to: { x: 540, y: 800, zoom: 1.12, rot: 0 }
    }),
    note: 'Scene 2: Paper moon & calendar pages — days before; tilt up',
    draw(lt, d, t) {
      const sStart = L(SCENES.S2.lines[0]);
      const sDur = L(SCENES.S3.lines[0]) - sStart;
      drawScene2_DaysBefore(t, clamp((t - sStart) / sDur));
    }
  });

  // ════════════════════════════════════════════════════════════════════
  // SCENE 3: Overthinking Dismissal (Lines 5–6)
  // Line 5: "But when you said it out loud,"
  // Line 6: "they told you, you're just overthinking."
  // Story Turn 1: Transition in = 'dip' (fall into doubt)
  // Camera: Fast push-in on the hit then hold
  // ════════════════════════════════════════════════════════════════════
  add({
    id: 'S03',
    at: L(SCENES.S3.lines[0]),
    props: ['floor', 'flankFigures', 'shards'],
    transitionIn: { type: 'dip', dur: 0.22 },
    camera: (lt, d) => {
      const hitLt = Wd('overthinking', SCENES.S3.lines[1], 's') - L(SCENES.S3.lines[0]);
      if (lt < hitLt) {
        return { x: 540, y: 960, zoom: 1.0, rot: 0 };
      }
      const pushP = clamp((lt - hitLt) / 0.22);
      const z = lerp(1.0, 1.14, eo(pushP));
      const y = lerp(960, 930, eo(pushP));
      return { x: 540, y, zoom: z, rot: 0 };
    },
    note: 'Scene 3: Overthinking dismissal — dip in; static then fast push-in on hit',
    draw(lt, d, t) {
      const sStart = L(SCENES.S3.lines[0]);
      const sDur = L(SCENES.S4.lines[0]) - sStart;
      drawScene3_Overthinking(t, clamp((t - sStart) / sDur));
    }
  });

  // ════════════════════════════════════════════════════════════════════
  // SCENE 4: Intuition vs Anxiety (Lines 7–8)
  // Line 7: "So now you question everything."
  // Line 8: "Is it intuition, or is it anxiety?"
  // Camera: S04a still hold, S04b slow drift
  // ════════════════════════════════════════════════════════════════════
  add({
    id: 'S04a',
    at: L(SCENES.S4.lines[0]),
    props: ['balanceScale', 'seam', 'blossoms', 'anxietyShards'],
    camera: () => ({ x: 540, y: 960, zoom: 1.04, rot: 0 }),
    note: 'Scene 4a: Question everything — still hold at intuition/anxiety seam',
    draw(lt, d, t) {
      const sStart = L(SCENES.S4.lines[0]);
      const sDur = L(SCENES.S5.lines[0]) - sStart;
      drawScene4_IntuitionVsAnxiety(t, clamp((t - sStart) / sDur));
    }
  });

  add({
    id: 'S04b',
    at: L(SCENES.S4.lines[1]),
    props: ['balanceScale', 'seam', 'blossoms', 'anxietyShards'],
    camera: keyframeCamera({
      from: { x: 540, y: 960, zoom: 1.04, rot: 0 },
      to: { x: 548, y: 948, zoom: 1.09, rot: 0 }
    }),
    note: 'Scene 4b: Intuition vs Anxiety — slow drift; lantern flicker gold/blue',
    draw(lt, d, t) {
      const sStart = L(SCENES.S4.lines[0]);
      const sDur = L(SCENES.S5.lines[0]) - sStart;
      drawScene4_IntuitionVsAnxiety(t, clamp((t - sStart) / sDur));
    }
  });

  // ════════════════════════════════════════════════════════════════════
  // SCENE 5: Quiet Ache (Lines 9–10)
  // Line 9: "Being right brings no relief."
  // Line 10: "Just a quiet ache that you saw it coming."
  // Camera: S05a slow push on chest, S05b emotional hold
  // ════════════════════════════════════════════════════════════════════
  add({
    id: 'S05a',
    at: L(SCENES.S5.lines[0]),
    props: ['willowBranches'],
    capY: 1680,
    camera: keyframeCamera({
      from: { x: 540, y: 1060, zoom: 1.04, rot: 0 },
      to: { x: 540, y: 1010, zoom: 1.10, rot: 0 }
    }),
    note: 'Scene 5a: No relief — slow push on chest',
    draw(lt, d, t) {
      const sStart = L(SCENES.S5.lines[0]);
      const sDur = L(SCENES.S6.lines[0]) - sStart;
      drawScene5_QuietAche(t, clamp((t - sStart) / sDur));
    }
  });

  add({
    id: 'S05b',
    at: L(SCENES.S5.lines[1]),
    props: ['willowBranches', 'tearEmber'],
    capY: 1680,
    camera: () => ({ x: 540, y: 1010, zoom: 1.10, rot: 0 }),
    note: 'Scene 5b: Emotional hold — quiet ache, tear starts at chest',
    draw(lt, d, t) {
      const sStart = L(SCENES.S5.lines[0]);
      const sDur = L(SCENES.S6.lines[0]) - sStart;
      drawScene5_QuietAche(t, clamp((t - sStart) / sDur));
    }
  });

  // ════════════════════════════════════════════════════════════════════
  // SCENE 6: Carrying Feelings (Lines 11–12)
  // Line 11: "And you carry feelings that were never yours,"
  // Line 12: "with nowhere to put them down."
  // Camera: Lateral follow ~1.15 across paper hills
  // ════════════════════════════════════════════════════════════════════
  add({
    id: 'S06',
    at: L(SCENES.S6.lines[0]),
    props: ['rollingHills', 'burdenBasket'],
    camera: keyframeCamera({
      from: { x: 380, y: 960, zoom: 1.15, rot: 0 },
      to: { x: 680, y: 960, zoom: 1.15, rot: 0 }
    }),
    note: 'Scene 6: Trudging silhouette with heavy basket — lateral follow',
    draw(lt, d, t) {
      const sStart = L(SCENES.S6.lines[0]);
      const sDur = L(SCENES.S7.lines[0]) - sStart;
      drawScene6_CarryingFeelings(t, clamp((t - sStart) / sDur));
    }
  });

  // ════════════════════════════════════════════════════════════════════
  // SCENE 7: Not Broken (Kintsugi Healing) (Lines 13–14)
  // Line 13: "If this is you, you are not broken."
  // Line 14: "You are not dramatic."
  // Camera: S07a push in, S07b emotional hold on 'broken' kintsugi, S07c tilt up with sun
  // ════════════════════════════════════════════════════════════════════
  add({
    id: 'S07a',
    at: L(SCENES.S7.lines[0]),
    props: ['restingBasket', 'risingSun'],
    camera: keyframeCamera({
      from: { x: 540, y: 960, zoom: 1.06, rot: 0 },
      to: { x: 540, y: 930, zoom: 1.12, rot: 0 }
    }),
    note: 'Scene 7a: Basket set down — push in',
    draw(lt, d, t) {
      const sStart = L(SCENES.S7.lines[0]);
      const sDur = L(SCENES.S8.lines[0]) - sStart;
      drawScene7_NotBroken(t, clamp((t - sStart) / sDur));
    }
  });

  add({
    id: 'S07b',
    at: Wd('broken', SCENES.S7.lines[0], 's'),
    props: ['risingSun', 'kintsugi'],
    camera: () => ({ x: 540, y: 930, zoom: 1.12, rot: 0 }),
    note: 'Scene 7b: Emotional hold — gold kintsugi begins healing',
    draw(lt, d, t) {
      const sStart = L(SCENES.S7.lines[0]);
      const sDur = L(SCENES.S8.lines[0]) - sStart;
      drawScene7_NotBroken(t, clamp((t - sStart) / sDur));
    }
  });

  add({
    id: 'S07c',
    at: L(SCENES.S7.lines[1]),
    props: ['risingSun', 'kintsugi'],
    camera: keyframeCamera({
      from: { x: 540, y: 930, zoom: 1.12, rot: 0 },
      to: { x: 540, y: 720, zoom: 1.18, rot: 0 }
    }),
    note: 'Scene 7c: Tilt up toward rising dawn sun',
    draw(lt, d, t) {
      const sStart = L(SCENES.S7.lines[0]);
      const sDur = L(SCENES.S8.lines[0]) - sStart;
      drawScene7_NotBroken(t, clamp((t - sStart) / sDur));
    }
  });

  // ════════════════════════════════════════════════════════════════════
  // SCENE 8: Grand Finale — Never Alone (Lines 15–16)
  // Line 15: "You are simply tuned in,"
  // Line 16: "and you were never alone."
  // Story Turn 2: Transition in = 'iris' (blooming aperture)
  // Camera: Start ~1.30 and pull back to exactly 1.00
  // ════════════════════════════════════════════════════════════════════
  add({
    id: 'S08',
    at: L(SCENES.S8.lines[0]),
    props: ['corona', 'rosetteWall', 'figureRing'],
    transitionIn: { type: 'iris', dur: 0.55, cx: 540, cy: 960 },
    camera: keyframeCamera({
      from: { x: 540, y: 960, zoom: 1.30, rot: 0 },
      to: { x: 540, y: 960, zoom: 1.00, rot: 0 }
    }),
    note: 'Scene 8: Finale rosette — iris in; pull back from 1.30 to 1.00',
    draw(lt, d, t) {
      const sStart = L(SCENES.S8.lines[0]);
      const sDur = T.dur - sStart;
      drawScene8_NeverAlone(t, clamp((t - sStart) / sDur));
    }
  });

  return { shots, cues };
}
