(function (root) {
  const INK = '#3a2b35';
  const rng = seed => { let a = seed | 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  const TAU = Math.PI * 2;
  const circle = (g, x, y, r) => { g.beginPath(); g.arc(x, y, Math.max(0, r), 0, TAU); };
  const oval = (g, x, y, a, b) => { g.beginPath(); g.ellipse(x, y, Math.max(0, a), Math.max(0, b), 0, 0, TAU); };
  const rr = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
  const poly = (g, pts) => { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); };
  const lin = (g, x0, y0, x1, y1, ...stops) => { const f = g.createLinearGradient(x0, y0, x1, y1); stops.forEach((c, i) => f.addColorStop(i / (stops.length - 1), c)); return f; };
  const paint = (g, fill, line = .022) => { if (fill) { g.fillStyle = fill; g.fill(); } if (line) { line *= .7; g.strokeStyle = INK; g.lineWidth = line; g.lineJoin = 'round'; g.stroke(); } };
  function tile(g, seed) {
    const r = rng(seed * 77 + 5), tones = ['#f1e6d2', '#ecdfc8', '#f5ecdb', '#e9dac3', '#efe2ce'];
    g.fillStyle = '#d3c0a4'; g.fillRect(-.5, -.5, 1, 1);
    const cut = .3 + r() * .4, flip = r() < .5, cut2 = .35 + r() * .3;
    const stones = flip ? [[0, 0, cut, cut2], [cut, 0, 1 - cut, cut2], [0, cut2, 1 - cut, 1 - cut2], [1 - cut, cut2, cut, 1 - cut2]]
      : [[0, 0, cut2, cut], [0, cut, cut2, 1 - cut], [cut2, 0, 1 - cut2, 1 - cut], [cut2, 1 - cut, 1 - cut2, cut]];
    for (const [x, y, w, h] of stones) {
      rr(g, x - .5 + .014, y - .5 + .014, w - .028, h - .028, .045);
      g.fillStyle = tones[Math.floor(r() * tones.length)]; g.fill();
      g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = .014;
      g.beginPath(); g.moveTo(x - .5 + .05, y - .5 + .03); g.lineTo(x + w - .5 - .06, y - .5 + .03); g.stroke();
      if (r() < .5) { circle(g, x - .5 + w * r(), y - .5 + h * r(), .012); g.fillStyle = 'rgba(150,120,90,.35)'; g.fill(); }
    }
  }
  const DIRT = [
    { rim: '#221f28', fill: ['#5d5a68', '#403d4a'], fleck: '#76727f' },
    { rim: '#5b341d', fill: ['#a86c40', '#85502c'], fleck: '#c99061' },
    { rim: '#2f5b2c', fill: ['#7fb552', '#558f3c'], fleck: '#a8d873' }
  ];
  function blobPoints(seed, sides) {
    const r = rng(seed * 131 + 9), pts = [];
    for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) {
      if (Math.abs(a) === 2 && Math.abs(b) === 2) { if (r() < .55) continue; }
      pts.push([a * .155 + (r() - .5) * .05, b * .155 + (r() - .5) * .05, .125 + r() * .035]);
    }
    const arm = (dx, dy) => { for (let k = -1; k <= 1; k++) for (const t of [.4, .5]) pts.push([dx * t + dy * k * .19 + (r() - .5) * .03, dy * t + dx * k * .19 + (r() - .5) * .03, .125]); };
    if (sides[0]) arm(-1, 0); if (sides[1]) arm(1, 0); if (sides[2]) arm(0, -1); if (sides[3]) arm(0, 1);
    return pts;
  }
  function dirtRim(g, kind, seed, sides) {
    g.fillStyle = DIRT[kind].rim;
    for (const [x, y, r] of blobPoints(seed, sides)) { circle(g, x, y + .012, r + .026); g.fill(); }
  }
  function dirtFill(g, kind, seed, sides) {
    const D = DIRT[kind], r = rng(seed * 17 + kind), pts = blobPoints(seed, sides);
    g.fillStyle = D.fill[1];
    for (const [x, y, q] of pts) { circle(g, x, y, q); g.fill(); }
    const glow = g.createRadialGradient(-.1, -.12, .05, 0, 0, .46); glow.addColorStop(0, D.fill[0]); glow.addColorStop(1, D.fill[0] + '00');
    g.fillStyle = glow; circle(g, 0, 0, .46); g.fill();
    if (kind === 0) {
      for (let i = 0; i < 16; i++) { circle(g, (r() - .5) * .74, (r() - .5) * .74, .02 + r() * .06); g.fillStyle = r() < .5 ? 'rgba(25,22,32,.35)' : 'rgba(150,146,160,.22)'; g.fill(); }
      for (let i = 0; i < 4; i++) {
        const x = (r() - .5) * .56, y = (r() - .5) * .56, s = .055 + r() * .035;
        poly(g, [[x - s, y + s * .3], [x - s * .5, y - s * .8], [x + s * .5, y - s], [x + s, y - s * .1], [x + s * .5, y + s * .8], [x - s * .5, y + s * .8]]);
        g.fillStyle = '#25222c'; g.fill();
        poly(g, [[x - s * .5, y - s * .8], [x + s * .5, y - s], [x + s * .2, y - s * .1], [x - s * .6, y]]); g.fillStyle = '#8b8797'; g.fill();
      }
    } else if (kind === 1) {
      for (let i = 0; i < 7; i++) { oval(g, (r() - .5) * .66, (r() - .5) * .66, .05 + r() * .07, .025 + r() * .03); g.fillStyle = 'rgba(84,46,20,.28)'; g.fill(); }
      const fx = (r() - .5) * .2, fy = (r() - .5) * .16, a = (r() - .5) * 1.2;
      g.save(); g.translate(fx, fy); g.rotate(a); g.fillStyle = 'rgba(72,38,16,.62)';
      oval(g, 0, -.07, .075, .11); g.fill(); oval(g, 0, .12, .055, .06); g.fill(); g.restore();
      for (let i = 0; i < 5; i++) { oval(g, (r() - .5) * .62 - .04, (r() - .5) * .62 - .05, .03 + r() * .04, .012 + r() * .01); g.fillStyle = 'rgba(255,226,190,.62)'; g.fill(); }
    } else {
      const tufts = [];
      for (let i = 0; i < 24; i++) tufts.push([(r() - .5) * .76, (r() - .5) * .76, .05 + r() * .05]);
      tufts.sort((a, b) => a[1] - b[1]);
      for (const [x, y, s] of tufts) {
        circle(g, x, y + .018, s); g.fillStyle = 'rgba(38,84,36,.5)'; g.fill();
        circle(g, x, y, s); g.fillStyle = r() < .5 ? '#6fa848' : '#86bd58'; g.fill();
        circle(g, x - s * .3, y - s * .35, s * .42); g.fillStyle = D.fleck; g.fill();
      }
      for (let i = 0; i < 3; i++) {
        const x = (r() - .5) * .56, y = (r() - .5) * .56;
        for (let k = 0; k < 5; k++) { circle(g, x + Math.cos(k * TAU / 5) * .026, y + Math.sin(k * TAU / 5) * .026, .019); g.fillStyle = '#fff8ef'; g.fill(); }
        circle(g, x, y, .016); g.fillStyle = '#f5b93d'; g.fill();
      }
    }
  }
  const WALL = [['#fff3dc', '#eed9b6'], ['#ffd9cf', '#eeb8ab'], ['#dcecf2', '#b7d2de'], ['#ffeaa9', '#eccd77']];
  const ROOF = [['#e8644c', '#bf4334'], ['#3f9a94', '#28736f'], ['#7a68b8', '#594a92'], ['#e39a35', '#bb7420']];
  const shadow = (g, w) => { oval(g, .06, -.035, w * .62, .085); g.fillStyle = 'rgba(58,43,53,.26)'; g.fill(); };
  function win(g, x, y, w, h, lit, box) {
    rr(g, x - w / 2, y - h, w, h, .02); paint(g, lit ? '#ffdf74' : lin(g, x, y - h, x, y, '#86c8dc', '#bfe6ea'), .018);
    g.strokeStyle = INK; g.lineWidth = .012; g.beginPath(); g.moveTo(x, y - h); g.lineTo(x, y); g.moveTo(x - w / 2, y - h * .48); g.lineTo(x + w / 2, y - h * .48); g.stroke();
    if (!lit) { g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = .016; g.beginPath(); g.moveTo(x - w * .3, y - h * .62); g.lineTo(x - w * .12, y - h * .88); g.stroke(); }
    if (box) {
      rr(g, x - w * .62, y - .008, w * 1.24, .038, .01); paint(g, '#a5673c', .014);
      ['#ff7f7a', '#fff3dc', '#ffc94a'].forEach((c, i) => { circle(g, x - w * .36 + i * w * .36, y - .018, .023); g.fillStyle = c; g.fill(); });
    }
  }
  function door(g, x, y, w, h, c) {
    g.beginPath(); g.moveTo(x - w / 2, y); g.lineTo(x - w / 2, y - h + w / 2); g.arc(x, y - h + w / 2, w / 2, Math.PI, 0); g.lineTo(x + w / 2, y); g.closePath(); paint(g, c, .018);
    circle(g, x + w * .25, y - h * .42, .013); g.fillStyle = '#ffe08a'; g.fill();
    rr(g, x - w * .75, y - .018, w * 1.5, .03, .01); paint(g, '#cbb79b', .012);
  }
  function roof(g, w, y, h, [a, b], rows) {
    const o = w / 2 + .055, t = w / 2 - .1;
    poly(g, [[-o, y], [-t, y - h], [t, y - h], [o, y]]); g.fillStyle = lin(g, -o, 0, o, 0, a, b); g.fill();
    g.save(); g.clip(); g.strokeStyle = 'rgba(58,43,53,.24)'; g.lineWidth = .014;
    for (let k = 0; k < rows; k++) { const yy = y - h * (k + .5) / rows; for (let x = -o + (k % 2) * .045; x < o; x += .09) { g.beginPath(); g.arc(x, yy, .045, 0, Math.PI); g.stroke(); } }
    g.fillStyle = 'rgba(255,255,255,.26)'; g.fillRect(-o, y - h, o * 2, .03); g.restore();
    poly(g, [[-o, y], [-t, y - h], [t, y - h], [o, y]]); paint(g, null);
    rr(g, -o - .006, y - .012, o * 2 + .012, .034, .014); paint(g, b, .016);
  }
  function walls(g, w, h, [a, b]) {
    rr(g, -w / 2, -h, w, h, .02); g.fillStyle = a; g.fill();
    g.save(); g.clip(); g.fillStyle = b; g.fillRect(w * .26, -h, w, h); g.fillStyle = 'rgba(58,43,53,.13)'; g.fillRect(-w, -h, w * 2, .045);
    g.fillStyle = 'rgba(120,90,70,.22)'; g.fillRect(-w, -.05, w * 2, .05); g.restore();
    rr(g, -w / 2, -h, w, h, .02); paint(g, null);
  }
  function house(g, l, v, lit) {
    const w = [.54, .62, .66, .74, .76][l - 1], h = [.3, .34, .56, .6, .84][l - 1], rh = [.22, .24, .24, .28, .28][l - 1];
    const W = WALL[v % 4], R = ROOF[(v * 3 + 1) % 4], doorC = ['#4a7f8f', '#a94f43', '#5b7f45', '#6a568f'][(v + 1) % 4];
    shadow(g, w);
    if (l >= 2) { rr(g, w * .2, -h - rh - .07, .1, .2, .012); paint(g, '#d9a48a'); rr(g, w * .2 - .015, -h - rh - .09, .13, .04, .01); paint(g, '#b98068', .016); }
    walls(g, w, h, W);
    if (l === 1) { door(g, .1, 0, .15, .22, doorC); win(g, -.12, -.09, .14, .12, lit); }
    if (l === 2) { door(g, 0, 0, .15, .24, doorC); win(g, -.19, -.1, .12, .13, lit, 1); win(g, .19, -.1, .12, .13, lit, 1); }
    if (l === 3) { door(g, .15, 0, .15, .24, doorC); win(g, -.13, -.09, .17, .13, lit, 1); win(g, -.16, -.35, .12, .13, lit); win(g, .15, -.35, .12, .13, lit, 1); }
    if (l === 4) {
      door(g, 0, 0, .17, .25, doorC); win(g, -.24, -.09, .13, .14, lit, 1); win(g, .24, -.09, .13, .14, lit, 1);
      win(g, -.24, -.37, .12, .14, lit); win(g, .24, -.37, .12, .14, lit); win(g, 0, -.34, .15, .18, lit);
      rr(g, -.14, -.36, .28, .035, .01); paint(g, '#fff8ea', .015); g.strokeStyle = INK; g.lineWidth = .012; for (let k = -2; k <= 2; k++) { g.beginPath(); g.moveTo(k * .055, -.36); g.lineTo(k * .055, -.43); g.stroke(); }
      rr(g, -.14, -.445, .28, .02, .008); paint(g, '#fff8ea', .012);
    }
    if (l === 5) {
      door(g, 0, 0, .18, .25, doorC);
      for (const x of [-.25, .25]) { win(g, x, -.09, .13, .14, lit, 1); win(g, x, -.35, .12, .14, lit, 1); win(g, x, -.61, .12, .13, lit); }
      win(g, 0, -.35, .15, .16, lit); win(g, 0, -.61, .13, .13, lit, 1);
      rr(g, -w / 2 - .02, -.31, w + .04, .025, .01); paint(g, '#fff8ea', .013); rr(g, -w / 2 - .02, -.57, w + .04, .025, .01); paint(g, '#fff8ea', .013);
    }
    roof(g, w, -h, rh, R, l > 3 ? 4 : 3);
    if (l >= 4) {
      const y = -h - .02; rr(g, -.09, y - .17, .18, .16, .02); paint(g, W[0], .018); circle(g, 0, y - .09, .045); paint(g, lit ? '#ffdf74' : '#a5d8e2', .015);
      poly(g, [[-.13, y - .16], [0, y - .27], [.13, y - .16]]); paint(g, R[0], .018);
    }
    if (l === 5) { const y = -h - rh; g.strokeStyle = INK; g.lineWidth = .02; g.beginPath(); g.moveTo(-.2, y); g.lineTo(-.2, y - .2); g.stroke(); g.beginPath(); g.moveTo(-.2, y - .2); g.quadraticCurveTo(-.12, y - .23, -.03, y - .17); g.quadraticCurveTo(-.11, y - .13, -.2, y - .1); g.closePath(); paint(g, '#ffc53d', .016); }
  }
  function awning(g, w, y, c) {
    const n = Math.round(w / .1), s = w / n;
    for (let i = 0; i < n; i++) { const x = -w / 2 + i * s; g.beginPath(); g.moveTo(x + s * .12, y - .11); g.lineTo(x + s * .88, y - .11); g.lineTo(x + s, y); g.arc(x + s / 2, y, s / 2, 0, Math.PI); g.closePath(); paint(g, i % 2 ? '#fff6e6' : c, .014); }
  }
  function bread(g, x, y, s) { oval(g, x, y, s, s * .62); paint(g, '#e0a04c', .014); g.strokeStyle = '#a86a28'; g.lineWidth = s * .16; for (const k of [-.45, 0, .45]) { g.beginPath(); g.moveTo(x + k * s - s * .12, y - s * .3); g.lineTo(x + k * s + s * .12, y + s * .2); g.stroke(); } }
  function goods(g, k, x, y, s) {
    if (k === 0) return bread(g, x, y, s);
    if (k === 1) { g.strokeStyle = INK; g.lineWidth = s * .16; g.beginPath(); g.moveTo(x + s * .1, y - s * .2); g.lineTo(x + s * .75, y - s * .95); g.moveTo(x + s * .35, y - s * .2); g.lineTo(x + s * .98, y - s * .8); g.stroke(); oval(g, x, y - s * .15, s * .9, s * .3); paint(g, '#ffd978', .012); g.beginPath(); g.moveTo(x - s * .95, y - s * .15); g.quadraticCurveTo(x - s * .7, y + s * .75, x, y + s * .75); g.quadraticCurveTo(x + s * .7, y + s * .75, x + s * .95, y - s * .15); g.closePath(); paint(g, '#e8604c', .014); return; }
    if (k === 2) { rr(g, x - s * .62, y - s * .5, s * 1.1, s * 1.05, s * .2); paint(g, '#8fc7a6', .014); g.strokeStyle = INK; g.lineWidth = s * .16; g.beginPath(); g.arc(x + s * .55, y, s * .3, -1.3, 1.3); g.stroke(); g.strokeStyle = 'rgba(58,43,53,.5)'; g.lineWidth = s * .12; for (const d of [-.3, .08]) { g.beginPath(); g.moveTo(x + d * s, y - s * .65); g.quadraticCurveTo(x + (d + .2) * s, y - s * .85, x + d * s, y - s * 1.05); g.stroke(); } return; }
    for (const [d, c] of [[-.45, '#5a7fc4'], [0, '#ffc94a'], [.45, '#ef6d5a']]) { rr(g, x + d * s - s * .22, y - s * .65, s * .42, s * 1.25, s * .06); paint(g, c, .012); }
  }
  function shop(g, l, v, lit) {
    const w = [.6, .68, .72, .78, .8][l - 1], h = [.36, .42, .6, .72, .92][l - 1], c = ['#ef6d5a', '#2f9d95', '#e29a2e', '#5a7fc4'][v % 4], W = WALL[(v + 2) % 4];
    shadow(g, w); walls(g, w, h, W);
    const top = l === 1 ? -.3 : -.34;
    rr(g, -w / 2 + .05, top + .03, w * .56, .24, .02); paint(g, lit ? '#ffdf74' : lin(g, 0, top, 0, 0, '#8ccbd8', '#d3eeee'), .018);
    const kind = v % 4; goods(g, kind, -w / 2 + .14, -.09, .052); goods(g, kind, -w / 2 + .28, -.09, .052);
    door(g, w / 2 - .14, 0, .15, .25, c);
    awning(g, w + .06, top, c);
    if (l >= 3) for (const x of l >= 4 ? [-.25, 0, .25] : [-.17, .17]) win(g, x, -.47 + (l > 3 ? -.02 : 0), .12, .11, lit, 1);
    if (l === 5) for (const x of [-.25, 0, .25]) win(g, x, -.71, .12, .12, lit);
    rr(g, -w / 2 - .035, -h - .05, w + .07, .075, .02); paint(g, c);
    if (l >= 2) { const s = .09 + l * .012; circle(g, 0, -h - .06 - s * .7, s + .03); paint(g, '#fff6e6', .02); goods(g, kind, 0, -h - .06 - s * .66, s * .68); }
    if (l >= 4) for (let i = 0; i < 7; i++) { const x = -w / 2 + w * i / 6, y = -h + .045 + Math.sin(i / 6 * Math.PI) * .035; circle(g, x, y, .02); paint(g, lit ? '#fff2a0' : ['#ffc53d', '#ff8a7a', '#9fd8c4'][i % 3], .01); }
    if (l === 5) for (const x of [-w / 2 + .06, w / 2 - .06]) { g.strokeStyle = INK; g.lineWidth = .016; g.beginPath(); g.moveTo(x, -h - .05); g.lineTo(x, -h - .21); g.stroke(); poly(g, [[x, -h - .21], [x + .1, -h - .175], [x, -h - .135]]); paint(g, '#ffc53d', .014); }
  }
  function flower(g, x, y, c, s = 1) {
    g.strokeStyle = '#4c8a3c'; g.lineWidth = .016; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - .075 * s); g.stroke();
    for (let k = 0; k < 5; k++) { circle(g, x + Math.cos(k * TAU / 5 - .3) * .026 * s, y - .09 * s + Math.sin(k * TAU / 5 - .3) * .026 * s, .022 * s); g.fillStyle = c; g.fill(); }
    circle(g, x, y - .09 * s, .016 * s); g.fillStyle = '#ffd34f'; g.fill();
  }
  function tree(g, x, y, s, fruit) {
    rr(g, x - .035 * s, y - .28 * s, .07 * s, .28 * s, .015); paint(g, '#96643c', .018);
    const P = [[-.15, -.36, .15], [.15, -.36, .15], [0, -.3, .16], [-.1, -.52, .15], [.1, -.53, .14], [0, -.62, .13]];
    g.fillStyle = INK; for (const [a, b, r] of P) { circle(g, x + a * s, y + b * s, r * s + .02); g.fill(); }
    g.fillStyle = '#4f9a4a'; for (const [a, b, r] of P) { circle(g, x + a * s, y + b * s, r * s); g.fill(); }
    g.fillStyle = '#74bd58'; for (const [a, b, r] of P) { circle(g, x + a * s - .03 * s, y + b * s - .035 * s, r * s * .72); g.fill(); }
    g.fillStyle = '#a5dc77'; for (const [a, b, r] of P.slice(3)) { circle(g, x + a * s - .05 * s, y + b * s - .06 * s, r * s * .3); g.fill(); }
    if (fruit) for (const [a, b] of [[-.17, -.34], [.12, -.3], [.02, -.47], [-.1, -.56], [.15, -.5]]) { circle(g, x + a * s, y + b * s, .03 * s); paint(g, '#ff7d62', .01); }
  }
  function fence(g, w, y) { g.strokeStyle = INK; for (let x = -w / 2; x <= w / 2 + .001; x += w / 6) { rr(g, x - .022, y - .11, .044, .12, .018); paint(g, '#fffaf0', .012); } rr(g, -w / 2 - .01, y - .065, w + .02, .024, .008); paint(g, '#fffaf0', .01); }
  function garden(g, l, v) {
    const w = [.62, .7, .74, .8, .84][l - 1], C = [['#ff7f7a', '#fff3dc', '#ffc94a'], ['#c79bf0', '#fff3dc', '#ff9ec0'], ['#ffc94a', '#ff8f5e', '#fff3dc'], ['#8db8ff', '#fff3dc', '#ff9ec0']][v % 4];
    oval(g, .04, -.13, w * .56, .21); g.fillStyle = 'rgba(58,43,53,.22)'; g.fill();
    oval(g, 0, -.17, w * .54, .21); paint(g, lin(g, 0, -.38, 0, .04, '#a9d873', '#79b850'));
    if (l >= 2) {
      for (const [x, y] of l >= 3 ? [[-.29, -.25], [.3, -.24]] : [[-.22, -.29], [0, -.34], [.22, -.29]]) { circle(g, x, y - .04, .1); paint(g, '#5ca04a', .018); circle(g, x - .025, y - .07, .055); g.fillStyle = '#8bcb62'; g.fill(); }
    }
    if (l === 3) tree(g, .06, -.2, .82);
    if (l === 4) tree(g, -.08, -.2, 1.12, 1);
    if (l === 5) { tree(g, -.12, -.21, 1.36, 1); g.strokeStyle = '#7a5130'; g.lineWidth = .013; g.beginPath(); g.moveTo(.09, -.62); g.lineTo(.09, -.2); g.moveTo(.21, -.6); g.lineTo(.21, -.2); g.stroke(); rr(g, .06, -.215, .18, .03, .01); paint(g, '#ef6d5a', .014); }
    if (l >= 4) { oval(g, l === 5 ? .2 : .22, -.08, .13, .05); paint(g, '#8fd3e2', .016); oval(g, l === 5 ? .17 : .19, -.09, .05, .015); g.fillStyle = 'rgba(255,255,255,.8)'; g.fill(); }
    const F = [[-.2, -.12], [-.05, -.08], [.12, -.12], [-.29, -.17], [.24, -.18], [-.13, -.03]].slice(0, l === 1 ? 4 : 6);
    if (l === 1) F.push([0, -.2], [.16, -.24], [-.16, -.25]);
    F.sort((a, b) => a[1] - b[1]).forEach(([x, y], i) => flower(g, x, y, C[i % 3], l === 1 ? 1.25 : 1.05));
    if (l <= 3) fence(g, w * .8, .035);
  }
  const building = (g, kind, l, v, lit) => [shop, house, garden][kind](g, l, v, lit);
  const PROPS = ['lamp', 'bench', 'pots', 'sapling', 'cart', 'cat', 'mailbox', 'lamp', 'bushes'];
  function prop(g, i) {
    const k = PROPS[i % PROPS.length], sh = (w, x = .03) => { oval(g, x, 0, w, w * .28); g.fillStyle = 'rgba(58,43,53,.22)'; g.fill(); };
    if (k === 'lamp') {
      sh(.12); rr(g, -.05, -.04, .1, .045, .015); paint(g, '#2c5b60', .016); rr(g, -.017, -.56, .034, .54, .012); paint(g, '#3b7b80', .014);
      const f = g.createRadialGradient(0, -.62, .02, 0, -.62, .22); f.addColorStop(0, 'rgba(255,238,150,.75)'); f.addColorStop(1, 'rgba(255,238,150,0)'); circle(g, 0, -.62, .22); g.fillStyle = f; g.fill();
      poly(g, [[-.055, -.56], [.055, -.56], [.075, -.68], [-.075, -.68]]); paint(g, '#fff0a0', .016); poly(g, [[-.095, -.68], [.095, -.68], [0, -.76]]); paint(g, '#2c5b60', .016);
      for (const x of [-.09, .09]) { circle(g, x, -.47, .035); paint(g, x < 0 ? '#ff8a7a' : '#ffd34f', .01); }
    } else if (k === 'bench') {
      sh(.3); for (const x of [-.2, .2]) { rr(g, x - .018, -.12, .036, .12, .008); paint(g, '#4b5a60', .013); }
      rr(g, -.27, -.16, .54, .05, .015); paint(g, '#d48a4a', .016); rr(g, -.27, -.29, .54, .045, .015); paint(g, '#e29a58', .016); rr(g, -.27, -.23, .54, .04, .015); paint(g, '#d48a4a', .016);
    } else if (k === 'pots') {
      sh(.26); for (const [x, c, h] of [[-.17, '#ff7f7a', 1], [.02, '#ffc94a', 1.25], [.19, '#c79bf0', .95]]) { for (const d of [-.035, .035, 0]) flower(g, x + d, -.1 - (d ? 0 : .03), c, h); poly(g, [[x - .07, -.12], [x + .07, -.12], [x + .05, 0], [x - .05, 0]]); paint(g, '#cf7650', .016); }
    } else if (k === 'sapling') { sh(.17); tree(g, 0, 0, .68, 1); }
    else if (k === 'bushes') { sh(.28); for (const [x, y, q] of [[-.16, -.09, .11], [.15, -.08, .1], [0, -.13, .13]]) { circle(g, x, y, q); paint(g, '#5ca04a', .018); circle(g, x - q * .25, y - q * .3, q * .5); g.fillStyle = '#8bcb62'; g.fill(); } for (const [x, y] of [[-.18, -.1], [.02, -.17], [.15, -.1], [-.04, -.06]]) { circle(g, x, y, .02); g.fillStyle = '#fff3dc'; g.fill(); } }
    else if (k === 'cart') {
      sh(.28); rr(g, -.23, -.22, .46, .14, .02); paint(g, '#4aa79d', .018); for (const x of [-.13, .13]) { circle(g, x, -.05, .055); paint(g, '#fff6e6', .02); circle(g, x, -.05, .014); g.fillStyle = INK; g.fill(); }
      ['#ff7d62', '#ffc94a', '#ff7d62', '#a5dc77', '#ffc94a'].forEach((c, n) => { circle(g, -.17 + n * .085, -.24, .042); paint(g, c, .012); });
      for (const x of [-.21, .21]) { g.strokeStyle = INK; g.lineWidth = .02; g.beginPath(); g.moveTo(x, -.2); g.lineTo(x, -.44); g.stroke(); } awning(g, .52, -.42, '#ef6d5a');
    } else if (k === 'cat') {
      sh(.15); g.strokeStyle = INK; g.lineWidth = .055; g.lineCap = 'round'; const tail = () => { g.beginPath(); g.moveTo(.08, -.04); g.quadraticCurveTo(.24, -.03, .2, -.18); g.stroke(); }; tail(); g.strokeStyle = '#f0a653'; g.lineWidth = .034; tail();
      oval(g, 0, -.09, .1, .1); paint(g, '#f6b365', .018); oval(g, 0, -.06, .05, .055); g.fillStyle = '#fff3dc'; g.fill();
      for (const d of [-1, 1]) { poly(g, [[d * .09, -.22], [d * .085, -.33], [d * .02, -.27]]); paint(g, '#f0a653', .016); } circle(g, 0, -.215, .088); paint(g, '#f6b365', .018);
      g.strokeStyle = INK; g.lineWidth = .013; for (const d of [-1, 1]) { g.beginPath(); g.arc(d * .036, -.215, .016, Math.PI, 0); g.stroke(); } circle(g, 0, -.192, .01); g.fillStyle = '#d1605a'; g.fill();
    } else { sh(.12); rr(g, -.022, -.2, .044, .2, .01); paint(g, '#8a6246', .014); rr(g, -.11, -.38, .22, .2, .07); paint(g, '#e8503f', .018); rr(g, -.065, -.31, .13, .022, .008); g.fillStyle = INK; g.fill(); rr(g, -.05, -.26, .1, .05, .008); paint(g, '#fff6e6', .01); }
  }
  function person(g, v, hop, cheer) {
    const C = ['#ef6d5a', '#2f9d95', '#e2a02e', '#6a7fc4', '#c56a9c'][v % 5], S = ['#ffe0c2', '#e9b98d', '#c98d62'][v % 3], H = ['#4a3432', '#7a4a2c', '#2f2b38', '#c98a3a'][v % 4];
    oval(g, .012, 0, .06, .02); g.fillStyle = 'rgba(58,43,53,.25)'; g.fill();
    g.save(); g.translate(0, -hop);
    g.strokeStyle = INK; g.lineWidth = .03; g.lineCap = 'round';
    for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * .045, -.1); g.lineTo(s * (cheer ? .1 : .075), cheer ? -.19 : -.05); g.stroke(); }
    rr(g, -.055, -.14, .11, .135, .045); paint(g, C, .016);
    circle(g, 0, -.19, .065); paint(g, S, .016);
    g.beginPath(); g.arc(0, -.2, .066, Math.PI * .98, TAU * 1.01); g.closePath(); paint(g, H, .012);
    g.fillStyle = INK; circle(g, -.022, -.183, .009); g.fill(); circle(g, .022, -.183, .009); g.fill();
    g.strokeStyle = INK; g.lineWidth = .009; g.beginPath(); g.arc(0, -.172, .018, .2, Math.PI - .2); g.stroke();
    g.restore();
  }
  const FOLK = [
    { skin: '#e9b98d', hair: '#e8e2da', cloth: '#5f8a4c', style: 'straw' }, { skin: '#ffe0c2', hair: '#5a3a28', cloth: '#fff6e6', style: 'chef' },
    { skin: '#e9b98d', hair: '#cfc7c0', cloth: '#7a68b8', style: 'bun', glasses: 1 }, { skin: '#d9a070', hair: '#2f2b38', cloth: '#ffcb3f', style: 'spiky' },
    { skin: '#ffe0c2', hair: '#4a3432', cloth: '#ef6d5a', style: 'perm' }, { skin: '#c98d62', hair: '#6d6468', cloth: '#3f7fc4', style: 'cap', beard: 1 },
    { skin: '#ffe0c2', hair: '#3a4a78', cloth: '#ffd34f', style: 'hood' }, { skin: '#d9a070', hair: '#2f2b38', cloth: '#2c2a33', style: 'band', beard: 1 },
    { skin: '#ffe0c2', hair: '#c56a3c', cloth: '#c56a9c', style: 'tails' }
  ];
  function portrait(g, id, blink) {
    const F = FOLK[id % FOLK.length], L = .03;
    rr(g, -.34, .2, .68, .42, .18); paint(g, F.cloth, L); if (F.style === 'chef') { poly(g, [[-.1, .2], [.1, .2], [0, .36]]); paint(g, '#ef6d5a', .02); }
    if (F.style === 'tails') for (const d of [-1, 1]) { oval(g, d * .36, .06, .1, .17); paint(g, F.hair, L); }
    if (F.style === 'hood') { circle(g, 0, -.04, .39); paint(g, '#ffd34f', L); }
    if (F.style === 'perm') for (let i = 0; i < 9; i++) { const a = Math.PI * (.92 + i * .145); circle(g, Math.cos(a) * .3, -.08 + Math.sin(a) * .28, .115); paint(g, F.hair, L); }
    if (F.style === 'bun') { circle(g, 0, -.4, .12); paint(g, F.hair, L); }
    for (const d of [-1, 1]) { circle(g, d * .29, .02, .06); paint(g, F.skin, L); }
    circle(g, 0, 0, .29); paint(g, F.skin, L);
    g.fillStyle = 'rgba(239,109,90,.35)'; for (const d of [-1, 1]) { oval(g, d * .17, .09, .055, .035); g.fill(); }
    g.save(); circle(g, 0, 0, .29); g.clip(); g.fillStyle = F.hair;
    if (F.style === 'spiky') { poly(g, [[-.32, -.02], [-.24, -.14], [-.16, -.06], [-.08, -.16], [0, -.07], [.1, -.17], [.17, -.06], [.25, -.14], [.32, 0], [.32, -.4], [-.32, -.4]]); g.fill(); }
    else if (F.style === 'chef' || F.style === 'cap' || F.style === 'band' || F.style === 'straw') { g.fillRect(-.3, -.3, .6, .15); }
    else { oval(g, -.12, -.26, .26, .16); g.fill(); oval(g, .16, -.26, .22, .15); g.fill(); }
    g.restore(); circle(g, 0, 0, .29); g.strokeStyle = INK; g.lineWidth = L; g.stroke();
    if (F.style === 'spiky') { poly(g, [[-.27, -.12], [-.31, -.3], [-.18, -.27], [-.13, -.42], [-.02, -.3], [.09, -.43], [.14, -.28], [.29, -.31], [.27, -.12]]); paint(g, F.hair, L); }
    if (F.style === 'chef') { rr(g, -.24, -.32, .48, .14, .03); paint(g, '#fff', L); for (const [x, y, q] of [[-.16, -.42, .13], [.16, -.42, .13], [0, -.48, .15]]) { circle(g, x, y, q); paint(g, '#fff', L); } g.fillStyle = '#fff'; g.fillRect(-.21, -.42, .42, .16); }
    if (F.style === 'straw') { poly(g, [[-.2, -.2], [-.14, -.44], [.14, -.44], [.2, -.2]]); paint(g, '#f0cf7c', L); oval(g, 0, -.2, .46, .075); paint(g, '#f0cf7c', L); g.fillStyle = '#ef6d5a'; g.fillRect(-.175, -.29, .35, .055); }
    if (F.style === 'cap') { g.beginPath(); g.arc(0, -.13, .27, Math.PI, 0); g.closePath(); paint(g, '#2c5b8c', L); rr(g, -.3, -.16, .6, .06, .03); paint(g, '#1f4266', L); circle(g, 0, -.27, .045); paint(g, '#ffcb3f', .018); }
    if (F.style === 'band') { rr(g, -.3, -.21, .6, .09, .03); paint(g, '#fff6e6', L); circle(g, 0, -.165, .035); g.fillStyle = '#ef6d5a'; g.fill(); }
    if (F.style === 'tails') for (const d of [-1, 1]) { circle(g, d * .3, -.1, .04); paint(g, '#ffcb3f', .018); }
    g.fillStyle = INK; g.strokeStyle = INK; g.lineWidth = .026; g.lineCap = 'round';
    for (const d of [-1, 1]) { if (blink) { g.beginPath(); g.moveTo(d * .1 - .035, .01); g.lineTo(d * .1 + .035, .01); g.stroke(); } else { oval(g, d * .1, .005, .028, .038); g.fill(); g.fillStyle = '#fff'; circle(g, d * .1 + .009, -.009, .01); g.fill(); g.fillStyle = INK; } }
    if (F.glasses) for (const d of [-1, 1]) { circle(g, d * .105, .005, .075); g.lineWidth = .02; g.stroke(); }
    if (F.beard) { g.beginPath(); g.moveTo(-.13, .12); g.quadraticCurveTo(0, .06, .13, .12); g.quadraticCurveTo(.08, .28, 0, .27); g.quadraticCurveTo(-.08, .28, -.13, .12); g.closePath(); paint(g, F.hair, .018); }
    g.lineWidth = .026; g.beginPath(); g.arc(0, .08, .075, .25, Math.PI - .25); g.strokeStyle = F.beard ? '#fff' : INK; g.stroke();
  }
  function drop(g, x, y, r, on) { g.beginPath(); g.moveTo(x, y - r * 1.35); g.quadraticCurveTo(x + r * 1.15, y - r * .05, x + r * .78, y + r * .45); g.arc(x, y + r * .22, r * .8, .28, Math.PI - .28); g.quadraticCurveTo(x - r * 1.15, y - r * .05, x, y - r * 1.35); g.closePath(); g.fillStyle = on ? '#5fb8ea' : 'rgba(58,43,53,.1)'; g.fill(); g.strokeStyle = INK; g.lineWidth = r * .18; g.lineJoin = 'round'; g.stroke(); if (on) { oval(g, x - r * .28, y + r * .1, r * .16, r * .28); g.fillStyle = 'rgba(255,255,255,.85)'; g.fill(); } }
  function sponge(g, big, grime) {
    const t = big ? ['#ffe58a', '#f3b72f'] : ['#ffdc6b', '#eeb033'];
    oval(g, .03, .2, .4, .15); g.fillStyle = 'rgba(58,43,53,.22)'; g.fill();
    rr(g, -.36, -.13, .72, .36, .1); paint(g, big ? '#4f8fd6' : '#4aa79d', .026);
    rr(g, -.36, -.26, .72, .38, .1); paint(g, lin(g, 0, -.26, 0, .12, t[0], t[1]), .026);
    g.fillStyle = 'rgba(176,112,20,.55)';
    for (const [x, y, r] of [[-.22, -.12, .035], [-.08, -.18, .025], [.05, -.08, .04], [.2, -.16, .03], [.25, -.02, .022], [-.15, .01, .028], [.12, .04, .024], [-.28, .02, .02]]) { oval(g, x, y, r * 1.15, r); g.fill(); }
    if (grime > 0) { g.globalAlpha = Math.min(.7, grime); g.fillStyle = '#5a4636'; for (const [x, y, r] of [[-.2, .06, .09], [.08, .07, .1], [.26, .05, .06], [0, -.06, .05]]) { oval(g, x, y, r, r * .6); g.fill(); } g.globalAlpha = 1; }
    g.fillStyle = 'rgba(255,255,255,.65)'; rr(g, -.27, -.225, .3, .035, .017); g.fill();
  }
  function bubble(g, x, y, r) { circle(g, x, y, r); g.fillStyle = 'rgba(255,255,255,.5)'; g.fill(); g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = r * .16; g.stroke(); circle(g, x - r * .32, y - r * .34, r * .24); g.fillStyle = '#fff'; g.fill(); }
  function coin(g, x, y, r) { circle(g, x, y, r); g.fillStyle = '#ffcb3f'; g.fill(); g.strokeStyle = '#a8650f'; g.lineWidth = r * .2; g.stroke(); circle(g, x, y, r * .58); g.strokeStyle = '#d58c1c'; g.lineWidth = r * .16; g.stroke(); g.fillStyle = '#fff5c4'; oval(g, x - r * .3, y - r * .36, r * .24, r * .14); g.fill(); }
  function bucket(g) {
    oval(g, .04, .32, .32, .09); g.fillStyle = 'rgba(58,43,53,.25)'; g.fill();
    g.strokeStyle = INK; g.lineWidth = .04; g.beginPath(); g.arc(0, -.12, .28, Math.PI * 1.02, Math.PI * 1.98); g.stroke();
    poly(g, [[-.3, -.12], [.3, -.12], [.22, .32], [-.22, .32]]); paint(g, lin(g, -.3, 0, .3, 0, '#77b9ee', '#3f7fc4'), .035);
    for (const [x, y, r] of [[-.18, -.16, .12], [0, -.2, .15], [.18, -.16, .12]]) { circle(g, x, y, r); paint(g, '#fff', .025); }
    circle(g, 0, -.13, .12); g.fillStyle = '#fff'; g.fill();
  }
  function backdrop(g, W, H, horizon, bright) {
    const S = bright ? ['#6cc5e4', '#c9eef0', '#fff3cf'] : ['#8a8f94', '#b3b1a8', '#c9bfa9'];
    g.fillStyle = lin(g, 0, 0, 0, horizon + 30, ...S); g.fillRect(0, 0, W, H);
    if (bright) { const x = W * .8, y = horizon * .36, f = g.createRadialGradient(x, y, 4, x, y, W * .55); f.addColorStop(0, 'rgba(255,250,214,.95)'); f.addColorStop(.12, 'rgba(255,244,190,.7)'); f.addColorStop(1, 'rgba(255,244,190,0)'); g.fillStyle = f; g.fillRect(0, 0, W, H); }
    const r = rng(12), cloud = (x, y, s) => { for (const [a, b, q] of [[-.5, 0, .3], [-.15, -.14, .4], [.25, -.08, .34], [.55, .03, .24]]) { oval(g, x + a * s, y + b * s, q * s, q * s * .72); g.fill(); } };
    g.fillStyle = bright ? 'rgba(255,255,255,.88)' : 'rgba(112,110,112,.42)'; cloud(W * .2, horizon * .34, 58); cloud(W * .66, horizon * .58, 44); if (!bright) cloud(W * .9, horizon * .25, 70);
    for (const [layer, base, col, hh] of [[0, 14, bright ? '#a9d9d3' : '#a4a39c', 34], [1, 4, bright ? '#6fb9a8' : '#898a80', 26]]) {
      g.fillStyle = col; let x = -10;
      while (x < W + 20) { const w = 20 + r() * 26, h = hh * (.6 + r() * .8), y = horizon - base; g.fillRect(x, y - h, w, h + 40); if (r() < .6) { poly(g, [[x - 3, y - h], [x + w / 2, y - h - 12 - r() * 6], [x + w + 3, y - h]]); g.fill(); } x += w + (r() < .3 ? 10 : -1); }
    }
    g.fillStyle = lin(g, 0, horizon - 8, 0, H, ...(bright ? ['#8fd07a', '#5fb068'] : ['#8e9075', '#74785f'])); g.beginPath(); g.moveTo(0, horizon + 4); g.quadraticCurveTo(W / 2, horizon - 16, W, horizon + 4); g.lineTo(W, H); g.lineTo(0, H); g.closePath(); g.fill();
    for (let i = 0; i < 70; i++) { const x = r() * W, y = horizon + 14 + r() * (H - horizon); g.strokeStyle = bright ? 'rgba(48,128,70,.45)' : 'rgba(70,72,52,.4)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x - 3, y - 5); g.lineTo(x, y); g.lineTo(x + 3, y - 6); g.stroke(); if (bright && i % 4 === 0) { circle(g, x + 7, y - 3, 2.2); g.fillStyle = i % 8 ? '#fff' : '#ffd75e'; g.fill(); } }
  }
  root.Art = { INK, DIRT, rng, circle, oval, rr, poly, lin, paint, tile, dirtRim, dirtFill, building, prop, person, portrait, drop, sponge, bubble, coin, bucket, backdrop, tree };
  const MIP = new WeakMap();
  root.Art.mip = (c, need, v = 0) => { let w = c.width; if (!(w > need * 1.7) || w < 40) return c; let m = MIP.get(c); if (!m) MIP.set(c, m = { v, n: 0, l: [] }); if (m.v !== v) { m.v = v; m.n = 0; } let s = c, i = 0; while (s.width > need * 1.7 && s.width > 20) { if (i >= m.n) { const a = Math.max(1, Math.round(s.width / 2)), b = Math.max(1, Math.round(s.height / 2)); let q = m.l[i]; if (!q || q.width !== a || q.height !== b) { q = m.l[i] = root.document.createElement('canvas'); q.width = a; q.height = b; } const k = q.getContext('2d'); k.globalCompositeOperation = 'copy'; k.imageSmoothingEnabled = true; k.drawImage(s, 0, 0, a, b); m.n = i + 1; } s = m.l[i++]; } return s; };
  root.Art.img = (g, c, x, y, w, h, v = 0) => { const t = g.getTransform(); g.drawImage(root.Art.mip(c, w * Math.hypot(t.a, t.b), v), x, y, w, h); };
})(typeof window === 'undefined' ? module.exports : window);
