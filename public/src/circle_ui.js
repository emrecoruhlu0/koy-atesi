// Meclis ekranı: köyün dertleri, her derdin çaresi hangi adımda, kimin söz sahibi olduğu, töreler ve konuşulanlar. Beş sayfaya bölünür.
import { MIND, MIND_MODES, WOES, CURES, CUSTOMS, POSTS } from './sim/minddata.js';
import { ZONE } from './sim/citydata.js';
import { BUILDINGS, COMMUNE } from './sim/data.js';
import { ETHOS, ETHOS_AXES } from './sim/ethos.js';
import { CRESTS, TOURNEYS } from './sim/heritage.js';
import { bondsUi } from './bonds_ui.js';
import { CHARTERS } from './sim/constitution.js';

const STATE = { ask: 'Sana soruyor', wait: 'Malzeme bekliyor', build: 'Yapılıyor', test: 'Deneniyor', good: 'İşe yaradı', bad: 'Tutmadı', undone: 'Geri alındı' };
const STEPS = ['Dert', 'Oylama', 'Yapım', 'Deneme', 'Sonuç'], AT = { ask: 1, wait: 2, build: 2, test: 3, good: 4, bad: 4, undone: 4 };
const PAGES = { now: 'Süren işler', woes: 'Dertler', past: 'Sonuçlar', folk: 'Söz sahipleri', day: 'Gün düzeni', bonds: 'Bağlar', talk: 'Konuşulanlar', ethos: 'Ocak Tüzüğü' };
const CURE_AS = { barrelF: 'barrel', bucket: 'barrel' }, pct = (n) => `%${Math.round(Math.abs(n) * 100)}`, low = (t) => t.toLocaleLowerCase('tr'), cap = (t) => t[0].toLocaleUpperCase('tr') + t.slice(1);
export function circleUi(c) {
  const { el, symbol } = c, W = c.world, who = (id, n) => (W().person(id) ? c.nameLink(id, n) : el('span', '', n)); let page = 'now', picked = null;
  const nums = (cost) => Object.entries(cost ?? {}).map(([k, n]) => { const m = el('span', 'mat'); m.append(symbol(k), String(n)); return m; });
  const live = () => W().circle.works.filter((o) => ['ask', 'wait', 'build', 'test'].includes(o.state)).reverse(), past = () => W().circle.works.filter((o) => ['good', 'bad', 'undone'].includes(o.state)).reverse();
  /** Şimdi ne oluyor, sırada ne var? */
  function nowLine(w) {
    const v = W(), d = v.day, crew = (w.crew ?? []).map((id) => v.person(id)?.name).filter(Boolean);
    if (w.state === 'ask') return `Yanıtını bekliyorlar, ${Math.max(1, w.ends - d)} gün içinde söylemezsen vazgeçerler.`;
    if (w.state === 'wait') { const need = Object.entries(w.cost ?? {}).filter(([k, n]) => v.res[k] < n + (k === 'wood' || k === 'stone' ? MIND.keep : 0)); return need.length ? 'Ambarda yeterli malzeme birikince başlayacaklar.' : 'Gün başında işe koyulacaklar.'; }
    if (w.state === 'build') { const n = w.rig ? w.laid.length : (w.ids ?? []).filter((id) => v.byId.get(id)?.built).length, m = w.rig ? w.tiles.length : w.ids?.length ?? 0; return `${crew.length ? `${crew.join(', ')} çalışıyor` : 'Çalışacak kimse bekleniyor'}${m ? `, ${n}/${m} parça bitti` : ''}.`; }
    if (w.state === 'test') return `Kuruldu. ${Math.max(1, w.done + MIND.judge - d)} gün sonra işe yarayıp yaramadığına karar verecekler.`;
    return w.state === 'good' ? 'Köy bunu öğrendi, gerekirse yine yapar.' : w.note ? `${cap(w.note)}.` : '';
  }
  /** Dert azaldı mı? Önce ve sonra iki çubuk. */
  function gain(w) {
    if (!['test', 'good', 'bad'].includes(w.state)) return null; const q = W().workGain(w); if (!q || (w.state === 'bad' && !w.judged)) return null; const box = el('div', 'gainbox'), test = w.state === 'test';
    if (q.tread) { box.append(el('p', q.steps >= q.need ? 'good' : 'dim', `Üstünden günde ${q.steps} kez geçiliyor. İşe yaradı sayılması için ${q.need} yeter.`), c.bar(q.steps / Math.max(q.need, q.steps, 1))); return box; }
    if (!(q.was > 0)) return null; const top = Math.max(q.was, q.now), row = (t, n) => { const r = el('div', 'grow2'), m = c.bar(n / top); r.append(el('span', 'dim', t), m); return r; };
    box.append(row('Önce', q.was), row(test ? 'Şimdi' : 'Sonra', q.now), el('p', q.cut >= q.need ? 'good' : q.cut < 0 ? 'why' : 'dim', `${WOES[w.woe].name} ${Math.abs(q.cut) < 0.02 ? 'değişmedi' : q.cut > 0 ? `${pct(q.cut)} azaldı` : `${pct(q.cut)} arttı`}. ${test ? `${pct(q.need)} azalırsa tutmuş sayılır.` : ''}`)); return box;
  }
  function steps(w) {
    const ol = el('ol', 'wsteps'), at = AT[w.state], failed = w.state === 'bad' || w.state === 'undone', skip = failed && !w.start; // hiç kurulmadan biten iş
    STEPS.forEach((t, i) => { const last = i === 4, li = el('li', i < at ? (skip && (i === 2 || i === 3) ? 'skip' : 'done') : i === at ? (last ? w.state : 'now') : ''); li.append(el('b', '', last && at === 4 ? STATE[w.state] : t)); const day = [w.day, w.day, w.start, w.done, w.judged][i]; if (day && i <= at) li.append(el('small', '', i === 1 && w.votes ? `${w.votes[0]} evet, ${w.votes[1]} hayır` : `${day}. gün`)); ol.append(li); }); return ol;
  }
  const button = (n, cls, fn, title) => { const q = el('button', cls, n); q.onclick = fn; if (title) q.title = title; return q; };
  const done = () => { c.redraw(); c.refresh(); };
  function acts(w, foot) {
    const v = W(); if (['ask', 'wait'].includes(w.state)) foot.append(...nums(w.cost));
    if (w.state === 'ask') foot.append(button('Yapın', 'on', () => { const r = v.answerWork(w.id, true); r.ok ? c.sound('place') : c.no(r.reason); done(); }), button('Olmasın', '', () => { v.answerWork(w.id, false); c.sound('click'); done(); }));
    if (w.cure) foot.append(button('Göster', '', () => showWork(w), 'Haritada yerini ve neden yapıldığını göster'));
    if (v.canUndo(w)) foot.append(button('Geri al', '', () => { const r = v.undoWork(w.id); r.ok ? c.sound('click') : c.no(r.reason); done(); }, `Tam iade. İlk ${MIND.undo} gün.`)); return foot;
  }
  const why = (w) => (w.custom ? CUSTOMS[w.custom].text : `${WOES[w.woe].name} derdi için${w.people ? `, ${w.people} kişi yakınıyordu` : ''}.`);
  const title = (w) => { const p = el('p', 'whead'); p.append(symbol(w.custom ? CUSTOMS[w.custom].icon : WOES[w.woe].icon), el('b', '', w.name), el('span', `tag ${w.state}`, STATE[w.state])); return p; };
  /** Sol paneldeki küçük kart: oyuncudan yanıt bekleyen iş. */
  function work(w) { const d = el('div', `cwork ${w.state}`), p = el('p', 'dim'); p.append(who(w.by, w.byName), ` istiyor. ${why(w)}`); d.append(title(w), p, acts(w, el('div', 'foot'))); return d; }
  /** Meclis ekranındaki büyük kart: adımlar, şimdi ne oluyor, dert azaldı mı. */
  function full(w) { const d = el('div', `cwork wide ${w.state}`), p = el('p', 'dim'), g = gain(w); p.append('Fikir ', who(w.by, w.byName), `. ${why(w)}`); d.append(title(w), p, steps(w), el('p', '', nowLine(w)), ...(g ? [g] : []), acts(w, el('div', 'foot'))); return d; }
  function showWork(w) { const g = gain(w), foot = el('div', 'foot'), v = W(); if (v.canUndo(w)) foot.append(button('Geri al', '', () => { const r = v.undoWork(w.id); r.ok ? c.sound('click') : c.no(r.reason); c.refresh(); })); const by = el('p', 'dim'); by.append('Fikir ', who(w.by, w.byName), `, ${w.day}. gün. ${w.votes[0]} evet, ${w.votes[1]} hayır.`); c.show({ x: w.x + 0.5, y: w.y + 0.5, r: 2.2, title: w.name, icon: WOES[w.woe].icon, tiles: w.tiles, lines: [`${STATE[w.state]}. ${why(w)}`, nowLine(w)], who: (w.crew ?? []).map((id) => v.person(id)).filter(Boolean), whoName: 'Yapanlar', more: [by, ...(g ? [g] : []), foot] }); }
  /** Derdin yeri, kimin çektiği, köyün planı ve oyuncunun yapabileceği. */
  function showWoe(p) {
    const w = W(), d = WOES[p.k], plan = w.woePlan(p), ids = [...new Set(Object.keys(CURES).filter((id) => CURES[id].woe === p.k).map((id) => CURE_AS[id] ?? id).filter((id) => BUILDINGS[id]))], more = [];
    if (ids.length) { const row = el('p', 'chips'); row.append(el('span', 'dim', 'Sen kurabilirsin'), ...ids.map((id) => button(BUILDINGS[id].name, 'chip', () => c.pick(id), 'Eline al, sonra işaretli yerin yakınına tıkla'))); more.push(row); }
    if (plan.work) more.push(button(`${plan.work.name} işini göster`, '', () => showWork(plan.work)));
    const say = p.who[0] && d.tell[(p.who[0].id + w.day) % d.tell.length]; c.show({ x: p.x, y: p.y, r: 3, title: d.name, icon: d.icon, lines: [`${p.who.length} köylü burada ${d.short}.`, ...(say ? [`${p.who[0].name}: "${say}"`] : []), `Köyün planı: ${plan.t}`], who: p.who, more });
  }
  const spark = (k) => { const t = W().circle.trend ?? [], n = t.map((q) => (k === 'joy' ? q.joy / 100 : q.w[k] ?? 0)), top = Math.max(0.01, ...n), s = el('span', 'spark'); n.forEach((v, i) => { const b = el('i'); b.style.height = `${Math.max(4, (v / top) * 100)}%`; b.title = `${t[i].day}. gün`; s.append(b); }); return s; };
  const trendOf = (k) => { const t = W().circle.trend ?? []; if (t.length < 2) return ''; const a = t.at(-2).w[k] ?? 0, b = t.at(-1).w[k] ?? 0; return b > a * 1.12 + 0.05 ? 'artıyor' : b < a * 0.88 - 0.05 ? 'azalıyor' : 'aynı'; };

  const DUTY = { water: ['Saka', 'Su küpünü doldurur.'], cook: ['Aşçı', `Akşamüstü ortak aşı pişirir, sofra %${Math.round((1 - COMMUNE.pot) * 100)} az tüketir.`], care: ['Çocuk bakıcısı', 'Öğlen çocuklara bakar, işinden bir şeyler öğretir.'] };
  const PARTS = { joy: 'Gönüller', pals: 'Dostluklar', rings: 'Dost halkaları', goals: 'Tutan hedefler', feuds: 'Küslükler' };
  const VIEW = {
    day(root) {
      const w = W(), q = w.commune, p = q.plan, cols = el('div', 'woecols'), left = el('div'), right = el('div'), goal = el('div', `cwork wide ${p?.done ? 'good' : 'build'}`); root.append(cols); cols.append(left, right); left.append(el('h2', '', 'Günün ortak hedefi'));
      if (!p) left.append(el('p', 'dim', `Köyde ${COMMUNE.from} yetişkin olunca her sabah ortak bir hedef seçerler.`));
      else {
        const g = COMMUNE.goals[p.k], h = el('p', 'whead'), by = w.person(p.by); h.append(symbol(g.icon), el('b', '', cap(g.name)), el('span', `tag ${p.done ? 'good' : 'build'}`, p.done ? 'Tutturuldu' : 'Sürüyor')); goal.append(h, c.bar(Math.min(1, p.got / p.need)), el('p', '', p.k === 'build' ? `${Math.floor(p.got)}/${p.need} yapı bitti.` : `${Math.floor(p.got)}/${p.need} toplandı.`), el('p', 'dim', `Bu işte çalışan %${Math.round((COMMUNE.pace - 1) * 100)} hızlı. Tutarsa herkesin gönlü hoş olur.${q.streak ? ` ${q.streak} gündür tutturuyorlar.` : ''}`)); if (by) { const s = el('p', 'dim'); s.append('Hedefi koyan: ', who(by.id, by.name)); goal.append(s); }
        const f = el('div', 'foot'); for (const k in COMMUNE.goals) { const b = button(cap(COMMUNE.goals[k].name), p.k === k ? 'on' : '', () => { const r = w.setPlan(k); r.ok ? c.sound('click') : c.no(r.reason); done(); }, 'Sabah saatlerinde hedefi sen değiştirebilirsin'); b.disabled = p.done || w.phase !== 'day' || w.clock > COMMUNE.late; f.append(b); } goal.append(f); left.append(goal);
      }
      left.append(el('h2', '', 'Bugünkü nöbet')); const ul = el('ul', 'posts'); for (const k in DUTY) { const v = w.person(q.rota[k]); if (!v) continue; const li = el('li'); li.append(el('span', 'dim', `${DUTY[k][0]} `), who(v.id, v.name), el('small', 'dim', ` ${DUTY[k][1]}`)); ul.append(li); } left.append(ul.children.length ? ul : el('p', 'dim', 'Nöbet sırası henüz kurulmadı.'), el('p', 'dim', 'Nöbet her sabah döner, en az tutan seçilir.'));
      right.append(el('h2', '', 'Köyün birliği'), el('p', 'lead', `${w.unityWord()}, ${q.unity}/100.`), c.bar(q.unity / 100)); const list = el('ul', 'posts'); for (const k in PARTS) { const n = q.parts[k] ?? 0; if (!n && k === 'feuds') continue; const li = el('li'); li.append(el('span', 'dim', `${PARTS[k]} `), el('b', n < 0 ? 'why' : 'good', n > 0 ? `+${n}` : String(n))); list.append(li); } if (Object.keys(q.parts).length) right.append(list); right.append(el('p', 'dim', `Birlik 50'yi geçtikçe herkes hızlanır, en çok %${Math.round(COMMUNE.unity * 100)}. ${COMMUNE.proud} ve üstünde her sabah moral artar.`));
      const m = q.moved, a = m && w.person(m.a), b = m && w.person(m.b); if (a) { const s = el('p'); s.append(who(a.id, a.name), b ? ' ve ' : '', ...(b ? [who(b.id, b.name)] : []), b ? ` ${m.day}. günün sabahı evlerini değişti.` : ` ${m.day}. günün sabahı işine yakın eve taşındı.`); right.append(el('h2', '', 'Ev değişimi'), s, el('p', 'dim', `Her gün ${m.gain} kare daha az yürünüyor.`)); }
    },
    bonds: bondsUi({ el, world: W, who, redraw: () => c.redraw() }),
    now(root) {
      const w = W(), q = w.circle, list = live(), modes = el('div', 'steps'), top = el('section', 'cmode'); MIND_MODES.forEach((m, i) => { const b = button(m.name, q.mode === i ? 'on' : '', () => { w.setMode(i); c.sound('click'); c.redraw(); }); b.setAttribute('aria-pressed', q.mode === i); modes.append(b); });
      modes.append(button('Dokunulmaz yer çiz', '', () => c.paint(ZONE.keep), 'Boyadığın yere köylüler kendi başlarına bir şey kurmaz.')); top.append(modes, el('p', 'dim', MIND_MODES[q.mode].text)); root.append(top);
      const next = q.last ? Math.max(1, q.last + MIND.gap - w.day) : 1; root.append(el('p', 'lead', w.day < MIND.from ? `İlk meclis ${MIND.from}. günün sabahında toplanır.` : list.length ? `${list.length} iş sürüyor. Sıradaki meclis ${next} gün sonra.` : `Şu an süren bir işleri yok. Sıradaki meclis ${next} gün sonra.`));
      const g = el('div', 'cgrid'); g.append(...list.map(full)); root.append(g);
    },
    woes(root) {
      const w = W(), joy = Math.round(w.villageJoy()), all = w.aches().filter((p) => p.w >= 0.25), by = {}; for (const p of all) (by[p.k] ??= []).push(p); const kinds = Object.entries(by).sort((a, b) => b[1].reduce((s, p) => s + p.w, 0) - a[1].reduce((s, p) => s + p.w, 0));
      const h = el('div', 'joyrow'); h.append(el('p', '', `Gönüller ${joy >= 70 ? 'şen' : joy >= 52 ? 'hoş' : joy >= 38 ? 'biraz sıkkın' : 'kırgın'}, ${joy}/100.`), c.bar(joy / 100), spark('joy')); root.append(h); if (!kinds.length) return root.append(el('p', 'dim', 'Kimsenin büyük bir derdi yok.'));
      if (!by[picked]) picked = kinds[0][0]; const cols = el('div', 'woecols'), left = el('div'), right = el('div', 'woeside');
      for (const [k, l] of kinds.slice(0, 9)) { const n = new Set(l.flatMap((p) => p.who.map((v) => v.id))).size, t = trendOf(k), b = button('', `woe${k === picked ? ' on' : ''}`, () => { picked = k; c.redraw(); }); b.append(symbol(WOES[k].icon), el('b', '', WOES[k].name), el('span', 'dim', `${n} kişi`), el('em', t === 'artıyor' ? 'why' : t === 'azalıyor' ? 'good' : 'dim', t), spark(k)); left.append(b); }
      const list = by[picked]; right.append(el('h2', '', WOES[picked].name), el('p', 'dim', `Bu dertten yakınanlar ${WOES[picked].short}. ${list.length > 1 ? `${list.length} ayrı yerde.` : ''}`));
      list.slice(0, 4).forEach((p, i) => { const r = el('div', 'cwork'), plan = w.woePlan(p), f = el('div', 'foot'); r.append(el('p', '', `${list.length > 1 ? `${i + 1}. yer: ` : ''}${p.who.length} kişi, ${p.who.slice(0, 3).map((v) => v.name).join(', ')}${p.who.length > 3 ? '…' : ''}`), el('p', plan.k === 'live' ? 'good' : plan.k === 'none' || plan.k === 'ask' ? 'why' : 'dim', plan.t)); f.append(button('Göster', '', () => showWoe(p))); r.append(f); right.append(r); });
      cols.append(left, right); root.append(cols);
    },
    past(root) {
      const l = past(), ok = l.filter((w) => w.state === 'good').length, off = l.filter((w) => w.state === 'bad').length; root.append(el('p', 'lead', l.length ? `Son ${l.length} işin ${ok} tanesi işe yaradı, ${off} tanesi tutmadı.` : 'Henüz sonuçlanan bir iş yok.')); const g = el('div', 'cgrid'); g.append(...l.map(full)); root.append(g);
      const w = W(), know = {}; for (const id in CURES) { const d = CURES[id]; if (w.lore1(d.fam) >= d.step) (know[d.fam] ??= []).push([d.name, w.villagers.filter((v) => (v.mind?.know[d.fam] ?? 0) >= d.step).length]); } const all = Object.values(know).flat();
      if (all.length) root.append(el('h2', '', 'Köyün bildikleri'), el('p', '', all.map(([n, k]) => `${n} (${k} kişi)`).join(', ') + '.'), el('p', 'dim', w.has('school') ? 'Okul bildiklerini saklıyor, kimse ölünce kaybolmaz.' : 'Yaparak öğrenir, konuşarak öğretirler. Bilenlerin hepsi ölürse unutulur; okul bunu önler.'));
    },
    folk(root) {
      const w = W(), q = w.circle, head = w.person(q.speaker), cols = el('div', 'woecols'), left = el('div'), right = el('div'), ul = el('ul', 'posts'); cols.append(left, right); root.append(cols);
      if (head) { const li = el('li'); li.append(el('span', 'dim', 'Sözcü '), who(head.id, head.name)); ul.append(li); } for (const k in POSTS) { const v = w.person(q.posts[k]); if (!v) continue; const li = el('li'); li.append(el('span', 'dim', `${POSTS[k]} `), who(v.id, v.name)); if (q.calls?.[k]) li.append(el('em', '', ` el istiyor: ${q.calls[k]}`)); ul.append(li); }
      left.append(el('h2', '', 'Söz sahipleri'), head ? ul : el('p', 'dim', 'Henüz kimse seçilmedi.'), el('p', 'dim', `${MIND.term} günde bir yeniden seçilirler. Başlar, işler aksayınca köylüleri oraya çağırır.`));
      const laws = q.customs.map((o) => { const d = el('div', 'cwork good'), t = el('p'), f = el('div', 'foot'); t.append(symbol(CUSTOMS[o.id].icon), ' ', el('b', '', CUSTOMS[o.id].name), ' ', el('span', 'dim', `${o.by ?? 'Köy'}, ${o.day}. gün`)); f.append(button('Kaldır', '', () => { w.dropCustom(o.id); c.redraw(); })); d.append(t, el('p', 'dim', CUSTOMS[o.id].text), f); return d; }); right.append(el('h2', '', 'Töreler'), ...(laws.length ? laws : [el('p', 'dim', 'Köy henüz kendine bir kural koymadı.')]));
    },
    talk(root) {
      const log = W().circle.log; if (!log.length) return root.append(el('p', 'dim', 'Meclis henüz toplanmadı.')); const g = el('div', 'cgrid');
      for (const l of log) { const d = el('div', 'cwork'); d.append(el('p', 'whead', `${l.day}. günün meclisi`)); if (l.made.length) d.append(el('p', 'why', `Karar: ${l.made.join('. ')}.`)); for (const o of l.lines) { const p = el('p', o.up > 0 ? 'say yes' : o.up < 0 ? 'say nay' : 'say'); p.append(who(o.id, o.n), `: ${o.t}`); d.append(p); } g.append(d); } root.append(g);
    },
    ethos(root) {
      const w = W(), e = w.ethos;
      root.append(el('p', 'lead', `Medeniyet kimliği: ${w.ethosTitle()}.${w.inCultureShock() ? ` Kültür Sarsıntısı sürüyor (${e.shockUntil - w.day + 1} gün kaldı).` : ''}`));
      const g = el('div', 'cgrid');
      for (const [axis, cfg] of Object.entries(ETHOS_AXES)) {
        const v = e?.vals?.[axis] ?? 0, pole = w.ethosPole(axis), oath = e?.oaths?.[axis] ?? 0;
        const card = el('div', 'cwork wide');
        card.append(el('p', 'whead', `${cfg.name} (${v > 0 ? `+${v}` : v})`));
        card.append(c.bar((v + 100) / 200));
        card.append(el('p', pole === 'left' ? 'good' : 'dim', `${cfg.left.name}: ${cfg.left.text}`));
        card.append(el('p', pole === 'right' ? 'good' : 'dim', `${cfg.right.name}: ${cfg.right.text}`));
        const foot = el('div', 'foot');
        for (const [side, sideCfg] of [[-1, cfg.left], [1, cfg.right]]) {
          const can = w.canTakeOath(axis, side);
          const b = button(oath === side ? `${sideCfg.name} (Yeminli)` : `${sideCfg.name} yemini et`, oath === side ? 'on' : '', () => {
            const r = w.takeOath(axis, side);
            if (r.ok) c.sound('place'); else c.no(r.reason);
            done();
          }, can.ok ? (can.flip ? 'Karşı yemine dönmek 3 gün Kültür Sarsıntısı yaratır.' : sideCfg.text) : can.reason);
          b.disabled = !can.ok;
          foot.append(b);
        }
        card.append(foot);
        g.append(card);
      }
      root.append(g);
      // Köy Anayasası
      const cg = el('div', 'cgrid'), cc = el('div', 'cwork wide'), curC = w.activeCharter();
      cc.append(el('p', 'whead', curC ? `Köy Anayasası: ${CHARTERS[curC].name}` : 'Köy Anayasası (Henüz seçilmedi)'));
      if (curC) {
        const syn = w.charterSynergy();
        cc.append(el('p', syn ? 'good' : 'dim', syn ? `Sinerji etkin — ${CHARTERS[curC].synergyName}: ${CHARTERS[curC].synergyText}` : `${CHARTERS[curC].desc} (Sinerji: ${CHARTERS[curC].synergyName})`));
      } else {
        cc.append(el('p', 'dim', '5. günden sonra (veya Belediye kurulunca) üç anayasal ilkeden biri kabul edilir; Ocak Tüzüğüyle sinerji doğurur.'));
      }
      const cfoot = el('div', 'foot');
      for (const [ck, cd] of Object.entries(CHARTERS)) {
        const can = w.canAdoptCharter(ck);
        const b = button(curC === ck ? `${cd.name} (Yürürlükte)` : cd.name, curC === ck ? 'on' : '', () => {
          const r = w.adoptCharter(ck);
          if (r.ok) c.sound('place'); else c.no(r.reason);
          done();
        }, can.ok ? `${cd.desc} Sinerji: ${cd.synergyName} — ${cd.synergyText}` : can.reason);
        b.disabled = !can.ok;
        cfoot.append(b);
      }
      cc.append(cfoot);
      cg.append(cc);
      root.append(cg);
      // Boy Armaları ve Büyük Turnuva
      const hg = el('div', 'cgrid');
      const tc = el('div', 'cwork wide');
      tc.append(el('p', 'whead', 'Yıl Sonu Büyük Turnuvası'), el('p', 'dim', w.heritage?.lastChamp ? `Son şampiyon: ${w.heritage.lastChamp} (düzenlenen: ${w.heritage.tourneys}).` : '8. günden sonra her 8 günde bir büyük turnuva düzenlenir; şampiyona kalıcı güç ve köye itibar kazandırır.'));
      const tfoot = el('div', 'foot');
      for (const [tk, td] of Object.entries(TOURNEYS)) {
        const can = w.canGrandTournament(tk);
        const b = button(td.name, '', () => { const r = w.holdGrandTournament(tk); if (r.ok) c.sound('fest'); else c.no(r.reason); done(); }, can.ok ? td.text : can.reason);
        b.disabled = !can.ok;
        tfoot.append(b);
      }
      tc.append(tfoot);
      hg.append(tc);
      for (const d of w.dynasties ?? []) {
        const dc = el('div', 'cwork wide'), cur = w.crestOf(d.clan);
        dc.append(el('p', 'whead', `${d.clan} Boyu Arması`), el('p', 'dim', cur ? `${CRESTS[cur].name}: ${CRESTS[cur].text}` : 'Bu boy için kalıcı bir arma seç.'));
        const df = el('div', 'foot');
        for (const [ck, cd] of Object.entries(CRESTS)) {
          const b = button(cd.name, cur === ck ? 'on' : '', () => { const r = w.setDynastyCrest(d.clan, ck); if (r.ok) c.sound('place'); else c.no(r.reason); done(); }, cd.text);
          df.append(b);
        }
        dc.append(df);
        hg.append(dc);
      }
      root.append(hg);
    },
  };
  function box() {
    const root = el('div', 'page council'), tabs = el('div', 'screens sub'), count = { now: live().length, woes: new Set(W().aches().filter((p) => p.w >= 1).map((p) => p.k)).size, past: past().length };
    for (const [k, n] of Object.entries(PAGES)) { const b = button(count[k] ? `${n} ${count[k]}` : n, k === page ? 'on' : '', () => { page = k; c.turn(); c.redraw(); }); if (k === 'now' && live().some((w) => w.state === 'ask')) b.classList.add('call'); b.setAttribute('aria-pressed', k === page); tabs.append(b); }
    root.append(tabs); VIEW[page](root); return root;
  }
  return { box, work };
}
