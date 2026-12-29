// Başlangıç krokisi harita işçisinde çıkarılır. Köyden erişilemeyen, sisin
// arkasındaki veya karanlığın kapladığı kaynakları hedef olarak sunma.
import { BUILDINGS, FOREST, STONE, GRASS } from './sim/data.js';
import { findPath } from './sim/path.js';
import { dockSite } from './trials.js';

export function survey(w, type) {
  const n = w.size, c = n/2, spots = [];
  const v = w.villagers[0], sx = Math.floor(v.x), sy = Math.floor(v.y);
  const cost = i => w.fog[i] || w.corrupt[i] ? Infinity : w.walkCost(i);
  function add(id,b) {
    const path = findPath(sx,sy,b,cost);
    if (!path) return false;
    const target = { id, x:b.x+b.w/2, y:b.y+b.h/2, path:[sy*n+sx,...path.reverse()] };
    spots.push(target);
    return true;
  }
  const near = [];
  for (let y = c-28; y <= c+28; y++) for (let x = c-28; x <= c+28; x++) {
    if (x < 0 || y < 0 || x >= n || y >= n) continue;
    const i = y*n+x, dist = (x-c)**2+(y-c)**2;
    if (!w.fog[i] && !w.corrupt[i]) near.push({x,y,i,dist});
  }
  near.sort((a,b) => a.dist-b.dist);
  const d = BUILDINGS[type];
  if (type === 'dock') {
    const q = dockSite(w);
    if (q) add(type, { x:q.x-1, y:q.y-1, w:d.w, h:d.h });
    // Bazı haftalar iskeleye yetecek dört karenin hepsi henüz görünmez.
    // Keşif için açık arazide dur. Sisin ardını ve kesin konumu işaretleme.
    if (!spots.length) {
      const coast = [];
      for (let i=0; i<n*n; i++) if (w.open[i]) {
        const x = i%n, y = Math.floor(i/n);
        coast.push({x,y,dist:(x-c)**2+(y-c)**2});
      }
      for (const b of coast.sort((a,b) => a.dist-b.dist)) {
        if (!w.canPlace('dock',b.x,b.y).ok) continue;
        const field = near.filter(r => Number.isFinite(cost(r.i)) && !w.bmap[r.i]);
        const dist = r => (r.x-b.x)**2+(r.y-b.y)**2;
        if (field.sort((a,b) => dist(a)-dist(b)).some(r => add('shore',{...r,w:1,h:1}))) break;
      }
    }
  } else {
    for (const {x,y,i,dist} of near) {
      if (dist < 20 || x+d.w > n || y+d.h > n) continue;
      let free = true;
      for (let dy=0; dy<d.h; dy++) for (let dx=0; dx<d.w; dx++) {
        const j = i+dy*n+dx;
        if (w.fog[j] || w.terrain[j] !== GRASS || w.bmap[j]) free = false;
      }
      if (!free) continue;
      const check = w.canPlace(type,x,y);
      if ((check.ok || check.poor) && add(type,{x,y,w:d.w,h:d.h})) break;
    }
  }
  for (const [id,terrain] of [['wood',FOREST],['stone',STONE]]) {
    for (const {x,y,i} of near) {
      if (w.terrain[i] === terrain && w.amount[i] > 0 && !w.lair[i] && add(id,{x,y,w:1,h:1})) break;
    }
  }
  return spots;
}
