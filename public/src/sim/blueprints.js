// Şablon yalnızca neyin nereye kurulacağını bilir. Seviye, inşaat ilerlemesi,
// işçiler, envanter ve kimlikler bir köyden ötekine aktarılmaz.
import { BUILDINGS, PLAN, RECIPES, SIZES, STONE, FOREST } from './data.js';
import { costOf, matOf } from './build.js';

const side = Math.max(...Object.values(SIZES).map(s => s.n));
const allowed = type => typeof type === 'string' && Object.hasOwn(BUILDINGS, type) && !['center','device'].includes(type);
const floor = Object.entries(BUILDINGS).filter(([,d]) => d.bloom || d.ditch);
const ground = (w, i) => w.road[i] ? (w.road[i] === 2 ? 'avenue' : 'road') :
  (w.ditch[i] || w.bloom[i]) ? floor.find(([,d]) => (d.ditch && d.ditch === w.ditch[i]) || (d.bloom && d.bloom === w.bloom[i]))?.[0] : null;
const cells = (b, fn) => {
  for (let y = b.y; y < b.y + b.h; y++) for (let x = b.x; x < b.x + b.w; x++) if (fn(x,y)) return true;
  return false;
};
const coord = n => Number.isSafeInteger(n) && n >= 0 && n < side;

// Boyut ve maliyeti kayıttan alma. Bina tanımı değiştiyse tekrar doğrula.
export function pattern(items) {
  if (!Array.isArray(items) || !items.length || items.length > PLAN.max) return null;
  const parts = [], used = new Set(), cost = {};
  let left = side, top = side, right = 0, bottom = 0;
  for (const p of items) {
    if (!p || !allowed(p.type) || !coord(p.x) || !coord(p.y)) return null;
    const { type, x, y, mat } = p, { w, h } = BUILDINGS[type];
    if (x + w > side || y + h > side) return null;
    if (mat != null && (typeof mat !== 'string' || !Object.hasOwn(RECIPES[type] ?? {}, mat))) return null;
    const b = { type, x, y, w, h };
    if (mat != null) b.mat = mat;
    if (cells(b, (i,j) => {
      const k = j * side + i;
      if (used.has(k)) return true;
      used.add(k);
    })) return null;
    for (const [k,n] of Object.entries(costOf(type,mat))) cost[k] = (cost[k] ?? 0) + n;
    left = Math.min(left,x); top = Math.min(top,y);
    right = Math.max(right,x+w); bottom = Math.max(bottom,y+h);
    parts.push(b);
  }
  for (const b of parts) { b.x -= left; b.y -= top; }
  return { parts, cost, w: right-left, h: bottom-top, quarter: parts.every(b => b.w === b.h) };
}

export const EXAMPLES = [
  { name: 'İki komşu', plan: pattern([
    { type: 'house', x: 0, y: 0 }, { type: 'house', x: 3, y: 0 },
    { type: 'road', x: 2, y: 0 }, { type: 'road', x: 2, y: 1 },
  ]) },
  { name: 'Bostan avlusu', plan: pattern([
    { type: 'farm', x: 0, y: 0 }, { type: 'garden', x: 3, y: 0 }, { type: 'well', x: 3, y: 2 },
  ]) },
  { name: 'Kuleli kapı', plan: pattern([
    { type: 'archer', x: 0, y: 1 }, { type: 'archer', x: 4, y: 1 },
    ...[0,1,2,3,4].map(x => ({ type: x === 2 ? 'gate' : 'wall', x, y: 0 })),
  ]) },
];

export function transform(plan, mirror = false) {
  // Dikdörtgen yapıların oyunda yan dönmüş karşılığı yok. Yarım tur her zaman güvenli.
  return pattern(plan.parts.map(b => {
    const x = plan.w - b.x - b.w, y = plan.h - b.y - b.h;
    if (mirror) return { ...b, x };
    return plan.quarter ? { ...b, x: y, y: b.x } : { ...b, x, y };
  }));
}

export function selection(a, b) {
  return { x: Math.min(a.x,b.x), y: Math.min(a.y,b.y), w: Math.abs(a.x-b.x)+1, h: Math.abs(a.y-b.y)+1 };
}

