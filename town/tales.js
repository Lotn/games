(function(root){'use strict';const C=root.Cast,L=root.Life,by=(i,o)=>({...L.CAST[i%L.CAST.length],...o});
Object.assign(C.WHO,{
 5:{key:'camera',name:'晴晴',job:'走到哪拍到哪',line:'「再擦亮一點，再拍一張！」',hi:'「這條街，我每天都要拍一張！」',c:by(5,{})},
 6:{key:'granny',name:'銀花奶奶',job:'最記得以前的慶典',line:'「燈一亮，我就又變年輕了。」',hi:'「我把以前的燈籠都帶來了。」',c:by(3,{})},
 7:{key:'cafe',name:'阿澤',job:'手上永遠有一杯咖啡',line:'「看海配咖啡，剛剛好。」',hi:'「早上的第一杯，請你喝。」',c:by(4,{})},
 8:{key:'garden',name:'小菊',job:'花店的女兒',line:'「每一朵花，我都取了名字。」',hi:'「我幫你把門口也種滿花！」',c:by(1,{})},
 9:{key:'icecream',name:'糖糖',job:'冰淇淋小隊長',line:'「今天是草莓口味的日子！」',hi:'「我搬來了！冰淇淋也搬來了！」',c:by(6,{})},
 10:{key:'music',name:'小音',job:'把聲音收集成歌',line:'「你聽，小鎮自己會唱歌。」',hi:'「這條街的聲音，我想寫成一首歌。」',c:by(2,{})},
 11:{key:'book',name:'小書',job:'圖書館員',line:'「借書不用錢，還書送書籤。」',hi:'「三大箱書，終於有家了！」',c:by(0,{})},
 12:{key:'reader',name:'石爺爺',job:'一天讀完一本書',line:'「這座小鎮，比書還好看。」',hi:'「這條街真安靜，我喜歡。」',c:by(7,{})},
 13:{key:'sketch',name:'阿原',job:'畫畫的人',line:'「我把你也畫進去了，在這裡。」',hi:'「這裡的每個角落，我都想畫。」',c:by(4,{})},
 14:{key:'bouquet',name:'小晚',job:'替每一盞燈取名字',line:'「晚安，第一百盞燈。」',hi:'「這束花，送給點亮小鎮的人。」',c:by(2,{})},
 15:{key:'cello',name:'阿弦',job:'拉大提琴的人',line:'「最後一個音，留給星星。」',hi:'「今天晚上，請大家坐近一點。」',c:by(5,{})}});
for(const k in C.WHO){C.KEY[C.WHO[k].key]=+k;C.FID[C.WHO[k].key]=C.WHO[k].key}
Object.assign(C.WHO[0],{line:'「荒地變成這樣，我作夢都會笑！」'});Object.assign(C.WHO[1],{line:'「第一爐麵包，先送給你！」'});Object.assign(C.WHO[3],{line:'「我今天沒有遲到喔！」'});Object.assign(C.WHO[4],{at:[2,1],line:'「晚上來吃烤玉米，我請客！」'});
const V='sponge';Object.assign(C.T,{
 w30:[['camera','happy','別動別動……好，拍到了！我是晴晴，專門拍街道的照片。'],['camera','talk','我想拍一張很長很長的街。你可以一筆就擦掉 5 格嗎？']],
 t30:[['camera','happy','哇，剛剛那一筆好漂亮，我連拍了十張！']],n30:[['camera','smile','短短的也很可愛，我先拍局部的。']],
 w31:[['camera','talk','聽說這裡以前有火車，可是沒有人上下車，它就不停了。'],['camera','smile','先蓋滿 3 座大樓吧。再把兩格店、兩格屋排成一塊，車站就回來了！']],
 t31:[['camera','wow','嗚嗚——你聽，是火車！它真的停下來了！'],['hu','happy','我要坐第一節！不對，我要坐最後一節！']],m31:[['camera','smile','人都到齊了，就差一座車站。等一下在城市裡也可以蓋喔。']],n31:[['camera','smile','沒關係，好照片本來就要慢慢等。']],
 w32:[['hu','happy','我坐過火車了！可是火車開太快，我找不到我們的小鎮在哪裡。'],['hu','talk','如果有一座超級高的大樓，我從很遠的地方就看得到了！']],
 t32:[['hu','wow','看到了看到了！最高的那一座就是我們家旁邊！']],n32:[['hu','smile','那我就坐慢一點的火車，慢慢找。']],
 b5:[['camera','happy','我把行李搬來了！雖然裡面全都是相機。'],['cat','smile','喵。（拍我的時候，記得拍左邊。）','cat']],
 w40:[['granny','smile','你好呀。我是銀花，以前每一年的慶典，我都站在最前面。'],['granny','sad','後來人搬走了，燈也收起來了……先幫我擦出一塊 2x2，讓大家有地方坐，好嗎？']],
 t40:[['granny','happy','坐得下了！來，這個位子留給你。']],n40:[['granny','smile','不急，我帶了小板凳。']],
 w41:[['granny','talk','要辦慶典，得先把大家找回來。先蓋滿 3 座大樓吧。'],['granny','happy','這條街可以蓋夜市，也可以蓋車站。兩座都蓋，那就太熱鬧了！']],
 t41:[['granny','happy','燈亮起來了……跟我年輕的時候一模一樣。'],['zhu','happy','奶奶，今天的烤玉米算我的！']],m41:[['granny','smile','人都回來了！夜市和車站，等一下在城市裡慢慢蓋。']],n41:[['granny','smile','慢慢來，慶典等了這麼多年，不差這一會兒。']],
 w42:[['zhu','talk','遠一點的客人，要坐火車才來得了我的攤子。'],['zhu','happy','夜市跟車站都蓋好，今年的慶典就圓滿了！這條街比較難，慢慢排沒關係。']],
 t42:[['zhu','happy','你聽，火車的聲音跟鑼鼓的聲音混在一起了！'],['granny','happy','謝謝你，孩子。這是我看過最好的慶典。']],n42:[['zhu','smile','蓋好一座也很棒了！剩下的，明年再一起辦。']],
 b6:[['granny','smile','我搬來囉。這一盞燈籠比你的年紀還要大呢。'],['hu','wow','奶奶，我可以幫忙點燈嗎？']],
 w50:[['cafe','smile','嗨，我是阿澤。你有沒有聞到？是海的味道。'],['cafe','talk','我想找一個可以看海的地方。先幫我整理出一塊 2x2 吧。']],
 t50:[['cafe','happy','這個角落真好。我的椅子要放在這裡。']],n50:[['cafe','smile','站著看海也不錯，咖啡比較不會打翻。']],
 w51:[['cafe','wow','地上怎麼都是水？……啊，原來是海水跑進來了。'],['cafe','happy','積水擦掉會變成船屋！四間船屋就是水上樂園，先蓋一座吧。'],['cafe','talk','再把兩格屋、兩格船屋排成一塊，碼頭就回來了。']],
 t51:[['cafe','happy','燈塔亮了！晚上回家的船，再也不會迷路。']],m51:[['cafe','smile','滑水道好長！碼頭等一下在城市裡也能蓋。']],n51:[['cafe','smile','船先停在旁邊，它們說不急。']],
 w52:[['tu','smile','這裡的風真舒服，就是沙子多了一點。'],['tu','talk','最後大掃除的時候，髒污剩 4 格以下，好不好？']],
 t52:[['tu','happy','乾乾淨淨！我可以在海邊種番茄了。'],['cafe','wow','阿土伯，番茄可以加在咖啡裡嗎？……不行喔。']],n52:[['tu','smile','沙子就讓它留一點，看起來才像海邊嘛。']],
 b7:[['cafe','happy','我搬到燈塔旁邊了。以後每天早上，都有咖啡的香味。'],['duck','happy','呱！（我是來看船的！）','duck']],
 w60:[['garden','happy','你好！我是小菊，我家是開花店的。'],['garden','talk','你摸摸看，地上暖暖的！一筆擦掉 5 格，讓熱氣跑出來吧！']],
 t60:[['garden','happy','冒煙了冒煙了！我的花也在伸懶腰！']],n60:[['garden','smile','慢慢擦也好，泥土才不會嚇一跳。']],
 w61:[['garden','talk','泡溫泉的時候，一抬頭就要看得到花。先蓋一座公園吧！'],['garden','happy','再把兩格園、兩格船屋排成一塊，溫泉就會冒出來。']],
 t61:[['garden','happy','好舒服喔……我可以泡到明天早上嗎？'],['tu','smile','會皺掉喔，像我一樣。']],m61:[['garden','smile','公園好香！溫泉等一下在城市裡也能蓋。']],n61:[['garden','smile','我先泡泡腳，也很舒服。']],
 w62:[['mai','smile','泡完湯的客人都說肚子好餓，我一個人烤不完了！'],['mai','talk','幫我蓋一座 3x3 的大樓吧，我想把店開到最上面一層。']],
 t62:[['mai','happy','從這麼高的地方丟麵包下去……開玩笑的，我會用電梯。']],n62:[['mai','smile','那我就多烤兩爐，沒問題的！']],
 b8:[['garden','happy','我把整間花店都搬來了！這一朵叫小圓，這一朵叫大圓。'],['tit','happy','啾啾！（我可以住在大圓旁邊嗎？）','tit']],
 w70:[['icecream','happy','我是糖糖！我今天六歲……又三個月！'],['icecream','talk','我想在船上吃冰淇淋！你先蓋一塊 2x2，我坐在那裡等船。']],
 t70:[['icecream','happy','有地方坐了！我的冰淇淋，分你一口，只有一口喔。']],n70:[['icecream','happy','我可以坐在你的海綿上面嗎？軟軟的！'],[V,'wow','咦？我、我是洗東西的啦！']],
 w71:[['icecream','talk','船上要有賣吃的，要有人住，還要有滑水道！三種大樓都要！'],['icecream','happy','然後兩格店、兩格船屋排成一塊，水上市集就開船了！']],
 t71:[['icecream','happy','船上有芒果！有鳳梨！有冰淇淋！我要全部都買！'],['zhu','smile','糖糖，先把手上的吃完，它在滴了。']],m71:[['icecream','happy','都蓋好了！市集的船，等一下在城市裡也可以叫過來！']],n71:[['icecream','smile','那我先用紙摺一艘船。']],
 w72:[['zhu','talk','水邊最怕垃圾掉進去，魚會不開心。'],['zhu','smile','最後大掃除，髒污剩 6 格以下，我們就算過關！']],
 t72:[['zhu','happy','水清得看得到魚！魚也看得到我們！']],n72:[['zhu','smile','沒關係，我拿網子撈一撈就好。']],
 b9:[['icecream','happy','我搬來了！我的房間是草莓色的！'],['shiba','happy','汪！（草莓？可以吃嗎？）','shiba'],['icecream','talk','不行，那是牆壁！']],
 w80:[['music','smile','噓……你聽。這裡的海浪，是三拍子的。'],['music','talk','我是小音。幫我一筆擦掉 5 格，我想把那個聲音錄下來。']],
 t80:[['music','happy','錄到了！刷——好像浪打上來的聲音。']],n80:[['music','smile','短短的也很好聽，可以當鼓聲。']],
 w81:[['music','talk','這片海灣很漂亮，可是太安靜了，安靜到有一點寂寞。'],['music','smile','先蓋滿 3 座大樓。這裡可以蓋碼頭，也可以蓋溫泉喔。']],
 t81:[['music','happy','有人在笑，有人在唱歌……這一段，我要放在副歌。']],m81:[['music','smile','有聲音了。碼頭和溫泉，等一下在城市裡慢慢蓋。']],n81:[['music','smile','安靜一點也好，聽得到月亮的聲音。']],
 w82:[['cafe','smile','小音說，今天晚上的月亮會剛好掛在燈塔上面。'],['cafe','talk','看完船燈再泡溫泉，太完美了。碼頭跟溫泉，兩座都蓋起來吧！']],
 t82:[['cafe','happy','你看，月亮、燈塔、還有熱呼呼的白煙。'],['music','happy','這首歌的名字，就叫「月光灣」。']],n82:[['cafe','smile','有一座也很好了，月亮不挑地方的。']],
 b10:[['music','happy','我搬來了。以後你擦街道的聲音，我都會錄起來。'],['tux','wow','喵！（那我偷吃小魚的聲音呢！）','tux']],
 w90:[['book','smile','請問……這裡可以放書嗎？我有三大箱，好重喔。'],['book','talk','我是小書。如果有一塊 2x2，我就可以先把箱子放下來了。']],
 t90:[['book','happy','呼——放下來了！第一本，借給你。']],n90:[['book','smile','那我先抱著，順便練手臂。']],
 w91:[['book','wow','好多落葉！不要丟掉，可以當書籤喔。'],['book','talk','落葉擦掉會變成畫室，四間畫室就是咖啡館。先蓋一座吧！'],['book','happy','再把兩格屋、兩格畫室排成一塊，就是我的圖書館了。']],
 t91:[['book','happy','屋頂是一本打開的書！我可以每天都住在故事裡面了！'],['hu','smile','有沒有……不用寫心得的書？']],m91:[['book','smile','咖啡館好香。圖書館等一下在城市裡也能蓋。']],n91:[['book','smile','那我先在樹下說故事給大家聽。']],
 w92:[['reader','smile','嗯，這一頁讀到一半，踩到葉子，沙沙沙的，又忘了讀到哪裡。'],['reader','talk','我姓石，叫我石爺爺就好。最後髒污剩 5 格以下，我就能好好讀完了。']],
 t92:[['reader','happy','真安靜。……好，這一本，讀完了。'],['book','happy','石爺爺，下一本在這裡！']],n92:[['reader','smile','沙沙的聲音，聽久了也像在翻書。']],
 b11:[['book','happy','我搬來了！借書證已經幫你做好，你是第一號。'],['squirrel','wow','吱！（書架後面，可以藏橡果嗎？）','squirrel']],
 b12:[['reader','smile','我也搬來了。一把傘、一本書，行李就這樣。'],['granny','happy','哎呀，這不是老石嗎？慶典上打鼓的那位！'],['reader','wow','……銀花？你怎麼一點都沒變。']],
 wA0:[['sketch','wow','等一下！先不要掃！……好，我記住這個顏色了。'],['sketch','smile','我是阿原。你一筆擦掉 5 格，我就一筆畫完這條街。']],
 tA0:[['sketch','happy','我們兩個同時畫完了！你看，像不像？']],nA0:[['sketch','smile','畫畫就是這樣，一筆不夠，就再一筆。']],
 wA1:[['sketch','talk','這麼美的秋天，要有地方看戲，也要有地方看畫。'],['sketch','smile','先蓋滿 3 座大樓吧。店和畫室變成小劇場，園和畫室變成美術館。']],
 tA1:[['sketch','happy','我的畫掛在牆上了！旁邊就是真的楓樹，分不出來吧？']],mA1:[['sketch','smile','顏色都到齊了。劇場和美術館，等一下在城市裡慢慢蓋。']],nA1:[['sketch','smile','那我先把畫掛在樹上，風會幫忙翻頁。']],
 wA2:[['music','talk','我寫了一首歌，可是還少了一些聲音，聽起來空空的。'],['music','smile','每蓋好一座大樓，就多一種聲音。大樓和地標一共 8 座，歌就完整了！']],
 tA2:[['music','happy','你聽，八座大樓一起唱！連隔壁街的襪子都在打拍子！'],['sketch','happy','這一幕，我畫下來了。']],nA2:[['music','smile','沒關係，我唱大聲一點。']],
 b13:[['sketch','happy','我搬來了。你家的門，可以借我畫一隻貓嗎？'],['cat','happy','喵嗚。（要畫帥一點。）','cat']],
 wB0:[['bouquet','smile','你終於走到這裡了。我是小晚，我在等第一百盞燈。'],['bouquet','talk','這是最後一條街。先幫我蓋一塊 2x2，讓第一盞燈有家可以回。']],
 tB0:[['bouquet','happy','亮了。這一盞，叫作「你好」。']],nB0:[['bouquet','smile','還暗暗的也沒關係，這樣才看得到星星。']],
 wB1:[['bouquet','talk','畫舫要停在最熱鬧的地方，岸上才有人揮手。三種大樓各蓋一座吧。'],['bouquet','happy','再把兩格船屋、兩格畫室排成一塊，畫舫就會開過來。']],
 tB1:[['bouquet','happy','船上的每一盞燈，都有人在許願。你也許一個吧。']],mB1:[['bouquet','smile','岸上好熱鬧。畫舫等一下在城市裡也會來。']],nB1:[['bouquet','smile','船在遠遠的地方等，它看得到這裡的光。']],
 wB2:[['cello','smile','我是阿弦。我背著琴走了好遠的路，就是想在這裡拉一首曲子。'],['cello','talk','五種髒污都到齊了。最後一次大掃除，剩 8 格以下，好嗎？'],[V,'happy','交給我們！一起把最後一條街擦得亮晶晶！']],
 tB2:[['cello','happy','每一戶的窗戶都打開了……那麼，我開始了。']],nB2:[['cello','smile','有一點灰，聲音反而更溫暖。請坐，我開始了。']],
 b14:[['bouquet','happy','我搬來了。這束花，要送給把燈一盞一盞點亮的你。']],
 b15:[['cello','happy','琴放下來了。這一次，我不走了。'],['music','happy','太好了！我們可以一起寫歌！']],
 fin:[['tu','wow','你還記得嗎？你來的那一天，這裡連一戶人家都沒有。'],['tu','happy','現在晚上往窗外看，每一條街都亮著燈。'],['camera','happy','大家靠近一點！來，看這裡——'],[V,'happy','三、二、一！'],['granny','happy','謝謝你，把我們的小鎮擦回來了。'],[V,'smile','還想再擦的話，隨時回來喔。每一條街，都還可以更亮一點！']]});
for(const k of Object.keys(C.T)){const m=/^([wtnm])([AB])(\d)$/.exec(k);if(m){C.T[m[1]+(m[2]==='A'?10:11)+m[3]]=C.T[k];delete C.T[k]}}
const say=(id,who,t)=>Object.assign(root.Art.MARKS[id],{who,say:t});say('station','晴晴','「火車來了！大家看鏡頭！」');say('pier','阿澤','「燈塔一亮，船就回家了。」');say('spring','小菊','「熱呼呼的，花也在笑！」');say('ferry','糖糖','「老闆，我要一船的芒果！」');say('library','小書','「噓……故事要開始了。」');say('theatre','阿原','「布幕拉開了，快坐好！」');say('gallery','阿原','「這一幅，畫的是你。」');say('boat','小晚','「每一盞燈，都是一個願望。」');
Object.assign(C.MARK,{station:['火車好多年沒有停在這一站了。','通車那天，晴晴拍了三百張照片，','每一張裡面，小虎都剛好閉著眼睛。'],pier:['阿澤每天傍晚都會來點燈。','有一艘小船總是最晚回來，','船上的人說，因為捨不得太早看到燈。'],spring:['冬天早上，地上會冒出暖暖的白煙。','池子裡的黃色小鴨，是小菊放的，','沒有人知道牠什麼時候變成了兩隻。'],ferry:['船上賣的芒果，總是比較甜。','糖糖說，因為有海浪幫忙搖一搖。','老闆說，因為糖糖每次都多拿一顆。'],library:['有一隻貓，每天都在顧書架。','借書的人要先摸摸牠，才能蓋章。','石爺爺已經借到第三百本了。'],theatre:['舞台的布幕，在阿土伯的倉庫裡','收了二十年，拿出來還是紅紅的。','第一場戲，演的就是這座小鎮。'],gallery:['秋天的葉子，本來就像一幅畫。','阿原把畫掛在樹和樹的中間，','所以每一天看到的，都不太一樣。'],boat:['船上的每一盞燈，都是一個願望。','小晚說，燈不會熄，','只是有些願望，已經實現了。']});
Object.assign(C.HOUSE,{'31':['船屋','從積水開始擦'],'41':['畫室','從落葉開始擦'],'32':['水上樂園','四格船屋排成 2x2'],'42':['咖啡館','四格畫室排成 2x2'],'33':['水族館','九格船屋排成 3x3'],'43':['音樂廳','九格畫室排成 3x3'],'03':['百貨公司','九格店排成 3x3']});
Object.assign(C.HOUSEY,{'31':'晚上會跟著水，輕輕地搖。','41':'門口的大鉛筆，真的可以寫字。','32':'滑下去的時候，要記得把手舉高。','42':'屋頂那杯咖啡，要喝三百年才喝得完。','33':'屋頂的鯨魚，中午十二點會噴水。','43':'下雨天，雨滴會在屋頂上打拍子。'});
C.GIFT.push({id:'swing',n:14,name:'花瓣鞦韆',who:'garden',line:'盪到最高的時候，聞得到每一種花。'},{id:'air',n:20,name:'熱氣球',who:'camera',line:'從天上拍下來，小鎮像一盒糖果！'},{id:'train',n:27,name:'小火車',who:'icecream',line:'下一站，是冰淇淋站！'},{id:'bow',n:36,name:'彩虹',who:'bouquet',line:'三十六顆星星，剛好可以搭成一座橋。'});
const g0=C.gift,INK='#5a3345';
C.gift=(g,id,t=0)=>{if(!['swing','air','train','bow'].includes(id))return g0(g,id,t);const P=(f,fn,w=3)=>{g.beginPath();fn(g);g.fillStyle=f;g.fill();if(w){g.strokeStyle=INK;g.lineWidth=w;g.lineJoin=g.lineCap='round';g.stroke()}},E=(x,y,a,b)=>q=>q.ellipse(x,y,a,b||a,0,0,7),R=(x,y,w,h,k)=>q=>q.roundRect(x,y,w,h,k),COL=['#ff8fa8','#ffd34f','#ffffff','#c79bff','#ff9d5c'];
 if(id==='swing'){for(const s of[-1,1])P('#d99a63',q=>{q.moveTo(s*34,0);q.lineTo(s*40,0);q.lineTo(s*31,-80);q.lineTo(s*25,-80);q.closePath()},2.6);P('#d99a63',R(-38,-86,76,8,4),2.6);for(let i=0;i<9;i++){const x=-36+i*9;P(i%2?'#8ed36a':COL[i%5],E(x,-84+Math.sin(i*1.7)*4,i%2?5.4:6.6),1.6)}g.save();g.translate(0,-78);g.rotate(Math.sin(t*1.7)*.24);g.strokeStyle='#8a6a4a';g.lineWidth=2.4;for(const s of[-1,1]){g.beginPath();g.moveTo(s*13,0);g.lineTo(s*13,52);g.stroke()}P('#ff8fa8',R(-19,50,38,8,4),2.4);P('#ffd34f',E(0,48,4),1.4);g.restore();return}
 if(id==='air'){const y=-20+Math.sin(t*1.1)*4;g.strokeStyle='#a86478';g.lineWidth=2;for(const s of[-1,1]){g.beginPath();g.moveTo(s*9,y-2);g.lineTo(s*15,y-24);g.stroke()}P('#d99a63',R(-11,y-4,22,16,5),2.6);const B=q=>{q.moveTo(-14,y-22);q.bezierCurveTo(-28,y-38,-40,y-46,-40,y-66);q.bezierCurveTo(-40,y-114,40,y-114,40,y-66);q.bezierCurveTo(40,y-46,28,y-38,14,y-22);q.closePath()};P('#7fd6ff',B,0);g.save();g.beginPath();B(g);g.clip();['#ff8fa8','#fff6e6','#ffd34f','#fff6e6','#7fd6ff'].forEach((c,i)=>{g.fillStyle=c;g.beginPath();g.ellipse((i-2)*17,y-64,10,52,0,0,7);g.fill()});g.fillStyle='rgba(255,255,255,.4)';g.beginPath();g.ellipse(-22,y-80,6,14,.4,0,7);g.fill();g.restore();g.beginPath();B(g);g.strokeStyle=INK;g.lineWidth=3;g.stroke();P('#ff8fa8',q=>{q.moveTo(0,y-60);q.bezierCurveTo(-14,y-70,-8,y-82,0,y-74);q.bezierCurveTo(8,y-82,14,y-70,0,y-60)},1.6);return}
 if(id==='train'){g.strokeStyle='#8d7f9c';g.lineWidth=4;g.beginPath();g.moveTo(-54,-2);g.lineTo(54,-2);g.stroke();const b=Math.abs(Math.sin(t*5))*1.4;for(const [x,c] of[[16,'#ffd34f'],[40,'#ff8fa8']]){P(c,R(x-10,-26-b,21,18,4),2.4);P('#fff6e6',R(x-6,-22-b,13,7,2),1.6);P('#8a6a9a',E(x-5,-6,4),1.8);P('#8a6a9a',E(x+6,-6,4),1.8)}P('#5fb8a8',R(-48,-28-b,36,20,6),2.6);P('#5fb8a8',R(-20,-42-b,22,34,4),2.6);P('#fff6e6',R(-15,-36-b,12,11,3),1.8);P('#ff7d6a',R(-24,-47-b,30,7,3),2.2);P('#8a6a9a',q=>{q.moveTo(-42,-27-b);q.lineTo(-32,-27-b);q.lineTo(-30,-42-b);q.lineTo(-44,-42-b);q.closePath()},2.2);P('#ffd34f',E(-48,-17-b,4),1.8);for(const x of[-40,-26,-8])P('#ff7d6a',E(x,-6,6),2.2);for(let i=0;i<3;i++){const u=((t*.6+i/3)%1+1)%1;g.globalAlpha=(1-u)*.9;P('#fffaf4',E(-37+u*16,-48-u*32,4+u*6),1.4);g.globalAlpha=1}return}
 ['#ff8f8f','#ffb867','#ffe27a','#9be08a','#8fd0ff','#c9a8ff'].forEach((c,i)=>{g.strokeStyle=c;g.lineWidth=6.6;g.globalAlpha=.94;g.beginPath();g.arc(0,-6,56-i*6,Math.PI,0);g.stroke();g.globalAlpha=1});for(const s of[-1,1]){const y=-6+Math.sin(t*1.3+s)*1.4;for(const [a,b,r] of[[-13,2,8],[0,-3,11],[13,2,8]])P('#ffffff',E(s*42+a,y+b,r),0);g.strokeStyle='rgba(120,140,190,.5)';g.lineWidth=1.8;g.beginPath();g.arc(s*42,y-3,11,3.6,5.8);g.stroke()}};
})(typeof window==='undefined'?module.exports:window);
