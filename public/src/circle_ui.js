// Meclis ekranı: köyün neyi dert ettiği, neyi oyladığı, ne kurduğu, kimin söz sahibi olduğu ve hangi töreleri koyduğu.
import { MIND, MIND_MODES, WOES, CURES, CUSTOMS, POSTS } from './sim/minddata.js';
import { ZONE } from './sim/citydata.js';

const STATE = { ask: 'Sana soruyor', wait: 'Malzeme bekliyor', build: 'Yapılıyor', test: 'Deneniyor', good: 'İşe yaradı', bad: 'Tutmadı', undone: 'Geri alındı' };
export function circleUi(c) {
  const { el, symbol } = c, W = c.world, who = (id, n) => (W().person(id) ? c.nameLink(id, n) : el('span', '', n));
  const nums = (cost) => Object.entries(cost ?? {}).map(([k, n]) => { const m = el('span', 'mat'); m.append(symbol(k), String(n)); return m; });
  /** Tek iş satırı. */
  function work(w) {
    const v = W(), d = el('div', `cwork ${w.state}`), head = el('p'), t = el('b', '', w.name), foot = el('div', 'foot'); head.append(t, ' ', who(w.by, w.byName), ' ', el('span', 'tag', STATE[w.state])); d.append(head);
    const say = w.state === 'good' ? (w.steps ? `Günde ${w.steps} kez üstünden geçiliyor.` : 'Dert azaldı, köy bunu öğrendi.') : w.note ? `${w.note[0].toLocaleUpperCase('tr')}${w.note.slice(1)}.` : w.state === 'test' ? `${Math.max(1, w.done + MIND.judge - v.day)} gün sonra işe yarayıp yaramadığına bakacaklar.` : w.custom ? CUSTOMS[w.custom].text : `Derdi: ${WOES[w.woe].name.toLocaleLowerCase('tr')}.`;
    d.append(el('p', 'dim', `${w.day}. gün, ${w.votes[0]} evet ${w.votes[1]} hayır. ${say}`)); if (['ask', 'wait'].includes(w.state)) foot.append(...nums(w.cost));
    const b = (n, cls, fn) => { const q = el('button', cls, n); q.onclick = fn; foot.append(q); }; if (w.cure) b('Göster', '', () => c.look(w.x + 0.5, w.y + 0.5));
    if (w.state === 'ask') { b('Yapın', 'on', () => { const r = v.answerWork(w.id, true); r.ok ? c.sound('place') : c.no(r.reason); c.redraw(); c.refresh(); }); b('Olmasın', '', () => { v.answerWork(w.id, false); c.sound('click'); c.redraw(); c.refresh(); }); }
    if (v.canUndo(w)) { const q = el('button', '', 'Geri al'); q.title = `Tam iade. İlk ${MIND.undo} gün.`; q.onclick = () => { const r = v.undoWork(w.id); r.ok ? c.sound('click') : c.no(r.reason); c.redraw(); c.refresh(); }; foot.append(q); } d.append(foot); return d;
  }
  function box() {
    const w = W(), q = w.circle, root = el('div', 'circle'), left = el('div'), right = el('div'), sec = (to, t, ...n) => { const s = el('section'); s.append(el('h2', '', t), ...n); to.append(s); return s; };
    const modes = el('div', 'steps'); MIND_MODES.forEach((m, i) => { const b = el('button', q.mode === i ? 'on' : '', m.name); b.setAttribute('aria-pressed', q.mode === i); b.onclick = () => { w.setMode(i); c.sound('click'); c.redraw(); }; modes.append(b); });
    const keep = el('button', '', 'Dokunulmaz yer çiz'); keep.title = 'Boyadığın yere köylüler kendi başlarına bir şey kurmaz.'; keep.onclick = () => c.paint(ZONE.keep); sec(left, 'Kararı kim verir?', modes, el('p', 'dim', MIND_MODES[q.mode].text), keep);
    const live = q.works.filter((o) => ['ask', 'wait', 'build', 'test'].includes(o.state)).reverse(), past = q.works.filter((o) => ['good', 'bad', 'undone'].includes(o.state)).reverse();
    sec(left, 'Köyün işleri', ...(live.length ? live.map(work) : [el('p', 'dim', w.day < MIND.from ? `İlk meclis ${MIND.from}. günün sabahında toplanır.` : 'Şu an süren bir işleri yok.')])); if (past.length) sec(left, 'Olup bitenler', ...past.map(work));
    const joy = Math.round(w.villageJoy()), pools = w.aches().filter((p) => p.w >= 0.25).slice(0, 6), list = el('div', 'woes'); for (const p of pools) { const r = el('button', 'woe'); r.append(symbol(WOES[p.k].icon), el('b', '', WOES[p.k].name), el('span', 'dim', `${p.who.length} kişi`), c.bar(p.w)); r.title = `${p.who.slice(0, 5).map((v) => v.name).join(', ')}. Tıkla: yerini göster.`; r.onclick = () => c.look(p.x, p.y); list.append(r); }
    sec(right, 'Köyün hâli', el('p', '', `Gönüller ${joy >= 70 ? 'şen' : joy >= 52 ? 'hoş' : joy >= 38 ? 'biraz sıkkın' : 'kırgın'} (${joy}/100).`), c.bar(joy / 100), el('p', 'dim', pools.length ? 'Bugünlerde en çok bunlardan yakınıyorlar:' : 'Kimsenin büyük bir derdi yok.'), list);
    const head = w.person(q.speaker), ul = el('ul', 'posts'); if (head) { const li = el('li'); li.append(el('span', 'dim', 'Sözcü '), who(head.id, head.name)); ul.append(li); } for (const k in POSTS) { const v = w.person(q.posts[k]); if (!v) continue; const li = el('li'); li.append(el('span', 'dim', `${POSTS[k]} `), who(v.id, v.name)); if (q.calls?.[k]) li.append(el('em', '', ` el istiyor: ${q.calls[k]}`)); ul.append(li); }
    sec(right, 'Söz sahipleri', head ? ul : el('p', 'dim', 'Henüz kimse seçilmedi.'), el('p', 'dim', `${MIND.term} günde bir yeniden seçilirler. Başlar, işler aksayınca köylüleri oraya çağırır.`));
    const laws = q.customs.map((o) => { const d = el('div', 'cwork good'), t = el('p'), b = el('button', '', 'Kaldır'); t.append(symbol(CUSTOMS[o.id].icon), ' ', el('b', '', CUSTOMS[o.id].name), ' ', el('span', 'dim', `${o.by ?? 'Köy'}, ${o.day}. gün`)); b.onclick = () => { w.dropCustom(o.id); c.redraw(); }; const f = el('div', 'foot'); f.append(b); d.append(t, el('p', 'dim', CUSTOMS[o.id].text), f); return d; });
    sec(right, 'Töreler', ...(laws.length ? laws : [el('p', 'dim', 'Köy henüz kendine bir kural koymadı.')]));
    const know = {}; for (const id in CURES) { const d = CURES[id]; if (w.lore1(d.fam) >= d.step) (know[d.fam] ??= []).push([d.name, w.villagers.filter((v) => (v.mind?.know[d.fam] ?? 0) >= d.step).length]); } const all = Object.values(know).flat(); if (all.length) sec(right, 'Bildikleri', el('p', '', all.map(([n, k]) => `${n} (${k} kişi)`).join(', ') + '.'), el('p', 'dim', w.has('school') ? 'Okul bildiklerini saklıyor, kimse ölünce kaybolmaz.' : 'Yaparak öğrenir, konuşarak öğretirler. Bilenlerin hepsi ölürse unutulur; okul bunu önler.'));
    const log = q.log.map((l, i) => { const d = el('details'); d.open = i === 0; const s = el('summary', '', `${l.day}. günün meclisi`); if (l.made.length) s.append(el('span', 'dim', ` ${l.made.join('. ')}`)); d.append(s); for (const o of l.lines) { const p = el('p', o.up > 0 ? 'yes' : o.up < 0 ? 'nay' : ''); p.append(who(o.id, o.n), `: ${o.t}`); d.append(p); } return d; }); if (log.length) sec(right, 'Ocak başında konuşulanlar', ...log);
    root.append(left, right); return root;
  }
  return { box, work };
}
