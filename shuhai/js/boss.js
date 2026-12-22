'use strict';
/* 頭目：一段一段的攻擊。kind 'n' 是普通攻擊，'s' 是花譜（有名字、背景和收服獎勵） */
class Boss {
  constructor(def, x = FW / 2, y = -70) {
    Object.assign(this, { def, id: def.id, name: def.name, x, y, px: x, py: y, boss: true, r: def.r || 24, T: { c: rgba(...def.ca, 1), r: 30 }, hp: 1, max: 1, t: 0, flash: 0, dead: false, guard: 1, ghost: true, phase: -1, tok: { dead: true }, spell: null, tm: 0, state: 'enter', circle: 0, mv: null, bx: 0, noBonus: false, casting: 0 });
    G.enemies.push(this); G.boss = this;
  }
  moveTo(x, y, n = 60) { this.mv = { x0: this.x, y0: this.y, x1: clamp(x, 40, FW - 40), y1: y, t: 0, n }; return n; }
  wander(n = 60) { const tx = clamp(this.x + (PL.x > this.x ? 1 : -1) * rr(20, 90) * (rnd() < .3 ? -1 : 1), 70, FW - 70); return this.moveTo(tx, rr(FH * .15, FH * .27), n); }
  sub(gen) { return task(gen, this.tok); }
  *enter() { this.state = 'enter'; this.moveTo(FW / 2, FH * .21, 80); yield 82; }
  start(i) {
    const P = this.def.phases[i]; this.phase = i; this.P = P; this.tok = { dead: false }; this.max = this.hp = P.hp * DIFFS[G.diff].hp; this.tm = P.time * 60; this.pt = 0; this.ghost = false; this.noBonus = false; this.state = 'fight'; this.spell = null;
    if (P.kind === 's') {
      this.spell = P; this.guard = 80; this.casting = 80; UI.spell(P.name, this.def); UI.cutin(this.def.spr || this.id, 'attack', P.name, false, this.def.ca); Snd.sfx('spell', 1); BG.setSpell(true, this.def.kd, this.def.ca, this.def.cb); FX.ripple(this.x, this.y, 1.1, 6); FX.flash(...this.def.ca, .35); for (let k = 0; k < 40; k++) { const a = vr(0, TAU), R = vr(90, 170); FX.part('glow', this.x + cos(a) * R, this.y + sin(a) * R, -cos(a) * R / 34, -sin(a) * R / 34, 34, 14, this.T.c, { d: 1 }); }
      this.moveTo(FW / 2, FH * .22, 60); const k = G.diff + ':' + P.name, S = Store.data.spells; (S[k] = S[k] || { s: 0, c: 0 }).s++; Store.save();
    } else { this.guard = 30; BG.setSpell(false); UI.spell(null); }
    this.base = G.score; this.sub(this.wrap(P));
  }
  *wrap(P) { yield P.kind === 's' ? 70 : 24; yield* P.pat(this); }
  hurt(d, bombed) { if (this.guard > 0 || this.state !== 'fight') return; if (this.P.survive) return; this.hp -= d * (bombed ? (this.spell ? .45 : .9) : 1); this.flash = max(this.flash, .5); if (this.hp <= 0) this.end(true); }
  end(byKill) {
    const P = this.P; this.tok.dead = true; this.state = 'gap'; this.guard = 999; this.gap = P.kind === 's' ? 96 : 34; const last = this.phase >= this.def.phases.length - 1;
    clearBullets(true); G.vac = 60; Snd.sfx('clear', 1); FX.ripple(this.x, this.y, 1, 8); FX.flash(1, 1, 1, .3); G.shake = max(G.shake, 7); FX.boom(this.x, this.y, this.T.c, 3);
    if (P.kind === 's') {
      const ok = byKill || P.survive, cap = ok && !this.noBonus; if (cap) { const v = floor((P.bonus || 300000) * (.4 + .6 * this.tm / (P.time * 60)) * (1 + G.diff * .35) / 10) * 10; G.score += v; G.stats.cap++; const k = G.diff + ':' + P.name; Store.data.spells[k].c++; Store.save(); UI.bonus('收服花譜', v); Snd.sfx('capture', 1); } else UI.bonus(byKill ? '花譜散去' : '時間到', 0); G.stats.spells++;
      for (let i = 0; i < 4; i++) item(i < 2 ? 'power' : 'point', this.x + vr(-40, 40), this.y + vr(-20, 20)); if (P.drop) item(P.drop, this.x, this.y); UI.spell(null);
    } else for (let i = 0; i < 3; i++) item('power', this.x + vr(-30, 30), this.y);
    if (last) this.finish();
  }
  finish() {
    this.state = 'defeat'; if (!this.def.leave && !G.practice) UI.caught(this.def); this.gap = 9999; this.spell = null; UI.spell(null); this.ghost = true; const def = this.def; if (def.leave) { this.done = true; BG.setSpell(false); this.moveTo(this.x < FW / 2 ? -80 : FW + 80, -60, 90); this.leaveT = 95; return; }
    FX.slow(.22, 60); Snd.sfx('bossdown', 1); FX.flash(1, 1, 1, .9); FX.ripple(this.x, this.y, 1.6, 9); G.shake = 22; FX.boom(this.x, this.y, this.T.c, 6); FX.petals(this.x, this.y, 50, this.T.c, 5); const s = this; task((function* () { for (let i = 0; i < 5; i++) { yield 12; FX.boom(s.x + vr(-40, 40), s.y + vr(-40, 40), s.T.c, 2); Snd.sfx('boom2', .6); FX.ripple(s.x, s.y, .8, 9); } BG.setSpell(false); yield 40; s.done = true; })());
  }
  upd() {
    this.px = this.x; this.py = this.y; if (this.guard > 0 && this.guard < 900) this.guard--; if (this.casting > 0) this.casting--; this.circle = lerp(this.circle, this.state === 'defeat' ? 0 : this.spell ? 1 : .55, .06);
    if (this.mv) { const m = this.mv; m.t++; const k = smooth(m.t / m.n); this.x = lerp(m.x0, m.x1, k); this.y = lerp(m.y0, m.y1, k); if (m.t >= m.n) this.mv = null; }
    if (this.leaveT && --this.leaveT === 0) { this.dead = true; if (G.boss === this) G.boss = null; }
    if (UI.talking) return; if (this.state === 'fight') { this.pt++; if (this.guard <= 0 || this.P.survive) { this.tm--; if (this.tm < 600 && this.tm % 60 === 0 && this.tm > 0) Snd.sfx('count', .5); if (this.tm <= 0) this.end(false); } }
    else if (this.state === 'gap' && --this.gap <= 0) this.start(this.phase + 1);
  }
}
/* 關卡裡呼叫：打完才往下走 */
function* bossFight(b, from = 0) { b.start(from); while (!b.done) yield 1; }
function removeBoss(b) { b.dead = true; if (G.boss === b) G.boss = null; }
