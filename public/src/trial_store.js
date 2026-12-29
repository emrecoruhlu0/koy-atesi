// Her yolun tek bir yuvası var. Rekor ve kaldığın yer tek yazımda değişir.
import { finished, shipment } from './trials.js';

const key = t => 'koyatesi.ocak.1.' + t.id;
export function trialStore(storage) {
  function read(t) {
    try {
      const raw = storage().getItem(key(t));
      if (raw === null) return { best: 0 };
      const slot = JSON.parse(raw);
      if (!Number.isInteger(slot.best) || slot.best < 0 || slot.best > 3) throw new Error();
      if (slot.game !== undefined) {
        const g = shipment(t);
        if (!slot.game || typeof slot.game !== 'string' || !Number.isInteger(slot.sent) ||
          slot.sent < 0 || slot.sent > g.need || slot.sent % g.batch) throw new Error();
      }
      return slot;
    } catch { return { best: 0, error: true }; }
  }
  function write(t, slot) {
    try { storage().setItem(key(t), JSON.stringify(slot)); return true; } catch { return false; }
  }
  return {
    read,
    resume(t, load) {
      const slot = read(t);
      if (!slot.game) return null;
      try {
        const w = load(slot.game), run = { trial: t, sent: slot.sent };
        if (w.seed !== t.seed || w.map !== t.map || w.difficulty !== t.level || w.size !== t.size ||
          !Number.isInteger(w.day) || w.day < 1 || finished(run, w)) return null;
        return { w, run };
      } catch { return null; }
    },
    save(run, w) {
      const t = run.trial;
      return !finished(run, w) && write(t, { best: read(t).best, sent: run.sent, game: w.save() });
    },
    finish(t, stars) {
      const best = Math.max(read(t).best, stars);
      return { best, saved: write(t, { best }) };
    },
  };
}
