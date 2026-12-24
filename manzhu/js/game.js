// 規則：抽選、聽牌、大獎流程、連莊加倍、裝桶。不碰畫面和聲音，只丟事件出去。
export const SYMBOLS = ['湯', '豚', '鴨', '奶', '橘', '桶'];   // 對應 art/sym-0..5
export const SHOT = { normal: 3.2, fever: 5, feverHold: 11 };   // 每秒打幾顆
export const PAY = { start: 4, side: 2 };
export const ODDS = { normal: 1 / 20, hot: 1 / 7, hotSpins: 7, pityFrom: 26, firstPityFrom: 7 };
export const BUCKET = 500, TUB_CAP = 2900, START_BALLS = 1000;

// 八種大獎。pour 基本倒幾顆、secs 大閘門開幾秒、per 進大閘門一顆給幾顆、lead 倒珠前的演出秒數、size 份量、tint 珠子顏色代號
export const KINDS = {
  duck: { sym: 2, name: '鴨鴨湯', pour: 900, secs: 9, per: 8, size: 1, lead: .35, tint: 4 },
  milk: { sym: 3, name: '牛乳湯', pour: 960, secs: 9, per: 8, size: 1, lead: .95, tint: 2 },
  orange: { sym: 4, name: '爆橘湯', pour: 1000, secs: 9, per: 8, size: 1, lead: .8, tint: 3 },
  bucket: { sym: 5, name: '疊桶湯', pour: 1100, secs: 9, per: 8, size: 1, lead: .45, tint: 0 },
  boss: { sym: 1, name: '豚王湯', pour: 2000, secs: 12, per: 10, size: 2, lead: .95, tint: 0 },
  full: { sym: 0, name: '滿湯', pour: 4000, secs: 15, per: 12, size: 3, lead: 0, tint: 0 },
  gold: { sym: 0, name: '金月湯', pour: 8000, secs: 17, per: 16, size: 4, lead: 1.1, tint: 1 },
  wave: { sym: 0, name: '珠海嘯', pour: 12000, secs: 17, per: 16, size: 5, lead: 1.7, tint: 0 },
};
export const KIND_IDS = Object.keys(KINDS);
const SMALL = [0, 0, 'duck', 'milk', 'orange', 'bucket'];

// 花木桶買的擴建。cost(目前等級)
export const UPS = {
  gate: { name: '水門', max: 15, cost: l => Math.round(5 * 2.05 ** l) },
  big: { name: '大閘門', max: 12, cost: l => Math.round(8 * 2.15 ** l) },
  boiler: { name: '鍋爐', max: 10, cost: l => Math.round(11 * 2.6 ** l) },
  shot: { name: '發射機', max: 8, cost: l => Math.round(8 * 2.4 ** l) },
  hot: { name: '保溫蓋', max: 5, cost: l => Math.round(30 * 4 ** l) },
  luck: { name: '招財豚', max: 8, cost: l => Math.round(18 * 2.7 ** l) },
};
export const FX = {
  pour: l => 1.22 ** l, per: l => 1.16 ** l, secs: l => l * .4, step: l => .5 * (1 + .16 * l), shot: l => 1 + .07 * l, hot: l => l, luck: l => 1 + .14 * l,
};
// 大閘門連進的顆數 → 倍率
export const GATE_LV = [[0, 1], [15, 2], [35, 3], [60, 4], [95, 5]];
export const chainMult = (c, step = .5) => Math.round((1 + step * Math.max(0, c - 1) ** 1.25) * 2) / 2;
// 這一輪贏的珠子越多，珠海越高（公分）
export const seaHeight = w => w < 1800 ? 0 : Math.min(80, 8.6 * Math.log2(w / 1800) + 2);

const STOP = [0.95, 1.35, 1.75];
const pick = (rng, w) => { let t = rng() * w.reduce((a, b) => a + b, 0); for (let i = 0; i < w.length; i++) if ((t -= w[i]) < 0) return i; return w.length - 1; };
const clamp = (t, a = 0, b = 1) => t < a ? a : t > b ? b : t;
const back = t => { const c = 1.9; return 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2; };
// 倒珠的節奏：0..1 的時間 → 0..1 的量
const CURVE = {
  bucket: u => .14 * clamp(u / .16) + .28 * clamp((u - .3) / .18) + .58 * clamp((u - .62) / .3),
  orange: u => .3 * clamp(u / .06) + .7 * clamp((u - .12) / .88) ** 1.2,
  wave: u => u < .3 ? .5 * (u / .3) ** 1.5 : .5 + .5 * (u - .3) / .7,
};
const JACK = ['hush', 'slam', 'charge', 'flood', 'fever', 'last', 'tally'];

