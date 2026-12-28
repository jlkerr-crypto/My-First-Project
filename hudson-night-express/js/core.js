'use strict';
/* core.js: maths, saved settings, input (keys, pad, touch), and all sound (synthesised, no files) */
const { sin, cos, abs, min, max, floor, ceil, hypot, atan2, sqrt, pow, PI } = Math;
let random = Math.random; // swapped for a seeded one while drawing, so both eyes see the same sparks
const TAU = PI * 2;
const sgn = v => (v < 0 ? -1 : 1);
const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;
const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
const rnd = (a = 1, b) => (b === undefined ? random() * a : a + random() * (b - a));
const pick = a => a[floor(random() * a.length)];
const easeOut = t => 1 - pow(1 - clamp(t), 3);
const easeBack = t => { t = clamp(t) - 1; return 1 + 2.7 * t * t * t + 1.7 * t * t; };
function rng(s) { return () => { s |= 0; s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const $ = id => document.getElementById(id);

/* ---------- saved progress ---------- */
const Save = {
  key: 'hudson-night-express',
  d: { unlocked: 0, ranks: {}, tops: {}, hats: ['cap'], hat: 'cap', best: { rush: 0, surf: 0, derby: 0, boss: 0 }, seen: 0,
    set: { sfx: 8, mus: 6, shake: matchMedia('(prefers-reduced-motion:reduce)').matches ? 3 : 10, flash: !matchMedia('(prefers-reduced-motion:reduce)').matches, heat: 1, btn: 1, gfx: 2, hap: true, s3: 'off', depth: 1, swap: false } },
  load() { try { const o = JSON.parse(localStorage.getItem(this.key) || 'null'); if (o) { const s = { ...this.d.set, ...o.set }, b = { ...this.d.best, ...o.best }; Object.assign(this.d, o); this.d.set = s; this.d.best = b; } } catch (e) {} },
  save() { try { localStorage.setItem(this.key, JSON.stringify(this.d)); } catch (e) {} }
};
Save.load();
const SET = Save.d.set;

/* ---------- input ---------- */
const In = {
  held: {}, buf: {}, touch: false, ax: 0, ay: 0, pad: {},
  map: { ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', Space: 'jump', KeyK: 'dash', ShiftLeft: 'dash', KeyJ: 'atk', KeyX: 'atk', KeyL: 'ult', KeyC: 'ult', KeyP: 'pause', Escape: 'pause', Enter: 'ok' },
  press(a) { if (!this.held[a]) { this.held[a] = 1; this.buf[a] = performance.now(); } },
  release(a) { this.held[a] = 0; },
  hit(a, ms = 140) { const t = this.buf[a]; if (t && performance.now() - t < ms) { this.buf[a] = 0; return true; } return false; },
  x() { return clamp((this.held.right ? 1 : 0) - (this.held.left ? 1 : 0) + this.ax, -1, 1); },
  y() { return clamp((this.held.down ? 1 : 0) - (this.held.up ? 1 : 0) + this.ay, -1, 1); },
  clear() { this.held = {}; this.buf = {}; this.ax = this.ay = 0; },
  poll() {
    let g = null; try { g = [...navigator.getGamepads()].find(Boolean); } catch (e) {}
    if (!g) return;
    const b = i => g.buttons[i] && g.buttons[i].pressed;
    const now = { jump: b(0), atk: b(2), dash: b(1) || b(7) || b(5), ult: b(3), pause: b(9), up: b(12), down: b(13), left: b(14), right: b(15) };
    for (const k in now) { if (now[k] && !this.pad[k]) this.press(k); else if (!now[k] && this.pad[k]) this.release(k); }
    this.pad = now;
    const x = g.axes[0] || 0, y = g.axes[1] || 0;
    if (abs(x) > .25 || abs(y) > .25) { this.ax = abs(x) > .25 ? x : 0; this.ay = abs(y) > .35 ? y : 0; this.padAx = 1; } else if (this.padAx) { this.ax = this.ay = 0; this.padAx = 0; }
  }
};
addEventListener('keydown', e => {
  const a = In.map[e.code]; if (!a) return;
  if (/INPUT|SELECT/.test(e.target.tagName) && a !== 'pause') return;
  if (Game.playing) { e.preventDefault(); if (!e.repeat) In.press(a); }
  else if (a === 'pause' && !e.repeat) UI.back(); else if (/^Arrow/.test(e.code) && e.target.type !== 'range') { e.preventDefault(); UI.nav((a === 'right') - (a === 'left'), (a === 'down') - (a === 'up')); }
});
addEventListener('keyup', e => { const a = In.map[e.code]; if (a) In.release(a); });
addEventListener('blur', () => { In.clear(); if (Game.playing) UI.pause(); });
function initTouch() {
  const st = $('stick'), nub = $('nub'), R = 52; let id = null, ox = 0, oy = 0;
  const move = e => {
    if (e.pointerId !== id) return;
    let dx = e.clientX - ox, dy = e.clientY - oy; const d = hypot(dx, dy);
    if (d > R) { ox += dx * (1 - R / d); oy += dy * (1 - R / d); dx *= R / d; dy *= R / d; }
    In.ax = abs(dx) > 9 ? clamp(dx / 30, -1, 1) : 0; In.ay = abs(dy) > 20 ? clamp(dy / 42, -1, 1) : 0;
    const r = st.getBoundingClientRect();
    nub.style.transform = `translate(${ox - r.left + dx}px,${oy - r.top + dy}px)`; $('ring').style.transform = `translate(${ox - r.left}px,${oy - r.top}px)`;
  };
  st.addEventListener('pointerdown', e => { e.preventDefault(); id = e.pointerId; ox = e.clientX; oy = e.clientY; try { st.setPointerCapture(id); } catch (x) {} st.classList.add('on'); move(e); });
  st.addEventListener('pointermove', move);
  const up = e => { if (e.pointerId === id) { id = null; In.ax = In.ay = 0; st.classList.remove('on'); } };
  st.addEventListener('pointerup', up); st.addEventListener('pointercancel', up);
  for (const b of document.querySelectorAll('[data-act]')) {
    const a = b.dataset.act;
    b.addEventListener('pointerdown', e => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch (x) {} b.classList.add('on'); In.press(a); Snd.init(); });
    const off = () => { b.classList.remove('on'); In.release(a); };
    b.addEventListener('pointerup', off); b.addEventListener('pointercancel', off);
  }
  addEventListener('contextmenu', e => { if (Game.playing) e.preventDefault(); });
  addEventListener('touchmove', e => { if (Game.playing) e.preventDefault(); }, { passive: false });
}
const buzz = p => { if (SET.hap && In.touch && navigator.vibrate) try { navigator.vibrate(p); } catch (e) {} };

/* ---------- sound ---------- */
const mtof = m => 440 * pow(2, (m - 69) / 12);
const Snd = {
  c: null,
  init() {
    if (this.c) { if (this.c.state !== 'running') this.c.resume().catch(() => {}); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    const c = this.c = new AC({ latencyHint: 'interactive' });
    const comp = c.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 5; comp.attack.value = .002; comp.release.value = .14; comp.connect(c.destination);
    this.sfx = c.createGain(); this.sfx.connect(comp);
    this.mus = c.createGain(); this.musF = c.createBiquadFilter(); this.musF.type = 'lowpass'; this.musF.frequency.value = 18000; this.mus.connect(this.musF); this.musF.connect(comp);
    const n = this.nb = c.createBuffer(1, c.sampleRate, c.sampleRate), d = n.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = random() * 2 - 1;
    const ir = c.createBuffer(2, c.sampleRate * 1.3, c.sampleRate); for (let k = 0; k < 2; k++) { const q = ir.getChannelData(k); for (let i = 0; i < q.length; i++) q[i] = (random() * 2 - 1) * pow(1 - i / q.length, 3.2); }
    this.rev = c.createConvolver(); this.rev.buffer = ir; const rg = c.createGain(); rg.gain.value = .33; this.rev.connect(rg); rg.connect(comp);
    this.vol(); c.resume().catch(() => {});
  },
  vol() { if (!this.c) return; this.sfx.gain.value = pow(SET.sfx / 10, 1.5) * .85; this.mus.gain.value = pow(SET.mus / 10, 1.5) * .5; },
  tone(f, o = {}) {
    const c = this.c; if (!c || c.state !== 'running') return;
    const t = o.at || c.currentTime, d = o.d || .1, os = c.createOscillator(), g = c.createGain();
    os.type = o.type || 'sine'; os.frequency.setValueAtTime(f, t); if (o.to) os.frequency.exponentialRampToValueAtTime(max(20, o.to), t + (o.td || d));
    const v = o.v === undefined ? .3 : o.v; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + (o.a || .003)); g.gain.exponentialRampToValueAtTime(.0008, t + d);
    let last = os; if (o.lp) { const l = c.createBiquadFilter(); l.type = 'lowpass'; l.frequency.setValueAtTime(o.lp, t); if (o.lpTo) l.frequency.exponentialRampToValueAtTime(o.lpTo, t + d); l.Q.value = o.q || 1; os.connect(l); last = l; }
    if (o.vib) { const lf = c.createOscillator(), lg = c.createGain(); lf.frequency.value = o.vr || 5.5; lg.gain.value = f * o.vib; lf.connect(lg); lg.connect(os.frequency); lf.start(t); lf.stop(t + d); }
    last.connect(g); g.connect(o.out || this.sfx); if (o.rev) { const r = c.createGain(); r.gain.value = o.rev; g.connect(r); r.connect(this.rev); }
    os.start(t); os.stop(t + d + .03);
  },
  noise(o = {}) {
    const c = this.c; if (!c || c.state !== 'running') return;
    const t = o.at || c.currentTime, d = o.d || .1, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = this.nb; s.loop = true; f.type = o.type || 'bandpass'; f.Q.value = o.q || .8; f.frequency.setValueAtTime(o.f || 1500, t); if (o.to) f.frequency.exponentialRampToValueAtTime(o.to, t + d);
    const v = o.v === undefined ? .3 : o.v; g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + (o.a || .002)); g.gain.exponentialRampToValueAtTime(.0008, t + d);
    s.connect(f); f.connect(g); g.connect(o.out || this.sfx); if (o.rev) { const r = c.createGain(); r.gain.value = o.rev; g.connect(r); r.connect(this.rev); }
    s.start(t, random() * .8); s.stop(t + d + .03);
  },
  play(n, a = 0, b = 0) {
    if (!this.c) return; const T = (f, o) => this.tone(f, o), N = o => this.noise(o), t = this.c.currentTime;
    switch (n) {
      case 'hit': { const p = 1 + a * .5, up = pow(1.045, min(b, 24)); T(190 * p, { to: 42, d: .13 + a * .1, v: .85 }); N({ f: 2600, to: 500, d: .055 + a * .05, v: .75, q: .5 }); N({ f: 5200, d: .02, v: .5, type: 'highpass' }); T(330 * up, { to: 210 * up, d: .07, type: 'square', v: .13, lp: 2600 }); if (a > .6) { T(70, { to: 28, d: .36, v: .95 }); N({ f: 320, d: .28, v: .6, type: 'lowpass', rev: .5 }); } break; }
      case 'swing': N({ f: 700 + a * 260, to: 2600, d: .11, v: .2, q: 1.6 }); break;
      case 'big': N({ f: 380, to: 2100, d: .2, v: .34, q: 1.2 }); break;
      case 'jump': T(250, { to: 560, d: .13, type: 'triangle', v: .22 }); N({ f: 900, to: 2200, d: .07, v: .08 }); break;
      case 'jump2': T(390, { to: 860, d: .14, type: 'triangle', v: .22 }); N({ f: 1600, to: 4000, d: .1, v: .1 }); break;
      case 'land': T(110, { to: 50, d: .07, v: .3 }); N({ f: 420, d: .06, v: .18, type: 'lowpass' }); break;
      case 'dash': N({ f: 500, to: 4200, d: .19, v: .36, q: 1 }); T(180, { to: 90, d: .12, type: 'sawtooth', v: .07, lp: 900 }); break;
      case 'coin': { const s = pow(1.06, min(a, 14)); T(988 * s, { d: .07, type: 'square', v: .07 }); T(1319 * s, { d: .22, type: 'square', v: .07, at: t + .06, rev: .3 }); break; }
      case 'parry': T(1870, { d: .5, v: .22, rev: .7 }); T(2810, { d: .34, v: .13, rev: .6 }); T(240, { to: 60, d: .16, v: .7 }); N({ f: 6500, d: .05, v: .5, type: 'highpass' }); break;
      case 'clang': T(620, { d: .24, type: 'square', v: .1, lp: 3800, rev: .5 }); T(937, { d: .2, type: 'square', v: .08, rev: .5 }); N({ f: 3800, d: .05, v: .35 }); break;
      case 'bat': N({ f: 1700, d: .05, v: 1, q: 2 }); T(520, { to: 130, d: .09, v: .8 }); T(1150, { d: .05, type: 'triangle', v: .4 }); N({ f: 900, d: .3, v: .14, rev: 1 }); break;
      case 'hurt': T(420, { to: 85, d: .3, type: 'sawtooth', v: .28, lp: 1500 }); N({ f: 700, d: .16, v: .5, type: 'lowpass' }); T(90, { to: 35, d: .28, v: .8 }); break;
      case 'splat': N({ f: 1100, to: 180, d: .17, v: .55, type: 'lowpass' }); T(260, { to: 60, d: .15, v: .35 }); break;
      case 'boom': T(120, { to: 24, d: .62, v: 1 }); N({ f: 900, to: 70, d: .55, v: .85, type: 'lowpass', rev: .6 }); N({ f: 3200, d: .08, v: .4 }); break;
      case 'tell': T(1240, { d: .06, type: 'square', v: .05 }); T(1650, { d: .12, type: 'square', v: .05, at: t + .06 }); break;
      case 'ding': T(2093, { d: 1, v: .26, rev: .8 }); T(4186, { d: .5, v: .08, rev: .5 }); break;
      case 'honk': for (const d of [0, .13]) { T(330, { to: 290, d: .11, type: 'sawtooth', v: .2, lp: 1700, q: 5, at: t + d }); T(415, { to: 365, d: .11, type: 'square', v: .07, lp: 1900, at: t + d }); } break;
      case 'coo': T(420, { to: 340, d: .22, v: .16, vib: .06, vr: 28 }); break;
      case 'squeak': T(1500, { to: 2300, d: .08, type: 'triangle', v: .13 }); T(2100, { to: 1300, d: .1, type: 'triangle', v: .11, at: t + .08 }); break;
      case 'roar': T(130 - a * 40, { to: 48, d: .95, type: 'sawtooth', v: .5, lp: 700, vib: .08, vr: 26, rev: .6 }); N({ f: 420, d: .85, v: .5, type: 'lowpass', rev: .6 }); break;
      case 'ghost': T(520, { to: 780, d: .6, v: .1, vib: .03, rev: .9 }); break;
      case 'buzz': T(96, { d: a || .4, type: 'sawtooth', v: .16, lp: 1300 }); T(97.5, { d: a || .4, type: 'square', v: .06, lp: 2000 }); break;
      case 'laser': T(1500, { to: 190, d: .42, type: 'sawtooth', v: .22, lp: 4000, lpTo: 500 }); N({ f: 4200, to: 800, d: .4, v: .22 }); break;
      case 'splash': N({ f: 2600, to: 420, d: .42, v: .5, q: .5 }); N({ f: 600, d: .22, v: .3, type: 'lowpass' }); break;
      case 'ready': [72, 76, 79, 84].forEach((m, i) => T(mtof(m), { d: .22, type: 'square', v: .07, at: t + i * .06, rev: .4 })); break;
      case 'heat': T(200, { to: 900, d: .35, type: 'sawtooth', v: .13, lp: 2600 }); N({ f: 600, to: 3600, d: .5, v: .3 }); break;
      case 'train': for (const f of [311, 370, 466, 554]) T(f, { d: 1.5, type: 'sawtooth', v: .11, lp: 1700, a: .04, rev: .5 }); N({ f: 160, d: 2, v: .9, type: 'lowpass', a: .3 }); for (let i = 0; i < 9; i++) N({ f: 900, d: .04, v: .4, at: t + .35 + i * .13 + (i % 2) * .04 }); break;
      case 'whistle': for (const f of [698, 880, 1047]) T(f, { d: .55, type: 'triangle', v: .09, a: .03, rev: .8 }); break;
      case 'win': [60, 64, 67, 72, 76, 79, 84].forEach((m, i) => { T(mtof(m), { d: .5, type: 'triangle', v: .2, at: t + i * .09, rev: .5 }); T(mtof(m + 12), { d: .3, type: 'square', v: .04, at: t + i * .09 }); }); break;
      case 'lose': [62, 58, 55, 50].forEach((m, i) => T(mtof(m), { d: .5, type: 'sawtooth', v: .16, lp: 900, at: t + i * .24, vib: .02, rev: .4 })); break;
      case 'ui': T(660, { to: 880, d: .06, type: 'square', v: .06 }); N({ f: 3000, d: .02, v: .15 }); break;
      case 'ui2': T(520, { d: .05, type: 'square', v: .06 }); T(780, { d: .14, type: 'square', v: .07, at: t + .05, rev: .3 }); break;
      case 'stamp': T(130, { to: 45, d: .16, v: .9 }); N({ f: 1200, d: .07, v: .6 }); break;
      case 'crowd': N({ f: 900, d: 1.7, v: .26 * (a || 1), q: .6, a: .25, rev: .6 }); N({ f: 1900, d: 1.3, v: .1 * (a || 1), q: .8, a: .3 }); break;
      case 'slow': T(300, { to: 70, d: .5, type: 'triangle', v: .3, rev: .5 }); break;
      case 'eat': for (let i = 0; i < 3; i++) N({ f: 1400 + i * 200, d: .05, v: .4, at: t + i * .08 }); T(523, { d: .1, type: 'triangle', v: .2, at: t + .2 }); T(784, { d: .22, type: 'triangle', v: .2, at: t + .28, rev: .3 }); break;
      case 'thunder': N({ f: 220, to: 60, d: 1.8, v: .8, type: 'lowpass', rev: .8 }); break;
    }
  }
};

/* ---------- music: a tiny band that plays harder as the pizza gets hotter ---------- */
const CH = { m7: [0, 3, 7, 10], '7': [0, 4, 7, 10], M7: [0, 4, 7, 11], m: [0, 3, 7, 12], M: [0, 4, 7, 12], d: [0, 3, 6, 9], s: [0, 5, 7, 12] };
const SONGS = {
  title: { bpm: 104, sw: .16, root: 38, prog: [[0, 'm7'], [5, '7'], [10, 'M7'], [3, 'M7'], [8, 'M7'], [2, 'd'], [7, '7'], [0, 'm7']], k: 'x...x...x...x...', s: '....x.......x...', h: '..x...x...x...x.', b: 'walk', lead: 'triangle', keys: 'triangle', scale: [0, 2, 3, 5, 7, 8, 10], seed: 5 },
  grand: { bpm: 142, sw: .2, root: 36, prog: [[0, 'm7'], [0, 'm7'], [5, 'm7'], [0, 'm7'], [8, '7'], [7, '7'], [0, 'm7'], [7, '7']], k: 'x...x...x...x...', s: '....x.......x..x', h: 'x...x.x.x...x.x.', b: 'walk', lead: 'sawtooth', keys: 'square', scale: [0, 3, 5, 6, 7, 10], seed: 11 },
  harlem: { bpm: 118, sw: .06, root: 33, prog: [[0, 'm7'], [5, '7'], [0, 'm7'], [5, '7'], [8, 'M7'], [7, 'm7'], [5, 'm7'], [7, '7']], k: 'x...x...x...x...', s: '....x.......x...', h: '..x...x...x...xx', b: 'funk', lead: 'square', keys: 'sawtooth', scale: [0, 2, 3, 5, 7, 9, 10], seed: 23 },
  bronx: { bpm: 132, sw: 0, root: 36, prog: [[0, 'M'], [5, 'M'], [0, 'M'], [7, '7'], [9, 'm'], [5, 'M'], [7, '7'], [0, 'M']], k: 'x...x...x...x.x.', s: '....x..x....x...', h: 'x.x.x.x.x.x.x.x.', b: 'march', lead: 'square', keys: 'square', scale: [0, 2, 4, 5, 7, 9, 11], seed: 8 },
  river: { bpm: 164, sw: 0, root: 40, prog: [[0, 'm'], [0, 'm'], [10, 'M'], [10, 'M'], [8, 'M'], [8, 'M'], [7, 'M'], [7, '7']], k: 'x.......x.x.....', s: '....x.x.....x...', h: 'x.x.x.x.x.x.x.x.', b: 'surf', lead: 'twang', keys: 'triangle', scale: [0, 1, 4, 5, 7, 8, 10], seed: 31 },
  hollow: { bpm: 108, sw: .1, root: 37, prog: [[0, 'm'], [1, 'M'], [0, 'm'], [6, 'd'], [8, 'M'], [7, '7'], [0, 'm'], [11, 'd']], k: 'x.....x...x.....', s: '....x.......x...', h: '..x...x...x...x.', b: 'creep', lead: 'theremin', keys: 'triangle', scale: [0, 2, 3, 5, 7, 8, 11], seed: 13 },
  bear: { bpm: 126, sw: .1, root: 38, prog: [[0, 'M7'], [9, 'm7'], [5, 'M7'], [7, '7'], [4, 'm7'], [9, 'm7'], [2, 'm7'], [7, '7']], k: 'x...x..xx...x...', s: '....x.......x...', h: 'xxxxxxxxxxxxxxxx', b: 'funk', lead: 'bell', keys: 'triangle', scale: [0, 2, 4, 7, 9], seed: 42 },
  pough: { bpm: 136, sw: 0, root: 33, prog: [[0, 'm'], [8, 'M'], [3, 'M'], [10, 'M'], [0, 'm'], [8, 'M'], [5, 'm'], [7, 'M']], k: 'x...x...x...x...', s: '....x.......x...', h: '..x...x...x...x.', b: 'pulse', lead: 'sawtooth', keys: 'sawtooth', scale: [0, 2, 3, 5, 7, 8, 10], seed: 77 }
};
const Mus = {
  song: null, step: 0, next: 0, lvl: 1, boss: false, mel: null,
  play(id, boss = false) {
    this.boss = boss; const s = SONGS[id]; if (this.id === id && this.on) return; this.id = id; this.song = s; this.step = 0; this.on = true; this.next = 0;
    const r = rng(s.seed), n = s.scale.length; this.mel = [];
    const mk = d => { const out = []; let p = n + floor(r() * 4); for (let i = 0; i < 32; i++) { if (r() < (i % 4 === 0 ? .72 : i % 2 === 0 ? d : d * .28)) { p += floor(r() * 5) - 2; p = clamp(p, 2, n * 2 + 2); out.push([p, r() < .25 ? 4 : r() < .5 ? 2 : 1]); } else out.push(null); } return out; };
    const A = mk(.45), B = mk(.62); this.mel = [A, B, A, mk(.35)];
    if (!this.iv) this.iv = setInterval(() => this.tick(), 45);
  },
  stop() { this.on = false; },
  duck(on) { if (Snd.c) Snd.musF.frequency.setTargetAtTime(on ? 520 : 18000, Snd.c.currentTime, .09); },
  tick() {
    const c = Snd.c; if (!c || !this.on || c.state !== 'running' || document.hidden) return;
    if (this.next < c.currentTime - .3) this.next = c.currentTime + .06;
    while (this.next < c.currentTime + .17) { this.beat(this.next); const s16 = 60 / (this.song.bpm * (this.boss ? 1.09 : 1)) / 4, sw = this.song.sw; this.next += s16 * (this.step % 2 === 0 ? 1 + sw : 1 - sw); this.step++; }
  },
  beat(t) {
    const S = this.song, i = this.step % 16, bar = floor(this.step / 16), [off, q] = S.prog[bar % S.prog.length], ch = CH[q], rt = S.root + off, o = Snd.mus, L = this.lvl + (this.boss ? 1 : 0), s16 = 15 / S.bpm;
    const T = (f, a) => Snd.tone(f, { ...a, at: t, out: o }), N = a => Snd.noise({ ...a, at: t, out: o });
    if (S.k[i] === 'x' && (L > 0 || i % 8 === 0)) { T(150, { to: 40, d: .16, v: .9 }); N({ f: 3000, d: .012, v: .25 }); }
    if (S.s[i] === 'x' && L > 0) { N({ f: 1900, d: .13, v: .42, q: .6 }); T(210, { to: 130, d: .08, v: .3, type: 'triangle' }); }
    if (S.h[i] === 'x') N({ f: 8500, d: i % 8 === 6 ? .1 : .032, v: S === SONGS.bear ? .16 : .13, type: 'highpass' });
    if (L > 2 && i % 2 === 1) N({ f: 9500, d: .02, v: .08, type: 'highpass' });
    if (this.boss && bar % 4 === 3 && i > 11) N({ f: 700 + i * 60, d: .07, v: .5 });
    /* bass */
    const bn = (m, d, v = .5) => T(mtof(m), { d, v, type: S.b === 'pulse' ? 'sawtooth' : 'triangle', lp: S.b === 'pulse' ? 700 : 900, q: 3 });
    if (S.b === 'walk' && i % 4 === 0) { const w = [0, ch[1], ch[2], ch[3] - 12 * (bar % 2)]; bn(rt + w[i / 4], s16 * 3.6, .62); }
    if (S.b === 'funk' && 'x..x..x.x.x..xx.'[i] === 'x') bn(rt + (i === 6 || i === 13 ? 12 : i === 10 ? 10 : 0), s16 * 1.3, .6);
    if (S.b === 'march' && i % 4 === 0) bn(rt + (i % 8 ? 7 : 0), s16 * 2.4, .6);
    if (S.b === 'surf' && i % 2 === 0) bn(rt + [0, 0, 7, 0, 12, 7, 0, 7][i / 2], s16 * 1.5, .55);
    if (S.b === 'creep' && (i === 0 || i === 6 || i === 10)) bn(rt + (i === 10 ? 6 : 0), s16 * 4, .6);
    if (S.b === 'pulse' && i % 2 === 0) bn(rt + (i % 8 === 6 ? 12 : 0), s16 * 1.4, .34);
    /* keys */
    const stab = S.b === 'funk' ? (i === 4 || i === 7 || i === 12) : S.b === 'march' ? i % 4 === 2 : S.b === 'surf' ? (i === 4 || i === 6 || i === 12) : S.b === 'pulse' ? i % 4 === 0 : (i === 3 || i === 10);
    if (stab && L > 0) for (const n of ch) T(mtof(rt + 24 + n), { d: s16 * (S.b === 'pulse' ? 3.6 : 1.7), type: S.keys, v: S.keys === 'triangle' ? .13 : .045, lp: 1500 + L * 500, rev: .25 });
    if (S.b === 'pulse' && L > 1) T(mtof(rt + 36 + ch[(i * 3) % 4] + (i % 8 > 3 ? 12 : 0)), { d: s16 * 1.4, type: 'square', v: .045, lp: 2600, rev: .3 });
    /* lead */
    const m = this.mel[floor(bar / 2) % 4][(bar % 2) * 16 + i];
    if (m && (L > 1 || bar % 8 > 3)) {
      const sc = S.scale, d = s16 * m[1] * 1.1, f = mtof(S.root + 24 + 12 * floor(m[0] / sc.length) + sc[m[0] % sc.length]), v = .1 + L * .012;
      if (S.lead === 'theremin') T(f, { d: d * 2.2, v: v * 1.6, vib: .018, a: .05, rev: .8 });
      else if (S.lead === 'bell') { T(f * 2, { d: .5, v: v, rev: .6 }); T(f * 5.4, { d: .12, v: v * .35 }); }
      else if (S.lead === 'twang') for (let k = 0; k < 2; k++) Snd.tone(f, { at: t + k * s16 * .5, d: .16, type: 'sawtooth', lp: 3400, lpTo: 500, v: v * 1.1, out: o, rev: .7 });
      else T(f, { d, type: S.lead, lp: 2400, v: v * (S.lead === 'triangle' ? 1.7 : .8), vib: d > .2 ? .008 : 0, rev: .35 });
    }
  }
};
