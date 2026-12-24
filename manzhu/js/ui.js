// 介面：集點卡、擴建、換裝、圖鑑、設定。只讀寫 ctx 給的東西，不碰 3D。
import { KINDS, KIND_IDS, UPS, FX, chainMult } from './game.js';
import { GOALS, CARDS, WARDROBE, fmt } from './meta.js';
import { SKIN } from './balls.js';
import { SCRIPT } from './story.js';
import { Tear } from './paper.js';
const $ = i => document.getElementById(i), el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
const UPTEXT = {
  gate: ['倒進來的珠子更多', l => `×${FX.pour(l).toFixed(2)}`], big: ['開更久，每顆給更多', l => `+${FX.secs(l).toFixed(1)}秒 ×${FX.per(l).toFixed(1)}`], boiler: ['連莊時珠量漲更兇', l => `×${chainMult(10, FX.step(l))}`, '十連 '],
  shot: ['發射更快，轉得更勤', l => `×${FX.shot(l).toFixed(2)}`], hot: ['熱湯更久，更會連莊', l => `${7 + l} 轉`], luck: ['更常中大份量的獎', l => `×${FX.luck(l).toFixed(2)}`],
};
const DESC = { duck: '一群鴨子跟著珠子掉下來，浮在桶裡陪你', milk: '大牛乳瓶傾倒，珠子變成乳白色', orange: '巨大橘子掉進桶裡炸開', bucket: '三個木桶一個比一個大，輪流倒', boss: '豚老闆變成巨大豚，跳水入湯', full: '水門全開，最純粹的一大片', gold: '滿湯升格才有。金月升起，全部倒金珠', wave: '每 5 連莊一定來一次。珠海從牆後撲過機台' };
const TABS = [['card', '集點'], ['build', '擴建'], ['wear', '換裝'], ['book', '圖鑑'], ['story', '故事'], ['set', '設定']];
export function drawBall(c, id) {     // 換裝格子裡的小珠子
  const g = c.getContext('2d'), s = SKIN[id], n = c.width; g.clearRect(0, 0, n, n); [[.36, .60, .27], [.68, .64, .25], [.52, .32, .26]].forEach(([x, y, r], i) => { const base = s.body > .3 || s.glow ? '#' + s.pal[i % 4].getHexString() : id === 'gold' ? '#f0a92c' : '#b9c4c8', q = g.createRadialGradient((x - r * .35) * n, (y - r * .4) * n, r * .06 * n, x * n, y * n, r * n); q.addColorStop(0, '#fff'); q.addColorStop(.28, base); q.addColorStop(.8, base); q.addColorStop(1, s.body > .3 ? '#00000088' : '#3a4448'); g.fillStyle = base; g.beginPath(); g.arc(x * n, y * n, r * n, 0, 7); g.fill(); g.fillStyle = q; g.fill(); });
}
const HATICON = { orange: 'art/sym-4.webp', duck: 'art/sym-2.webp', milk: 'art/sym-3.webp', towel: 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><g stroke="#3a1a12" stroke-width="3" stroke-linejoin="round"><rect x="10" y="36" width="44" height="13" rx="5" fill="#f6f1e4"/><rect x="12" y="26" width="40" height="12" rx="5" fill="#fffaf0"/><rect x="14" y="16" width="36" height="12" rx="5" fill="#f6f1e4"/><path d="M37 16h7v33h-7z" fill="#d8402c"/></g></svg>'), crown: 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><g stroke="#3a1a12" stroke-width="3" stroke-linejoin="round"><path d="M10 48L6 20l14 12L32 12l12 20 14-12-4 28z" fill="#ffc648"/><path d="M10 48h44v7H10z" fill="#e89a1c"/></g><circle cx="32" cy="38" r="4.5" fill="#e0402c"/><circle cx="19" cy="41" r="3" fill="#48bcc8"/><circle cx="45" cy="41" r="3" fill="#48bcc8"/></svg>') };
export function prizeIcon(t, id) {
  const b = el('span', 'pi ' + t); if (t === 'skin') { const c = el('canvas'); c.width = c.height = 96; drawBall(c, id); b.append(c); } else if (t === 'theme') b.style.backgroundImage = `url(art/mural${id === 'night' ? '' : '-' + id}.webp)`; else { const i = el('img'); i.alt = ''; i.src = t === 'hat' ? HATICON[id] : 'art/sym-5.webp'; b.append(i); } return b;
}
export const prizeName = (t, id) => t === 'bucket' ? `${fmt(id)} 桶珠子` : WARDROBE[t][id];
const KINDNAME = { theme: '換景', skin: '珠子', hat: '豚老闆頭上', bucket: '獎品' };
// 燈箱計數器：數字用七段，後面墊一層沒亮的 8；「萬」「億」另外放
export function seg(win, str, digits) {
  if (win.__s === str) return; win.__s = str; const [n, unit = ''] = String(str).split(' '), b = win.querySelector('b:not(.gh)'), g = win.querySelector('.gh'), u = win.querySelector('u'); b.textContent = n; if (u) u.textContent = unit; let c = n.replace(/\D/g, '').length; const d = Math.max(digits || 0, c); if (g) g.textContent = c === n.replace(/,/g, '').length ? '8'.repeat(d).replace(/\B(?=(\d{3})+$)/g, ',') : n.replace(/\d/g, '8'); win.style.setProperty('--d', d + (n.match(/[×+]/g) || []).length);
}
const wrapTk = (...kids) => { const w = el('div', 'tkw'), t = el('div', 'tk'); t.append(...kids); w.append(t); return w; };

