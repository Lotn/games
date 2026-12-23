(function(root){'use strict';
const TAU=Math.PI*2,sin=Math.sin,cos=Math.cos;
const hex=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),rgb=a=>'#'+a.map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join('');
const mixc=(a,b,t)=>{const x=hex(a),y=hex(b);return rgb(x.map((v,i)=>v+(y[i]-v)*t))},dark=(c,t=.42)=>mixc(c,'#4a1f3d',t),lite=(c,t=.4)=>mixc(c,'#ffffff',t);
const ST={
 a:{head:.36,hw:.95,torso:.3,shoulder:.145,limb:.062,line:1.7,eye:'big'},
 b:{head:.225,hw:.86,torso:.31,shoulder:.112,limb:.046,line:1.15,eye:'dot'},
 c:{head:.27,hw:.92,torso:.33,shoulder:.13,limb:.062,line:0,eye:'mini'}};
let TONE=c=>c;const INKC='#5a3345';
function P(g,S,fill,f,st){g.beginPath();f(g);if(fill){g.fillStyle=TONE(fill);g.fill()}if(S.line&&st!==0){g.strokeStyle=TONE(st||dark(fill||INKC,.55));g.lineWidth=S.line;g.lineJoin=g.lineCap='round';g.stroke()}}
function limb(g,S,pts,w,col){for(const k of S.line?[1,0]:[0]){g.beginPath();g.moveTo(...pts[0]);if(pts.length===3)g.quadraticCurveTo(...pts[1],...pts[2]);else g.lineTo(...pts[1]);g.lineCap='round';g.lineJoin='round';g.strokeStyle=TONE(k?dark(col,.55):col);g.lineWidth=w+(k?S.line*2:0);g.stroke()}}
const ell=(x,y,a,b,r=0)=>g=>g.ellipse(x,y,a,b,r,0,TAU);
const poly=(...p)=>g=>{g.moveTo(p[0][0],p[0][1]);for(let i=1;i<p.length;i++){const q=p[i];q.length===2?g.lineTo(q[0],q[1]):q.length===4?g.quadraticCurveTo(...q):g.bezierCurveTo(...q)}g.closePath()};
const CAST=[
 {id:'florist',skin:'#ffd9bd',hair:'#8a4b32',hs:'bun',o:'#ffffff',top:'blouse',low:'skirt',p:'#4fb58a',apron:'#8fdcb6',shoe:'#c4573f',item:'bouquet',face:'smile',sc:1},
 {id:'girl',skin:'#ffdfc6',hair:'#3f2c4a',hs:'bob',o:'#ffcf4a',top:'coat',low:'coat',p:'#ffcf4a',sock:'#ffffff',shoe:'#e2574c',item:'icecream',face:'happy',sc:.72,kid:1},
 {id:'office',skin:'#f3bd94',hair:'#2f2433',hs:'long',o:'#ff8fa8',top:'knit',low:'long',p:'#fff1dc',shoe:'#8b5a4a',item:'tote',face:'smile',beret:'#d64a5e',sc:1.02},
 {id:'grandma',skin:'#ffd3b4',hair:'#e9e4ee',hs:'gran',o:'#b58ae6',top:'shawl',low:'long',p:'#6a62b8',shoe:'#5d3f63',item:'basket',face:'closed',glasses:1,sc:.86},
 {id:'baker',skin:'#e0a075',hair:'#4a2f2a',hs:'short',o:'#fffaf0',top:'shirt',low:'pants',p:'#5b8fd6',apron:'#ff9f5a',shoe:'#5a3d38',item:'cake',face:'smile',chef:1,sc:1.1,broad:1.18},
 {id:'student',skin:'#ffd9bd',hair:'#5c3a2c',hs:'pony',o:'#ffffff',top:'sailor',low:'pleat',p:'#3f63b5',sock:'#ffffff',shoe:'#5b3a3a',item:'phone',face:'wow',sc:.95},
 {id:'boy',skin:'#c98557',hair:'#2d2228',hs:'short',o:'#48b7e8',top:'tee',low:'shorts',p:'#ffb03b',shoe:'#ef5b4c',item:'balloon',cap:'#3fa66b',face:'open',sc:.68,kid:1},
 {id:'artist',skin:'#ffe0c9',hair:'#e8803c',hs:'curly',o:'#3bb3a4',top:'tee',low:'overall',p:'#4a74c9',shoe:'#ffd34f',item:'coffee',face:'smile',sc:1.04}];
function hairBack(g,S,c,X,Y,r,w){const H=c.hair,f=(...a)=>P(g,S,...a);
 if(c.hs==='long')f(H,poly([X-w*1.02,Y-r*.1],[X-w*1.25,Y+r*1.2,X-w*1.02,Y+r*2.05],[X,Y+r*2.3,X+w*1.02,Y+r*2.05],[X+w*1.25,Y+r*1.2,X+w*1.02,Y-r*.1]));
 if(c.hs==='pony'){const s=c._sw||0;f(H,poly([X-w*.7,Y-r*.65],[X-w*2-s*3,Y-r*.6,X-w*1.75-s*6,Y+r*1.3],[X-w*1.2-s*2,Y+r*.6,X-w*.8,Y+r*.1]));f(c.p,ell(X-w*.95,Y-r*.5,r*.2,r*.2))}
 if(c.hs==='curly'){for(const [a,b,q] of [[-1,.25,.55],[1,.25,.55],[-1.05,.85,.5],[1.05,.85,.5],[-.7,1.25,.45],[.7,1.25,.45]])f(H,ell(X+w*a,Y+r*b,r*q,r*q))}
 if(c.hs==='bob')f(H,poly([X-w*1.05,Y-r*.2],[X-w*1.2,Y+r*.6,X-w*1.1,Y+r*.95],[X,Y+r*1.15,X+w*1.1,Y+r*.95],[X+w*1.2,Y+r*.6,X+w*1.05,Y-r*.2]));
 if(c.hs==='bun'){f(H,ell(X-w*.1,Y-r*1.22,r*.44,r*.4));if(S.line)f('#ff7f8f',ell(X-w*.1,Y-r*.93,r*.3,r*.11))}
 if(c.hs==='gran')f(H,ell(X,Y-r*1.12,r*.42,r*.36))}
function hairFront(g,S,c,X,Y,r,w){const H=c.hair,k=.12*w,cap=(lo,...bang)=>P(g,S,H,q=>{q.moveTo(X-w*1.06,Y+r*lo);q.bezierCurveTo(X-w*1.22,Y-r*.9,X-w*.6,Y-r*1.16,X,Y-r*1.13);q.bezierCurveTo(X+w*.6,Y-r*1.16,X+w*1.22,Y-r*.9,X+w*1.06,Y+r*lo);for(const b of bang)b.length===4?q.quadraticCurveTo(X+w*b[0],Y+r*b[1],X+w*b[2],Y+r*b[3]):q.lineTo(X+w*b[0],Y+r*b[1]);q.closePath()});
 if(c.hs==='bob')cap(.35,[.92,-.1,.8,-.18],[.2,-.02,-.8,-.18],[-.92,-.1,-1.06,.35]);
 else if(c.hs==='long')cap(.45,[.98,-.1,.72,-.38],[.4,-.5,.2,-.62],[-.1,-.2,-.82,-.1],[-1,.1,-1.06,.45]);
 else if(c.hs==='pony')cap(.2,[.9,-.2,.72,-.22],[.55,-.05,.38,-.28],[.1,-.02,-.1,-.26],[-.35,-.02,-.6,-.24],[-.9,-.1,-1.06,.2]);
 else if(c.hs==='curly'){cap(.1,[.8,-.3,.6,-.35],[0,-.1,-.6,-.35],[-.85,-.3,-1.06,.1]);for(const a of [-.75,-.3,.2,.65])P(g,S,H,ell(X+w*a,Y-r*(.95-Math.abs(a)*.35),r*.36,r*.34))}
 else if(c.hs==='gran')cap(.1,[.85,-.4,.5,-.5],[0,-.75,-.5,-.5],[-.85,-.4,-1.06,.1]);
 else if(c.hs==='short')cap(0,[.98,-.3,.8,-.4],[.5,-.3,.3,-.48],[-.1,-.2,-.5,-.45],[-.9,-.3,-1.06,0]);
 else cap(.15,[.95,-.25,.75,-.35],[.3,-.55,.1,-.62],[-.3,-.2,-.8,-.25],[-1,-.1,-1.06,.15]);
 if(S.eye==='big'){g.save();g.globalAlpha=.45;g.strokeStyle=lite(H,.55);g.lineWidth=r*.11;g.lineCap='round';g.beginPath();g.arc(X,Y+r*.1,r*.96,-2.35,-1.75);g.stroke();g.restore()}}
function face(g,S,c,X,Y,r,w,d,blink){const m=blink?'closed':c.face,ex=w*.42,ey=Y+r*(S.eye==='big'?.2:.16),sx=X+d*w*.12,ink='#46283c';g.lineCap='round';g.lineJoin='round';
 g.fillStyle='rgba(255,110,120,.42)';for(const s of [-1,1]){g.beginPath();g.ellipse(sx+s*w*.62,Y+r*.46,r*.17,r*.1,0,0,TAU);g.fill()}
 for(const s of [-1,1]){const x=sx+s*ex;g.fillStyle=g.strokeStyle=ink;if(m==='closed'||m==='happy'){g.lineWidth=r*(S.eye==='big'?.1:.12);g.beginPath();m==='happy'?g.arc(x,ey+r*.1,r*.15,Math.PI*1.1,Math.PI*1.9):g.arc(x,ey-r*.04,r*.15,Math.PI*.1,Math.PI*.9);g.stroke()}
  else if(S.eye==='big'){const a=m==='wow'?1.12:1;g.beginPath();g.ellipse(x,ey,r*.16*a,r*.24*a,0,0,TAU);g.fill();g.fillStyle=dark(c.hair,.1);g.beginPath();g.ellipse(x,ey+r*.1,r*.11,r*.1,0,0,TAU);g.fill();g.fillStyle='#fff';g.beginPath();g.ellipse(x-r*.045,ey-r*.09,r*.078,r*.09,0,0,TAU);g.fill();g.beginPath();g.arc(x+r*.06,ey+r*.08,r*.028,0,TAU);g.fill();if(!c.kid||c.id==='girl'){g.strokeStyle=ink;g.lineWidth=r*.06;g.beginPath();g.moveTo(x+s*r*.13,ey-r*.13);g.lineTo(x+s*r*.25,ey-r*.13);g.stroke()}}
  else{g.beginPath();g.ellipse(x,ey,r*.1,r*(m==='wow'?.17:.13),0,0,TAU);g.fill()}
  if(S.eye!=='mini'){g.strokeStyle=dark(c.hair==='#e9e4ee'?'#a79bb5':c.hair,.3);g.lineWidth=r*.055;g.beginPath();const b=m==='wow'?-.1:0;g.arc(x,ey-r*(.1-b),r*.34,-Math.PI*.64,-Math.PI*.36);g.stroke()}}
 const mx=sx+d*w*.04,my=Y+r*.52;g.strokeStyle='#a8434e';g.lineWidth=r*.07;g.beginPath();if(m==='wow'){g.fillStyle='#b8434e';g.ellipse(mx,my+r*.05,r*.08,r*.11,0,0,TAU);g.fill()}else if(m==='open'||m==='happy'){g.fillStyle='#c2434e';g.moveTo(mx-r*.15,my-r*.03);g.quadraticCurveTo(mx,my+r*.28,mx+r*.15,my-r*.03);g.closePath();g.fill()}else{g.arc(mx,my-r*.09,r*.12,Math.PI*.15,Math.PI*.85);g.stroke()}
 if(c.glasses){g.strokeStyle='#7b4b6a';g.lineWidth=r*.055;for(const s of [-1,1]){g.beginPath();g.arc(sx+s*ex,ey,r*.25,0,TAU);g.stroke()}g.beginPath();g.moveTo(sx-ex+r*.25,ey);g.lineTo(sx+ex-r*.25,ey);g.stroke()}}
function item(g,S,c,x,y,t){const f=(...a)=>P(g,S,...a),i=c.item;
 if(i==='bouquet'){f('#fff3dd',poly([x-6,y-5],[x+6,y-5],[x+1.5,y+8],[x-1.5,y+8]));for(const [a,b,q] of [[-5,-8,'#ff7f9d'],[5,-8,'#ffd34f'],[0,-12,'#ff9f5a'],[-1,-6,'#ffffff'],[7,-12,'#b58ae6'],[-7,-13,'#fff']])f(q,ell(x+a,y+b,3.4,3.4));}
 if(i==='icecream'){f('#f0b060',poly([x-3.4,y-3],[x+3.4,y-3],[x,y+7]));f('#ffb3c8',ell(x,y-6,4.8,4.6));f('#fff6e4',ell(x+.5,y-11.5,4,3.8))}
 if(i==='tote'){g.strokeStyle='#c98a4a';g.lineWidth=1.6;g.beginPath();g.arc(x,y+3,4.5,Math.PI,0);g.stroke();f('#fff6e4',g=>{g.roundRect(x-7,y+3,14,14,2.5)});f('#ff8f6b',ell(x,y+10,2.6,2.6),0)}
 if(i==='basket'){g.strokeStyle='#a86a38';g.lineWidth=1.8;g.beginPath();g.arc(x,y+5,7,Math.PI,0);g.stroke();for(const [a,q] of [[-4,'#ff6b57'],[1,'#8ed36a'],[5,'#ffb03b']])f(q,ell(x+a,y+4,3.2,3.4));f('#d99a55',poly([x-9,y+5],[x+9,y+5],[x+7,y+14],[x-7,y+14]))}
 if(i==='cake'){f('#ffffff',ell(x,y+1.5,9.5,2.2));f('#ffe0a8',g=>g.roundRect(x-7,y-7,14,8,2));f('#ff9ebb',g=>g.roundRect(x-7.5,y-10,15,5,2.4));f('#ef4f55',ell(x,y-12,2.2,2.2))}
 if(i==='phone')f('#6ec3f5',g=>g.roundRect(x-2.6,y-6,5.2,9,1.4));
 if(i==='balloon'){const s=sin(t*1.7)*3;g.strokeStyle='#8a6a7a';g.lineWidth=.9;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+3,y-24,x+s,y-44);g.stroke();f('#ff6b7d',ell(x+s,y-56,10.5,12.5));g.fillStyle='rgba(255,255,255,.65)';g.beginPath();g.ellipse(x+s-4,y-61,2.4,4,.5,0,TAU);g.fill()}
 if(i==='coffee'){f('#ffffff',poly([x-3.6,y-8],[x+3.6,y-8],[x+2.6,y+3],[x-2.6,y+3]));f('#c47c4a',g=>g.rect(x-3.4,y-5.5,6.8,4),0);f('#8b5a4a',g=>g.roundRect(x-4.2,y-10,8.4,2.6,1))}}
