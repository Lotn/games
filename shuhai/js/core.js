'use strict';
/* 遊戲核心：玩家、子彈、雷射、敵人、道具、粒子、排程 */
const DIFFS = [
  { id: 0, name: '悠遊', sub: '第一次玩彈幕選這個', lives: 4, bombs: 4, n: .62, sp: .8, hp: .8 },
  { id: 1, name: '尋常', sub: '有壓力，但看得懂', lives: 3, bombs: 3, n: 1, sp: 1, hp: 1 },
  { id: 2, name: '險境', sub: '給熟手，彈幕更密', lives: 3, bombs: 3, n: 1.3, sp: 1.14, hp: 1.08 },
  { id: 3, name: '花狂', sub: '整片樹海都想留下你', lives: 3, bombs: 2, n: 1.65, sp: 1.27, hp: 1.15 }];
const MAXB = 2600, MAXS = 420, MAXI = 420, MAXP = 1100;
const G = {
  mode: 'title', t: 0, diff: 1, shot: 0, char: 'suzhi', score: 0, dispScore: 0, graze: 0, gauge: 0, lives: 3, bombs: 3, power: 1, cont: 3, stage: 1, practice: null,
  tasks: [], enemies: [], lasers: [], threads: [], slowT: 0, slowK: 1, boss: null, shake: 0, stats: null, bombT: 0, over: false
};
/* ---------- 物件池 ---------- */
class Bullet { constructor() { this.on = false; } }
const BP = Array.from({ length: MAXB }, () => new Bullet()); let bHi = 0, bFree = [], bCount = 0;
const SP = Array.from({ length: MAXS }, () => ({ on: false })), IP = Array.from({ length: MAXI }, () => ({ on: false })), PP = Array.from({ length: MAXP }, () => ({ on: false }));
let spI = 0, ipI = 0, ppI = 0;
function resetPools() { for (const p of [BP, SP, IP, PP]) for (const o of p) o.on = false; bHi = 0; bFree.length = 0; bCount = 0; G.slash = null; G.enemies.length = 0; G.lasers.length = 0; G.threads.length = 0; G.tasks.length = 0; G.boss = null; FX.rings.length = 0; GLR.ripples.length = 0; }
const D = (a, b, c, d) => [a, b, c, d][G.diff];
const DN = n => max(1, Math.round(n * DIFFS[G.diff].n));       // 依難度縮放數量
const DS = v => v * DIFFS[G.diff].sp;                          // 依難度縮放速度
/* 發射一顆子彈，回傳後可再設定 acc / av / fn 等 */
function shoot(x, y, a, sp, type, col) {
  let i; if (bFree.length) i = bFree.pop(); else if (bHi < MAXB) i = bHi++; else return DUMMY;
  const b = BP[i], T = BT[type]; b.on = true; b.i = i; b.x = b.px = x; b.y = b.py = y; b.a = a; b.sp = sp; b.T = T; b.col = col; b.r = T.r; b.k = 1; b.t = 0; b.dl = 9;
  b.acc = 0; b.lo = -99; b.hi = 99; b.av = 0; b.fn = null; b.gx = 0; b.gy = 0; b.mode = 0; b.vx = cos(a) * sp; b.vy = sin(a) * sp; b.dirty = false; b.rot = a; b.gz = false; b.u = 0; b.v = 0; b.w = 0; b.life = 0; b.pad = 40; b.nc = false; b.al = 1; b.sr = T.spin || 0;
  bCount++; return b;
}
const DUMMY = new Bullet(); 
function killB(b) { if (!b.on) return; b.on = false; bCount--; bFree.push(b.i); }
const aim = (x, y) => atan2(PL.y - y, PL.x - x);
function ring(x, y, n, a0, sp, type, col, f) { for (let i = 0; i < n; i++) { const b = shoot(x, y, a0 + i / n * TAU, sp, type, col); if (f) f(b, i); } }
function fan(x, y, n, a0, spread, sp, type, col, f) { for (let i = 0; i < n; i++) { const b = shoot(x, y, n === 1 ? a0 : a0 + (i / (n - 1) - .5) * spread, sp, type, col); if (f) f(b, i); } }
/* 直線雷射：warn 影格細線預告，on 影格有判定 */
function laser(x, y, a, len, w, warn, on, col, f) { const l = { x, y, a, len, w, warn, on, col, t: 0, av: 0, k: 0, own: null, ox: 0, oy: 0, gz: 0, fn: null, dead: false }; if (f) f(l); G.lasers.push(l); return l; }
/* 樹根：頭部移動、身體留下軌跡的彎曲雷射 */
function thread(x, y, a, sp, len, w, col, fn) { const h = { x, y, a, sp, len, w, col, fn, t: 0, pts: [], dead: false, end: false, gz: 0, u: 0, v: 0 }; G.threads.push(h); return h; }

