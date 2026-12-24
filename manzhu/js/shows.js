// 八種大獎各自的演出：道具、珠子從哪裡倒、鏡頭、燈光顏色。規則在 game.js，這裡只管好看。
import * as T from '../lib/three.min.js';
import { bucketTex, tex, soft } from './textures.js';
import { TUB } from './flood.js';
import { duckGeo } from './capy.js';
import { KINDS } from './game.js';
const rnd = (a, b) => a + Math.random() * (b - a), clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t;
const bounce = t => { t = clamp(t); return t < .7 ? (t / .7) ** 2 : 1 - .22 * (1 - ((t - .85) / .15) ** 2); };
// 倒珠時的鏡頭 [x, y, 寬, 高, 仰角, 方位, 跟隨速度]
export const CAMS = {
  duck: [0, 44, 80, 104, 18, .16, 2.4], milk: [4, 50, 82, 100, 13, -.24, 2.6], orange: [0, 42, 84, 112, 15, .06, 3], bucket: [0, 54, 84, 108, 5, -.14, 2.6], boss: [0, 46, 86, 114, 17, .24, 3], full: [0, 44, 80, 104, 20, .16, 2.2], gold: [0, 62, 108, 134, 8, 0, 1.7], wave: [0, 47, 150, 128, 8, -.34, 2.4],
};
export const HUE = { duck: .13, milk: .57, orange: .06, bucket: .09, boss: .97, full: .02, gold: .12, wave: .55 };
const N = 36;
export class Shows {
  constructor(o) {
    Object.assign(this, o); const { scene } = this, add = (g, m, p, x = 0, y = 0, z = 0) => { const e = new T.Mesh(g, m); e.position.set(x, y, z); e.castShadow = true; e.receiveShadow = true; p.add(e); return e; }, std = (color, roughness, metalness = 0, q = {}) => new T.MeshStandardMaterial({ color, roughness, metalness, ...q });
    this.kind = null; this.t = 0; this.o = {};
    // 鴨子：大獎時掉下來浮在珠子上，也會列隊跑過去
    this.duckM = new T.InstancedMesh(duckGeo(), std(0xffffff, .34, 0, { vertexColors: true, envMapIntensity: .9 }), N); this.duckM.castShadow = true; this.duckM.frustumCulled = false; this.duckM.count = 0; scene.add(this.duckM); this.ducks = Array.from({ length: N }, () => ({ on: 0 }));
    // 大牛乳瓶
    { const g = this.bottle = new T.Group(), p = [[0, -6], [4.6, -6], [5, -5.4], [5, 2.6], [4.4, 4.4], [2.7, 6.6], [2.5, 9], [2.9, 9.2], [2.9, 10], [2.3, 10], [2.2, 6.4]].map(q => new T.Vector2(...q)); add(new T.LatheGeometry(p, 40), new T.MeshPhysicalMaterial({ color: 0xdff4f6, roughness: .08, transparent: true, opacity: .35, side: T.DoubleSide, depthWrite: false, envMapIntensity: 2 }), g).renderOrder = 4; this.milk = add(new T.CylinderGeometry(4.7, 4.4, 8.4, 36), std(0xfff8ea, .4, 0, { emissive: 0xfff0d8, emissiveIntensity: .25 }), g, 0, -1.6); add(new T.CylinderGeometry(5.08, 5.08, 3.6, 40, 1, true), std(0xd8402c, .45), g, 0, -1.6); const lb = new T.Mesh(new T.PlaneGeometry(4.6, 4.6), new T.MeshBasicMaterial({ map: this.art.symTex[3], transparent: true })); lb.position.set(0, -1.6, 5.2); g.add(lb); g.scale.setScalar(1.25); g.visible = false; scene.add(g); }
    // 大橘子和炸開的皮
    { const g = this.orange = new T.Group(), m = std(0xff7a0c, .5, 0, { envMapIntensity: .7, emissive: 0xff5a00, emissiveIntensity: .12 }), s = add(new T.SphereGeometry(8, 40, 28), m, g); s.scale.y = .9; add(new T.CylinderGeometry(.4, .6, 1.6, 8), std(0x4b3a1a, .8), g, 0, 7.6); const lf = new T.Shape(); lf.moveTo(0, 0); lf.quadraticCurveTo(3, 3.4, 7, .6); lf.quadraticCurveTo(3.4, -2, 0, 0); const l = add(new T.ShapeGeometry(lf, 10), std(0x3f8f2c, .5, 0, { side: T.DoubleSide }), g, 0, 7.6); l.rotation.set(-1, .2, .25); g.visible = false; scene.add(g);
      const pm = std(0xff7a0c, .55, 0, { side: T.DoubleSide }); this.peel = Array.from({ length: 9 }, (_, i) => { const q = add(new T.SphereGeometry(8, 8, 8, i * .698, .6, .25, 1.4), pm, scene); q.visible = false; return { q, v: new T.Vector3(), w: new T.Vector3() }; }); }
    // 三個大木桶
    { const p = [[0, 0], [5.6, 0], [6.4, 11], [6, 11], [5.2, .8], [0, .8]].map(q => new T.Vector2(...q)), geo = new T.LatheGeometry(p, 34), m = std(0xffffff, .55, 0, { map: tex(bucketTex()), envMapIntensity: .6, side: T.DoubleSide }), fill = new T.MeshBasicMaterial({ color: new T.Color(.55, .55, .58) }); geo.translate(0, -5, 0); this.pails = [[-15.5, .86], [15.5, 1.12], [0, 1.6]].map(([x, s]) => { const g = new T.Group(); add(geo, m, g); const f = add(new T.CylinderGeometry(6, 5.8, .4, 30), fill, g, 0, 4.4); g.scale.setScalar(s); g.visible = false; scene.add(g); return { g, f, x, s, a: 0, t: 0 }; }); }
    // 巨大化的豚老闆
    { const g = this.boss = this.M.capy.group.clone(true); g.scale.setScalar(2.15); g.visible = false; scene.add(g); }
    // 鴨隊長：站在桶緣，頭上綁毛巾
    { const g = this.cap = new T.Group(), dg = duckGeo().clone(), dc = dg.attributes.color; for (let i = 0; i < dc.count; i++) if (dc.getX(i) < .3) dc.setXYZ(i, 1, .62, .03); add(dg, std(0xffffff, .34, 0, { vertexColors: true, envMapIntensity: .9 }), g); const red = std(0xd8402c, .8), ink = std(0x1a0f0c, .18), wh = std(0xffffff, .3), h = add(new T.TorusGeometry(.98, .17, 10, 36), red, g, 0, 2.42, 1.08); h.rotation.x = Math.PI / 2 - .2; h.castShadow = false;
      for (const s of [-1, 1]) { const e = add(new T.SphereGeometry(.23, 18, 14), ink, g, s * .6, 1.83, 1.98), w = add(new T.SphereGeometry(.075, 10, 8), wh, g, s * .56, 1.93, 2.18), br = add(new T.CylinderGeometry(.05, .05, .4, 8), ink, g, s * .55, 2.2, 2.0); e.scale.set(1, 1.15, .8); br.rotation.z = Math.PI / 2 + s * -.42; br.rotation.y = s * .5; e.castShadow = w.castShadow = br.castShadow = false; }
      for (const s of [-1, 1]) { const k = add(new T.CylinderGeometry(.05, .3, .9, 8), red, g, s * .34, 2.3, -.2); k.rotation.set(-.9, 0, s * .9); } g.scale.setScalar(2); g.position.set(4, 25.2, 15.6); g.visible = false; scene.add(g); this.cx = 34; this.cv = 0; this.cy = 25.2; }
    // 金月
    { const c = document.createElement('canvas'); c.width = c.height = 512; const q = c.getContext('2d'), r = q.createRadialGradient(220, 200, 30, 256, 256, 250); r.addColorStop(0, '#fffbe2'); r.addColorStop(.7, '#ffe08a'); r.addColorStop(1, '#ffb93c'); q.fillStyle = r; q.beginPath(); q.arc(256, 256, 250, 0, 7); q.fill(); q.fillStyle = 'rgba(214,140,40,.28)'; for (const [x, y, a] of [[170, 170, 46], [320, 140, 30], [350, 300, 62], [200, 340, 38], [270, 230, 20], [120, 280, 24], [290, 410, 26]]) { q.beginPath(); q.arc(x, y, a, 0, 7); q.fill(); }
      this.moon = new T.Group(); const d = new T.Mesh(new T.CircleGeometry(30, 64), new T.MeshBasicMaterial({ map: tex(c), transparent: true, color: new T.Color(1.5, 1.35, 1.1) })), h = new T.Mesh(new T.PlaneGeometry(190, 190), new T.MeshBasicMaterial({ map: soft(), color: new T.Color(1.2, .62, .14), transparent: true, opacity: .8, blending: T.AdditiveBlending, depthWrite: false })); h.position.z = -.5; this.moon.add(h, d); this.moon.visible = false; scene.add(this.moon); }
  }
  surf(x, z) { const s = this.sea.group.visible ? this.sea.at(x, z) : -3, t = Math.abs(x) < TUB.x && z > TUB.z0 && z < TUB.z1 ? Math.max(TUB.floor, this.flood.lv ?? TUB.floor) : 0; return Math.max(s, t, 0); }
  duck(o) { const d = this.ducks.find(d => !d.on); if (d) Object.assign(d, { on: 1, mode: 'fall', vx: 0, vy: 0, vz: 0, r: rnd(-3, 3), w: rnd(-5, 5), tilt: 0, k: 1, land: 0 }, o); }
  flock() { for (let i = 0; i < 10; i++) this.duck({ mode: 'run', x: -44 - i * 5.4, y: 41, z: 4 + (i % 2) * 2.2, s: i ? 1.35 : 2, r: Math.PI / 2, i }); this.audio.play('duck'); }
  // 鴨隊長的動作：說話時蹦，中獎時狂跳，珠海高過桶緣就浮起來
  captain(dt, t, talk, story, party) {
    const g = this.cap; if (story) this.capOn = 1; if (!this.capOn) return; g.visible = true; this.cx += (4 - this.cx) * Math.min(1, dt * 2.6); const walk = Math.abs(this.cx - 4) > .6, y = Math.max(25.2, (this.sea.group.visible ? this.sea.at(this.cx, 16) : 0) + 2.4), fl = y > 25.3; if (this.hy === undefined) this.hy = 0;
    this.cv -= 260 * dt; this.hy += this.cv * dt; if (this.hy <= 0) { this.hy = 0; this.cv = talk ? 34 : walk ? 26 : party && Math.random() < dt * 9 ? rnd(24, 44) : 0; } this.cy += (y - this.cy) * Math.min(1, dt * (fl ? 9 : 14)); g.position.set(this.cx, this.cy + this.hy, 15.6 + (fl ? 3 : 0)); g.rotation.set(fl ? Math.sin(t * 2) * .1 : 0, walk ? -1.2 : story ? -.55 : -.2 + Math.sin(t * .5) * .25, (walk ? Math.sin(t * 15) * .16 : 0) + (fl ? Math.sin(t * 1.6) * .14 : 0));
    const sq = this.hy ? 1.05 : 1; g.scale.set(2 / sq, 2 * sq, 2 / sq);
  }
  // ---- 一場大獎
  start(e) {
    this.end(true); this.kind = e.kind; this.t = 0; this.e = e; this.poured = 0; const { M, audio } = this;
    if (e.kind === 'duck') { const n = Math.min(22, 11 + Math.round(e.mult * 2)); for (let i = 0; i < n; i++) { let x = rnd(-20, 20); if (x > -19 && x < -4 && i % 3) x += 16; this.duck({ x, y: 92 + i * 7.5 + rnd(0, 6), z: rnd(4.5, 11), s: i % 5 === 0 ? 2.1 : rnd(1, 1.5) }); } audio.play('duck'); }
    if (e.kind === 'milk') { this.bottle.visible = true; audio.play('milk'); } if (e.kind === 'orange') this.orange.visible = true; if (e.kind === 'bucket') this.pails.forEach(p => { p.g.visible = true; p.a = 0; p.t = 0; p.f.visible = true; p.go = 0; });
    if (e.kind === 'boss') { this.boss.visible = true; M.capy.group.visible = false; } if (e.kind === 'gold') { this.moon.visible = true; audio.play('moon'); } if (e.kind === 'wave') { this.sea.tsunami(74); audio.play('wave'); }
  }
  pour() {
    const { S, flood, sparks, audio, M } = this;
    if (this.kind === 'orange') { this.orange.visible = false; audio.play('burst'); S.shake = 1.2; S.flash = S.calm() ? .06 : .5; flood.boom(0, 8, 190); sparks.burst(130, 0, 30, 9, 120, [6, 2.2, .2], 1, .5); this.peel.forEach((p, i) => { p.q.visible = true; p.q.position.set(0, 30, 9); const a = i / 9 * 6.283; p.v.set(Math.cos(a) * rnd(40, 80), rnd(80, 150), Math.sin(a) * 30 + 30); p.w.set(rnd(-9, 9), rnd(-9, 9), rnd(-9, 9)); }); }
    if (this.kind === 'boss') { audio.play('dive'); S.shake = 1.35; S.pulse = 1; S.flash = S.calm() ? .06 : .4; flood.boom(-4, 8, 260, 20); M.capy.group.visible = true; flood.body.vy = 80; sparks.burst(120, -4, 24, 10, 120, [5, 4, 2.4], 1.1, .45); if (this.sea.level > 0) this.sea.hit(-4, 12, 260, 14); }
    if (this.kind === 'gold') { S.flash = S.calm() ? .08 : .7; S.shake = 1; for (const s of [-1, 1]) sparks.burst(80, s * 24, 60, 10, 90, [7, 4.5, .8], 1.6, .45, 90); }
    if (this.kind === 'wave') { S.shake = 1.3; S.flash = S.calm() ? .06 : .4; }
  }
  // 下一顆珠子從哪裡出來。實際的珠子和只有畫面的珠子共用
  spawn() {
    const o = this.o, k = this.kind, u = this.frac, sl = () => { o.x = rnd(-20.5, 20.5); o.y = rnd(76.6, 84); o.z = rnd(6.5, 9.5); o.vx = rnd(-14, 14); o.vy = rnd(-60, 20); o.vz = rnd(-6, 20); }; o.c = Math.random() < .035 ? 1 : 0;
    if (k === 'milk') { o.c = 2; if (Math.random() < (this.e.mult > 2 ? .5 : .82)) { const b = this.mouth, a = rnd(0, 6.283), r = Math.sqrt(Math.random()) * 2.9; o.x = b.x + rnd(-1, 1); o.y = b.y + Math.cos(a) * r; o.z = b.z + Math.sin(a) * r; o.vx = rnd(-72, -34); o.vy = rnd(-60, -10); o.vz = rnd(-9, 9); } else sl(); }
    else if (k === 'orange') { o.c = Math.random() < .85 ? 3 : 0; if (u < .32) { const a = rnd(0, 6.283), e = rnd(.35, 1.4), v = rnd(70, 215); o.x = rnd(-4, 4); o.y = rnd(26, 33); o.z = rnd(6, 11); o.vx = Math.cos(a) * Math.cos(e) * v; o.vy = Math.sin(e) * v; o.vz = Math.sin(a) * Math.cos(e) * v * .5; } else sl(); }
    else if (k === 'bucket') { const p = this.pails[u < .14 ? 0 : u < .42 ? 1 : 2], a = rnd(0, 6.283), r = Math.sqrt(Math.random()) * 6.2 * p.s; o.x = clamp(p.x + Math.cos(a) * r, -23, 23); o.y = 79 + rnd(-6, 5) * p.s; o.z = clamp(9.5 + Math.sin(a) * r * .6, 4, 13.5); o.vx = rnd(-10, 10); o.vy = rnd(-130, -50); o.vz = rnd(-10, 8); }
    else if (k === 'gold') { o.c = 1; if (Math.random() < .3) { const s = Math.random() < .5 ? -1 : 1; o.x = s * 21.5; o.y = 27; o.z = 9.5; o.vx = -s * rnd(4, 60); o.vy = rnd(190, 245); o.vz = rnd(-8, 8); } else sl(); }
    else { sl(); if (k === 'duck' && Math.random() < .4) o.c = 4; }
    return o;
  }
  // 海嘯浪頭上飛起來的珠子（只有畫面）
  crest() { const w = this.sea.wave, o = this.o; if (!w || w.A < 12) return null; o.c = 0; o.x = rnd(-1, 1) * (this.sea.px || 106) * .95; o.z = w.z + rnd(-6, 12); o.y = this.sea.at(o.x, Math.min(100, Math.max(-24, o.z))) + rnd(-1, 5); o.vx = rnd(-18, 18); o.vy = rnd(-10, 80); o.vz = rnd(50, 130); return o; }
  step(dt, t) {
    this.t += dt; const { S, G, flood, sparks, audio, M } = this, g = G(), k = this.kind, q = this.t, K = k && KINDS[k]; this.frac = g.pourTotal ? g.poured / g.pourTotal : 0; const live = g.phase === 'flood' && k;
    if (this.bottle.visible) { const b = this.bottle, i = clamp(q / .8), e = 1 - (1 - i) ** 3, o = live && this.frac < 1 ? 0 : clamp((this.out = (this.out || 0) + dt) / .5); if (!o) this.out = 0; const a = lerp(.2, 2.02, e) + Math.sin(t * 23) * .025 * (this.frac > 0 ? 1 : 0); b.position.set(lerp(52, 27, e) + o * o * 60, lerp(112, 88, e) + o * 20, 12); b.rotation.z = a; b.rotation.y = 0; this.mouth = new T.Vector3(b.position.x - Math.sin(a) * 13, b.position.y + Math.cos(a) * 13, 12); this.milk.scale.y = Math.max(.05, 1 - this.frac); this.milk.position.y = -5.8 + 4.2 * this.milk.scale.y; if (o >= 1) b.visible = false; }
    if (this.orange.visible) { const u = clamp(q / K.lead); this.orange.position.set(0, 142 - 114 * u * u, 9); this.orange.rotation.set(q * 3, q * 2, 0); }
    for (const p of this.peel) if (p.q.visible) { p.v.y -= 420 * dt; p.q.position.addScaledVector(p.v, dt); p.q.rotation.x += p.w.x * dt; p.q.rotation.y += p.w.y * dt; if (p.q.position.y < -12) p.q.visible = false; }
    this.pails.forEach((p, i) => { if (!p.g.visible) return; const at = [0, .14, .42][i], on = live && this.frac >= at && q > K.lead && (i === 0 || this.frac > at), i0 = clamp((q - i * .09) / .42); if (on && !p.go) { p.go = 1; audio.play('bucket', { rate: 1.15 - i * .2 }); S.shake = Math.max(S.shake, .5 + i * .35); S.pulse = Math.max(S.pulse, .4 + i * .3); if (i === 2) audio.play('gate', { vol: .8 }); } p.a += ((p.go ? 2.25 : 0) - p.a) * Math.min(1, dt * 9); if (p.a > 1.2) p.f.visible = false; if (p.go) p.t += dt; const out = clamp((p.t - (i === 2 ? 1.6 : .9)) / .4); p.g.position.set(p.x, lerp(134, 78, bounce(i0)) + out * out * 70, 10); p.g.rotation.x = p.a; if (out >= 1) p.g.visible = false; });
    if (this.boss.visible) { const u = q / K.lead; if (u < 1) { this.boss.position.set(-4, 158 - 138 * u * u, 8); this.boss.rotation.set(-u * .5, .2 + u * 6.283, .1); this.boss.scale.setScalar(2.15); } else { const v = clamp((u - 1) / .3); this.boss.scale.set(2.15 + v * .7, 2.15 * (1 - v), 2.15 + v * .5); this.boss.position.y = 20 - v * 6; if (v >= 1) this.boss.visible = false; } }
    if (this.forceMoon) this.moon.visible = true;
    if (this.moon.visible) { const on = ['flood', 'fever', 'last', 'tally'].includes(g.phase) && k === 'gold' || this.forceMoon; this.mo = lerp(this.mo || 0, on ? 1 : 0, 1 - Math.exp(-dt * (on ? 2 : 4))); this.moon.position.set(0, 34 + 66 * this.mo, -20); this.moon.children[0].material.opacity = this.mo * (.75 + .12 * Math.sin(t * 5)); if (!on && this.mo < .03) this.moon.visible = false; if (on && live && Math.random() < dt * 40) sparks.add(rnd(-60, 60), rnd(90, 130), rnd(-10, 40), rnd(-8, 8), rnd(-30, -10), 0, 2.4, rnd(.2, .45), 6, 4, .8, 18); }
    // 鴨子
    let n = 0; const m = this.mat ||= new T.Matrix4(), eu = this.eu ||= new T.Euler(), qt = this.qt ||= new T.Quaternion(), p3 = this.p3 ||= new T.Vector3(), s3 = this.s3 ||= new T.Vector3();
    for (const d of this.ducks) { if (!d.on) continue;
      if (d.mode === 'run') { d.x += 62 * dt; const h = Math.abs(Math.sin(t * 13 + d.i * 1.3)); d.y = 40.5 + h * 3; d.tilt = Math.sin(t * 13 + d.i) * .22; if (d.x > 46) d.on = 0; }
      else if (d.mode === 'fall') { d.vy -= 520 * dt; d.y += d.vy * dt; d.x += d.vx * dt; d.r += d.w * dt; const y = this.surf(d.x, d.z); if (d.y < y + d.s * .9) { d.y = y + d.s * .9; if (!d.land) { flood.boom(d.x, d.z, 46 + d.s * 26, 4 + d.s); audio.play('quack', { rate: 1.9 - d.s * .5, vol: .55, pan: d.x / 25 }); } if (d.land++ > 1) { d.mode = 'float'; d.vy = 0; } else d.vy *= -.42; } }
      else { const y = this.surf(d.x, d.z) + d.s * (.75 + .16 * Math.sin(t * 2.4 + d.x)); d.vy += ((y - d.y) * 60 - d.vy * 9) * dt; d.y += d.vy * dt; d.tilt = Math.sin(t * 2 + d.z) * .13; d.r += Math.sin(t * .5 + d.x) * .3 * dt; if (this.leave) { d.k -= dt * 1.6; if (d.k <= 0) d.on = 0; } }
      p3.set(d.x, d.y, d.z); eu.set(0, d.r, d.tilt); qt.setFromEuler(eu); s3.setScalar(d.s * Math.max(.01, d.k)); m.compose(p3, qt, s3); this.duckM.setMatrixAt(n++, m); }
    this.duckM.count = n; this.duckM.visible = n > 0; if (n) this.duckM.instanceMatrix.needsUpdate = true; if (!n) this.leave = 0;
  }
  // 收場；keep 時留著浮在桶裡的鴨子（連莊時一起玩）
  end(keep) { this.kind = keep ? this.kind : null; if (!keep) this.leave = 1; this.orange.visible = this.boss.visible = false; this.M.capy.group.visible = true; for (const p of this.pails) p.g.visible = false; for (const d of this.ducks) if (d.on && d.mode === 'fall') d.mode = 'float'; if (keep) { const f = this.ducks.filter(d => d.on && d.mode === 'float'); f.slice(0, Math.max(0, f.length - 12)).forEach(d => d.on = 0); this.leave = 0; } }
}
