// 大獎名稱和升格、還沒完、連莊：一塊一塊會通電的燈箱。掉下來是暗的，著地閃兩下才亮；最後一塊落地，整排一起衝亮、燈泡開始跑
import * as T from '../lib/three.min.js';
import { tex } from './textures.js';
const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t, cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const PX = 400, EDGE = .1, STEP = .118;      // 一塊寬 1 時的像素、邊框寬、燈泡間隔
const path = (w, h, r, n) => { const S = [[w - 2 * r, 0], [Math.PI / 2 * r, 1], [h - 2 * r, 0], [Math.PI / 2 * r, 1]], L = 2 * (w + h - 4 * r) + 2 * Math.PI * r, o = []; for (let i = 0; i < n; i++) { let d = i / n * L, a = 0, x = -w / 2 + r, y = h / 2; for (let k = 0; ; k = (k + 1) % 4) { const [l, c] = S[k]; if (d <= l) { if (c) { const q = d / r; x += Math.sin(q) * r * Math.cos(a) + (1 - Math.cos(q)) * r * Math.sin(a); y += Math.sin(q) * r * Math.sin(a) - (1 - Math.cos(q)) * r * Math.cos(a); } else { x += Math.cos(a) * d; y += Math.sin(a) * d; } break; } d -= l; if (c) { x += r * Math.cos(a) + r * Math.sin(a); y += r * Math.sin(a) - r * Math.cos(a); a -= Math.PI / 2; } else { x += Math.cos(a) * l; y += Math.sin(a) * l; } } o.push([x, y]); } return o; };
const ring = (w, h) => { const a = w - EDGE * 1.1, b = h - EDGE * 1.1; return path(a, b, .05, Math.round((a + b) * 2 / STEP / 3) * 3); };   // 三的倍數，跑起來接得上
function face(ch, w, h, on) {
  const W = Math.round(PX * w), H = Math.round(PX * h), [c, g] = cv(W, H), b = EDGE * PX, rr = (a, r) => { g.beginPath(); g.roundRect ? g.roundRect(a, a, W - a * 2, H - a * 2, r) : g.rect(a, a, W - a * 2, H - a * 2); };
  if (!on) { rr(4, 36); g.fillStyle = '#e9dcb8'; g.fill(); rr(10, 31); const e = g.createLinearGradient(0, 0, 0, H); e.addColorStop(0, '#1f7358'); e.addColorStop(1, '#0c3d2f'); g.fillStyle = e; g.fill(); rr(b, 14); g.fillStyle = '#04120d'; g.fill(); rr(b + 5, 10); g.fillStyle = '#3a0d08'; g.fill(); for (const [x, y] of ring(w, h)) { const X = W / 2 + x * PX, Y = H / 2 - y * PX; for (const [r, f, d] of [[11.5, '#06251b', 0], [8.6, '#8a7648', 0], [2.8, '#e9dcb8', 2.6]]) { g.beginPath(); g.arc(X - d, Y - d, r, 0, 7); g.fillStyle = f; g.fill(); } } }
  else { rr(b + 5, 10); const e = g.createRadialGradient(W / 2, H * .47, 16, W / 2, H * .5, Math.hypot(W, H) * .4); e.addColorStop(0, '#f0432a'); e.addColorStop(.6, '#d5230f'); e.addColorStop(1, '#930f06'); g.fillStyle = e; g.fill(); g.save(); g.clip(); g.fillStyle = '#ffffff14'; for (let x = 0; x < W; x += 13) g.fillRect(x, 0, 5, H); g.restore(); }
  g.font = '300px Lub'; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; const m = g.measureText(ch), l = m.actualBoundingBoxLeft, r = m.actualBoundingBoxRight, u = m.actualBoundingBoxAscent, d = m.actualBoundingBoxDescent, sx = Math.min((W - b * 2 - 56) / (l + r), 1.2), sy = Math.min((H - b * 2 - 62) / (u + d), sx * 1.36); g.translate(W / 2 - (r - l) / 2 * sx, H / 2 + (u - d) / 2 * sy); g.scale(sx, sy);     // 字撐滿面板，直的可以拉長一點
  if (on) { g.shadowColor = '#ffd9a0'; g.shadowBlur = 14; } g.fillStyle = on ? '#fffaea' : '#6d3a28'; g.fillText(ch, 0, 0); if (on) { g.shadowBlur = 0; g.fillText(ch, 0, 0); } return tex(c);
}
const blob = (a, b, c) => { const [e, g] = cv(128, 128), q = g.createRadialGradient(64, 64, 1, 64, 64, 63); q.addColorStop(0, '#fff'); q.addColorStop(a, '#fff'); q.addColorStop(a + .07, `rgba(255,214,140,${b})`); q.addColorStop(.52, `rgba(255,150,50,${c})`); q.addColorStop(1, 'rgba(255,120,30,0)'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); return tex(e); };
let bulb, halo; const col = new T.Color(), m4 = new T.Matrix4(), pl = new T.PlaneGeometry(1, 1);
const plane = (map, o, add) => { const m = new T.Mesh(pl, new T.MeshBasicMaterial({ map, color: new T.Color(.62, .62, .62), transparent: true, depthTest: false, depthWrite: false, ...(add ? { blending: T.AdditiveBlending } : {}) })); m.renderOrder = o; return m; };
class Bulbs {
  constructor(pts, order) { this.pts = pts; this.m = new T.InstancedMesh(pl, new T.MeshBasicMaterial({ map: bulb ||= blob(.2, .55, .16), transparent: true, blending: T.AdditiveBlending, depthTest: false, depthWrite: false }), pts.length); this.m.renderOrder = order; this.m.frustumCulled = false; pts.forEach(([x, y], i) => { m4.makeScale(.115, .115, 1).setPosition(x, y, 0); this.m.setMatrixAt(i, m4); this.m.setColorAt(i, col.setRGB(0, 0, 0)); }); }
  set(f) { this.pts.forEach((p, i) => { const v = Math.max(0, f(i)); this.m.setColorAt(i, col.setRGB(v * 1.25, v * .86, v * .42)); }); this.m.instanceColor.needsUpdate = true; }
}
const TILT = [.045, -.035, .04, -.045, .035, -.04];
export class BigWord {
  // sub：掛在大獎名稱下面的小一排
  constructor(o) { Object.assign(this, o); this.g = new T.Group(); this.cam.add(this.g); this.w = null; this.lit = 0; this.memo = {}; }
  clear() { this.g.traverse(o => { if (o.isMesh) { o.material.dispose(); o.dispose?.(); } }); this.g.clear(); this.w = null; }
  tex(ch, w, h, on) { return this.memo[[ch, w, h, on]] ||= face(ch, w, h, on); }
  // 一塊的寬高：直的手機把燈箱拉高，字就更大
  plan(parts, view) { const n = parts.length, asp = view.w / view.h, hh = Math.tan(14 * Math.PI / 180) * 100, ww = hh * asp, ws = parts.map(p => [...p].length > 1 ? .5 + [...p].length * .27 : /[0-9]/.test(p) ? .72 : 1), sum = ws.reduce((a, b) => a + b, 0) + (n - 1) * .015, h = this.sub ? 1.06 : +clamp(1.02 + (n - 2) * .16 + (asp < .8 ? .08 : -.1), 1.02, 1.34).toFixed(2); return { ws, h, sum, hh, sz: this.sub ? Math.min(ww * 1.7 / sum, hh * (asp < .8 ? .24 : .3)) : Math.min(ww * 1.975 / sum, hh * 1.02 / h) }; }
  warm(name, view) { const p = [...name], { ws, h } = this.plan(p, view), keep = {}; p.forEach((c, i) => [0, 1].forEach(on => { keep[[c, ws[i], h, on]] = 1; })); for (const k in this.memo) if (!keep[k]) { this.memo[k].dispose(); delete this.memo[k]; } p.forEach((c, i) => [0, 1].forEach(on => this.tex(c, ws[i], h, on))); }
  // text：字串（一字一塊）或陣列（自己分塊）；size：1 小獎到 5 最大獎，越大衝得越久越亮
  show(text, life, { size = 1, y = null } = {}) {
    this.clear(); this.ask = [text, life, size, y]; const p = [...text], { ws, h } = this.plan(p, this.view()), n = p.length; let x = -(ws.reduce((a, b) => a + b, 0) + (n - 1) * .015) / 2;
    const items = p.map((c, i) => { const w = ws[i], g = new T.Group(), off = plane(this.tex(c, w, h, 0), 24), on = plane(this.tex(c, w, h, 1), 25), b = new Bulbs(ring(w, h), 26), at = x + w / 2; x += w + .015; for (const m of [off, on]) m.scale.set(w, h, 1); g.add(off, on, b.m); g.visible = false; this.g.add(g); return { g, off, on, b, at }; });
    const hl = plane(halo ||= blob(.02, .5, .2), 23, 1); hl.material.color.setScalar(0); this.g.add(hl); this.w = { t: 0, life, items, n, size, h, y, hl, p, vw: 0 };
  }
  end() { if (this.w) this.w.life = Math.min(this.w.life, this.w.t); }
  step(dt) {
    this.lit = Math.max(0, this.lit - dt * 3.4); const w = this.w; if (!w) return; const view = this.view(), calm = this.calm(), big = w.size >= 3; w.t += dt; const { n, items } = w, { sum, hh, sz } = this.plan(w.p, view), gap = this.sub ? .1 : n > 3 ? .24 : .32, land = .16, last = (n - 1) * gap + land, out = clamp((w.t - w.life) / .35), d = w.t - last;
    const up = d > 0 ? Math.exp(-d * (big ? 3.2 : 5)) : 0, cy = w.y !== null ? w.y * hh : this.sub ? this.under() * hh : hh * .16, start = calm ? 1.12 : this.sub ? 2.2 : 3.4;
    items.forEach((q, i) => { const t = w.t - i * gap, end = i === n - 1; if (t < 0) return; if (!q.g.visible) { q.g.visible = true; this.onHit(i, end, w.size, n); }
      const e = t - land, k = e < 0 ? lerp(start, calm ? 1 : .94, (t / land) ** 2) : calm ? 1 : 1 + .06 * Math.exp(-e * 9) * Math.sin(e * 40) + .012 * Math.sin(w.t * 9 + i) + (big && d > 0 ? .05 : .025) * up;
      q.g.position.set(q.at * sz, cy + out * hh * .4, -100); q.g.scale.setScalar(sz * k * (1 + out * .4)); q.g.rotation.z = TILT[i % 6] * (n > 1 ? 1 : 0); const a = clamp(t / .08) * (1 - out); q.off.material.opacity = a;
      // 通電：閃兩下才亮。安靜模式只慢慢亮起來，不閃也不衝
      const f = calm ? clamp(e / .35) : e < 0 ? 0 : e < .05 ? 1 : e < .09 ? .12 : e < .14 ? .95 : e < .18 ? .3 : 1; if (e >= 0 && !q.lit) { q.lit = 1; this.lit = calm ? .15 : end ? 1.1 + w.size * .1 : .8; this.onLit?.(i, end, w.size, n); }
      // 大獎衝亮以後，光再一塊一塊掃過去兩趟
      const sweep = big && d > .45 && !calm ? Math.max(0, 1 - Math.abs(((d - .45) * 2.6 * n) % (n * 1.6) - i) * 1.1) * .8 : 0; q.on.material.opacity = a * f; q.on.material.color.setScalar(.62 * (calm ? 1 : 1 + .55 * Math.exp(-Math.max(0, e - .18) * 9) + (big ? 1.1 : .75) * up * up + sweep * .7));
      const N = q.b.pts.length, sp = big ? 20 : 13; q.b.set(j => { if (!f) return 0; if (calm) return a * f * 1.3; if (d <= 0) return a * f * (.35 + 1.5 * Math.max(0, 1 - Math.abs(((j / N - w.t * 1.7) % 1 + 1) % 1 - .5) * 4)); if (up > .4) return a * (big ? 4.6 : 3.8); return a * (big ? ((j - (w.t * sp | 0)) % 3 + 3) % 3 ? 2.9 : .2 : ((j - (w.t * sp | 0)) % 3 + 3) % 3 ? 2.3 : .25); }); });
    w.hl.position.set(0, cy + out * hh * .4, -101); w.hl.scale.set(sum * sz * 1.9, w.h * sz * 2.6, 1); w.hl.material.color.setScalar(calm ? 0 : up * (this.sub ? .25 : .3 + w.size * .1) * (1 - out)); if (out >= 1) this.clear();
  }
}
