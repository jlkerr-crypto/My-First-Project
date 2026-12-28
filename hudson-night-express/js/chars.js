'use strict';
/* chars.js: the whole cast. All face right, feet at (0,0), up is negative. */
const HOT = ['#fff6d8', '#ffe07a', '#ffb52e', '#ff7a1f'];

/* ---------- hats: one from every boss ---------- */
const HATS = {
  cap: { n: 'Night courier cap', d: 'Standard issue. Slightly too heroic.', f() { P.shape('#24408f', g => { g.moveTo(-24, -90); g.quadraticCurveTo(-33, -108, -17, -114); g.quadraticCurveTo(2, -122, 25, -113); g.quadraticCurveTo(31, -104, 25, -90); g.closePath(); }); P.shape('#3460c8', g => { g.moveTo(-20, -109); g.quadraticCurveTo(2, -119, 23, -110); g.quadraticCurveTo(4, -112, -20, -109); }, 0); P.box(-24.5, -95, 50, 8, 2.5, '#16205a'); P.line([-22, -93.4, 23, -93.4], 1.7, '#ffc63a'); P.shape('#0f1540', g => { g.moveTo(2, -89); g.quadraticCurveTo(28, -91, 41, -81); g.quadraticCurveTo(24, -81.4, 4, -84.4); g.closePath(); }); P.line([10, -87.6, 24, -86.6, 34, -83.4], 1.6, '#5a78d8'); P.shape('#fff1d6', g => { g.moveTo(8, -105); g.quadraticCurveTo(-4, -113, -9, -108); g.quadraticCurveTo(-5, -102, 8, -100); g.quadraticCurveTo(20, -102, 24, -108); g.quadraticCurveTo(19, -113, 8, -105); }, 1.9); P.poly([1.6, -109, 14.4, -109, 8, -95.6], '#ffc63a', 2.1); P.ell(8, -105.4, 1.7, 1.7, '#e5383b', 0, 0); } },
  crown: { n: 'Crown of Track 29', d: 'Won from Ratsputin. Smells of tunnel.', f() { P.poly([-24, -88, -28, -116, -14, -103, 0, -122, 13, -103, 27, -117, 24, -88], '#ffc63a'); P.ell(0, -97, 4.5, 4.5, '#e5383b', 0, 2); P.ell(-15, -95, 3, 3, '#1fb5a8', 0, 2); P.ell(15, -95, 3, 3, '#1fb5a8', 0, 2); } },
  fedora: { n: 'The Coofather’s fedora', d: 'An offer you cannot hat-fuse.', f() { P.shape('#4a3b5c', g => { g.moveTo(-20, -92); g.quadraticCurveTo(-22, -119, -4, -114); g.quadraticCurveTo(18, -122, 21, -92); g.closePath(); }); P.box(-20, -99, 41, 8, 2, '#e5383b'); P.ell(0, -90, 37, 6.5, '#5b4a70', -.04); } },
  ball: { n: 'Rally cap', d: 'Inside out, as tradition demands.', f() { P.shape('#f7efe0', g => { g.moveTo(-24, -87); g.quadraticCurveTo(-24, -115, 0, -115); g.quadraticCurveTo(25, -115, 24, -87); g.closePath(); }); P.line([-12, -112, -9, -90], 2, '#e5383b'); P.line([10, -112, 8, -90], 2, '#e5383b'); P.shape('#e5383b', g => { g.moveTo(2, -89); g.quadraticCurveTo(34, -97, 40, -84); g.quadraticCurveTo(22, -82, 2, -85); g.closePath(); }); } },
  fin: { n: 'Sturgeon snorkel', d: 'For slices eaten underwater.', f() { P.limb(-20, -84, -34, -104, -22, -128, 6, '#ff8a1f'); P.shape('#1fb5a8', g => { g.moveTo(-24, -88); g.quadraticCurveTo(-22, -112, 0, -112); g.quadraticCurveTo(24, -112, 24, -88); g.closePath(); }); P.poly([-8, -110, -18, -134, 10, -112], '#178f86'); } },
  pumpkin: { n: 'Spare head', d: 'He has others.', f() { P.ell(-12, -101, 15, 15, '#f08020'); P.ell(12, -101, 15, 15, '#f08020'); P.ell(0, -102, 14, 17, '#ff9a35'); P.limb(0, -117, 2, -125, 9, -126, 5, '#4d8a3c'); } },
  ranger: { n: 'Ranger’s brim', d: 'Only you can prevent soggy crust.', f() { P.shape('#a8743c', g => { g.moveTo(-17, -90); g.quadraticCurveTo(-16, -122, 0, -114); g.quadraticCurveTo(17, -122, 18, -90); g.closePath(); }); P.ell(0, -90, 36, 6, '#c08a4c'); P.box(-17, -98, 35, 6, 2, '#5a3a20'); } },
  toque: { n: 'Extra crispy toque', d: 'You delivered the birthday pizza. Chef.', f() { P.ell(-14, -112, 14, 13, '#fff6e6'); P.ell(14, -112, 14, 13, '#fff6e6'); P.ell(0, -118, 16, 15, '#ffffff'); P.box(-20, -104, 41, 17, 3, '#fff6e6'); P.line([-9, -100, -9, -91], 1.6, '#d8c9c2'); P.line([5, -100, 5, -91], 1.6, '#d8c9c2'); } }
};

/* ---------- the night courier ---------- */
/* one step of a walk. While a foot is down it travels back at exactly the speed the body goes forward, so on screen it stays planted;
   then it lifts and swings through. p is the phase, s half the stride, d the part of the cycle spent on the ground. */
