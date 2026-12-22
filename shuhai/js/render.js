'use strict';
/* 每張畫面的繪製順序。k 是兩格模擬之間的內插 */
const W1 = white(1);
const BOSSC = rgba(.86, .86, .88, 1);
const Amb = { // 場景飄浮物：螢火、孢子、霧光、金粉、花瓣
  list: Array.from({ length: 46 }, (_, i) => ({ a: Math.random(), b: Math.random(), c: Math.random(), d: Math.random() })),
  draw(kind, t) {
    const n = GLR.quality ? 46 : 22; for (let i = 0; i < n; i++) {
      const p = this.list[i], z = .5 + p.c; let x, y, s, c, a, add = 1, spr = SPR.glow, rot = 0;
      if (kind === 'firefly') { x = p.a * 420 - 30 + sin(t * .012 * z + p.d * 9) * 26; y = (p.b * (FH + 60) + t * .45 * z) % (FH + 60) - 30; s = 7 + 9 * p.c; a = .25 + .55 * max(0, sin(t * .03 * z + p.d * 20)); c = p.d < .7 ? rgba(.75, 1, .45, a) : rgba(1, .85, .4, a); }
      else if (kind === 'spore') { x = p.a * 420 - 30 + sin(t * .009 + p.d * 9) * 20; y = FH + 30 - (p.b * (FH + 60) + t * .35 * z) % (FH + 60); s = 6 + 10 * p.c; a = .3 + .3 * sin(t * .02 + p.d * 20); c = p.d < .5 ? rgba(1, .5, .85, a) : rgba(.4, 1, .95, a); }
      else if (kind === 'mist') { if (i > 16) { x = p.a * FW; y = (p.b * (FH + 40) + t * 2.4 * z) % (FH + 40) - 20; spr = SPR.spark; s = 16; rot = HALF; c = rgba(.75, .92, 1, .28); GLR.spr(spr, x, y, 20, 2.4, rot, c, 1, 0); continue; } spr = SPR.soft; x = (p.a * 620 + t * .22 * z) % 620 - 130; y = p.b * FH; s = 180 + 120 * p.c; c = rgba(.6, .8, .95, .05); }
      else if (kind === 'ember') { const q = p.a * TAU, r = ((p.b + t * .0022 * z) % 1); const R = r * r * 420; x = FW / 2 + cos(q) * R; y = FH * .36 + sin(q) * R * 1.3; s = 4 + 16 * r; a = min(1, r * 3) * (1 - r * .4) * .7; spr = p.d < .4 ? SPR.pet : SPR.glow; rot = q + t * .02; c = p.d < .4 ? rgba(1, .82, .88, a) : rgba(1, .75, .35, a); add = p.d < .4 ? .3 : 1; }
      else { x = (p.a * 460 + t * .3 * z + sin(t * .01 + p.d * 9) * 20) % 460 - 50; y = (p.b * (FH + 60) + t * .5 * z) % (FH + 60) - 30; s = 7 + 9 * p.c; spr = i % 3 ? SPR.pet : SPR.glow; rot = t * .02 * z + p.d * 9; a = .75; add = i % 3 ? .2 : 1; c = i % 3 ? rgba(1, .8 + .2 * p.d, .9, a) : rgba(.8, 1, .55, .5); }
      GLR.spr(spr, x, y, s, s, rot, c, add, 0);
    }
  }
};
function drawSway(s, x, y, w, h, t, flash, tilt, amt, col = W1) { // 分成橫條，下半身隨風擺動
  const N = 12; for (let i = 0; i < N; i++) { const v0 = i / N, v1 = (i + 1) / N, vm = (v0 + v1) / 2, q = vm * vm; GLR.strip(s, x + sin(t * .055 + vm * 4) * q * amt + tilt * (vm - .5) * h * -.5, y + (vm - .5) * h, w, h / N + .35, v0, v1, col, 0, flash); }
}
function draw(k) {
  if (UI.paused && UI.still) { if (GLR.need > 0) GLR.need--; else return; } const t = G.t + k, play = G.mode === 'play', S = STAGES[G.stage]; if (BG.dim > .004) BG.draw(); GLR.begin(BG.dim * (play ? .82 : 1));
  Amb.draw(play ? (BG.spell > .5 ? 'petal' : S.amb) : 'petal', t);
  if (play) {
    // 大招期間整個場景染上藥霧
    for (const z of G.slash || []) if (z.t < 26) { const q = z.t / 26, x2 = z.x + cos(z.a) * z.l * min(1, z.t / 5), y2 = z.y + sin(z.a) * z.l * min(1, z.t / 5); seg(z.x, z.y, x2, y2, 46 * (1 - q), rgba(.55, .65, 1, .7 * (1 - q)), 1); seg(z.x, z.y, x2, y2, 13 * (1 - q), white(1 - q), .3); }
    if (G.bombT > 0) { const c = HEROES[G.char].pc, a = min(1, (190 - G.bombT) / 20, G.bombT / 40) * .3; GLR.spr(SPR.soft, 180, FH / 2, 900, FH * 2.4, 0, G.char === 'suzhi' ? rgba(.55, .25, .9, a) : rgba(c[0] * .7, c[1] * .55, c[2] * .8, a), .7, 0); }
    if (PL.alive && PL.y < FH * .27 + 8 || G.vac > 100) { }
    for (const e of G.enemies) drawEnemy(e, k, t);
    for (const s of SP) if (s.on) GLR.spr(s.s, s.px + (s.x - s.px) * k, s.py + (s.y - s.py) * k, s.w, s.h, s.spin ? s.rot : s.a + HALF, white(s.fall ? .7 * max(.25, 1 - s.t / 56) : .62), s.add, 0);
    for (const p of PP) if (p.on) drawPart(p);
    for (const r of FX.rings) { const q = r.t / r.life, R = r.r1 * easeOut(q) * 2; GLR.spr(SPR.ring, r.x, r.y, R, R, 0, withA(r.col, (1 - q) * .8), 1, 0); }
    for (const p of IP) if (p.on) { const bit = p.type === 'bit', s = bit ? 11 : p.type === 'life' || p.type === 'bomb' ? 27 : 19; if (!bit && p.y < -4) { GLR.spr(SPR[p.type], p.x, 12, 11, 11, 0, white(.6), 0, 0); continue; } if (!bit) GLR.spr(SPR.glow, p.x, p.y, s * 2, s * 2, 0, p.type === 'power' ? rgba(1, .6, .2, .5) : rgba(.3, .9, 1, .4), 1, 0); GLR.spr(SPR[p.type], p.x, p.y, s, s, bit ? t * .1 : sin(t * .06 + p.x) * .16, bit ? rgba(.55, 1, .9, .85) : W1, bit ? .7 : 0, 0); }
    drawPlayer(k, t); drawLasers(t); drawBullets(k, t);
    if (PL.alive && !(PL.enter > 0)) { const x = PL.px + (PL.x - PL.px) * k, y = PL.py + (PL.y - PL.py) * k, a = .55 + .45 * PL.fk; if (PL.fk > .04) { const s = 74 + (1 - PL.fk) * 40; GLR.spr(SPR.focus, x, y, s, s, t * .02, rgba(.65, .95, 1, PL.fk * .62), .6, 0); GLR.spr(SPR.focus, x, y, s * .8, s * .8, -t * .027, rgba(1, .8, 1, PL.fk * .4), .6, 0); } const p = PL.pend > 0 ? 24 : 9.5 + sin(t * .15) * .8; GLR.spr(SPR.hit, x, y, p, p, 0, white(a), 0, 0); }
  }
  GLR.end();
}
function drawPart(p) { const q = p.t / p.life, a = (q < .15 ? q / .15 : 1 - (q - .15) / .85) * p.al, c = withA(p.c, a * (p.c >>> 24) / 255); if (p.dir) GLR.spr(p.s, p.x, p.y, p.sz * 1.6, p.sz * p.sx, atan2(p.vy, p.vx), c, p.add, 0); else GLR.spr(p.s, p.x, p.y, p.sz, p.sz, p.rot, c, p.add, 0); }
function drawEnemy(e, k, t) {
  const x = e.px + (e.x - e.px) * k, y = e.py + (e.y - e.py) * k;
  if (e.boss) {
    if (e.state === 'defeat' && !e.def.leave && !UI.talking && e.done !== true && G.t % 4 < 2) { }
    const d = e.def, R = 134 * e.circle, ca = d.ca; if (R > 4) { GLR.spr(SPR.soft, x, y, R * 1.9, R * 1.9, 0, rgba(ca[0], ca[1], ca[2], .16 * e.circle), 1, 0); GLR.spr(SPR[d.circle], x, y, R, R, t * .011, rgba(ca[0], ca[1], ca[2], .62), .8, 0); GLR.spr(SPR[d.circle], x, y, R * .66, R * .66, -t * .017, rgba(1, 1, 1, .3), .8, 0); }
    if (e.casting > 0) { const q = e.casting / 80; GLR.spr(SPR.star4, x, y, 260 * q, 260 * q, t * .05, rgba(ca[0], ca[1], ca[2], .8), 1, 0); }
    const s = SPR[d.spr || d.id + '_boss'], sz = d.sz || 128, bob = sin(t * .045) * 4, tilt = clamp((e.x - e.px) * .09, -.3, .3); drawSway(s, x, y + bob, sz * s.w / s.h, sz, t, e.flash * .13, tilt, d.spr ? 1.5 : 5, BOSSC); bossRing(e, x, y, t); return;
  }
  const T = e.T, sc = (e.hpx > 1.5 ? 1.22 : 1) * e.scale, d = T.d * sc, tilt = T.face ? clamp(atan2(e.x - e.px, abs(e.y - e.py) + .6) * -.7, -1, 1) : clamp((e.x - e.px) * .1, -.35, .35), b = SPR[T.b], h = d * b.h / b.w;
  GLR.spr(SPR.glow, x, y, d * 2.4, d * 2.4, 0, withA(T.c, .3), 1, 0);
  if (T.w) { const w = SPR[T.w], ww = T.wd * sc, wh = ww * w.h / w.w, fl = Art.cut ? .74 + .26 * sin(e.t * T.fl) : .55 + .45 * sin(e.t * T.fl), ct = cos(tilt), st = sin(tilt); for (const s of [1, -1]) { const ox = s * (T.wx * sc + ww * .47 * fl), oy = T.wy * sc; GLR.spr(w, x + ox * ct - oy * st, y + ox * st + oy * ct, s * ww * fl, wh, tilt, W1, 0, e.flash * .7); } }
  const sq = T.b === 'mushling' ? 1 + .07 * sin(e.t * .16) : 1; GLR.spr(b, x, y, d / sq, h * sq, tilt, W1, 0, e.flash * .7);
}
/* 頭目血量：繞著她的一圈光，畫在所有子彈下面，不會蓋住子彈。
   用連續的細線加深色底，和一顆一顆、有亮心的子彈分得開；從正上方順時針減少 */
