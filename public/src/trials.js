// Ocak Yolları. Yalnızca seçilen sınavı okur. Harita üretimi ve köy kaydının biçimi değişmez.
import { BUILDINGS } from './sim/data.js';

const homes = { label: 'Barınma kapasitesi', need: 11, go: 'house', read: w => w.housing };
const people = need => ({ label: 'Köyde yaşayanlar', need, go: 'folk', read: w => w.villagers.length });
const built = (type, need) => ({
  label: BUILDINGS[type].name, need, go: type,
  read: w => w.buildings.filter(b => b.type === type && b.built && b.hp > 0).length,
});
const parcel = (label, key, batch, go) => ({ label, key, batch, go, need: batch * 3, read: (w, run) => run.sent });

export const TRIALS = [
  {
    id: 'roof', name: 'İlk Çatılar', building: 'house', seed: 73, map: 'valley', level: 'easy', size: 192, nights: 1,
    story: 'Geçitten inen aileler şafakta burada olacak. Önce ev kur. Artan odunu yoldaki köye gönderebilirsin.',
    hint: 'Bir ev dört kişiye yer açar. Göçmenler için ambarda yemek bırak.',
    goals: [homes, people(9), parcel('Gönderilen odun', 'wood', 20, 'jobs')],
  },
  {
    id: 'nets', name: 'Ağların Payı', building: 'dock', seed: 848, map: 'coast', level: 'normal', size: 96, nights: 2,
    story: 'Kıyıdaki üç obanın ağları yırtıldı. Her birine bir sandık balık ulaştır. Kendi sofranı da düşün.',
    hint: 'Kıyıya iskele kur. Balığın bir kısmı sofrada tüketilir, kalanı sabah bozulabilir. Sandıkları erkenden yolla.',
    goals: [parcel('Gönderilen balık', 'fish', 30, 'dock'), built('garden', 1), people(11)],
  },
  {
    id: 'ridge', name: 'Taş Geçidi', building: 'archer', seed: 329, map: 'highland', level: 'hard', size: 192, nights: 3,
    story: 'Dağ yolunu korumak için dört okçu kulesi kur ve ayakta tut. Geçidin öte yakası da onarım için taş bekliyor.',
    hint: 'Kuleleri birbirini koruyacak aralıkta kur. Bilge Evi araştırmayı hızlandırır.',
    goals: [built('archer', 4), { label: 'Buluşlar', need: 3, go: 'tech', read: w => w.tech.done.length }, parcel('Gönderilen taş', 'stone', 30, 'jobs')],
  },
];

export const finished = (run, w) => !!w.over || w.day > run.trial.nights;
export const shipment = trial => trial.goals.find(g => g.batch);

// İskele hedefi seçildiğinde bir kez çalışır. Mevcut iskelenin, yoksa en yakın
// kurulabilir kıyının merkezini döndürür. Köyün açmadığı alanı göstermez.
export function dockSite(w) {
  const dock = w.buildings.find(b => b.type === 'dock');
  if (dock) return { x: dock.x + 1, y: dock.y + 1, built: true };
  const n = w.size, c = n / 2;
  let nearest = null, distance = Infinity;
  for (let y = 0; y < n - 1; y++) for (let x = 0; x < n - 1; x++) {
    const i = y * n + x, d = (x + 1 - c) ** 2 + (y + 1 - c) ** 2;
    if (d >= distance || !w.open[i] || w.fog[i] || w.fog[i + 1] || w.fog[i + n] || w.fog[i + n + 1]) continue;
    const q = w.canPlace('dock', x, y);
    if (q.ok || q.poor) { nearest = { x: x + 1, y: y + 1 }; distance = d; }
  }
  return nearest;
}

export function canSend(run, w) {
  const g = shipment(run.trial);
  return !finished(run, w) && run.sent < g.need && w.res[g.key] >= g.batch;
}
export function sendParcel(run, w) {
  if (!canSend(run, w)) return false;
  const g = shipment(run.trial);
  w.res[g.key] -= g.batch;
  run.sent += g.batch;
  return true;
}

// Yalnızca son şafaktaki durum sayılır. Yıkılan bina ya da henüz bitmemiş bir temel puan vermez.
export function progress(run, w) {
  const goals = run.trial.goals.map(g => {
    const now = Math.floor(g.read(w, run));
    return { ...g, now, met: now >= g.need };
  });
  const done = finished(run, w), won = done && (!w.over || w.over.won) && goals[0].met;
  return { goals, done, won, stars: won ? goals.filter(g => g.met).length : 0 };
}
