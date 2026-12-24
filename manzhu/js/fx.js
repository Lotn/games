// 後製（光暈、色調、閃光）和粒子
import * as T from '../lib/three.min.js';
const V = `varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`;
const mat = (f, u, o = {}) => new T.ShaderMaterial({ vertexShader: V, fragmentShader: 'varying vec2 v;' + f, uniforms: u, depthTest: false, depthWrite: false, ...o });
export class Post {
  constructor(r) {
    this.r = r; this.s = new T.Scene(); this.q = new T.Mesh(new T.PlaneGeometry(2, 2)); this.q.frustumCulled = false; this.s.add(this.q); this.c = new T.PerspectiveCamera(); this.samples = 4; this.levels = 5;
    this.down = mat(`uniform sampler2D t;uniform vec2 p;uniform float k;void main(){vec3 c=texture2D(t,v).rgb*.25;for(int i=0;i<4;i++){vec2 d=vec2(i<2?-1.:1.,mod(float(i),2.)*2.-1.);c+=texture2D(t,v+d*p).rgb*.1875;}if(k>0.){float m=max(c.r,max(c.g,c.b));c*=smoothstep(k*.6,k*2.2,m);c=min(c,vec3(6.));}gl_FragColor=vec4(c,1.);}`, { t: { value: null }, p: { value: new T.Vector2() }, k: { value: 0 } });
    this.up = mat(`uniform sampler2D t;uniform vec2 p;uniform float k;void main(){vec3 c=texture2D(t,v).rgb*4.;c+=texture2D(t,v+vec2(p.x,0.)).rgb*2.+texture2D(t,v-vec2(p.x,0.)).rgb*2.+texture2D(t,v+vec2(0.,p.y)).rgb*2.+texture2D(t,v-vec2(0.,p.y)).rgb*2.;c+=texture2D(t,v+p).rgb+texture2D(t,v-p).rgb+texture2D(t,v+vec2(p.x,-p.y)).rgb+texture2D(t,v+vec2(-p.x,p.y)).rgb;gl_FragColor=vec4(c/16.*k,1.);}`, { t: { value: null }, p: { value: new T.Vector2() }, k: { value: 1 } }, { blending: T.AdditiveBlending, transparent: true });
    this.fin = mat(`uniform sampler2D t,b;uniform float bloom,expo,dark,flash,pulse,vig;uniform vec3 fc,tint;
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){vec2 q=v-.5;vec2 u=.5+q*(1.-pulse*.05);vec3 c;if(pulse>.01){vec2 d=q*pulse*.022;c=vec3(texture2D(t,u+d).r,texture2D(t,u).g,texture2D(t,u-d).b);}else c=texture2D(t,u).rgb;
c+=texture2D(b,u).rgb*bloom;c*=tint;float l=dot(q,q);c*=mix(1.,smoothstep(1.1,.12,l*1.9),vig);c*=expo*(1.-dark*smoothstep(.0,.22,l+dark*.16));c+=fc*flash*(1.4-l);c=aces(c*.82);
c=mix(12.92*c,1.055*pow(max(c,vec3(.0031)),vec3(1./2.4))-.055,step(.0031308,c));gl_FragColor=vec4(c,1.);}`, { t: { value: null }, b: { value: null }, bloom: { value: .55 }, expo: { value: 1 }, dark: { value: 0 }, flash: { value: 0 }, pulse: { value: 0 }, vig: { value: .6 }, fc: { value: new T.Color(1, .9, .7) }, tint: { value: new T.Color(1, 1, 1) } });
    const gl = r.getContext(); this.type = gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float') ? T.HalfFloatType : T.UnsignedByteType; this.rt = []; }
  size(w, h) {
    this.w = w; this.h = h; this.main?.dispose(); this.rt.forEach(t => t.dispose()); const o = { type: this.type, minFilter: T.LinearFilter, magFilter: T.LinearFilter, depthBuffer: false };
    this.main = new T.WebGLRenderTarget(w, h, { ...o, depthBuffer: true, samples: this.samples }); this.rt = []; let a = w, b = h; for (let i = 0; i < this.levels; i++) { a = Math.max(2, a >> 1); b = Math.max(2, b >> 1); this.rt.push(new T.WebGLRenderTarget(a, b, o)); }
  }
  pass(m, src, dst, k) { m.uniforms.t.value = src.texture; m.uniforms.p.value.set(1 / src.width, 1 / src.height); m.uniforms.k.value = k; this.q.material = m; this.r.setRenderTarget(dst); this.r.render(this.s, this.c); }
  render(scene, cam) {
    const r = this.r; r.autoClear = true; r.setRenderTarget(this.main); r.render(scene, cam); r.autoClear = false;
    this.pass(this.down, this.main, this.rt[0], 1.05); for (let i = 1; i < this.rt.length; i++) this.pass(this.down, this.rt[i - 1], this.rt[i], 0);
    for (let i = this.rt.length - 1; i > 0; i--) this.pass(this.up, this.rt[i], this.rt[i - 1], .85);
    const u = this.fin.uniforms; u.t.value = this.main.texture; u.b.value = this.rt[0].texture; this.q.material = this.fin; r.setRenderTarget(null); r.render(this.s, this.c);
  }
}
// 火花、金箔、水花共用一組粒子
export class Sparks {
  constructor(max = 700) {
    this.max = max; this.i = 0; this.p = new Float32Array(max * 3); this.d = new Float32Array(max * 4); this.c = new Float32Array(max * 3); this.o = Array.from({ length: max }, () => ({ l: 0 }));
    const g = new T.InstancedBufferGeometry(); g.setAttribute('corner', new T.BufferAttribute(new Float32Array([-1, -1, 1, -1, 1, 1, -1, 1]), 2)); g.setAttribute('position', new T.BufferAttribute(new Float32Array(12), 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
    this.a = [new T.InstancedBufferAttribute(this.p, 3), new T.InstancedBufferAttribute(this.d, 4), new T.InstancedBufferAttribute(this.c, 3)]; ['aPos', 'aD', 'aC'].forEach((n, i) => { this.a[i].setUsage(T.DynamicDrawUsage); g.setAttribute(n, this.a[i]); }); g.instanceCount = 0; this.g = g;
    this.mesh = new T.Mesh(g, new T.RawShaderMaterial({ glslVersion: '300 es', transparent: true, depthWrite: false, blending: T.AdditiveBlending, vertexShader: `in vec2 corner;in vec3 aPos;in vec4 aD;in vec3 aC;uniform mat4 projectionMatrix,viewMatrix;out vec2 q;out vec4 c;void main(){vec4 m=viewMatrix*vec4(aPos,1.);float s=length(aD.xy);vec2 d=s>.001?aD.xy/s:vec2(1.,0.);m.xy+=(d*corner.x*(aD.z+s*.045)+vec2(-d.y,d.x)*corner.y*aD.z);q=corner;c=vec4(aC,aD.w);gl_Position=projectionMatrix*m;}`, fragmentShader: `precision mediump float;in vec2 q;in vec4 c;out vec4 o;void main(){float a=1.-smoothstep(0.,1.,length(q));o=vec4(c.rgb*a*a*c.a,1.);}` })); this.mesh.frustumCulled = false; this.mesh.renderOrder = 9;
  }
  add(x, y, z, vx, vy, vz, life, size, r, g, b, grav = 200, drag = .6) { const o = this.o[this.i = (this.i + 1) % this.max]; Object.assign(o, { x, y, z, vx, vy, vz, l: life, L: life, s: size, r, g, b, grav, drag }); }
  burst(n, x, y, z, sp, col = [6, 3, .8], life = .9, size = .35, grav = 200) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, u = Math.random() * 2 - 1, q = Math.sqrt(1 - u * u), v = sp * (.35 + Math.random() * .75); this.add(x, y, z, Math.cos(a) * q * v, u * v, Math.sin(a) * q * v, life * (.5 + Math.random() * .7), size * (.6 + Math.random() * .8), ...col, grav); } }
  update(dt) { let n = 0; for (const o of this.o) { if (o.l <= 0) continue; o.l -= dt; const k = 1 - o.drag * dt; o.vx *= k; o.vy = (o.vy - o.grav * dt) * k; o.vz *= k; o.x += o.vx * dt; o.y += o.vy * dt; o.z += o.vz * dt; const f = Math.max(0, o.l / o.L); this.p.set([o.x, o.y, o.z], n * 3); this.d.set([o.vx, o.vy, o.s, Math.min(1, f * 2)], n * 4); this.c.set([o.r, o.g, o.b], n * 3); n++; } this.g.instanceCount = n; this.a.forEach(a => a.needsUpdate = true); }
}
