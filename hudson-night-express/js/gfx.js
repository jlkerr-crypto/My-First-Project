'use strict';
/* gfx.js: the scene canvas, the WebGL finishing pass, the ink pen, glows and particles */
const FONT = '"Bungee","Arial Black",sans-serif', FONT2 = '"Barlow Condensed","Arial Narrow",sans-serif', INK = '#170d2b';
const mkCanvas = (w, h) => { const c = document.createElement('canvas'); c.width = max(1, ceil(w)); c.height = max(1, ceil(h)); return c; };
const cv = GLX ? { width: 2, height: 2 } : mkCanvas(2, 2), G = GLX ? GLX.scene : cv.getContext('2d', { alpha: false });
const hud = $('hud'), H = GLX ? GLX.hud : hud.getContext('2d'); if (GLX) hud.hidden = true;
let VW = 960, VH = 540, GY = 430, S = 1, HS = 1, portrait = false; // logical size, ground line, px per unit
/* ---------- stereo 3D ----------
   Every draw has a "pop": how far it sits in front of (+) or behind (-) the glass, as a percentage of view width per eye.
   Far is kept inside the distance between human eyes, so nobody's eyes are asked to point outwards. */
const T3 = { e: 0, second: false, get act() { return SET.s3 === 'sbs' && !portrait ? 1 : SET.s3 === 'ana' ? 2 : 0; }, full: false, get on() { return GLX ? this.act > 0 : this.e !== 0; } };
/* depth in 3D, nearest last. Scenery recedes from the play line back to FAR; everyone who shares the ground shares PLAY;
   hit words and flying bits stay under TOP; everything you read sits on one flat plane, HUDZ, in front of it all. */
const FAR = -1.05, PLAY = .2, WORDZ = .45, TOP = .6, HUDZ = .72; let Zc = PLAY;
const popOf = p => (p < 0 ? p * min(SET.depth, 1.15) : min(p * SET.depth, 3.4)) * VW * .01;
/* on the graphics chip depth is stored in each vertex; on the old path it is a sideways nudge per eye */
const ex = p => { if (GLX) { G.pop = T3.act ? popOf(p) * S : 0; return 0; } return T3.e ? -T3.e * popOf(p) : 0; };
const layerPop = p => (p > 1 ? .5 : FAR + (PLAY - FAR) * p);
const dz = p => { Zc = p; worldXf(); };
const cam = { x: 0, y: 0, zoom: 1, tz: 1, trauma: 0, kx: 0, ky: 0, rot: 0 };
const Q = { scale: 1, slow: 0, fast: 0 };

/* room taken by a phone's notch and home bar, in the picture's own units. Not used side by side: glasses have no notch */
const SAFE = { t: 0, r: 0, b: 0, l: 0 };
function resize() {
  if (scrollX || scrollY) scrollTo(0, 0); document.documentElement.style.setProperty('--app', $('app').clientHeight + 'px');
  const box = $('stage').getBoundingClientRect(), ch = max(160, box.height); let cw = max(200, box.width); T3.full = SET.s3 === 'sbs' && cw / ch > 2.9; if (T3.full) cw /= 2; const asp = cw / ch;
  portrait = asp < 1;
  if (asp >= 1) { VH = 540; VW = clamp(540 * asp, 700, 1260); if (asp < 1.3) { VW = 700; VH = 700 / asp; } } else { VW = 600; VH = 600 / asp; }
  const cs = getComputedStyle($('safe')), u = SET.s3 === 'sbs' && !portrait ? 0 : VH / ch; SAFE.t = (parseFloat(cs.paddingTop) || 0) * u; SAFE.r = (parseFloat(cs.paddingRight) || 0) * u; SAFE.l = (parseFloat(cs.paddingLeft) || 0) * u; SAFE.b = portrait ? 0 : (parseFloat(cs.paddingBottom) || 0) * u;
  GY = VH * (portrait ? .82 : .79);
  const dpr = min(devicePixelRatio || 1, 2.5), cap = (SET.s3 === 'off' ? [480, 640, 800] : [430, 540, 660])[SET.gfx], pxH = min(ch * dpr, portrait ? cap * 1.25 : cap) * Q.scale;
  S = pxH / VH; cv.width = Math.round(VW * S); cv.height = Math.round(VH * S);
  const gl = $('gl');
  if (GLX) { const oh = Math.round(min(ch * dpr, portrait ? 1250 : 1000)), ow = Math.round(oh * VW / VH); T3.vw = T3.act === 1 ? Math.round(ow * (T3.full ? 1 : .62)) : ow; gl.width = T3.act === 1 ? T3.vw * 2 : ow; gl.height = oh; HS = oh / VH; }
  else { T3.vw = T3.act === 1 ? Math.round(cv.width * (T3.full ? 1 : .68)) : cv.width; gl.width = T3.act === 1 ? T3.vw * 2 : cv.width; gl.height = cv.height;
  HS = min(ch * dpr, 1100) / VH; hud.width = Math.round(VW * HS * (T3.full ? 2 : 1)); hud.height = Math.round(VH * HS); }
  Post.size(); UI.stereo();
}

