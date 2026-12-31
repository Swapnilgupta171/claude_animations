// ============ SEGMENT 6: BACK TO YOUR FEED (l96-l104) ============
CHAP.push([T_BACK, 'Back to your feed']);
// ---- 65. "So. Back to the two things your brain already knew." the opening split returns ----
const T_TRAIL = Lt('l96a') - .12;
whip(T_BACK, -1);
scene(T_BACK, T_TRAIL, el => {
  el.style.background = '#111';
  const L = vslot(el, 'a1', 0, 0, 960, 1080, {}), R = vslot(el, 'b1', 960, 0, 960, 1080, {});
  box(el, 954, 0, 12, 1080, { background: YEL, zIndex: 5 });
  const c1 = chip(el, 'IShowSpeed', 200, 820, { fs: 100 }), c2 = chip(el, 'GTA 6', 1300, 820, { fs: 100, bg: RED, c: '#fff' });
  const k = mk('div', el, { left: '0px', top: '80px', width: '1920px', textAlign: 'center', color: '#fff', fontSize: '90px', textShadow: '0 8px 0 rgba(0,0,0,.6)', opacity: 0, zIndex: 6 }, 'cond', 'your brain already knew');
  tag(el, 'IShowSpeed stream (YouTube) · GTA 6 clip, Rockstar Games, posted by @SourceVI on X');
  return { L, R, c1, c2, k };
}, (t, c) => {
  useVid('a1', c.L, 4 + t - T_BACK); useVid('b1', c.R, 1 + t - T_BACK);
  inAt(c.L, t, T_BACK, { dy: -1100, r: 0, rr: 0 }); inAt(c.R, t, T_BACK + .1, { dy: 1100, r: 0, rr: 0 });
  slamAt(c.c1, t, T_BACK + .4, 1e9, -3); slamAt(c.c2, t, T_BACK + .55, 1e9, 3); slamAt(c.k, t, W('l96', 'brain') - .05, 1e9, 0, 1.3);
}, 'Callback to the opening: the Speed clip and the GTA dog clip side by side again, labelled.',
  { d: [1, 1.05], p: [[T_BACK + .4, .9, 'impact-medium-soft'], [T_BACK + .55, .9, 'impact-medium-soft'], [W('l96', 'brain'), .7]] });
music('groove', T_BACK, T_TRAIL + .1, { cow: false, g: .85 });

