// 主程式：把規則、物理、演出、介面接起來。
import * as T from '../lib/three.min.js';
import { Board, GATE } from './board.js';
import { Flood, TUB } from './flood.js';
import { Game, KINDS, TUB_CAP, SYMBOLS, seaHeight } from './game.js';
import { Meta, track, fmt as short } from './meta.js';
import { build, BY } from './machine.js';
import { envMap, tex } from './textures.js';
import { Balls, Shadows, U, setSkin } from './balls.js';
import { Sea } from './sea.js';
import { Shows, CAMS, HUE } from './shows.js';
import { Themes } from './themes.js';
import { Post, Sparks } from './fx.js';
import { Audio5 } from './audio.js';
import { BigWord } from './bigword.js';
import { UI, seg } from './ui.js';
import { Tear, paperSounds } from './paper.js';
import { Story, SCRIPT } from './story.js';
import { START } from './board.js';

const $ = i => document.getElementById(i), KEY = 'manzhutang-full-1', clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t, rnd = (a, b) => a + Math.random() * (b - a);
let store = (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } })();
const keep = o => { try { localStorage.setItem(KEY, JSON.stringify(o)); return true; } catch { return false; } };
const hotData = window.claude?.hot?.data; if (hotData?.game) store = { ...store, game: hotData.game, meta: hotData.meta };
const cfg = { power: .62, music: .7, sfx: .85, sound: true, qual: 'auto', calm: matchMedia('(prefers-reduced-motion:reduce)').matches, ...store.cfg };
const audio = new Audio5(); try { paperSounds(audio); } catch { }
if (!audio.off) { audio.master.gain.value = cfg.sound ? 1 : 0; audio.mus.gain.value = cfg.music ** 2 * 1.15; audio.sfx.gain.value = cfg.sfx ** 2 * 1.25; }     // 出第一聲之前就照存檔的音量
let paperImg = null, tear = null;

// ---------- 場景
const canvas = $('view'), R3 = new T.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', stencil: false });
R3.outputColorSpace = T.LinearSRGBColorSpace; R3.shadowMap.enabled = true; R3.shadowMap.type = T.PCFShadowMap; R3.shadowMap.autoUpdate = false;
const scene = new T.Scene(); scene.background = new T.Color(.006, .02, .026); const cam = new T.PerspectiveCamera(28, 1, 12, 900); scene.add(cam);
const env = envMap(), pm = new T.PMREMGenerator(R3); scene.environment = pm.fromEquirectangular(env).texture; scene.environmentIntensity = .75;
const key = new T.DirectionalLight(0xffe2bd, 2.5); key.position.set(-52, 128, 120); key.target.position.set(0, 42, 0); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -62, right: 62, top: 66, bottom: -58, near: 40, far: 330 }); key.shadow.bias = -.0012; key.shadow.normalBias = .12; key.shadow.radius = 3;
const hemi = new T.HemisphereLight(0x9fd0d8, 0x5a2a14, .55), tubL = new T.PointLight(0xff8a30, 0, 0, 1.4); tubL.position.set(0, 44, 88); scene.add(key, key.target, hemi, tubL);
const post = new Post(R3), sparks = new Sparks(900); scene.add(sparks.mesh);

let story, M, G, meta, ui, board, flood, sea, shows, themes, bBalls, bShade, fBalls, cBalls, ready = false, started = false;
const view = { w: 1, h: 1, dpr: 1, q: 2, acc: 0, n: 0, cool: 0 };
const QUAL = [{ sea: 4200, cur: 500, cap: 1700 }, { sea: 5000, cur: 900, cap: 2500 }, { sea: 7600, cur: 1400, cap: 2900 }, { sea: 9600, cur: 1800, cap: 2900 }];
const S = { hold: false, key: false, auto: false, t: 0, freeze: 0, shake: 0, flash: 0, pulse: 0, party: 0, act: 0, flow: 0, queue: [0, 0], want: 0, coin: 0, cam: 'base', word: null, sumShown: 0, attract: 0, last: 0, open: 0, paused: false, fired: 0, hue: .02, calm: () => cfg.calm };
const calm = (a, b) => cfg.calm ? b : a;

const loadImg = (u, retry = 1) => new Promise(res => { const i = new Image(); i.onload = () => res(i); i.onerror = () => retry ? setTimeout(() => loadImg(u, retry - 1).then(res), 400) : res(null); i.src = u; });
const texOf = i => { if (!i) { const c = document.createElement('canvas'); c.width = c.height = 8; const g = c.getContext('2d'); g.fillStyle = '#a53'; g.fillRect(0, 0, 8, 8); i = c; } const t = new T.Texture(i); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; t.needsUpdate = true; return t; };

async function boot() {
  const go = $('go'), names = ['board', 'mural', 'sign', ...SYMBOLS.map((_, i) => 'sym-' + i)]; let done = 0; const step = () => { $('loadN').textContent = String(Math.min(100, Math.round(++done / (names.length + 4) * 100))); };
  const imgs = await Promise.all(names.map(n => loadImg(`art/${n}.webp`).then(i => (step(), i)))); await Promise.all([document.fonts.load('40px Sung', '開始營業'), document.fonts.load('40px Lub', '滿湯'), document.fonts.load('20px Seg', '8'), document.fonts.load('20px Num', '8'), document.fonts.load('16px Antique', '珠'), document.fonts.load('700 16px Round', '珠'), loadImg('art/ui/paper.webp').then(i => { paperImg = i; step(); }), loadImg('art/ui/ticket.webp')]).catch(() => { }); step();
  const art = { board: texOf(imgs[0]), mural: texOf(imgs[1]), sign: texOf(imgs[2]), sym: imgs.slice(3), symTex: imgs.slice(3).map(texOf) };
  M = build(scene, env, art, R3); G = new Game(Math.random, store.game); meta = new Meta(store.meta); board = new Board(); flood = new Flood(3600);
  bBalls = new Balls(170, env, .7, .8); bShade = new Shadows(bBalls, -3.14); fBalls = new Balls(3600, env, .7, 1); cBalls = new Balls(1800, env, .7, 1); scene.add(bBalls.mesh, bShade.mesh, fBalls.mesh, cBalls.mesh); S.cur = Array.from({ length: 1800 }, () => ({ on: 0 })); S.curOn = 0; S.curN = 0;
  sea = new Sea(env); scene.add(sea.group); shows = new Shows({ scene, art, M, flood, sea, sparks, audio, S, G: () => G });
  themes = new Themes({ scene, M, key, hemi, load: n => n === 'mural' ? art.mural : loadImg(`art/${n}.webp`).then(i => i && texOf(i)) });
  const common = { cam, view: () => view, calm: () => cfg.calm };
  S.big = new BigWord({ ...common, onHit(i, end, size, n) { S.shake = Math.min(1.1, S.shake + (end ? .85 + size * .05 : .6)); S.flash = Math.max(S.flash, calm(.4, .06)); S.pulse = 1; audio.play('taiko', { vol: end ? 1.15 : .72, rate: end ? .8 : 1.06 - i * .05 }); },
    onLit(i, end, size, n) { audio.play('lamp', { vol: .7, rate: 2 ** (i * 3 / 12) }); if (cfg.calm) return; const y = 60 + S.lift; for (const q of end ? [-1, 1] : [0]) sparks.burst(end ? 22 + size * 12 : 12, q * 19 + (end ? 0 : (i - (n - 1) / 2) * 13), y, 16, end ? 70 + size * 12 : 55, [6, 3.6, 1], .75, .28); if (end) { S.shake = 1.1; S.pulse = 1; audio.play('full', { vol: .4 + size * .08 }); S.flash = Math.max(S.flash, .2 + size * .05); if (size >= 3) { audio.play('gate', { vol: .5 }); buzz([120]); } } } });
  S.mini = new BigWord({ ...common, sub: 1, under() { const w = S.big.w, p = w && S.big.plan(w.p, view); return p ? .16 - (p.h * p.sz * .5 + (view.w < view.h ? .15 : .19) * p.hh) / p.hh : .1; }, onHit(i, end) { S.shake = Math.min(1.1, S.shake + (end ? .45 : .2)); audio.play('tock', { vol: 1, rate: .8 + i * .08 }); if (end) audio.play('taiko', { vol: .8, rate: 1.1 }); } });
  ui = new UI({ G: () => G, meta: () => meta, sfx: (n, o) => { audio.resume(); audio.play(n, o); }, save, paused: p => { S.paused = p; if (p) release(); }, audio, started: () => started, calm: () => cfg.calm, buzz: p => buzz(p), stub, closed: () => !started && menu(), buy: k => { const ok = G.buy(k); if (ok) { flushEvents(); M.setBuckets(G.buckets); audio.play('punch'); audio.play('buy', { vol: .7 }); buzz(20); } return ok; }, wear: (t, id) => { meta.use[t] = id; wear(); audio.play('wood'); save(); }, demo, replay });
  story = new Story({ enter: storyEnter, leave: storyLeave, act: storyAct, cam: c => { S.cam = 'k_' + c; }, sfx: n => { audio.resume(); audio.play(n); }, voice: w => w === '鴨' ? audio.play('quack', { rate: rnd(1.7, 2.2), vol: .22 }) : w ? audio.play('tock', { rate: rnd(.42, .52), vol: .9 }) : 0 });
  await wear(); M.setBuckets(G.buckets); step(); ready = true; applyQ(); resize(); requestAnimationFrame(loop); tear = new Tear({ btn: go, top: $('tkt'), audio, buzz, calm: () => cfg.calm, start: () => $('hint').classList.remove('on'), time: () => S.starts ? .5 : .9, draw: (g, w, h) => stub(g, w, h, S.lab, S.sub), free: () => setTimeout(startGame, calm(170, 60)) }); go.disabled = false; ready = true; menu(); ui.badge(); printTicket();
  window.__p = { tear, S, get G() { return G; }, get meta() { return meta; }, board, flood, sea, shows, M, frame, cam, post, R3, view, audio, begin, setQ, ui, story, cfg, toTitle, startGame, wear, demo, scene, key }; audio.load().catch(() => { });
}
async function wear() { setSkin(meta.use.skin); M.capy.setHat(meta.use.hat); S.hue0 = 0; await themes.set(meta.use.theme); }
function demo(kind) { ui.close(); if (!started) begin(); S.want = 0; if (!G.startDemo(kind)) S.demoNext = kind; }

