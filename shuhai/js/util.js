'use strict';
/* 共用小工具：數學、亂數、存檔 */
const TAU = Math.PI * 2, PI = Math.PI, HALF = Math.PI / 2;
const sin = Math.sin, cos = Math.cos, atan2 = Math.atan2, abs = Math.abs, min = Math.min, max = Math.max, floor = Math.floor, sqrt = Math.sqrt, hypot = Math.hypot;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const easeOut = t => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
const easeIn = t => Math.pow(clamp(t, 0, 1), 3);
const easeBack = t => { t = clamp(t, 0, 1) - 1; return 1 + 2.2 * t * t * t + 1.2 * t * t; };
const angDiff = (a, b) => { let d = (b - a) % TAU; if (d > PI) d -= TAU; if (d < -PI) d += TAU; return d; };

/* 可重現的亂數，讓關卡測試結果穩定 */
let _seed = 12345;
const srand = s => { _seed = s >>> 0 || 1; };
const rnd = () => { _seed = (_seed + 0x6D2B79F5) >>> 0; let t = _seed; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const rr = (a, b) => a + (b - a) * rnd();
const ri = n => floor(rnd() * n);
/* 純裝飾用亂數，不影響關卡 */
const vr = (a = 0, b = 1) => a + (b - a) * Math.random();

const Store = {
  key: 'shuhai.v1',
  data: null,
  defaults() {
    return {
      set: { bgm: 0.8, sfx: 0.8, sens: 1.25, slow: true, side: 'right', quality: 'auto', shake: true, autobomb: true },
      diff: 1, shot: 0, char: 'suzhi', hi: {}, stages: 1, spells: {}, clears: {}, seenHelp: false
    };
  },
  load() {
    const d = this.defaults();
    try {
      const s = JSON.parse(localStorage.getItem(this.key) || '{}');
      Object.assign(d, s); d.set = Object.assign(this.defaults().set, s.set || {});
    } catch (e) { /* 無法存檔時照樣能玩 */ }
    this.data = d;
  },
  save() { try { localStorage.setItem(this.key, JSON.stringify(this.data)); } catch (e) { } }
};
Store.load();
const $ = s => document.querySelector(s);
