'use strict';
const VERSION = 12;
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
  d: { unlocked: 0, ranks: {}, tops: {}, hats: ['cap'], hat: 'cap', bank: 0, peels: ['wood'], peel: 'wood', tone: {}, log: {}, read: {}, daily: {}, boards: {}, name: '', mike: '', marks: {}, met: {}, quiz: 0, fins: {}, best: { rush: 0, surf: 0, derby: 0, boss: 0 }, seen: 0,
    set: { sfx: 8, mus: 7, voc: 8, shake: matchMedia('(prefers-reduced-motion:reduce)').matches ? 3 : 10, flash: !matchMedia('(prefers-reduced-motion:reduce)').matches, heat: 1, btn: 1, ctl: 'swipe', gfx: 2, hap: true, s3: 'off', depth: 1, swap: false } },
  load() { try { const o = JSON.parse(localStorage.getItem(this.key) || 'null'); if (o) { const s = { ...this.d.set, ...o.set }, b = { ...this.d.best, ...o.best }; Object.assign(this.d, o); this.d.set = s; this.d.best = b; if (this.d.ranks[6] !== undefined && this.d.unlocked < 7) this.d.unlocked = 7; } } catch (e) {} },
  save() { try { localStorage.setItem(this.key, JSON.stringify(this.d)); } catch (e) {} }
};
Save.load();
if (/[?&]pass\b/.test(location.search)) Save.d.unlocked = 20; /* a backstage pass: every stop open */
const SET = Save.d.set;