function person(g,c,st,o={}){const S0=ST[st],S={...S0},t=(o.t||0)+(c.id.length*.7),d=o.d||1,W=o.walk??0,k=c.sc*(o.s||1);
 const sil=st==='c',H=100,hh=H*(S.head*(c.kid?1.24:1)),r=hh*.5,w=r*S.hw,legL=H-hh-H*S.torso+4,ph=t*7.2,bob=Math.abs(sin(ph))*W*(st==='b'?2.2:3.4),lean=W*d*(st==='b'?.045:.03);
 const br=(c.broad||1)*(sil?({grandma:1.45,baker:1.35,office:.86,student:.86,artist:1.05,florist:.95})[c.id]||1:1),sh=H*S.shoulder*br,hip=-legL,neck=-legL-H*S.torso,lw=H*S.limb*2*(c.kid?1.08:1),aw=lw*.78;
 g.save();g.scale(k,k);g.save();g.globalAlpha=.2;g.fillStyle='#3b2347';g.beginPath();g.ellipse(0,1,sh*1.35,3.6,0,0,TAU);g.fill();g.restore();g.translate(0,-bob);if(o.cheer)g.translate(0,-Math.abs(sin(t*6))*7);g.rotate(lean);
 const Hx=d*W*1.4,Hy=neck-r*.86,cc={...c,_sw:sin(ph)*W};hairBack(g,S,cc,Hx,Hy,r,w);
 const stride=(st==='b'?13:9)*W,legs=(q)=>{const s=sin(ph+q*Math.PI),x0=(q?1:-1)*sh*.42,fx=x0*(W?.6:1)+d*s*stride,lift=Math.max(0,cos(ph+q*Math.PI))*W*(st==='b'?7:5),fy=-lift-2.2,col=c.low==='pants'||c.low==='overall'?c.p:c.sock||c.skin;const pt=c.low==='pants'||c.low==='overall';limb(g,S,[[x0,hip],[(x0+fx)/2+d*lift*.8,(hip+fy)/2],[fx,fy-(pt?4.5:0)]],lw*(c.low==='pants'||c.low==='overall'?1.16:.92),col);P(g,S,c.shoe,ell(fx+d*2.1,fy+.4,lw*.72+1.6,lw*.44))};legs(1);legs(0);
 const armLen=H*S.torso*1.02,ay=neck+aw*.75,arm=(q,mode)=>{const side=q?1:-1,s=sin(ph+(q?0:1)*Math.PI),x0=side*sh*.88;let ex,ey,hx,hy;if(mode==='up'){const m=sin(t*8)*3;ex=x0+side*7;ey=ay-3;hx=x0+side*9+m;hy=ay-armLen*.9}else if(mode==='hold'){ex=x0+side*3.5;ey=ay+armLen*.55;hx=x0+d*6.5;hy=ay+armLen*.42}else if(mode==='eat'){ex=x0+side*5;ey=ay+armLen*.5;hx=x0+d*3;hy=ay-1}else{ex=x0+side*2.4;ey=ay+armLen*.5;hx=x0+side*2.4+d*s*W*7;hy=ay+armLen*.92-Math.abs(s)*W*2.5}const sl=c.top==='tee'||c.top==='blouse'?c.skin:c.o;limb(g,S,[[x0,ay],[ex,ey],[hx,hy]],aw,sl);if(sl===c.skin)limb(g,S,[[x0,ay],[(x0+ex)/2+side*.6,(ay+ey)/2]],aw*1.12,c.o);P(g,S,c.skin,ell(hx,hy,aw*.62,aw*.62));return[hx,hy]};
 const near=d>0?1:0,far=1-near,mode={icecream:'eat',phone:'eat',balloon:'eat',cake:'hold',bouquet:'hold',coffee:'eat'}[c.item];
 const cheer=o.cheer||o.wave;arm(far,cheer?'up':0);
 const T=(...a)=>P(g,S,...a),wb=sh*.86,body=(wd,y1,y0=neck)=>poly([-sh*.62,y0],[-sh*1.08,y0+1,-sh*1.02,y0+7],[-wd,y1],[0,y1+3.2,wd,y1],[sh*1.02,y0+7],[sh*1.08,y0+1,sh*.62,y0]),sw=sin(ph)*W*2;
 g.save();limb(g,S,[[0,neck+2],[0,neck-r*.3]],aw*.95,c.skin);g.restore();
 if(c.low==='skirt'||c.low==='pleat'||c.low==='long'){const L=c.low==='long'?legL*.72:legL*.42,wd=sh*(c.low==='long'?1.42:1.62)*(sil&&c.low==='long'?1.12:1);T(c.p,poly([-wb,hip-7],[-wd+sw,hip+L],[sw,hip+L+4,wd+sw,hip+L],[wb,hip-7]));if(c.low==='pleat'&&S.line){g.strokeStyle=dark(c.p,.4);g.lineWidth=.9;for(const q of [-.5,0,.5]){g.beginPath();g.moveTo(wb*q,hip-4);g.lineTo(wd*q+sw,hip+L+1);g.stroke()}}}
 if(c.low==='shorts')T(c.p,poly([-wb,hip-6],[-wb-2,hip+9],[-1,hip+9],[0,hip+3],[1,hip+9],[wb+2,hip+9],[wb,hip-6]));
 if(c.low==='pants'||c.low==='overall')T(c.p,poly([-wb,hip-7],[-wb-.6,hip+4],[0,hip+6,wb+.6,hip+4],[wb,hip-7]));
 if(c.top==='coat'){T(c.o,body(sh*1.75,hip+legL*.45));g.fillStyle=dark(c.o,.35);for(const y of [9,17,25]){g.beginPath();g.arc(d*1.5,neck+y,1.25,0,TAU);g.fill()}T('#fff6e4',poly([-sh*.62,neck],[0,neck+7,sh*.62,neck],[0,neck-2]))}
 else if(c.top==='shawl'){T('#fff1dc',body(wb,hip));T(c.o,poly([-sh*.6,neck],[-sh*1.5,neck+5,-sh*1.35,hip-7],[0,hip+3],[sh*1.35,hip-7],[sh*1.5,neck+5,sh*.6,neck]));T('#ffd34f',ell(0,neck+9,1.9,1.9))}
 else T(c.o,body(wb,hip));
 if(c.top==='sailor'){T('#3f63b5',poly([-sh*.95,neck+1],[-sh*.9,neck+10],[0,neck+8],[sh*.9,neck+10],[sh*.95,neck+1],[0,neck+3,-sh*.95,neck+1]));T('#ff5f6b',poly([0,neck+8],[-5,neck+13],[-1,neck+13],[0,neck+10],[1,neck+13],[5,neck+13]))}
 if(c.top==='knit'&&S.line){g.strokeStyle=lite(c.o,.5);g.lineWidth=1.3;for(const y of [12,18]){g.beginPath();g.moveTo(-sh*.8,neck+y);g.quadraticCurveTo(0,neck+y+2,sh*.8,neck+y);g.stroke()}}
 if(c.low==='overall'){T(c.p,poly([-sh*.55,neck+10],[-wb*.98,hip],[wb*.98,hip],[sh*.55,neck+10]));g.strokeStyle=c.p;g.lineWidth=3;for(const s of [-1,1]){g.beginPath();g.moveTo(s*sh*.5,neck+11);g.lineTo(s*sh*.6,neck+1);g.stroke()}T('#ffd34f',ell(0,neck+18,2.6,2.6))}
 if(c.apron){T(c.apron,poly([-sh*.5,neck+8],[-sh*1.02,hip-6,-sh*1.05,hip+legL*.36],[0,hip+legL*.4,sh*1.05,hip+legL*.36],[sh*1.02,hip-6,sh*.5,neck+8]));T(lite(c.apron,.45),g=>g.roundRect(-sh*.42,hip-3,sh*.84,7,2))}
 T(c.skin,g=>{g.moveTo(Hx-w,Hy-r*.1);g.bezierCurveTo(Hx-w*1.02,Hy+r*.62,Hx-w*.5,Hy+r*.95,Hx,Hy+r*.95);g.bezierCurveTo(Hx+w*.5,Hy+r*.95,Hx+w*1.02,Hy+r*.62,Hx+w,Hy-r*.1);g.bezierCurveTo(Hx+w,Hy-r*1.2,Hx-w,Hy-r*1.2,Hx-w,Hy-r*.1);g.closePath()});
 if(c.hs==='short'||c.hs==='bun'||c.hs==='gran')for(const s of [-1,1])T(c.skin,ell(Hx+s*w*1.02,Hy+r*.22,r*.14,r*.19));
 face(g,S,o.cheer?{...c,face:'happy'}:c,Hx,Hy,r,w,d,!o.cheer&&(t*.31)%1<.035);hairFront(g,S,c,Hx,Hy,r,w);
 if(c.beret){const q=sil?1.3:1;T(c.beret,poly([Hx-w*1.1,Hy-r*.62],[Hx-w*1.7*q,Hy-r*1.5*q,Hx,Hy-r*1.55*q],[Hx+w*1.5*q,Hy-r*1.45*q,Hx+w*1.08,Hy-r*.68],[Hx,Hy-r*1.02,Hx-w*1.1,Hy-r*.62]));T(c.beret,ell(Hx,Hy-r*1.52*q,r*.09,r*.14))}
 if(c.cap){T(c.cap,poly([Hx-w*1.08,Hy-r*.42],[Hx-w*1.1,Hy-r*1.35,Hx,Hy-r*1.32],[Hx+w*1.1,Hy-r*1.35,Hx+w*1.08,Hy-r*.42],[Hx,Hy-r*.72,Hx-w*1.08,Hy-r*.42]));T(dark(c.cap,.15),poly([Hx+d*w*.1,Hy-r*.6],[Hx+d*w*1.2,Hy-r*.8,Hx+d*w*(sil?2:1.65),Hy-r*.36],[Hx+d*w*1,Hy-r*.32,Hx+d*w*.1,Hy-r*.44]))}
 if(c.chef){const q=sil?1.35:1;T('#ffffff',g=>{g.moveTo(Hx-w*.8,Hy-r*.72);g.lineTo(Hx-w*.86,Hy-r*1.2*q);g.bezierCurveTo(Hx-w*1.7,Hy-r*1.5*q,Hx-w*.9,Hy-r*2.3*q,Hx-w*.3,Hy-r*1.95*q);g.bezierCurveTo(Hx,Hy-r*2.4*q,Hx+w*.7,Hy-r*2.3*q,Hx+w*.6,Hy-r*1.9*q);g.bezierCurveTo(Hx+w*1.6,Hy-r*1.9*q,Hx+w*1.3,Hy-r*1.2*q,Hx+w*.86,Hy-r*1.2*q);g.lineTo(Hx+w*.8,Hy-r*.72);g.quadraticCurveTo(Hx,Hy-r*.95,Hx-w*.8,Hy-r*.72);g.closePath()})}
 const [hx,hy]=arm(near,cheer&&!mode?'up':mode);item(g,S,c,hx,hy,t);P(g,S,c.skin,ell(hx,hy,aw*.55,aw*.55));
 g.restore()}
