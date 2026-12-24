// 盤面物理（2D，單位公分，原點在盤面圓心，y 向上）。不碰畫面，可以直接在 Node 測。
export const R = 0.7;                 // 彈珠半徑
export const RAIL = { out: 23, inn: 21.1, exit: 128, foot: 235, start: 238 };
const G = 640, DEG = Math.PI / 180, NAIL = 0.11, WALL = 0.14;

export const WINDOW = { x: 0, y: 3.6, w: 21, h: 9.6 };     // 三個滾筒的窗
export const START = { x: 0, y: -9.6, w: 1.32 };           // 湯口：進去就轉一次
export const SIDE = [                                       // 旁邊的小口
  { x: -13.4, y: -7.4, w: 1.25 }, { x: 13.4, y: -7.4, w: 1.25 },
  { x: -9.2, y: -13.6, w: 1.2 }, { x: 9.2, y: -13.6, w: 1.2 }];
export const GATE = { x: 0, y: -16.9, w: 8.6 };            // 大閘門：中大獎才開
export const MILLS = [{ x: -16.6, y: 4.4, r: 1.55 }, { x: 16.6, y: 4.4, r: 1.55 }, { x: -7.4, y: 16.2, r: 1.35 }, { x: 7.4, y: 16.2, r: 1.35 }];
export const WARP = [{ x: -12.75, y: 1.6, w: 0.98 }, { x: 12.75, y: 1.6, w: 0.98 }];
export const STAGE = { y: -4.75, k: 0.0125, gap: 1.12, x: 10.4 };
export const DRAIN = { y: -21.4, w: 1.7 };
export const stageY = x => STAGE.y + STAGE.k * x * x;

function buildWalls() {
  const s = [], add = (x1, y1, x2, y2, e = 0.35) => s.push({ x1, y1, x2, y2, e });
  // 屋頂（弧形唐破風）
  const roof = []; for (let i = 0; i <= 8; i++) { const t = i / 8, x = 12.6 * t; roof.push([x, 13.6 - 4.9 * Math.pow(t, 0.8) + 0.9 * Math.sin(t * Math.PI) * -0.25]); }
  for (const m of [-1, 1]) for (let i = 0; i < 8; i++) add(m * roof[i][0], roof[i][1], m * roof[i + 1][0], roof[i + 1][1]);
  // 窗框側面、底面
  for (const m of [-1, 1]) {
    add(m * 12.6, 8.6, m * 11.5, 8.2); add(m * 11.5, 8.2, m * 11.5, -1.6); add(m * 11.5, -1.6, 0, -1.9);
    // 舞台：兩片往中間斜，中間留缺口
    let px = STAGE.x, py = stageY(px);
    add(m * px, py + 0.75, m * px, py);
    for (let i = 1; i <= 6; i++) { const x = STAGE.x + (STAGE.gap - STAGE.x) * i / 6, y = stageY(x); add(m * px, py, m * x, y, 0.2); px = x; py = y; }
    // 暗道口（接住掉在窗框旁邊的珠子，送上舞台）
    const w = WARP[m < 0 ? 0 : 1]; add(w.x - w.w, w.y + 0.5, w.x - w.w * 0.82, w.y - 1); add(w.x + w.w, w.y + 0.5, w.x + w.w * 0.82, w.y - 1);
  }
  for (const p of [START, ...SIDE]) { add(p.x - p.w, p.y, p.x - p.w * 0.8, p.y - 1.7); add(p.x + p.w, p.y, p.x + p.w * 0.8, p.y - 1.7); }
  // 底部漏斗
  add(RAIL.inn * Math.cos(RAIL.foot * DEG), RAIL.inn * Math.sin(RAIL.foot * DEG), -DRAIN.w, DRAIN.y, 0.2);
  add(RAIL.out * Math.cos(-50 * DEG), RAIL.out * Math.sin(-50 * DEG), DRAIN.w, DRAIN.y, 0.2);
  // 右上的緩衝塊：打太大力會撞到彈回來
  const a = 34 * DEG; add(23 * Math.cos(a), 23 * Math.sin(a), 19.9 * Math.cos(a - .05), 19.9 * Math.sin(a - .05), 0.55);
  return s;
}
const segDist = (s, x, y) => { const dx = s.x2 - s.x1, dy = s.y2 - s.y1, t = Math.max(0, Math.min(1, ((x - s.x1) * dx + (y - s.y1) * dy) / (dx * dx + dy * dy))); return Math.hypot(x - s.x1 - dx * t, y - s.y1 - dy * t); };

