'use strict';
/* 五個場景與頭目符卡背景，全部用著色器即時畫 */
const BG_COMMON = `#version 300 es
precision highp float;in vec2 v;out vec4 o;uniform float t,s,asp;uniform vec4 k;
float h1(float n){return fract(sin(n*127.1)*43758.5453);}
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,r=0.;for(int i=0;i<4;i++){r+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return r;}
float fbm2(vec2 p){return vn(p)*.62+vn(p*2.3+7.)*.38;}
float disc(vec2 p,float r,float b){return smoothstep(r+b,r-b,length(p));}
`;
const BG_SRC = {
/* 標題：從高處俯看整片樹海，遠方大花正在開 */
title: `void main(){float dw=k.x;vec2 p=vec2(v.x-.5,(v.y-.62)*asp);vec3 c;
float up=p.y;vec3 sky=mix(vec3(.09,.17,.25),vec3(.012,.02,.07),smoothstep(0.,.75,up));
sky=mix(sky,mix(vec3(1.,.70,.46),vec3(.30,.38,.62),smoothstep(-.02,.75,up)),dw);sky+=dw*vec3(1.,.62,.3)*.026/(length(p-vec2(-.06,.0))+.09);
vec2 g=floor(v*vec2(90.,90.*asp));float st=h2(g);vec2 gf=fract(v*vec2(90.,90.*asp))-.5;sky+=(1.-dw)*step(.985,st)*smoothstep(.35,.0,length(gf))*(.5+.5*sin(t*2.+st*90.))*vec3(.7,.85,1.);
vec2 m=p-vec2(.2,.5);sky+=(1.-dw*.82)*vec3(1.,.93,.78)*disc(m,.075,.006)*(.86+.14*fbm2(m*30.));sky+=vec3(.5,.55,.5)*.045/(length(m)+.05);
float cl=fbm(vec2(p.x*2.+t*.012,up*5.));sky+=vec3(.08,.12,.17)*smoothstep(.45,.8,cl)*smoothstep(.8,.1,up);
vec2 b=vec2(p.x+.06,p.y-.045);float bl=length(b*vec2(1.,1.25));float a=atan(b.y,b.x);
float pet=.5+.5*cos(a*9.+sin(t*.2)*.3);float pr=.13*(.72+.28*pet);sky+=(1.-dw*.7)*vec3(1.,.62,.72)*.03/(bl+.02);sky=mix(sky,mix(vec3(1.,.93,.86),vec3(.98,.55,.72),smoothstep(0.,.13,bl)),smoothstep(pr,pr-.02,bl)*step(-.01,b.y)*.95*(1.-dw));
sky+=vec3(1.,.8,.5)*smoothstep(.012,0.,abs(b.x))*smoothstep(.5,0.,b.y)*step(0.,b.y)*.35*(1.-dw);
c=sky;
if(up<.05){for(int i=0;i<20;i++){float fi=float(i);float D=pow(1.21,19.-fi);float d=1./D;float y0=.012-.98*d;float sc=3.3*D;if(up>y0+.5*d+.01)continue;if(up<y0-.4*d)continue;
float hill=(fbm2(vec2(p.x*sc*.22+fi*17.3,fi*3.1))-.5)*.22*d;float x=p.x*sc+fi*5.37+t*.015*d;float e=-9.;float shade=0.;
for(int q=0;q<3;q++){float cx=floor(x)+float(q)-1.+.5;float hh=h2(vec2(cx,fi));float R=.62+.4*hh;float dx=(x-cx-(hh-.5)*.5)/R;if(abs(dx)<1.){float lf=(vn(vec2(x*7.,fi*9.+cx))-.5)*.16;float top=(sqrt(1.-dx*dx)+lf)*R/sc*.9+(h2(vec2(cx,fi+40.))-.5)*.5/sc;if(top>e){e=top;shade=1.-abs(dx+.25)*.75;}}}
e+=y0+hill;float mk=smoothstep(e+.003,e-.003-d*.006,up);float dp=e-up;
vec3 tc=mix(vec3(.12,.24,.29),vec3(.008,.035,.045),smoothstep(0.,.5,d));tc=mix(tc,mix(vec3(.62,.45,.40),vec3(.05,.16,.14),smoothstep(0.,.35,d)),dw);float rim=smoothstep(.12*d+.004,0.,dp)*shade;tc+=rim*mix(vec3(.17,.23,.25),vec3(.03,.15,.15),d);
tc+=vec3(.95,.5,.55)*rim*.55*exp(-pow((p.x+.06)*2.6,2.))*(1.-d*.8);float leaf=vn(vec2(x*9.,up*sc*9.));tc*=.7+.6*leaf;c=mix(c,tc,mk);
float mist=fbm2(vec2(p.x*3.-t*.03+fi,up*8.+fi));c+=vec3(.09,.16,.19)*mist*mk*(1.-d)*smoothstep(0.,.2*d,dp)*.8;}}
o=vec4(c,1);}`,
/* 一面：林緣螢徑 */
forest: `void main(){vec2 p=vec2(v.x-.5,(v.y-.66)*asp);p.x+=sin(s*.11)*.08;
vec3 fog=mix(k.rgb,vec3(.55,.78,.72)*.62,exp(-dot(p,p)*5.));vec3 c=fog;
c+=vec3(.9,1.,.85)*.02/(length(p-vec2(.05,.18))+.05);
if(p.y<0.){float z=.42/-p.y;vec2 w=vec2(p.x*z,z+s*.62);float path=smoothstep(.42,.12,abs(w.x+sin(w.y*.6)*.16)+fbm2(w*3.)*.16);
vec3 g=mix(vec3(.02,.075,.06),vec3(.17,.22,.17),path);g*=.6+.8*fbm(w*vec2(5.,4.));
vec2 cw=w*2.6;vec2 id=floor(cw);vec2 e0=abs(fract(cw)-.5);float ed=smoothstep(.5,.25,max(e0.x,e0.y));vec2 f=fract(cw)-.5-(vec2(h2(id),h2(id+9.))-.5)*.4;float n=h2(id+3.);g+=ed*step(.7,n)*(1.-path)*vec3(.35,1.,.72)*.010/(dot(f,f)+.008)*(.6+.4*sin(t*1.5+n*50.))*smoothstep(.45,1.1,z);
float sh=smoothstep(.55,.75,fbm2(w*1.4+4.));g+=sh*vec3(.12,.2,.17)*.8;c=mix(g,fog,1.-exp(-z*.16));}
float fs=fract(s*.62/1.1);float b0=floor(s*.62/1.1);
for(int j=8;j>=0;j--){float fj=float(j);float z=(fj+1.-fs)*1.1;float id=b0+fj;if(z<.16)continue;vec2 w=p*z;float f=1.-exp(-z*.24);
float fade=smoothstep(.45,1.3,z);float base=smoothstep(-.42,-.33,w.y);vec3 col=mix(vec3(.012,.035,.04),fog,f);float m=0.;float lit=0.;
for(int q=0;q<2;q++){float sd=q==0?-1.:1.;float hh=h1(id*3.1+float(q)*7.7);float cx=sd*(.62+hh*.75)+sin(w.y*1.7+id)*.05;float ww=.085+.06*h1(id+float(q)*2.);ww+=.09*smoothstep(-.12,-.42,w.y)+.05*smoothstep(1.,2.6,w.y);
float d=abs(w.x-cx)-ww+(vn(vec2(w.y*7.,id))-.5)*.03;float mm=smoothstep(.012*z,-.012*z,d)*smoothstep(-.43,-.36,w.y);m=max(m,mm);lit=max(lit,mm*smoothstep(-.02,.0,d-(-.03)));
float br=abs(w.y-(.55+hh*.5)-abs(w.x-cx)*.55*sin(id))-.02;float bm=smoothstep(.01*z,-.01*z,br)*smoothstep(.8,.3,abs(w.x-cx));m=max(m,bm);}
float bush=-.42+.17*fbm2(vec2(w.x*3.+id*5.,id))*smoothstep(.25,.75,abs(w.x));m=max(m,smoothstep(.01*z,-.01*z,w.y-bush)*base*smoothstep(.25,.5,abs(w.x)));
float can=.92+.5*h1(id)-.55*fbm2(vec2(w.x*2.2+id*3.,id*1.7))-.25*abs(w.x);m=max(m,smoothstep(-.012*z,.012*z,w.y-can));
col+=lit*vec3(.13,.24,.2)*(1.-f)*1.2;col*=.8+.4*vn(w*vec2(22.,5.));c=mix(c,col,m*fade);
c+=vec3(.10,.2,.17)*smoothstep(.45,.9,fbm2(vec2(w.x*1.3+t*.05,w.y*2.+id)))*.10*fade*exp(-w.y*w.y*2.);}
float ray=pow(max(0.,sin(atan(p.x-.12,p.y+.05-.9)*16.+sin(t*.13)*2.)),3.);c+=ray*vec3(.12,.2,.15)*smoothstep(-.3,.6,p.y)*.35;o=vec4(c*k.a,1);}`,
/* 二面：菌傘谷 */
mush: `void main(){vec2 p=vec2(v.x-.5,(v.y-.66)*asp);p.x+=sin(s*.09)*.09;
vec3 fog=mix(vec3(.045,.05,.16),vec3(.34,.2,.46),exp(-dot(p,p)*4.));vec3 c=fog+vec3(.9,.5,.9)*.012/(length(p-vec2(0.,.12))+.06);
if(p.y<0.){float z=.42/-p.y;vec2 w=vec2(p.x*z,z+s*.6);vec3 g=mix(vec3(.03,.05,.12),vec3(.10,.08,.2),fbm(w*3.));
vec2 cw=w*1.7;vec2 id=floor(cw);vec2 e0=abs(fract(cw)-.5);float ed=smoothstep(.5,.22,max(e0.x,e0.y))*smoothstep(.5,1.2,z);vec2 f=fract(cw)-.5-(vec2(h2(id),h2(id+9.))-.5)*.4;float n=h2(id+3.);float r=length(f);vec3 hc=n>.5?vec3(.25,1.,.9):vec3(1.,.4,.75);
g+=ed*step(.35,n)*hc*(smoothstep(.13,.10,r)*.55+.012/(r*r+.02))*(.7+.3*sin(t+n*40.));
float ring=abs(length(fract(w*.5)-.5)-.33);g+=smoothstep(.4,1.2,z)*vec3(.4,.9,1.)*.0012/(ring*ring+.0012)*.25;c=mix(g,fog,1.-exp(-z*.17));}
float fs=fract(s*.6/1.2);float b0=floor(s*.6/1.2);
for(int j=7;j>=0;j--){float fj=float(j);float z=(fj+1.-fs)*1.2;float id=b0+fj;if(z<.18)continue;vec2 w=p*z;float f=1.-exp(-z*.2);float fade=smoothstep(.5,1.4,z);
for(int q=0;q<2;q++){float sd=q==0?-1.:1.;float hh=h1(id*3.1+float(q)*7.7);float cx=sd*(.62+hh*.62);float top=.25+1.0*h1(id*1.7+float(q)*3.);vec2 r=vec2(w.x-cx-sin(w.y*1.4+id)*.06,w.y);
float stem=abs(r.x)-(.055+.05*smoothstep(.1,-.42,r.y)+.03*smoothstep(top-.25,top,r.y));float ms=smoothstep(.01*z,-.01*z,stem)*smoothstep(-.43,-.37,r.y)*step(r.y,top);
float cr=.34+.22*hh;vec2 cp=(r-vec2(0.,top-.02))/vec2(cr,cr*.74);float mc=smoothstep(1.+.02*z,1.-.02*z,length(cp))*smoothstep(-.02,.03,cp.y+.16*(1.-cp.x*cp.x)*.6);
vec3 hc=mix(vec3(.85,.16,.42),vec3(.12,.55,.72),step(.5,h1(id+float(q)*5.)));vec3 sc=mix(vec3(.42,.34,.5),vec3(.9,.7,.95),smoothstep(top-.5,top,r.y))*(.45+.3*vn(vec2(r.x*40.,r.y*3.)));
vec3 cc=hc*(.28+.62*smoothstep(-.2,.9,cp.y))+.12*smoothstep(.75,1.,length(cp));vec2 sp=cp*vec2(3.2,3.6)+vec2(id*.3,0.);vec2 si=floor(sp);float dt=length(fract(sp)-.5-(vec2(h2(si),h2(si+5.))-.5)*.4);cc=mix(cc,vec3(1.,.93,.88)*.8,smoothstep(.27,.22,dt)*step(.4,h2(si+2.)));
float gill=smoothstep(.16,.0,abs(cp.y+.05))*smoothstep(1.,.6,abs(cp.x));cc+=vec3(1.,.72,.9)*gill*.4;
c=mix(c,mix(sc,fog,f),ms*fade);c=mix(c,mix(cc,fog,f),mc*fade);vec2 un=(r-vec2(0.,top-.1))/vec2(cr*1.1,.3);c+=vec3(.9,.5,.8)*exp(-dot(un,un)*2.2)*.2*(1.-f)*fade;}
c+=vec3(.2,.13,.3)*smoothstep(.4,.9,fbm2(vec2(w.x*1.2+t*.04,w.y*2.+id)))*.16*fade*exp(-w.y*w.y*2.);}
o=vec4(c*k.a,1);}`,
/* 三面：霧鏡湖 */
lake: `vec3 sky(vec2 p){vec3 c=mix(vec3(.30,.46,.56),vec3(.03,.07,.17),smoothstep(-.02,.62,p.y));vec2 m=p-vec2(-.13,.27);c+=vec3(.95,.97,1.)*disc(m,.07,.008);c+=vec3(.4,.52,.6)*.035/(length(m)+.05);
float cl=fbm(vec2(p.x*2.2-t*.02,p.y*6.));c+=vec3(.2,.26,.3)*smoothstep(.45,.85,cl)*smoothstep(.6,.0,p.y);
for(int i=0;i<3;i++){float fi=float(i);float sc=9.-fi*2.5;float x=p.x*sc+fi*9.+s*.02*fi;float tr=.03+fi*.018+(.06+fi*.03)*fbm2(vec2(x*.8,fi))+.045*(1.-abs(fract(x*1.6)-.5)*2.)*h1(floor(x*1.6)+fi);c=mix(c,mix(vec3(.2,.33,.4),vec3(.035,.10,.14),fi/2.),smoothstep(.004,-.004,p.y-tr));}
return c;}
void main(){vec2 p=vec2(v.x-.5,(v.y-.7)*asp);vec3 c;
if(p.y>=0.)c=sky(p);else{float z=.34/-p.y;vec2 w=vec2(p.x*z,z+s*.5);float rp=0.;
for(int i=0;i<3;i++){vec2 q=w*(.8+float(i)*.45)+float(i)*3.7;vec2 id=floor(q);vec2 f=fract(q)-.5-(vec2(h2(id),h2(id+4.))-.5)*.4;float ph=fract(t*.28+h2(id+8.));float l=length(f);rp+=sin((l-ph*.5)*70.)*smoothstep(.07,0.,abs(l-ph*.5))*(1.-ph);}
float n=(vn(w*vec2(3.,7.)+t*.4)-.5)*.05+rp*.03;vec2 r=vec2(p.x+n*.5,-p.y*.82+n*1.6*min(1.,-p.y*3.));c=sky(r)*vec3(.62,.78,.82)*mix(1.,.55,smoothstep(0.,-.9,p.y));c+=rp*vec3(.35,.5,.55)*.22;
vec2 cw=w*vec2(1.5,1.2);vec2 id=floor(cw);float hh=h2(id+1.);vec2 f=fract(cw)-.5-(vec2(h2(id),h2(id+9.))-.5)*.3;f/=vec2(1.,.9);float l=length(f),a=atan(f.y,f.x)+hh*6.;
if(hh>.42&&abs((id.x+.5)/1.5)>.28){float pr=.2+.12*hh;float pad=smoothstep(pr,pr-.015,l)*(1.-smoothstep(.2,.12,abs(a-3.*hh))*step(.02,l));vec3 pc=mix(vec3(.04,.22,.2),vec3(.12,.42,.32),l/pr)*(.75+.25*cos(a*9.));c=mix(c*(1.-.35*smoothstep(pr+.06,pr,l)),pc,pad);
if(hh>.72){float fl=.12*(.7+.3*abs(cos(a*4.)));c=mix(c,mix(vec3(1.,.92,.75),vec3(.98,.55,.78),l/.12),smoothstep(fl,fl-.02,l));c+=vec3(1.,.6,.8)*.006/(l*l+.012);}}
c=mix(c,vec3(.3,.44,.52),1.-exp(-z*.085));}
for(int i=0;i<3;i++){float fi=float(i);float y=.02-fi*.17;float m=fbm(vec2(p.x*(2.5-fi*.5)+t*(.03+.02*fi)+fi*5.,p.y*7.+fi*2.));c=mix(c,vec3(.6,.76,.82),smoothstep(.35,.9,m)*exp(-pow((p.y-y)*(8.-fi*1.6),2.))*.5);}
o=vec4(c*k.a,1);}`,
/* 四面：巨樹之心，沿著樹心往光裡飛 */
heart: `void main(){vec2 p=vec2(v.x-.5,(v.y-.64)*asp);p+=vec2(sin(s*.17),cos(s*.13))*.03;float r=length(p);float a=atan(p.y,p.x);float z=.32/(r+.012);float w=z+s*.9;
float tw=a+z*.12+sin(w*.2)*.3;float seg=tw/6.2832*7.;float rt=0.,gl=0.;
for(int i=0;i<3;i++){float fi=float(i);float n=5.+fi*3.;float q=(tw+sin(w*(.5+fi*.2)+fi*2.)*(.22-.04*fi))/6.2832*n;float id=floor(q);float f=abs(fract(q)-.5)*2.;float ww=.34+.22*h1(id+fi*13.);float m=smoothstep(ww,ww-.2,f);rt=max(rt,m*(1.-fi*.18)*sqrt(max(0.,1.-f*f/(ww*ww))));gl+=smoothstep(.09,.0,abs(f-ww-.05))*(.5+.5*sin(w*2.-t*3.+id*4.))*(.7-.2*fi);}
vec2 bp=vec2(tw*3.,w*1.2);float bark=fbm(bp*vec2(3.,1.)+fbm2(bp)*1.5);
vec3 c=mix(vec3(.035,.05,.05),vec3(.26,.18,.12),rt*(.35+.9*bark));c+=vec3(.05,.12,.09)*smoothstep(.55,.8,fbm2(bp*2.+9.))*(.4+rt);
float ring=abs(fract(w*.5+.08*sin(a*3.+w)+bark*.08)-.5);c+=vec3(1.,.62,.25)*.0022/(ring*ring+.0024)*.22;
c+=gl*vec3(1.,.62,.28)*.5;float fg=exp(-z*.13);vec3 lc=mix(vec3(1.,.74,.42),k.rgb,.5);c=mix(lc*.62,c,clamp(fg,0.,1.));
float b=.5+.5*cos(a*8.+t*.2);float pr=.085*(.6+.4*b);c+=lc*.030/(r+.03);c=mix(c,vec3(1.,.95,.86),smoothstep(pr+.03,pr-.03,r)*.75);
c+=lc*pow(max(0.,sin(a*11.+t*.3+sin(a*3.))),6.)*exp(-r*3.4)*.35;c*=1.-smoothstep(.45,1.25,r)*.55;o=vec4(c*k.a,1);}`,
/* 頭目符卡背景：依頭目換圖騰 */
spell: `uniform float kd;uniform vec3 ca,cb;uniform vec2 ct;
float petal(vec2 p,float n,float r,float f){float a=atan(p.y,p.x);return length(p)-r*(f+(1.-f)*pow(abs(cos(a*n*.5)),.7));}
void main(){vec2 p=(v-ct)*vec2(1.,asp);float r=length(p),a=atan(p.y,p.x);vec3 c=mix(cb,cb*.22,smoothstep(0.,.95,r));float tt=t*.5;
float wv=fbm(vec2(a*2.+sin(r*5.-tt),r*5.-tt*.8));c+=ca*wv*wv*.34;float L=0.;
if(kd<.5){vec2 q=vec2(abs(p.x),p.y);for(int i=0;i<4;i++){float fi=float(i);float sc=1.+fi*.85+fract(tt*.14)*.85;vec2 w=q/sc*vec2(1.,1.);float an=atan(w.y+.03,w.x);float rr=.42*(.55+.45*sin(an*2.+.7))*(1.+.1*sin(an*9.));float d=abs(length(w)-rr);L+=.0035/(d+.004)*(1.-fract(tt*.14)*.2)*exp(-fi*.35);vec2 e=w-vec2(.2,.12);L+=smoothstep(.006,.0,abs(length(e)-.055))*.6+smoothstep(.028,.022,length(e))*.5;}
}else if(kd<1.5){for(int i=0;i<6;i++){float fi=float(i);float rr=fract(fi/6.+tt*.09);float n=9.+fi*2.;float aa=a+tt*(mod(fi,2.)<.5?.25:-.25);float R=rr*1.15;float sg=6.2832/n;float la=mod(aa,sg)-sg*.5;vec2 q=vec2(cos(la),sin(la))*r-vec2(R,0.);float d=length(q);L+=(smoothstep(.055*rr+.01,.05*rr+.004,d)*.55+.0016/(abs(d-.07*rr)+.004))*(1.-rr);L+=.0018/(abs(r-R)+.004)*(1.-rr);}
}else if(kd<2.5){for(int i=0;i<5;i++){float fi=float(i);float rr=fract(fi/5.+tt*.12);L+=.004/(abs(r-rr*1.2-.01*sin(a*8.+tt))+.004)*(1.-rr);}for(int i=0;i<3;i++){float fi=float(i);float ca2=cos(tt*.15*(fi+1.)),sa=sin(tt*.15*(fi+1.));vec2 q=mat2(ca2,-sa,sa,ca2)*p;L+=.0022/(abs(petal(q,6.+fi*2.,.2+fi*.17,.45))+.003);}
}else if(kd<3.5){float rr=r+fbm2(vec2(a*1.5+3.,r*3.))*.09+.02*sin(a*5.);float d=abs(fract(rr*11.-tt*.4)-.5)*2.;L+=smoothstep(.2,.0,d)*.55*(1.-smoothstep(.2,1.,r))+smoothstep(.05,.0,d)*.4;L+=smoothstep(.02,0.,abs(fract(a/6.2832*5.+sin(r*9.)*.09)-.5)*r)*.35;
}else{for(int i=0;i<5;i++){float fi=float(i);float g=.10+fi*.135+.02*sin(tt+fi);float ro=tt*.1*(mod(fi,2.)<.5?1.:-1.)+fi*.4;vec2 q=mat2(cos(ro),-sin(ro),sin(ro),cos(ro))*p;float d=petal(q,8.+fi*2.,g,.38);L+=.0026/(abs(d)+.0035);c+=ca*smoothstep(.0,-.12,d)*.05;}L+=pow(max(0.,sin(a*12.+tt*.4)),9.)*.35*exp(-r*2.);}
c+=ca*L*.62;c*=.72;o=vec4(c*k.a,1);}`
};
const BG = {
  progs: {}, cur: 'title', scroll: 0, speed: 1, tSpeed: 1, tint: [.05, .13, .16, 1], spell: 0, spellT: 0, kd: 0, ca: [1, 1, 1], cb: [.1, .1, .1], time: 0, dim: 1, tDim: 1,
  ct: [.5, .78], cv: [0, 0], snap: false, // 花譜圖騰的中心（畫面比例，y 由下往上）和移動速度
  get(n) { return this.progs[n] || (this.progs[n] = GLR.program(GLR.vsFull, BG_COMMON + BG_SRC[n])); },
  set(n) { this.cur = n; this.get(n); this.spellT = 0; this.spell = 0; },
  setSpell(on, kd, ca, cb) { if (on && this.spell < .02) this.snap = true; this.spellT = on ? 1 : 0; if (on) { this.kd = kd; this.ca = ca; this.cb = cb; } },
  /* 圖騰中間的空洞跟著頭目：對準她要去的位置，起步和停下都放慢。花譜剛開始時直接對準；收掉、退場、暫停時停在原地 */
  follow(dt) {
    const b = G.boss; if (!this.spellT || !b || b.dead || b.state === 'defeat') return; const m = b.mv, x = clamp((m ? m.x1 : b.x) / FW, .15, .85), y = clamp(1 - (m ? m.y1 : b.y) / FH, .55, .87), c = this.ct, v = this.cv;
    if (this.snap) { this.snap = false; c[0] = x; c[1] = y; v[0] = v[1] = 0; return; } const w = 3.4, e = Math.exp(-w * dt); [x, y].forEach((g, i) => { const d = c[i] - g, q = (v[i] + w * d) * dt; v[i] = (v[i] - w * q) * e; c[i] = g + (d + q) * e; });
  },
  update(dt) { this.follow(dt); this.time += dt; this.speed = lerp(this.speed, this.tSpeed, 1 - Math.exp(-dt * 1.5)); this.scroll += dt * this.speed; this.spell += clamp(this.spellT - this.spell, -dt * 1.6, dt * 1.6); this.dim += clamp(this.tDim - this.dim, -dt * 1.5, dt * 1.5); },
  draw1(n, a) {
    const gl = GLR.gl, P = this.get(n); gl.useProgram(P.p);
    gl.uniform1f(P.u.t, this.time % 1000); if (P.u.s) gl.uniform1f(P.u.s, this.scroll); if (P.u.asp) gl.uniform1f(P.u.asp, FH / FW);
    if (P.u.k) gl.uniform4f(P.u.k, this.tint[0], this.tint[1], this.tint[2], a);
    if (n === 'spell') { gl.uniform1f(P.u.kd, this.kd); gl.uniform3fv(P.u.ca, this.ca); gl.uniform3fv(P.u.cb, this.cb); gl.uniform2fv(P.u.ct, this.ct); }
    GLR.tri();
  },
  draw() {
    const gl = GLR.gl, k = smooth(this.spell), a = k < 1 && Scene.ready(this.cur), b = k > 0 && Scene.ready('spell' + this.kd);
    GLR.bgSize((k >= 1 || a) && (k <= 0 || b)); GLR.full(GLR.bgT); gl.disable(gl.BLEND); // 手繪場景取樣便宜，可以用較高的解析度
    if (k < 1) { if (!a || !Scene.draw(this.cur, this, this.cur === 'heart' ? this.tint[3] || 1 : 1)) this.draw1(this.cur, 1); }
    if (k > 0) { gl.enable(gl.BLEND); gl.blendColor(k, k, k, k); gl.blendFunc(gl.CONSTANT_ALPHA, gl.ONE_MINUS_CONSTANT_ALPHA); if (!b || !Scene.spell(this)) this.draw1('spell', 1); gl.disable(gl.BLEND); }
  }
};
