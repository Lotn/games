/* 音樂用錄好的檔，車聲和按鍵聲現場合成 */
const AU = { snd: {}, ctx: null, buf: {}, src: null, song: null, t0: 0, on: true };
AU.load = function (k) { return AU.buf[k] || (AU.buf[k] = Promise.all([fetch('music/' + k + '.mp3').then(r => { if (!r.ok) throw r.status; return r.arrayBuffer(); }).then(b => new Promise((y, n) => AU.ctx.decodeAudioData(b, y, n))), fetch('music/' + k + '.json').then(r => r.json())]).then(([b, j]) => ({ b, j })).catch(e => { delete AU.buf[k]; throw e; })); };
AU.start = function () {
  if (AU.ctx) { AU.ctx.resume(); return; } const A = window.AudioContext || window.webkitAudioContext; if (!A) return; const c = AU.ctx = new A({ latencyHint: 'interactive' }); c.resume(); AU.dry = c.createGain(); AU.dry.gain.value = .68; const out = AU.out = c.createGain(), sh = c.createWaveShaper(), cv = new Float32Array(4097); out.gain.value = .5; for (let i = 0; i < 4097; i++) { const x = (i / 2048 - 1) * 2, m = Math.abs(x); cv[i] = m < .8 ? x : Math.sign(x) * (.8 + .19 * Math.tanh((m - .8) / .19)); } sh.curve = cv; out.connect(sh); sh.connect(c.destination); /* 最後一關：超過八成才慢慢壓圓，不會破音，也不加延遲 */ AU.dry.connect(out);
  AU.master = c.createGain(); const lim = c.createDynamicsCompressor(); lim.threshold.value = -6; lim.ratio.value = 8; AU.master.connect(lim); lim.connect(out);
  AU.mus = c.createGain(); AU.mus.gain.value = .95; AU.hp = c.createBiquadFilter(); AU.hp.type = 'highpass'; AU.hp.frequency.value = 20; AU.lp = c.createBiquadFilter(); AU.lp.type = 'lowpass'; AU.lp.frequency.value = 20000; AU.an = c.createAnalyser(); AU.an.fftSize = 512; AU.an.smoothingTimeConstant = .78; AU.fd = new Uint8Array(256); AU.mus.connect(AU.hp); AU.hp.connect(AU.lp); AU.lp.connect(AU.an); AU.lp.connect(AU.master);
  const n = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), d = n.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; AU.noise = n;
  const loop = (type, f, q, g) => { const s = c.createBufferSource(); s.buffer = n; s.loop = true; const b = c.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; const G = c.createGain(); G.gain.value = g; s.connect(b); b.connect(G); G.connect(AU.master); s.start(0, Math.random()); return { b, G }; };
  for (const k in SND) { const q = atob(SND[k]), u = new Uint8Array(q.length); for (let i = 0; i < q.length; i++) u[i] = q.charCodeAt(i); c.decodeAudioData(u.buffer, b => { AU.snd[k] = b; }, () => { }); }
  AU.road = loop('lowpass', 260, .4, 0); AU.wind = loop('bandpass', 700, .5, 0); AU.sea = loop('lowpass', 520, .3, 0);
  AU.eng = c.createOscillator(); AU.eng.type = 'sawtooth'; AU.eng2 = c.createOscillator(); AU.eng2.type = 'triangle'; const ef = c.createBiquadFilter(); ef.type = 'lowpass'; ef.frequency.value = 170; AU.eg = c.createGain(); AU.eg.gain.value = 0; AU.eng.connect(ef); AU.eng2.connect(ef); ef.connect(AU.eg); AU.eg.connect(AU.master); AU.eng.start(); AU.eng2.start();
};
/* 錄好的短音效：語音、打拍子的鼓聲 */
AU.shot = function (k, g, o = {}) { const c = AU.ctx, b = AU.snd[k]; if (!c || !b) return; const s = c.createBufferSource(), G = c.createGain(); s.buffer = b; s.playbackRate.value = o.rate || 1; G.gain.value = g; s.connect(G); let e = G; if (o.pan && c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = o.pan; G.connect(p); e = p; } e.connect(o.dry ? AU.dry : AU.master); s.start(o.at ? Math.max(c.currentTime, o.at) : 0); };
/* 開場只有街道聲：遠處的車流、蟲聲、一點海浪 */
AU.amb = async function (g) { const c = AU.ctx; if (!c) return; AU.ambG = g; if (AU.am) { AU.am.gain.setTargetAtTime(g, c.currentTime, g > .01 ? .5 : .22); return; } if (g < .01) return; let r; try { r = await AU.load('amb'); } catch (e) { return; } if (AU.am) return AU.amb(AU.ambG); const s = c.createBufferSource(); s.buffer = r.b; s.loop = true; s.loopStart = r.j.start; s.loopEnd = r.j.end; AU.am = c.createGain(); AU.am.gain.value = 0; s.connect(AU.am); AU.am.connect(AU.master); s.start(0, r.j.start); AU.am.gain.setTargetAtTime(AU.ambG, c.currentTime, .5); };
/* 倒數：1、2、3、GO 對在歌的前四拍 */
AU.count = function (st) { for (let i = 0; i < 4; i++) AU.shot('v' + (i + 1), i === 3 ? .95 : .8, { at: AU.zero - (4 - i) * st - VLEAD }); };
AU.muffle = function (f) { if (!AU.ctx || AU.mf === f) return; AU.mf = f; AU.lp.frequency.setTargetAtTime(f, AU.ctx.currentTime, .06); };
AU.play = async function (k) {
  if (!AU.ctx) return; const c = AU.ctx; AU.song = k; if (AU.src) { const s = AU.src, t = c.currentTime; s.playbackRate.setValueAtTime(1, t); s.playbackRate.linearRampToValueAtTime(.02, t + .38); s.stop(t + .4); AU.src = null; }
  let r; try { r = await AU.load(k); } catch (e) { try { r = await AU.load(k); } catch (e2) { return; } } if (AU.song !== k || AU.src) return; const s = c.createBufferSource(); s.buffer = r.b; s.loop = true; s.loopStart = r.j.start; s.loopEnd = r.j.end; s.connect(AU.mus); const t = c.currentTime + (k === 'c' ? .05 : .55); s.start(t, r.j.start); AU.src = s; AU.t0 = t; AU.len = r.j.end - r.j.start;
  const radio = k === 'c'; AU.hp.frequency.setTargetAtTime(radio ? 330 : 20, t, .02); AU.lp.frequency.setTargetAtTime(radio ? 3600 : 20000, t, .02);
};
/* 漏拍時主旋律退到後面，下一拍打中就回來：兩份混音互相淡入淡出 */
AU.layer = function (k, v, tc) { const g = AU.sg && AU.sg[k]; if (g) g.gain.setTargetAtTime(v, AU.ctx.currentTime, tc); };
/* 停掉現在的歌（像卡帶被退出來） */
AU.stop = function () { AU.song = null; if (!AU.src || !AU.ctx) return; const s = AU.src, t = AU.ctx.currentTime; for (const q of AU.srcs && AU.srcs.includes(s) ? AU.srcs : [s]) try { q.playbackRate.setValueAtTime(1, t); q.playbackRate.linearRampToValueAtTime(.02, t + .38); q.stop(t + .4); } catch (e) { } AU.src = null; };
/* 關卡版的歌：找出第一聲預備拍的真正位置，扣掉各家瀏覽器解 mp3 多出來的空白 */
AU.sync = function (b) { const n = Math.min(b.length, b.sampleRate * 5), a = b.getChannelData(0), c = b.numberOfChannels > 1 ? b.getChannelData(1) : a; for (let i = 0; i < n; i++) if (Math.abs(a[i]) > .1 || Math.abs(c[i]) > .1) return i / b.sampleRate; return -1; };
AU.level = async function (k) { // 一首歌四軌：主幹、主旋律、律動、亮的那層。只留最近一首，手機記憶體才夠
  AU.want = k; if (AU.lv && AU.lv.k === k) return AU.lv.r; const pd = AU.pend || (AU.pend = {}); if (!pd[k]) { pd[k] = AU.fetchLv(k); const fin = () => { delete pd[k]; }; pd[k].then(fin, fin); } return pd[k];
};
AU.fetchLv = async function (k) {
  const ok = () => { if (AU.want !== k) throw 'skip'; }; /* 換歌了就別再解壓縮，省記憶體 */ const get = async (u, f) => { for (let i = 0; ; i++) try { const r = await fetch(u); if (!r.ok) throw r.status; return await r[f](); } catch (e) { if (i) throw e; } };
  const j = await get('music/lv_' + k + '.json', 'json'), ks = Object.keys(j.stems), B = await Promise.all(ks.map(s => get(`music/lv_${k}_${s}.mp3`, 'arrayBuffer').then(b => { ok(); AU.lv = null; return new Promise((y, n) => AU.ctx.decodeAudioData(b, y, n)); }))), r = { j, st: {}, b: B[Math.max(0, ks.indexOf(ks.includes('pre') ? 'pre' : 'base'))] }; ks.forEach((s, i) => { r.st[s] = B[i]; }); const s = AU.sync(r.b); r.lead = j.pre + (s < 0 || Math.abs(s - j.sync) > .3 ? 0 : s - j.sync); ok(); AU.lv = { k, r }; return r;
};
AU.begin = function (r, wait, skip = 0) { // 四軌排在同一個時刻開始；skip：從歌的第幾秒進去。時鐘：歌的第一拍是 0
  const c = AU.ctx, t = c.currentTime + wait, fp = skip > 0 ? r.lead + skip : 0; AU.sg = {}; AU.srcs = [];
  for (const k in r.st) { const s = c.createBufferSource(), g = c.createGain(), o = r.j.stems[k] - fp; s.buffer = r.st[k]; g.gain.value = k === 'gr' || k === 'sh' ? .3 : 1; s.connect(g); g.connect(AU.mus); s.start(t + Math.max(0, o), Math.max(0, -o)); AU.sg[k] = g; AU.srcs.push(s); }
  AU.hp.frequency.setTargetAtTime(20, c.currentTime, .02); AU.lp.frequency.setTargetAtTime(20000, c.currentTime, .02); AU.src = AU.srcs[0]; AU.song = 'level'; AU.zero = t + r.lead - fp; AU.lt = AU.lat(); AU.clk = null;
};
/* 音訊時鐘接到畫面時鐘：平滑掉瀏覽器一格一格跳的誤差 */
AU.tick = function () { if (!AU.ctx) return; const raw = AU.ctx.currentTime - performance.now() / 1000; if (AU.ctx.state !== 'running') return; if (AU.clk === null || AU.clk === undefined || Math.abs(raw - AU.clk) > .06) AU.clk = raw; else AU.clk += (raw - AU.clk) * .03;
  /* 玩到一半延遲真的變了（換輸出、瀏覽器更正回報）：慢慢跟過去，不跳 */ const w = AU.lat(), d = w - AU.lt; if (Math.abs(d) > .02) AU.gl = 1; if (AU.gl) { const now = performance.now() / 1000, q = Math.min(.05, now - (AU.gt || now)) * .25; if (Math.abs(d) <= Math.max(q, .001)) { AU.lt = w; AU.gl = 0; } else AU.lt += Math.sign(d) * q; } AU.gt = performance.now() / 1000; };