const PET={shiba:{c:'#f0964a',b:'#fff3df',e:'#5a3345'},samo:{c:'#ffffff',b:'#fff3df',e:'#5a3345'},cat:{c:'#ffa545',b:'#fff1dc',s:'#e2742e'},tux:{c:'#4a4358',b:'#ffffff',s:'#4a4358'},calico:{c:'#ffffff',b:'#ffffff',s:'#f0964a'}};
function dog(g,id,st,o={}){const S={...ST[st]},p=PET[id],t=o.t||0,d=o.d||1,W=o.walk??0,ph=t*(o.run?15:9),T=(...a)=>P(g,S,...a),lg=st==='b'?20:st==='c'?17:16,L=st==='b'?33:30,bh=st==='c'?11:10,bob=Math.abs(sin(ph))*W*2.4;
 g.save();g.scale(d*(o.s||1),o.s||1);g.save();g.globalAlpha=.2;g.fillStyle='#3b2347';g.beginPath();g.ellipse(0,.5,L*.62,2.6,0,0,TAU);g.fill();g.restore();g.translate(0,-bob);
 const leg=(x,q,col)=>{const s=sin(ph+q)*W,l=Math.max(0,cos(ph+q))*W*4;limb(g,S,[[x,-lg-2],[x+s*3+1.4,-lg*.5],[x+s*7,-l-1.6]],st==='b'?4:4.8,col);T(p.b,ell(x+s*7+1.2,-l-1.5,3,2),dark(p.c==='#ffffff'?'#d9c7c9':p.c,.5))};
 const lc=dark(p.c,.12);leg(-L*.36,2.2,lc);leg(L*.36,.6,lc);
 const wag=sin(t*(o.run||o.happy?17:6))*(o.happy?.35:.16);g.save();g.translate(-L*.46,-lg-bh*1.1);g.rotate(wag);T(p.c,poly([0,2],[-9,0,-9,-9],[-8,-17,1,-14],[5,-11,0,-8.5],[-3,-9,-2.5,-5],[-1,-2,4,-3]));g.restore();
 T(p.c,poly([-L*.5,-lg-6],[-L*.54,-lg-bh*1.5,-L*.2,-lg-bh*1.35],[L*.2,-lg-bh*1.25,L*.42,-lg-bh*1.7],[L*.62,-lg-bh,L*.48,-lg-1],[L*.3,-lg+3.2,0,-lg],[-L*.4,-lg+2.6,-L*.5,-lg-6]));
 T(p.b,poly([L*.5,-lg-9],[L*.6,-lg-2,L*.34,-lg+1.6],[L*.2,-lg,L*.32,-lg-7]),0);
 leg(-L*.32,.5,p.c);leg(L*.32,2.4,p.c);
 const hx=L*.52,hy=-lg-bh*2.15+sin(ph*2)*W*.8,R=st==='a'?10.4:st==='b'?8.2:9.2;T('#e2574c',poly([hx-8,hy+6],[hx-2,hy+12,hx+4,hy+9],[hx+4,hy+12],[hx-3,hy+15,hx-9,hy+9]));
 T(p.c,poly([hx-R*.85,hy-R*.4],[hx-R*.75,hy-R*1.65],[hx-R*.05,hy-R*.85]));T(p.c,poly([hx+R*.1,hy-R*.85],[hx+R*.65,hy-R*1.6],[hx+R*.85,hy-R*.3]));
 T(p.c,poly([hx-R,hy],[hx-R,hy-R,hx,hy-R],[hx+R*.9,hy-R,hx+R*.98,hy-R*.1],[hx+R*1.75,hy+R*.05,hx+R*1.62,hy+R*.55],[hx+R*1.3,hy+R*.95,hx+R*.3,hy+R*.95],[hx-R*.95,hy+R*.95,hx-R,hy]));
 T(p.b,poly([hx+R*.55,hy+R*.1],[hx+R*1.65,hy+R*.05,hx+R*1.55,hy+R*.55],[hx+R*1.2,hy+R*.9,hx+R*.25,hy+R*.88],[hx-R*.35,hy+R*.8,hx-R*.2,hy+R*.45],[hx+R*.1,hy+R*.15,hx+R*.55,hy+R*.1]),0);
 g.fillStyle=p.e;g.beginPath();g.ellipse(hx+R*1.52,hy+R*.16,R*.2,R*.15,0,0,TAU);g.fill();const eye=(x,y)=>{if(o.happy){g.strokeStyle=p.e;g.lineWidth=R*.14;g.lineCap='round';g.beginPath();g.arc(x,y+R*.08,R*.17,Math.PI*1.1,Math.PI*1.9);g.stroke();return}g.fillStyle=p.e;g.beginPath();g.ellipse(x,y,R*.13,R*(st==='a'?.19:.15),0,0,TAU);g.fill();if(st==='a'){g.fillStyle='#fff';g.beginPath();g.arc(x-R*.03,y-R*.07,R*.055,0,TAU);g.fill()}};eye(hx+R*.15,hy-R*.12);eye(hx+R*.82,hy-R*.12);
 g.fillStyle='rgba(255,110,120,.4)';g.beginPath();g.ellipse(hx+R*.05,hy+R*.32,R*.19,R*.12,0,0,TAU);g.fill();
 if(o.happy||o.run){g.strokeStyle='#8a3f4a';g.lineWidth=R*.1;g.beginPath();g.arc(hx+R*1.12,hy+R*.42,R*.24,Math.PI*.1,Math.PI*.95);g.stroke();T('#ff8fa0',poly([hx+R*.98,hy+R*.62],[hx+R*1.26,hy+R*.6],[hx+R*1.3,hy+R*1.1,hx+R*1.12,hy+R*1.12],[hx+R*.95,hy+R*1.05,hx+R*.98,hy+R*.62]))}
 g.restore()}
