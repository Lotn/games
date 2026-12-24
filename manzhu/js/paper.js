// 紙：可以撕的票根。紙當成硬的薄片算：不會伸長，一次只沿一條線彎，畫在最上層的一張透明畫布上。
// 用法：new Tear({ btn, draw, top, audio, calm, free })。btn 是票根按鈕（裡面有一張 canvas），top 是它上面連著的那張票。
const PITCH = 13, HOLE = 4.6, LIP = 6, CAM = 1700;
const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, rnd = (a, b) => a + Math.random() * (b - a);
let stage = null;
function getStage() {                      // 共用一張 WebGL 畫布，用到才開
  if (stage) return stage.gl ? stage : null; const cv = document.createElement('canvas'); cv.id = 'tear'; cv.setAttribute('aria-hidden', 'true'); document.body.append(cv);
  const gl = cv.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: true, preserveDrawingBuffer: !!window.__manual }); stage = { cv, gl }; if (!gl) return null;
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; }, pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, `attribute vec3 p;attribute vec4 q;uniform vec2 s;uniform vec4 o;varying vec4 v;varying float d;void main(){vec3 a=p;a.xy+=o.xy+o.z*max(a.z,0.);float k=${CAM}./(${CAM}.-a.z);vec2 c=s*.5+(a.xy-s*.5)*k;gl_Position=vec4(c.x/s.x*2.-1.,1.-c.y/s.y*2.,-a.z/3000.,1.);v=q;}`));
  gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, `precision mediump float;varying vec4 v;uniform sampler2D t;uniform vec4 m;void main(){if(m.x>1.5){gl_FragColor=vec4(v.rgb*v.a,v.a);return;}vec4 c=texture2D(t,v.xy);float a=c.a*v.w;if(a<.04)discard;if(m.x>.5){gl_FragColor=vec4(0.,0.,0.,a*m.y);return;}vec3 k=c.rgb/max(c.a,.001);if(!gl_FrontFacing)k=mix(vec3(.93,.885,.79),k,.07);gl_FragColor=vec4(k*v.z,1.)*a;}`));
  gl.linkProgram(pr); gl.useProgram(pr); const u = n => gl.getUniformLocation(pr, n), at = n => gl.getAttribLocation(pr, n);
  Object.assign(stage, { u: { s: u('s'), o: u('o'), m: u('m') }, p: at('p'), q: at('q'), bp: gl.createBuffer(), bi: gl.createBuffer(), tex: gl.createTexture() }); gl.enableVertexAttribArray(stage.p); gl.enableVertexAttribArray(stage.q); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthFunc(gl.LEQUAL); return stage;
}
// 上緣（和下緣）打半圓孔。holes 顆，孔和孔之間是還連著的紙
export const holesOf = w => Math.max(6, Math.round(w / PITCH));
export function perforate(g, w, y, n = holesOf(w)) { g.save(); g.globalCompositeOperation = 'destination-out'; g.beginPath(); for (let i = 0; i < n; i++) { const x = (i + .5) * w / n; g.moveTo(x + HOLE, y); g.arc(x, y, HOLE, 0, 7); } g.fill(); g.restore(); }

