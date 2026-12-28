'use strict';
/* modes.js: what happens where. The story stops, Rush Hour, Lid Surfing, the Board Meeting and the Derby. */
const PA = {
  grand: ['The 9:14 is delayed due to rats. In management.', 'If you see something, no you didn’t.', 'Will the owner of the emotional support pigeon please report to Track 6.'],
  harlem: ['Please do not lean on the outside of the train.', 'Next stop is the one after this one.', 'Roof seating is standing only.'],
  bronx: ['Tonight’s attendance: eleven, and a goose.', 'Please rise for the seventh-inning crust.', 'Foul balls are the property of whoever they hit.'],
  river: ['River conditions: moist.', 'Your lid is rated for one (1) courier.', 'Reminder: the fish were here first.'],
  hollow: ['This station is not haunted. This station is BUSY.', 'Lost and found: one head, medium.', 'Please keep your belongings, and yourself, attached.'],
  bear: ['Trail closed. Trail open. Trail is a bear.', 'Do not feed the turnstiles.', 'Cocoa is now $17.'],
  pough: ['Sunrise is running on time. You are not.', 'The microwave does not represent the city of Poughkeepsie.', 'This is the last stop. No pressure.']
};
const PATS = [[[-330, -112, 180], [330, -112, 180]], [[0, -118, 260], [-370, -205, 150], [370, -205, 150]], [[-250, -112, 160], [90, -205, 200], [400, -112, 150]], [[-300, -118, 200], [300, -118, 200], [0, -215, 170]]];
const alive = () => W.foes.filter(e => !e.dead).length;

