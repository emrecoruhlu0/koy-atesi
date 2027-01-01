// Yaparak keşif, bilgelerin fikirleri, buluş sahipleri ve isim bağları. Yöntemler World sınıfına eklenir (world.js sonu).
import { PATHS, TECHS, TECH_FX, IDEA, DEEDS, TRADES, RANKS } from './data.js';

const TAG = /\u0001(\d+)\u0002([^\u0003]*)\u0003/g;
/** İsim işaretli metni düz metne ve bağ listesine ayırır: { text, who: [[başlangıç, uzunluk, kişi]] }. */
export function untag(s) {
  const who = [];
  let text = '', at = 0;
  for (const m of s.matchAll(TAG)) { text += s.slice(at, m.index); who.push([text.length, m[2].length, Number(m[1])]); text += m[2]; at = m.index + m[0].length; }
  return { text: text + s.slice(at), ...(who.length ? { who } : {}) };
}
/** Türkçe iyelik eki: Defne'nin, Toprak'ın. */
export function genitive(name) {
  const v = [...name.toLocaleLowerCase('tr')].filter((c) => 'aıoueiöü'.includes(c)).pop() ?? 'e', end = 'aıoueiöü'.includes(name.at(-1).toLocaleLowerCase('tr'));
  return `'${end ? 'n' : ''}${{ a: 'ı', ı: 'ı', o: 'u', u: 'u', e: 'i', i: 'i', ö: 'ü', ü: 'ü' }[v]}n`;
}
export const freshTech = () => ({ done: [], active: null, progress: 0, deeds: {}, ideas: {}, by: {}, books: {}, muse: 0, queue: [], found: [], deep: {}, deepSum: 0 });

export const Ideas = {
  /** Metinde tıklanabilir kişi adı. */
  tag(v, full) { return `\u0001${v.id}\u0002${full ? this.fullName(v) : v.name}\u0003`; },
  /** Ölünün yattığı yer: mezarlık varsa orası, yoksa öldüğü yer. Yaşayan ya da başka köyde ölen için yer yoktur. */
  graveOf(id) {
    const t = this.tree[id];
    if (!t?.d) return null;
    const yard = this.buildings.find((b) => b.type === 'graveyard' && b.built);
    return { id, ...t, ...(t.x === undefined ? { x: undefined } : yard ? { x: yard.x + yard.w / 2, y: yard.y + yard.h / 2, yard: yard.id } : {}) };
  },
  /** Köylülerin yaptığı işler birikir, yeterince yapılınca ilgili buluşun fikri doğar. */
  deed(key, n, v) {
    this.tallyDeed(key, n);
    const d = this.tech.deeds, was = d[key] ?? 0;
    d[key] = was + n;
    for (const id in DEEDS) { const [k, need, why] = DEEDS[id]; if (k === key && was < need && d[key] >= need && !this.knows(id) && !this.knows(TECHS[id].rival)) this.inspire(id, IDEA.deed, v ?? this.adults[0], why); }
  },
  inspire(id, share, v, why) {
    if (!v) return;
    const t = this.tech, i = (t.ideas[id] ??= { p: 0, id: v.id, n: v.name, why }), add = Math.min(IDEA.max - i.p, share);
    if (add <= 0) return;
    i.p += add;
    if (t.active === id) t.progress = Math.min(this.techWork(id) - 0.01, t.progress + add * this.techWork(id));
    this.remember(v, `${TECHS[id].name} fikrini buldu`);
    this.say(`${why} ${this.tag(v)} bir fikir buldu: ${TECHS[id].name}. Araştırmanın %${Math.round(i.p * 100)} kadarı hazır.`, 'good', v.x, v.y);
    this.emit({ type: 'idea', x: v.x, y: v.y });
  },
  /** Bilgelerin üzerinde düşünebileceği buluşlar. */
  openIdeas() { return this.regularTechs().filter((id) => (this.tech.ideas[id]?.p ?? 0) < IDEA.sage - 1e-9); },
  /** Araştırma yokken Bilge Evi'nde düşünmek. */
  ponder(v, work) {
    const open = this.openIdeas();
    if (!open.length) return this.dropJob(v);
    this.tech.muse += work * this.boon('spark') * (this.walks('sage') ? PATHS.sage.fx : 1) * (this.knows('school') ? TECH_FX.muse : 1);
    if (this.tech.muse < IDEA.muse) return;
    this.tech.muse = 0;
    const id = open[Math.floor(this.prand() * open.length)];
    this.inspire(id, Math.min(IDEA.share, IDEA.sage - (this.tech.ideas[id]?.p ?? 0)), v, 'Bilge Evi\'nde düşünürken');
  },
  /** Yazı biliniyorsa ölen usta mesleğinin kitabını bırakır. */
  leaveBook(v) {
    const s = this.bestSkill(v);
    if (!this.knows('script') || !s || s.rank < 3 || this.tech.books[s.kind]) return;
    this.tech.books[s.kind] = { id: v.id, n: v.name };
    this.say(`${RANKS[s.rank][0].toLocaleUpperCase('tr')}${RANKS[s.rank].slice(1)} ${TRADES[s.kind]} ${this.tag(v)} bir kitap bıraktı. Bu mesleği herkes daha hızlı öğrenecek.`, 'good', ...this.placeOf('library'));
  },
};
