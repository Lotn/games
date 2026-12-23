(function(root){
const MK={school:[1,2],night:[0,2],station:[0,1],pier:[1,3],spring:[2,3],ferry:[0,3],library:[1,4],theatre:[0,4],gallery:[2,4],boat:[3,4]};
const four=(s,T)=>T.ready(s).length,built=(...ids)=>s=>ids.filter(id=>s.built.includes(id)).length,clean=(s,T)=>T.dirtLeft(s),all=(s,T)=>T.bigs(s).reduce((a,c)=>a+c,0)+s.built.length,types=(s,T)=>T.bigs(s).filter(c=>c>0).length,one=k=>(s,T)=>T.bigs(s)[k],long=s=>s.long||0,huge=(s,T)=>T.count(s,3);
const part=(stage,id,who,line,wish,need,count,o)=>({stage,id,who,line,wish,need,count,ok:(s,T)=>stage==='村莊'&&s.gate&&s.mopen?true:o&&o.left?count(s,T)<=need:count(s,T)>=need,...o});
root.Levels=[
 {name:'麵包街',seed:41,seed3:40,kinds:[[1,2],[1,2],[1,2]],marks:[],parts:[
  part('荒地',0,'阿土伯','這裡什麼都沒有，先幫我擦出一塊地吧！','同一種房子排滿一塊 2x2',1,four),
  part('村莊',1,'麥師傅','聽說這裡有人住了，我也想搬來！','蓋滿 4 座大樓',4,all,{then:{pet:'cat',name:'橘貓小橘',wish:'髒污剩 3 格以下，小橘就搬來',need:3,left:1,count:clean}}),
  part('城市',4,'阿珠姨','最後要把整條街擦得亮晶晶喔！','大掃除後，髒污剩 5 格以下',5,clean,{left:1})]},
 {name:'下課街',seed:58,seed3:49,gate:[-1,3],kinds:[[1,2],[1,2],[1,2]],marks:['school'],parts:[
  part('荒地',3,'小虎','這條街離學校好遠，我每天都遲到。','同一種房子排滿一塊 2x2',1,four),
  part('村莊',3,'小虎','同學要先有地方住，學校才開得成！','先蓋滿 3 座大樓',3,all,{then:{pet:'shiba',name:'柴犬豆豆',wish:'蓋出學校，豆豆就搬來',need:1,count:built('school')}}),
  part('城市',4,'阿珠姨','放學前把街道擦乾淨，好不好？','大掃除後，髒污剩 3 格以下',3,clean,{left:1})]},
 {name:'夜市街',seed:45,seed3:19,gate:[-2,3],kinds:[[1,2],[0,1,2],[0,1,2]],marks:['night'],parts:[
  part('荒地',4,'阿珠姨','我想擺攤，可是地都還沒整理呢。','同一種房子排滿一塊 2x2',1,four),
  part('村莊',4,'阿珠姨','煤擦掉會變成店。有人住、有得逛，夜市才開得成！','公寓、公園、市場各蓋一座',3,types,{then:{pet:'tux',name:'黑白貓襪子',wish:'蓋出夜市，襪子就搬來',need:1,count:built('night')}}),
  part('城市',1,'麥師傅','晚上人一多，街道可要乾乾淨淨的。','大掃除後，髒污剩 3 格以下',3,clean,{left:1})]},
 {name:'車站街',seed:266,seed3:266,gate:[-1,3],kinds:[[1,2],[0,1,2],[0,1,2]],marks:['station'],parts:[
  part('荒地',5,'晴晴','我想拍一張完整的街，要一口氣擦得長長的。','一筆擦掉 5 格髒污',5,long),
  part('村莊',5,'晴晴','有人要上車、有人要下車，火車才肯停下來。','先蓋滿 3 座大樓',3,all,{then:{folk:5,name:'晴晴',wish:'蓋出車站，晴晴就搬來',need:1,count:built('station')}}),
  part('城市',3,'小虎','我想從火車上，一眼就看到我們的小鎮！','蓋出一座 3x3 的大樓',1,huge)]},
 {name:'慶典街',seed:313,seed3:313,hard:1,gate:[-1,3],kinds:[[0,2],[0,1,2],[0,1,2]],marks:['night','station'],parts:[
  part('荒地',6,'銀花奶奶','這條街以前每年都有慶典，現在連椅子都沒有了。','同一種房子排滿一塊 2x2',1,four),
  part('村莊',6,'銀花奶奶','先把大家找回來，慶典才辦得起來。','先蓋滿 3 座大樓',3,all,{then:{folk:6,name:'銀花奶奶',wish:'蓋出夜市或車站，銀花奶奶就搬來',need:1,count:built('night','station')}}),
  part('城市',4,'阿珠姨','坐火車來逛夜市，這樣才叫慶典嘛！','夜市和車站都蓋好',2,built('night','station'))]},
 {name:'港口街',seed:110,seed3:110,gate:[3,1],kinds:[[1,2],[1,2,3],[1,2,3]],marks:['pier'],parts:[
  part('荒地',7,'阿澤','聽說轉角這塊地，聞得到海的味道。','同一種房子排滿一塊 2x2',1,four),
  part('村莊',7,'阿澤','積水擦掉會變成船屋，四間船屋就是水上樂園！','先蓋一座水上樂園',1,one(3),{then:{folk:7,name:'阿澤',wish:'蓋出碼頭，阿澤就搬來',need:1,count:built('pier')}}),
  part('城市',0,'阿土伯','海風一吹，灰塵就跑進屋子裡了。','大掃除後，髒污剩 4 格以下',4,clean,{left:1})]},
 {name:'溫泉街',seed:184,seed3:184,gate:[2,1],kinds:[[2,3],[1,2,3],[0,1,2,3]],marks:['spring'],parts:[
  part('荒地',8,'小菊','地上暖暖的，一定很適合種花。','一筆擦掉 5 格髒污',5,long),
  part('村莊',8,'小菊','泡溫泉要看得到花，才算數喔。','先蓋一座公園',1,one(2),{then:{folk:8,name:'小菊',wish:'蓋出溫泉，小菊就搬來',need:1,count:built('spring')}}),
  part('城市',1,'麥師傅','泡完湯肚子會餓，我想把店開大一點！','蓋出一座 3x3 的大樓',1,huge)]},
 {name:'運河街',seed:139,seed3:139,gate:[-2,3],kinds:[[0,1],[0,1,3],[0,1,2,3]],marks:['ferry'],parts:[
  part('荒地',9,'糖糖','我想在船上吃冰淇淋！可以嗎？可以嗎？','同一種房子排滿一塊 2x2',1,four),
  part('村莊',9,'糖糖','船上要有賣吃的，還要有很多小朋友！','三種大樓各蓋一座',3,types,{then:{folk:9,name:'糖糖',wish:'蓋出水上市集，糖糖就搬來',need:1,count:built('ferry')}}),
  part('城市',4,'阿珠姨','船來來去去，水邊更要乾淨。','大掃除後，髒污剩 6 格以下',6,clean,{left:1})]},
 {name:'月光灣',seed:39,seed3:39,hard:1,gate:[-1,3],kinds:[[2,3],[1,2,3],[0,1,2,3]],marks:['pier','spring'],parts:[
  part('荒地',10,'小音','把耳機拿下來，這裡聽得到海浪的聲音。','一筆擦掉 5 格髒污',5,long),
  part('村莊',10,'小音','人一多，這片海灣就不會寂寞了。','先蓋滿 3 座大樓',3,all,{then:{folk:10,name:'小音',wish:'蓋出碼頭或溫泉，小音就搬來',need:1,count:built('pier','spring')}}),
  part('城市',7,'阿澤','晚上看船燈，再泡個溫泉，太完美了。','碼頭和溫泉都蓋好',2,built('pier','spring'))]},
 {name:'書香街',seed:72,seed3:72,gate:[4,1],kinds:[[1,2],[1,2,4],[0,1,2,4]],marks:['library'],parts:[
  part('荒地',11,'小書','我有三大箱書，正在找地方放。','同一種房子排滿一塊 2x2',1,four),
  part('村莊',11,'小書','落葉擦掉會變成畫室，四間畫室就是咖啡館！','先蓋一座咖啡館',1,one(4),{then:{folk:11,name:'小書',wish:'蓋出圖書館，小書就搬來',need:1,count:built('library')}}),
  part('城市',12,'石爺爺','我讀書的時候，最怕地上沙沙響。','大掃除後，髒污剩 5 格以下',5,clean,{left:1,folk:12})]},
 {name:'楓葉街',seed:25,seed3:25,gate:[-1,3],kinds:[[2,4],[0,2,4],[0,1,2,4]],marks:['theatre','gallery'],parts:[
  part('荒地',13,'阿原','滿地的顏色，我一口氣就想畫完。','一筆擦掉 5 格髒污',5,long),
  part('村莊',13,'阿原','有戲看、有畫看，秋天才捨得慢慢走。','先蓋滿 3 座大樓',3,all,{then:{folk:13,name:'阿原',wish:'蓋出小劇場或美術館，阿原就搬來',need:1,count:built('theatre','gallery')}}),
  part('城市',10,'小音','每一種房子都有自己的聲音，我想全部收進歌裡。','大樓和地標一共 8 座',8,all)]},
 {name:'星光大道',seed:316,seed3:316,hard:1,gate:[-2,3],kinds:[[3,4],[1,3,4],[0,1,2,3,4]],marks:['boat'],parts:[
  part('荒地',14,'小晚','這是最後一條街了，我們慢慢把它點亮。','同一種房子排滿一塊 2x2',1,four),
  part('村莊',14,'小晚','畫舫要停在最熱鬧的地方，大家才看得到燈。','三種大樓各蓋一座',3,types,{then:{folk:14,name:'小晚',wish:'蓋出畫舫，小晚就搬來',need:1,count:built('boat')}}),
  part('城市',15,'阿弦','今天晚上，我想為整座小鎮拉一首曲子。','大掃除後，髒污剩 8 格以下',8,clean,{left:1,folk:15})]}];
root.LevelMark=MK;
root.Levels.forEach(l=>{l.q=(sz)=>({...(sz?{sz:1,clump:1}:{}),seed:sz&&l.seed3||l.seed,gate:l.gate||null,stages:Object.fromEntries(l.kinds.map((k,i)=>[i,{kinds:k}])),marks:l.marks.map(id=>[id,...MK[id]])})});
})(typeof window==='undefined'?module.exports:window);
