// 對話和世界觀。台詞都在 SCRIPT，改字只動這裡（改完記得重做字型）。
// 一句：[誰, 台詞, 鏡頭?, 表情?]。誰：'' 旁白、'豚' 豚老闆、'鴨' 鴨隊長。{ ask } 給玩家回話，{ act } 換玩家動手。
const $ = i => document.getElementById(i);
export const WHO = { 豚: '豚老闆', 鴨: '鴨隊長' };
// 立繪：誰有圖就寫在這裡，沒寫的人（或圖還沒載好）照樣用場景裡的 3D 模型演。要加表情或加人，放圖、補一行就好；side: 'r' 站右邊。
export const FACES = {
  豚: { side: 'l', calm: 'art/boss_calm.webp', happy: 'art/boss_happy.webp', wow: 'art/boss_wow.webp', proud: 'art/boss_proud.webp', wink: 'art/boss_wink.webp', sigh: 'art/boss_sigh.webp' },
  鴨: { side: 'r', calm: 'art/duck_nag.webp', happy: 'art/duck_cheer.webp', wow: 'art/duck_panic.webp' },
};
export const SCRIPT = {
  intro: { name: '第一晚', how: '', lines: [
    ['', '夜裡十一點。山腳下的老澡堂，燈還亮著。', 'night'],
    ['豚', '喔，新來的夜班夥計？鞋子放外面，毛巾自己拿。'],
    ['豚', '我是這裡的老闆，叫我豚老闆就好。我泡著講，你站著聽。', '', 'proud'],
    ['鴨', '呱！老闆！客人都走光了，今天的珠子還沒洗！', 'both'],
    ['豚', '這是鴨隊長，負責著急。', 'both'],
    ['豚', '你看桶裡這些珠子。客人泡完湯，一整天的累就留在水裡，凝成一顆一顆的。', 'tub'],
    ['豚', '放著會越積越重。所以每天晚上，都要有人把它們打進這台老機器，洗得亮亮的，再倒回來。', 'machine'],
    { ask: [['這台是柏青哥吧？', ['豚', '我阿公說這叫放湯機。你要叫柏青哥，它也不會生氣。', 'machine', 'happy']], ['聽起來很療癒', ['豚', '是很療癒。前提是站遠一點。', 'machine', 'wink']]] },
    ['豚', '按住畫面，珠子就會飛出去。左右拖曳可以調力道。打幾顆我看看。'],
    { act: 'fire' },
    ['豚', '手很穩嘛。上一個夥計第一顆就打到我的橘子。', '', 'happy'],
    ['鴨', '再來瞄準中間那個紅色的湯口！珠子進去，上面三個滾筒就會轉！', 'machine'],
    { act: 'start' }, { act: 'jackpot' },
    ['鴨', '呱！剛剛三個都是我！是我們鴨子！', 'both', 'happy'],
    ['豚', '看到沒。累洗乾淨了，就是這麼大一池。', 'both', 'happy'],
    ['鴨', '趁機器還熱，很容易再中！連著中，會越倒越多！上次還淹到隔壁拉麵店！', 'both', 'happy'],
    ['豚', '那次是意外。……滿舒服的意外。', '', 'wink'],
    ['豚', '多出來的珠子會裝成木桶，拿去整修澡堂。集點卡也記得蓋。'],
    ['豚', '對了。我阿公說過，哪天珠子淹到屋頂，月亮會自己下來泡湯。', 'night', 'wink'],
    ['豚', '我等了三十年，皮都泡皺了。今晚就交給你囉。', '', 'sigh'],
  ] },
  wave: { name: '珠子的海', how: '第一次遇到珠海嘯', lines: [
    ['鴨', '呱啊啊！剛剛那是海！珠子的海！', 'both', 'wow'], ['豚', '不是海。是今天有人特別累。', 'both', 'sigh'], ['鴨', '那、那個人還好嗎？', 'both', 'wow'], ['豚', '現在好多了。輪到我們拖地。', '', 'happy'],
  ] },
  snow: { name: '雪山上那一家', how: '拿到雪見露天', lines: [
    ['', '牆上的磁磚不見了。外面正在下雪。', 'night'], ['鴨', '牆呢！老闆，牆呢！', 'both', 'wow'], ['豚', '點數集滿，老機器就會想起以前待過的澡堂。這間在雪山上。', 'both'], ['豚', '我年輕的時候在那裡打工。毛巾甩一下，就變成板子。', '', 'proud'],
  ] },
  deep: { name: '老客人', how: '拿到海底湯', lines: [
    ['鴨', '老闆，有一隻鯨魚在看我們洗澡。', 'whale', 'wow'], ['豚', '那是老客人。不要一直盯著人家。', 'whale', 'wink'], ['鴨', '牠怎麼進得來？', 'both', 'wow'], ['豚', '牠進不來，所以才一直看。'],
  ] },
  star: { name: '最遠的分店', how: '拿到銀河湯', lines: [
    ['豚', '這是最遠的一間分店，一年只開一個晚上。', 'both'], ['鴨', '那錢怎麼收？', 'both'], ['豚', '沒收過。', 'both', 'happy'], ['鴨', '難怪倒了！', 'both'], ['豚', '不過客人走的時候，都特別亮。', 'night'],
  ] },
  roof: { name: '淹到屋頂', how: '珠海淹到 70 公分', lines: [
    ['鴨', '到屋頂了！到屋頂了！月亮呢！', 'both', 'happy'], ['豚', '橘子都碰到樑了。', 'both', 'wow'], ['豚', '阿公的原話是，湯要滿，運氣也要好。滿湯的時候留意一下，它有機會變成金色的。'], ['鴨', '還要運氣！', 'both'], ['豚', '泡湯嘛，急不來。', '', 'happy'],
  ] },
  moon: { name: '月亮來泡湯', how: '第一次中金月湯', lines: [
    ['', '月亮真的下來了，就停在屋頂後面。', 'moon'], ['豚', '……阿公，你沒騙我。', 'moon', 'wow'], ['鴨', '呱？老闆，你在哭嗎？', 'both', 'wow'], ['豚', '是熱氣。', 'both', 'sigh'], ['豚', '它每天晚上照那麼多人，應該也累了。留個位子給它。', 'moon', 'sigh'], ['', '那天的珠子，每一顆都是金色的。', 'moon'], ['豚', '好了，客人明天還會來。再打一輪？', '', 'happy'],
  ] },
};
export class Story {
  constructor(x) {
    this.x = x; this.pic = {}; this.face = ''; this.cast = {};
    for (const who in FACES) { const { side, ...moods } = FACES[who]; this.pic[who] = {}; for (const m in moods) { const i = new Image(); i.alt = ''; i.className = side; i.src = moods[m]; i.decode().then(() => { this.pic[who][m] = i; $('tkFace').append(i); if (this.blocking && this.who === who && !this.face) this.show(); }, () => { }); } }
    this.on = false; this.act = null; $('talk').addEventListener('pointerdown', e => { if (e.target.closest('button')) return; e.preventDefault(); this.tap(); }); $('tkSkip').onclick = () => this.skip();
  }
  get blocking() { return this.on && !this.act; }
  play(id, { replay = false, done } = {}) { this.id = id; this.replay = replay; this.done = done; this.i = -1; this.on = true; $('tkSkip').hidden = false; this.lines = [...SCRIPT[id].lines]; this.hide(); this.x.enter(id, replay); this.next(); }
  next() {
    if (!this.on) return; const l = this.lines[++this.i]; this.act = null; $('tkAsk').textContent = ''; if (!l) return this.end();
    if (l.act) { if (this.replay) return this.next(); this.act = l.act; this.who = ''; this.hide(); $('talk').hidden = true; this.x.act(l.act); return; }
    if (l.ask) { this.asking = true; $('talk').classList.add('asking'); for (const [t, ans] of l.ask) { const b = document.createElement('button'); b.textContent = t; b.onclick = () => { this.asking = false; $('talk').classList.remove('asking'); this.x.sfx('ui'); this.lines.splice(this.i + 1, 0, ans); this.next(); }; $('tkAsk').append(b); } $('tkAsk').firstChild.focus({ focusVisible: false }); return; }
    const [who, text, cam, mood] = l; this.who = who; this.mood = mood || 'calm'; this.cam = cam;  this.text = text; this.chars = [...text]; this.n = 0; this.t = 0; $('talk').hidden = false; $('talk').className = who === '鴨' ? 'duck' : who ? 'boar' : 'narr'; $('tkName').textContent = WHO[who] || ''; $('tkName').hidden = !who; $('tkText').textContent = ''; $('tkText').setAttribute('aria-label', text); this.show();
  }
  // 換立繪和鏡頭。圖沒載好就不顯示，由 3D 模型頂著，載好再補上
  // 兩個人都有圖時，聽的人留在台上、變暗；旁白和換玩家動手時全部下台
  show() {
    const p = this.pic[this.who], i = p && (p[this.mood] || p.calm); if (!i) this.cast = {}; else this.cast[this.who] = i; this.face = i ? this.who : '';
    for (const w in this.pic) for (const m in this.pic[w]) { const e = this.pic[w][m], on = this.cast[w] === e; e.style.transition = on && this.was?.[w] ? 'filter .2s,left .25s' : this.cast[w] && !on ? 'none' : ''; e.classList.toggle('on', on); e.classList.toggle('dim', on && w !== this.who); }
    this.was = { ...this.cast }; $('tkFace').classList.toggle('two', Object.keys(this.cast).length > 1);
    this.x.cam(i && (!this.cam || this.cam === 'both') ? 'machine' : this.cam || (this.who !== '豚' ? 'both' : 'boss'), this.who);
  }
  hide() { this.face = ''; this.cast = {}; this.was = {}; for (const e of $('tkFace').children) { e.style.transition = ''; e.classList.remove('on', 'dim'); } }
  // 玩家做完要做的事
  did(act) { if (this.on && this.act === act) this.next(); }
  tap() { if (!this.blocking || this.asking) return; if (this.n < this.chars.length) { this.n = this.chars.length; $('tkText').textContent = this.text; $('talk').classList.add('end'); } else { this.x.sfx('ui'); this.next(); } }
  update(dt) {
    if (!this.blocking || this.asking || this.n >= this.chars.length) return; this.t += dt; const last = this.chars[this.n - 1], wait = '。！？…'.includes(last) ? .2 : last === '，' ? .1 : .034;
    if (this.t >= wait) { this.t = 0; this.n++; $('tkText').textContent = this.chars.slice(0, this.n).join(''); if (this.n % 2 && !'，。！？… '.includes(this.chars[this.n - 1])) this.x.voice(this.who); if (this.n >= this.chars.length) $('talk').classList.add('end'); }
  }
  get talking() { return this.blocking && !this.asking && this.n < this.chars.length ? this.who : ''; }
  skip() { if (this.on) this.end(); }
  end() { this.on = false; this.hide(); this.act = null; this.asking = false; $('talk').hidden = $('tkSkip').hidden = true; $('tkAsk').textContent = ''; const d = this.done; this.done = null; this.x.leave(this.id, this.replay); d?.(); }
}