// ---- 66. GTA 6 first: the second trailer, 475M+ views across platforms in its first day (Rockstar's own count) ----
const T_NOCL = Lt('l96b') - .12;
whip(T_TRAIL, 1);
scene(T_TRAIL, T_NOCL, el => {
  el.style.background = '#0b0b10';
  const bg = blurBg(el);
  const tv = vslot(el, 'g2a', 0, 0, 1920, 1080, {});
  const sh = box(el, 0, 0, 1920, 1080, { background: 'linear-gradient(transparent 45%, rgba(0,0,0,.8))' });
  const big = mk('div', el, { left: '0px', top: '560px', width: '1920px', textAlign: 'center', color: YEL, fontSize: '260px', textShadow: '0 12px 0 rgba(0,0,0,.6)', opacity: 0 }, 'cond', '0');
  const sub = mk('div', el, { left: '0px', top: '800px', width: '1920px', textAlign: 'center', color: '#fff', fontSize: '70px', opacity: 0 }, 'cond', 'views · all platforms · first day');
  const own = stamp(el, "Rockstar's own count", 1180, 120, { fs: 80, c: YEL, bg: 'rgba(15,15,17,.8)' });
  const pg = page(el, 'pg_techradar_trailer_views', 90, 90, 720, 420, { css: { zIndex: 8 } });
  const tr = chip(el, 'trailer 2', 90, 40, { fs: 60, bg: RED, c: '#fff' });
  tag(el, 'GTA 6 Trailer 2, Rockstar Games · views: Rockstar\'s figures, via TechRadar (May 8, 2025) and PC Gamer (May 9, 2025)');
  return { bg, tv, big, sub, own, pg, tr };
}, (t, c) => {
  const cuts = [['g2a', 0], ['gla', W('l96a', 'rockstar') - .1], ['g2b', W('l96a', 'second') - .1], ['gld', W('l96a', 'four') - .1], ['glc', W('l96a', 'platforms') - .1], ['g2d', W('l96a', 'thats') - .1]];
  let k = 'g2a', k0 = T_TRAIL; cuts.forEach(([kk, tt]) => { if (t >= (tt || T_TRAIL)) { k = kk; k0 = tt || T_TRAIL; } });
  const ct = (k === 'glc' ? 1.2 : k === 'gld' ? .3 : .5) + (t - k0); useVid(k, c.tv, ct); vdraw(c.bg, k, ct);
  slamAt(c.tr, t, W('l96a', 'second') - .05, W('l96a', 'four') - .2, -2);
  const n0 = W('l96a', 'four') - .1, n1 = WE('l96a', 'million');
  c.big.textContent = t < n1 ? Math.round(475 * r(t, n0, n1, E.out)) + 'M' : '475M+'; tf(c.big, { o: t >= n0 ? 1 : 0, s: t >= n1 ? 1 + .12 * Math.exp(-(t - n1) * 6) : 1 });
  tf(c.sub, { o: r(t, W('l96a', 'across') - .1, W('l96a', 'across') + .2) });
  slamAt(c.own, t, W('l96a', 'own') - .05, 1e9, 3);
  inAt(c.pg, t, W('l96a', 'thats') - .2, { dy: -800, r: -2 }); show(c.pg, t >= W('l96a', 'thats') - .2);
}, 'Trailer montage: hard cuts across Rockstar\'s own footage on the beats of the line; a counter rolls to 475M+ (all platforms, first day) and "Rockstar\'s own count" is stamped, with the press write-up as the receipt.',
  { d: [1, 1.06], p: [[W('l96a', 'rockstar'), .7], [W('l96a', 'second'), .7], [W('l96a', 'four'), .9, 'data-countup-medium'], [WE('l96a', 'million'), 1.4, 'impact-heavy-firm'], [W('l96a', 'own'), 1.0, 'mechanical-latch-heavy']] });
music('groove', T_TRAIL, T_NOCL, { mel: true, g: 1 });

// ---- 67. "GTA 6 didn't need clippers to find you." ----
const T_PURE = Lt('l97') - .12;
scene(T_NOCL, T_PURE, el => {
  el.style.background = '#2a1b2e';
  const p1 = pic(el, 'ph_gta6_miami', 0, 0, 1920, 1080, { filter: 'brightness(.6)' });
  const p2 = pic(el, 'ph_gta6_tram', 0, 0, 1920, 1080, { filter: 'brightness(.6)', opacity: 0 });
  const nc = stamp(el, "didn't need clippers", 760, 160, { fs: 100, c: YEL, bg: 'rgba(15,15,17,.8)' });
  const cm = chip(el, 'coming for your feed anyway', 900, 820, { fs: 80, bg: RED, c: '#fff' });
  const g = new Ghost(el, 30);
  const tg = tag(el, '"I love Vice City" stair ads, Miami: Phillip Pessar, CC BY 4.0');
  return { p1, p2, nc, cm, g, tg };
}, (t, c) => {
  const sw = W('l96b', 'it', 1) - .1; tf(c.p2, { o: r(t, sw, sw + .2) }); tf(c.p1, { s: 1.04 + .05 * r(t, T_NOCL, sw) }); tf(c.p2, { s: 1.0 + .05 * r(t, sw, T_PURE) });
  c.tg.textContent = t < sw ? '"I love Vice City" stair ads, Miami: Phillip Pessar, CC BY 4.0' : 'GTA VI tram wrap, Melbourne (photo: Kyethepie21, CC0) · the art is Rockstar\'s';
  slamAt(c.nc, t, W('l96b', 'clippers') - .05, 1e9, -3); slamAt(c.cm, t, W('l96b', 'coming') - .05, 1e9, 2);
  const nod = Math.max(0, Math.sin((t - T_NOCL) * 6)) * r(t, W('l96b', 'honestly'), W('l96b', 'honestly') + 1.2) * (1 - r(t, W('l96b', 'honestly') + 1.2, W('l96b', 'honestly') + 1.4));
  c.g.set(t, { state: 'aha', x: 420, y: 1110 + 20 * nod, h: 620, seed: 50 });
}, 'Real GTA 6 ads in the world (Miami stair ads, a Melbourne tram wrap): the ghost nods, "didn\'t need clippers", "coming for your feed anyway".',
  { d: [1, 1.05], p: [[W('l96b', 'clippers'), 1.0, 'impact-medium-soft'], [W('l96b', 'it', 1), .7, 'swipe-fast-soft'], [W('l96b', 'coming'), .9, 'impact-light-firm']] });

