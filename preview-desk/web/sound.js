// The sound: the finished file as it is, or the separate layers with mute, solo and level.
// The layers take over only when something is changed, so by default you hear exactly what viewers hear.
const LONG = 180;   // above this many seconds layers stream from disk instead of being held in memory

export class Sound {
  constructor(video, onChange) {
    this.v = video; this.onChange = onChange; this.ctx = null; this.turn = 0; this.reset();
    video.addEventListener('play', () => this.sync(true));
    video.addEventListener('playing', () => this.sync(true));
    video.addEventListener('pause', () => this.stop());
    video.addEventListener('waiting', () => this.stop());
    video.addEventListener('ended', () => this.stop());
    setInterval(() => this.sync(false), 400);
  }
  reset() { this.stop(); this.turn++; for (const l of Object.values(this.layers || {})) if (l.a) { l.a.pause(); l.a.removeAttribute('src'); } this.layers = {}; this.mix = {}; this.fileSound = true; }
  setFile(has) { this.fileSound = has; this.apply(); }
  has(id) { return !!this.layers[id]; }
  wake() { if (!this.ctx) this.ctx = new AudioContext(); if (this.ctx.state === 'suspended') this.ctx.resume(); }

  async load(files, dur, peaks) {
    const turn = this.turn, out = {};
    if (!this.ctx) this.ctx = new AudioContext();
    await Promise.all(Object.entries(files).map(async ([id, url]) => {
      const g = this.ctx.createGain(); g.connect(this.ctx.destination);
      if (dur > LONG) { const a = new Audio(url); a.preload = 'auto'; this.ctx.createMediaElementSource(a).connect(g); out[id] = { a, g }; return; }
      const buf = await this.ctx.decodeAudioData(await (await fetch(url)).arrayBuffer());
      out[id] = { buf, g };
      if (!peaks[id]) { const d = buf.getChannelData(0), step = Math.floor(buf.sampleRate / 40), pk = []; for (let i = 0; i < d.length; i += step) { let m = 0; for (let j = i; j < i + step && j < d.length; j += 8) m = Math.max(m, Math.abs(d[j])); pk.push(Math.sqrt(m) * 255); } peaks[id] = pk; }
    }));
    if (turn !== this.turn) return;
    this.layers = out; this.apply(); this.sync(true);
  }

  set(id, change) { this.wake(); this.mix[id] = { mute: false, solo: false, db: 0, ...this.mix[id], ...change }; this.apply(); this.sync(false); this.onChange(); }
  clear() { this.mix = {}; this.apply(); this.sync(true); this.onChange(); }
  custom() { return Object.entries(this.mix).some(([id, m]) => this.has(id) && (m.mute || m.solo || m.db)); }
  using() { return Object.keys(this.layers).length > 0 && (this.custom() || !this.fileSound); }
  audible(id) { const solo = Object.values(this.mix).some((m) => m.solo), m = this.mix[id] || {}; return !m.mute && (!solo || !!m.solo); }
  apply() {
    this.v.muted = this.using() || !this.fileSound;
    for (const [id, l] of Object.entries(this.layers)) l.g.gain.setTargetAtTime(this.audible(id) ? 10 ** (((this.mix[id] || {}).db || 0) / 20) : 0, this.ctx.currentTime, 0.012);
  }

  stop() { this.clock = null; for (const l of Object.values(this.layers || {})) { if (l.src) { try { l.src.stop(); } catch { /* already stopped */ } l.src = null; } if (l.a) l.a.pause(); } }
  sync(force) {   // keep the layers on the picture's clock; restart them if they drift by more than 45 ms
    if (!this.using() || this.v.paused || this.v.seeking || this.v.readyState < 3) { this.stop(); return; }
    const t = this.v.currentTime, rate = this.v.playbackRate, ls = Object.values(this.layers);
    if (!force && this.clock && this.clock.rate === rate && Math.abs(this.clock.t + (this.ctx.currentTime - this.clock.at) * rate - t) < 0.045 && ls.every((l) => !l.a || Math.abs(l.a.currentTime - t) < 0.09)) return;
    this.stop(); this.clock = { t, at: this.ctx.currentTime, rate };
    for (const l of ls) {
      if (l.a) { l.a.currentTime = t; l.a.playbackRate = rate; l.a.play().catch(() => {}); continue; }
      if (t >= l.buf.duration) continue;
      const s = this.ctx.createBufferSource(); s.buffer = l.buf; s.playbackRate.value = rate; s.connect(l.g); s.start(0, t); l.src = s;
    }
  }
}
