(function(root){'use strict';const L=root.Life,A=root.Art,C=L.CAST,by=id=>C.find(c=>c.id===id);
L.ST.d={...L.ST.a,line:1.05};
const WHO={
 0:{key:'tu',name:'阿土伯',job:'種菜的老鄰居',c:{id:'tubo',skin:'#f0b98f',hair:'#d9d4df',hs:'short',o:'#fff1c9',top:'shirt',low:'overall',p:'#5f8fc4',shoe:'#7a5238',item:'',face:'smile',broad:1.12,sc:1.02,straw:1}},
 1:{key:'mai',name:'麥師傅',job:'麵包店老闆',c:{...by('baker'),id:'baker'}},
 3:{key:'hu',name:'小虎',job:'常常遲到的小學生',c:{...by('boy'),id:'boy'}},
 4:{key:'zhu',name:'阿珠姨',job:'擺攤二十年',c:{id:'zhuyi',skin:'#ffd3b4',hair:'#7a3b4a',hs:'bun',o:'#ff8fa8',top:'shirt',low:'pants',p:'#7b5b9a',apron:'#ffd98a',shoe:'#c4573f',item:'corn',face:'smile',broad:1.06,sc:.98}}};
const KEY={};for(const k in WHO)KEY[WHO[k].key]=+k;
const headOf=c=>{const S=L.ST.d,hh=100*S.head*(c.kid?1.24:1),r=hh/2,legL=100-hh-30+4;return{r,w:r*S.hw,y:-legL-30-r*.86}};
const straw=(g,c)=>{const {r,w,y}=headOf(c),P=(f,fn)=>L.P(g,{line:1.05},f,fn);P('#f1edf4',L.poly([-w*.42,y+r*.5],[-w*.3,y+r*.24,0,y+r*.36],[w*.3,y+r*.24,w*.42,y+r*.5],[w*.2,y+r*.56,0,y+r*.46],[-w*.2,y+r*.56,-w*.42,y+r*.5]));P('#e8b860',L.ell(0,y-r*.52,w*1.75,r*.36));P('#f5cf7c',L.poly([-w*.95,y-r*.58],[-w*.9,y-r*1.5,0,y-r*1.52],[w*.9,y-r*1.5,w*.95,y-r*.58],[0,y-r*.38,-w*.95,y-r*.58]));P('#e2574c',L.poly([-w*.97,y-r*.62],[0,y-r*.4,w*.97,y-r*.62],[w*.95,y-r*.84],[0,y-r*.62,-w*.95,y-r*.84]))};
const corn=(g,c,t)=>{const s=c.sc;g.save();g.translate(19.5,-47);g.rotate(.25+Math.sin(t*2)*.05);const P=(f,fn)=>L.P(g,{line:1.05},f,fn);P('#c98a5a',q=>q.roundRect(-1.1,2,2.2,12,1));P('#8ed36a',L.poly([-4.4,4],[-6,-4,-2,-8],[2,-8],[6,-4,4.4,4]));P('#ffcf4a',L.ell(0,-6,3.8,8.4));g.strokeStyle='rgba(200,130,30,.7)';g.lineWidth=.7;for(const y of[-11,-8,-5,-2]){g.beginPath();g.moveTo(-3,y);g.lineTo(3,y);g.stroke()}g.restore()};
const im={},want=k=>{const m=(root.PICS||{})[k];if(!m||!root.Image)return null;if(!im[k]){im[k]={};const q=new root.Image();q.onload=()=>{im[k].q=q};q.src=(root.PICBASE||'')+m.f}return im[k].q||null};
const FID={tu:'tu',mai:'mai',hu:'hu',zhu:'zhu',shiba:'shiba',cat:'cat',tux:'tux',tit:'tit',duck:'duck',squirrel:'squirrel'},ANI={shiba:'豆豆',cat:'小橘',tux:'襪子',tit:'啾啾',duck:'阿呱',squirrel:'栗子'},POSE={cat:['sleep','stretch','sit'],shiba:['sit','bow','run'],tux:['sneak','scared','walk'],tit:['talk','look','fly'],duck:['nap','flap','walk'],squirrel:['eat','up','run']};
const stand=(g,id,mood,t,o={})=>{if(root.Folk&&FID[id]&&root.Folk.stand(g,FID[id],118,o.d||1))return;if(ANI[id])return;if(id==='sponge'){g.save();g.translate(0,-34-Math.abs(Math.sin(t*2.6))*3);g.scale(78,78);g.rotate(Math.sin(t*1.7)*.05);A.sponge(g,0,0,mood==='happy'?1:0);g.restore();return}
 const w=WHO[KEY[id]],pic=want(`t_${id}_${mood}`)||want('t_'+id);if(pic){const h=(o.tall||104)*w.c.sc;g.drawImage(pic,-pic.width/pic.height*h/2,-h,pic.width/pic.height*h,h);return}
 const c={...w.c,face:{smile:'smile',happy:'happy',wow:'wow',sad:'closed',talk:'open'}[mood]||w.c.face};if(c.straw||c.item==='corn')c.sc=1;const k=w.c.sc;g.save();if(c.sc===1)g.scale(k,k);L.tone(q=>q);const D=L.ST.d;L.person(g,c,'d',{t,d:o.d||1,walk:0,wave:mood==='happy'});if(c.straw)straw(g,c);if(c.item==='corn')corn(g,c,t);g.restore()};
const bust=(g,id,on=1)=>{const w=WHO[id];g.save();g.beginPath();g.arc(0,0,.5,0,7);g.fillStyle=on?'#ffe6c4':'#e8d9bf';g.fill();g.clip();const c={...w.c,sc:1},h=headOf(c),tall=c.straw||c.id==='baker',z=(tall?.3:.37)/h.r;g.translate(0,tall?.17:.1);g.scale(z,z);g.translate(0,-h.y);L.tone(q=>q);L.person(g,{...c,item:'',face:'smile'},'d',{t:1.4,d:1});if(c.straw)straw(g,c);g.restore()};
const T={
 pro:[['sponge','happy','嗨！我是海綿，大家都叫我綿綿。'],['sponge','smile','這裡以前是很熱鬧的小鎮，後來沒有人打掃，灰塵就越積越厚了。'],['sponge','happy','按住同一種髒污，一口氣滑過去。擦乾淨的地方，會長出房子喔！']],
 w00:[['tu','wow','哎呀，好久沒有人來了。我是阿土伯，在這裡種了一輩子的菜。'],['tu','smile','四間一樣的房子靠在一起，就很像一個家了。你可以幫我蓋看看嗎？']],
 t00:[['tu','happy','有房子了！晚上終於看得到燈了，謝謝你。']],n00:[['tu','smile','有這些房子就很好了，我們慢慢來。']],
 w01:[['mai','happy','你好！我是做麵包的麥師傅，聽說這裡有人住了，我就推著烤箱來了。'],['mai','talk','要是有 4 座大樓，我的麵包就不怕賣不完啦！']],
 t01:[['mai','happy','好多鄰居！第一爐麵包，當然先送給你。']],n01:[['mai','smile','客人還不多，可是每一位都笑咪咪的，這樣也很好。']],
 w02:[['zhu','talk','我是阿珠姨，我最喜歡乾乾淨淨的街道。'],['zhu','smile','最後一次大掃除，髒污剩 5 格以下的話，今晚我請大家吃宵夜！']],
 t02:[['zhu','happy','亮晶晶的！來來來，宵夜都坐下來吃。'],['tu','happy','我好久沒有看到這條街這麼亮了。']],n02:[['zhu','smile','還有一點灰，沒關係，下次我們一起拿掃把。']],
 w10:[['hu','sad','我是小虎。我家離學校好遠，每天都遲到……'],['hu','talk','這條街如果有人住，說不定學校就會搬過來！你先蓋一塊 2x2，好不好？']],
 t10:[['hu','happy','真的有人搬來了！我明天要跟全班說！']],n10:[['hu','smile','已經有房子了耶，學校應該快來了吧？']],
 w11:[['hu','talk','老師說，同學要先有地方住，學校才開得成。先蓋滿 3 座大樓！'],['hu','happy','然後兩格屋、兩格園排成一塊，就會變成學校。拜託拜託！']],
 t11:[['hu','happy','學校蓋好了！我以後走路就能上學，再也不會遲到了！']],m11:[['hu','smile','同學都搬來了！等一下在城市裡，還可以蓋學校喔。']],n11:[['hu','smile','沒關係，我明天早一點起床就好。']],
 w12:[['zhu','talk','小朋友下課都會跑來跑去，地上乾淨才不會滑倒。'],['zhu','smile','大掃除以後，髒污剩 3 格以下，好不好？']],
 t12:[['zhu','happy','乾淨到可以在地上打滾了！小虎，不是叫你真的滾！'],['shiba','happy','汪！（那我可以滾嗎？）','shiba']],n12:[['zhu','smile','差一點點而已，我先幫小朋友把鞋帶綁緊。']],
 w20:[['zhu','smile','我擺攤二十年，一直想要有一條自己的夜市街。'],['zhu','talk','先幫我整理出一塊 2x2，我才有地方放鍋子。']],
 t20:[['zhu','happy','鍋子放得下了！今天先煮一鍋甜湯。']],n20:[['zhu','smile','鍋子先放門口，擠一擠也可以。']],
 w21:[['zhu','talk','煤擦掉會變成小店喔。公寓、公園、市場各蓋一座，才有人來逛。'],['zhu','happy','再把兩格店、兩格園排成一塊，夜市就開張了！']],
 t21:[['zhu','happy','燈都亮了！你看，連巷口的貓都來排隊。']],m21:[['zhu','smile','有人住、有得逛了！等一下在城市裡，還可以蓋夜市喔。']],n21:[['zhu','smile','生意要慢慢做，我不急。']],
 w22:[['mai','smile','夜市的客人一多，地上就容易髒，阿珠姨不好意思開口。'],['mai','talk','我來幫她問一聲：最後的大掃除，髒污剩 3 格以下可以嗎？']],
 t22:[['mai','happy','乾乾淨淨的夜市，麵包跟烤玉米都更香了！'],['zhu','happy','有你在，這座小鎮又活過來了。謝謝你！'],['tux','smile','喵。（巡邏完畢。大家晚安。）','tux']],n22:[['mai','smile','沒關係，收攤以後我們一起掃。']],
 acat:[['cat','smile','喵。（這裡的窗台曬得到太陽。好，我住下了。）'],['mai','happy','牠一直看著我的麵包……好啦，分你一小塊。'],['cat','happy','喵嗚。（算你識相。）']],
 ashiba:[['shiba','happy','汪！汪汪！（下課了嗎？球呢？球在哪裡？）'],['hu','happy','豆豆！你怎麼知道我的學校在這裡！']],
 atux:[['tux','smile','……（巡邏中。這條街我看過了，沒有問題。）'],['zhu','happy','襪子，辛苦你了。來，這條小魚給你。'],['tux','wow','喵！（咳，沒有，我沒有很高興。）']],
 atit:[['tit','smile','啾啾啾！（你們聽說了嗎？這裡種了好多花！）'],['tit','happy','啾！（我已經跟隔壁街的大家都說了！）']],
 aduck:[['duck','wow','呱！（有池塘！）'],['duck','happy','呱、呱。（我走得慢，你們先走，我等一下就到。）']],
 asquirrel:[['squirrel','wow','吱！（好大的樹！我的橡果可以藏這裡嗎？）'],['squirrel','sad','吱……（等一下，我上一顆藏在哪裡？）'],['tu','smile','在你手上啦。']]};
const PAL={cat:[['cat','smile','喵。（你擋到我的太陽了。）'],['cat','happy','呼嚕嚕……（摸這裡，對，就是這裡。）'],['cat','wow','喵？（今天的麵包怎麼還沒烤好？）']],
 shiba:[['shiba','happy','汪！（再丟一次！再一次就好！）'],['shiba','wow','汪？（你剛剛說散步嗎？）'],['shiba','sad','嗚……（球滾到大樓下面了。）']],
 tux:[['tux','smile','……（東邊沒事，西邊也沒事。）'],['tux','wow','喵！（不要突然放煙火！）'],['tux','happy','喵。（小魚很好。今天的巡邏很值得。）']],
 tit:[['tit','smile','啾！（頭條新聞！麥師傅今天穿新圍裙！）'],['tit','wow','啾啾！（真的嗎？我馬上去跟大家說！）'],['tit','sad','啾……（下雨天，開會只有我一個人來。）']],
 duck:[['duck','happy','呱！（水很涼，你要不要下來？）'],['duck','smile','呱。（慢慢走，花才看得清楚。）'],['duck','sad','呱……（我又睡過頭了嗎？）']],
 squirrel:[['squirrel','happy','吱吱！（找到了！在我嘴巴裡！）'],['squirrel','smile','吱。（噓，不要說出去，第三棵樹下面。）'],['squirrel','sad','吱……（第三棵樹，是從哪邊數？）']]};
const MOVE=[{pet:'tit',name:'麻雀啾啾',h:'21',n:5,wish:'蓋過 5 座花園，啾啾就搬來',home:'花園'},{pet:'duck',name:'鴨子阿呱',h:'22',n:1,wish:'蓋一座公園，阿呱就搬來',home:'公園的池塘'},{pet:'squirrel',name:'松鼠栗子',h:'23',n:1,wish:'蓋一座中央公園，栗子就搬來',home:'中央公園'}];
const MARK={
 school:['小虎以前要翻過兩座山去上學。','現在只要走三分鐘，他還是常常遲到，','因為要先繞去跟柴犬豆豆打招呼。'],
 night:['開張那天下著小雨，整條街的人','都撐著傘來排隊買烤玉米。','阿珠姨說，那是她看過最漂亮的燈。'],
 station:['以前的火車，都不停這一站。'],pier:['聽說港邊的燈，一直都還亮著。'],spring:['冬天早上，地上會冒出暖暖的白煙。'],ferry:['船上賣的芒果，總是比較甜。'],library:['有一隻貓，每天都在顧書架。'],theatre:['舞台的布幕，還收在阿土伯的倉庫裡。'],gallery:['秋天的葉子，本來就像一幅畫。'],boat:['船上的每一盞燈，都是一個願望。']};
const RECIPE={school:[1,2],night:[0,2],station:[0,1],pier:[1,3],spring:[2,3],ferry:[0,3],library:[1,4],theatre:[0,4],gallery:[2,4],boat:[3,4]};
const HOUSE={'01':['小店','從煤開始擦'],'11':['小屋','從泥開始擦'],'21':['花園','從苔開始擦'],'02':['市場','四格店排成 2x2'],'12':['公寓','四格屋排成 2x2'],'22':['公園','四格園排成 2x2'],'03':['百貨大樓','九格店排成 3x3'],'13':['摩天樓','九格屋排成 3x3'],'23':['中央公園','九格園排成 3x3']};
const HOUSEY={'01':'門口的鈴鐺一響，就是有客人來了。','11':'窗台上常常有貓在睡午覺。','21':'每天早上，麻雀會來這裡開會。','02':'老闆們最喜歡比誰的招牌亮。','12':'晚餐時間，整棟樓都是飯菜香。','22':'池塘裡的鴨子，認得每一位鄰居。','03':'頂樓的時鐘，永遠快五分鐘。','13':'從最上面，看得到隔壁那條街。','23':'下雨過後，草地會有彩虹的味道。'};
const PET={cat:['橘貓小橘','聞到麵包香就跟來的。','每天早上七點，準時坐在烤箱旁邊。'],shiba:['柴犬豆豆','放學時間會在校門口等小虎。','最喜歡的東西是球，第二喜歡的還是球。'],tux:['黑白貓襪子','四隻腳都像穿了白襪子。','夜市收攤以後，牠負責巡邏。'],tit:['麻雀啾啾','花開了就飛來報消息。','每天早上開會，主席是牠自己。'],duck:['鴨子阿呱','看到池塘就不走了。','午覺睡得很熟，要叫三次才會醒。'],squirrel:['松鼠栗子','住在最高的那棵樹上。','藏了好多橡果，忘了一半在哪裡。']};
const GIFT=[{id:'bed',n:2,name:'花圃',who:'tu',line:'這些花是我種的，路過的人都會笑一下。'},{id:'lamp',n:4,name:'彩色燈串',who:'mai',line:'晚上收店回家，看到這些燈就不覺得累了。'},{id:'fount',n:6,name:'噴水池',who:'hu',line:'我跟豆豆說好了，夏天要在這裡玩水！'},{id:'wheel',n:9,name:'摩天輪',who:'zhu',line:'坐到最高的地方，看得到你擦亮的每一條街。'}];
const gift=(g,id,t=0)=>{const P=(f,fn,w=3)=>{g.beginPath();fn(g);g.fillStyle=f;g.fill();g.strokeStyle='#5a3345';g.lineWidth=w;g.lineJoin=g.lineCap='round';g.stroke()},E=(x,y,a,b)=>q=>q.ellipse(x,y,a,b||a,0,0,7),R=(x,y,w,h,k)=>q=>q.roundRect(x,y,w,h,k),COL=['#ff8fa8','#ffd34f','#ffffff','#c79bff','#ff9d5c'];
 if(id==='bed'){P('#8ed36a',R(-42,-20,84,16,8));[-32,-16,0,16,32].forEach((x,i)=>{const s=Math.sin(t*1.6+i)*1.6,y=-30-(i%2)*9;g.strokeStyle='#4f9d56';g.lineWidth=3.4;g.beginPath();g.moveTo(x,-14);g.quadraticCurveTo(x,y+8,x+s,y);g.stroke();for(let k=0;k<5;k++){const a=k*1.257+.3;P(COL[i],E(x+s+Math.cos(a)*6,y+Math.sin(a)*6,4.8),1.6)}P(i===1?'#ff9d5c':'#ffe46b',E(x+s,y,3.8),1.4)});P('#d99a63',R(-45,-15,90,15,6));for(const x of[-22,0,22]){g.beginPath();g.moveTo(x,-13);g.lineTo(x,-3);g.lineWidth=2;g.stroke()}return}
 if(id==='lamp'){for(const x of[-38,38]){P('#8a6a9a',R(x-3,-70,6,70,3),2.6);P('#8a6a9a',R(x-8,-6,16,7,3),2.6)}for(const [y,sag] of[[-68,22],[-52,20]]){g.strokeStyle='#5a3345';g.lineWidth=2.4;g.beginPath();g.moveTo(-38,y);g.quadraticCurveTo(0,y+sag*2,38,y);g.stroke();for(let i=1;i<6;i++){const u=i/6,x=-38+76*u,Y=y+sag*4*u*(1-u),on=.65+.35*Math.sin(t*3+i*1.3+y);g.globalAlpha=.38*on;g.fillStyle='#ffe27a';g.beginPath();g.arc(x,Y+6,11,0,7);g.fill();g.globalAlpha=1;P(COL[(i+(y<-60?0:2))%5]==='#ffffff'?'#7fd6ff':COL[(i+(y<-60?0:2))%5],E(x,Y+6,4.8,6),1.8)}}return}
 if(id==='fount'){P('#e9dfef',E(0,-10,44,13));P('#7fd6ff',E(0,-13,36,8),2);P('#e9dfef',R(-6,-44,12,32,4));P('#e9dfef',E(0,-44,21,7));P('#7fd6ff',E(0,-46,15,3.6),1.6);g.strokeStyle='#bdeeff';g.lineWidth=4;for(const d of[-1,1])for(const k of[1,.55]){g.beginPath();g.moveTo(0,-60);g.quadraticCurveTo(d*15*k,-76-Math.sin(t*4)*2,d*29*k,-18);g.stroke()}for(let i=0;i<8;i++){const u=((t*.9+i/8)%1+1)%1,d=i%2?1:-1;g.fillStyle='#fff';g.beginPath();g.arc(d*30*u*(i%3?1:.6),-66+u*u*50-Math.sin(u*3.14)*12,2.6,0,7);g.fill()}return}
 const cy=-56,r=36,a0=t*.35;P('#8a6a9a',q=>{q.moveTo(-3,cy);q.lineTo(-27,0);q.lineTo(-19,0);q.lineTo(0,cy+12);q.lineTo(19,0);q.lineTo(27,0);q.lineTo(3,cy);q.closePath()},2.6);g.strokeStyle='#5a3345';g.lineWidth=7;g.beginPath();g.arc(0,cy,r,0,7);g.stroke();g.strokeStyle='#ffb3c4';g.lineWidth=3.6;g.beginPath();g.arc(0,cy,r,0,7);g.stroke();for(let i=0;i<8;i++){const a=a0+i*.785;g.strokeStyle='#ffd98a';g.lineWidth=2.6;g.beginPath();g.moveTo(0,cy);g.lineTo(Math.cos(a)*r,cy+Math.sin(a)*r);g.stroke()}for(let i=0;i<8;i++){const a=a0+i*.785,x=Math.cos(a)*r,y=cy+Math.sin(a)*r;P(['#ff8fa8','#ffd34f','#7fd6ff','#9be27a'][i%4],q=>{q.moveTo(x-7,y+1);q.quadraticCurveTo(x,y-9,x+7,y+1);q.lineTo(x+6,y+8);q.quadraticCurveTo(x,y+12,x-6,y+8);q.closePath()},1.9)}P('#ffd34f',E(0,cy,7));P('#d99a63',R(-32,-5,64,7,3))};
root.Cast={gift,WHO,KEY,T,MARK,RECIPE,HOUSE,HOUSEY,PET,GIFT,stand,bust,headOf,FID,ANI,POSE,PAL,MOVE,nameOf:k=>k==='sponge'?'綿綿':ANI[k]?ANI[k]:WHO[KEY[k]].name};
})(typeof window==='undefined'?module.exports:window);