const gait = (p, s, lift, d) => { const u = ((p / TAU) % 1 + 1) % 1; if (u < d) return [s - 2 * s * u / d, 0]; const v = (u - d) / (1 - d), e = v * v * (3 - 2 * v); return [-s + 2 * s * e, -sin(v * PI) * lift]; };
const RUN = { s: 25, d: .4 }, WALK = { s: 11, d: .55 }, rate = g => TAU * g.d / (2 * g.s);
const act0 = h => h.sw || h.slam || h.anim === 'dash' || h.anim === 'air' || h.anim === 'surf';
/* joints: where the elbow or knee goes when the hand or foot is told where to be. s picks which way it bends */
const joint = (x1, y1, x2, y2, a, b, s) => { const dx = x2 - x1, dy = y2 - y1, d = hypot(dx, dy) || 1; if (d >= a + b - .2) return [x1 + dx * a / (a + b), y1 + dy * a / (a + b)]; const q = clamp((a * a - b * b + d * d) / (2 * d), -a, a), k = Math.sqrt(max(0, a * a - q * q)) * s; return [x1 + dx / d * q - dy / d * k, y1 + dy / d * q + dx / d * k]; };
const bone = (a, w, col, ink = 2.9) => { P.line(a, w + ink * 2); P.line(a, w, col); };
const COAT = { hi: '#4f86ff', md: '#3266e3', lo: '#2348b0', trim: '#ffc63a', pant: '#232a63', pantLo: '#1a1f4e', boot: '#5c2d20', glove: '#d9843f', gloveLo: '#8f4a20', gloveHi: '#f2aa62', skin: '#f7bf90', skinLo: '#e69a70', hair: '#4a2114', red: '#ff4438', redLo: '#c4222e' };
/* a closed fist, drawn round whatever it holds */
const fist = (x, y, r = 0, s = 1) => { const g = P.g; g.save(); g.translate(x, y); g.rotate(r); g.scale(s, s); P.shape(COAT.glove, q => { q.roundRect(-7, -6.4, 14, 12.8, 5); }, 2.7); P.line([-2.4, -4.6, -2.4, 2.2], 1.3, COAT.gloveLo); P.line([2, -4.8, 2, 2.2], 1.3, COAT.gloveLo); P.line([-4.4, -4.2, 4.6, -4.4], 1.6, COAT.gloveHi); P.line([-4.4, 3.6, 3.4, 3], 3.6, COAT.gloveLo); P.line([-4.4, 3.4, 3, 2.8], 2.1, COAT.gloveHi); g.restore(); };
const arm = (x, y, hx, hy, s, c1, c2) => { const e = joint(x, y, hx, hy, 13.5, 13, s), a = atan2(hy - e[1], hx - e[0]); bone([x, y, e[0], e[1], hx, hy], 9.6, c1); P.line([x + 1.4, y - 1, e[0] + 1, e[1] - 1], 3, c2); const cx = hx - cos(a) * 6.5, cy = hy - sin(a) * 6.5, nx = -sin(a) * 5, ny = cos(a) * 5; P.line([cx - nx, cy - ny, cx + nx, cy + ny], 6.4); P.line([cx - nx, cy - ny, cx + nx, cy + ny], 3.2, COAT.trim); return a; };
/* the face carries the acting: brows first, then lids, then the mouth */
function heroFace(h, t, m, her) {
  const g = P.g, look = m === 'phone' ? [.5, 1] : [.55, m === 'air' ? clamp((h.vy || 0) / 500, -1, 1) * .7 : 0];
  const eye = (x, r, far) => { const y = -79.5; if (m === 'hurt') { P.line(far ? [x + 4, y - 4, x - 3.4, y, x + 4, y + 4] : [x - 4.6, y - 4.4, x + 3.6, y, x - 4.6, y + 4.4], 3.2); return; } if (m === 'joy') { P.line([x - r, y + 2.4, x, y - 3.4, x + r, y + 2.4], 3.2); return; } if (m === 'blink') { P.line([x - r, y + 1, x, y + 2.8, x + r, y + 1], 2.8); return; }
    const w = m === 'scared' ? 1.16 : 1, top = m === 'fight' ? y - 3.6 : y - 6.4 * w, tilt = m === 'scared' ? -1 : m === 'fight' ? 2.2 : .35, bot = y + 5.6 * w, hw = r * w, inn = far ? -tilt : tilt;
    const lid = q => { q.moveTo(x - hw, top + 2.2 - inn); q.quadraticCurveTo(x, top - 1.6, x + hw, top + 2.2 + inn); q.quadraticCurveTo(x + hw + .6, bot - 1, x + hw * .2, bot); q.quadraticCurveTo(x - hw - .8, bot, x - hw, top + 2.2 - inn); q.closePath(); };
    P.shape('#ffffff', lid, .9); const ix = x + look[0] * r * .46, iy = y + .8 + look[1] * 2.4, k = m === 'scared' ? .62 : 1; g.save(); g.beginPath(); lid(g); g.clip(); P.ell(ix, iy, 3.4 * k, 4.9 * k, '#2f7be0', 0, 0); P.ell(ix + .2, iy + .3, 2 * k, 3.2 * k, INK, 0, 0); g.restore(); P.ell(ix + 1.2, iy - 1.7, 1.2, 1.35, '#fff', 0, 0); P.line([x - hw - .5, top + 2.4 - inn, x, top - .1, x + hw + .5, top + 2.4 + inn], 2.9); };
  eye(4.8, 4.9, 0); eye(16.4, 4.1, 1);
  /* brows */
  const b = { fight: [-3.2, 3.6], hurt: [-2.4, 2.6], joy: [1.6, -1.2], scared: [2.6, -2.2], phone: [.6, -.4], air: [-1.8, 1.6] }[m] || [-.9, .3], by = -89 + (m === 'joy' || m === 'scared' ? -1.6 : m === 'fight' ? 1.6 : 0); if (her) { P.line([.4, by + 1 + b[0], 6, by - .6, 10.4, by + 1 + b[1]], 2.2, COAT.hair); P.line([13.4, by + 1 + b[1], 17.6, by - .4, 21, by + 1 + b[0] * .8], 2, COAT.hair); } else { P.poly([-1.6, by + b[0] - 1.4, 11.2, by + b[1] - 2.2, 10.8, by + b[1] + 1.8, -1, by + b[0] + 1.6], COAT.hair, .5); P.poly([13.2, by + b[1] - 2.2, 21.8, by + b[0] * .8 - 1, 21.4, by + b[0] * .8 + 1.6, 13.4, by + b[1] + 1.8], COAT.hair, .5); }
  /* nose, and a plaster on the cheek from the turnstile incident */
  P.shape(COAT.skin, q => { q.moveTo(21, -75.4); q.quadraticCurveTo(26, -72.8, 25.2, -70.6); q.quadraticCurveTo(24, -69, 20, -69.8); q.closePath(); }, 1.9); P.ell(19.6, -72.6, 2.2, 3, COAT.skin, 0, 0); P.line([20.6, -70, 23, -69.8], 1.3, COAT.skinLo); if (her) { for (const [x, y] of [[-1, -71], [2.4, -69.4], [3, -72.4]]) P.ell(x, y, .9, .9, COAT.skinLo, 0, 0); if (m !== 'hurt') { P.line([-.6, -82.6, -3.4, -84.6], 2); P.line([-.8, -80.8, -3.8, -81.6], 1.8); } } else { g.save(); g.translate(-1.6, -69.6); g.rotate(-.5); P.box(-4.4, -1.9, 8.8, 3.8, 1.6, '#fff1d6', .9); g.restore(); }
  /* mouth */
  if (m === 'hurt') { P.shape('#7a1f3d', q => { q.moveTo(8, -64); q.quadraticCurveTo(13, -69.4, 18.6, -65); q.quadraticCurveTo(14, -61.4, 8, -64); }, 1.9); P.line([10.4, -65.4, 16.6, -66], 1.8, '#fff'); }
  else if (m === 'shout' || m === 'joy') { P.shape('#7a1f3d', q => { q.moveTo(6.4, -68.4); q.quadraticCurveTo(13.6, -66.4, 20.4, -68.6); q.quadraticCurveTo(19.4, -59.4, 13.2, -59.4); q.quadraticCurveTo(7.4, -60, 6.4, -68.4); }, 2); P.line([8.8, -66.4, 13.6, -65.6, 18.4, -66.6], 2.4, '#fff'); P.ell(13.4, -61.2, 3.4, 1.5, '#ff7a80', 0, 0); }
  else if (h.sw || m === 'grin') { P.shape('#fff', q => { q.moveTo(7, -67.4); q.quadraticCurveTo(14, -65.6, 20.4, -68.6); q.quadraticCurveTo(17.6, -61.4, 11.6, -62.4); q.quadraticCurveTo(8, -63.4, 7, -67.4); }, 1.9); P.line([13.6, -66, 13.4, -62.6], 1, '#c9b8b0'); }
  else if (m === 'scared') P.line([8, -64.6, 11, -66.2, 14, -64.6, 17.4, -66.4], 2.3); else { P.shape(COAT.skin, q => { q.moveTo(6.6, -65); q.quadraticCurveTo(12, -62.2, 17.2, -66); }, 1.15); P.line([17, -66.6, 17.9, -65.7], 1.3); }
}
const m0 = (h, dash, air, phone) => h.hurtT > 0 ? 'hurt' : h.joy ? 'joy' : phone ? 'phone' : h.blink && !h.sw ? 'blink' : h.sw && h.sw.heavy || h.slam ? 'fight' : h.sw || dash ? 'fight' : h.hp <= 2 ? 'scared' : air ? 'air' : h.grin ? 'grin' : 'calm';
function heroHead(h, t, m) {
  const g = P.g, C = COAT;
  /* head */
  g.save(); g.translate(2, -59); g.scale(.93, .93); g.translate(-2, 59);
  P.shape(C.hair, q => { q.moveTo(-18.6, -88); q.quadraticCurveTo(-19, -106, 2, -106); q.quadraticCurveTo(24, -106, 23, -88); q.closePath(); }); P.shape(C.hair, q => { q.moveTo(-18, -92); q.quadraticCurveTo(-25, -80, -19.4, -68); q.lineTo(-21.6, -64.4); q.quadraticCurveTo(-13, -63, -8, -67); q.lineTo(-4, -92); q.closePath(); });
  P.shape(C.skin, q => { q.moveTo(-14, -98); q.lineTo(-13, -74); q.quadraticCurveTo(-11.6, -65.4, -3.6, -61.2); q.quadraticCurveTo(5, -57, 13, -57.4); q.quadraticCurveTo(19, -58.4, 20, -65); q.quadraticCurveTo(22.6, -76, 22.4, -98); q.closePath(); });
  P.shape(C.skinLo, q => { q.moveTo(-12.4, -76); q.quadraticCurveTo(-11, -65.6, -3.6, -61.4); q.quadraticCurveTo(5, -57.4, 13, -57.8); q.quadraticCurveTo(3, -61.4, -2.6, -67.4); q.quadraticCurveTo(-6.4, -72, -7, -80); q.closePath(); }, 0);
  P.shape(C.hair, q => { q.moveTo(-18, -96); q.quadraticCurveTo(4, -106, 22.6, -99); q.lineTo(23, -92); q.quadraticCurveTo(19, -96.6, 14.6, -93.4); q.quadraticCurveTo(11.6, -96.6, 6, -92.6); q.quadraticCurveTo(3, -95, -1, -90); q.quadraticCurveTo(-5, -84, -7.4, -72); q.lineTo(-16.6, -79); q.closePath(); }, 0); P.ell(-11.4, -76, 4.4, 5.6, C.skin, -.1, 2.3); P.line([-12.6, -77.6, -10, -75.4], 1.6, C.skinLo);
  heroFace(h, t, m); if (h.sw && h.sw.heavy || h.slam) { P.shape('#7a1f3d', q => { q.moveTo(6.4, -68.4); q.quadraticCurveTo(13.6, -66.4, 20.4, -68.6); q.quadraticCurveTo(19.4, -59.4, 13.2, -59.4); q.quadraticCurveTo(7.4, -60, 6.4, -68.4); }, 2); P.line([8.8, -66.4, 13.6, -65.6, 18.4, -66.6], 2.4, '#fff'); }
  if (m === 'scared') P.shape('#8fd8ff', q => { const y = (t * 14) % 12; q.moveTo(-16, -86 + y); q.quadraticCurveTo(-21, -77 + y, -16, -76 + y); q.quadraticCurveTo(-11, -77 + y, -16, -86 + y); }, 1.6);
  g.save(); g.translate(1.4, -8.6 + (h.hatY || 0)); g.rotate((h.hatY || 0) * -.012); HATS[h.hat || 'cap'].f(); g.restore(); g.restore();
}
function drawHero(h, t) {
  const heat = h.tier || 0, run = h.anim === 'run', air = h.anim === 'air', dash = h.anim === 'dash', surf = h.anim === 'surf', ph = h.ph || 0, C = COAT;
  const br = sin(t * 3.4) * 1.1, bob = run ? -(1 + cos(2 * (ph - TAU * .45))) * 2.6 + 1.5 : h.joy ? -abs(sin(t * 9)) * 8 : surf ? 5 : (h.sw ? (h.twist < 0 ? 4 : 2) : 0), tw = h.sw ? h.twist || 0 : 0, dance = h.joy ? sin(t * 9) : 0, lean = dance * .1 + tw * .26 + (dash ? .34 : h.skid ? -.26 : run ? .17 : surf ? .1 : air ? clamp((h.vy || 0) * .00018, -.12, .16) : 0), g = P.g, phone = h.phone > 0 && !act0(h);
  if (surf) { g.save(); g.translate(0, 3); g.rotate(h.tilt || 0); P.box(-56, -7, 112, 12, 5, '#f2dfb8'); P.box(-52, -5, 104, 4, 2, '#e5383b', 0); g.restore(); }
  /* legs: hip, knee, ankle */
  let l1, l2; if (surf) { l1 = [-23, -7]; l2 = [22, -7]; } else if (run) { l1 = gait(ph, RUN.s, 19, RUN.d); l2 = gait(ph + PI, RUN.s, 19, RUN.d); } else if (air) { const u = clamp((h.vy || 0) / 700, -1, 1); l1 = [-15 - u * 3, -7 + u * 3]; l2 = [15, -20 + u * 11]; } else if (dash) { l1 = [-32, -9]; l2 = [-13, -3]; } else if (h.sw) { l1 = [-22, 0]; l2 = [21, 0]; } else if (h.skid) { l1 = [-24, 0]; l2 = [25, -4]; } else { l1 = [-14, 0]; l2 = [13, h.idleT > 6 && !phone ? -max(0, sin(t * 11)) * 5 : 0]; }
  const hip = -41 + bob, leg = (f, c, x) => {
    const lx = x + lean * 4, ax = f[0] - 1, ay = f[1] - 9, k = joint(lx, hip, ax, ay, 19, 17, -1); bone([lx, hip, k[0], k[1], ax, ay], 10.6, c); const mx = lerp(k[0], ax, .42), my = lerp(k[1], ay, .42); bone([mx, my, ax, ay], 11, C.boot);
    const a = atan2(ay - k[1], ax - k[0]), nx = -sin(a) * 5.6, ny = cos(a) * 5.6; P.line([mx - nx, my - ny, mx + nx, my + ny], 7); P.line([mx - nx, my - ny, mx + nx, my + ny], 3.6, '#a8643c');
    P.shape(C.boot, q => { q.moveTo(f[0] - 9, f[1]); q.quadraticCurveTo(f[0] - 9, f[1] - 13, f[0], f[1] - 13); q.quadraticCurveTo(f[0] + 5, f[1] - 12, f[0] + 8, f[1] - 9.5); q.quadraticCurveTo(f[0] + 18, f[1] - 9, f[0] + 17.5, f[1]); q.closePath(); }); P.line([f[0] - 7.4, f[1] - 1.4, f[0] + 16, f[1] - 1.4], 2.8, '#e8b06a'); P.line([f[0] + 2, f[1] - 9, f[0] + 8, f[1] - 7], 1.7, '#a8643c'); };
  const pa = h.pa === undefined ? -2.3 : h.pa, act = h.sw || h.slam || dash, hx = (act ? 9 : 22) + cos(pa) * (act ? 21 : 5), hy = (act ? -48 : -39) + sin(pa) * (act ? 18 : 5) + (act ? 0 : br * .5), held = () => { g.save(); g.translate(hx, hy); g.rotate(pa); (PEELART[h.peel] || PEELART.wood)(heat, h.reach || 1, t); g.restore(); };
  leg(l1, C.pantLo, -4);
  g.save(); g.translate(0, bob - 5); g.rotate(lean); if (!act) held();
  /* pizza bag, strapped on */
  g.save(); g.translate(-20, -47); g.rotate(-.1 + (run ? sin(ph * 2) * .05 : 0)); P.box(-15, -20, 24, 40, 4, '#e5383b'); P.box(-15, -20, 24, 11, 3, '#ff6a50', 0); P.box(-15, -9.4, 24, 3, 0, '#a81f2f', 0); P.ell(-4, 5, 7.4, 7.4, '#fff1d6', 0, 0); P.poly([-9, 1, 1, 1, -4, 10.6], heat > 1 ? '#ffb52e' : '#ffd23f', 0); P.ell(-4.8, 3.6, 1.4, 1.4, '#e5383b', 0, 0); P.ell(-2.6, 6, 1.2, 1.2, '#e5383b', 0, 0); g.restore();
  /* the far arm, which holds the peel */
  const sy = -54 + br * .4; if (!act) arm(11, sy + 1, hx, hy, 1, C.lo, C.md);
  g.restore(); leg(l2, C.pant, 5); g.save(); g.translate(0, bob - 5); g.rotate(lean);
  /* coat tails */
  const fl = run ? -10 + sin(ph * 2) * 3 : dash ? -15 : air ? -5 + clamp((h.vy || 0) / 700, -1, 1) * 5 : sin(t * 2.2) * 1.2, up = run || dash ? 5 : air ? clamp((h.vy || 0) / 90, 0, 8) : 0; P.shape(C.lo, q => { q.moveTo(-11, -38); q.quadraticCurveTo(-16 + fl * .5, -30, -18 + fl, -20 - up); q.quadraticCurveTo(-9 + fl * .7, -20 - up * .6, -2 + fl * .3, -23); q.lineTo(3, -36); q.closePath(); }); P.line([-16.4 + fl, -21.6 - up, -3.4 + fl * .3, -24], 2.4, C.trim);
  /* jacket: wide at the shoulders, narrow at the belt */
  P.shape(C.md, q => { q.moveTo(-12, -61); q.quadraticCurveTo(-19, -59, -18, -51); q.quadraticCurveTo(-16, -42, -12.5, -33.5); q.lineTo(12.5, -33.5); q.quadraticCurveTo(18.6, -44, 19, -52); q.quadraticCurveTo(19, -59, 12, -61); q.closePath(); });
  P.shape(C.lo, q => { q.moveTo(-12, -61); q.quadraticCurveTo(-19, -59, -18, -51); q.quadraticCurveTo(-16, -42, -12.5, -33.5); q.lineTo(-4, -33.5); q.quadraticCurveTo(-9.4, -46, -5, -61); q.closePath(); }, 0); P.shape(C.hi, q => { q.moveTo(8.6, -58); q.quadraticCurveTo(17.4, -57, 16.6, -51); q.quadraticCurveTo(15.6, -47, 13.8, -44); q.quadraticCurveTo(13.4, -52, 8.6, -58); }, 0);
  P.line([7, -58, 5.4, -35], 2.2); for (const y of [-49, -42]) { P.ell(1.4, y, 1.9, 1.9, C.trim, 0, 0); P.ell(11, y, 1.9, 1.9, C.trim, 0, 0); }
  P.box(-13.4, -37.6, 27, 6.6, 2, '#3a1c18', 2.4); P.box(1.6, -38.8, 9.4, 9, 2, C.trim, 2.2); P.box(4.6, -36, 3.6, 3.4, 1, '#3a1c18', 0);
  /* both hands on the handle when it matters */
  if (act) { arm(11, sy + 1, hx, hy, 1, C.lo, C.md); held(); const bx = hx - cos(pa) * 13, by = hy - sin(pa) * 13; arm(-9, sy, bx, by, 1, C.md, C.hi); fist(bx, by, pa); fist(hx, hy, pa); }
  /* neck and scarf */
  P.shape(C.red, q => { q.moveTo(-14.6, -63); q.quadraticCurveTo(-1, -69, 17, -63.6); q.quadraticCurveTo(20, -57.6, 13, -54.4); q.quadraticCurveTo(-1, -50.4, -13.4, -55); q.quadraticCurveTo(-18, -59, -14.6, -63); }); P.line([-11, -58, 2, -55.6, 14, -58.4], 2, C.redLo); P.line([-8, -62, 3, -59.4, 13, -62], 1.8, '#ff8a78');
  heroHead(h, t, m0(h, dash, air, phone));
  /* the near arm: hip, swing, phone or fist in the air */
  if (!act) {
    fist(hx, hy, pa); if (phone) { arm(-9, sy, 23, -50, 1, C.md, C.hi); g.save(); g.translate(26, -58); g.rotate(-.25); P.box(-6, -11, 13, 22, 3, '#1b1836', 2.4); P.box(-4, -8, 9, 16, 1, '#bff4ff', 0); g.restore(); fist(24, -50, -.3); }
    else { let x, y, s = 1, r = 0; if (h.joy) { x = -27 + dance * 3; y = -84; s = -1; r = -.4; } else if (run) { const q = -l2[0] / RUN.s; x = -9 + q * 17; y = -36 - max(0, q) * 9 - max(0, -q) * 2; r = q * -.6; } else if (air) { x = -25; y = (h.vy || 0) < 0 ? -37 : -56; } else if (surf) { x = -31; y = -55 + sin(t * 5) * 3; } else if (h.skid) { x = -28; y = -50; } else if (h.hurtT > 0) { x = -26; y = -60; s = -1; } else { x = -9.6; y = -36 + br * .3; s = 1; r = .5; } arm(-9, sy, x, y, s, C.md, C.hi); fist(x, y, r); }
  }
  P.ell(-9.4, sy + .6, 7.6, 6.8, C.md, -.2, act || !phone ? 0 : 0); P.shape(C.trim, q => { q.ellipse(-10, sy - 3.6, 7.4, 3.2, -.22, 0, TAU); }, 2);
  g.restore();
}
/* the scarf's tails: one smooth piece of cloth each, wider toward the end, with a shaded fold, a cream stripe and a cut end */
function drawScarf(s, face, t) {
  const n = s.length, at = u => { const f = clamp(u, 0, 1) * (n - 1), i = min(n - 2, floor(f)), k = f - i, a = s[max(0, i - 1)], b = s[i], c = s[i + 1], d = s[min(n - 1, i + 2)], C = q => .5 * (2 * b[q] + (c[q] - a[q]) * k + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * k * k + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * k * k * k); return [C('x'), C('y')]; };
  const tail = (len, off, col, dark, hi, stripe) => {
    const M = 18, c = []; for (let i = 0; i <= M; i++) { const u = i / M, p = at(u * len), q = at(min(1, u * len + .02)), o = at(max(0, u * len - .02)), dx = q[0] - o[0], dy = q[1] - o[1], d = hypot(dx, dy) || 1, f = (sin(t * 7 - u * 6.5 + off * 2) * 4.4 + off * 6) * u; c.push([p[0] - dy / d * f, p[1] + dx / d * f]); }
    const L = [], R = [], D = []; for (let i = 0; i <= M; i++) { const a = c[max(0, i - 1)], b = c[min(M, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], d = hypot(dx, dy) || 1, u = i / M, w = lerp(4.4, 9, Math.pow(u, .7)) * (1 + sin(t * 7 - u * 8 + off) * .12); D.push([dx / d, dy / d]); L.push([c[i][0] - dy / d * w, c[i][1] + dx / d * w]); R.push([c[i][0] + dy / d * w, c[i][1] - dx / d * w]); }
    const e = c[M], d = D[M], tip = p => [p[0] + d[0] * 9, p[1] + d[1] * 9], mix = (i, k) => [lerp(L[i][0], R[i][0], k), lerp(L[i][1], R[i][1], k)], run = (g, a) => a.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])));
    P.shape(col, g => { run(g, [...L, tip(L[M]), [e[0] + d[0] * 1.5, e[1] + d[1] * 1.5], tip(R[M]), ...R.slice().reverse()]); g.closePath(); }, 2.8);
    const low = L[9][1] > R[9][1] ? 0 : 1, band = (a, b, k0, k1) => { const A = [], B = []; for (let i = a; i <= b; i++) { A.push(mix(i, k0(i / M))); B.push(mix(i, k1(i / M))); } return [...A, ...B.reverse()]; }, K = v => (low ? 1 - v : v);
    P.shape(dark, g => { run(g, band(0, M, u => K(0), u => K(.34 + sin(u * 9 - t * 7) * .16))); g.closePath(); }, 0); P.shape(hi, g => { run(g, band(3, M - 1, u => K(.86), u => K(.74 + sin(u * 9 - t * 7) * .06))); g.closePath(); }, 0);
    if (stripe) { P.shape('#fff1d6', g => { run(g, band(M - 5, M - 3, u => 0, u => 1)); g.closePath(); }, 0); P.shape('#dcc4a8', g => { run(g, band(M - 5, M - 3, u => K(0), u => K(.34 + sin(u * 9 - t * 7) * .16))); g.closePath(); }, 0); } };
  P.g = G; P.vs = 0; tail(.7, -1, COAT.redLo, '#96182a', '#d93640', 0); tail(1, .5, COAT.red, '#d62a34', '#ff7a66', 1);
}
/* ---------- things to hit vermin with ---------- */
const PEELART = {
  wood: (heat, k, t) => peel(heat, k, t),
  cutter(heat, k, t) { P.limb(-22, 0, 0, 0, 34 * k, 0, 8, '#e5383b', 2.6); P.box(30 * k, -5, 16, 10, 3, '#c9d4e6', 2.4); const L = 66 * k; P.ell(L, 0, 23, 23, heat > 2 ? '#ff9a35' : heat > 1 ? '#ffd27a' : '#e4eef4'); P.ell(L, 0, 16, 16, heat > 1 ? '#fff3a0' : '#f8fdff', 0, 0); const a = t * 9; for (let i = 0; i < 3; i++) P.line([L + cos(a + i * 2.1) * 8, sin(a + i * 2.1) * 8, L + cos(a + i * 2.1) * 14, sin(a + i * 2.1) * 14], 2.4, '#9fb4c8'); P.ell(L, 0, 5, 5, '#ffc63a', 0, 2); },
  iron(heat, k) { P.limb(-22, 0, 0, 0, 36 * k, 0, 8, '#3c3a55', 2.6); const L = 64 * k; P.ell(L, 0, 27, 26, '#4a4868'); P.ell(L + 1, 0, 19, 18, heat > 2 ? '#ff5a2a' : heat > 1 ? '#c24a3a' : '#33314c', 0, 1.8); P.ell(L - 6, -7, 6, 4, 'rgba(255,255,255,.22)', -.6, 0); P.ell(-20, 0, 4, 4, '#170d2b', 0, 0); },
  pin(heat, k) { P.limb(-24, 0, 0, 0, 88 * k, 0, 6, '#e5383b', 2.6); P.box(20 * k, -11, 54 * k, 22, 9, heat > 2 ? '#ff9a35' : heat > 1 ? '#ffd27a' : '#e8b98a'); P.box(24 * k, -7, 46 * k, 4, 2, 'rgba(255,255,255,.35)', 0); P.text('MA', 47 * k, 3, 10, 'rgba(110,50,20,.8)'); },
  plunger(heat, k) { P.limb(-24, 0, 0, 0, 56 * k, 0, 6, '#c98a4c', 2.6); const L = 54 * k; P.shape(heat > 2 ? '#ff7a1f' : '#c9383b', q => { q.moveTo(L, -9); q.quadraticCurveTo(L + 12, -24, L + 34, -24); q.quadraticCurveTo(L + 40, 0, L + 34, 24); q.quadraticCurveTo(L + 12, 24, L, 9); q.closePath(); }); P.ell(L + 33, 0, 6, 22, '#7a1f3d', 0, 2); P.poly([L - 6, -8, L + 1, -16, L + 4, -7, L + 9, -15, L + 9, -4], '#ffc63a', 2); },
  fish(heat, k, t) { const w = sin(t * 14) * 2, L = 20 * k; P.poly([L - 34, 0, L - 52, -14, L - 46, 0, L - 52, 14], '#4c8f95'); P.shape(heat > 2 ? '#ffb07a' : '#8fd0d4', q => { q.moveTo(L - 36, 0); q.quadraticCurveTo(L + 10, -20 + w, L + 62 * k, -12); q.quadraticCurveTo(L + 88 * k, -4, L + 96 * k, 2); q.quadraticCurveTo(L + 60 * k, 17, L + 10, 14 + w); q.closePath(); }); for (let i = 0; i < 5; i++) P.poly([L + i * 14 - 5, -13, L + i * 14 + 1, -22, L + i * 14 + 7, -13], '#e9fbff', 2); P.eye(L + 70 * k, -4, 5, { x: 1 }); P.line([L + 6, -4, L + 30, -6], 2.4, '#fff'); },
  door(heat, k, t) { P.limb(-22, 0, 0, 0, 34 * k, 0, 7, '#8f7f9e', 2.6); const L = 32 * k; P.box(L, -24, 52, 48, 7, '#eadfe4'); P.box(L + 6, -18, 32, 36, 5, heat > 1 ? '#ffb52e' : '#3c2f72', 2); P.eye(L + 15, -3, 5.5, { lx: .5, mad: .3 }); P.eye(L + 29, -3, 5.5, { lx: .5, mad: -.3 }); P.box(L + 42, -10, 6, 20, 2, '#58e07c', 1.6); }
};
function peel(heat, k, t) {
  P.limb(-24, 0, 0, 0, 40 * k, 0, 5, '#b26b35', 2.6); const L = 38 * k;
  P.shape(heat > 2 ? '#ff9a35' : heat > 1 ? '#ffd27a' : '#f2c78b', q => { q.moveTo(L, -7); q.quadraticCurveTo(L + 5, -21, L + 17, -21); q.lineTo(L + 38, -19); q.quadraticCurveTo(L + 50, 0, L + 38, 19); q.lineTo(L + 17, 21); q.quadraticCurveTo(L + 5, 21, L, 7); q.closePath(); });
  P.line([L + 14, -10, L + 36, -9], 2, 'rgba(120,60,20,.5)'); P.line([L + 12, 2, L + 39, 2], 2, 'rgba(120,60,20,.5)'); P.line([L + 15, 12, L + 34, 12], 2, 'rgba(120,60,20,.5)');
  if (heat > 2) P.shape('rgba(255,240,150,.75)', q => q.ellipse(L + 30, 0, 13 + sin(t * 30) * 2, 11, 0, 0, TAU), 0);
}