// ---------- 鏡頭：[x, y, 寬, 高, 仰角, 方位, 跟隨速度]
const POSE = { base: [0, 44.5, 70, 87, 10, 0, 2.6], title: [0, 43, 74, 110, 12, -.07, 1.4], r1: [0, 51, 64, 88, 9, 0, 1.6], r2: [0, 52, 52, 66, 6, .05, 1.1], r3: [0, 51.6, 40, 42, 4, -.05, .8], bell: [3, 38, 58, 60, 12, .04, 3], snap: [0, 51.6, 33, 34, 2, 0, 9], slam: [0, 57, 78, 98, -4, 0, 5], charge: [0, 70, 62, 74, -10, 0, 1.2], open: [0, 62, 74, 66, -7, .10, 4], tub: [0, 18, 62, 40, 27, .10, 1.7], fever: [0, 41, 70, 84, 14, 0, 2.2], tally: [0, 17, 66, 46, 25, -.12, 1.6], big: [0, 30, 108, 92, 17, -.2, 1.5], box: [0, 36, 118, 92, 13, 0, 1.6], look: [0, 46, 92, 104, 11, 0, 3],
  k_night: [0, 40, 100, 118, 9, .24, 1.1], k_boss: [-10, 22.5, 34, 31, 7, .14, 2.4], k_both: [-5.5, 22, 42, 34, 8, .06, 2.4], k_tub: [0, 13, 58, 40, 17, .12, 1.8], k_machine: [0, 35, 74, 98, 9, -.12, 1.8], k_moon: [0, 62, 104, 134, 6, 0, 1.3], k_whale: [11, 60, 96, 142, 6, -.1, 1.5] };
for (const k in CAMS) POSE['f_' + k] = CAMS[k];
const C = { p: [...POSE.title] };
function camera(dt) {
  const q = POSE[S.paused && ui.open && !G.inJackpot ? 'look' : S.cam], k = 1 - Math.exp(-dt * q[6]); for (let i = 0; i < 6; i++) C.p[i] += (q[i] - C.p[i]) * k;
  let [x, y, w, h, el, az] = C.p; const asp = view.w / view.h, f = Math.tan(14 * Math.PI / 180), tall = asp < .8; if (asp > 1.6) az *= 1.6 / asp; if (tall) { w = Math.min(w * .95, 86); if (S.cam === 'base' || S.cam === 'fever') y -= 3; }
  // 珠海高的時候鏡頭跟著往上，不會泡進去
  const lv = Math.max(0, sea.level - 12); S.lift = lerp(S.lift || 0, ['tub', 'tally', 'big'].includes(S.cam) ? lv * .95 : S.cam.startsWith('f_') ? lv * .34 : 0, k); y += S.lift;
  // 面板開著時把機台移到看得到的那一半
  S.side = lerp(S.side || 0, S.paused && ui.open ? 1 : 0, 1 - Math.exp(-dt * 6)); const cn = room(k, tall), sm = !$('sum').hidden || S.cam.startsWith('f_') ? 1 : 0, sv = S.sv = lerp(S.sv || 0, tall ? sm * Math.min(.3, 164 / view.h) * (asp < .5 && S.cam.startsWith('f_') ? .62 : 1) : sm && S.cam === 'tub' ? .15 : 0, 1 - Math.exp(-dt * 4)), sx = S.sx = lerp(S.sx || 0, asp > 1 && sm ? .035 : 0, 1 - Math.exp(-dt * 4)), D = Math.max(h / 2 / f / (1 - cn * (S.top + S.con)) / (1 - sv), w / 2 / f / asp * (1 + (asp > .5 ? sv * .9 : 0))) * (1 + S.men * (tall ? .24 : 0)); el *= Math.PI / 180;
  const sh = cfg.calm ? 0 : S.shake * S.shake, t = S.t * 31, ox = Math.sin(t * 1.1) * sh * 2.2, oy = Math.sin(t * 1.37 + 2) * sh * 2.2, drift = Math.sin(S.t * .22) * .02;
  cam.position.set(x + Math.sin(az + drift) * Math.cos(el) * D + ox, y + Math.sin(el) * D + oy, Math.cos(az + drift) * Math.cos(el) * D); if (sea.group.visible) cam.position.y = Math.max(cam.position.y, sea.at(cam.position.x, cam.position.z) + 14);
  cam.lookAt(x + ox * .6, y + oy * .6, 0); cam.rotation.z += Math.sin(t * .9) * sh * .012; cam.aspect = asp;
  const ease = 1 - Math.exp(-dt * 5); S.men = lerp(S.men ?? 1, !started && !story.on ? 1 : 0, ease); S.tf = lerp(S.tf ?? 0, story.blocking && story.pic.豚.calm && S.cam !== 'k_night' && S.cam !== 'k_moon' && S.cam !== 'k_whale' ? 1 : 0, ease);   // 選單和對話時機台讓位：橫式往右、直式往上
  const mx = S.men * (1 - S.side), tf = S.tf * (1 - S.side); if (S.side < .01 && mx + tf > .01 || S.side < .01 && cn + sv + sx > .01) { if (asp > 1) cam.setViewOffset(view.w, view.h, -mx * clamp(view.w * .17, 90, 330) - tf * view.w * .1 - sx * view.w, (cn * (S.con - S.top) - sv) / 2 * view.h, view.w, view.h); else cam.setViewOffset(view.w, view.h, 0, (mx * .17 + tf * .13 + cn * (S.con - S.top) / 2 - sv / 2) * view.h, view.w, view.h); } else if (S.side > .01) { if (asp > 1) cam.setViewOffset(view.w, view.h, S.side * Math.min(492, view.w) / 2, 0, view.w, view.h); else cam.setViewOffset(view.w, view.h, 0, S.side * view.h * .3, view.w, view.h); } else if (cam.view) cam.clearViewOffset(); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
}
// 打珠的時候，計數器和檯面各佔掉畫面多少
function room(k, tall) { const on = started && !story.blocking && ['base', 'fever', 'r1', 'r2', 'r3'].includes(S.cam) && !$('bar').classList.contains('off'); S.cn = lerp(S.cn || 0, on ? 1 : 0, k); const b = view.w + 'x' + view.h; if (S.boxOf !== b && started && $('ctl').offsetHeight) { S.boxOf = b; S.con = ($('ctl').offsetHeight + $('rack').offsetHeight * (tall ? .8 : 0)) / view.h * (tall ? 1 : .55); S.top = tall ? ($('tag').offsetHeight + 6) / view.h : 0; } S.con ||= 0; S.top ||= 0; return S.cn; }
function resize() {
  view.w = innerWidth; view.h = innerHeight; const cap = [0.8, 1.15, 1.6, 2][view.q], px = view.w * view.h; view.dpr = Math.min(devicePixelRatio || 1, cap, Math.sqrt([.6e6, 1.2e6, 2.2e6, 3e6][view.q] / px)); R3.setPixelRatio(view.dpr); R3.setSize(view.w, view.h, false);
  post.samples = view.q >= 2 ? 4 : view.q ? 2 : 0; post.levels = view.q ? 5 : 4; post.size(Math.max(2, Math.round(view.w * view.dpr)), Math.max(2, Math.round(view.h * view.dpr))); const s = view.q >= 2 ? 2048 : 1024; if (key.shadow.mapSize.x !== s) { key.shadow.mapSize.set(s, s); key.shadow.map?.dispose(); key.shadow.map = null; } R3.shadowMap.needsUpdate = true; { const half = Math.ceil((60 + 72 * view.w / view.h) / 20) * 20, k = [view.q, half, view.w < view.h] + ''; if (S.seaQ !== k) { S.seaQ = k; sea.count(QUAL[view.q].sea, half, view.w < view.h ? 215 : 140); } }
}
function setQ(q) { q = clamp(q, 0, 3); if (q !== view.q) { view.q = q; if (ready) resize(); } }
addEventListener('resize', () => { if (!ready) return; resize(); if (!started && tear.state === 'idle') tear.reset(); });