function startStop(i, o = {}) {
  const st = STAGES[i], day = o.day, w = newWorld(st, day ? 'daily' : 'story', { tops: o.tops || Save.d.tops[i] || {} }), h = w.hero; w.idx = i; w.bossMul = 1; w.pa = { l: PA[st.id], n: 0, t: 15 };
  if (day) { w.day = day; w.mod = day.mod; w.bossMul = .62 + day.i * .12; h.hp = day.hp; h.peel = day.peel; } else if (!o.from) { const t = Save.d.tone[i]; if (t === 'truth') { h.heat = 62; addHeat(0); } else if (t === 'fib') h.ult = 50; }
  if (st.surf) { setupSurf(w, false); if (day) w.goal = w.len = w.nextBoss = 6000; Mus.play(st.song); return; }
  const N = day ? 2 : 4, A0 = 880, D = 1640; for (let q = 0; q < N; q++) { const a = q, c = A0 + q * D, boss = q === N - 1; w.arenas.push({ c, i: day ? 1 : a, boss, waves: boss ? 0 : 3 + (a > 1 ? 1 : 0) }); const pat = PATS[(i + a * 3) % PATS.length]; for (const p of pat) if (!boss || abs(p[0]) > 200 && p[1] > -150) w.plats.push({ x: c + p[0], y: p[1], w: p[2] }); if (!boss) { for (const p of pat) arc(c + p[0], p[1] - 42, 3); } prop(c - 210); prop(c + 250); if (!boss) { arc(c + 830, st.move ? -150 : -46, 6, st.move ? 70 : 0); if (!st.move) prop(c + 720); w.plats.push({ x: c + 900 + (st.move ? 210 : 0), y: -135, w: 170 }); } if (st.move && !boss) w.gaps.push([c + 760, c + 760 + 105 + i * 8 + a * 12]); }
  if (o.pepper !== false) w.picks.push({ k: 'pepper', x: A0 + D * .55 + 160 + (st.move ? 210 : 0), y: -190, fy: -190, fixed: 1, t: 0, life: 1e9 });
  w.len = A0 + (N - 1) * D; if (st.dark) for (let x = 200; x < w.len + 700; x += 640) w.lamps.push(x);
  if (o.from) { const c = w.arenas[o.from].c; w.hero.x = c - 480; cam.x = w.hero.x + 150; w.arenas.forEach((a, k) => { if (k < o.from) a.done = 1; }); w.picks = w.picks.filter(p => p.x > w.hero.x - 100); } w.tick = tickStory; Mus.play(st.song); banner(day ? `STOP ${day.i + 1} OF 3` : st.name.toUpperCase(), day ? `${st.name}. ${MODS[day.mod][0]}.` : st.sub, st.c, 2.7);
}
function arc(x, y, n, h = 0) { for (let i = 0; i < n; i++) { const u = n > 1 ? i / (n - 1) - .5 : 0, Y = y - (1 - u * u * 4) * h; W.picks.push({ k: 'tip', x: x + u * n * 38, y: Y, fy: Y, fixed: 1, t: i * .2, life: 1e9 }); } }
function pushWave(types, lv, elite) { const L = W.lock; types.forEach((t, i) => { const s = i % 2 ? 1 : -1, k = KIND[t]; spawn(t, (s > 0 ? L[1] : L[0]) + s * (40 + i * 34), k.fly ? -230 - rnd(60) : 0, { lv, elite: elite === i }); }); }
function lockAt(c, half = 580) { W.lock = [c - half, c + half]; }
function tickStory(dt) {
  const w = W, h = w.hero; w.prog = clamp(h.x / w.len); if (w.over) { w.tip = null; return; } paTick(dt); gimmick(dt); coach(w, h); if (w.time > 5 && !w.pinged && w.mode === 'story') { w.pinged = 1; ping('start'); }
  const a = w.arena; if (!a) { const n = w.arenas.find(q => !q.done); if (n && h.x > n.c - 330) { w.arena = n; lockAt(n.c); n.left = n.waves; n.n = 0; w.cp = n.i; w.cpTops = { ...w.tops }; if (n.boss) bossIntro(w.st.boss, n.c + 260); else { n.wait = .15; Snd.play('stamp'); } } return; }
  if (a.boss) return; if (alive() === 0) { a.wait = (a.wait === undefined ? .6 : a.wait) - dt; if (a.wait <= 0) { a.wait = .55; if (a.left > 0) { a.left--; const cast = w.st.cast.slice(0, a.i + 1 + (w.idx > 3 || w.day ? 1 : 0)), n = 4 + a.i + (a.n > 0 ? 1 : 0) + (SET.heat === 2 ? 1 : 0) - (SET.heat === 0 ? 1 : 0), L = []; for (let i = 0; i < n; i++) L.push(i === 0 ? cast[cast.length - 1] : pick(cast)); a.n++; pushWave(L, w.idx, a.left === 0 && a.i > 0 ? 0 : -1); } else arenaClear(a); } }
}
function coach(w, h) {
  w.tip = null; if (w.idx > 0 || Save.d.ranks[0] !== undefined || w.intro || w.boss) return; const T = In.touch, a = w.arena, B = T3.act === 1;
  if (h.x < 230) w.tip = T ? 'Slide anywhere on the left to walk' : 'Walk with A and D'; else if (!a && h.x < 560) w.tip = T ? (B ? 'Bottom right of the phone: swing.' : 'Tap the red peel to swing.') + ' Luggage counts as ammunition.' : 'Swing with J. Luggage counts as ammunition.';
  else if (a && a.i === 0 && w.time < 16) w.tip = 'Keep swinging. Every third hit is the big one.'; else if (!a && h.x > 1460 && h.x < 2000) w.tip = T ? 'Tap jump twice. Hot pepper up there.' : 'Space twice for a double jump. Hot pepper up there.'; else if (a && a.i === 1 && a.left > 1) w.tip = T ? 'Dash through trouble. Dodge late for slow motion.' : 'K to dash. Dodge late for slow motion.'; if (h.ult >= 100) w.tip = T ? 'Tap the train. You’ll like it.' : 'Press L. You’ll like it.';
}
function frankieArrives(t) {
  const s = W.fr, h = W.hero, dt = min(.05, Game.t - (s.last || Game.t)); s.last = Game.t; s.t += dt; const goal = h.x + 92, near = abs(s.x - goal) < 6; if (!near) s.x += clamp(goal - s.x, -300 * dt, 300 * dt); h.face = sgn(s.x - h.x); if (near && !s.joy) { s.joy = 1; FX.word('PIZZA!', s.x, -150, 46, '#ffd23f', 2.4); Snd.say('fr_pizza', { force: 1 }); Snd.play('win'); Snd.play('crowd', 1.4); } if (s.joy && random() < .4) FX.bits(s.x + rnd(-190, 130), -230, 1, ['#ff4438', '#ffc63a', '#3bc0ae', '#fff6e6', '#3463d6'], 150); drawChar(s.x, 0, { face: -h.face, r: 85, py: 45, rot: near ? 0 : sin(t * 18) * .05 }, () => drawFrankie(t, s.joy));
}
function arenaClear(a) { const w = W; a.done = 1; w.arena = null; w.lock = null; w.goT = 3; Snd.play('ready'); for (let i = 0; i < has('chz'); i++) if (w.hero.hp < 8) heal(w.hero, 'EXTRA CHEESE'); if (a.i === 0 || a.i === 1) { setTimeout(() => { if (W === w && !w.over) UI.toppings(id => { w.tops[id] = (w.tops[id] || 0) + 1; banner(TOPS.find(t => t.id === id).n.toUpperCase() + '!', null, '#ffd23f', 1.1); }, w.day && w.day.r); }, 750); } }
function paTick(dt) { const p = W.pa; if (!p) return; p.t -= dt; if (p.on) { p.on -= dt; if (p.on <= 0) p.on = 0; } if (p.t <= 0 && p.n < p.l.length && !W.pm && !Snd.talking) { p.s = p.l[p.n]; const v = `pa_${W.st.id}${p.n++}`; setTimeout(() => Snd.say(v), 620); p.on = 4.6; p.t = 24; Snd.tone(784, { d: .35, v: .06, rev: .6 }); Snd.tone(622, { d: .5, v: .06, rev: .6, at: Snd.c ? Snd.c.currentTime + .22 : 0 }); } }
function gimmick(dt) {
  const w = W, h = w.hero, id = w.mod === 'laundry' ? 'harlem' : w.st.id; w.gt = (w.gt === undefined ? 6 : w.gt) - (w.lock && !w.intro ? dt : 0);
  if (id === 'harlem') { const s = w.shorts; if (s) { s.warn -= dt; if (s.warn <= 0) { s.x -= 860 * dt; if (abs(h.x - s.x) < 44 && h.y > -52) damageHero(h, s); for (const e of w.foes) if (!e.dead && !e.boss && !s.hit.has(e) && abs(e.x - s.x) < 50 && e.y > -70) { s.hit.add(e); e.guard = 0; hurtFoe(e, 26, -620, -420, { heavy: 1, nc: 1 }); FX.word('LAUNDERED', e.x, e.y - 110, 22, '#ff9adf'); Snd.play('hit', .7); } if (s.x < cam.x - VW) w.shorts = null; } } else if (w.gt <= 0) { w.gt = rnd(7, 10); w.shorts = { x: cam.x + VW / 2 / cam.zoom + 90, warn: 1, hit: new Set() }; Snd.play('tell'); w.deco = drawShorts; } }
  if (id === 'bronx' && w.gt <= 0 && !w.boss) { w.gt = rnd(4.5, 7); const s = random() < .5 ? -1 : 1; Snd.play('bat'); shot('ball', w.lock ? (s > 0 ? w.lock[1] : w.lock[0]) : h.x + 600 * s, -70, -s * 470, 0, { trail: 1, spin: 20, life: 4 }); }
  if (id === 'bear' && w.gt <= 0 && !w.boss) { w.gt = rnd(3.5, 6); for (let i = 0; i < 2; i++) w.strikes.push({ x: h.x + rnd(-190, 190), k: 'star', t: -i * .3, delay: .95, w: 30 }); }
}
function drawShorts(t) { const s = W.shorts; if (!s) return; P.g = G; if (s.warn > 0) { const x = cam.x + VW / 2 / cam.zoom - 52; if (sin(t * 26) > -.3) { P.box(x - 48, -78, 92, 42, 7, '#ff5548'); P.text('LAUNDRY', x - 2, -66, 13, '#fff'); P.text('JUMP!', x - 2, -48, 12, '#ffd23f'); } return; } G.save(); G.translate(s.x, -34); G.rotate(sin(t * 16) * .16); const f = sin(t * 28) * 6; P.shape('#fff6e6', g => { g.moveTo(-40, -30); g.quadraticCurveTo(0, -38, 40, -30); g.lineTo(52 + f, 26); g.quadraticCurveTo(30, 34 + f, 8, 28); g.lineTo(0, 2); g.lineTo(-8, 28); g.quadraticCurveTo(-30, 34 - f, -52 + f, 26); g.closePath(); }); for (const [x, y] of [[-26, -8], [-34, 14], [22, -12], [34, 12], [0, -16], [-16, 6], [18, 8]]) P.ell(x, y, 4.6, 4.6, '#ff4f9a', 0, 0); P.box(-42, -36, 84, 9, 3, '#ff4f9a'); G.restore(); }

