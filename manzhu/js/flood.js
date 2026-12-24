// 珠海物理（3D，單位公分）。木桶裡和半空中的珠子都在這裡，不碰畫面，可以在 Node 測。
export const r = 0.7;
export const TUB = { x: 25, z0: 1.6, z1: 14.6, floor: 9, rim: 22, wall: 1.3 };
const G = 720, CELL = 1.45, X0 = -31, Y0 = 0, Z0 = -1.5, NX = 43, NY = 30, NZ = 24;
const D = 2 * r, D2 = D * D;

export class Flood {
  constructor(max = 3400) {
    this.max = max; this.n = 0; this.awake = 0;
    for (const k of ['x', 'y', 'z', 'px', 'py', 'pz', 'vx', 'vy', 'vz', 'bx', 'by', 'bz', 'tint', 'bury', 'rx', 'ry', 'rz']) this[k] = new Float32Array(max);
    this.sleep = new Uint8Array(max);        // 0..: 連續靜止的步數；255 = 睡著
    this.next = new Int32Array(max); this.head = new Int32Array(NX * NY * NZ).fill(-1); this.used = new Int32Array(max); this.nu = 0;
    // 會浮起來的豚老闆：身體、頭兩顆橢球
    this.body = { y: TUB.rim - 4.2, vy: 0, parts: [{ x: -11.5, fix: 11, dy: 0, z: 7.4, a: 4.4, b: 3.4, c: 4.4 }, { x: -11.5, dy: 0, z: 7.4, a: 5.5, b: 5, c: 4.8 }, { x: -11.5, dy: 6.4, z: 8.9, a: 4, b: 3.5, c: 4.7 }] };
    this.hits = 0; this.hitV = 0; this.splash = 0; this.spilled = 0; this.acc = 0; this.drain = 0; this.surge = 0;
  }
  add(x, y, z, vx = 0, vy = 0, vz = 0, tint = 0) {
    if (this.n >= this.max) return -1;
    const i = this.n++; this.x[i] = this.px[i] = x; this.y[i] = this.py[i] = y; this.z[i] = this.pz[i] = z;
    this.vx[i] = vx; this.vy[i] = vy; this.vz[i] = vz; this.sleep[i] = 0; this.tint[i] = tint; this.bury[i] = 0; return i;
  }
  kill(i) { const l = --this.n; if (i !== l) for (const k of ['x', 'y', 'z', 'px', 'py', 'pz', 'vx', 'vy', 'vz', 'tint', 'sleep', 'bury', 'rx', 'ry', 'rz']) this[k][i] = this[k][l]; }
  inTub(i) { return this.y[i] > TUB.floor && this.y[i] < TUB.rim + 9 && Math.abs(this.x[i]) < TUB.x + 1 && this.z[i] < TUB.z1 + 1; }
  count() { let c = 0; for (let i = 0; i < this.n; i++) if (this.inTub(i)) c++; return c; }
  // 水位：把桶面切成 12x4 格，取每格最高的珠子平均
  level() {
    const h = this.hm ||= new Float32Array(48); h.fill(TUB.floor); let c = 0;
    for (let i = 0; i < this.n; i++) if (this.sleep[i] > 6 && this.y[i] < TUB.rim + 3 && this.inTub(i)) { const k = Math.min(11, Math.max(0, ((this.x[i] + TUB.x) / 50 * 12) | 0)) * 4 + Math.min(3, Math.max(0, ((this.z[i] - TUB.z0) / 13 * 4) | 0)); if (this.y[i] > h[k]) h[k] = this.y[i]; c++; }
    if (c < 40) return TUB.floor; let s = 0; for (const v of h) s += v; return s / 48;
  }
  step(dt) { this.hits = this.hitV = 0; this.acc = Math.min(this.acc + dt, 1 / 14); const h = 1 / 120; while (this.acc >= h - 1e-6) { this.sub(h); this.acc -= h; } }
  // 固定的形狀：木桶、機台正面、地板、豚老闆
  solid(i, h) {
    const { x, y, z } = this; let X = x[i], Y = y[i], Z = z[i], hit = 0, nx = 0, ny = 0, nz = 0;
    const T = TUB, out = T.wall;
    if (Z < 0.3 + r && Y > T.rim - 1) { Z = 0.3 + r; nz = 1; hit = 1; }                   // 機台玻璃正面
    if (Y < T.rim + r) {
      const ax = Math.abs(X), sx = X < 0 ? -1 : 1, inX = ax < T.x + out * 0.5, inZ = Z < T.z1 + out * 0.5;
      if (inX && inZ) {
        // 桶內
        if (Y < T.floor + r) { Y = T.floor + r; ny = 1; hit = 1; }
        const edge = Y > T.rim ? Math.sqrt(Math.max(0, D2 / 4 - (Y - T.rim) ** 2)) : r;  // 滾過桶緣
        if (ax > T.x - edge) { if (Y > T.rim && ax > T.x) { const yy = T.rim + r; if (Y < yy) { Y = yy; ny = 1; hit = 1; X += sx * 0.05; } } else { X = sx * (T.x - edge); nx = -sx; hit = 1; } }
        if (Z > T.z1 - edge) { if (Y > T.rim && Z > T.z1) { const yy = T.rim + r; if (Y < yy) { Y = yy; ny = 1; hit = 1; Z += 0.05; } } else { Z = T.z1 - edge; nz = -1; hit = 1; } }
        if (Z < T.z0 + r) { Z = T.z0 + r; nz = 1; hit = 1; }
      } else {
        // 桶外
        if (ax < T.x + out + r && inZ && Y < T.rim) { X = sx * (T.x + out + r); nx = sx; hit = 1; }
        else if (Z < T.z1 + out + r && ax < T.x + out && Y < T.rim) { Z = T.z1 + out + r; nz = 1; hit = 1; }
        if (Y < r) { Y = r; ny = 1; hit = 1; }
      }
    }
    for (const p of this.body.parts) {
      const cy = p.fix || this.body.y + p.dy, dy = Y - cy; if (dy > p.b + r || dy < -p.b - r) continue;
      const qx = (X - p.x) / (p.a + r), qy = dy / (p.b + r), qz = (Z - p.z) / (p.c + r), q = qx * qx + qy * qy + qz * qz;
      if (q < 1) { const s = 1 / Math.sqrt(q + 1e-6); X = p.x + (X - p.x) * s; Y = cy + dy * s; Z = p.z + (Z - p.z) * s; const l = Math.hypot(qx / p.a, qy / p.b, qz / p.c) + 1e-6; nx = qx / p.a / l; ny = qy / p.b / l; nz = qz / p.c / l; hit = 1; }
    }
    if (hit) {
      const vn = this.vx[i] * nx + this.vy[i] * ny + this.vz[i] * nz;
      if (vn < -45) { const j = -0.36 * vn; this.bx[i] += nx * j; this.by[i] += ny * j; this.bz[i] += nz * j; this.hits++; this.hitV += -vn; }
      const f = 0.06; X -= (X - this.px[i]) * f * (1 - nx * nx); Z -= (Z - this.pz[i]) * f * (1 - nz * nz);
      x[i] = X; y[i] = Y; z[i] = Z;
    }
  }
  // 有東西重重掉進桶裡：整桶珠子彈起來
  boom(x0, z0, f, rad = 16) { for (let i = 0; i < this.n; i++) { if (!this.inTub(i)) continue; const dx = this.x[i] - x0, dz = this.z[i] - z0, k = Math.exp(-(dx * dx + dz * dz) / (rad * rad)) * Math.min(1, .25 + (this.y[i] - TUB.floor) / 9); this.wake(i); this.vy[i] += f * k * (.55 + Math.random() * .7); this.vx[i] += dx / rad * f * .30 * k + (Math.random() - .5) * 26; this.vz[i] += Math.max(-.2, dz / rad) * f * .16 * k; this.sleep[i] = 0; } }
  wake(i) { if (this.sleep[i] === 255) { this.sleep[i] = 0; this.px[i] = this.x[i]; this.py[i] = this.y[i]; this.pz[i] = this.z[i]; this.vx[i] = this.vy[i] = this.vz[i] = 0; } }
  wakeNear(X, Y, Z, d) { for (let i = 0; i < this.n; i++) if (this.sleep[i] === 255 && (this.x[i] - X) ** 2 + (this.y[i] - Y) ** 2 + (this.z[i] - Z) ** 2 < d * d) this.wake(i); }
  sub(h) {
    const { x, y, z, px, py, pz, vx, vy, vz, bx, by, bz, sleep, next, head, used } = this;
    // 豚老闆浮沉
    const B = this.body, lv = this.lv ?? TUB.floor, up = (this.seaY ?? -9) > TUB.rim - 1, want = up ? this.seaY + 2 : Math.max(TUB.rim - 4.2, Math.min(TUB.rim - 1.2, lv - 1.4)), cap = up || B.y > TUB.rim ? 260 : 14, k = up ? 5 : 1;
    B.vy += ((want - B.y) * 26 * k - B.vy * 7 * (k > 1 ? 2.2 : 1)) * h; B.vy = Math.max(-cap, Math.min(cap, B.vy)); B.y += B.vy * h;
    const moving = Math.abs(B.vy) > 0.6;
    for (let k = 0; k < this.nu; k++) head[used[k]] = -1; this.nu = 0;
    let aw = 0;
    for (let i = this.n - 1; i >= 0; i--) {
      if (sleep[i] === 255) {
        if (moving) for (const p of B.parts) { const a = (x[i] - p.x) / (p.a + r + .1), b = (y[i] - (p.fix || B.y + p.dy)) / (p.b + r + .1), c = (z[i] - p.z) / (p.c + r + .1); if (a * a + b * b + c * c < 1) { this.wake(i); break; } }
        if (sleep[i] === 255) continue;
      }
      aw++; vy[i] -= G * h; if (y[i] < 5 && z[i] > TUB.z1) { vz[i] += 95 * h; vx[i] += (x[i] > 0 ? 30 : -30) * h; }      // 灑到地上的往外滾走
      const s2 = vx[i] * vx[i] + vy[i] * vy[i] + vz[i] * vz[i]; if (s2 > 62500) { const s = 250 / Math.sqrt(s2); vx[i] *= s; vy[i] *= s; vz[i] *= s; }
      px[i] = x[i]; py[i] = y[i]; pz[i] = z[i]; bx[i] = by[i] = bz[i] = 0;
      x[i] += vx[i] * h; y[i] += vy[i] * h; z[i] += vz[i] * h;
      if (z[i] > 62 || Math.abs(x[i]) > 58 || y[i] < -5) { this.kill(i); this.spilled++; }
    }
    this.awake = aw;
    for (let i = 0; i < this.n; i++) {
      const c = ((x[i] - X0) / CELL) | 0, d = ((y[i] - Y0) / CELL) | 0, e = ((z[i] - Z0) / CELL) | 0;
      if (y[i] > TUB.rim + 4.5 || c < 0 || d < 0 || e < 0 || c >= NX || d >= NY || e >= NZ || x[i] < X0 || z[i] < Z0) { next[i] = -2; continue; }
      const g = (d * NZ + e) * NX + c; if (head[g] === -1) used[this.nu++] = g; next[i] = head[g]; head[g] = i;
    }
    for (let it = 0; it < 2; it++) for (let i = 0; i < this.n; i++) {
      if (sleep[i] === 255) continue;
      if (next[i] !== -2) {
        const c = ((x[i] - X0) / CELL) | 0, d = ((y[i] - Y0) / CELL) | 0, e = ((z[i] - Z0) / CELL) | 0;
        for (let b = d > 0 ? d - 1 : 0, b1 = d < NY - 1 ? d + 1 : d; b <= b1; b++) for (let k = e > 0 ? e - 1 : 0, k1 = e < NZ - 1 ? e + 1 : e; k <= k1; k++) for (let a = c > 0 ? c - 1 : 0, a1 = c < NX - 1 ? c + 1 : c; a <= a1; a++) {
          for (let j = head[(b * NZ + k) * NX + a]; j >= 0; j = next[j]) {
            const zz = sleep[j] === 255; if (j === i || (!zz && j < i)) continue;
            const dx = x[j] - x[i], dy = y[j] - y[i], dz = z[j] - z[i], q = dx * dx + dy * dy + dz * dz; if (q >= D2 || q < 1e-8) continue;
            const l = Math.sqrt(q), nx = dx / l, ny = dy / l, nz = dz / l, pen = D - l;
            const v = (vx[j] - vx[i]) * nx + (vy[j] - vy[i]) * ny + (vz[j] - vz[i]) * nz;
            if (zz && (v < -42 || pen > 0.22)) this.wake(j);
            const wj = sleep[j] === 255 ? 0 : 0.5 + 0.28 * ny, wi = 1 - wj;
            x[i] -= nx * pen * wi; y[i] -= ny * pen * wi; z[i] -= nz * pen * wi; x[j] += nx * pen * wj; y[j] += ny * pen * wj; z[j] += nz * pen * wj;
            if (it === 0 && v < -40) { const q2 = -0.3 * v * 0.5; bx[i] -= nx * q2; by[i] -= ny * q2; bz[i] -= nz * q2; if (wj) { bx[j] += nx * q2; by[j] += ny * q2; bz[j] += nz * q2; } this.hits++; this.hitV -= v; }
          }
        }
      }
      this.solid(i, h);
    }
    const ih = 1 / h;
    for (let i = 0; i < this.n; i++) {
      if (sleep[i] === 255) continue;
      const damp = y[i] < TUB.rim + 6 ? 0.992 : 0.999;
      vx[i] = (x[i] - px[i]) * ih * damp + bx[i]; vy[i] = (y[i] - py[i]) * ih * damp + by[i]; vz[i] = (z[i] - pz[i]) * ih * damp + bz[i];
      // 一小段時間內幾乎沒離開原位就睡著，桶子滿了也不拖慢
      const ex = x[i] - this.rx[i], ey = y[i] - this.ry[i], ez = z[i] - this.rz[i];
      if (ex * ex + ey * ey + ez * ez < 0.03 && y[i] > 5) { if (++sleep[i] > 32) { sleep[i] = 255; vx[i] = vy[i] = vz[i] = 0; } } else { sleep[i] = 0; this.rx[i] = x[i]; this.ry[i] = y[i]; this.rz[i] = z[i]; }
    }
  }
  // 從桶底放掉 k 顆，讓上面的珠子自然往下塌
  suck(k, X = 0, w = 22, rng = Math.random) {
    let done = 0;
    for (let t = 0; t < k; t++) {
      const cx = X + (rng() - 0.5) * 2 * w; let best = -1, by = 1e9;
      for (let s = 0; s < 40 && this.n; s++) { const i = (rng() * this.n) | 0; if (!this.inTub(i)) continue; const q = (this.y[i] - TUB.floor) * 1.6 + Math.abs(this.x[i] - cx) * 0.35; if (q < by) { by = q; best = i; } }
      if (best < 0) break; const X1 = this.x[best], Y1 = this.y[best], Z1 = this.z[best]; this.kill(best); this.wakeNear(X1, Y1 + 0.9, Z1, 2.3); done++;
    }
    return done;
  }
  // 睡著的珠子下面空了就叫醒；每格畫面掃一小段就好
  support() {
    const { x, y, z, sleep, head, next } = this; const step = Math.max(1, this.n >> 3); let i = this.sc || 0;
    for (let c = 0; c < step && this.n; c++, i++) {
      if (i >= this.n) i = 0; if (sleep[i] !== 255 || y[i] < TUB.floor + r + 0.15 || y[i] < r + 0.15) continue;
      const a = ((x[i] - X0) / CELL) | 0, d = ((y[i] - Y0) / CELL) | 0, e = ((z[i] - Z0) / CELL) | 0; let ok = 0;
      for (let b = d - 1; b <= d && !ok; b++) for (let k = e - 1; k <= e + 1 && !ok; k++) for (let q = a - 1; q <= a + 1 && !ok; q++) { if (b < 0 || k < 0 || q < 0 || k >= NZ || q >= NX || b >= NY) continue; for (let j = head[(b * NZ + k) * NX + q]; j >= 0; j = next[j]) if (j !== i && j < this.n && y[j] < y[i] - 0.3 && (x[j] - x[i]) ** 2 + (y[j] - y[i]) ** 2 + (z[j] - z[i]) ** 2 < D2 * 1.12) { ok = 1; break; } }
      if (!ok) { const B = this.body; for (const p of B.parts) { const u = (x[i] - p.x) / (p.a + r + .2), v = (y[i] - (p.fix || B.y + p.dy)) / (p.b + r + .2), w = (z[i] - p.z) / (p.c + r + .2); if (u * u + v * v + w * w < 1) ok = 1; } if (Math.abs(y[i] - TUB.rim - r) < .2 && (Math.abs(x[i]) > TUB.x - r || z[i] > TUB.z1 - r)) ok = 1; }
      if (!ok) this.wake(i);
    }
    this.sc = i;
  }
  // 給畫面用：被埋得越深越暗
  shade() { const lv = this.lv ?? TUB.floor; for (let i = 0; i < this.n; i++) { const t = this.inTub(i) ? Math.max(0, Math.min(1, (lv - this.y[i]) / 7)) : 0; this.bury[i] += (t - this.bury[i]) * 0.12; } }
}