// ---------- 螢幕字
let cryT; const cry = (t, c = '') => { const e = $('cry'); e.className = ''; void e.offsetWidth; const w = t.replace(/[！…]/g, ''), ch = [...w], one = ch.length <= 4 && !/[\x00-\xff×　]/.test(w), bx = document.createElement('div'); bx.className = 'sgn'; for (const q of one ? ch : [w]) { const p = document.createElement('span'); p.className = 'pl r'; p.textContent = q; bx.append(p); } e.replaceChildren(bx); e.style.setProperty('--c', one ? ch.length * 1.3 + .4 : ch.reduce((a, q) => a + (q.charCodeAt(0) < 256 ? .56 : 1.02), 0) + .9); e.className = c || 'in'; $('top').classList.toggle('dimmed', c.includes('up')); $('hot').classList.toggle('dim', c.includes('up')); clearTimeout(cryT); cryT = setTimeout(() => { $('hot').classList.remove('dim'); $('top').classList.remove('dimmed'); }, 1300); }, uncry = () => { $('cry').className = ''; $('hot').classList.remove('dim'); $('top').classList.remove('dimmed'); };
const pops = Array.from({ length: 14 }, () => { const b = document.createElement('b'); $('pops').append(b); return { b, t: 9 }; }); let pi = 0; const v3 = new T.Vector3();
const pop = (s, x, y, z, big = 1) => { const p = pops[pi = (pi + 1) % pops.length]; v3.set(x, y, z).project(cam); p.x = (v3.x * .5 + .5) * view.w; p.y = (.5 - v3.y * .5) * view.h; p.t = 0; p.big = big; p.b.textContent = s; };
const fmt = n => Math.round(n).toLocaleString('en-US'), put = (id, t) => { const e = $(id); if (e.textContent !== t) e.textContent = t; }, vis = (id, on) => { const e = $(id); if (e.hidden === on) e.hidden = !on; };
const goal = (t, h) => { if (t) put('goalT', t); $('goal').classList.toggle('none', !t); $('goal').classList.toggle('hot2', !!h); };
function hud(dt) {
  S.coin += (G.balls - S.coin) * Math.min(1, dt * 12); if (Math.abs(G.balls - S.coin) < 1) S.coin = G.balls; seg($('ballW'), S.coin >= 1e7 ? short(S.coin) : fmt(S.coin), 5); seg($('bk'), G.buckets >= 1e5 ? short(G.buckets) : fmt(G.buckets), 3);
  const hot = G.mode === 'hot' && !G.inJackpot; vis('hot', hot); if (hot) { put('hotN', String(Math.max(0, G.hotLeft))); vis('chain', G.chain > 0); put('chain', `${G.chain} 連莊　下次 ×${G.nextMult}`); }
  { const on = story.act === 'start' && !story.blocking; vis('point', on); if (on) { v3.set(START.x, BY + START.y - 1, 0).project(cam); $('point').style.transform = `translate(${(v3.x * .5 + .5) * view.w}px,${(.5 - v3.y * .5) * view.h}px)`; } }
  for (const p of pops) if (p.t < 1) { p.t += dt * 1.25; const e = 1 - (1 - p.t) ** 3; p.b.style.transform = `translate(-50%,-50%) translate(${p.x}px,${p.y - e * 46}px) scale(${(p.t < .15 ? .6 + p.t * 4.4 : 1.25 - p.t * .3) * p.big})`; p.b.style.opacity = p.t > .65 ? (1 - p.t) / .35 : 1; } else if (p.b.style.opacity !== '0') p.b.style.opacity = 0;
  const ph = G.phase, tap = ph === 'charge'; vis('press', tap); if (tap) { $('pressF').style.width = G.press01 * 100 + '%'; $('press').classList.toggle('max', G.press01 >= 1); }
  const deep = Math.max(0, S.lvShown || 0); S.lvShown = lerp(deep, started ? Math.max(0, sea.level) : 0, Math.min(1, dt * 6)); vis('depth', deep > 1.5 && !S.paused && !S.big.w); if (deep > 1.5) { put('depN', String(Math.round(deep))); $('depF').style.height = clamp(deep / 80) * 100 + '%'; }
  $('bar').classList.toggle('off', ['bell', 'dark', 'snap', 'hush', 'slam', 'charge', 'flood', 'last', 'tally', 'boxing'].includes(ph)); { const on = started && (ph === 'reach' || ph === 'bell'); vis('lamps', on); if (on) [...$('lamps').children].forEach((e, i) => e.classList.toggle('on', i < G.lamps)); }
  if (!started) goal(''); else if (story.act === 'fire') goal(`按住畫面打幾顆看看　${Math.min(6, S.fired - S.f0)}/6`, 1); else if (story.act === 'start') goal('瞄準中間的紅色湯口', 1); else if (ph === 'fever') goal(S.hold || S.key || S.auto ? `閘門開著，還有 ${Math.ceil(G.feverLeft)} 秒` : '按住！現在打多少都不花珠子', 1); else if (ph === 'bell') goal('敲下去，看第三個圖案！', 1); else if (G.inJackpot || ph === 'dark' || ph === 'snap') goal(''); else if (ph === 'reach') goal(['', '差一個就中了', '差一個就中了，看燈籠', '機會很大，準備敲鈴'][G.spin?.act || 1]); else if (G.mode === 'hot') goal('熱湯時間，繼續把珠子打進湯口'); else if (G.totalSpins < 3) goal(S.fired > 2 ? '瞄準中間的紅色湯口' : '按住畫面，把珠子打出去'); else goal('');
}

// ---------- 中獎大字：一個字一個字砸下來
const word = (t, life, size) => S.big.show(t, life, { size }), sub = (t, life, y) => S.mini.show(t, life, { y }), chainOf = e => [String(e.chain), '連', '莊', ...(e.mult > 1 ? ['×' + e.mult] : [])];
function wordStep(dt) { if (S.lb) { [tubL.intensity, key.intensity] = S.lb; S.lb = null; } S.big.step(dt); S.mini.step(dt); }
function wordLight() { const l = S.big.lit; if (l > 0) { S.lb = [tubL.intensity, key.intensity]; tubL.intensity += l * l * 1500; key.intensity += l * 1.1; } }   // 燈箱通電那一下，光也打在機台上

