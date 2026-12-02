// Horror Format: Choreographed Shots for "Subject 7: The 1:10 Anomaly"
// Staged according to the 6 Rules and 3 Scene Templates (Living Room, Hallway, Bedroom).
import { ctx, W, H, C, lerp, clamp, seg, eo, eio, eob, rr, circle, line } from './core/lib.js';
import { L, Le, Wd } from './core/timing.js';
import * as K from './core/kit.js';

export function buildShots() {
  const S = [], CUES = [];
  const add = (sh) => S.push(sh);
  const cue = (t, type, opts = {}) => CUES.push({ t, type, ...opts });
  const cut_ = (i) => Math.max(0, L(i) - 0.08);

  // ══════════════════════════════════════════════════════════════════
  // SHOT 0: CASE OPEN — THE LIVING ROOM (STATIC CCTV FEED)
  // ══════════════════════════════════════════════════════════════════
  const s0 = 0;
  add({
    id: 'S00',
    at: s0,
    cam: [540, 960],
    zoom: 0.03,
    note: 'Living room static monitor, Subject 7 seated on sofa',
    draw(lt, d, t) {
      K.livingRoom({ lampOn: true });
      // Hero seated on couch
      K.person({
        x: 540,
        y: K.GROUND - 20,
        h: 680,
        dir: 1,
        mood: 'calm',
        look: [0.4, 0],
        legs: { L: [80, 80], R: [80, 80] },
        arms: { L: [10, 15], R: [10, 15] },
        rim: true
      });
    }
  });
  cue(s0, 'sub_drone');
  cue(s0 + 0.1, 'cctv_beep');

  // ══════════════════════════════════════════════════════════════════
  // SHOT 1: THE FIRST INCIDENT — THE LIGHTS FAIL
  // ══════════════════════════════════════════════════════════════════
  const s1 = cut_(1);
  const failTime = Wd('failed', 1) - s1;
  add({
    id: 'S01',
    at: s1,
    cam: [460, 940],
    zoom: 0.05,
    note: 'Lamp flickers out on "failed", Subject 7 eyes react first',
    draw(lt, d, t) {
      // Lamp flickers and turns off at failTime
      const lampOn = lt < failTime ? (lt > failTime - 0.25 ? Math.sin(lt * 40) > 0 : true) : false;
      K.livingRoom({ lampOn });

      // Eyes react, then act:
      // When lamp fails, eyes shift first (3 frames), then head turns, then scared pupil contraction
      const reacted = lt > failTime + 0.10;
      const mood = reacted ? 'worried' : 'calm';
      const look = reacted ? [-0.9, -0.2] : [0.3, 0];

      K.person({
        x: 540,
        y: K.GROUND - 20,
        h: 680,
        dir: 1,
        mood,
        look,
        legs: { L: [80, 80], R: [80, 80] },
        arms: { L: [reacted ? 25 : 10, 15], R: [10, 15] },
        rim: lampOn
      });
    }
  });
  cue(s1 + failTime, 'power_fail');
  cue(s1 + failTime + 0.2, 'heartbeat');

  // ══════════════════════════════════════════════════════════════════
  // SHOT 2: THE HALLWAY — CREEP GAIT
  // ══════════════════════════════════════════════════════════════════
  const s2 = cut_(2);
  add({
    id: 'S02',
    at: s2,
    cam: [540, 920],
    zoom: 0.04,
    note: 'Hallway tracking shot, Subject 7 creeping forward',
    draw(lt, d, t) {
      K.hallway({ openA: 0, openB: 0 });

      // Physical gait: creep cycle (45 frames ≈ 1.5s cycle)
      const walkProgress = lt * 4.2;
      const heroX = lerp(200, 720, eio(clamp(lt / d)));

      // Trailing cast shadow behind hero
      K.contactShadow(heroX - 80, K.GROUND, 240, 0);

      K.person({
        x: heroX,
        y: K.GROUND,
        h: 680,
        dir: 1,
        walk: walkProgress,
        mood: 'worried',
        look: [0.8, -0.1],
        glow: true
      });
    }
  });
  cue(s2, 'whoosh');
  cue(s2 + 0.8, 'footstep');
  cue(s2 + 1.6, 'footstep');

  // ══════════════════════════════════════════════════════════════════
  // SHOT 3: THE LOCKED DOOR CONTRADICTION
  // ══════════════════════════════════════════════════════════════════
  const s3 = cut_(3);
  add({
    id: 'S03',
    at: s3,
    cam: [800, 1100],
    zoom: 0.06,
    note: 'Subject 7 tries the locked door handle',
    draw(lt, d, t) {
      K.hallway({ openB: 0 });

      const reach = eio(clamp(lt / 1.5));
      const armR = [lerp(10, 65, reach), lerp(16, 30, reach)];

      K.contactShadow(680, K.GROUND, 180, 0);
      K.person({
        x: 680,
        y: K.GROUND,
        h: 680,
        dir: 1,
        mood: 'scared',
        look: [0.9, -0.2],
        arms: { L: [-12, 18], R: armR },
        glow: true
      });
    }
  });
  cue(s3 + 0.8, 'door_jiggle');
  cue(s3 + 1.2, 'heartbeat');

  // ══════════════════════════════════════════════════════════════════
  // SHOT 4: BEDROOM ENTRY — RED MOON
  // ══════════════════════════════════════════════════════════════════
  const s4 = cut_(4);
  add({
    id: 'S04',
    at: s4,
    cam: [540, 900],
    zoom: 0.05,
    note: 'Subject 7 stands inside bedroom under red moon',
    draw(lt, d, t) {
      K.bedroom({});

      // Subject 7 standing near center
      const bob = Math.sin(lt * 3) * 4;
      K.contactShadow(480, K.GROUND, 200, 0);
      K.person({
        x: 480,
        y: K.GROUND + bob,
        h: 680,
        dir: 1,
        mood: 'worried',
        look: [0.7, -0.3],
        glow: true
      });
    }
  });
  cue(s4, 'whoosh');
  cue(s4 + 0.3, 'sub_drone');

  // ══════════════════════════════════════════════════════════════════
  // SHOT 5: THE ANOMALY — CONTROLLED PHYSICS VIOLATION
  // ══════════════════════════════════════════════════════════════════
  // Baseline: Key light is the window on upper right.
  // Physical law: Shadow must fall to the LEFT.
  // The ANOMALY: The shadow smoothly and impossibly slides directly TOWARD the light!
  const s5 = cut_(5);
  add({
    id: 'S05',
    at: s5,
    cam: [540, 1050],
    zoom: 0.07,
    note: 'The Anomaly: shadow defies physics and crawls toward the light',
    draw(lt, d, t) {
      K.bedroom({});

      // Impossible shadow movement: shifts toward the right window
      const anomalyProgress = eio(clamp(lt / 2.2));
      const shadowX = lerp(400, 720, anomalyProgress);

      K.contactShadow(shadowX, K.GROUND, 220, 0);

      // Hero eyes notice the floor anomaly first! (Rule 2)
      const eyesNoticing = seg(lt, 0.4, 0.8);
      const lookY = lerp(-0.1, 0.9, eyesNoticing);
      const lookX = lerp(0.3, 0.6, eyesNoticing);

      K.person({
        x: 480,
        y: K.GROUND,
        h: 680,
        dir: 1,
        mood: eyesNoticing > 0.5 ? 'scared' : 'worried',
        look: [lookX, lookY],
        glow: true
      });
    }
  });
  cue(s5 + 0.6, 'heartbeat');
  cue(s5 + 1.4, 'sub_pulse');

  // ══════════════════════════════════════════════════════════════════
  // SHOT 6: SYSTEM CORRUPTION & GLITCH
  // ══════════════════════════════════════════════════════════════════
  const s6 = cut_(6);
  add({
    id: 'S06',
    at: s6,
    cam: [540, 960],
    zoom: 0.02,
    note: 'Security feed glitch & CRT distortion at anomaly apex',
    glitch: (lt, d) => (lt < 0.6 ? 0.8 : (lt < 1.2 ? 0.3 : 0)),
    draw(lt, d, t) {
      K.bedroom({});
      // Hero frozen in terror as feed degrades
      K.person({
        x: 480,
        y: K.GROUND,
        h: 680,
        dir: 1,
        mood: 'scared',
        look: [0.8, 0.4],
        glow: true
      });
    }
  });
  cue(s6, 'glitch_burst');
  cue(s6 + 0.4, 'static_noise');

  // ══════════════════════════════════════════════════════════════════
  // SHOT 7: THE UNRESOLVED QUESTION — EMPTY ROOM
  // ══════════════════════════════════════════════════════════════════
  const s7 = cut_(7);
  add({
    id: 'S07',
    at: s7,
    cam: [540, 900],
    zoom: 0.04,
    note: 'The room is completely empty. Subject 7 has vanished.',
    draw(lt, d, t) {
      K.bedroom({});
      // Subject 7 is not in the room. Quiet red moon outside.
    }
  });
  cue(s7, 'tape_stop');
  cue(s7 + 0.5, 'sub_drone');

  return { shots: S, cues: CUES };
}

