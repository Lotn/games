/* 共用：調色盤、彎路、路燈、造型工具。世界座標：x 右、y 上、z 後；路的位置 s = uS - z */
THREE.ColorManagement.enabled = false;
const STOP_S = 216, SONG_S = 288; let DROP_S = 3984;           // 載客、放客、歌的第一拍（公尺）
let T0 = 2048, T1 = 2336; const LAMP = 32, LOOP = 960;          // 隧道頭尾（每首歌不同，G.cast 會換）、路燈間距、街景循環長度
const hex = h => new THREE.Color(h), V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const PAL = {
  a: { zen: '#071a5c', mid: '#0f3da8', low: '#3c78d2', hor: '#ffa79c', cloudL: '#ffe9e2', cloudS: '#4a6fcb', sh: '#3a4fa6', key: '#93a9ea', lamp: '#ffbf73', sea: '#0a2a78', seaF: '#2c63c0', body1: '#0b2468', body2: '#1b49a6', land: '#0d2b66', fog: '#4a78cc', warm: '#ffd98f', cool: '#7fe6ee', pink: '#ff6f91' },
  c: { zen: '#0a0b40', mid: '#271d8c', low: '#8238b4', hor: '#ff86a8', cloudL: '#ffd0e4', cloudS: '#5546c0', sh: '#36359a', key: '#968cf0', lamp: '#ffb36e', sea: '#12125c', seaF: '#553cc0', body1: '#0f0c4a', body2: '#2c2894', land: '#130e52', fog: '#6644c2', warm: '#ffd98f', cool: '#6ff0ee', pink: '#ff5aa4' },
  n: { zen: '#041552', mid: '#0a52a0', low: '#2bb2ba', hor: '#ffaad8', cloudL: '#eafff6', cloudS: '#3a8fd0', sh: '#2a62b4', key: '#9fe0ff', lamp: '#ffc0e4', sea: '#06306e', seaF: '#25a4bc', body1: '#07235c', body2: '#175cae', land: '#082a60', fog: '#3a9cc8', warm: '#ffe9a0', cool: '#8dfff0', pink: '#ff7cc8' },
  /* 末班海風 Fever：晚霞、太陽再升起來 */
  d: { zen: '#1f1262', mid: '#5a2496', low: '#b0368c', hor: '#ff7488', cloudL: '#ffdcb4', cloudS: '#94479c', sh: '#46308e', key: '#c48ada', lamp: '#ffb060', sea: '#2e1a6a', seaF: '#b84a7c', body1: '#20104c', body2: '#56287c', land: '#281452', fog: '#ae5890', warm: '#ffd870', cool: '#7ff0e0', pink: '#ff6a78' },
  e: { zen: '#3b2a9e', mid: '#8c30ac', low: '#ec4a90', hor: '#ff9c7a', cloudL: '#fff2c8', cloudS: '#d4609c', sh: '#643e9c', key: '#eea6c2', lamp: '#ffc070', sea: '#54247e', seaF: '#ec7872', body1: '#2e145a', body2: '#84348c', land: '#381a60', fog: '#ea867e', warm: '#fff09a', cool: '#90fff0', pink: '#ff7a8c' },
  /* 慢慢開 Fever：天燈、極光 */
  g: { zen: '#02102c', mid: '#083a5c', low: '#23807e', hor: '#ffc886', cloudL: '#ffe6bc', cloudS: '#23687c', sh: '#24506c', key: '#8cc8c4', lamp: '#ffb45e', sea: '#04283e', seaF: '#23787e', body1: '#042438', body2: '#0f4a5c', land: '#06303e', fog: '#3a8488', warm: '#ffd684', cool: '#9affd0', pink: '#ff9a6a' },
  h: { zen: '#050c40', mid: '#12368a', low: '#1f98a0', hor: '#b8ffd2', cloudL: '#e8fff0', cloudS: '#2a78b0', sh: '#2a4a94', key: '#a0e0e8', lamp: '#ffd08a', sea: '#06225a', seaF: '#1f8ea0', body1: '#081c50', body2: '#16508c', land: '#0a2458', fog: '#3a94a8', warm: '#ffe6a0', cool: '#8affd2', pink: '#c79aff' },
  /* 鏡球下：紫紅的不夜街，Fever 金粉、Fever 2 舞池 */
  d0: { zen: '#160534', mid: '#451078', low: '#a62890', hor: '#ffac78', cloudL: '#ffd6ea', cloudS: '#6a2a9c', sh: '#432086', key: '#b98aee', lamp: '#ffc27a', sea: '#1a094a', seaF: '#8a2ca6', body1: '#16063c', body2: '#421886', land: '#1c0a48', fog: '#86349a', warm: '#ffd36a', cool: '#8ae8ff', pink: '#ff4fb0' },
  d1: { zen: '#240448', mid: '#6c1290', low: '#de3a98', hor: '#ffcb6a', cloudL: '#ffe8c8', cloudS: '#9430a4', sh: '#54228e', key: '#d696f0', lamp: '#ffcf80', sea: '#280a58', seaF: '#b83aa0', body1: '#20084c', body2: '#5a1e92', land: '#260c54', fog: '#b0429c', warm: '#ffd95e', cool: '#8af0ff', pink: '#ff58b4' },
  d2: { zen: '#0a0846', mid: '#2c1a9c', low: '#8a2cc4', hor: '#ff9ed0', cloudL: '#fff4d8', cloudS: '#7a3cd0', sh: '#3e2ca8', key: '#c0a8ff', lamp: '#ffd8f0', sea: '#160e66', seaF: '#8a3ce0', body1: '#120c58', body2: '#4228b4', land: '#160e60', fog: '#8a44d8', warm: '#ffe47c', cool: '#80fbff', pink: '#ff6cd2' },
  /* 一路綠燈：天亮前的機場快速道路，Fever 2 飛到雲上 */
  e0: { zen: '#02172c', mid: '#05466a', low: '#189690', hor: '#d9ffb4', cloudL: '#e6fff0', cloudS: '#1f768a', sh: '#1b526e', key: '#7cd8d0', lamp: '#e6ffb0', sea: '#042a3e', seaF: '#1b7e86', body1: '#032335', body2: '#0c4a5e', land: '#052e3e', fog: '#38988f', warm: '#f6ff9c', cool: '#86ecff', pink: '#38f08e' },
  e1: { zen: '#001d3a', mid: '#006f7c', low: '#22cc8c', hor: '#f6ff9a', cloudL: '#f2ffe0', cloudS: '#1c9490', sh: '#13607a', key: '#8cf0d0', lamp: '#eaffa8', sea: '#023648', seaF: '#1ca888', body1: '#032a40', body2: '#0a6470', land: '#04383e', fog: '#34b48e', warm: '#faff8c', cool: '#8af4ff', pink: '#3cff96' },
  e2: { zen: '#123c9c', mid: '#2c84dc', low: '#86dcec', hor: '#ffe4ac', cloudL: '#fff8ec', cloudS: '#6ea4e0', sh: '#3a78b8', key: '#d0f4ff', lamp: '#fff4c0', sea: '#3a8ad0', seaF: '#bfe8f4', body1: '#1c5a9a', body2: '#4a9cd0', land: '#2a6aa8', fog: '#a4dcec', warm: '#fff39a', cool: '#c8fbff', pink: '#4affa0' },
  /* 紅線區：封掉的工業環線，Fever 日蝕、Fever 2 紅龍 */
  f0: { zen: '#07030d', mid: '#240712', low: '#74121c', hor: '#ff6230', cloudL: '#ff9c70', cloudS: '#3c1222', sh: '#36203a', key: '#a8747e', lamp: '#ff8450', sea: '#0c0610', seaF: '#5a121c', body1: '#090410', body2: '#2c1222', land: '#100610', fog: '#6c1e24', warm: '#ffcf8e', cool: '#ffece4', pink: '#ff303e' },
  f1: { zen: '#04010a', mid: '#2a0312', low: '#7c0c1a', hor: '#ff7030', cloudL: '#ffb070', cloudS: '#540c1c', sh: '#40162c', key: '#c8747a', lamp: '#ff7644', sea: '#100308', seaF: '#8a1018', body1: '#0a020a', body2: '#3c0c1c', land: '#14040c', fog: '#8c161e', warm: '#ffc766', cool: '#fff2e8', pink: '#ff2c38' },
  f2: { zen: '#0c0008', mid: '#470414', low: '#a81418', hor: '#ff9440', cloudL: '#ffc48a', cloudS: '#641018', sh: '#5a1a2c', key: '#f0a08c', lamp: '#ffb050', sea: '#1a0409', seaF: '#a02018', body1: '#1a040c', body2: '#6a141c', land: '#280810', fog: '#d04424', warm: '#ffd650', cool: '#fff8e4', pink: '#ff4630' },
  /* 雨刷三段：雨港老街，紫陽花的藍紫；Fever 2 雨停在天上、出彩虹 */
  g0: { zen: '#0a1230', mid: '#1b2c5e', low: '#4c5c9c', hor: '#c593bc', cloudL: '#a9b6dc', cloudS: '#2e3c74', sh: '#2c3a70', key: '#8fa4dc', lamp: '#ffbe78', sea: '#0c1a42', seaF: '#36508e', body1: '#0a1434', body2: '#22366c', land: '#101c42', fog: '#53659e', warm: '#ffcf86', cool: '#82dcff', pink: '#c07cff' },
  g1: { zen: '#080c3a', mid: '#1a2490', low: '#3f52d8', hor: '#e08ae0', cloudL: '#b8c4ff', cloudS: '#2a368e', sh: '#2a349a', key: '#9aa8ff', lamp: '#ffc890', sea: '#0c1452', seaF: '#3a50c8', body1: '#0a1044', body2: '#2434a0', land: '#101850', fog: '#4c5cd0', warm: '#ffd87c', cool: '#74ecff', pink: '#d678ff' },
  g2: { zen: '#0c0840', mid: '#2c228c', low: '#6454cc', hor: '#ffb4dc', cloudL: '#ffe4f6', cloudS: '#5648b4', sh: '#3a349c', key: '#b8b0ff', lamp: '#ffd6b0', sea: '#140e58', seaF: '#5a50cc', body1: '#100a4c', body2: '#3a30a4', land: '#161056', fog: '#7466d0', warm: '#ffe28c', cool: '#86f6ff', pink: '#ff86d8' },
  /* 訊號滿格：電台大道，電光青配螢光黃 */
  h0: { zen: '#020a1c', mid: '#062a4e', low: '#0d6a94', hor: '#ffdf6a', cloudL: '#d8f2f4', cloudS: '#1c5478', sh: '#17466c', key: '#74c4dc', lamp: '#ffe08a', sea: '#04203a', seaF: '#136a8c', body1: '#031a30', body2: '#0d3f60', land: '#062238', fog: '#2a7c9c', warm: '#fff0a0', cool: '#34ecff', pink: '#ffd92e' },
  h1: { zen: '#04083a', mid: '#0838a0', low: '#0c94dc', hor: '#ffee5a', cloudL: '#eafcff', cloudS: '#1c62b8', sh: '#164ca0', key: '#86d8ff', lamp: '#fff09a', sea: '#042a66', seaF: '#1488cc', body1: '#04184c', body2: '#0c4aa0', land: '#062056', fog: '#2a92d0', warm: '#fff48c', cool: '#40f4ff', pink: '#ffe02e' },
  h2: { zen: '#12023e', mid: '#3a10a8', low: '#1088e4', hor: '#fff05e', cloudL: '#fff8dc', cloudS: '#4a3cd0', sh: '#30289c', key: '#a8c8ff', lamp: '#fff0b0', sea: '#160a5c', seaF: '#2a70e0', body1: '#0e0648', body2: '#2c30b0', land: '#120a52', fog: '#4a7ce0', warm: '#fff67c', cool: '#4cfaff', pink: '#ff54c8' },
  m: { zen: '#12053c', mid: '#36158c', low: '#7a35c0', hor: '#ff94c2', cloudL: '#ffd6f0', cloudS: '#7448cc', sh: '#5238b0', key: '#b094ff', lamp: '#ffb4de', sea: '#17085a', seaF: '#5636cc', body1: '#180a58', body2: '#472bae', land: '#1a0c5c', fog: '#8a4cd4', warm: '#ffe39a', cool: '#7ffcf0', pink: '#ff6fd0' },
  b: { zen: '#03212c', mid: '#0a5560', low: '#4ea596', hor: '#ffdc94', cloudL: '#f6f4da', cloudS: '#2b8482', sh: '#2a636c', key: '#8fcfbd', lamp: '#ffb56e', sea: '#063c48', seaF: '#2c8a86', body1: '#04333f', body2: '#11626a', land: '#07404a', fog: '#4b9d92', warm: '#ffe19a', cool: '#ffb27a', pink: '#ff7d6b' }
};
const U = { uS: { value: 0 }, uOff: { value: new Array(24).fill(0) }, uMoon: { value: new THREE.Vector2(-54, 23) }, uT: { value: 0 }, uTw: { value: 0 }, uHead: { value: 0 }, uTun: { value: 0 }, uStar: { value: 0 }, uWheel: { value: 1 }, uCarX: { value: -2 }, uBrake: { value: 0 }, uCam: { value: V3(0, 2, 6) }, uCity: { value: null }, uCloud: { value: null }, uAtlas: { value: null }, uBeat: { value: 0 }, uBlink: { value: 0 }, /* 音樂 */ uBt: { value: 0 }, uPl: { value: new THREE.Vector4(0, 0, 0, 0) }, uEq: { value: new Array(8).fill(.4) }, uGlow: { value: 1 }, uLeadK: { value: -1 }, uLeadA: { value: 0 }, uWv: { value: V3(9, 9, 9) }, uBlk: { value: new THREE.Vector2(0, 0) }, uHi: { value: 0 }, uCarZ: { value: 0 }, uPathX: { value: -4.95 }, /* 喚醒、Fever、夢境、轉速、連拍的光浪 */ uWake: { value: 1e5 }, uFev: { value: 0 }, uMag: { value: 0 }, uRev: { value: 0 }, uLay: { value: 0 }, uLv: { value: 0 }, uTn: { value: new THREE.Vector2(2048, 2336) }, uKey: { value: new THREE.Vector2(-9, 0) }, uMr: { value: 4.5 }, uRain: { value: 0 }, uSig: { value: 0 }, uDrop: { value: 0 }, uSurge: { value: 1e4 } };
for (const k in PAL.a) U['c_' + k] = { value: hex(PAL.a[k]) };
const GLSL = `
precision highp float;
uniform float uS,uT,uTw,uHead,uTun,uStar,uCarX,uBrake,uBeat,uBlink,uBt,uGlow,uLeadK,uLeadA,uHi,uCarZ,uPathX,uWake,uFev,uMag,uRev,uSurge,uLay,uLv; uniform vec4 uPl; uniform vec3 uCam,uWv; uniform vec2 uBlk; uniform float uEq[8];
uniform vec3 ${Object.keys(PAL.a).map(k => 'c_' + k).join(',')};
uniform vec2 uTn,uKey;uniform float uMr,uRain,uSig,uDrop;
#define T0 uTn.x
#define T1 uTn.y
#define LV(n) (step(n-.5,uLv)*step(uLv,n+.5))
const float P=${LAMP}.;
float hash(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
/* 鏡球灑下來的光點 */ float spots(vec2 p){vec2 i=floor(p),f=fract(p)-.5-(vec2(hash(i+1.7),hash(i+8.3))-.5)*.36;return (1.-smoothstep(.15,.24,length(f*vec2(1.,1.25))))*step(.42,hash(i+4.1));}
vec3 spotc(vec2 p){float h=hash(floor(p)+9.);return h<.34?c_pink:h<.67?c_warm:c_cool;}
BEND
float inTun(float s){return smoothstep(T0-3.,T0+5.,s)*(1.-smoothstep(T1-5.,T1+3.,s));}
/* 拍子像波一樣往前傳，傳到哪盞燈，哪盞燈就亮一下 */
float surge(float s){float r=s-uS-uSurge;return exp(-r*r/(180.+uSurge*uSurge*.02))*step(uSurge,900.);}
/* 音樂響之前：所有燈都定住，不跟拍、不閃 */
float live(){return step(0.,uWake);}
float wave(float s){if(uWake<0.)return .86;float f=fract(uBt+.07-(s-uS)/160.),w=smoothstep(0.,.13,f)*exp(-3.3*f);return mix(.64+.80*w,1.02+.62*w,uFev)+1.3*surge(s);}
/* 接到人之前整條街是暗的；音樂一響，亮光從車子往外衝出去 */
float alive(float d){if(uWake<0.)return 0.;return smoothstep(uWake,uWake*.72-24.,d);}
vec3 grade(vec3 c,float d,float keep){if(uWake>9e4)return c;float a=max(alive(d),clamp(keep,0.,1.)),l=dot(c,vec3(.30,.48,.22));vec3 q=mix(vec3(l)*vec3(.60,.74,1.02),c,.30)*.50+vec3(.012,.018,.040);float r=(d-uWake*.86)/(6.+uWake*.10);return mix(q,c,a)+vec3(1.,.80,.56)*exp(-r*r)*.42*step(0.,uWake)*(1.-clamp(keep,0.,1.)*.6);}
/* 路燈：左右交錯，每拍一盞 */
vec3 lampAt(vec3 p,vec3 n,float s){
  float t=inTun(s)*step(abs(p.x),10.6)*step(p.y,8.6),a=mod(s+P*.5,P)-P*.5,b=mod(s,P)-P*.5,I=0.;
  vec3 l=vec3(-6.4-p.x,7.4-p.y,-a);l.z=a;float r=dot(l,l);I+=max(dot(n,l)/sqrt(r),0.)*46./(r+6.);
  l=vec3(6.4-p.x,7.4-p.y,b);r=dot(l,l);I+=max(dot(n,l)/sqrt(r),0.)*46./(r+6.);
  float c=mod(s+8.,16.)-8.;vec3 o=vec3(0.);
  l=vec3(-4.2-p.x,6.-p.y,c);r=dot(l,l);float J=max(dot(n,l)/sqrt(r),0.)*34./(r+5.);
  l=vec3(4.2-p.x,6.-p.y,c);r=dot(l,l);J+=max(dot(n,l)/sqrt(r),0.)*34./(r+5.);
  return mix(c_lamp*(I*wave(s)*mix(.10,1.,alive(length(p-uCam)))),mix(vec3(1.,.62,.22),vec3(1.,.80,.55),uRev)*(J*(1.35+1.2*uRev)*(.8+.4*exp(-4.*fract(uBt)))+.10),t);}
vec3 skyCol(float e){ // e：仰角 0..1
  vec3 c=mix(c_hor,c_low,smoothstep(-.02,.20,e));c=mix(c,c_mid,smoothstep(.10,.42,e));return mix(c,c_zen,smoothstep(.34,.95,e));}
vec3 fogIt(vec3 c,float d,float s){float f=1.-exp(-max(d-60.,0.)*.0021);return mix(c,mix(c_fog,c_low,.4),f*.80*(1.-uTun)*(1.-inTun(s)));}
`;
/* 彎路：前方每 40 公尺取一點的路線偏移，用平滑曲線接起來 */
const BEND = `uniform float uOff[24];float off(float i){int k=int(clamp(i,0.,23.));for(int j=0;j<24;j++)if(j==k)return uOff[j];return 0.;}
vec3 bend(vec3 p){float d=clamp(-p.z,-80.,870.)/40.+2.,i=floor(d),t=d-i;float a=off(i-1.),b=off(i),c=off(i+1.),e=off(min(i+2.,23.));if(-p.z>80000.)return p;p.x+=b+.5*t*(c-a+t*(2.*a-5.*b+4.*c-e+t*(3.*(b-c)+e-a)));return p;}
`;
const mat = (vs, fs, o = {}) => new THREE.ShaderMaterial(Object.assign({ uniforms: Object.assign({}, U, o.uniforms || {}), vertexShader: GLSL.replace('BEND', BEND) + vs, fragmentShader: GLSL.replace('BEND', '') + fs, extensions: { derivatives: true } }, (delete o.uniforms, o)));
/* 造型桶：把很多小東西併成一個 */
class Bag {
  constructor() { this.p = []; this.n = []; this.c = []; this.u = []; this.g = []; this.m = [0, 0, 0]; this.off = [0, 0, 0]; this.rot = 0; this.sc = 1; this.mir = 1; }
  at(s, x, kind = 0, y = 0, rot = 0, sc = 1, mir = 1) { this.m = [s, kind, 0]; this.off = [x, y, 0]; this.rot = rot; this.sc = sc; this.mir = mir; return this; }
  v(p, n, c, e, uv, k = 0) { const C = Math.cos(this.rot), S = Math.sin(this.rot), q = this.sc, X = p[0] * this.mir * q, Z = p[2] * q, nx = n[0] * this.mir; this.p.push(X * C + Z * S + this.off[0], p[1] * q + this.off[1], -X * S + Z * C + this.off[2]); this.n.push(nx * C + n[2] * S, n[1], -nx * S + n[2] * C); this.c.push(c.r, c.g, c.b); this.u.push(uv ? uv[0] : -1, uv ? uv[1] : -1); this.g.push(this.m[0], this.m[1], e, k); }
  tri(a, b, c, col, e = 0, n, k) { n = n || nrm(a, b, c); for (const q of this.mir < 0 ? [a, c, b] : [a, b, c]) this.v(q, n, col, e, null, k); }
  quad(a, b, c, d, col, e = 0, uv, k, n) { n = n || nrm(a, b, c); const q = uv ? [[uv[0], uv[1]], [uv[2], uv[1]], [uv[2], uv[3]], [uv[0], uv[3]]] : []; const o = [[a, q[0]], [b, q[1]], [c, q[2]], [a, q[0]], [c, q[2]], [d, q[3]]]; if (this.mir < 0) o.reverse(); for (const [p, w] of o) this.v(p, n, col, e, w, k); }
  box(x, y, z, w, h, d, col, e = 0, o = {}) { const a = x - w / 2, b = x + w / 2, c = y, t = y + h, f = z - d / 2, r = z + d / 2, k = o.k; const q = (n, ...p) => { if (o.skip && o.skip.includes(n)) return; this.quad(...p, (o[n] || col), o['e' + n] !== undefined ? o['e' + n] : e, o['u' + n], k); }; q('back', [a, c, r], [b, c, r], [b, t, r], [a, t, r]); q('front', [b, c, f], [a, c, f], [a, t, f], [b, t, f]); q('left', [a, c, f], [a, c, r], [a, t, r], [a, t, f]); q('right', [b, c, r], [b, c, f], [b, t, f], [b, t, r]); q('top', [a, t, r], [b, t, r], [b, t, f], [a, t, f]); if (o.bottom) q('bottom', [a, c, f], [b, c, f], [b, c, r], [a, c, r]); }
  limb(a, b, r0, r1, col, e = 0, seg = 8, k = 0) { const A = V3(...a), B = V3(...b), d = B.clone().sub(A).normalize(), u = Math.abs(d.y) < .9 ? V3(0, 1, 0).cross(d).normalize() : V3(1, 0, 0).cross(d).normalize(), w = d.clone().cross(u), R = i => { const t = i / seg * 6.28318; return u.clone().multiplyScalar(Math.cos(t)).add(w.clone().multiplyScalar(Math.sin(t))); }; for (let i = 0; i < seg; i++) { const n0 = R(i), n1 = R(i + 1), p = [A.clone().addScaledVector(n0, r0), A.clone().addScaledVector(n1, r0), B.clone().addScaledVector(n1, r1), B.clone().addScaledVector(n0, r1)].map(v => v.toArray()), N = [n0, n1, n1, n0].map(v => v.toArray()); for (const j of this.mir < 0 ? [0, 2, 1, 0, 3, 2] : [0, 1, 2, 0, 2, 3]) this.v(p[j], N[j], col, e, null, k); } }
  ell(x, y, z, a, b, c, col, e = 0, k = 0, su = 14, sv = 9, cut) { const P = (i, j) => { const t = i / su * 6.28318, f = (j / sv - .5) * Math.PI; return [Math.cos(f) * Math.sin(t), Math.sin(f), Math.cos(f) * Math.cos(t)]; }; for (let i = 0; i < su; i++) for (let j = 0; j < sv; j++) { const q = [P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1)]; for (const m of this.mir < 0 ? [0, 2, 1, 0, 3, 2] : [0, 1, 2, 0, 2, 3]) { const d = q[m], n = nz([d[0] / a, d[1] / b, d[2] / c]); this.v([x + d[0] * a, y + d[1] * b, z + d[2] * c], n, col, e, null, k); } } }
  geo() { const g = new THREE.BufferGeometry(), F = (a, n) => new THREE.BufferAttribute(new Float32Array(a), n); g.setAttribute('position', F(this.p, 3)); g.setAttribute('normal', F(this.n, 3)); g.setAttribute('col', F(this.c, 3)); g.setAttribute('tuv', F(this.u, 2)); g.setAttribute('ex', F(this.g, 4)); return g; }
}
function nrm(a, b, c) { const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]]; return nz([u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]); }
function nz(v) { const l = Math.hypot(...v) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
function rnd(seed) { let a = seed >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const mkCanvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const tex = (c, o = {}) => { const t = new THREE.CanvasTexture(c); t.colorSpace = ''; t.minFilter = o.mip ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter; t.generateMipmaps = !!o.mip; t.anisotropy = 8; return t; };
