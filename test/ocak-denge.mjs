// node test/ocak-denge.mjs — gerçek adımlarla her yolun üç yıldızını dene.
// test/bot.js stratejisini değiştirmez. Yalnızca oyuncunun verebildiği emirleri ekler.
import { play, botTurn, placeNear } from './bot.js';
import { TRIALS, progress, sendParcel } from '../public/src/trials.js';

for (const trial of TRIALS) {
  const run = { trial, sent: 0 }, deliveries = [];
  const turn = w => {
    const m = w.size / 2, has = type => w.buildings.some(b => b.type === type);
    if (trial.id === 'nets' && w.phase === 'day') {
      if (!has('dock')) placeNear(w,'dock',m,m,24);
      if (w.day > 1 && !has('garden')) placeNear(w,'garden',m,m,10,4);
    }
    const spare = trial.id === 'nets' || (trial.id === 'roof' && w.clock > 145) ||
      (trial.id === 'ridge' && (w.res.stone > 80 || w.day === 3));
    if (spare && sendParcel(run,w)) deliveries.push(`${w.day}. gün ${Math.floor(w.clock)} sn`);
    botTurn(w);
  };
  const { w } = play(trial.seed, trial.nights, turn, trial.level, trial.map, trial.size);
  const result = progress(run,w);
  console.log(trial.name, result.stars, '★', result.goals.map(g => `${g.now}/${g.need}`).join(' · '), deliveries.join(', '));
  if (result.stars !== 3) process.exitCode = 1;
}