function buildNails(walls) {
  const n = [], D = 1.74;                      // D：珠子一定過得去的最小釘距
  const free = (x, y, d = D) => n.every(q => Math.hypot(q[0] - x, q[1] - y) > d);
  const put = (x, y) => n.push([x, y], [-x, y]);
  const line = (x1, y1, x2, y2, gap, skip = []) => { const L = Math.hypot(x2 - x1, y2 - y1), k = Math.round(L / gap); for (let i = 0; i <= k; i++) if (!skip.includes(i)) put(x1 + (x2 - x1) * i / k, y1 + (y2 - y1) * i / k); };
  // 往湯口的釘路，中間缺兩段會漏珠
  line(-10.4, -5.9, -7.7, -7.03, 0.6); line(-5.6, -7.45, -1.72, -9.1, 0.6);
  for (const p of SIDE) if (p.x < 0) { line(p.x - 3.4, p.y + 2.3, p.x - 1.6, p.y + 0.7, 0.8); put(p.x + 1.35, p.y + 1.25); }
  // 暗道口上方擋兩根，只有彈得巧的珠子進得去
  put(-12.05, 3.3);
  // 貼著外框的釘子：把沿著牆滑的珠子彈回場內
  for (const [a, d] of [[158, 0.62], [176, 0.55], [193, 0.6]]) { const c = Math.cos(a * DEG), q = Math.sin(a * DEG); n.push([(RAIL.inn - d) * c, (RAIL.inn - d) * q], [-(RAIL.out - d) * c, (RAIL.out - d) * q]); }
  // 天釘：打出來先撞這一排
  for (let i = 0; i < 4; i++) put(-1.25 - i * 2.35, 20.3 - i * i * 0.13);
  const wallOk = (x, y) => walls.every(w => segDist(w, x, y) > D + 0.02) && MILLS.every(m => Math.hypot(m.x - x, m.y - y) > m.r + 1.62);
  const ringOk = (x, y) => { const r = Math.hypot(x, y), a = Math.atan2(y, x) / DEG; return r < ((a > 114 || a < -120) ? RAIL.inn : RAIL.out) - 1.68; };
  const inside = (x, y) => (Math.abs(x) < 12.6 && y > -5.6 && y < 14.6 - Math.abs(x) * 0.42) || (Math.abs(x) < 8.8 && y < -15.4) || (Math.abs(x) < 2.6 && y < -5 && y > -12) || Math.abs(x) < 1.8 && y > 18.4;
  let row = 0;
  for (let y = 19.2; y > -19.5; y -= 1.98, row++) for (let i = 0; i <= 10; i++) {
    const x = -(i + (row & 1 ? 0.5 : 0)) * 2.42, yy = y + 0.14 * Math.sin(i * 2.1 + row);
    for (const [dx, dy] of [[0, 0], [0.35, 0], [-0.35, 0], [0, 0.35], [0, -0.35], [0.5, 0.4], [-0.5, -0.4]]) {
      const X = Math.min(0, x + dx), Y = yy + dy; if (!ringOk(X, Y) || !ringOk(-X, Y) || inside(X, Y) || !wallOk(X, Y) || !wallOk(-X, Y) || !free(X, Y) || (X && Math.abs(X) < D / 2)) continue;
      if (X === 0) n.push([0, Y]); else put(X, Y); break;
    }
  }
  return n;
}
export const WALLS = buildWalls();
export const NAILS = buildNails(WALLS);

