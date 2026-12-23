(function(root){'use strict';const TAU=Math.PI*2,A=root.Art,L=root.Life,C=root.Cast,INK='#3a2b35',SOFT='#7a5a5c';
const cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),out=t=>1-Math.pow(1-cl(t),3),back=t=>{t=cl(t);const c=1.9;return 1+(c+1)*Math.pow(t-1,3)+c*Math.pow(t-1,2)},ez=t=>{t=cl(t);return t*t*(3-2*t)};
root.Story=(V,api)=>{const K=V.kit,store=()=>api.store;
const dim=()=>{const {W,H}=V.lay,wide=W>H*1.05,u=wide?Math.min(H/560,W/860,1.6):Math.min(W/390,H/680,1.6);return{W,H,wide,u,w:W/u,h:H/u}};
const press=(id,x,y,w,h,d)=>V.buttons.push({id,x:x*d.u,y:y*d.u,w:w*d.u,h:h*d.u});
const pill=(g,d,id,x,y,w,h,label,tone=0,z=18)=>{const on=V.press.id===id?3:0,[c,e,t]=tone===2?['#ffd34f','#c9962a',INK]:tone?['#fff7e6','#d2bf9d',INK]:['#ef6d5a','#b9402f','#fff'];A.rr(g,x,y+5,w,h,h*.42);g.fillStyle=e;g.fill();A.rr(g,x,y+on,w,h,h*.42);g.fillStyle=c;g.fill();K.text(g,label,x+w/2,y+h/2+on+.5,z,t,'center');press(id,x,y,w,h+5,d)};
let q=null,at=0,t0=0,born=0,done=null,lastWho={},said=0;
const CPS=26,full=()=>q&&(api.now()-t0)/1000*CPS>=q[at][2].length;
const wrap=(g,t,z,w)=>{const o=[];let l='';for(const ch of t){if(K.wide(g,l+ch,z)>w&&!'，。！？、」…'.includes(ch)){o.push(l);l=''}l+=ch}if(l)o.push(l);return o};
const F=root.Folk,pic=k=>!!(F&&C.FID[k]&&F.faceOK(C.FID[k]));
function open(lines,cb){if(F)for(const l of lines)if(C.FID[l[0]])F.need(C.FID[l[0]]);q=lines;at=0;t0=born=api.now()+(api.calm?0:180);done=cb||null;said=0;lastWho={};side(q[0][0])}
const side=k=>{if(!(k in lastWho)){const n=Object.keys(lastWho).length;lastWho[k]={s:n%2?1:-1,t:api.now(),pic:pic(k)}}return lastWho[k]};
function end(){const f=done;q=null;done=null;if(f)f()}
function tap(){if(!q)return;if(api.now()<born)return;if(!full()){t0=-1e9;return}if(++at>=q.length){at=q.length-1;end();return}t0=api.now();said=0;side(q[at][0]);api.snd('tap')}
function talk(g,now){const d=dim(),{w,h}=d,line=q[at],[who,mood,text]=line,a=out((now-born+180)/260);V.buttons.length=0;g.save();g.scale(d.u,d.u);
 const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,`rgba(30,26,60,${.22*a})`);gr.addColorStop(1,`rgba(30,26,60,${.62*a})`);g.fillStyle=gr;g.fillRect(0,0,w,h);
 const bw=Math.min(w-20,d.wide?680:430),bh=d.wide?128:150,bx=(w-bw)/2,by=h-bh-(d.wide?14:20)+(1-a)*60,z=d.wide?19:19.5,sc=Math.min((by+bh*.3-20)/112,d.wide?3.9:3.7),n=Object.keys(lastWho).length;
 for(const k of Object.keys(lastWho).sort((p,r)=>(p===who)-(r===who))){const o=lastWho[k],me=k===who,e=api.calm?1:back((now-o.t)/420),X=w/2+o.s*(n>1?Math.min(bw*.27,150):Math.min(bw*.16,d.wide?190:62))*1,hopT=(now-t0)/260,hop=me&&hopT>0&&hopT<1&&!api.calm?Math.sin(hopT*Math.PI)*7:0;if(!o.pic&&C.ANI[k]&&pic(k))o.pic=1;g.save();if(o.pic){const hB=Math.min((by-(d.wide?18:72))*.95,d.wide?330:356)*(n>1?.9:1),K2=hB/664*(C.ANI[k]?1.12:1),br=api.calm?1:1+Math.sin(now/620)*.005;g.translate(X+o.s*(1-e)*140,by+(k==='hu'?31:18)-hop);const S=me?1:.95;g.scale(S,S*br);g.globalAlpha=cl(e*1.4);F.big(g,C.FID[k],me?mood:'smile',K2,-o.s,{now,talk:me&&!full()});if(!me){}}else{g.translate(X+o.s*(1-e)*140,by+bh*.42-hop);const S=sc*(me?1:.93);g.scale(S,S*(1+(api.calm?0:Math.sin(now/620)*.006)));g.globalAlpha=cl(e*1.4);C.stand(g,k,me?(mood==='talk'&&full()?'smile':mood):'smile',now/1000,{d:-o.s});}g.restore();
  if(!me){}}
 g.globalAlpha=a;A.rr(g,bx,by+6,bw,bh,24);g.fillStyle='rgba(40,24,50,.35)';g.fill();A.rr(g,bx,by,bw,bh,24);g.fillStyle='#fffaf0';g.fill();g.strokeStyle='#ffcb3f';g.lineWidth=3.5;g.stroke();A.rr(g,bx+7,by+7,bw-14,bh-14,18);g.strokeStyle='rgba(230,200,140,.55)';g.lineWidth=1.5;g.stroke();
 const nm=C.nameOf(who),nw=nm.length*20+34,s=lastWho[who].s,nx=s<0?bx+20:bx+bw-20-nw;A.rr(g,nx,by-19,nw,38,19);g.fillStyle='#ef6d5a';g.fill();g.strokeStyle='#fff';g.lineWidth=3;g.stroke();K.text(g,nm,nx+nw/2,by+.5,20,'#fff','center');
 const L2=wrap(g,text,z,bw-48),c=Math.floor(Math.max(0,(now-t0)/1000*CPS));let left=c;L2.forEach((l,i)=>{if(left<=0)return;K.text(g,l.slice(0,left),bx+24,by+42+i*(z*1.52),z,INK);left-=l.length});if(c>said&&c<text.length){if(c%3===0&&c!==said)api.snd('talk',who);said=c}
 if(full()){const y=by+bh-20+(api.calm?0:Math.sin(now/180)*2.5);A.poly(g,[[bx+bw-36,y-6],[bx+bw-20,y-6],[bx+bw-28,y+4]]);g.fillStyle='#ef6d5a';g.fill()}if(q.length>1)for(let i=0;i<q.length;i++){A.circle(g,bx+26+i*13,by+bh-18,i===at?4:3);g.fillStyle=i===at?'#ef6d5a':'#e3cfa8';g.fill()}
 g.globalAlpha=1;pill(g,d,'skip',w-88-(d.wide?14:10),d.wide?14:16,88,42,'跳過',1,17);g.restore()}
let homeT=0;
const wiped=()=>!!store().seen.home;
function home(g,now){const d=dim(),{w,h}=d;if(!homeT)homeT=now;V.buttons.length=0;const T=(now-homeT)/1000,calm=api.calm,t=now/1000,by=d.wide?h-150:h-196;
 root.Title.draw(g,{W:d.W,H:d.H,wide:d.wide,by:by*d.u,dpr:api.dpr(),T,t,calm});g.save();g.scale(d.u,d.u);
 const run=api.running(),bw=250,L=d.wide?Math.max(26,Math.min(46,w*.03)):w/2-172,sx=d.wide?L:w/2-bw/2,pop=calm?1:1+Math.sin(t*3)*.012;g.save();g.translate(sx+bw/2,by+32);g.scale(pop,pop);g.translate(-sx-bw/2,-by-32);pill(g,d,'start',sx,by,bw,64,run||'開始',0,28);g.restore();const y2=by+(d.wide?78:80),gift=api.gifts()>0;
 const items=[['town','小鎮'],['album','圖鑑'],['gear','設定']],iw=d.wide?108:104,x0=d.wide?L:w/2-(iw*3+20)/2;items.forEach(([id,l],i)=>{const x=x0+i*(iw+10);pill(g,d,id,x,y2,iw,50,l,1,19);if(id==='town'&&gift||id==='album'&&store().fresh&&Object.keys(store().fresh).length){A.circle(g,x+iw-8,y2+4,9);g.fillStyle='#ef6d5a';g.fill();g.strokeStyle='#fff';g.lineWidth=2.5;g.stroke()}});
 {const n=api.stars(),m=api.starMax,W=112,x=d.wide?L+bw+12:w/2-W/2,y=d.wide?by+15:h-59;A.rr(g,x,y,W,34,17);g.fillStyle='rgba(255,250,240,.92)';g.fill();K.star(g,x+22,y+17,11,1);K.text(g,`${n} / ${m}`,x+64,y+18,18,INK,'center')}
 if(!wiped()&&!root.NOTALK){const u=calm?1:cl((T-.35)/1.7);if(u<1){const X=-120+(w+300)*ez(u);g.save();g.beginPath();g.moveTo(X,0);for(let y=0;y<=h;y+=20)g.lineTo(X+Math.sin(y/46)*26+Math.sin(y/19)*7,y);g.lineTo(w+40,h);g.lineTo(w+40,0);g.closePath();g.clip();g.fillStyle='#b9a58c';g.fillRect(0,0,w,h);{const st=74,nx=Math.ceil(w/st)+1,ny=Math.ceil(h/st)+1;for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const q=(i*7+j*13)%11/11;K.chip(g,(i*2+j+(q>.6?1:0))%3,i*st+(j%2)*37+(q-.5)*26-10,j*st+(q-.5)*30-6,66+q*34)}}g.restore();for(let i=0;i<26;i++){const y=i/25*h,x=X+Math.sin(y/46)*26;A.circle(g,x+Math.sin(i*2.1+T*9)*7,y,13+7*Math.sin(i*1.7));g.fillStyle=i%2?'#fff':'#dff3fb';g.fill()}g.save();g.translate(X+10,h*.5+Math.sin(T*9)*h*.3);g.scale(1.5,1.5);g.rotate(Math.sin(T*9)*.25);C.stand(g,'sponge','happy',0);g.restore();V.buttons.length=0}else{store().seen.home=1;api.write()}}
 K.text(g,'樂器錄音：Versilian Studios',d.wide?w-14:w/2,h-11,12,'rgba(58,60,40,.7)',d.wide?'right':'center');g.restore()}
