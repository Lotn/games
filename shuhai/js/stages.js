'use strict';
/* 四個關卡的流程與劇情 */
/* ---- 小怪動作 ---- */
const MV = {
  /* 弧線飛過 */
  arc: (vx, vy, ax, ay) => function* (e) { e.vx = vx; e.vy = vy; while (1) { e.vx += ax; e.vy += ay; yield 1; } },
  /* 下來停住，再離開 */
  stop: (y, stay = 150, lx = 0, ly = -1.6) => function* (e) { const y0 = e.y, n = 50; for (let i = 0; i <= n; i++) { e.y = lerp(y0, y, easeOut(i / n)); yield 1; } yield stay; while (1) { e.vx = clamp(e.vx + Math.sign(lx || 0) * .04, -2, 2); e.vy = clamp(e.vy + Math.sign(ly) * .04, -2, 2.4); yield 1; } },
  sway: (vy, amp, f, ph = 0) => function* (e) { const x0 = e.x; for (let t = 0; ; t++) { e.vy = vy; e.vx = 0; e.x = x0 + sin(t * f + ph) * amp; yield 1; } }
};
/* ---- 小怪射擊 ---- */
const AT = {
  aim1: (w, sp, type = 'dot', col = cY, n = 1, gap = 60) => function* (e) { yield w; for (let i = 0; i < n; i++) { if (e.y > 0 && e.y < FH * .7) { fan(e.x, e.y, D(1, 1, 3, 3), aim(e.x, e.y), .22, DS(sp), type, col); sfxShot(.2); } yield gap; } },
  fan: (w, n, spr, sp, type, col, times = 2, gap = 50) => function* (e) { yield w; for (let i = 0; i < times; i++) { fan(e.x, e.y, DN(n), aim(e.x, e.y), spr, DS(sp), type, col); sfxShot(.3); yield gap; } },
  ring: (w, n, sp, type, col, times = 2, gap = 50) => function* (e) { yield w; for (let i = 0; i < times; i++) { ring(e.x, e.y, DN(n), rr(0, 1), DS(sp), type, col); sfxShot(.3); yield gap; } },
  spiral: (w, arms, sp, type, col, len = 60, da = .17, gap = 4) => function* (e) { yield w; let a = rr(0, TAU); for (let i = 0; i < len; i++) { for (let j = 0; j < arms; j++) shoot(e.x, e.y, a + j / arms * TAU, DS(sp), type, col); a += da; if (i % 3 === 0) sfxShot(.18); yield gap; } },
  rain: (w, sp, type, col, gap = 22) => function* (e) { yield w; while (1) { if (e.y < FH * .55) shoot(e.x, e.y + 8, HALF, DS(sp), type, col); yield D(gap * 1.8, gap, gap * .75, gap * .6) | 0; } }
};
function* line(n, gap, f) { for (let i = 0; i < n; i++) { f(i); yield gap; } }
const alive = () => G.enemies.length;
function* clearWait(maxT) { for (let i = 0; i < maxT && alive(); i++) yield 1; }
function* title(n) { UI.stageCard(n); yield 150; }
function* talk(lines) { G.enemies.forEach(e => { if (!e.boss) kill(e, true); }); clearBullets(true); G.vac = 90; yield 20; UI.talk(lines); yield 1; }

const STAGES = [null,
  { n: 1, name: '林緣螢徑', sub: '樹海的邊界，今晚又往外走了三里', bg: 'forest', bgm: 'stage1', boss: 'boss1', tint: [.05, .13, .14, 1], amb: 'firefly', script: stage1 },
  { n: 2, name: '菌傘谷', sub: '每一朵都有毒，每一朵都很漂亮', bg: 'mush', bgm: 'stage2', boss: 'boss2', tint: [.05, .1, .2, 1], amb: 'spore', script: stage2 },
  { n: 3, name: '霧鏡湖', sub: '湖面照出來的，比你早一步轉頭', bg: 'lake', bgm: 'stage3', boss: 'boss3', tint: [.05, .1, .2, 1], amb: 'mist', script: stage3 },
  { n: 4, name: '巨樹之心', sub: '花開在這裡，天也停在這裡', bg: 'heart', bgm: 'stage4', boss: 'boss4', tint: [1, .72, .5, .82], amb: 'ember', script: stage4 }];