// ---------- 規則事件 → 演出
const later = (s, f) => (S.todo ||= []).push([S.t + s, f]);
const ON = {
  hold(e) { audio.play('hold', { rate: 1 + G.hold * .1 }); M.holds[e.n - 1].v = 1; }, spin(e) { S.cam = 'base'; S.act = 0; S.omen = 0; audio.play('spin', { vol: .5 }); if (!e.hot) audio.music('calm'); },
  omen() { S.omen = 1; later(.25, () => { audio.play('omen'); M.capy.hop(34); M.capy.A.mood = 'awake'; S.flash = calm(.35, .05); S.pulse = .7; sparks.burst(40, -11.5, flood.body.y + 13, 9, 70, [7, 4, .6], .9, .3); }); },
  stop(e) { audio.play('stop', { rate: e.slow || e.final ? .8 : 1 + e.k * .08, vol: e.final ? 1 : .8 }); M.drums[e.k].userData.kick = 1; if (e.final) { S.shake = .5; S.pulse = .6; } },
  reach(e) { S.act = e.act; S.cam = 'r' + e.act; cry(e.act === 3 ? '超級聽牌！' : '聽牌！', 'in up'); audio.play('reach', { rate: 1 + (e.act - 1) * .12 }); audio.music('reach' + e.act); M.capy.A.mood = e.act > 1 ? 'awake' : 'calm'; if (e.act > 1) { S.shake = .3 * e.act; M.capy.hop(12); } if (e.flock) later(.9, () => shows.flock()); },
  lamp(e) { audio.play('lamp', { rate: 2 ** ((e.n * 2 - 2) / 12) }); M.lamps[e.n - 1].v = 1; }, notch(e) { audio.play('notch', { vol: .35 + e.u * .5, rate: .9 + e.act * .05 }); },
  bellup() { S.cam = 'bell'; cry('敲鈴！', 'stay low'); audio.play('bellup'); audio.music('hold'); }, bell() { uncry(); audio.play('bell'); audio.music('stop'); S.freeze = .05; S.shake = .55; M.bell.userData.hit = 1; S.cam = 'snap'; sparks.burst(40, 14, 27, 15, 60, [5, 3.4, 1], .6, .25); },
  snap() { audio.play('snap'); }, revive() { cry('等一下！'); audio.play('revive'); S.shake = .5; S.cam = 'snap'; },
  miss(e) { if (e.act > 1) { cry('可惜…', 'in sad'); M.capy.A.mood = 'sad'; audio.play('miss'); later(1.5, () => { if (M.capy.A.mood === 'sad') M.capy.A.mood = 'calm'; }); } else M.capy.A.mood = 'calm'; S.cam = 'base'; audio.music(G.mode === 'hot' ? 'hot' : 'calm'); }, idle() { S.act = 0; S.cam = 'base'; S.omen = 0; },
  hush() { S.cam = 'slam'; uncry(); audio.music('stop'); audio.play('inhale'); S.sumShown = 0; S.omen = 0; M.capy.A.mood = 'awake'; $('top').style.opacity = 0; S.big.warm(G.info().name, view); },
  slam(e) { word(e.name, e.up ? 1.3 : e.size >= 3 ? 2.1 : 1.6, e.size); S.hue = HUE[e.kind]; audio.play('gong', { vol: .85 + e.size * .05 }); audio.music('fanfare', e); M.capy.hop(26); S.party = 1; buzz([60, 90, 60, 90, 160]); if (e.chain > 1 && !e.up) later(e.size >= 3 ? 1.05 : .86, () => sub(chainOf(e), e.size >= 3 ? 1.05 : .74)); if (!e.up) later(e.size >= 3 ? 1.5 : 1.05, () => { if (G.phase === 'slam') S.cam = 'open'; }); if (e.up) M.capy.A.mood = 'awake'; },
  promote(e) { S.cam = 'slam'; audio.music('stop'); audio.play('promote'); sub(e.kind === 'wave' ? '還沒完' : '升格', .85); S.shake = 1; S.pulse = 1; for (const s of [-1, 1]) sparks.burst(60, s * 24, 60, 12, 100, [7, 4, .8], 1, .4); word(e.name, 2.1, e.size); S.hue = HUE[e.kind]; later(.2, () => { audio.play('gong', { vol: 1 }); audio.music('fanfare', e); }); later(1.25, () => sub(e.chain > 1 ? chainOf(e) : '更大一池', .85)); later(1.6, () => { if (G.phase === 'slam') S.cam = 'open'; }); buzz([80, 60, 80, 60, 260]); },
  charge() { S.cam = 'charge'; uncry(); audio.hold('charge', true); }, pump() { audio.play('pump', { rate: .9 + G.press01 * .7 }); S.shake = Math.max(S.shake, .2 + G.press01 * .25); M.capy.hop(8); }, charged() { audio.hold('charge', false); audio.play('full'); S.flash = calm(.35, .05); S.shake = .6; buzz([40]); },
  flood(e) {
    audio.hold('charge', false); S.big.end(); S.mini.end(); S.cam = 'f_' + e.kind; S.hue = HUE[e.kind]; shows.start(e); S.lead = KINDS[e.kind].lead; $('sum').className = ''; $('slip').hidden = true; vis('sumP', true); sumSet(0); S.plate = KINDS[e.kind].name + (G.chain > 1 ? `　${G.chain} 連莊` : e.press >= 1 ? '　水壓全滿' : ''); put('sumT', S.plate); vis('sumW', e.mult > 1); seg($('sumW'), '×' + e.mult); M.capy.A.mood = 'happy'; const c = KINDS[e.kind].tint; sea.uni.uCode.value = c; sea.uni.uMix.value = c === 1 ? .92 : c ? .5 : 0; if (S.lead > .5) audio.play('inhale', { rate: .8 });
  },
  pour(e) {           // 水門打開
    $('sum').hidden = false;    S.open = e.kind === 'milk' && e.mult <= 2 ? .2 : e.kind === 'bucket' ? 0 : 1; S.shake = Math.max(S.shake, 1); S.flash = Math.max(S.flash, calm(.55, .06)); S.pulse = 1; if (e.kind !== 'bucket') audio.play('gate'); audio.music('pour', e); audio.play('cheer', { vol: .35 + e.size * .12 }); shows.pour(); for (const s of [-1, 1]) sparks.burst(70, s * 12, 81, 10, 110, [6, 3, .7], 1.1, .35); buzz([200]);
    const H = seaHeight(G.chainWon + G.pourTotal); if (e.kind !== 'wave') later(Math.max(.8, e.dur * (H > 6 ? .45 : .55) + .3), () => { if (G.phase === 'flood') S.cam = H > 6 ? 'big' : 'tub'; });
  },
  fall(e) { S.want = Math.min(260, S.want + e.n); }, floodend() { S.open = S.open && .35; }, fever(e) { S.cam = 'fever'; S.open = 0; board.gate = 1; cry('按住狂射！', 'in mid'); audio.play('open'); audio.music('fever', e); },
  gateball(e) { S.queue[e.combo & 1] += Math.min(e.n, 34); audio.play('pay', { rate: 2 ** ([0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24][Math.min(10, e.combo / 6 | 0)] / 12), vol: .55 }); M.gate.userData.kick = 1; if (S.gx !== undefined) { sparks.burst(6, S.gx, BY + GATE.y, 0, 34, [5, 2.6, .6], .5, .22); if (e.combo % 2) pop('+' + short(e.n), S.gx, BY + GATE.y + 1, 0, .95 + e.x * .05); } S.shake = Math.max(S.shake, .16); },
  gateup(e) { plate(`閘門 ×${e.x}`, 1); audio.play('gateup', { rate: 1 + (e.x - 2) * .06 }); S.pulse = .8; S.flash = Math.max(S.flash, calm(.3, .04)); S.shake = Math.max(S.shake, .5); sparks.burst(50, 0, BY + GATE.y + 2, 1, 90, [6, 3, .6], .9, .32); },
  bonus(e) { plate(`加倒 ${short(e.n)}`); audio.play('bonus'); S.want = Math.min(260, S.want + Math.min(e.n, 220)); S.open = .8; later(.7, () => { if (G.phase !== 'flood') S.open = 0; }); S.shake = Math.max(S.shake, .5); M.capy.hop(20); },
  feverend() { audio.play('close'); audio.music('tail'); },
  tally(e) { board.gate = 0; const H = seaHeight(e.sum); S.cam = H > 6 ? 'big' : 'tally'; S.sumShown = e.won; sumSet(e.won); vis('sumP', false); put('slK', KINDS[G.win.kind].name); put('slC', e.chain > 1 ? `${e.chain} 連莊　×${G.mult}` : ''); put('slL', e.chain > 1 ? '這輪合計' : '這次贏'); put('slN', fmt(e.sum)); $('slip').hidden = false; audio.play('print', { vol: .8 }); $('sum').className = 'done'; audio.play('tally'); S.flash = calm(.3, .05); for (let i = 0; i < 5; i++) sparks.burst(28, rnd(-22, 22), rnd(26, 34) + S.lift, rnd(4, 14), 55, [5, 3.2, 1], 1.1, .3, 120); M.capy.hop(20); save(); },
  hot(e) { $('sum').hidden = true; $('top').style.opacity = 1; S.cam = 'base'; cry(e.again ? `再 ${e.n} 轉！` : '熱湯時間！'); audio.music('hot'); audio.play('open', { rate: 1.2 }); M.capy.A.mood = 'happy'; },
  demoend() { $('sum').hidden = true; $('top').style.opacity = 1; S.cam = 'base'; S.want = 0; S.queue = [0, 0]; shows.end(); S.party = 0; M.capy.A.mood = 'calm'; audio.music(G.mode === 'hot' ? 'hot' : 'calm'); },
  hotend(e) { audio.music('calm'); M.capy.A.mood = 'calm'; S.party = 0; shows.end(); if (e.chain > 1) sub([String(e.chain), '連', '莊'], 1.3, .42); save(); }, bucket(e) { S.cam = 'box'; S.box = { k: e.k, t: 0, done: 0, from: G.buckets - e.k }; audio.play('drain'); },
  unbucket() { M.setBuckets(G.buckets); audio.play('open'); cry('倒一桶進來', 'in sad'); }, treat() { cry('招待 300 顆', 'in sad'); audio.play('open'); },
  pay(e) { const s = e.src === 'start', x = S.px, y = S.py; S.queue[S.qi = 1 - (S.qi | 0)] += e.n; pop('+' + e.n, x, BY + y + 1, 0, s ? 1 : .8); { const w = $('ballW'); w.classList.remove('bump'); void w.offsetWidth; w.classList.add('bump'); } audio.play(s ? 'start' : 'side'); if (s) { M.startMat.userData.v = 1; sparks.burst(10, x, BY + y, 0, 30, [5, 1.6, .5], .5, .2); } else if (M.sideMats[S.pk]) M.sideMats[S.pk].userData.v = 1; },
};
const buzz = p => { try { if (!cfg.calm) navigator.vibrate?.(p); } catch { } };
function flushEvents() {
  for (const e of G.events) { ON[e.t]?.(e); if (e.t === 'spin') story.did('start'); if (e.t === 'hot') later(.5, () => story.did('jackpot')); if (e.t === 'tally' && !G.demo) { if (e.kind === 'wave') tell('wave'); if (e.kind === 'gold') tell('moon'); if (seaHeight(e.sum) >= 70) tell('roof'); } for (const d of track(meta, G, e)) { ui.stamps(d.i); ui.toast(d.text); audio.play('stamp'); } if (['pay', 'gateball', 'win', 'tally', 'hush', 'reach'].includes(e.t)) S.dirty = 1; } G.events.length = 0;
}
function boardEvents() {
  for (const e of board.events) {
    if (e.t === 'nail' || e.t === 'mill' || e.t === 'ball') audio.play('tick', { vol: clamp(e.v / 260, .04, .5), rate: (e.t === 'mill' ? .7 : 1) * rnd(.86, 1.2), pan: e.x / 26 }); else if (e.t === 'wall') audio.play('tock', { vol: clamp(e.v / 420, .03, .3), rate: rnd(.8, 1.15), pan: e.x / 26 });
    else if (!started) continue; else if (e.t === 'start') { S.px = e.x; S.py = e.y; if (!G.demo) G.start(); } else if (e.t === 'side') { S.px = e.x; S.py = e.y; S.pk = e.k; if (!G.demo) G.side(); } else if (e.t === 'gate') { S.gx = e.x; S.px = e.x; S.py = e.y; S.pk = 0; G.gateBall(); } else if (e.t === 'foul') G.foul(); else if (e.t === 'warp') audio.play('warp', { vol: .4 });
  } board.events.length = 0;
}

