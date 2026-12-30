/* 譜面跟著編曲的音符走：lv_c.json 裡的 chart 由 製作工具 從旋律、銅管、鼓直接算出來。
   一格是十六分音符。A 油門（中間）L 左燈 R 右燈 B 煞車長按 同一格有兩個單拍就是雙押，兩個一起按 */
let PATH = [[0, -4.95]]; // 換車道：[小節, 中心]，G.cast 會換成這首歌的
function pathX(bar) { let x = PATH[0][1]; for (let i = 1; i < PATH.length; i++) { const u = sm(PATH[i][0], PATH[i][0] + 1, bar); x += (PATH[i][1] - PATH[i - 1][1]) * u; } return x; }
function makeChart(j, hard) {
  const st = 60 / j.bpm / 4, sw = j.swing || 0, at = g => (g + (g % 2 ? sw : 0)) * st; /* 搖擺的歌，反拍往後靠一點 */ return j.chart.filter(c => hard || !c[3]).map((c, i) => { let [g, ty, ge, , m, src] = c; if (!hard && c.length > 6) { ty = c[6]; ge = c[7]; } const n = { i, g, t: at(g), ty, m, src, lane: { A: 1, B: 1, L: 0, R: 2 }[ty] }; if (ty === 'B') { n.ge = ge; n.end = at(ge); } return n; }).map((n, i, N) => { const m = N[i + 1]; if (m && m.g === n.g) { n.pr = m; m.pr = n; } return n; });
}