/* ---------- boss entrances ---------- */
function bossIntro(type, x) { const w = W; w.hero.vx = 0; w.intro = { t: 0, b: BOSS[type], type, q: VO_BOSS[type][0] }; setTimeout(() => { if (W === w) Snd.say('b_' + type + '0', { force: 1, rev: type === 'headless' }); }, 760); w.pm = null; w.hero.lockT = 2.5; w.foes = w.foes.filter(e => e.dead); Mus.stop(); Snd.play('roar', type === 'chefmike' ? 0 : -.4); setTimeout(() => { if (W === w) Snd.play('stamp'); }, 520); const e = spawnBoss(type, x); w.introT = 2.5; w.chain0 = w.tick; const old = w.tick; w.tick = dt => { w.intro.t += dt; w.hero.lockT = .1; if (w.intro.t > 3.1) { w.intro = null; if (PINGS.boss[type]) phone(PINGS.boss[type]); w.tick = old; Mus.play(w.st.song, true); Mus.boss = true; if (e.type === 'ursa' || e.type === 'chefmike') Snd.play('roar'); } }; }
function onBossDead(e) {
  const w = W; if (!w.over && !Save.d.hats.includes(e.boss.hat)) { Save.d.hats.push(e.boss.hat); w.newHat = e.boss.hat; Save.save(); }
  if (w.over) return; if (w.mode === 'daily') { w.over = 'win'; Snd.play('win'); setTimeout(() => { if (W === w) dayNext(w, true); }, 2600); } else if (w.mode === 'story') { w.over = 'win'; w.overT = 0; Snd.play('win'); w.hero.vx = 0; const fin = w.idx === 6; if (fin) { w.fr = { x: cam.x + VW / 2 / cam.zoom + 60, t: 0 }; w.hero.face = 1; w.banner = null; w.deco = frankieArrives; } setTimeout(() => { if (W === w) (fin ? UI.finale(w) : UI.results(w)); }, fin ? 6800 : 2600); }
  else if (w.mode === 'boss') { w.done = (w.done || 0) + 1; setTimeout(() => { if (W === w && !w.over) nextBoss(w); }, 1900); } else if (w.mode === 'rush') { w.arena.wait = 1.6; w.arena.moved = 1; } else if (w.mode === 'surf') { w.nextBoss = w.dist + 9000; w.bossMul = (w.bossMul || 1) * 1.35; Mus.boss = false; Mus.play('river'); }
}