// ---- 68. Take-Two's CEO: the game's brands are all made up, "I think that keeps us pure." ----
const T_POPS = Lt('l98') - .12;
whip(T_PURE, 1);
scene(T_PURE, T_POPS, el => {
  el.style.background = '#e9e2d4';
  box(el, 0, 0, 1920, 1080, { background: 'repeating-linear-gradient(90deg, rgba(0,0,0,.03) 0 2px, transparent 2px 60px), repeating-linear-gradient(0deg, rgba(0,0,0,.03) 0 2px, transparent 2px 60px)' });
  const pg = page(el, 'pg_gamesradar_zelnick', 90, 80, 820, 480);
  const q = quote(el, 'gamesradar_zelnick', 300, 560, 1360, { padv: 6, hl: [[0, .55], [.78, 1]] });
  const fk = ['made-up soda', 'made-up burger', 'made-up phone', 'made-up car'].map((s, i) => chip(el, s, 1000 + (i % 2) * 470, 70 + Math.floor(i / 2) * 120 + (i % 2) * 40, { fs: 46, bg: ['#ffd43b', '#ff7a59', '#e8382e', '#2fbf71'][i], c: i === 2 ? '#fff' : INK }));
  const mu = stamp(el, 'all made up', 1180, 360, { fs: 100, c: RED, bg: 'rgba(242,234,219,.92)' });
  const pure = mk('div', el, { left: '0px', top: '470px', width: '1920px', textAlign: 'center', color: INK, fontSize: '0px' }, '', '');
  const g = new Ghost(el, 30);
  tag(el, 'GamesRadar, May 2, 2026, on Strauss Zelnick at the iicon conference (via IGN) · the stickers are ours');
  return { pg, q, fk, mu, g };
}, (t, c) => {
  inAt(c.pg, t, T_PURE, { dy: -800, r: -2 });
  c.fk.forEach((k, i) => slamAt(k, t, W('l97', 'brands') + i * .12, 1e9, [-4, 3, -2, 4][i], 1.4)); slamAt(c.mu, t, W('l97', 'made') - .05, 1e9, -5);
  inAt(c.q, t, W('l97', 'product') - .3, { dy: 600, r: -1 }); hlAt(c.q, t, 0, W('l97', 'product'), WE('l97', 'placement') + .4); hlAt(c.q, t, 1, W('l97', 'i', 1) - .05, Le('l97'));
  c.g.set(t, { state: t < W('l97', 'pure') - .2 ? 'curious' : 'magic', x: 1760, y: 1110, h: 380, pop: W('l97', 'words') - .2, seed: 51 });
}, 'GamesRadar\'s write-up: in-game brands are all made up (a few of GTA\'s famous fake brands pop in), then the CEO\'s own words, "I think that keeps us pure", highlighted.',
  { d: [1, 1.04], p: [[W('l97', 'brands'), .8, 'pop-medium-in'], [W('l97', 'made'), 1.0, 'impact-medium-firm'], [W('l97', 'pure'), 1.1, 'shimmer-short-sparkle']] });