/* ---------- regulars ---------- */
const legs2 = (e, x, col, foot, w = 8, L = 14) => { const p = e.ph || 0, m = e.moving ? 1 : 0; for (const s of [-1, 1]) { const q = m ? gait(p + (s > 0 ? PI : 0), WALK.s, 9, WALK.d) : [s * x, 0], fx = m ? s * x * .35 + q[0] : q[0], fy = q[1]; P.limb(s * x * .8, -L - 6, s * x, -L / 2, fx, fy - 5, w, col); P.shape(foot, g => { g.moveTo(fx - 7, fy); g.quadraticCurveTo(fx - 7, fy - 9, fx + 3, fy - 9); g.quadraticCurveTo(fx + 12, fy - 7, fx + 12, fy); g.closePath(); }, 2.6); } };
const mood = e => { if (e.dizzy) return { x: 1 }; if (e.flash > .12 || e.stun > .12 && !e.boss) return { pain: 1 }; const w = Game.W, tm = w ? w.t : 0; if (e.tell > 0) return { lx: .7, ly: .1, mad: 1.05, p: .4 }; if (w && e.id && !e.boss) { if (w.smug > 0 && !e.hot) return { glee: 1 }; if (w.hero.tier > 2) return { fear: 1, lx: .3, mad: .6 }; } if ((tm + (e.id || 0) * .37) % 3.9 < .1) return { shut: 1 }; return { lx: .6, ly: w && e.id ? clamp((w.hero.y - e.y) / 160, -.8, .6) : .1, mad: .5 }; };
const RIG = {
  rat(e, t) {
    const b = sin(t * 5 + e.id) * 1.5, open = e.pose === 'lunge' ? 1 : e.tell > 0 ? .5 : 0;
    P.limb(-17, -16, -44, -4 + b, -50, -32 + sin(t * 4 + e.id) * 8, 5.5, '#f49aa0'); legs2(e, 10, '#726892', '#4a3b66');
    P.shape('#9a8fc0', g => { g.moveTo(-19, -14); g.quadraticCurveTo(-25, -50 + b, 1, -53 + b); g.quadraticCurveTo(23, -48, 20, -14); g.quadraticCurveTo(0, -6, -19, -14); }); P.ell(8, -25, 11, 13, '#efe3f0', 0, 0);
    P.poly([8, -39 + b, 15, -39 + b, 17, -21, 11, -14, 6, -21], '#1fb5a8', 2.2);
    P.ell(-12, -68 + b, 13, 14, '#9a8fc0'); P.ell(-12, -67 + b, 8, 9, '#f7a8ad', 0, 0); P.ell(8, -71 + b, 11, 12, '#9a8fc0'); P.ell(8, -70 + b, 6.5, 7.5, '#f7a8ad', 0, 0);
    P.shape('#a99fce', g => { g.moveTo(-19, -53 + b); g.quadraticCurveTo(-13, -70 + b, 6, -66 + b); g.quadraticCurveTo(27, -60 + b, 38, -48 + b); g.quadraticCurveTo(34, -41 + b, 14, -39 + b); g.quadraticCurveTo(-14, -37 + b, -19, -53 + b); });
    if (open) P.poly([15, -40 + b, 34, -44 + b, 23, -31 + b - open * 3], '#7a1f3d', 2); P.box(25, -43 + b, 7, 8 + open * 3, 1, '#fff', 1.8); P.ell(38, -49 + b, 5, 4.6, '#ff6d7a', 0, 2.2);
    P.eye(3, -55 + b, 7, mood(e)); P.eye(16, -54 + b, 6, { ...mood(e), mad: e.dizzy ? undefined : -(e.tell > 0 ? .95 : .5) });
    const hy = e.pose === 'lunge' ? -38 : -25; P.limb(13, -34, 22, -24, 28, hy, 7, '#726892'); P.box(24, hy - 13, 12, 16, 2, '#fff6e6', 2.4); P.box(23, hy - 15, 14, 4, 1, '#7a4a2c', 2); P.box(24, hy - 7, 12, 5, 0, '#c98a4c', 0);
  },
  pigeon(e, t) {
    const f = e.pose === 'dive' ? .6 : sin(t * 17 + e.id), b = f * 3; P.g.save(); P.g.translate(0, b);
    P.poly([-18, -29, -47, -31, -45, -21, -20, -17], '#5870a8'); P.shape('#6d8ac4', g => { g.moveTo(-6, -29); g.quadraticCurveTo(-26, -30 - f * 34, -36, -35 - f * 42); g.quadraticCurveTo(-6, -46 - f * 30, 11, -31); g.closePath(); });
    P.limb(1, -13, 0, -6, -5, -3, 3.5, '#ff8a3c', 2); P.limb(8, -13, 8, -6, 4, -3, 3.5, '#ff8a3c', 2);
    P.ell(-2, -26, 23, 17, '#8ba6dc', -.12); P.ell(4, -20, 14, 9, '#c3d4f5', -.1, 0); P.ell(14, -38, 11, 10, '#33b59b', .4, 0); P.ell(18, -46, 13.5, 13, '#5870a8'); P.ell(13, -36, 8, 4, '#b06fd8', .5, 0);
    P.poly([28, -49, 46, -44, 29, -39], '#ff9d3c', 2.6); P.line([-3, -51, 32, -50], 4.5, '#7a4326'); P.ell(20, -50, 9.6, 9.6, '#ffc63a', 0, 2.4); P.eye(21, -50, 6.6, { ...mood(e), p: .6 });
    P.shape('#6d8ac4', g => { g.moveTo(-10, -28); g.quadraticCurveTo(-20, -24 - f * 40, -40, -20 - f * 46); g.quadraticCurveTo(-16, -40 - f * 26, 7, -30); g.closePath(); }); P.g.restore();
  },
  raccoon(e, t) {
    const b = sin(t * 4 + e.id) * 1.4, up = e.guard > 0 && !e.dizzy; for (let i = 4; i >= 0; i--) P.ell(-23 - i * 7, -19 - i * 5 + sin(t * 3 + i * .6) * 2, 9.5, 9.5, i % 2 ? '#3e3354' : '#b3a39a', 0, 2.6);
    legs2(e, 11, '#6f6272', '#3e3354'); P.shape('#a3938f', g => { g.moveTo(-23, -13); g.quadraticCurveTo(-28, -47 + b, 0, -49 + b); g.quadraticCurveTo(27, -46, 24, -13); g.quadraticCurveTo(0, -4, -23, -13); }); P.ell(5, -24, 13, 14, '#e2d2c4', 0, 0);
    P.poly([-17, -72 + b, -20, -90 + b, -4, -81 + b], '#7d6f78'); P.poly([8, -82 + b, 22, -90 + b, 22, -72 + b], '#7d6f78');
    P.shape('#b3a39a', g => { g.moveTo(-23, -56 + b); g.quadraticCurveTo(-24, -84 + b, 2, -83 + b); g.quadraticCurveTo(27, -82 + b, 35, -57 + b); g.quadraticCurveTo(16, -40 + b, -23, -56 + b); }); P.shape('#3e3354', g => { g.moveTo(-14, -64 + b); g.quadraticCurveTo(6, -80 + b, 28, -66 + b); g.quadraticCurveTo(20, -54 + b, 6, -58 + b); g.quadraticCurveTo(-8, -52 + b, -14, -64 + b); }, 0);
    P.ell(34, -56 + b, 4.6, 4, INK, 0, 0); P.eye(4, -65 + b, 7, mood(e)); P.eye(18, -65 + b, 6.2, { ...mood(e), mad: e.dizzy ? undefined : -.6 }); P.line([20, -50 + b, 27, -50 + b], 2.4);
    const lx = up ? 34 : -8, ly = up ? -34 : -30; if (e.lid !== false) { P.limb(10, -38, 20, -30, lx - 2, ly, 8, '#6f6272'); P.ell(lx, ly, up ? 9 : 17, up ? 29 : 17, '#9fc0c4'); P.ell(lx + (up ? 2 : 0), ly, up ? 5.5 : 11, up ? 21 : 11, '#c9e2e0', 0, 1.6); P.ell(lx + (up ? 5 : 0), ly, up ? 3 : 4, 5, '#7a9aa4', 0, 1.8); if (e.guard === 1) P.line([lx - 2, ly - 20, lx + 4, ly - 7, lx - 2, ly + 4, lx + 3, ly + 17], 2.4); } else P.limb(10, -38, 22, -34, 30, -26, 8, '#6f6272');
  },
  turnstile(e, t) {
    const sq = e.vy < -50 ? 6 : 0; P.limb(-13, -16, -15, -8, -15 - sq, -4, 8, '#5e7590'); P.limb(13, -16, 15, -8, 15 + sq, -4, 8, '#5e7590'); P.box(-24 - sq, -7, 19, 7, 3, '#3c4a68', 2.6); P.box(7 + sq, -7, 19, 7, 3, '#3c4a68', 2.6);
    P.box(-25, -78, 50, 64, 9, '#9fb4c8'); P.box(-25, -78, 50, 12, 6, '#d9e6ec', 0); P.box(-25, -24, 50, 10, 4, '#7e93ac', 0); P.box(-19, -63, 38, 21, 5, '#1b1836', 2.4);
    const c = e.tell > 0 ? '#ff4d4d' : '#58e07c'; if (e.dizzy) { P.text('ERR', 0, -52, 13, '#ffc63a'); } else for (const s of [-1, 1]) P.poly([s * 14, -56, s * 5, -53 + (e.tell > 0 ? 3 : 0), s * 5, -47, s * 14, -47], c, 0);
    P.box(-15, -37, 30, 8, 2, '#ffc63a', 2); P.text('NO', 0, -32.5, 7, INK); const a = (e.spin || 0) + t * (e.tell > 0 ? 16 : 1.2); P.ell(27, -40, 7, 7, '#5e7590', 0, 2.4); for (let i = 0; i < 3; i++) { const q = a + i * TAU / 3; P.limb(27, -40, 27 + cos(q) * 13, -40 + sin(q) * 13, 27 + cos(q) * 27, -40 + sin(q) * 27, 5, '#e8f1f2', 2.4); } P.ell(27, -40, 4, 4, '#ffc63a', 0, 1.8);
  },
  possum(e, t) {
    const b = sin(t * 4.4 + e.id) * 1.4; P.limb(-18, -18, -46, -14, -40, -44 + sin(t * 3) * 5, 5, '#f0a3a4'); legs2(e, 10, '#7f7a8e', '#f0a3a4');
    P.shape('#a7a3b8', g => { g.moveTo(-20, -13); g.quadraticCurveTo(-27, -44 + b, -4, -49 + b); g.quadraticCurveTo(21, -47, 20, -13); g.quadraticCurveTo(0, -5, -20, -13); }); for (let i = -2; i < 3; i++) P.line([i * 7 - 5, -44 + b, i * 7 - 9, -52 + b], 3);
    P.ell(-11, -70 + b, 8, 10, '#4a4058'); P.ell(7, -73 + b, 7.5, 9.5, '#4a4058'); P.shape('#fbf2ea', g => { g.moveTo(-20, -54 + b); g.quadraticCurveTo(-14, -72 + b, 6, -68 + b); g.quadraticCurveTo(26, -60 + b, 42, -48 + b); g.quadraticCurveTo(26, -40 + b, 10, -40 + b); g.quadraticCurveTo(-14, -40 + b, -20, -54 + b); });
    P.ell(42, -48 + b, 4.6, 4.2, '#ff8f98', 0, 2.2); P.eye(5, -56 + b, 6.2, { ...mood(e), p: .72 }); P.eye(17, -54 + b, 5.5, { ...mood(e), p: .72, mad: e.dizzy ? undefined : -.5 }); for (let i = 0; i < 5; i++) P.poly([14 + i * 5, -43 + b, 18 + i * 5, -43 + b, 16 + i * 5, -37 + b], '#fff', 1.4);
    P.limb(12, -34, 24, -30, e.pose === 'lunge' ? 42 : 27, e.pose === 'lunge' ? -36 : -22, 7, '#7f7a8e'); for (let i = -1; i < 2; i++) { const x = e.pose === 'lunge' ? 42 : 27, y = e.pose === 'lunge' ? -36 : -22; P.line([x, y, x + 8, y + i * 5], 2.6); }
  },
  possumdead(e, t) { P.g.save(); P.g.translate(0, -8); P.ell(-4, -6, 27, 14, '#a7a3b8'); for (const x of [-18, -6, 8]) P.limb(x, -14, x + 2, -24, x + 4 + sin(t * 9 + x) * 1.5, -32, 5, '#7f7a8e', 2.4); P.shape('#fbf2ea', g => { g.moveTo(14, -16); g.quadraticCurveTo(34, -20, 54, -2); g.quadraticCurveTo(34, 8, 14, 4); g.closePath(); }); P.eye(27, -8, 5, { x: 1 }); P.shape('#ff6d7a', g => g.ellipse(43, 5, 4, 8, .2, 0, TAU), 2); P.limb(-28, -4, -50, 6, -56, -8, 5, '#f0a3a4'); P.g.restore(); },
  ghost(e, t) {
    const w = sin(t * 2.4 + e.id) * 4; P.g.save(); P.g.translate(0, w - 8);
    P.shape('#a8e6e8', g => { g.moveTo(-22, -4); g.quadraticCurveTo(-28, -60, -16, -78); g.quadraticCurveTo(0, -96, 17, -78); g.quadraticCurveTo(28, -52, 24, -4 + sin(t * 6) * 3); for (let i = 1; i <= 6; i++) g.quadraticCurveTo(24 - i * 8 + 4, (i % 2 ? 8 : -14) + sin(t * 6 + i) * 3, 24 - i * 7.7, -4 + sin(t * 6 + i) * 3); g.closePath(); });
    P.poly([-3, -54, 7, -54, 5, -26, 2, -20, -1, -26], '#4f8fb0', 0); P.shape('#5f9fc0', g => { g.moveTo(-14, -56); g.lineTo(0, -48); g.lineTo(16, -56); g.lineTo(18, -46); g.lineTo(0, -39); g.lineTo(-16, -46); g.closePath(); }, 0);
    P.shape(INK, g => { g.arc(1, -76, 21, PI * 1.03, PI * 1.97); g.arc(1, -76, 16, PI * 1.97, PI * 1.03, true); }, 0); P.ell(-19, -72, 5, 8, '#ff5a6e', 0, 2.2); P.eye(6, -70, 6.5, { lx: .4, ly: .9, p: .4, mad: e.tell > 0 ? .8 : undefined }); P.eye(17, -70, 5.8, { lx: .4, ly: .9, p: .4, mad: e.tell > 0 ? -.8 : undefined }); P.ell(13, -58, 3, e.tell > 0 ? 6 : 2.4, INK, 0, 0);
    P.limb(10, -48, 22, -36, 31, -45, 7, '#c4f1ef'); P.g.save(); P.g.translate(35, -51); P.g.rotate(-.3); P.box(-6, -12, 12, 23, 3, '#1b1836', 2.4); P.box(-4, -9, 8, 17, 1, e.tell > 0 ? '#ff5a6e' : '#e9fffb', 0); P.g.restore(); P.g.restore();
  },
  pumpkin(e, t) {
    const lit = e.fuse > 0, p = lit ? 1 + sin(t * 40) * .09 : 1; P.g.save(); P.g.scale(p, p); P.ell(-14, -21, 14, 20, '#dc6a1a'); P.ell(14, -21, 14, 20, '#dc6a1a'); P.ell(0, -21, 16, 22, '#f98b25'); const c = lit ? '#fff3a0' : '#ffd23f';
    P.limb(0, -42, 2, -50, 10, -52, 5, '#4d8a3c'); if (lit) P.ell(12, -54, 5, 5, '#fff3a0', 0, 0); if (e.dizzy) { P.eye(-4, -25, 5, { x: 1 }); P.eye(11, -25, 5, { x: 1 }); } else { P.poly([-10, -30, 1, -24, -9, -21], c, 2); P.poly([18, -30, 7, -24, 17, -21], c, 2); }
    P.poly([-12, -15, -5, -12, -2, -15, 3, -11, 8, -15, 11, -12, 19, -15, 11, -5, -4, -5], c, 2); P.g.restore();
  },
  goose(e, t) {
    const ch = e.pose === 'charge', b = sin(t * 5 + e.id) * 1.4, wx = ch ? 34 : 14, wy = ch ? -42 : -86 + b; legs2(e, 7, '#33293f', '#33293f', 5, 14);
    P.poly([-24, -32, -46, -42, -40, -24], '#fbf2ea'); P.shape('#a9876a', g => { g.moveTo(-34, -34); g.quadraticCurveTo(-18, -57, 10, -47); g.quadraticCurveTo(28, -36, 17, -20); g.quadraticCurveTo(-10, -7, -34, -34); }); P.ell(9, -28, 10, 12, '#e4cdb2', 0, 0);
    P.limb(12, -36, ch ? 24 : 27, ch ? -50 : -58, wx, wy, 11, '#2b2238'); P.ell(wx + 3, wy - 3, 13, 11, '#2b2238'); P.ell(wx - 2, wy + 2, 6, 7, '#fbf2ea', .3, 0); const o = ch || e.tell > 0 ? 6 : 0; P.poly([wx + 13, wy - 8 - o * .4, wx + 34, wy - 3 - o, wx + 13, wy], '#4a3f58', 2.4); P.poly([wx + 12, wy - 1, wx + 30, wy + 2 + o, wx + 12, wy + 5], '#4a3f58', 2.4); if (o) P.poly([wx + 15, wy - 2, wx + 27, wy, wx + 15, wy + 3], '#ff5a6e', 0);
    P.eye(wx + 6, wy - 6, 6, { ...mood(e), lt: 1 }); const f = ch ? sin(t * 34) * .8 : e.tell > 0 ? 1.1 : .1; P.shape('#8a694f', g => { g.moveTo(-24, -40); g.quadraticCurveTo(-24, -46 - f * 32, -40, -40 - f * 46); g.quadraticCurveTo(-6, -58 - f * 18, 7, -34); g.quadraticCurveTo(-8, -22, -24, -40); });
  },
  micro(e, t) {
    const b = sin(t * 3 + e.id) * 3; P.g.save(); P.g.translate(0, b); for (const s of [-15, 13]) P.poly([s - 5, -8, s + 7, -8, s + 1, 4 + sin(t * 40) * 5], '#6fe3ff', 0); P.box(-34, -52, 68, 45, 8, '#eadfe4'); P.box(-34, -16, 68, 9, 4, '#b7a6bd', 0); P.box(-28, -46, 41, 31, 5, '#241a45', 2.4);
    const hot = e.tell > 0; P.box(-26, -44, 37, 27, 4, hot ? '#ffb52e' : '#3c2f72', 0); if (e.dizzy) { P.eye(-13, -31, 6, { x: 1 }); P.eye(3, -31, 6, { x: 1 }); } else { P.eye(-13, -31, 7, mood(e)); P.eye(3, -31, 7, { ...mood(e), mad: -.7 }); }
    P.box(17, -46, 13, 8, 1, '#0f2a22', 1.6); P.text(hot ? '0:01' : '9:99', 23.5, -41.6, 5.5, hot ? '#ff5a6e' : '#58e07c'); for (let i = 0; i < 4; i++) P.box(18 + (i % 2) * 6, -34 + floor(i / 2) * 6, 4.4, 4.4, 1, '#b7a6bd', 0); P.box(17, -20, 13, 5, 2, '#ff5a6e', 1.6); P.line([-16, -52, -22, -64], 3); P.ell(-22, -65, 4, 4, hot ? '#ff5a6e' : '#ffc63a', 0, 2); P.g.restore();
  }
};