/* ---------- lid surfing ---------- */
function setupSurf(w, endless) {
  w.scroll = 350; w.dist = 0; w.nextSpawn = 700; w.goal = 9800; w.nextBoss = endless ? 9000 : w.goal; w.hero.x = -140; cam.x = 0; w.fixCam = 1; w.endless = endless; w.len = w.goal; banner(endless ? 'LID SURFING' : 'SPUYTEN DUYVIL', endless ? 'How far can one lid go?' : w.st.sub, w.st.c, 2.6);
  w.tick = dt => {
    const h = w.hero; paTick(dt); if (w.over === 'lose') { w.scroll = damp(w.scroll, 40, 2, dt); } cam.x += w.scroll * dt; w.dist += w.scroll * dt; w.prog = clamp(w.dist / w.nextBoss); if (w.over) return; if (endless) w.scroll = min(620, 350 + w.dist * .008); w.score += dt * 40;
    if (!w.boss && w.dist > w.nextBoss) { bossIntro('sturge', cam.x + 500); w.boss.y = 460; return; }
    if (w.dist > w.nextSpawn && !w.boss) { w.nextSpawn = w.dist + rnd(330, 520) * (w.scroll / 350); const X = cam.x + VW / 2 / cam.zoom + 130, k = random(), lv = w.dist / 5000; const P2 = (o) => prop(X + (o.dx || 0), { obst: 1, k: 'crate', r: 26, ...o });
      if (k < .2) { P2({ buoy: 1, r: 24 }); ringAt(X, -170); } else if (k < .36) { P2({}); P2({ dx: 54 }); arc(X + 30, -100, 6, 90); } else if (k < .54) { w.plats.push({ x: X + 130, y: -96, w: 270, float: 1 }); arc(X + 130, -140, 6); ringAt(X + 370, -200); P2({ dx: 130, buoy: 1, r: 24 }); } else if (k < .72) { for (let i = 0; i < 2 + floor(random() + lv * .5); i++) spawn('pigeon', X + i * 60, -200 - i * 25); arc(X, -60, 5); } else if (k < .84) { spawn('goose', X, 0); } else if (k < .93) { for (let i = 0; i < 4; i++) ringAt(X + i * 130, -90 - sin(i / 3 * PI) * 110); } else { P2({ dx: 0 }); P2({ dx: 0, y: 0, buoy: 1, r: 24, dx2: 1 }); arc(X, -150, 5, 40); if (w.hero.hp < 7) w.picks.push({ k: 'slice', x: X, y: -200, fy: -200, fixed: 1, t: 0, life: 1e9 }); else w.picks.push({ k: 'pepper', x: X, y: -200, fy: -200, fixed: 1, t: 0, life: 1e9 }); } }
    w.plats = w.plats.filter(p => p.x > cam.x - VW); w.picks = w.picks.filter(p => p.x > cam.x - VW);
  };
}
function ringAt(x, y) { W.picks.push({ k: 'ring', x, y, fy: y, fixed: 1, t: 0, life: 1e9 }); }
function startSurf() { newWorld(STAGES[3], 'surf'); W.pa = { l: PA.river, n: 0, t: 14 }; setupSurf(W, true); Mus.play('river'); }