music('groove', T_PURE, T_POPS + .1, { drums: false, g: .85 });

// ---- 69. Real brands rushed in anyway: Adweek; Popeyes' "Spice City" sandwich ----
const T_FLOCK = Lt('l99') - .12;
whip(T_POPS, -1);
scene(T_POPS, T_FLOCK, el => {
  el.style.background = '#ff7a1a';
  box(el, 0, 0, 1920, 1080, { background: 'radial-gradient(circle at 60% 50%, #ffb259, #e8550c 75%)' });
  const ad = page(el, 'pg_adweek_gta6', 80, 80, 760, 450);
  const nrn = page(el, 'pg_nrn_popeyes', 1000, 70, 840, 470);
  const q = quote(el, 'dexerto_popeyes', 220, 640, 1480, { padv: 6 });
  const sc = stamp(el, 'Spice City', 1150, 500, { fs: 120, c: '#fff', bg: 'rgba(160,20,10,.9)', css: { textTransform: 'none' } });
  const rush = chip(el, 'rushed in anyway', 120, 520, { fs: 80 });
  tag(el, 'Adweek opinion column, Nov 20, 2026 · Nation\'s Restaurant News and Dexerto, Nov 12, 2026');
  return { ad, nrn, q, sc, rush };
}, (t, c) => {
  inAt(c.ad, t, W('l98', 'adweek') - .1, { dy: -800, r: -2 }); slamAt(c.rush, t, W('l98', 'rushed') - .05, 1e9, -3);
  inAt(c.nrn, t, W('l98', 'popeyes') - .1, { dx: 1000, dy: 0, r: 2 });
  slamAt(c.sc, t, W('l98', 'spice') - .05, 1e9, -4);
  inAt(c.q, t, W('l98', 'sandwich') - .2, { dy: 600, r: 1 }); hlAt(c.q, t, 0, W('l98', 'sandwich'), Le('l98') + .6);
}, 'Hot orange: Adweek\'s column, then the restaurant trade press and Dexerto on Popeyes\' "Spice City" sandwich.',
  { d: [1, 1.05], p: [[W('l98', 'real'), .6], [W('l98', 'adweek'), .8, 'foley-paper-slide'], [W('l98', 'popeyes'), .8, 'foley-paper-slide'], [W('l98', 'spice'), 1.1, 'impact-medium-firm']] });
music('groove', T_POPS, T_FLOCK + .1, { mel: true });