export class UI {
  constructor(ctx) {
    this.x = ctx; this.tab = 'card'; this.open = false; const bar = $('tabs'); for (const [id, name] of TABS) { const b = el('button', '', name); b.id = 'tab-' + id; b.setAttribute('role', 'tab'); b.onclick = () => { ctx.sfx('ui'); this.show(id); }; bar.append(b); }
    $('bClose').onclick = () => { ctx.sfx('ui'); this.close(); }; $('sheet').addEventListener('pointerdown', e => { if (e.target === $('sheet')) this.close(); }); $('prNo').onclick = () => this.prizeDone(false);
    for (const o of $('qual').options) { const b = el('button', 'key'); b.append(el('span', 'wd', o.textContent), el('i', 'lk')); b.onclick = () => { $('qual').value = o.value; $('qual').onchange({ target: $('qual') }); ctx.sfx('wood'); this.quals(); }; b.dataset.q = o.value; $('qkeys').append(b); }
    this.prTear = new Tear({ btn: $('prGo'), top: $('prTop'), audio: ctx.audio, calm: ctx.calm, buzz: ctx.buzz, time: () => .5, draw: (g, w, h) => ctx.stub(g, w, h, this.pr?.t === 'bucket' ? '收下' : '撕下換上'), free: () => setTimeout(() => this.prizeDone(true), ctx.calm() ? 160 : 430) });
    this.stamps();
  }
  quals() { for (const b of $('qkeys').children) b.setAttribute('aria-pressed', b.dataset.q === $('qual').value); }
  show(tab = this.tab) { this.tab = tab; if (!this.open) { this.open = true; $('sheet').hidden = false; this.x.paused(true); } for (const [id] of TABS) { $('tab-' + id).setAttribute('aria-selected', id === tab); $('p-' + id).hidden = id !== tab; } $('body5').scrollTop = 0; this.draw(); }
  close() { if (!this.open) return; this.open = false; $('sheet').hidden = true; this.x.paused(false); this.x.save(); this.x.closed?.(); }
  draw() { if (this.open) this['d_' + this.tab]?.(); this.badge(); }
  // 打珠畫面下面那排票根
  badge() {
    const { G, meta } = this.x; if (!G()) return; const g = G(), m = meta(), put = (i, t) => { const e = $(i); if (e.textContent !== t) e.textContent = t; }; const left = Object.keys(UPS).filter(k => g.up[k] < UPS[k].max).map(k => UPS[k].cost(g.up[k]) - g.buckets), min = left.length ? Math.min(...left) : 0; put('rBuild', !left.length ? '蓋滿了' : min <= 0 ? '可以買' : `差 ${fmt(min)} 桶`); $('bBuild').classList.toggle('can', left.length > 0 && min <= 0);
    put('rCard', `${m.goals.slice(0, 3).filter(([, n], i) => m.prog[i] >= n).length}/3`); put('rBook', `${Object.values(g.kinds).filter(Boolean).length}/8`); const nw = m.news.length > 0; put('rWear', nw ? '新的' : `${Object.values(m.own).reduce((a, l) => a + l.length, 0)}/15`); $('rkWear').classList.toggle('new', nw);
  }
  // ---- 掛在計數器下面的集點卡，三個洞
  stamps(pop = -1) { const m = this.x.meta(), b = $('stamps'); if (!b.children.length) for (let i = 0; i < 3; i++) { const s = el('span', 'st'); s.append(el('b')); b.append(s); } m.goals.slice(0, 3).forEach(([, need], i) => { const s = b.children[i], p = m.prog[i] / need; s.style.setProperty('--p', Math.min(1, p)); s.classList.toggle('ok', p >= 1); if (i === pop) { s.classList.remove('pop'); void s.offsetWidth; s.classList.add('pop'); } }); b.setAttribute('aria-label', `集點卡第 ${m.card + 1} 張，蓋了 ${m.goals.slice(0, 3).filter(([, n], i) => m.prog[i] >= n).length} 格`); }
  toast(text) { const t = el('div', 'toast'); t.append(el('b', '', '蓋章'), el('span', '', text)); $('toasts').append(t); setTimeout(() => t.classList.add('bye'), 2600); setTimeout(() => t.remove(), 3100); while ($('toasts').children.length > 2) $('toasts').firstChild.remove(); }
  // ---- 集滿一張
  prize(p) { this.pr = p; $('prize').hidden = false; $('prName').textContent = prizeName(p.t, p.id); $('prKind').textContent = KINDNAME[p.t]; const i = $('prIcon'); i.textContent = ''; i.append(prizeIcon(p.t, p.id)); $('prGo').setAttribute('aria-label', p.t === 'bucket' ? '收下' : '馬上換上'); $('prNo').hidden = p.t === 'bucket'; this.prTear.reset(); $('prGo').focus({ focusVisible: false }); this.x.paused(true); }
  prizeDone(use) { const p = this.pr; if (!p) return; this.pr = null; this.prTear.stop(); $('prize').hidden = true; if (use && p.t !== 'bucket') this.x.wear(p.t, p.id); this.x.paused(this.open); this.stamps(); this.draw(); this.x.save(); }

