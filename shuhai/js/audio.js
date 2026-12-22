'use strict';
/* 音樂與音效 */
const Snd = {
  ctx: null, buf: {}, sfxMap: null, cur: null, want: null, last: {}, meta: null,
  init() { // 必須由玩家點擊觸發
    if (this.ctx) { if (this.ctx.state !== 'running') this.ctx.resume().catch(() => { }); return; }
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return; const c = this.ctx = new C({ latencyHint: 'interactive' }); this.comp = c.createDynamicsCompressor(); this.comp.threshold.value = -10; this.comp.ratio.value = 5; this.comp.connect(c.destination); this.gB = c.createGain(); this.gS = c.createGain(); this.gB.connect(this.comp); this.gS.connect(this.comp); this.vol(); c.resume().catch(() => { });
    this.load('sfx').then(b => { this.sfxBuf = b; }); if (this.want) this.play(this.want);
  },
  vol() { if (!this.ctx) return; const s = Store.data.set; this.gB.gain.value = s.bgm ** 1.5; this.gS.gain.value = s.sfx ** 1.5 * 1.35; },
  load(n) { return this.buf[n] || (this.buf[n] = fetch('audio/' + n + (n === 'sfx' ? '.wav' : '.mp3')).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(a => this.ctx.decodeAudioData(a)).catch(() => { delete this.buf[n]; return null; })); },
  bgm(n, fade = 1) { if (n === this.want) return; this.want = n; if (!this.ctx) return; if (this.cur) { const k = this.cur; k.g.gain.setTargetAtTime(0, this.ctx.currentTime, fade / 3); setTimeout(() => { try { k.s.stop(); } catch (e) { } }, fade * 1000 + 300); this.cur = null; } if (n) this.play(n); },
  async play(n) { const b = await this.load(n); if (!b || this.want !== n || this.cur) return; const M = (window.AUDIO_META || {}).bgm || {}, m = M[n], s = this.ctx.createBufferSource(), g = this.ctx.createGain(); s.buffer = b; s.loop = true; if (m) { s.loopStart = m[0]; s.loopEnd = m[1]; } s.connect(g); g.connect(this.gB); s.start(); this.cur = { s, g, n }; for (const k of Object.keys(this.buf)) if (k !== n && k !== 'sfx' && k !== this.keep) delete this.buf[k]; },
  preload(n) { this.keep = n; if (this.ctx) this.load(n); },
  sfx(n, v = 1) { if (!this.ctx || !this.sfxBuf) return; const m = AUDIO_META.sfx[n]; if (!m) return; const t = this.ctx.currentTime; if (t - (this.last[n] || 0) < (m[2] || .03)) return; this.last[n] = t; const s = this.ctx.createBufferSource(), g = this.ctx.createGain(); s.buffer = this.sfxBuf; g.gain.value = v; if (m[3]) s.playbackRate.value = 1 + (Math.random() - .5) * m[3]; s.connect(g); g.connect(this.gS); s.start(t, m[0], m[1]); },
  duck(on) { if (this.ctx && this.gB) this.gB.gain.setTargetAtTime(Store.data.set.bgm ** 1.5 * (on ? .4 : 1), this.ctx.currentTime, .15); },
  suspend(on) { if (this.ctx) (on ? this.ctx.suspend() : this.ctx.resume()).catch(() => { }); }
};