// ---- 70. "The game kept the ads out. The ads came to the game." ----
const T_EXPD = Lt('l100') - .12;
scene(T_FLOCK, T_EXPD, el => {
  el.style.background = '#14161c';
  box(el, 0, 0, 1920, 1080, { background: 'radial-gradient(circle at 50% 50%, #2a2f3d, #0f1117 80%)' });
  const gt = vslot(el, 'glc', 660, 290, 600, 500, { borderRadius: '14px', zIndex: 5 }); gt.className = 'shot';
  const sh = box(el, 620, 250, 680, 580, { border: '10px solid #2fbf71', borderRadius: '24px', zIndex: 6 });
  const no = chip(el, 'no ads inside', 760, 170, { fs: 70, bg: GREEN, c: '#fff' });
  const ads = []; for (let i = 0; i < 12; i++) { const a = Math.PI * 2 * i / 12; ads.push({ a, el: box(el, 0, 0, 200, 120, { background: ['#ffd43b', '#ff7a59', '#3d7bff', '#ff4f9a'][i % 4], color: INK, fontSize: '56px', textAlign: 'center', lineHeight: '128px', borderRadius: '10px', boxShadow: '6px 6px 0 rgba(0,0,0,.4)', zIndex: 8 }, 'cond', i % 3 === 0 ? 'AD' : i % 3 === 1 ? 'promo' : 'collab') }); }
  const came = stamp(el, 'the ads came to it', 520, 880, { fs: 100, c: YEL, bg: 'rgba(15,15,17,.85)', z: 20 });
  tag(el, 'GTA 6 launch trailer, Rockstar Games');
  return { gt, sh, no, ads, came };
}, (t, c) => {
  useVid('glc', c.gt, .5 + (t - T_FLOCK) * .8);
  slamAt(c.no, t, W('l99', 'out') - .1, 1e9, -2);
  const fl = W('l99', 'came') - .2;
  c.ads.forEach((o, i) => { const p = r(t, fl + i * .04, fl + i * .04 + .5, E.out5), R = mix(1400, 420 + (i % 2) * 40, p), a = o.a + (t - fl) * .4;
    tf(o.el, { x: 860 + Math.cos(a) * R, y: 480 + Math.sin(a) * R * .6, o: t >= fl ? 1 : 0, r: Math.sin(t * 3 + i) * 8 }); });
  slamAt(c.came, t, W('l99', 'game', 1) - .05, 1e9, -2);
  c.sh.style.borderColor = t >= fl ? '#ffd43b' : '#2fbf71';
}, 'The game tile in a green "no ads inside" frame; then a swarm of ad cards flies in and circles it: "the ads came to it".',
  { d: [1, 1.04], p: [[W('l99', 'out'), .8, 'mechanical-lock-light'], [W('l99', 'came'), 1.0, 'whoosh-medium-medium'], [W('l99', 'game', 1), .9, 'impact-medium-soft']] });

// ---- 71. Speed? His Expedia deal is public. Nothing hidden there. ----
const T_DOG2 = Lt('l101') - .12;
whip(T_EXPD, 1);
scene(T_EXPD, T_DOG2, el => {
  const bg = blurBg(el);
  const tv = vslot(el, 'ex1', 200, 110, 1520, 855, { borderRadius: '8px' }); tv.className = 'shot';
  const pub = stamp(el, 'public deal', 1120, 160, { fs: 120, c: GREEN, bg: 'rgba(242,234,219,.92)' });
  const nh = chip(el, 'nothing hidden', 260, 820, { fs: 80 });
  tag(el, 'Expedia\'s own video with IShowSpeed, announced Apr 29, 2026');
  return { bg, tv, pub, nh };
}, (t, c) => {
  const ct = 5 + (t - T_EXPD) * .9; useVid('ex1', c.tv, ct); vdraw(c.bg, 'ex1', ct);
  slamAt(c.pub, t, W('l100', 'public') - .05, 1e9, -4); slamAt(c.nh, t, W('l100', 'nothing') - .05, 1e9, 2);
}, 'Expedia\'s own video with Speed: "public deal", "nothing hidden".',
  { d: [1, 1.05], p: [[W('l100', 'speed'), .7], [W('l100', 'public'), 1.1, 'impact-medium-firm'], [W('l100', 'nothing'), .7]] });

