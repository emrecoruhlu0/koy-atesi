// İcatlar, Karanlığın Efendisi, karar kutusu ve siyaset ekranları. main.js yardımcılarını c ile verir.
import { ACTS, POWERS, QUIRKS, PROBLEMS, PLANS, LORD_TEMPERS, LORD, RELICS, ALLIES, POLITICS, BUILDINGS, MAGE } from './sim/data.js';
import { NEAR, JOINTS } from './sim/neighbours.js';
import { partsOf, deviceCost } from './sim/inventions.js';
import { SEALS } from './sim/endgame.js';

export function sagaUi(c) {
  const { el, symbol, icon, bar, costRow } = c, W = () => c.world();
  /** Kural izin vermiyorsa nedeni yazan düğme. */
  const act = (name, what, can, run, after) => {
    const b = el('button', 'deed'); b.append(el('strong', '', name), el('span', '', can.ok ? what : `${what ? `${what}. ` : ''}${can.reason}.`)); b.disabled = !can.ok;
    b.onclick = () => { const r = run(); if (r?.ok === false) c.no(r.reason); else c.sound('deal'); after(); c.refresh(); }; return b;
  };
  const traits = (key) => { const { acts, power } = partsOf(key); return [...acts.map((a) => ACTS[a].text), POWERS[power].text]; };
  let merging = null;

  // ---------- icatlar ----------
  function inventCard(i, redraw) {
    const w = W(), card = el('section', 'ally invent'), head = el('h2'), pic = el('canvas'); icon('device', pic, { mat: i.key }); head.append(pic, i.name); card.append(head);
    card.append(el('p', 'dim', `${i.by.n}, ${i.day}. gün. Seviye ${i.lv}, güç %${Math.round(i.grade * (1 + 0.22 * (i.lv - 1)) * 100)}. Kurulu ${w.copiesOf(i)}/${w.copyMax(i)}.`));
    for (const t of traits(i.key)) card.append(el('p', '', t));
    for (const q of i.quirks) card.append(el('p', QUIRKS[q].good ? 'plus' : 'flaw', `${QUIRKS[q].name}: ${QUIRKS[q].text}`));
    if (i.parents) card.append(el('p', 'dim', `${i.parents.join(' ile ')} birleşti.`)); if (i.kills) card.append(el('p', 'dim', `${i.kills} düşman vurdu.`)); if (i.wise >= i.lv) card.append(el('p', 'flaw', 'Karanlığın Efendisi bu makineyi tanıyor, düşmana az işler.'));
    const cost = costRow(deviceCost(i.key)); cost.prepend(el('span', 'dim', 'Kurmak: ')); card.append(cost);
    const free = w.copiesOf(i) < w.copyMax(i);
    card.append(act('Kur', 'Eline al, haritada yer seç', free ? { ok: true } : { ok: false, reason: 'Daha fazlası için geliştir' }, () => { c.build(i.key); return { ok: true }; }, () => {}));
    card.append(act(w.badQuirk(i) ? 'Kusurunu gider' : 'Geliştir', w.badQuirk(i) ? 'Mucit kusurun üstünde çalışır' : 'Daha güçlü olur, bir tane daha kurulur', w.canImprove(i), () => w.refine(i), redraw));
    if (partsOf(i.key).acts.length === 1) {
      if (merging && merging !== i) card.append(act('Bununla birleştir', `${merging.name} ile tek makine olur`, w.canMerge(merging, i), () => { const r = w.merge(merging, i); merging = null; return r; }, redraw));
      else card.append(act(merging === i ? 'Vazgeç' : 'Birleştir', merging === i ? 'Şimdi öteki icadı seç' : 'İki icattan iki işli tek makine çıkar', { ok: true }, () => { merging = merging === i ? null : i; }, redraw));
    }
    let sure = false; const s = el('button', '', 'Hurdaya ayır'); s.onclick = () => { if (!sure) { sure = true; s.textContent = 'Kurulu olanlar da sökülür. Emin misin?'; return; } if (merging === i) merging = null; w.scrap(i); redraw(); c.refresh(); }; card.append(s); return card;
  }
  function inventBox() {
    const w = W(), box = el('div', 'page'), redraw = c.redraw, v = w.inventors[0], q = w.inv.work, can = w.canAsk();
    box.append(el('p', 'lead', 'Hangi parçaların geçindiği her oyunda değişir. Mucitler deneyerek öğrenir, sonuç her zaman beklendiği gibi olmaz.'));
    box.append(el('p', '', !v ? 'Köyde henüz mucit yok. Meraklı bir köylü birkaç gün içinde ortaya çıkar, Mucit Atölyesi bunu kolaylaştırır.' : `Mucit: ${w.inventors.map((o) => `${o.name} (${o.inventor.made} icat)`).join(', ')}.${w.workshop ? '' : ' Çalışması için Mucit Atölyesi gerek.'}`));
    if (q) { const names = { new: q.ask ? `"${PROBLEMS[q.ask].text}" derdine çare arıyor` : `kendi fikri üstünde çalışıyor, çünkü ${q.why}`, improve: 'bir icadı geliştiriyor', merge: 'iki icadı birleştiriyor' }; const d = el('div', 'work'); d.append(el('p', '', `${v?.name ?? 'Mucit'} ${names[q.kind]}.`), bar(q.t / q.need)); if (!q.paid) { const r = costRow(q.cost); r.prepend(el('span', 'dim', 'Başlamak için: ')); d.append(r); } box.append(d); }
    box.append(el('h2', '', 'Mucide bir dert anlat')); const row = el('div', 'goals'), now = (p) => { try { return PROBLEMS[p].when(w); } catch { return false; } };
    for (const p of Object.keys(PROBLEMS).sort((a, b) => now(b) - now(a))) { const b = el('button', now(p) ? 'call' : ''); b.append(el('span', '', PROBLEMS[p].text), el('span', 'dim', now(p) ? 'şu an dert' : '')); b.disabled = !can.ok; b.onclick = () => { const r = w.askInventor(p); if (!r.ok) c.no(r.reason); else c.sound('deal'); redraw(); c.refresh(); }; row.append(b); }
    box.append(row); if (!can.ok) box.append(el('p', 'dim', `${can.reason}.`));
    box.append(el('h2', '', `İcatlar (${w.inv.list.length})`)); const list = el('div', 'allies'); for (const i of [...w.inv.list].reverse()) list.append(inventCard(i, redraw)); box.append(w.inv.list.length ? list : el('p', 'dim', 'Henüz icat yok.'));
    const known = Object.entries(w.inv.known).sort((a, b) => b[1] - a[1]); box.append(el('h2', '', 'Doğa defteri'), el('p', 'dim', 'Denemelerden öğrenilenler. Mucitler kavgalı parçalardan kaçınır.'));
    const book = el('div', 'pairs'); for (const [k, s] of known) { const [a, b] = k.split('|'); book.append(el('span', s < 0 ? 'bad' : s > 0 ? 'good' : '', `${w.partName(a)} + ${w.partName(b)}: ${s < 0 ? 'geçinmiyor' : s === 0 ? 'kayıtsız' : s === 1 ? 'uyumlu' : 'çok uyumlu'}`)); } box.append(known.length ? book : el('p', 'dim', 'Defter boş.'));
    for (const n of [...w.inv.diary].reverse().slice(0, 8)) box.append(el('p', 'dim', `${n.day}. gün: ${n.text}`)); return box;
  }
  /** Eldeki "İcat" aracının seçenek kutusu. */
  function devicePicker(box, now, choose) { const w = W(); box.replaceChildren(...(w.inv.list.length ? w.inv.list.map((i) => { const b = el('button', i.key === now ? 'on' : ''), pic = el('canvas'), t = el('span', 'txt'); icon('device', pic, { mat: i.key }); t.append(el('strong', '', i.name), costRow(deviceCost(i.key), 'cost'), el('span', 'why', `${ACTS[partsOf(i.key).acts[0]].text} ${w.copiesOf(i)}/${w.copyMax(i)}`)); b.append(pic, t); b.onclick = () => { b.blur(); choose(i.key); }; return b; }) : [el('p', 'dim', 'Henüz icat yok. Mucit Atölyesi kur, mucidin bir şey bulsun.')])); }

  // ---------- Karanlığın Efendisi ----------
  function lordBox() {
    const w = W(), L = w.lord, t = LORD_TEMPERS[L.temper], box = el('div', 'page'), p = L.plan;
    box.append(el('p', 'lead', `${L.name} her gün köyünü izler, savunmana göre plan kurar.`), el('p', '', `Huyu: ${t.name}. ${t.text}`), el('p', '', L.anger ? `Öfkesi ${L.anger}/${LORD.angry}. Öfkelendikçe daha kalabalık gelir.` : 'Şu an öfkeli değil.'));
    box.append(el('h2', '', 'Bu gece')); box.append(el('p', '', L.pact ? `Aranızda söz var, ${L.pact.until}. gecenin sonuna dek saldırmaz. Büyük gece bu sözün dışındadır.` : p?.known ? `${PLANS[p.kind].name}: ${PLANS[p.kind].tell} ${p.off ? 'Hazırlığını bozdun.' : p.ambush ? 'Yoluna pusu kurdun.' : ''}` : L.trace ? 'Köyün dışında izler var. Bir gözcü yollarsan planını öğrenirsin.' : w.day < LORD.from ? 'Henüz sizi tanımıyor.' : 'Ne kurduğunu bilmiyorsun.'));
    if (L.trace) box.append(act('İzin peşine gözcü yolla', 'Gözcü izin sonuna varınca planı öğrenirsin', w.canTrack(), () => w.track(), c.redraw));
    box.append(
      act('Karşı istihbarat yürüt (25 altın, 10 mana)', 'Efendi planını açar, öfkesini azaltır ve bu gece kulelere +%15 güç verir', w.canCounterLordIntel(), () => w.counterLordIntel(), c.redraw),
      act('Efendiye meydan oku!', 'Bu gece akını +%25 büyütür; bina kaybetmezsen şafakta +45 altın, +25 mana, +2 mücevher', w.canDefyLord(), () => w.defyLord(), c.redraw),
    );
    const past = L.past.slice(0, p && !p.known ? -1 : undefined); if (past.length) box.append(el('h2', '', 'Eski planları'), el('p', '', past.map((q) => `${q.day}. gün ${PLANS[q.kind].name.toLocaleLowerCase('tr')}`).join(', ')));
    const wise = w.inv.list.filter((i) => i.wise >= i.lv); if (wise.length) box.append(el('p', 'flaw', `Tanıdığı icatlar: ${wise.map((i) => i.name).join(', ')}. Geliştirirsen yine işler.`));
    box.append(el('h2', '', 'Yadigârlar')); if (!w.relics.length) box.append(el('p', 'dim', 'Göçebeleri iyi ağırlarsan yadigâr bırakabilirler.')); for (const k of w.relics) box.append(el('p', '', `${RELICS[k].name}: ${RELICS[k].text}`));
    const eg = w.endgame ?? {}, top = w.topTowerKill?.(), hm = w.battleSummary?.();
    box.append(el('h2', '', 'Savaş Dökümü'));
    box.append(el('p', '', `Toplam gece düşmanı: ${eg.totalKills ?? 0} · Kusursuz gece: ${eg.perfectNights ?? 0}${eg.lastGrade ? ` · Son gece derecesi: ${eg.lastGrade}` : ''}${top ? ` · En etkili kule: ${BUILDINGS[top.type]?.name ?? top.type} (${top.count})` : ''}.`));
    if (hm?.killZone || hm?.weakSpot) {
      box.append(el('p', 'dim', `Cephe analizi — ${hm.killZone ? `En güçlü hat: ${hm.killZone.dir} (${hm.killZone.count} düşman)` : ''}${hm.killZone && hm.weakSpot ? ' · ' : ''}${hm.weakSpot ? `En çok yara alan cephe: ${hm.weakSpot.dir} (${hm.weakSpot.count} darbe)` : ''}.`));
    }
    box.append(el('h2', '', 'Karanlık Mühürler (Meydan Okuma)'), el('p', 'dim', 'İstediğin mührü açıp kapatabilirsin: geceyi sertleştirir ama yüksek ödül verir.'));
    for (const [sid, sd] of Object.entries(SEALS)) {
      const on = w.hasSeal?.(sid), b = act(`${sd.name}${on ? ' ✓' : ''}`, `${sd.risk} ${sd.reward}`, { ok: true }, () => w.toggleSeal(sid), c.redraw);
      if (on) b.classList.add('on');
      box.append(b);
    }
    return box;
  }

  // ---------- karar kutusu ----------
  let askAt = 0;
  function askPanel(box) {
    const w = W(), n = w.asks.length, at = n ? ((askAt % n) + n) % n : 0, a = w.asks[at]; box.hidden = !a; if (!a) { box.dataset.k = ''; return; }
    const can = a.opts.map((o, i) => w.canAnswer(a, i)), key = JSON.stringify([a.id, n, at, can]); if (box.dataset.k === key) return; box.dataset.k = key;
    const head = el('h2'); head.append(symbol(a.kind === 'Plan' || a.kind === 'Pact' ? 'dark' : 'event'), a.title); box.replaceChildren(head, el('p', '', a.text)); if (n > 1) { const nav = el('div', 'asknav'), go = (k) => { askAt = at + k; box.dataset.k = ''; c.refresh(); }, l = el('button', '', '‹'), r = el('button', '', '›'); l.title = 'Önceki karar'; r.title = 'Sonraki karar'; l.onclick = () => go(-1); r.onclick = () => go(1); nav.append(l, el('span', '', `${at + 1}. karar, toplam ${n}`), r); box.prepend(nav); }
    a.opts.forEach((o, i) => { const b = el('button', 'choice ask'), t = el('span'); t.append(el('strong', '', o.label), el('small', '', can[i].ok ? o.note ?? '' : `${can[i].reason}.`)); b.append(t); if (o.cost) b.append(costRow(o.cost, 'cost')); b.disabled = !can[i].ok; b.onclick = () => { const r = w.answerAsk(a.id, i); if (r.ok) c.sound('deal'); else c.no(r.reason); c.refresh(); if (r.ok && a.kind === 'Site' && i === 0) c.enter(); }; box.append(b); });
    if (a.x !== undefined) { const g = el('button', '', 'Yerini göster'); g.onclick = () => c.look(a.x, a.y, a.title); box.append(g); }
  }

  // ---------- siyaset ----------
  function politics(card, a, redraw) {
    const w = W(), r = w.rivalOf(a.id), k = w.craftOf(a); card.append(el('p', 'dim', `${w.bondName(a)}.${r ? ` ${ALLIES[r].name} ile araları kötü.` : ' Kimseyle dertleri yok.'}`));
    if (!a.pact) card.append(act('İttifak kur', 'Büyük gecelerde savaşçı yollarlar', w.canPact(a), () => w.makePact(a), redraw));
    if (a.bond <= POLITICS.sour) card.append(act('Barış iste', `${POLITICS.peace} altın öde, eski defter kapansın`, w.canPeace(a), () => w.makePeace(a), redraw));
    if (k) { card.append(el('p', '', `Kendi icatları: ${k.name}. ${ACTS[partsOf(k.key).acts[0]].text}`), act('İcadı satın al', `${k.price} altın`, w.canBuyCraft(a), () => w.buyCraft(a), redraw), act('İcadı çal', 'Casus yakalanırsa dostluk çok düşer', w.canSteal(a), () => w.stealCraft(a), redraw)); }
    const best = w.inv.list.filter((i) => !a.bought?.includes(i.key) && i.how !== 'trade').sort((p, q) => w.priceOf(q) - w.priceOf(p))[0]; if (best) card.append(act(`${best.name} sırrını sat`, `${w.priceOf(best)} altın kazan. Rakipleri kıskanır`, w.canSell(a, best), () => w.sellInvent(a, best), redraw));
  }

  // ---------- komşuyla birlikte ----------
  /** Elçi, şölen, ortak iş, iyilik borcu ve arabuluculuk. */
  function together(card, a, redraw) {
    const w = W(), d = ALLIES[a.id], out = w.envoyOut(a), can = w.canEnvoy(a);
    card.append(el('h3', '', 'Elçi yolla'), el('p', 'dim', out ? `${out.name} orada, ${Math.max(1, out.away - w.day)} gün sonra döner.` : `İki gün kalır, ${NEAR.envoy.food} tahıl yolluk alır. İyi ağırlanırsa dostluk ${NEAR.envoy.bond} artar, onların işini öğrenir.${can.ok ? ' Kim gitsin?' : ` ${can.reason}.`}`));
    if (!out && can.ok) for (const { v, p } of w.envoys(a)) { const o = w.viewOf(v, a.id); card.append(act(v.name, `Şansı %${Math.round(p * 100)}. ${o.n >= NEAR.like ? 'Onları sever' : o.n <= NEAR.hate ? 'Onları sevmez' : 'Onları pek tanımaz'}${o.why ? `, ${o.why}` : ''}`, can, () => w.sendEnvoy(a, v.id), redraw)); }
    card.append(el('h3', '', 'Birlikte')); card.append(act('Şölen kur', `${NEAR.feast.food} tahıl. Moral ${NEAR.feast.mood}, dostluk ${NEAR.feast.bond} artar, konuklar gelir`, w.canFeast(a), () => w.holdFeast(a), redraw));
    for (const id in JOINTS) { const q = JOINTS[id], done = a.shared?.includes(id), b = act(`${q.name}${done ? ' ✓' : a.joint?.id === id ? ' sürüyor' : ''}`, done ? `${q.text}${w.shares(a, id) ? '' : ' Aranız bozuk, şimdi işlemiyor.'}` : `${q.text} ${Object.entries(q.cost).map(([k, n]) => `${n} ${c.resName(k).toLocaleLowerCase('tr')}`).join(', ')}, iki kişi ${NEAR.joint.days} gün`, done ? { ok: true } : w.canJoint(a, id), () => w.startJoint(a, id), redraw); if (done) { b.disabled = true; b.classList.add('made'); } card.append(b); }
    card.append(el('h3', '', `İyilik borçları: ${a.favor ?? 0}`)); if (!(a.favor > 0)) card.append(el('p', 'dim', 'Dar günlerinde yardım eder ya da ortak iş bitirirsen sana borçlanırlar.')); else card.append(act('Mal iste', `${NEAR.goods} ${c.resName(d.gives).toLocaleLowerCase('tr')} yollarlar`, w.canCall(a, 'goods'), () => w.callFavor(a, 'goods'), redraw), act('Savaşçı iste', 'Bu akşam iki savaşçı gelir', w.canCall(a, 'guard'), () => w.callFavor(a, 'guard'), redraw));
    const r = w.rivalOf(a.id); if (r) card.append(act(`${ALLIES[r].name} ile aralarını bul`, `${NEAR.calm.gold} altın. Barışırlarsa kıskançlık biter, ikisi de borçlanır`, w.canCalm(a), () => w.makeCalm(a), redraw));
  }
  /** Köyün bu komşu hakkındaki ortak sesi. */
  function views(card, a, nameLink) {
    const w = W(), m = w.folkView(a.id), all = w.adults.length, mid = all - m.like.length - m.hate.length, strip = el('div', 'opin'), list = (t, l) => { if (!l.length) return; const p = el('p', 'chips'); p.append(el('span', 'dim', t), ...l.slice(0, 4).map((v) => nameLink(v.id, v.name))); card.append(p); };
    card.append(el('h3', '', 'Halkın gözünde')); for (const [k, n] of [['up', m.like.length], ['mid', mid], ['down', m.hate.length]]) { const i = el('i', k); i.style.flexGrow = n; strip.append(i); } strip.title = `${m.like.length} sever, ${mid} kararsız, ${m.hate.length} sevmez`;
    card.append(strip, el('p', '', `${m.like.length} kişi sever, ${mid} kişi kararsız, ${m.hate.length} kişi sevmez.`)); if (m.why.length) card.append(el('p', 'dim', `Konuşulan: ${m.why.map((q) => `${q.t} (${q.k})`).join(', ')}.`)); list('Sevenler', m.like); list('Sevmeyenler', m.hate);
    card.append(el('p', 'dim', m.avg >= NEAR.strong ? 'Köy onlara yakın, dostluk kendiliğinden ısınıyor.' : m.avg <= -NEAR.strong ? 'Köy onlardan soğudu, dostluk kendiliğinden azalıyor.' : 'Köyün ortak bir fikri yok.'));
  }

  // ---------- haritada seçilenler ----------
  function lines(kind, o) {
    const w = W();
    if (kind === 'caravan') return [`${ALLIES[o.ally].name} kervanı`, [o.way === 'come' ? `Köye ${o.n} ${c.resName(o.res).toLocaleLowerCase('tr')} getiriyor.` : 'Yurduna dönüyor.', 'Soyarsan yükü iki katıyla ve biraz altınla alırsın, ama dostluk çöker.']];
    if (kind === 'golem') return o.ally ? [`${ALLIES[o.ally].name} savaşçısı`, ['Bu gece köyü seninle savunuyor.']] : ['Taş bekçi', ['Bıraktığın yeri korur, iki gün sonra taşa döner.']];
    if (kind === 'nomads') return ['Göçebe kervanı', [o.state === 'wait' ? 'Kararını bekliyorlar.' : o.state === 'out' ? 'Karanlıkta tek başlarına kaldılar.' : o.state === 'watched' ? 'Bir bekçi gözünü onlardan ayırmıyor.' : 'Köy ateşinin başında dinleniyorlar.']];
    if (kind === 'trace') return ['Taze izler', [`${w.lord.name} buradan geçmiş. Bir gözcü izi sürerse bu geceki planı öğrenirsin.`]]; return ['Işınlanma taşı', [w.portals.length > 1 ? 'Köylüler uzun yolda bu taşlardan geçer.' : 'Bir taş daha dikince çalışır.']];
  }
  function buttons(kind, o) { const w = W(); return kind === 'caravan' && o.way === 'come' ? [act('Kervanı soy', 'Bekçilerin yolunu keser', w.canRob(o), () => w.rob(o), () => {})] : kind === 'trace' ? [act('Gözcü yolla', 'Akşama kadar dönmeli', w.canTrack(), () => w.track(), () => {})] : []; }
  /** Bina panelinin satırları. */
  function buildingLines(b) {
    const w = W(); if (b.type === 'device') { const i = w.inventOf(b); if (!i) return ['Bu makinenin çizimi kayıp, çalışmıyor.']; const k = b.run ?? w.runOf(b); return [...traits(b.mat), ...i.quirks.map((q) => `${QUIRKS[q].name}: ${QUIRKS[q].text}`), ...(b.built ? [k > 0 ? `Şu an %${Math.round(k * 100)} güçle çalışıyor.` : b.fed === false ? 'Yakıtı yok, duruyor.' : 'Şu an duruyor.'] : []), ...(b.kills ? [`${b.kills} düşman vurdu.`] : [])]; }
    if (b.type === 'workshop') return [w.inventors.length ? `Mucit: ${w.inventors.map((v) => v.name).join(', ')}` : 'Mucit bekleniyor. Meraklı bir köylü yakında ortaya çıkar.', w.inv.work ? `İş: %${Math.floor((w.inv.work.t / w.inv.work.need) * 100)}` : 'Şu an boş.'];
    if (b.type === 'magetower') return [`Büyücü: ${w.mages.map((v) => `${v.name}${v.mage.ready > w.now ? ' (dinleniyor)' : ''}`).join(', ') || 'yok'}`, `Kısa sürede ${MAGE.calm} büyüden fazlası taşabilir. Şu anki gerilim: ${w.strain}.`]; return [];
  }
  const nameOf = (b) => (b.type === 'device' ? W().inventOf(b)?.name ?? BUILDINGS.device.name : null);
  return { inventBox, lordBox, askPanel, politics, together, views, devicePicker, lines, buttons, buildingLines, nameOf };
}