// ---------- 珠子：讓畫面上的量跟贏的量對上
const add = o => { if (flood.add(o.x, o.y, o.z, o.vx, o.vy, o.vz, o.c + Math.random() * .99) < 0) flood.suck(1); };
function pour(dt) {
  const n = flood.n, big = ['flood', 'fever', 'last', 'tally'].includes(G.phase), Q = QUAL[view.q], cap = big ? Math.min(3340, Q.cap * 1.16) : Math.min(TUB_CAP, Q.cap);
  if (S.want > 0) { const k = Math.min(S.want, view.q ? 34 : 20); for (let i = 0; i < k; i++) add(shows.spawn()); S.want -= k; }
  for (let s = 0; s < 2; s++) { S['qa' + s] = Math.min(6, (S['qa' + s] || 0) + dt * (big ? 210 : started ? 70 : 170)); while (S.queue[s] >= 1 && S['qa' + s] >= 1) { S['qa' + s]--; S.queue[s]--; const p = M.spouts[s], c = big && shows.kind ? KINDS[shows.kind].tint : 0; add({ x: p.x + rnd(-1, 1), y: p.y + rnd(-1, 1), z: p.z + rnd(-.6, .6), vx: p.x < 0 ? rnd(6, 60) : rnd(-60, -6), vy: rnd(-90, -50), vz: rnd(-6, 14), c: c && Math.random() < .5 ? c : Math.random() < .03 ? 1 : 0 }); } S.queue[s] = Math.min(S.queue[s], 160); }
  const pend = S.want + S.queue[0] + S.queue[1], target = Math.min(started ? Math.floor(G.balls) - pend : 900, cap); if (S.box) { S.box.t += dt; const b = S.box, d = Math.floor(clamp(b.t / 1.8) * Math.min(b.k, 14)); if (d > b.done) { b.done = d; M.setBuckets(b.from + Math.round(d / Math.min(b.k, 14) * b.k)); audio.play('bucket', { rate: .9 + d * .03 }); S.shake = .25; } if (b.t > 2.2) { S.box = null; S.cam = 'base'; } }
  if (n > target + 2) flood.suck(Math.min(big ? 34 : 14, Math.ceil((n - target) / 7)), 0, 23); else if (!big && sea.level < TUB.rim - 2 && pend < 1 && n < target - 12) S.queue[n & 1] += Math.min(30, target - n);
  // 珠海要多高
  const W = big ? G.chainWon + G.won : G.mode === 'hot' || G.inJackpot ? G.chainWon : 0, H = started ? seaHeight(W) : 0, ph = G.phase; sea.want = H < .5 ? -3 : ph === 'flood' ? Math.max(H, G.win.kind === 'wave' ? 34 : 0) : ph === 'tally' ? H * .9 : ph === 'fever' || ph === 'last' ? Math.min(H, 19) : Math.min(H, 11);
  if (ph === 'flood' && G.win.kind === 'wave' && G.t < 1.2) sea.want = Math.min(H, 12);
  sea.stir = Math.max(sea.stir, clamp(S.flow * 1.1) * (sea.level > 2 && ph === 'flood' ? 1 : .15)); sea.update(dt); flood.seaY = sea.group.visible ? sea.at(-11.5, 14) : -9;
  if ((S.lv = (S.lv | 0) + 1) % 4 === 0) flood.lv = flood.level(); flood.step(dt); flood.support(); flood.shade();
  if (sea.group.visible) for (let i = flood.n - 1; i >= 0; i--) { if (flood.sleep[i] === 255) continue; const x = flood.x[i], y = flood.y[i], z = flood.z[i], out = Math.abs(x) > TUB.x + 1 || z > TUB.z1 + 1; if (!out && sea.level < TUB.rim - 2 && !sea.wave) continue; const s = sea.at(x, z); if (y < s - .3 && s > .4 && (out || s > TUB.rim)) { sea.poke(x, z, Math.min(26, -flood.vy[i] * .12)); flood.hitV -= flood.vy[i] * .5; flood.kill(i); } }
}
// 只有畫面的珠子：瀑布的厚度和海嘯的浪花，不進物理也不計數
function curtain(dt) {
  const f = G.phase === 'flood' && G.pour > 0 && shows.kind && G.t > (S.lead || 0), max = QUAL[view.q].cur, full = Math.min(max, 320 + (G.pourTotal || 0) * .3); S.curOn = f ? Math.min(1, S.curOn + dt * 3.5) : 0; let k = 0, born = f ? full * dt * 2.6 * S.curOn : 0; if (shows.kind === 'bucket' && f) born *= G.poured > (S.pp || 0) ? 1.6 : 0; S.pp = G.poured; let foam = sea.wave ? max * dt * 1.6 : 0;
  if (!f && !foam && !S.curN) return; const P = cBalls.pos, V = cBalls.vel, Q = cBalls.dat, wet = sea.group.visible, lv = (flood.lv || 0) - .5;
  for (const c of S.cur) {
    if (!c.on) { let o = null; if (foam > 0) { foam--; o = shows.crest(); } if (!o && born > 0) { born--; o = shows.spawn(); } if (!o) continue; Object.assign(c, o); c.on = 1; c.c += Math.random() * .99; }
    c.vy -= 720 * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.z += c.vz * dt; const inT = Math.abs(c.x) < 25 && c.z < 15 && c.z > 0, g = Math.max(inT ? lv : .7, wet ? sea.at(c.x, c.z) - .4 : -9); if (c.y < g && c.vy < 0) { if (wet && Math.random() < .3) sea.poke(c.x, c.z, 9); c.on = 0; continue; } if (k >= max) { c.on = 0; continue; }
    const j = k * 3; P[j] = c.x; P[j + 1] = c.y; P[j + 2] = c.z; V[j] = c.vx; V[j + 1] = c.vy; V[j + 2] = c.vz; Q[k * 2] = 0; Q[k * 2 + 1] = c.c; k++;
  } S.curN = k; cBalls.commit(k);
}

