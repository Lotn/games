'use strict';
/* 網頁圖層（林光版）：沒有面板，場景留在後面，選到誰光就照到誰。
   空心的小螢火＝可以點，亮起來的螢火＋一道光＝已經選到 */
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = n => Math.floor(n).toLocaleString('en-US');
const CN = n => '〇一二三四五六七八九'[n] || n;
const SUBN = { linyu: '月光蛾', zhuxun: '菌傘谷主', lian: '湖心睡蓮', yetan: '百年之花' };
const FLY = (n, s = 7) => { let r = s * 7919, R = () => (r = r * 48271 % 2147483647) / 2147483647; return `<div class="flies">${Array.from({ length: n }, () => `<i style="left:${(R() * 100).toFixed(1)}%;top:${(R() * 100).toFixed(1)}%;--z:${(.5 + R()).toFixed(2)};animation-delay:-${(R() * 5).toFixed(1)}s"></i>`).join('')}</div>`; };
const BEAM = '<i class="beam"></i>', EM = '<i class="em"></i>';
const UI = {
  talking: false, lines: null, li: 0, typing: 0, paused: false, still: false, scr: null, hudCache: {}, dir: 1,
  init() {
    for (const id of ['hud', 'score', 'lives', 'tl', 'tr', 'bossbar', 'bname', 'pips', 'btime', 'bhp', 'spellname', 'bombBtn', 'bombN', 'gz', 'graze', 'gzn', 'toast', 'bonus', 'hint', 'card', 'cut', 'dlg', 'pL', 'pR', 'who', 'line', 'screens', 'skip', 'pauseBtn', 'bombIc', 'box', 'tap']) this[id + 'El'] = document.getElementById(id);
    this.bombIcEl.append(this.icon('bomb')); const press = e => { e.preventDefault(); e.stopPropagation(); if (UI.talking) return UI.advance(); if (!bomb() && G.bombs <= 0) UI.toast('沒有大招了，擦過子彈可以集氣'); };
    this.bombBtnEl.addEventListener('pointerdown', press); this.pauseBtnEl.addEventListener('click', () => this.togglePause()); this.skipEl.addEventListener('click', e => { e.stopPropagation(); this.endTalk(); }); this.dlgEl.addEventListener('pointerdown', e => { if (e.target !== this.skipEl) { e.preventDefault(); this.advance(); } });
    this.screensEl.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b || b.disabled || b.closest('.out') || performance.now() - (this.noClick || -999) < 60) return; Snd.init(); Snd.sfx('ui', .6); const [a, v] = b.dataset.a.split(':'); this.dir = b.classList.contains('back') ? -1 : 1; this.act(a, v, b); this.dir = 1; });
    /* 手指碰到的地方亮一下 */
    this.screensEl.addEventListener('pointerdown', e => { if (!e.target.closest('[data-a]')) return; const r = $('#stage').getBoundingClientRect(), i = document.createElement('i'); i.style.left = e.clientX - r.left + 'px'; i.style.top = e.clientY - r.top + 'px'; this.tapEl.replaceChildren(i); }, true);
    window.addEventListener('keydown', e => { const n = { ArrowRight: 1, ArrowLeft: -1 }[e.code]; if (n && !e.repeat && this.scr === 'p-chars') { Snd.init(); Snd.sfx('ui', .6); this.spin(n); } });
    this.applySide();
  },
  applySide() { $('#stage').classList.toggle('lefty', Store.data.set.side === 'left'); },
  icon(n) { const s = SPR[n], c = document.createElement('canvas'); c.width = s.w; c.height = s.h; c.getContext('2d').drawImage(Atlas.layers[s.l].canvas, s.x, s.y, s.w, s.h, 0, 0, s.w, s.h); c.className = 'ic'; return c; },
  set(k, v, f) { if (this.hudCache[k] !== v) { this.hudCache[k] = v; f(v); } },
  re(e, c = 'go') { e.classList.remove(c); void e.offsetWidth; e.classList.add(c); },
  split(t) { const m = /^(.+?)「(.+)」$/.exec(t); return m ? [m[1], m[2]] : ['', t]; },
  /* 每張畫面更新，只在數值改變時動網頁 */
  hudTick() {
    if (G.mode !== 'play') return; this.set('sc', floor(G.dispScore / 10) * 10, v => { this.scoreEl.textContent = fmt(v); });
    this.set('lv', max(0, G.lives) + '|' + floor(G.power) + '|' + G.shot, () => { this.livesEl.replaceChildren(...Array.from({ length: max(0, G.lives) }, () => this.icon('life'))); const p = document.createElement('span'); p.className = 'pw'; for (let i = 0; i < 4; i++) { const c = this.icon('option'); if (i >= floor(G.power)) c.classList.add('off'); p.append(c); } this.livesEl.append(p); });
    this.set('ch', G.char, v => { document.body.dataset.char = v; }); this.set('bm', G.bombs, v => { this.bombNEl.textContent = v; this.bombBtnEl.classList.toggle('empty', v <= 0); }); this.set('gz', floor(G.gauge), v => { this.gzEl.style.strokeDashoffset = 276.5 * (1 - v / 100); }); this.set('gn', G.graze, v => { this.gznEl.textContent = v; });
    const b = G.boss, on = !!(b && b.phase >= 0 && b.state !== 'defeat'); this.set('bb', on, v => { this.bossbarEl.hidden = !v; });
    if (on) { this.set('bn', b.name, v => { this.bnameEl.textContent = v; }); this.set('bp', b.phase + '/' + b.def.phases.length, () => { this.pipsEl.innerHTML = b.def.phases.map((p, i) => i > b.phase ? `<i class="${p.kind}"></i>` : '').join(''); }); this.set('bt', Math.ceil(b.tm / 60), v => { this.btimeEl.textContent = v; this.btimeEl.classList.toggle('low', v <= 10); }); }
    /* 名字底下那道光也跟著血量縮短：彈幕蓋住光圈時還看得到 */
    if (on) this.set('hp', Math.ceil(clamp(b.hp / b.max, 0, 1) * 100), v => { this.bhpEl.style.width = v * .15 + 'rem'; this.bhpEl.classList.toggle('low', v < 25); });
    /* 角色靠近哪個角落，那邊的字就變淡 */
    this.set('fade', PL.x < 150 && PL.y < 96, v => { this.tlEl.classList.toggle('far', v); }); this.set('fr', PL.x > FW - 170 && PL.y < 150, v => { this.trEl.classList.toggle('far', v); }); const lf = Store.data.set.side === 'left', low = PL.y > FH - 100; this.set('bf', low && (lf ? PL.x < 110 : PL.x > FW - 110), v => { this.bombBtnEl.classList.toggle('far', v); }); this.set('gf', low && (lf ? PL.x > FW - 110 : PL.x < 110), v => { this.grazeEl.classList.toggle('far', v); });
  },
  toast(t) { this.toastEl.textContent = t; this.re(this.toastEl); },
  /* 被打中：一條命的光熄掉 */
  miss() { if (G.lives < 0) return; const e = this.icon('life'); e.classList.add('lost'); e.style.left = max(0, G.lives) * 1.9 + 'rem'; this.tlEl.append(e); setTimeout(() => e.remove(), 900); },
  bonus(t, v) { const e = this.bonusEl; e.innerHTML = `<b>${esc(t)}</b>${v ? `<span>+${fmt(v)}</span>${BEAM}` : ''}`; e.className = v ? 'win' : 'miss'; this.re(e); },
  caught(d) { this.bonusEl.innerHTML = `<b>${esc(d.name)}　收服</b>${BEAM}`; this.bonusEl.className = 'win'; this.re(this.bonusEl); },
  spell(name) { const e = this.spellnameEl; e.classList.remove('go'); if (!name) { e.textContent = ''; return; } const [a, b] = this.split(name); e.innerHTML = `${a ? `<small>${a}</small>` : ''}${esc(b)}`; this.re(e); },
  /* 花譜開始和大招：從人物背後打光。1.1 秒內收掉，頭目這時還沒開火；大招只用上半部，看得到自己 */
  cutin(id, ex, text, me, ca) {
    const c = document.createElement('div'), q = CH[id] ? CH[id].col : ['#a9ffe0', '#1c5a52'], [a, b] = this.split(text), H = $('#stage').clientHeight / parseFloat(document.documentElement.style.fontSize); c.className = 'cutin' + (me ? ' me' : ''); c.style.setProperty('--a', q[0]); c.style.setProperty('--b', q[1]);
    c.innerHTML = `<div class="ray"></div><div class="cp"></div><div class="ct"${me ? '' : ` style="font-size:${min(8.4, H * .62 / b.length).toFixed(1)}rem"`}><b>${esc(b)}</b>${a ? `<small>${a}</small>` : ''}</div>${me ? BEAM : ''}`; c.children[1].append(CH[id] ? this.port(id, ex) : this.icon(SPR[id + '_boss'] ? id + '_boss' : id)); this.cutEl.replaceChildren(c); setTimeout(() => c.remove(), me ? 900 : 1120);
  },
  port(id, ex) { const s = Art.portrait(id, ex), F = s instanceof Image ? FACE[id] : [.5, .57, 1], fit = e => { e.style.setProperty('--fx', F[0]); e.style.setProperty('--fy', F[1]); e.style.setProperty('--ps', F[2]); e.classList.add('pt1'); return e; }; if (s instanceof Image) { const i = s.cloneNode(); i.alt = ''; i.onerror = () => { s.bad = true; i.replaceWith(this.port(id, ex)); }; return fit(i); } const c = document.createElement('canvas'); c.width = s.width; c.height = s.height; c.getContext('2d').drawImage(s, 0, 0); return fit(c); },
  /* 整頁主視覺：墊在畫布底下，畫布只留花瓣和螢火疊上去 */
  key(k) { const src = k && Art.keys && Art.keys[k], e = $('#key'); $('#stage').classList.toggle('keyed', !!src); if (e.dataset.k !== (src ? k : '')) { e.dataset.k = src ? k : ''; e.replaceChildren(); if (src) { const i = new Image(); i.alt = ''; i.onload = () => i.classList.add('in'); i.onerror = () => { delete Art.keys[k]; this.key(null); BG.tDim = 1; }; i.src = src; e.append(i); } } return !!src; },
  /* 選單後面的場景 */
  scene(bg, dim = 1) { if (this.paused) return; this.key(null); if (BG.cur !== bg) BG.set(bg); BG.tint = [0, 0, 0, 1]; BG.tDim = dim; BG.dim = max(BG.dim, .3); BG.tSpeed = .7; },
  stageCard(n) { const S = STAGES[n]; this.showCard(`<small>第${CN(n)}面</small><h2>${S.name}</h2>${BEAM}<p>${S.sub}</p>`, 3400); },
  bossName(d) { this.showCard(`<small>${SUBN[d.id] || ''}</small><h2>${d.name}</h2>${BEAM}`, 2200, 'bn'); },
  showCard(h, ms, cls = '') { const c = this.cardEl; c.className = cls; c.innerHTML = h; c.hidden = false; this.re(c); clearTimeout(this.ct); this.ct = setTimeout(() => { c.hidden = true; }, ms); },
  /* ---- 對話 ---- */
  talk(lines) { this.lines = lines; this.li = -1; this.talking = true; this.cardEl.hidden = true; this.dlgEl.hidden = false; this.pLEl.replaceChildren(); this.pREl.replaceChildren(); this.pLEl.dataset.k = this.pREl.dataset.k = ''; this.hudEl.classList.add('dim'); this.advance(); if (window.SH_AUTO) setTimeout(() => this.endTalk(), 30); },
  advance() {
    if (!this.talking || !this.lines) return; const L = this.lines[this.li]; if (L && this.shown < L[2].length) { this.shown = L[2].length; this.lineEl.textContent = L[2]; this.boxEl.classList.add('full'); return; }
    this.li++; const n = this.lines[this.li]; if (!n) return this.endTalk(); const boss = G.boss ? G.boss.def.id : null, id = n[0] === 's' ? G.char : boss, me = n[0] === 's', el = me ? this.pLEl : this.pREl, k = id + n[1]; if (el.dataset.k !== k) { el.replaceChildren(this.port(id, n[1])); el.dataset.k = k; this.re(el, 'hop'); }
    this.pLEl.classList.toggle('on', me); this.pREl.classList.toggle('on', !me); this.whoEl.textContent = CH[id].name; this.dlgEl.style.setProperty('--a', CH[id].col[0]); this.shown = 0; this.lineEl.textContent = ''; this.boxEl.classList.remove('full'); Snd.sfx('page', .4);
  },
  typeTick() { if (!this.talking || !this.lines) return; const L = this.lines[this.li]; if (!L || this.shown >= L[2].length) return; this.shown = min(L[2].length, this.shown + .7); this.lineEl.textContent = L[2].slice(0, floor(this.shown)); if (this.shown >= L[2].length) this.boxEl.classList.add('full'); },
  endTalk() { this.talking = false; this.lines = null; this.dlgEl.hidden = true; this.hudEl.classList.remove('dim'); Input.clear(); },
  /* ---- 選單：往前走就把鏡頭推進去，返回就拉出來 ---- */
  show(html, cls = '') {
    const old = this.screensEl.querySelector('.screen:not(.out)'), el = document.createElement('div'), key = cls.split(' ')[0]; el.className = 'screen ' + cls; el.dataset.p = key; el.innerHTML = html; this.scr = cls || 'x'; this.still = cls.includes('still'); $('#stage').classList.toggle('blur', this.still); $('#stage').classList.toggle('menu', G.mode === 'title'); if (this.still) GLR.need = 2;
    el.querySelectorAll('[data-ic]').forEach(e => e.append(this.icon(e.dataset.ic))); el.querySelectorAll('[data-por]').forEach(e => { const [a, b] = e.dataset.por.split('.'); e.append(this.port(a, b)); }); document.body.dataset.char = G.mode === 'title' ? Store.data.char : G.char;
    this.screensEl.querySelectorAll('.out').forEach(e => e.remove()); if (!old || old.dataset.p === key || window.SH_AUTO) { if (!old) el.classList.add('inn'); this.screensEl.replaceChildren(el); return; }
    old.classList.remove('inn', 'inb'); old.classList.add('out', this.dir < 0 ? 'ob' : 'of'); el.classList.add(this.dir < 0 ? 'inb' : 'inn'); this.screensEl.replaceChildren(el, old); setTimeout(() => old.remove(), 260);
  },
  hide() { this.screensEl.replaceChildren(); this.scr = null; this.still = false; $('#stage').classList.remove('blur', 'menu'); },
  head(t, a) { return `<button class="back" data-a="${a}" aria-label="返回"><i></i></button><h2 class="hd">${t}</h2>`; },
  /* 直排的選項：第一個是主要的，亮著 */
  opts(L) { return `<nav class="opts">${L.map(([a, n, s], i) => `<button data-a="${a}" class="${i ? '' : 'main'}">${EM}<span>${n}</span>${s ? `<small>${s}</small>` : ''}${i ? '' : BEAM}</button>`).join('')}</nav>`; },
  list(t, sub, L, cls = 'p-list', extra = '') { this.show(`<i class="shade"></i>${extra}<h2 class="ti">${t}</h2>${sub ? `<p class="sb">${sub}</p>` : ''}${this.opts(L)}`, cls); },
  title() {
    G.mode = 'title'; this.hudEl.hidden = true; this.cardEl.hidden = true; this.paused = false; BG.set('title'); BG.tint = [0, 0, 0, 1]; const K = this.key('title'); BG.tDim = K ? 0 : 1; if (K) BG.dim = 0; BG.tSpeed = 1; Snd.bgm('title'); const hi = Object.values(Store.data.hi).reduce((a, b) => max(a, b), 0);
    this.show(`<i class="shade"></i><h1 class="logo"><span>樹海</span><span>一夜花</span></h1><p class="tag">花開的那一夜，樹海會漲潮</p><button class="start" data-a="start">${EM}<span>進入樹海</span>${BEAM}</button><nav class="sub">${[['practice', '花譜練習'], ['help', '玩法'], ['settings', '設定']].map(([a, n]) => `<button data-a="${a}">${EM}<span>${n}</span></button>`).join('')}</nav>${hi ? `<p class="hi">最高分<b>${fmt(hi)}</b></p>` : ''}`, 'p-title');
  },
  /* 各主角的三種武器 */
  shotIc(c, i) { const ln = { suzhi: ['M44 46C44 34 30 34 26 24M44 46V20M44 46C44 34 58 34 62 24', 'M40 46V18M44 48V14M48 46V18', 'M44 46L24 26M44 46L34 20M44 46V17M44 46L54 20M44 46L64 26'], yutang: ['M32 42C38 34 50 34 56 42M28 34C36 24 52 24 60 34M24 26C34 13 54 13 64 26', 'M44 48L28 36L60 24L36 14', 'M44 48V16M36 24L44 15L52 24'], lishuang: ['M44 48C30 42 28 30 40 26C54 22 60 18 54 12M50 16L54 11L59 15', 'M26 20L62 46M62 20L26 46', 'M26 46V18M38 46V14M50 46V14M62 46V18'] }[c][i]; return `<svg viewBox="16 6 56 50"><path d="${ln}"/></svg>`; },
  /* 選角：三個人站成一圈，圈會轉。順序固定（蘇芷→溫予棠→黎霜→蘇芷），右邊永遠是下一位，
     所以一直按右邊會同方向一直轉、三位都輪得到。只在進來時蓋一次畫面，之後只換字和轉圈，不重建 */
  pose(i) { return ['calm', 'serious', 'thrill'][i]; },
  chars() {
    this.scene('forest'); const K = Object.keys(HEROES), i = max(0, K.indexOf(Store.data.char)), nm = (d, c) => `<button class="nm ${c}" data-a="spin:${d}"><span class="mk"><i class="ar"></i>${EM}</span><span class="n"></span></button>`; Store.data.char = K[i];
    this.show(`<div class="ring"><i class="orbit bk"></i>${K.map(k => `<div class="fg" data-k="${k}" data-por="${k}.${this.pose(Store.data.shot)}"></div>`).join('')}${'<i class="fly"></i>'.repeat(12)}<i class="orbit fr"></i><button class="zone l" data-a="spin:-1"></button><button class="zone r" data-a="spin:1"></button></div><div class="glow"></div><i class="shade"></i>${FLY(9, 4)}${this.head('誰去樹海？', 'title')}<div class="low"><div class="names">${nm(-1, 'l')}${nm(1, 'r')}<h3></h3>${BEAM}</div><p class="job"></p><p class="tx tt"></p><div class="shots"></div><p class="tx sb2"></p><button class="next" data-a="diffs"><span>下一步</span><i class="ar"></i>${BEAM}</button></div>`, 'p-chars');
    const el = $('.p-chars'), box = el.querySelector('.ring'), R = this.ring = { el, K, rot: i, to: i, from: i, t0: 0, dur: 0, figs: [...el.querySelectorAll('.fg')], fly: [...el.querySelectorAll('.fly')], drag: null, last: 0, v: 0 }; this.charText(0); this.ringDraw(); for (const k of K) Art.file && Art.portrait(k, this.pose(Store.data.shot)); Art.warm(K[i]);
    /* 也可以直接用手指撥 */
    box.addEventListener('pointerdown', e => { R.drag = { id: e.pointerId, x: e.clientX, base: R.to, on: false }; });
    box.addEventListener('pointermove', e => { const d = R.drag; if (!d || d.id !== e.pointerId) return; const dx = e.clientX - d.x; if (!d.on) { if (abs(dx) < 10) return; d.on = true; d.rot = R.rot; box.setPointerCapture(e.pointerId); } R.rot = d.rot - dx / (box.clientWidth * .5); R.dur = 0; });
    const up = e => { const d = R.drag; if (!d || d.id !== e.pointerId) return; R.drag = null; if (!d.on) return; this.noClick = performance.now(); const q = R.rot - d.base, n = abs(q) < .2 ? 0 : Math.sign(q) * max(1, Math.round(abs(q))); Snd.init(); if (n) Snd.sfx('ui', .6); this.spin(n, d.base); }; box.addEventListener('pointerup', up); box.addEventListener('pointercancel', up);
    const loop = t => { if (this.ring !== R || !el.isConnected) return; this.ringStep(t); requestAnimationFrame(loop); }; requestAnimationFrame(loop);
  },
  /* 轉 n 格。連按時目標一直往前加，動畫從現在的角度接著轉，不會跳 */
  spin(n, base) { const R = this.ring; if (!R) return; R.to = (base === undefined ? R.to : base) + n; R.from = R.rot; R.t0 = performance.now(); R.dur = matchMedia('(prefers-reduced-motion:reduce)').matches ? 1 : 420 + 130 * min(3, abs(R.to - R.from)); const c = R.K[(R.to % 3 + 3) % 3]; if (c !== Store.data.char) { Store.data.char = c; Store.save(); document.body.dataset.char = c; } if (n) { this.charText(n); this.re(R.el, 'spin'); } clearTimeout(this.rt); this.rt = setTimeout(() => Art.warm(Store.data.char), 700); },
  ringStep(t) { const R = this.ring, dt = min(50, t - R.last || 16); R.last = t; const r0 = R.rot; if (!(R.drag && R.drag.on) && R.dur) { const q = clamp((performance.now() - R.t0) / R.dur, 0, 1), e = 1 - q; R.rot = q >= 1 ? R.to : R.from + (R.to - R.from) * (1 + 1.9 * -e * e * e + .9 * e * e); if (q >= 1) R.dur = 0; } const v = (R.rot - r0) / dt * 16; if (v || R.v || !R.drawn) { R.v = abs(v) < 1e-4 ? 0 : v; this.ringDraw(); } },
  /* 每個人的位置只由角度決定：正面最大最亮，轉到後面就變小變暗 */
  ringDraw() {
    const R = this.ring, u = parseFloat(document.documentElement.style.fontSize) || 10, tilt = clamp(R.v * 60, -5, 5); R.drawn = true;
    R.figs.forEach((e, i) => { const a = (i - R.rot) * TAU / 3, x = sin(a), z = cos(a), f = (z + 1) / 2, g = f * f; e.style.transform = `translate3d(${(x * 12.6 * u).toFixed(1)}px,${((1 - f) * -2.6 * u).toFixed(1)}px,0) scale(${(.76 + .24 * f).toFixed(4)}) rotate(${(-tilt * f).toFixed(2)}deg)`; e.style.zIndex = 100 + Math.round(z * 50); e.style.filter = `brightness(${(.3 + .72 * f).toFixed(3)}) saturate(${(.6 + .4 * g).toFixed(2)})`; });
    R.fly.forEach((e, i) => { const a = (i / 12 - R.rot / 3) * TAU + (i % 3) * .14, z = cos(a); e.style.transform = `translate3d(${(sin(a) * 16.6 * u).toFixed(1)}px,${((z * 3.3 - (i % 4) * .8) * u).toFixed(1)}px,0) scale(${(.6 + .5 * (z + 1) / 2).toFixed(2)},${(.6 + .5 * (z + 1) / 2).toFixed(2)})`; e.style.zIndex = 100 + Math.round(z * 50) + 1; });
  },
  charText(n) {
    const R = this.ring, el = R.el, q = s => el.querySelector(s), K = R.K, i = (R.to % 3 + 3) % 3, c = K[i], H = HEROES[c], L = HEROES[K[(i + 2) % 3]].name, N = HEROES[K[(i + 1) % 3]].name; q('h3').textContent = H.name; q('.nm.l .n').textContent = L; q('.nm.r .n').textContent = N; q('.zone.l').setAttribute('aria-label', '換成' + L); q('.zone.r').setAttribute('aria-label', '換成' + N); q('.job').textContent = H.job; q('.tt').textContent = H.text; this.shotText(); if (n) { el.style.setProperty('--dir', Math.sign(n)); this.re(q('.low'), 'turn'); }
  },
  shotText() { const c = Store.data.char, s = Store.data.shot, el = this.ring.el; el.querySelector('.shots').innerHTML = SHOTS[c].map((q, i) => `<button class="shot${i === s ? ' on' : ''}" data-a="shot:${i}">${this.shotIc(c, i)}<span>${q.name}</span>${i === s ? BEAM : EM}</button>`).join(''); el.querySelector('.sb2').textContent = SHOTS[c][s].sub; },
  /* 換武器：姿勢圖載好才換，不會閃空白 */
  shot(v) { Store.data.shot = v; Store.save(); this.shotText(); for (const e of this.ring.figs) { const n = this.port(e.dataset.k, this.pose(v)), go = () => { if (Store.data.shot === v) e.replaceChildren(n); }; n.decode ? n.decode().then(go, go) : go(); } },
  diffs() {
    const d = Store.data.diff, mp = Store.data.stages > 1, at = min(this.from || 1, Store.data.stages); this.scene(STAGES[at].bg);
    this.show(`<i class="shade"></i>${FLY(8, 9)}${this.head('樹海有多深？', 'start')}<div class="diffs">${DIFFS.map((q, i) => `<button class="diff f${i}${i === d ? ' on' : ''}" data-a="go:${i}">${EM}<b>${q.name}</b><span>${q.sub}</span>${Store.data.hi[i] ? `<em>最高 ${fmt(Store.data.hi[i])}</em>` : ''}<i class="ar"></i>${i === d ? BEAM : ''}</button>`).join('')}</div>${mp ? `<div class="from"><p>從哪一面開始</p><div>${[1, 2, 3, 4].map(n => `<button data-a="from:${n}" class="${at === n ? 'on' : ''}" ${n > Store.data.stages ? 'disabled' : ''}>${EM}<span>${STAGES[n].name}</span>${at === n ? BEAM : ''}</button>`).join('')}</div></div>` : ''}`, 'p-diffs' + (mp ? ' map' : ''));
  },
  practice() {
    this.scene('forest', .42); const d = Store.data.diff, S = Store.data.spells, el = $('.p-prac .list'), y = el ? el.scrollTop : 0;
    this.show(`<i class="shade"></i>${this.head('花譜練習', 'title')}<div class="tabs">${DIFFS.map((q, i) => `<button data-a="pd:${i}" class="${i === d ? 'on' : ''}"><span>${q.name}</span>${i === d ? BEAM : ''}</button>`).join('')}</div><div class="scroll list">${[1, 2, 3, 4].map(st => `<h4>${STAGES[st].name}</h4>` + SPELL_LIST.map((p, i) => { if (p.st !== st) return ''; const r = [0, 1, 2, 3].some(q => S[q + ':' + p.name]), k = S[d + ':' + p.name]; return `<button data-a="ps:${i}" class="${k && k.c ? 'got' : ''}" ${r ? '' : 'disabled'}>${EM}<b>${r ? esc(p.name) : '？？？'}</b><span>${r ? k ? `收服 ${k.c}／${k.s}` : '還沒試過' : '遇見後開放'}</span></button>`; }).join('')).join('')}</div>`, 'p-prac'); $('.p-prac .list').scrollTop = y;
  },
  help() {
    this.scene('forest', .42); this.show(`<i class="shade"></i>${this.head('玩法', this.paused ? 'resumeMenu' : 'title')}<div class="scroll helps"><div><svg viewBox="0 0 120 90"><rect x="34" y="4" width="52" height="82" rx="6" class="ph"/><circle cx="60" cy="34" r="5" class="me"/><path d="M60 34 Q74 28 74 18" class="ar"/><circle cx="56" cy="68" r="8" class="fg"/><path d="M56 68 Q70 62 70 52" class="ar"/></svg><p><b>手指按哪裡都能拖。</b>角色跟著手指走多少，不會被手擋住。藥彈會自動發射。</p></div><div><svg viewBox="0 0 120 90"><path d="M60 54V8M53 54V14M67 54V14" class="sh"/><circle cx="60" cy="70" r="12" class="rg"/><circle cx="60" cy="70" r="4" class="me"/></svg><p><b>慢慢移動，火力會集中。</b>也可以用第二根手指按住，移動會變細。</p></div><div><svg viewBox="0 0 120 90"><circle cx="60" cy="45" r="24" class="rg"/><circle cx="60" cy="45" r="4.5" class="me"/><circle cx="82" cy="28" r="7" class="bl"/><circle cx="36" cy="62" r="7" class="bl"/><circle cx="88" cy="58" r="7" class="bl"/></svg><p><b>只有中間的小紅點會被打中。</b>子彈擦過身邊會集氣，集滿送一個大招。</p></div><div><svg viewBox="0 0 120 90"><circle cx="60" cy="45" r="33" class="ph"/><path d="M60 12A33 33 0 1 1 27 45" class="hp"/><circle cx="60" cy="45" r="9" class="bo"/></svg><p><b>繞著頭目的光圈是她的血。</b>光圈繞完一圈就收服，不會打到你。</p></div><div><i data-ic="bomb"></i><p><b>危險時按角落的藥瓶。</b>整片子彈會變成分數，你也會無敵一下。</p></div><div><i data-ic="power"></i><p><b>花蜜加火力，結晶加分數。</b>飛到畫面上方，道具會全部飛過來。</p></div>${Input.touch ? '' : '<div class="kb"><p><b>電腦：</b>滑鼠移動，右鍵放大招。鍵盤用方向鍵，Shift 慢速，X 放大招，Esc 暫停。</p></div>'}</div>`, 'p-help' + (this.paused ? ' still' : ''));
  },
  settings() {
    this.scene('forest', .42); const s = Store.data.set, el = $('.p-set .sets'), y = el ? el.scrollTop : 0, r = (k, n, a, b, st) => `<label class="rng"><span>${n}</span><input type="range" id="set-${k}" min="${a}" max="${b}" step="${st}" value="${s[k]}" data-k="${k}" style="--v:${(s[k] - a) / (b - a)}"></label>`, t = (k, n, sub) => `<button class="tg${s[k] ? ' on' : ''}" data-a="tg:${k}" aria-pressed="${!!s[k]}"><span>${n}${sub ? `<small>${sub}</small>` : ''}</span><u>${s[k] ? '開' : '關'}</u><i></i></button>`, seg = (n, L) => `<div class="seg"><span>${n}</span><div>${L.map(([a, v, on]) => `<button data-a="${a}" class="${on ? 'on' : ''}">${EM}${v}</button>`).join('')}</div></div>`;
    this.show(`<i class="shade"></i>${this.head('設定', this.paused ? 'resumeMenu' : 'title')}<div class="scroll sets">${r('bgm', '音樂', 0, 1, .05)}${r('sfx', '音效', 0, 1, .05)}${r('sens', '手指靈敏度', .7, 2.2, .05)}${t('slow', '手指離開時放慢', '有空檔可以按大招')}${t('autobomb', '自動放大招', '悠遊和尋常難度，被打中時自動救你')}${t('shake', '畫面震動', '')}${seg('大招按鈕', [['side:left', '左邊', s.side === 'left'], ['side:right', '右邊', s.side === 'right']])}${seg('畫質', [['auto', '自動'], ['2', '高'], ['1', '中'], ['0', '省電']].map(([v, n]) => ['q:' + v, n, s.quality === v]))}</div>`, 'p-set' + (this.paused ? ' still' : '')); $('.p-set .sets').scrollTop = y;
    this.screensEl.querySelectorAll('.p-set input').forEach(e => e.addEventListener('input', () => { s[e.dataset.k] = +e.value; e.style.setProperty('--v', (e.value - e.min) / (e.max - e.min)); Store.save(); Snd.vol(); if (e.dataset.k === 'sfx') Snd.sfx('item', .7); }));
  },
  togglePause() { if (G.mode !== 'play' || (this.scr && !this.paused)) return; if (this.paused) return this.resume(); this.paused = true; Snd.duck(true); this.pauseMenu(); },
  pauseMenu() { this.list('先喘口氣', `第${CN(G.stage)}面　${STAGES[G.stage].name}`, [['resume', '繼續'], ['settings', '設定'], ['help', '玩法'], G.practice ? ['psAgain', '再練一次'] : ['retry', '重來這一面'], G.practice ? ['practice', '回練習清單'] : ['title', '離開樹海']], 'p-list still', G.practice ? '' : `<p class="sc">分數<b>${fmt(G.score)}</b></p>`); },
  resume() { this.paused = false; this.hide(); Snd.duck(false); Input.clear(); Main.countIn(); },
  gameOver() {
    if (G.practice) { return this.practiceEnd(); } this.saveHi(); this.paused = true; Snd.duck(true); Snd.sfx('over', .8);
    this.list('樹海闔上了', ['慢慢移動時火力會集中，打頭目快很多。', '子彈大多有規律，先看它往哪裡流，再小步移動。', '大招留到最後沒有加分，危險就放。', '看著小紅點，不要看整個人。'][ri(4)], [...(G.cont > 0 ? [['cont', '續關', `剩 ${G.cont} 次`]] : []), ['retry', '重來這一面'], ['title', '離開樹海']], 'p-over still', `<div class="who" data-por="${G.char}.think"></div><i class="shade s2"></i><p class="sc">分數<b>${fmt(G.score)}</b></p>`);
  },
  practiceEnd() { this.paused = true; const ok = G.stats.cap > 0, p = SPELL_LIST[G.practice ? G.practice.idx : 0]; this.list(ok ? '收服了！' : '差一點點', esc(p.name), [['psAgain', '再練一次'], ['practice', '回練習清單'], ['title', '回標題']], 'p-list still' + (ok ? ' win' : ''), ok ? FLY(16, 5) : ''); },
  result(n, cb) {
    this.next = cb; const s = G.stats, clear = 500000 * n, miss = s.miss === 0 ? 1000000 : 0, bo = s.bomb === 0 ? 500000 : 0, gz = (G.graze - s.g0) * 500, B = ['', 'linyu', 'zhuxun', 'lian', 'yetan'][n]; G.score += clear + miss + bo + gz; this.saveHi(); this.paused = true; const row = (a, b, c = '') => `<div class="${c}"><dt>${a}</dt><dd>${b}</dd></div>`;
    this.show(`<div class="glow"></div><div class="who" data-por="${B}.lose"></div><i class="shade"></i>${FLY(12, 3)}<div class="low"><small>第${CN(n)}面　通過</small><h2 class="ti">${STAGES[n].name}</h2><dl>${row('過關', fmt(clear))}${row(`擦彈 ${G.graze - s.g0} 次`, fmt(gz))}${row('收服花譜', `${s.cap}／${s.spells}`)}${miss ? row('沒有被打中', fmt(miss), 's') : ''}${bo ? row('沒有用大招', fmt(bo), 's') : ''}${row('總分', fmt(G.score), 't')}</dl><button class="next" data-a="next"><span>${n < 4 ? '往深處走' : '看著花謝'}</span><i class="ar"></i>${BEAM}</button></div>`, 'p-result still'); if (window.SH_AUTO) setTimeout(() => this.act('next'), 60);
  },
  saveHi() { const h = Store.data.hi; if (!G.practice && G.score > (h[G.diff] || 0)) h[G.diff] = G.score; Store.save(); },
  ending() {
    const P = ENDING[G.char]; let i = 0; G.mode = 'end'; this.hudEl.hidden = true; Snd.bgm('ending'); BG.set('title'); BG.tint = [1, 0, 0, 1]; const K = this.key('ending_' + G.char); BG.tDim = K ? 0 : .9; if (K) BG.dim = 0; GLR.flash[3] = 1; const tx = () => `<span>${esc(P[i]).replace(/\n/g, '<br>')}</span>`;
    const go = () => {
      if (i < P.length) { if (i) $('.p-end p').innerHTML = tx(); else this.show(`<div class="tapall" data-a="endNext"><i class="shade"></i><p>${tx()}</p><small>點一下繼續<i class="em lit"></i></small></div>`, 'p-end'); i++; }
      else { Store.data.clears[G.diff] = (Store.data.clears[G.diff] || 0) + 1; this.saveHi(); this.show(`<i class="shade"></i><h1 class="logo"><span>樹海</span><span>一夜花</span></h1><div class="low"><p class="tx">${DIFFS[G.diff].name}難度　通關${G.contUsed ? `　續關 ${G.contUsed} 次` : '　一次都沒有續關'}</p><p class="pt">${fmt(G.score)}</p><p class="tx">謝謝你陪她開完這一夜</p><button class="next" data-a="title"><span>回到標題</span><i class="ar"></i>${BEAM}</button></div>`, 'p-fin'); }
    }; this.endNext = go; go();
  },
  act(a, v) {
    const s = Store.data.set; switch (a) {
      case 'start': return this.chars(); case 'title': resetPools(); G.practice = null; this.endTalk(); return this.title(); case 'help': return this.help(); case 'settings': return this.settings(); case 'practice': resetPools(); G.practice = null; G.mode = 'title'; this.paused = false; this.hudEl.hidden = true; Snd.bgm('title'); return this.practice();
      case 'spin': return this.spin(+v); case 'shot': return this.shot(+v); case 'diffs': return this.diffs(); case 'from': this.from = +v; return this.diffs(); case 'go': Store.data.diff = +v; Store.save(); return Main.newGame(+v, Store.data.shot, min(this.from || 1, Store.data.stages)); case 'pd': Store.data.diff = +v; Store.save(); return this.practice(); case 'ps': return Main.practice(+v); case 'psAgain': return Main.practice(G.practice.idx);
      case 'hot': return Main.resumeHot(); case 'resume': return this.resume(); case 'resumeMenu': return this.pauseMenu(); case 'retry': return Main.retryStage(); case 'cont': return Main.cont(); case 'next': this.paused = false; this.hide(); return this.next && this.next(); case 'endNext': return this.endNext();
      case 'tg': s[v] = !s[v]; Store.save(); return this.settings(); case 'side': s.side = v; Store.save(); this.applySide(); return this.settings(); case 'q': s.quality = v; Store.save(); Main.quality(v === 'auto' ? 2 : +v); return this.settings();
    }
  },
  hintShow(t, ms) { const h = this.hintEl; h.innerHTML = t; h.hidden = false; clearTimeout(this.ht); if (ms) this.ht = setTimeout(() => { h.hidden = true; }, ms); }, hintHide() { this.hintEl.hidden = true; }
};
