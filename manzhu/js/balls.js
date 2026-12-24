// 珠子：每顆只畫一片面向鏡頭的方片，在像素裡算出球面和反光，所以幾千顆也畫得動。
// aDat = (埋多深, 顏色代號 + 0..1 的隨機數)。代號：0 用目前的珠子外觀，1 金，2 牛奶白，3 橘，4 鴨黃
import * as T from '../lib/three.min.js';

// 珠子外觀：metal 映出房間的程度、body 本身顏色的程度、spec 高光、pal 四種顏色（線性色）
const P = (...a) => a.map(h => new T.Color(h));
export const SKIN = {
  steel: { metal: 1, body: 0, spec: 0, tint: '#ffffff', pal: P('#ffffff', '#ffffff', '#ffffff', '#ffffff') },
  glass: { metal: .3, body: .95, spec: .55, tint: '#ffffff', pal: P('#1fa7c9', '#f0563f', '#ffc12e', '#7fd069') },
  boba: { metal: .16, body: .5, spec: .75, tint: '#ffd9b0', pal: P('#3a1708', '#2a0f06', '#4b2210', '#311208') },
  orange: { metal: .12, body: 1.05, spec: .4, tint: '#ffffff', pal: P('#ff7a10', '#ff8d1c', '#f56a08', '#ffa22e') },
  neon: { metal: .28, body: .5, spec: .4, glow: 1.15, tint: '#cfd8ff', pal: P('#ff2f9e', '#22e6ff', '#b8ff2e', '#a04bff') },
  gold: { metal: 1, body: .04, spec: .1, tint: '#ffb43a', pal: P('#ffb52e', '#ffb52e', '#ffc84d', '#ffa51c') },
};
export const U = {     // 所有珠子共用，換外觀只改這裡
  uEnv: { value: null }, uTime: { value: 0 }, uParty: { value: 0 }, uGlow: { value: new T.Color(1, .5, .1) }, uTint: { value: new T.Color() }, uPal: { value: SKIN.steel.pal }, uMat: { value: new T.Vector4(1, 0, 0, 0) },
};
export function setSkin(id) { const s = SKIN[id] || SKIN.steel; U.uTint.value.set(s.tint); U.uPal.value = s.pal; U.uMat.value.set(s.metal, s.body, s.spec, s.glow || 0); }
export const SHADE = `uniform sampler2D uEnv;uniform vec3 uGlow,uTint;uniform vec3 uPal[4];uniform vec4 uMat;uniform float uTime,uParty;
vec3 ball(vec3 N,vec3 R,float bury,float code){
vec2 uv=vec2(atan(R.x,R.z)*.15915494+.5,1.-acos(clamp(R.y,-1.,1.))*.31830989);uv.y=clamp(uv.y,.01,.99);
vec3 e=textureLod(uEnv,uv,0.).rgb;float up=N.y*.5+.5,h=fract(code),k=floor(code);vec4 m=uMat;vec3 t=uTint,b=uPal[int(h*3.999)];
if(k>3.5){m=vec4(.16,1.05,.4,0.);t=vec3(1.);b=vec3(1.,.62,.03);}else if(k>2.5){m=vec4(.14,1.05,.4,0.);t=vec3(1.);b=vec3(1.,.27,.02);}else if(k>1.5){m=vec4(.2,.95,.4,0.);t=vec3(1.,.97,.95);b=vec3(.93,.90,.84);}else if(k>.5){m=vec4(1.,.05,0.,0.);t=vec3(1.4,.86,.28);b=vec3(1.,.5,.05);}
vec3 c=(e*.95+vec3(.30,.31,.33)*up*up*.75+vec3(.05,.035,.025))*t*m.x;c+=b*m.y*(.10+.95*up*up);c+=max(e-.55,0.)*m.z;c+=b*m.w*(.35+.65*pow(1.-abs(N.z),2.));
float pa=.5+.5*sin(uv.x*31.+uv.y*17.-uTime*7.);c+=uGlow*(pow(pa,6.)*.9+.18*up)*uParty*(.35+.65*m.x);
float dk=mix(1.,.10,bury)*mix(.42,1.,smoothstep(-.9,.55,N.y)),hot=max(max(c.r,c.g),c.b);return min(c*mix(dk,1.,smoothstep(2.2,5.,hot)*(1.-bury)*.8),vec3(9.));}`;
const vs = `in vec2 corner;in vec3 aPos;in vec3 aVel;in vec2 aDat;uniform mat4 projectionMatrix,viewMatrix;uniform float uR,uBlur;out vec2 vN;out vec2 vC;out vec2 vD;
void main(){vec4 mv=viewMatrix*vec4(aPos,1.);vec2 v=(viewMatrix*vec4(aVel,0.)).xy;float s=length(v);vec2 d=s>1.?v/s:vec2(0.,1.),p=vec2(-d.y,d.x);float st=1.+min(max(s-60.,0.)*.0035,.62)*uBlur;
vN=d*corner.x+p*corner.y;vC=corner;vD=aDat;mv.xy+=(d*corner.x*st+p*corner.y)*uR;gl_Position=projectionMatrix*mv;}`;
export const FS = `precision highp float;in vec2 vN;in vec2 vC;in vec2 vD;uniform mat4 viewMatrix;out vec4 o;${SHADE}
void main(){float q=dot(vC,vC),w=fwidth(q);float a=1.-smoothstep(1.-w*1.2,1.,q);if(a<.02)discard;float z=sqrt(max(0.,1.-q));vec3 n=normalize(vec3(vN,z));vec3 r=reflect(vec3(0.,0.,-1.),n);
mat3 iv=transpose(mat3(viewMatrix));o=vec4(ball(normalize(iv*n),normalize(iv*r),vD.x,vD.y),a);}`;
export const quad = () => { const g = new T.InstancedBufferGeometry(); g.setAttribute('corner', new T.BufferAttribute(new Float32Array([-1, -1, 1, -1, 1, 1, -1, 1]), 2)); g.setAttribute('position', new T.BufferAttribute(new Float32Array(12), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); return g; };
export class Balls {
  constructor(max, env, R = 0.7, blur = 1) {
    U.uEnv.value = env; const g = this.g = quad(); this.pos = new Float32Array(max * 3); this.vel = new Float32Array(max * 3); this.dat = new Float32Array(max * 2); this.max = max;
    this.at = ['pos', 'vel', 'dat'].map((k, i) => { const a = new T.InstancedBufferAttribute(this[k], i < 2 ? 3 : 2); a.setUsage(T.DynamicDrawUsage); g.setAttribute(['aPos', 'aVel', 'aDat'][i], a); return a; });
    this.mat = new T.RawShaderMaterial({ glslVersion: '300 es', vertexShader: vs, fragmentShader: FS, uniforms: { ...U, uR: { value: R }, uBlur: { value: blur } } });
    this.mat.alphaToCoverage = true; this.mesh = new T.Mesh(g, this.mat); this.mesh.frustumCulled = false; g.instanceCount = 0;
  }
  commit(n) { n = Math.min(n, this.max); this.g.instanceCount = n; this.mesh.visible = n > 0; this.at.forEach((a, i) => { a.clearUpdateRanges?.(); a.addUpdateRange?.(0, n * (i < 2 ? 3 : 2)); a.needsUpdate = true; }); }
}
// 盤面上珠子的影子，讓珠子和底板分得開
export class Shadows {
  constructor(src, z) {
    const g = this.g = new T.InstancedBufferGeometry(); g.setAttribute('corner', src.g.getAttribute('corner')); g.setAttribute('position', src.g.getAttribute('position')); g.setIndex(src.g.index); g.setAttribute('aPos', src.at[0]);
    const m = new T.RawShaderMaterial({ glslVersion: '300 es', transparent: true, depthWrite: false, uniforms: { uZ: { value: z } }, vertexShader: `in vec2 corner;in vec3 aPos;uniform mat4 projectionMatrix,viewMatrix;uniform float uZ;out vec2 c;void main(){c=corner;gl_Position=projectionMatrix*viewMatrix*vec4(aPos.xy+vec2(.75,-1.)+corner*1.15,uZ,1.);}`, fragmentShader: `precision mediump float;in vec2 c;out vec4 o;void main(){float a=1.-smoothstep(.25,1.,length(c));o=vec4(0.,0.01,.02,a*.6);}` });
    this.mesh = new T.Mesh(g, m); this.mesh.frustumCulled = false; this.mesh.renderOrder = 1; this.src = src;
  }
  sync() { this.g.instanceCount = this.src.g.instanceCount; }
}
