import { BUILDINGS } from './sim/data.js';

const describe = {
  wood: ['Odun', 'Ağaç kesilince altındaki kare de kullanıma açılır.'],
  stone: ['Taş', 'Köylüler kayayı yanındaki boş kareden işler.'],
  shore: ['Kıyı keşfi', 'Başlangıçta iskeleye yetecek kadar kıyı görünmüyor. Önce bu yöndeki sisi aç.'],
  dock: ['İskele', 'Dört su karesi kıyıya bitişik. İskele için uygun bir yer.'],
};
export const spotName = spot => describe[spot.id]?.[0] ?? BUILDINGS[spot.id].name;

// Krokideki yol başlangıç köyündeki bir köylünün yürüyebileceği gerçek yoldur.
// Tercih yalnızca kamerayı yönlendirir. Görev ya da inşaat emri vermez.
export function trialChart(t, data, selected, done, { el, card }) {
  const { spots, n } = data;
  const raw = el('canvas'); raw.width = raw.height = n;
  raw.getContext('2d').putImageData(new ImageData(data.pix,n,n),0,0);
  let active = Math.max(0,spots.findIndex(p => p.id === selected)), zoom = true;
  const body = el('div','survey'), frame = el('div','survey-frame'), canvas = el('canvas');
  const controls = el('div','survey-controls'), choices = el('div','survey-choices');
  const detail = el('p','dim'), toggle = el('button','survey-toggle');
  const size = 640, g = canvas.getContext('2d');
  canvas.width = canvas.height = size;
  canvas.setAttribute('aria-hidden','true');
  frame.append(canvas);
  body.append(frame,controls);
  controls.append(el('strong','',t.name),choices,detail,toggle);
  detail.setAttribute('aria-live','polite');
  const radius = Math.max(12,...spots.flatMap(p => p.path.map(i => Math.max(Math.abs(i%n-n/2),Math.abs(Math.floor(i/n)-n/2)))));
  for (const [index,p] of spots.entries()) {
    const b = el('button'), distance = p.path.length-1;
    b.append(el('span','',spotName(p)),el('small','',`${distance} adım`));
    b.onclick = () => { active = index; draw(); };
    choices.append(b);
  }
  function draw() {
    const p = spots[active];
    const width = zoom ? Math.min(n,2*(radius+5)) : n;
    const offset = (n-width)/2, scale = size/width, pos = x => (x-offset)*scale;
    g.imageSmoothingEnabled = false;
    g.drawImage(raw,offset,offset,width,width,0,0,size,size);
    const center = pos(n/2+.5);
    g.fillStyle = '#352816'; g.fillRect(center-13,center-13,26,26);
    g.fillStyle = '#ffbf55'; g.fillRect(center-9,center-9,18,18);
    g.lineCap = 'round'; g.lineJoin = 'round';
    g.beginPath();
    for (const i of p.path) g.lineTo(pos(i%n+.5),pos(Math.floor(i/n)+.5));
    g.lineWidth = 9; g.strokeStyle = '#182c34'; g.stroke();
    g.setLineDash([6,9]); g.lineWidth = 5; g.strokeStyle = '#fff6d2'; g.stroke(); g.setLineDash([]);
    g.strokeStyle = '#19303c'; g.lineWidth = 5;
    g.beginPath(); g.arc(pos(p.x),pos(p.y),19,0,2*Math.PI); g.stroke();
    g.lineWidth = 3; g.strokeStyle = '#fff6d2'; g.stroke();
    g.fillStyle = '#ffde89'; g.beginPath(); g.arc(pos(p.x),pos(p.y),7,0,2*Math.PI); g.fill();
    for (const [i,b] of Array.from(choices.children).entries()) b.setAttribute('aria-pressed',i === active);
    toggle.textContent = zoom ? 'Haritanın tamamı' : 'Köye yaklaş';
    detail.textContent = describe[p.id]?.[1] ?? 'Düz ve açık arazi. Buraya inşa etmek için önce ağaç kesmek gerekmez.';
  }
  toggle.onclick = () => { zoom = !zoom; draw(); };
  draw();
  card('Başlangıç krokisi', 'Kare köy ateşi, halka seçtiğin yer. Çizgi ilk gün bir köylünün yürüyebileceği yolu gösterir.', body, [
    ['Burayı işaretle', () => done(spots[active])],
    ...(selected ? [['İşareti kaldır', () => done(null)]] : []),
    ['Geri', () => done(undefined)],
  ]);
}