export function capture(w, rect) {
  const items = [], covered = new Set(), size = w.size;
  const x0 = Math.max(0,rect.x), y0 = Math.max(0,rect.y);
  const x1 = Math.min(size,rect.x+rect.w), y1 = Math.min(size,rect.y+rect.h);
  // Aynı yerde bekleyen plan, onun değiştireceği eski duvardan ya da yoldan önce gelir.
  for (const b of [...w.plans, ...w.buildings]) {
    if (!allowed(b.type) || b.x < x0 || b.y < y0 || b.x+b.w > x1 || b.y+b.h > y1) continue;
    if (cells(b, (x,y) => covered.has(y * size + x))) continue;
    cells(b, (x,y) => { covered.add(y * size + x); });
    items.push(b);
  }
  for (let y = y0; y < y1 && items.length <= PLAN.max; y++) for (let x = x0; x < x1; x++) {
    const i = y * size + x;
    if (covered.has(i)) continue;
    const type = ground(w,i);
    if (type) items.push({ x,y,type });
  }
  return { plan: pattern(items), many: items.length > PLAN.max };
}

function inspect(w, b) {
  const { x,y,type } = b;
  if (x < 0 || y < 0 || x+b.w > w.size || y+b.h > w.size) return { reason: 'Harita dışı' };
  const old = w.planAt(x,y) ?? w.buildingAt(x,y);
  if (old && old.x === x && old.y === y && old.type === type && matOf(old) === matOf(b)) return { same: true };
  const tile = ground(w,y*w.size+x);
  if (!old && (tile === type || (tile === 'avenue' && type === 'road'))) return { same: true };
  const check = w.canPlan(type,x,y,b.mat);
  if (!check.ok) return { reason: check.reason };
  // Tek yapı aracı duvar ya da yolu değiştirebilir. Toplu yerleştirme hiçbirini silmez.
  let clear = false;
  if (cells(b,(i,j) => {
    const k = j * w.size + i;
    if (w.corrupt[k] || w.terrain[k] === STONE || w.terrain[k] === FOREST) clear = true;
    return w.bmap[k] || w.road[k] || w.ditch[k] || w.bloom[k];
  })) return { reason: 'Önce mevcut yapıyı veya yolu kaldır' };
  return { clear };
}

// Önizleme köyü değiştirmez. Aynı şablonlar ortak yol ve kuleleri paylaşabilir.
export function preview(w, plan, at) {
  const parts = [], cost = {};
  let same = 0, clear = 0, blocked = 0, count = 0;
  for (const p of plan.parts) {
    const b = { ...p, x: p.x+at.x, y: p.y+at.y };
    Object.assign(b, inspect(w,b));
    if (b.same) same++;
    else {
      if (!b.reason && w.plans.length + count >= PLAN.max) b.reason = 'Plan listesi dolu';
      if (b.reason) blocked++;
      else count++;
      if (b.clear) clear++;
      for (const [k,n] of Object.entries(costOf(b.type,b.mat))) cost[k] = (cost[k] ?? 0) + n;
    }
    parts.push(b);
  }
  return { parts, cost, same, clear, blocked, count, ok: !blocked && !!count };
}

// Onay anında yeniden denetle. Sıraya ekleme yarıda kalırsa ilk hali geri yükle.
// Normal planlar gibi, yalnızca inşaat başladığında malzeme harcanır.
export function stamp(w, plan, at) {
  if (!Number.isSafeInteger(at?.x) || !Number.isSafeInteger(at?.y)) return [];
  const result = preview(w,plan,at);
  if (!result.ok) return [];
  const start = w.plans.length, id = w.nextId;
  for (const b of result.parts) {
    if (b.same) continue;
    if (!w.plan(b.type,b.x,b.y,b.mat).ok) {
      w.plans.length = start; w.nextId = id; w.markPlans();
      return [];
    }
  }
  return w.plans.slice(start);
}

export function unqueue(w, placed) {
  const remove = new Set(placed);
  const before = w.plans.length;
  w.plans = w.plans.filter(b => !remove.has(b));
  w.markPlans();
  return before - w.plans.length;
}