export class Tear {
  constructor(o) {
    this.o = o; this.cv = o.btn.querySelector('canvas') || o.btn.appendChild(document.createElement('canvas')); this.state = 'idle'; this.lean = { x: 0, y: 0, r: 0, vx: 0, vy: 0, vr: 0 }; this.bits = [];
    const b = o.btn; b.style.touchAction = 'none';
    b.addEventListener('pointerdown', e => { if (b.disabled || e.button > 0 || this.finger || !['idle', 'hang'].includes(this.state)) return; e.preventDefault(); b.focus({ focusVisible: false }); try { b.setPointerCapture(e.pointerId); } catch { } this.finger = { id: e.pointerId, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, t: performance.now(), far: 0 }; o.audio?.resume(); });
    b.addEventListener('pointermove', e => { const f = this.finger; if (!f || f.id !== e.pointerId) return; f.x = e.clientX; f.y = e.clientY; f.far = Math.max(f.far, Math.hypot(f.x - f.x0, f.y - f.y0)); if (f.far > 6 && !f.on) { f.on = 1; this.begin(f.x0, f.y0); } });
    const up = e => { const f = this.finger; if (!f || f.id !== e.pointerId) return; this.finger = null; if (!f.on && e.type === 'pointerup') { this.tapped = performance.now(); this.auto(f.x0); } else if (this.state === 'pull') this.letGo(); };
    b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up);
    b.addEventListener('click', e => { e.preventDefault(); if (performance.now() - (this.tapped || -999) > 700 && !this.finger && (this.state === 'idle' || (this.state === 'hang' && !e.detail))) this.auto(); });   // 鍵盤和輔助工具
  }
  // 重畫票根，回到還沒撕的樣子
  reset() {
    this.stop(); const { btn, top } = this.o, w = btn.offsetWidth, h = btn.offsetHeight; if (!w) return; const k = Math.min(3, Math.max(2, devicePixelRatio || 1)); this.w = w; this.h = h; this.k = k; this.n = holesOf(w); const c = this.cv; c.width = Math.round(w * k); c.height = Math.round((h + LIP) * k); c.style.cssText = `position:absolute;left:0;top:${-LIP}px;width:${w}px;height:${h + LIP}px`;
    const g = c.getContext('2d'); g.setTransform(k, 0, 0, k, 0, LIP * k); g.clearRect(0, -LIP, w, h + LIP); this.o.draw(g, w, h); g.globalCompositeOperation = 'source-over'; perforate(g, w, 0, this.n); g.clearRect(0, -LIP, w, LIP); c.style.visibility = ''; this.state = 'idle'; Object.assign(this.lean, { x: 0, y: 0, r: 0, vx: 0, vy: 0, vr: 0 }); if (top) { top.style.transform = ''; this.fringe(true); }
  }
  stop() { cancelAnimationFrame(this.raf); this.raf = 0; if (this.on && stage?.gl) { stage.gl.clearColor(0, 0, 0, 0); stage.gl.clear(16640); stage.cv.style.display = 'none'; } this.on = false; this.state = 'idle'; this.bits.length = 0; this.finger = null; this.path = null; }
  // 票身下緣撕開後留的毛邊
  fringe(clear) {
    let f = this.fr; const { top } = this.o; if (!f) { f = this.fr = document.createElement('canvas'); f.setAttribute('aria-hidden', 'true'); top.append(f); } f.style.cssText = `position:absolute;left:0;bottom:-5px;width:100%;height:9px;pointer-events:none`; if (clear) { f.width = this.w * this.k; f.height = 9 * this.k; f.getContext('2d').setTransform(this.k, 0, 0, this.k, 0, 0); }
  }
  fray(i) { const g = this.fr?.getContext('2d'); if (!g) return; const x = i * this.w / this.n; g.fillStyle = '#efe4ca'; for (let j = 0; j < 5; j++) { const a = x + rnd(-2.2, 2.2), l = rnd(1, 4.6); g.beginPath(); g.moveTo(a - 1, 3.4); g.lineTo(a + rnd(-1.4, 1.4), 4 + l); g.lineTo(a + 1, 3.4); g.fill(); } }

  begin(x, y) {
    if (this.state === 'hang') { this.state = 'pull'; this.grab(x, y); return; }
    const st = getStage(), r = this.o.btn.getBoundingClientRect(); this.r = { x: r.left, y: r.top }; this.W = innerWidth; this.H = innerHeight; this.cx = r.left + this.w / 2; this.cy = r.top - (this.o.top?.offsetHeight || 80) * .5;
    this.C = this.n + 1; this.dx = this.w / this.n; this.dir = x < r.left + this.w * .56 ? 1 : -1; this.broken = 0; this.hold = 1.5; this.wait = 0; this.t = 0; this.freeT = 0; this.zip = false; this.state = 'pull';
    // 紙是硬的：只沿一條折線彎成一片圓筒，其他地方都是平的。th 彎的角度、ph 折線的斜度、la 彎的那一段有多長
    this.S = { th: 0, vt: 0, ph: .5, la: 24, tug: 0 }; this.marks = []; this.body = null; const L = Math.ceil((this.w + this.h) / 1.5) + 4; this.X = new Float32Array(L); this.Z = new Float32Array(L);
    if (!st) { this.plain(); return; } const gl = st.gl; this.on = true; st.cv.style.display = 'block'; const d = Math.min(2, devicePixelRatio || 1); st.cv.width = Math.round(this.W * d); st.cv.height = Math.round(this.H * d); gl.viewport(0, 0, st.cv.width, st.cv.height);
    gl.bindTexture(gl.TEXTURE_2D, st.tex); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); const g = document.createElement('canvas'); g.width = this.cv.width; g.height = this.cv.height; const q = g.getContext('2d'); q.drawImage(this.cv, 0, 0); q.setTransform(this.k, 0, 0, this.k, 0, LIP * this.k); q.fillStyle = '#efe4ca'; for (let i = 0; i < this.C; i++) for (let j = 0; j < 5; j++) { const a = i * this.dx + rnd(-2, 2), l = rnd(1, 4); q.beginPath(); q.moveTo(a - 1, .6); q.lineTo(a + rnd(-1, 1), -l); q.lineTo(a + 1, .6); q.fill(); }
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, g); for (const [a, b] of [[10240, 9729], [10241, 9729], [10242, 33071], [10243, 33071]]) gl.texParameteri(gl.TEXTURE_2D, a, b);
    this.M = this.n * 4 + 1; this.R = 12; const M = this.M, ix = []; for (let j = 0; j < this.R; j++) for (let i = 0; i < M - 1; i++) { const a = j * M + i; ix.push(a, a + M, a + 1, a + 1, a + M, a + M + 1); } this.ni = ix.length; gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, st.bi); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix), gl.STATIC_DRAW); this.V = new Float32Array(M * (this.R + 1) * 7); this.P = new Float32Array(M * (this.R + 1) * 3);
    this.grab(x, y); this.cv.style.visibility = 'hidden'; this.draw(); this.last = performance.now(); this.acc = 0; if (!window.__manual) this.raf = requestAnimationFrame(t => this.loop(t)); this.o.audio?.play('creak', { vol: .4 }); this.o.start?.();
  }
  // 抓住的那一點，用「離起撕那一邊多遠、離虛線多遠」記
  grab(x, y) { const a = this.dir > 0 ? x - this.r.x : this.r.x + this.w - x; this.g = { x: clamp(a, 4, this.w * .34), y: clamp(y - this.r.y, 8, this.h - 6) }; this.b0 = this.broken; this.off = this.S.th > .1 ? this.lastU || [0, 0] : [0, 0]; }
  // 點一下：自己撕。第一次慢一點，之後快
  auto(x) {
    const calm = this.o.calm?.(); if (this.state === 'idle' || this.state === 'hang') { if (calm) { this.state = 'gone'; this.o.audio?.resume(); this.o.audio?.play('rip', { vol: .8 }); const c = this.cv; c.animate?.([{ opacity: 1 }, { opacity: 0 }], { duration: 180, fill: 'none' }); setTimeout(() => { c.style.visibility = 'hidden'; if (this.on) { this.stop(); this.state = 'gone'; } }, 170); this.o.free?.(); return; }
      this.o.audio?.resume(); const r = this.o.btn.getBoundingClientRect(), left = x === undefined || x < r.left + this.w * .62, e = this.state === 'idle' ? left : this.dir > 0; this.begin(e ? r.left + 16 : r.right - 16, r.top + this.h * .6); this.path = { t: 0, T: (this.o.time?.() ?? .8) * .82 }; }
  }
  letGo() { if (this.broken > this.C * .42) this.zip = true; else { this.state = 'hang'; if (!this.broken) this.back = .16; } }
  plain() {         // 開不了第二張 3D 畫布：整張往下掉
    this.state = 'gone'; this.cv.animate?.([{ transform: 'none' }, { transform: 'translate(20px,90vh) rotate(24deg)' }], { duration: 600, easing: 'cubic-bezier(.5,0,1,.6)' }); setTimeout(() => this.cv.style.visibility = 'hidden', 580); this.o.audio?.play('rip'); this.o.free?.();
  }
  loop(now) { this.raf = requestAnimationFrame(t => this.loop(t)); const dt = Math.min(.05, (now - this.last) / 1000); this.last = now; this.tick(dt); }
  tick(dt) { if (!this.on) return; this.acc += dt; while (this.acc > 1 / 240 && this.on) { this.acc -= 1 / 240; this.step(1 / 240); } if (this.on) this.draw(); }

  // 手拉了多遠：[沿著虛線, 往下]
  pull(dt) {
    if (this.path) { const p = this.path; p.t += dt; const s = clamp(p.t / p.T), e = s ** 1.35; return [this.w * .5 * e, this.h * .95 * Math.sin(Math.min(1, s * 1.15) * 1.5708)]; }
    const f = this.finger; return f && this.g ? [(f.x - f.x0) * this.dir + this.off[0], f.y - f.y0 + this.off[1]] : null;
  }
  step(dt) {
    const { C, S, lean: l } = this, u = this.pull(dt), free = this.broken >= C; this.t += dt; this.wait -= dt;
    if (!free) {
      // 虛線一次脆脆地斷一兩個孔，中間卡住。過了一半就撐不住，一口氣裂到底
      let want = this.broken; if (u) { this.lastU = u; want = this.b0 + (Math.max(0, u[0]) * .92 + Math.abs(u[1]) * 1.15) / this.dx - .6; S.tug = clamp((want + .6 - this.broken) / 2.6); } else S.tug = 0; if (this.broken > C * .56) this.zip = true;
      if (this.wait <= 0 && (this.zip || want > this.broken + this.hold)) { const k = Math.min(C - this.broken, this.zip ? 1 + (Math.random() * 3 | 0) : Math.max(1, Math.min(4, Math.round(rnd(.6, want - this.broken))))); this.snap(k); this.hold = rnd(1, 2.7); this.wait = this.zip ? rnd(.012, .026) : rnd(.03, .065); }
      if (this.state === 'hang' && !this.broken) { this.back -= dt; if (this.back < 0) { this.stop(); this.cv.style.visibility = ''; if (this.o.top) this.o.top.style.transform = ''; Object.assign(l, { x: 0, y: 0, r: 0, vx: 0, vy: 0, vr: 0 }); return; } }
    }
    // 彎多少才跟得上手指
    let th = .16; if (u && this.broken) { const ph = clamp(Math.atan2(u[1] * 1.1, Math.max(24, u[0])), -.25, .78); S.ph += (ph - S.ph) * Math.min(1, dt * 16); const c = Math.cos(S.ph), s = Math.sin(S.ph), F = this.broken * this.dx, gx = Math.min(this.g.x, F * .35), gy = Math.min(this.g.y, s > .05 ? Math.max(0, (F - gx) * c - 10) / s * .6 : 999), sg = (F - gx) * c - gy * s, d = u[0] * c + u[1] * s; if (sg > 4) { let a = 0, b = 2.75; for (let i = 0; i < 12; i++) { const m = (a + b) / 2; if (sg - this.reach(m, sg) < d) a = m; else b = m; } th = Math.max(.12, a); } else th = .25; } else if (this.state === 'hang') th = this.broken ? .42 : 0;
    if (free) th = .30; S.vt += ((th - S.th) * (free ? 900 : 3600) - S.vt * (free ? 26 : 46)) * dt; S.th = clamp(S.th + S.vt * dt, -.25, 2.9); const la = free ? this.w * 1.02 : Math.max(22, 27 * Math.abs(S.th)); S.la += (la - S.la) * Math.min(1, dt * (free ? 13 : 60));
    // 上半張票被扯著，斷一次抖一下
    const k = !free && this.o.top && u ? S.tug : 0, m = u ? Math.hypot(u[0], u[1]) + 1 : 1, wx = k * (u ? u[0] / m : 0) * this.dir * 4, wy = k * (u ? u[1] / m : 0) * 6, wr = k * this.dir * .008; for (const [v, x, w] of [['vx', 'x', wx], ['vy', 'y', wy], ['vr', 'r', wr]]) { l[v] += ((w - l[x]) * 2600 - l[v] * 48) * dt; l[x] += l[v] * dt; }
    if (free) {     // 離手以後是一整片硬紙，邊轉邊掉，稍微左右飄
      this.freeT += dt; const b = this.body ||= { x: 0, y: 0, vx: this.dir * 70, vy: -70, a: 0, va: this.dir * .3, f: 0, t: 0, th: S.th, ph: S.ph }; b.th += ((b.th > 1.05 ? 2.72 : .3) - b.th) * Math.min(1, dt * 7); if (this.freeT > .05) { b.t += dt; b.vy += (1750 - b.vy * 1.15) * dt; b.va += this.dir * 2.6 * dt; b.vx += (Math.sin(b.t * 8.5) * 520 * this.dir - b.vx * 1.2) * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.va * dt; b.f = Math.sin(b.t * 8.5) * Math.min(.62, b.t * 2.2); }
      if (b.y > this.H - this.r.y + this.w * .55 || this.freeT > 2.2) { this.stop(); this.state = 'gone'; Object.assign(l, { x: 0, y: 0, r: 0 }); if (this.o.top) this.o.top.style.transform = ''; return; }
    }
    for (const b of this.bits) { b.t += dt; b.vy += 620 * dt; b.vx *= .992; b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.s * dt; } this.bits = this.bits.filter(b => b.t < 1.1);
  }
  // 從折線量起 s 遠的點，彎了 th 之後在原平面上剩多遠
  reach(th, s) { const la = Math.max(22, 27 * th); if (th < .01) return s; return s < la ? Math.sin(th * s / la) * la / th : Math.sin(th) * la / th + (s - la) * Math.cos(th); }
  anchor(x, y) { const l = this.lean, c = Math.cos(l.r), s = Math.sin(l.r), u = x - this.cx, v = y - this.cy; return [this.cx + u * c - v * s + l.x, this.cy + u * s + v * c + l.y]; }
  snap(k) {         // 一次斷 k 個孔
    const l = this.lean, from = this.broken; this.broken += k; const last = this.broken >= this.C; if (last) this.broken = this.C; for (let b = from; b < this.broken; b++) { const i = this.dir > 0 ? b : this.C - 1 - b; this.fray(i); if (Math.random() < (last ? .9 : .22)) this.bits.push({ x: this.r.x + i * this.dx + rnd(-3, 3), y: this.r.y + rnd(-2, 3), vx: rnd(-60, 60), vy: rnd(-120, 0), a: rnd(0, 6), s: rnd(-12, 12), w: rnd(.9, 2), h: rnd(.7, 1.4), t: 0, c: Math.random() < .15 }); }
    l.vy -= last ? 260 : 70 + 22 * k; l.vx -= this.dir * (last ? 110 : 24); l.vr -= this.dir * .25; this.S.vt += rnd(1.5, 3.5) * (Math.random() < .5 ? -1 : 1); if (!last && k > 1 && this.S.th > .5) this.marks.push([this.broken * this.dx - 8, rnd(.03, .075) * (Math.random() < .5 ? -1 : 1)]);   // 折過的地方留一道痕
    this.o.audio?.play('tear' + (Math.random() * 6 | 0), { vol: Math.min(1.1, .6 + k * .14), rate: rnd(.9, 1.14) }); this.o.buzz?.(last ? 28 : 7);
    if (last) { this.o.audio?.play('rip', { vol: 1 }); this.state = 'free'; this.path = null; this.o.free?.(); }
  }
  draw() {
    const { M, R, P, V, W, H, S, w, h, dir } = this, st = stage, gl = st.gl; if (this.o.top) { const l = this.lean; this.o.top.style.transform = `translate(${l.x.toFixed(2)}px,${l.y.toFixed(2)}px) rotate(${l.r.toFixed(5)}rad)`; }
    // 折線外的剖面：先一小段圓弧，後面是直的（帶一點點捲性和折痕）
    const f = Math.min(this.broken * this.dx, w), c = Math.cos(S.ph), sn = Math.sin(S.ph), X = this.X, Z = this.Z, step = 1.5, mk = this.marks; X[0] = Z[0] = 0; for (let i = 1; i < X.length; i++) { const s = (i - .5) * step; let t = S.th * Math.min(1, s / S.la) + Math.max(0, s - S.la) * .0007; for (const [m, a] of mk) t += a * clamp((s - (f - m) * c) / 5 + .5); X[i] = X[i - 1] + Math.cos(t) * step; Z[i] = Z[i - 1] + Math.sin(t) * step; }
    const nn = M * (R + 1), at = i => i * 3; let mx = 0, my = 0, mz = 0; for (let j = 0; j <= R; j++) for (let i = 0; i < M; i++) {
      const u = i / (M - 1) * w, y = j ? (j - 1) / (R - 1) * h : -LIP, x = dir > 0 ? u : w - u, s = (f - x) * c - y * sn, o = at(j * M + i); let px = x, py = y, pz = 0; if (s > 0) { const q = s / step, k = Math.min(X.length - 2, q | 0), e = q - k, a = X[k] + (X[k + 1] - X[k]) * e; px = x + (s - a) * c; py = y + (s - a) * sn; pz = Z[k] + (Z[k + 1] - Z[k]) * e; }
      const [ax, ay] = this.anchor(this.r.x + (dir > 0 ? px : w - px), this.r.y + py); P[o] = ax; P[o + 1] = ay; P[o + 2] = pz; mx += ax; my += ay; mz += pz;
    }
    // 離手後：大部分的紙維持當時的方向，剩下的那一小段彈直；整片一起轉、一起掉
    const b = this.body; if (b) { mx /= nn; my /= nn; mz /= nn; if (b.mx === undefined) { b.mx = mx; b.my = my; b.mz = mz; } const t = b.th - S.th + b.f, ca = Math.cos(b.a), sa = Math.sin(b.a), ct = Math.cos(t), stt = Math.sin(t), ux = -dir * c, uy = -sn; for (let i = 0; i < nn; i++) { const o = i * 3, x = P[o] - mx, y = P[o + 1] - my, z = P[o + 2] - mz, q = x * ux + y * uy, g = q * ct - z * stt - q, X = x + g * ux, Y = y + g * uy; P[o] = b.mx + X * ca - Y * sa + b.x; P[o + 1] = b.my + X * sa + Y * ca + b.y; P[o + 2] = b.mz + q * stt + z * ct; } }
    const lx = -.42, ly = -.55, lz = .72, vh = h + LIP; for (let j = 0; j <= R; j++) for (let i = 0; i < M; i++) {
      const n = j * M + i, o = n * 7, q = n * 3, e = at(j * M + Math.min(M - 1, i + 1)), v = at(j * M + Math.max(0, i - 1)), s = at(Math.min(R, j + 1) * M + i), t = at(Math.max(0, j - 1) * M + i), ax = P[e] - P[v], ay = P[e + 1] - P[v + 1], az = P[e + 2] - P[v + 2], bx = P[s] - P[t], by = P[s + 1] - P[t + 1], bz = P[s + 2] - P[t + 2], nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx, m = Math.hypot(nx, ny, nz) || 1, back = nz < 0 ? -1 : 1, li = (nx * lx + ny * ly + nz * lz) / m * back;
      V[o] = P[q]; V[o + 1] = P[q + 1]; V[o + 2] = P[q + 2]; V[o + 3] = i / (M - 1); V[o + 4] = (j ? LIP + (j - 1) / (R - 1) * h : 0) / vh; V[o + 5] = clamp(1 + (li - lz) * .8, .5, 1.22) * (back < 0 ? .95 : 1); const g = (dir > 0 ? i : M - 1 - i) / 4; V[o + 6] = j || g < this.broken - .5 ? 1 : 0;
    }
    gl.clearColor(0, 0, 0, 0); gl.clearDepth(1); gl.depthMask(true); gl.clear(16640); gl.uniform2f(st.u.s, W, H); gl.bindBuffer(gl.ARRAY_BUFFER, st.bp); gl.bufferData(gl.ARRAY_BUFFER, V, gl.DYNAMIC_DRAW); gl.vertexAttribPointer(st.p, 3, gl.FLOAT, false, 28, 0); gl.vertexAttribPointer(st.q, 4, gl.FLOAT, false, 28, 12);
    gl.disable(gl.DEPTH_TEST); for (const [x, y, z, a] of [[1, 3, .08, .13], [2, 5, .13, .11], [3, 8, .18, .08], [5, 11, .24, .06]]) { gl.uniform4f(st.u.m, 1, a, 0, 0); gl.uniform4f(st.u.o, x, y, z, 0); gl.drawElements(gl.TRIANGLES, this.ni, gl.UNSIGNED_SHORT, 0); }
    const F = [], quad = (pts, c) => { for (const k of [0, 1, 2, 0, 2, 3]) F.push(pts[k][0], pts[k][1], pts[k][2] || 0, ...c); };
    for (const b of this.bits) { const c = Math.cos(b.a), s = Math.sin(b.a), a = clamp((1.1 - b.t) * 3), e = Math.abs(Math.cos(b.a * 1.7)) * .8 + .2; quad([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => [b.x + u * b.w * c - v * b.h * e * s, b.y + u * b.w * s + v * b.h * e * c, 5]), b.c ? [.78, .2, .13, a] : [.95, .9, .8, a]); }
    gl.uniform4f(st.u.o, 0, 0, 0, 0); gl.enable(gl.DEPTH_TEST); gl.uniform4f(st.u.m, 0, 0, 0, 0); gl.drawElements(gl.TRIANGLES, this.ni, gl.UNSIGNED_SHORT, 0);
    if (F.length) { gl.disable(gl.DEPTH_TEST); gl.uniform4f(st.u.m, 2, 0, 0, 0); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(F), gl.DYNAMIC_DRAW); gl.drawArrays(gl.TRIANGLES, 0, F.length / 7); }
  }
}

