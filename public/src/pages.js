// Kaydırma çubuğu yerine sayfalar: sığmayan kutu ‹ 1/3 › ile çevrilir, tekerlek de sayfa çevirir. Hiçbir satır ortadan kesilmez.
// Kutunun içine dokunmaz: kaydırma yerini kendisi ayarlar, kesik kalan kısmı üstüne koyduğu şerit örter.
export const FOOT = 32; // sayfa düğmelerinin şeridi, piksel

/** Sayfa başları. total: içeriğin boyu, room: bir sayfanın boyu, bits: kesilmeyecek parçalar [üst, alt], pin: sonraki sayfalarda üstte asılı kalan başlığın boyu. */
export function breaks(total, room, bits, pin = 0) {
  const out = [0]; out.ends = [total]; if (!(room > 20)) return out;
  while (out.length < 60) {
    const s = out.at(-1), h = out.length > 1 ? room - pin : room; if (total - s <= h + 1) break; let e = s + h;
    for (let moved = true; moved;) { moved = false; for (const [a, b] of bits) if (a > s + 1 && a < e - 0.5 && b > e + 0.5) { e = a; moved = true; } }
    // Yan yana sütunlarda temiz bir kesim yeri yoksa sayfa sonuna kadar gösterilir, yarım kalan parça sonraki sayfada baştan başlar.
    let show = e; if (e < s + h * 0.6) { show = s + h; e = Math.min(show, ...bits.filter(([a, b]) => a > s + 1 && a < show - 0.5 && b > show + 0.5).map(([a]) => a)); if (e < s + h * 0.2) e = show; } // sayfadan uzun parça mecburen bölünür
    out.ends[out.length - 1] = show; out.push(e); out.ends.push(total);
  }
  return out;
}

