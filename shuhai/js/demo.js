'use strict';
/* 玩法頁的會動示範：用遊戲真正的開火、角色、頭目和血量光圈的程式碼來畫，只是改畫到小畫布上。
   做法：同步地把 G、PL、GLR.spr、pshot 暫時換成示範用的，畫完立刻還原，所以暫停中的遊戲完全不受影響 */
const Demo = {
  tint: new Map(), list: [], io: null,
  /* 圖集裡的一格 → 小畫布；要染色的另外快取 */
  img(s, c) {
    const q = c & 0xF8F8F8, k = s.l + ',' + s.x + ',' + s.y + ',' + q; let o = this.tint.get(k); if (o) return o; o = document.createElement('canvas'); const cut = s.u1 - s.u0 < s.w / 2048 - 1e-6 ? 6 : 0; o.width = s.w - cut * 2; o.height = s.h; const g = o.getContext('2d'), im = Atlas.layers[s.l].canvas; g.drawImage(im, s.x + cut, s.y, o.width, s.h, 0, 0, o.width, s.h);
    if (q !== 0xF8F8F8) { g.globalCompositeOperation = 'multiply'; g.fillStyle = `rgb(${c & 255},${c >> 8 & 255},${c >> 16 & 255})`; g.fillRect(0, 0, s.w, s.h); g.globalCompositeOperation = 'destination-in'; g.drawImage(im, s.x + cut, s.y, o.width, s.h, 0, 0, o.width, s.h); } this.tint.set(k, o); return o;
  },
  spr(g, s, x, y, w, h, rot, c, add) { const a = (c >>> 24) / 255; if (a < .01 || !s) return; g.globalAlpha = a; g.globalCompositeOperation = add >= .5 ? 'lighter' : 'source-over'; const m = this.img(s, c); if (rot) { g.save(); g.translate(x, y); g.rotate(rot); g.drawImage(m, -w / 2, -h / 2, w, h); g.restore(); } else g.drawImage(m, x - w / 2, y - h / 2, w, h); },
  strip(g, s, x, y, w, h, v0, v1, c) { const m = this.img(s, c); g.globalAlpha = (c >>> 24) / 255; g.globalCompositeOperation = 'source-over'; g.drawImage(m, 0, v0 * m.height, m.width, (v1 - v0) * m.height, x - w / 2, y - h / 2, w, h); },
  /* 借用遊戲程式：換上示範的狀態，跑完一定還原 */
  borrow(d, fn) {
    const g = d.g, P = d.P, keep = { t: G.t, char: G.char, shot: G.shot, power: G.power, bombT: G.bombT }, pk = Object.assign({}, PL), S = GLR.spr, T = GLR.strip, ps = pshot, fp = FX.part, sf = Snd.sfx, tk = UI.talking;
    try {
      G.t = d.t; G.char = d.char; G.shot = d.shot; G.power = 4; G.bombT = 0; UI.talking = false; Object.assign(PL, P); GLR.spr = (s, x, y, w, h, r, c, a) => this.spr(g, s, x, y, w, h, r, c, a); GLR.strip = (s, x, y, w, h, a, b, c) => this.strip(g, s, x, y, w, h, a, b, c); FX.part = () => { }; Snd.sfx = () => { };
      pshot = (sp, x, y, a, v, dmg, w, h, hom, r) => { const s = { s: SPR[sp], x, y, a, vx: cos(a) * v, vy: sin(a) * v, sp: v, w, h, hom: hom || 0, t: 0, life: 0, bn: 0, spin: 0, rot: 0, fall: 0, add: .55 }; d.shots.push(s); return s; };
      fn();
    } finally { Object.assign(G, keep); for (const k in PL) if (!(k in pk)) delete PL[k]; Object.assign(PL, pk); GLR.spr = S; GLR.strip = T; pshot = ps; FX.part = fp; Snd.sfx = sf; UI.talking = tk; }
  },
  /* 角色：位置、傾斜、跟班，和 updPlayer 同樣的算法 */
  move(d, x, y, focus) {
    const P = d.P, dx = x - P.x; P.px = P.x = x; P.py = P.y = y; P.fk = lerp(P.fk, focus ? 1 : 0, .18); P.tilt = lerp(P.tilt, clamp(dx * .055, -.32, .32), .2);
    for (let i = 0; i < 4; i++) { const o = P.opt[i], s = i % 2 ? 1 : -1, q = i > 1 ? 1 : 0; let w = lerp(q ? 40 : 25, q ? 20 : 11, P.fk), h = lerp(q ? 14 : 2, q ? -20 : -30, P.fk); if (d.char === 'lishuang' && d.shot === 2) { if (focus) continue; w = q ? 58 : 32; h = q ? 8 : -6; } o.x = lerp(o.x, x + s * w, .28); o.y = lerp(o.y, y + h + sin(d.t * .06 + i) * 2, .28); }
  },
  shoot(d, only) { const n = d.shots.length; firePlayer(); if (only) d.shots.length = Math.min(d.shots.length, n + 2); },
  flyShots(d, tgt) {
    d.shots = d.shots.filter(s => { s.t++; if (s.hom && tgt) { s.a += clamp(angDiff(s.a, atan2(tgt.y - s.y, tgt.x - s.x)), -s.hom, s.hom); s.vx = cos(s.a) * s.sp; s.vy = sin(s.a) * s.sp; } if (s.spin) s.rot += s.spin; if (s.bn && (s.x + s.vx < 4 || s.x + s.vx > d.V - 4)) { s.bn--; s.vx = -s.vx; s.a = atan2(s.vy, s.vx); } s.x += s.vx; s.y += s.vy; if (s.life && s.t > s.life || s.y < -40) return false; if (tgt && hypot(s.x - tgt.x, s.y - tgt.y) < 26) { d.sp.push({ x: s.x, y: s.y, t: 0, a: vr(-2.6, -.5) }); return false; } return true; });
    for (const s of d.shots) GLR.spr(s.s, s.x, s.y, s.w, s.h, s.spin ? s.rot : s.a + HALF, white(s.fall ? .7 * max(.25, 1 - s.t / 56) : .62), s.add, 0);
  },
  sparks(d) { d.sp = d.sp.filter(p => ++p.t < 15); for (const p of d.sp) { const q = p.t / 15, r = 4 + p.t * 1.6; GLR.spr(SPR.spark, p.x + cos(p.a) * r, p.y + sin(p.a) * r, 17, 4.6, p.a, rgba(1, .95, .8, 1 - q), 1, 0); } },
  hit(d, k = 1) { const P = d.P, a = .55 + .45 * P.fk, t = d.t; if (P.fk > .04) { const s = 74 + (1 - P.fk) * 40; GLR.spr(SPR.focus, P.x, P.y, s, s, t * .02, rgba(.65, .95, 1, P.fk * .62), .6, 0); GLR.spr(SPR.focus, P.x, P.y, s * .8, s * .8, -t * .027, rgba(1, .8, 1, P.fk * .4), .6, 0); } const p = (9.5 + sin(t * .15) * .8) * k; GLR.spr(SPR.hit, P.x, P.y, p, p, 0, white(k > 1 ? 1 : a), 0, 0); },
  /* 手指：指尖在 (x,y)，down 是按下的程度 */
  finger(g, x, y, down, a = 1) {
    if (a < .01) return; g.save(); g.globalCompositeOperation = 'source-over'; if (down > 0) { g.globalAlpha = .55 * down * a; g.strokeStyle = '#ffe2a0'; g.lineWidth = 2; g.beginPath(); g.arc(x, y, 12, 0, TAU); g.stroke(); g.globalAlpha = .22 * down * a; g.fillStyle = '#ffe2a0'; g.fill(); }
    g.globalAlpha = a; g.translate(x + 1, y + (1 - down) * 7 - 2); g.rotate(-.24); const k = 1.02 + (1 - down) * .08; g.scale(k, k); g.beginPath(); g.moveTo(-5.5, 4); g.arc(0, 4, 5.5, PI, 0); g.lineTo(5.5, 22); g.quadraticCurveTo(12, 18.5, 14, 24); g.quadraticCurveTo(21, 22, 21.5, 28.5); g.quadraticCurveTo(27, 28, 27, 34); g.lineTo(26, 48); g.quadraticCurveTo(24, 58, 13, 58); g.lineTo(5, 58); g.quadraticCurveTo(-2, 57, -7, 48); g.lineTo(-15, 36); g.quadraticCurveTo(-16, 29, -10, 31); g.lineTo(-5.5, 35); g.closePath();
    g.shadowColor = '#04070c'; g.shadowBlur = 5; g.fillStyle = '#f7ead6'; g.fill(); g.shadowBlur = 0; g.lineJoin = 'round'; g.lineWidth = 2; g.strokeStyle = '#3a2a35'; g.stroke(); g.beginPath(); g.moveTo(5.5, 22); g.lineTo(5.5, 34); g.moveTo(14, 25); g.lineTo(14, 35); g.moveTo(21.4, 29); g.lineTo(21, 37); g.lineWidth = 1.5; g.stroke(); g.restore();
  },
  trail(g, L, c) { g.save(); g.globalCompositeOperation = 'source-over'; g.lineCap = 'round'; for (let i = 3; i < L.length; i += 3) { g.globalAlpha = .75 * i / L.length; g.strokeStyle = c; g.lineWidth = 2.4; g.beginPath(); g.moveTo(L[i - 3][0], L[i - 3][1]); g.lineTo(L[i][0], L[i][1]); g.stroke(); } g.restore(); },
  /* 五段示範。V 是畫面寬高（遊戲單位），rest 是不播動畫時停在哪一格 */
  acts: [
    { V: 176, rest: 78, init(d) { d.o = [52, 74]; d.ft = []; d.pt = []; }, step(d, g) { // 拖曳：手指走多少，角色就走多少；換地方再按，角色也不會跳過去
      const T = d.t % 360, A = T < 180, u = T % 180, base = A ? [66, 130] : [116, 122], path = q => { const e = smooth(q); return A ? [e * 62, -Math.sin(e * PI) * 26] : [-e * 62, Math.sin(e * PI) * 24]; }, q = clamp((u - 34) / 112, 0, 1), [mx, my] = path(q), down = smooth(clamp((u - 18) / 10, 0, 1)) * (1 - smooth(clamp((u - 152) / 10, 0, 1))), a = smooth(clamp(u / 14, 0, 1)) * (1 - smooth(clamp((u - 164) / 14, 0, 1)));
      const o = A ? [50, 66] : [112, 50], x = o[0] + mx, y = o[1] + my, fx = base[0] + mx, fy = base[1] + my; if (u === 0) { d.ft = []; d.pt = []; } if (q > 0 && q < 1) { d.ft.push([fx, fy]); d.pt.push([x, y + 6]); }
      this.trail(g, d.ft, '#ffe2a0'); this.trail(g, d.pt, '#ffe2a0'); this.move(d, x, y, false); if (d.t % 3 === 0) this.shoot(d, true); this.flyShots(d); drawPlayer(1, d.t); this.hit(d); this.finger(g, fx, fy, down, a); } },
    { V: 176, rest: 250, init(d) { if (d.char === 'lishuang' && d.shot === 2) d.shot = 1; }, // 獵網慢下來是留在原地，不是集中，這格改用斷枝示範
      step(d) { // 快慢：快的時候散開，慢下來就集中
      const T = d.t % 320, f = T >= 150 && T < 305; let x; if (T < 150) x = 88 + sin(T / 150 * TAU * 1.5) * 46; else x = 88 + sin((T - 150) / 170 * TAU) * 9; this.move(d, x, 132, f); this.shoot(d); this.flyShots(d); drawPlayer(1, d.t); this.hit(d); } },
    { V: 112, rest: 96, init(d) { d.b = []; d.ga = 0; d.pop = 0; }, step(d, g) { // 判定：只有紅點會中彈，擦過身邊會集氣
      this.move(d, 54, 58, false); for (const o of d.P.opt) o.k = 0; if (d.t % 17 === 1) { const n = d.t / 17 | 0, sd = n % 2 ? 1 : -1, a = HALF + sd * (.16 + .1 * (n % 3)), off = [11, 15, 9.5, 13][n % 4] * sd, col = [cM, cC, cY][n % 3], ty = ['petal', 'orb', 'rice'][n % 3], v = 1.25, cx = 54 - sin(a) * off, cy = 58 + cos(a) * off; d.b.push({ T: BT[ty], col, a, x: cx - cos(a) * 82, y: cy - sin(a) * 82, vx: cos(a) * v, vy: sin(a) * v }); }
      drawPlayer(1, d.t); for (const b of d.b) { b.x += b.vx; b.y += b.vy; const r = hypot(b.x - 54, b.y - 58); if (!b.gz && r < 17) { b.gz = 1; d.ga += 1 / 7; const q = atan2(b.y - 58, b.x - 54); for (const k of [-.7, 0, .7]) d.sp.push({ x: 54 + cos(q) * 7, y: 58 + sin(q) * 7, t: 0, a: q + k }); } GLR.spr(b.T.spr[b.col], b.x, b.y, b.T.d, b.T.d, b.T.o ? b.a : 0, W1, 0, 0); } d.b = d.b.filter(b => b.y < 150); this.sparks(d);
      const q = (d.t % 70) / 70; GLR.spr(SPR.ring, 54, 58, 10 + q * 26, 10 + q * 26, 0, rgba(1, .45, .6, .9 * (1 - q)), 1, 0); this.hit(d, 1.12);
      if (d.ga >= 1) { d.ga = 0; d.pop = 1; } d.gs = lerp(d.gs || 0, d.ga, .14); d.pop = max(0, d.pop - .016); const x = 95, y = 93, s = 1 + .45 * sin(min(1, d.pop * 1.6) * PI) * (d.pop > 0 ? 1 : 0); g.save(); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.fillStyle = '#04070ca0'; g.beginPath(); g.arc(x, y, 12.5, 0, TAU); g.fill(); g.lineWidth = 2.2; g.strokeStyle = '#ffffff44'; g.stroke(); g.strokeStyle = '#a6ecff'; g.lineWidth = 3; g.lineCap = 'round'; const e = d.pop > .35 ? 1 : d.gs; if (e > .02) { g.beginPath(); g.arc(x, y, 12.5, -HALF, -HALF + TAU * e); g.stroke(); } g.restore(); const bs = SPR.bomb; if (d.pop > 0) GLR.spr(SPR.glow, x, y, 60 * s, 60 * s, 0, rgba(.65, .9, 1, d.pop * .8), 1, 0); GLR.spr(bs, x, y - .5, 17 * s * bs.w / bs.h, 17 * s, 0, W1, 0, 0); } },
    { V: 176, rest: 150, init(d) { d.e = null; }, step(d) { // 血量：光圈順時針減少，繞完就收服
      const T = d.t % 430; if (!d.e || T === 0) d.e = { boss: true, def: BOSS_LINYU, x: 88, y: 82, px: 88, py: 82, circle: 0, casting: 0, flash: 0, phase: 0, state: 'fight', hp: 1, max: 1 }; const e = d.e; e.circle = min(1, e.circle + .03) * (T > 372 ? .9 : 1); e.px = e.x; e.x = 88 + sin(T * .02) * 6; if (T > 30 && T < 340) { e.hp = max(0, 1 - (T - 30) / 305); e.flash = T % 6 < 2 ? 1 : 0; }
      const gone = T >= 340 ? min(1, (T - 340) / 40) : 0; if (T === 340) d.rg = 0; if (gone < 1) { d.g.globalAlpha = 1; if (gone) { const k = GLR.spr, st = GLR.strip, fa = c => withA(c, (c >>> 24) / 255 * (1 - gone)); GLR.spr = (s, x, y, w, h, r, c, a) => k(s, x, y, w, h, r, fa(c), a); GLR.strip = (s, x, y, w, h, a, b, c) => st(s, x, y, w, h, a, b, fa(c)); drawEnemy(e, 1, d.t); GLR.spr = k; GLR.strip = st; } else drawEnemy(e, 1, d.t); }
      if (T < 340 && T > 18 && T % 5 === 0) for (const k of [-6, 6]) d.shots.push({ s: SPR[HEROES[d.char].shot], x: e.x + k, y: 190, a: -HALF, vx: 0, vy: -11, sp: 11, w: 12, h: 32, t: 0, add: .55 }); this.flyShots(d, T < 340 ? e : null); this.sparks(d);
      if (T >= 340) { const q = (T - 340) / 60; if (q < 1) { const R = 60 + easeOut(q) * 130; GLR.spr(SPR.ring, 88, 82, R, R, 0, rgba(1, .9, .65, 1 - q), 1, 0); for (let i = 0; i < 14; i++) { const a = i / 14 * TAU + .2, r = easeOut(q) * (46 + 24 * (i % 3)); GLR.spr(SPR.pet, 88 + cos(a) * r, 82 + sin(a) * r + q * q * 16, 12, 12, a + q * 3, rgba(1, .86, .92, 1 - q), 0, 0); } } } } },
    { V: 176, rest: 84, init(d) { d.b = []; d.f = 0; }, step(d, g) { // 大招：點一下，周圍的子彈變成分數
      const T = d.t % 260, hit = 78; if (T === 0) { d.b = []; for (let i = 0; i < 54; i++) { const r = i / 54, a = i * 2.4; d.b.push({ T: BT[['petal', 'orb', 'rice'][i % 3]], col: [cM, cC, cY][i % 3], x: 88 + cos(a) * (30 + r * 84), y: -22 - r * 78 + sin(a) * 26, vx: cos(a) * .1, vy: .92 + .3 * (i % 4) / 3, p: 0 }); } }
      const q = T - hit, x = 72 + sin(min(T, hit) / hit * PI) * -7; this.move(d, x, 128, false); if (d.t % 3 === 0) this.shoot(d, true); this.flyShots(d); const R = q > 0 ? q * 4.6 : 0;
      if (q >= 0 && q < 60) { const k = q / 60, e = easeOut(k); GLR.spr(SPR.glow, x, 128, 90 + e * 330, 90 + e * 330, 0, rgba(.6, .3, .95, .75 * (1 - k)), .8, 0); for (const m of [1, .62]) GLR.spr(SPR.ring, x, 128, e * 360 * m, e * 360 * m, 0, rgba(.85, .7, 1, (1 - k) * .9), 1, 0); }
      for (const b of d.b) { if (!b.p) { if (q > 0 && hypot(b.x - x, b.y - 128) < R) b.p = 1; else { b.x += b.vx; b.y += b.vy; } } if (b.p) { b.p++; const k = min(1, max(0, b.p - 16) / 26), bx = lerp(b.x, x, k * k), by = lerp(b.y, 128, k * k); if (k < 1) GLR.spr(SPR.bit, bx, by, 11, 11, b.p * .1, rgba(.55, 1, .9, .9), .7, 0); } else if (b.y < 200) GLR.spr(b.T.spr[b.col], b.x, b.y, b.T.d, b.T.d, b.T.o ? HALF : 0, W1, 0, 0); }
      drawPlayer(1, d.t); this.hit(d); const down = smooth(clamp((T - hit + 7) / 6, 0, 1)) * (1 - smooth(clamp((q - 5) / 7, 0, 1))), a = smooth(clamp((T - 44) / 16, 0, 1)) * (1 - smooth(clamp((q - 26) / 16, 0, 1))); this.finger(g, 132, 92, down, a); } }
  ],
  /* el：玩法頁；裡面每個 [data-demo] 會放一張畫布。只有看得到的才動 */
  start(el) {
    if (this.io) this.io.disconnect(); const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, play = G.mode === 'play', char = play ? G.char : Store.data.char, shot = play ? G.shot : Store.data.shot;
    this.list = [...el.querySelectorAll('[data-demo]')].map(b => { const A = this.acts[+b.dataset.demo], c = document.createElement('canvas'); b.replaceChildren(c); const px = Math.round(b.clientWidth * min(2.5, devicePixelRatio || 1)) || 240; c.width = c.height = px; const d = { A, c, g: c.getContext('2d'), V: A.V, t: 0, on: false, char, shot, shots: [], sp: [], P: { x: A.V / 2, y: A.V * .7, px: 0, py: 0, alive: true, inv: 0, dead: 0, fk: 0, tilt: 0, enter: 0, pend: 0, opt: [0, 1, 2, 3].map(() => ({ x: A.V / 2, y: A.V * .8, k: 1 })) } }; A.init(d); c._d = d; return d; });
    const skip = (d, n) => { for (let i = 0; i < n; i++) this.tick(d, i === n - 1); }; for (const d of this.list) skip(d, calm ? d.A.rest : 2); if (calm) return;
    this.io = new IntersectionObserver(L => { for (const q of L) if (q.target._d) q.target._d.on = q.isIntersecting; }, { root: el.querySelector('.scroll') }); this.list.forEach(d => this.io.observe(d.c));
    const L = this.list; let last = performance.now(), acc = 0; const loop = t => { if (this.list !== L || !el.isConnected) { if (this.list === L) { this.list = []; this.io.disconnect(); this.tint.clear(); } return; } requestAnimationFrame(loop); if (el.classList.contains('out')) return; acc += min(100, t - last) * .06; last = t; const lo = GLR.quality < 2 ? 2 : 1; if (acc < lo) return; const n = min(4, floor(acc)); acc -= n; if (acc > 4) acc = 0; for (const d of L) if (d.on) for (let i = 0; i < n; i++) this.tick(d, i === n - 1); }; requestAnimationFrame(loop);
  },
  tick(d, show) { const g = d.g, k = d.c.width / d.V; g.setTransform(k, 0, 0, k, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; if (show !== undefined) g.clearRect(0, 0, d.V, d.V); this.borrow(d, () => d.A.step.call(this, d, g)); d.t++; }
};
