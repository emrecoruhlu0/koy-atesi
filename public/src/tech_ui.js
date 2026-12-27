// Buluşlar ekranı: solda köyün ihtiyaçları, ortada o ihtiyacın yolu, sağda açılan kart. Alet askısı ve köyün duvarı da buradadır.
import { TOOLS, TECHS, BUILDINGS, DEEDS, AGES, DEEP, LOST } from './sim/data.js';
import { genitive } from './sim/ideas.js';
import { icon } from './sprites.js';
import { NEEDS, USED, needOf } from './needs.js';
import { WOES } from './sim/minddata.js';

const SVG = 'http://www.w3.org/2000/svg', ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];
const TREE = {};
/** Dalın yerleşimi: sütun kademe, satır akrabalık. İlk çocuk önkoşuluyla aynı satırda durur. */
function layout(branch) {
  if (TREE[branch]) return TREE[branch];
  const ids = NEEDS[branch][3].split(' '), at = {};
  const place = (id, row) => {
    at[id] = { row, col: TECHS[id].tier }; let next = row;
    const kids = ids.filter((k) => TECHS[k].needs === id).sort((a, b) => TECHS[b].tier - TECHS[a].tier || !!TECHS[a].rival - !!TECHS[b].rival);
    kids.forEach((k) => { next = place(k, next); }); return Math.max(row + 1, next);
  };
  let rows = 0; for (const id of ids) if (!ids.includes(TECHS[id].needs)) rows = place(id, rows);
  return (TREE[branch] = { ids, at, rows, cols: Math.max(...ids.map((id) => TECHS[id].tier)) });
}

