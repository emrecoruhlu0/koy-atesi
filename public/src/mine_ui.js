// Ocağın içi: kat görünüşü (gerçek galeri, gerçek madenciler) ve yandan kesit. Pencere açıkken oyun sürer.
import { N, STRATA, BASINS } from './sim/data.js';
import { FLOOR, ROCK, DELVE, hasFloor } from './sim/below.js';
import { ABYSS } from './sim/abyss.js';
import { SUBTERR } from './sim/subterranean.js';
import { VEIN_TINT } from './art_mine.js';
import { parts } from './art.js';
import { villagerSprite, lookOf } from './people.js';
import { workPose } from './motion.js';
import { sprite } from './sprites.js';

const { w: W, h: H, mouth: MOUTH } = FLOOR, S = 16, { rnd } = parts, SIDES = [[1, 0], [-1, 0], [0, 1], [0, -1]];
export { hasFloor };

/** Tek kare çizen kalem. */
const pen = (g) => (c, x, y, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
function rockTile(p, x, y, i, dug) {
  if (dug) { p('#6b5640', x, y, S, S); for (let k = 0; k < 5; k++) p(k % 2 ? '#5c4935' : '#7a634a', x + rnd(i, k, 1) * 14, y + rnd(i, k, 2) * 15, 2 + rnd(i, k, 3) * 2, 1); return; }
  p('#3b332d', x, y, S, S); for (let k = 0; k < 5; k++) p(['#463d35', '#302923', '#4f453b'][k % 3], x + rnd(i, k, 4) * 13, y + rnd(i, k, 5) * 13, 3, 2);
}
/** Araba: tekerlek, sandık, içindeki mal. */
export function tub(p, x, y, kind, res, n, full) { p('#0005', x - 1, y + 9, 16, 2); p(kind > 1 ? '#5f656c' : '#7a5230', x, y, 14, 7); p(kind > 1 ? '#9da2aa' : '#a67a4c', x, y, 14, 1); p('#2a211b', x + 1, y + 6, 12, 1); for (const a of [2, 9]) { p('#1d1814', x + a, y + 7, 3, 3); p('#8b9096', x + a + 1, y + 8, 1, 1); } if (n > 0) { const [c, hi] = VEIN_TINT[res] ?? ['#7d786f', '#a29d92'], h = 1 + Math.round((3 * n) / full); p(c, x + 1, y - h, 12, h); p(hi, x + 3, y - h, 3, 1); p(hi, x + 9, y - h + 1, 2, 1); } }

function drawFloor(g, w, b, f, time, hover) {
  const p = pen(g), { rock } = w.rockOf(b, f), t = w.treeOf(f), q = w.lodeOf(b), [c, hi] = VEIN_TINT[q?.type ?? 'ore'] ?? VEIN_TINT.ore, track = w.trackOf(b), next = w.nextCut(b, f), crew = w.below(b).filter((v) => !v.under.out);
  for (let i = 0; i < W * H; i++) { const x = (i % W) * S, y = ((i / W) | 0) * S, dug = t.open.has(i); rockTile(p, x, y, i, dug); if (!dug && rock[i] === ROCK.ore) for (let k = 0; k < 6; k++) { const a = x + 1 + rnd(i, k, 6) * 11, e = y + 1 + rnd(i, k, 7) * 11; p(c, a, e, 4, 3); p(hi, a, e, 2, 1); } if (!dug && rock[i] === ROCK.root) { const s = Math.sin(time * 1.6 + i); p('#2b1430', x + 2, y + 2, 12, 12); for (const [a, e, m, n] of [[3, 7, 10, 3], [7, 2, 3, 12], [1, 4, 5, 2], [10, 11, 5, 2]]) p('#6b2f7a', x + a, y + e, m, n); p('#c9528f', x + 6, y + 6, 4, 4); p(s > 0 ? '#ff9ad0' : '#e06aae', x + 7, y + 7, 2, 2); } if (!dug && rock[i] === ROCK.spring) { p('#2f6f8c', x + 5, y + 3, 5, 10); p('#7fc4d8', x + 6, y + 4 + ((time * 6 + i) % 8), 2, 2); } }
  for (const i of f.cut) { const x = (i % W) * S, y = ((i / W) | 0) * S; for (const [dx, dy] of SIDES) if (!t.open.has(i + dx + dy * W)) { if (dy < 0) { p('#241d18', x, y, S, 5); p('#54493e', x, y + 5, S, 1); } else if (dy > 0) p('#1d1713', x, y + S - 1, S, 2); else p('#1d1713', dx < 0 ? x : x + S - 1, y, 1, S); } }
  for (const [i, n] of Object.entries(f.part)) { const x = (i % W) * S, y = ((i / W) | 0) * S; g.globalAlpha = Math.min(0.75, n / (rock[i] === ROCK.ore ? f.unit : 2)); for (let k = 0; k < 4; k++) p('#17120f', x + 2 + rnd(+i, k, 8) * 10, y + 2 + rnd(+i, k, 9) * 10, 4, 1); g.globalAlpha = 1; }
  const path = []; for (let i = next.stand; i >= 0; i = t.up[i]) path.unshift(i);
  if (track) for (const i of path.slice(0, f.rail + 1)) { const x = (i % W) * S, y = ((i / W) | 0) * S, k = path.indexOf(i), o = path[k + 1] ?? path[k - 1], up = o !== undefined && Math.abs(o - i) === W; for (const a of [2, 8, 13]) up ? p('#4b3522', x + 3, y + a, 10, 2) : p('#4b3522', x + a, y + 5, 2, 9); const r = track.kind > 1 ? '#aeb6bd' : '#a67a4c'; if (up) { p(r, x + 5, y, 1, S); p(r, x + 10, y, 1, S); } else { p(r, x, y + 7, S, 1); p(r, x, y + 11, S, 1); } }
  const lamps = []; for (const i of f.cut) if (t.dist[i] % 5 === 2 && !t.open.has(i - W)) { const x = (i % W) * S + 7, y = ((i / W) | 0) * S; p('#5b3b24', x - 6, y + 2, 2, 14); p('#5b3b24', x + 6, y + 2, 2, 14); p('#7c5434', x - 7, y + 1, 16, 2); p('#ffd76a', x, y + 4, 2, 3); lamps.push([x + 1, y + 6, 40]); }
  { const y = ((MOUTH / W) | 0) * S; p('#cfe3ea', 0, y + 1, S, S - 2); p('#8a6a48', 0, y + 10, S * 2, 5); for (let k = 0; k < 5; k++) p('#6d5338', 4 + k * 6, y + 10 + (k % 2), 2, 4); p('#7c5434', S, y - 2, 3, S + 2); lamps.push([10, y + 8, 60]); }
  for (const i of f.vents) { const x = (i % W) * S, y = ((i / W) | 0) * S; p('#9fd0e0', x + 5, y, 6, 6); p('#e8f6ff', x + 6, y, 4, 4); g.globalAlpha = 0.25; p('#dff4ff', x + 4, y + 5, 8, 11); g.globalAlpha = 1; lamps.push([x + 8, y + 8, 46]); }
  if (b.geothermal !== undefined) { const i = b.geothermal, x = (i % W) * S, y = ((i / W) | 0) * S; p('#7a2818', x + 2, y + 10, 12, 4); p('#ff7b2e', x + 4, y + 9, 8, 3); p('#ffe484', x + 6, y + 9, 4, 2); g.globalAlpha = 0.45; p('#e8f7fa', x + 5 + Math.sin(time * 3) * 2, y + 2 + ((time * 7) % 6), 5, 4); g.globalAlpha = 1; lamps.push([x + 8, y + 8, 56]); }
  if (b.grotto !== undefined) { const i = b.grotto, x = (i % W) * S, y = ((i / W) | 0) * S; p('#4e2a82', x + 3, y + 6, 4, 8); p('#7f4ad6', x + 7, y + 3, 4, 11); p('#7ce8ff', x + 8, y + 4, 2, 6); p('#e2fbff', x + 4, y + 7, 1, 3); lamps.push([x + 8, y + 8, 56]); }
  if (b.mineGate) { const y = ((MOUTH / W) | 0) * S; p('#5f656c', S * 2, y + 2, 3, S - 4); p('#aeb6bd', S * 2 + 1, y + 3, 1, S - 6); }
  const base = f.cut[Math.min(2, f.cut.length - 1)], bx = (base % W) * S, by = ((base / W) | 0) * S;
  if (b.store) { p('#4b2f1c', bx - 14, by - 13, 28, 14); p('#7c5434', bx - 14, by - 13, 28, 1); for (let k = 0; k < Math.min(4, Math.ceil((b.props ?? 0) / 2) + 1); k++) { p('#a67a4c', bx - 12 + k * 6, by - 9, 5, 9); p('#c9965a', bx - 12 + k * 6, by - 9, 5, 1); } }
  if (b.bellows) { const k = Math.sin(time * 3) > 0 ? 1 : 0; p('#6b4526', bx + 6, by + S - 1, 12, 7 - k * 2); p('#c98a4a', bx + 6, by + S - 1, 12, 1); p('#4a4540', bx + 18, by + S + 1, 5, 2); }
  if (b.canary) { p('#e2c05a', bx + 21, by + 2, 6, 7); p('#6d4b2e', bx + 21, by + 2, 6, 1); p('#ffe14a', bx + 23, by + 5 - (Math.sin(time * 5) > 0.6 ? 1 : 0), 3, 2); }
  const heap = w.heapOf(b); if (heap) { const x = (next.stand % W) * S, y = ((next.stand / W) | 0) * S, k = Object.keys(b.heap)[0], [d, h2] = VEIN_TINT[k] ?? VEIN_TINT.ore, n = Math.ceil((heap / w.heapCap(b)) * 9); for (let a = 0; a < n; a++) { p(d, x - 6 + (a % 5) * 3, y + 12 - ((a / 5) | 0) * 2, 4, 3); p(h2, x - 6 + (a % 5) * 3, y + 12 - ((a / 5) | 0) * 2, 1, 1); } }
  if (f.dig !== undefined) { const x = (next.stand % W) * S, y = ((next.stand / W) | 0) * S; p('#17120f', x, y - 5, S, 3); p('#9fd0e0', x + 1, y - 4, 14 * f.dig, 1); }
  if (f.wet > 0.02) for (const i of f.cut) { const x = (i % W) * S, y = ((i / W) | 0) * S, k = Math.round((S - 5) * Math.min(1, f.wet)); g.globalAlpha = 0.35 + 0.35 * f.wet; p('#2f6f8c', x, y + S - k, S, k); g.globalAlpha = 0.7; p('#9fdcea', x + ((time * 5 + i * 3) % 12), y + S - k, 4, 1); g.globalAlpha = 1; }
  if (b.handpump) { p('#7a5230', bx - 26, by + 4, 3, 10); p('#a67a4c', bx - 30, by + 3 + (crew.some((v) => v.job?.bail && v.working) ? Math.round(Math.sin(time * 6)) : 0), 11, 2); } if (b.steampump) { p('#5f656c', bx - 30, by - 2, 9, 14); p('#e8842a', bx - 28, by + 8, 5, 3); g.globalAlpha = 0.5; p('#e8eef0', bx - 27, by - 8 - ((time * 8) % 8), 4, 4); g.globalAlpha = 1; }
  const spots = [];
  for (const v of crew) {
    const u = v.under, a = u.at, o = u.to ?? a, k = u.p ?? 0, x = ((a % W) + ((o % W) - (a % W)) * k) * S + 8, y = (((a / W) | 0) + (((o / W) | 0) - ((a / W) | 0)) * k) * S + 8, j = v.job, near = v.working && crew.some((q2) => q2 !== v && q2.id < v.id && q2.under.at === a) ? 5 : 0;
    const act = v.working ? workPose(v, 'stone') : null, s = villagerSprite(lookOf(v), { trade: 'stone', pose: act ? act.pose : u.to !== undefined ? Math.floor(time * 7 + v.id) % 4 : 0, carry: v.carry?.res, ...w.toolLook(v) });
    if (j?.tub && j.tub.set) tub(p, x + (v.face === -1 ? -20 : 6), y - 2, track?.kind ?? 1, j.tub.res, j.tub.n, DELVE.tub[track?.kind ?? 1]);
    p('#0005', x - 5, y + 6, 11, 2); g.save(); g.translate(Math.round(x), Math.round(y + 8 - near)); if (v.face === -1) g.scale(-1, 1); g.drawImage(s, -s.width / 2, -s.height); g.restore(); lamps.push([x, y, 34]); spots.push({ v, x, y });
  }
  if (b.pest) for (let k = 0; k < b.pest.n; k++) { const s = sprite('burrower', { step: Math.floor(time * 7 + k) % 2 }), x = (next.tile % W) * S + 8 - k * 9, y = ((next.tile / W) | 0) * S + 14 + k * 3; p('#0006', x - 6, y - 1, 12, 2); g.drawImage(s, Math.round(x - s.width / 2), Math.round(y - s.height)); lamps.push([x, y - 5, 26]); }
  dark ??= document.createElement('canvas'); dark.width = W * S; dark.height = H * S; const d = dark.getContext('2d'); d.fillStyle = '#0a0806b4'; d.fillRect(0, 0, W * S, H * S); d.globalCompositeOperation = 'destination-out';
  for (const [x, y, r] of lamps) { const k = r * (1 + 0.04 * Math.sin(time * 9 + x)), m = d.createRadialGradient(x, y, 2, x, y, k); m.addColorStop(0, '#000'); m.addColorStop(0.55, '#000b'); m.addColorStop(1, '#0000'); d.fillStyle = m; d.fillRect(x - k, y - k, k * 2, k * 2); }
  for (const i of f.cut) { d.fillStyle = '#0005'; d.fillRect((i % W) * S, ((i / W) | 0) * S, S, S); } for (let i = 0; i < W * H; i++) if (rock[i] && !t.open.has(i)) { d.fillStyle = rock[i] === ROCK.ore ? '#0006' : rock[i] === ROCK.root ? '#000a' : '#0004'; d.fillRect((i % W) * S, ((i / W) | 0) * S, S, S); } g.drawImage(dark, 0, 0);
  const mark = (i, col) => { const x = (i % W) * S, y = ((i / W) | 0) * S; g.strokeStyle = col; g.lineWidth = 1; g.strokeRect(x + 1.5, y + 1.5, S - 3, S - 3); }; if (f.aim !== undefined) { mark(f.aim, '#fff'); const x = (f.aim % W) * S, y = ((f.aim / W) | 0) * S; p('#fffc', x + 5, y + 5, 6, 1); p('#fffc', x + 5, y + 10, 6, 1); p('#fffc', x + 7, y + 3, 1, 10); } if (hover >= 0 && !t.open.has(hover)) mark(hover, '#ffe2a8');
  return spots;
}
let dark = null;

/** Yandan kesit: yerüstü, kuyu ve üç katman. */
function drawCut(g, w, b, time) {
  const p = pen(g), Wp = W * S, q = w.lodeOf(b), basin = q?.tiles ? q : null, col = VEIN_TINT[q?.type ?? 'ore'] ?? VEIN_TINT.ore, day = w.phase === 'day', top = 64, rows = basin ? 3 : 1, gap = basin ? 66 : 120, low = basin ? 0 : 50, crew = w.below(b), sx = 128;
  p(day ? '#8fc4dc' : w.phase === 'dusk' ? '#a85a4a' : '#141c38', 0, 0, Wp, top); p(day ? '#cfe6ea' : w.phase === 'dusk' ? '#e8a860' : '#26345c', 0, 40, Wp, 24); p('#5f8a4a', 0, top - 4, Wp, 5); p('#4a3a2c', 0, top + 1, Wp, H * S);
  for (let k = 0; k < 420; k++) p(['#54432f', '#3f3126', '#5e4c3a'][k % 3], rnd(k, 1) * Wp, top + 6 + rnd(k, 2) * (H * S - top), 3 + rnd(k, 3) * 7, 2);
  p('#5b3b24', sx - 22, top - 34, 4, 31); p('#5b3b24', sx + 18, top - 34, 4, 31); p('#7c5434', sx - 26, top - 38, 52, 5); p('#a8432f', sx - 28, top - 44, 56, 7); p('#c95a40', sx - 28, top - 44, 56, 2); p('#8b9096', sx - 4, top - 32, 8, 8);
  const depth = top + 26 + (rows - 1) * gap + low; p('#1a1410', sx - 10, top - 3, 20, depth - top + 26); for (let y = top; y < depth + 20; y += 8) { p('#6d5338', sx - 6, y, 12, 1); } p('#a67a4c', sx - 7, top - 3, 1, depth - top + 26); p('#a67a4c', sx + 6, top - 3, 1, depth - top + 26); p('#c9a86a', sx, top - 26, 1, depth - top + 20);
  const spots = [], reach = basin ? w.reachDepth(b) : 1, at = basin ? Math.max(0, w.layerOf(basin, b)) : 0;
  for (let r = 0; r < rows; r++) {
    const y = top + 24 + r * gap + low, f = Object.values(b.floors ?? {}).filter((o) => o.lay === r && (!basin || o.big)).at(-1), left = basin ? basin.lay[r] : q?.endless ? 1 : q?.left ?? 0, full = basin ? basin.full[r] : 260, open = r < reach, len = f ? Math.max(3, w.treeOf(f).dist[w.nextCut(b, f).stand]) : 0;
    g.globalAlpha = open ? 1 : 0.45; for (let k = 0; k < 46; k++) if (k / 46 < Math.min(1, left / Math.max(1, full))) { const x = sx + Math.min(300, len * 14) + 12 + rnd(k, r, 11) * (Wp - sx - Math.min(300, len * 14) - 30), e = y - 16 + rnd(k, r, 12) * 46; p(col[0], x, e, 6, 4); p(col[1], x, e, 3, 1); } g.globalAlpha = 1;
    if (len) { const L = Math.min(420, len * 14); p('#1a1410', sx, y, L, 22); p('#6b5640', sx, y + 19, L, 4); if (f.wet > 0.02) { g.globalAlpha = 0.6; p('#2f6f8c', sx, y + 19 - 16 * f.wet, L, 16 * f.wet); g.globalAlpha = 1; } for (let x = sx + 24; x < sx + L; x += 40) { p('#7c5434', x, y, 3, 20); p('#ffd76a', x + 4, y + 3, 2, 3); g.globalAlpha = 0.16; p('#ffd76a', x - 6, y, 24, 20); g.globalAlpha = 1; } if (w.trackOf(b) && r === at) { p('#aeb6bd', sx, y + 18, L, 1); } for (const i of f.vents) { const x = sx + (w.treeOf(f).dist[i] * 14); p('#1a1410', x, top, 6, y - top + 2); p('#9fd0e0', x + 2, top - 6, 2, 8); } if (b.heap && r === at) for (let k = 0; k < Math.ceil(w.heapOf(b) / 8); k++) p(col[k % 2], sx + L - 14 + (k % 4) * 3, y + 16 - ((k / 4) | 0) * 2, 3, 3); }
    if (r === at) for (const v of crew) if (!v.under.out && f) { const d = w.treeOf(f).dist[v.under.at] ?? 0, x = sx + Math.min(406, d * 14), s = villagerSprite(lookOf(v), { trade: 'stone', pose: v.working ? workPose(v, 'stone').pose : Math.floor(time * 7 + v.id) % 4, carry: v.carry?.res, ...w.toolLook(v) }); g.save(); g.translate(Math.round(x), y + 20); if (v.face === -1) g.scale(-1, 1); g.drawImage(s, -s.width / 2, -s.height); g.restore(); spots.push({ v, x, y: y + 10 }); }
    g.font = 'bold 11px Verdana, sans-serif'; g.textAlign = 'left'; g.fillStyle = open ? '#f2e3c4' : '#a59a88'; g.fillText(basin ? STRATA[r] : q?.name ?? 'Boş yatak', 6, y + 6); g.fillStyle = '#c9b48c'; g.font = '10px Verdana, sans-serif'; g.fillText(q?.endless ? 'tükenmez' : `${left} birim${open ? '' : ', inemez'}`, 6, y + 20);
  }
  return spots;
}

export function mineUi({ el, nameLink, world, sound, low, icon, message, onClose }) {
  let b = null, root, g, cv, side, head, t = 0, mode = 'floor', hover = -1, spots = [], stamp = '';
  const tileAt = (e) => { const r = cv.getBoundingClientRect(), x = Math.floor(((e.clientX - r.left) / r.width) * W), y = Math.floor(((e.clientY - r.top) / r.height) * H); return x >= 0 && y >= 0 && x < W && y < H ? y * W + x : -1; };
  const kin = () => world().buildings.filter((o) => o.built && hasFloor(o.type));
  function open(o) {
    if (b) root.remove(); b = o; stamp = ''; root = el('div'); root.id = 'room'; const box = el('div', 'panel mine'); head = el('header'); const x = el('button', 'x', '✕'); x.title = 'Yukarı çık (Esc)'; x.onclick = close; root.onclick = (e) => { if (e.target === root) close(); };
    const list = kin(), q = world().lodeOf(b); head.append(el('h1', '', q ? `Yer altı: ${q.name}` : 'Yer altı'), el('p', 'dim'));
    for (const [k, n] of [['floor', 'Kat'], ['cut', 'Kesit']]) { const m = el('button', mode === k ? 'on' : '', n); m.onclick = () => { mode = k; for (const z of head.querySelectorAll('.tab')) z.classList.toggle('on', z === m); sound('click'); }; m.classList.add('tab'); head.append(m); }
    if (list.length > 1) for (const [s, n] of [['‹ Önceki', -1], ['Sonraki ›', 1]]) { const m = el('button', '', s); m.onclick = () => open(list[(list.indexOf(b) + n + list.length) % list.length]); head.append(m); } head.append(x);
    const body = el('div', 'roombody'), stage = el('div', 'stage'); cv = el('canvas'); cv.width = W * S; cv.height = H * S; g = cv.getContext('2d'); side = el('aside'); stage.append(cv, el('p', 'dim', 'Kayaya tıkla: madenciler oraya doğru kazar. Tekrar tıklarsan işaret kalkar.')); body.append(stage, side); box.append(head, body); root.append(box); document.body.append(root);
    cv.onmousemove = (e) => { hover = mode === 'floor' ? tileAt(e) : -1; }; cv.onmouseleave = () => { hover = -1; }; cv.onclick = (e) => { if (mode !== 'floor') return; const ok = world().aimCut(b, tileAt(e)); sound(ok ? 'click' : 'no'); }; frame(0); sound('click');
  }
  function close() { if (!b) return; root.remove(); b = null; onClose(); }
  function act(name, tip, bill, c, run) { const q = el('button', 'fit'); q.append(el('b', '', name)); for (const [k, n] of Object.entries(bill ?? {})) { const m = el('span', 'mat'); m.append(icon(k), String(n)); q.append(m); } q.append(el('small', '', c.ok ? tip : `${tip} ${c.reason}.`)); q.disabled = !c.ok; q.onclick = () => { const r = run(); if (r && r.ok === false) message(`${r.reason}.`, 'warning'); sound(r?.ok === false ? 'no' : 'build'); stamp = ''; }; return q; }
  function drawSide() {
    const w = world(), f = w.floorOf(b, false), crew = w.below(b), heads = crew.map((v) => `${v.id}${v.carry ? 'c' : v.job?.tub ? 't' : v.working ? 'w' : ''}`).join(), offer = b.track ? null : w.trackOffer(b), key = [heads, w.pitState(b).text, w.belowLines(b).join(), Math.floor(w.res.wood / 5), Math.floor(w.res.iron), Math.floor(w.res.gold / 4), b.track?.kind, b.track?.want, b.store, b.bellows, b.canary, b.handpump, b.steampump, b.mineGate, b.geothermal, b.grotto, b.props, b.subLink, b.subTrap, w.counterSap?.readyDay, w.day, offer?.ok].join('|'); if (key === stamp) return; stamp = key;
    head.querySelector('p').textContent = w.pitState(b).text; const box = [el('h2', '', 'Aşağıdakiler')]; const ul = el('ul', 'talk');
    for (const v of crew) { const li = el('li'); li.append(nameLink(v.id, v.name), el('span', 'dim', v.job?.tub ? `${v.job.tub.n ? `Araba sürüyor (${v.job.tub.n} ${low(v.job.tub.res)})` : 'Boş arabayla dönüyor'}` : v.carry ? `${v.carry.n} ${low(v.carry.res)} taşıyor` : v.working ? (v.job?.bail || f?.drown ? 'Su boşaltıyor' : 'Kazıyor') : 'Yürüyor')); ul.append(li); } if (!crew.length) ul.append(el('li', 'dim', w.phase === 'day' ? 'Aşağıda kimse yok.' : 'Gece herkes yukarıda.')); box.push(ul);
    for (const s of [w.sourceLine(b), ...w.belowLines(b)]) if (s) box.push(el('p', '', s)); const row = el('div', 'fits');
    if (!b.track) row.append(act('Depoya ray döşe', offer.dist ? `${offer.dist} kare. Aynı işe ${String(offer.hands).replace('.', ',')} yerine ${String(offer.crew).replace('.', ',')} kişi yeter.` : 'Madenciler araba sürer, yük sırtta gitmez.', offer.cost, offer, () => w.layTrack(b)));
    else { const c = w.canIron(b); if (b.track.kind < 2) row.append(act('Demirle kapla', b.track.want ? `Kalan şerit: ${b.track.want} takım.` : `Araba ${DELVE.tub[1]} yerine ${DELVE.tub[2]} birim taşır. Şeridi Demirci döver.`, c.ok ? { iron: c.iron } : null, c, () => w.ironTrack(b))); const u = el('button', 'fit'); u.append(el('b', '', 'Rayı sök'), el('small', '', 'Odunun yarısı geri gelir.')); u.onclick = () => { w.liftTrack(b); sound('click'); stamp = ''; }; row.append(u); }
    if (f) { row.append(act('Hava bacası', 'Kazı yerine temiz hava indirir. Madenciler kazar.', DELVE.cost.vent, w.canFit(b, 'vent'), () => w.fit(b, 'vent'))); if (!b.mineGate) row.append(act('Galeri kapısı', 'Yer altı kazıcılarını yarı yarıya azaltır ve madencileri korur.', ABYSS.gateCost, w.canFitGate(b), () => w.fitGate(b))); if (!b.subLink) row.append(act('Yeraltı hattı bağla', 'Yakındaki başka bir ocakla yeraltı demiryolu kurar (+%25 hız, güvenli akış).', SUBTERR.linkCost, w.canLinkMines(b), () => w.linkMines(b))); if ((b.subTrap ?? 0) < SUBTERR.trapCharges) row.append(act('Galeri gaz tuzağı', 'Kazıcı baskınını anında yok eder ve mana kazandırır.', SUBTERR.trapCost, w.canFitGalleryTrap(b), () => w.fitGalleryTrap(b))); if (w.counterSap?.mineId === b.id) row.append(act('Lağımı patlat!', `${w.counterSap.targetName} altındaki barut yükünü ateşler.`, null, w.canDetonateSap(), () => w.detonateCounterSap())); else if (!w.counterSap) row.append(act('Karşı-lağım kaz', 'Hisar, Ordugâh ya da Çekirdek altına 2 günde tünel kazar.', SUBTERR.sapCost, w.canCounterSap(b), () => w.launchCounterSap(b))); for (const [k, name, tip] of [['bellows', 'Körük', `Hava ${DELVE.bellows} kare daha ileri gider.`], ['handpump', 'Tulumba', 'Su kovadan üç kat hızlı boşalır.'], ['steampump', 'Buharlı pompa', 'Suyu kendi çeker, her sabah 1 kömür yakar.'], ['store', 'Ocak ambarı', b.type === 'shaft' ? `Yığın ${DELVE.store} birim alır, ${DELVE.props} destek tahtası hazır bekler.` : `Ray varken aşağıda ${DELVE.store} birim yığılabilir.`], ['canary', 'Kanarya', 'Kömür ocağında grizuyu önceden haber verir, kimse yaralanmaz.']]) if (!b[k] && (!/pump/.test(k) || w.wetLines(b).length) && (k !== 'canary' || (b.type === 'shaft' && w.lodeOf(b)?.type === 'coal'))) row.append(act(name, tip, DELVE.cost[k], w.canFit(b, k), () => w.fit(b, k))); }
    if (b.store && b.type === 'shaft') box.push(el('p', 'dim', `Ambarda ${b.props ?? 0} destek tahtası var.`)); side.replaceChildren(...box, row);
  }
  function frame(dt) { const w = world(); if (!w.byId.get(b.id)) return close(); t += dt; const f = w.floorOf(b); g.clearRect(0, 0, W * S, H * S); if (mode === 'cut') spots = drawCut(g, w, b, t); else if (f) spots = drawFloor(g, w, b, f, t, hover); else { g.fillStyle = '#241d18'; g.fillRect(0, 0, W * S, H * S); } drawSide(); }
  return { open, close, frame, get on() { return !!b; } };
}