/* ---------- 排程：關卡與彈幕都用產生器寫，yield 影格數 ---------- */
function task(gen, own) { const t = { g: gen, w: 0, own, dead: false }; G.tasks.push(t); return t; }
function runTasks() {
  const T = G.tasks; for (let i = 0; i < T.length; i++) { const k = T[i]; if (k.dead) continue; if (k.own && k.own.dead) { k.dead = true; continue; } if (k.w > 0) { k.w--; continue; } const r = k.g.next(); if (r.done) k.dead = true; else k.w = (r.value || 1) - 1; }
  if (G.t % 30 === 0) for (let i = T.length - 1; i >= 0; i--) if (T[i].dead) T.splice(i, 1);
}
/* ---------- 特效 ---------- */
const FX = {
  rings: [],
  part(spr, x, y, vx, vy, life, sz, col, o) {
    const p = PP[ppI]; ppI = (ppI + 1) % MAXP; p.on = true; p.s = SPR[spr]; p.x = x; p.y = y; p.vx = vx; p.vy = vy; p.t = 0; p.life = life; p.sz = sz; p.c = col; p.g = 0; p.d = .97; p.rot = vr(0, TAU); p.vr = 0; p.add = 1; p.gr = 0; p.sx = 1; p.al = 1; p.dir = false; if (o) Object.assign(p, o); return p;
  },
  burst(x, y, n, col, sp = 3, sz = 14) { for (let i = 0; i < n; i++) { const a = vr(0, TAU), s = vr(.3, 1) * sp; this.part('spark', x, y, cos(a) * s, sin(a) * s, vr(16, 34), sz * vr(.6, 1.3), col, { dir: true, d: .93, sx: .32 }); } },
  petals(x, y, n, col, sp = 2.4, spr = 'pet') { for (let i = 0; i < n; i++) { const a = vr(0, TAU), s = vr(.2, 1) * sp; this.part(spr, x, y, cos(a) * s, sin(a) * s, vr(40, 90), vr(8, 16), col, { g: .018, d: .965, vr: vr(-.12, .12), add: .25 }); } },
  ring(x, y, r1, life, col, w = 1) { this.rings.push({ x, y, r1, life, t: 0, col, w }); },
  ripple(x, y, k = 1, sp = 7) { if (GLR.ripples.length > 3) GLR.ripples.shift(); GLR.ripples.push({ x, y, r: 4, k, sp }); },
  flash(r, g, b, a) { GLR.flash[0] = r; GLR.flash[1] = g; GLR.flash[2] = b; GLR.flash[3] = max(GLR.flash[3], a); },
  boom(x, y, col, big = 1) { this.burst(x, y, 10 * big, col, 3.2 * sqrt(big)); this.ring(x, y, 34 * sqrt(big), 20, col); this.part('glow', x, y, 0, 0, 16, 70 * sqrt(big), col, { gr: 1.6 }); this.petals(x, y, 4 * big, col, 2, vr() < .5 ? 'pet' : 'lf'); },
  slow(k, frames) { G.slowK = k; G.slowT = frames; }
};
/* 清彈：變成花粉結晶飛向玩家 */
function clearBullets(items = true, x, y, r) {
  let n = 0; for (let i = 0; i < bHi; i++) { const b = BP[i]; if (!b.on || b.nc) continue; if (r !== undefined && (b.x - x) ** 2 + (b.y - y) ** 2 > r * r) continue; n++; FX.part('glow', b.x, b.y, b.vx * .2, b.vy * .2, 14, b.T.d * 1.5, PC[b.col], { gr: .5 }); if (items && (n < 240 || n % 4 === 0)) item('bit', b.x, b.y); killB(b); }
  if (r === undefined) { for (const l of G.lasers) { if (!l.nc) l.dead = true; } for (const h of G.threads) { if (items) for (let i = 0; i < h.pts.length; i += 6) item('bit', h.pts[i], h.pts[i + 1]); h.dead = true; } } return n;
}
/* ---------- 道具 ---------- */
function item(type, x, y) { const p = IP[ipI]; ipI = (ipI + 1) % MAXI; p.on = true; p.type = type; p.x = clamp(x, 10, FW - 10); p.y = y; p.vx = type === 'bit' ? vr(-.6, .6) : vr(-.7, .7); p.vy = type === 'bit' ? vr(-1.6, -.4) : vr(-3, -2); p.t = 0; p.mag = false; return p; }
function drops(e) { const d = e.drop || ''; let i = 0; for (const c of d) { const a = i++ * 2.4, r = i > 1 ? 9 + i * 2 : 0; item({ P: 'power', S: 'point', L: 'life', B: 'bomb' }[c], e.x + cos(a) * r, e.y + sin(a) * r); } }
function updItems() {
  const collect = PL.alive && PL.y < FH * .27, R = PL.focus ? 44 : 34;
  for (const p of IP) {
    if (!p.on) continue; p.t++; const dx = PL.x - p.x, dy = PL.y - p.y, d2 = dx * dx + dy * dy;
    if (PL.alive) { if (collect || G.vac > 0 || (p.type === 'bit' && p.t > 22) || d2 < R * R) p.mag = true; } else p.mag = false;
    if (p.mag) { const d = sqrt(d2) || 1, s = min(13, 4 + p.t * .14); p.x += dx / d * s; p.y += dy / d * s; } else { p.vy = min(p.vy + .055, 1.7); p.vx *= .97; p.x += p.vx; p.y += p.vy; }
    if (PL.alive && d2 < 196) { p.on = false; getItem(p.type, p.x, p.y); } else if (p.y > FH + 20) p.on = false;
  }
  if (G.vac > 0) G.vac--;
}
function getItem(k, x, y) {
  if (k === 'bit') { G.score += 50 + floor(G.graze / 20) * 10; if (G.t % 3 === 0) Snd.sfx('bit', .35); }
  else if (k === 'power') { const o = floor(G.power); G.power = min(4, G.power + .06); G.score += 100; Snd.sfx('item', .5); if (floor(G.power) > o) { Snd.sfx('powerup', .9); UI.toast(floor(G.power) >= 4 ? '火力全滿' : '火力提升'); FX.ring(PL.x, PL.y, 60, 24, rgba(1, .8, .3, 1)); } }
  else if (k === 'point') { const hi = 1 - clamp((y - FH * .27) / (FH * .73), 0, 1) * .7; G.score += floor((3000 + G.graze * 8) * hi / 10) * 10; Snd.sfx('item', .4); }
  else if (k === 'life') addLife(); else if (k === 'bomb') addBomb();
  FX.part('star4', x, y, 0, -.4, 14, 13, k === 'power' ? rgba(1, .75, .3, 1) : rgba(.6, 1, .95, 1));
}
function addLife() { G.lives = min(8, G.lives + 1); Snd.sfx('extend', 1); UI.toast('生命 +1'); FX.ring(PL.x, PL.y, 90, 30, rgba(1, .7, .3, 1)); }
function addBomb() { G.bombs = min(8, G.bombs + 1); Snd.sfx('powerup', .9); UI.toast('大招 +1'); FX.ring(PL.x, PL.y, 80, 28, rgba(.7, .5, 1, 1)); }
const EXTEND = [2e6, 5e6, 1e7, 1.8e7, 3e7, 5e7];

