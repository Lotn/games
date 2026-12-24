// 程式畫的材質：木紋、漆面、環境反光。圖案類的素材在 art/，可以個別換掉。
import * as T from '../lib/three.min.js';
const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const rnd = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
export const tex = (c, rep) => { const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; if (rep) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(...rep); } return t; };

export function wood(base = [222, 172, 112], dark = [150, 96, 52], planks = 1, seed = 3) {
  const [c, g] = cv(512, 512), r = rnd(seed); const mix = (t, k = 1) => `rgb(${base.map((b, i) => (b + (dark[i] - b) * t) * k | 0).join()})`;
  for (let p = 0; p < planks; p++) {
    const w = 512 / planks, x0 = p * w, k = 0.9 + r() * 0.16; g.save(); g.beginPath(); g.rect(x0, 0, w, 512); g.clip(); g.fillStyle = mix(0.08, k); g.fillRect(x0, 0, w, 512);
    const cx = x0 + r() * w, ph = r() * 9; for (let i = 0; i < 46; i++) { const x = x0 + i / 46 * w * 1.1; g.strokeStyle = mix(0.25 + r() * 0.55, k); g.globalAlpha = 0.12 + r() * 0.3; g.lineWidth = 0.6 + r() * 2.2; g.beginPath(); for (let y = 0; y <= 512; y += 32) { const q = x + Math.sin(y / 512 * Math.PI * 2 + ph) * 5 + Math.sin(y / 512 * Math.PI * 4 + ph * 2) * 2 * Math.sign(x - cx); y ? g.lineTo(q, y) : g.moveTo(q, y); } g.stroke(); }
    g.globalAlpha = 1; if (planks > 1) { g.fillStyle = 'rgba(40,18,6,.55)'; g.fillRect(x0, 0, 2.5, 512); g.fillStyle = 'rgba(255,236,200,.22)'; g.fillRect(x0 + 2.5, 0, 2, 512); } g.restore();
  }
  return c;
}
// 漆面：朱紅底 + 金色波紋，只在邊角淡淡出現
export function lacquer(base = '#c22a1a', line = '#f0b64a') {
  const [c, g] = cv(1024, 1024); g.fillStyle = base; g.fillRect(0, 0, 1024, 1024);
  g.strokeStyle = line; g.globalAlpha = 0.55; g.lineWidth = 3; const s = 42; for (let y = 0, k = 0; y < 1100; y += s * 0.55, k++) for (let x = (k % 2) * s; x < 1100; x += 2 * s) for (const q of [1, 0.68, 0.36]) { g.fillStyle = base; g.globalAlpha = 1; g.beginPath(); g.arc(x, y, s * q, Math.PI, 0); if (q === 1) g.fill(); g.globalAlpha = 0.42; g.stroke(); }
  return c;
}
export function bucketTex() {
  const c = wood([226, 178, 118], [150, 96, 52], 14, 8), g = c.getContext('2d'); for (const y of [90, 360]) { const q = g.createLinearGradient(0, y, 0, y + 46); q.addColorStop(0, '#f1cf7a'); q.addColorStop(.5, '#b9822c'); q.addColorStop(1, '#7a4c12'); g.fillStyle = q; g.fillRect(0, y, 512, 46); } return c;
}
export function drum(imgs) {
  const [c, g] = cv(512, 512 * 6 | 0); const H = 512; const bg = ['#ffe9b8', '#fff4dc', '#fff4dc', '#fff4dc', '#fff4dc', '#fff4dc'];
  for (let p = 0; p < 6; p++) { const y = c.height - (p + 1) * H; g.fillStyle = bg[p]; g.fillRect(0, y, 512, H); g.fillStyle = '#b8862f'; g.fillRect(0, y, 512, 5); g.fillRect(0, y + H - 5, 512, 5); const m = 26; if (imgs[p]) g.drawImage(imgs[p], m + 14, y + m, 512 - 2 * m - 28, H - 2 * m); }
  return c;
}
export function noren() {
  const [c, g] = cv(1024, 128); g.fillStyle = '#17414b'; g.fillRect(0, 0, 1024, 128); g.fillStyle = '#f4e6c6'; for (let i = 0; i < 8; i++) { const x = i * 128 + 64; g.save(); g.translate(x, 66); g.lineWidth = 9; g.lineCap = 'round'; g.strokeStyle = '#f4e6c6'; g.beginPath(); g.ellipse(0, 14, 34, 18, 0, -0.35, Math.PI + 0.35); g.stroke(); for (const d of [-15, 0, 15]) { g.beginPath(); g.moveTo(d, 14); g.bezierCurveTo(d - 11, 0, d + 11, -10, d, -28 - (d ? 0 : 6)); g.stroke(); } g.restore(); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(i * 128, 24, 3, 104); }
  return c;
}
export const soft = (() => { let t; return () => { if (t) return t; const [c, g] = cv(128, 128), q = g.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(.35, 'rgba(255,255,255,.45)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); return t = new T.CanvasTexture(c); }; })();
export function glassStreak() { const [c, g] = cv(256, 256); const q = g.createLinearGradient(0, 0, 256, 256); for (const [p, a] of [[0, 0], [.2, 0], [.24, .5], [.36, .32], [.38, 0], [.44, 0], [.45, .3], [.48, .22], [.49, 0], [1, 0]]) q.addColorStop(p, `rgba(255,255,255,${a})`); g.fillStyle = q; g.fillRect(0, 0, 256, 256); return new T.CanvasTexture(c); }

// 鋼珠和漆面會映出來的房間：上方兩片暖光、遠處燈籠、下方木頭色。HDR。
export function envMap() {
  const W = 256, H = 128, d = new Float32Array(W * H * 4); const lobe = (x, y, z, a, b, c, k) => { const l = Math.hypot(a, b, c); return Math.exp(((x * a + y * b + z * c) / l - 1) * k); };
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const th = (j + 0.5) / H * Math.PI, ph = ((i + 0.5) / W - 0.5) * 2 * Math.PI, y = -Math.cos(th), s = Math.sin(th), x = Math.sin(ph) * s, z = Math.cos(ph) * s; let R, G, B;
    const up = Math.max(0, y), dn = Math.max(0, -y); R = .055 + up * .10 + dn * .34; G = .085 + up * .16 + dn * .19; B = .10 + up * .19 + dn * .10;
    const band = Math.exp(-(((y + .06) / .09) ** 2)); R *= 1 - .75 * band; G *= 1 - .75 * band; B *= 1 - .75 * band;
    const a = lobe(x, y, z, -.55, .75, .55, 26) * 9, b = lobe(x, y, z, .7, .55, .5, 60) * 6; R += a * 1.0 + b; G += a * .88 + b * .72; B += a * .70 + b * .42;
    for (const [u, v, w] of [[-1, .28, .15], [1, .3, .1], [-.6, .32, -.8], [.6, .3, -.8], [0, .5, 1]]) { const q = lobe(x, y, z, u, v, w, 260) * 7; R += q; G += q * .55; B += q * .22; }
    const back = Math.max(0, -z - .2); R += back * .35; G += back * .07; B += back * .04;
    const k = (j * W + i) * 4; d[k] = R; d[k + 1] = G; d[k + 2] = B; d[k + 3] = 1;
  }
  const h = new Uint16Array(d.length); for (let i = 0; i < d.length; i++) h[i] = half(d[i]);
  const t = new T.DataTexture(h, W, H, T.RGBAFormat, T.HalfFloatType); t.mapping = T.EquirectangularReflectionMapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearFilter; t.wrapS = T.RepeatWrapping; t.needsUpdate = true; return t;
}
const fb = new Float32Array(1), ib = new Uint32Array(fb.buffer);
function half(v) { fb[0] = v; const x = ib[0], s = x >> 16 & 0x8000; let e = (x >> 23 & 255) - 112, m = x >> 13 & 1023; if (e <= 0) return s; if (e > 30) return s | 0x7bff; return s | e << 10 | m; }
export { cv };
