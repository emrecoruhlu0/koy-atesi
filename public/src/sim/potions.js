// Simya Mahzeni (alchemist) ve 3 şişelenebilir taktik iksir: Cesaret, Taş Derisi ve Bereket Damlası. Yöntemler World sınıfına eklenir (world.js sonu).
import { SOIL } from './soil.js';

const no = (reason) => ({ ok: false, reason });

export const POTIONS = {
  valor: {
    name: 'Cesaret İksiri',
    cost: { herb: 5, honey: 4, mana: 10 },
    dur: 22,
    mult: 1.25,
    text: '22 sn boyunca tüm bekçilere +%25 savaş gücü verir.',
  },
  stonehide: {
    name: 'Taş Derisi İksiri',
    cost: { herb: 5, stone: 10, mana: 10 },
    dur: 25,
    mult: 0.7,
    text: '25 sn boyunca binaların aldığı tüm hasarı %30 azaltır.',
  },
  elixirbloom: {
    name: 'Bereket Damlası',
    cost: { herb: 6, honey: 3, mana: 12 },
    fert: 15,
    mult: 1.15,
    text: 'Tüm tarlalara anında +15 toprak verimi katar ve gün boyu ekin hasadını +%15 hızlandırır.',
  },
};

export const POTION_CFG = {
  maxStock: 4,
  autoHerbMin: 12,
  autoHerbUse: 4,
  autoCap: 2,
};

export const freshPotions = () => ({ stock: { valor: 0, stonehide: 0, elixirbloom: 0 }, valorUntil: 0, stoneUntil: 0, bloomDay: 0 });

export const Potions = {
  hasAlchemist() {
    return this.buildings.some((b) => b.type === 'alchemist' && b.built && !b.off && !this.buildingCorrupted(b));
  },

  potionStock(id) {
    return this.potions?.stock?.[id] ?? 0;
  },

  canBrewPotion(id) {
    if (this.over) return no('Oyun bitti');
    const p = POTIONS[id];
    if (!p) return no('Bilinmeyen iksir');
    if (!this.hasAlchemist()) return no('İksir için Simya Mahzeni gerekli');
    if (this.potionStock(id) >= POTION_CFG.maxStock) return no(`En çok ${POTION_CFG.maxStock} şişe depolanabilir`);
    for (const [k, n] of Object.entries(p.cost)) {
      if ((this.res[k] ?? 0) < n) return no('İksir için malzeme yetersiz');
    }
    return { ok: true };
  },

  brewPotion(id) {
    const c = this.canBrewPotion(id);
    if (!c.ok) return c;
    const p = POTIONS[id];
    for (const [k, n] of Object.entries(p.cost)) this.res[k] -= n;
    const st = (this.potions ??= freshPotions());
    st.stock ??= { valor: 0, stonehide: 0, elixirbloom: 0 };
    st.stock[id] = (st.stock[id] ?? 0) + 1;
    this.emit({ type: 'mana', x: this.placeOf('alchemist')[0], y: this.placeOf('alchemist')[1] });
    this.say(`${p.name} şişelendi (${st.stock[id]}/${POTION_CFG.maxStock}).`, 'good', ...this.placeOf('alchemist'));
    return { ok: true, count: st.stock[id] };
  },

  canDrinkPotion(id) {
    if (this.over) return no('Oyun bitti');
    const p = POTIONS[id];
    if (!p) return no('Bilinmeyen iksir');
    if (this.potionStock(id) < 1) return no(`Hazır ${p.name} şişesi yok`);
    return { ok: true };
  },

  drinkPotion(id) {
    const c = this.canDrinkPotion(id);
    if (!c.ok) return c;
    const p = POTIONS[id];
    const st = (this.potions ??= freshPotions());
    st.stock[id]--;
    const at = this.placeOf('alchemist');
    if (id === 'valor') {
      st.valorUntil = this.now + p.dur;
      this.emit({ type: 'spellcast', x: at[0], y: at[1] });
      this.say('Cesaret İksiri dağıtıldı! Bekçiler 22 sn boyunca +%25 sert vurur.', 'good', ...at);
    } else if (id === 'stonehide') {
      st.stoneUntil = this.now + p.dur;
      this.emit({ type: 'upgrade', x: at[0], y: at[1] });
      this.say('Taş Derisi İksiri sürüldü! Binalar 25 sn boyunca %30 az hasar alır.', 'good', ...at);
    } else if (id === 'elixirbloom') {
      st.bloomDay = this.day;
      let farms = 0;
      for (const b of this.buildings) {
        if (b.built && b.type === 'farm') {
          b.fert = Math.min(SOIL.max, (b.fert ?? SOIL.base) + p.fert);
          farms++;
        }
      }
      this.emit({ type: 'mend', x: at[0], y: at[1] });
      this.say(farms ? `Bereket Damlası ${farms} tarlaya serpildi! +${p.fert} toprak verimi ve gün boyu +%15 hasat.` : 'Bereket Damlası serpildi! Gün boyu ekin hasadı +%15 hızlı.', 'good', ...at);
    }
    return { ok: true, id };
  },

  potionGuardFx() {
    return (this.potions?.valorUntil ?? 0) > this.now ? POTIONS.valor.mult : 1;
  },

  potionWallFx() {
    return (this.potions?.stoneUntil ?? 0) > this.now ? POTIONS.stonehide.mult : 1;
  },

  potionFarmFx(kind) {
    if (kind !== 'food' && kind !== 'gardener') return 1;
    return this.potions?.bloomDay === this.day ? POTIONS.elixirbloom.mult : 1;
  },

  potionDawn() {
    if (!this.hasAlchemist()) return;
    const st = (this.potions ??= freshPotions());
    st.stock ??= { valor: 0, stonehide: 0, elixirbloom: 0 };
    if ((this.res.herb ?? 0) < POTION_CFG.autoHerbMin) return;
    const pick = Object.keys(POTIONS).sort((a, b) => (st.stock[a] ?? 0) - (st.stock[b] ?? 0))[0];
    if ((st.stock[pick] ?? 0) >= POTION_CFG.autoCap) return;
    this.res.herb -= POTION_CFG.autoHerbUse;
    st.stock[pick] = (st.stock[pick] ?? 0) + 1;
  },

  potionLines(b) {
    if (!b?.built || b.type !== 'alchemist') return [];
    const st = this.potions ?? freshPotions();
    const lines = [
      `Mahzen stoğu: Cesaret ${st.stock?.valor ?? 0}, Taş Derisi ${st.stock?.stonehide ?? 0}, Bereket ${st.stock?.elixirbloom ?? 0} (en çok ${POTION_CFG.maxStock}).`,
    ];
    if ((st.valorUntil ?? 0) > this.now) lines.push(`Cesaret İksiri etkin (${Math.ceil(st.valorUntil - this.now)} sn).`);
    if ((st.stoneUntil ?? 0) > this.now) lines.push(`Taş Derisi İksiri etkin (${Math.ceil(st.stoneUntil - this.now)} sn).`);
    if (st.bloomDay === this.day) lines.push('Bereket Damlası bugün etkin (ekin hasadı +%15).');
    return lines;
  },
};
