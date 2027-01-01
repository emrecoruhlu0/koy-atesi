// Göçebeler: bazı akşamlar karanlıktan köyün ışığına gelen kervanlar. Yöntemler World sınıfına eklenir (world.js sonu).
import { N, NOMAD, NOMADS, BORN_TRADES, TRADES, SKILL, TIME, HEALTH } from './data.js';

const keys = Object.keys;

export const Nomads = {
  /** Akşam: ışığı gören bir kervan gelebilir. İçinde kim olduğunu ancak belirtilerden sezersin. */
  nomadDusk() {
    if (this.day < NOMAD.from || this.isGreat() || this.day - this.lastNomad < NOMAD.gap || this.lrand() > NOMAD.chance || !this.villagers.length) return;
    let r = this.lrand(), kind = 'story'; for (const k of keys(NOMADS)) { r -= NOMADS[k].share; if (r <= 0) { kind = k; break; } }
    const a = this.lrand() * Math.PI * 2, i = this.nearestOpen(Math.round(this.hx + Math.cos(a) * NOMAD.far), Math.round(this.hy + Math.sin(a) * NOMAD.far)); if (i < 0) return;
    const signs = this.lrand() < NOMAD.honest ? NOMADS[kind].signs : NOMAD.vague, n = 3 + Math.floor(this.lrand() * 3), x = i % N, y = (i / N) | 0; this.lastNomad = this.day;
    this.nomads = { kind, n, x, y, state: 'wait', look: Math.floor(this.lrand() * 1000) }; this.reveal(x, y, 3);
    this.askPlayer({ kind: 'Nomads', title: 'Karanlıktan bir göçebe kervanı geldi', text: `${n} kişi ışığınızı görüp gelmiş, bir gece için yer istiyorlar. ${signs[Math.floor(this.lrand() * signs.length)]}`, x, y, till: TIME.day + TIME.dusk + 12,
      opts: [{ label: 'İçeri al', cost: { food: NOMAD.food }, note: 'Ateşin başında ağırla' }, { label: 'Al, ama gözünü ayırma', cost: { food: NOMAD.food }, need: 'hasSpareGuard', why: 'Boşta bekçi yok', note: 'Bir bekçi bu gece onların başında durur' }, { label: 'Dışarıda bırak', note: 'Gece ne olursa olur' }] });
  },
  onNomads(d, i) {
    const q = this.nomads; if (!q) return;
    q.state = i === 0 ? 'in' : i === 1 ? 'watched' : 'out';
    if (q.state !== 'out') { q.x = this.hx + 2.5; q.y = this.hy + 3; this.swayKarma?.(2); this.shiftNomadTrust?.(i === 0 ? 15 : 8); }
    if (i === 1) { const v = this.villagers.find((o) => o.guard && !o.away && !o.rest); if (v) { this.dropJob(v); q.watch = v.id; } }
    this.say(q.state === 'out' ? 'Kervan karanlığa doğru çekildi, uzakta küçük bir ateş yaktı.' : 'Göçebeler köy ateşinin çevresine yerleşti.', 'info', q.x, q.y);
  },
  /** Sabah: gecenin sonucu ortaya çıkar. */
  nomadDawn() {
    const q = this.nomads; if (!q) return; this.nomads = null; const seen = q.state === 'watched', say = (t, l = 'good') => this.say(t, l, ...this.placeOf());
    if (q.state === 'wait') q.state = 'out';
    if (q.state === 'out') {
      const r = this.lrand(); this.swayKarma?.(-2);
      if (q.kind === 'spy') return say('Kervan gece hiç ateş yakmamış. Sabah hiçbir iz bırakmadan gitmişler. Belki de iyi ki almadınız.', 'info');
      if (r < 0.42) { this.mood(-5); const n = 12 + Math.floor(this.lrand() * 14); this.gain('food', n); this.gain('wood', n); say(`Göçebelerin ateşi sönmüş, yerde sürüklenme izleri var. Geriye kalan eşyaları köye taşıdınız: ${n} tahıl, ${n} odun.`, 'critical'); if (this.lrand() < 0.35) this.giveRelic('Küllerin arasında bir şey parlıyordu.'); return; }
      return say('Göçebeler sabah erkenden yola çıkmış. Küllerin yanına bir taş dizisi bırakmışlar: "Unutmayız."', 'info');
    }
    if (q.kind === 'story') { this.mood(seen ? 3 : 7); const open = this.openIdeas(), v = this.adults[Math.floor(this.lrand() * this.adults.length)]; say(seen ? 'Göçebeler başlarında bekçi durunca az konuştu, yine de bir türkü bıraktılar.' : 'Göçebeler sabaha kadar uzak diyarları anlattı, kimse uyumak istemedi.'); if (!seen && open.length && v) this.inspire(open[Math.floor(this.lrand() * open.length)], 0.3, v, 'Göçebenin anlattığı masalı düşünürken'); }
    if (q.kind === 'master') {
      if (this.villagers.length >= this.housing + 1) { say('Kervandaki usta kalmak istedi ama boş ev yoktu. Aletlerini size bıraktı.', 'info'); return this.gain('plank', 10); }
      const v = this.addVillager(), k = BORN_TRADES[Math.floor(this.lrand() * BORN_TRADES.length)]; v.skill = { [k]: SKILL.xp[2] }; this.remember(v, 'Göçebe kervanından ayrılıp köyde kaldı'); say(`Kervandan ${this.tag(v)} köyde kalmaya karar verdi. Yıllardır yaptığı iş: ${TRADES[k]}.`);
    }
    if (q.kind === 'relic') { if (seen) { this.res.gold += 15; say('Göçebeler ağırlamanıza karşılık 15 altın bıraktı. Bekçiyi görünce asıl hazinelerini göstermediler.', 'info'); } else this.giveRelic('Göçebeler ateşinizin hakkını ödedi.'); }
    if (q.kind === 'sick') { const well = this.villagers.filter((v) => !v.sick && !(v.immune > this.day)); const n = Math.min(well.length, seen ? 1 : 3); for (let k = 0; k < n; k++) Object.assign(well.splice(Math.floor(this.lrand() * well.length), 1)[0], { sick: HEALTH.days, cure: 0 }); this.mood(2); say(`Kervan hastaymış. ${n} köylüye bulaştı.${seen ? ' Bekçi onları ayrı tuttuğu için yayılmadı.' : ''}`, 'warning'); }
    if (q.kind === 'spy') {
      if (seen) { this.mood(5); this.lord.anger = Math.min(4, this.lord.anger + 1); this.lord.caught = this.day; return say(`Bekçin birini ambarın kilidiyle uğraşırken yakaladı: ${this.lord.name} göndermiş! Bugünkü planı da ağzından kaçırdı.`); }
      const f = Math.floor(this.res.food * 0.15), m = Math.floor(this.res.mana * 0.25); this.res.food -= f; this.res.mana -= m; this.lord.blind = this.day; this.mood(-4); say(`Göçebeler gece yarısı kaybolmuş, ambarın kapısı açık. ${f} tahıl, ${m} mana eksik. Aralarında ${this.lord.name} casusu varmış.`, 'critical');
    }
  },
};