export class Board {
  constructor(rng = Math.random, max = 160) {
    this.rng = rng; this.max = max; this.n = 0;
    for (const k of ['x', 'y', 'vx', 'vy', 'age', 'still', 'tube', 'hue']) this[k] = new Float32Array(max);
    this.st = new Uint8Array(max);            // 0 在軌道上，1 在盤面，2 在暗道裡
    this.mills = MILLS.map(m => ({ ...m, a: rng() * 6, w: 0 }));
    this.gate = 0; this.events = []; this.nudges = 0; this.acc = 0;
    // 分格，加快碰撞查詢
    this.cell = 1.5; this.gw = 34; this.grid = Array.from({ length: 34 * 34 }, () => []);
    const put = (x, y, o) => { const i = Math.floor(x / 1.5) + 17, j = Math.floor(y / 1.5) + 17; if (i >= 0 && j >= 0 && i < 34 && j < 34) { const c = this.grid[j * 34 + i]; if (!c.includes(o)) c.push(o); } };
    for (const [x, y] of NAILS) { const o = { t: 0, x, y }; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) put(x + a * 0.95, y + b * 0.95, o); }
    for (const w of WALLS) { const o = { t: 1, ...w }, L = Math.hypot(w.x2 - w.x1, w.y2 - w.y1); for (let d = 0; d <= L + .4; d += 0.4) { const f = Math.min(1, d / L), x = w.x1 + (w.x2 - w.x1) * f, y = w.y1 + (w.y2 - w.y1) * f; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) put(x + a * 0.95, y + b * 0.95, o); } }
  }
  // power 0..1
  launch(power) {
    if (this.n >= this.max) return false;
    const i = this.n++, a = RAIL.start * DEG, r = RAIL.out - R - 0.05, v = (221 + 66 * power) * (1 + (this.rng() - 0.5) * 0.02);
    this.x[i] = r * Math.cos(a); this.y[i] = r * Math.sin(a);
    this.vx[i] = v * Math.sin(a); this.vy[i] = -v * Math.cos(a); if (this.vy[i] < 0) { this.vx[i] *= -1; this.vy[i] *= -1; }
    this.st[i] = 0; this.age[i] = this.still[i] = this.tube[i] = 0; return true;
  }
  kill(i) { const l = --this.n; if (i !== l) for (const k of ['x', 'y', 'vx', 'vy', 'age', 'still', 'tube', 'hue', 'st']) this[k][i] = this[k][l]; }
  hit(i, nx, ny, pen, e, mu, kind) {
    this.x[i] += nx * pen; this.y[i] += ny * pen;
    const vn = this.vx[i] * nx + this.vy[i] * ny; if (vn >= 0) return 0;
    const j = -(1 + (vn < -18 ? e : 0)) * vn, tx = -ny, ty = nx, vt = this.vx[i] * tx + this.vy[i] * ty;
    this.vx[i] += nx * j - tx * vt * mu; this.vy[i] += ny * j - ty * vt * mu;
    if (vn < -30) this.events.push({ t: kind, x: this.x[i], y: this.y[i], v: -vn });
    return j;
  }
  step(dt) { this.acc = Math.min(this.acc + dt, 0.08); const h = 1 / 720; while (this.acc >= h) { this.sub(h); this.acc -= h; } }
  sub(h) {
    const { x, y, vx, vy, st, rng } = this;
    for (const m of this.mills) { m.a += m.w * h; m.w *= 1 - 0.9 * h; }
    for (let i = this.n - 1; i >= 0; i--) {
      this.age[i] += h;
      if (st[i] === 2) {                       // 暗道：沿管子滑到舞台
        this.tube[i] += h * 2.6; const s = x[i] < 0 ? -1 : 1, t = this.tube[i];
        if (t >= 1) { st[i] = 1; x[i] = s * 9.2; y[i] = stageY(9.2) + R + 0.25; vx[i] = -s * (22 + rng() * 34); vy[i] = 0; }
        else { x[i] = s * (12.75 - 3.55 * t * t); y[i] = 0.9 + (stageY(9.2) + R + 0.25 - 0.9) * t; }
        continue;
      }
      vy[i] -= G * h; x[i] += vx[i] * h; y[i] += vy[i] * h;
      let rr = Math.hypot(x[i], y[i]), a = Math.atan2(y[i], x[i]) / DEG; if (a < -90) a += 360;
      if (st[i] === 0) {
        if (rr > RAIL.out - R) { const nx = -x[i] / rr, ny = -y[i] / rr; this.hit(i, nx, ny, rr - RAIL.out + R, 0.1, 0.0004, 'rail'); }
        else if (a > RAIL.exit && rr < RAIL.inn + R) this.hit(i, x[i] / rr, y[i] / rr, RAIL.inn + R - rr, 0.1, 0.0004, 'rail');
        if (a < RAIL.exit - 8) st[i] = 1;
        else if (a > RAIL.start + 1) { this.events.push({ t: 'foul' }); this.kill(i); }
        continue;
      }
      // 盤面外框：左邊是內軌，右邊是外軌，中間平滑接起來
      let lim = RAIL.out; if (a > 116) lim = a > 230 ? RAIL.inn : RAIL.out - (RAIL.out - RAIL.inn) * Math.min(1, (a - 116) / 14);
      if (rr > lim - R) this.hit(i, -x[i] / rr, -y[i] / rr, Math.min(rr - lim + R, 0.12), 0.35, 0.002, 'wall');
      // 釘子與牆
      const c = this.grid[(Math.floor(y[i] / 1.5) + 17) * 34 + Math.floor(x[i] / 1.5) + 17];
      if (c) for (const o of c) {
        if (o.t === 0) {
          const dx = x[i] - o.x, dy = y[i] - o.y, d2 = dx * dx + dy * dy, m = R + NAIL;
          if (d2 < m * m) { const d = Math.sqrt(d2) || 1e-4, q = (rng() - 0.5) * 0.1, nx = dx / d - dy / d * q, ny = dy / d + dx / d * q, l = Math.hypot(nx, ny); this.hit(i, nx / l, ny / l, m - d, 0.6, 0.015, 'nail'); }
        } else {
          const dx = o.x2 - o.x1, dy = o.y2 - o.y1, t = Math.max(0, Math.min(1, ((x[i] - o.x1) * dx + (y[i] - o.y1) * dy) / (dx * dx + dy * dy)));
          const px = x[i] - o.x1 - dx * t, py = y[i] - o.y1 - dy * t, d2 = px * px + py * py, m = R + WALL;
          if (d2 < m * m) { const d = Math.sqrt(d2) || 1e-4; this.hit(i, px / d, py / d, m - d, o.e, 0.001, 'wall'); }
        }
      }
      // 風車
      for (const m of this.mills) {
        const dx = x[i] - m.x, dy = y[i] - m.y; if (dx * dx + dy * dy > (m.r + R) ** 2) continue;
        for (let k = 0; k < 4; k++) {
          const ca = Math.cos(m.a + k * Math.PI / 2), sa = Math.sin(m.a + k * Math.PI / 2), t = Math.max(0, Math.min(m.r, dx * ca + dy * sa));
          const px = dx - ca * t, py = dy - sa * t, d = Math.hypot(px, py) || 1e-4, lim2 = R + 0.13; if (d >= lim2) continue;
          const nx = px / d, ny = py / d, wx = -sa * t * m.w, wy = ca * t * m.w, rvn = (vx[i] - wx) * nx + (vy[i] - wy) * ny;
          x[i] += nx * (lim2 - d); y[i] += ny * (lim2 - d);
          if (rvn < 0) { const arm = (ca * t) * ny - (sa * t) * nx, inv = arm * arm / 3.2, j = -1.35 * rvn / (1 + inv); vx[i] += nx * j; vy[i] += ny * j; m.w = Math.max(-34, Math.min(34, m.w - arm * j / 3.2)); if (rvn < -40) this.events.push({ t: 'mill', x: x[i], y: y[i], v: -rvn }); }
        }
      }
      // 各個入口
      if (this.pocket(i)) continue;
      // 卡住就輕推一下
      const sp = Math.abs(vx[i]) + Math.abs(vy[i]);
      if (sp < 14) { if ((this.still[i] += h) > 0.7) { vx[i] += (rng() - 0.5) * 90; vy[i] += 40 + rng() * 40; this.still[i] = 0; this.nudges++; this.onNudge?.(x[i], y[i]); } } else this.still[i] = Math.max(0, this.still[i] - h * 0.5);
      if (this.age[i] > 25) { this.events.push({ t: 'lost' }); this.kill(i); }
    }
    // 珠子互撞
    for (let i = 0; i < this.n; i++) if (st[i] === 1) for (let j = i + 1; j < this.n; j++) if (st[j] === 1) {
      const dx = x[j] - x[i]; if (dx > 1.4 || dx < -1.4) continue; const dy = y[j] - y[i], d2 = dx * dx + dy * dy; if (d2 >= 4 * R * R || d2 === 0) continue;
      const d = Math.sqrt(d2), nx = dx / d, ny = dy / d, p = (2 * R - d) / 2; x[i] -= nx * p; y[i] -= ny * p; x[j] += nx * p; y[j] += ny * p;
      const v = (vx[j] - vx[i]) * nx + (vy[j] - vy[i]) * ny; if (v < 0) { const q = -0.85 * v; vx[i] -= nx * q; vy[i] -= ny * q; vx[j] += nx * q; vy[j] += ny * q; if (v < -50) this.events.push({ t: 'ball', x: x[i], y: y[i], v: -v }); }
    }
  }
  pocket(i) {
    const X = this.x[i], Y = this.y[i], inP = (p, d) => Math.abs(X - p.x) < p.w && Y < p.y - d && Y > p.y - d - 1.1;
    if (inP(START, 0.55)) { this.events.push({ t: 'start', x: X, y: Y }); this.kill(i); return true; }
    for (let k = 0; k < 4; k++) if (inP(SIDE[k], 0.55)) { this.events.push({ t: 'side', k, x: X, y: Y }); this.kill(i); return true; }
    for (let k = 0; k < 2; k++) if (inP(WARP[k], 0.2)) { this.st[i] = 2; this.tube[i] = 0; this.events.push({ t: 'warp', x: X, y: Y }); return true; }
    if (this.gate && Math.abs(X - GATE.x) < GATE.w && Y < GATE.y) { this.events.push({ t: 'gate', x: X, y: Y }); this.kill(i); return true; }
    if (Y < DRAIN.y + 0.1 || Y < -23) { this.events.push({ t: 'out', x: X, y: Y }); this.kill(i); return true; }
    return false;
  }
}
