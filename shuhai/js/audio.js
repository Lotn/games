'use strict';
/* 音樂與音效 */
const Snd = {
  ctx: null, buf: {}, sfxMap: null, cur: null, want: null, last: {}, meta: null, turn: {}, on: {}, MAXV: 5,
  init() { // 必須由玩家點擊觸發
    if (this.ctx) { if (this.ctx.state !== 'running') this.ctx.resume().catch(() => { }); return; }
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return; const c = this.ctx = new C({ latencyHint: 'interactive' }); this.graph(c); this.vol(); c.resume().catch(() => { });
    this.load('sfx').then(b => { this.sfxBuf = b; }); if (this.want) this.play(this.want);
  },
  /* 音樂、音效 → 壓縮 → 柔和收住峰值，密集時不會爆音 */
  graph(c) {
    this.comp = c.createDynamicsCompressor(); this.comp.threshold.value = -10; this.comp.ratio.value = 5; const half = c.createGain(), w = c.createWaveShaper(), N = 4097, q = new Float32Array(N); half.gain.value = .5;
    for (let i = 0; i < N; i++) { const x = (i / (N - 1) * 2 - 1) * 2, a = Math.abs(x), y = a < .7 ? a : .7 + .29 * Math.tanh((a - .7) / .29); q[i] = x < 0 ? -y : y; } w.curve = q; // 0.7 以下原樣通過，以上慢慢收，不會硬切
    this.comp.connect(half); half.connect(w); w.connect(c.destination); this.gB = c.createGain(); this.gS = c.createGain(); this.gB.connect(this.comp); this.gS.connect(this.comp);
  },
  vol() { if (!this.ctx) return; const s = Store.data.set; this.gB.gain.value = s.bgm ** 1.5; this.gS.gain.value = s.sfx ** 1.5 * 1.35; },
  raw: {}, bytes(n) { return this.raw[n] || (this.raw[n] = fetch('audio/' + n + (n === 'sfx' ? '.wav' : '.mp3')).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); })); },
  /* 畫面好了就先下載音效和標題曲，點下去馬上有聲音 */
  async early() { while (!window.SH_READY) await new Promise(r => setTimeout(r, 150)); try { if (!this.ctx) await this.bytes('sfx'); if (!this.ctx) await this.bytes('title'); } catch (e) { this.raw = {}; } },
  load(n) { return this.buf[n] || (this.buf[n] = this.bytes(n).finally(() => { delete this.raw[n]; }).then(a => this.ctx.decodeAudioData(a)).catch(() => { delete this.buf[n]; return null; })); },
  bgm(n, fade = 1) { if (n === this.want) return; this.want = n; if (!this.ctx) return; if (this.cur) { const k = this.cur; k.g.gain.setTargetAtTime(0, this.ctx.currentTime, fade / 3); setTimeout(() => { try { k.s.stop(); } catch (e) { } }, fade * 1000 + 300); this.cur = null; } if (n) this.play(n); },
  async play(n) { const b = await this.load(n); if (!b || this.want !== n || this.cur) return; const M = (window.AUDIO_META || {}).bgm || {}, m = M[n], s = this.ctx.createBufferSource(), g = this.ctx.createGain(); s.buffer = b; s.loop = true; if (m) { s.loopStart = m[0]; s.loopEnd = m[1]; } s.connect(g); g.connect(this.gB); s.start(); this.cur = { s, g, n }; for (const k of Object.keys(this.buf)) if (k !== n && k !== 'sfx' && k !== this.keep) delete this.buf[k]; },
  preload(n) { this.keep = n; if (this.ctx) this.load(n); },
  sfx(n, v = 1) {
    if (!this.ctx || !this.sfxBuf) return; const m = AUDIO_META.sfx[n]; if (!m) return; const t = this.ctx.currentTime; if (t - (this.last[n] || 0) < (m[1] || .03)) return; this.last[n] = t;
    const V = m[0], i = this.turn[n] = ((this.turn[n] ?? -1) + (V.length > 2 && Math.random() < .3 ? 2 : 1)) % V.length, q = V[i], r = m[2] ? 1 + (Math.random() - .5) * m[2] : 1; // 同一種音效輪流放不同錄音
    const o = this.on[n] = (this.on[n] || []).filter(k => k.end > t); if (o.length >= this.MAXV) { const k = o.shift(); k.g.gain.setTargetAtTime(0, t, .012); k.s.stop(t + .06); } // 同一種最多疊 5 聲
    const s = this.ctx.createBufferSource(), g = this.ctx.createGain(); s.buffer = this.sfxBuf; g.gain.value = v; s.playbackRate.value = r; s.connect(g); g.connect(this.gS); s.start(t, q[0], q[1]); o.push({ s, g, end: t + q[1] / r });
  },
  duck(on) { if (this.ctx && this.gB) this.gB.gain.setTargetAtTime(Store.data.set.bgm ** 1.5 * (on ? .4 : 1), this.ctx.currentTime, .15); },
  suspend(on) { if (this.ctx) (on ? this.ctx.suspend() : this.ctx.resume()).catch(() => { }); }
};
Snd.early();