/* ---------- WebGL finishing pass ---------- */
const Post = {
  gl: null, shocks: [], flash: 0, inv: 0, ab: 0, red: 0, heat: 0,
  init() {
    const el = $('gl'), gl = GLX ? GLX.gl : el.getContext('webgl', { alpha: false, antialias: false, depth: false, powerPreference: 'high-performance' });
    if (!gl) { this.g2 = el.getContext('2d'); return; }
    this.gl = gl; el.addEventListener('webglcontextlost', e => { e.preventDefault(); location.reload(); });
    const vs = 'attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
    const mk = fs => { const pr = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, 'precision highp float;varying vec2 v;uniform sampler2D T;' + fs]]) { const sh = gl.createShader(t); gl.shaderSource(sh, s); gl.compileShader(sh); if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(sh)); gl.attachShader(pr, sh); } gl.bindAttribLocation(pr, 0, 'p'); gl.linkProgram(pr); const u = {}; for (let i = 0; i < gl.getProgramParameter(pr, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(pr, i).name.replace('[0]', ''); u[n] = gl.getUniformLocation(pr, n); } return { pr, u }; };
    this.pBright = mk('uniform vec2 px;void main(){vec3 c=(texture2D(T,v+px).rgb+texture2D(T,v-px).rgb+texture2D(T,v+vec2(px.x,-px.y)).rgb+texture2D(T,v+vec2(-px.x,px.y)).rgb)*.25;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(.62,1.,l),1.);}');
    this.pBlur = mk('uniform vec2 px;void main(){vec3 c=texture2D(T,v).rgb*.227;c+=(texture2D(T,v+px*1.385).rgb+texture2D(T,v-px*1.385).rgb)*.316;c+=(texture2D(T,v+px*3.231).rgb+texture2D(T,v-px*3.231).rgb)*.0703;gl_FragColor=vec4(c,1.);}');
    this.pMain = mk(`uniform sampler2D B;uniform vec4 K[4];uniform vec3 lift,gain;uniform float eye,fw,asp,t,ug,refl,rip,ab,flash,inv,red,heat,sat,bloom;
    float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
    void main(){vec2 u=v;
      for(int i=0;i<4;i++){vec4 k=K[i];if(k.w>0.){vec2 d=(u-k.xy)*vec2(asp,1.);float r=length(d);float w=smoothstep(.07,0.,abs(r-k.z))*k.w;u-=normalize(d+1e-5)*w*.035/vec2(asp,1.);}}
      u.x+=sin(u.y*46.+t*7.)*heat*.0011;
      vec2 c=(v-.5);float a=ab*(.4+dot(c,c)*3.);vec2 o=c*a*.03+vec2(a*.0016,0.);
      vec3 col=vec3(texture2D(T,u+o).r,texture2D(T,u).g,texture2D(T,u-o).b);
      if(u.y>ug&&refl>0.){float d=u.y-ug;vec2 m=vec2(u.x+(sin(d*rip+t*2.6)+sin(d*rip*.37-t*1.7))*.0022*(1.+d*9.),ug-d*1.75);vec3 r=texture2D(T,m).rgb;col=mix(col,max(col,r*.95),refl*(1.-smoothstep(0.,.24,d)));}
      vec3 b=texture2D(B,u).rgb;col+=b*bloom;
      float l=dot(col,vec3(.3,.59,.11));col=mix(vec3(l),col,sat);col=col*gain+lift*(1.-l);
      col=mix(col,col*col*(3.-2.*col),.22);
      float vg=dot(c*vec2(.95,1.05),c*vec2(.95,1.05));col*=1.-vg*.62;
      col+=vec3(.9,.06,.03)*red*smoothstep(.12,.62,length(c));
      float g=h(floor(v*vec2(asp,1.)*430.)+floor(t*14.)*.17)-.5;col+=g*.028;
      col=mix(col,vec3(1.,.97,.88),flash);
      if(inv>0.){float q=step(.34,dot(col,vec3(.3,.59,.11)));col=mix(col,mix(vec3(1.,.93,.78),vec3(.09,.04,.17),q),inv);}
      if(eye!=0.)col*=smoothstep(fw*.4,fw,eye<0.?v.x:1.-v.x);
      gl_FragColor=vec4(col,1.);}`);
    const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const tex = () => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); for (const [k, x] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, x); return t; };
    if (GLX) { this.ms = gl.createFramebuffer(); this.rb = gl.createRenderbuffer(); this.sf = gl.createFramebuffer(); this.nms = min(4, gl.getParameter(gl.MAX_SAMPLES)); }
    this.scene = tex(); this.a = { t: tex(), f: gl.createFramebuffer() }; this.b = { t: tex(), f: gl.createFramebuffer() };
  },
  size() {
    const gl = this.gl; if (!gl) return; if (GLX) { gl.bindTexture(gl.TEXTURE_2D, this.scene); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, cv.width, cv.height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); gl.bindFramebuffer(gl.FRAMEBUFFER, this.sf); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this.scene, 0); gl.bindRenderbuffer(gl.RENDERBUFFER, this.rb); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, SET.gfx > 0 ? this.nms : 0, gl.RGBA8, cv.width, cv.height); gl.bindFramebuffer(gl.FRAMEBUFFER, this.ms); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, this.rb); } this.bw = max(8, cv.width >> 2); this.bh = max(8, cv.height >> 2);
    for (const o of [this.a, this.b]) { gl.bindTexture(gl.TEXTURE_2D, o.t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, this.bw, this.bh, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); gl.bindFramebuffer(gl.FRAMEBUFFER, o.f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, o.t, 0); }
  },
  shock(x, y, w = 1) { const p = toScreen(x, y); if (this.shocks.length > 3) this.shocks.shift(); this.shocks.push({ x: p[0] / VW, y: p[1] / VH, r: .01, w: w * (SET.shake / 10) }); },
  step(dt) { for (const s of this.shocks) { s.r += dt * 1.5; s.w -= dt * 2.1 * max(.5, s.w); } this.shocks = this.shocks.filter(s => s.w > .02); this.flash = max(0, this.flash - dt * 5); this.inv = max(0, this.inv - dt); this.ab = damp(this.ab, 0, 6, dt); this.red = damp(this.red, 0, 4, dt); },
  draw(t, L) {
    const gl = this.gl; if (!gl) { this.g2.drawImage(cv, 0, 0); return; }
    const use = p => gl.useProgram(p.pr), go = (f, w, h) => { gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.viewport(0, 0, w, h); gl.drawArrays(gl.TRIANGLES, 0, 3); };
    if (GLX) { gl.bindFramebuffer(gl.FRAMEBUFFER, this.ms); gl.viewport(0, 0, cv.width, cv.height); const c = GLX.sh.col(L.sky); gl.clearColor(c[0], c[1], c[2], 1); gl.clear(gl.COLOR_BUFFER_BIT); G.replay(T3.e, false); gl.bindFramebuffer(gl.READ_FRAMEBUFFER, this.ms); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, this.sf); gl.blitFramebuffer(0, 0, cv.width, cv.height, 0, 0, cv.width, cv.height, gl.COLOR_BUFFER_BIT, gl.NEAREST); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.scene); }
    else { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.scene); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, cv); }
    const w = this.bw, h = this.bh, bl = SET.gfx > 0;
    if (bl) {
      // the framebuffer is upside down against v, so each pass flips; an even number of passes keeps it upright
      use(this.pBright); gl.uniform2f(this.pBright.u.px, 1 / cv.width, 1 / cv.height); go(this.a.f, w, h);
      use(this.pBlur); gl.bindTexture(gl.TEXTURE_2D, this.a.t); gl.uniform2f(this.pBlur.u.px, 1.6 / w, 0); go(this.b.f, w, h);
      gl.bindTexture(gl.TEXTURE_2D, this.b.t); gl.uniform2f(this.pBlur.u.px, 0, 1.6 / h); go(this.a.f, w, h);
      gl.bindTexture(gl.TEXTURE_2D, this.a.t); gl.uniform2f(this.pBlur.u.px, 3.4 / w, 3.4 / h); go(this.b.f, w, h);
    }
    const u = this.pMain.u; use(this.pMain); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, this.b.t); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.scene);
    gl.uniform1i(u.T, 0); gl.uniform1i(u.B, 1); const k = new Float32Array(16); this.shocks.forEach((s, i) => k.set([s.x, s.y, s.r, max(0, s.w)], i * 4)); gl.uniform4fv(u.K, k);
    const fl = SET.flash ? 1 : .25; gl.uniform3fv(u.lift, L.lift || [0, 0, 0]); gl.uniform3fv(u.gain, L.gain || [1, 1, 1]);
    const f = { eye: T3.act === 1 ? T3.e : 0, fw: .02 * SET.depth, asp: VW / VH, t: t % 1000, ug: L.ug, refl: L.refl || 0, rip: L.rip || 120, ab: this.ab * (T3.e ? .2 : 1), flash: clamp(this.flash) * fl, inv: this.inv > 0 && SET.flash ? 1 : 0, red: max(this.red, L.low || 0), heat: this.heat, sat: L.sat || 1.08, bloom: bl ? L.bloom || .75 : 0 };
    for (const n in f) if (u[n]) gl.uniform1f(u[n], f[n]);
    if (T3.e && T3.act === 1) { gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport((T3.e > 0) !== SET.swap ? T3.vw : 0, 0, T3.vw, $('gl').height); gl.drawArrays(gl.TRIANGLES, 0, 3); }
    else { if (T3.e) gl.colorMask(T3.e < 0, T3.e > 0, T3.e > 0, true); go(null, $('gl').width, $('gl').height); gl.colorMask(true, true, true, true); }
  }
};