const RING = { r: 66, n: 84 };
function bossRing(e, x, y, t) {
  if (e.phase < 0 || e.state === 'defeat' || e.def.leave && e.done) return; const q = clamp(e.hp / e.max, 0, 1); e.gh = e.gh === undefined || q > e.gh ? q : max(q, e.gh - .0035); const a = min(1, e.circle * 1.9), low = q < .25 && e.state === 'fight', n = RING.n, r = RING.r, st = TAU / n, L = r * st * .5;
  const arc = (q0, q1, w, c, add, rr = r) => { const i0 = floor(q0 * n), i1 = Math.ceil(q1 * n - .001); for (let i = i0; i < i1; i++) { const u0 = max(q0, i / n), u1 = min(q1, (i + 1) / n), m = (u0 + u1) / 2 * TAU - HALF, l = (u1 - u0) * TAU * rr; GLR.spr(SPR.laser, x + cos(m) * rr, y + sin(m) * rr, l + .5, w, m + HALF, c, add, 0); } };
  arc(0, 1, 15, rgba(.01, .015, .03, .62 * a), 0); arc(0, 1, 4, rgba(.75, .8, .8, .3 * a), 0);
  if (e.gh > q + .004) arc(q, e.gh, 7.5, rgba(1, 1, 1, .85 * a), 0);
  if (q > 0) { const p = low ? .85 + .15 * sin(t * .3) : 1; arc(0, q, low ? 11 : 8.5, low ? rgba(1, .34, .28, p * a) : rgba(1, .86, .55, .96 * a), 0); arc(0, q, 3, rgba(1, .98, .9, (low ? .7 : .85) * a), 0); }
  for (const m of [0, .25, .5, .75]) { const z = m * TAU - HALF; seg(x + cos(z) * (r - 6), y + sin(z) * (r - 6), x + cos(z) * (r + 6), y + sin(z) * (r + 6), 4.5, rgba(.02, .03, .05, .95 * a), 0); }
}
function drawPlayer(k, t) {
  if (!PL.alive) return; const x = PL.px + (PL.x - PL.px) * k, y = PL.py + (PL.y - PL.py) * k, bl = PL.inv > 0 && G.t % 8 < 4 && G.bombT <= 0;
  if (PL.inv > 0) { const s = 70 + 6 * sin(t * .1); GLR.spr(SPR.ring, x, y, s, s, 0, rgba(.7, .95, 1, .45 * min(1, PL.inv / 40)), .8, 0); }
  const H = HEROES[G.char]; GLR.spr(SPR.glow, x, y, 86, 86, 0, rgba(...H.pc, .36), 1, 0);
  for (const o of PL.opt) if (o.k > .05) { const c = rgba(...H.glow[G.shot], .55), os = SPR[H.opt]; GLR.spr(SPR.glow, o.x, o.y, 34 * o.k, 34 * o.k, 0, c, 1, 0); GLR.spr(os, o.x, o.y, 19 * o.k * os.w / os.h, 19 * o.k, sin(t * .05 + o.x) * .15, W1, 0, 0); }
  const n = 'player_' + G.char, art = SPR[n + '_l'], s = art && abs(PL.tilt) > .11 ? SPR[n + (PL.tilt < 0 ? '_l' : '_r')] : SPR[n], h = art ? 74 : 58, w = h * s.w / s.h; drawSway(s, x, y + (art ? 6 : 4), w, h, t * 2.2, bl ? (art ? .2 : .55) : 0, art ? PL.tilt * .45 : PL.tilt, art ? 2.2 : 3.2, white(bl && !art ? .75 : 1));
}
function seg(x1, y1, x2, y2, w, c, add) { const dx = x2 - x1, dy = y2 - y1, l = hypot(dx, dy); GLR.spr(SPR.laser, (x1 + x2) / 2, (y1 + y2) / 2, l + .8, w, atan2(dy, dx), c, add, 0); }
function drawLasers(t) {
  for (const l of G.lasers) { const c = PALRGB[l.col], x2 = l.x + cos(l.a) * l.len, y2 = l.y + sin(l.a) * l.len; if (l.t < l.warn) { const a = .35 + .3 * sin(t * .5); seg(l.x, l.y, x2, y2, 2.4, rgba(...c[0], a), .8); } else { const w = l.w * max(.05, l.k); seg(l.x, l.y, x2, y2, w * 1.9, rgba(...c[1], .75 * l.k), .6); seg(l.x, l.y, x2, y2, w * .8, white(l.k), 0); GLR.spr(SPR.glow, l.x, l.y, w * 5, w * 5, 0, rgba(...c[1], l.k), 1, 0); } }
  for (const h of G.threads) { const P = h.pts, n = P.length, c = PALRGB[h.col], c2 = rgba(...c[2], .9), c1 = rgba(...c[1], 1); if (n < 6) continue; for (const [m, cc, st] of [[2.1, c2, 0], [1.3, c1, 0], [.62, W1, 0]]) for (let i = st; i < n - 4; i += 4) { const q = i / n, w = h.w * m * min(1, q * 5, (1 - q) * 7 + .25); seg(P[i], P[i + 1], P[i + 4], P[i + 5], w, cc, 0); } GLR.spr(SPR.glow, P[n - 2], P[n - 1], h.w * 3.4, h.w * 3.4, 0, c1, 1, 0); }
}
function drawBullets(k, t) {
  for (let z = 0; z < 3; z++) for (let i = 0; i < bHi; i++) {
    const b = BP[i]; if (!b.on || b.T.z !== z) continue; const x = b.px + (b.x - b.px) * k, y = b.py + (b.y - b.py) * k, T = b.T; let s = T.d * b.k;
    if (b.dl > 0) { const q = min(1, b.dl / 9); GLR.spr(SPR.glow, x, y, s * (1.6 + q), s * (1.6 + q), 0, withA(PC[b.col], .9 - q * .4), 1, 0); s *= 1 + q * .9; GLR.spr(T.spr[b.col], x, y, s, s, T.o ? b.rot : 0, white((1 - q) * b.al), .2, 0); continue; }
    GLR.spr(T.spr[b.col], x, y, s, s, T.o ? b.rot : b.sr ? t * b.sr : 0, b.al < 1 ? white(b.al) : W1, 0, 0);
  }
}
