(function (root) {
  const REACH = 6, FINAL = 10, SET = 40, LIFT = 4;
  const STAGES = [{ n: 5, strokes: 6, kinds: [1, 2], big: 0 }, { n: 6, strokes: 8, kinds: [0, 1, 2], big: 2 }, { n: 7, strokes: 6, kinds: [0, 1, 2], big: 3 }];
  const STAGES3 = [{ n: 3, strokes: 3, kinds: [1, 2], big: 0 }, { n: 5, strokes: 6, kinds: [0, 1, 2], big: 2 }, { n: 7, strokes: 9, kinds: [0, 1, 2], big: 3 }];
  const nets = {};
  function net(n) { if (nets[n]) return nets[n]; const o = []; for (let i = 0; i < n * n; i++) { const x = i % n, y = (i / n) | 0, r = []; if (x) r.push(i - 1); if (x < n - 1) r.push(i + 1); if (y) r.push(i - n); if (y < n - 1) r.push(i + n); o.push(r); } return nets[n] = o; }
  const nets8 = {};
  function net8(n) { if (nets8[n]) return nets8[n]; const o = net(n).map((r, i) => { const x = i % n, y = (i / n) | 0, q = [...r]; for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) if (x + a >= 0 && x + a < n && y + b >= 0 && y + b < n) q.push(i + a + b * n); return q; }); return nets8[n] = o; }
  const near = s => s.dia ? net8(s.n) : net(s.n);
  const slant = (s, a, b) => a % s.n !== b % s.n && ((a / s.n) | 0) !== ((b / s.n) | 0);
  function cross(s, p, j) { const e = p[p.length - 1]; if (!s.dia || e == null || !slant(s, e, j)) return false; const u = ((e / s.n) | 0) * s.n + j % s.n, v = ((j / s.n) | 0) * s.n + e % s.n; for (let k = 1; k < p.length; k++) if ((p[k] === u && p[k - 1] === v) || (p[k] === v && p[k - 1] === u)) return true; return false; }
  const slants = (s, p) => { let c = 0; for (let k = 1; k < p.length; k++) if (slant(s, p[k - 1], p[k])) c++; return c; };
  const rng = seed => { let r = seed | 0; return () => { r = (r + 0x6D2B79F5) | 0; let t = Math.imul(r ^ r >>> 15, 1 | r); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  function create(q, k, prev) {
    const g = { ...(q.sz ? STAGES3 : STAGES)[k], ...(q.stages && q.stages[k]) }, r = rng(q.seed + k * 101), s = { stage: k, n: g.n, strokes: g.strokes, kinds: g.kinds, big: g.big, set: g.kinds.length < 3 ? 0 : q.set ?? SET, marks: g.marks ?? q.marks ?? [], built: prev ? [...prev.built] : [], gate: q.gate || null, mopen: prev && prev.mopen ? 1 : 0, dia: q.dia ? 1 : 0, dmax: q.dmax || 0, cap: q.cap ?? 1, endin: q.endin ?? 1, from: q.from ?? 1, mx: q.mx ?? 3, side: q.side ?? 0, stay: q.stay ?? 1, open: q.open ?? 2, keep: q.keep ?? 0, m3: q.m3 ?? 5, open2: q.again ?? 2, seed: q.seed, c: [], t: 0, long: 0, money: 0, over: false, final: k === 2 };
    for (let i = 0; i < g.n * g.n; i++) s.c.push({ d: g.kinds[Math.floor(r() * g.kinds.length)] });
    if (q.parts && q.parts[k] && q.parts[k].layout) s.c = [...q.parts[k].layout].map(d => ({ d: +d }));
    const keepOld = prev ? place(q, k, g.n, prev.n) : null, old = new Set(prev ? prev.c.map((c, i) => keepOld(i)) : []);
    if (q.clump && !(q.parts && q.parts[k])) { const nb = net(g.n); for (let m = 0; m < 6; m++) { let ch = 0; for (let i = 0; i < s.c.length; i++) { if (old.has(i)) continue; const l = nb[i].filter(j => !old.has(j)); if (l.length && !l.some(j => s.c[j].d === s.c[i].d)) { s.c[i] = { d: s.c[l[Math.floor(r() * l.length)]].d }; ch = 1; } } if (!ch) break; } }
    s.joined = [];
    if (prev) {
      s.money = prev.money; const to = keepOld;
      prev.c.forEach((c, i) => { s.c[to(i)] = c.z ? { ...c, of: to(c.of) } : { ...c }; });
      s.joined = join(s, null);
    }
    return s;
  }
  function place(q, k, n, o) { const m = q.mid ? (n - o) >> 1 : -1, dx = m >= 0 ? m : k % 2 ? 0 : n - o, dy = m >= 0 ? m : k % 2 ? n - o : 0; return i => (Math.floor(i / o) + dy) * n + i % o + dx; }
  const clone = s => ({ ...s, built: [...(s.built || [])], c: s.c.map(c => ({ ...c })) });
  const large = c => !!c.z, small = c => c.b != null && !c.z;
  const last = s => s.final && !s.over && (s.t === s.strokes - 1 || stuck(s));
  const reach = s => last(s) ? FINAL : REACH;
  const kindOf = (s, p) => { const c = s.c[p[0]]; return c.b != null ? c.b : c.d; };
  const hard = (s, c) => c.z === 3 || (c.m != null && s.stay) || (c.z === 2 && !(s.open && s.big >= (s.open === 2 ? 2 : 3)));
  function canStep(s, p, j) {
    const c = s.c[j]; if (p.includes(j)) return false; if (s.dia && p.length && (cross(s, p, j) || (s.dmax && slant(s, p[p.length - 1], j) && slants(s, p) >= s.dmax))) return false;
    if (last(s)) return !p.length || (p.length < reach(s) && near(s)[p[p.length - 1]].includes(j));
    if (c.z === 3 && p.length && c.b === kindOf(s, p) && s.c[p[p.length - 1]].z !== 3 && p.some(i => s.c[i].d != null)) return p.length < reach(s) && near(s)[p[p.length - 1]].includes(j);
    if (hard(s, c) || (p.length && s.c[p[p.length - 1]].z === 3)) return false;
    if (!p.length) return true;
    if (p.length >= reach(s) || !near(s)[p[p.length - 1]].includes(j)) return false;
    return c.b != null || c.d === kindOf(s, p);
  }
  const valid = (s, p) => p.length >= 2;
  function stuck(s) { return !s.c.some((c, i) => !hard(s, c) && near(s)[i].some(j => canStep(s.final && s.t === s.strokes - 1 ? { ...s, final: false } : { ...s, final: false }, [i], j))); }
  const cellsOf = (s, r) => { const z = s.c[r].z, q = []; for (let b = 0; b < z; b++) for (let a = 0; a < z; a++) q.push(r + b * s.n + a); return q; };
  function blocks(s, z, at) {
    const n = s.n, out = [];
    for (let y = 0; y + z <= n; y++) for (let x = 0; x + z <= n; x++) {
      const q = []; for (let b = 0; b < z; b++) for (let a = 0; a < z; a++) q.push((y + b) * n + x + a);
      const k = s.c[q[0]].b; if (k == null || (at && !q.some(i => at.includes(i))) || !q.every(i => s.c[i].b === k && s.c[i].m == null && (z === 2 ? !s.c[i].z : s.c[i].z !== 3))) continue;
      const cut = new Set(q.filter(i => s.c[i].z).map(i => s.c[i].of)), waste = [...cut].reduce((a, r) => a + cellsOf(s, r).filter(i => !q.includes(i)).length, 0);
      out.push({ cells: q, k, z, v: q.reduce((a, i) => a + s.c[i].v, 0) * (z === 3 ? s.m3 : 2), waste });
    }
    return out.sort((a, b) => b.v - a.v || a.waste - b.waste || a.cells[0] - b.cells[0]);
  }
  function join(s, at) {
    const done = [];
    for (const z of [3, 2]) { if (s.big < z) continue; for (;;) { const b = blocks(s, z, at)[0]; if (!b) break; for (const r of new Set(b.cells.filter(i => s.c[i].z).map(i => s.c[i].of))) cellsOf(s, r).forEach(i => { delete s.c[i].z; delete s.c[i].of; }); b.cells.forEach(i => { s.c[i].z = z; s.c[i].of = b.cells[0]; }); done.push(b); if (z === 3 && at) { const e = at.end; at = [...at, ...b.cells]; at.end = e; } } }
    if (s.big >= 2 && s.stage >= s.from && !(s.endin && !at)) for (const [id, a, b] of s.gate && !s.mopen ? [] : s.marks) { const n = s.n; for (let y = 0; y + 2 <= n; y++) for (let x = 0; x + 2 <= n; x++) { if (s.built.filter(q => q === id).length >= s.cap) continue; const i = y * n + x, w = [i, i + 1, i + n, i + n + 1]; if (at && !(s.endin ? w.includes(at.end) : w.some(j => at.includes(j)))) continue; if (w.some(j => s.c[j].b == null || s.c[j].z)) continue; const A = w.filter(j => s.c[j].b === a), B = w.filter(j => s.c[j].b === b); if (A.length !== 2 || B.length !== 2) continue; if (s.side && (A[0] === i && A[1] === i + n + 1 || A[0] === i + 1 && A[1] === i + n)) continue; w.forEach(j => { s.c[j].z = 2; s.c[j].of = i; s.c[j].m = id; }); s.built.push(id); done.push({ cells: w, k: a, z: 2, m: id }); } }
    return done;
  }
  const bigs = s => { const o = [0, 0, 0, 0, 0]; s.c.forEach((c, i) => { if (c.z && c.of === i && c.m == null) o[c.b]++; }); return o; };
  const count = (s, z) => s.c.filter((c, i) => c.z === z && c.of === i).length;
  const top = s => Math.max(0, ...s.c.map(c => c.up || 0));
  const sets = s => { const b = bigs(s); return s.kinds.length < 3 ? 0 : Math.min(...[...b].filter((v, i) => s.kinds.includes(i)).sort((x, y) => y - x).slice(0, 3)); };
  const income = s => s.c.reduce((a, c) => a + (c.v || 0) * (c.m != null ? s.mx : c.z === 3 ? s.m3 : c.z || 1), 0) + sets(s) * s.set;
  function finale(s, p) {
    const before = income(s), sets0 = sets(s), end = p[p.length - 1], grew = p.filter(i => s.c[i].b == null); grew.forEach(i => { s.c[i] = { b: s.c[i].d, v: 1 }; }); if (grew.includes(end)) s.c[end].v = REACH;
    const joined = join(s, p), hit = [], pays = []; for (const i of p) { const r = s.c[i].z ? s.c[i].of : i; if (!hit.includes(r)) { hit.push(r); pays.push(worth(s, r) * s.open2); } }
    const left = s.c.filter(c => c.d != null).length; s.left = left; const total = income(s), extra = pays.reduce((a, b) => a + b, 0); s.t = s.strokes; s.over = true; s.money += total + extra; s.c.forEach((c, i) => { if (c.d != null) s.c[i] = {}; });
    return { kind: null, end, endV: s.c[end].v, joined, total, before, isLast: true, broken: [], grew, hit, pays, extra, left, set: sets(s) - sets0 };
  }
  const gateOk = s => !!s.gate && s.stage >= s.from && (s.gate[0] === -2 ? bigs(s).filter(c => c).length : s.gate[0] < 0 ? bigs(s).reduce((a, c) => a + c, 0) : bigs(s)[s.gate[0]]) >= s.gate[1];
  const worth = (s, r) => s.c[r].z ? cellsOf(s, r).reduce((a, i) => a + s.c[i].v, 0) * (s.c[r].z === 3 ? s.m3 : s.c[r].m != null ? s.mx : 2) : s.c[r].v || 0;
  function commit(s, p) {
    if (last(s)) return finale(s, p);
    const k = kindOf(s, p), isLast = false, end = p[p.length - 1], before = income(s), sets0 = sets(s), raised = s.c[end].z === 3 ? s.c[end].of : null;
    const broken = [...new Set(p.filter(i => s.c[i].z === 2).map(i => s.c[i].of))].map(r => ({ r, k: s.c[r].b, cells: cellsOf(s, r) })); broken.forEach(b => b.cells.forEach(i => { delete s.c[i].z; delete s.c[i].of; delete s.c[i].m; }));
    const dirty = p.filter(i => s.c[i].d != null).length; s.long = Math.max(s.long || 0, dirty);
    if (raised != null) { s.c[end].v += dirty * LIFT; s.c[raised].up = (s.c[raised].up || 0) + 1; }
    p.forEach(i => { if (i === end && raised != null) return; const c = s.c[i], v = i === end ? p.length : 1; s.c[i] = { b: k, v: s.keep && c.b === k ? Math.max(c.v, v) : v }; });
    const AT = broken.length ? [...p, ...broken.flatMap(b => b.cells)] : [...p]; AT.end = end; const joined = join(s, AT), total = income(s), sets1 = sets(s);
    if (gateOk(s)) s.mopen = 1;
    s.t++; s.money += total; if (isLast || (!s.final && (s.t >= s.strokes || stuck(s)))) { s.t = s.strokes; s.over = true; }
    return { kind: k, end, endV: s.c[end].v, joined, total, before, isLast, broken, raised, set: sets1 - sets0 };
  }
  function preview(s, p) { const z = clone(s), r = commit(z, p); r.state = z; return r; }
  const ready = s => { if (s.final) return []; const z = clone(s); z.big = s.big ? 3 : 2; return join(z, null).filter(b => b.z === z.big); };
  function paths(s, max = reach(s)) { if (s.dia) return some(s, max); const out = [], nb = near(s), go = p => { for (const j of nb[p[p.length - 1]]) if (canStep(s, p, j)) { const q = [...p, j]; out.push(q); if (q.length < max) go(q); } }; s.c.forEach((c, i) => { if (canStep(s, [], i)) go([i]); }); return out; }
  function some(s, max, cap = 7000) { const out = [], nb = near(s), st = s.c.map((c, i) => i).filter(i => canStep(s, [], i)), b = Math.ceil(cap / Math.max(1, st.length)); st.forEach((i, a) => { let left = b; const go = p => { const l = nb[p[p.length - 1]], r = (a + p.length * 3) % l.length; for (let k = 0; k < l.length && left > 0; k++) { const j = l[(k + r) % l.length]; if (!canStep(s, p, j)) continue; const q = [...p, j]; out.push(q); left--; if (q.length < max) go(q); } }; go([i]); }); return out; }
    const dirtLeft = s => s.left ?? s.c.filter(c => c.d != null).length;
  root.Town = { STAGES3, place, dirtLeft, gateOk, LIFT, top, worth, REACH, FINAL, SET, STAGES, hard, near, rng, create, clone, small, large, last, reach, canStep, cross, slant, valid, kindOf, cellsOf, blocks, bigs, count, sets, income, commit, preview, ready, paths, stuck };
})(typeof window === 'undefined' ? module.exports : window);