function cat(g,id,st,o={}){const S={...ST[st]},p=PET[id]||PET.cat,t=o.t||0,d=o.d||1,W=o.walk??0,ph=t*8,T=(...a)=>P(g,S,...a),pose=o.pose||(W?'walk':'sit'),R=st==='a'?9.6:st==='b'?7.8:8.8;
 const head=(hx,hy,sleep)=>{T(p.id==='tux'?p.c:p.c,poly([hx-R*.95,hy-R*.2],[hx-R*.9,hy-R*1.55],[hx-R*.1,hy-R*.85]));T(p.c,poly([hx+R*.1,hy-R*.85],[hx+R*.9,hy-R*1.55],[hx+R*.95,hy-R*.2]));g.fillStyle='#ff9eb0';for(const s of [-1,1]){g.beginPath();g.moveTo(hx+s*R*.72,hy-R*.72);g.lineTo(hx+s*R*.74,hy-R*1.2);g.lineTo(hx+s*R*.36,hy-R*.84);g.fill()}T(p.c,ell(hx,hy,R*1.1,R*.92));if(id!=='calico'){g.save();g.beginPath();g.ellipse(hx,hy,R*1.1,R*.92,0,0,TAU);g.clip();g.fillStyle=p.b;g.beginPath();g.ellipse(hx+R*.12,hy+R*.62,R*.62,R*.48,0,0,TAU);g.fill();if(id==='cat'){g.strokeStyle=p.s;g.lineWidth=R*.15;g.lineCap='round';for(const q of [-.3,0,.3]){g.beginPath();g.moveTo(hx+R*q,hy-R*.95);g.lineTo(hx+R*q*.85,hy-R*.55);g.stroke()}}g.restore()}else{g.save();g.beginPath();g.ellipse(hx,hy,R*1.1,R*.92,0,0,TAU);g.clip();g.fillStyle=p.s;g.beginPath();g.ellipse(hx-R*.75,hy-R*.6,R*.7,R*.6,0,0,TAU);g.fill();g.fillStyle='#5a4a5c';g.beginPath();g.ellipse(hx+R*.85,hy-R*.65,R*.55,R*.5,0,0,TAU);g.fill();g.restore()}
  for(const s of [-1,1]){const x=hx+R*.1+s*R*.42,y=hy+R*.04;if(sleep||(t*.27)%1<.04){g.strokeStyle='#46283c';g.lineWidth=R*.12;g.lineCap='round';g.beginPath();g.arc(x,y-R*.03,R*.17,Math.PI*.1,Math.PI*.9);g.stroke()}else{const w=o.wow?1.25:1;g.fillStyle=id==='tux'?'#ffd34f':'#46283c';g.beginPath();g.ellipse(x,y,R*.15*w,R*.2*w,0,0,TAU);g.fill();if(id==='tux'){g.fillStyle='#2b2030';g.beginPath();g.ellipse(x,y,R*.07,R*.17,0,0,TAU);g.fill()}g.fillStyle='#fff';g.beginPath();g.arc(x-R*.05,y-R*.08,R*.055,0,TAU);g.fill()}}
  g.fillStyle='#ff7f92';g.beginPath();g.ellipse(hx+R*.1,hy+R*.32,R*.1,R*.07,0,0,TAU);g.fill();g.strokeStyle='#8a4a55';g.lineWidth=R*.075;g.beginPath();g.arc(hx-R*.01,hy+R*.42,R*.11,0,Math.PI*.9);g.stroke();g.beginPath();g.arc(hx+R*.21,hy+R*.42,R*.11,Math.PI*.1,Math.PI);g.stroke();if(S.line){g.strokeStyle='rgba(120,80,90,.55)';g.lineWidth=.6;for(const s of [-1,1])for(const q of [0,1]){g.beginPath();g.moveTo(hx+s*R*.85,hy+R*(.28+q*.18));g.lineTo(hx+s*R*1.45,hy+R*(.2+q*.3));g.stroke()}}};
 g.save();g.scale(d*(o.s||1),o.s||1);g.save();g.globalAlpha=.2;g.fillStyle='#3b2347';g.beginPath();g.ellipse(0,.5,15,2.4,0,0,TAU);g.fill();g.restore();
 if(pose==='sleep'){const b=1+sin(t*2)*.03;T(p.c,poly([-17,0],[-19,-13*b,-2,-14*b],[16,-13*b,16,-1],[0,1.5,-17,0]));if(id==='cat'){g.strokeStyle=p.s;g.lineWidth=1.8;g.lineCap='round';for(const x of [-8,-3,2]){g.beginPath();g.moveTo(x,-12.6*b);g.lineTo(x-1,-8.5*b);g.stroke()}}limb(g,S,[[-15,-3],[-4,3],[7,-1.5]],4,p.s);head(11,-7.5,true);g.restore();return}
 if(pose==='sit'){const s=sin(t*2.2)*3;limb(g,S,[[-7,-3],[-19,-2],[-17-s*.4,-15-s]],3.8,p.s);T(p.c,poly([-9,0],[-13,-12,-4,-21],[2,-25,7,-20],[10,-10,8,0],[0,1.5,-9,0]));T(p.b,poly([3,-19],[8,-12,6,-1],[2,-1],[1,-10,3,-19]),0);T(p.b,ell(4,-1.4,3,1.9));T(p.b,ell(8,-1.4,2.8,1.8));head(4,-26.5);g.restore();return}
 const lg=st==='b'?14:11,leg=(x,q,c)=>{const s=sin(ph+q),l=Math.max(0,cos(ph+q))*3;limb(g,S,[[x,-lg-2],[x+s*2,-lg*.5],[x+s*5,-l-1.4]],3.6,c);T(p.b,ell(x+s*5+.8,-l-1.3,2.4,1.6),dark(p.c==='#ffffff'?'#d9c7c9':p.c,.5))};const lc=dark(p.c,.12);leg(-10,2,lc);leg(9,.4,lc);const s=sin(t*3)*4;limb(g,S,[[-13,-lg-6],[-24,-lg-6],[-22+s,-lg-21]],3.8,p.s);T(p.c,poly([-15,-lg-4],[-16,-lg-13,-4,-lg-11.5],[6,-lg-10.5,13,-lg-13],[18,-lg-6,14,-lg],[0,-lg+1.4,-15,-lg-4]));if(id==='cat'){g.strokeStyle=p.s;g.lineWidth=1.8;g.lineCap='round';for(const x of [-8,-3,2]){g.beginPath();g.moveTo(x,-lg-11);g.lineTo(x-.5,-lg-7);g.stroke()}}leg(-9,.3,p.c);leg(10,2.2,p.c);head(16,-lg-15+sin(ph*2)*.6);g.restore()}