/* ---------- management ---------- */
const BOSSRIG = {
  ratking(e, t) {
    const b = sin(t * 3) * 1.6, m = mood(e), a = e.arm || 0; P.limb(-30, -20, -78, -2, -84, -44 + sin(t * 3) * 10, 8, '#f49aa0');
    P.shape('#b3243c', g => { g.moveTo(-26, -88 + b); g.quadraticCurveTo(-62, -40, -56 + sin(t * 4) * 4, -2); g.lineTo(6, -4); g.quadraticCurveTo(6, -60, 14, -88 + b); g.closePath(); }); legs2(e, 17, '#6a5f8c', '#4a3b66', 12, 16);
    P.shape('#8a7fb4', g => { g.moveTo(-32, -16); g.quadraticCurveTo(-42, -70 + b, -10, -92 + b); g.quadraticCurveTo(38, -84, 38, -16); g.quadraticCurveTo(0, -2, -32, -16); }); P.ell(11, -38, 23, 28, '#e9dcee', 0, 0); P.ell(12, -28, 3, 3, '#b8a6c8', 0, 0);
    P.shape('#fff6e6', g => { g.moveTo(-32, -84 + b); g.quadraticCurveTo(0, -70 + b, 30, -84 + b); g.quadraticCurveTo(36, -96 + b, 24, -98 + b); g.lineTo(-26, -98 + b); g.quadraticCurveTo(-40, -94 + b, -32, -84 + b); }); for (const x of [-22, -6, 10, 22]) P.ell(x, -88 + b, 2.2, 3.4, INK, 0, 0);
    P.ell(-21, -124 + b, 17, 18, '#8a7fb4'); P.ell(-21, -123 + b, 11, 12, '#f7a8ad', 0, 0); P.ell(14, -127 + b, 14, 15, '#8a7fb4'); P.ell(14, -126 + b, 9, 10, '#f7a8ad', 0, 0);
    P.shape('#9a8fc4', g => { g.moveTo(-30, -104 + b); g.quadraticCurveTo(-22, -130 + b, 8, -124 + b); g.quadraticCurveTo(40, -114 + b, 58, -96 + b); g.quadraticCurveTo(50, -84 + b, 20, -82 + b); g.quadraticCurveTo(-22, -80 + b, -30, -104 + b); });
    const o = e.tell > 0 || e.pose === 'charge' ? 7 : 0; P.poly([18, -84 + b, 52, -90 + b, 32, -72 + b + o], '#7a1f3d', 2.4); P.box(37, -90 + b, 10, 13 + o, 1, '#fff', 2.2); P.box(47, -91 + b, 8, 11 + o * .6, 1, '#ffd76a', 2.2); P.ell(58, -97 + b, 7, 6, '#ff6d7a'); for (const y of [-92, -87]) P.line([40, y + b, 68, y - 5 + b], 1.8);
    P.eye(4, -105 + b, 10, m); P.eye(24, -103 + b, 8.6, { ...m, mad: m.x ? undefined : -(m.mad || .5) }); P.poly([-25, -121 + b, -30, -154 + b, -14, -139 + b, 0, -160 + b, 14, -139 + b, 29, -154 + b, 23, -121 + b], '#ffc63a'); P.poly([-6, -127 + b, 0, -143 + b, 6, -127 + b], '#e5383b', 2);
    P.g.save(); P.g.translate(30, -62); P.g.rotate(a); P.limb(-2, 0, 14, 6, 26, 0, 12, '#6a5f8c'); P.limb(26, 26, 26, 0, 26, -54, 6, '#c98a4c'); P.shape('#c9383b', g => { g.moveTo(12, -54); g.quadraticCurveTo(14, -78, 26, -80); g.quadraticCurveTo(38, -78, 40, -54); g.closePath(); }); P.ell(26, 0, 8, 8, '#8a7fb4'); P.g.restore();
  },
  coofather(e, t) {
    const b = sin(t * 3) * 1.8, m = mood(e), f = e.pose === 'fly' ? sin(t * 15) : e.tell > 0 ? 1 : -.35 + sin(t * 3) * .06; for (const s of [-13, 15]) { P.limb(s, -24, s, -12, s + 3, -5, 7, '#ff8a3c'); P.poly([s - 8, 0, s + 3, -9, s + 20, 0], '#ff8a3c'); }
    P.poly([-30, -46, -80, -34, -74, -14, -28, -22], '#4a5f98'); P.shape('#5870a8', g => { g.moveTo(-20, -84); g.quadraticCurveTo(-54, -80 - f * 60, -92, -58 - f * 78); g.quadraticCurveTo(-76, -34 - f * 34, -18, -44); g.closePath(); });
    P.shape('#46385c', g => { g.moveTo(-34, -20); g.quadraticCurveTo(-52, -74 + b, -8, -104 + b); g.quadraticCurveTo(52, -96, 46, -44); g.quadraticCurveTo(34, -10, -34, -20); }); for (let i = -3; i < 5; i++) P.line([i * 11 - 2, -88 + abs(i) * 4 + b, i * 10 - 6, -20], 1.4, 'rgba(255,255,255,.2)');
    P.shape('#fff6e6', g => { g.moveTo(12, -98 + b); g.lineTo(46, -84 + b); g.quadraticCurveTo(46, -60, 28, -46); g.closePath(); }); P.poly([25, -90 + b, 35, -87 + b, 38, -62, 30, -52, 26, -62], '#e5383b', 2.2); P.ell(4, -58, 5, 5, '#ff5a6e', 0, 2);
    P.ell(12, -104 + b, 20, 12, '#33b59b', .2); P.ell(18, -122 + b, 25, 22, '#7d97d2'); P.poly([38, -128 + b, 66, -116 + b, 38, -108 + b], '#ff9d3c'); P.line([38, -117 + b, 60, -116 + b], 2); P.limb(48, -112 + b, 60, -108 + b, 76, -104 + b, 7, '#e8b46a', 2.4); if (random() < .3) FX.steam(e.x + e.face * 76 * e.sc, e.y - 106 * e.sc);
    P.eye(14, -124 + b, 10, m); P.eye(31, -124 + b, 8.6, { ...m, mad: m.x ? undefined : -(m.mad || .5) }); P.ell(12, -139 + b, 43, 8, '#5b4a70', -.05); P.shape('#4a3b5c', g => { g.moveTo(-13, -141 + b); g.quadraticCurveTo(-16, -172 + b, 6, -166 + b); g.quadraticCurveTo(34, -176 + b, 38, -143 + b); g.closePath(); }); P.box(-14, -150 + b, 53, 9, 2, '#e5383b');
    P.shape('#6d8ac4', g => { g.moveTo(-14, -86); g.quadraticCurveTo(-40, -66 - f * 72, -84, -34 - f * 98); g.quadraticCurveTo(-66, -14 - f * 44, 2, -44); g.closePath(); }); for (let i = 0; i < 3; i++) P.line([-30 - i * 13, -52 - f * (34 + i * 16), -20 - i * 10, -40 - f * (16 + i * 8)], 2.2);
  },
  closer(e, t) {
    const b = sin(t * 3.4) * 1.6, m = mood(e), a = e.arm === undefined ? .9 : e.arm; if (e.pose === 'dead') { P.g.save(); P.g.scale(2, 2); RIG.possumdead(e, t); P.g.restore(); return; } P.limb(-22, -26, -64, -20, -58, -62 + sin(t * 3) * 7, 7, '#f0a3a4');
    P.limb(-9, -34, -12, -18, -13 + (e.kick || 0) * -4, -6, 15, '#fff6e6'); const k = e.kick || 0; P.limb(12, -34, 18 + k * 20, -24 - k * 24, 17 + k * 26, -6 - k * 34, 15, '#fff6e6'); P.box(-23, -9, 25, 9, 4, '#2b2238'); P.box(8 + k * 28, -9 - k * 38, 25, 9, 4, '#2b2238');
    P.shape('#fff6e6', g => { g.moveTo(-26, -28); g.quadraticCurveTo(-32, -76 + b, -8, -88 + b); g.quadraticCurveTo(30, -84, 28, -28); g.closePath(); }); for (let i = -2; i < 3; i++) P.line([i * 10, -80 + abs(i) * 3 + b, i * 10, -32], 1.6, '#5a7fd0'); P.box(-27, -38, 55, 8, 2, '#24408f'); P.text('0', 8, -58 + b, 26, '#e5383b');
    P.limb(-14, -74 + b, -34, -60, -28, -46, 11, '#fff6e6'); P.ell(-27, -42, 16, 18, '#a35c2c'); P.line([-34, -52, -30, -38], 2.4); P.line([-24, -53, -24, -38], 2.4);
    P.ell(-17, -122 + b, 11, 14, '#4a4058'); P.shape('#fbf2ea', g => { g.moveTo(-28, -100 + b); g.quadraticCurveTo(-20, -126 + b, 8, -122 + b); g.quadraticCurveTo(38, -112 + b, 60, -94 + b); g.quadraticCurveTo(38, -80 + b, 14, -80 + b); g.quadraticCurveTo(-20, -80 + b, -28, -100 + b); });
    P.ell(60, -94 + b, 6.4, 5.8, '#ff8f98'); P.eye(8, -104 + b, 9, { ...m, p: .66 }); P.eye(26, -102 + b, 8, { ...m, p: .66, mad: m.x ? undefined : -(m.mad || .5) }); for (let i = 0; i < 6; i++) P.poly([19 + i * 6, -87 + b, 24 + i * 6, -87 + b, 21.5 + i * 6, -78 + b], '#fff', 1.6); P.line([2, -92 + b, 15, -90 + b], 5, '#2b2238');
    P.shape('#24408f', g => { g.moveTo(-26, -114 + b); g.quadraticCurveTo(-24, -146 + b, 6, -143 + b); g.quadraticCurveTo(30, -140 + b, 28, -114 + b); g.closePath(); }); P.shape('#e5383b', g => { g.moveTo(8, -115 + b); g.quadraticCurveTo(46, -124 + b, 55, -109 + b); g.quadraticCurveTo(32, -106 + b, 8, -110 + b); g.closePath(); }); P.text('Z', 0, -128 + b, 15, '#fff6e6');
    const hx = 18 + cos(a) * 36, hy = -72 + sin(a) * 36; P.limb(18, -72 + b, 24 + cos(a) * 12, -58, hx, hy, 11, '#fff6e6'); P.ell(hx, hy, 9, 9, '#f0a3a4'); if (e.ball) { P.ell(hx + 3, hy - 9, 9, 9, '#fff'); P.line([hx - 2, hy - 14, hx + 2, hy - 5], 1.6, '#e5383b'); }
  },
  sturge(e, t) {
    const w = i => sin(t * 9 - i * .9) * (4 + i * 1.6); P.poly([-108, -30 + w(4), -152, -62 + w(5), -138, -26 + w(5), -154, 6 + w(5), -106, -20 + w(4)], '#4c8f95'); P.poly([-46, -48, -72, -76, -78, -44], '#3f7c86');
    P.shape('#6fb8b4', g => { g.moveTo(-112, -30 + w(4)); g.quadraticCurveTo(-60, -62 + w(2), 10, -60); g.quadraticCurveTo(56, -56, 104, -26); g.quadraticCurveTo(60, -6, 10, -4); g.quadraticCurveTo(-60, -4 + w(2), -112, -20 + w(4)); g.closePath(); }); P.shape('#dcefd8', g => { g.moveTo(-96, -21 + w(4)); g.quadraticCurveTo(-40, -24 + w(2), 20, -22); g.quadraticCurveTo(60, -18, 98, -25); g.quadraticCurveTo(60, -7, 10, -6); g.quadraticCurveTo(-50, -6 + w(2), -96, -21 + w(4)); }, 0);
    for (let i = 0; i < 7; i++) P.poly([34 - i * 21 - 10, -57 + i * .9 + w(i * .5) * .7, 34 - i * 21, -73 + i * 1.6 + w(i * .5) * .7, 34 - i * 21 + 10, -57 + i * .9 + w(i * .5) * .7], '#ffd98a', 2.6); P.poly([-6, -14, -30, 14, 16, -8], '#3f7c86');
    P.eye(50, -40, 10, { ...mood(e), p: .55 }); for (let i = 0; i < 4; i++) P.limb(64 + i * 7, -17, 66 + i * 7, -6, 60 + i * 7 + sin(t * 8 + i) * 3, 4, 3.5, '#4c8f95', 2); P.shape('#7a1f3d', g => g.ellipse(74, -17, 15, e.tell > 0 || e.hot ? 9 : 3, .1, 0, TAU), 2.6); P.text('SINCE 200M BC', -28, -33 + w(1.4) * .6, 10, 'rgba(20,50,70,.75)');
  },
  headless(e, t) {
    const b = sin(t * 3) * 1.4, sc = e.scoot, m = mood(e), a = e.arm === undefined ? .4 : e.arm; if (sc) { P.limb(-46, -10, 0, -8, 44, -12, 7, '#58e07c'); P.limb(44, -12, 40, -50, 33, -80, 6, '#d9e6ec'); P.limb(24, -82, 33, -84, 44, -80, 5, '#2b2238'); for (const x of [-46, 46]) { P.ell(x, -9, 10, 10, '#2b2238'); P.ell(x, -9, 4, 4, '#9fb4c8', 0, 0); } P.ell(46, -70, 6, 6, '#fff3a0'); }
    const gy = sc ? -14 : 0; P.g.save(); P.g.translate(0, gy); P.shape('#2c2350', g => { g.moveTo(-14, -96 + b); g.quadraticCurveTo(-60, -60, -66 + sin(t * 5) * 8, -14 + sin(t * 7) * 5); g.quadraticCurveTo(-40, -22, -22, -12); g.lineTo(14, -90 + b); g.closePath(); });
    legs2(e, 11, '#3f356a', '#7a3a24', 11, 22); P.shape('#52478a', g => { g.moveTo(-24, -26); g.quadraticCurveTo(-30, -84 + b, -22, -100 + b); g.lineTo(24, -100 + b); g.quadraticCurveTo(30, -80, 23, -26); g.closePath(); }); P.poly([-2, -100 + b, 20, -100 + b, 11, -58], '#fff6e6', 2.2); P.poly([7, -94 + b, 13, -94 + b, 15, -70, 10, -62, 6, -70], '#58e07c', 2); P.ell(1, -101 + b, 15, 6, '#7a1f3d'); P.ell(1, -102 + b, 7, 2.6, '#ff8f98', 0, 0);
    P.limb(-18, -90 + b, -36, -70, -31, -50, 11, '#40366f'); P.box(-50, -48, 37, 27, 4, '#a35c2c'); P.box(-37, -54, 11, 7, 2, '#7a3a24', 2.4); P.text('MONTHLY', -31.5, -35, 5.5, '#ffc63a');
    const hx = 20 + cos(a) * 34, hy = -84 + sin(a) * 34; P.limb(18, -90 + b, 26, -74, hx, hy, 11, '#5f53a0'); P.ell(hx, hy, 7.5, 7.5, '#fff6e6'); if (!e.headOff) { P.g.save(); P.g.translate(hx + 8, hy + 6); P.g.scale(1.05, 1.05); RIG.pumpkin({ fuse: 0, dizzy: e.dizzy }, t); P.g.restore(); } P.g.restore();
  },
  ursa(e, t) {
    const b = sin(t * 2.6) * 2, m = mood(e), a = e.arm === undefined ? .5 : e.arm, roll = e.pose === 'roll'; if (roll) { P.g.save(); P.g.translate(0, -52); P.g.rotate(t * 15); P.ell(0, 0, 54, 54, '#2c3f8f'); P.ell(-14, -10, 24, 24, '#4058b8', 0, 0); for (let i = 0; i < 8; i++) P.ell(cos(i * 2.1) * (14 + i * 4), sin(i * 2.1) * (14 + i * 4), 2.6, 2.6, '#fff', 0, 0); P.ell(40, 0, 10, 12, '#1d2b6b'); P.g.restore(); return; }
    legs2(e, 23, '#223278', '#1a2560', 24, 20); P.ell(-46, -46, 10, 10, '#2c3f8f'); P.shape('#2c3f8f', g => { g.moveTo(-46, -20); g.quadraticCurveTo(-62, -86 + b, -20, -116 + b); g.quadraticCurveTo(46, -112, 48, -20); g.quadraticCurveTo(0, -4, -46, -20); }); P.ell(12, -46, 28, 32, '#5f7ad8', 0, 0);
    P.limb(-32, -92 + b, -60, -70, -52, -44, 21, '#223278'); P.ell(-26, -146 + b, 13, 13, '#2c3f8f'); P.ell(-26, -146 + b, 7, 7, '#6f8ae8', 0, 0); P.ell(24, -150 + b, 12, 12, '#2c3f8f'); P.shape('#34499f', g => { g.moveTo(-36, -114 + b); g.quadraticCurveTo(-34, -152 + b, 4, -152 + b); g.quadraticCurveTo(44, -150 + b, 46, -112 + b); g.quadraticCurveTo(10, -88 + b, -36, -114 + b); }); P.ell(34, -110 + b, 22, 15, '#8fa6f0'); P.ell(48, -118 + b, 8, 6, INK, 0, 0); if (e.tell > 0 || e.pose === 'roar') { P.ell(36, -100 + b, 12, e.pose === 'roar' ? 13 : 7, '#7a1f3d', 0, 2.4); P.poly([28, -106 + b, 33, -106 + b, 30.5, -98 + b], '#fff', 1.4); P.poly([39, -106 + b, 44, -106 + b, 41.5, -98 + b], '#fff', 1.4); } else P.line([24, -101 + b, 34, -98 + b, 46, -103 + b], 2.6);
    P.eye(6, -126 + b, 9, m); P.eye(26, -128 + b, 8.4, { ...m, mad: m.x ? undefined : -(m.mad || .5) }); P.ell(4, -146 + b, 48, 8, '#c08a4c'); P.shape('#a8743c', g => { g.moveTo(-20, -148 + b); g.quadraticCurveTo(-20, -186 + b, 2, -176 + b); g.quadraticCurveTo(26, -188 + b, 28, -149 + b); g.closePath(); }); P.box(-20, -157 + b, 48, 7, 2, '#5a3a20', 2.4);
    /* the constellation he keeps mentioning */
    const st = [[-34, -92], [-20, -72], [-28, -48], [-8, -36], [14, -62], [30, -84], [-10, -104]], g = P.g; g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 1.6; g.beginPath(); st.forEach((s, i) => (i ? g.lineTo(...s) : g.moveTo(...s))); g.stroke(); st.forEach((s, i) => { const r = 3 + sin(t * 5 + i * 1.7); P.poly([s[0], s[1] - r * 2, s[0] + r * .6, s[1] - r * .6, s[0] + r * 2, s[1], s[0] + r * .6, s[1] + r * .6, s[0], s[1] + r * 2, s[0] - r * .6, s[1] + r * .6, s[0] - r * 2, s[1], s[0] - r * .6, s[1] - r * .6], '#fffbe0', 0); });
    const hx = 32 + cos(a) * 46, hy = -82 + sin(a) * 46; P.limb(30, -80 + b, 46 + cos(a) * 10, -74, hx, hy, 23, '#34499f'); P.ell(hx, hy, 15, 14, '#34499f', 0, 0); for (let i = -1; i < 2; i++) P.poly([hx + cos(a + i * .5) * 12 - 3, hy + sin(a + i * .5) * 12, hx + cos(a + i * .4) * 26, hy + sin(a + i * .4) * 26, hx + cos(a + i * .5) * 12 + 3, hy + sin(a + i * .5) * 12 + 3], '#fff6e6', 1.8);
  },
  chefmike(e, t) {
    const b = sin(t * 3) * 2, a = e.arm === undefined ? .5 : e.arm, hot = e.tell > 0 || e.pose === 'beam', walk = e.moving ? sin(e.ph || 0) * 10 : 0; for (const s of [-1, 1]) { P.limb(s * 30, -46, s * 48, -30, s * 40 + walk * s, -10, 14, '#8f7f9e'); P.box(s * 40 + walk * s - 22, -13, 44, 13, 5, '#5b4a70'); P.ell(s * 45, -30, 7, 7, '#ffc63a'); }
    P.limb(-58, -110 + b, -92, -96, -84, -62, 13, '#8f7f9e'); P.ell(-84, -56, 17, 19, '#e5383b'); P.ell(-72, -64, 8, 8, '#e5383b'); P.box(-90, -78, 14, 9, 2, '#fff6e6', 2.4);
    P.box(-66, -168 + b, 132, 126, 14, '#eadfe4'); P.box(-66, -66 + b, 132, 24, 10, '#b7a6bd', 0); P.box(-66, -168 + b, 132, 12, 8, '#fff', 0); P.box(-56, -152 + b, 82, 88, 10, '#1d1440'); P.box(-51, -147 + b, 72, 78, 7, hot ? '#ffb52e' : '#443585', 0);
    if (!e.dizzy) { P.g.save(); P.g.translate(-15, -84 + b); P.g.scale(1, .34); pizza(P.g, 0, 0, 30, 8, { rot: t * (hot ? 9 : 1.5), hot }); P.g.restore(); P.eye(-31, -120 + b, 14, mood(e)); P.eye(1, -120 + b, 14, { ...mood(e), mad: -.8 }); } else { P.eye(-31, -116 + b, 12, { x: 1 }); P.eye(1, -116 + b, 12, { x: 1 }); }
    P.line([-44, -140 + b, -26, -74 + b], 5, 'rgba(255,255,255,.16)'); P.box(32, -152 + b, 28, 16, 2, '#0f2a22', 2.4); P.text(e.dizzy ? 'ERR' : e.phase > 1 ? '0:00' : '12:00', 46, -143.4 + b, 8.5, e.phase > 1 ? '#ff5a6e' : '#58e07c'); for (let i = 0; i < 9; i++) P.box(33 + (i % 3) * 9.4, -130 + floor(i / 3) * 9.4 + b, 7, 7, 1.5, '#b7a6bd', 0); P.box(33, -98 + b, 26, 9, 3, '#58e07c', 2.2); P.box(33, -84 + b, 26, 13, 3, '#ff5a6e', 2.4); P.text('STOP', 46, -77 + b, 6.5, '#fff');
    P.ell(-22, -190 + b, 24, 21, '#fff6e6'); P.ell(18, -192 + b, 25, 21, '#fff6e6'); P.ell(-2, -202 + b, 27, 23, '#fff'); P.box(-32, -184 + b, 62, 22, 4, '#fff6e6'); const hx = 60 + cos(a) * 44, hy = -106 + sin(a) * 44; P.limb(60, -112 + b, 76, -96, hx, hy, 14, '#a392b2'); P.ell(hx, hy, 19, 20, '#e5383b'); P.ell(hx - 8, hy - 15, 8, 9, '#e5383b'); P.box(hx - 16, hy + 12, 24, 9, 2, '#fff6e6', 2.4);
  }
};