export class Game {
  constructor(rng = Math.random, save = {}) {
    this.rng = rng; this.events = [];
    this.balls = save.balls ?? START_BALLS; this.buckets = save.buckets ?? 0;
    this.up = Object.fromEntries(Object.keys(UPS).map(k => [k, clamp(save.up?.[k] | 0, 0, UPS[k].max)]));
    this.best = save.best ?? 0; this.bestOne = save.bestOne ?? 0; this.bestChain = save.bestChain ?? 0; this.jackpots = save.jackpots ?? 0; this.bestSea = save.bestSea ?? 0; this.total = save.total ?? 0;
    this.kinds = Object.fromEntries(KIND_IDS.map(k => [k, save.kinds?.[k] | 0])); this.totalSpins = save.spins | 0;
    this.hold = 0; this.dry = save.dry | 0; this.mode = 'normal'; this.hotLeft = 0; this.chain = 0; this.chainWon = 0;
    this.phase = 'idle'; this.t = 0; this.spin = null; this.reel = [0, 2, 4]; this.lamps = 0; this.shotAcc = 0; this.pour = 0; this.combo = 0; this.won = 0; this.glv = 0; this.press01 = 0; this.demo = null; this.next = null;
  }
  emit(t, o = {}) { this.events.push({ t, ...o }); }
  get inJackpot() { return JACK.includes(this.phase); }
  get hotSpins() { return ODDS.hotSpins + FX.hot(this.up.hot); }
  get mult() { return chainMult(this.chain, FX.step(this.up.boiler)); }
  get nextMult() { return chainMult(this.chain + 1, FX.step(this.up.boiler)); }
  get odds() {
    if (this.mode === 'hot') return ODDS.hot; const from = this.jackpots ? ODDS.pityFrom : ODDS.firstPityFrom;
    return ODDS.normal + Math.max(0, this.dry - from) * 0.05;
  }
  gain(n, src) { this.balls += n; this.emit('pay', { n, src }); }
  buy(k) { const u = UPS[k], l = this.up[k]; if (l >= u.max || this.buckets < u.cost(l)) return false; this.buckets -= u.cost(l); this.up[k]++; this.emit('buy', { k, l: l + 1 }); return true; }

  // ---- 盤面丟進來的事件
  start() { this.gain(PAY.start, 'start'); if (this.hold < 4) { this.hold++; this.emit('hold', { n: this.hold }); } }
  side() { this.gain(PAY.side, 'side'); }
  gateBall() {
    if (this.phase !== 'fever' && this.phase !== 'last') { this.gain(2, 'side'); return; }
    this.combo++; const g = GATE_LV[this.glv + 1]; if (g && this.combo >= g[0]) { this.glv++; this.emit('gateup', { x: g[1] }); }
    const n = Math.round(this.per * GATE_LV[this.glv][1]); this.won += n; this.balls += n; this.emit('gateball', { n, combo: this.combo, x: GATE_LV[this.glv][1] });
    if (this.phase === 'fever' && this.rng() < 1 / 38) { const b = Math.round(this.pourTotal * .18 / 10) * 10; this.won += b; this.balls += b; this.emit('bonus', { n: b }); }
  }
  // 這一格要發射幾顆
  shots(dt, holding) {
    const fever = this.phase === 'fever'; this.holding = holding;
    if ((this.inJackpot && !fever) || (!holding && !fever)) { this.shotAcc = Math.min(this.shotAcc, 0.99); return 0; }
    this.shotAcc += dt * FX.shot(this.up.shot) * (fever ? (holding ? SHOT.feverHold : SHOT.fever) : SHOT.normal);
    let k = Math.floor(this.shotAcc); this.shotAcc -= k;
    if (!fever) { if (this.balls < k) { if (this.buckets > 0) { this.buckets--; this.balls += BUCKET; this.emit('unbucket'); } else { this.balls += 300; this.emit('treat'); } } this.balls -= k; }
    return k;
  }
  foul() { if (this.phase !== 'fever') this.balls++; }
  // 按一下：敲鈴，或在蓄水壓時多打一下
  press() {
    if (this.phase === 'bell') { this.setPhase('dark'); this.emit('bell'); return true; }
    if (this.phase === 'charge') { this.press01 = Math.min(1, this.press01 + .085); this.emit('pump'); }
    return false;
  }