// ---------- 燈
const col = new T.Color(), hsv = (h, s, l, k) => col.setHSL(((h % 1) + 1) % 1, s, l).multiplyScalar(k);
function lights(dt, t) {
  const ph = G.phase, L = M.leds, jp = ['slam', 'charge', 'flood', 'fever', 'last', 'tally'].includes(ph), hot = G.mode === 'hot', re = ph === 'reach' || ph === 'bell', hush = ph === 'hush' || ph === 'dark', a = S.act, H = S.hue, pr = G.press01, rain = ph === 'fever' ? 0 : KINDS[G.win?.kind]?.size >= 3 ? 1 : .22, om = S.omen ? 1 : 0;
  L.pts.forEach(([x, y, , sd, f], i) => { let c; if (hush) c = col.setRGB(.05, .02, .01); else if (ph === 'charge') { const d = sd ? f : 1 - Math.abs(((f + .5) % 1) - .5) * 2; c = d < pr ? hsv(H + .04, 1, .55, 3.4 + Math.sin(t * 40) * pr) : col.setRGB(.25, .1, .05); } else if (jp) { const r = sd ? f * 1.5 : f * 3, v = .5 + .5 * Math.sin((r * 2 - t * 3.2) * Math.PI * 2); c = hsv(ph === 'fever' ? H + .10 * v : H + (r - t * .9) * rain, ph === 'fever' ? 1 : .95, .55, .5 + 4.6 * v ** 3); } else if (om) c = hsv(.11 + .03 * Math.sin(t * 20 + i), 1, .6, 1 + 3 * (.5 + .5 * Math.sin(t * 26 - i * .7))); else if (re) { const d = sd ? 1 - f : Math.abs(((f + .5) % 1) - .5) * 2, v = Math.max(0, 1 - Math.abs(d - (1 - (t * (1 + a * .55)) % 1)) * 5); c = [0, col.setRGB(.12 + v * 1.4, .35 + v * 3.6, .5 + v * 4), col.setRGB(.5 + v * 5, .22 + v * 2.6, .05), col.setRGB(.7 + v * 6, .05 + v * .5, .03)][a] || col; } else { const v = hot ? Math.max(0, Math.sin((f * 4 - t * 1.1) * Math.PI * 2)) ** 3 : .5 + .5 * Math.sin(t * 1.3 + f * 6.28), k = hot ? .5 + 3.4 * v : .42 + .5 * v; c = themes.cur.hue && !hot ? hsv(themes.cur.hue, .5, .62, k * 1.5) : col.setRGB(k * 1.5, k * (hot ? .5 : .82), k * (hot ? .16 : .34)); } L.L.setColorAt(i, c); }); L.L.instanceColor.needsUpdate = true;
  M.lamps.forEach((p, i) => { p.v = Math.max(0, p.v - dt * 1.4); const on = jp || (i < G.lamps && !hush); p.on = lerp(p.on || 0, on ? 1 : hush ? 0 : .10, 1 - Math.exp(-dt * 12)); p.m.emissiveIntensity = p.on * (2.4 + (jp ? Math.sin(t * 12 + i) * 1.2 : 0)) + p.v * 5; p.g.scale.setScalar(p.s * (1 + p.v * .3)); p.g.rotation.z = Math.sin(t * 2.2 + i) * .04 * (1 + p.v * 5); });
  M.holds.forEach((p, i) => { p.v = Math.max(0, p.v - dt * 3); p.m.emissiveIntensity = lerp(p.m.emissiveIntensity, started && i < G.hold ? 2.2 + p.v * 5 : 0, 1 - Math.exp(-dt * 14)); p.o.scale.setScalar(1 + p.v * .5); });
  const k = 1 - Math.exp(-dt * 6), set = (o, p, v) => o[p] = lerp(o[p], v, k), Up = post.fin.uniforms, gold = jp && G.win?.kind === 'gold' && ph !== 'slam'; set(key, 'intensity', hush ? .12 : re ? 2.5 - a * .62 : jp ? 2.8 : 2.6); set(hemi, 'intensity', hush ? .08 : re ? .6 - a * .12 : jp ? .8 : .6); set(tubL, 'intensity', hush ? 0 : jp ? 360 : hot ? 240 : 120); tubL.color.setHSL(jp ? H + .03 * Math.sin(t * 5) : .08, jp ? .85 : 1, .56);
  S.gl = lerp(S.gl || 0, hush ? .05 : re ? .36 + a * .06 : jp ? .32 : .2, k); M.drums.forEach((d, i) => d.material.emissiveIntensity = S.gl + (jp ? .5 * Math.max(0, Math.sin(t * 9 - i)) : 0)); M.reelGlow.material.color.setRGB(1.6, .5, .12).multiplyScalar(re || jp ? 1.6 : .4); M.boardMat.emissiveIntensity = lerp(M.boardMat.emissiveIntensity, hush ? .04 : re ? .3 - a * .07 : jp ? .5 : .34, k); M.wall.material.emissiveIntensity = lerp(M.wall.material.emissiveIntensity, (hush ? .02 : re ? .2 - a * .05 : jp ? .4 : .24) * themes.cur.glow, k); M.room.forEach((m, i) => m.emissiveIntensity = lerp(m.emissiveIntensity, hush ? .05 : jp ? 1.7 + Math.sin(t * 7 + i * 2) * .5 : 1.1, k));
  S.party = lerp(S.party, jp ? 1 : hot ? .28 : 0, 1 - Math.exp(-dt * 3)); U.uTime.value = t; U.uParty.value = S.party; U.uGlow.value.setHSL(jp ? H + .05 * Math.sin(t * 1.4) : .07, 1, .5).multiplyScalar(.6); themes.u.uT.value = t;
  const e = (m, base, amp) => { m.userData.v = Math.max(0, (m.userData.v || 0) - dt * 2.4); m.emissiveIntensity = base + m.userData.v * amp; }; e(M.startMat, .35 + (hot ? .5 : 0) + .15 * Math.sin(t * 3), 5); M.sideMats.forEach(m => e(m, .12, 4)); M.gateGlow.color.setRGB(1.5, .55, .1).multiplyScalar(board.gate ? (1.1 + .5 * Math.sin(t * 14)) * (1 + G.glv * .25) : 0); M.sluice.color.setRGB(1.6, .8, .2).multiplyScalar(ph === 'charge' ? .1 + pr * .9 : jp ? .62 : .1);
  M.bellMat.emissive.setRGB(1, .5, .1); M.bellMat.emissiveIntensity = ph === 'bell' ? .5 + .4 * Math.sin(t * 12) : 0; const gl = M.capy.glow; gl.visible = om > 0; if (om) gl.scale.setScalar(10 + 3 * Math.sin(t * 16));
  S.flash = Math.max(0, S.flash - dt * 2.6); S.pulse = Math.max(0, S.pulse - dt * 2.4); S.shake = Math.max(0, S.shake - dt * 1.7); Up.flash.value = S.flash * S.flash * 2; Up.pulse.value = cfg.calm ? 0 : S.pulse; Up.dark.value = lerp(Up.dark.value, hush ? .86 : ph === 'bell' ? .42 : re && a === 3 ? .3 : S.cam === 'k_night' ? .22 : ph === 'charge' ? .34 - pr * .2 : 0, 1 - Math.exp(-dt * 14)); Up.bloom.value = jp ? .58 : .5; const tt = gold ? [1.12, .99, .8] : re ? [.9 - a * .03, .97, 1.07] : hot || jp ? [1.03, 1, .97] : [1.02, 1, .97]; ['r', 'g', 'b'].forEach((c, i) => set(Up.tint.value, c, tt[i]));
}
const jpOn = ph => ['slam', 'flood', 'fever', 'tally'].includes(ph);
function parts(dt, t) {
  const ph = G.phase; M.drums.forEach((d, k) => { d.userData.kick = Math.max(0, (d.userData.kick || 0) - dt * 6); d.rotation.x = (G.reel[k] + .5) / 6 * Math.PI * 2; d.scale.setScalar(1 + d.userData.kick * .035); });
  board.mills.forEach((m, i) => M.mills[i].rotation.z = m.a); const g = M.gate; g.userData.o = lerp(g.userData.o || 0, board.gate ? 1 : 0, 1 - Math.exp(-dt * 11)); g.userData.kick = Math.max(0, (g.userData.kick || 0) - dt * 7); g.rotation.x = g.userData.o * 1.75 + g.userData.kick * .14;
  const D = S.dr ||= { a: 0, v: 0 }, want = S.open * 2.05 + (ph === 'charge' ? (.03 + .07 * Math.random()) * G.press01 : 0); D.v += ((want - D.a) * 90 - D.v * 9) * dt; D.a = Math.max(0, D.a + D.v * dt); M.doors.forEach(d => { d.g.rotation.y = d.s * D.a; d.m.emissiveIntensity = ph === 'hush' ? .03 : .16 + S.party * .15; });
  if (ph === 'charge' && Math.random() < dt * 60 * G.press01) sparks.add(rnd(-1, 1), rnd(77, 85), 9, rnd(-30, 30), rnd(-30, 30), rnd(20, 60), .5, .25, 5, 3, 1, 160);
  const B = M.bell, u = B.userData; u.hit = Math.max(0, (u.hit || 0) - dt * 3); const bk = ph === 'bell' ? 1 : 0; u.s = lerp(u.s || 1, 1 + bk * (.55 + .07 * Math.sin(t * 12)), 1 - Math.exp(-dt * 9)); B.scale.setScalar(u.s); B.rotation.z = Math.sin(t * 34) * u.hit * .13; M.knob.position.y = 3.7 - (u.hit > .6 ? .7 : 0);
  { const t = $('toasts').classList, on = !$('sum').hidden || !!S.big.w; t.toggle('away', on); t.toggle('up', on && !$('slip').hidden); } const c = M.capy, b = flood.body, away = !!story.cast.豚; if (away !== !!S.away) { S.away = away; c.group.visible = !away; }   // 立繪出來時桶裡的 3D 先藏起來
  c.group.position.y = b.y; const surf = clamp((b.y - TUB.rim) / 10); c.group.position.z = 7.4 + surf * 9; c.group.rotation.set(surf * (.1 * Math.sin(t * 2.1) - b.vy * .004), .2 + surf * .3 * Math.sin(t * .7), surf * .16 * Math.sin(t * 1.7)); if (G.phase === 'flood' && Math.random() < dt * 5) c.hop(rnd(10, 22)); c.update(dt, t, b.vy); if (ph === 'slam' || ph === 'charge' || ph === 'flood') c.head.rotation.x -= .32; if (story.talking === '豚') c.head.rotation.x += Math.sin(t * 17) * .055; shows.captain(dt, t, story.talking === '鴨', story.on, jpOn(ph)); if (story.cast.鴨) shows.cap.visible = false;
  const st = lerp(S.st || .5, themes.cur.air === 2 ? 0 : G.mode === 'hot' || S.party > .5 ? 1 : .45, .02); S.st = st; for (const o of M.steam) { o.p = (o.p + dt * .05 * o.k) % 1; const p = o.p, s = 18 + p * 34; o.s.position.set(o.x * (1 + p * .5) + Math.sin(t * .3 + o.x) * 4, (o.near ? 20 : 26) + p * 50, o.near ? 20 : -14); o.s.scale.set(s, s * .8, 1); o.s.material.opacity = Math.sin(p * Math.PI) * st * (o.near ? .05 : .14); o.s.quaternion.copy(cam.quaternion); }
  shows.step(dt, t); curtain(dt); let n = board.n; for (let i = 0; i < n; i++) { bBalls.pos[i * 3] = board.x[i]; bBalls.pos[i * 3 + 1] = BY + board.y[i]; bBalls.pos[i * 3 + 2] = -1.75; bBalls.vel[i * 3] = board.vx[i]; bBalls.vel[i * 3 + 1] = board.vy[i]; bBalls.dat[i * 2 + 1] = board.hue[i]; } bBalls.commit(n); bShade.sync();
  n = flood.n; const P = fBalls.pos, V = fBalls.vel, Q = fBalls.dat, h = flood.acc; for (let i = 0; i < n; i++) { const j = i * 3, z = flood.sleep[i] === 255 ? 0 : 1; P[j] = flood.x[i] + flood.vx[i] * h * z; P[j + 1] = flood.y[i] + flood.vy[i] * h * z; P[j + 2] = flood.z[i] + flood.vz[i] * h * z; const fast = z && flood.y[i] > TUB.rim ? 1 : 0; V[j] = flood.vx[i] * fast; V[j + 1] = flood.vy[i] * fast; V[j + 2] = flood.vz[i] * fast; Q[i * 2] = flood.bury[i]; Q[i * 2 + 1] = flood.tint[i]; } fBalls.commit(n);
  const f = clamp((flood.hitV + S.curN * (ph === 'flood' ? 4 : 0) + (sea.wave ? 6000 : 0)) / 9000); S.flow = lerp(S.flow, f, 1 - Math.exp(-dt * (f > S.flow ? 18 : 6))); audio.flow(S.flow, clamp((Math.max(flood.lv ?? TUB.floor, sea.level) - TUB.floor) / 13)); if (G.phase === 'flood' && S.flow > .25) S.shake = Math.max(S.shake, .22 + S.flow * .25);
  if (S.flow > .3 && G.phase === 'flood') { const y = Math.max(flood.lv, sea.level); for (let i = 0; i < 3; i++) sparks.add(rnd(-23, 23), y + rnd(0, 3), rnd(6, 14), rnd(-22, 22), rnd(20, 62), rnd(0, 24), rnd(.3, .7), rnd(.14, .3), 5, 3, 1, 160); }
  sparks.update(dt);
}