/* ---------- Frankie, at last ---------- */
function frankieHead(t, joy) {
  const g = P.g, C = COAT;
  g.save(); g.translate(2, -59); g.scale(.93, .93); g.translate(-2, 59); g.rotate(joy ? sin(t * 9) * .06 : 0);
  P.ell(-19, -100, 12, 12, C.hair); P.line([-26, -104, -18, -109, -11, -104], 2.2, '#7a3c24'); P.line([-29, -92, -8, -110], 5.6); P.line([-29, -92, -8, -110], 2.8, '#ffc63a');
  P.box(-3, -68, 11, 12, 3, C.skinLo, 2.4); P.shape(C.hair, q => { q.moveTo(-17, -72); q.quadraticCurveTo(-25, -104, 2, -106); q.quadraticCurveTo(26, -106, 23, -84); q.lineTo(-6, -70); q.closePath(); });
  P.shape(C.skin, q => { q.moveTo(-13, -96); q.lineTo(-12.4, -76); q.quadraticCurveTo(-10, -66, -1.6, -61.6); q.quadraticCurveTo(6, -57.6, 12, -58); q.quadraticCurveTo(18, -60, 19.8, -67); q.quadraticCurveTo(22, -76, 21.6, -96); q.closePath(); }); P.shape(C.skinLo, q => { q.moveTo(-12, -77); q.quadraticCurveTo(-10, -66, -1.6, -61.8); q.quadraticCurveTo(6, -58, 12, -58.4); q.quadraticCurveTo(3, -62, -2, -68); q.quadraticCurveTo(-6, -73, -6.6, -80); q.closePath(); }, 0);
  P.shape(C.hair, q => { q.moveTo(-17.6, -78); q.quadraticCurveTo(-22, -104, 2, -104.6); q.quadraticCurveTo(24, -104.6, 22.8, -86); q.quadraticCurveTo(18, -95, 9, -96.6); q.quadraticCurveTo(2, -90, -6, -88); q.quadraticCurveTo(-7.6, -78, -9.6, -70); q.quadraticCurveTo(-13, -74, -17.6, -78); q.closePath(); }, 0); P.shape('#7a3c24', q => { q.moveTo(-10, -99); q.quadraticCurveTo(2, -105, 14, -100); q.quadraticCurveTo(2, -101.6, -10, -99); }, 0); P.ell(-11, -76, 3.8, 4.8, C.skin, -.1, 2.1); P.ell(-11.6, -69.6, 2, 2, '#ffc63a', 0, 1.4);
  heroFace({}, t, joy ? 'joy' : 'calm', 1); g.restore();
}
function drawFrankie(t, joy) {
  const C = COAT, b = joy ? -abs(sin(t * 9)) * 9 : 0, br = sin(t * 3.1) * .9, g = P.g, T = '#3bc0ae', D = '#23877c', H = '#7be4d4', hip = -40 + b;
  const leg = (fx, x, c) => { const k = joint(x, hip, fx - 1, b * .7 - 8, 18, 16, -1); bone([x, hip, k[0], k[1], fx - 1, b * .7 - 8], 10, c); P.shape('#fff6e6', q => { const y = b * .7; q.moveTo(fx - 8.6, y); q.quadraticCurveTo(fx - 9, y - 12, fx, y - 12); q.quadraticCurveTo(fx + 6, y - 10.6, fx + 8, y - 8.6); q.quadraticCurveTo(fx + 16, y - 8, fx + 15.6, y); q.closePath(); }); P.line([fx - 7, b * .7 - 1.4, fx + 14, b * .7 - 1.4], 2.6, '#ff6d6d'); };
  const lim = (x, y, hx, hy, s, c) => { const e = joint(x, y, hx, hy, 13, 12.5, s); bone([x, y, e[0], e[1], hx, hy], 8, C.skin); P.line([x, y, lerp(x, e[0], .62), lerp(y, e[1], .62)], 15.6); P.line([x, y, lerp(x, e[0], .62), lerp(y, e[1], .62)], 10, c); P.ell(hx, hy, 5.4, 5.2, C.skin, 0, 2.5); };
  leg(-10, -4, D); if (joy) lim(10, -55 + b, 25, -84 + b, 1, D); else lim(10, -55 + b, 17, -34 + b, 1, D); leg(11, 5, '#2fa595');
  P.shape(T, q => { q.moveTo(-10, -65 + b); q.quadraticCurveTo(-16.6, -62 + b, -15, -52 + b); q.quadraticCurveTo(-11, -46 + b, -14.6, -31 + b); q.quadraticCurveTo(0, -27 + b, 15.4, -31 + b); q.quadraticCurveTo(11.6, -46 + b, 15.6, -53 + b); q.quadraticCurveTo(17, -62 + b, 11, -65 + b); q.closePath(); }); P.shape(D, q => { q.moveTo(-10, -65 + b); q.quadraticCurveTo(-16.6, -62 + b, -15, -52 + b); q.quadraticCurveTo(-11, -46 + b, -14.6, -31 + b); q.lineTo(-5, -29.4 + b); q.quadraticCurveTo(-7, -46 + b, -4, -64 + b); q.closePath(); }, 0);
  P.poly([-3, -66 + b, 5, -53 + b, 12, -66 + b], C.skin, 2.2); P.line([-13, -36 + b, 13.6, -36 + b], 1.8, H); P.line([-7, -62 + b, -4, -48 + b, 1, -45 + b], 2.6, '#3a3458'); P.line([13, -62 + b, 9, -49 + b, 1, -45 + b], 2.6, '#3a3458'); P.ell(1, -43.6 + b, 3.4, 3.4, '#c9d4e6', 0, 1.8); P.box(6.4, -45 + b, 8, 10, 1.6, '#fff6e6', 1.8); P.ell(10.4, -41.6 + b, 2, 2, '#ff4438', 0, 0);
  /* head: same family, better hair */
  g.save(); g.translate(0, b - 5 + br * .4); frankieHead(t, joy); g.restore();
  if (joy) lim(-9, -56 + b, -25, -85 + b, -1, T); else lim(-9, -56 + b, -9.6, -35 + b + br * .3, 1, T);
}
