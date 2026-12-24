// 集點卡、解鎖、換裝。只管資料，不碰畫面，可以在 Node 測。
import { KINDS, KIND_IDS, seaHeight } from './game.js';

export const THEMES = { night: '夜澡堂', snow: '雪見露天', deep: '海底湯', star: '銀河湯' };
export const SKINS = { steel: '鋼珠', glass: '玻璃彈珠', boba: '黑糖珍珠', orange: '蜜柑珠', neon: '霓虹珠', gold: '小判金' };
export const HATS = { orange: '橘子', towel: '毛巾', duck: '小鴨', milk: '牛乳瓶', crown: '王冠' };
export const WARDROBE = { theme: THEMES, skin: SKINS, hat: HATS };

// 每種目標：說明文字和怎麼累計。mode 'max' 看單次最高，'sum' 累加，'set' 收集不同種類
export const fmt = n => n >= 1e8 ? (n / 1e8).toFixed(n >= 1e9 ? 0 : 1) + ' 億' : n >= 1e5 ? (n / 1e4).toFixed(n >= 1e6 ? 0 : 1) + ' 萬' : Math.round(n).toLocaleString('en-US');
export const GOALS = {
  start: n => `湯口進 ${n} 顆`, side: n => `旁邊小口進 ${n} 顆`, reach: n => `聽牌 ${n} 次`, bell: n => `敲鈴 ${n} 次`, win: n => `中獎 ${n} 次`, gate: n => `大閘門進 ${fmt(n)} 顆`,
  glv: n => `大閘門衝到 ×${n}`, chain: n => `一口氣 ${n} 連莊`, one: n => `單次贏 ${fmt(n)} 顆`, sum: n => `合計贏 ${fmt(n)} 顆`, sea: n => `珠海淹到 ${n} 公分`, buy: n => `擴建 ${n} 次`, full: n => `水壓蓄滿 ${n} 次`, kinds: n => `中 ${n} 種不同的獎`,
  ...Object.fromEntries(KIND_IDS.map(k => ['k_' + k, n => n > 1 ? `中${KINDS[k].name} ${n} 次` : `中一次${KINDS[k].name}`])),
};
const MAX = new Set(['glv', 'chain', 'one', 'sea']);
export const CARDS = [
  [['start', 10], ['reach', 2], ['win', 1], ['skin', 'glass']],
  [['side', 15], ['gate', 60], ['buy', 1], ['hat', 'towel']],
  [['chain', 3], ['glv', 3], ['win', 5], ['theme', 'snow']],
  [['full', 2], ['reach', 8], ['one', 3000], ['skin', 'boba']],
  [['k_boss', 1], ['gate', 300], ['buy', 3], ['hat', 'duck']],
  [['bell', 4], ['chain', 4], ['sea', 20], ['skin', 'orange']],
  [['k_full', 1], ['kinds', 4], ['glv', 4], ['theme', 'deep']],
  [['k_wave', 1], ['one', 12000], ['win', 10], ['hat', 'milk']],
  [['start', 80], ['sea', 35], ['buy', 5], ['skin', 'neon']],
  [['kinds', 6], ['gate', 900], ['sum', 150000], ['theme', 'star']],
  [['chain', 7], ['one', 40000], ['full', 8], ['hat', 'crown']],
  [['k_gold', 1], ['sea', 55], ['glv', 5], ['skin', 'gold']],
];
export class Meta {
  constructor(s = {}) {
    this.card = s.card | 0; this.prog = Array.isArray(s.prog) ? s.prog.slice(0, 3).map(Number) : [0, 0, 0]; this.seen = s.seen || {}; this.own = { theme: ['night'], skin: ['steel'], hat: ['orange'] };
    this.use = { theme: 'night', skin: 'steel', hat: 'orange' }; this.setK = new Set(s.setK || []); this.news = [];
    for (let i = 0; i < Math.min(this.card, CARDS.length); i++) { const [t, id] = CARDS[i][3]; this.own[t].push(id); } for (const t in this.use) if (this.own[t].includes(s.use?.[t])) this.use[t] = s.use[t];
  }
  get goals() { return this.def(this.card); }
  def(i) {
    if (i < CARDS.length) return CARDS[i]; const n = i - CARDS.length, k = 1.6 ** n, r = a => a[(n * 7 + 3) % a.length];   // 十二張以後無限接下去，獎品是木桶
    return [r([['chain', 5 + n % 6], ['kinds', 5 + n % 3], ['win', 12 + n * 2]]), r([['gate', 1000 + n * 200], ['start', 90 + n * 10], ['bell', 6 + n]]), ['sum', Math.round(4e5 * k / 1e4) * 1e4], ['bucket', Math.round(150 * k)]];
  }
  // 遊戲事件進來，回傳這次剛完成的目標
  feed(type, n = 1, kind) {
    const out = []; if (type === 'kinds') { this.setK.add(kind); n = this.setK.size; }
    this.goals.slice(0, 3).forEach(([t, need], i) => { if (t !== type || this.prog[i] >= need) return; this.prog[i] = MAX.has(t) || t === 'kinds' ? Math.max(this.prog[i], Math.min(need, n)) : Math.min(need, this.prog[i] + n); if (this.prog[i] >= need) out.push({ i, text: GOALS[t](need) }); }); return out;
  }
  get done() { return this.goals.slice(0, 3).every(([, need], i) => this.prog[i] >= need); }
  // 三格蓋滿就換下一張，回傳獎品
  claim() { if (!this.done) return null; const [t, id] = this.goals[3]; this.card++; this.prog = [0, 0, 0]; this.setK.clear(); if (this.own[t]) { this.own[t].push(id); this.news.push(t + ':' + id); } return { t, id, name: WARDROBE[t]?.[id] }; }
  save() { return { card: this.card, prog: this.prog, use: this.use, setK: [...this.setK], seen: this.seen }; }
}
// 事件 → 目標進度
export function track(meta, G, e) {
  if (G.demo) return []; const f = (...a) => meta.feed(...a);
  switch (e.t) {
    case 'pay': return e.src === 'start' ? f('start') : f('side'); case 'reach': return f('reach'); case 'bell': return f('bell'); case 'buy': return f('buy'); case 'charged': return f('full'); case 'gateball': return f('gate'); case 'gateup': return f('glv', e.x);
    case 'hush': return [...f('win'), ...f('chain', e.chain)]; case 'flood': return [...f('k_' + e.kind), ...f('kinds', 1, e.kind)]; case 'tally': return [...f('one', e.won), ...f('sum', e.won), ...f('sea', Math.floor(seaHeight(e.sum)))];
  } return [];
}
