// Yol ayrımı. Yalnızca bitmiş durağın gerçekten gönderdiği yük karşıya ulaşır.
// Dünyalar, hükümler ve rekorlar bağımsız Ocak Yolları kayıtlarıyla karışmaz.
import { TRIALS, CALENDAR, finished, progress, sendParcel, shipment } from './trials.js';

const first = {
  ...TRIALS[0], id:'fork-home', seed:6200, name:'Kavaklık',
  story:'Şafakta yola çıkacak aileler için bir ev kur. Ayırdığın odun bir sonraki köye gidecek.',
  hint:'Yük göndermesen de ana hedefi tutturunca ilerlersin. Gönderdiğin her yirmi odun sonraki durakta bir yük eder.',
};
const port = {
  ...TRIALS[1], id:'fork-port', seed:6211, name:'Tuz İskelesi',
  story:'Ağlar kıyıda bekliyor. Bir iskele kurup dağdaki savunmacılara üç sandık balık yolla.',
  hint:'İskelede balık tutmak için Yemek işine öncelik ver. Son durakta taze balığı sofraya yakın boşalt.',
};
const pass = {
  ...CALENDAR[3], id:'fork-pass', number:undefined, seed:6220, name:'Boz Yamaç', size:192, map:'highland',
  goals:[...CALENDAR[3].goals.slice(0,2),TRIALS[2].goals[2]],
  story:'Taş ocağını üç kuleyle koru. Fazla taşı son köye ulaştırırsan orada daha erken savunma kurabilirsin.',
  hint:'Taşın tamamını gönderirsen yeni kuleye yetmeyebilir. Önce savunmayı kur.',
};
const last = {
  ...TRIALS[2], id:'fork-last', seed:6232, name:'Son Geçit',
  goals:[...TRIALS[2].goals.slice(0,2),CALENDAR[2].goals[0]],
  story:'Dört kuleyi üçüncü gece boyunca ayakta tut. Komşu köylerin gece ateşleri için mana yolla.',
  hint:'Kuleleri erkenden kur. Buluşlar için Bilge Evi, mana için Tapınak gerekir.',
};

export const STAGES = [[first],[port,pass],[last]];
export const chapter = id => STAGES.flat().find(t => t.id === id);
export const scoreOf = past => past.reduce((s,p) => s+p.stars,0);
export const choices = book => book.now ? [chapter(book.now.id)] : STAGES[book.past.length] ?? [];
export const CROSSROADS_KEY = 'koyatesi.yolayrimi.1';

const blank = () => ({ past:[], now:null, best:{} });
const int = (x, limit) => Number.isSafeInteger(x) && x >= 0 && x <= limit;
const validLoad = (t, amount) => int(amount,shipment(t).need) && amount % shipment(t).batch === 0;
const previous = past => past.length ? shipment(chapter(past.at(-1).id)) : null;
const validTaken = (past,n) => int(n,past.at(-1)?.sent ?? 0) && (!n || n % previous(past).batch === 0);

// Tek yuvada köy ve kargo aynı yazımda güncellenir. Okuduğumuzdan beri başka
// sekme ilerlediyse onun kaydının üzerine eski dünyayı yazma.
function parse(raw) {
  const data = JSON.parse(raw), book = blank();
  if (!Array.isArray(data?.past) || data.past.length > STAGES.length ||
      !data.best || typeof data.best !== 'object' || Array.isArray(data.best)) return null;
  for (const t of STAGES[1]) {
    const n = data.best[t.id] ?? 0;
    if (!int(n,9)) return null;
    if (n) book.best[t.id] = n;
  }
  for (const p of data.past) {
    const t = choices(book).find(t => t.id === p?.id);
    if (!t || !int(p.stars,3) || !p.stars || !validLoad(t,p.sent)) return null;
    const full = p.sent === shipment(t).need;
    if ((t === port && !full) || (p.stars === 3 && !full) || (full && t !== port && p.stars < 2)) return null;
    book.past.push({id:t.id,stars:p.stars,sent:p.sent});
  }
  if (data.now !== null) {
    const q = data.now, t = choices(book).find(t => t.id === q?.id);
    if (!t || !validLoad(t,q.sent) || !validTaken(book.past,q.taken) || typeof q.game !== 'string' || !q.game) return null;
    book.now = {id:t.id,sent:q.sent,taken:q.taken,game:q.game};
  }
  return book;
}

