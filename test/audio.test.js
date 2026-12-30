import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Sound, FX } from '../public/src/audio.js';

function mockAudioCtx() {
  const calls = [];
  const param = (name) => ({
    value: 0,
    setValueAtTime(v, t) { assert.ok(Number.isFinite(v) && Number.isFinite(t), `${name} NaN`); calls.push([name, 'set', v, t]); },
    linearRampToValueAtTime(v, t) { assert.ok(Number.isFinite(v) && Number.isFinite(t), `${name} NaN`); },
    exponentialRampToValueAtTime(v, t) { assert.ok(Number.isFinite(v) && v > 0 && Number.isFinite(t), `${name} exp<=0: ${v}`); },
    setTargetAtTime(v, t, k) { assert.ok(Number.isFinite(v) && Number.isFinite(t) && Number.isFinite(k)); },
  });
  const node = () => ({ connect(dst) { return dst; }, start() {}, stop() {} });
  return {
    sampleRate: 44100,
    currentTime: 1,
    state: 'running',
    destination: {},
    calls,
    createDynamicsCompressor: () => ({ ...node(), threshold: { value: 0 }, knee: { value: 0 }, ratio: { value: 1 }, attack: { value: 0 }, release: { value: 0 } }),
    createGain: () => ({ ...node(), gain: param('gain') }),
    createStereoPanner: () => ({ ...node(), pan: param('pan') }),
    createBuffer: (ch, len) => ({ getChannelData: () => new Float32Array(Math.min(len, 128)) }),
    createConvolver: () => ({ ...node(), buffer: null }),
    createOscillator: () => ({ ...node(), type: 'sine', frequency: param('freq') }),
    createBiquadFilter: () => ({ ...node(), type: 'lowpass', Q: param('Q'), frequency: param('filterFreq') }),
    createBufferSource: () => ({ ...node(), buffer: null, loop: false }),
  };
}

test('Tüm prosedürel FX efektleri ve 6 biyom müzik sahnesi hatasız ve NaN olmadan sentezlenir', () => {
  const ctx = mockAudioCtx();
  const s = new Sound();
  s.init(ctx);

  // Tüm FX tanımları hatasız çalmalı
  const names = Object.keys(FX);
  assert.ok(names.length >= 60, '60+ prosedürel ses efekti olmalı');
  for (const name of names) {
    ctx.currentTime += 5; // GAP eşiğini aş
    assert.equal(s.play(name), true, `FX.${name} çalmadı`);
  }

  // Tüm biyomlar, mevsimler, gece/gündüz, şenlik ve tutulma/boss sahneleri
  for (const map of ['valley', 'coast', 'islands', 'highland', 'canyon', 'atoll']) {
    for (const season of ['spring', 'summer', 'autumn', 'winter']) {
      for (const phase of ['day', 'night']) {
        s.mood(phase, phase === 'night' ? 5 : 0, { map, season, sky: map === 'canyon' ? 'eclipse' : null, fest: season === 'summer' && phase === 'day', boss: map === 'atoll' && phase === 'night' });
        for (let step = 0; step < 16; step++) s.beat(ctx.currentTime + step * 0.35, step);
      }
    }
  }
  assert.ok(ctx.calls.length > 500, 'müzik ve efekt düğümleri üretilmeli');
});