const SOLID = (c) => c.replace(/^rgba\((\d+), (\d+), (\d+), [\d.]+\)$/, 'rgb($1, $2, $3)');
/** find: sayfalanacak kutuların seçicisi. */
export function pager(find) {
  const live = new Map(), kept = new Map(); let busy = false; // live: kutu -> durum, kept: kimliği aynı kutu yeniden çizilince kaldığı sayfa
  const keyOf = (box) => box.id || box.className.split(' ').slice(0, 2).join('.');
  function bits(box, base, room, pins) {
    const out = [], walk = (n) => {
      for (const c of n.children) {
        if (pins.includes(c) || c.tagName === 'svg' || c.tagName === 'OPTION') continue; const r = c.getBoundingClientRect(); if (!r.height || !r.width) continue; const a = r.top - base, b = r.bottom - base;
        if (r.height > room * 0.4 && c.children.length && !c.matches('button, canvas, p')) walk(c); else out.push([a, /^H[1-4]$/.test(c.tagName) ? b + 44 : b]); // başlık altındakinden ayrılmaz
      }
    }; walk(box); return out;
  }
  function make(box) {
    const bar = document.createElement('div'), q = { box, bar, page: kept.get(keyOf(box)) ?? 0, at: 0, starts: [0], sig: '', pad: FOOT }; bar.className = 'pagebar'; box.style.setProperty('--pad', `${FOOT}px`);
    const b = (t, n, name) => { const x = document.createElement('button'); x.textContent = t; x.title = name; x.setAttribute('aria-label', name); x.onclick = (e) => { e.stopPropagation(); turn(q, n); x.blur(); }; return x; };
    q.prev = b('‹', -1, 'Önceki sayfa'); q.next = b('›', 1, 'Sonraki sayfa'); q.n = document.createElement('span'); bar.append(q.prev, q.n, q.next); document.body.append(bar);
    q.wheel = (e) => { e.preventDefault(); e.stopPropagation(); const now = performance.now(); if (now - (q.spun ?? 0) < 220 || Math.abs(e.deltaY) < 4) return; q.spun = now; turn(q, Math.sign(e.deltaY)); };
    q.scroll = () => { if (busy || Math.abs(box.scrollTop - q.at) < 2) return; const y = box.scrollTop + box.clientHeight * 0.5; let k = 0; while (k < q.starts.length - 1 && q.starts[k + 1] <= y) k++; if (box.scrollTop < 2) k = 0; q.page = k; kept.set(keyOf(box), k); place(q); }; // odak ya da scrollIntoView kaydırdıysa o sayfaya geçilir
    box.addEventListener('wheel', q.wheel, { passive: false }); bar.addEventListener('wheel', q.wheel, { passive: false }); box.addEventListener('scroll', q.scroll); box.classList.add('paged'); live.set(box, q); return q;
  }
  function drop(q) { q.bar.remove(); q.box.style.removeProperty('--pad'); q.box.removeEventListener('wheel', q.wheel); q.box.removeEventListener('scroll', q.scroll); q.box.classList.remove('paged'); if (q.box.isConnected) q.box.scrollTop = 0; live.delete(q.box); }
  function turn(q, n) { const k = Math.max(0, Math.min(q.starts.length - 1, q.page + n)); if (k === q.page) return; q.page = k; kept.set(keyOf(q.box), k); place(q); }
  function place(q) {
    const { box } = q, many = q.starts.length, k = (q.page = Math.min(q.page, many - 1)), pin = k ? q.pin : 0, want = q.starts[k] - pin, most = box.scrollHeight - box.clientHeight, y = Math.max(0, Math.min(want, most)); busy = true; box.scrollTop = y; busy = false; q.at = box.scrollTop;
    const r = box.getBoundingClientRect(), x = r.left + box.clientLeft, t = r.top + box.clientTop, end = (q.starts.ends[k] ?? q.total) - q.at, foot = Math.max(FOOT, box.clientHeight - end);
    const css = (n, o) => { for (const p in o) if (n.style[p] !== o[p]) n.style[p] = o[p]; }, z = box.closest('#overlay, #techs, #room') ? '6' : box.closest('#larder') ? '4' : '1';
    css(q.bar, { left: `${x}px`, width: `${box.clientWidth}px`, top: `${t + box.clientHeight - foot}px`, height: `${foot}px`, background: q.skin, zIndex: z });
    const text = `${k + 1} / ${many}`; if (q.n.textContent !== text) q.n.textContent = text; q.prev.disabled = !k; q.next.disabled = k === many - 1;
  }
  /** Kutuları ölçer; taşan sayfalanır, sığan eski hâline döner. */
  function tick() {
    const seen = new Set();
    for (const box of document.querySelectorAll(find)) {
      if (!box.clientHeight || !box.clientWidth) continue; let q = live.get(box); const total = box.scrollHeight - (q?.pad ?? 0);
      if (total <= box.clientHeight + 2) { if (q) drop(q); continue; } q ??= make(box); seen.add(box);
      const r = box.getBoundingClientRect(), sig = `${box.scrollHeight}/${box.clientHeight}/${box.clientWidth}/${box.childElementCount}`;
      if (sig !== q.sig) { const pins = [...box.children, box.querySelector('th')].filter((n) => n && getComputedStyle(n).position === 'sticky'), room = box.clientHeight - FOOT; q.pin = Math.max(0, ...pins.map((n) => n.offsetHeight)); q.total = box.scrollHeight - q.pad; q.starts = breaks(q.total, room, bits(box, r.top + box.clientTop - box.scrollTop, room, pins), q.pin);
        q.pad = FOOT + Math.max(0, Math.round(q.starts.at(-1) - (q.starts.length > 1 ? q.pin : 0) + room - q.total)); box.style.setProperty('--pad', `${q.pad}px`); q.sig = `${box.scrollHeight}/${box.clientHeight}/${box.clientWidth}/${box.childElementCount}`; // son sayfa da baştan başlasın diye altı doldurulur
        let n = box, c = ''; while (n && (!c || c === 'rgba(0, 0, 0, 0)')) { c = getComputedStyle(n).backgroundColor; n = n.parentElement; } q.skin = SOLID(c); }
      place(q);
    }
    for (const [box, q] of [...live]) if (!seen.has(box)) drop(q);
  }
  return {
    tick,
    /** Kutuyu ilk sayfaya alır; key verilmezse hepsini. */
    reset(key) { for (const k of [...kept.keys()]) if (!key || k === key) kept.delete(k); for (const q of live.values()) if (!key || keyOf(q.box) === key) { q.page = 0; q.sig = ''; } },
    /** Page Up / Page Down: en üstteki kutunun sayfası. */
    flip(n) { const l = [...live.values()], q = l.find((o) => o.bar.style.zIndex === '6') ?? l.find((o) => o.box.closest('#right')) ?? l[0]; if (!q) return false; turn(q, n); return true; },
  };
}
