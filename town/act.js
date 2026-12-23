(function(root){'use strict';
const {sin,cos,exp,abs,min,max,PI}=Math,TAU=PI*2,cl=(v,a=0,b=1)=>max(a,min(b,v)),sm=x=>{x=cl(x);return x*x*(3-2*x)};
const rise=(u,a,b,c,d)=>u<=a||u>=d?0:sm((u-a)/(b-a))*(1-sm((u-c)/(d-c))),arc=(x,d)=>x<=0||x>=d?0:4*(x/d)*(1-x/d),hop=(x,d)=>arc(x,d)+arc(x-d,d*.55)*.3,ring=(u,f=17,k=4.6)=>u<0||u>1.8?0:exp(-k*u)*sin(f*u);
const CUT={1:[18.5,21,34,36.5,51],0:[0,28.6,39.4,46.6,58.6]};
const L=root.Life,P=(g,f,c,w,s)=>{g.beginPath();f(g);if(c){g.fillStyle=c;g.fill()}if(w){g.lineWidth=w;g.strokeStyle=s;g.lineJoin=g.lineCap='round';g.stroke()}},E=(x,y,a,b)=>g=>g.ellipse(x,y,a,b,0,0,TAU);
const HEAD=[['#ffdcc4','#8a4b32','#ffb03b'],['#ffe3cf','#3b2b3a','#ff8fa8'],['#e8b088','#5a3040','#6ec3f5'],['#ffdcc4','#e0a04a','#7ed0b0']],INK='#5a3345';
const head=(g,n)=>{if(n>3){const c='#ffa545';for(const s of[-1,1])P(g,g=>{g.moveTo(s*2,-13.5);g.lineTo(s*7.6,-17.5);g.lineTo(s*8.4,-9);g.closePath()},c,1.2,INK);P(g,E(0,-7,8.8,7.3),c,1.2,INK);P(g,E(0,-4,4.2,2.9),'#fff1dc');g.fillStyle='#46283c';for(const s of[-1,1]){g.beginPath();g.ellipse(s*3.7,-7.3,1.4,1.9,0,0,TAU);g.fill()}P(g,E(0,-5,.9,.6),'#ff7f92');g.fillStyle='rgba(255,110,120,.5)';for(const s of[-1,1]){g.beginPath();g.arc(s*6,-4.6,1.2,0,TAU);g.fill()}return}
 const [sk,h,c]=HEAD[n];P(g,g=>g.roundRect(-5,-4,10,6,3),c,1,INK);P(g,E(0,-9.4,6.6,6.4),h,1.1,INK);P(g,E(0,-7.8,5.2,4.8),sk,.8,INK);P(g,g=>{g.moveTo(-5.6,-8.4);g.quadraticCurveTo(-5,-15,0,-14.6);g.quadraticCurveTo(5,-15,5.6,-8.4);g.quadraticCurveTo(2,-9.8,1,-12);g.quadraticCurveTo(-1,-9.6,-5.6,-8.4)},h);g.fillStyle='#46283c';for(const s of[-1,1]){g.beginPath();g.ellipse(s*2.2,-7,.9,1.2,0,0,TAU);g.fill()}g.fillStyle='rgba(255,110,120,.55)';for(const s of[-1,1]){g.beginPath();g.arc(s*3.6,-5.4,1,0,TAU);g.fill()}P(g,g=>g.arc(0,-5.8,1.2,.2,2.9),0,.9,'#a8434e')};
const grid=(xs,ys,w,h)=>ys.flatMap(y=>xs.map(x=>[x,y,w,h])),WIN={'12':()=>grid([-50,-31,-12],[-102,-81,-60,-39],13,13),'02':()=>grid([0,1,2,3,4,5].map(i=>-48+i*16.6),[-77],12,15),'03':()=>grid([0,1,2,5,6,7].map(c=>-77+c*19.8),[-124,-100,-76],14.6,16),'13':u=>grid([0,1,2,3,4].map(c=>-55+c*16.2),[1,3,4,5].map(r=>-(46+(7+u*2)*17+12)+10+r*17),11.4,11.6),school2:()=>grid([-48,-35,26,39],[-78,-56],11,14)};
root.Acts=({now,add,view,big})=>{let M=new Map(),lead=null,hush=0,T=0;const spr=(q,to,K,D,dt)=>{q.v+=((to-q.x)*K-q.v*D)*dt;q.x+=q.v*dt};
 const get=(i,z=1)=>{let o=M.get(i);if(!o||o.z!==z){o={i,z,q:{x:0,v:0},l:{x:0,v:0},a:{x:0,v:0},c:{x:0,v:0},u:99,s:0,t:0,k:0,d:1,sh:9,n:(o?o.n:i*7)+1};M.set(i,o)}return o};
 const K=[0,250,190,140],D=[0,9,8,7];
 const kick=(o,q,l)=>{o.q.v+=q;o.l.v+=l;o.t=0};
 return{get lead(){return lead},get hush(){return hush},get n(){return M.size},get:i=>M.get(i),
  clear(){M=new Map();lead=null},drop(i){M.delete(i);if(lead&&lead.i===i)lead=null},
  star(i,z,o2){const o=get(i,z);if(lead&&lead!==o){lead.s*=.5;lead.end=min(lead.end,T+.25)}Object.assign(o,{u:-(o2.wait||0),s:1,sh:-(o2.wait||0),n:o.n+1,d:o2.d||1,t:0,end:T+(o2.wait||0)+(z===3?2.1:z===2?1.7:1.25)});if(o2.q!=null)o.q.x=o2.q;kick(o,o2.v||0,(o2.l||0)*(o2.d||1));lead=o;return o},
  nudge(i,z,str,d,wait=0){const o=get(i,z);if(o===lead)return;o.wq=[wait,str,d];o.t=0},
  idle(i,z){const o=get(i,z);if(lead||o.u<3)return;o.u=0;o.s=.34;o.n++;kick(o,.5,z===3?.12:.2)},
  step(dt,busy){T+=dt;if(lead&&T>lead.end)lead=null;const to=busy?.9:lead?1:0;hush+=(to-hush)*(1-exp(-dt*(to>hush?9:1.5)));for(const [i,o] of M){if(o.wq){o.wq[0]-=dt;if(o.wq[0]<=0){const [,s,d]=o.wq;o.wq=0;kick(o,-(o.z>1?1.1:2.2)*s,(o.z>1?.22:.75)*s*d)}}o.u+=dt;o.sh+=dt;o.t+=dt;
   for(let r=dt;r>1e-6;r-=1/120){const h=min(r,1/120),k=K[o.z],c=D[o.z];spr(o.q,0,k,c,h);spr(o.l,0,k*.75,c*.85,h);spr(o.a,o.q.x,k*.62,c*.62,h);spr(o.c,o.l.x,k*.4,c*.6,h)}
   for(const n of'qalc')o[n].x=cl(o[n].x,-.55,.55);if(!o.wq&&o.t>2&&o.u>3.2&&o!==lead)M.delete(i)}},
  busy:()=>M.size};
};
root.Soft={CUT,WIN,head,rise,arc,hop,ring,sm,cl};
})(typeof window==='undefined'?module.exports:window);
