'use strict';
/* 觸控：手指拖多少，角色就走多少，手指放哪裡都可以；點一下畫面放大招。也支援滑鼠和鍵盤 */
const Input = {
  ax: 0, ay: 0, id: null, lx: 0, ly: 0, slow: false, two: null, keys: {}, touch: matchMedia('(pointer:coarse)').matches, mouse: null, down: false, moved: 0,
  /* 點一下：按下到放開不超過 TAP.ms 毫秒、離起點不超過 TAP.px 像素。
     選單、對話、暫停剛結束的 calm 毫秒內不算；拖曳放開後 bounce 毫秒內又碰到，當作手指跳了一下，也不算 */
  TAP: { ms: 220, px: 8, calm: 800, bounce: 90 }, taps: new Map(), busyT: 0, dragUp: -1e9, dryT: -1e9,
  busy() { return G.mode !== 'play' || UI.talking || UI.paused || !!UI.scr || G.over; },
  tapDown(e) { const t = e.timeStamp; this.taps.set(e.pointerId, { t, x: e.clientX, y: e.clientY, ok: !this.busy() && Main.cd <= 0 && G.st > 45 && t - this.busyT > this.TAP.calm && !(this.id === null && t - this.dragUp < this.TAP.bounce) }); },
  tapMove(e) { const p = this.taps.get(e.pointerId); if (p && hypot(e.clientX - p.x, e.clientY - p.y) > this.TAP.px) p.ok = p.far = false; },
  tapUp(e) {
    const p = this.taps.get(e.pointerId); if (!p) return; this.tapMove(e); this.taps.delete(e.pointerId); const short = e.timeStamp - p.t <= this.TAP.ms;
    if (e.type !== 'pointerup' || !short || p.far === false) { this.dragUp = e.timeStamp; return; }
    if (!p.ok || this.busy() || bomb()) return; if (G.bombs <= 0 && !G.practice && PL.alive && G.bombT <= 0 && e.timeStamp - this.dryT > 8000) { this.dryT = e.timeStamp; UI.toast('沒有大招了，擦過子彈可以集氣'); }
  },
  init(el) {
    el.addEventListener('pointerdown', e => { if (e.target.closest('button,input,.screen,#bombBtn,#pauseBtn')) return; e.preventDefault(); if (UI.talking) return UI.advance(); if (e.pointerType === 'mouse') { if (e.button === 2) return bomb(); this.down = true; return; } this.touch = true; this.tapDown(e); if (this.id === null) { this.id = e.pointerId; this.lx = e.clientX; this.ly = e.clientY; } else if (this.two === null) { this.two = e.pointerId; this.slow = true; } });
    const mv = e => { if (e.pointerType === 'mouse') { if (this.touch && e.movementX === 0 && e.movementY === 0) return; const r = el.getBoundingClientRect(); this.mouse = [(e.clientX - r.left) / r.width * FW, (e.clientY - r.top) / r.height * FH]; this.useMouse = true; return; } this.tapMove(e); if (e.pointerId !== this.id) return; const r = el.getBoundingClientRect(), s = FW / r.width * Store.data.set.sens * (this.two !== null ? .5 : 1), dx = e.clientX - this.lx, dy = e.clientY - this.ly; this.ax += dx * s; this.ay += dy * s; this.moved += abs(dx) + abs(dy); this.lx = e.clientX; this.ly = e.clientY; };
    window.addEventListener('pointermove', mv, { passive: true });
    const up = e => { this.tapUp(e); if (e.pointerId === this.id) { this.id = null; if (this.two !== null) { this.two = null; this.slow = false; } } else if (e.pointerId === this.two) { this.two = null; this.slow = false; } if (e.pointerType === 'mouse') this.down = false; };
    window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up); el.addEventListener('contextmenu', e => e.preventDefault());
    for (const t of ['touchstart', 'touchmove']) el.addEventListener(t, e => { if (!e.target.closest('.scroll,input,button,[data-a]')) e.preventDefault(); }, { passive: false });
    window.addEventListener('keydown', e => { if (e.repeat) return; this.keys[e.code] = true; this.useMouse = false; if (e.code.startsWith('Arrow') || e.code === 'Space') e.preventDefault(); if (UI.talking && ['KeyZ', 'Enter', 'Space'].includes(e.code)) return UI.advance(); if (e.code === 'KeyX') bomb(); if (e.code === 'Escape' || e.code === 'KeyP') UI.togglePause(); this.slow = !!(this.keys.ShiftLeft || this.keys.ShiftRight); });
    window.addEventListener('keyup', e => { this.keys[e.code] = false; this.slow = !!(this.keys.ShiftLeft || this.keys.ShiftRight) || this.two !== null; });
    const watch = () => { requestAnimationFrame(watch); if (this.busy()) this.busyT = performance.now(); }; watch();
    window.addEventListener('blur', () => { this.taps.clear(); this.keys = {}; this.id = this.two = null; this.slow = false; });
  },
  take() {
    let x = this.ax, y = this.ay; this.ax = this.ay = 0; if (this.bot) return this.bot();
    const K = this.keys, kx = (K.ArrowRight || K.KeyD ? 1 : 0) - (K.ArrowLeft || K.KeyA ? 1 : 0), ky = (K.ArrowDown || K.KeyS ? 1 : 0) - (K.ArrowUp || K.KeyW ? 1 : 0); if (kx || ky) { const s = (this.slow ? 1.9 : 4.4) / (kx && ky ? 1.414 : 1); x += kx * s; y += ky * s; }
    else if (this.mouse && this.useMouse && !this.touch) { x = (this.mouse[0] - PL.x) * .5; y = (this.mouse[1] - PL.y) * .5; } return [x, y];
  },
  clear() { this.ax = this.ay = 0; },
  firing() { return true; },
  /* 觸控時手指離開就放慢，讓人有空放大招 */
  lifted() { return this.touch && this.id === null && Store.data.set.slow && !this.bot; }
};