// ---------- 主迴圈
function plate(t, stay) { clearTimeout(S.plT); if (stay) S.plate = t; vis('sumP', true); put('sumT', t); const p = $('sumT'); p.classList.remove('hit'); void p.offsetWidth; p.classList.add('hit'); S.plT = setTimeout(() => put('sumT', S.plate), 1300); }   // 倒珠時的喊話打在計數器下面的牌子上，不擋畫面中間
const sumSet = n => seg($('sumN').parentNode, n >= 1e8 ? short(n) : fmt(n), 5);
function frame(dt) {
  if (window.__manual) { tear?.tick(dt); ui?.prTear.tick(dt); }
  S.t += dt; if (S.todo?.length) { const d = S.todo.filter(q => q[0] <= S.t); if (d.length) { S.todo = S.todo.filter(q => q[0] > S.t); d.forEach(q => q[1]()); } }
  if (S.freeze > 0) { S.freeze -= dt; dt *= .05; } const slow = G.phase === 'dark' ? .35 : 1, sd = dt * slow, run = started && !S.paused && !story.blocking; story.update(dt); document.body.classList.toggle('talking', story.blocking); document.body.classList.toggle('telling', story.on);
  if (run) { const holding = S.hold || S.key || S.auto; for (let k = G.shots(sd, holding); k > 0; k--) { if (board.launch(cfg.power)) { board.hue[board.n - 1] = Math.random() * .99; audio.play('shot', { vol: G.phase === 'fever' ? .32 : .4, rate: rnd(.94, 1.06) }); S.fired++; } else G.foul(); } } else if (!started && !story.on && (S.attract += dt) > .42) { S.attract = 0; if (board.launch(rnd(.5, .8))) board.hue[board.n - 1] = Math.random() * .99; }
  if (run || !started) { board.step(sd); boardEvents(); } if (run) { if (story.act !== 'fire') G.update(dt); flushEvents(); storyTick(dt); if (S.demoNext && G.startDemo(S.demoNext)) S.demoNext = null; if (meta.done && !G.inJackpot && !G.demo && ['idle', 'spin'].includes(G.phase) && !S.box && !ui.pr && !story.on) { const p = meta.claim(); if (p.t === 'bucket') { G.buckets += p.id; M.setBuckets(G.buckets); } audio.play('card'); ui.prize(p); if (p.t === 'theme') tell(p.id); } } G.events.length = 0; pour(sd);
  if (['flood', 'fever', 'last'].includes(G.phase)) { const w = G.won || 0; S.sumShown = Math.min(w, S.sumShown + Math.max(1, (w - S.sumShown) * dt * 9)); const s = fmt(S.sumShown), el = $('sumN'); if (el.textContent !== s) { sumSet(S.sumShown); if ((S.tk = (S.tk | 0) + 1) % 8 === 0) { const q = $('sum'); q.className = ''; void q.offsetWidth; q.className = 'tick'; } } }
  camera(dt); wordStep(dt); lights(dt, S.t); wordLight(); parts(dt, S.t); hud(dt); if (S.dirty && (S.fr & 15) === 0) { S.dirty = 0; ui.stamps(); ui.badge(); }
  if (((S.fr = (S.fr | 0) + 1) % (view.q >= 2 ? 2 : 5)) === 0) R3.shadowMap.needsUpdate = true; coverTick(); if (!S.cov || S.t < 4 || S.fr % 20 === 0) post.render(scene, cam);
  if (started && S.t - S.last > 6) save();
}
// 開始選單後面是主視覺：蓋住 3D 時一秒只畫三張。撕票後往門口推進去；看故事、換裝要看機台，就讓開
function coverTick() {
  const on = !started && !story.on && ($('sheet').hidden || $('p-wear').hidden); if (on !== S.cov) { const c = $('cover').classList; S.cov = on; c.toggle('go', !on && started); c.toggle('off', !on && !started); clearTimeout(S.covT); $('cover').hidden = false; if (!on) S.covT = setTimeout(() => { $('cover').hidden = true; }, 980); }
}
let prev = 0; function loop(now) {
  requestAnimationFrame(loop); if (document.hidden || window.__manual) { prev = now; return; } const raw = (now - prev) / 1000; prev = now; if (raw <= 0) return; frame(Math.min(raw, .07));
  if (S.cov && S.t >= 4) view.acc = view.n = 0; else if (cfg.qual === 'auto' && raw < .5) { view.acc += raw; view.n++; if (view.acc > 1.2) { const ms = view.acc / view.n * 1000; view.acc = view.n = 0; if (ms > 25 && view.q > 0) { setQ(view.q - (ms > 45 ? 2 : 1)); view.cool++; } else if (ms < 13 && view.q < 3 && !view.cool && devicePixelRatio > 1.6) setQ(view.q + 1); } }
}
const pack = () => ({ v: 1, game: G.save(), meta: meta.save() });
function save() { S.last = S.t; if (G) keep({ ...pack(), cfg, torn: store.torn }); }
window.claude?.hot?.snapshot?.(() => G ? pack() : {});
addEventListener('pagehide', save); document.addEventListener('visibilitychange', () => { if (document.hidden) { release(); save(); audio.pause?.(true); } else audio.pause?.(false); });

// ---------- 操作
const fb = $('bFire'); let drag = null; function release() { S.hold = S.key = false; drag = null; fb.classList.remove('on'); }
canvas.addEventListener('pointerdown', e => { if (!started || S.paused || story.blocking) return; e.preventDefault(); audio.resume(); try { canvas.setPointerCapture(e.pointerId); } catch { } if (G.press()) return; S.hold = true; drag = { x: e.clientX, p: cfg.power, id: e.pointerId }; fb.classList.add('on'); });
canvas.addEventListener('pointermove', e => { if (drag && drag.id === e.pointerId) { const d = e.clientX - drag.x; if (Math.abs(d) > 8) setPower(drag.p + (d - Math.sign(d) * 8) / Math.min(700, view.w) * 1.1); } });
const up = () => { S.hold = false; drag = null; fb.classList.remove('on'); }; for (const k of ['pointerup', 'pointercancel', 'lostpointercapture']) { canvas.addEventListener(k, up); fb.addEventListener(k, up); } for (const e of [canvas, fb]) e.addEventListener('contextmenu', e => e.preventDefault());
const tapV = e => e.style.setProperty('--v', e.value); let pwN = -1; function setPower(v) { cfg.power = clamp(v); $('power').value = cfg.power * 100; tapV($('power')); const n = Math.round(cfg.power * 20); if (pwN >= 0 && n !== pwN) audio.play('tock', { vol: .5, rate: 1.5 + cfg.power * .5 }); pwN = n; } $('power').addEventListener('input', e => setPower(e.target.value / 100));
fb.addEventListener('pointerdown', e => { e.preventDefault(); audio.resume(); if (S.paused || G.press()) return; S.hold = true; fb.classList.add('on'); try { fb.setPointerCapture(e.pointerId); } catch { } });
$('bAuto').onclick = () => { S.auto = !S.auto; $('bAuto').setAttribute('aria-pressed', S.auto); audio.resume(); audio.play('wood', { rate: S.auto ? 1.1 : .92 }); };
addEventListener('keydown', e => { if (e.key === 'Escape') { if (!$('prize').hidden) ui.prizeDone(false); else ui?.close(); return; } if (story?.blocking && !S.paused) { if (['Space', 'Enter', 'ArrowRight', 'ArrowDown'].includes(e.code) && !e.target.closest?.('#talk button')) { e.preventDefault(); if (!e.repeat) story.tap(); } return; } if (!started && !S.paused) { if (/^Arrow/.test(e.code)) { const b = [...document.querySelectorAll('#title button')].filter(b => b.offsetParent && !b.disabled), i = b.indexOf(document.activeElement); e.preventDefault(); b[(i + (/Right|Down/.test(e.code) ? 1 : -1) + b.length) % b.length]?.focus(); } return; } if (!started || S.paused) return; if (e.code === 'Space' || e.code === 'Enter') { if (e.target.closest?.('button') && e.code === 'Enter') return; e.preventDefault(); if (e.repeat || G.press()) return; S.key = true; fb.classList.add('on'); } else if (/^Arrow/.test(e.code) && e.target.id !== 'power') setPower(cfg.power + (/Left|Down/.test(e.code) ? -.02 : .02)); });
addEventListener('keyup', e => { if (e.code === 'Space' || e.code === 'Enter') { S.key = false; if (!S.hold) fb.classList.remove('on'); } }); addEventListener('blur', release);
const openUI = t => { if (!ready || !$('prize').hidden || story.on) return; audio.resume(); audio.play('ui'); ui.show(t); }; $('stamps').onclick = () => openUI('card'); for (const b of document.querySelectorAll('#items [data-t],#rack [data-t]')) b.onclick = () => openUI(b.dataset.t);
const vols = () => audio.vol(cfg.music, cfg.sfx, cfg.sound); $('vMusic').value = cfg.music * 100; $('vSfx').value = cfg.sfx * 100; for (const i of ['vMusic', 'vSfx']) { tapV($(i)); $(i).addEventListener('input', e => tapV(e.target)); } $('vMusic').oninput = e => { cfg.music = e.target.value / 100; vols(); }; $('vSfx').oninput = e => { cfg.sfx = e.target.value / 100; vols(); audio.play('side'); };
// 聲音關著的時候，左邊掛一塊木牌，點一下就開
const sndOff = () => { $('bSound').setAttribute('aria-pressed', cfg.sound); $('snd').hidden = cfg.sound; }; sndOff(); $('bSound').onclick = () => { cfg.sound = !cfg.sound; sndOff(); audio.resume(); vols(); audio.play('wood'); save(); }; $('snd').onclick = () => $('bSound').click();
$('qual').value = cfg.qual; const applyQ = () => setQ({ high: 3, mid: 1, low: 0 }[cfg.qual] ?? 2); $('qual').onchange = e => { cfg.qual = e.target.value; view.cool = 0; applyQ(); }; $('calm').checked = cfg.calm; $('calm').onchange = e => { cfg.calm = e.target.checked; document.body.classList.toggle('calm', cfg.calm); audio.play('wood'); }; document.body.classList.toggle('calm', cfg.calm); setPower(cfg.power);
// 存檔碼：把進度變成一串字，貼到別台裝置
function restart(s) { if (story.on) { story.replay = true; story.end(); } S.tell = []; G = new Game(Math.random, s?.game); meta = new Meta(s?.meta); board.gate = 0; S.want = 0; S.queue = [0, 0]; S.box = null; S.open = 0; S.cam = 'base'; S.todo = []; S.big.clear(); S.mini.clear(); uncry(); shows.end(); audio.hold('charge', false); $('sum').hidden = true; $('top').style.opacity = 1; M.setBuckets(G.buckets); wear(); ui.stamps(); ui.draw(); if (started) audio.music('calm'); save(); if (!started) menu(); }
$('bCopy').onclick = async () => { const s = 'MZT1.' + btoa(JSON.stringify(pack())); $('code').value = s; $('code').select(); try { await navigator.clipboard.writeText(s); $('codeMsg').textContent = '複製好了。'; } catch { $('codeMsg').textContent = '存檔碼在上面，請自己選取複製。'; } };
$('bLoad').onclick = () => { try { const t = $('code').value.trim(); if (!t.startsWith('MZT1.')) throw 0; const s = JSON.parse(atob(t.slice(5))); if (!Number.isFinite(s.game?.balls) || !Number.isFinite(s.game?.buckets) || s.game.balls < 0 || s.game.buckets < 0) throw 0; restart(s); $('codeMsg').textContent = `讀好了：${short(G.buckets)} 桶，第 ${meta.card + 1} 張集點卡。`; } catch { $('codeMsg').textContent = '這串存檔碼讀不出來，請確認有完整貼上。'; } };
let sure = 0; $('reset').onclick = () => { if (!sure) { sure = 1; $('reset').textContent = '再按一次就清掉'; setTimeout(() => { sure = 0; $('reset').textContent = '從頭開始'; }, 3000); return; } sure = 0; $('reset').textContent = '從頭開始'; restart(); $('codeMsg').textContent = '紀錄清掉了，從 1,000 顆重新開始。'; };
function begin() { if (started) return; started = true; S.starts = (S.starts || 0) + 1; S.boxOf = ''; $('hint').classList.remove('on'); $('title').classList.add('bye'); setTimeout(() => { if (started) $('title').hidden = true; }, 520); $('top').hidden = $('bar').hidden = false; S.cam = 'base'; S.coin = G.balls; vols(); audio.resume(); audio.music('calm'); audio.play('open'); ui.stamps(); }

