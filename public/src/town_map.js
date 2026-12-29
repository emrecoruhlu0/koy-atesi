// Gidişatın krokisi dünya çizicisinden bağımsız. Yapılar seçilen
// ölçüme, arazi bugünkü keşif alanına ait. Sisteki kareler okunmaz.
import { FOREST, WATER, STONE } from './sim/data.js';
import { T, sprite, treeSprite } from './sprites.js';
import { seasonOf } from './ledger_chart.js';

const palette = {
  spring: ['#788a4a','#80934f','#788e4e','#829554'],
  summer: ['#999451','#9f9956','#a39e58','#a79f5e'],
  autumn: ['#927345','#a78048','#9e7945','#997746'],
  winter: ['#a1b4b6','#adbdbe','#a5b7bb','#acbfc2'],
};
const cx = b => b.x+b.w/2, cy = b => b.y+b.h/2;

// Oynatma sırasında kadraj değişmez. Yakın görünüm seçili yapıyı izler.
function bounds(w,frames) {
  let x1 = w.size/2-7, x2 = x1+14, y1 = x1, y2 = x2;
  for (const frame of frames) for (const b of frame.buildings) {
    x1 = Math.min(x1,b.x); y1 = Math.min(y1,b.y);
    x2 = Math.max(x2,b.x+b.w); y2 = Math.max(y2,b.y+b.h);
  }
  return { x:(x1+x2)/2, y:(y1+y2)/2-1, w:x2-x1+8, h:y2-y1+8 };
}

function terrain(w,canvas,season,view) {
  const g = canvas.getContext('2d'), {width,height} = canvas, {s,ox,oy} = view;
  g.fillStyle = '#262f2e'; g.fillRect(0,0,width,height);
  const step = Math.max(1,Math.ceil(1/s)), size = Math.ceil(step*s);
  const endX = Math.min(w.size,(width-ox)/s), endY = Math.min(w.size,(height-oy)/s);
  const trees = [];
  for (let y=Math.max(0,Math.floor(-oy/s)); y<endY; y+=step) {
    for (let x=Math.max(0,Math.floor(-ox/s)); x<endX; x+=step) {
      const i = y*w.size+x;
      if (w.fog[i]) continue;
      const X = Math.floor(ox+s*x), Y = Math.floor(oy+s*y);
      const k = Math.imul(i^(i>>>7),0x9e3779b1)>>>30;
      const t = w.terrain[i];
      if (t===WATER) g.fillStyle = k ? '#497e8e' : '#528a99';
      else if (t===FOREST) g.fillStyle = season==='winter' ? '#8da29f' : '#4e6b3f';
      else if (t===STONE) g.fillStyle = k ? '#827b6d' : '#918978';
      else g.fillStyle = palette[season][k===3 ? 2 : k];
      g.fillRect(X,Y,size,size);
      if (s<5) continue;
      if (t===FOREST) trees.push([X,Y,k]);
      else if (t===WATER || t===STONE || !k) {
        g.fillStyle = t===WATER ? '#bce3ed63' : '#faf1b74d';
        g.fillRect(X+s*.25,Y+s*(k%2 ? .55 : .35),s*(t===WATER ? .48 : .2),Math.ceil(s/16));
      }
    }
  }
  g.imageSmoothingEnabled = s<T;
  for (const [x,y,k] of trees) {
    const img = treeSprite(k===1 ? 'pine' : k===2 ? 'birch' : 'oak',season,false,k);
    g.drawImage(img,x-s*.16,y-s*.5,s*1.32,s*1.5);
  }
  g.fillStyle = '#13232336'; g.fillRect(0,0,width,height);
}

export function townMap(w,frames,canvas) {
  const {width,height} = canvas, g = canvas.getContext('2d'), area = bounds(w,frames);
  const land = document.createElement('canvas');
  land.width = width; land.height = height;
  let view, targets = [];
  function paint(frame,picked,zoom) {
    const season = seasonOf(frame.row.day).id;
    const s = zoom && picked ? 26 : Math.min(width/area.w,height/area.h);
    const ox = Math.round(width/2-s*(zoom && picked ? cx(picked) : area.x));
    const oy = Math.round(height/2-s*(zoom && picked ? cy(picked)-1 : area.y));
    if (!view || view.ox!==ox || view.oy!==oy || view.s!==s || view.season!==season) {
      view = {ox,oy,s,season};
      terrain(w,land,season,view);
    }
    g.drawImage(land,0,0);
    const buildings = [...frame.buildings].sort((a,b)=>a.y+a.h-b.y-b.h);
    targets = [];
    g.imageSmoothingEnabled = s<T;
    for (const b of buildings) {
      const x = ox+s*b.x, y = oy+s*(b.y+b.h);
      if (x>width || y<0 || x+b.w*s<0 || y-10*s>height) continue;
      const img = sprite(b.type,{season,snow:season==='winter',tone:b.id%4});
      const h = img.height*s/T;
      g.fillStyle = '#1721206b';
      g.fillRect(x+s*.12,y-s*b.h+s*.2,b.w*s,b.h*s);
      g.drawImage(img,x,y-h,img.width*s/T,h);
      targets.push({b,x,y:y-h,w:b.w*s,h});
    }
    // Yeşil artı yeni yapıyı, kırmızı çarpı kaldırılan yapının eski yerini gösterir.
    function mark(b,removed) {
      const x = ox+cx(b)*s, y = oy+cy(b)*s, r = Math.max(4,Math.min(8,s*.6));
      if (removed) targets.push({b,x:x-r,y:y-r,w:r*2,h:r*2});
      g.save(); g.translate(x,y);
      g.fillStyle = removed ? '#692e2b' : '#173b30';
      g.fillRect(-r,-r,r*2,r*2);
      g.fillStyle = removed ? '#ff9a8a' : '#9cfacf';
      if (removed) g.rotate(Math.PI/4);
      g.fillRect(-r*.72,-1.2,r*1.44,2.4);
      g.fillRect(-1.2,-r*.72,2.4,r*1.44);
      g.restore();
    }
    for (const b of frame.added) mark(b,false);
    for (const b of frame.gone) mark(b,true);
    if (!picked) return;
    const x = ox+cx(picked)*s, y = oy+cy(picked)*s;
    const r = Math.max(12,s*Math.max(picked.w,picked.h)*.64);
    g.beginPath(); g.arc(x,y,r,0,Math.PI*2);
    g.lineWidth = 5; g.strokeStyle = '#281d11'; g.stroke();
    g.lineWidth = 2.5; g.strokeStyle = '#ffdf84'; g.stroke();
  }
  function hit(event) {
    const rect = canvas.getBoundingClientRect();
    const x = (event.clientX-rect.left)*width/rect.width, y = (event.clientY-rect.top)*height/rect.height;
    return targets.findLast(t=>x>=t.x && x<t.x+t.w && y>=t.y && y<t.y+t.h)?.b;
  }
  return {paint,hit};
}