export function techUi({ el, symbol, bar, costRow, nameLink, world, redraw, refresh, sound, goTo }) {
  let tab = null, pick = null;
  const T = () => world().tech, W = () => world();
  const listOf = (t) => (t === 'lost' ? W().lostHere() : t === 'deep' ? Object.keys(TECHS).filter((id) => TECHS[id].deep) : layout(t).ids);
  const tabOf = (id) => (TECHS[id].deep ? 'deep' : TECHS[id].lost ? 'lost' : needOf(id));
  const go = (id) => { pick = id; tab = tabOf(id); redraw(); };

  /** Kutunun altındaki kısa durum yazısı. */
  const state = (id) => {
    const w = W(), t = T(), c = w.canResearch(id), idea = t.ideas[id], at = t.queue.indexOf(id), rival = TECHS[id].rival;
    if (w.knows(id)) return ['done', 'Biliniyor'];
    if (t.active === id) return ['active', `%${Math.floor((t.progress / w.techWork(id)) * 100)}`];
    if (rival && (w.knows(rival) || t.active === rival)) return ['shut', 'Vazgeçildi'];
    if (at >= 0) return ['queued', `Sırada ${at + 1}`];
    if (idea) return [c.ok ? 'ready idea' : 'idea', `Fikir %${Math.round(idea.p * 100)}`];
    if (c.ok) return ['ready', 'Hazır'];
    const wait = [TECHS[id].needs, TECHS[id].also].find((k) => k && !w.knows(k)), early = Math.max(0, TECHS[id].tier - 2) > w.age;
    return w.techBlock(id) ? ['locked', early ? AGES[Math.max(0, TECHS[id].tier - 2)].name : wait ? `Önce ${TECHS[wait].name}` : 'Kilitli'] : ['', !w.has('library') ? 'Bilge Evi gerekli' : Object.entries(w.techCost(id)).some(([k, n]) => w.res[k] < n) ? 'Malzeme bekliyor' : 'Açık'];
  };
  const node = (id) => {
    const [cls, text] = state(id), t = TECHS[id], b = el('button', `tech ${cls}${id === pick ? ' picked' : ''}`), lv = W().deepOf(id);
    b.append(el('strong', '', t.name), el('span', '', t.deep && lv ? `Seviye ${lv}, ${text.toLocaleLowerCase('tr')}` : text));
    if (t.opens) { const pic = el('canvas', 'pic'); icon(t.opens, pic); b.prepend(pic); b.classList.add('drawn'); }
    if (T().active === id) b.append(bar(T().progress / W().techWork(id)));
    if (t.opens) b.append(el('i', 'opens', 'Bina')); b.setAttribute('aria-pressed', id === pick); b.dataset.id = id; b.onclick = () => go(id); return b;
  };
  function tree(branch) {
    const { ids, at, rows, cols } = layout(branch), box = el('div', `tree branch ${NEEDS[branch][1]}`), svg = document.createElementNS(SVG, 'svg'), w = W(); box.style.setProperty('--rows', rows); box.style.setProperty('--cols', Math.max(5, cols));
    for (let c = 1; c <= Math.max(5, cols); c++) { const age = Math.max(0, c - 2), h = el('header', age > w.age ? 'off' : ''); h.style.gridColumn = c; h.append(el('b', '', ROMAN[c]), age ? AGES[age].name : 'Baştan açık'); box.append(h); }
    svg.setAttribute('viewBox', `0 0 ${Math.max(5, cols) * 100} ${rows * 100}`); svg.setAttribute('preserveAspectRatio', 'none'); svg.setAttribute('aria-hidden', 'true');
    for (const id of ids) { const n = TECHS[id].needs; if (!at[n]) continue;
      const a = at[n], b = at[id], x0 = a.col * 100 - 50, x1 = b.col * 100 - 100, y0 = a.row * 100 + 50, y1 = b.row * 100 + 50, p = document.createElementNS(SVG, 'path');
      const bend = a.col * 100 - 1; p.setAttribute('d', `M${x0} ${y0}H${bend}V${y1}H${x1 + 10}`); if (w.knows(n)) p.setAttribute('class', 'on'); svg.append(p); }
    box.append(svg);
    for (const id of ids) { const b = node(id); b.style.gridColumn = at[id].col; b.style.gridRow = at[id].row + 2; box.append(b);
      const r = TECHS[id].rival; if (r && at[r].row === at[id].row + 1) { const or = el('span', 'or', 'ya da'); or.style.gridColumn = at[id].col; or.style.gridRow = at[id].row + 2; box.append(or); } }
    return box;
  }
  /** Buluşa varmak için öğrenilecekler, sırayla. */
  const path = (id) => { const out = [], add = (k) => { if (!k || W().knows(k) || out.includes(k)) return; add(TECHS[k].needs); add(TECHS[k].also); out.push(k); }; add(id); return out; };
  /** Köylülerin derdine göre başlanabilecek üç buluş. */
  function advice() {
    const w = W(), open = (id) => !w.knows(id) && !w.techBlock(id) && T().active !== id && !T().queue.includes(id) && !(TECHS[id].rival && (w.knows(TECHS[id].rival) || T().active === TECHS[id].rival || T().queue.includes(TECHS[id].rival))), woes = w.aches().map((p) => p.k), out = [];
    for (const [i, k] of woes.entries()) for (const n in NEEDS) if (NEEDS[n][4].includes(k)) for (const id of layout(n).ids) if (open(id) && !out.some((o) => o.id === id) && out.filter((o) => o.k === k).length < 1) out.push({ id, k, i });
    for (const id of Object.keys(T().ideas)) if (open(id) && !out.some((o) => o.id === id)) out.push({ id, k: null }); return out.slice(0, 3);
  }
  function nowRow() {
    const w = W(), t = T(), box = el('div', 'nowrow'), a = el('div', 'nowcell'); a.append(el('span', 'dim', 'Şimdi'));
    if (t.active) { const left = 1 - t.progress / w.techWork(t.active); a.append(chip(t.active), bar(1 - left), el('span', 'dim', `%${Math.floor((1 - left) * 100)}`)); } else a.append(el('strong', '', w.has('library') ? 'Bilgeler boş duruyor' : 'Önce Bilge Evi kur'));
    const q = el('div', 'nowcell'); q.append(el('span', 'dim', 'Sırada'), ...(t.queue.length ? t.queue.map((id) => { const c = chip(id); c.title = 'Kartını aç'; return c; }) : [el('span', 'dim', 'boş')])); box.append(a, q);
    const list = advice(); if (list.length) { const c = el('div', 'nowcell'); c.append(el('span', 'dim', 'Köy istiyor')); for (const o of list) { const b = chip(o.id); if (o.k) b.append(el('i', '', ` ${WOES[o.k].name.toLocaleLowerCase('tr')}`)); c.append(b); } box.append(c); } return box;
  }
  /** Alet askısı: her aletin basamakları, kaçı yapıldı, kimin elinde, sıradakine ne gerek. */
  function rack() {
    const w = W(), box = el('div', 'loose branch land'); box.append(el('p', 'lead', 'Alet kendiliğinden gelmez: tarif öğrenilir, demirci yapar, köylü askıdan alır.'));
    for (const [k, q] of Object.entries(TOOLS)) {
      const users = w.toolUsers(k), row = el('section', 'toolrow'), steps = el('div', 'steps'), avg = users.length ? users.filter((v) => (v.kit?.[k] ?? 0) > 0).length : 0; row.append(el('h3', '', q.title), el('p', 'dim', users.length ? `${avg}/${users.length} kişinin elinde daha iyisi var` : 'Bu işi yapan yok'));
      q.names.forEach((name, g) => { const t = q.tech[g], known = !t || w.knows(t), made = w.forge.made[k + g] ?? 0, hold = users.filter((v) => (v.kit?.[k] ?? 0) === g).length, free = w.forge.rack[k + g] ?? 0, s = el('button', `step${known ? ' known' : ''}${hold ? ' held' : ''}`); s.append(el('strong', '', name), el('span', '', !known ? `Tarif: ${TECHS[t].name}` : g === 0 ? `${hold} kişide` : `${hold} kişide${free ? `, askıda ${free}` : ''}${made ? '' : ', hiç yapılmadı'}`)); s.disabled = !t; if (t) s.onclick = () => go(t); steps.append(s); });
      row.append(steps); box.append(row);
    }
    if (!w.has('smithy')) box.append(el('p', 'why', 'Demirci yok. Basit aletler Köy Ateşi’nde yavaş yapılır.')); return box;
  }
  /** Köyün duvarı: ne, kim, hangi gün, bugün işe yarıyor mu. */
  function wall() {
    const w = W(), t = T(), box = el('div', 'loose branch mind'), when = (id) => t.when?.[id] ?? 0, ids = t.done.filter((id) => TECHS[id]), idle = (id) => { const u = USED[id] ?? (TECHS[id].opens && [TECHS[id].opens]); return u && !u.some((k) => w.count(k)); }, off = ids.filter(idle);
    box.append(el('p', 'lead', ids.length ? `${ids.length} buluş biliniyor.${off.length ? ` ${off.length} tanesi boşta duruyor: onu kullanan bina yok.` : ' Hepsi işe yarıyor.'}` : 'Duvar henüz boş. İlk buluş buraya asılır.'));
    for (const d of [...new Set(ids.map(when))].sort((a, b) => a - b)) { const row = el('div', 'cards'); box.append(el('h3', '', d ? `${d}. gün` : 'Eski günlerde')); for (const id of ids.filter((k) => when(k) === d)) { const b = node(id); b.classList.add('branch', TECHS[id].branch); b.querySelector('span').textContent = `${t.by[id] ? t.by[id].n : 'Köy'}${idle(id) ? ' · boşta' : ''}`; row.append(b); } box.append(row); }
    return box;
  }
  function lost() {
    const box = el('div', 'loose branch lost'), found = T().found;
    box.append(el('p', 'lead', `Her oyunda ${Object.values(TECHS).filter((t) => t.lost).length} kadim bilginin ${LOST.per} tanesi vardır. Bir çekirdeği söndürünce ya da bir kalıntıyı keşfedince yazıtı bulunur.`));
    const row = el('div', 'cards'); for (const id of W().lostHere()) if (found.includes(id)) row.append(node(id)); else { const b = el('div', 'tech locked'); b.append(el('strong', '', '?'), el('span', '', 'Yazıtı bulunmadı')); row.append(b); }
    box.append(row); return box;
  }
  function deep() {
    const box = el('div', 'loose branch mind'); box.append(el('p', 'lead', W().age >= DEEP.age ? 'Bu araştırmalar bitmez. Her seviye bir öncekinden pahalıdır, etkisi üst üste eklenir.' : `${AGES[DEEP.age].name} ile açılır. Bu araştırmalar bitmez, her seviyesi köyü biraz daha güçlendirir.`));
    const row = el('div', 'cards'); for (const id of listOf('deep')) { const b = node(id); b.classList.add('branch', TECHS[id].branch); row.append(b); } box.append(row); return box;
  }
  const chip = (id, mark) => { const b = el('button', 'chip', `${mark ? '✓ ' : ''}${TECHS[id].name}`); if (TECHS[id].lost && !T().found.includes(id)) return el('span', 'dim', '?'); b.onclick = () => go(id); return b; };
  function detail(id) {
    const w = W(), t = TECHS[id], c = w.canResearch(id), done = w.knows(id), active = T().active === id, idea = T().ideas[id], deed = DEEDS[id], at = T().queue.indexOf(id), lv = w.deepOf(id), block = w.techBlock(id);
    const box = el('aside', `detail branch ${t.branch}`), who = done ? T().by[id] : idea, again = () => { redraw(); refresh(); }, add = (label, fn, cls = '') => { const b = el('button', `do ${cls}`, label); b.onclick = () => { fn(); again(); }; box.append(b); };
    box.append(el('h2', '', t.name), el('p', '', t.desc));
    if (lv) box.append(el('p', 'by', `Şu an ${lv}. seviye.`));
    for (const q of w.toolState(id)) { const p = el('ol', 'made'); for (const [ok, text] of [[q.known, 'Tarif biliniyor'], [q.made > 0, q.made ? `Yapıldı: ${q.made}` : 'Yapılmadı'], [q.users && q.have >= q.users, `Kullanan ${q.have}/${q.users} kişi`]]) p.append(el('li', ok ? 'did' : '', text)); box.append(el('h3', '', q.name), p); }
    const inUse = USED[id] ?? (t.opens && [t.opens]); if (inUse && !t.deep) { const have = inUse.reduce((s, k) => s + w.count(k), 0), p = el('p', 'chips'); box.append(el('p', have ? 'dim' : 'why', have ? `Bu köyde ${have} bina${done ? ' bundan yararlanıyor' : ' bundan yararlanır'}. Tıkla, yanına git:` : done ? 'Biliniyor ama binası kurulmadı:' : 'Binası bu köyde henüz yok:'));
      for (const k of inUse) { const n = w.count(k), b = el('button', `chip${n ? ' there' : ''}`, `${BUILDINGS[k].name}${n ? ` ×${n}` : ''}`); b.title = n ? 'Haritadaki yerine git' : 'Kartını aç'; b.onclick = () => goTo(k); p.append(b); } box.append(p); }
    if (!done && !t.deep && !t.lost) { const way = path(id); if (way.length > 1) { const sum = {}; for (const k of way) for (const [r, n] of Object.entries(w.techCost(k))) sum[r] = (sum[r] ?? 0) + n; box.append(el('h3', '', `Yolu: ${way.length} adım`)); const p = el('p', 'chips'); p.append(...way.map((k, i) => { const q = chip(k); q.textContent = `${i + 1}. ${TECHS[k].name}`; return q; })); box.append(p, el('p', 'dim', 'Hepsinin bedeli'), costRow(sum)); } }
    if (t.opens) { const p = el('button', 'opened'), pic = el('canvas'); p.title = w.count(t.opens) ? 'Haritadaki yerine git' : 'Kartını aç'; p.onclick = () => goTo(t.opens); icon(t.opens, pic); p.append(pic, `Yeni bina: ${BUILDINGS[t.opens].name}`); box.append(p); }
    if (who) { const p = el('p', 'by'); p.append(nameLink(who.id, who.n), `${genitive(who.n)} ${done ? 'buluşu' : 'fikri'}`); box.append(p); }
    const row = (label, list) => { if (!list.length) return; const p = el('p', 'chips'); p.append(el('span', 'dim', label), ...list.map((k) => chip(k, w.knows(k)))); box.append(p); };
    if (!done) row('Gereken', [t.needs, t.also].filter(Boolean));
    row('Yolunu açtığı', Object.keys(TECHS).filter((k) => TECHS[k].needs === id || TECHS[k].also === id));
    if (t.rival && !done) row('Birini seç', [id, t.rival]);
    if (done) return box;
    if (!active) box.append(costRow(w.techCost(id)));
    if (idea) box.append(el('p', 'by', `Fikir hazır: araştırma %${Math.round(idea.p * 100)} ilerlemiş başlar.`));
    if (deed && !active && !(t.rival && w.knows(t.rival))) { const did = Math.min(deed[1], Math.floor(T().deeds[deed[0]] ?? 0)); if (did < deed[1]) box.append(el('p', 'dim', `Fikir için ${deed[3]}: ${did}/${deed[1]}`), bar(did / deed[1])); }
    if (active) { box.append(bar(T().progress / w.techWork(id)), el('p', 'dim', 'Bilgeler gündüz çalışır. Araştırma önceliği açık olmalı.')); add('Vazgeç', () => w.cancelResearch()); box.lastChild.title = 'Malzeme geri gelir, harcanan emek gelmez'; return box; }
    if (c.ok) { add('Araştır', () => { if (w.research(id).ok) sound('place'); }, 'on'); return box; }
    box.append(el('p', 'why', `${block ?? c.reason}.`));
    if (!(t.rival && (w.knows(t.rival) || T().active === t.rival)) && !(t.lost && !T().found.includes(id)) && !(t.deep && block)) { add(at < 0 ? 'Sıraya ekle' : 'Sıradan çıkar', () => { w.queueTech(id); sound('place'); }, at < 0 ? 'on' : ''); if (at < 0) box.append(el('p', 'dim', 'Önce gerekenler de sıraya girer. Malzeme gelince bilgeler kendiliğinden başlar.')); }
    return box;
  }
  return {
    /** Ekran açılırken seçimi sıfırlar. */
    reset() { pick = null; tab = null; },
    /** Alet askısını açar. */
    tools() { tab = 'rack'; redraw(); },
    /** Verilen buluşu seçili açar. */
    show(id) { go(id); },
    box() {
      const w = W(), ids = Object.keys(TECHS).filter((id) => !TECHS[id].lost || T().found.includes(id));
      if (!pick || !ids.includes(pick)) { pick = T().active ?? T().queue[0] ?? advice()[0]?.id ?? ids.find((id) => w.canResearch(id).ok) ?? ids.find((id) => !w.knows(id)) ?? ids[0]; tab ??= tabOf(pick); }
      const box = el('div', 'techs'), main = el('div', 'techmain'), side = el('nav', 'needs'), woes = new Set(w.aches().map((p) => p.k)); side.setAttribute('aria-label', 'İhtiyaçlar');
      const item = (k, name, cls, pic, note, call, cry) => { const b = el('button', `branch ${cls}${k === tab ? ' on' : ''}${call ? ' call' : ''}`), c = el('canvas'); icon(pic, c); b.append(c, el('strong', '', name), el('span', '', note)); if (cry) { b.append(el('i', 'cry', '!')); b.title = 'Köylüler bundan yakınıyor'; } b.setAttribute('aria-pressed', k === tab); b.onclick = () => { tab = k; const list = NEEDS[k] ? layout(k).ids : ['lost', 'deep'].includes(k) ? listOf(k) : []; pick = list.find((id) => id === T().active) ?? list.find((id) => (!TECHS[id].lost || T().found.includes(id)) && w.canResearch(id).ok) ?? list.find((id) => !w.knows(id) && (!TECHS[id].lost || T().found.includes(id))) ?? list.find((id) => !TECHS[id].lost || T().found.includes(id)) ?? pick; redraw(); }; side.append(b); };
      item('rack', 'Alet askısı', 'land', 'smithy', `${Object.keys(w.forge.made).length}`); item('wall', 'Köyün duvarı', 'mind', 'library', `${T().done.length}`); side.append(el('hr'));
      for (const [k, [name, cls, pic, , cares]] of Object.entries(NEEDS)) { const list = layout(k).ids, rivals = list.filter((id) => TECHS[id].rival).length / 2; item(k, name, cls, pic, `${list.filter((id) => w.knows(id)).length}/${list.length - rivals}`, list.some((id) => w.canResearch(id).ok), cares.some((q) => woes.has(q)) && list.some((id) => !w.knows(id))); }
      side.append(el('hr')); const gone = w.lostHere(); item('lost', 'Kadim', 'lost', 'monument', `${gone.filter((id) => w.knows(id)).length}/${gone.length}`, gone.some((id) => w.canResearch(id).ok)); item('deep', 'Sonsuz', 'mind', 'observatory', `${listOf('deep').reduce((s, id) => s + w.deepOf(id), 0)}`, listOf('deep').some((id) => w.canResearch(id).ok));
      main.append(nowRow(), tab === 'lost' ? lost() : tab === 'deep' ? deep() : tab === 'rack' ? rack() : tab === 'wall' ? wall() : tree(tab)); box.append(side);
      const empty = tab === 'lost' && !TECHS[pick].lost; box.append(main, empty ? el('aside', 'detail branch lost', 'Henüz yazıt bulunmadı.') : detail(pick)); return box;
    },
  };
}
