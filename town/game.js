{
  let soonT = -1, jobs = null, first3 = 0; const T = window.Town, A = window.Art, S = window.Sfx, LVS = window.Levels, MARKS = A.MARKS; let lv = 0, LV = LVS[0], P = LV.parts;
  const cv = document.getElementById('game'), g = cv.getContext('2d'), say = document.getElementById('say');
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
  const V = window.TownView({ A, mk }), calm = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t;
  const line = t => t, out3 = t => 1 - Math.pow(1 - t, 3), inOut = t => t * t * (3 - 2 * t), springy = t => t <= 0 ? 0 : t >= 1 ? 1 : 1 + Math.pow(2, -8 * t) * Math.sin((t * 8 - .75) * 2.094) * 1.05;
  const STAGE = ['荒地', '村莊', '城市'], KIND = A.KNAME, DN = A.DNAME, BIGN = A.BIGNAME;
  const LIFE = [[0, .2], [.27, .62], [.7, .95]], HOUR = [[0, .28], [.36, .76], [.85, 1]];
  const SLANT = !!window.TOWN_SLANT, DIA = SLANT ? 1 : 0;
  const KEY = 'little-town-sweep-v1'; let store = { best: 0, stars: 0, mute: 0, run: null, learn: {}, lv: 0, done: {}, marks: {}, pets: {}, keep: {}, dia: DIA, sz: DIA, thin: DIA, alt: {}, seen: {}, hb: {}, gift: {}, fresh: {}, folk: {} };
  const hbOf = q => { if (q.hb && Object.keys(q.hb).length) return { ...q.hb }; const o = {}; for (const d of Object.values(q.done || {})) { o['11'] = o['21'] = 1; for (const [b, z] of d.big || []) if (typeof b === 'number' && z > 1) { o[b + '1'] = 1; o[`${b}${z}`] = (o[`${b}${z}`] || 0) + 1; } } return o; };
  const obj = q => q && typeof q === 'object' ? { ...q } : {}, blank = JSON.stringify(store), take = q => { store = { best: +q.best || 0, stars: q.stars | 0, mute: q.mute ? 1 : 0, run: q.run || null, learn: q.learn && typeof q.learn === 'object' ? { ...q.learn } : {}, lv: clamp(q.lv | 0, 0, LVS.length - 1), done: q.done && typeof q.done === 'object' ? q.done : q.best ? { 0: { stars: q.stars | 0, best: +q.best || 0 } } : {}, marks: { ...(q.marks || {}) }, pets: { ...(q.pets || {}) }, keep: q.keep && typeof q.keep === 'object' ? { ...q.keep } : {}, dia: SLANT && q.dia !== 0 ? 1 : 0, sz: SLANT ? 1 : 0, thin: SLANT && q.thin !== 0 ? 1 : 0, alt: q.alt && typeof q.alt === 'object' ? q.alt : {}, seen: obj(q.seen), hb: hbOf(q), gift: obj(q.gift), fresh: obj(q.fresh), folk: obj(q.folk) }; };
  try { const q = JSON.parse(localStorage.getItem(KEY) || 'null'); if (q && typeof q === 'object') take(q); } catch (e) { }
  const write = () => { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) { } };
  const setLevel = i => { const was = lv; lv = clamp(i | 0, 0, LVS.length - 1); if (lv !== was) { jobs = null; first3 = 0; soonT = -1; V.forget(LVS[lv].kinds.flat()); } LV = LVS[lv]; P = LV.parts; q0 = quest(); store.lv = lv; };
  const quest = () => ({ ...LV.q(store.sz), dia: store.dia });
  const offs = k => { const D3 = (q0.sz ? T.STAGES3 : T.STAGES).map(g => g.n), o = [0, 0]; for (let j = k + 1; j < 3; j++) { const p = T.place(q0, j, D3[j], D3[j - 1])(0); o[0] += p % D3[j]; o[1] += p / D3[j] | 0; } return o; };
  const pack = () => ({ v: 1, lv, built: s.built, mopen: s.mopen, soft, seed: q0.seed, k: s.stage, c: s.c, t: s.t, long: s.long, money: s.money, over: s.over, got });
  function unpack(r) {
    try {
      if (!r || r.v !== 1 || !(r.k >= 0 && r.k < 3)) return null; setLevel(r.lv | 0); const z = T.create(q0, r.k, null); if (!Array.isArray(r.c) || r.c.length !== z.c.length || r.t < 0 || r.t > z.strokes) return null;
      z.c = r.c.map(c => { const o = {}; if (c.b >= 0 && c.b < 5) { o.b = c.b; o.v = Math.max(1, +c.v || 1); if (c.z === 2 || c.z === 3) { o.z = c.z; o.of = c.of | 0; if (c.up > 0) o.up = c.up | 0; if (c.m && MARKS[c.m]) o.m = c.m; } } else if (c.d >= 0 && c.d < 5) o.d = c.d; return o; });
      z.t = r.t | 0; z.long = r.long | 0; z.money = +r.money || 0; z.over = !!r.over; z.joined = []; z.built = Array.isArray(r.built) ? r.built.filter(m => MARKS[m]) : []; z.mopen = r.mopen || z.built.length || T.gateOk(z) ? 1 : 0; return { s: z, got: [0, 1, 2].map(i => r.got && r.got[i] ? 1 : 0), soft: r.soft ? 1 : 0 };
    } catch (e) { return null; }
  }
  const FULL = !!(window.TOWN_FULL && window.Story), C = window.Cast, OLD = KEY + '-old', starsAll = () => Object.values(store.done).reduce((a, q) => a + (q.stars | 0), 0);
  const giftsReady = () => C.GIFT.filter(q => q.n <= starsAll() && !store.gift[q.id]).length;
  const tale = FULL ? window.Story(V, { mk, calm, get store() { return store; }, now: () => now, dpr: () => D, write: () => write(), snd: (k, ...a) => { S[k](...a); }, sound: () => S.on, stars: starsAll, starMax: LVS.length * 3, gifts: giftsReady, hasOld: () => { try { return !!localStorage.getItem(OLD); } catch (e) { return false; } }, running: () => s.over && s.final ? (lv + 1 < LVS.length && !store.done[lv + 1] ? `下一條街：${LVS[lv + 1].name}` : '回到小鎮') : s.over && !s.final || !s.over && (s.t || s.stage) ? `繼續：${LV.name}` : '' }) : null;
  const talking = () => !!tale && tale.on;
  function say1(id, cb) { if (!FULL || store.seen[id] || !C.T[id] || window.NOTALK) { cb && cb(); return; } tale.open(C.T[id].filter(l => !l[3] || store.pets[l[3]]), () => { store.seen[id] = 1; if (id[0] === 'w') { const p = C.KEY[C.T[id][0][0]]; if (p != null && !store.seen['p' + p]) { store.seen['p' + p] = 1; isNew('p' + p); } } write(); lastTouch = now; cb && cb(); }); }
  const showBanner = (ms = 1900) => { view.banner = .001; tw(view, 'banner', 1, ms, line, 100); };
  function intro() { if (!FULL || s.t || s.over) return showBanner(); view.banner = 0; say1('pro', () => say1(`w${lv}${s.stage}`, () => showBanner())); }
  function thanks(cb0) { const cb = () => greet(k === 2 && lv === LVS.length - 1 ? () => say1('fin', cb0) : cb0); const k = s.stage, ok = got[k], built = s.marks.some(m => s.built.includes(m[0])); say1((ok ? k === 1 && s.marks.length && !built ? 'm' : 't' : 'n') + lv + k, cb); }
  const resHere = () => [...new Set([...P.map(p => p.id), 0, 1, 3, 4])].filter(n => store.seen['p' + n] && C.FID[C.WHO[n].key]).map(n => C.FID[C.WHO[n].key]).slice(0, 4);
  const isNew = (k, on = 1) => { if (FULL && on) store.fresh[k] = 1; };
  function tally(r, p) {
    if (!FULL) return; const add = k => { if (!store.hb[k]) isNew('h' + k); store.hb[k] = (store.hb[k] || 0) + 1; }; if (r.kind != null) add(`${r.kind}1`); for (const j of r.joined) if (!j.m) add(`${j.k}${j.z}`);
    for (const q of C.MOVE) if (!store.pets[q.pet] && (store.hb[q.h] || 0) >= q.n) { store.pets[q.pet] = 1; isNew('a' + q.pet); movers.push(q); } write();
  }
  const moveIn = n => { if (!FULL || store.folk[n]) return; store.folk[n] = 1; isNew('p' + n); movers.push({ folk: n }); }; const movers = [];
  function greet(cb) { const q = movers.shift(); if (!q) return cb(); say1(q.folk != null ? 'b' + q.folk : 'a' + q.pet, () => greet(cb)); }
  function wipe() { try { localStorage.setItem(OLD, JSON.stringify(store)); } catch (e) { } const m = store.mute; take(JSON.parse(blank)); store.mute = m; reopen(); }
  function unwipe() { try { const q = JSON.parse(localStorage.getItem(OLD) || 'null'); if (q) { take(q); localStorage.removeItem(OLD); } } catch (e) { } reopen(); }
  function reopen() { const r = store.run && unpack(store.run); if (r) { got = r.got; soft = r.soft; begin(r.s); } else { setLevel(store.lv); got = [0, 0, 0]; soft = 0; begin(T.create(q0, 0, null)); } mode = 'title'; card = null; tale.menu = ''; tale.rehome(); write(); }
  let heard = 0; const listen = () => { S.start(); if (!heard && window.TOWN_REAL) { heard = 1; S.wait(6); } }; let W = 0, H = 0, D = 1, now = 0, q0 = quest(), s = T.create(q0, 0, null), got = [0, 0, 0], soft = 0, softT = 0;
  let mode = 'title', card = null, dialog = false, lock = false;
  let disp = [], path = [], pv = null, ghost = [], tip = null, wiped = null, pops = {}, bump = {}, ready = [], blockedAt = -1, note = null;
  let finger = { x: 0, y: 0, down: false, id: null }, pressed = null, cancel = false, lastTouch = 0;
  let tweens = [], events = [], bits = [], bursts = [], walkers = [], quiet = false, shells = [], comers = [], phase = '', halt = false;
  const view = { life: 0, hour: 0, money: 0, income: 0, bump: 0, coin: 0, cheer: 0, shake: 0, zoom: 1, fire: 0, party: 0, pull: 0, wash: -1, wipe: 0, foam: 1, sponge: 0, title: 0, pop: 0, banner: 0, join: 0, hud: 1, dim: 0, aud: 0, beam: 0, people: 0, peopleB: 0 }; let from = [0, 1], washAt = 0, sown = false;
  const acts = window.Acts({}); let amb = 0, cheerAt = null, idleAt = 0, lastIdle = -1; const sq = { q: 0, v: 0, l: 0, lv: 0, sp: 0, x: 0, y: 0, joy: 0 };
  const roots = () => disp.map((c, i) => c.b == null && !c.m || (c.z && c.of !== i) ? null : { i, z: c.z || 1, x: V.bigX(i, c.z || 1), y: V.bigY(i, c.z || 1) - (c.z || 1) * 26, b: c.m || c.b }).filter(Boolean);
  function star(i, z, o) { const me = disp[i], b = me && (me.m || me.b); if (quiet) return; if (b != null && !o.mute) snd('lead', b, z, { wait: o.wait, soft: o.soft, jump: !o.soft && z === 1, l: V.lv(me.v || 1) }); if (calm) return; const X = V.bigX(i, z), Y = V.bigY(i, z), r = z * 34 + 46; acts.star(i, z, o); cheerAt = { x: X, y: Y, r: r + 26 };
    for (const q of roots()) { if (q.i === i) continue; const d = Math.hypot(q.x - X, q.y - Y + z * 26), m = r + q.z * 18; if (d < m) acts.nudge(q.i, q.z, z === 1 ? .32 : .5, q.x >= X ? 1 : -1, .06 + d / 900); }
    const w = (o.wait || 0) * 1000, n = z === 1 ? 2 : z === 2 ? 4 : 0, H = z === 1 ? 44 : 96; if (o.soft) return; for (let q = 0; q < n; q++) add({ type: 'heart', x: X + (q - (n - 1) / 2) * 17, y: Y - H, vx: (q - (n - 1) / 2) * 12, vy: -36 - (q % 2) * 12, r: z === 1 ? 4.6 : 6, life: 1150, wait: w + 160 + q * 70 });
    if (b === 3 || b === 'pier' || b === 'spring' || b === 'ferry' || b === 'boat') for (let q = 0; q < 4 + z * 3; q++) add({ type: 'bubble', x: X + (Math.random() - .5) * z * 46, y: Y - z * (8 + Math.random() * 30), vx: (Math.random() - .5) * 26, vy: -26 - Math.random() * 34, r: 2.6 + Math.random() * 4.4, life: 1000 + Math.random() * 700, wait: w + q * 45 });
    if (b === 4 || b === 'library' || b === 'theatre' || b === 'gallery') for (let q = 0; q < 4 + z * 3; q++) add({ type: 'petal', x: X + (Math.random() - .5) * z * 46, y: Y - z * (34 + Math.random() * 30), vx: (Math.random() - .5) * 46, vy: -10 - Math.random() * 16, g: 40, c: 3 + q % 3, life: 1600 + Math.random() * 500, wait: w + q * 40 });
    if (b === 2 || b === 'school' || b === 'night') for (let q = 0; q < 4 + z * 3; q++) add({ type: 'petal', x: X + (Math.random() - .5) * z * 44, y: Y - z * (30 + Math.random() * 30), vx: (Math.random() - .5) * 40, vy: -14 - Math.random() * 18, g: 34, c: q % 3, life: 1500 + Math.random() * 500, wait: w + q * 40 });
    for (let q = 0; q < 1 + z; q++) add({ type: 'tw', x: X + (q % 2 ? 1 : -1) * z * (19 + Math.random() * 9), y: Y - z * (26 + Math.random() * 40), vx: 0, vy: 0, r: 4 + z, life: 520, wait: w + 60 + q * 130 }); }
  const pose = (i, z) => { const o = acts.get(i); return o && o.z === z && (o.s && o.u > 0 && o.u < 3.1 || o.sh > 0 && o.sh < .5 || Math.abs(o.q.x) + Math.abs(o.l.x) + Math.abs(o.a.x) + Math.abs(o.c.x) > .003) ? o : null; };
  function gesture() {
    if (now < idleAt) return; idleAt = now + 4300 + Math.random() * 2600; if (calm || mode !== 'play' || lock || finger.down || dialog || booking || talking() || tale && tale.menu || acts.lead || acts.hush > .2 || lesson || now - lastTouch < 2200) return;
    const l = roots(), big = l.filter(q => q.z > 1), from = (big.length ? big : l).filter(q => q.i !== lastIdle); if (!from.length) return; const q = from[Math.random() * from.length | 0]; lastIdle = q.i; acts.idle(q.i, q.z); snd('idle', q.b, q.z);
  }
  function feel(dt) {
    dt = Math.min(.05, dt / 1000); acts.step(dt, finger.down); if (SLANT) assist(dt); if (!calm) amb += dt * 1000 * .8 * (1 - .94 * acts.hush); gesture();
    const on = finger.down && path.length, vx = on ? (finger.x - sq.x) / Math.max(dt, .008) : 0, vy = on ? (finger.y - sq.y) / Math.max(dt, .008) : 0; sq.x = finger.x; sq.y = finger.y; const v = Math.hypot(vx, vy), k = calm ? .3 : 1; sq.sp += (Math.min(.2, v / 3600) * k - sq.sp) * .25; if (v > 60) sq.joy = now + 260;
    for (let r = dt; r > 1e-6; r -= 1 / 120) { const h = Math.min(r, 1 / 120); sq.v += (-sq.q * 420 - sq.v * 15) * h; sq.q += sq.v * h; sq.lv += ((Math.max(-.32, Math.min(.32, vx / 2600)) * k - sq.l) * 260 - sq.lv * 16) * h; sq.l += sq.lv * h; } sq.q = Math.max(-.45, Math.min(.45, sq.q));
  }
  const tw = (o, k, to, ms, ease = out3, wait = 0, done) => { const q = { o, k, to, ms: calm ? Math.min(ms, 140) : ms, ease, t0: now + wait, from: null, done }; tweens = tweens.filter(z => z.o !== o || z.k !== k); tweens.push(q); return q; };
  const later = (ms, fn) => events.push({ t: now + ms, fn });
  const flat = () => { const w = tweens; tweens = []; w.forEach(q => { q.o[q.k] = q.to; q.done && q.done(); }); };
  function settle() { if (V.showing()) S.still();
    if (events.length || acts.lead) { S.cut(); S.cutfx(); } quiet = true; halt = false; for (let n = 0; n < 8 && !halt && (events.length || tweens.length); n++) { const e = events; events = []; e.sort((a, b) => a.t - b.t).forEach(q => { if (!halt) q.fn(); }); if (halt) return; flat(); }
    quiet = false; shells = []; comers = []; pulls = []; bursts = []; walkers = []; bits = bits.filter(b => b.type !== 'coin'); view.money = s.money; view.income = T.income(s);
  }
  const snd = (k, ...a) => { if (!quiet) S[k](...a); }, buzz = p => { try { if (!quiet && navigator.vibrate) navigator.vibrate(p); } catch (e) { } };
  const lifeAt = () => mix(LIFE[s.stage][0], LIFE[s.stage][1], s.t / s.strokes), hourAt = () => mix(HOUR[s.stage][0], HOUR[s.stage][1], s.t / s.strokes);
  const vid = i => { const o = offs(s.stage), x = i % s.n + o[0], y = (i / s.n | 0) + o[1]; return (x * 5 + y * 3 + x * y) % 3; };
  const show = c => c.map(q => ({ ...q, k: 1 }));
  const bigOf = j => ({ i: j.cells[0], b: j.m || j.k, z: j.z }), nameOf = j => j.m ? MARKS[j.m].name : BIGN[j.z][j.k];
  function fresh() { ended = 0; q0 = quest(); got = [0, 0, 0]; soft = 0; begin(T.create(q0, 0, null)); store.run = pack(); write(); }
  function begin(z) {
    s = z; tweens = []; events = []; bits = []; bursts = []; walkers = []; shells = []; comers = []; phase = ''; path = []; pv = null; ghost = []; tip = null; card = null; dialog = false; lock = false; wiped = null; pops = {}; bump = {}; note = null; sown = false; finger.down = false;
    acts.clear(); cheerAt = null; disp = show(s.c); Object.assign(view, { life: lifeAt(), hour: hourAt(), money: s.money, income: T.income(s), cheer: 0, zoom: 1, fire: 0, party: 0, pull: 0, wash: -1, foam: 0, sponge: 0, banner: 0, shake: 0, hud: 1, dim: 0, aud: 0, beam: 0, fest: 0, people: folks(), peopleB: 0 }); risen = [];
    size(); ready = T.ready(s).map(bigOf); lastTouch = now; pulls = []; lastKind = -1; near = nearly(); plan(); tell();
    if (s.over) roundCard();
  }
  function next() {
    const prev = s, k = prev.stage + 1; card = null; mode = 'play'; const before = T.create({ ...q0, stages: { ...q0.stages, [k]: { ...q0.stages[k], big: 0 } } }, k, prev), z = T.create(q0, k, prev);
    acts.clear(); cheerAt = null; s = z; disp = show(before.c); { const p = T.place(q0, k, s.n, prev.n)(0); from = [p % s.n, p / s.n | 0]; } size(); ready = []; near = []; lesson = search = null; pulls = []; lock = true; view.zoom = 0; view.cheer = 0; bursts = []; bits = [];
    view.income = prev.c.length ? T.income(before) : 0; tw(view, 'zoom', 1, 1050, line); tw(view, 'life', lifeAt(), 1900, inOut, 200); tw(view, 'hour', hourAt(), 1700, inOut); snd('lift'); buzz([20, 40, 30]); view.banner = .001; tw(view, 'banner', 1, 1700, line, 250); crowdIn(k === 1 ? 12 : 22, 500, z);
    let w = 1750; if (k === 2) { tw(view, 'dim', .45, 500, line, 900); tw(view, 'beam', 1, 500, line, 900); later(1500, () => { snd('cheer'); [[.2, .3, .18], [.8, .3, .18], [.5, .2, .26]].forEach(([x, y, r], n) => rocket(x, y, r, n * 260, { c: HUES[n * 2] })); }); later(4300, () => { tw(view, 'beam', 0, 900, line); if (!shells.length || s.t) tw(view, 'dim', 0, 700, line); else tw(view, 'dim', 0, 900, line, 300); }); w = 2300; } ahead(z.joined); for (const j of z.joined) { merge(j, w); w += MERGE(j.z); } w += TOP(z.joined.slice(-1));
    later(w, () => { lock = false; ready = T.ready(s).map(bigOf); near = nearly(); plan(); lastTouch = now; say1(`w${lv}${s.stage}`); }); tw(view, 'income', T.income(s), 500, out3, w - 200); store.run = pack(); write(); tell();
  }
  const folks = (z = s) => z.c.reduce((a, c, i) => a + (c.b == null ? 0 : !c.z ? (c.v < 3 ? 2 : c.v + 1) : c.of !== i ? 0 : c.z === 2 ? 24 : 90 + 30 * (c.up || 0)), 0);
  function crowdIn(n, wait = 0, z = s) {
    if (!calm) for (let k = 0; k < n; k++) comers.push({ t0: now + wait + k * 55, ms: 2300, side: k % 2 ? 1 : -1, to: .08 + ((k * 61) % 84) / 100, y: (k % 3 - 1) * 8, v: (k * 17 + s.t * 5) % 60, bag: k % 3 === 0 });
    later(wait + 250, () => { view.peopleB = 1; tw(view, 'peopleB', 0, 1100, out3); tw(view, 'people', Math.max(folks(z), view.people), 800); });
  }
  const HUES = ['gold', 'red', 'teal', 'violet', 'pink', 'blue', 'green'];
  function rocket(x, y, r, wait = 0, o = {}) {
    if (quiet) return; const rise = calm ? 0 : Math.round(620 + 260 * (1 - y)), c = o.c || HUES[(Math.random() * 7) | 0], c2 = o.c2 || HUES[(Math.random() * 7) | 0], f = { x, y, r, k: o.k || 'peony', c, c2, dx: (Math.random() - .5) * .08, t0: now + wait, rise, life: o.life || (calm ? 2200 : 1300 + r * 1900), pow: o.pow ?? .05 + r * .16, still: calm };
    shells.push(f); if (!calm && o.loud !== 0) later(wait, () => snd('launch', r)); later(wait + rise, () => { if (o.loud === 0) return; if (o.last) snd('last'); else snd('bang', r); buzz(o.last ? [80, 40, 120, 60, 180] : 12 + r * 90); });
  }
  const spot = (i, z) => { const [x, y] = V.fromBoard(V.bigX(i, z), V.bigY(i, z) - z * 60); return [clamp(x / W, .16, .84), clamp(y / H - .07, .12, .5)]; };
  const NB = window.Build, SHOW = (b, z, up = 0, raise) => { if (calm || !NB || !NB.has(b, z)) return null; const l = NB.beats(b, z, up, raise), h = l.filter(q => q[1] === 'hat').pop(); return { l, top: Math.round((h ? h[0] : z === 3 ? 1.7 : .75) * 1000), end: Math.round(NB.dur(b, z, raise) * 1000) }; };
  const TOP = l => Math.max(0, ...l.map(j => { const q = SHOW(j.m || j.k, j.z); return q ? q.top - (j.z === 3 ? 380 : 330) : 0; }));
  let soon = []; const ahead = l => { soon = calm ? [] : l.map(bigOf); };
  const PULL = z => calm ? 60 : z === 3 ? 300 : 170, RISE = z => z === 3 && !calm ? 190 : PULL(z), MERGE = z => RISE(z) + (z === 3 ? 380 : 330), LEAD = l => !calm && l.some(j => j.z === 3) ? 190 : 330;
  let pulls = [];
  function merge(j, wait) {
    const root = j.cells[0], n = s.n, z3 = j.z === 3;
    later(wait, () => {
      const items = []; for (const i of j.cells) { const c = disp[i]; if (c.z) { if (c.of === i) items.push({ b: c.m || c.b, z: c.z, x: V.bigX(i, c.z), y: V.bigY(i, c.z) }); } else if (c.b != null) items.push({ b: c.b, l: V.lv(c.v || 1), v: vid(i), x: V.cx(i), y: V.foot(i) }); }
      for (const i of j.cells) if (disp[i].z) { const r = disp[i].of, z = disp[r].z; for (let b = 0; b < z; b++) for (let a = 0; a < z; a++) { const c = disp[r + b * n + a]; delete c.z; delete c.of; delete c.m; } }
      j.cells.forEach(i => acts.drop(i)); j.cells.forEach(i => { Object.assign(disp[i], { ...(j.m ? { m: j.m } : { b: j.k }), z: j.z, of: root, k: 1 }); delete disp[i].d; }); const c = disp[root]; c.k = 0; near = [];
      const u0 = { i: root, z: j.z, b: j.m || j.k, items, t: 0 }; if (!quiet) { pulls.push(u0); tw(u0, 't', 1, PULL(j.z), line, 0, () => { pulls = pulls.filter(q => q !== u0); }); } snd('pull', j.z); if (z3) tw(view, 'dim', .24, 190, line);
      const SH = SHOW(j.m || j.k, j.z); later(RISE(j.z), () => {
        if (!z3) pulls = pulls.filter(q => q !== u0); c.k = .02; tw(c, 'k', 1, z3 ? 1000 : 720, line); if (!calm) { const u = { i: root, z: j.z, t: 0 }; bursts.push(u); tw(u, 't', 1, z3 ? 1500 : 950, line); } if (SH) { snd('rise', j.m || j.k, j.z, SH.l); buzz(14); soon = soon.filter(q => q.i !== root); }
        later(SH ? SH.top : 0, () => { if (SH) { const u = { i: root, z: j.z, t: 0, air: 1 }; if (!quiet) { bursts.push(u); tw(u, 't', 1, z3 ? 1500 : 950, line); } }
        view.shake = SH && !quiet && z3 ? 3 : 0; tw(view, 'shake', 0, z3 ? 520 : 380); snd('merge', j.z, j.m || j.k); buzz(z3 ? [50, 30, 90] : 28); if (SH) snd('lead', j.m || j.k, j.z, { wait: .06, l: V.lv(disp[root].v || 1) }); star(root, j.z, { mute: SH, wait: SH ? (SH.end - SH.top) / 1000 + .05 : z3 ? .5 : .36, l: z3 ? .3 : .5, d: V.bigX(root, j.z) > 15 + s.n * 30 ? -1 : 1 });
        view.cheer = Math.max(view.cheer, z3 ? 1 : .6); tw(view, 'cheer', 0, z3 ? 2400 : 1300, line); if (z3) { tw(view, 'dim', 0, 520, line, 60); for (let q = 0; q < 6; q++) add({ type: 'heart', x: V.bigX(root, 3) + (q - 2.5) * 30, y: V.bigY(root, 3) - 30, vx: (q - 2.5) * 14, vy: -46 - (q % 3) * 14, r: 6.5, life: 1500, wait: 260 + q * 60 }); if (s.stage === 2) { const [x, y] = spot(root, 3); rocket(x, y, .24, 700, { k: 'ring' }); rocket(clamp(x + (x > .5 ? -.24 : .24), .14, .86), y - .04, .15, 1400); } }
        num(V.bigX(root, j.z), V.bigY(root, j.z) - j.z * 62, nameOf(j) + '！', z3 || j.m ? 2 : 1); if (j.m) landmark(j); });
      });
    });
  }
  function landmark(j) {
    const M = MARKS[j.m], first = !store.marks[j.m], root = j.cells[0]; if (first) isNew('mk' + j.m); store.marks[j.m] = 1; write(); if (quiet) return; snd('cheer'); view.cheer = 1; tw(view, 'cheer', 0, 2800, line); const [x, y] = spot(root, 2); if (!calm) { rocket(x, y, .2, 60, { k: 'ring', c: 'gold' }); rocket(clamp(x - .22, .14, .86), y - .04, .14, 300); rocket(clamp(x + .22, .14, .86), y - .04, .14, 460); for (let q = 0; q < 8; q++) add({ type: 'heart', x: V.bigX(root, 2) + (q - 3.5) * 22, y: V.bigY(root, 2) - 30, vx: (q - 3.5) * 13, vy: -50 - (q % 3) * 14, r: 6.5, life: 1600, wait: 200 + q * 50 }); }
    crowdIn(10, 200); toast = { t0: now + 1500, id: j.m, title: first ? `${M.name}收進圖鑑` : `${M.name}蓋好了`, text: `${M.who || '住戶'}：${M.say || '「好漂亮！」'}` };
  }
  let toast = null;
  let near = [], lesson = null, search = null, lastKind = -1;
  function nearly() {
    const n = s.n, out = []; for (const Z of s.stage === 0 ? [2] : s.stage === 1 ? [2, 3] : [3, 2]) for (let y = 0; y + Z <= n; y++) for (let x = 0; x + Z <= n; x++) {
      const q = []; for (let b = 0; b < Z; b++) for (let a = 0; a < Z; a++) q.push((y + b) * n + x + a); if (q.some(i => s.c[i].z === 3 || (Z === 2 && s.c[i].z) || s.c[i].m)) continue;
      if (Z === 2 && s.stage >= s.from && (!s.gate || s.mopen)) for (const [id, a, b] of s.marks) { if (s.built.includes(id)) continue; const A1 = q.filter(i => s.c[i].b === a), B1 = q.filter(i => s.c[i].b === b), miss = q.filter(i => !A1.includes(i) && !B1.includes(i)); if (miss.length === 1 && A1.length <= 2 && B1.length <= 2) out.push({ i: q[0], z: 2, b: A1.length < 2 ? a : b, miss, w: 900, m: id }); }
      for (let k = 0; k < 5; k++) { const miss = q.filter(i => s.c[i].b !== k); if (!miss.length || miss.length > (Z === 3 ? 2 : 1) || miss.some(i => s.c[i].z)) continue; out.push({ i: q[0], z: Z, b: k, miss, w: Z * 100 - miss.length * 40 + q.reduce((a, i) => a + (s.c[i].v || 0), 0) }); } }
    out.sort((a, b) => b.w - a.w); const pick = []; for (const j of out) if (pick.length < 2 && !pick.some(p => p.miss.some(m => j.miss.includes(m)))) pick.push(j); return pick;
  }
  const mkNext = () => s.marks.find(m => !s.built.includes(m[0])) || s.marks[0]; const LEARN = ['row', 'slant', 'kind', 'single', 'four', 'three', 'raise'], knows = k => (store.learn[k] || 0) >= 3;
  function plan() {
    lesson = null; search = null; if (s.over || T.last(s)) return; const nb = T.near(s), dirtN = (i, k) => nb[i].some(j => s.c[j].d === k);
    if (!knows('row')) { const p = T.paths(s, 5).filter(p => p.length === 5 && p.every(i => s.c[i].d != null))[0]; if (p) return show1('row', p); }
    if (s.dia && !knows('slant') && (knows('row') || s.t)) { const p = T.paths(s, 5).filter(p => p.length >= 4 && p.every(i => s.c[i].d != null) && p.slice(1).filter((j, k) => T.slant(s, p[k], j)).length >= 2)[0]; if (p) return show1('slant', p); }
    if (!knows('kind') && s.stage === 0) { const p = T.paths(s, 4).filter(p => p.length === 4 && p.every(i => s.c[i].d != null) && T.kindOf(s, p) !== lastKind)[0]; if (p) return show1('kind', p); }
    if (!knows('single')) for (let i = 0; i < s.c.length; i++) { const d = s.c[i].d; if (d == null || dirtN(i, d)) continue; const j = nb[i].filter(j => s.c[j].b != null && !s.c[j].z).sort((a, b) => (s.c[b].b === d) - (s.c[a].b === d) || s.c[a].v - s.c[b].v)[0]; if (j != null) return show1('single', [i, j]); }
    const want = s.marks.some(m => !s.built.includes(m[0])) && s.stage >= s.from && (!s.gate || s.mopen) && !knows(mkNext()[0]); const key = want ? 'mark' : !knows('four') && (s.stage === 1 || s.t >= 2) && s.stage < 2 && !T.ready(s).length ? 'four' : s.stage === 2 && !knows('three') ? 'three' : s.stage === 2 && !knows('raise') && T.count(s, 3) ? 'raise' : null; if (key) search = { key, l: T.paths(s, 5).filter(p => p.length > 2), n: 0, best: null };
  }
  function think() {
    if (!search) return; const g0 = search, had = new Set(T.ready(s).map(j => j.cells[0])); for (let q = 0; q < 30 && g0.n < g0.l.length; q++) { const p = g0.l[(g0.n++ * 7919) % g0.l.length], r = T.preview(s, p); if (r.broken.length && g0.key !== 'three') continue;
      const j = g0.key === 'mark' ? r.joined.filter(j => j.m).map(bigOf)[0] : g0.key === 'raise' ? r.raised != null && { i: r.raised, b: r.kind, z: 3, u: Math.min(3, r.state.c[r.raised].up || 0) } : g0.key === 'three' ? r.joined.filter(j => j.z === 3).map(bigOf)[0] : r.joined.map(bigOf)[0] || (s.stage === 0 && T.ready(r.state).filter(j => !had.has(j.cells[0])).map(bigOf)[0]);
      const w = j ? r.total - r.before - p.length * .2 + (r.state.c[j.i].v || 0) : -1; if (j && (!g0.best || w > g0.best.w)) g0.best = { w, p, j }; if (g0.best && g0.n > 700) g0.n = g0.l.length; }
    if (g0.n >= g0.l.length) { search = null; if (g0.best) show1(g0.key, g0.best.p, g0.best.j, g0.key === 'raise'); }
  }
  const show1 = (key, path, res = null, up = false) => { lesson = { key, path, res, up, b: T.kindOf(s, path) }; };
  const TEACH = { slant: () => '角碰角也連得起來：斜著滑過去！', row: l => SLANT ? `亮起來的都是${DN[l.b]}，按住，一口氣滑過去` : `從${DN[l.b]}開始擦，整條都蓋成${KIND[l.b]}`, kind: l => `換從${DN[l.b]}開始，整條就變成${KIND[l.b]}`, single: () => '只剩一格也能擦：滑到隔壁的房子上', mark: () => { const m = mkNext(), M = MARKS[m[0]]; return `兩格${KIND[m[1]]}＋兩格${KIND[m[2]]}，最後一格收在裡面，變成${M.name}！`; }, four: () => s.stage ? '四格同一種排成方塊，合成大樓！' : '四格同一種排成方塊，進村莊就合成大樓', three: () => '同一種排滿九格 3x3，變成超高大樓！', raise: () => '擦過髒污，最後停在同種大樓上，它會長高！' };
  function learned(p, r) {
    const L = store.learn, ok = k => { L[k] = 9; }; ok('row'); if (p.some((j, k) => k && T.slant(s, p[k - 1], j))) ok('slant'); if (lastKind >= 0 && r.kind !== lastKind) ok('kind'); lastKind = r.kind; if (r.joined.length || T.ready(s).length) ok('four'); if (r.joined.some(j => j.z === 3)) ok('three'); if (r.raised != null) ok('raise'); if (lesson && lesson.key === 'single' && p.includes(lesson.path[0])) ok('single'); for (const j of r.joined) if (j.m) ok(j.m); if (lesson && lesson.key !== 'mark' && !knows(lesson.key)) L[lesson.key] = (L[lesson.key] || 0) + 1; lesson = null; search = null; near = [];
  }
  function reachOf(p, st = steps(p)) {
    const e = p[p.length - 1], k = T.kindOf(s, p), fin = T.last(s), nb = T.near(s), left = T.reach(s) - p.length, seen = new Set(p), on = []; let l = st.filter(q => s.c[q.to].d != null).map(q => q.to); l.forEach(j => seen.add(j));
    for (let n = 1; n <= left && l.length; n++) { on.push(...l); const m = []; for (const i of l) for (const j of nb[i]) if (!seen.has(j) && s.c[j].d != null && (fin || s.c[j].d === k)) { seen.add(j); m.push(j); } l = m; }
    const main = st.filter(q => q.main).map(q => q.to), next = st.map(q => q.to).filter(j => s.c[j].d == null), keep = new Set([...p, ...next, ...next.map(rootOf)]); return { done: [...p], on: on.sort((a, b) => a - b), next, main: main.filter(j => s.c[j].d != null), keep };
  }
  let lit = null, litA = 0, thin = 0, dragAt = 0; const X = { up: 0, u: 0, uv: 0, top: 0, want: 0, g: 0, ring: 0, dwell: 0, vy: 0, y: 0, x0: 0, y0: 0, hot: false }; let paused = false, added = [], full = [];
  const TIPX = () => (store.learn.quit || 0) < 3;
  function overX(x, y) { if (!X.up || !SLANT) return false; const q = V.quitAt(X.top); return Math.hypot(x - q.x, y - q.y) < q.r * 1.5 && (X.top ? y < V.lay.SY - 6 : y > V.lay.SY + V.lay.SB + 5); }
  function assist(dt) {
    const drag = finger.down && path.length > 0, held = now - dragAt, k = (v, to, s0) => v + (to - v) * (1 - Math.exp(-dt * s0));
    if (drag && !cancel) { if (!lit || lit.key !== path.join() + s.t) lit = { ...reachOf(path), key: path.join() + s.t }; } else if (guide1() && !finger.down && mode === 'play' && !s.over) { if (!lit || lit.key !== 'g' + guide.i + s.t) lit = { ...reachOf([guide.i]), key: 'g' + guide.i + s.t }; }
    const fin = mode === 'play' && T.last(s); litA = k(litA, mode === 'play' && !fin && (drag && !cancel && held > 60 || !finger.down && guide1() && now >= guide.t0) ? 1 : 0, drag ? 16 : 9); if (litA < .01) litA = 0;
    thin = k(thin, SLANT && !fin && drag && !cancel && held > 150 ? 1 : 0, drag ? 10 : 8); if (thin < .01) thin = 0;
    if (drag) { const [bx, by] = grid(finger.x, finger.y), gy = (by - 158) / 60, vy = (gy - X.y) / Math.max(dt, .008); X.y = gy; X.vy += (vy - X.vy) * .3; const on = !cancel && gy < s.n + .1 && bx > 0;
      if (!X.up && (path.length > 1 || Math.hypot(finger.x - X.x0, finger.y - X.y0) > 60 * V.lay.K1 * .35)) { X.up = 1; X.top = X.want = path[0] >= s.n * (s.n - 1) && gy > s.n - 1.3 ? 1 : 0; X.u = X.uv = 0; X.ring = X.top ? 1 : 0; }
      if (X.up && !X.top && !X.want) { if (on && gy > s.n - 1 && X.vy < .8) X.dwell += dt; else if (gy <= s.n - 1) X.dwell = 0; if (X.dwell > .36) { X.want = 1; buzz(8); } } }
    const go = X.up && drag && X.want === X.top ? 1 : 0; if (calm) X.u = go; else for (let r = dt; r > 1e-6; r -= 1 / 120) { const h = Math.min(r, 1 / 120); X.uv += ((go - X.u) * (go ? 260 : 420) - X.uv * (go ? 19 : 36)) * h; X.u += X.uv * h; } X.u = Math.max(0, X.u);
    if (X.want !== X.top && X.u < .06) { X.top = X.want; X.u = X.uv = 0; X.ring = 1; } if (!drag) { X.up = 0; if (X.u < .03) X.u = 0; } X.g = k(X.g, drag && cancel ? 1 : 0, 18); X.ring = Math.max(0, X.ring - dt / .9);
  }
  function pause() {
    const n = s.n; full = path.slice();
    while (path.length > 1) { const a = path[path.length - 2], b = path[path.length - 1], q = added[path.length - 1]; if (!q || now - q.t > 420 || ((b % n) - (a % n)) * (finger.x - q.x) + ((b / n | 0) - (a / n | 0)) * (finger.y - q.y) <= 0) break; path.pop(); } added.length = path.length;
    paused = true; pv = null; ghost = []; tip = null; disp = show(s.c); note = null; blockedAt = -1; S.scrub(0); snd('back', 0, T.kindOf(s, path)); buzz(10);
  }
  function resume(x, y) {
    const [a, b] = grid(x, y), e = path[path.length - 1]; if (Math.hypot(a - V.cx(e), b - V.cy(e)) < 31) { paused = false; return true; }
    for (let k = full.length - 1; k >= path.length; k--) if (Math.hypot(a - V.cx(full[k]), b - V.cy(full[k])) < 24) { path = full.slice(0, k + 1); paused = false; changed(1); return true; } return false;
  }
  let guide = null;
  function steps(p) { const e = p[p.length - 1], k = T.kindOf(s, p), fin = T.last(s); const l = T.near(s)[e].filter(j => T.canStep(s, p, j)).map(j => { const c = s.c[j]; return { from: e, to: j, up: !fin && c.z === 3, tear: !fin && c.z !== 3 && c.b != null && c.b !== k && (c.z === 2 || c.v > 1), main: c.d != null || !fin && c.z === 3 }; }); if (!SLANT || !l.some(q => q.main)) l.forEach(q => { q.main = true; }); return l; }
  function explain(i) {
    const c = s.c[i], st = steps([i]), one = c.d != null && !st.some(q => s.c[q.to].d != null); guide = { i, t0: now, stop: !st.length };
    if (T.last(s)) return '大掃除：往哪裡都能滑'; if (c.m) return `${MARKS[c.m].name}是地標，不會被擦掉`; if (c.z === 3 && !st.length) return '3x3 大樓不會被擦掉，擦掉髒污停在上面會長高';
    if (!st.length) return T.near(s)[i].some(j => s.c[j].d != null) ? '四周都是別種髒污，先擦掉隔壁一格' : '四周都是別種 3x3 大樓，等大掃除再擦';
    if (st.every(q => q.tear)) return `往橘色滑，會拆掉隔壁，改蓋成${KIND[T.kindOf(s, [i])]}`;
    if (one) return st.some(q => q.up) ? '只剩一格也能擦：滑到大樓上，大樓會長高' : '只剩一格也能擦：滑到隔壁的房子上'; return st.some(q => q.tear) ? '往箭頭滑；橘色會拆掉房子重蓋' : '往箭頭的方向滑';
  }
  const pos = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }, grid = (x, y) => V.toBoard(x, y);
  function cellAt(x, y, inset = 25) { const [a, b] = grid(x, y), c = Math.floor((a - 15) / 60), r = Math.floor((b - 158) / 60); if (c < 0 || r < 0 || c >= s.n || r >= s.n) return -1; const i = r * s.n + c; return Math.abs(a - V.cx(i)) <= inset && Math.abs(b - V.cy(i)) <= inset ? i : -1; }
  const rootOf = i => s.c[i].z ? s.c[i].of : i;
  function look() {
    const p = path; pv = p.length > 1 ? T.preview(s, p) : null; ghost = []; tip = null; const fin = T.last(s); let c = s.c.map(q => ({ ...q }));
    if (fin) p.forEach(i => { if (c[i].b == null) c[i] = { b: c[i].d, v: 1 }; }); else if (pv) c = T.preview({ ...s, big: 0 }, p).state.c;
    disp = c.map((q, i) => ({ ...q, k: 1 })); if (pv) {
      ghost = pv.joined.map(j => ({ ...bigOf(j), a: 1 })); const e = p[p.length - 1], b = [...pv.joined].sort((a, q) => (q.m ? 1 : 0) - (a.m ? 1 : 0) || q.z - a.z || q.v - a.v)[0];
      if (fin) { tip = { i: e, b: 0, l: 3, gain: pv.extra + pv.total - pv.before, name: `開幕 ${pv.hit.length} 棟`, word: '多賺' }; const h = pv.hit[pv.pays.indexOf(Math.max(...pv.pays))], H = pv.state.c[h]; tip.b = H.m || H.b; if (H.z) { tip.z = H.z; } else tip.l = V.lv(H.v); }
      else { const was = new Set(T.ready(s).map(j => j.cells[0])), soon = b ? null : T.ready(pv.state).filter(j => !was.has(j.cells[0]))[0]; tip = { i: e, b: pv.kind, l: V.lv(p.length), gain: pv.total - pv.before }; if (pv.raised != null) { Object.assign(tip, { z: 3, name: BIGN[3][pv.kind] + '加高！' }); ghost.push({ i: pv.raised, b: pv.kind, z: 3, u: Math.min(3, pv.state.c[pv.raised].up), a: 1 }); } else if (b) Object.assign(tip, { z: b.z, b: b.m || b.k, name: nameOf(b) + '！' }); else if (soon) Object.assign(tip, { z: soon.z, b: soon.k, name: '備好' + BIGN[soon.z][soon.k], soon }); if (soon) ghost = []; }
    }
  }
  function changed(d) {
    const n = path.length, i = path[n - 1]; blockedAt = -1; note = null; look(); if (d > 0) added[n - 1] = { t: now, x: finger.x, y: finger.y };
    if (d > 0) { const kd = T.kindOf(s, path), dt0 = s.c[i].d != null ? s.c[i].d : null; pops[i] = { v: calm ? 1 : .05 }; tw(pops[i], 'v', 1, 420, springy); const w0 = n > 1 ? (n - 2) / (n - 1) : 1; view.wipe = n > 1 ? w0 : 1; tw(view, 'wipe', 1, 110, line); if (T.last(s)) { const r = rootOf(i); if (s.c[r].b != null && path.filter(j => rootOf(j) === r).length === 1) { bump[r] = { v: 1 }; tw(bump[r], 'v', 0, 500, line); snd('open', n, s.c[r].m || s.c[r].b, s.c[r].z); } else snd('step', n - 1, kd, dt0); } else snd('step', n - 1, kd, dt0); buzz(6 + view.life * 8 + n); suds(i, 2); if (s.c[i].d != null && !calm) add({ type: 'db', d: s.c[i].d, x: V.cx(i), y: V.cy(i) - 10, vx: (Math.random() - .5) * 26, vy: -62, life: 950 }); sq.v += 3.4 * (calm ? .3 : 1); if (ghost.length) buzz(14); }
    else { view.wipe = 1; snd('back', n - 1, T.kindOf(s, path)); } lastTouch = now;
  }
  function slide(x, y) {
    for (let g = 0; g < 8 && path.length; g++) {
      const n = path.length, tail = path[n - 1], [a, b] = grid(x, y), dx = (a - V.cx(tail)) / 60, dy = (b - V.cy(tail)) / 60, d = Math.hypot(dx, dy), ax = Math.abs(dx), ay = Math.abs(dy); if (d < .58) return;
      const sx = Math.sign(dx), sy = Math.sign(dy), N = s.n, tx = tail % N, ty = tail / N | 0, at = (u, v) => tx + u < 0 || ty + v < 0 || tx + u >= N || ty + v >= N ? -1 : tail + u + v * N, lean = Math.atan2(Math.min(ax, ay), Math.max(ax, ay)) * 57.3 > 28, str = ax > ay ? at(sx, 0) : at(0, sy);
      const go = j => { if (j < 0) return 0; if (n > 1 && j === path[n - 2]) { path.length = n - 1; changed(-1); return 1; } if (T.canStep(s, path, j)) { path.push(j); changed(1); return 1; } return 0; };
      if (lean) { if (d < .86) return; const j = at(sx, sy); if (go(j)) continue; const k = path.indexOf(j); if (k >= 0 && Math.hypot(a - V.cx(j), b - V.cy(j)) < 16) { path.length = k + 1; changed(-1); continue; } if (Math.max(ax, ay) > .8 && Math.min(ax, ay) < .42 && go(str)) continue; if (k < 0) wall(j, tail, n); return; }
      if (go(str)) continue; const k = path.indexOf(str); if (k >= 0) { if (Math.hypot(a - V.cx(str), b - V.cy(str)) < 16) { path.length = k + 1; changed(-1); continue; } return; } if (d > .62) wall(str, tail, n); return;
    }
  }
  function wall(i, tail, n) {
    if (i < 0 || blockedAt === i) return; blockedAt = i; snd('blocked'); note = s.c[tail].z === 3 ? '停在這裡，放手大樓就長高' : n >= T.reach(s) ? `一筆最多 ${T.reach(s)} 格，放手吧` : T.cross(s, path, i) ? '一筆不能跟自己打叉，換個方向' : s.c[i].z === 3 ? s.c[i].b === T.kindOf(s, path) ? '路上要擦到髒污，才能加高' : '要用同一種擦過來，才能加高' : '這一筆只能擦同一種髒污，或房子';
  }
  function touchCell(i, x, y) {
    if (i < 0) return; const k = path.indexOf(i), n = path.length; if (k === n - 1) return;
    if (k >= 0) { const [a, b] = grid(x, y); if (k === n - 2 || Math.hypot(a - V.cx(i), b - V.cy(i)) < 16) { path.length = k + 1; changed(-1); } return; }
    if (T.canStep(s, path, i)) { path.push(i); changed(1); return; }
    const tail = path[n - 1], [a, b] = grid(x, y), via = T.near(s)[tail].filter(m => T.near(s)[m].includes(i) && T.canStep(s, path, m) && T.canStep(s, [...path, m], i)).sort((p, q) => Math.hypot(V.cx(p) - a, V.cy(p) - b) - Math.hypot(V.cx(q) - a, V.cy(q) - b))[0];
    if (via != null) { path.push(via); changed(1); path.push(i); changed(1); return; }
    if (T.near(s)[tail].includes(i) && blockedAt !== i) { blockedAt = i; snd('blocked'); note = s.c[tail].z === 3 ? '停在這裡，放手大樓就長高' : n >= T.reach(s) ? `一筆最多 ${T.reach(s)} 格，放手吧` : s.c[i].z === 3 ? s.c[i].b === T.kindOf(s, path) ? '路上要擦到髒污，才能加高' : '要用同一種擦過來，才能加高' : '這一筆只能擦同一種髒污，或房子'; }
  }
  function moveTo(x, y) {
    const u = 60 * V.lay.K1, x0 = finger.x, y0 = finger.y, n = Math.max(1, Math.ceil(Math.hypot(x - x0, y - y0) / (u * .14)));
    const L = V.lay, m = u * .75, was = cancel, hotX = overX(x, y);
    if (SLANT) { cancel = path.length > 0 && (hotX || x < L.SX - m || x > L.SX + L.SB + m || y < L.SY - m || y > L.SY + L.SB + m); X.hot = hotX; if (cancel) { finger.x = x; finger.y = y; if (!was) pause(); return; } if (was) { look(); lastTouch = now; } }
    for (let k = 1; k <= n && path.length; k++) { const a = mix(x0, x, k / n), b = mix(y0, y, k / n); if (paused && !resume(a, b)) continue; if (s.dia) slide(a, b); else touchCell(cellAt(a, b), a, b); }
    finger.x = x; finger.y = y; S.scrub(Math.min(1.6, Math.hypot(x - x0, y - y0) / u * 3), view.hour > .6);
    if (!SLANT) cancel = path.length > 0 && (x < L.SX - m || x > L.SX + L.SB + m || y < L.SY - m || y > L.SY + L.SB + m);
  }
  const hitBtn = (x, y, p = 4) => V.buttons.filter(b => alive(b.id)).find(q => x >= q.x - p && x <= q.x + q.w + p && y >= q.y - p && y <= q.y + q.h + p);
  const alive = id => tale && (tale.on || tale.menu || !booking && mode === 'title') ? true : booking ? true : dialog ? id === 'yes' || id === 'no' || id === 'town' || /^thin/.test(id) : mode === 'title' ? id === 'town' || id === 'start' || id === 'new' || id === 'sound' || /^(dia|sz)/.test(id) : id !== 'start' && id !== 'new';
  function down(e) {
    if (finger.down || pressed || e.button > 0) return; const [x, y] = pos(e); listen(); const b = hitBtn(x, y); if (b) { pressed = b.id; V.press.id = b.id; e.preventDefault && e.preventDefault(); return; }
    if (tale && tale.on) { tale.tap(); return; } if (tale && tale.menu) return; if (FULL && mode === 'title' && !booking) tale.hurry(); if (booking || dialog || mode === 'title' || mode === 'end') return;
    if (mode === 'card') { settle(); return; } if (phase) { if (now - openAt < (phase === 'open' ? 500 : 350)) return; const st = got[0] + got[1] + got[2]; if (phase === 'open') { settle(); return; } S.cutfx(); events = []; tweens = []; shells = []; bits = []; view.wash = -1; view.cheer = 1; view.party = view.pull = 1; view.shake = 0; comers = []; finish(st); return; }
    if (lock && s.over) { settle(); return; }
    const i = cellAt(x, y, 30); if (lock) { settle(); if (lock || s.over || mode !== 'play') return; } if (i < 0) return;
    settle(); if (s.over || mode !== 'play' || !T.canStep(s, [], i)) { if (!s.over && (s.c[i].z === 3 || s.c[i].m)) { note = explain(i); snd('blocked'); lastTouch = now; touch(i, x); } return; }
    finger = { x, y, down: true, id: e.pointerId, mouse: e.pointerType === 'mouse' }; if (finger.mouse) cv.style.cursor = 'none'; try { cv.setPointerCapture(e.pointerId); } catch (q) { }
    cancel = false; paused = false; added = []; dragAt = now; Object.assign(X, { up: 0, u: 0, uv: 0, top: 0, want: 0, g: 0, ring: 0, dwell: 0, vy: 0, y: (grid(x, y)[1] - 158) / 60, x0: x, y0: y, hot: false }); sown = false; guide = null; view.foam = 1; pops = {}; bump = {}; ready = T.ready(s).map(bigOf); path = [i]; view.sponge = .5; tw(view, 'sponge', 1, 200, springy); changed(1);
  }
  function move(e) { if (!finger.down || e.pointerId !== finger.id) return; const l = e.getCoalescedEvents ? e.getCoalescedEvents() : []; (l.length ? l : [e]).forEach(q => moveTo(...pos(q))); }
  function up(e) {
    if (pressed) { const id = pressed, [x, y] = pos(e); pressed = null; V.press.id = null; const b = hitBtn(x, y, 14); if (e.type !== 'pointercancel' && b && b.id === id) { S.start(); S.tap(); act(id); } return; }
    if (!finger.down || e.pointerId !== finger.id) return; S.start(); finger.down = false; cv.style.cursor = 'default'; S.scrub(0); tw(view, 'sponge', 0, 160); const quit = cancel || e.type === 'pointercancel', p = path.slice(); const wasX = X.up; cancel = false; paused = false; X.up = 0; note = null; lastTouch = now;
    if (!quit && T.valid(s, p)) return release(p); if (SLANT && quit && wasX && e.type === 'pointerup') { S.cancel(); store.learn.quit = 9; write(); const t = '這一筆取消了，沒有用掉筆數'; note = t; later(1700, () => { if (note === t) note = null; }); } else if (p.length > 1 || quit) S.cancel(); else if (p.length === 1) { note = explain(p[0]); if (s.c[p[0]].b != null) later(30, () => touch(p[0], finger.x)); } path = []; pv = null; ghost = []; tip = null; disp = show(s.c); view.foam = 0;
  }
  const touch = (i, x) => { const r = rootOf(i), z = s.c[r].z || 1, d = V.toBoard(x, 0)[0] < V.bigX(r, z) ? 1 : -1; star(r, z, { v: z > 1 ? -1.5 : -4, l: z > 1 ? .5 : 1.4, d, soft: 1 }); if (guide) guide.t0 = now + (z > 1 ? 1500 : 900); view.cheer = Math.max(view.cheer, .4); tw(view, 'cheer', 0, 900, line); };
  const going = () => (s.t || s.stage) && !(s.over && s.final) && mode !== 'end';
  function go(i) { settle(); if (going() && i !== lv) store.keep[lv] = pack(); if (i === lv && going()) { mode = 'play'; dialog = false; if (s.over) roundCard(); lastTouch = now; return; } const r = store.keep[i] && unpack(store.keep[i]); setLevel(i); mode = 'play'; dialog = false; if (r) { delete store.keep[i]; got = r.got; soft = r.soft; begin(r.s); store.run = pack(); write(); } else fresh(); intro(); }
  const tops = () => s.c.map((c, i) => c.z && c.of === i ? [c.m || c.b, c.z, c.up | 0, c.m ? 0 : V.look(i, c.z), (c.m ? 9 : 0) + c.z + (c.up | 0)] : 0).filter(Boolean).sort((a, b) => b[4] - a[4]).slice(0, 5).map(a => a.slice(0, 4));
  const PETSAY = { cat: '「喵。這裡的窗台最好曬太陽。」', shiba: '「汪！下課了，陪我玩！」', tux: '「喵嗚，烤魚攤開了沒？」' };
  let booking = false, shown = 0; const book = window.Book(V, { get store() { return store; }, calm, write: () => write(), snd: (k, ...a) => snd(k, ...a), LVS, MARKS, mk, dpr: () => D, get cur() { return lv; }, going, met: p => { if (store.folk[p.id]) return true; const d = store.done[p.lv]; return p.id < 5 && !!(d && (d.ok ? d.ok[p.k] : d.stars >= 3)); }, petLine: PETSAY,
    WHO: Object.keys(C.WHO).map(n => { const w = C.WHO[n], i = LVS.findIndex(l => l.parts.some(p => p.id === +n)), k = LVS[i].parts.findIndex(p => p.id === +n); return [+n, w.name, w.at ? w.at[0] : i, w.at ? w.at[1] : k, w.line]; }) });;
  let ended = 0, palN = 0; function act(id) {
    if (tale) {
      if (id === 'skip') { tale.skip(); return; } if (id === 'gear') { tale.menu = 'set'; return; } if (id === 'shutmenu') { tale.menu = ''; return; } if (id === 'reset') { tale.menu = 'reset'; return; } if (id === 'wipe') { wipe(); return; } if (id === 'unwipe') { unwipe(); return; }
      if (id === 'again') { settle(); tale.menu = 'pause'; return; } if (id === 'no') { tale.menu = ''; lastTouch = now; if (mode === 'play' && !s.t && !s.over) say1(`w${lv}${s.stage}`); return; } if (id === 'home') { settle(); tale.menu = ''; mode = 'title'; tale.rehome(); write(); return; }
      if (id === 'album') { book.open('marks'); booking = true; shown = lastDraw = 0; return; } if (/^pal:/.test(id)) { const l = C.PAL[id.slice(4)]; palN = (palN + 1) % l.length; tale.open([l[palN]], null); return; } if (/^say:/.test(id)) { const k = id.slice(4), e = ['t', 'm', 'n'].find(q => store.seen[q + k]); tale.open([...C.T['w' + k], ...(e ? C.T[e + k] : [])].filter(l => !l[3] || store.pets[l[3]]), null); return; }
      if (mode === 'end' && !ended && /^(nextlv|town|replay)$/.test(id)) { ended = 1; thanks(() => act(id)); return; }
      if (id === 'start' && window.Folk) setTimeout(window.Folk.more, 4000);
      if (id === 'start') { if (s.over && s.final) { if (lv + 1 < LVS.length && !store.done[lv + 1]) go(lv + 1); else { book.open('town'); booking = true; shown = lastDraw = 0; } return; } mode = 'play'; if (s.over) roundCard(); else intro(); lastTouch = now; return; }
      if (id === 'yes' || id === 'replay' || id === 'new') { tale.menu = ''; dialog = false; mode = 'play'; fresh(); intro(); return; }
    }
    if (id === 'sound') { store.mute = S.toggle() ? 0 : 1; write(); return; }
    if (id === 'sz0' || id === 'sz1') { const back1 = mode; const v = +id[2]; if (v === store.sz) return; store.alt[store.sz] = { run: store.run, keep: store.keep }; const a = store.alt[v] || {}; delete store.alt[v]; store.sz = v; store.keep = a.keep || {}; const l = lv, r = a.run && unpack(a.run); if (r) { got = r.got; soft = r.soft; begin(r.s); store.run = a.run; } else { setLevel(l); q0 = quest(); got = [0, 0, 0]; soft = 0; begin(T.create(q0, 0, null)); store.run = null; } if (FULL) mode = back1 === 'card' || back1 === 'end' ? 'play' : back1; if (mode === 'play' && s.over) roundCard(); write(); return; }
    if (id === 'thin0' || id === 'thin1') { store.thin = +id[4]; write(); return; }
    if (id === 'slant' || id === 'dia0' || id === 'dia1') { const v = id === 'slant' ? 1 - store.dia : +id[3]; if (v === store.dia) return; store.dia = v; q0.dia = v; s.dia = v; const say1 = v ? '斜的也能滑了，角碰角就連得起來' : '現在只能直的、橫的滑'; if (mode === 'play') { settle(); path = []; pv = null; near = nearly(); lesson = null; plan(); note = say1; view.slant = 1; tw(view, 'slant', 0, 900, line); later(2600, () => { if (note === say1) note = null; }); } write(); return; }
    if (id === 'again') { settle(); dialog = true; return; } if (id === 'no') { dialog = false; return; } if (id === 'yes' || id === 'replay' || id === 'new') { dialog = false; mode = 'play'; fresh(); view.banner = .001; tw(view, 'banner', 1, 1900, line, 100); return; }
    if (id === 'start' && window.Folk) setTimeout(window.Folk.more, 4000);
    if (id === 'start') { mode = 'play'; if (s.over) roundCard(); else { view.banner = .001; tw(view, 'banner', 1, 1900, line, 100); } lastTouch = now; return; }
    if (id === 'next') { settle(); next(); return; } if (id === 'nextlv') { go(lv + 1); return; } if (id === 'town') { dialog = false; write(); book.open('town'); booking = true; shown = lastDraw = 0; return; } if (id === 'shutbook') { booking = false; if (book.shut) book.shut(); return; } if (/^lv\d+$/.test(id)) { booking = false; if (book.shut) book.shut(); go(+id.slice(2)); return; } if (booking && book.act(id, now)) return;
  }
  addEventListener('keydown', e => { if (e.key === 'Escape' && finger.down) up({ type: 'pointercancel', pointerId: finger.id }); });
  cv.addEventListener('pointerdown', down); cv.addEventListener('pointermove', move); cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  cv.addEventListener('pointermove', e => { if (finger.down || e.pointerType === 'touch') return; const [x, y] = pos(e), i = mode === 'play' && !lock ? cellAt(x, y, 30) : -1; cv.style.cursor = hitBtn(x, y) ? 'pointer' : i >= 0 && T.canStep(s, [], i) ? 'grab' : 'default'; });
  for (const n of ['touchstart', 'touchmove', 'contextmenu']) cv.addEventListener(n, e => e.preventDefault(), { passive: false });
  const then = () => { const L = P[s.stage]; return L.then && L.ok(s, T) ? L.then : null; };
  function release(p) {
    const had = then();
    if (T.last(s)) return finale(p); const r = T.commit(s, p), e = r.end, big = view.life; disp = T.preview ? disp : disp; pv = null; tip = null; ghost = []; path = p; sown = true; tagAt = now + (r.joined.length ? TOP(r.joined) + 600 : 0); disp.forEach((c, i) => { c.k = pops[i] ? pops[i].v : 1; }); p.forEach(i => { if (i !== e) tw(disp[i], 'k', 1, 200); });
    const R = r.raised; if (R != null) { Object.assign(disp[R], { up: s.c[R].up, k: .09, ra: 1 }); disp[e].v = s.c[e].v; tw(disp[R], 'k', 1, 1150, line); if (!calm) { const [x, y] = spot(R, 3); rocket(x, y, .17, 800, { k: 'ring' }); rocket(clamp(x + (x > .5 ? -.2 : .2), .14, .86), y - .03, .12, 1500); for (let q = 0; q < 6; q++) add({ type: 'heart', x: V.bigX(R, 3) + (q - 2.5) * 28, y: V.bigY(R, 3) - 40, vx: (q - 2.5) * 13, vy: -50 - (q % 3) * 14, r: 6.5, life: 1400, wait: 200 + q * 60 }); } acts.drop(R); star(R, 3, { wait: .6, l: .3 }); snd('merge', 3); num(V.bigX(R, 3), V.bigY(R, 3) - 190, `${BIGN[3][r.kind]}長高了！`, 1); if (!calm) { const u = { i: R, z: 3, t: 0 }; bursts.push(u); tw(u, 't', 1, 1300, line); } } else { if (r.joined.length || calm) { disp[e].k = .35; tw(disp[e], 'k', 1, 620, springy); } else { disp[e].k = 1; star(e, 1, { wait: .36, q: -.5, v: 6.5, l: .5, d: V.cx(e) > 15 + s.n * 30 ? -1 : 1 }); } } snd('grow', p.length, big, r.kind); buzz(16 + big * 20); if (R == null) view.shake = 0; tw(view, 'foam', 0, 620, line, 120, () => { if (!finger.down) path = []; }); if (!calm && R == null) { const u = { i: e, z: 1, t: 0, few: big < .5 }; bursts.push(u); tw(u, 't', 1, 760, line); }
    let w = R != null ? 1150 : LEAD(r.joined); r.joined.forEach((j, n) => { merge(j, w + n * 260); w += MERGE(j.z) + 80; }); w += Math.max(0, r.joined.length - 1) * 260 + TOP(r.joined); ahead(r.joined); const calmAt = w; if (!r.joined.length && R == null) w += 420; if (r.set > 0) later(w - 60, () => { num(195, 330, '三種湊齊！每筆 +40', 1); snd('star', 2); if (s.stage) { rocket(.3, .3, .15, 0, { c: 'teal' }); rocket(.5, .24, .17, 180, { c: 'gold' }); rocket(.7, .3, .15, 360, { c: 'red' }); } });
    view.cheer = Math.max(view.cheer, .15 + big * .4); tw(view, 'cheer', 0, 1300, line); parade(p, r.joined.length || R != null ? calmAt + 700 : 1150); pay(w, r.total - r.before, r.joined.length > 0); tw(view, 'income', r.total, 420, out3, w); view.bump = 1; tw(view, 'bump', 0, 700, out3, w); tw(view, 'life', lifeAt(), 1400, inOut, w + 500); tw(view, 'hour', hourAt(), 1800, inOut, w + 500); tw(view, 'money', s.money, 620, out3, w + 180);
    if (R != null) { const [x, y] = spot(R, 3); view.dim = Math.max(view.dim, .4); tw(view, 'dim', 0, 1400, line, 1200); }
    crowdIn(1 + Math.round(view.life * 3), r.joined.length || R != null ? calmAt + 500 : 1050);
    { const L2 = then(); if (L2 && !had) later(w + 500, () => { snd('star', 1); view.cheer = Math.max(view.cheer, .8); tw(view, 'cheer', 0, 1800, line); note = `${P[s.stage].who}的願望達成！再來：${L2.wish}`; }); const L3 = L2 || (s.stage === 2 && P[1].then && !P[1].then.left ? P[1].then : null); if (L3 && !soft && (L3.left ? L3.count(s, T) <= L3.need : L3.count(s, T) >= L3.need)) { soft = 1; const lag = toast && toast.id && toast.t0 + 4300 > now || r.joined.some(j => j.m) ? 5200 : 0; softT = now + w + 5200 + lag; later(w + 700 + lag, () => { snd('cheer'); toast = { t0: now + 300, pet: L3.pet, who: L3.folk, title: `${L3.name}搬來了`, text: L3.folk != null ? C.WHO[L3.folk].hi : PETSAY[L3.pet] }; }); if (L3.pet && !store.pets[L3.pet]) { isNew('a' + L3.pet); if (FULL) movers.push({ pet: L3.pet }); store.pets[L3.pet] = 1; } if (L3.folk != null) moveIn(L3.folk); write(); } }
    tally(r, p); learned(p, r); later(calmAt + 60, () => { ready = T.ready(s).map(bigOf); if (!s.over) { near = nearly(); plan(); } }); store.run = pack();
    if (s.over) { got[s.stage] = P[s.stage].ok(s, T) ? 1 : 0; store.run = pack(); lock = true; later(w + 900, () => { snd('lift'); snd('cheer'); buzz([20, 30, 30]); cheerAt = null; if (s.stage === 1) { [[.24, .32, .15], [.76, .3, .15], [.5, .24, .19]].forEach(([x, y, r], n) => rocket(x, y, r, n * 240)); } view.cheer = 1; tw(view, 'cheer', 0, 2600, line); s.c.forEach((c, i) => { if (c.b != null && c.b === 1) heart(i, Math.random() * 500); }); }); later(w + (s.stage ? 2300 : 1600), () => thanks(roundCard)); }
    else if (T.last(s)) later(w + 500, () => { note = null; view.banner = .001; tw(view, 'banner', 1, 1700, line); snd('lift'); buzz([20, 30, 40]); });
    write(); tell();
  }
  function roundCard() {
    lock = false; mode = 'card'; const k = s.stage; if (k === 2) return endCard(); const ok = got[k], b = T.bigs(s), n = b.reduce((a, c) => a + c, 0), h = s.c.filter(c => c.b != null && !c.z).length;
    card = { title: k === 0 ? '荒地有人住了！' : '村莊熱鬧起來了！', text: ok && k === 1 && soft ? `願望達成，${P[1].then.name}也搬來了` : ok ? `${P[k].who}的願望達成，得到一顆星` : `${P[k].who}：「有這些房子，已經很好了！」`, sub: k === 0 ? `蓋了 ${h} 棟房子，住了 ${folks()} 人` : `${n + s.built.length} 座大樓、${h} 棟房子，住了 ${folks()} 人`, go: 'next', label: k === 0 ? '長成村莊' : '長成城市' };
    if (!calm) { crowdIn(k ? 14 : 10, 0); cheerAt = null; view.cheer = 1; tw(view, 'cheer', 0, 3600, line, 900); for (let q = 0; q < (k ? 30 : 24); q++) add({ type: 'bit', x: 20 + Math.random() * 350, y: 150 + Math.random() * 60, vx: (Math.random() - .5) * 60, vy: 20 + Math.random() * 50, g: 60, r: 3 + Math.random() * 3, life: 2200 + Math.random() * 1200, wait: Math.random() * 900, c: q % 5 }); if (!k) { rocket(.3, .13, .1, 200, { k: 'ring', c: 'gold' }); rocket(.72, .11, .1, 700, { k: 'ring', c: 'teal' }); } }
  }
  function finale(p) {
    const r = T.commit(s, p), e = r.end; ended = 0; tally(r, p); pv = null; tip = null; ghost = []; path = p; sown = true; lock = true; mode = 'play'; phase = 'open'; openAt = now; crowdIn(16, 300); tw(view, 'foam', 0, 700, line, 100, () => { path = []; });
    disp = disp.map((c, i) => ({ ...c, k: 1 })); if (r.grew.includes(e)) { disp[e].v = 6; disp[e].k = .4; tw(disp[e], 'k', 1, 600, springy); } snd('grow', 6, 1, r.kind); buzz(40); got[2] = P[2].ok(s, T) ? 1 : 0; if (got[2] && P[2].folk != null) moveIn(P[2].folk); const stars = got[0] + got[1] + got[2]; crowd = RICH[stars];
    again = store.done[lv] ? 1 : 0; store.run = null; { const d = store.done[lv] || {}; store.done[lv] = { ...d, stars: Math.max(d.stars | 0, stars), best: Math.max(+d.best || 0, s.money), folks: Math.max(d.folks | 0, folks()), big: tops(), ok: [0, 1, 2].map(i => got[i] || (d.ok && d.ok[i]) ? 1 : 0) }; delete store.keep[lv]; } store.best = Math.max(store.best, s.money); store.stars = Math.max(store.stars, stars); write();
    let w = LEAD(r.joined) + 60; ahead(r.joined); for (const j of r.joined) { merge(j, w); w += MERGE(j.z) + 80; } w += TOP(r.joined); tw(view, 'income', r.total, 400, out3, w); tw(view, 'life', 1, 2600, inOut); tw(view, 'hour', 1, 1200, inOut); pay(w, 1); let m = s.money - r.extra; tw(view, 'money', m, 500, out3, w + 150); w += 700;
    const step = clamp(1700 / r.hit.length, 120, 300); r.hit.forEach((h, n) => later(w + n * step, () => { const z = s.c[h].z || 1; bump[h] = { v: 1 }; tw(bump[h], 'v', 0, 700, line); if (!calm) { const u = { i: h, z, t: 0, few: z === 1 }; bursts.push(u); tw(u, 't', 1, 1100, line); } snd('open', n, s.c[h].m || s.c[h].b, z); buzz(14 + n * 3); cheerAt = { x: V.bigX(h, z), y: V.bigY(h, z), r: 60 + z * 34 }; acts.star(h, z, { wait: .02, l: .4, d: n % 2 ? 1 : -1 }); m += r.pays[n]; const x = V.bigX(h, z), y = V.bigY(h, z) - z * 58; num(x, y, '+' + r.pays[n], z > 1 ? 1 : 0); coins(x, y, clamp(r.pays[n] / 20 | 0, 1, 5)); tw(view, 'money', m, 260); if (z > 1) { const [X, Y] = spot(h, z); rocket(X, Y, z === 3 ? .2 : .13, 0); view.dim = Math.max(view.dim, .35); } view.cheer = 1; tw(view, 'cheer', 0, 1200, line); }));
    w += r.hit.length * step + 200;
    later(w, () => { if (quiet) { flat(); events = []; quiet = false; halt = true; bits = []; bursts = []; walkers = []; shells = []; comers = []; view.money = s.money; view.income = r.total; view.life = view.hour = 1; } gala(e, stars); }); tell();
  }
  const RICH = [.4, .55, .8, 1], BEAT = [2600, 5400, 8500], WORD = ['大家靜靜地看天燈升上去', '街上熱鬧起來了！', '大熱鬧！', '超級熱鬧！'], NEXT = ['', '大家就會出來一起慶祝', '動物、三角旗和彩紙都會來', '會有大驚喜飛過小鎮'];
  let risen = [], tagAt = 0, fxAt = [null, null, null], pace = 1, again = 0;
  let openAt = 0;
  function gala(e, stars) {
    phase = 'show'; cheerAt = null; acts.clear(); openAt = now; washAt = e; path = []; view.wash = 0; view.hero = 0; view.cheer = 1; view.fest = 0; risen = []; tw(view, 'cheer', 1, 1); tw(view, 'wash', s.n * 60 * 1.7, calm ? 200 : 1500, inOut); snd('wash'); buzz([30, 40, 30, 40, 80]); tw(view, 'party', 1, 1900, inOut, 150); tw(view, 'pull', 1, 1900, inOut, 350); tw(view, 'hud', 0, 600, inOut, 250); tw(view, 'dim', .8, 1200, line, 900); tw(view, 'aud', 1, 1000, out3, 1100);
    const wide = W > H ? 1.5 : 1, C = HUES, go = (at, n, y0, y1, r, o = {}) => { const m = Math.round(n * wide); for (let i = 0; i < m; i++) { const x = .5 + (((i * 5 + n) % m + .5) / m - .5) * .8; rocket(x, mix(y0, y1, (i * 7 % 5) / 4), r * (.88 + .24 * (i % 2)), at + i * (o.gap || 210), { c: C[(i * 3 + n) % 7], c2: C[(i * 2 + n + 3) % 7], k: o.k || ['peony', 'ring', 'peony'][i % 3] }); } };
    const F = window.StarFx, HIT = [], Q = k => calm ? 1500 : F.land('mix', k); pace = again && !calm ? 1.35 : 1; fxAt = [null, null, null];
    for (let k = 0, at = again ? 750 : 1300; k < stars; k++) { const L = calm ? 300 : F.lead('mix', k) / pace, hit = HIT[k] = calm ? BEAT[k] : at + L, end = k === stars - 1; at = hit + Q(k) + (again ? 450 : 800);
      later(hit - L, () => { fxAt[k] = now + L; if (calm) snd('medal', k); else snd('starfx', F.kindOf('mix', k), k, L, Q(k), 1 / pace); }); if (!calm) later(hit - [420, 520, 1100][k] / pace, () => tw(view, 'dim', 1, 350, line));
      later(hit, () => { risen.push(now + Q(k) - 380); tw(view, 'fest', k + 1, calm ? 300 : 260, out3); tw(view, 'dim', [.62, .48, .32][k], 200, line); buzz([[40], [30, 40, 60], [50, 30, 90, 40, 160]][k]); crowdIn([8, 12, 16][k], 0); if (!calm) { view.shake = [4, 6, 9][k]; tw(view, 'shake', 0, [420, 520, 700][k], out3); } });
      if (!calm) { later(hit + Q(k), () => { view.shake = [1.5, 2, 3][k]; tw(view, 'shake', 0, 260); }); if (end && k < 2) rocket(.5, .27, [.2, .28][k], hit + Q(k) + 300, { k: 'heart', c: 'pink', c2: 'gold', life: 2100 }); } }
    if (calm) { [.13, .18, .26, .32].slice(0, stars + 1).forEach((r, n) => rocket([.5, .32, .68, .5][n], [.3, .27, .27, .25][n], r, 1800 + n * 2600, { last: n === 3 })); later([5200, 6400, 9000, 12400][stars], () => finish(stars)); return; }
    if (!stars) { rocket(.5, .3, .12, 1900, { k: 'ring', c: 'gold', c2: 'pink' }); rocket(.3, .34, .1, 3300, { k: 'ring', c: 'gold' }); rocket(.7, .33, .1, 4500, { k: 'ring', c: 'pink' }); later(6900, () => finish(0)); return; }
    go(HIT[0] + 420, 3, .35, .27, .14, { gap: stars > 1 ? 260 : 400 }); if (stars < 2) { rocket(.3, .3, .16, HIT[0] + 2300, { c: 'gold', c2: 'red' }); rocket(.7, .28, .16, HIT[0] + 2700, { c: 'teal', c2: 'gold' }); }
    if (stars > 1) { const t = HIT[1] + 420; go(t, 5, .36, .2, .23, { gap: stars > 2 ? 150 : 240 }); if (stars < 3) { rocket(.22, .3, .27, t + 1300, { k: 'willow', c: 'gold' }); rocket(.78, .3, .27, t + 1400, { k: 'willow', c: 'gold' }); go(t + 2000, 3, .4, .22, .22, { gap: 260 }); } }
    if (stars > 2) {
      const t = HIT[2] + 720; rocket(.5, .27, .36, t, { k: 'heart', c: 'pink', c2: 'gold', life: 2300 }); go(t + 900, 5, .42, .16, .27, { gap: 150 }); go(t + 2200, 6, .44, .13, .33, { gap: 120 }); rocket(.24, .3, .2, t + 3300, { k: 'heart', c: 'red', c2: 'pink', life: 2000 }); rocket(.76, .3, .2, t + 3420, { k: 'heart', c: 'pink', c2: 'gold', life: 2000 });
      rocket(.18, .3, .38, t + 3900, { k: 'willow', c: 'gold' }); rocket(.82, .3, .38, t + 4020, { k: 'willow', c: 'gold' }); rocket(.5, .32, .7, t + 4600, { c: 'gold', c2: 'pink', last: 1, pow: .34, life: 3300 }); rocket(.5, .32, .44, t + 4630, { k: 'heart', c: 'pink', c2: 'red', life: 2900, loud: 0 }); rocket(.25, .5, .26, t + 5000, { c: 'teal' }); rocket(.75, .5, .26, t + 5120, { c: 'violet' });
      later(t + 3000, () => { tw(view, 'hero', 1, 1000, out3); }); later(t + 5400, () => { view.shake = 5; tw(view, 'shake', 0, 700); }); later(t + 5700, () => snd('cheer')); if (FULL && store.pets.tux) later(t + 5300, () => { toast = { t0: now, pet: 'tux', mood: 'happy', keep: 1, title: '襪子笑了！', text: '「……喵。」（就一下下而已。）' }; });
    }
    later(HIT[stars - 1] + [4500, 5000, again ? 7300 : 8300][stars - 1], () => finish(stars));
  }
  function finish(stars) { phase = ''; view.hero = 1; view.fest = stars; tw(view, 'hud', 1, 700, out3); tw(view, 'dim', [.42, .36, .28, .18][stars], 900, line); tw(view, 'aud', 0, 600, inOut); endCard(stars, true); }
  let crowd = 1, encoreAt = 0;
  function endCard(n = got[0] + got[1] + got[2], live) {
    mode = 'end'; lock = false; view.wash = -1; view.party = 1; view.pull = 1; view.life = 1; view.hour = 1; view.pop = 0; crowd = RICH[n]; if (!live) { view.fest = n; view.hud = 1; view.dim = [.42, .36, .28, .18][n]; view.aud = 0; } encoreAt = now + 700; if (!calm) { view.cheer = 1; tw(view, 'cheer', .45, 6000, line, 1500); } tw(view, 'pop', 1, 1300, line); if (live && n) later(300, () => snd('star', n - 1));
    const miss = [0, 1, 2].filter(i => !got[i]).map(i => P[i].who).filter((w, i, a) => a.indexOf(w) === i); card = { title: [`${LV.name}乾淨了`, `${LV.name}醒過來了`, `${LV.name}好熱鬧`, `人人想住${LV.name}`][n], stars: n, more: n < 3 && miss.length ? 1 : 0, sub: n < 3 && miss.length ? `下次幫${miss[0]}完成願望，${NEXT[n + 1]}` : `${LV.name}住了 ${folks()} 人` + (Object.keys(store.marks).length ? `，收集了 ${Object.keys(store.marks).length} 座地標` : ''), ...(lv < LVS.length - 1 ? { go: 'nextlv', label: `下一條街：${LVS[lv + 1].name}` } : { go: 'town', label: '看我的小鎮' }), go2: lv < LVS.length - 1 ? 'town' : 'replay', label2: lv < LVS.length - 1 ? '看小鎮' : '再玩一次' }; tell();
  }
  function tell() { const L = P[s.stage]; say.textContent = mode === 'end' ? `整關完工，${got[0] + got[1] + got[2]} 顆星，總共賺了 ${s.money} 元。` : `${STAGE[s.stage]}，第 ${Math.min(s.t + 1, s.strokes)} 筆，共 ${s.strokes} 筆。每筆收入 ${T.income(s)}，存款 ${s.money}。${L.who}的願望：${L.wish}。`; }
  const add = b => { if (!quiet && bits.length < 170) bits.push({ t0: now + (b.wait || 0), ...b }); };
  function suds(i, n) { if (calm) return; for (let k = 0; k < n; k++) { const a = Math.random() * 6.28, r = 8 + Math.random() * 22; add({ type: 'bubble', x: V.cx(i) + Math.cos(a) * r, y: V.cy(i) + Math.sin(a) * r, vx: Math.cos(a) * 12, vy: -20 - Math.random() * 30, r: 2.4 + Math.random() * 3.6, life: 500 + Math.random() * 500 }); } }
  const num = (x, y, text, big) => add({ type: 'num', x: (m => clamp(x, 15 + m, 15 + s.n * 60 - m))(big ? Math.max(45, String(text).length * (big === 2 ? 15 : 11)) : 45), y: Math.max(178, y), vx: 0, vy: -24, text, big, life: big === 2 ? 1700 : big ? 1300 : 950 });
  const heart = (i, wait) => add({ type: 'heart', x: V.cx(i) + (Math.random() - .5) * 26, y: V.foot(i) - 40, vx: (Math.random() - .5) * 16, vy: -34, r: 5, life: 1200, wait });
  function coins(x, y, n) { for (let k = 0; k < n; k++) add({ type: 'coin', x: x + (Math.random() - .5) * 22, y, a: (Math.random() - .5) * 90, life: 560, wait: k * 55, n: k }); }
  function pay(wait, gain, big1) { later(wait, () => { let n = 0; disp.forEach((c, i) => { if (c.b == null || (c.z && c.of !== i)) return; const big = c.z || 0; if (n > 5 || !big && Math.random() > .3) return; n++; coins(big ? V.bigX(i, big) : V.cx(i), big ? V.bigY(i, big) - big * 40 : V.foot(i) - 26, big ? 2 : 1); }); if (gain) num(V.cx(s.n * s.n >> 1), big1 ? 188 + s.n * 60 - 40 : 210, `每筆 ${gain > 0 ? '+' : ''}${gain}`, gain > 9); }); }
  function parade(p, wait) { if (calm) return; const n = 1 + Math.round(view.life * 3), way = [...p].reverse(), step = clamp(900 / way.length, 130, 240); for (let k = 0; k < n; k++) walkers.push({ way, t0: now + wait + k * 95, step, v: (p[0] * 7 + k * 11) % 60, lan: k % 2 === 1 && view.hour > .5, cart: k === 3 && view.life > .35, dy: (k % 3 - 1) * 7 }); }
  const walkView = () => walkers.map(w => { const t = (now - w.t0) / w.step, m = w.way.length - 1; if (t < 0 || t > m) return null; const a = Math.min(m - 1, t | 0), f = t - a; return { x: mix(V.cx(w.way[a]), V.cx(w.way[a + 1]), f), y: mix(V.cy(w.way[a]), V.cy(w.way[a + 1]), f) + 24 + w.dy, hop: Math.abs(Math.sin(now / 95 + w.v)) * (4 + view.life * 3), d: Math.sign(V.cx(w.way[a + 1]) - V.cx(w.way[a])) || (w.v % 2 ? 1 : -1), v: w.v, lan: w.lan, cart: w.cart }; }).filter(Boolean);
  function drawBits(k) {
    for (const b of bits) { const t = now - b.t0; if (t < 0 || b.type === 'coin') continue; const u = t / b.life, x = b.x + (b.vx || 0) * t / 1000, y = b.y + (b.vy || 0) * t / 1000; k.save(); k.globalAlpha = clamp((1 - u) * 2.4);
      if (b.type === 'bit') { k.globalAlpha = clamp((1 - u) * 3); k.translate(x + Math.sin(t / 260 + b.c) * 9, y + (b.g || 0) * t * t / 2e6); k.rotate(t / 240 + b.c * 2); k.fillStyle = ['#ef6d5a', '#ffd34f', '#4fc3b0', '#7f8cf0', '#ff9fc0'][b.c]; k.fillRect(-b.r, -b.r * .55, b.r * 2, b.r * 1.1); k.restore(); continue; }
      if (b.type === 'petal') { k.translate(x + Math.sin(t / 300 + b.c) * 8, y + (b.g || 0) * t * t / 2e6); k.rotate(t / 320 + b.c * 2); k.fillStyle = ['#ffb3cb', '#ffd9e4', '#a5dc77', '#ff9434', '#f2673c', '#ffd34f'][b.c]; k.strokeStyle = 'rgba(150,70,100,.6)'; k.lineWidth = .8; k.beginPath(); k.ellipse(0, 0, 3.8, 2.4, 0, 0, 6.29); k.fill(); k.stroke(); k.restore(); continue; }
      if (b.type === 'tw') { k.globalAlpha = 1; V.twinkle(k, x, y, b.r * Math.sin(u * Math.PI), .3); k.restore(); continue; }
      if (b.type === 'db') { const e = u > .86 ? 1 + (u - .86) * 5 : Math.min(1, .5 + u * 5); k.globalAlpha = u > .86 ? (1 - u) / .14 : 1; k.translate(x + Math.sin(t / 150) * 4, y); k.scale(e, e); if (u <= .86) { V.kit.chip(k, b.d, 0, 1, 14); k.strokeStyle = b.d ? '#4a2a35' : '#fff'; k.lineWidth = 1.2; k.lineCap = 'round'; for (const q of [-2.8, 2.8]) { k.beginPath(); k.arc(q, 0, 1.5, 3.5, 5.9); k.stroke(); } k.beginPath(); k.arc(0, 1.4, 1.9, .3, 2.8); k.stroke(); } k.fillStyle = 'rgba(205,240,255,.28)'; k.strokeStyle = 'rgba(235,250,255,.95)'; k.lineWidth = 1.5; k.beginPath(); k.arc(0, 0, 13, 0, 6.29); k.fill(); k.stroke(); k.beginPath(); k.arc(0, 0, 9.4, 3.6, 4.5); k.lineWidth = 2.2; k.stroke(); k.restore(); continue; }
      if (b.type === 'bubble') { k.translate(x, y); A.bubble(k, 0, 0, b.r); } else if (b.type === 'num') { const z = (b.big === 2 ? 38 : b.big ? 25 : 18) * (u < .12 ? .6 + u / .12 * .5 : 1.1 - Math.min(.1, (u - .12) * .8)) / Math.max(.75, V.lay.K1 * .95); V.text(k, b.text, x, y, z, b.big ? '#ffd34f' : '#fff6e0', 'center', '#3a2b35'); }
      else if (b.type === 'heart') { const z = b.r * (1 + u * .4); k.fillStyle = '#ef6d5a'; k.beginPath(); k.moveTo(x, y + z); k.bezierCurveTo(x - z * 1.9, y - z * .2, x - z * .9, y - z * 1.4, x, y - z * .45); k.bezierCurveTo(x + z * .9, y - z * 1.4, x + z * 1.9, y - z * .2, x, y + z); k.fill(); } k.restore(); }
  }
  const HINT = [['', '擦過的每一格都蓋房子，最後一格最大', '房子也能擦過去，拆掉重蓋成同一種', '同一種排滿 2x2，進村莊就會合成大樓', '從哪一種開始擦，就全部蓋成那一種', '還剩一筆，排滿 2x2 了嗎？'],
    ['', '同一種 2x2 會合成大樓，付兩倍的錢', '點一格看看，箭頭會告訴你能往哪裡滑', '最後一格的房子最大，收在大樓裡最好', '同一種排滿 3x3，進城市就會變成高樓', '房子和 2x2 大樓都能拆掉重蓋', '先排好 3x3，進城市一口氣長高', '最後一筆，進城市前再排一次'],
    ['', '擦掉髒污，停在同種的 3x3 上，大樓會長高', '3x3 付五倍，而且不會被擦掉', '大掃除可以擦十格，先想好剩哪些髒污', '下一筆就是大掃除', '大掃除：什麼都擦得過，碰到的都開幕']];
  function hint() { if (finger.down && cancel && SLANT) return '放手就取消，不會用掉筆數；滑回去可以接著擦'; if (finger.down && paused) return '滑回白色圓點那一格，接著擦'; if (note) return note; if (lesson && !finger.down && !path.length && !lock && now - lastTouch > 900) return TEACH[lesson.key](lesson); if (finger.down && path.length === 1) { const g0 = guide, x = explain(path[0]); guide = g0; return x; } if (pv && !pv.isLast) { if (tip && tip.soon) return `進${s.stage ? '城市' : '村莊'}，這塊就會合成${BIGN[tip.soon.z][tip.soon.k]}`; const lost = pv.broken.filter(b => !pv.joined.some(j => !j.m && j.cells.includes(b.r) && j.k === b.k))[0]; const mk1 = pv.joined.find(j => j.m); if (mk1) return `放手蓋成${MARKS[mk1.m].name}${lost ? `，會換掉一座${BIGN[2][lost.k]}` : '！'}`; if (lost) return `！放手會拆掉一座${BIGN[2][lost.k]}`; if (path.length === T.reach(s)) return `滿 ${T.reach(s)} 格，放手就蓋好`; return pv.raised != null ? '停在同種的大樓上，就會長高' : `放手蓋出 ${path.length} 棟${KIND[pv.kind]}`; } if (path.length && T.last(s)) return `還能擦 ${T.reach(s) - path.length} 格，放手後剩 ${s.c.filter((c, i) => c.d != null && !path.includes(i)).length} 格髒污`; const L = HINT[s.stage]; return (T.last(s) ? L[L.length - 1] : L[Math.min(s.t, L.length - 1)]) || `「${P[s.stage].line}」`; }
  function cellsView() { const live = path.length && !sown; return disp.map((c, i) => { if (c.z) return c.of === i ? [2, c.m || c.b, c.z, c.k, worth(i, c), c.up, c.ra] : [3]; if (c.b != null) return [1, c.b, c.v, vid(i), live && pops[i] && path.includes(i) ? pops[i].v : c.k]; return c.d != null ? [0, c.d] : null; }); }
  const worth = (i, c) => { let a = 0; for (let y = 0; y < c.z; y++) for (let x = 0; x < c.z; x++) a += disp[i + y * s.n + x].v || 0; return a * (c.z === 3 ? 5 : c.m ? 3 : 2); };
  const riseOf = i => { const b = bump[i]; let v = b ? 1 + Math.sin(b.v * 9) * b.v * .13 : 1; if (view.zoom < 1) v *= 1 + .1 * Math.sin(clamp(view.zoom * 2.2 - (i % 5) * .12) * Math.PI); return v; };
  function demoNow() {
    const idle = mode === 'play' && !finger.down && !lock && !acts.lead && !dialog && !s.over && now - lastTouch > 900 && !guide1(); const o = { near: knows('four') && mode === 'play' && !lock && !finger.down ? near : null }; if (!lesson || !idle || now - lastTouch < 1300) return o;
    const u = ((now - lastTouch - 1300) % 3600) / 3600, l = lesson; o.demoShow = { path: l.path, b: l.b, up: l.up, p: clamp((u - .06) / .42), a: clamp(u * 14) * clamp((1 - u) * 9), res: l.res, r: clamp((u - .52) / .14) }; return o;
  }
  function demoLit() {
    if (!SLANT || !lesson || finger.down || !/^(row|slant|kind|single)$/.test(lesson.key)) return null; const d = demoNow().demoShow; if (!d || d.a <= 0) return null; if (!lesson.lit) { const r = reachOf([lesson.path[0]]); lesson.lit = { on: [...new Set([...r.on, lesson.path[0], ...lesson.path.filter(i => s.c[i].d != null)])].sort((a, b) => a - b), next: lesson.path.filter(i => s.c[i].d == null), main: [], keep: r.keep }; } return { ...lesson.lit, a: d.a * .85 };
  }
  function word() { const n = risen.length, t = n ? now - risen[n - 1] - 380 : now - openAt - 2000, z = got[0] + got[1] + got[2]; if (!n && z || t < 0) return {}; return { word: WORD[n], big: n > 1, wp: calm ? 1 : clamp(t / 320), wa: n === z ? clamp(t / 160) : clamp(t / 160) * clamp((1900 - t) / 400) }; }
  const guide1 = () => guide && now - guide.t0 < 2600;
  function model() {
    const L0 = P[s.stage], TH = !s.over && (soft && L0.then ? now < softT ? L0.then : { pet: L0.then.pet, folk: L0.then.folk, more: 1, need: 1, wish: '再排一塊 3x3，城市就有高樓', count: (z, U) => U.ready(z).filter(j => j.z === 3).length } : then()), L = TH ? { ...TH, id: TH.folk != null ? TH.folk : 'pet:' + TH.pet, wish: soft && !TH.more ? `${TH.name}搬來了，謝謝你！` : TH.wish } : L0, fin = T.last(s) || (s.over && s.final), have = TH && soft && !TH.more ? L.need : pv && !fin ? L.count(pv.state, T) : L.count(s, T), burst = bursts.filter(b => b.t < 1), live = path.length && !sown && !cancel, sp = finger.down && path.length ? [...V.toBoard(finger.x, finger.y), view.sponge] : null;
    return { amb, hush: acts.hush, pose, cheerAt, sq: { q: sq.q, l: sq.l, sp: sq.sp, joy: now < sq.joy ? 1 : 0 }, stage: s.stage, hour: view.hour, life: view.life, now, calm, soon, tagA: finger.down || !path.length && now - tagAt < 0 ? 1 : clamp((3200 - (now - tagAt)) / 600), hero: view.hero, cells: cellsView(), dirt: live ? s.c.map(c => c.b != null ? [1] : c.d != null ? [0, c.d] : null) : null, path: cancel ? [] : path, pale: cancel ? path : null, hook: !cancel && paused && finger.down ? path[path.length - 1] : null, lit: lit && litA ? { ...lit, a: litA } : demoLit(), fade: thin, keep: lit && lit.keep, quit: SLANT && X.u > 0 ? { u: X.u, top: X.top, g: X.g, ring: X.ring, say: cancel ? '放手就取消' : TIPX() ? '拉到這裡取消' : null } : null, wipe: view.wipe, sown, foam: view.foam, sponge: sp && [sp[0] + 3, sp[1] + 6, sp[2], 1 - .5 * X.g], big2: T.last(s), join: live ? ghost : null, ready: live && fin && pv ? pv.hit.filter(h => s.c[h].z).map(h => ({ i: h, z: s.c[h].z })) : live && tip && tip.soon ? [...ready, bigOf(tip.soon)] : mode === 'play' && !s.over ? ready : null, tip: finger.down ? tip : null, ...(finger.down && path.length && mode === 'play' && cancel ? {} : finger.down && path.length && mode === 'play' ? { near, steps: steps(path), stepA: clamp((now - lastTouch - (path.length > 1 ? 170 : 0)) / 160) * (path.length > 1 ? .8 : 1), stop: path.length === 1 && !steps(path).length ? path[0] : null } : guide && mode === 'play' && now - guide.t0 < 2600 && !s.over ? { steps: steps([guide.i]), stepA: clamp((2600 - (now - guide.t0)) / 300) * clamp((now - guide.t0) / 200 + (guide.t0 > now ? 0 : .01)), stop: guide.stop && now >= guide.t0 ? guide.i : null } : {}),
      burst, rise: riseOf, cheer: view.cheer, walkers: walkView(), zoom: view.zoom, from, pulls, ...demoNow(), dim: view.dim, fest: view.fest, still: calm, medal: phase === 'show' && now - openAt > 700 ? { fx: { take: 'mix', calm, a: clamp((now - openAt - 700) / 500), at: fxAt.map(t => t == null ? null : now < t && !calm ? (now - t) * pace : now - t) }, a: 1, at: [], ...word() } : null, hudA: view.hud, aud: view.aud, beam: view.beam, shells, people: view.people, peopleBump: view.peopleB, res: FULL ? resHere() : null, arrive: comers.map(c => ({ ...c, u: (now - c.t0) / c.ms })), shake: view.shake, party: view.party, pull: view.pull, crowd, wash: view.wash >= 0 ? { i: washAt, r: view.wash } : null, bits: drawBits, over,
      kinds: s.kinds, marks: s.stage >= s.from ? s.marks.map(m => ({ id: m[0], a: m[1], b: m[2], name: MARKS[m[0]].name, open: !s.gate || !!s.mopen, on: (pv ? pv.state : s).built.includes(m[0]) })) : [], toast: toast && now < toast.t0 + 4200 && now > toast.t0 && (mode === 'play' || toast.keep && mode === 'end') && !finger.down ? { ...toast, u: (now - toast.t0) / 4200 } : null,
      hud: { income: view.income, next: pv && pv.total !== pv.before ? pv.total : null, money: view.money, t: s.t, of: s.strokes, tank: T.last(s) ? { n: T.reach(s), used: path.length } : null, who: L.id, wish: L.wish, need: L.need, have, left: L.left, act: pv && !pv.isLast ? pv.kind : path.length === 1 && !T.last(s) ? T.kindOf(s, path) : -1, bigs: T.bigs(pv ? pv.state : s), hint: hint(), bump: view.bump, coin: view.coin, sound: S.on, dia: SLANT ? store.dia : null, menu: FULL }, dia: s.dia, card: card && { ...card, pop: view.pop } };
  }
  function seg(k, y, t, a, b, on) {
    V.text(k, t, 40, y + 20, 16, '#fff3dc', 'center'); [a, b].forEach(([id, l], i) => { const x = 68 + i * 142, sel = (i === 0) === !!on; V.buttons.push({ id, x: V.lay.CX + x * V.lay.SK, y: y * V.lay.SK, w: 136 * V.lay.SK, h: 42 * V.lay.SK }); A.rr(k, x, y, 136, 40, 20); k.fillStyle = sel ? '#ffd34f' : 'rgba(255,247,230,.2)'; k.fill(); k.strokeStyle = sel ? '#b98a1e' : 'rgba(255,247,230,.6)'; k.lineWidth = 2; k.stroke(); V.text(k, l, x + 68, y + 21, 16.5, sel ? '#3a2b35' : '#fff7e6', 'center'); });
  }
  function over(k) {
    const L = V.lay, z = L.SK, coinTo = [L.CX + 330 * z, 38 * z]; for (const b of bits) { if (b.type !== 'coin') continue; const t = (now - b.t0) / b.life; if (t < 0 || t > 1) continue; const [x, y] = V.fromBoard(b.x, b.y), e = t * t * (3 - 2 * t); V.coin(k, mix(x, coinTo[0], e) + Math.sin(t * Math.PI) * b.a * z, mix(y, coinTo[1], e) - Math.sin(t * Math.PI) * 34 * z, (8.4 - 2 * t) * z); }
    k.save(); k.translate(L.CX, 0); k.scale(z, z); const mid = (L.SY + L.SB * .42) / z, w = L.W / z, h = L.H / z;
    if (view.banner > 0 && view.banner < 1 && mode === 'play') { const u = view.banner, a = clamp(u * 7) * clamp((1 - u) * 5), s0 = 1 + .5 * Math.exp(-u * 16), last = T.last(s); k.globalAlpha = a * .82; k.fillStyle = s.stage === 0 ? '#fff7e6' : '#fff2d8'; k.fillRect(-L.CX / z, mid - 46, w, 92); k.fillStyle = '#ef6d5a'; k.fillRect(-L.CX / z, mid - 46, w, 4); k.fillRect(-L.CX / z, mid + 42, w, 4); k.globalAlpha = a; k.save(); k.translate(195, mid - 9); k.scale(s0, s0); V.text(k, last ? '大掃除！' : s.stage ? STAGE[s.stage] : LV.name, 0, 0, 40, '#3a2b35', 'center'); k.restore(); V.text(k, last ? '碰到的大樓，都再付兩次錢' : s.stage && s.marks.length && s.stage === 1 ? `完成願望，就能蓋${s.marks.map(m => MARKS[m[0]].name).join('、')}` : ['擦出第一批房子', '2x2 合成大樓', '3x3 變成超高大樓，還能加高'][s.stage], 195, mid + 25, 16, '#8a5a4a', 'center'); k.globalAlpha = 1; }
    if (phase === 'show' && now - openAt > 600) { k.globalAlpha = .75 * clamp((now - openAt - 600) / 600); V.text(k, '點一下跳過', 195, 26, 14, '#fff3dc', 'center', 'rgba(20,22,58,.7)'); k.globalAlpha = 1; }
    if (mode === 'title' || dialog) { k.globalAlpha = mode === 'title' ? .5 : .55; k.fillStyle = '#1c2440'; k.fillRect(-L.CX / z, 0, w, h); k.globalAlpha = 1; }
    if (mode === 'title') { const y = h * (SLANT && h < 660 ? .2 : .27), y2 = SLANT ? Math.max(h * .52, y + 186) : h * .52, run = store.run && !s.over && (s.t || s.stage) || s.over; '擦出一座小鎮'.split('').forEach((c, i) => V.text(k, c, 195 + (i - 2.5) * 55, y + Math.sin(now / 420 + i * .7) * 5, 52, i < 2 ? '#8fe0ff' : i < 4 ? '#ffd34f' : '#ffb199', 'center', '#2a2440')); V.text(k, '從一片荒地，擦成熱鬧的城市', 195, y + 56, 18, '#fff3dc', 'center'); V.btn(k, 'start', 75, y2, 240, 62, run ? `繼續：${LV.name}・${STAGE[s.stage]}` : lv ? `開始：${LV.name}` : '開始擦', 0, 26); if (run) V.btn(k, 'new', 95, y2 + 82, 200, 48, '從荒地重來', 1, 19); const dn = Object.keys(store.done).length; if (dn) V.btn(k, 'town', 95, y2 + (run ? 146 : 82), 200, 48, '我的小鎮', 1, 19); if (SLANT) { const y1 = y2 - 104; seg(k, y1, '走法', ['dia1', '斜的也能走'], ['dia0', '只走直橫'], store.dia); seg(k, y1 + 50, '街道', ['sz1', '3→5→7 格'], ['sz0', '5→6→7 格'], store.sz); } }
    if (mode === 'title' && window.TOWN_REAL) V.text(k, '樂器錄音：Versilian Studios', 195, h - 16, 12.5, 'rgba(255,243,220,.85)', 'center');
    if (dialog) { const y = h * .4; A.rr(k, 35, y - 70, 320, 236, 24); k.fillStyle = '#fff7e6'; k.fill(); V.text(k, '從荒地重新開始？', 195, y - 34, 22, '#3a2b35', 'center'); V.text(k, '現在這條街不會留下來', 195, y - 4, 16, '#6b5a5c', 'center'); V.btn(k, 'no', 52, y + 30, 138, 50, '繼續玩', 0, 19); V.btn(k, 'yes', 202, y + 30, 138, 50, '重新開始', 1, 19); V.btn(k, 'town', 95, y + 94, 200, 48, '我的小鎮', 1, 19);  }
    k.restore();
  }
  let cap = Math.min(2, window.devicePixelRatio || 1), lower = 0, slow = 0, seen = 0, lastDraw = 0;
  function size() { const r = cv.getBoundingClientRect(); W = Math.max(260, r.width); H = Math.max(300, r.height); D = cap; const w = Math.round(W * D), h = Math.round(H * D); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } V.setD(D); V.setOff(offs(s.stage)); V.layout(W, H, s.n); if (V.fresh) V.fresh(); }
  let idles = 0;
  function warm() { if (!jobs) { jobs = []; const KS = [...new Set(LV.kinds.flat())]; for (const l of [1, 5, 2, 3, 4]) for (const b of KS) for (let v = 0; v < 3; v++) jobs.push([b, l, v]); for (let w = 0; w < 3; w++) for (const b of KS) { jobs.push([b, 22, 0, w]); if (w < 2) jobs.push([b, 23, 0, w]); } jobs.push(...V.outer()); } if (s.stage && !first3) { first3 = 1; jobs.sort((a, b) => (b[1] === 23) - (a[1] === 23)); } if (s.stage === 2 && soonT !== s.t) { soonT = s.t; s.c.forEach((c, i) => { if (c.z === 3 && c.of === i) { const u = Math.min(3, c.up || 0); const w = V.look(i, 3); jobs.push([c.b, 23, Math.min(3, u + 1), w], [c.b, 23, Math.min(5, u + 2), w]); } }); } while (jobs.length) { const j = jobs.shift(); if (!V.has(...j)) { if (V.bake(...j) === false) jobs.unshift(j); return; } } }
  function frame(t) {
    const dt = t - now; now = t; if (document.hidden) return; feel(dt);
    const moving = finger.down || tweens.length || events.length || bits.length || shells.length || comers.length || pressed || acts.n || V.showing() || talking(); if (!moving && lower) { lower = 0; cap = cap > 1.5 ? 1.5 : 1.25; size(); } if (!moving && t - lastDraw < 30) { if (!finger.down) warm(); return; }
    const due = events.filter(e => e.t <= now); if (due.length) { events = events.filter(e => e.t > now); due.sort((a, b) => a.t - b.t).forEach(e => e.fn()); }
    for (const q of [...tweens]) { if (now < q.t0) continue; if (q.from == null) q.from = q.o[q.k]; const u = q.ms <= 0 ? 1 : clamp((now - q.t0) / q.ms); q.o[q.k] = q.from + (q.to - q.from) * q.ease(u); if (u >= 1) { q.o[q.k] = q.to; const i = tweens.indexOf(q); if (i >= 0) tweens.splice(i, 1); q.done && q.done(); } }
    for (const b of bits) if (b.type === 'coin' && !b.rang && now - b.t0 > b.life) { b.rang = 1; snd('coin', b.n); view.coin = 1; tw(view, 'coin', 0, 260); } bits = bits.filter(b => now - b.t0 < b.life); bursts = bursts.filter(b => b.t < 1); walkers = walkers.filter(w => now - w.t0 < w.step * w.way.length); shells = shells.filter(f => now - f.t0 < f.rise + f.life); comers = comers.filter(c => now - c.t0 < c.ms);
    if (mode === 'end' && !document.hidden && now > encoreAt && !dialog) { const n = Math.round(view.fest); encoreAt = now + (calm ? 3600 : [4200, 2300, 1500, 900][n] * (1 + Math.random() * .6)); rocket(.16 + Math.random() * .68, .12 + Math.random() * .2, [.09, .12, .17, .22][n] + Math.random() * [.02, .05, .08, .12][n], 0, { loud: 0, ...(n > 2 && Math.random() < .35 ? { k: 'heart', c: 'pink', c2: 'gold', life: 2000 } : n ? {} : { k: 'ring', c: 'gold', c2: 'pink' }) }); }
    if (finger.down) S.scrub(0, view.hour > .6); S.mood(view.life, view.party, view.hour, view.fest);
    if (!finger.down && !lock) think(); if (cv.width !== Math.round(W * D)) size(); g.setTransform(D, 0, 0, D, 0, 0); booking ? (book.draw(g, now), 0) : FULL && mode === 'title' ? tale.home(g, now) : (FULL && window.Title && Title.free(), V.draw(g, model())); if (tale) { if (tale.menu) tale.panel(g, now); if (tale.on) { tale.talk(g, now); lastTouch = now; } } V.trim(); lastDraw = t; if (mode === 'card' && !booking && !finger.down) { if (++idles % 3 === 0) warm(); }
    else if (!moving && !lock && !booking && mode !== 'title' && t - lastTouch > 500 && ++idles % 4 === 0) warm();
    if (dt > 4 && dt < 200 && mode !== 'title') { seen++; if (dt > 27) slow++; if (seen >= 90) { if (slow > 45 && cap > 1.25) lower = 1; seen = slow = 0; } }
  }
  let sized = null; const resize = () => { clearTimeout(sized); sized = setTimeout(() => { if (finger.down) up({ type: 'pointercancel', pointerId: finger.id }); size(); }, 60); }; addEventListener('resize', resize); addEventListener('orientationchange', resize);
  addEventListener('pagehide', write); document.addEventListener && document.addEventListener('visibilitychange', () => { if (document.hidden) { if (finger.down) up({ type: 'pointercancel', pointerId: finger.id }); write(); } lastTouch = now; seen = slow = 0; });
  function boot(old) {
    if (window.Folk) setTimeout(window.Folk.load, 60); if (store.mute && S.on) S.toggle(); const r = unpack(old && old.run ? old.run : store.run); if (r) { got = r.got; soft = r.soft; begin(r.s); if (s.over) { card = null; } mode = 'title'; } else { setLevel(store.done[store.lv] && store.lv < LVS.length - 1 ? store.lv + 1 : store.lv); got = [0, 0, 0]; begin(T.create(q0, 0, null)); mode = 'title'; } if (old && old.mode && old.mode !== 'title') { mode = 'play'; if (s.over) roundCard(); }
    const loop = t => { requestAnimationFrame(loop); frame(t); }; requestAnimationFrame(loop);
  }
  if (document.fonts && document.fonts.load) document.fonts.load('20px "Huninn"', '擦出一座小鎮').catch(() => { });
  V.loadPics();
  if (window.TOWN_REAL) setTimeout(() => { const get = (f, then) => { const q = document.createElement('script'); q.src = f; q.async = true; if (then) q.onload = q.onerror = then; document.head.appendChild(q); }; get('kit.js', () => get('music.js')); }, 400);
  boot();
}
