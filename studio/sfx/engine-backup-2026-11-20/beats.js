// BEATS: named actions a scene spec pins to a spoken word.  { "on": "crying", "do": "tear", "who": "other" }
// Each beat moves one or more STATE VALUES smoothly from where they are to a target, starting just before the word.
// Templates read the values (sad, tear, light, cloud, thread …). Scope 'actor' = applies to `who` (default "me");
// scope 'scene' = applies to the whole shot. mode 'pulse' = rises and falls back (gusts, a wall that comes and goes).
// To add a beat: add it here (+ a line in CUE_FOR), and make sure some template reads its value. Then: node tools/catalog.mjs

export const EFFECTS = {
  // ── faces & feelings (actor) ──
  sad:           { scope: 'actor', set: [['sad', 1, 0.6]], doc: 'brows lift at the front, eyes lower' },
  calm:          { scope: 'actor', set: [['sad', 0, 0.8]], doc: 'the sadness leaves the face' },
  tear:          { scope: 'actor', set: [['tear', 1, 2.2, 'lin']], lead: 0.3, doc: 'a tear slides down the cheek (once)' },
  smile:         { scope: 'actor', set: [['eyes', 1, 0.35], ['smile', 1, 0.6], ['sad', 0, 0.8]], doc: 'eyes close into a real smile' },
  forced_smile:  { scope: 'actor', set: [['eyes', 1, 0.3], ['smile', 1, 0.4]], doc: 'eyes close into a smile while the brows stay sad' },
  eyes_close:    { scope: 'actor', set: [['eyes', 1, 0.3]], doc: 'eyes close (rest, listening inward)' },
  eyes_open:     { scope: 'actor', set: [['eyes', 0, 0.3], ['smile', 0, 0.3]], doc: 'eyes open again' },
  look_down:     { scope: 'actor', set: [['blink', 0.45, 0.3]], doc: 'eyelids half down: a pause, a hidden feeling' },
  look_up:       { scope: 'actor', set: [['tilt', 0.12, 0.8], ['blink', 0, 0.3]], doc: 'head lifts a little: hope' },
  blush:         { scope: 'actor', set: [['blush', 1.4, 0.8]], doc: 'the cheeks warm' },
  wind:          { scope: 'actor', set: [['wind', 1, 2.4, 'pulse']], doc: 'a gust: hair and scarf stream, leaves blow (rises and settles)' },
  pop_in:        { scope: 'actor', set: [['in', 1, 0.5, 'bounce']], lead: 0.2, doc: 'the person appears (starts hidden)' },
  // ── bodies that move (actor; kit 3, scenes that place people with S.body) ──
  lean_in:       { scope: 'actor', set: [['fwd', 45, 0.8], ['lean', 0.06, 0.8]], doc: 'leans toward the person they face (listening, caring, drawn in)' },
  lean_away:     { scope: 'actor', set: [['fwd', -45, 0.8], ['lean', -0.05, 0.8]], doc: 'leans back, away from the person they face (too much, pulling back)' },
  step_back:     { scope: 'actor', set: [['grow', -0.16, 1.0, 'io'], ['dy', -50, 1.0, 'io']], doc: 'takes a step back into the room (distance, a boundary)' },
  step_in:       { scope: 'actor', set: [['grow', 0.12, 1.0, 'io'], ['dy', 40, 1.0, 'io']], doc: 'steps forward, closer to us (courage, showing up)' },
  slump:         { scope: 'actor', set: [['dy', 30, 1.0], ['lean', 0.05, 1.0], ['grow', -0.03, 1.0]], doc: 'the shoulders drop and the body sinks (tired, heavy, drained)' },
  straighten:    { scope: 'actor', set: [['fwd', 0, 0.9, 'io'], ['lean', 0, 0.9, 'io'], ['dy', 0, 0.9, 'io'], ['grow', 0, 0.9, 'io']], doc: 'stands tall again, back where they started (recovered, steady)' },
  turn_away:     { scope: 'actor', set: [['turn', 1, 0.7, 'io']], lead: 0.2, doc: 'turns to face the other way, like a paper card flipping (hurt, ignored, leaving it behind)' },
  turn_back:     { scope: 'actor', set: [['turn', 0, 0.7, 'io']], lead: 0.2, doc: 'turns back to face the way they started (returning, forgiving)' },
  enter_left:    { scope: 'actor', set: [['slide', 0, 1.4, 'io']], enter: -1000, lead: 0.6, doc: 'walks in from the left edge (starts off-screen)' },
  enter_right:   { scope: 'actor', set: [['slide', 0, 1.4, 'io']], enter: 1000, lead: 0.6, doc: 'walks in from the right edge (starts off-screen)' },
  exit_left:     { scope: 'actor', set: [['slide', -1100, 1.6, 'io']], doc: 'walks out to the left (leaving, letting go)' },
  exit_right:    { scope: 'actor', set: [['slide', 1100, 1.6, 'io']], doc: 'walks out to the right (leaving, letting go)' },
  // ── inner light, hiding (actor) ──
  light_on:      { scope: 'actor', set: [['light', 1, 0.6]], doc: 'the inner light in the chest glows' },
  light_bright:  { scope: 'actor', set: [['light', 1.5, 0.7]], doc: 'the inner light grows strong' },
  light_dim:     { scope: 'actor', set: [['light', 0.2, 0.8]], doc: 'the inner light fades (drained, empty)' },
  cover:         { scope: 'actor', set: [['cover', 1, 0.5]], doc: 'a felt patch slides over the inner light (hiding a feeling)' },
  uncover:       { scope: 'actor', set: [['cover', 0, 0.7]], doc: 'the patch slides off (showing the feeling)' },
  halo:          { scope: 'actor', set: [['halo', 1, 1.0]], lead: 0.3, doc: 'a soft boundary ring grows behind them' },
  // ── mood clouds (actor) ──
  cloud_in:      { scope: 'actor', set: [['cloud', 0.7, 1.0]], doc: 'a mood cloud forms above the head' },
  cloud_heavy:   { scope: 'actor', set: [['cloud', 1, 0.8], ['rain', 0.7, 0.8]], doc: 'the cloud darkens and rains' },
  clouds_stack:  { scope: 'actor', set: [['stack', 3, 1.4]], lead: 0.4, doc: 'three clouds pile up above (carrying everyone\'s storms)' },
  cloud_ease:    { scope: 'actor', set: [['cloud', 0.25, 1.2], ['rain', 0, 0.6], ['clight', 1, 1.2]], doc: 'the cloud turns pale and light (the feeling eased)' },
  clouds_away:   { scope: 'actor', set: [['away', 1, 1.4]], doc: 'the clouds drift off and away (putting it down; not mine)' },
  // ── between people (scene) ──
  thread_draw:   { scope: 'scene', set: [['thread', 1, 1.0]], lead: 0.5, doc: 'a felt thread draws from me to the others (feeling them)' },
  thread_tangle: { scope: 'scene', set: [['tangle', 1, 0.9]], doc: 'the thread knots into loops (overwhelm)' },
  thread_calm:   { scope: 'scene', set: [['tangle', 0, 1.0]], doc: 'the knots smooth out' },
  thread_out:    { scope: 'scene', set: [['out', 1, 1.0]], lead: 0.4, doc: 'threads reach out of the frame to everyone (caretaking)' },
  thread_in:     { scope: 'scene', set: [['inThread', 1, 1.0]], lead: 0.6, doc: 'a thread arrives from off-screen into my chest (listening)' },
  transfer:      { scope: 'scene', set: [['transfer', 1, 1.6, 'io']], lead: 0.4, doc: 'the other\'s cloud travels along the thread to me (contagion)' },
  // ── scene objects (scene) ──
  open:          { scope: 'scene', set: [['open', 1, 0.6, 'bounce']], lead: 0.3, doc: 'the first round window opens' },
  open2:         { scope: 'scene', set: [['open2', 1, 0.6, 'bounce']], lead: 0.3, doc: 'the second round window opens' },
  phone_down:    { scope: 'scene', set: [['phone', 0, 0.2]], doc: 'the phone turns face down (saying no)' },
  wall:          { scope: 'scene', set: [['wall', 1, 1.4, 'pulse']], lead: 0.2, doc: 'a dark wall slides in and back out ("not walls")' },
  divider:       { scope: 'scene', set: [['divider', 1, 0.6, 'bounce']], doc: 'a felt divider drops between two halves ("different rules")' },
  bubbles:       { scope: 'scene', set: [['bubbles', 1, 0.7]], doc: 'speech bubbles appear: hers big, his small (what people say)' },
  equal:         { scope: 'scene', set: [['equal', 1, 0.8]], doc: 'the bubbles become the same size' },
  hearts:        { scope: 'scene', set: [['hearts', 1, 0.6, 'bounce']], doc: 'felt hearts appear and beat (what the body feels)' },
  glow:          { scope: 'scene', set: [['glow', 1, 0.8]], doc: 'the highlighted people in a lineup light up' },
  signals:       { scope: 'scene', set: [['signals', 1, 2.2, 'lin']], doc: 'tiny sparks drift from the others to the lit person' },
  ease_all:      { scope: 'scene', set: [['ease', 1, 1.4]], doc: 'everyone\'s clouds ease and faces soften (the warm ending)' },
  // ── kit 2 (2026-11-12) ──
  scar:          { scope: 'actor', set: [['scar', 1, 1.2, 'lin']], doc: 'a stitched felt scar draws across the heart (a hurt you carry)' },
  scar_heal:     { scope: 'actor', set: [['heal', 1, 1.4]], doc: 'the scar\'s stitches turn golden and warm (mended, not erased)' },
  pin:           { scope: 'scene', set: [['pin', 1, 0.5, 'bounce']], lead: 0.2, doc: 'pinboard: the first card is pinned up' },
  pin2:          { scope: 'scene', set: [['pin2', 1, 0.5, 'bounce']], lead: 0.2, doc: 'pinboard: the second card' },
  pin3:          { scope: 'scene', set: [['pin3', 1, 0.5, 'bounce']], lead: 0.2, doc: 'pinboard: the third card' },
  pin4:          { scope: 'scene', set: [['pin4', 1, 0.5, 'bounce']], lead: 0.2, doc: 'pinboard: the fourth card' },
  connect:       { scope: 'scene', set: [['connect', 1, 1.6, 'io']], lead: 0.3, doc: 'pinboard: red threads join the cards (connecting the dots)' },
  fog:           { scope: 'scene', set: [['fog', 1, 1.4]], doc: 'mirror: the reflection fades behind a mist (abandoning yourself)' },
  unfog:         { scope: 'scene', set: [['fog', 0, 1.2]], doc: 'mirror: the mist clears, the reflection comes back' },
  reflect_glow:  { scope: 'scene', set: [['glow', 1, 1.0]], doc: 'mirror: the glass lights up warmly (meeting yourself with respect)' },
  shelter_other: { scope: 'scene', set: [['shelter', 1, 1.0, 'io']], doc: 'umbrella: moves over the other person (rain falls on me)' },
  shelter_me:    { scope: 'scene', set: [['shelter', 0, 1.0, 'io']], doc: 'umbrella: moves over me (I keep myself dry)' },
  shelter_both:  { scope: 'scene', set: [['shelter', 0.5, 1.2, 'io']], doc: 'umbrella: widens over both of us' },
  door_close:    { scope: 'scene', set: [['door', 1, 1.4, 'io']], lead: 0.3, doc: 'doorway: the door swings gently shut (a boundary)' },
  door_open:     { scope: 'scene', set: [['door', 0, 1.2, 'io']], doc: 'doorway: the door swings open' },
  door_try:      { scope: 'scene', set: [['door', 0.55, 1.8, 'pulse']], doc: 'doorway: the door swings half shut, then back open (a boundary that never holds)' },
  weigh_theirs:  { scope: 'scene', set: [['tip', 1, 1.1, 'bounce']], doc: 'scales: their side sinks (their pain outranks mine)' },
  weigh_mine:    { scope: 'scene', set: [['tip', -1, 1.1, 'bounce']], doc: 'scales: my side sinks' },
  level:         { scope: 'scene', set: [['tip', 0, 1.3, 'io']], doc: 'scales: the beam evens out (what\'s mine, what\'s theirs)' },
  peel:          { scope: 'scene', set: [['peel', 1, 0.8, 'io']], lead: 0.25, doc: 'peel: the first chest patch folds open to show what is underneath' },
  peel2:         { scope: 'scene', set: [['peel2', 1, 0.8, 'io']], lead: 0.25, doc: 'peel: the second patch' },
  peel3:         { scope: 'scene', set: [['peel3', 1, 0.8, 'io']], lead: 0.25, doc: 'peel: the third patch' },
  lens_in:       { scope: 'scene', set: [['lens', 1, 1.1, 'io']], lead: 0.4, doc: 'lens: the magnifier rises over the other person (seeing why)' },
  lens_out:      { scope: 'scene', set: [['lens', 0, 1.0, 'io']], doc: 'lens: the magnifier lowers' },
  walk:          { scope: 'scene', set: [['walk', 1, 3.2, 'io']], lead: 0.2, doc: 'road: I walk up the path into the distance (walking away, moving on)' },
  sunrise:       { scope: 'scene', set: [['sun', 1, 2.4, 'io']], doc: 'road: the sun rises over the hills' },
  clear:         { scope: 'scene', set: [['mist', 0, 2.0, 'io']], doc: 'road: the mist drifts off the fields (clarity)' }
};