/* ---------- Rush Hour: endless crowds, stacked toppings ---------- */
const COST = { rat: 1, pigeon: 1, possum: 1.6, pumpkin: 1.2, raccoon: 2, goose: 2.2, ghost: 2, turnstile: 2.4, micro: 2.4 };
function startRush(carry) {
  const order = [0, 4, 2, 5, 1, 6], n = carry ? carry.themes : 0, st = STAGES[order[n % order.length]], w = newWorld(st, 'rush', { tops: carry ? carry.tops : {} }); w.themes = n; w.wave = carry ? carry.wave : 0; w.lock = [-600, 600]; w.len = 0; w.prog = 1; for (const p of PATS[n % PATS.length]) w.plats.push({ x: p[0], y: p[1], w: p[2] }); prop(-250); prop(260); if (st.dark) w.lamps.push(-430, 0, 430); w.arena = { left: 0, wait: 1.4 }; w.pa = { l: PA[st.id], n: 0, t: 12 };
  if (carry) { for (const k of ['score', 'kills', 'time', 'tips', 'maxCombo', 'hurts']) w[k] = carry[k]; Object.assign(w.hero, { hp: carry.hero.hp, heat: carry.hero.heat, ult: carry.hero.ult }); } Mus.play(st.song); if (!carry) banner('RUSH HOUR', 'They just keep boarding', '#ff5548', 2.2);
  w.tick = dt => {
    paTick(dt); if (w.over) return; gimmick(dt); const a = w.arena; if (w.boss || alive() > 0 || a.busy) return; a.wait -= dt; if (a.wait > 0) return;
    if (a.moved) { a.busy = 1; Wipe.go(() => startRush({ ...w, themes: w.themes + 1 })); return; }
    if (w.wave > 0 && w.wave % 2 === 0 && a.top !== w.wave) { a.top = w.wave; a.wait = .7; if (has('chz')) heal(w.hero, 'EXTRA CHEESE'); UI.toppings(id => { w.tops[id] = (w.tops[id] || 0) + 1; }); return; }
    w.wave++; a.wait = .8; if (w.wave % 5 === 0) { w.bossMul = .55 + w.wave * .045; bossIntro(st.boss, 300); return; }
    banner('WAVE ' + w.wave, pick(['Now boarding', 'All doors opening', 'Standing room only', 'Peak fare applies', 'Mind the everything']), '#ffd23f', 1.2); Snd.play('stamp'); if (W.props.length < 3) prop(rnd(-400, 400), { y: 0 }); const pool = Object.keys(COST).slice(0, 2 + floor(w.wave * .9)); let b = 3 + w.wave * 1.15; const L = []; while (b > 0 && L.length < (GLX ? 16 : 11)) { const t = pick(pool); L.push(t); b -= COST[t]; } pushWave(L, w.wave * .75, w.wave > 3 && w.wave % 3 === 0 ? 0 : -1);
  };
}

