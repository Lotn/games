/* 開機：等字型、畫第一格、跑迴圈；跑不動就自動降解析度 */
(async () => {
  try {
    const F = { Rock: 'rock', Script: 'script', TC: 'tc', TCB: 'tcb', VFD: 'vfd' }; await Promise.race([Promise.all(Object.keys(F).map(k => new FontFace(k, `url(font/${F[k]}.woff2)`).load().then(f => document.fonts.add(f)).catch(() => { }))), new Promise(r => setTimeout(r, 6000))]);
    boot(); S.ready = true; S.tip = 1; /* 每次打開先出現戴耳機的提示 */ const cred = document.getElementById('cred'); let last = 0, slow = 0, n = 0, low = 0;
    const loop = t => { requestAnimationFrame(loop); const raw = last ? (t - last) / 1000 : 1 / 60; last = t; if (document.hidden) return; const dt = Math.min(Math.max(raw, 0), .05); G.step(dt); G.render(); cred.hidden = S.mode !== 'select' || S.tip > 0; if (raw < .3) { n++; if (raw > .027) slow++; } if (n >= 90) { if (slow > 50 && low < 2) { low++; S.dpr = [0, 1.4, 1][low]; G.size(); } n = slow = 0; } };
    requestAnimationFrame(loop); document.getElementById('msg').className = 'off';
  } catch (e) { fail('這台裝置的瀏覽器畫不出 3D 畫面，請換 Chrome 或 Safari 試試。'); console.error(e); }
})();