let menu='',menuT=0;
const ROWS=[['走法','dia',['斜的也能走','只走直橫']]];
function panel(g,now){const d=dim(),{w,h}=d,inGame=menu==='pause',W=346,rows=ROWS.length,H=menu==='reset'?224:(inGame?196:70)+rows*50+(inGame?6:120),u=Math.min(1,(h-16)/H),e=api.calm?1:back((now-menuT)/260);V.buttons.length=0;g.save();g.scale(d.u,d.u);g.fillStyle='rgba(28,30,64,.5)';g.fillRect(0,0,w,h);const X=w/2-W/2*u,Y=(h-H*u)/2;
 const D={u:d.u*u},O=[X/u,Y/u];g.translate(X,Y+(1-e)*26);g.globalAlpha=cl(e);g.scale(u,u);const P=(id,x,y,a,b,l,t,z)=>{pill(g,D,id,x,y,a,b,l,t,z);const q=V.buttons[V.buttons.length-1];q.x+=X*d.u;q.y+=Y*d.u};
 A.rr(g,0,6,W,H,26);g.fillStyle='rgba(40,24,50,.35)';g.fill();A.rr(g,0,0,W,H,26);g.fillStyle='#fffaf0';g.fill();g.strokeStyle='#ffcb3f';g.lineWidth=3.5;g.stroke();let y=34;
 if(menu==='reset'){K.text(g,'真的要全部重來嗎？',W/2,40,23,INK,'center');K.text(g,`${api.stars()} 顆星星、小鎮和圖鑑都會清空`,W/2,76,16.5,SOFT,'center');K.text(g,'清掉以後，設定裡可以救回來一次',W/2,100,15,SOFT,'center');P('gear',22,132,146,54,'先不要',0,20);P('wipe',178,132,146,54,'全部重來',1,20);g.restore();return}
 K.text(g,inGame?'休息一下':'設定',W/2,y,24,INK,'center');y+=28;
 if(inGame){P('no',22,y,302,54,'繼續玩',0,23);y+=66;P('yes',22,y,146,48,'這條街重來',1,18);P('home',178,y,146,48,'回到首頁',1,18);y+=62}
 for(const [t,k,o] of ROWS){K.text(g,t,20,y+21,k==='thin'?14.5:17,SOFT);const v=store()[k];o.forEach((l,i)=>{const val=1-i,sel=v===val,x=102+i*115,id=k+val;A.rr(g,x,y,110,42,21);g.fillStyle=sel?'#ffd34f':'rgba(58,43,53,.07)';g.fill();g.strokeStyle=sel?'#b98a1e':'rgba(58,43,53,.25)';g.lineWidth=2;g.stroke();K.text(g,l,x+55,y+22,16,INK,'center');V.buttons.push({id,x:(X+x*u)*d.u,y:(Y+y*u)*d.u,w:110*u*d.u,h:42*u*d.u})});y+=50}
 if(!inGame){const old=api.hasOld();P('sound',22,y+4,146,46,api.sound()?'聲音：開':'聲音：關',1,17);P(old?'unwipe':'reset',178,y+4,146,46,old?'救回上次進度':'全部重來',1,17);y+=62;P('shutmenu',98,y,150,48,'好',0,21)}
 g.restore()}
return{open,tap,talk,home,panel,get on(){return!!q},skip(){if(q)end()},get lines(){return q},get menu(){return menu},set menu(v){if(v!==menu){menu=v;menuT=api.now()}},hurry(){if(!wiped())homeT-=900},rehome(){homeT=0},dim,pill}};
})(typeof window==='undefined'?module.exports:window);