/* ---------- camera ---------- */
function toScreen(x, y) { return [(x - cam.x) * cam.zoom + VW / 2, (y - cam.y) * cam.zoom + GY]; }
function worldXf(g = G, p = 1) { const z = S * cam.zoom; g.setTransform(z, 0, 0, z, S * (VW / 2 + cam.sx + ex(Zc)) - cam.x * z * p, S * (GY + cam.sy) - cam.y * z); }
const inView = (x, r = 120) => abs(x - cam.x) < VW / 2 / cam.zoom + r;

/* ---------- ink pen: every character is made with these few strokes, so the whole cast matches ---------- */
const P = {
  g: null, w: 3.1, vs: 0, i: 0,
  /* relief: parts are inked back to front, so each one is nudged a hair closer than the last */
  relief(v) { this.i = 0; if (GLX) { this.vs = T3.act ? popOf(v) * S : 0; this.base = G.pop; } else this.vs = T3.e ? ex(v) * S : 0; },
  up(g) { if (!this.vs) return null; if (g.isGL) { g.pop = this.base + this.vs * (.7 - Math.exp(-this.i++ / 17)); return null; } const m = g.getTransform(), d = this.vs * (.7 - Math.exp(-this.i++ / 17)); m.e += d; g.setTransform(m); m.e -= d; return m; },
  shape(col, path, w = this.w) { const g = this.g, m = this.up(g); g.beginPath(); path(g); if (w) { g.lineWidth = w * 2; g.strokeStyle = INK; g.lineJoin = 'round'; g.lineCap = 'round'; g.stroke(); } g.fillStyle = col; g.fill(); if (m) g.setTransform(m); },
  ell(x, y, rx, ry, col, rot = 0, w = this.w) { this.shape(col, g => g.ellipse(x, y, abs(rx), abs(ry), rot, 0, TAU), w); },
  box(x, y, w, h, r, col, lw = this.w) { this.shape(col, g => g.roundRect(x, y, w, h, r), lw); },
  poly(a, col, w = this.w) { this.shape(col, g => { g.moveTo(a[0], a[1]); for (let i = 2; i < a.length; i += 2) g.lineTo(a[i], a[i + 1]); g.closePath(); }, w); },
  limb(x1, y1, cx, cy, x2, y2, w, col, ink = 2.8) { const g = this.g, m = this.up(g); g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(x1, y1); g.quadraticCurveTo(cx, cy, x2, y2); if (ink) { g.strokeStyle = INK; g.lineWidth = w + ink * 2; g.stroke(); } g.strokeStyle = col; g.lineWidth = w; g.stroke(); if (m) g.setTransform(m); },
  line(a, w, col = INK) { const g = this.g, m = this.up(g); g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(a[0], a[1]); for (let i = 2; i < a.length; i += 2) g.lineTo(a[i], a[i + 1]); g.strokeStyle = col; g.lineWidth = w; g.stroke(); if (m) g.setTransform(m); },
  text(s, x, y, sz, col, al = 'center', f = FONT) { const g = this.g, m = this.up(g); g.font = `${sz}px ${f}`; g.textAlign = al; g.textBaseline = 'middle'; g.fillStyle = col; if (this.flip) { g.save(); g.translate(x, y); g.scale(-1, 1); g.fillText(s, 0, 0); g.restore(); } else g.fillText(s, x, y); if (m) g.setTransform(m); },
  /* one eye style for everyone: white, big pupil, heavy brow that carries the mood */
  eye(x, y, r, o = {}) {
    if (o.lt && (o.x || o.pain || o.glee || o.shut)) this.ell(x, y, r, r * 1.05, '#fffaf0', 0, 0);
    if (o.x) { this.line([x - r * .7, y - r * .7, x + r * .7, y + r * .7], 3.4); this.line([x + r * .7, y - r * .7, x - r * .7, y + r * .7], 3.4); return; }
    if (o.pain) { const s = o.pain; this.line([x - r * .7 * s, y - r * .7, x + r * .55 * s, y, x - r * .7 * s, y + r * .7], 3.4); return; }
    if (o.glee) { this.line([x - r, y + r * .3, x, y - r * .5, x + r, y + r * .3], 3.2); return; }
    if (o.fear) { o = { ...o, p: .24, mad: o.mad === undefined ? undefined : -o.mad * .8, lx: (o.lx || 0) + sin(performance.now() * .05) * .25 }; r *= 1.12; }
    if (o.shut) { this.line([x - r, y, x, y + r * .45, x + r, y], 3); return; }
    this.ell(x, y, r * .86, r, '#fffaf0', 0, 2.3); const lx = (o.lx || 0) * r * .32, ly = (o.ly || 0) * r * .3;
    this.ell(x + lx, y + ly, r * (o.p || .46), r * (o.p || .46) * 1.15, o.col || INK, 0, 0); this.ell(x + lx + r * .16, y + ly - r * .2, r * .15, r * .15, '#fff', 0, 0);
    if (o.mad !== undefined) { const m = o.mad * r * .75; this.line([x - r * 1.15, y - r * .95 - m * .55, x + r * 1.15, y - r * .95 + m], r * .42); }
  }
};
const SA = mkCanvas(1100, 1100), SB = mkCanvas(1100, 1100); SA.g = SA.getContext('2d'); SB.g = SB.getContext('2d');
let LIT = { rim: '#ffd27a', rx: 1, shade: 'rgba(40,14,80,.42)', key: 'rgba(255,220,160,.16)' };
/* draws a character to a scratch sheet, then lights it: shadow from below, key from above, rim on the lit edge */
function drawChar(x, y, o, fn) {
  if (!o.force && !inView(x, 220)) return; if (GLX) { charGL(x, y, o, fn); return; }
  const k = S * cam.zoom * (o.sc || 1), R = min(545, ceil((o.r || 85) * k) + 8), n = R * 2, a = SA.g, py = o.py || 40;
  a.setTransform(1, 0, 0, 1, 0, 0); a.globalCompositeOperation = 'source-over'; a.globalAlpha = 1; a.clearRect(0, 0, n + 2, n + 2);
  a.translate(R, R); if (o.rot) a.rotate(o.rot); a.scale(k * (o.sx || 1) * (o.face || 1), k * (o.sy || 1)); a.translate(0, py); if (o.sk) a.transform(1, 0, o.sk * (o.face || 1), 1, 0, 0); P.g = a; P.flip = o.face < 0; const kv = P.vs, ki = P.i; P.relief(o.vol || .42); fn(); P.vs = kv; P.i = ki; P.flip = false;
  a.setTransform(1, 0, 0, 1, 0, 0); a.globalCompositeOperation = 'source-atop';
  const gr = a.createLinearGradient(R - R * .35 * LIT.rx, R * .3, R + R * .1, R * 1.75); gr.addColorStop(0, LIT.key); gr.addColorStop(.42, 'rgba(0,0,0,0)'); gr.addColorStop(1, LIT.shade); a.fillStyle = gr; a.fillRect(0, 0, n, n);
  if (o.tint) { a.fillStyle = o.tint; a.fillRect(0, 0, n, n); }
  if (o.flash > 0) { a.globalAlpha = clamp(o.flash); a.fillStyle = o.fcol || '#fffbe8'; a.fillRect(0, 0, n, n); a.globalAlpha = 1; }
  const z = cam.zoom, px = (x - cam.x) * z + VW / 2 + cam.sx + ex(Zc), sy0 = o.sy || 1, pyy = (y - cam.y) * z + GY + cam.sy - py * (o.sc || 1) * z * (o.keep ? 1 : sy0);
  const dx = px * S - R, dy = pyy * S - R; G.setTransform(1, 0, 0, 1, 0, 0); G.globalAlpha = o.alpha === undefined ? 1 : o.alpha; G.drawImage(SA, 0, 0, n, n, dx, dy, n, n);
  if (SET.gfx > 0 && !(o.flash > .5)) {
    const b = SB.g, q = 2.6 * S * z * min(1.7, o.sc || 1); b.setTransform(1, 0, 0, 1, 0, 0); b.globalCompositeOperation = 'source-over'; b.clearRect(0, 0, n + 2, n + 2); b.drawImage(SA, 0, 0, n, n, 0, 0, n, n);
    b.globalCompositeOperation = 'source-in'; b.fillStyle = o.rim || LIT.rim; b.fillRect(0, 0, n, n); b.globalCompositeOperation = 'destination-out'; b.drawImage(SA, 0, 0, n, n, -q * LIT.rx, q * .8, n, n);
    G.drawImage(SB, 0, 0, n, n, dx, dy, n, n);
  }
  G.globalAlpha = 1; worldXf();
}