// ---------- 紙的聲音：現場合成，不用等下載。撕紙是一連串很短的纖維斷裂聲
export function paperSounds(audio) {
  if (audio.off) return; const c = audio.c, sr = c.sampleRate, mk = (name, sec, f, soft = 0) => { const b = c.createBuffer(1, Math.ceil(sec * sr), sr), d = b.getChannelData(0); f(d, d.length); if (soft) { let y = 0; for (let i = 0; i < d.length; i++) { y += (d[i] - y) * .62; d[i] = Math.tanh(y * soft); } } let m = 0; for (const v of d) m = Math.max(m, Math.abs(v)); for (let i = 0; i < d.length; i++) d[i] *= .92 / (m || 1); audio.b['s-' + name] = b; };
  const crack = (d, at, a, ms, hp) => { let p = 0, y = 0, n = ms / 1000 * sr | 0, s = at * sr | 0; for (let i = 0; i < n * 5 && s + i < d.length; i++) { const x = (Math.random() * 2 - 1) * Math.exp(-i / n); y = hp * (y + x - p); p = x; if (s + i >= 0) d[s + i] += y * a; } };
  const fibres = (d, t0, t1, k, a) => { for (let i = 0; i < k; i++) { const u = Math.random(); crack(d, t0 + (t1 - t0) * u, a(u) * (.25 + Math.random() ** 3 * 1.6), .25 + Math.random() * 1.1, .5 + Math.random() * .42); } };
  for (let i = 0; i < 6; i++) mk('tear' + i, .04, d => { crack(d, .0008, 1.7, .55, .8); crack(d, .003 + i * .0012, 1.1, .4, .86); fibres(d, .002, .013 + i * .0016, 7 + i, u => (1 - u) ** 2 * .55); }, 1.7);     // 一格：很短很乾的一聲「答」
  mk('rip', .3, d => { fibres(d, 0, .15, 150, u => .3 + u * 1.1); for (let i = 0; i < 9; i++) crack(d, .15 * (1 - (1 - i / 9) ** 1.6), .8 + i * .06, .6, .78); crack(d, .158, 2.6, 1, .66); crack(d, .1615, 1.7, .6, .82); fibres(d, .16, .2, 10, u => (1 - u) ** 2 * .35); }, 2);                      // 最後：越裂越急，尾巴「啪」一下斷掉
  mk('creak', .22, d => fibres(d, 0, .2, 20, u => .3 + u * .5), 1.6);
  mk('print', .74, d => { for (let k = 0; k < 17; k++) { const t0 = k * .041; for (let i = 0; i < .03 * sr; i++) { const t = i / sr, e = Math.min(1, t / .003) * Math.exp(-t * 60), q = Math.sin(2 * Math.PI * (1180 + (k % 3) * 60) * t) * .4 + Math.sign(Math.sin(2 * Math.PI * 236 * t)) * .22 + (Math.random() * 2 - 1) * .4; const s = (t0 + t) * sr | 0; if (s < d.length) d[s] += q * e; } } crack(d, .7, .7, 3, .5); });
  mk('punch', .16, d => { crack(d, .002, 1.1, 1.2, .75); crack(d, .03, .9, 2, .6); for (let i = 0; i < d.length; i++) { const t = i / sr; d[i] += Math.sin(2 * Math.PI * (210 - t * 500) * t) * Math.exp(-t * 60) * .9; } });
  mk('wood', .2, d => { for (const [t0, a] of [[0, 1], [.045, .5]]) for (const [f, k, g] of [[620, 48, .8], [1480, 70, .5], [2650, 110, .3]]) for (let i = 0; i < d.length - t0 * sr; i++) { const t = i / sr; d[i + (t0 * sr | 0)] += Math.sin(2 * Math.PI * f * t) * Math.exp(-t * k) * g * a; } });
}
