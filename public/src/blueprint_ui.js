import { BUILDINGS, PLAN } from './sim/data.js';
import { EXAMPLES, pattern, transform, selection, capture, preview, stamp, unqueue } from './sim/blueprints.js';
import { miniature } from './blueprint_art.js';

const LAST = 'koyatesi.sablon.1';
const tile = p => ({ x: Math.floor(p.x), y: Math.floor(p.y) });
const label = (node, value) => { if (node.textContent !== value) node.textContent = value; };
const origin = (plan, p) => ({ x: Math.round(p.x-plan.w/2), y: Math.round(p.y-plan.h/2) });
const arrows = { ArrowLeft: [-1,0], ArrowRight: [1,0], ArrowUp: [0,-1], ArrowDown: [0,1] };

function lastCopy() {
  try {
    const raw = localStorage.getItem(LAST);
    return raw && raw.length < 64000 ? pattern(JSON.parse(raw)) : null;
  } catch { return null; }
}

export function blueprintBar({ el, world, view, camera, setTool, symbol, resName, sound, message, refresh, save, testing }) {
  const panel = document.getElementById('blueprints'), bar = panel.parentElement;
  const trigger = document.getElementById('blueprintBtn');
  trigger.textContent = 'Şablonlar (B)';
  const current = () => view.tool?.kind === 'blueprint' ? view.tool : null;
  let last = lastCopy();
  const cursor = () => view.hover ?? camera();
  const button = (id,label,action) => {
    const b = el('button','',label);
    b.dataset.action = id;
    b.onclick = e => { action(); if (e.detail) b.blur(); };
    return b;
  };
  const library = el('div','bp-library');
  const options = [...EXAMPLES, { name: 'Son seçim', plan: last }];
  for (const [i,q] of options.entries()) {
    const b = button('pick'+i,'',() => pick(i)), art = el('canvas');
    art.width = 112; art.height = 74;
    art.setAttribute('aria-hidden','true');
    b.append(art,el('span','',q.name));
    b.disabled = !q.plan;
    q.button = b;
    library.append(b);
  }
  const note = el('div','bp-note'), title = el('strong'), status = el('span'), help = el('span','dim');
  status.setAttribute('role','status');
  const cost = el('div','bp-cost');
  note.append(title,status,cost,help);
  const actions = el('div','bp-actions');
  const copy = button('copy','Alan kopyala',beginCopy);
  const rotate = button('rotate','',() => change(false));
  const mirror = button('mirror','Yansıt (Y)',() => change(true));
  const undo = button('undo','Geri al',cancelLast);
  undo.title = 'Son şablondan yalnızca sırada bekleyen planları kaldırır.';
  const apply = button('apply','Plana ekle',place);
  const exit = button('close','Kapat',() => setTool(null));
  apply.className = 'bp-primary';
  actions.append(copy,rotate,mirror,undo,apply,exit);
  panel.append(library,note,actions);

  function toggle() {
    if (current()) return setTool(null);
    const i = last ? options.length-1 : 0;
    for (const q of options) if (q.plan) miniature(q.plan,q.button.firstChild);
    setTool({ kind: 'blueprint', id: 'blueprint', index: i, plan: options[i].plan, placed: [] });
  }
  trigger.onclick = () => { toggle(); trigger.blur(); };

  function pick(i) {
    const t = current();
    if (!t || !options[i].plan) return;
    Object.assign(t, { index: i, plan: options[i].plan, copy: false, from: null, pin: null, drawing: false });
    update();
  }

  function change(mirror) {
    const t = current();
    if (t.copy) return;
    const old = t.plan;
    t.plan = transform(old,mirror);
    if (t.pin) t.pin = origin(t.plan, { x: t.pin.x + old.w/2, y: t.pin.y + old.h/2 });
    update();
  }

  function beginCopy() {
    const t = current();
    if (t.copy) return pick(t.index);
    t.copy = true; t.pin = t.from = null; t.drawing = false;
    update();
  }

  function finishCopy() {
    const t = current(), { plan, many } = capture(world(),t.box);
    t.from = null;
    if (!plan) {
      sound.play('no');
      message(many ? `En çok ${PLAN.max} parçalık bir alan seç.` : 'Seçimde tam bir yapı, yol veya plan yok.', 'warning');
      update(); return;
    }
    last = plan;
    const slot = options.at(-1);
    slot.plan = plan;
    slot.button.disabled = false;
    miniature(plan,slot.button.firstChild);
    if (!testing()) {
      try {
        localStorage.setItem(LAST,JSON.stringify(plan.parts.map(({type,x,y,mat}) => ({type,x,y,mat}))));
      } catch { message('Şablon bu oturumda kullanılabilir ancak kaydedilemedi.', 'warning'); }
    }
    sound.play('click');
    pick(options.length-1);
  }

  function down() {
    const t = current(), p = cursor();
    if (t.copy) {
      t.second = !!t.from;
      t.from ??= tile(p); t.drawing = true;
    } else t.pin = origin(t.plan,p);
    update();
  }
  function release(cancel) {
    const t = current();
    if (!t?.drawing) return;
    t.drawing = false;
    if (cancel) { t.from = null; return update(); }
    if (t.second || t.box.w > 1 || t.box.h > 1) finishCopy();
  }

  function changed() {
    refresh();
    if (!save()) message('Planlar değişti ancak oyun kaydedilemedi.', 'warning');
  }
  function place() {
    const t = current();
    if (!t || t.copy || !t.pin) return;
    const placed = stamp(world(),t.plan,t.pin);
    if (!placed.length) { sound.play('no'); return update(); }
    t.placed = placed;
    t.pin = null;
    sound.play('place');
    message(`${placed.length} parça sıraya eklendi. Malzeme inşaat başlayınca harcanır.`, 'good');
    changed();
  }
  function cancelLast() {
    const t = current(), n = unqueue(world(),t.placed);
    t.placed = [];
    message(n ? `Bekleyen ${n} plan geri alındı.` : 'Bekleyen plan kalmadı.', 'info');
    changed();
  }

  function key(e) {
    const t = current();
    if (!t) return false;
    if (e.target.closest('button') && ['Enter','Space'].includes(e.code)) {
      if (e.code === 'Space') {
        e.preventDefault();
        if (!e.repeat) e.target.closest('button').click();
      }
      return true;
    }
    const dir = arrows[e.code];
    if (dir && !t.copy) {
      t.pin ??= origin(t.plan,cursor());
      t.pin.x = Math.max(0,Math.min(t.pin.x + dir[0],world().size - t.plan.w));
      t.pin.y = Math.max(0,Math.min(t.pin.y + dir[1],world().size - t.plan.h));
      update();
    } else if (e.code === 'KeyR' || e.code === 'KeyY') {
      if (!e.repeat) change(e.code === 'KeyY');
    } else if (e.code === 'Enter' && !t.copy) {
      if (!e.repeat) t.pin ? place() : down();
    } else return false;
    e.preventDefault();
    return true;
  }

  function prices(need) {
    const w = world(), values = Object.entries(need);
    const key = values.map(([k,n]) => `${k}/${n}/${w.res[k]<n}`).join(',');
    if (cost.dataset.key === key) return;
    cost.dataset.key = key;
    cost.replaceChildren();
    for (const [k,n] of values) {
      const chip = el('span', w.res[k]<n ? 'bp-short' : '');
      chip.title = resName(k);
      chip.setAttribute('aria-label', `${resName(k)} · ${n}`);
      chip.append(symbol(k), String(n));
      if (w.res[k]<n) chip.append(' ↓');
      cost.append(chip);
    }
  }

  // Aynı öğeler yerinde kaldığı için imleç oynarken klavye odağı kaybolmaz.
  function update() {
    const t = current();
    if (panel.hidden === !!t) {
      panel.hidden = !t;
      bar.classList.toggle('blueprinting',!!t);
      trigger.setAttribute('aria-pressed',!!t);
    }
    if (!t) return;
    const w = world(), p = cursor(), q = options[t.index];
    for (const opt of options) opt.button.setAttribute('aria-pressed',!t.copy && opt === q);
    copy.setAttribute('aria-pressed',!!t.copy);
    label(copy, t.copy ? 'Seçimden vazgeç' : 'Alan kopyala');
    label(rotate, t.plan.quarter ? '90° döndür (R)' : '180° döndür (R)');
    rotate.disabled = mirror.disabled = !!t.copy;
    undo.disabled = !t.placed.some(b => w.plans.includes(b));
    let line, description;
    if (t.copy) {
      t.box = selection(t.from ?? tile(p),tile(p));
      label(title, `Alan seçimi · ${t.box.w} × ${t.box.h}`);
      line = t.from ? 'Karşı köşeyi seç veya sürüklemeyi bitir.' : 'Haritada sürükle veya iki köşeye tıkla.';
      description = 'Tamamı içeride kalan yapılar, planlar ve yollar alınır. Köy Ateşi ve aygıtlar dışarıda kalır.';
      prices({}); apply.disabled = true;
    } else {
      const at = t.pin ?? origin(t.plan,p);
      t.box = { ...at, w: t.plan.w, h: t.plan.h };
      const check = t.check = preview(w,t.plan,at);
      const bad = check.parts.find(b => b.reason);
      label(title, `${q.name} · ${t.box.w} × ${t.box.h}`);
      if (bad) line = `${check.blocked} engel · ${BUILDINGS[bad.type].name} · ${bad.reason}`;
      else if (!check.count) line = 'Bu düzen zaten burada.';
      else line = [`${check.count} yeni plan`, check.same && `${check.same} ortak`, check.clear && `${check.clear} yerde temizlik`].filter(Boolean).join(' · ');
      description = t.pin ? 'Tıklayarak veya oklarla taşı. Enter ile onayla.' : 'Yeri tıklayarak sabitle. Onaydan önce hiçbir şey kurulmaz.';
      prices(check.cost);
      apply.disabled = !t.pin || !check.ok;
    }
    label(status,line);
    status.classList.toggle('bp-warn', !!(!t.copy && t.check.blocked));
    label(help,description);
  }
  function move() {
    const t = current();
    if (t.pin) return;
    const p = cursor(), a = t.copy ? tile(p) : origin(t.plan,p);
    const box = t.copy && t.from ? selection(t.from,a) : a;
    if (box.x !== t.box.x || box.y !== t.box.y || (t.copy && t.from && (box.w !== t.box.w || box.h !== t.box.h))) update();
  }
  return { toggle, update, down, release, key, move };
}
