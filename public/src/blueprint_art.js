import { T, sprite } from './sprites.js';

const art = p => sprite(p.type, { mat: p.mat });

// Küçük resim, şablonun gerçek yapılarını inşa sırasından bağımsız olarak çizer.
export function miniature(plan, canvas) {
  const g = canvas.getContext('2d'), { width, height } = canvas;
  const parts = [...plan.parts].sort((a,b) => a.y+a.h-b.y-b.h);
  const top = Math.max(0, ...parts.map(p => art(p).height - (p.y+p.h)*T));
  const scale = Math.min((width-4)/(T*plan.w), (height-4)/(T*plan.h+top));
  g.clearRect(0,0,width,height);
  g.save();
  g.translate((width-T*plan.w*scale)/2, (height+(top-T*plan.h)*scale)/2);
  g.scale(scale,scale);
  g.imageSmoothingEnabled = scale < 1;
  for (const p of parts) {
    const s = art(p);
    g.drawImage(s, p.x*T, (p.y+p.h)*T - s.height);
  }
  g.restore();
}

// Harita WebGL ya da Canvas2D kullanabilir. Engeller renge ek olarak çarpı taşır.
export function drawBlueprint(g, tool) {
  const box = tool.box;
  if (!box) return;
  const X = box.x*T, Y = box.y*T, W = box.w*T, H = box.h*T;
  g.save();
  if (tool.copy) {
    g.fillStyle = '#6fb7e83d';
    g.fillRect(X,Y,W,H);
  } else for (const p of tool.check.parts) {
    const x = p.x*T, y = p.y*T, w = p.w*T, h = p.h*T;
    const ink = p.reason ? '#ff897b' : p.same ? '#a0df99' : p.clear ? '#ffcc70' : '#95d8ff';
    if (!p.same) {
      const s = art(p);
      g.globalAlpha = p.reason ? .3 : .76;
      g.drawImage(s,x,y+h-s.height);
    }
    g.globalAlpha = .24;
    g.fillStyle = ink;
    g.fillRect(x,y,w,h);
    g.globalAlpha = 1;
    g.lineWidth = 1.3;
    g.strokeStyle = ink;
    g.strokeRect(x+1,y+1,w-2,h-2);
    if (p.reason) {
      g.beginPath();
      g.moveTo(x+3,y+3); g.lineTo(x+w-3,y+h-3);
      g.moveTo(x+w-3,y+3); g.lineTo(x+3,y+h-3);
      g.lineWidth = 3; g.strokeStyle = '#341a10'; g.stroke();
      g.lineWidth = 1.7; g.strokeStyle = ink; g.stroke();
    }
  }
  g.strokeStyle = '#151e23'; g.lineWidth = 3;
  g.strokeRect(X-1,Y-1,W+2,H+2);
  if (!tool.pin) g.setLineDash([5,3]);
  g.strokeStyle = tool.pin ? '#ffe4a3' : '#daefff'; g.lineWidth = 1.6;
  g.strokeRect(X-1,Y-1,W+2,H+2);
  g.fillStyle = g.strokeStyle;
  for (const x of [X,X+W]) for (const y of [Y,Y+H]) g.fillRect(x-2,y-2,4,4);
  g.restore();
}