/* the same character, straight to triangles */
function charGL(x, y, o, fn) {
  const z = cam.zoom, k = S * z * (o.sc || 1), py = o.py || 40, sy0 = o.sy || 1, R = (o.r || 85) * k, X = ((x - cam.x) * z + VW / 2 + cam.sx) * S, Y = ((y - cam.y) * z + GY + cam.sy - py * (o.sc || 1) * z * sy0) * S; ex(Zc);
  const al = o.alpha === undefined ? 1 : o.alpha, n = ceil(R * 2) + 8, bp = G.pop, lay = al < .99 ? G.layerStart(n) : null, v0 = G.nv, i0 = G.ni, f = o.face || 1;
  G.save(); G.setTransform(1, 0, 0, 1, X, Y); if (o.rot) G.rotate(o.rot); G.scale(k * (o.sx || 1) * f, k * sy0); G.translate(0, py); if (o.sk) G.transform(1, 0, o.sk * f, 1, 0, 0);
  const dx = R * (.1 + .35 * LIT.rx), dy = R * 1.45, d2 = dx * dx + dy * dy; G.lit = [X - R * .35 * LIT.rx, Y - R * .7, dx / d2, dy / d2]; const kv = P.vs, ki = P.i, kb = P.base; P.g = G; P.flip = f < 0; P.relief(o.vol || .42); fn(); P.vs = kv; P.i = ki; P.base = kb; P.flip = false; G.lit = null; G.restore();
  const q = 2.5 * S * z * min(1.7, o.sc || 1); G.finish(v0, i0, { tint: o.tint, flash: o.flash, fcol: o.fcol || '#fffbe8', rim: SET.gfx > 0 ? o.rim || LIT.rim : null, dx: q * LIT.rx, dy: -q * .8 }); G.pop = bp; if (lay) G.layerEnd(lay, X - n / 2, Y - n / 2, n, al); worldXf();
}

