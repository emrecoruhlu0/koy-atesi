import { BUILDINGS } from './sim/data.js';
import { townFrames } from './sim/town_history.js';
import { townMap } from './town_map.js';

const nameOf = b => BUILDINGS[b.type].name;
const at = b => `${b.x}, ${b.y}`;
const here = (w,b) => w.buildings.find(q=>q.built && q.hp>0 && b.x>=q.x && b.x<q.x+q.w && b.y>=q.y && b.y<q.y+q.h);

// Oyun duraklatılmışken seçilen sabahlar arasında dolaşır.
// Hızlandırılmış oynatma yalnız düğmeye basınca başlar.
export function townView(w,all,{el,icon,when,show,onSelect,onTrace}) {
  const frames = townFrames(w,all);
  const box = el('div','town-view'), left = el('div','town-outlook'), side = el('div','ledger-detail town-side');
  const canvas = el('canvas','town-map'), tools = el('div','town-tools'), play = el('button','town-play','Oynat');
  const zoom = el('button','town-zoom','Yakınlaş'), seek = el('input','town-seek');
  canvas.width = 960; canvas.height = 416;
  canvas.setAttribute('role','img');
  seek.type = 'range'; seek.min = 0; seek.step = 1;
  seek.setAttribute('aria-label','İncelenecek günü seç');
  const map = townMap(w,frames,canvas);
  tools.append(play,seek,zoom);
  left.append(canvas,tools);
  const summary = el('div','town-counts'), number = el('strong'), added = el('span','town-new'), gone = el('span','town-gone');
  const facts = el('div','town-facts'), img = el('canvas'), detail = el('div');
  const title = el('h3'), status = el('p'), list = el('select','town-list');
  const trace = el('div','town-trace'), first = el('button'), last = el('button');
  trace.append(first,last);
  const visit = el('button','town-visit','Haritada göster'), note = el('p','town-note');
  list.setAttribute('aria-label','Yapı seç');
  img.setAttribute('aria-hidden','true');
  summary.append(number,added,gone);
  detail.append(title,status);
  facts.append(img,detail);
  side.append(summary,facts,list,trace,visit,note);
  box.append(left,side);

  let rows, frame, picked, timer, index = 0, close = false, pinned;
  function stop() {
    clearTimeout(timer);
    timer = null;
    play.textContent = 'Oynat';
  }
  function step() {
    if (!box.isConnected || box.closest('[hidden]') || document.hidden || index>=rows.length-1) return stop();
    onSelect(index+1);
    if (index===rows.length-1) return stop();
    timer = setTimeout(step,850);
  }
  play.onclick = () => {
    if (timer) return stop();
    pinned = null;
    if (index>=rows.length-2) onSelect(0);
    play.textContent = 'Duraklat';
    timer = setTimeout(step,850);
  };
  seek.oninput = () => { stop(); onSelect(Number(seek.value)); };
  zoom.onclick = () => { stop(); close = !close; paint(); };

  function paint() {
    zoom.textContent = close ? 'Uzaklaş' : 'Yakınlaş';
    zoom.setAttribute('aria-pressed',close);
    map.paint(frame,picked,close);
  }
  function waypoint(button,target,label) {
    button.textContent = label;
    button.disabled = target===frame;
    button.title = when(target.row);
    button.onclick = () => {
      stop();
      pinned = picked.id;
      onTrace(target.row);
    };
  }
  function choose(b) {
    picked = b;
    visit.disabled = list.disabled = zoom.disabled = !b;
    facts.hidden = trace.hidden = !b;
    if (b) {
      list.value = String(b.id);
      icon(b.type,img);
      title.textContent = nameOf(b);
      const kind = frame.gone.includes(b) ? 'Kaldırıldı' : frame.added.includes(b) ? 'Yeni yapı' : 'Ayakta';
      status.textContent = `${kind} · ${at(b)}`;
      const start = frames.find(f=>f.buildings.some(item=>item.id===b.id));
      const end = frames.find(f=>f.gone.some(item=>item.id===b.id));
      const stamp = target => target.row.live ? 'Şimdi' : `${target.row.day}. gün`;
      waypoint(first,start,`İlk kayıt · ${stamp(start)}`);
      waypoint(last,end ?? frames.at(-1),end ? `Kaldırıldı · ${stamp(end)}` : 'Bugünkü hali');
    }
    paint();
  }
  function pick(b) {
    if (!b) return;
    stop();
    pinned = b.id;
    choose(b);
  }
  canvas.onclick = e => pick(map.hit(e));
  // Yerel seçim kutusunda yazı ile arama oyunun kısayollarını tetiklemesin.
  list.onkeydown = e => e.stopPropagation();
  list.onchange = () => pick([...frame.buildings,...frame.gone].find(b=>b.id===Number(list.value)));
  visit.onclick = () => {
    stop();
    const b = picked, live = here(w,b);
    const now = live ? `Bugün burada ${nameOf(live)} var.` : 'Bugün burada tamamlanmış bir yapı yok.';
    show({ x:b.x+b.w/2,y:b.y+b.h/2,r:Math.max(b.w,b.h)/2+.5,title:nameOf(b),
      lines:[when(frame.row),status.textContent,now] });
  };

  function group(label,buildings) {
    if (!buildings.length) return;
    const group = el('optgroup');
    group.label = label;
    for (const b of buildings) {
      const option = el('option','',`${nameOf(b)} · ${at(b)}`);
      option.value = b.id;
      group.append(option);
    }
    list.append(group);
  }
  function move(i) {
    index = i;
    frame = frames.find(f=>f.row===rows[i]);
    const {row,buildings} = frame;
    const total = `${buildings.length} yapı`;
    number.textContent = total;
    added.textContent = `+ ${frame.added.length} yeni`;
    gone.textContent = `× ${frame.gone.length} kaldırılan`;
    const text = [when(row),total,added.textContent,gone.textContent].join(' · ');
    canvas.setAttribute('aria-label',text);
    seek.value = String(i);
    seek.setAttribute('aria-valuetext',text);
    list.replaceChildren();
    group('Kaldırıldı',frame.gone);
    group('Yeni yapı',frame.added);
    const ids = new Set(frame.added.map(b=>b.id));
    group('Ayakta',buildings.filter(b=>!ids.has(b.id)));
    const same = pinned && (buildings.find(b=>b.id===pinned) ?? frame.gone.find(b=>b.id===pinned));
    choose(same || frame.gone[0] || frame.added[0] || buildings[0]);
  }
  function range(input) {
    rows = frames.map(f=>f.row).filter(r=>input.includes(r));
    seek.max = rows.length-1;
    play.disabled = seek.disabled = rows.length<2;
    note.textContent = rows.length<2 ? 'İlk yapı kaydı bir sonraki şafakta eklenecek.' :
      'Haritadan ya da listeden bir yapı seç. Yapılar seçili güne, arazi bugüne ait.';
    return rows;
  }
  return {box,range,move,stop,firstRow:frames[0].row};
}
