// Meclis ekranının Bağlar sayfası: köyün dostluk haritası. Yakın olanlar yan yana durur, çizginin rengi bağı gösterir.
import { TIES, MOMENTS, RINGS } from './sim/socialdata.js';
import { lookOf, villagerSprite } from './people.js';

const TONE = { mate: '#f0a8a0', sworn: '#ffd257', close: '#c9a94e', pal: '#7f8f6a', cold: '#a8503a', feud: '#e2604f' }, WIDE = { mate: 2.5, sworn: 3, close: 2, pal: 1, cold: 1.5, feud: 3 }, W = 620, H = 380;
/** Yerleşim: dostlar çekilir, herkes birbirini iter. Aynı köyde hep aynı sonucu verir. */
function layout(map) {
  const p = new Map(map.folk.map((v, i) => { const a = i * 2.399963, r = 30 + 12 * Math.sqrt(i) * 2.2; return [v.id, { x: W / 2 + Math.cos(a) * r, y: H / 2 + Math.sin(a) * r * 0.62 }]; })), all = [...p.values()], k = Math.sqrt((W * H) / Math.max(4, all.length)) * 0.62;
  for (let t = 0; t < 140; t++) {
    const heat = 9 * (1 - t / 140) + 0.4; for (const q of all) q.fx = q.fy = 0;
    for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) { const a = all[i], b = all[j]; let dx = a.x - b.x, dy = (a.y - b.y) * 1.3; const d = Math.max(2, Math.hypot(dx, dy)), f = d > k * 1.9 ? 0 : (k * k) / d / d; dx *= f; dy *= f; a.fx += dx; a.fy += dy; b.fx -= dx; b.fy -= dy; }
    for (const e of map.ties) if (e.n > 0) { const a = p.get(e.a), b = p.get(e.b); if (!a || !b) continue; const dx = a.x - b.x, dy = a.y - b.y, f = (Math.hypot(dx, dy) / k) * (0.25 + e.n / 130); a.fx -= dx * f; a.fy -= dy * f; b.fx += dx * f; b.fy += dy * f; }
    for (const q of all) { q.fx += (W / 2 - q.x) * 0.06; q.fy += (H / 2 - q.y) * 0.1; const d = Math.max(1, Math.hypot(q.fx, q.fy)); q.x = Math.max(24, Math.min(W - 24, q.x + (q.fx / d) * Math.min(d, heat))); q.y = Math.max(28, Math.min(H - 26, q.y + (q.fy / d) * Math.min(d, heat))); }
  }
  return p;
}
export function bondsUi({ el, world, who, redraw }) {
  let picked = 0;
  function draw(cv, map, at) {
    const k = Math.min(2, globalThis.devicePixelRatio || 1), g = cv.getContext('2d'); cv.width = W * k; cv.height = H * k; g.scale(k, k); g.imageSmoothingEnabled = false; const mine = (e) => !picked || e.a === picked || e.b === picked;
    for (const r of map.rings) { const l = r.ids.map((id) => at.get(id)).filter(Boolean); if (l.length < 2) continue; g.fillStyle = '#f0c45a14'; g.strokeStyle = '#f0c45a40'; for (const q of l) { g.beginPath(); g.arc(q.x, q.y, 25, 0, 7); g.fill(); } }
    for (const e of [...map.ties].sort((a, b) => mine(a) - mine(b) || Math.abs(a.n) - Math.abs(b.n))) { const a = at.get(e.a), b = at.get(e.b); if (!a || !b) continue; g.globalAlpha = mine(e) ? 0.9 : 0.14; g.strokeStyle = TONE[e.tie]; g.lineWidth = WIDE[e.tie]; g.setLineDash(e.n < 0 ? [4, 4] : []); g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke(); } g.setLineDash([]);
    const near = new Set(picked ? map.ties.filter(mine).flatMap((e) => [e.a, e.b]) : []); g.textAlign = 'center'; g.font = '600 10.5px "Segoe UI", system-ui, sans-serif';
    for (const v of map.folk) { const q = at.get(v.id), on = !picked || v.id === picked || near.has(v.id), s = villagerSprite(lookOf(v), { old: world().isElder(v) }); g.globalAlpha = on ? 1 : 0.3; if (v.id === picked) { g.fillStyle = '#ffd25755'; g.beginPath(); g.arc(q.x, q.y - 4, 15, 0, 7); g.fill(); } g.drawImage(s, q.x - s.width / 2, q.y - s.height / 2 - 4); g.fillStyle = '#1a120c'; const w = g.measureText(v.name).width; g.fillRect(q.x - w / 2 - 2, q.y + 8, w + 4, 12); g.fillStyle = '#f2e6cf'; g.fillText(v.name, q.x, q.y + 17.5); }
    g.globalAlpha = 1;
  }
  return (root) => {
    const w = world(), map = w.socialMap(), at = layout(map), cols = el('div', 'woecols bonds'), left = el('div'), right = el('div', 'woeside'), cv = el('canvas', 'bondmap'); if (!map.folk.some((v) => v.id === picked)) picked = 0;
    const good = map.ties.filter((t) => t.n > 0 && t.tie !== 'mate').length, bad = map.ties.filter((t) => t.n < 0).length;
    root.append(el('p', 'lead', `${good} dostluk, ${bad} küslük, ${map.rings.length} dost halkası var.${map.lonely.length ? ` Yakın dostu olmayan ${map.lonely.length} kişi var.` : ''}`)); draw(cv, map, at);
    cv.onclick = (e) => { const r = cv.getBoundingClientRect(), x = ((e.clientX - r.left) / r.width) * W, y = ((e.clientY - r.top) / r.height) * H; let best = 0, d = 22; for (const [id, q] of at) { const n = Math.hypot(q.x - x, q.y - y); if (n < d) { d = n; best = id; } } picked = best === picked ? 0 : best; redraw(); };
    cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', 'Köyün dostluk haritası'); left.append(cv, el('p', 'dim', 'Sarı çizgi dostluk, kırmızı kesik çizgi küslük, pembe çizgi evlilik. Bir köylüye tıkla, bağları görünsün.')); cols.append(left, right); root.append(cols);
    const v = picked && w.person(picked); if (v) {
      const h = el('h2'); h.append(who(v.id, w.fullName(v))); right.append(h); const ring = w.ringOf(v); if (ring) right.append(el('p', 'dim', `${RINGS[ring.kind].name} halkasından.`)); const list = w.tiesOf(v), ul = el('ul', 'posts');
      for (const { o, tie, past } of list.slice(0, 9)) { const li = el('li'); li.append(el('span', tie === 'cold' || tie === 'feud' ? 'why' : 'good', `${TIES[tie].name} `), who(o.id, o.name)); if (past) li.append(el('small', 'dim', ` ${MOMENTS[past.k].text}`)); ul.append(li); } right.append(list.length ? ul : el('p', 'dim', 'Henüz yakın bir dostu yok.'));
    } else {
      right.append(el('h2', '', 'Dost halkaları')); if (!map.rings.length) right.append(el('p', 'dim', 'Henüz halka yok. Birbirine güvenen üç kişi kendi halkasını kurar.'));
      for (const r of map.rings) { const d = el('div', 'cwork good'), p = el('p'); r.ids.forEach((id, i) => { const o = w.person(id); if (o) p.append(i ? ', ' : '', who(id, o.name)); }); d.append(el('p', 'whead', RINGS[r.kind].name), p, el('p', 'dim', `${RINGS[r.kind].text} ${r.since}. günden beri birlikteler.`)); right.append(d); } if (map.rings.length) right.append(el('p', 'dim', 'Halkasından biriyle yan yana çalışan %5 hızlanır.'));
      if (map.lonely.length) { const p = el('p'); map.lonely.slice(0, 8).forEach((o, i) => p.append(i ? ', ' : '', who(o.id, o.name))); right.append(el('h2', '', 'Yalnızlar'), p, el('p', 'dim', 'Ateş başına önce onlar çağrılır. Bank ve Köy Odası dost edinmeyi hızlandırır.')); }
    }
  };
}