// ---- 72. "And the dog. Remember the dog." Fan, or one of the 13,494 approved clips? ----
const T_TELL = Lt('l103') - .12;
whip(T_DOG2, -1);
scene(T_DOG2, T_TELL, el => {
  el.style.background = '#1b2a3a';
  const bg = blurBg(el, 'blur(24px) brightness(.42) saturate(1.3)');
  box(el, 0, 0, 1920, 1080, { background: 'repeating-linear-gradient(0deg, rgba(255,255,255,.03) 0 2px, transparent 2px 6px)' });
  const pol = box(el, 620, 70, 680, 940, { background: '#fff', transformOrigin: '50% 6%' }, 'shot');
  const slot = vslot(pol, 'b1', 20, 20, 640, 820, {});
  mk('div', pol, { left: '20px', top: '858px', width: '640px', textAlign: 'center', fontSize: '54px', color: '#141414' }, 'cond', 'EXHIBIT A: THE DOG');
  const pin = box(el, 930, 40, 60, 60, { borderRadius: '50%', background: 'radial-gradient(circle at 35% 35%, #ff8a7a, #c4140c)', boxShadow: '0 6px 10px rgba(0,0,0,.5)', zIndex: 30 });
  const fan = box(el, 760, 420, 400, 150, { background: GREEN, color: '#fff', fontSize: '120px', textAlign: 'center', lineHeight: '158px', zIndex: 20, opacity: 0 }, 'cond', 'fan?');
  const paid = box(el, 760, 420, 400, 150, { background: RED, color: '#fff', fontSize: '120px', textAlign: 'center', lineHeight: '158px', zIndex: 21, opacity: 0 }, 'cond', 'paid?');
  const cnt = mk('div', el, { left: '1330px', top: '300px', color: YEL, fontSize: '150px', opacity: 0 }, 'cond', '13,494');
  const cl = mk('div', el, { left: '1340px', top: '450px', width: '540px', color: PAPER, fontSize: '56px', opacity: 0 }, 'cond', 'approved GTA 6 clips · one marketplace');
  const g = new Ghost(el, 30);
  tag(el, 'GTA 6 clip, Rockstar Games, posted by @SourceVI on X · count: Content Rewards\' own page, Nov 22, 2026');
  return { bg, pol, slot, pin, fan, paid, cnt, cl, g };
}, (t, c) => {
  const un = W('l101', 'remember') - .1, ct = 3 + (t - un);
  useVid('b1', c.slot, Math.max(3, ct), t >= un); vdraw(c.bg, 'b1', Math.max(3, ct), { run: t >= un });
  c.slot.style.filter = t < un ? 'saturate(.55) contrast(1.1)' : 'none';
  const pp = r(t, un, un + .25, E.in); tf(c.pin, { y: -400 * pp, o: 1 - pp });
  tf(c.pol, { r: t < un ? -1.5 : -1.5 + Math.sin((t - un) * 9) * 3 * Math.exp(-(t - un) * 2), y: 30 * (1 - r(t, T_DOG2, T_DOG2 + .3, E.out5)) });
  const f0 = W('l102', 'fan') - .05, p0 = W('l102', 'thirteen') - .3;
  const fl = t >= f0 ? (t < p0 ? 0 : Math.floor((t - p0) * 6) % 2) : -1;
  tf(c.fan, { o: fl === 0 ? 1 : 0, r: -4 }); tf(c.paid, { o: fl === 1 ? 1 : 0, r: 4 });
  tf(c.cnt, { o: t >= p0 ? 1 : 0, s: 1.4 - .4 * r(t, p0, p0 + .14, E.out5) }); tf(c.cl, { o: r(t, p0 + .2, p0 + .5) });
  c.g.set(t, { state: 'whisper', x: 300, y: 1110, h: 480, pop: T_DOG2 + .15, seed: 52 });
}, 'Exhibit A comes back: the pin pops out and the dog plays again. A FAN? label, then FAN? / PAID? flicker on top of it while "13,494 approved GTA 6 clips" lands.',
  { d: [1, 1.05], p: [[W('l101', 'remember'), 1.0, 'pop-small-out'], [W('l102', 'fan'), .9, 'click-toggle-on-firm'], [W('l102', 'thirteen'), 1.2, 'data-number-land']] });
fx('digital-glitch-subtle', W('l102', 'thirteen') - .3, -10);
music('drone', T_DOG2, T_TELL + .2, { g: .9, pad: true }); music('pulse', W('l102', 'fan'), T_TELL, { every: .3 });