export function crossingStore(storage) {
  function read() {
    let raw;
    try {
      raw = storage().getItem(CROSSROADS_KEY);
      const book = raw === null ? blank() : parse(raw);
      if (book) return { ...book, raw };
    } catch { /* Bozuk veri ancak açık sıfırlama komutuyla değişir. */ }
    return { ...blank(), raw, broken:true };
  }
  function write(book,next) {
    try {
      const s = storage();
      if (s.getItem(CROSSROADS_KEY) !== book.raw) return false;
      const raw = JSON.stringify(next);
      s.setItem(CROSSROADS_KEY,raw);
      Object.assign(book,next,{ raw,broken:false });
      return true;
    } catch { return false; }
  }
  function reset(book) { return write(book,{...blank(),best:book.best}); }
  function checkpoint(run,w) {
    const { book,trial:t,sent,taken } = run;
    if (book.broken || !choices(book).includes(t) || finished(run,w) || w.seed !== t.seed ||
        !validLoad(t,sent) || !validTaken(book.past,taken) ||
        (book.now && (sent < book.now.sent || taken < book.now.taken))) return false;
    const now = { id:t.id, sent, taken, game:w.save() };
    return write(book,{ past:book.past,now,best:book.best });
  }
  function open(book,t,World) {
    if (book.broken || !choices(book).includes(t)) return null;
    const q = book.now;
    const run = { book, trial:t, sent:q?.sent ?? 0, taken:q?.taken ?? 0 };
    try {
      const w = q ? World.load(q.game) : new World(t.seed,t.level,t.map,null,t.size);
      if (w.seed !== t.seed || w.map !== t.map || w.size !== t.size || w.difficulty !== t.level ||
          !Number.isInteger(w.day) || w.day < 1 || finished(run,w)) return null;
      if (!q && !checkpoint(run,w)) return null;
      return { w,run };
    } catch { return null; }
  }
  function finish(run,w) {
    const { book,trial:t,sent } = run, result = progress(run,w);
    if (!result.done || book.now?.id !== t.id || w.seed !== t.seed || !validLoad(t,sent) || sent < book.now.sent) return false;
    const past = [...book.past], best = {...book.best};
    if (result.won) past.push({id:t.id,sent,stars:result.stars});
    if (past.length === STAGES.length) {
      const branch = past[1].id;
      best[branch] = Math.max(best[branch] ?? 0,scoreOf(past));
    }
    return write(book,{past,now:null,best});
  }
  function unload(run,w) {
    const q = cargo(run,w);
    if (!q?.ok) return false;
    const before = w.res[q.key];
    w.res[q.key] += q.batch;
    run.taken += q.batch;
    if (checkpoint(run,w)) return true;
    run.taken -= q.batch;
    w.res[q.key] = before;
    return false;
  }
  function dispatch(run,w) {
    const { key } = shipment(run.trial), before = w.res[key], sent = run.sent;
    if (!sendParcel(run,w)) return false;
    if (checkpoint(run,w)) return true;
    run.sent = sent;
    w.res[key] = before;
    return false;
  }
  return { read, reset, open, checkpoint, finish, unload, dispatch };
}

export function cargo(run,w) {
  const { past } = run.book, g = previous(past);
  if (!g) return null;
  const left = past.at(-1).sent-run.taken;
  return { key:g.key,batch:g.batch,left,ok:!finished(run,w) && left >= g.batch && w.res[g.key]+g.batch <= w.cap };
}