  d_card() {
    const m = this.x.meta(), p = $('p-card'); p.textContent = ''; const g = m.goals, [t, id] = g[3], big = [el('h2', '', `第 ${m.card + 1} 張集點卡`)];
    g.slice(0, 3).forEach(([k, need], i) => { const ok = m.prog[i] >= need, r = el('div', 'goal' + (ok ? ' ok' : '')), s = el('span', 'seal', ok ? '湯' : String(i + 1)), d = el('div'); d.append(el('b', '', GOALS[k](need))); const bar = el('div', 'pb'), u = el('u'), f = el('i'); f.style.width = Math.min(100, m.prog[i] / need * 100) + '%'; u.append(f); bar.append(u, el('em', '', `${fmt(m.prog[i])}/${fmt(need)}`)); d.append(bar); r.append(s, d); big.push(r); });
    const pr = el('div', 'reward'); pr.append(prizeIcon(t, id)); const q = el('div'); q.append(el('small', '', '集滿三格送'), el('b', '', prizeName(t, id))); pr.append(q); big.push(pr); p.append(wrapTk(...big));
    const next = el('div', 'trail'); for (let i = m.card + 1; i < Math.min(CARDS.length, m.card + 5); i++) { const [a, b] = CARDS[i][3], c = el('span'); c.append(prizeIcon(a, b), el('small', '', prizeName(a, b))); next.append(c); } if (next.children.length) p.append(el('h3', '', '接下來'), next);
  }
  d_build(hit) {
    const G = this.x.G(), p = $('p-build'); p.textContent = ''; const top = el('div', 'wallet'), w = el('div', 'win am'), gh = el('b', 'gh'); gh.setAttribute('aria-hidden', 'true'); w.append(gh, el('b'), el('u')); const pl = el('span', 'pl'); pl.innerHTML = '手上<br>木桶'; top.classList.toggle('txt', this.x.started()); top.append(pl, w, el('small', '', '連莊結束時，多的珠子會自動裝桶，500 顆一桶。')); p.append(top); seg(w, fmt(G.buckets), 4);
    const grid = el('div', 'ups'); for (const k in UPS) {
      const u = UPS[k], l = G.up[k], full = l >= u.max, c = full ? 0 : u.cost(l), b = el('button', 'cpn'); b.append(el('b', '', u.name), el('span', '', UPTEXT[k][0])); const pr = el('em', 'pr'); if (full) pr.textContent = '蓋好了'; else pr.append(el('strong', '', fmt(c).replace(' ', '')), '桶'); const v = el('em', 'now'); v.append(UPTEXT[k][2] || '', UPTEXT[k][1](l)); if (!full && k !== 'big') v.append(' → ', el('em', '', UPTEXT[k][1](l + 1))); b.append(v, pr);
      const d = el('i', 'dots'); for (let i = 0; i < u.max; i++) d.append(el('i', (i < l ? 'on' : '') + (hit === k && i === l - 1 ? ' hit' : ''))); b.append(d); b.id = 'buy-' + k; b.setAttribute('aria-label', `${u.name}，${l} 級，${full ? '蓋好了' : `${fmt(c)} 桶`}`); b.disabled = full || G.buckets < c; b.onclick = () => { if (this.x.buy(k)) { this.d_build(k); this.badge(); $('buy-' + k)?.focus({ focusVisible: false }); } }; const s = el('span'); s.append(b); grid.append(s);
    } p.append(grid);
  }
  d_wear() {
    const m = this.x.meta(), p = $('p-wear'); p.textContent = ''; for (const t of ['theme', 'skin', 'hat']) { p.append(el('h3', '', { theme: '澡堂', skin: '珠子', hat: '豚老闆頭上' }[t])); const g = el('div', 'grid ' + t); for (const id in WARDROBE[t]) { const own = m.own[t].includes(id), b = el('button', own ? '' : 'lock'), ic = prizeIcon(t, id); if (!own) ic.dataset.n = `第 ${CARDS.findIndex(c => c[3][1] === id && c[3][0] === t) + 1} 張\n集點卡`; b.append(ic, el('span', 'wd', WARDROBE[t][id])); b.setAttribute('aria-pressed', m.use[t] === id); b.setAttribute('aria-label', WARDROBE[t][id] + (own ? '' : '，還沒拿到')); b.disabled = !own; if (m.news.includes(t + ':' + id)) b.classList.add('new'); b.onclick = () => { this.x.wear(t, id); this.d_wear(); }; g.append(b); } p.append(g); } m.news = [];
  }
  d_story() {
    const m = this.x.meta(), p = $('p-story'); p.textContent = ''; p.append(el('p', 'fine', '滿珠湯的夜班日誌。玩到對的時候，就會多一篇。'));
    for (const id in SCRIPT) { const c = SCRIPT[id], ok = id === 'intro' || m.seen[id], r = el('div', 'scene' + (ok ? '' : ' lock')), d = el('div'); d.append(el('b', '', ok ? c.name : '還沒寫到這裡'), el('span', '', ok ? (c.how || '夜班第一天，豚老闆泡著講給你聽') : c.how + '以後會看到')); r.append(d); if (ok) { const b = el('button', 'btn try', '看一次'); b.setAttribute('aria-label', '看一次' + c.name); b.onclick = () => this.x.replay(id); r.append(b); } p.append(r); }
  }
  d_set() { this.quals(); }
  d_book() {
    const G = this.x.G(), p = $('p-book'); p.textContent = ''; const s = el('dl', 'rec'); for (const [a, b] of [['中獎', `${fmt(G.jackpots)} 次`], ['最高連莊', `${G.bestChain} 連`], ['一輪最多', `${fmt(G.best)} 顆`], ['珠海最高', `${Math.round(G.bestSea)} 公分`]]) { const d = el('div'); d.append(el('dt', '', a), el('dd', '', b)); s.append(d); } p.append(wrapTk(s), el('p', 'fine', '按試看可以直接看整套演出，珠子和紀錄都不算。')); p.children[1].style.marginTop = '12px';
    for (const k of KIND_IDS) { const K = KINDS[k], r = el('div', 'kind'), i = el('img'); i.src = `art/sym-${k === 'wave' ? 5 : K.sym}.webp`; i.alt = ''; const d = el('div'); d.append(el('b', '', K.name), el('span', '', DESC[k])); const c = el('em', '', `${fmt(G.kinds[k])} 次`), b = el('button', 'btn try', '試看'); b.onclick = () => this.x.demo(k); b.setAttribute('aria-label', '試看' + K.name); const e = el('div', 'kr'); e.append(c, b); r.append(i, d, e); p.append(r); }
  }
}