// ---------- 開始選單
function menu() { const has = G.totalSpins > 0 || G.jackpots > 0; S.lab = has ? '繼續營業' : '開始營業'; S.sub = has ? `第 ${meta.card + 1} 張集點卡　${short(G.buckets)} 桶` : ''; $('go').setAttribute('aria-label', S.lab + (S.sub ? '，' + S.sub : '')); tear?.reset(); $('mNew').hidden = !has; $('mNew').classList.remove('sure'); $('mNew').firstChild.textContent = '重來'; const n = o => Object.values(o).reduce((a, l) => a + l.length, 0); put('mStory', `${Object.keys(SCRIPT).filter(k => meta.seen[k]).length}/${Object.keys(SCRIPT).length}`); put('mBook', `${Object.values(G.kinds).filter(Boolean).length}/8`); put('mWear', `${n(meta.own)}/15`); }
// 票根：紅底印在紙上，畫在畫布上，撕的時候直接拿來當紙
function stub(g, w, h, t, sub) {
  g.fillStyle = '#efe4ca'; g.fillRect(0, 0, w, h); if (paperImg) { g.save(); g.scale(.8, .8); g.fillStyle = g.createPattern(paperImg, 'repeat'); g.fillRect(0, 0, w / .8, h / .8); g.restore(); } g.globalCompositeOperation = 'multiply'; g.fillStyle = '#c62f1d'; g.fillRect(0, 6, w, h - 6); g.globalCompositeOperation = 'source-over'; const u = h / 86; g.strokeStyle = '#fff1d6'; g.lineWidth = 2 * u; g.strokeRect(9 * u, 14 * u, w - 18 * u, h - 23 * u);
  g.fillStyle = '#fff3dc'; g.textAlign = 'center'; g.textBaseline = 'middle'; const c = [...t], fs = (sub ? 36 : 42) * u, gap = fs * 1.16; g.font = `${fs}px Sung`; c.forEach((q, i) => g.fillText(q, w / 2 + (i - (c.length - 1) / 2) * gap, h * (sub ? .455 : .555))); if (sub) { g.font = `${15.5 * u}px Sung`; g.fillText(sub, w / 2, h * .775); }
}
// 燒好水就把票印出來。手機要先碰一下才有聲音，所以第一次請玩家自己按「取票」
function printTicket() {
  $('load').hidden = true; const out = () => { audio.resume(); vols(); audio.play('print'); $('mouth').classList.add('out'); setTimeout(() => { $('mouth').hidden = true; $('items').hidden = false; $('hint').classList.toggle('on', !store.torn); }, calm(900, 60)); };
  if (navigator.userActivation?.hasBeenActive || matchMedia('(hover:hover) and (pointer:fine)').matches || window.__manual) out(); else { const b = $('bGet'); b.hidden = false; b.onclick = () => { b.onclick = null; out(); if (!started) audio.music('calm'); }; }
}
function startGame() { if (!ready || started || story.on) return; begin(); store.torn = 1; if (!meta.seen.intro) { document.body.classList.add('pre'); setTimeout(() => { document.body.classList.remove('pre'); if (started) story.play('intro'); }, calm(620, 200)); } }
function toTitle() { ui.close(); restart(pack()); started = false; S.auto = false; $('bAuto').setAttribute('aria-pressed', false); $('top').hidden = $('bar').hidden = true; $('title').hidden = false; $('title').classList.remove('bye'); $('items').hidden = false; S.cam = 'title'; menu(); }
let sure2 = 0; $('mNew').onclick = () => { if (tear.state !== 'idle') return; audio.play('ui'); if (!sure2) { sure2 = 1; $('mNew').classList.add('sure'); $('mNew').firstChild.textContent = '確定'; $('mNew').lastChild.textContent = '再按一次'; setTimeout(() => { sure2 = 0; $('mNew').classList.remove('sure'); $('mNew').firstChild.textContent = '重來'; $('mNew').lastChild.textContent = '清掉進度'; }, 3000); return; } sure2 = 0; restart(); tear.auto(); };
let sure3 = 0; $('bHome').onclick = () => { if (!sure3 && (G.inJackpot || G.mode === 'hot')) { sure3 = 1; $('bHome').textContent = '這輪連莊會結束，再按一次回選單'; setTimeout(() => { sure3 = 0; $('bHome').textContent = '回開始選單'; }, 3000); return; } sure3 = 0; $('bHome').textContent = '回開始選單'; toTitle(); };
addEventListener('pointerdown', () => { audio.resume(); vols(); if (!started && !audio.state) audio.music('calm'); }, { once: true });

// ---------- 劇情
const tell = id => { if (!meta.seen[id] && !(S.tell ||= []).includes(id)) S.tell.push(id); };
function storyEnter(id, replay) { release(); $('title').hidden = true; shows.forceMoon = id === 'moon'; if (['snow', 'deep', 'star'].includes(id)) themes.set(id); if (id === 'intro' && !replay) { G.next = { win: true, tut: 1, kind: 'duck', up: null, sym: 2, act: 2, stops: [2, 2, 2], fast: 1, lamps: 3, flock: true }; G.hold = 0; } }
function storyAct(a) { S.f0 = S.fired; S.actT = 0; if (G.phase === 'idle' || G.phase === 'spin') S.cam = 'base'; }
function storyTick(dt) {
  S.actT = (S.actT || 0) + dt; if (story.act === 'fire' && S.fired - S.f0 >= 6) story.did('fire'); else if (story.act === 'start' && S.actT > 14 && G.phase === 'idle' && !G.hold) { G.hold = 1; ON.hold({ n: 1 }); }   // 一直沒進，老機器自己幫忙轉一次
  if (S.tell?.length && !story.on && !ui.pr && !S.box && !G.demo && !S.demoNext && G.phase === 'idle' && G.mode === 'normal' && !G.hold) story.play(S.tell.shift());
}
function storyLeave(id, replay) { shows.forceMoon = false; if (['snow', 'deep', 'star'].includes(id)) themes.set(meta.use.theme); if (G.next?.tut) G.next = null; meta.seen[id] = 1; if (started) { if (!G.inJackpot) S.cam = 'base'; } else { S.cam = 'title'; $('title').hidden = false; menu(); } save(); }
function replay(id) { ui.close(); if (story.on || (started && G.phase !== 'idle' && G.phase !== 'spin')) return; story.play(id, { replay: true }); }
vols();
boot();