/* ---------- the Board Meeting: every boss, one pizza ---------- */
const BOARD = [0, 1, 2, 4, 5, 6];
function startBoss(carry) {
  const n = carry ? carry.n : 0, st = STAGES[BOARD[n]], w = newWorld(st, 'boss', { tops: carry ? carry.tops : { pine: 1, pep: 1 } }); w.n = n; w.done = n; w.lock = [-600, 600]; w.prog = 1; w.arena = { boss: 1, left: 0 }; w.plats.push({ x: -340, y: -118, w: 170 }, { x: 340, y: -118, w: 170 }); if (st.dark) w.lamps.push(-430, 0, 430); prop(-200); w.hero.x = -300;
  if (carry) { for (const k of ['score', 'kills', 'time', 'tips', 'maxCombo', 'hurts']) w[k] = carry[k]; w.hero.hp = min(8, carry.hero.hp + 2); w.hero.ult = carry.hero.ult; w.hero.heat = carry.hero.heat; } w.tick = dt => { if (!w.began) { w.began = 1; bossIntro(st.boss, 280); return; } if (!w.over) gimmick(dt); };
}
function nextBoss(w) { if (w.done >= BOARD.length) { w.over = 'win'; Snd.play('win'); setTimeout(() => { if (W === w) UI.results(w); }, 1400); return; } UI.toppings(id => { w.tops[id] = (w.tops[id] || 0) + 1; Wipe.go(() => startBoss({ ...w, n: w.done })); }); }

