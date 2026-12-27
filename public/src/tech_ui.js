// Buluşlar ekranı: dal sekmeleri, kademeli ağaç, kadim bilgiler ve sonsuz araştırmalar.
import { TECHS, BRANCHES, BUILDINGS, DEEDS, AGES, DEEP, LOST } from './sim/data.js';
import { genitive } from './sim/ideas.js';
import { icon } from './sprites.js';

const SVG = 'http://www.w3.org/2000/svg', ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII'], COLS = 7;
const TREE = {};
/** Dalın yerleşimi: sütun kademe, satır akrabalık. İlk çocuk önkoşuluyla aynı satırda durur. */
function layout(branch) {
  if (TREE[branch]) return TREE[branch];
  const ids = Object.keys(TECHS).filter((id) => TECHS[id].branch === branch && !TECHS[id].deep && !TECHS[id].lost), at = {};
  const place = (id, row) => {
    at[id] = { row, col: TECHS[id].tier }; let next = row;
    const kids = ids.filter((k) => TECHS[k].needs === id).sort((a, b) => TECHS[b].tier - TECHS[a].tier || !!TECHS[a].rival - !!TECHS[b].rival);
    kids.forEach((k) => { next = place(k, next); }); return Math.max(row + 1, next);
  };
  let rows = 0; for (const id of ids) if (!TECHS[id].needs) rows = place(id, rows);
  return (TREE[branch] = { ids, at, rows });
}

export function techUi({ el, symbol, bar, costRow, nameLink, world, redraw, refresh, sound }) {
  let tab = null, pick = null;
  const T = () => world().tech, W = () => world();
  const listOf = (t) => (t === 'lost' ? W().lostHere() : t === 'deep' ? Object.keys(TECHS).filter((id) => TECHS[id].deep) : layout(t).ids);
  const tabOf = (id) => (TECHS[id].deep ? 'deep' : TECHS[id].lost ? 'lost' : TECHS[id].branch);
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
    return w.techBlock(id) ? ['locked', 'Kilitli'] : ['', !w.has('library') ? 'Bilge Evi gerekli' : Object.entries(w.techCost(id)).some(([k, n]) => w.res[k] < n) ? 'Malzeme bekliyor' : 'Açık'];
  };
  const node = (id) => {
    const [cls, text] = state(id), t = TECHS[id], b = el('button', `tech ${cls}${id === pick ? ' picked' : ''}`), lv = W().deepOf(id), also = t.also && !W().knows(id) && !W().knows(t.also);
    b.append(el('strong', '', t.name), el('span', '', t.deep && lv ? `Seviye ${lv}, ${text.toLocaleLowerCase('tr')}` : also ? `${text} · ${TECHS[t.also].name}` : text));
    if (T().active === id) b.append(bar(T().progress / W().techWork(id)));
    if (t.opens) b.append(el('i', 'opens', 'Bina')); b.setAttribute('aria-pressed', id === pick); b.dataset.id = id; b.onclick = () => go(id); return b;
  };
  function tree(branch) {
    const { ids, at, rows } = layout(branch), box = el('div', `tree branch ${branch}`), svg = document.createElementNS(SVG, 'svg'), w = W(); box.style.setProperty('--rows', rows);
    for (let c = 1; c <= COLS; c++) { const age = Math.max(0, c - 2), h = el('header', age > w.age ? 'off' : ''); h.style.gridColumn = c; h.append(el('b', '', ROMAN[c]), age ? AGES[age].name : 'Baştan açık'); box.append(h); }
    svg.setAttribute('viewBox', `0 0 ${COLS * 100} ${rows * 100}`); svg.setAttribute('preserveAspectRatio', 'none'); svg.setAttribute('aria-hidden', 'true');
    for (const id of ids) { const n = TECHS[id].needs; if (!n) continue;
      const a = at[n], b = at[id], x0 = a.col * 100 - 50, x1 = b.col * 100 - 100, y0 = a.row * 100 + 50, y1 = b.row * 100 + 50, p = document.createElementNS(SVG, 'path');
      const bend = a.col * 100 - 1; p.setAttribute('d', `M${x0} ${y0}H${bend}V${y1}H${x1 + 10}`); if (w.knows(n)) p.setAttribute('class', 'on'); svg.append(p); }
    box.append(svg);
    for (const id of ids) { const b = node(id); b.style.gridColumn = at[id].col; b.style.gridRow = at[id].row + 2; box.append(b);
      const r = TECHS[id].rival; if (r && at[r].row === at[id].row + 1) { const or = el('span', 'or', 'ya da'); or.style.gridColumn = at[id].col; or.style.gridRow = at[id].row + 2; box.append(or); } }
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
    if (t.opens) { const p = el('p', 'opened'), pic = el('canvas'); icon(t.opens, pic); p.append(pic, `Yeni bina: ${BUILDINGS[t.opens].name}`); box.append(p); }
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
    /** Verilen buluşu seçili açar. */
    show(id) { go(id); },
    box() {
      const w = W(), ids = Object.keys(TECHS).filter((id) => !TECHS[id].lost || T().found.includes(id));
      if (!pick || !ids.includes(pick)) { pick = T().active ?? T().queue[0] ?? ids.find((id) => T().ideas[id] && w.canResearch(id).ok) ?? ids.find((id) => w.canResearch(id).ok) ?? ids.find((id) => !w.knows(id)); tab = tabOf(pick); }
      const box = el('div', 'techs'), main = el('div', 'techmain'), tabs = el('div', 'branchtabs');
      for (const [k, name] of [...Object.entries(BRANCHES).filter(([k]) => k !== 'lost'), ['lost', 'Kadim'], ['deep', 'Sonsuz']]) {
        const list = listOf(k), b = el('button', `branch ${k === 'deep' ? 'mind' : k}${k === tab ? ' on' : ''}`), n = k === 'deep' ? list.reduce((s, id) => s + w.deepOf(id), 0) : list.filter((id) => w.knows(id)).length, rivals = list.filter((id) => TECHS[id].rival).length / 2;
        b.append(el('strong', '', name), el('span', '', k === 'deep' ? `${n} seviye` : `${n}/${list.length - rivals}`)); b.setAttribute('aria-pressed', k === tab);
        if (list.some((id) => w.canResearch(id).ok)) b.classList.add('call');
        b.onclick = () => { tab = k; pick = list.find((id) => id === T().active) ?? list.find((id) => (!TECHS[id].lost || T().found.includes(id)) && w.canResearch(id).ok) ?? list.find((id) => !TECHS[id].lost || T().found.includes(id)) ?? pick; redraw(); }; tabs.append(b);
      }
      main.append(tabs, tab === 'lost' ? lost() : tab === 'deep' ? deep() : tree(tab));
      if (T().queue.length) { const q = el('p', 'chips line'); q.append(el('span', 'dim', 'Sırada'), ...T().queue.map((id) => chip(id))); main.append(q); }
      const empty = tab === 'lost' && !TECHS[pick].lost; box.append(main, empty ? el('aside', 'detail branch lost', 'Henüz yazıt bulunmadı.') : detail(pick)); return box;
    },
  };
}