  // ---- 抽選
  rollKind() {
    const hot = this.mode === 'hot', L = FX.luck(this.up.luck), w = pick(this.rng, hot ? [54, 26 * L, 20 * L] : [62, 25 * L, 13 * L]);
    return w === 2 ? 'full' : w === 1 ? 'boss' : SMALL[2 + Math.floor(this.rng() * 4)];
  }
  draw() {
    const { rng } = this, win = rng() < this.odds, hot = this.mode === 'hot', s = { win };
    if (win) {
      s.kind = this.rollKind(); s.up = null; const size = KINDS[s.kind].size;    // up：砸字以後再升格成更大的獎
      if (size === 3) { if (rng() < .2 * FX.luck(this.up.luck) ** .5) s.up = 'gold'; } else if (size === 1 && rng() < .16) s.up = rng() < .7 ? 'boss' : 'full'; else if (size === 2 && rng() < .12) s.up = 'full';
      if ((this.chain + 1) % 5 === 0) s.up = 'wave';                            // 每 5 連莊一定來一次珠海嘯
      s.sym = KINDS[s.kind].sym; s.act = 1 + pick(rng, [10, 35, 55]); if (size === 3 && s.act < 2) s.act = 2; s.revive = s.act < 3 && rng() < .25; s.stops = [s.sym, s.sym, s.sym];
      s.omen = rng() < .14; s.flock = !s.omen && s.act >= 2 && rng() < .45;     // 橘子發亮＝必中；鴨群跑過＝很有機會
    } else {
      const reach = rng() < (hot ? 0.3 : 0.13); s.sym = Math.floor(rng() * 6); s.act = reach ? 1 + pick(rng, [75, 20, 5]) : 0; s.flock = s.act >= 2 && rng() < .12;
      const other = () => (s.sym + 1 + Math.floor(rng() * 5)) % 6; s.stops = reach ? [s.sym, s.sym, (s.sym + (rng() < 0.6 ? 1 : 5)) % 6] : [s.sym, other(), Math.floor(rng() * 6)];
    }
    s.fast = hot || this.hold >= 3 ? 0.62 : 1; s.lamps = [0, 2, 3, 5][s.act]; if (s.act && rng() < 0.25) s.lamps = Math.min(5, s.lamps + (win ? 1 : 0)); return s;
  }
  beginSpin() {
    this.hold--; this.totalSpins++; this.spin = this.next || this.draw(); this.next = null; this.setPhase('spin'); this.stopped = 0; this.lamps = 0; this.from = this.reel.map(p => ((p % 6) + 6) % 6); this.slow = -1;
    this.to = this.spin.stops.map((q, k) => { const n = [18, 24, 30][k] * this.spin.fast; let p = Math.ceil(this.from[k] + n); while (p % 6 !== q) p++; return p; });
    if (this.mode === 'hot') this.hotLeft--; this.emit('spin', { hold: this.hold, hot: this.mode === 'hot', left: this.hotLeft }); if (this.spin.omen) this.emit('omen');
  }
  setPhase(p) { this.phase = p; this.t = 0; }
  update(dt) {
    this.t += dt; const { spin: s, t } = this;
    switch (this.phase) {
      case 'idle': if (this.mode === 'hot' && this.hotLeft <= 0) this.endHot(); else if (this.hold > 0) this.beginSpin(); break;
      case 'spin': {
        const T = STOP.map(q => q * s.fast), reach = s.act > 0;
        for (let k = 0; k < 3; k++) {
          if (reach && k === 2) { const u = Math.min(t, T[1] + 0.3); this.reel[2] = this.from[2] + u * 13; continue; }
          const u = clamp(t / T[k]); this.reel[k] = this.from[k] + (this.to[k] - this.from[k]) * (u < 1 ? (u < 0.75 ? u * 0.94 / 0.75 : 0.94 + 0.06 * back((u - 0.75) / 0.25)) : 1);
          if (u >= 1 && this.stopped === k) { this.stopped++; this.emit('stop', { k, sym: s.stops[k] }); }
        }
        if (reach && t > T[1] + 0.3) { this.emit('reach', { act: s.act, sym: s.sym, flock: s.flock }); this.r0 = this.reel[2]; this.goal = undefined; this.setPhase('reach'); }
        else if (!reach && this.stopped === 3 && t > T[2] + (this.hold ? 0.12 : 0.3)) this.finish();
        break;
      }
      case 'reach': {       // 第三個滾筒慢下來，燈籠一盞一盞亮
        const L = [0, 2.6, 4.6, 6.6][s.act], stopAt = s.sym - 0.5, lamp = Math.min(s.lamps, Math.floor(clamp(t / (L * 0.8)) * s.lamps + 0.35));
        if (lamp > this.lamps) { this.lamps = lamp; this.emit('lamp', { n: lamp, act: s.act }); }
        if (this.goal === undefined) { const goal = s.act === 3 ? stopAt : s.stops[2] - (s.revive ? 1 : 0), c = Math.ceil(goal); let g = Math.ceil(this.r0 + L * 2.1); while ((((g - c) % 6) + 6) % 6) g++; this.goal = g - (c - goal); }
        const u = clamp(t / L), v = u < 0.3 ? u * 1.7 : 0.51 + 0.49 * (1 - (1 - (u - 0.3) / 0.7) ** 1.7); this.reel[2] = this.r0 + (this.goal - this.r0) * v;
        const sl = Math.floor(this.reel[2] + 0.5); if (sl !== this.slow) { this.slow = sl; this.emit('notch', { sym: ((sl % 6) + 6) % 6, act: s.act, u }); }
        if (t >= L) { this.reel[2] = this.goal; if (s.act === 3) { this.setPhase('bell'); this.emit('bellup'); } else { this.emit('stop', { k: 2, sym: ((Math.round(this.goal) % 6) + 6) % 6, slow: 1 }); this.setPhase('judge'); } }
        break;
      }
      case 'bell':          // 卡在兩格中間，等玩家敲鈴
        this.reel[2] = this.goal + Math.sin(t * 9) * 0.1; if (t > 4) this.press(); break;
      case 'dark':          // 敲下去之後的那半秒安靜
        this.reel[2] = this.goal; if (t > 0.75) { this.d0 = this.goal; this.d1 = s.win ? this.goal + 0.5 : this.goal - 0.5; this.setPhase('snap'); this.emit('snap', { win: s.win }); } break;
      case 'snap': this.reel[2] = this.d0 + (this.d1 - this.d0) * back(clamp(t / 0.22)); if (t > 0.3) { this.emit('stop', { k: 2, sym: ((Math.round(this.d1) % 6) + 6) % 6, final: 1 }); this.setPhase('judge'); } break;
      case 'judge':
        if (s.win && s.revive && !s.revived) { if (t > 0.95) { s.revived = 1; this.d0 = this.reel[2]; this.d1 = Math.round(this.reel[2]) + 1; this.emit('revive'); this.setPhase('snap'); } }
        else if (s.win) { if (t > 0.12) this.beginJackpot(s.kind, s.up); }
        else if (t > (s.act === 3 ? 1.1 : 0.6)) { this.emit('miss', { act: s.act }); this.finish(); }
        break;
      case 'hush': if (t > 0.6) { this.setPhase('slam'); this.emit('slam', this.info()); } break;
      case 'slam': {
        const K = KINDS[this.win.kind];
        if (this.win.up) { if (t > 1.75) { this.win.from = this.win.kind; this.win.kind = this.win.up; this.win.up = null; this.setPhase('slam'); this.emit('promote', this.info()); } break; }
        if (t > (K.size >= 3 ? 2.4 : 1.9)) { if (K.size >= 2) { this.setPhase('charge'); this.press01 = 0; this.emit('charge'); } else this.beginFlood(); } break;
      }
      case 'charge':        // 蓄水壓：按住或連打，最多多倒五成
        if (this.holding) this.press01 = Math.min(1, this.press01 + dt * .62); if (this.press01 >= 1 && !this.fullAt) { this.fullAt = t; this.emit('charged'); }
        if (t > 2.3 || (this.fullAt && t > this.fullAt + .28)) { this.fullAt = 0; this.beginFlood(); } break;
      case 'flood': {
        const K = KINDS[this.win.kind], u = clamp((t - K.lead) / this.floodSecs); if (t >= K.lead && !this.opened) { this.opened = 1; this.emit('pour', this.info()); }
        const want = Math.round(this.pourTotal * (CURVE[this.win.kind]?.(u) ?? u * (1 - .35 * (1 - u) ** 2))), k = want - this.poured;
        if (k > 0) { this.poured = want; this.pour = this.pourTotal - want; this.balls += k; this.won += k; this.emit('fall', { n: k }); if (!this.pour) { this.dryT = t; this.emit('floodend'); } }
        if (this.poured >= this.pourTotal && t > this.dryT + (K.size === 5 ? 2.4 : 1.5)) { this.setPhase('fever'); this.combo = 0; this.glv = 0; this.emit('fever', { secs: this.secs, ...this.info() }); } break;
      }
      case 'fever': this.feverLeft = this.secs - t; if (t > this.secs) { this.setPhase('last'); this.emit('feverend'); } break;
      case 'last': if (t > 1.6) {
        this.chainWon += this.won; if (!this.demo) { this.total += this.won; this.best = Math.max(this.best, this.chainWon); this.bestOne = Math.max(this.bestOne, this.won); this.bestSea = Math.max(this.bestSea, seaHeight(this.chainWon)); }
        this.setPhase('tally'); this.emit('tally', { won: this.won, sum: this.chainWon, ...this.info() }); } break;
      case 'tally': if (t > 3) { if (this.demo) { this.endDemo(); break; } const was = this.mode; this.mode = 'hot'; this.hotLeft = this.hotSpins; this.spin = null; this.lamps = 0; this.setPhase('idle'); this.hold = Math.max(this.hold, 2); this.emit('hot', { again: was === 'hot', n: this.hotLeft }); } break;
      case 'boxing': if (t > 2.4) this.setPhase('idle'); break;
    }
  }
  info() { const K = KINDS[this.win.kind]; return { kind: this.win.kind, size: K.size, name: K.name, chain: this.chain, mult: this.mult, up: this.win.up, from: this.win.from, n: this.pourTotal, dur: this.floodSecs }; }
  beginJackpot(kind, up) {
    this.chain++; if (!this.demo) { this.jackpots++; this.bestChain = Math.max(this.bestChain, this.chain); this.dry = 0; } this.won = 0; this.lamps = 5; this.fullAt = 0; this.press01 = 0;
    this.win = { kind, up, from: null }; this.setPhase('hush'); this.emit('hush', this.info());
  }
  beginFlood() {
    const { kind } = this.win, K = KINDS[kind], m = this.mult; if (!this.demo) this.kinds[kind]++;
    this.pourTotal = Math.round(K.pour * FX.pour(this.up.gate) * m * (K.size >= 2 ? 1 + .5 * this.press01 : 1) / 10) * 10; this.per = K.per * FX.per(this.up.big) * m; this.secs = K.secs + FX.secs(this.up.big);
    this.floodSecs = clamp(1.1 + 1.35 * Math.log10(this.pourTotal / 300), 1.5, 6.5) * (kind === 'bucket' ? 1.35 : 1); this.poured = 0; this.pour = this.pourTotal; this.opened = 0; this.setPhase('flood'); this.emit('flood', { ...this.info(), press: this.press01 });
  }
  finish() { this.dry++; this.spin = null; this.lamps = 0; this.setPhase('idle'); this.emit('idle'); }
  endHot() {
    this.mode = 'normal'; this.emit('hotend', { chain: this.chain, sum: this.chainWon }); this.chain = 0; this.chainWon = 0;
    const k = Math.floor((this.balls - 1300) / BUCKET); if (k > 0) { this.balls -= k * BUCKET; this.buckets += k; this.emit('bucket', { k }); this.setPhase('boxing'); }
  }
  // ---- 圖鑑試看：跑完整演出，珠數和紀錄都不算
  startDemo(kind) {
    if (this.demo || (this.phase !== 'idle' && this.phase !== 'spin')) return false;
    this.demo = { balls: this.balls, mode: this.mode, hotLeft: this.hotLeft, chain: this.chain, chainWon: this.chainWon, hold: this.hold };
    const K = KINDS[kind]; this.chain = kind === 'wave' ? 4 : 0; this.chainWon = kind === 'wave' ? 12000 : 0; this.reel = [K.sym, K.sym, K.sym]; this.spin = { win: true, act: 0 };
    this.beginJackpot(kind, null); return true;
  }
  endDemo() { const d = this.demo; Object.assign(this, { balls: d.balls, mode: d.mode, hotLeft: d.hotLeft, chain: d.chain, chainWon: d.chainWon, hold: d.hold, demo: null, spin: null, lamps: 0, won: 0 }); this.setPhase('idle'); this.emit('demoend'); }
  save() {
    let balls = this.demo ? this.demo.balls : this.balls, buckets = this.buckets; if (balls > 6000) { const k = Math.floor((balls - 1300) / BUCKET); balls -= k * BUCKET; buckets += k; }   // 連莊到一半關掉，也幫你裝好桶
    return { balls, buckets, up: this.up, best: this.best, bestOne: this.bestOne, bestChain: this.bestChain, jackpots: this.jackpots, bestSea: this.bestSea, total: this.total, kinds: this.kinds, spins: this.totalSpins, dry: this.dry };
  }
}