/* ---------- the Derby: one peel, three strikes, questionable pitches ---------- */
const PITCH = { ball: ['BASEBALL', 1], cabbage: ['CABBAGE', 1.05], clock: ['ALARM CLOCK', 1.2], rat: ['VOLUNTEER', 1.35], toaster: ['TOASTER', 1.5], bomb: ['LET IT GO!', 0] };
function startDerby(limit) {
  const w = newWorld(STAGES[2], 'derby'); w.hero.x = -290; w.fixCam = 1; cam.x = 30; w.lock = [-900, 900]; w.lock = null; w.outs = 0; w.n = 0; w.bestHit = 0; w.pit = null; w.fly = []; w.arm = -.5; w.gapT = 1.6; w.len = 9999; w.streak = 0; Mus.play('bronx'); banner('PIZZA AT THE BAT', 'Swing as it reaches the white line. Three strikes.', '#58c46a', 3); if (limit) w.limit = limit; if (portrait) w.hero.x = -210;
  const px = portrait ? 235 : 380; w.tick = dt => {
    const h = w.hero, hx = portrait ? -210 : -290; h.x = hx; h.vx = 0; h.face = 1; h.y = min(h.y, 0); h.dashT = 0; w.arm = damp(w.arm, w.wind ? -2.4 : .2, w.wind ? 12 : 9, dt); const zone = hx + 86;
    for (const f of w.fly) { f.t += dt; f.vy += 420 * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.rot += dt * 20; f.z = max(.25, 1 - f.t * .45); if (random() < .8) FX.add({ k: f.q > .8 ? 'fire' : 'puff', x: f.x, y: f.y, r: 9 * f.z, vx: 0, vy: 0, col: '#fff', life: .4 }); } w.fly = w.fly.filter(f => f.t < 1.7); if (w.over) return;
    if (w.limit && w.n >= w.limit && !w.pit && !w.wind) { if (!w.fly.length) { w.over = 'win'; w.finish(w); } return; }
    if (!w.pit && !w.wind) { w.gapT -= dt; if (w.gapT <= 0) { w.wind = .52; const r = random(); w.kind = w.n < 2 ? 'ball' : r < .4 ? 'ball' : r < .52 ? 'cabbage' : r < .63 ? 'clock' : r < .75 ? 'rat' : r < .85 ? 'toaster' : 'bomb'; Snd.play('tell'); } }
    else if (w.wind) { w.wind -= dt; if (w.wind <= 0) { w.wind = 0; const sp = min(1050, 430 + w.n * 22) * rnd(.86, 1.14); w.n++; w.pit = { k: w.kind, x: px - 40, y: -96, vx: -sp, rot: 0, c: w.n > 5 ? rnd(-1, 1) : 0, t: 0, ch: w.n > 8 && random() < .3 ? .45 : 0 }; Snd.play('swing', 3); } }
    const p = w.pit; if (p) { p.t += dt; const u = (px - p.x) / (px - zone); const k = p.ch && u > .45 && u < .7 ? .45 : 1; p.x += p.vx * k * dt; p.y = -96 + 42 * u + sin(clamp(u) * PI) * p.c * 62; p.rot -= dt * 18; const dx = p.x - zone;
      if (h.sw && h.swT >= h.sw.h[0] * .6 && h.swT < h.sw.h[1] && !h.batted && abs(dx) < 104) { h.batted = 1; if (p.k === 'bomb') { explode(p.x, p.y, 10, false); w.pit = null; w.gapT = 1; Post.red = 1; strikeOut(w, 'IT SAID LET IT GO'); return; } const q = clamp(1 - abs(dx - 4) / 100), d = Math.round((70 + q * q * 420 + (q > .86 ? 90 : 0)) * PITCH[p.k][1] * (1 + min(w.streak, 10) * .03)); w.pit = null; w.gapT = .85; w.score += d; w.bestHit = max(w.bestHit, d); w.fly.push({ ...p, t: 0, vx: 420 + q * 560, vy: -330 - q * 420, q, z: 1 }); const big = q > .86; w.streak = q > .5 ? w.streak + 1 : 0; w.combo = w.streak; w.comboT = 9; addHeat(q * 22); hitstop(big ? .2 : .08 + q * .06); if (big) { slowmo(.3, .5); Post.inv = .07; Post.shock(p.x, p.y, 1.4); Snd.play('crowd', 1.6); } shake(.25 + q * .5, 12); Snd.play('bat'); Snd.play('hit', q * 1.4, w.streak); if (p.k === 'rat') Snd.play('squeak'); if (p.k === 'clock') Snd.play('ding'); FX.star(p.x, p.y, 40 + q * 50, '#fff6d8'); FX.sparks(p.x, p.y, 10 + q * 18, HOT, 900, -.5, 1.4); FX.word(big ? pick(['MOONSHOT!', 'GOODBYE!', 'NEW JERSEY!']) : q > .5 ? 'CRACK!' : 'BLOOP', p.x + 60, -210, big ? 46 : 28, big ? '#ffd23f' : '#fff6e0', 1); FX.word(d + ' FT', p.x + 120, -160, 25, '#7ff0ff', 1.2); buzz(big ? 50 : 18); return; }
      if (p.x < hx - 90) { w.pit = null; w.gapT = .7; if (p.k === 'bomb') { FX.word('WISE.', h.x, -150, 26, '#8cff9a'); w.score += 60; Snd.play('coin', 6); } else strikeOut(w, pick(['STRIKE!', 'SWING, MAYBE?', 'THE GOOSE BOOED'])); } }
  };
  w.deco = t => {
    const zone = w.hero.x + 86; G.fillStyle = 'rgba(255,255,255,.9)'; G.fillRect(zone - 3, 2, 6, 40); G.globalAlpha = .22 + sin(t * 5) * .06; G.fillRect(zone - 3, -130, 6, 130); G.globalAlpha = 1; P.g = G; P.ell(px, 8, 90, 13, '#c98f5a', 0, 0); drawChar(px, 0, { sc: portrait ? 1 : 1.2, face: -1, r: 190, py: 90 }, () => BOSSRIG.closer({ arm: w.arm, ball: 0, kick: w.wind ? 1 : 0, tell: w.wind || 0 }, t)); if (w.wind) { P.text(PITCH[w.kind][0], px, -238, 17, w.kind === 'bomb' ? '#ff6d5a' : '#fff6e0'); drawPitch({ k: w.kind, x: px + 34, y: -170, rot: 0 }, t, .8); } if (w.pit) drawPitch(w.pit, t, 1); for (const f of w.fly) { dz(-.9 + f.z * 1.8); drawPitch(f, t, f.z); } dz(PLAY);
  };
}
function strikeOut(w, s) { w.outs++; w.streak = 0; w.combo = 0; w.hero.hp = 8 - w.outs; Snd.play('hurt'); shake(.4); FX.word(s, w.hero.x + 40, -170, 28, '#ff8f7a', 1.1); if (w.outs >= 3 && !w.limit) { w.over = 'win'; Snd.play('lose'); setTimeout(() => { if (W === w) UI.results(w); }, 1500); } }
function drawPitch(p, t, z) { const g = G; g.save(); g.translate(p.x, p.y); g.scale(z * 1.35, z * 1.35); g.rotate(p.rot); P.g = g; if (p.k === 'ball') { P.ell(0, 0, 12, 12, '#fff'); P.line([-6, -8, -3, 0, -6, 8], 2, '#e5383b'); P.line([6, -8, 3, 0, 6, 8], 2, '#e5383b'); } else if (p.k === 'cabbage') { P.ell(0, 0, 16, 15, '#7ad66e'); P.ell(3, 2, 10, 10, '#b9ec9a', 0, 1.6); P.line([-3, -10, 2, 10], 2, '#4f9a52'); } else if (p.k === 'clock') { P.ell(-8, -13, 6, 5, '#ffc63a'); P.ell(8, -13, 6, 5, '#ffc63a'); P.ell(0, 0, 14, 14, '#ff5548'); P.ell(0, 0, 10, 10, '#fff6e6', 0, 1.6); P.line([0, 0, 0, -7], 2); P.line([0, 0, 5, 2], 2); } else if (p.k === 'rat') { g.translate(0, 20); g.scale(.55, .55); RIG.rat({ id: 1, dizzy: p.t > 0 && p.z, pose: 'lunge', tell: 0 }, t); } else if (p.k === 'toaster') { P.box(-17, -12, 34, 24, 6, '#c9d4e6'); P.box(-10, -20, 8, 12, 2, '#c98a4c'); P.box(3, -20, 8, 12, 2, '#c98a4c'); P.box(-17, 4, 34, 5, 0, '#8f9fb8', 0); } else { glow(0, 0, 50, '#ff5a3a', .7); P.ell(0, 0, 14, 14, '#2b2238'); P.text('!', 0, 1, 17, '#ff6d5a'); P.limb(5, -12, 9, -20, 15, -18, 3, '#c98a4c', 2); P.ell(16, -19, 4, 4, '#ffd23f', 0, 0); } g.restore(); }