/* ---------- input ---------- */
const In = {
  held: {}, buf: {}, touch: false, ax: 0, ay: 0, pad: {},
  map: { ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', Space: 'jump', KeyK: 'dash', ShiftLeft: 'dash', KeyJ: 'atk', KeyX: 'atk', KeyL: 'ult', KeyC: 'ult', KeyP: 'pause', Escape: 'pause', Enter: 'ok' },
  press(a) { if (!this.held[a]) { this.held[a] = 1; this.buf[a] = performance.now(); } },
  release(a) { this.held[a] = 0; },
  hit(a, ms = 140) { const t = this.buf[a]; if (t && performance.now() - t < ms) { this.buf[a] = 0; return true; } return false; },
  x() { return clamp((this.held.right ? 1 : 0) - (this.held.left ? 1 : 0) + this.ax, -1, 1); },
  y() { return clamp((this.held.down ? 1 : 0) - (this.held.up ? 1 : 0) + this.ay + (this.fy && performance.now() < this.fyT ? this.fy : 0), -1, 1); },
  clear() { this.held = {}; this.buf = {}; this.ax = this.ay = 0; this.fy = 0; this.dd = 0; },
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
  else if (a === 'pause' && !e.repeat) UI.back(); else if (/^Arrow/.test(e.code) && !/INPUT/.test(e.target.tagName)) { e.preventDefault(); UI.nav((a === 'right') - (a === 'left'), (a === 'down') - (a === 'up')); }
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
  swipePad();
  addEventListener('contextmenu', e => { if (Game.playing) e.preventDefault(); });
  addEventListener('touchmove', e => { if (Game.playing) e.preventDefault(); }, { passive: false });
}
/* The right thumb, without looking. The whole right side is one pad: tap to swing (hold to keep swinging), flick up to jump,
   flick sideways to dash that way, flick down to flop, two fingers for the train, three to pause. The place never matters, only the move. */
function swipePad() {
  const pad = document.createElement('div'); pad.id = 'swipe'; pad.innerHTML = '<div class="leg"><b class="lu">Flick up<i>jump</i></b><b class="ll">Flick side<i>dash</i></b><b class="lc">Tap<i>swing</i></b><b class="lt">Two fingers<i>train</i></b></div>'; $('deck').insertBefore(pad, $('pads'));
  const T = new Map(), FL = 24; let multi = 0;
  const did = (k, x, y) => { const r = $('stage').getBoundingClientRect(); In.ges = { k, x: clamp((x - r.left) / r.width), y: clamp((y - r.top) / r.height), t: performance.now() }; const u = Save.d.ges = Save.d.ges || {}; if (!u[k]) { u[k] = 1; Save.save(); } pad.classList.toggle('known', !!(u.atk && u.jump && u.dash)); };
  const swing = p => { if (p.on || p.dead) return; p.on = 1; In.press('atk'); did('atk', p.x, p.y); }, lift = p => { clearTimeout(p.tm); if (p.on) { p.on = 0; if (![...T.values()].some(q => q !== p && q.on)) In.release('atk'); } if (p.jump) { p.jump = 0; In.release('jump'); } };
  const flick = (p, k) => { const was = p.on; lift(p); p.lock = k; const h = W && W.hero, air = h && !h.on;
    if (k === 'up') { if (was && !air) { In.fy = -1; In.fyT = performance.now() + 150; In.held.atk = 0; In.press('atk'); setTimeout(() => In.release('atk'), 60); did('upper', p.x, p.y); } else { In.held.jump = 0; In.press('jump'); p.jump = 1; did('jump', p.x, p.y); } }
    else if (k === 'down') { In.fy = 1; In.fyT = performance.now() + 150; if (air) { In.held.atk = 0; In.press('atk'); setTimeout(() => In.release('atk'), 60); did('flop', p.x, p.y); } }
    else { In.dd = k === 'left' ? -1 : 1; In.held.dash = 0; In.press('dash'); setTimeout(() => In.release('dash'), 60); did('dash', p.x, p.y); } };
  /* everything is timed by the finger, not by when the page got round to it, so a slow frame can't turn a flick into a tap */
  pad.addEventListener('pointerdown', e => { e.preventDefault(); try { pad.setPointerCapture(e.pointerId); } catch (x) {} const now = e.timeStamp, p = { x: e.clientX, y: e.clientY, t: now, lock: null, h: [[now, e.clientX, e.clientY]] }; T.set(e.pointerId, p); const n = T.size;
    if (n >= 2 && [...T.values()].every(q => now - q.t < 320 && !q.lock)) { for (const q of T.values()) { lift(q); q.dead = 1; } In.buf.atk = 0; clearTimeout(multi); if (n >= 3) { UI.pause(); did('pause', p.x, p.y); } else multi = setTimeout(() => requestAnimationFrame(() => { if (T.size > 2 || !Game.playing) return; In.held.ult = 0; In.press('ult'); setTimeout(() => In.release('ult'), 60); did(W && W.hero.ult >= 100 ? 'ult' : 'wait', p.x, p.y); }), 80); return; }
    if (W && W.mode === 'derby') swing(p); else p.tm = setTimeout(() => requestAnimationFrame(() => { if (T.get(e.pointerId) === p && !p.lock) swing(p); }), 60); });
  const at = (p, t, x, y) => {
    const l = p.h[p.h.length - 1]; if (p.lock && t - l[0] > 90) { p.lock = null; p.h = [l]; } p.x = x; p.y = y; p.h.push([t, x, y]); while (p.h.length > 2 && t - p.h[0][0] > 170) p.h.shift();
    let a = p.h[0], best = 0; for (const q of p.h) { const d = hypot(x - q[1], y - q[2]); if (d > best) { best = d; a = q; } } const dx = x - a[1], dy = y - a[2]; if (best < FL) return; const k = abs(dx) > abs(dy) * 1.15 ? (dx < 0 ? 'left' : 'right') : dy < 0 ? 'up' : 'down';
    if (k === p.lock) { p.h = [[t, x, y]]; return; } if (p.lock && best < FL * 1.9) return; flick(p, k); p.h = [[t, x, y]]; };
  pad.addEventListener('pointermove', e => { const p = T.get(e.pointerId); if (!p || p.dead) return; const L = e.getCoalescedEvents ? e.getCoalescedEvents() : []; for (const q of L.length ? L : [e]) at(p, q.timeStamp || e.timeStamp, q.clientX, q.clientY); });
  const up = e => { const p = T.get(e.pointerId); if (!p) return; if (!p.dead && !p.lock && !p.on && hypot(e.clientX - p.x, e.clientY - p.y) > 2) at(p, e.timeStamp, e.clientX, e.clientY); T.delete(e.pointerId); if (!p.dead && !p.lock && !p.on) { clearTimeout(p.tm); swing(p); setTimeout(() => { p.on = 1; lift(p); }, 50); } else lift(p); };
  pad.addEventListener('pointerup', up); pad.addEventListener('pointercancel', e => { const p = T.get(e.pointerId); if (p) { T.delete(e.pointerId); lift(p); } });
}
const buzz = p => { if (SET.hap && In.touch && navigator.vibrate) try { navigator.vibrate(p); } catch (e) {} };

/* ---------- sound ---------- */
const mtof = m => 440 * pow(2, (m - 69) / 12);
const Snd = {
  c: null,
  /* phones only let sound start from a finished tap, so every tap, click and key comes through here.
     On an iPhone the Ring/Silent switch also mutes a page unless it asks to play the way a music app does. */
  wake() { this.init(); this.media(); const c = this.c; if (!c) return; try { const s = c.createBufferSource(); s.buffer = c.createBuffer(1, 1, c.sampleRate); s.connect(c.destination); s.start(); } catch (e) {} this.watch(); },
  ios: /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1),
  media() {
    if (!this.ios) return; let a = this.el;
    if (!a) { const n = 8000, b = new Uint8Array(44 + n), v = new DataView(b.buffer), w = (o, s) => { for (let i = 0; i < s.length; i++) b[o + i] = s.charCodeAt(i); }; w(0, 'RIFF'); v.setUint32(4, 36 + n, true); w(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 8000, true); v.setUint32(28, 8000, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); w(36, 'data'); v.setUint32(40, n, true); b.fill(128, 44);
      a = this.el = document.createElement('audio'); a.loop = true; a.setAttribute('playsinline', ''); a.setAttribute('x-webkit-airplay', 'deny'); a.disableRemotePlayback = true; a.src = URL.createObjectURL(new Blob([b], { type: 'audio/wav' })); }
    if (a.paused && !document.hidden) { const p = a.play(); if (p) p.catch(() => {}); }
  },
  /* "running" with a clock that never moves means a dead audio device: throw it away and build a new one on the next tap */
  watch() { if (this.wt) return; const c = this.c, t = c.currentTime; this.wt = setTimeout(() => { this.wt = 0; if (this.c === c && !document.hidden) this.stuck = c.state !== 'running' || c.currentTime - t < .05; }, 900); },
  drop() { const c = this.c; this.stuck = false; this.c = null; this.talking = null; Mus.cur = null; Mus.id = null; try { c.close().catch(() => {}); } catch (e) {} },
  init() {
    if (this.c && this.stuck) this.drop();
    if (this.c) { if (this.c.state !== 'running') this.c.resume().catch(() => {}); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}
    const c = this.c = new AC({ latencyHint: 'interactive' });
    const comp = c.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 5; comp.attack.value = .002; comp.release.value = .14; comp.connect(c.destination);
    this.sfx = c.createGain(); this.sfx.connect(comp);
    this.mus = c.createGain(); this.musD = c.createGain(); this.vox = c.createGain(); this.vox.connect(comp); this.musF = c.createBiquadFilter(); this.musF.type = 'lowpass'; this.musF.frequency.value = 18000; this.mus.connect(this.musF); this.musF.connect(this.musD); this.musD.connect(comp);
    const n = this.nb = c.createBuffer(1, c.sampleRate, c.sampleRate), d = n.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = random() * 2 - 1;
    const ir = c.createBuffer(2, c.sampleRate * 1.3, c.sampleRate); for (let k = 0; k < 2; k++) { const q = ir.getChannelData(k); for (let i = 0; i < q.length; i++) q[i] = (random() * 2 - 1) * pow(1 - i / q.length, 3.2); }
    this.rev = c.createConvolver(); this.rev.buffer = ir; const rg = c.createGain(); rg.gain.value = .33; this.rev.connect(rg); rg.connect(comp);
    this.vol(); c.resume().catch(() => {}); if (!this.clips) this.load(); if (Mus.want) { const w = Mus.want; Mus.id = null; Mus.play(w[0], w[1]); }
  },
  vol() { if (!this.c) return; this.sfx.gain.value = pow(SET.sfx / 10, 1.5) * .85; this.mus.gain.value = pow(SET.mus / 10, 1.5) * .8; this.vox.gain.value = pow(SET.voc / 10, 1.3) * 1.9; },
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
  /* ---- recordings: one file holds every effect; the exact start of each is found by ear, so to speak ---- */
  dec(b) { return new Promise((y, n) => this.c.decodeAudioData(b, y, n)); },
  async load() { try { const [m, b] = await Promise.all([fetch('snd/sfx.json').then(r => r.json()), fetch('snd/sfx.mp3').then(r => r.arrayBuffer())]), buf = await this.dec(b), d = buf.getChannelData(0), sr = buf.sampleRate, C = {}; for (const k in m) C[k] = m[k].map(([t, l]) => { let i = max(0, floor((t - .05) * sr)); const e = floor((t + .13) * sr); while (i < e && abs(d[i]) < .03) i++; return [max(0, i / sr - .002), l]; }); this.buf = buf; this.clips = C; } catch (e) {} },
  smp(k, v = 1, r = 1, at = 0) { const C = this.clips && this.clips[k], c = this.c; if (!C || c.state !== 'running') return; let i = floor(random() * C.length); if (i === this['_' + k] && C.length > 1) i = (i + 1) % C.length; this['_' + k] = i; const s = c.createBufferSource(), g = c.createGain(); s.buffer = this.buf; s.playbackRate.value = r * rnd(.96, 1.04); g.gain.value = v; s.connect(g); g.connect(this.sfx); s.start(at || c.currentTime, C[i][0], C[i][1]); },
  /* ---- voices: one at a time, and the band plays softer underneath ---- */
  vc: new Map(),
  clip(id) { if (!this.vc.has(id)) { if (this.vc.size > 40) this.vc.delete(this.vc.keys().next().value); this.vc.set(id, fetch(`snd/vo/${id}.mp3`).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(b => this.dec(b)).catch(() => null)); } return this.vc.get(id); },
  async say(id, o = {}) { if (!this.c || !SET.voc) return 0; const c = this.c; if (this.talking && !o.force) return 0; const tk = this.tk = {}; const b = await this.clip(id); if (!b || this.tk !== tk || c.state !== 'running') return 0; this.hush(); const s = c.createBufferSource(); s.buffer = b; s.playbackRate.value = o.r || 1; const g = c.createGain(); g.gain.value = o.v || 1; s.connect(g); g.connect(this.vox); if (o.rev) g.connect(this.rev); s.start(); this.talking = s; this.musD.gain.setTargetAtTime(.38, c.currentTime, .06); s.onended = () => { if (this.talking === s) { this.talking = null; this.musD.gain.setTargetAtTime(1, c.currentTime, .25); } }; return b.duration; },
  hush() { if (this.talking) { const s = this.talking; this.talking = null; try { s.stop(); } catch (e) {} if (this.c) this.musD.gain.setTargetAtTime(1, this.c.currentTime, .2); } },
  RICH: {
    hit(S, a, b) { const r = 1 + min(b, 24) * .011; if (a >= .6) { S.smp('punch', 1.15, .92); S.smp('wood', .85, .9 * r); } else { S.smp('jab', .85, 1.06 * r); S.smp('plank', .55, 1.1 * r); } S.tone(170 + a * 60, { to: 40, d: .12 + a * .16, v: .55 + a * .3 }); if (b > 5) S.tone(330 * pow(1.045, min(b, 24)), { d: .05, type: 'square', v: .06, lp: 2600 }); },
    swing: S => S.smp('whoosh', .3, 1.35), big: S => S.smp('whoosh', .6, .85), jump: S => { S.smp('spring', .16, 1.6); S.smp('whoosh', .16, 1.7); }, jump2: S => { S.smp('spring', .26, 2); S.smp('whoosh', .2, 2); }, land: S => S.smp('soft', .45, 1), dash: S => { S.smp('whoosh', .75, 1.25); S.smp('zip', .22, 1.5); },
    coin(S, a) { S.smp('coin', .3, 1 + min(a, 14) * .03); S.tone(988 * pow(1.06, min(a, 14)), { d: .16, type: 'square', v: .045, rev: .3 }); }, parry(S) { S.smp('metal', .8, 1.5); S.smp('slap', .7, 1.1); S.tone(1870, { d: .45, v: .16, rev: .7 }); S.tone(220, { to: 60, d: .15, v: .5 }); }, clang(S) { S.smp('plate', .8, 1.1); S.smp('tin', .6, 1); }, bat(S) { S.smp('wood', 1.2, 1.3); S.smp('slap', .8, .9); S.noise({ f: 900, d: .3, v: .1, rev: 1 }); },
    hurt(S) { S.smp('punch', 1.2, .8); S.smp('squish', .8, .8); S.tone(420, { to: 85, d: .26, type: 'sawtooth', v: .14, lp: 1400 }); }, splat(S) { S.smp('squish', .7, 1.1); S.smp('pop', .5, .9); }, boom(S) { S.smp('boom', 1.1, .9); S.smp('slam', .9, .8); S.tone(110, { to: 24, d: .6, v: .7 }); }, ding(S) { S.smp('ding', .9, 1); }, honk(S) { S.smp('duck', 1, .72); S.smp('duck', .8, .8, S.c.currentTime + .17); }, coo(S) { S.smp('wing', .4, 1); S.smp('bird', .3, .8); }, roar(S, a) { S.smp('roar', 1, 1 - a * .25); },
    laser(S) { S.smp('electric', .8, .9); S.tone(1500, { to: 190, d: .4, type: 'sawtooth', v: .12, lp: 4000, lpTo: 500 }); }, splash: S => S.smp('splash', .9, 1), heat(S) { S.smp('match', .8, 1); S.smp('sizzle', .55, 1); S.tone(200, { to: 900, d: .35, type: 'sawtooth', v: .08, lp: 2600 }); }, whistle: S => S.smp('whistle', .9, 1), train(S) { S.smp('whistle', 1, .85); S.noise({ f: 160, d: 2, v: .7, type: 'lowpass', a: .3 }); for (let i = 0; i < 9; i++) S.smp('plate', .3, .6, S.c.currentTime + .35 + i * .13 + (i % 2) * .04); },
    win(S) { S.smp('clap', .9, 1); return true; }, ui: S => S.smp('click', .5, 1), ui2: S => { S.smp('ok', .6, 1); }, stamp: S => S.smp('stamp', 1, .9), crowd(S, a) { S.smp('crowd', .9 * (a || 1), 1); S.smp('clap', .6, 1); }, eat(S) { S.smp('eat', .9, 1); S.tone(784, { d: .2, type: 'triangle', v: .15, at: S.c.currentTime + .25, rev: .3 }); }, thunder: S => S.smp('thunder', 1, 1), ping(S) { S.tone(1175, { d: .09, v: .14 }); S.tone(1568, { d: .16, v: .12, at: S.c.currentTime + .09, rev: .2 }); }, photo: S => S.smp('camera', .8, 1), cash: S => S.smp('cash', .9, 1), smash: S => S.smp('glass', .7, 1), type: S => S.smp('type', .4, 1)
  },
  play(n, a = 0, b = 0) {
    if (!this.c || this.c.state !== 'running') return; const R = this.RICH[n]; if (R && this.clips) { if (R(this, a, b) !== true) return; } else if (n === 'ping') this.RICH.ping(this); const T = (f, o) => this.tone(f, o), N = o => this.noise(o), t = this.c.currentTime;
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