AU.at = ms => ms / 1000 + (AU.clk || 0) - AU.zero - (AU.lt || 0);
/* 延遲：從排進去到耳朵聽到要多久（秒）。
   有線和喇叭：瀏覽器回報的值，加玩家自己調的一點點。
   無線：回報的值常常是 0 或中途才跳，所以不靠它，直接用玩家聽著點出來的總延遲；只有調的時候回報就可信，才跟著它後來的變化走 */
AU.lt = 0; AU.rep = () => AU.ctx ? Math.min(.7, AU.ctx.outputLatency || AU.ctx.baseLatency || 0) : 0;
AU.bt = () => SAVE.dev === 'b' && SAVE.bt || null;
AU.lat = () => { const r = AU.rep(), b = AU.bt(); if (!b) return r + .006 + (SAVE.off || 0) / 1000; /* 壓縮器固定慢 6 毫秒 */ const m = r * 1000, v = b.rep >= 60 && m >= 60 && Math.abs(m - b.rep) > 25 ? m - b.rep : 0; return Math.max(0, b.d + v) / 1000; };
/* 無線時，照譜面的聲音要提早這麼多秒排出去，聽起來才在拍上；有線是 0，走原本「打下去才響」 */
AU.ahead = () => AU.bt() && P.on && P.fake === null && AU.ctx ? AU.lt : 0;
AU.qz = (d = 1) => { const t = AU.ctx.currentTime + .01 - AU.zero, s = P.st / d; return AU.zero + Math.ceil(t / s) * s; };
AU.rel = at => at ? Math.max(0, at - AU.ctx.currentTime) : 0;
AU.beat = function (bpm) { if (!AU.src || !AU.ctx) return -1; const t = AU.ctx.currentTime - AU.t0 - (AU.ctx.outputLatency || AU.ctx.baseLatency || 0); return t < 0 ? -1 : (t % AU.len) * bpm / 60; };
AU.car = function (v, tun, rev = 0) { if (!AU.ctx) return; const t = AU.ctx.currentTime, k = v / 30 + rev * 2.1, S = (p, x) => p.setTargetAtTime(x, t, .15); S(AU.eng.frequency, 38 + k * 34); S(AU.eng2.frequency, 57 + k * 51); S(AU.eg.gain, .05 + k * .035 + tun * .03); S(AU.road.G.gain, Math.min(k, 1) * .085 + tun * k * .06); S(AU.wind.G.gain, Math.min(k * k, 2) * .030); S(AU.sea.G.gain, (1 - tun) * (.018 + (1 - k) * .03) * (1 + .6 * Math.sin(t * .7))); };
AU.hit = function (type, f, q, g, dec, o = {}) { if (!AU.ctx) return; const c = AU.ctx, t = c.currentTime + (o.at || 0), s = c.createBufferSource(); s.buffer = AU.noise; const b = c.createBiquadFilter(); b.type = type; b.frequency.setValueAtTime(f, t); if (o.to) b.frequency.exponentialRampToValueAtTime(o.to, t + dec); b.Q.value = q; const G = c.createGain(); G.gain.setValueAtTime(0, t); G.gain.linearRampToValueAtTime(g, t + (o.att || .002)); G.gain.exponentialRampToValueAtTime(.0004, t + (o.att || .002) + dec); s.connect(b); b.connect(G); let e = G; if (o.pan !== undefined && c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = o.pan; G.connect(p); e = p; } e.connect(AU.master); s.start(t, Math.random()); s.stop(t + dec + (o.att || 0) + .1); };
AU.tone = function (f, g, dec, o = {}) { if (!AU.ctx) return; const c = AU.ctx, t = c.currentTime + (o.at || 0), s = c.createOscillator(); s.type = o.type || 'sine'; s.frequency.setValueAtTime(f, t); if (o.to) s.frequency.exponentialRampToValueAtTime(o.to, t + dec); const G = c.createGain(); G.gain.setValueAtTime(0, t); G.gain.linearRampToValueAtTime(g, t + .004); G.gain.exponentialRampToValueAtTime(.0004, t + dec); s.connect(G); G.connect(AU.master); s.start(t); s.stop(t + dec + .05); };
const NOTE = { n1: 76, n2: 81, n3: 86 }, PENTA = [69, 71, 73, 76, 78, 81, 83, 85, 88, 90, 93];
/* 打擊聲不走壓縮器，直接出去，少掉幾毫秒的延遲 */
AU.ding = (m, g, pan, at) => { const k = m < 79 ? 'n1' : m < 84 ? 'n2' : 'n3'; AU.shot(k, g, { rate: Math.pow(2, (m - NOTE[k]) / 12), pan, dry: 1, at }); };
const KT = () => SONG[S.lv].kt, KR = () => Math.pow(2, (KT() > 4 ? KT() - 12 : KT()) / 12); // 音效跟著這首歌的調
const SFX = {
  hit(n, q, pair, two, at) { const p = n.ty === 'B' ? 0 : (n.lane - 1) * .35; if (two) { AU.shot('W', q === 'p' ? .50 : .30, { dry: 1, at }); return; } const g = (pair ? .70 : 1) * (at ? .85 : 1); if (q === 'p') { AU.shot(n.ty, .72 * g, { pan: p, dry: 1, at }); AU.shot('P', (n.m ? .20 : .34) * g, { pan: p, dry: 1, at }); if (n.m) AU.ding(n.m, .40 * g, p, at); } else { AU.shot('G', .62 * g, { pan: p, dry: 1 }); AU.shot(n.ty, .20, { pan: p, dry: 1 }); } }, empty() { AU.shot('E', .20, { dry: 1 }); }, miss() { AU.shot('X', .34); }, tail(at) { AU.shot('T', .42, { dry: 1, at }); AU.shot('P', .30, { dry: 1, at }); }, /* 連打：每下只有很輕的一聲，敲越快越輕，總音量不會變大 */
  rev(on, gap, g, at) { if (gap < .055) return; const q = Math.min(1, gap / .16); if (on) AU.ding(PENTA[Math.min(PENTA.length - 1, Math.floor(g * PENTA.length))] + KT(), .13, 0, at); else AU.shot('E', .16 * q, { dry: 1 }); }, shift(n) { AU.hit('bandpass', 500, .8, .07, .22, { to: 1400, att: .04 }); AU.ding(69 + KT() + [0, 0, 4, 7, 9, 12][n], .20, 0); }, gap(at) { AU.hit('bandpass', 1800, .6, .10, 1.1, { to: 260, att: .05, at: AU.rel(at) }); },
  mile(up, at) { AU.shot('crash', .50, { at }); AU.shot('ar', .42, { rate: up * KR(), at }); }, full() { AU.shot('ar', .15, { rate: .5 * KR() }); }, fever(n, at) { AU.shot('crash', .62, { at }); AU.shot('ar', .40, { rate: UPK(n > 1 ? SEC.mag : SEC.fev) * KR(), at }); }, riser(at) { AU.shot('rev', .42, { at }); }, boom(b) { AU.hit('lowpass', 210, .6, .20 + .12 * b, .5, { to: 60 }); AU.hit('highpass', 3800, .6, .035, .7, { at: .16, att: .12 }); }, wake(at) { AU.shot('crash', .55, { at }); },
  key() { AU.hit('bandpass', 2400, 1.2, .22, .035); AU.tone(180, .10, .05); }, tape() { AU.hit('bandpass', 900, 1, .5, .06); AU.tone(110, .28, .09, { to: 60 }); AU.hit('bandpass', 1900, 1.4, .3, .05, { at: .2 }); AU.tone(150, .22, .08, { at: .2, to: 80 }); },
  door() { AU.hit('lowpass', 700, .7, .55, .12); AU.tone(95, .42, .16, { to: 48 }); AU.hit('bandpass', 1500, 2, .14, .04, { at: .05 }); }, blink(i) { AU.hit('bandpass', i ? 2100 : 1500, 6, .16, .025); },
  shutter() { AU.hit('highpass', 2600, .8, .4, .03); AU.hit('bandpass', 1400, 1, .34, .05, { at: .07 }); for (let i = 0; i < 9; i++) AU.hit('bandpass', 1100, 3, .05, .02, { at: .16 + i * .028 }); },
  pass(p) { AU.hit('bandpass', 900, .7, .22, .5, { to: 320, att: .16, pan: p }); }, off(i) { AU.hit('lowpass', 420, 1, .55, .14); AU.tone(70 - i * 9, .30, .5, { to: 40 }); }, cover() { [0, 4, 7, 11, 14].forEach((n, i) => AU.tone(311 * Math.pow(2, n / 12), .07, 1.6, { at: i * .07, type: 'triangle' })); }
};
