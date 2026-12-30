// node test/ocak-denge.mjs — gerçek adımlarla her yolun üç yıldızını dene.
// test/bot.js stratejisini değiştirmez. Yalnızca oyuncunun verebildiği emirleri ekler.
import { play, botTurn, placeNear } from './bot.js';
import { TRIALS, CALENDAR, progress, sendParcel } from '../public/src/trials.js';

for (const trial of process.argv.includes('--haftalik') ? CALENDAR : TRIALS) {
  const run = { trial, sent: 0 }, deliveries = [];
  const turn = w => {
    const m = w.size / 2, has = type => w.buildings.some(b => b.type === type);
    if ((trial.map === 'coast' || trial.map === 'atoll') && w.phase === 'day') {
      if (!has('dock')) placeNear(w,'dock',m,m,24);
      if (w.day > 1 && !has('garden')) placeNear(w,'garden',m,m,10,4);
    }
    if (trial.id === 'hearth_ward' && w.phase === 'day') {
      if (w.buildings.filter((b) => b.type === 'shrine').length < 2) placeNear(w, 'shrine', m, m, 12, 3);
    }
    const spare = trial.map === 'coast' || trial.map === 'atoll' || (trial.number && w.day > 1 && w.clock > 120) || (trial.id === 'roof' && w.clock > 145) ||
      (trial.id === 'ridge' && (w.res.stone > 80 || w.day === 3)) ||
      ((trial.id === 'canyon_sun' || trial.id === 'hearth_ward') && (w.day > 1 && w.clock > 110));
    if (spare && sendParcel(run,w)) deliveries.push(`${w.day}. gün ${Math.floor(w.clock)} sn`);
    botTurn(w);
  };
  const { w } = play(trial.seed, trial.nights, turn, trial.level, trial.map, trial.size);
  const result = progress(run,w);
  console.log(trial.seed, trial.name, result.stars, '★', result.goals.map(g => `${g.now}/${g.need}`).join(' · '), deliveries.join(', '));
  if (result.stars !== 3) process.exitCode = 1;
}