/** Default sound for each beat (`"sound": false` on a beat mutes it). */
export const CUE_FOR = {
  tear: ['chime', 0.3], smile: ['chime', 0.35], forced_smile: ['snip', 0.35], look_down: ['tap', 0.35], wind: ['rustle', 0.6],
  pop_in: ['tap', 0.4], light_on: ['chime', 0.3], light_bright: ['chime', 0.45], light_dim: ['heartbeat', 0.4], cover: ['thud', 0.45],
  uncover: ['swish', 0.45], halo: ['chime', 0.5], cloud_in: ['heartbeat', 0.4], cloud_heavy: ['heartbeat', 0.5], clouds_stack: ['rustle', 0.55],
  clouds_away: ['whoosh', 0.4], cloud_ease: ['chime', 0.35], thread_draw: ['swish', 0.45], thread_tangle: ['rustle', 0.5], thread_calm: ['chime', 0.4],
  thread_out: ['chime', 0.35], thread_in: ['swish', 0.4], transfer: ['swish', 0.45], open: ['tap', 0.5], open2: ['tap', 0.5], phone_down: ['tap', 0.5],
  wall: ['thud', 0.5], divider: ['thud', 0.5], bubbles: ['tap', 0.45], equal: ['chime', 0.4], hearts: ['heartbeat', 0.55], glow: ['chime', 0.5],
  signals: ['chime', 0.3], ease_all: ['chime', 0.55],
  lean_in: ['swish', 0.3], lean_away: ['swish', 0.3], step_back: ['tap', 0.35], step_in: ['tap', 0.35], slump: ['thud', 0.35], straighten: ['chime', 0.3],
  turn_away: ['snip', 0.35], turn_back: ['swish', 0.35], enter_left: ['rustle', 0.4], enter_right: ['rustle', 0.4], exit_left: ['rustle', 0.4], exit_right: ['rustle', 0.4],
  scar: ['snip', 0.4], scar_heal: ['chime', 0.45], pin: ['tap', 0.45], pin2: ['tap', 0.45], pin3: ['tap', 0.45], pin4: ['tap', 0.45], connect: ['swish', 0.45],
  fog: ['whoosh', 0.35], unfog: ['chime', 0.4], reflect_glow: ['chime', 0.5], shelter_other: ['swish', 0.4], shelter_me: ['swish', 0.4], shelter_both: ['chime', 0.45],
  door_close: ['thud', 0.45], door_open: ['swish', 0.4], door_try: ['thud', 0.35], weigh_theirs: ['thud', 0.45], weigh_mine: ['thud', 0.45], level: ['chime', 0.45],
  peel: ['rustle', 0.45], peel2: ['rustle', 0.45], peel3: ['rustle', 0.45], lens_in: ['swish', 0.4], lens_out: ['swish', 0.3], walk: ['rustle', 0.35], sunrise: ['chime', 0.45], clear: ['whoosh', 0.4]
};
export const TRANSITION_CUE = { leaves: ['swish', 0.45], iris: ['whoosh', 0.4], sheet: ['swish', 0.4] };
