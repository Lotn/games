// 豚老闆：用距離場捏形狀，再轉成網格（surface nets），載入時算一次。
import * as T from '../lib/three.min.js';
const V = Math.hypot, mx = Math.max, mn = Math.min;
const ell = (x, y, z, a, b, c) => { const k = V(x / a, y / b, z / c), q = V(x / a / a, y / b / b, z / c / c); return q ? k * (k - 1) / q : -mn(a, b, c); };
const box = (x, y, z, a, b, c, r) => { const X = mx(Math.abs(x) - a, 0), Y = mx(Math.abs(y) - b, 0), Z = mx(Math.abs(z) - c, 0); return V(X, Y, Z) - r; };
const sm = (a, b, k) => { const h = mx(0, mn(1, .5 + .5 * (b - a) / k)); return b + (a - b) * h - k * h * (1 - h); };
function headSDF(x, y, z) {
  const ax = Math.abs(x); let d = ell(x, y - .5, z + .5, 3.25, 2.75, 3.3);
  d = sm(d, box(x, y + .55, z - 2.0, 1.15, .75, 1.35, 1.25), 1.5);           // 方方的長鼻吻
  d = sm(d, ell(ax - 1.7, y + 1.1, z - .9, 1.5, 1.3, 1.6), .9);              // 臉頰
  d = sm(d, ell(ax - 1.95, y - 1.75, z - 1.7, .8, .55, .75), .5);             // 眉骨
  d = sm(d, ell(ax - 2.35, y - 2.75, z + 1.5, .72, .82, .42), .35);          // 耳朵
  d = mx(d, -ell(ax - 2.42, y - 2.95, z + .98, .4, .48, .35));
  return d;
}
function bodySDF(x, y, z) {
  const ax = Math.abs(x); let d = ell(x, y, z, 5.4, 4.9, 4.6); d = sm(d, ell(x, y - 3.2, z + .3, 3.9, 3.2, 3.5), 1.6);
  d = sm(d, ell(ax - 3.3, y - .6, z - 3.4, 1.35, 2.4, 1.4), .8); return d;
}
export function mesh(f, s, n, color) {
  const N = n + 1, h = 2 * s / n, v = new Float32Array(N ** 3), id = (i, j, k) => (k * N + j) * N + i, at = i => -s + i * h;
  for (let k = 0; k < N; k++) for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) v[id(i, j, k)] = f(at(i), at(j), at(k));
  const pos = [], idx = [], map = new Int32Array(N ** 3).fill(-1);
  for (let k = 0; k < n; k++) for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    let c = 0, X = 0, Y = 0, Z = 0; const q = []; for (let b = 0; b < 8; b++) q.push(v[id(i + (b & 1), j + (b >> 1 & 1), k + (b >> 2))]);
    if (q.every(a => a < 0) || q.every(a => a >= 0)) continue;
    for (let a = 0; a < 8; a++) for (const e of [1, 2, 4]) { const b = a | e; if (b === a || (q[a] < 0) === (q[b] < 0)) continue; const t = q[a] / (q[a] - q[b]); X += (a & 1) + (e === 1 ? t : 0); Y += (a >> 1 & 1) + (e === 2 ? t : 0); Z += (a >> 2) + (e === 4 ? t : 0); c++; }
    map[id(i, j, k)] = pos.length / 3; pos.push(at(i) + X / c * h, at(j) + Y / c * h, at(k) + Z / c * h);
  }
  for (let k = 1; k < n; k++) for (let j = 1; j < n; j++) for (let i = 1; i < n; i++) {
    const a = v[id(i, j, k)] < 0; const Q = (p, q, r, s) => { a ? idx.push(p, q, r, p, r, s) : idx.push(p, r, q, p, s, r); };
    if (a !== v[id(i + 1, j, k)] < 0) Q(map[id(i, j - 1, k - 1)], map[id(i, j, k - 1)], map[id(i, j, k)], map[id(i, j - 1, k)]);
    if (a !== v[id(i, j + 1, k)] < 0) Q(map[id(i - 1, j, k - 1)], map[id(i - 1, j, k)], map[id(i, j, k)], map[id(i, j, k - 1)]);
    if (a !== v[id(i, j, k + 1)] < 0) Q(map[id(i - 1, j - 1, k)], map[id(i, j - 1, k)], map[id(i, j, k)], map[id(i - 1, j, k)]);
  }
  const P = new Float32Array(pos), M = new Float32Array(P.length), C = new Float32Array(P.length), e = .05;
  for (let i = 0; i < P.length; i += 3) { const [x, y, z] = [P[i], P[i + 1], P[i + 2]]; let a = f(x + e, y, z) - f(x - e, y, z), b = f(x, y + e, z) - f(x, y - e, z), c = f(x, y, z + e) - f(x, y, z - e), l = V(a, b, c) || 1; M.set([a / l, b / l, c / l], i); C.set(color(x, y, z, b / l), i); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(M, 3)); g.setAttribute('color', new T.BufferAttribute(C, 3)); g.setIndex(idx); return g;
}
const L = (a, b, t) => a.map((v, i) => v + (b[i] - v) * mx(0, mn(1, t))), FUR = [.27, .115, .045], LITE = [.47, .24, .10], DARK = [.055, .018, .010], hair = (x, y, z) => .9 + .2 * (Math.sin(x * 9 + Math.sin(y * 7) * 2) * Math.sin(y * 11 + z * 5) * .5 + .5);
function headCol(x, y, z) {
  let c = L(FUR, LITE, (z - .6) * .32 - (y - .3) * .25); if (z > 3.3) c = L(c, DARK, (y + .28) * 4 + (z - 4.1) * 2.2 - mx(0, Math.abs(x) - .8) * 3.4);
  if (V(Math.abs(x) - 2.42, y - 2.95, z + 1.0) < .62) c = L(c, [.5, .2, .13], .7); const k = hair(x, y, z); return c.map(v => v * k);
}
// 玩具鴨：身體、頭、尾巴、扁嘴，一個網格就好
function duckSDF(x, y, z) { let d = ell(x, y + .3, z, 1.75, 1.35, 2.15); d = sm(d, ell(x, y - .5, z + 1.9, .7, .8, .9), .7); d = sm(d, ell(x, y - 1.55, z - 1.15, 1.18, 1.12, 1.15), .35); d = sm(d, ell(Math.abs(x) - 1.55, y + .1, z + .3, .45, .7, 1.15), .25); return sm(d, box(x, y - 1.3, z - 2.35, .42, .04, .45, .13), .12); }
let dg; export const duckGeo = () => dg ||= mesh(duckSDF, 3.4, 40, (x, y, z) => z > 2.18 && y < 1.62 && y > .9 ? [.95, .22, .02] : Math.hypot(Math.abs(x) - .62, y - 1.85, z - 2.05) < .3 ? [.02, .01, .01] : [1, .62, .03]);
export function capybara() {
  const g = new T.Group(), fur = new T.MeshStandardMaterial({ vertexColors: true, roughness: .82, metalness: 0, envMapIntensity: .55 });
  const body = new T.Mesh(mesh(bodySDF, 7.6, 40, (x, y, z) => L(FUR, LITE, (z - 2) * .12).map(v => v * hair(x, y, z))), fur); g.add(body);
  const head = new T.Group(); head.position.set(0, 6.4, 1.4); g.add(head); head.add(new T.Mesh(mesh(headSDF, 5.2, 64, headCol), fur));
  const black = new T.MeshStandardMaterial({ color: 0x120805, roughness: .12, envMapIntensity: 1.6 }), lidM = new T.MeshStandardMaterial({ color: new T.Color(.25, .105, .042), roughness: .85, envMapIntensity: .5 });
  const eyes = [], lids = [], smiles = [];
  for (const s of [-1, 1]) {
    const e = new T.Group(); e.position.set(s * 2.05, 1.5, 2.32); e.rotation.y = s * .38; head.add(e);
    const b = new T.Mesh(new T.SphereGeometry(.62, 20, 16), black); e.add(b); eyes.push(b); const hl = new T.Mesh(new T.SphereGeometry(.15, 8, 6), new T.MeshBasicMaterial({ color: 0xffffff })); hl.position.set(-.2, .22, .52); b.add(hl);
    const lid = new T.Mesh(new T.SphereGeometry(.7, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), lidM); e.add(lid); lids.push(lid);
    const sm2 = new T.Mesh(new T.TorusGeometry(.62, .13, 8, 18, Math.PI), black); sm2.position.set(0, -.2, .42); sm2.visible = false; e.add(sm2); smiles.push(sm2);
    const n = new T.Mesh(new T.SphereGeometry(.24, 10, 8), black); n.scale.set(.75, 1.1, .5); n.rotation.z = s * .5; n.position.set(s * .5, .02, 4.6); head.add(n);
    const w = new T.Mesh(new T.SphereGeometry(.5, 12, 8), new T.MeshStandardMaterial({ color: 0xe06a3c, roughness: .9, transparent: true, opacity: .0 })); w.scale.set(1, .6, .3); w.position.set(s * 2.75, -.5, 2.0); head.add(w);
  }
  // 嘴：一條人中加兩道往上彎的線，貼在鼻吻前面
  const line = new T.MeshStandardMaterial({ color: 0x2a0f07, roughness: .8 }), mouth = new T.Group(); head.add(mouth);
  for (const pts of [[[0, -.5, 4.66], [0, -.8, 4.66], [0, -1.1, 4.64]], [[0, -1.1, 4.64], [.45, -1.42, 4.6], [1.0, -1.42, 4.58], [1.5, -1.08, 4.52]], [[0, -1.1, 4.64], [-.45, -1.42, 4.6], [-1.0, -1.42, 4.58], [-1.5, -1.08, 4.52]]]) mouth.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(q => new T.Vector3(...q))), 16, .085, 6), line));
  const orange = new T.Group(), peel = new T.MeshStandardMaterial({ color: 0xf07a10, roughness: .42, envMapIntensity: .8 }); const o = new T.Mesh(new T.SphereGeometry(1.35, 28, 20), peel); o.scale.y = .84; orange.add(o);
  const leaf = new T.Shape(); leaf.moveTo(0, 0); leaf.quadraticCurveTo(.7, .8, 1.7, .15); leaf.quadraticCurveTo(.8, -.5, 0, 0); const lf = new T.Mesh(new T.ShapeGeometry(leaf, 8), new T.MeshStandardMaterial({ color: 0x3f8f2c, roughness: .5, side: T.DoubleSide })); lf.position.y = 1.1; lf.rotation.set(-.9, .3, .3); orange.add(lf);
  head.add(orange);
  const st = new T.Mesh(new T.CylinderGeometry(.08, .11, .4, 8), new T.MeshStandardMaterial({ color: 0x4b3a1a })); st.position.y = 1.25; orange.add(st);
  // 頭上可以換的東西
  const hats = { orange: [...orange.children] }, M2 = (c, r = .5, m = 0) => new T.MeshStandardMaterial({ color: c, roughness: r, metalness: m }), put = (id, geo, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); orange.add(o); (hats[id] ||= []).push(o); return o; };
  { const w = M2(0xf6f1e4, .95), r = M2(0xd8402c, .95); for (let i = 0; i < 3; i++) put('towel', new T.BoxGeometry(3.3 - i * .1, .42, 2.2 - i * .12, 1, 1, 1), w, 0, -.78 + i * .43, 0); put('towel', new T.BoxGeometry(.42, 1.36, 2.26), r, 1.05, -.34, 0); }
  { const d = put('duck', duckGeo(), new T.MeshStandardMaterial({ vertexColors: true, roughness: .35 }), 0, .15, .1); d.scale.setScalar(.62); }
  { const p = [[0, -1], [.78, -1], [.82, -.9], [.82, .5], [.42, 1.15], [.42, 1.6], [0, 1.6]].map(q => new T.Vector2(...q)); put('milk', new T.LatheGeometry(p, 24), M2(0xfffaf0, .15)); put('milk', new T.CylinderGeometry(.5, .5, .3, 20), M2(0x2f62c9, .4), 0, 1.72); put('milk', new T.CylinderGeometry(.84, .84, .62, 24, 1, true), M2(0xd8402c, .5), 0, -.25); }
  { const g2 = M2(0xffc648, .22, 1); put('crown', new T.CylinderGeometry(1.28, 1.12, .8, 28, 1, true), Object.assign(g2, { side: T.DoubleSide }), 0, -.5); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283, x = Math.cos(a) * 1.24, z = Math.sin(a) * 1.24; put('crown', new T.CylinderGeometry(0, .4, .95, 4), g2, x, .3, z); put('crown', new T.SphereGeometry(.17, 10, 8), M2(i % 2 ? 0xff5a4a : 0x58d6e0, .15), x, .84, z); } }
  const setHat = id => { for (const k in hats) for (const o of hats[k]) o.visible = k === id; }; setHat('orange');
  const c = document.createElement('canvas'); c.width = c.height = 64; { const q = c.getContext('2d'), r = q.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, '#fff'); r.addColorStop(.3, 'rgba(255,220,120,.7)'); r.addColorStop(1, 'rgba(255,180,40,0)'); q.fillStyle = r; q.fillRect(0, 0, 64, 64); }
  const glow = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), color: new T.Color(3, 1.7, .4), blending: T.AdditiveBlending, transparent: true, depthWrite: false })); glow.position.z = 1.4; glow.visible = false; glow.renderOrder = 7; orange.add(glow);
  g.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); orange.traverse(m => { if (m.isMesh) m.castShadow = true; });
  const A = { open: .35, mood: 'calm', blink: 2, t: 0, oy: 0, ov: 0, ow: 0 };
  return {
    group: g, head, orange, A, setHat, glow,
    // mood: calm 半瞇眼 / awake 瞪大 / happy 笑成彎彎 / sad 閉眼嘆氣
    update(dt, t, up) {
      A.t += dt; A.blink -= dt; if (A.blink < -.14) A.blink = 1.8 + Math.random() * 3; const want = A.mood === 'awake' ? 1 : A.mood === 'happy' ? 0 : A.mood === 'sad' ? .08 : .56; A.open += (want - A.open) * Math.min(1, dt * 9); const op = A.blink < 0 ? 0 : A.open, hp = A.mood === 'happy';
      lids.forEach(l => { l.rotation.x = 1.35 - 2.05 * op ** .62; l.visible = !hp; }); eyes.forEach(e => e.visible = !hp); smiles.forEach(e => e.visible = hp);
      head.rotation.set(Math.sin(t * .9) * .025 + (A.mood === 'sad' ? .16 : A.mood === 'awake' ? -.14 : 0) + (hp ? Math.sin(t * 13) * .07 : 0), Math.sin(t * .37) * .10, hp ? Math.sin(t * 6.5) * .09 : 0);
      g.scale.y = 1 + Math.sin(t * 1.7) * .008;
      // 頭上的橘子有自己的彈跳
      A.ov += (-60 * dt) + up * 0; A.oy += A.ov * dt; if (A.oy < 0) { A.oy = 0; A.ov = A.ov < -6 ? -A.ov * .45 : 0; } A.ow += dt * A.ov * .4;
      orange.position.set(0, 4.2 + A.oy, -.35); orange.rotation.set(0, A.ow, A.oy ? Math.sin(t * 20) * .1 : Math.sin(t * .9) * .03);
    },
    hop(v = 16) { A.ov = Math.max(A.ov, v); },
  };
}
