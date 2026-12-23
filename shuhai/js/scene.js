'use strict';
/* 手繪場景：遠景、地面、從身邊經過的景物、頭目花譜圖騰。
   圖登記在 img/bg/manifest.js 的 SCENE_MANIFEST；沒有圖或還沒載好的場景，自動退回 bg.js 的程式場景 */
const SCENE_CFG = { // H 鏡頭離地高度，step 景物間距，v 前進速度，near 近處淡出，h 景物高度，x 離中線距離
  forest: { hz: .6, H: .6, v: .62, tile: 2, fog: [.10, .20, .19], fogK: .17, step: 1.3, n: 8, x: [.92, .6], h: [2.1, 1.0], path: 1 },
  mush: { hz: .6, H: .6, v: .6, tile: 2, fog: [.17, .11, .27], fogK: .17, step: 1.2, n: 8, x: [.74, .6], h: [1.0, .95] },
  lake: { hz: .62, H: .5, v: .5, fog: [.24, .36, .44], fogK: .1, step: 1.3, n: 8, x: [.75, .8], h: [.55, .6], water: 1 },
  heart: { hz: .64, H: .6, v: .9, fog: [.42, .27, .15], fogK: .13, step: 1.25, n: 6, tunnel: 1 }
};
const Scene = {
  M: null, tex: {}, use: 0, P: null,
  init() { this.M = window.SCENE_MANIFEST || null; },
  /* 老菇、銅鈴、小剪刀是另一張小圖，開機時接在原本的小圖下面；載不到就照舊 */
  hook() {
    const S = (window.SCENE_MANIFEST || {}).sprites; if (!S) return; const lf = Art.loadFiles.bind(Art), bs = Art.buildSprites.bind(Art);
    Art.loadFiles = async () => {
      const im = new Image(), p = new Promise(r => { im.onload = () => r(true); im.onerror = () => r(false); setTimeout(() => r(false), 8000); }); im.src = S.src; const [, ok] = await Promise.all([lf(), p]); if (!ok || !Art.cut) return;
      const c = document.createElement('canvas'), h = Art.sheet.height; c.width = max(Art.sheet.width, im.width); c.height = h + im.height; const g = c.getContext('2d'); g.drawImage(Art.sheet, 0, 0); g.drawImage(im, 0, h); Art.sheet = c; Art.cut = { ...Art.cut }; for (const k in S.at) { const [x, y, w, q] = S.at[k]; Art.cut[k] = [x, y + h, w, q]; }
    };
    Art.buildSprites = () => { bs(); if (Art.cut && Art.cut.oldcap) { Atlas.add('oldcap', 1, 1, 1, () => { }); BOSS_OLDCAP.spr = 'oldcap'; } };
  },
  has(n) { return !!(this.M && this.M[n]); },
  list(n) { const m = this.M && this.M[n]; return m ? [m.far, m.ground, m.path, m.props, m.img].filter(Boolean) : []; },
  /* 先載好某個場景的圖 */
  warm(...ns) { if (!this.M || !GLR.gl) return; for (const n of ns) for (const f of this.list(n)) this.get(f); },
  get(f) {
    let t = this.tex[f]; if (t) { t.use = ++this.use; return t.t ? t : null; }
    t = this.tex[f] = { use: ++this.use, t: null }; const im = new Image(); im.decoding = 'async';
    im.onload = async () => { try { await im.decode(); } catch (e) { } this.upload(f, t, im); }; im.onerror = () => { t.bad = true; }; im.src = f; return null;
  },
  upload(f, t, im) {
    const gl = GLR.gl, x = gl.createTexture(), rep = /ground|path|bark/.test(f), T = gl.TEXTURE_2D; gl.activeTexture(gl.TEXTURE0 + 1); gl.bindTexture(T, x);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(T, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.generateMipmap(T);
    gl.texParameteri(T, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(T, gl.TEXTURE_MAG_FILTER, gl.LINEAR); for (const w of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(T, w, rep ? gl.REPEAT : gl.CLAMP_TO_EDGE);
    const an = gl.getExtension('EXT_texture_filter_anisotropic'); if (an && rep) gl.texParameterf(T, an.TEXTURE_MAX_ANISOTROPY_EXT, 4);
    t.t = x; t.a = im.naturalWidth / im.naturalHeight; // 顯示記憶體只留最近用過的 10 張
    const on = Object.entries(this.tex).filter(e => e[1].t).sort((a, b) => a[1].use - b[1].use); while (on.length > 10) { const [k, o] = on.shift(); if (o === t) continue; gl.deleteTexture(o.t); delete this.tex[k]; }
  },
  ready(n) { if (!this.has(n)) return false; const l = this.list(n); let ok = true; for (const f of l) if (!this.get(f)) ok = false; return ok; },
  progs() {
    if (this.P) return this.P; const V = GLR.vsFull, C = BG_COMMON.replace('uniform float t,s,asp;uniform vec4 k;', 'uniform float t,s,asp,hz,g;uniform vec3 fog;uniform sampler2D uT,uB;');
    const vq = `#version 300 es
uniform vec4 uR,uU;uniform vec3 uQ;uniform float asp,hz;out vec2 v;
void main(){vec2 q=vec2(gl_VertexID&1,(gl_VertexID>>1)&1);v=mix(uU.xy,uU.zw,vec2(q.x,1.-q.y));vec2 d=(q-.5)*uR.zw;
if(uQ.y>0.){float z=uR.y+d.y;gl_Position=vec4(2.*(uR.x+d.x),-2.*uQ.y/asp+(2.*hz-1.)*z,0,z);}
else{float s=sin(uQ.x),c=cos(uQ.x);vec2 p=uR.xy+vec2(d.x*c-d.y*s,d.x*s+d.y*c);gl_Position=vec4(p.x*2.,(p.y/asp+hz)*2.-1.,0,1);}}`;
    return this.P = {
      quad: GLR.program(vq, `#version 300 es
precision mediump float;uniform sampler2D uT;uniform vec4 uF;uniform vec2 uA;in vec2 v;out vec4 o;void main(){vec4 c=texture(uT,v);c.rgb=mix(c.rgb,uF.rgb*c.a,uF.a)*uA.y;o=c*uA.x;}`),
      far: GLR.program(V, C + `uniform vec4 uI;void main(){vec2 p=vec2(v.x-.5,(v.y-hz)*asp);vec2 u=vec2((p.x+uI.w)/uI.x+.5,uI.y-p.y/uI.x*uI.z);vec3 c=texture(uT,u).rgb;
c+=fog*smoothstep(.45,.9,fbm2(vec2(p.x*2.2+t*.03,p.y*4.-t*.01)))*.22*exp(-abs(p.y)*4.);o=vec4(c*g,1);}`),
      ground: GLR.program(V, C + `uniform vec4 uW;void main(){vec2 p=vec2(v.x-.5,(v.y-hz)*asp);if(p.y>=-.004){o=vec4(0);return;}float z=uW.x/-p.y;vec2 w=vec2(p.x*z,z+s*uW.y);vec3 c=texture(uT,vec2(w.x,-w.y)*uW.z).rgb;
if(uW.w>0.){float q=smoothstep(.46,.16,abs(w.x+sin(w.y*.6)*.16)+vn(w*3.)*.16);c=mix(c,texture(uB,vec2(w.x,-w.y)*uW.z).rgb,q);}
c*=.72+.5*fbm2(w*1.3+4.);float f=1.-exp(-z*.17);c=mix(c,fog,f*.8);float a=1.-smoothstep(1.4,8.,z);o=vec4(c*g*a,a);}`),
      water: GLR.program(V, C + `uniform vec4 uI,uW;void main(){vec2 p=vec2(v.x-.5,(v.y-hz)*asp);if(p.y>=0.){o=vec4(0);return;}float z=uW.x/-p.y;vec2 w=vec2(p.x*z,z+s*uW.y);float rp=0.;
for(int i=0;i<3;i++){vec2 q=w*(.8+float(i)*.45)+float(i)*3.7;vec2 id=floor(q);vec2 f=fract(q)-.5-(vec2(h2(id),h2(id+4.))-.5)*.4;float ph=fract(t*.28+h2(id+8.));float l=length(f);rp+=sin((l-ph*.5)*70.)*smoothstep(.07,0.,abs(l-ph*.5))*(1.-ph);}
float n=(vn(w*vec2(3.,7.)+t*.4)-.5)*.05+rp*.03;vec2 r=vec2(p.x+n*.5,-p.y*.8+n*1.4*min(1.,-p.y*3.));vec2 u=vec2((r.x+uI.w)/uI.x+.5,uI.y-r.y/uI.x*uI.z);u.y=abs(u.y);
vec3 c=texture(uT,u).rgb*vec3(.66,.8,.84)*mix(1.,.5,smoothstep(0.,-1.,p.y));c+=rp*vec3(.35,.5,.55)*.18;c=mix(c,fog,(1.-exp(-z*.06))*.7);float a=smoothstep(0.,-.012,p.y);o=vec4(c*g*a,a);}`),
      tunnel: GLR.program(V, C + `uniform vec4 uI;void main(){vec2 p=vec2(v.x-.5,(v.y-hz)*asp);p+=vec2(sin(s*.17),cos(s*.13))*.02;float r=length(p),a=atan(p.y,p.x),z=.32/(r+.012),w=z+s*.9,tw=a+z*.1;vec2 u=vec2(tw/6.2832*4.,w*.5);
vec3 c=textureGrad(uB,u,vec2(.0,.0)+dFdx(p)*1.2*z,dFdy(p)*1.2*z).rgb;c*=.75+.5*smoothstep(-1.,1.,sin(w*1.6+a*2.));c=mix(fog,c,exp(-z*.16));c*=1.-smoothstep(.35,1.3,r)*.55;
vec2 q=p/uI.x+.5;q.y=1.-q.y;vec3 f=texture(uT,q).rgb;float m=smoothstep(.5,.18,r/uI.x);c=mix(c,f,m);c+=fog*pow(max(0.,sin(a*11.+t*.3+sin(a*3.))),6.)*exp(-r*3.4)*.25;o=vec4(c*g,1);}`),
      spell: GLR.program(V, C + `uniform vec3 ca,cb;uniform vec2 ct;vec3 S(vec2 p,float r,float z){float k=cos(r),n=sin(r);vec2 q=mat2(k,-n,n,k)*p/z+.5;return texture(uT,vec2(q.x,1.-q.y)).rgb*smoothstep(.5,.42,length(q-.5));}
void main(){vec2 p=(v-ct)*vec2(1.,asp);float r=length(p),a=atan(p.y,p.x);vec3 c=mix(cb,cb*.2,smoothstep(0.,1.1,r))*.62;float wv=fbm2(p/max(r,.001)*1.1+vec2(r*4.-t*.35,t*.06));
vec3 A=S(p,t*.045,1.72+.025*sin(t*.4)),B=S(p,-t*.03,3.5);c+=B*mix(ca,vec3(1.),.45)*.3*smoothstep(.6,.95,r)+A*(.72+.5*wv);c+=ca*wv*wv*.05;o=vec4(c*g,1);}`)
    };
  },
  bind(P, o) { const gl = GLR.gl; gl.useProgram(P.p); for (const k in o) { const u = P.u[k], v = o[k]; if (!u) continue; if (typeof v === 'number') (k === 'uT' || k === 'uB' ? gl.uniform1i(u, v) : gl.uniform1f(u, v)); else gl['uniform' + v.length + 'fv'](u, v); } },
  quad(o) { const gl = GLR.gl; this.bind(this.P.quad, o); gl.bindVertexArray(GLR.vao0); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); },
  draw(n, B, gain) {
    if (!this.ready(n)) return false; const gl = GLR.gl, P = this.progs(), m = this.M[n], C = SCENE_CFG[n], asp = FH / FW, s = B.scroll, t = B.time % 1000, g = gain * (m.gain || 1), fog = m.fog || C.fog, H = C.H, hz = C.hz;
    const far = this.get(m.far), base = { t, s, asp, hz, g, fog, uT: 1, uB: 2 }; GLR.tex(1, far.t); gl.disable(gl.BLEND);
    if (C.tunnel) { // 遠處的小環會淡掉，不蓋住花
      const bk = this.get(m.ground); GLR.tex(2, bk.t); this.bind(P.tunnel, { ...base, uI: [m.w || 1.05, 0, 0, 0] }); GLR.tri(); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      const pr = m.props && this.get(m.props); if (pr) { GLR.tex(1, pr.t); const q = s * C.v / C.step, b0 = Math.floor(q), fs = q - b0; for (let j = C.n - 1; j >= 0; j--) { const z = (j + 1 - fs) * C.step, id = b0 + j, c = m.cells[((id * 7) % m.cells.length + m.cells.length) % m.cells.length]; if (z < .3) continue; const w = 1.75 / z, f = 1 - Math.exp(-z * .3); this.quad({ asp, hz, uT: 1, uR: [0, 0, w * c[4], w], uU: c.slice(0, 4), uQ: [id * 2.4 + t * .015, 0, 0], uF: [...fog, f * .85], uA: [smooth(clamp((z - .3) / .55, 0, 1)) * (1 - f * .5) * smooth(clamp((w - .46) / .3, 0, 1)), g] }); } }
      gl.disable(gl.BLEND); return true;
    }
    const need = (1 - hz) * asp / (m.hz || .82) * far.a, W = max(1.16, need), sway = sin(s * .11) * .07; this.bind(P.far, { ...base, uI: [W, m.hz || .82, far.a, sway] }); GLR.tri();
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    if (C.water) { this.bind(P.water, { ...base, uI: [W, m.hz || .82, far.a, sway], uW: [H, C.v, 0, 0] }); GLR.tri(); }
    else if (m.ground) { const a = this.get(m.ground), b = m.path && this.get(m.path); GLR.tex(1, a.t); if (b) GLR.tex(2, b.t); this.bind(P.ground, { ...base, uW: [H, C.v, C.tile, b ? 1 : 0] }); GLR.tri(); }
    const pr = m.props && this.get(m.props); if (pr) {
      GLR.tex(1, pr.t); const q = s * C.v / C.step, b0 = Math.floor(q), fs = q - b0, cs = m.cells, fl = m.flat || [], pick = (L, h) => L[Math.floor(h * L.length) % L.length], sx = sway * .6;
      if (fl.length) for (let j = C.n * 2; j >= 0; j--) { const st = C.step * .42, q2 = s * C.v / st, b2 = Math.floor(q2), z = (j + 1 - (q2 - b2)) * st, id = b2 + j; if (z < .34) continue; const h = this.h(id * 5.3), x = (h - .5) * 2.6, c = pick(fl, this.h(id * 2.9)), w = .42 + .3 * this.h(id * 8.1), f = 1 - Math.exp(-z * C.fogK); this.quad({ asp, hz, uT: 1, uR: [x + (abs(x) < .3 ? .45 * Math.sign(x || 1) : 0), z, w, w], uU: c.slice(0, 4), uQ: [0, H, 0], uF: [...fog, f], uA: [clamp(9 - z, 0, 1) * smooth(clamp((z - .34) / .3, 0, 1)), g * .85] }); }
      for (let j = C.n - 1; j >= 0; j--) { const z = (j + 1 - fs) * C.step, id = b0 + j, f = 1 - Math.exp(-z * C.fogK), a = smooth(clamp((z - .42) / .8, 0, 1)) * clamp((C.n * C.step - z) / 1.2, 0, 1); if (a <= 0) continue;
        for (const sd of [-1, 1]) { const h = this.h(id * 3.1 + sd * 7.7), c = pick(cs, this.h(id * 1.7 + sd * 3)), ht = C.h[0] + C.h[1] * h, w = ht * c[4], x = sd * (C.x[0] + C.x[1] * this.h(id * 4.3 + sd)) - sx * z * .4, u = h > .5 ? [c[2], c[1], c[0], c[3]] : c.slice(0, 4), F = [...fog, f];
          if (C.water) this.quad({ asp, hz, uT: 1, uR: [x / z, (-H - ht / 2 * .8) / z, w / z, -ht * .8 / z], uU: u, uQ: [0, 0, 0], uF: F, uA: [a * .3, g * .6] });
          this.quad({ asp, hz, uT: 1, uR: [x / z, (-H + ht / 2 - ht * .02) / z, w / z, ht / z], uU: u, uQ: [0, 0, 0], uF: F, uA: [a, g] }); } }
    }
    gl.disable(gl.BLEND); return true;
  },
  h(n) { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); },
  spell(B) { const n = 'spell' + B.kd; if (!this.ready(n)) return false; const m = this.M[n]; GLR.tex(1, this.get(m.img).t); this.bind(this.progs().spell, { t: B.time % 1000, asp: FH / FW, g: m.gain || 1, uT: 1, ca: B.ca, cb: B.cb, ct: B.ct }); GLR.tri(); return true; }
};
