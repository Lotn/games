'use strict';
/* 啟動、主迴圈、畫質自動調整、關卡切換 */
const Main = {
  last: 0, acc: 0, k: 1, ft: [], qi: 2, lift: 1, cd: 0,
  async boot() {
    Scene.hook(); this.size(); Art.keys = Object.assign({}, (window.IMG_MANIFEST || {}).keys); UI.key('title'); const boot = document.createElement('div'); boot.className = 'screen boot'; boot.innerHTML = '<p>樹海正在漲潮…</p><i class="beam"></i>'; $('#screens').append(boot);
    if (!GLR.init($('#cv'))) { boot.innerHTML = '<p>這個瀏覽器不支援 WebGL2，請用新版 Chrome 或 Safari 開啟。</p>'; return; }
    const q = Store.data.set.quality; GLR.quality = q === 'auto' ? 2 : +q; await new Promise(r => setTimeout(r, 30)); await Promise.all([Art.loadFiles(), ...['Text', 'Disp', 'Num'].map(f => document.fonts.load(`20px ${f}`, f === 'Num' ? '0' : '樹海').catch(() => 0))]); buildAtlas(); Art.buildSprites(); Atlas.upload();
    Scene.init(); UI.init(); Input.init($('#stage')); this.fit(); new ResizeObserver(() => this.fit()).observe($('#app')); BG.get('title'); BG.get('spell'); UI.title(); this.last = performance.now(); requestAnimationFrame(t => this.loop(t));
    addEventListener('pointerdown', () => Snd.init(), true); addEventListener('keydown', () => Snd.init(), true);
    document.addEventListener('visibilitychange', () => { if (document.hidden) { if (G.mode === 'play' && !UI.paused && !window.SH_AUTO) UI.togglePause(); Snd.suspend(true); } else { Snd.suspend(false); this.last = performance.now(); } });
    const hot = window.claude && window.claude.hot; if (hot) { try { hot.snapshot && hot.snapshot(() => G.mode === 'play' && !G.practice && this.snap ? { st: G.stage, snap: this.snap, diff: G.diff, shot: G.shot, char: G.char, cont: G.cont } : {}); const back = d => { if (d && d.st) { this.hotd = d; UI.list('遊戲更新了', '', [['hot', `從「${STAGES[d.st].name}」繼續`], ['title', '回標題']]); } }; hot.ready ? hot.ready(back) : back(hot.data); } catch (e) { } }
    window.SH_READY = true; Art.warm(Store.data.char, 'suzhi_calm', 'yutang_calm', 'lishuang_calm');
  },
  /* 手機直向填滿畫面，電腦或橫向時置中 */
  size() { const a = $('#app').getBoundingClientRect(); let w = a.width, h = a.height; const r = h / w; if (r < 1.5) { w = h / 1.72; } else if (r > 2.25) h = w * 2.25; const s = $('#stage'); s.style.width = w + 'px'; s.style.height = h + 'px'; document.documentElement.style.fontSize = w / 36 + 'px'; s.classList.toggle('short', h / w < 1.94); return [w, h]; },
  fit() { const [w, h] = this.size(), nh = Math.round(FW * h / w); if (nh !== FH) { FH = nh; PL.y = min(PL.y, FH - 20); } GLR.resize(w, h); GLR.need = 2;
  },
  quality(q) { GLR.quality = clamp(q, 0, 2); this.fit(); this.ft.length = 0; },
  loop(t) {
    requestAnimationFrame(q => this.loop(q)); if (window.SH_MANUAL) return; let dt = (t - this.last) / 1000; this.last = t; if (dt > .25 || dt < 0) dt = 1 / 60; this.autoQ(dt); this.frame(dt);
  },
  autoQ(dt) { if (Store.data.set.quality !== 'auto' || UI.paused || G.mode !== 'play' || window.SH_AUTO) return; const f = this.ft; f.push(dt); if (f.length < 100) return; const s = [...f].sort((a, b) => a - b), med = s[50]; f.length = 0; if (med > 1 / 47) { if (++this.slowN >= 2 && GLR.quality > 0) { this.slowN = 0; this.quality(GLR.quality - 1); } } else this.slowN = 0; }, slowN: 0,
  frame(dt) {
    BG.update(UI.paused ? 0 : dt * (G.slowT > 0 ? .4 : 1)); let run = !UI.paused; if (this.cd > 0) { this.cd -= dt; run = false; }
    if (run) { let sc = 1; if (G.slowT > 0) { G.slowT -= dt * 60; sc = G.slowK; } const lf = G.mode === 'play' && !UI.talking && Input.lifted() && PL.alive && G.bombT <= 0 && G.st > 60 ? .22 : 1; this.lift = lerp(this.lift, lf, 1 - Math.exp(-dt * 14)); this.acc += dt * 60 * sc * this.lift; let n = 0; while (this.acc >= 1 && n < 5) { this.acc -= 1; step(); n++; } if (n >= 5) this.acc = 0; }
    UI.typeTick(); UI.hudTick(); this.hints(dt); draw(clamp(this.acc, 0, 1));
  },
  hints() {
    if (G.mode !== 'play' || G.practice || Store.data.seenHelp || UI.talking) return; if (!this.hs) { this.hs = 1; Input.moved = 0; UI.hintShow(`<i class="finger"></i><b>${Input.touch ? '手指按著畫面拖曳' : '移動滑鼠'}</b>`); this.ht = G.t; } else if (this.hs === 1 && (Input.touch ? Input.moved > 260 : G.t - this.ht > 240)) { this.hs = 2; this.ht = G.t; UI.hintShow('<b>慢慢移動，火力會集中</b>', 4200); } else if (this.hs === 2 && G.t - this.ht > 500) { this.hs = 3; UI.hintShow(`<b>${Input.touch ? '危險時點一下畫面' : '危險時按滑鼠右鍵或 X'}</b>`, 4600); Store.data.seenHelp = true; Store.save(); }
  },
  countIn() { this.cd = .55; },
  begin(st) { G.mode = 'play'; UI.key(null); UI.hide(); UI.paused = false; UI.hudEl.hidden = false; UI.hudCache = {}; UI.bossbarEl.hidden = true; UI.spell(null); resetPools(); resetPlayer(true); G.stage = st; G.st = 0; G.overT = 0; G.over = false; G.bombT = 0; G.slowT = 0; G.vac = 0; G.stats = { kill: 0, miss: 0, bomb: 0, cap: 0, spells: 0, g0: G.graze }; const S = STAGES[st]; BG.set(S.bg); BG.tint = S.tint; BG.tDim = 1; BG.tSpeed = 1; BG.speed = 3; GLR.flash = [0, 0, 0, 1]; this.acc = 0; Input.clear(); srand(window.SH_SEED || (Math.random() * 1e9) | 0); },
  newGame(diff, shot, st = 1) { Object.assign(G, { diff, shot, char: Store.data.char, score: 0, dispScore: 0, graze: 0, gauge: 0, lives: DIFFS[diff].lives - 1, bombs: DIFFS[diff].bombs, power: st > 1 ? 3 : 1, cont: 3, contUsed: 0, practice: null, extend: 0 }); this.stage(st); },
  stage(n) { const B = ['', 'linyu', 'zhuxun', 'lian', 'yetan']; Art.warm(G.char, B[n]); const SB = ['', 'forest', 'mush', 'lake', 'heart'], SK = [[], ['spell0'], ['spell1', 'spell0'], ['spell2'], ['spell3', 'spell4']]; Scene.warm(SB[n], ...SK[n]); setTimeout(() => SB[n + 1] && Scene.warm(SB[n + 1]), 30000); if (n === 2) Art.warm('linyu'); if (n === 4) Art.warmKey('ending_' + G.char); setTimeout(() => B[n + 1] && Art.warm(B[n + 1]), 20000); this.snap = { score: G.score, graze: G.graze, gauge: G.gauge, lives: G.lives, bombs: G.bombs, power: G.power, extend: G.extend }; this.begin(n); Snd.bgm(STAGES[n].bgm); Snd.preload(STAGES[n].boss); const self = this; task((function* () { yield* STAGES[n].script(window.SH_SKIP); yield 40; Snd.sfx('stageclear', 1); UI.result(n, () => { if (n < 4) { Store.data.stages = max(Store.data.stages, n + 1); Store.save(); self.stage(n + 1); } else UI.ending(); }); yield 1; })()); },
  resumeHot() { const d = this.hotd; Store.data.char = d.char || 'suzhi'; this.newGame(d.diff, d.shot, d.st); Object.assign(G, d.snap, { cont: d.cont, dispScore: d.snap.score }); this.snap = d.snap; },
  retryStage() { UI.endTalk(); Object.assign(G, this.snap); G.lives = max(G.lives, DIFFS[G.diff].lives - 1); G.bombs = max(G.bombs, DIFFS[G.diff].bombs); G.dispScore = G.score; UI.paused = false; Snd.duck(false); Snd.want = null; if (Snd.cur) { try { Snd.cur.s.stop(); } catch (e) { } Snd.cur = null; } this.stage(G.stage); },
  cont() { G.cont--; G.contUsed++; G.score = 0; G.dispScore = 0; G.lives = DIFFS[G.diff].lives - 1; G.bombs = DIFFS[G.diff].bombs; G.power = max(G.power, 3); PL.dead = 1; UI.paused = false; UI.hide(); Snd.duck(false); },
  practice(i) { const p = SPELL_LIST[i]; Object.assign(G, { diff: Store.data.diff, shot: Store.data.shot, char: Store.data.char, score: 0, dispScore: 0, graze: 0, gauge: 0, lives: 0, bombs: 0, power: 4, practice: { idx: i }, extend: 99 }); UI.endTalk(); this.begin(p.st); Snd.duck(false); task(practiceSpell(p)); }
};
Main.boot();
