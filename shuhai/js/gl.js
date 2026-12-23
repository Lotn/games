'use strict';
/* WebGL2 繪圖核心：一次批次畫完所有精靈，再做光暈與震波後製 */
const FW = 360;            // 場地邏輯寬度固定
let FH = 640;              // 場地邏輯高度依手機比例調整
const GLR = {
  gl: null, cv: null, w: 0, h: 0, quality: 2, scale: 1,
  MAXI: 9000, n: 0, ripples: [], flash: [1, 1, 1, 0], fade: 0, chroma: 0, shakeX: 0, shakeY: 0, bloomAmt: 1,

  init(cv) {
    this.cv = cv;
    const gl = cv.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance', preserveDrawingBuffer: !!window.SH_TEST });
    if (!gl) return false;
    this.gl = gl;
    const VS_FS = `#version 300 es
    out vec2 v;void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);v=p;gl_Position=vec4(p*2.-1.,0,1);}`;
    this.vsFull = VS_FS;
    this.pSprite = this.program(`#version 300 es
    layout(location=0) in vec4 a0;layout(location=1) in vec4 a1;layout(location=2) in vec4 a2;layout(location=3) in vec4 ac;
    uniform vec4 uV;out vec2 v;out vec4 c;flat out vec3 m;
    void main(){vec2 q=vec2(gl_VertexID&1,(gl_VertexID>>1)&1);vec2 p=(q-.5)*a0.zw;float s=sin(a1.x),k=cos(a1.x);
    p=vec2(p.x*k-p.y*s,p.x*s+p.y*k)+a0.xy+uV.zw;v=mix(a2.xy,a2.zw,q);c=ac;m=a1.yzw;
    gl_Position=vec4(p.x*uV.x*2.-1.,1.-p.y*uV.y*2.,0,1);}`,
    `#version 300 es
    precision mediump float;precision mediump sampler2DArray;uniform sampler2DArray uT;in vec2 v;in vec4 c;flat in vec3 m;out vec4 o;
    void main(){vec4 t=texture(uT,vec3(v,m.x));t.rgb=mix(t.rgb,vec3(t.a),m.z);o=vec4(t.rgb*c.rgb*c.a,t.a*c.a*(1.-m.y));}`);
    this.pBlit = this.program(VS_FS, `#version 300 es
    precision mediump float;uniform sampler2D uT;uniform float uA;in vec2 v;out vec4 o;void main(){o=vec4(texture(uT,v).rgb*uA,1.);}`);
    this.pBright = this.program(VS_FS, `#version 300 es
    precision mediump float;uniform sampler2D uT;uniform vec2 uP;in vec2 v;out vec4 o;
    void main(){vec3 c=texture(uT,v+uP*vec2(-1,-1)).rgb+texture(uT,v+uP*vec2(1,-1)).rgb+texture(uT,v+uP*vec2(-1,1)).rgb+texture(uT,v+uP).rgb;c*=.25;
    float l=max(c.r,max(c.g,c.b));o=vec4(c*smoothstep(.55,1.08,l),1.);}`);
    this.pBlur = this.program(VS_FS, `#version 300 es
    precision mediump float;uniform sampler2D uT;uniform vec2 uP;in vec2 v;out vec4 o;
    void main(){vec3 c=texture(uT,v).rgb*.227;c+=(texture(uT,v+uP*1.385).rgb+texture(uT,v-uP*1.385).rgb)*.316;c+=(texture(uT,v+uP*3.23).rgb+texture(uT,v-uP*3.23).rgb)*.0703;o=vec4(c,1.);}`);
    this.pComp = this.program(VS_FS, `#version 300 es
    precision highp float;uniform sampler2D uT,uB,uC;uniform vec4 uR[4];uniform vec4 uF;uniform vec4 uM;uniform float uAsp;in vec2 v;out vec4 o;
    void main(){vec2 u=v;float ex=0.;
    for(int i=0;i<4;i++){vec4 r=uR[i];if(r.w>0.){vec2 d=(v-r.xy)*vec2(1.,uAsp);float l=length(d),k=(l-r.z)/.07;float g=exp(-k*k)*r.w;u-=normalize(d+1e-5)*g*.05*vec2(1.,1./uAsp);ex+=g*.18;}}
    vec3 c;if(uM.x>0.){vec2 d=(v-.5)*uM.x*.02;c=vec3(texture(uT,u-d).r,texture(uT,u).g,texture(uT,u+d).b);}else c=texture(uT,u).rgb;
    vec3 b=texture(uB,u).rgb*.5+texture(uC,u).rgb*.55;c+=b*uM.z;c+=ex;
    vec2 q=v-.5;c*=1.-dot(q,q)*.42;c=mix(c,uF.rgb,uF.a);c*=1.-uM.y;o=vec4(c,1.);}`);
    this.buf = new ArrayBuffer(this.MAXI * 52);
    this.f = new Float32Array(this.buf); this.u = new Uint32Array(this.buf);
    this.vao = gl.createVertexArray(); this.vbo = gl.createBuffer(); this.vao0 = gl.createVertexArray();
    gl.bindVertexArray(this.vao); gl.bindBuffer(gl.ARRAY_BUFFER, this.vbo); gl.bufferData(gl.ARRAY_BUFFER, this.buf.byteLength, gl.DYNAMIC_DRAW);
    for (let i = 0; i < 3; i++) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 52, i * 16); gl.vertexAttribDivisor(i, 1); }
    gl.enableVertexAttribArray(3); gl.vertexAttribPointer(3, 4, gl.UNSIGNED_BYTE, true, 52, 48); gl.vertexAttribDivisor(3, 1);
    gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE);
    cv.addEventListener('webglcontextlost', e => { e.preventDefault(); this.lost = true; });
    cv.addEventListener('webglcontextrestored', () => location.reload());
    return true;
  },
  program(vs, fs) {
    const gl = this.gl, p = gl.createProgram();
    for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const o = gl.createShader(t); gl.shaderSource(o, s.trim()); gl.compileShader(o); gl.attachShader(p, o); p['s' + t] = o; }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('shader: ' + gl.getShaderInfoLog(p['s' + gl.FRAGMENT_SHADER]) + gl.getShaderInfoLog(p['s' + gl.VERTEX_SHADER]) + gl.getProgramInfoLog(p));
    const u = {}; const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i), k = a.name.replace('[0]', ''); u[k] = gl.getUniformLocation(p, a.name); }
    return { p, u };
  },
  target(w, h, old) {
    const gl = this.gl; if (old) { gl.deleteTexture(old.t); gl.deleteFramebuffer(old.f); }
    w = max(4, w | 0); h = max(4, h | 0);
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
    return { t, f, w, h };
  },
  /* 兩張 2048 圖集放進同一個陣列貼圖 */
  uploadAtlas(canvases) {
    const gl = this.gl; this.atlas = this.atlas || gl.createTexture();
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D_ARRAY, this.atlas);
    const S = canvases[0].width, lv = Math.log2(S) | 0;
    if (!this.atlasReady) gl.texStorage3D(gl.TEXTURE_2D_ARRAY, lv - 3, gl.RGBA8, S, S, canvases.length);
    this.atlasReady = true;
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    canvases.forEach((c, i) => gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, i, S, S, 1, gl.RGBA, gl.UNSIGNED_BYTE, c));
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  },
  /* cssW/cssH：畫布在畫面上的大小 */
  resize(cssW, cssH) {
    const cap = [1.25, 1.75, 2.5][this.quality], dpr = min(window.devicePixelRatio || 1, cap);
    let w = Math.round(cssW * dpr), h = Math.round(cssH * dpr);
    const lim = [540, 760, 1080][this.quality]; if (w > lim) { h = Math.round(h * lim / w); w = lim; }
    this.w = w; this.h = h; this.cv.width = w; this.cv.height = h;
    this.bgHi = undefined; this.bgSize(false);
    this.scT = this.target(w, h, this.scT);
    this.b1 = this.target(w / 4, h / 4, this.b1); this.b2 = this.target(w / 4, h / 4, this.b2);
    this.b3 = this.target(w / 12, h / 12, this.b3); this.b4 = this.target(w / 12, h / 12, this.b4);
  },
  /* 背景畫布大小：程式場景用小的，手繪場景用大的 */
  bgSize(hi) { hi = !!hi; if (hi === this.bgHi) return; this.bgHi = hi; const bw = min(this.w, (hi ? [320, 480, 720] : [170, 270, 360])[this.quality]); this.bgT = this.target(bw, bw * this.h / this.w, this.bgT); },
  full(dst) {
    const gl = this.gl; gl.bindFramebuffer(gl.FRAMEBUFFER, dst ? dst.f : null);
    gl.viewport(0, 0, dst ? dst.w : this.w, dst ? dst.h : this.h);
  },
  tri() { const gl = this.gl; gl.bindVertexArray(this.vao0); gl.drawArrays(gl.TRIANGLES, 0, 3); },
  tex(unit, t) { const gl = this.gl; gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); },

  begin(bgDim) {
    const gl = this.gl; this.n = 0;
    this.post = this.quality > 0;
    this.full(this.post ? this.scT : null); gl.disable(gl.BLEND);
    gl.useProgram(this.pBlit.p); this.tex(1, this.bgT.t); gl.uniform1i(this.pBlit.u.uT, 1); gl.uniform1f(this.pBlit.u.uA, bgDim); this.tri();
  },
  /* 畫一個精靈。s=圖集格, color=0xAABBGGRR, add=1 為加亮 */
  spr(s, x, y, w, h, rot, color, add, flash) {
    if (this.n >= this.MAXI) this.flush();
    const f = this.f, i = this.n++ * 13;
    f[i] = x; f[i + 1] = y; f[i + 2] = w; f[i + 3] = h; f[i + 4] = rot; f[i + 5] = s.l; f[i + 6] = add; f[i + 7] = flash;
    f[i + 8] = s.u0; f[i + 9] = s.v0; f[i + 10] = s.u1; f[i + 11] = s.v1; this.u[i + 12] = color;
  },
  /* 只畫格子裡的一條橫帶，讓裙襬和頭髮飄動 */
  strip(s, x, y, w, h, v0, v1, color, add, flash) {
    if (this.n >= this.MAXI) this.flush();
    const f = this.f, i = this.n++ * 13;
    f[i] = x; f[i + 1] = y; f[i + 2] = w; f[i + 3] = h; f[i + 4] = 0; f[i + 5] = s.l; f[i + 6] = add; f[i + 7] = flash;
    f[i + 8] = s.u0; f[i + 9] = lerp(s.v0, s.v1, v0); f[i + 10] = s.u1; f[i + 11] = lerp(s.v0, s.v1, v1); this.u[i + 12] = color;
  },
  flush() {
    if (!this.n) return; const gl = this.gl, P = this.pSprite;
    gl.useProgram(P.p); gl.bindVertexArray(this.vao); gl.bindBuffer(gl.ARRAY_BUFFER, this.vbo);
    gl.bufferData(gl.ARRAY_BUFFER, this.buf.byteLength, gl.DYNAMIC_DRAW);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.f, 0, this.n * 13);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D_ARRAY, this.atlas); gl.uniform1i(P.u.uT, 0);
    gl.uniform4f(P.u.uV, 1 / FW, 1 / FH, this.shakeX, this.shakeY);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, this.n); gl.disable(gl.BLEND); this.n = 0;
  },
  end() {
    this.flush(); const gl = this.gl; if (!this.post) {
      const f = this.flash, a = max(f[3], this.fade); this.dom(f[3] >= this.fade ? f : [0, 0, 0], a); return;
    }
    const pass = (P, src, dst, px, py) => { this.full(dst); gl.useProgram(P.p); this.tex(1, src.t); gl.uniform1i(P.u.uT, 1); if (P.u.uP) gl.uniform2f(P.u.uP, px, py); this.tri(); };
    pass(this.pBright, this.scT, this.b1, 1 / this.scT.w, 1 / this.scT.h);
    pass(this.pBlur, this.b1, this.b2, 1 / this.b1.w, 0); pass(this.pBlur, this.b2, this.b1, 0, 1 / this.b1.h);
    pass(this.pBlur, this.b1, this.b3, 1 / this.b3.w, 0); pass(this.pBlur, this.b3, this.b4, 0, 1 / this.b3.h); pass(this.pBlur, this.b4, this.b3, 1.6 / this.b3.w, 0);
    this.full(null); const P = this.pComp; gl.useProgram(P.p);
    this.tex(1, this.scT.t); this.tex(2, this.b1.t); this.tex(3, this.b3.t);
    gl.uniform1i(P.u.uT, 1); gl.uniform1i(P.u.uB, 2); gl.uniform1i(P.u.uC, 3);
    const r = this.rArr || (this.rArr = new Float32Array(16)); r.fill(0);
    this.ripples.slice(-4).forEach((p, i) => { r[i * 4] = p.x / FW; r[i * 4 + 1] = 1 - p.y / FH; r[i * 4 + 2] = p.r / FW; r[i * 4 + 3] = p.k; });
    gl.uniform4fv(P.u.uR, r); gl.uniform4fv(P.u.uF, this.flash); gl.uniform4f(P.u.uM, this.chroma, this.fade, this.bloomAmt, 0); gl.uniform1f(P.u.uAsp, FH / FW);
    this.tri();
  },
  /* 最低畫質沒有後製，閃光改用網頁圖層 */
  dom(c, a) { const e = this.el || (this.el = $('#flash')); const k = a < .01 ? '' : `rgba(${c[0] * 255 | 0},${c[1] * 255 | 0},${c[2] * 255 | 0},${a.toFixed(2)})`; if (k !== this._k) { e.style.background = k; this._k = k; } }
};
/* 顏色打包：r g b 0..1, a 0..1 */
const rgba = (r, g, b, a) => ((clamp(a, 0, 1) * 255) << 24 | (b * 255) << 16 | (g * 255) << 8 | (r * 255)) >>> 0;
const white = a => ((clamp(a, 0, 1) * 255) << 24 | 0xFFFFFF) >>> 0;
const withA = (c, a) => ((clamp(a, 0, 1) * 255) << 24 | (c & 0xFFFFFF)) >>> 0;
