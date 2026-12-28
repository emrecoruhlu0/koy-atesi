// Sığmayan kutular: içerik tekerleği izleyerek kayar, sağda hep görünen bir çubuk durur, alttaki düğme aşağıda ne olduğunu söyler.
// Kutunun içine dokunmaz: düğme ve gölgeler kutunun üstüne konan ayrı parçalardır.
export const FOOT = 40; // alttaki düğmenin şeridi, piksel

/** Düğme ne desin? top: kaydırma yeri, view: görünen boy, total: içeriğin boyu, heads: başlıklar [üst, ad]. */
export function cue(top, view, total, heads = []) {
  const down = total - top - view > 4, edge = top + view - FOOT;
  return { up: top > 4, down, next: down ? heads.find(([y, name]) => y > edge && name && name.length <= 26)?.[1] ?? '' : '' };
}

/** find: kayabilecek kutuların seçicisi. */
export function pager(find) {
  const live = new Map(), kept = new Map(); // live: kutu -> durum, kept: kimliği aynı kutu yeniden çizilince kaldığı yer
  const keyOf = (box) => box.id || box.className.split(' ').slice(0, 2).join('.');
  const slide = (box, top) => box.scrollTo({ top, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  const step = (q, n) => slide(q.box, q.box.scrollTop + n * Math.max(60, (q.box.clientHeight - q.pin - FOOT) * 0.85));
  const put = (n, o) => { for (const p in o) if (n.style[p] !== o[p]) n.style[p] = o[p]; };
  function make(box) {
    const bar = document.createElement('div'), shade = document.createElement('div'), go = document.createElement('button'), mark = document.createElement('i'), text = document.createElement('span');
    const q = { box, bar, shade, go, mark, text, pin: 0, sig: '', skin: '' }; bar.className = 'morebar'; shade.className = 'moretop'; go.append(mark, text); bar.append(go); document.body.append(shade, bar);
    go.onclick = (e) => { e.stopPropagation(); if (q.down) step(q, 1); else slide(box, 0); go.blur(); };
    bar.onwheel = (e) => { e.preventDefault(); e.stopPropagation(); box.scrollTop += e.deltaY * (e.deltaMode ? 30 : 1); };
    q.scroll = () => { kept.set(keyOf(box), box.scrollTop); place(q); };
    box.classList.add('paged'); box.scrollTop = kept.get(keyOf(box)) ?? 0; box.addEventListener('scroll', q.scroll, { passive: true }); live.set(box, q); return q;
  }
  function drop(q) {
    const { box } = q; q.bar.remove(); q.shade.remove(); box.removeEventListener('scroll', q.scroll); box.classList.remove('paged'); live.delete(box);
    if (box.isConnected && box.clientHeight) { box.scrollTop = 0; kept.delete(keyOf(box)); }
  }
  function place(q) {
    const { box } = q, r = box.getBoundingClientRect(), x = r.left + box.clientLeft, t = r.top + box.clientTop, base = t - box.scrollTop;
    const heads = [...box.querySelectorAll('h2, h3, h4')].map((n) => [n.getBoundingClientRect(), n]).filter(([a]) => a.height).map(([a, n]) => [a.top - base, [...n.childNodes].find((c) => c.nodeType === 3 && c.data.trim())?.data.split(':')[0].trim() ?? '']);
    const c = cue(box.scrollTop, box.clientHeight, box.scrollHeight, heads), z = box.closest('#overlay, #techs, #room') ? '6' : box.closest('#larder') ? '4' : '1'; q.down = c.down;
    put(q.bar, { left: `${x}px`, width: `${box.clientWidth}px`, top: `${t + box.clientHeight - FOOT}px`, height: `${FOOT}px`, zIndex: z });
    put(q.shade, { left: `${x}px`, width: `${box.clientWidth}px`, top: `${t + q.pin}px`, zIndex: z, opacity: c.up ? '1' : '0' });
    q.bar.classList.toggle('down', c.down); q.bar.classList.toggle('first', c.down && !c.up);
    const say = !c.down ? 'Başa dön' : c.next ? `Aşağıda: ${c.next}` : 'Devamı aşağıda'; if (q.text.textContent !== say) q.text.textContent = say;
  }
  /** Kutuları ölçer; taşan kayar, sığan eski hâline döner. */
  function tick() {
    const seen = new Set();
    for (const box of document.querySelectorAll(find)) {
      if (!box.clientHeight || !box.clientWidth) continue; let q = live.get(box);
      if (box.scrollHeight - (q ? FOOT : 0) <= box.clientHeight + 2) { if (q) drop(q); continue; } q ??= make(box); seen.add(box);
      const sig = `${box.clientHeight}/${box.clientWidth}/${box.childElementCount}`;
      if (sig !== q.sig) {
        q.sig = sig; q.pin = Math.max(0, ...[...box.children, box.querySelector('th')].filter((n) => n && getComputedStyle(n).position === 'sticky').map((n) => n.offsetHeight));
        let n = box, c = ''; while (n && (!c || c === 'rgba(0, 0, 0, 0)')) { c = getComputedStyle(n).backgroundColor; n = n.parentElement; } q.bar.style.setProperty('--skin', c.replace(/^rgba\((\d+), (\d+), (\d+), [\d.]+\)$/, 'rgb($1, $2, $3)'));
      }
      place(q);
    }
    for (const [box, q] of [...live]) if (!seen.has(box)) drop(q);
  }
  return {
    tick,
    /** Kutuyu başa alır; key verilmezse hepsini. */
    reset(key) { for (const k of [...kept.keys()]) if (!key || k === key) kept.delete(k); for (const q of live.values()) if (!key || keyOf(q.box) === key) { q.box.scrollTop = 0; q.sig = ''; } },
    /** Page Up / Page Down: en üstteki kutu. */
    flip(n) { const l = [...live.values()], q = l.find((o) => o.bar.style.zIndex === '6') ?? l.find((o) => o.box.closest('#right')) ?? l[0]; if (!q) return false; step(q, n); return true; },
  };
}