/* ---------- 玩家 ---------- */
const PL = { x: 180, y: 520, px: 180, py: 520, alive: true, inv: 0, dead: 0, focus: false, fk: 0, tilt: 0, dx: 0, dy: 0, fire: 0, trail: 0, still: 0, opt: [0, 1, 2, 3].map(() => ({ x: 180, y: 560 })) };
const HITR = 2.1, GRR = 21;
/* 三種藥劑（射擊型態）。每位主角各有自己的一組 */
const SHOTS = {
  suzhi: [
    { name: '追香藥', sub: '會自己找敵人，專心閃就好', col: '#c79bff', icon: 'V' },
    { name: '穿心藥', sub: '集中正前方，打頭目最快', col: '#7fe9ff', icon: 'C' },
    { name: '散花藥', sub: '左右都打得到，清小怪輕鬆', col: '#ffc65c', icon: 'Y' }],
  yutang: [
    { name: '叩門', sub: '越靠近，震波越痛', col: '#ff9f9a' },
    { name: '迴聲', sub: '穿過敵人，碰到牆會彈回來', col: '#ffc9a0' },
    { name: '遠揖', sub: '隔空一杖，慢但是很重', col: '#ff7fae' }],
  lishuang: [
    { name: '追剪', sub: '飛刃自己追敵人，一刀比較重', col: '#e6ecff' },
    { name: '斷枝', sub: '左右交叉斬，慢速時集中', col: '#a9c4ff' },
    { name: '獵網', sub: '慢速時副刃停在原地，佈置火網', col: '#c9b8ff' }]
};
/* 三位主角的資料 */
const HEROES = {
  suzhi: { name: '蘇芷', job: '異變鑑定師', text: '冷靜，聰明，看到劇毒會忍不住笑。', pick: '帶哪一種藥', bomb: '百毒調和', be: 'thrill', opt: 'option', shot: 'shotA', glow: [[.75, .45, 1], [.3, .9, 1], [1, .75, .25]], pc: [.35, .75, 1] },
  yutang: { name: '溫予棠', job: '柔弱除異師', text: '臉色蒼白，很有禮貌。對手越強，她越開心。', pick: '今天怎麼打招呼', bomb: '失禮了', be: 'thrill', opt: 'opt_y', shot: 'shotD', glow: [[1, .5, .5], [1, .7, .4], [1, .4, .6]], pc: [1, .6, .55] },
  lishuang: { name: '黎霜', job: '異變獵人', text: '話很少，剪刀很大。以前不是這樣的。', pick: '怎麼剪', bomb: '剪夜', be: 'serious', opt: 'opt_l', shot: 'shotF', glow: [[.85, .9, 1], [.6, .75, 1], [.75, .65, 1]], pc: [.75, .82, 1] }
};
function resetPlayer(full) { PL.x = PL.px = FW / 2; PL.y = PL.py = FH * .8; PL.alive = true; PL.inv = 150; PL.dead = 0; PL.dx = PL.dy = 0; if (full) for (const o of PL.opt) { o.x = PL.x; o.y = PL.y + 30; } }
function pshot(spr, x, y, a, sp, dmg, w, h, hom, r) { const s = SP[spI]; spI = (spI + 1) % MAXS; s.on = true; s.s = SPR[spr]; s.x = s.px = x; s.y = s.py = y; s.a = a; s.sp = sp; s.vx = cos(a) * sp; s.vy = sin(a) * sp; s.dmg = dmg; s.w = w; s.h = h; s.hom = hom || 0; s.r = r || 7; s.t = 0; s.prc = 0; s.bn = 0; s.fall = 0; s.life = 0; s.spin = 0; s.add = .55; return s; }
function firePlayer() {
  const f = PL.fk > .5, lv = floor(G.power), T = G.t, H = HEROES[G.char], id = G.char;
  if (T % 3 === 0) { const sp = 15, d = f ? 5 : 7; for (const k of [-1, 1]) pshot(H.shot, PL.x + d * k, PL.y - 20, -HALF, sp, 2.35, 12, 32); if (id === 'suzhi' && G.shot === 2) { const w = f ? .07 : .2; for (const k of [-1, 1]) pshot('shotA', PL.x + 9 * k, PL.y - 14, -HALF + w * k, sp, 1.3, 11, 26); } Snd.sfx('shot', .16); }
  for (let i = 0; i < lv; i++) { const o = PL.opt[i], s = i % 2 ? 1 : -1;
    if (id === 'suzhi') {
      if (G.shot === 0) { if ((T + i * 4) % 9 === 0) pshot('shotB', o.x, o.y - 8, -HALF + (f ? 0 : s * .22), 9.5, 3.7, 11, 22, f ? .16 : .13); }
      else if (G.shot === 1) { if ((T + i) % 3 === 0) pshot('shotA', o.x, o.y - 10, -HALF, 17, 1.9, 8, 30, 0, 6); }
      else if ((T + i * 3) % 7 === 0) for (const k of [-1, 0, 1]) pshot('shotC', o.x, o.y - 6, -HALF + (f ? k * .07 : s * .12 + k * .24), 10.5, 1.85, 15, 15, 0, 8);
    } else if (id === 'yutang') {
      if (G.shot === 0) { if ((T + i * 2) % 8 === 0) { const w = pshot('wave', o.x, o.y - 10, -HALF + (f ? s * .03 : s * .08), 9, 8, 36, 20, 0, 14); w.fall = 1; w.life = 56; } }
      else if (G.shot === 1) { if ((T + i * 3) % 10 === 0) { const w = pshot('wave', o.x, o.y - 10, -HALF + (f ? s * .06 : s * .3), 8.5, 4.2, 28, 17, 0, 11); w.prc = 1; w.bn = 2; w.life = 150; } }
      else if ((T + i * 6) % 24 === 0) { const w = pshot('lance', o.x, o.y - 26, -HALF + (f ? 0 : s * .05), 19, 12.2, 17, 74, 0, 10); FX.part('glow', o.x, o.y - 10, 0, -1, 12, 30, rgba(1, .5, .6, .8)); }
    } else {
      if (G.shot === 0) { if ((T + i * 4) % 14 === 0) { const w = pshot('blade', o.x, o.y - 8, -HALF + s * (f ? .1 : .5), 8.8, 6.1, 26, 26, .15, 9); w.spin = .5; } }
      else if (G.shot === 1) { if ((T + i * 2) % 6 === 0) { const k = (T / 6 | 0) % 2 ? 1 : -1; pshot('shotF', o.x, o.y - 8, -HALF + (f ? k * .035 : k * .2 + s * .05), 14, 2.75, 13, 34, 0, 8); } }
      else if ((T + i) % 4 === 0) pshot('shotF', o.x, o.y - 8, -HALF, 16, 1.95, 10, 30, 0, 7);
    }
  }
}
function updPlayer() {
  PL.px = PL.x; PL.py = PL.y; if (PL.inv > 0) PL.inv--;
  if (!PL.alive) { PL.dead--; if (PL.dead <= 0) { if (G.lives < 0) return; resetPlayer(false); PL.y = PL.py = FH + 30; PL.enter = 40; PL.alive = true; PL.inv = 200; Input.clear(); } return; }
  if (PL.pend > 0 && --PL.pend === 0) return die();
  let [dx, dy] = Input.take(); if (PL.enter > 0) { PL.enter--; dy = min(dy, 0) - 3.2; }
  const m = hypot(dx, dy); if (m > 17) { dx *= 17 / m; dy *= 17 / m; }
  if (PL.pend > 0) dx = dy = 0;
  PL.x = clamp(PL.x + dx, 9, FW - 9); PL.y = clamp(PL.y + dy, 40, PL.enter > 0 ? FH + 40 : FH - 16);
  // 慢慢移動時自動集中火力，也可用第二根手指或 Shift
  PL.still = m < 1.7 ? min(PL.still + 1, 40) : max(0, PL.still - (m > 4 ? 6 : 2)); const auto = PL.still > 14; PL.focus = Input.slow || auto; PL.fk = lerp(PL.fk, PL.focus ? 1 : 0, .18);
  PL.tilt = lerp(PL.tilt, clamp(dx * .055, -.32, .32), .2);
  const n = floor(G.power); for (let i = 0; i < 4; i++) { const o = PL.opt[i], s = i % 2 ? 1 : -1, q = i > 1 ? 1 : 0, w = lerp(q ? 40 : 25, q ? 20 : 11, PL.fk), h = lerp(q ? 14 : 2, q ? -20 : -30, PL.fk); if (G.char === 'lishuang' && G.shot === 2) { const wide = q ? 58 : 32; if (PL.focus) { o.k = lerp(o.k || 0, i < n ? 1 : 0, .1); continue; } o.x = lerp(o.x, PL.x + s * wide, .2); o.y = lerp(o.y, PL.y + (q ? 8 : -6), .2); o.k = lerp(o.k || 0, i < n ? 1 : 0, .1); continue; } o.x = lerp(o.x, PL.x + s * w, .28); o.y = lerp(o.y, PL.y + h + sin(G.t * .06 + i) * 2, .28); o.k = lerp(o.k || 0, i < n ? 1 : 0, .1); }
  if (G.mode === 'play' && !UI.talking && Input.firing()) firePlayer();
  if (G.t % 4 === 0) FX.part('glow', PL.x + vr(-4, 4), PL.y + 16, vr(-.3, .3), vr(1, 2), 22, 9, rgba(...HEROES[G.char].pc, .5));
}
function hitPlayer() {
  if (PL.inv > 0 || !PL.alive || PL.pend > 0 || G.noDeath) { if (G.noDeath && PL.inv <= 0) { G.hits = (G.hits || 0) + 1; PL.inv = 40; if (G.hitLog) G.hitLog.push([G.boss && G.boss.spell ? G.boss.spell.name : 's' + G.stage, G.st]); } return; }
  Snd.sfx('hit', 1); FX.flash(1, .3, .4, .35); GLR.chroma = 2; G.shake = 10;
  if (Store.data.set.autobomb && G.bombs > 0 && G.diff <= 1) { UI.toast('自動放大招'); return bomb(true); }
  PL.pend = 11; // 這段時間內放大招仍可保命
}
function die() {
  PL.pend = 0; PL.alive = false; PL.dead = 58; G.stats.miss++; if (G.boss) G.boss.noBonus = true; Snd.sfx('die', 1); FX.boom(PL.x, PL.y, rgba(1, .4, .6, 1), 4); FX.ripple(PL.x, PL.y, 1.3, 9); FX.flash(1, 1, 1, .5); FX.slow(.25, 34); G.shake = 18; clearBullets(false, PL.x, PL.y, 130);
  G.lives--; UI.miss(); const lose = min(G.power - 1, .6); G.power = max(1, G.power - lose); for (let i = 0; i < 7; i++) { const p = item('power', PL.x + vr(-20, 20), PL.y - 20); p.vy = vr(-5, -3.4); p.vx = vr(-2, 2); }
  G.bombs = max(G.bombs, DIFFS[G.diff].bombs); if (G.lives < 0) { PL.dead = 9999; G.overT = 90; }
}
/* ---------- 大招：百毒調和 ---------- */
function bomb(auto) {
  if (G.mode !== 'play' || UI.talking || G.bombs <= 0 || G.bombT > 0 || !PL.alive || PL.enter > 0) return false;
  G.bombs--; G.stats.bomb++; if (G.boss) G.boss.noBonus = true; PL.pend = 0; PL.inv = 270; G.bombT = 190; G.bombX = PL.x; G.bombY = PL.y; Snd.sfx('bomb', 1); FX.flash(.85, .7, 1, .55); FX.ripple(PL.x, PL.y, 1.5, 6); G.shake = 12; UI.cutin(G.char, HEROES[G.char].be, HEROES[G.char].bomb, true); G.vac = 200; return true;
}
function updBomb() {
  if (G.bombT <= 0) return; const t = 190 - G.bombT; G.bombT--; BOMBS[G.char](t);
  if (G.bombT === 0) { clearBullets(true); FX.flash(1, 1, 1, .35); FX.ripple(PL.x, PL.y - 40, 1.2, 9); Snd.sfx('clear', .8); }
}
const hitAll = d => { for (const e of G.enemies) if (e.y > -10 && !e.dead) damage(e, d, true); };
const BOMBS = {
  /* 蘇芷：三色藥霧繞圈擴散 */
  suzhi(t) {
    const cx = PL.x, cy = PL.y - 40; clearBullets(true, G.bombX, G.bombY, min(t * 5.2, 420)); if (t % 2 === 0) { const a = t * .33, R = 40 + t * 1.3; for (let k = 0; k < 3; k++) { const q = a + k / 3 * TAU, x = cx + cos(q) * R, y = cy + sin(q) * R * .8, c = [rgba(.75, .4, 1, 1), rgba(.3, 1, .9, 1), rgba(1, .75, .25, 1)][k]; FX.part('smoke', x, y, cos(q) * .6, sin(q) * .6 - .6, 60, 70, c, { gr: 1.1, al: .55, add: .85, vr: vr(-.03, .03) }); FX.part('star4', x, y, vr(-1, 1), vr(-2, 0), 34, vr(12, 26), c); } }
    if (t % 14 === 0) { FX.ring(cx, cy, 170, 34, [rgba(.75, .4, 1, 1), rgba(.3, 1, .9, 1), rgba(1, .75, .25, 1)][(t / 14 | 0) % 3], 1.6); G.shake = max(G.shake, 6); } if (t > 12 && t % 5 === 0) hitAll(42);
  },
  /* 溫予棠：先鞠躬，再一杖敲裂整個畫面 */
  yutang(t) {
    if (t < 46) { clearBullets(true, G.bombX, G.bombY, t * 3); if (t % 3 === 0) for (let i = 0; i < 4; i++) { const a = vr(0, TAU), R = vr(120, 220); FX.part('glow', PL.x + cos(a) * R, PL.y - 30 + sin(a) * R, -cos(a) * R / 22, -sin(a) * R / 22, 22, 16, rgba(1, .55, .5, 1), { d: 1 }); } return; }
    if (t === 46) { clearBullets(true); FX.flash(1, .9, .85, .95); FX.slow(.18, 26); G.shake = 30; Snd.sfx('bossdown', .8); Snd.sfx('boom2', 1); hitAll(560); for (let k = 0; k < 3; k++) FX.ripple(PL.x, PL.y - 60 - k * 90, 1.6 - k * .2, 10); for (let i = 0; i < 26; i++) { const a = -HALF + vr(-1.3, 1.3); let x = PL.x, y = PL.y - 30, q = a; for (let j = 0; j < 9; j++) { q = a + vr(-.5, .5); const l = vr(22, 58); FX.part('spark', x + cos(q) * l / 2, y + sin(q) * l / 2, cos(q) * .01, sin(q) * .01, vr(50, 95), l * .72, rgba(1, .82, .75, 1), { dir: true, sx: .1, d: 1 }); x += cos(q) * l; y += sin(q) * l; } } }
    if (t % 16 === 0) { FX.ring(PL.x, PL.y - 60, 120 + t, 40, rgba(1, .6, .55, 1), 2); FX.petals(vr(0, FW), vr(0, FH * .6), 10, rgba(1, .7, .75, 1), 3); hitAll(56); G.shake = max(G.shake, 7); clearBullets(true); }
  },
  /* 黎霜：巨剪一道道剪過夜空 */
  lishuang(t) {
    clearBullets(true, G.bombX, G.bombY, min(t * 5, 420)); if (t > 8 && t % 15 === 0 && t < 175) { const a = vr(-.7, .7) + ((t / 15 | 0) % 2 ? .75 : -.75), y = lerp(FH * .15, FH * .62, vr()), l = 620; G.slash = (G.slash || []).filter(z => z.t < 26); G.slash.push({ x: FW / 2 - cos(a) * l / 2, y: y - sin(a) * l / 2, a, l, t: 0 }); FX.flash(.9, .94, 1, .28); G.shake = max(G.shake, 11); Snd.sfx('laser', .7); Snd.sfx('boom', .5); hitAll(118); for (let i = 0; i < 16; i++) { const q = vr(-.5, .5) * l; FX.part('spark', FW / 2 + cos(a) * q, y + sin(a) * q, -sin(a) * vr(-5, 5), cos(a) * vr(-5, 5), 30, 26, rgba(.9, .95, 1, 1), { dir: true, sx: .2, d: .92 }); } }
  }
};
/* ---------- 敵人 ---------- */
const ET = {
  firefly: { b: 'firefly', w: 'firefly_w', d: 30, r: 13, wy: -6, wx: 6, wd: 23, fl: .75, hp: 26, c: rgba(.8, 1, .4, 1) },
  mushling: { b: 'mushling', d: 38, r: 16, hp: 60, c: rgba(.3, 1, .9, 1) },
  moth: { b: 'moth_b', w: 'moth_w', d: 24, r: 15, wy: -2, wx: 3, wd: 31, fl: .3, hp: 48, c: rgba(.75, .5, 1, 1), hh: 1.8 },
  dragonfly: { b: 'dragonfly', w: 'dragonfly_w', d: 18, r: 14, wy: -12, wx: 2, wd: 34, fl: .95, hp: 40, c: rgba(.45, .85, 1, 1), hh: 2.6, face: true },
  leafmask: { b: 'leafmask', d: 46, r: 20, hp: 260, c: rgba(.6, 1, .4, 1) }
};
function spawn(type, x, y, o) { const T = ET[type], e = { type, T, x, y, px: x, py: y, hp: T.hp * DIFFS[G.diff].hp, r: T.r, t: 0, dead: false, flash: 0, a: 0, drop: 'S', vx: 0, vy: 0, scale: 1 }; Object.assign(e, o); if (o && o.hpx) e.hp *= o.hpx; e.max = e.hp; G.enemies.push(e); if (e.mv) task(e.mv(e), e); if (e.at) task(e.at(e), e); return e; }
function damage(e, d, bombed) {
  if (e.dead || e.guard > 0) return; if (e.boss) return e.hurt(d, bombed); e.hp -= d; e.flash = 1; if (e.hp <= 0) kill(e);
}
function kill(e, quiet) { e.dead = true; if (quiet) return; G.score += e.pts || 500; G.stats.kill++; drops(e); FX.boom(e.x, e.y, e.T.c, e.T.r > 18 ? 3 : 1); Snd.sfx(e.T.r > 18 ? 'boom2' : 'boom', .55); if (e.T.r > 18) { G.shake = max(G.shake, 6); FX.ripple(e.x, e.y, .6); } if (e.death) e.death(e); }
function updEnemies() {
  const E = G.enemies; for (const e of E) { if (e.dead) continue; e.t++; if (!e.boss) { e.px = e.x; e.py = e.y; } if (e.upd) e.upd(e); if (!e.boss) { e.x += e.vx; e.y += e.vy; if (e.t > 60 && (e.y > FH + 50 || e.x < -60 || e.x > FW + 60 || e.y < -90)) e.dead = true; } e.flash *= .72; const dx = e.x - PL.x, dy = e.y - PL.y; if (!e.ghost && dx * dx + dy * dy < (e.r * .62) ** 2) hitPlayer(); }
  for (let i = E.length - 1; i >= 0; i--) if (E[i].dead) E.splice(i, 1);
}
function updShots() {
  for (const s of SP) {
    if (!s.on) continue; s.t++; s.px = s.x; s.py = s.y;
    if (s.hom) { let b = null, bd = 1e9; for (const e of G.enemies) { if (e.dead || e.ghost || e.y < -5) continue; const d = (e.x - s.x) ** 2 + (e.y - s.y) ** 2; if (d < bd) { bd = d; b = e; } } if (b) { const q = angDiff(s.a, atan2(b.y - s.y, b.x - s.x)); s.a += clamp(q, -s.hom, s.hom); s.vx = cos(s.a) * s.sp; s.vy = sin(s.a) * s.sp; } }
    if (s.life && s.t > s.life) { s.on = false; continue; } if (s.spin) s.rot = (s.rot || 0) + s.spin; if (s.bn && (s.x + s.vx < 6 || s.x + s.vx > FW - 6)) { s.bn--; s.vx = -s.vx; s.a = atan2(s.vy, s.vx); }
    s.x += s.vx; s.y += s.vy; if (s.y < -30 || s.x < -30 || s.x > FW + 30 || s.y > FH + 30) { s.on = false; continue; }
    for (const e of G.enemies) { if (e.dead || e.ghost) continue; const r = e.r + s.r, dx = e.x - s.x, dy = e.y - s.y; if (dx * dx + dy * dy < r * r) { if (s.prc && s.t % 3) break; damage(e, s.fall ? s.dmg * max(.34, 1 - s.t / 42) : s.dmg); if (!s.prc) s.on = false; G.score += 10; if (G.t % 2 === 0) FX.part('spark', s.x, s.y, vr(-2, 2), vr(-3, 0), 12, 12, rgba(.7, .95, 1, .8), { dir: true, sx: .3 }); if (s.t % 2 === 0) Snd.sfx('tick', .12); break; } }
  }
}
/* ---------- 子彈 ---------- */
function updBullets() {
  const px = PL.x, py = PL.y, alive = PL.alive, G2 = GRR;
  for (let i = 0; i < bHi; i++) {
    const b = BP[i]; if (!b.on) continue; b.t++; b.px = b.x; b.py = b.y; if (b.dl > 0) { b.dl--; if (b.fn) { b.fn(b); if (!b.on) continue; } b.x += b.vx * .55; b.y += b.vy * .55; continue; }
    if (b.fn) { b.fn(b); if (!b.on) continue; }
    if (b.mode === 0) { if (b.acc) { b.sp += b.acc; if (b.sp > b.hi) b.sp = b.hi; else if (b.sp < b.lo) b.sp = b.lo; b.dirty = true; } if (b.av) { b.a += b.av; b.dirty = true; } if (b.dirty) { b.vx = cos(b.a) * b.sp; b.vy = sin(b.a) * b.sp; b.rot = b.a; b.dirty = false; } }
    else { b.vx += b.gx; b.vy += b.gy; b.rot = atan2(b.vy, b.vx); }
    b.x += b.vx; b.y += b.vy;
    if (b.life && b.t > b.life) { FX.part('glow', b.x, b.y, 0, 0, 10, b.T.d, PC[b.col]); killB(b); continue; }
    const m = b.pad; if (b.x < -m || b.x > FW + m || b.y < -m || b.y > FH + m) { killB(b); continue; }
    if (!alive) continue; const dx = b.x - px, dy = b.y - py, d2 = dx * dx + dy * dy, R = b.r * b.k; const g = R + G2;
    if (d2 < g * g) { if (!b.gz) { b.gz = true; graze(b.x, b.y); } const h = R + HITR; if (d2 < h * h && b.al > .5) { hitPlayer(); if (PL.inv <= 0) killB(b); } }
  }
}
function graze(x, y) {
  G.graze++; G.score += 200; G.gauge += D(1.6, 1.15, .95, .8); Snd.sfx('graze', .32); const a = atan2(y - PL.y, x - PL.x); FX.part('spark', PL.x + cos(a) * 9, PL.y + sin(a) * 9, cos(a + 1.2) * 3, sin(a + 1.2) * 3, 15, 15, rgba(1, .95, .8, 1), { dir: true, sx: .3 });
  if (G.gauge >= 100) { G.gauge = 0; addBomb(); }
}
function segDist(px, py, x1, y1, x2, y2) { const dx = x2 - x1, dy = y2 - y1, l = dx * dx + dy * dy || 1, t = clamp(((px - x1) * dx + (py - y1) * dy) / l, 0, 1); return hypot(px - x1 - dx * t, py - y1 - dy * t); }
function updLasers() {
  for (const l of G.lasers) { l.t++; if (l.own) { if (l.own.dead) l.dead = true; l.x = l.own.x + l.ox; l.y = l.own.y + l.oy; } if (l.fn) l.fn(l); l.a += l.av; if (l.t < l.warn) l.k = 0; else if (l.t < l.warn + 8) { if (l.t === l.warn && !l.mute) Snd.sfx('laser', .5); l.k = (l.t - l.warn) / 8; } else if (l.t < l.warn + l.on) l.k = 1; else { l.k -= .09; if (l.k <= 0) l.dead = true; }
    if (l.k > .6 && PL.alive) { const d = segDist(PL.x, PL.y, l.x, l.y, l.x + cos(l.a) * l.len, l.y + sin(l.a) * l.len); if (d < l.w * .32 + HITR) hitPlayer(); else if (d < l.w * .5 + 14 && l.t % 9 === 0) graze(PL.x + cos(l.a + HALF) * 6, PL.y + sin(l.a + HALF) * 6); } }
  for (let i = G.lasers.length - 1; i >= 0; i--) if (G.lasers[i].dead) G.lasers.splice(i, 1);
  for (const h of G.threads) { h.t++; const P = h.pts; if (!h.end) { if (h.fn) h.fn(h); h.x += cos(h.a) * h.sp; h.y += sin(h.a) * h.sp; P.push(h.x, h.y); } if (P.length > h.len * 2 || h.end) P.splice(0, 2); if (h.x < -80 || h.x > FW + 80 || h.y < -80 || h.y > FH + 80) h.end = true; if (!P.length) h.dead = true;
    if (PL.alive) { let near = 1e9; const n = P.length; for (let i = 8; i < n - 2; i += 4) { const d = (P[i] - PL.x) ** 2 + (P[i + 1] - PL.y) ** 2; if (d < near) near = d; } near = sqrt(near); if (near < h.w * .3 + HITR + .6) hitPlayer(); else if (near < h.w * .5 + 13 && h.t % 9 === 0) graze(PL.x + 6, PL.y); } }
  for (let i = G.threads.length - 1; i >= 0; i--) if (G.threads[i].dead) G.threads.splice(i, 1);
}
function updFX() {
  for (const p of PP) { if (!p.on) continue; if (++p.t >= p.life) { p.on = false; continue; } p.vx *= p.d; p.vy = p.vy * p.d + p.g; p.x += p.vx; p.y += p.vy; p.rot += p.vr; p.sz += p.gr; }
  const R = FX.rings; for (let i = R.length - 1; i >= 0; i--) if (++R[i].t > R[i].life) R.splice(i, 1);
  const Q = GLR.ripples; for (let i = Q.length - 1; i >= 0; i--) { Q[i].r += Q[i].sp; Q[i].k *= .955; if (Q[i].k < .03) Q.splice(i, 1); }
  if (G.slash) for (const z of G.slash) z.t++;
  GLR.flash[3] *= .86; if (GLR.flash[3] < .01) GLR.flash[3] = 0; GLR.chroma *= .9; if (GLR.chroma < .02) GLR.chroma = 0;
  G.shake *= .86; const sk = Store.data.set.shake ? G.shake : 0; GLR.shakeX = sk > .3 ? vr(-sk, sk) * .5 : 0; GLR.shakeY = sk > .3 ? vr(-sk, sk) * .5 : 0;
}
/* 一格模擬（1/60 秒） */
function step() {
  G.t++; G.st++; if (G.mode === 'play') {
    if (!UI.talking) runTasks(); else runTasksTalk();
    updPlayer(); updEnemies(); updShots(); updBullets(); updLasers(); updItems(); updBomb();
    if (G.extend < EXTEND.length && G.score >= EXTEND[G.extend]) { G.extend++; addLife(); }
    if (G.overT > 0 && --G.overT === 0) UI.gameOver();
  } updFX(); G.dispScore += (G.score - G.dispScore) * .2; if (G.score - G.dispScore < 5) G.dispScore = G.score;
}
function runTasksTalk() {}
