// 珠海：贏得夠多，珠子會從木桶滿出來，淹過整間澡堂。
// 高度場做波浪（CPU 算 48×40 格），表面鋪一層球；球只在表面，所以再深也不會變慢。
import * as T from '../lib/three.min.js';
import { U, SHADE, FS, quad } from './balls.js';
export const SEA = { x: 120, z0: -25, z1: 190, nx: 61, nz: 54 };      // 整片海
const PA = { x: 106, z0: -25, z1: 140 };                               // 真的鋪一顆一顆球的範圍，寬度 x 會跟著視窗變寬
const { nx: NX, nz: NZ } = SEA, W = SEA.x * 2, L = SEA.z1 - SEA.z0, DX = W / (NX - 1), DZ = L / (NZ - 1);
// 自己做內插，不靠浮點貼圖的線性取樣（很多手機沒有）
const HM = `uniform highp sampler2D uH;uniform vec2 uDrift;
float hx(ivec2 q){return texelFetch(uH,clamp(q,ivec2(0),ivec2(${NX - 1},${NZ - 1})),0).r;}
float hh(vec2 p){vec2 u=vec2((p.x+${SEA.x.toFixed(1)})/${DX.toFixed(5)},(p.y-(${SEA.z0.toFixed(1)}))/${DZ.toFixed(5)}),f;u=clamp(u,vec2(0.),vec2(${(NX - 1.001).toFixed(3)},${(NZ - 1.001).toFixed(3)}));f=fract(u);ivec2 i=ivec2(floor(u));return mix(mix(hx(i),hx(i+ivec2(1,0)),f.x),mix(hx(i+ivec2(0,1)),hx(i+ivec2(1,1)),f.x),f.y);}`;
const clamp01 = v => v < 0 ? 0 : v > 1 ? 1 : v;
export class Sea {
  constructor(env) {
    this.h = new Float32Array(NX * NZ).fill(-3); this.v = new Float32Array(NX * NZ); this.level = -3; this.want = -3; this.drift = 0; this.speed = 0; this.wave = null; this.stir = 0;
    this.half = new Float32Array(NX * NZ);
    this.dist = Float32Array.from({ length: NX * NZ }, (_, c) => Math.hypot((c % NX) * DX - SEA.x, ((c / NX) | 0) * DZ + SEA.z0 - 12)); this.tex = new T.DataTexture(this.half, NX, NZ, 1028 /* RedFormat */, T.FloatType); this.tex.needsUpdate = true; U.uEnv.value ||= env;
    const uni = this.uni = { ...U, uH: { value: this.tex }, uDrift: { value: new T.Vector2() }, uR: { value: 1.05 }, uCode: { value: 0 }, uMix: { value: 0 }, uStir: { value: 0 }, uPx: { value: PA.x }, uPl: { value: PA.z1 - PA.z0 } }; this.group = new T.Group(); this.group.visible = false;
    // 表面那一層球
    const g = this.g = quad(); g.setAttribute('aP', new T.InstancedBufferAttribute(new Float32Array(2), 2)); this.count(6200);
    const pz = PA.z0.toFixed(1);
    const m = new T.RawShaderMaterial({ glslVersion: '300 es', uniforms: uni, vertexShader: `precision highp float;precision highp int;in vec2 corner;in vec2 aP;uniform mat4 projectionMatrix,viewMatrix;uniform float uR,uCode,uMix,uStir,uTime,uPx,uPl;out vec2 vN;out vec2 vC;out vec2 vD;${HM}
void main(){vec2 p=aP+uDrift;p.x=mod(p.x+uPx,uPx*2.)-uPx;p.y=mod(p.y-(${pz}),uPl)+(${pz});
float r=fract(sin(float(gl_InstanceID)*12.9898)*43758.5453),r2=fract(r*917.31);p+=vec2(r-.5,r2-.5)*uR*.9;float y=hh(p),hop=uStir*max(0.,sin(uTime*(7.+r*9.)+r2*40.))*step(.55,r2)*5.;
vec3 w=vec3(p.x,y-.35+(r-.5)*.9+hop,p.y);if(y<.35)w.y=-60.;vec4 mv=viewMatrix*vec4(w,1.);vN=corner;vC=corner;vD=vec2(max(0.,.32-(r-.5))*.35,(r2<uMix?uCode:0.)+r*.99);mv.xy+=corner*uR;gl_Position=projectionMatrix*mv;}`, fragmentShader: FS });
    m.alphaToCoverage = true; this.balls = new T.Mesh(g, m); this.balls.frustumCulled = false;
    // 底下墊一張會自己畫出球面的網子，斜坡上也不會露出洞
    const ax = [], az = []; for (const q of [760, 520, 360, 250, 180]) ax.push(-SEA.x - q); for (let i = 0; i < NX; i++) ax.push(i * DX - SEA.x); for (const q of [180, 250, 360, 520, 760]) ax.push(SEA.x + q); for (let j = 0; j < NZ; j++) az.push(j * DZ + SEA.z0); for (const q of [60, 180, 420]) az.push(SEA.z1 + q);
    const pg = new T.BufferGeometry(), pp = [], ix = [], K = ax.length; for (const z of az) for (const x of ax) pp.push(x, 0, z); for (let j = 0; j < az.length - 1; j++) for (let i = 0; i < K - 1; i++) { const c = j * K + i; ix.push(c, c + K, c + 1, c + 1, c + K, c + K + 1); } pg.setAttribute('position', new T.Float32BufferAttribute(pp, 3)); pg.setIndex(ix);
    this.under = new T.Mesh(pg, new T.RawShaderMaterial({ glslVersion: '300 es', uniforms: uni, vertexShader: `precision highp float;in vec3 position;uniform mat4 projectionMatrix,viewMatrix;out vec3 w;out vec3 n;${HM}
void main(){vec2 p=position.xz;float y=hh(p);w=vec3(p.x,y-.9,p.y);if(y<.35)w.y=-3.;n=vec3(hh(p-vec2(3.,0.))-hh(p+vec2(3.,0.)),6.,hh(p-vec2(0.,3.))-hh(p+vec2(0.,3.)));gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`, fragmentShader: `precision highp float;in vec3 w;in vec3 n;uniform vec3 cameraPosition;uniform vec2 uDrift;uniform float uCode,uMix;out vec4 o;${SHADE}
void main(){vec3 N=normalize(n);vec2 p=N.y>.62?w.xz-uDrift:abs(N.z)>abs(N.x)?w.xy:w.zy;p/=vec2(1.95,1.69);float row=floor(p.y+.5);p.x+=mod(row,2.)*.5;vec2 c=vec2(floor(p.x+.5),row),d=(p-c)*vec2(1.95,1.69)/1.05;float q=dot(d,d),r=fract(sin(dot(c,vec2(12.98,78.2)))*43758.5);
vec3 t=normalize(cross(abs(N.y)>.9?vec3(0.,0.,1.):vec3(0.,1.,0.),N)),b=cross(N,t),V=normalize(cameraPosition-w);vec3 B=q<1.?normalize(t*d.x+b*d.y+N*sqrt(1.-q)):N;float fw=length(fwidth(p));vec3 cc=ball(B,reflect(-V,B),q<1.?.04+.30*q:.85,(r<uMix?uCode:0.)+r*.99);vec3 av=vec3(0.);for(int k=0;k<4;k++)av+=ball(normalize(N+vec3(.3*float(k%2)-.15,.25,.2)),normalize(N+vec3(.25*float(k/2)-.12,.5,.35)),.12,(float(k)/4.<uMix?uCode:0.)+float(k)*.25+.1);o=vec4(mix(cc,av*.21,smoothstep(.35,1.,fw)*.75),1.);}` }));
    this.under.frustumCulled = false; this.group.add(this.under, this.balls);
  }
  // n 是標準寬度時的顆數；畫面越寬鋪得越寬，密度不變（最多 26000 顆，再寬就把球放大一點）
  count(n, half = 106, z1 = 140) { PA.z1 = z1; this.uni.uPl.value = z1 - PA.z0; half = Math.max(106, Math.min(330, half)); n = Math.min(26000, n * half / 106 * (z1 - PA.z0) / 149); this.px = this.uni.uPx.value = PA.x = half; const g = this.g, w = half * 2, l = PA.z1 - PA.z0, s = Math.sqrt(w * l / n * 1.1547), a = []; for (let j = 0; (j + 1) * s * .866 <= l; j++) for (let i = 0; (i + .5) * s <= w; i++) a.push(-PA.x + (i + (j & 1) * .5) * s, PA.z0 + j * s * .866); g.setAttribute('aP', new T.InstancedBufferAttribute(new Float32Array(a), 2)); g.instanceCount = this.n = a.length / 2; this.uni.uR.value = s * .57; }
  poke(x, z, f) { const i = Math.round((x + SEA.x) / DX), j = Math.round((z - SEA.z0) / DZ); if (i >= 0 && j >= 0 && i < NX && j < NZ) this.v[j * NX + i] -= f; }
  at(x, z) { const i = Math.max(0, Math.min(NX - 1.001, (x + SEA.x) / DX)), j = Math.max(0, Math.min(NZ - 1.001, (z - SEA.z0) / DZ)), a = i | 0, b = j | 0, u = i - a, v = j - b, h = this.h, k = b * NX + a; return (h[k] * (1 - u) + h[k + 1] * u) * (1 - v) + (h[k + NX] * (1 - u) + h[k + NX + 1] * u) * v; }
  // 打下去的力道：正的往下壓，邊緣自然彈起來
  hit(x, z, f, rad = 9) { for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const d = ((i * DX - SEA.x - x) ** 2 + (j * DZ + SEA.z0 - z) ** 2) / (rad * rad); if (d < 6) this.v[j * NX + i] -= f * Math.exp(-d); } }
  tsunami(h = 70) { this.wave = { t: 0, h, z: -40, A: 0 }; }
  update(dt) {
    const { h, v } = this; if (!this.wave && this.want < 0 && this.level < -2.5) { this.group.visible = false; return; } this.group.visible = true;
    const k = 1 - Math.exp(-dt * (this.want > this.level ? 1.5 : 1.9)); this.level += (this.want - this.level) * k; const n = 3, s = Math.min(dt, .05) / n, C = 620, D = this.dist, lo = clamp01(this.level / 4), fl = Math.max(0, 1 - this.level / 11);
    for (let q = 0; q < n; q++) {
      for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const c = j * NX + i, a = h[c], l = h[i ? c - 1 : c], r = h[i < NX - 1 ? c + 1 : c], u = h[j ? c - NX : c], d = h[j < NZ - 1 ? c + NX : c]; v[c] += ((l + r - 2 * a) / (DX * DX) + (u + d - 2 * a) / (DZ * DZ)) * C * s + (this.level + 5 * Math.exp(-((D[c] / 30) ** 2)) * lo * fl - Math.max(0, D[c] - 18) * .13 * fl - a) * 3.2 * s; v[c] *= 1 - 1.5 * s; }
      for (let c = 0; c < h.length; c++) { h[c] += v[c] * s; if (h[c] < -3) { h[c] = -3; v[c] = 0; } }
    }
    const w = this.wave; if (w) {        // 珠海嘯：從牆那邊立起來，一路壓過機台
      w.t += dt; const z = SEA.z0 - 14 + 78 * Math.max(0, w.t - .35), A = w.h * Math.min(1, w.t / .7) ** 1.5 * Math.max(0, 1 - Math.max(0, w.t - 1.15) / 1.1); w.z = z; w.A = A;
      for (let j = 0; j < NZ; j++) { const Z = j * DZ + SEA.z0, d = Z - z, e = d > 0 ? Math.exp(-((d / 11) ** 2)) : Math.exp(-((d / 34) ** 2)); for (let i = 0; i < NX; i++) { const c = j * NX + i, X = i * DX - SEA.x, a = this.level + A * e * (.9 + .1 * Math.sin(X * .11 + w.t * 3)); if (a > h[c]) { h[c] += (a - h[c]) * Math.min(1, dt * 14); v[c] = Math.max(v[c], 0); } } }
      if (w.t > 2.4) this.wave = null;
    }
    this.stir = Math.max(0, this.stir - dt * 1.4); this.speed += ((this.stir * 16 + (this.wave ? 60 : 0)) - this.speed) * Math.min(1, dt * 4); this.drift += this.speed * dt; this.uni.uDrift.value.set(Math.sin(this.drift * .02) * 5, this.drift); this.uni.uStir.value = this.stir;
    this.half.set(h); this.tex.needsUpdate = true;
  }
}
