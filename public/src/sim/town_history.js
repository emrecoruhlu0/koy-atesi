// İlk kare tamamlanmış yapıların listesidir. Sonraki kareler yalnız eklenen
// [kimlik, tür, sol üst kare] üçlülerini ve eksi işaretli silinen kimlikleri taşır.
import { BUILDINGS } from './data.js';

export const SITE_LIMIT = 1600;

function site(w,id,type,pos) {
  const d = typeof type === 'string' && Object.hasOwn(BUILDINGS,type) && BUILDINGS[type];
  if (!d?.hp || !Number.isSafeInteger(pos) || pos < 0 || pos >= w.size*w.size) return;
  const x = pos%w.size, y = Math.floor(pos/w.size);
  if (x+d.w>w.size || y+d.h>w.size) return;
  for (let j=0; j<d.h; j++) for (let i=0; i<d.w; i++) {
    if (w.fog[pos+i+j*w.size]) return;
  }
  return {id,type,x,y,w:d.w,h:d.h};
}

function current(w) {
  const out = new Map();
  for (const b of w.buildings) {
    if (!b.built || b.hp<=0) continue;
    const item = site(w,b.id,b.type,b.x+b.y*w.size);
    if (item) out.set(b.id,item);
  }
  return out;
}

function apply(w,map,changes) {
  for (const change of changes) {
    if (Number.isSafeInteger(change) && change<0) {
      if (!map.delete(-change)) return false;
    } else {
      if (!Array.isArray(change) || change.length!==3) return false;
      const [id,type,pos] = change;
      if (!Number.isSafeInteger(id) || id<1 || map.has(id)) return false;
      const item = site(w,id,type,pos);
      if (!item) return false;
      map.set(id,item);
    }
  }
  return true;
}

// Eski veya bozuk görüntülerin şafak sayılarıyla ilgisi yok. Yalnız son
// kesintisiz ve geçerli dizi geri yüklenir. Bilinmeyen günler doldurulmaz.
export function restoreSites(w,rows,source) {
  const map = new Map(), seen = new Set();
  let total = 0, started = false;
  for (const {sites} of source) {
    if (sites===undefined && !started) continue;
    started = true;
    if (!Array.isArray(sites)) return;
    total += sites.length;
    if (total>SITE_LIMIT || !apply(w,map,sites)) return;
    for (const change of sites) if (Array.isArray(change)) {
      if (seen.has(change[0]) || change[0]>=w.nextId) return;
      seen.add(change[0]);
    }
  }
  for (const [i,r] of source.entries()) if (r.sites) rows[i].sites = r.sites;
}
const pack = (w,b) => [b.id,b.type,b.y*w.size+b.x];

export function recordSites(w,rows,days) {
  const active = new Map(), changes = [], buildings = current(w);
  let count = 0;
  for (const row of rows) {
    if (!row.sites) continue;
    apply(w,active,row.sites);
    count += row.sites.length;
  }
  for (const id of active.keys()) if (!buildings.has(id)) changes.push(-id);
  for (const b of buildings.values()) if (!active.has(b.id)) changes.push(pack(w,b));
  rows.at(-1).sites = changes;
  // Taşan yapı geçmişi en yeni görüntüden başlar. Sayısal defter 60 gününü korur.
  if (count+changes.length>SITE_LIMIT) {
    for (const row of rows) delete row.sites;
    if (buildings.size<=SITE_LIMIT) rows.at(-1).sites = Array.from(buildings.values(),b=>pack(w,b));
  } else if (rows.length>days && rows[0].sites) {
    const base = new Map();
    apply(w,base,rows[0].sites);
    apply(w,base,rows[1].sites);
    rows[1].sites = Array.from(base.values(),b=>pack(w,b));
  }
}

// Görüntüler yalnız Gidişat açıldığında çözülür. Canlı kare kayda girmez.
export function townFrames(w,rows) {
  const frames = [];
  let prev;
  for (const row of rows) {
    if (!row.live && !row.sites) continue;
    const next = row.live ? current(w) : new Map(prev);
    if (!row.live && !apply(w,next,row.sites)) { frames.length = 0; prev = null; continue; }
    const buildings = [...next.values()];
    const added = prev ? buildings.filter(b=>!prev.has(b.id)) : [];
    const gone = prev ? [...prev.values()].filter(b=>!next.has(b.id)) : [];
    frames.push({row,buildings,added,gone});
    prev = next;
  }
  return frames;
}
