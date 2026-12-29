import test from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../public/src/sim/world.js';
import { BUILDINGS, FOREST, STONE } from '../public/src/sim/data.js';
import { CALENDAR, TRIALS } from '../public/src/trials.js';
import { survey } from '../public/src/trial_survey.js';

test('31 yolun krokisinde açık görüşte, yürünebilir üç hedef var ve ölçüm kaydı değiştirmiyor', () => {
  for (const t of [...TRIALS,...CALENDAR]) {
    const w = new World(t.seed,t.level,t.map,null,t.size), n = w.size;
    const before = w.save(), spots = survey(w,t.building);
    assert.equal(w.save(),before,t.id);
    assert.equal(spots.length,3,t.id);
    assert.ok(spots[0].id === t.building || (t.building === 'dock' && spots[0].id === 'shore'));
    assert.deepEqual(spots.slice(1).map(p => p.id),['wood','stone']);
    for (const p of spots) {
      const v = w.villagers[0];
      assert.equal(p.path[0],Math.floor(v.y)*n+Math.floor(v.x));
      for (const [j,i] of p.path.entries()) {
        assert.ok(!w.fog[i] && !w.corrupt[i] && Number.isFinite(w.walkCost(i)),t.id);
        if (!j) continue;
        const prev = p.path[j-1];
        assert.ok(Math.abs(i%n-prev%n)<=1 && Math.abs(Math.floor(i/n)-Math.floor(prev/n))<=1,t.id);
      }
      const d = BUILDINGS[p.id];
      if (d) {
        const x = p.x-d.w/2, y = p.y-d.h/2, ok = w.canPlace(p.id,x,y);
        assert.ok(ok.ok || ok.poor);
        for (let i=x; i<x+d.w; i++) for (let j=y; j<y+d.h; j++) assert.ok(!w.fog[j*n+i]);
      } else {
        const i = Math.floor(p.y)*n+Math.floor(p.x);
        assert.ok(!w.fog[i] && !w.corrupt[i]);
        if (p.id === 'shore') assert.ok(Number.isFinite(w.walkCost(i)));
        else {
          assert.equal(w.terrain[i],p.id==='wood' ? FOREST : STONE);
          assert.ok(w.amount[i]>0);
        }
      }
    }
  }
});

test('görünür kıyı yoksa iskele sözü vermez, sisin içindeki kaynakları göstermez', () => {
  const t = TRIALS[1], w = new World(t.seed,t.level,t.map,null,t.size);
  w.fog.fill(1);
  assert.deepEqual(survey(w,'dock'),[]);
});