/* 對話：[說話的人, 表情, 內容]；s 是主角，b 是頭目 */
const TALK = { suzhi: {
  pro1: [['s', 'think', '邊界的石碑，昨天還在樹林外面。'], ['s', 'calm', '一晚長了三里。百年花提早開，樹海漲潮了。'], ['s', 'thrill', '……而且空氣裡至少有七種沒登記過的毒。'], ['s', 'calm', '咳。工作。先工作。']],
  b1a: [['b', 'normal', '抓到了！提燈來樹海的人，最後都會追著我跑喔。'], ['s', 'calm', '你翅膀上的粉，會讓人忘記回家的路。'], ['b', 'normal', '漂亮吧？叫燐羽粉，我自己取的！'], ['s', 'thrill', '發作時間呢？會先忘記名字還是先忘記方向？味道是苦的嗎？'], ['b', 'attack', '……你好奇怪。算了，跳舞給你看！']],
  b1z: [['b', 'lose', '嗚……粉都抖光了啦。'], ['s', 'smile', '剛好一瓶。謝謝配合。'], ['b', 'lose', '花在最裡面，大家都睡不著。天一直不亮，我也好累。'], ['s', 'think', '天不亮……原來不是只有花提早。']],
  b2a: [['b', 'normal', '站住。踩到我徒弟了。'], ['s', 'surprise', '抱歉。……這朵是新種？'], ['b', 'normal', '看什麼看！這裡的菇全部有毒，不想死就滾！'], ['s', 'thrill', '全部？你說全部？'], ['b', 'attack', '你那什麼表情！喂！不准拿瓶子出來！']],
  b2z: [['b', 'lose', '……你居然吃了一口。你有病嗎。'], ['s', 'calm', '舌頭麻三分鐘，之後會看見藍色的邊。可以做成止痛藥。'], ['b', 'lose', '……止痛？毒菇也能救人？'], ['s', 'smile', '劑量對了就行。你的徒弟，我會寫進圖鑑。'], ['b', 'normal', '哼。往湖那邊走，別跟自己的影子說話。']],
  b3a: [['s', 'think', '霧是甜的。會讓人把看見的東西當成記得的東西。'], ['b', 'normal', '你來過這裡。去年，前年，每一年。'], ['s', 'calm', '我沒有。'], ['b', 'normal', '是嗎。那為什麼水裡的你，正在哭呢。'], ['s', 'serious', '倒影比我先動。鏡子的角度，差了半拍。'], ['b', 'attack', '呵。那就看看，你能不能閃過自己。']],
  b3z: [['b', 'lose', '……你從頭到尾，都沒有回頭看湖。'], ['s', 'calm', '有看。在算折射角。'], ['b', 'lose', '夜曇把時間留在樹心裡。她只是想要一個人，記得她開過。'], ['s', 'think', '記得……難怪它吞的是記憶。'], ['b', 'normal', '去吧。帶你的瓶子去。']],
  b4a: [['b', 'normal', '一百年，我只醒一個晚上。'], ['b', 'normal', '每次睜開眼，認識我的人都不在了。所以這次，我不讓天亮。'], ['s', 'serious', '外面的村子，已經有人忘了自己孩子的名字。'], ['b', 'normal', '那你呢？你不想留下來嗎，鑑定師。這裡有你一輩子也嚐不完的毒。'], ['s', 'thrill', '……想。非常想。'], ['s', 'serious', '所以我會把你治好，再慢慢問。'], ['b', 'attack', '那就來吧。看我開花，看到最後。']],
  b4z: [['b', 'lose', '花要謝了。好快啊。'], ['s', 'calm', '曇花，樹海深處特有種。花期一夜，花瓣十六片，花心帶蜜香。'], ['b', 'lose', '……你在做什麼？'], ['s', 'smile', '寫下來。寫進圖鑑的東西，一百年後還會有人認得。'], ['b', 'lose', '那……下次我醒來的時候，會有人叫我的名字嗎？'], ['s', 'smile', '會。我會先教他們怎麼唸。']]
}, yutang: {
  pro1: [['s', 'calm', '咳、咳……這裡的夜風，對身體不太好呢。'], ['s', 'smile', '村長先生說，樹海裡的異變「強得沒人對付得了」。'], ['s', 'thrill', '……沒人。對付得了。'], ['s', 'calm', '失禮了。我只是來散散步的。']],
  b1a: [['b', 'normal', '咦，你臉好白，走路還要拄拐杖。迷路了嗎？'], ['s', 'smile', '您真體貼。請問，您很強嗎？'], ['b', 'normal', '當然！樹海入口最強的就是我！'], ['s', 'thrill', '太好了。那我可以稍微用一點力嗎？'], ['b', 'attack', '用力？你？……等等，拐杖怎麼把地板敲裂了！']],
  b1z: [['b', 'lose', '騙人的吧……你剛剛還在咳嗽耶！'], ['s', 'smile', '運動過後，好多了。謝謝您陪我。'], ['b', 'lose', '裡面還有比我更兇的。你、你別高興成那樣啦！'], ['s', 'thrill', '更兇的。']],
  b2a: [['b', 'normal', '哪來的病人？回去躺著！這裡空氣有毒！'], ['s', 'calm', '讓您費心了。不過，您的聲音真有精神。'], ['b', 'normal', '你到底有沒有在聽！'], ['s', 'smile', '有的。聽得出來，您的拳頭一定很重。'], ['b', 'attack', '……好！這是你自找的！']],
  b2z: [['b', 'lose', '手……好麻。你那根拐杖是鐵做的吧！'], ['s', 'smile', '外面包了一層木頭，比較不會嚇到人。'], ['b', 'lose', '哈！哈哈哈！我好久沒打得這麼痛快了！'], ['s', 'smile', '我也是。改天請讓我帶茶點來拜訪。'], ['b', 'normal', '……帶甜的。湖那邊的傢伙不跟你硬碰硬，小心點。']],
  b3a: [['b', 'normal', '湖水照得出一個人真正想要的東西。'], ['s', 'calm', '哎呀，那真教人不好意思。'], ['b', 'normal', '……水裡的你，在笑。笑得好開心。'], ['s', 'surprise', '咦，已經藏不住了嗎？'], ['b', 'attack', '你就用那張臉，來試試看吧。']],
  b3z: [['b', 'lose', '你明明隨時會倒下，為什麼不害怕？'], ['s', 'smile', '小時候，大夫說我活不過冬天。後來每一個冬天，我都當成多出來的。'], ['s', 'thrill', '多出來的時間，當然要拿去見最厲害的人。'], ['b', 'normal', '……夜曇會喜歡你的。她也只有一個晚上。']],
  b4a: [['b', 'normal', '你來了。身體這麼弱，還走到這裡。'], ['s', 'calm', '晚安。您就是這片樹海裡，最強的一位吧。'], ['b', 'normal', '我不想打。留下來陪我就好，這裡的夜晚不會結束。'], ['s', 'serious', '不會結束的夜晚，就沒有「多出來」的感覺了。'], ['s', 'thrill', '請您用盡全力。我想記得您最盛開的樣子。'], ['b', 'attack', '……好。那就看到最後，不要眨眼。']],
  b4z: [['b', 'lose', '花要謝了。原來，是這種感覺啊。'], ['s', 'smile', '非常漂亮。我活到現在，沒有見過更厲害的。'], ['b', 'lose', '一百年後，你就不在了。'], ['s', 'calm', '是呢。所以我會收很多徒弟，一代一代，叫他們來跟您打招呼。'], ['b', 'lose', '……用打的？'], ['s', 'thrill', '用打的。']]
}, lishuang: {
  pro1: [['s', 'calm', '邊界又推進三里。……和那年一樣。'], ['s', 'think', '那年我說，每一個人我都會帶回來。'], ['s', 'serious', '帶回來了。只是沒有人記得我。'], ['s', 'calm', '這次不救了。剪斷就好。']],
  b1a: [['b', 'normal', '哇，好大的剪刀！要幫我修翅膀嗎？'], ['s', 'calm', '讓開。'], ['b', 'normal', '好兇！你以前來過對不對？你以前會笑的！'], ['s', 'surprise', '……你記得？'], ['b', 'attack', '打贏我就告訴你！']],
  b1z: [['b', 'lose', '痛痛痛……你剪的都是粉，沒有剪到翅膀。'], ['s', 'calm', '手滑。'], ['b', 'lose', '我記得喔。你那時候揹著一個小孩，一路唱歌走出去。'], ['s', 'think', '……往前走就是了。']],
  b2a: [['b', 'normal', '又是你。剪刀小鬼，長這麼大了。'], ['s', 'calm', '蕈傘谷擋到路，我會整片剪掉。'], ['b', 'normal', '你以前還會繞過小菇走路，怕踩到牠們。'], ['s', 'serious', '那個人不在了。'], ['b', 'attack', '是嗎！那我就把她打出來！']],
  b2z: [['b', 'lose', '……谷裡的小菇，一朵都沒少。你剪個屁。'], ['s', 'calm', '角度不對。'], ['b', 'lose', '嘴硬。你啊，救了人又嫌自己沒救夠，累不累？'], ['s', 'think', '……累。'], ['b', 'normal', '累就對了。去湖邊洗把臉再走。']],
  b3a: [['b', 'normal', '水裡的你沒有帶武器。'], ['s', 'calm', '那不是我。'], ['b', 'normal', '是你留在這裡的。那年你把「被記得」換給了樹海，換了一村人回家。'], ['s', 'serious', '舊事。'], ['b', 'attack', '倒影說，它想回去找你。']],
  b3z: [['b', 'lose', '鏡子裂了。她出來了，你感覺到了嗎？'], ['s', 'surprise', '……這首歌。'], ['b', 'normal', '是你以前唱給小孩聽的。夜曇替你收著呢，跟所有人的記憶一起。'], ['s', 'think', '……她收著？']],
  b4a: [['b', 'normal', '你把名字給了我，所以我一直記得你。黎霜。'], ['s', 'surprise', '……'], ['b', 'normal', '外面沒有人叫你的名字。在這裡，每天晚上都有我叫。留下來，好嗎？'], ['s', 'serious', '那些記憶不是你的。'], ['b', 'normal', '可是花謝了，就只剩我什麼都沒有。'], ['s', 'calm', '花謝之前，我陪你。把剪刀放下是之後的事。'], ['b', 'attack', '……那麼，請剪斷這個夜晚。']],
  b4z: [['b', 'lose', '你的剪刀，為什麼停在這裡？'], ['s', 'calm', '曇花可以扦插。剪下一段好的枝，插進土裡，會活。'], ['b', 'lose', '……剪下來，也能活？'], ['s', 'smile', '也能活。我會種在村口，每年開。'], ['b', 'lose', '那你呢？名字還給你，會痛喔。所有人都會想起來。'], ['s', 'smile', '……嗯。讓他們想。']]
} };
/* 結局文字：主角各一套 */
const ENDING = {
  suzhi: ['天亮了。', '百年花謝得很安靜，花瓣落地之前就化成了光。', '樹海退潮，路一條一條浮出來。\n有人站在村口，忽然想起要等誰回家。', '鑑定書第三千零一號。\n品名：夜曇。毒性：會讓人捨不得離開。\n解法：記住她。', '蘇芷把種子放進瓶子，貼上標籤。\n下一次開花，還有一百年。', '……她在標籤背面，偷偷寫了「好想嚐嚐看」。'],
  yutang: ['天亮了。', '最後一片花瓣落在拐杖上，輕得幾乎沒有重量。', '樹海退潮，路一條一條浮出來。\n村長跑來攙她，問她有沒有受傷。', '「讓您擔心了，只是散散步。」\n溫予棠掩著嘴，咳了兩聲。', '那年冬天，村口多了一間小小的道場。\n招牌上寫著：招收弟子，身體虛弱者優先。', '……第一條門規是「見到夜曇前輩，要先敬禮，再出手」。'],
  lishuang: ['天亮了。', '被吞掉的記憶從花心裡飛出來，像一群找到方向的螢火蟲。', '樹海退潮，路一條一條浮出來。\n有人站在村口，忽然哭了，自己也不知道為什麼。', '一個老人先開口，聲音很小。\n「……阿霜？唱歌的那個阿霜？」', '黎霜在村口挖了一個洞，把一段枝條插進土裡，澆水。\n剪刀靠在牆邊，很久沒有拿起來。', '……第二年夏天的某個晚上，它開了。全村都醒著。']
};
/* ===== 一面 ===== */
function* stage1(skip) {
  if (!skip) {
    yield 40; UI.talk(TALK[G.char].pro1); yield 1; yield* title(1);
    yield* line(8, 16, i => spawn('firefly', -16, 60 + i * 3, { mv: MV.arc(2.5, .9, -.006, -.004), drop: i % 2 ? 'P' : 'S' })); yield 40;
    yield* line(8, 16, i => spawn('firefly', FW + 16, 60 + i * 3, { mv: MV.arc(-2.5, .9, .006, -.004), at: i % 3 === 0 ? AT.aim1(40, 2) : null, drop: i % 2 ? 'P' : 'S' })); yield 60;
    for (const x of [100, 260]) spawn('moth', x, -20, { mv: MV.stop(110, 130), at: AT.fan(70, 3, .5, 2, 'rice', cV, 2, 46), drop: 'PPS', hpx: 1.3 }); yield 120;
    yield* line(10, 13, i => spawn('firefly', 40 + i * 31, -16, { mv: MV.sway(1.7, 14, .06, i), at: AT.aim1(50 + i * 4, 2.1), drop: 'S' })); yield 80;
    spawn('leafmask', FW / 2, -30, { mv: MV.stop(130, 260), at: AT.spiral(64, D(3, 4, 5, 6), 1.7, 'leaf', cG, 46, .21, 5), drop: 'PPPPSSS' }); yield 90;
    yield* line(6, 20, i => { spawn('firefly', i % 2 ? -16 : FW + 16, 150, { mv: MV.arc(i % 2 ? 2.2 : -2.2, -.3, 0, .004), drop: 'P' }); }); yield* clearWait(260); yield 30;
    const m = new Boss(BOSS_LINYU_MID); yield* m.enter(); yield* bossFight(m); yield 110;
    for (let w = 0; w < 3; w++) { const s = w % 2 ? 1 : -1; yield* line(6, 14, i => spawn('moth', FW / 2 + s * (30 + i * 24), -20, { mv: MV.arc(-s * .25, 1.9, 0, -.004), at: AT.aim1(44, 2.3, 'rice', cV), drop: i % 2 ? 'P' : 'S' })); yield 46; }
    yield* line(12, 10, i => spawn('firefly', i % 2 ? -16 : FW + 16, 50 + i * 9, { mv: MV.arc(i % 2 ? 2.8 : -2.8, .7, 0, 0), at: AT.aim1(36, 2.2), drop: 'S' })); yield 40;
    for (const x of [80, 280]) spawn('leafmask', x, -30, { mv: MV.stop(105, 210), at: AT.ring(66, 16, 1.6, 'leaf', cJ, 4, 44), drop: 'PPPSS', hpx: .8 }); yield 110; yield* line(8, 18, i => spawn('firefly', 60 + (i * 97) % 240, -16, { mv: MV.sway(2, 20, .05, i), drop: 'P' })); yield* clearWait(300); yield 60;
  }
  yield* bossScene(BOSS_LINYU, 'boss1', TALK[G.char].b1a, TALK[G.char].b1z);
}
function* bossScene(def, bgm, pre, post) {
  Snd.bgm(null, 1.2); const b = new Boss(def); yield* b.enter(); if (!G.practice) { yield* talk(pre); } Snd.bgm(bgm); UI.bossName(def); yield 40; yield* bossFight(b); Snd.bgm(null, 2.5);
  if (!G.practice) { b.moveTo(FW / 2, FH * .22, 40); yield 50; UI.talk(post); yield 1; } b.dead = true; G.boss = null; FX.petals(b.x, b.y, 26, b.T.c, 3); yield 40;
}
/* ===== 二面 ===== */
function* stage2(skip) {
  if (!skip) {
    yield 30; yield* title(2);
    for (let w = 0; w < 2; w++) { yield* line(6, 20, i => spawn('mushling', 40 + i * 56, -20, { mv: MV.stop(70 + (i + w) % 2 * 46, 130, 0, 1), at: AT.fan(64 + i * 6, 3, .6, 1.9, 'spore', cC, 2, 44), drop: i % 2 ? 'PS' : 'SS' })); yield 110; }
    yield* line(10, 12, i => spawn('moth', i % 2 ? -18 : FW + 18, 70 + i * 6, { mv: MV.arc(i % 2 ? 2.5 : -2.5, .8, 0, -.005), at: AT.aim1(34, 2.3, 'rice', cM), drop: 'P' })); yield 70;
    spawn('leafmask', FW / 2, -30, { mv: MV.stop(120, 300), at: AT.spiral(60, D(4, 5, 6, 8), 1.8, 'spore', cM, 60, .29, 5), drop: 'PPPPSSS', hpx: 1.3 }); yield 60; yield* line(8, 24, i => spawn('firefly', i % 2 ? -16 : FW + 16, 60 + i * 14, { mv: MV.arc(i % 2 ? 2.3 : -2.3, .5, 0, 0), at: AT.aim1(40, 2.2), drop: 'S' })); yield* clearWait(280); yield 30;
    const m = new Boss(BOSS_OLDCAP); yield* m.enter(); yield* bossFight(m); yield 100;
    for (let w = 0; w < 4; w++) { const x = [70, 290, 130, 230][w]; spawn('mushling', x, -20, { mv: MV.stop(95, 150, 0, 1), at: AT.ring(56, 18, 1.7, w % 2 ? 'spore' : 'dot', w % 2 ? cM : cC, 3, 36), drop: 'PPS', hpx: 1.7 }); yield* line(5, 11, i => spawn('moth', w % 2 ? FW + 18 : -18, 50 + i * 10, { mv: MV.arc(w % 2 ? -2.6 : 2.6, 1, 0, -.006), at: AT.aim1(30, 2.4, 'rice', cV), drop: 'S' })); yield 50; }
    yield* line(14, 9, i => spawn('firefly', 24 + (i * 73) % 312, -16, { mv: MV.sway(2.3, 12, .08, i), at: i % 2 ? AT.aim1(30, 2.4) : null, drop: i % 2 ? 'S' : 'P' })); yield 50;
    for (const x of [90, 270]) spawn('leafmask', x, -30, { mv: MV.stop(110, 240), at: AT.spiral(60, D(3, 4, 5, 6), 1.7, 'petal', cR, 52, x < 180 ? .23 : -.23, 5), drop: 'PPPSS', hpx: 1 }); yield* clearWait(420); yield 60;
  }
  yield* bossScene(BOSS_ZHUXUN, 'boss2', TALK[G.char].b2a, TALK[G.char].b2z);
}
/* ===== 三面 ===== */
function* stage3(skip) {
  if (!skip) {
    yield 30; yield* title(3);
    for (let w = 0; w < 3; w++) { const s = w % 2 ? 1 : -1; yield* line(7, 12, i => spawn('dragonfly', FW / 2 + s * 190, 60 + i * 16, { mv: MV.arc(-s * 3.1, .35, s * .018, .004), at: AT.aim1(30, 2.5, 'drop', cC), drop: i % 2 ? 'P' : 'S' })); yield 46; }
    for (const x of [70, 180, 290]) spawn('moth', x, -20, { mv: MV.stop(x === 180 ? 80 : 120, 170), at: AT.fan(60, 5, .9, 2.1, 'drop', cB, 3, 40), drop: 'PPS', hpx: 2 }); yield 170;
    yield* line(9, 14, i => { for (const s of [1, -1]) spawn('dragonfly', FW / 2 + s * (20 + i * 17), -18, { mv: MV.arc(0, 2.7, 0, -.006), at: i % 2 ? AT.aim1(34, 2.4, 'needle', cW) : null, drop: 'S' }); }); yield 60;
    spawn('leafmask', FW / 2, -30, { mv: MV.stop(125, 300), at: AT.ring(60, 24, 1.7, 'drop', cC, 6, 34), drop: 'PPPPPSS', hpx: 1.6 }); yield* clearWait(330); yield 30;
    const m = new Boss(BOSS_LINYU_AGAIN); yield* m.enter(); yield* bossFight(m); yield 100;
    for (let w = 0; w < 4; w++) { yield* line(6, 9, i => { const s = w % 2 ? 1 : -1; spawn('dragonfly', s > 0 ? -18 : FW + 18, 40 + i * 24, { mv: MV.arc(s * 3.4, .5, -s * .02, 0), at: AT.aim1(26, 2.6, 'drop', cC), drop: i % 2 ? 'P' : 'S' }); }); if (w % 2) spawn('leafmask', 180, -30, { mv: MV.stop(90, 150), at: AT.spiral(56, D(4, 5, 7, 8), 1.9, 'petal', cM, 34, .31, 4), drop: 'PPPSS', hpx: .9 }); yield 90; }
    for (const x of [60, 140, 220, 300]) spawn('mushling', x, -20, { mv: MV.stop(80 + abs(x - 180) * .3, 200), at: AT.ring(60, 14, 1.8, 'orb', cB, 4, 40), drop: 'PPS', hpx: 1.8 }); yield* clearWait(400); yield 60;
  }
  yield* bossScene(BOSS_LIAN, 'boss3', TALK[G.char].b3a, TALK[G.char].b3z);
}
/* ===== 四面 ===== */
function* stage4(skip) {
  if (!skip) {
    yield 30; yield* title(4);
    for (let w = 0; w < 4; w++) { const s = w % 2 ? 1 : -1; yield* line(6, 11, i => spawn(['firefly', 'moth', 'dragonfly', 'moth'][w], FW / 2 + s * 195, 50 + i * 20, { mv: MV.arc(-s * 2.9, .6, s * .012, .002), at: AT.fan(30, 3, .4, 2.4, 'petal', w % 2 ? cM : cY, 1), drop: i % 2 ? 'P' : 'S' })); yield 40; }
    for (const x of [80, 280]) spawn('leafmask', x, -30, { mv: MV.stop(110, 230), at: AT.spiral(60, D(4, 5, 6, 7), 2, 'leaf', cJ, 54, x < 180 ? .19 : -.19, 4), drop: 'PPPPSS', hpx: 1.3 }); yield* clearWait(320); yield 20;
    yield* line(12, 11, i => spawn('dragonfly', 30 + (i * 83) % 300, -18, { mv: MV.arc(0, 3.1, 0, -.01), at: AT.aim1(28, 2.7, 'needle', cW), drop: i % 2 ? 'P' : 'S' })); yield 70;
    const m = new Boss(BOSS_STAG); yield* m.enter(); yield* bossFight(m); yield 110;
    for (let w = 0; w < 3; w++) { for (const x of [60, 180, 300]) spawn('moth', x + w * 10, -20, { mv: MV.stop(90 + (x === 180 ? 40 : 0), 120, 0, 1), at: AT.ring(54, 18, 2, 'flower', w % 2 ? cM : cW, 2, 40), drop: 'PPS', hpx: 2 }); yield* line(6, 12, i => spawn('firefly', i % 2 ? -16 : FW + 16, 60 + i * 12, { mv: MV.arc(i % 2 ? 2.8 : -2.8, .6, 0, 0), at: AT.aim1(32, 2.5), drop: 'S' })); yield 80; }
    spawn('leafmask', 180, -30, { mv: MV.stop(120, 300), at: AT.ring(56, 30, 1.8, 'petal', cM, 7, 30), drop: 'PPPPPPSSS', hpx: 2 }); yield* clearWait(380); yield 80;
  }
  yield* bossScene(BOSS_YETAN, 'boss4', TALK[G.char].b4a, TALK[G.char].b4z);
}
/* 花譜練習用的清單 */
const SPELL_LIST = [];
[[1, BOSS_LINYU_MID], [1, BOSS_LINYU], [2, BOSS_ZHUXUN], [3, BOSS_LIAN], [4, BOSS_STAG], [4, BOSS_YETAN]].forEach(([st, d]) => d.phases.forEach((p, i) => { if (p.kind === 's') SPELL_LIST.push({ st, d, i, name: p.name }); }));
function* practiceSpell(sp) { yield 20; const d = Object.assign({}, sp.d, { phases: [sp.d.phases[sp.i]], leave: false }), b = new Boss(d); yield* b.enter(); Snd.bgm(STAGES[sp.st].boss); yield* bossFight(b); b.dead = true; G.boss = null; yield 50; UI.practiceEnd(); yield 9999; }
