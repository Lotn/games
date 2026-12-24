// 換景：後牆、地板、機台漆色、光線、空中飄的東西。
import * as T from '../lib/three.min.js';
import { lacquer, tex } from './textures.js';
export const THEME = {
  night: { mural: 'mural', floor: 0x16343a, lac: ['#c22a1a', '#f0b64a'], red: 0xc02616, roof: 0x12363d, room: 0xff5418, roomC: 0xd8542c, hemi: [0x9fd0d8, 0x5a2a14], key: 0xffe2bd, bg: [.006, .02, .026], glow: 1, air: 0, hue: 0, beams: true },
  snow: { mural: 'mural-snow', floor: 0x7f94d2, lac: ['#24407e', '#dfe9ff'], red: 0x2b4a92, roof: 0xe9f0fb, room: 0xffa040, roomC: 0xe89a4a, hemi: [0xb9c8ff, 0x3a3a66], key: 0xffeede, bg: [.02, .025, .07], glow: 1.5, air: 1, hue: .56 },
  deep: { mural: 'mural-deep', floor: 0x8c7256, lac: ['#0e8d95', '#ffd9a0'], red: 0xf0605a, roof: 0x0b5570, room: 0xff6fa8, roomC: 0xff8fb8, hemi: [0x8ffcf0, 0x1a4a6a], key: 0xe6fff4, bg: [.01, .07, .12], glow: 1.5, air: 2, hue: .47 },
  star: { mural: 'mural-star', floor: 0x3a2c66, lac: ['#3a1a72', '#ff9ad8'], red: 0x7a2bb0, roof: 0x1c1348, room: 0x7a8bff, roomC: 0x9aa4ff, hemi: [0xc8a8ff, 0x2a1450], key: 0xffe6f6, bg: [.012, .006, .035], glow: 1.7, air: 3, hue: .82 },
};
export class Themes {
  constructor({ scene, M, key, hemi, load }) {
    Object.assign(this, { scene, M, key, hemi, load, maps: {}, laq: {}, cur: THEME.night }); const g = new T.InstancedBufferGeometry(); g.setAttribute('corner', new T.BufferAttribute(new Float32Array([-1, -1, 1, -1, 1, 1, -1, 1]), 2)); g.setAttribute('position', new T.BufferAttribute(new Float32Array(12), 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
    const n = 170, a = new Float32Array(n * 4); for (let i = 0; i < a.length; i++) a[i] = Math.random(); g.setAttribute('aS', new T.InstancedBufferAttribute(a, 4)); g.instanceCount = n; this.u = { uT: { value: 0 }, uK: { value: 1 } };
    this.air = new T.Mesh(g, new T.RawShaderMaterial({ glslVersion: '300 es', transparent: true, depthWrite: false, uniforms: this.u, vertexShader: `in vec2 corner;in vec4 aS;uniform mat4 projectionMatrix,viewMatrix;uniform float uT;uniform highp int uK;out vec2 c;out float a;
void main(){c=corner;float s=uK==1?-7.-aS.w*7.:uK==2?9.+aS.w*12.:0.;float y=mod(aS.y*120.+uT*s,120.);vec3 p=vec3((aS.x-.5)*190.+sin(uT*(.4+aS.w)+aS.z*30.)*(uK==3?0.:4.),y,mix(-22.,70.,aS.z*aS.z));float r=uK==1?.35+aS.w*.55:uK==2?.4+aS.w*aS.w*1.5:.25+aS.w*.5;a=uK==3?.25+.75*pow(.5+.5*sin(uT*(1.+aS.w*3.)+aS.x*40.),4.):min(1.,min(y,120.-y)*.1);if(uK==3){r*=1.6;p.z=-23.+aS.z*10.;}
vec4 m=viewMatrix*vec4(p,1.);m.xy+=corner*r;gl_Position=projectionMatrix*m;}`, fragmentShader: `precision mediump float;in vec2 c;in float a;uniform highp int uK;out vec4 o;void main(){float d=length(c);if(d>1.)discard;if(uK==1)o=vec4(1.,1.,1.,(1.-smoothstep(.2,1.,d))*.85*a);else if(uK==2)o=vec4(.75,1.,.96,(smoothstep(.62,.92,d)*(1.-smoothstep(.93,1.,d))*.6+(1.-smoothstep(0.,.25,length(c-vec2(-.4,.4))))*.7+.05)*a);else{float s=max(0.,1.-abs(c.x)*9.)*(1.-abs(c.y))+max(0.,1.-abs(c.y)*9.)*(1.-abs(c.x));o=vec4(1.,.95,.8,(s+(1.-smoothstep(0.,.22,d)))*a);}}` })); this.air.frustumCulled = false; this.air.renderOrder = 6; this.air.visible = false; scene.add(this.air);
  }
  async set(id) {
    const h = THEME[id] || THEME.night, { M } = this; this.id = id; if (!this.maps[h.mural]) { const t = await this.load(h.mural); if (t) this.maps[h.mural] = t; } if (this.id !== id) return; const map = this.maps[h.mural]; this.cur = h; if (map && map.wrapS !== 1002) { map.wrapS = 1002; map.repeat.set(5, 1); map.offset.x = -2; map.needsUpdate = true; }   // 1002 = 左右鏡像重複，寬螢幕看不到牆的盡頭
    if (map) { M.wall.material.map = M.wall.material.emissiveMap = map; M.wall.material.needsUpdate = true; } M.floor.color.set(h.floor); M.red.color.set(h.red); M.roofM.color.set(h.roof); M.room.forEach(m => { m.emissive.set(h.room); m.color.set(h.roomC); }); M.beams.forEach(b => b.visible = !!h.beams);
    const L = this.laq[id] ||= tex(lacquer(...h.lac), [1 / 30, 1 / 30]); M.lac.map = L; M.lac.needsUpdate = true; this.hemi.color.set(h.hemi[0]); this.hemi.groundColor.set(h.hemi[1]); this.key.color.set(h.key); this.scene.background.setRGB(...h.bg); this.air.visible = h.air > 0; this.u.uK.value = h.air;
  }
}
