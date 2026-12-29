// node test/yol-ayrimi.mjs — iki kolu da ilk köyden itibaren oynar.
// Yalnızca halka açık emirleri verir. Kaynağı, saati veya hasarı değiştirmez.
import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';
import { botTurn, placeNear } from './bot.js';
import { World } from '../public/src/sim/world.js';
import { canSend, finished, progress } from '../public/src/trials.js';
import { STAGES, cargo, choices, crossingStore, scoreOf } from '../public/src/crossroads.js';

function turn(store,run,w) {
  const inventory = cargo(run,w), i = run.book.past.length;
  if (inventory?.ok && (inventory.key !== 'fish' || (w.clock >= 215 && run.taken < w.day*inventory.batch))) {
    assert.ok(store.unload(run,w));
  }
  const m = w.size/2, has = type => w.buildings.some(b => b.type === type);
  if (i === 1) {
    if (run.trial.map === 'coast' && !has('dock')) placeNear(w,'dock',m,m,25);
    if (w.day>1 && !has('garden')) placeNear(w,'garden',m,m,10,4);
  }
  const send = i === 0 ? w.day>1 || w.clock>145 : i === 2 ? w.day>=2 :
    run.trial.map === 'coast' || (w.day===2 && w.clock>100) || w.res.stone>100;
  if (send && canSend(run,w)) assert.ok(store.dispatch(run,w));
  botTurn(w);
}

export function replay(branch, observe = null) {
  const memory = new Map();
  const store = crossingStore(() => ({getItem:k => memory.get(k) ?? null, setItem:(k,v) => memory.set(k,v)}));
  for (let i=0; i<3; i++) {
    const book = store.read(), trial = choices(book)[i === 1 ? branch : 0];
    const {run,w} = store.open(book,trial,World);
    let steps = 0;
    while (!finished(run,w)) {
      if (observe) observe(run,w);
      w.step();
      if (++steps%20 === 0 && !finished(run,w)) turn(store,run,w);
    }
    const result = progress(run,w);
    console.log(trial.name, result.stars, '★', result.goals.map(g=>`${g.now}/${g.need}`).join(' · '), 'gelen', run.taken);
    assert.ok(store.finish(run,w));
    assert.equal(result.stars,3);
    assert.equal(store.read().past.length,i+1);
  }
  const done = store.read();
  assert.equal(scoreOf(done.past),9);
  assert.equal(done.best[STAGES[1][branch].id],9);
  return done;
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  replay(0); replay(1);
}
