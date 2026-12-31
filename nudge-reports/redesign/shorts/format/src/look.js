// The 8 look frames: scene + mascot + fixed layers, at a chosen moment.
const GH = {};
const LOOK = [
  ['01-bedroom-no-mascot', () => { SC.bedroom(.2); caption(['NEVER', 'searched'], 0); }],
  ['02-feed-small-presenter', () => { SC.feed(.35); ghost('feed', 236, 1690); caption(['in', 'your', 'FEED'], 2, { x: 560 }); }],
  ['03-stream-no-mascot', () => { SC.stream(.4); caption(['ONE', 'stream'], 0); }],
  ['04-factory-mascot-in-scene', () => { SC.factory(.62); ghost('factory', 236, 1712, 1, -6, { shadow: false }); SC.factoryFront(.62); caption(['little', 'CLIPS'], 1); }],
  ['05-who-big-mascot', () => { SC.who(.3); ghost('who', 480, 1476, 1, 0, { shadow: false }); SC.whoFront(.3); caption(['who', 'is', 'CUTTING'], 2, { y: 1590, x: 540 }); }],
  ['06-roadside-story', () => { SC.roadside(.5); ghost('road', 236, 1690); source('ABC7 LOS ANGELES, NOV 2023'); caption(['still', 'had', 'ICE'], 2); }],
  ['07-alleged-treatment', () => { SC.alleged(.3); ghost('alleged', 220, 1700); source('COMPLAINT, D.C. SUPERIOR COURT, 2026'); caption(['a', 'lawsuit', 'ALLEGES'], 2); }],
  ['08-proof-lineup-no-mascot', () => { SC.lineup(.4); source('PRINCETON STUDY, 2017 DATA'); caption(['nine', 'in', 'TEN'], 2); }],
];
async function load(meta) {
  for (const f of ['900 40px Sign', '900 40px Cap', '800 40px Body']) await document.fonts.load(f);
  for (const k in meta) { const img = new Image(); img.src = '../assets/ghost/' + k + '.png'; await img.decode(); GH[k] = { ...meta[k], img }; }
  ctx = document.getElementById('c').getContext('2d'); return LOOK.map(l => l[0]);
}
function look(i) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, W, H); LOOK[i][1](); finish(); return document.getElementById('c').toDataURL('image/png'); }