// ---- 73. "I can't tell. You can't tell. That's the whole thing." ----
const T_META = Lt('l104') - .12;
scene(T_TELL, T_META, el => {
  el.style.background = PAPER;
  box(el, 0, 0, 1920, 1080, { background: 'radial-gradient(circle at 50% 55%, #fff7e6, #e4d6bd 75%)' });
  const g = new Ghost(el);
  const a = stamp(el, "I can't tell", 1050, 180, { fs: 120, c: '#6b5f4d' }), b = stamp(el, "you can't tell", 1000, 400, { fs: 120, c: RED });
  const w = chip(el, "that's the whole thing", 980, 650, { fs: 90 });
  return { g, a, b, w };
}, (t, c) => {
  c.g.set(t, { state: 'shrug', x: 560, y: 1150, h: 880, seed: 53 });
  slamAt(c.a, t, W('l103', 'i') - .05, 1e9, -3); slamAt(c.b, t, W('l103', 'you') - .05, 1e9, 3); slamAt(c.w, t, W('l103', 'whole') - .1, 1e9, -2);
}, 'Shrug: "I can\'t tell", "you can\'t tell", "that\'s the whole thing".',
  { d: [1, 1.06], p: [[W('l103', 'i'), .8, 'impact-light-firm'], [W('l103', 'you'), .9, 'impact-light-firm'], [W('l103', 'whole'), 1.0, 'impact-medium-soft']] });
music('stop', T_TELL, T_META);

// ---- 74. "And real talk: this video reached you the same way. Shorts. Somebody will clip it. Maybe us." ----
const T_Q = Lt('l105') - .2;
whip(T_META, 1);
scene(T_META, T_Q, el => {
  el.style.background = '#1b1e26';
  box(el, 0, 0, 1920, 1080, { background: 'radial-gradient(circle at 50% 45%, #2b3040, #111318 80%)' });
  const tiles = []; for (let i = 0; i < 18; i++) { const x = 90 + (i % 6) * 300, y = 120 + Math.floor(i / 6) * 300;
    const k = box(el, x, y, 260, 260, { background: '#f2eadb', borderRadius: '12px', overflow: 'hidden', opacity: 0, boxShadow: '0 12px 30px rgba(0,0,0,.5)' });
    const gi = mk('img', k, { left: '50px', top: '20px', width: '160px', height: '200px', objectFit: 'contain' }); gi.src = GURL('front', 'closed');
    mk('div', k, { left: '0px', top: '206px', width: '260px', textAlign: 'center', fontSize: '30px', color: INK }, 'cond', i === 0 ? 'this video' : i < 6 ? 'Short' : 'clip');
    tiles.push(k); }
  const rt = chip(el, 'real talk', 760, 40, { fs: 80 });
  const us = stamp(el, 'maybe us', 1300, 860, { fs: 110, c: RED, bg: 'rgba(242,234,219,.92)' });
  const g = new Ghost(el, 30);
  return { tiles, rt, us, g };
}, (t, c) => {
  slamAt(c.rt, t, W('l104', 'real') - .05, W('l104', 'shorts') - .2, -2);
  const t0 = W('l104', 'video') - .1, t1 = W('l104', 'shorts') - .1, t2 = W('l104', 'clip') - .2;
  c.tiles.forEach((k, i) => { const ti = i === 0 ? t0 : i < 6 ? t1 + (i - 1) * .08 : t2 + (i - 6) * .05; tf(k, { o: t >= ti ? 1 : 0, s: .5 + .5 * r(t, ti, ti + .25, E.back), r: Math.sin(i * 7) * 4 }); });
  slamAt(c.us, t, W('l104', 'maybe') - .05, 1e9, -4);
  c.g.set(t, { state: 'front', x: 1700, y: 1110, h: 420, seed: 54 });
}, 'Meta beat: a tile of this very video appears, splits into Shorts, then into a grid of clips. "Maybe us."',
  { d: [1, 1.05], p: [[W('l104', 'video'), .8, 'pop-medium-in'], [W('l104', 'shorts'), .8, 'props-scissors'], [W('l104', 'clip'), .8], [W('l104', 'maybe'), 1.0, 'impact-medium-soft']] });
for (let i = 0; i < 12; i++) fx('pop-small-in', W('l104', 'clip') - .2 + i * .05, -14);
music('groove', T_META, T_Q, { cow: false, g: .8 });