function bird(g,st,o={}){const S={...ST[st]},t=o.t||0,d=o.d||1,T=(...a)=>P(g,S,...a),fly=o.fly||0,hop=fly?0:Math.max(0,sin(t*5))*((t*.4)%1<.4?3:0),k=(o.s||1);S.line*=.72;g.save();g.scale(d*k,k);g.translate(0,-hop);if(!fly){g.strokeStyle='#b0683c';g.lineWidth=.9;for(const x of [-1,1.6]){g.beginPath();g.moveTo(x,-3);g.lineTo(x+.4,0);g.stroke()}}
 T('#8a5638',poly([-6,-6],[-13,-7],[-13,-4.4],[-5,-3.4]));T('#fff1dc',poly([-7,-6],[-6,-12,1,-12.4],[7,-11,6.5,-6],[5,-2,0,-2],[-5,-2,-7,-6]));if(fly){const w=sin(t*22);T('#a86a45',poly([-3,-9],[-9,-10-w*11,-13,-9-w*13],[-7,-5-w*3,2,-6.5]))}else T('#a86a45',poly([-7.4,-7],[-5,-11,1.5,-8.5],[0,-3.4,-7.4,-5]));T('#b5683d',poly([-.5,-11],[0,-17,5,-16.6],[9.4,-16,9,-11.6],[5,-12.6,-.5,-11]));T('#fff6e8',ell(6.2,-10.6,2.7,2.1),0);g.fillStyle='#46283c';g.beginPath();g.arc(6.4,-12.4,.95,0,TAU);g.fill();g.beginPath();g.ellipse(5.6,-9.6,1.1,.8,0,0,TAU);g.fill();T('#f0a03c',poly([8.8,-12.4],[12.2,-11],[8.6,-10]));g.restore()}
root.Life={tone:f=>{TONE=f||(c=>c)},limb,person,dog,cat,bird,CAST,ST,mixc,dark,lite,P,ell,poly,limb};
})(typeof window==='undefined'?module.exports:window);