/* ---------- glows ---------- */
const glowC = {};
function glow(x, y, r, col, a = 1, g = G) {
  let c = glowC[col]; if (!c) { c = glowC[col] = mkCanvas(128, 128); c.small = true; const q = c.getContext('2d'), gr = q.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, col); gr.addColorStop(.25, col + '99'); gr.addColorStop(.6, col + '2a'); gr.addColorStop(1, col + '00'); q.fillStyle = gr; q.fillRect(0, 0, 128, 128); }
  g.globalCompositeOperation = 'lighter'; g.globalAlpha = clamp(a); g.drawImage(c, x - r, y - r, r * 2, r * 2); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
}

/* ---------- particles ---------- */
let parts = [];
const FX = {
  add(o) { if (T3.second) return o; const Z = { bit: [PLAY, 2.4], spark: [PLAY, 2.6], star: [PLAY, .5], feather: [PLAY, .8], puff: [PLAY, .3], steam: [PLAY, 0], fire: [PLAY, .3], word: [WORDZ, 0], num: [WORDZ, 0], ring: [PLAY, .3], line: [PLAY, 0] }[o.k] || [PLAY, 0]; o.z = Z[0]; o.vz = rnd(Z[1]); if (parts.length > (SET.gfx > 0 ? GLX ? 900 : 460 : 260)) parts.shift(); o.t = 0; o.life = o.life || .5; o.vx = o.vx || 0; o.vy = o.vy || 0; o.rot = o.rot || 0; parts.push(o); return o; },
  sparks(x, y, n, col, sp = 520, dir = null, spread = PI) { for (let i = 0; i < n; i++) { const a = dir === null ? rnd(TAU) : dir + rnd(-spread, spread) * .5, v = rnd(.3, 1) * sp; this.add({ k: 'spark', x, y, vx: cos(a) * v, vy: sin(a) * v, col: Array.isArray(col) ? pick(col) : col, w: rnd(2, 5), life: rnd(.14, .38), drag: 5, gr: 500 }); } },
  puff(x, y, n = 5, col = '#fff1d6', sp = 90, r = 11) { for (let i = 0; i < n; i++) this.add({ k: 'puff', x: x + rnd(-8, 8), y: y + rnd(-6, 3), vx: rnd(-sp, sp), vy: rnd(-sp * .7, 0), r: rnd(r * .5, r), col, life: rnd(.25, .55), drag: 4 }); },
  bits(x, y, n, cols, sp = 330) { for (let i = 0; i < n; i++) this.add({ k: 'bit', x, y, vx: rnd(-sp, sp), vy: rnd(-sp * 1.4, -40), w: rnd(4, 11), h: rnd(3, 8), col: pick(cols), life: rnd(.6, 1.2), gr: 1300, rot: rnd(TAU), vr: rnd(-14, 14), bounce: 1 }); },
  feathers(x, y, n, col) { for (let i = 0; i < n; i++) this.add({ k: 'feather', x, y, vx: rnd(-240, 240), vy: rnd(-260, 30), col, r: rnd(6, 12), life: rnd(.8, 1.7), drag: 3.2, gr: 130, rot: rnd(TAU), vr: rnd(-5, 5) }); },
  ring(x, y, r, col = '#fff6d8', life = .28, w = 9) { this.add({ k: 'ring', x, y, r, col, life, w }); },
  star(x, y, r, col = '#fff6d8') { this.add({ k: 'star', x, y, r, col, life: .13, rot: rnd(TAU) }); },
  word(s, x, y, sz = 30, col = '#ffd23f', life = .75) { for (let i = 0; i < 3; i++) for (const q of parts) if (q.k === 'word' && q.t < q.life * .7 && abs(q.x - x) < 170 && abs(q.y - y) < (q.sz + sz) * .5) y = q.y - (q.sz + sz) * .56; this.add({ k: 'word', s, x, y, vx: 0, vy: -95, sz, col, life, rot: rnd(-.2, .2), drag: 3 }); },
  num(n, x, y, big) { this.add({ k: 'num', s: '' + n, x: x + rnd(-14, 14), y, vx: rnd(-50, 50), vy: -270, sz: big ? 27 : 17, col: big ? '#ffd23f' : '#fff6e0', life: .62, gr: 620 }); },
  fire(x, y, n = 1, s = 1) { for (let i = 0; i < n; i++) this.add({ k: 'fire', x: x + rnd(-6, 6) * s, y: y + rnd(-6, 6) * s, vx: rnd(-26, 26), vy: rnd(-130, -40) * s, r: rnd(5, 11) * s, life: rnd(.22, .5) }); },
  steam(x, y) { this.add({ k: 'steam', x, y, vx: rnd(-8, 8), vy: rnd(-46, -22), r: rnd(4, 7), life: rnd(.7, 1.2) }); },
  step(dt, floorY) {
    for (const p of parts) {
      p.t += dt; if (p.drag) { const d = Math.exp(-p.drag * dt); p.vx *= d; p.vy *= d; } if (p.gr) p.vy += p.gr * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.vr) p.rot += p.vr * dt;
      if (p.bounce && floorY && p.vy > 0) { const f = floorY(p.x); if (f !== null && p.y > f - 3) { p.y = f - 3; p.vy *= -.42; p.vx *= .6; p.vr *= .5; } }
    }
    parts = parts.filter(p => p.t < p.life);
  },
  draw(g, words) {
    for (const p of parts) {
      const isW = p.k === 'word' || p.k === 'num'; if (words === 2 ? p.k !== 'steam' : isW !== words || p.k === 'steam') continue; /* steam goes in its own pass, behind the courier */ const u = p.t / p.life, q = 1 - u; if (T3.on) { const raw = p.z + p.vz * p.t; Zc = min(TOP, raw); worldXf(g); const k = 1 + max(0, raw - .7) * .4; if (!isW && k > 1.02) { g.translate(p.x, p.y); g.scale(k, k); g.translate(-p.x, -p.y); } }
      switch (p.k) {
        case 'spark': { const l = .034; g.strokeStyle = p.col; g.lineWidth = p.w * q; g.lineCap = 'round'; g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.x - p.vx * l, p.y - p.vy * l); g.stroke(); break; }
        case 'puff': g.fillStyle = p.col; g.globalAlpha = q * .85; g.beginPath(); g.arc(p.x, p.y, p.r * (.6 + u), 0, TAU); g.fill(); g.globalAlpha = 1; break;
        case 'steam': g.fillStyle = '#fff'; g.globalAlpha = q * .28 * min(1, u * 6); g.beginPath(); g.arc(p.x + sin(p.t * 5 + p.y * .1) * 4, p.y, p.r * (.7 + u * 1.5), 0, TAU); g.fill(); g.globalAlpha = 1; break;
        case 'fire': g.globalCompositeOperation = 'lighter'; g.fillStyle = u < .3 ? '#ffd75a' : u < .6 ? '#ff8a1f' : '#c93312'; g.globalAlpha = q * .8; g.beginPath(); g.arc(p.x, p.y, p.r * q + 1, 0, TAU); g.fill(); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; break;
        case 'bit': g.save(); g.translate(p.x, p.y); g.rotate(p.rot); g.globalAlpha = min(1, q * 3); g.fillStyle = INK; g.fillRect(-p.w / 2 - 1.8, -p.h / 2 - 1.8, p.w + 3.6, p.h + 3.6); g.fillStyle = p.col; g.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); g.restore(); break;
        case 'feather': g.save(); g.translate(p.x, p.y); g.rotate(p.rot + sin(p.t * 6) * .5); g.globalAlpha = min(1, q * 2); g.fillStyle = p.col; g.beginPath(); g.ellipse(0, 0, p.r, p.r * .34, 0, 0, TAU); g.fill(); g.strokeStyle = INK; g.lineWidth = 1.4; g.stroke(); g.restore(); break;
        case 'ring': g.strokeStyle = p.col; g.lineWidth = p.w * q; g.globalAlpha = q; g.beginPath(); g.arc(p.x, p.y, p.r * easeOut(u) + 4, 0, TAU); g.stroke(); g.globalAlpha = 1; break;
        case 'star': g.save(); g.translate(p.x, p.y); g.rotate(p.rot); for (const [c, m] of [[INK, 1.22], [p.col, 1], ['#fff', .55]]) { g.fillStyle = c; g.beginPath(); for (let i = 0; i < 16; i++) { const r = p.r * m * (i % 2 ? .36 : i % 4 ? .78 : 1.1) * (1.15 - u * .5); g.lineTo(cos(i * TAU / 16) * r, sin(i * TAU / 16) * r); } g.fill(); } g.restore(); break;
        case 'line': g.strokeStyle = p.col; g.globalAlpha = q * (p.a || .5); g.lineWidth = p.w; g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.x + p.len, p.y); g.stroke(); g.globalAlpha = 1; break;
        case 'word': case 'num': { const z = p.k === 'word' ? (u < .16 ? easeBack(u / .16) : 1) : (u < .12 ? 1.6 - u * 5 : 1); g.save(); g.translate(p.x, p.y); g.rotate(p.rot); g.scale(z, z); g.globalAlpha = min(1, q * 4); g.font = `${p.sz}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = p.sz * .3; g.strokeStyle = INK; g.strokeText(p.s, 0, p.k === 'word' ? 3 : 0); g.fillStyle = p.col; g.fillText(p.s, 0, 0); g.restore(); break; }
      }
    }
    if (T3.on) dz(PLAY);
  }
};
function shake(a, dx = 0, dy = 0) { cam.trauma = min(1, cam.trauma + a); cam.kx += dx; cam.ky += dy; }

/* ---------- the pizza, used by the HUD, menus and pick-ups ---------- */
function pizzaSlice(g, r, a0, a1, o = {}) {
  const w = (col, rr, ins = 0) => { g.fillStyle = col; g.beginPath(); const m = (a0 + a1) / 2; g.moveTo(cos(m) * ins, sin(m) * ins); g.arc(0, 0, rr, a0 + (ins ? .06 : 0), a1 - (ins ? .06 : 0)); g.closePath(); g.fill(); };
  if (o.ghost) { g.globalAlpha = .4; w('#5b4a74', r); w('#2a1c44', r * .93, 3); g.globalAlpha = 1; return; }
  w(INK, r * 1.07); w('#c9772b', r); w('#e8a040', r * .95, 2); w('#d9342b', r * .84, 3); w(o.hot ? '#ffe07a' : '#ffcf4a', r * .8, 4);
  const m = (a0 + a1) / 2, pp = (d, an, q) => { g.fillStyle = '#a81e24'; g.beginPath(); g.arc(cos(an) * d, sin(an) * d, q, 0, TAU); g.fill(); g.fillStyle = '#e2483a'; g.beginPath(); g.arc(cos(an) * d - q * .15, sin(an) * d - q * .15, q * .72, 0, TAU); g.fill(); };
  pp(r * .6, m - .13, r * .125); pp(r * .36, m + .1, r * .09); g.fillStyle = '#4fae4a'; g.beginPath(); g.ellipse(cos(m + .2) * r * .66, sin(m + .2) * r * .66, r * .07, r * .035, m, 0, TAU); g.fill();
}
function pizza(g, x, y, r, n, o = {}) { g.save(); g.translate(x, y); if (o.rot) g.rotate(o.rot); for (let i = 0; i < 8; i++) { const a = -PI / 2 + i * TAU / 8; pizzaSlice(g, r, a, a + TAU / 8, { ghost: i >= n, hot: o.hot }); } g.restore(); }
