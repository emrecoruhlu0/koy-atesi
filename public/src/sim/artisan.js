// Cam Atölyesi ve Kristal Lens Sistemi: cam/lens üretimi ve Güneş Aynası, Gözlemevi, Deniz Feneri, Sera, Işık Kulesi yükseltmesi. Yöntemler World sınıfına eklenir (world.js sonu).
const no = (reason) => ({ ok: false, reason });

export const ARTISAN = {
  lensStone: 10,
  lensCoal: 6,
  lensQuartz: 3,
  lensQuartzCoal: 4,
  dawnStone: 6,
  dawnCoal: 4,
  lensSellGold: 18,
  mirrorBonus: 5,       // Güneş Aynasına +5 menzil ve tutulma/tipi bağışıklığı
  obsLoreBonus: 0.12,   // Gözlemevine +%12 bilim
  greenFarmBonus: 1.25, // Seraya +%25 hız
  lightRangeBonus: 2,   // Işık Kulesine +2 menzil
  beaconGold: 5,        // Lensli Deniz Feneri sabah +5 altın ticaret
};

export const LENS_TARGETS = ['sunmirror', 'observatory', 'lighthouse', 'greenhouse', 'light'];

export const freshArtisan = () => ({ lenses: 0, crafted: 0 });

export const Artisan = {
  hasGlassworks() {
    return this.buildings.some((b) => b.type === 'glassworks' && b.built && !b.off && !this.buildingCorrupted(b));
  },

  canCraftLens() {
    if (this.over) return no('Oyun bitti');
    if (!this.hasGlassworks()) return no('Kristal lens için Cam Atölyesi gerekli');
    const q = (this.res.quartz ?? 0) >= ARTISAN.lensQuartz && (this.res.coal ?? 0) >= ARTISAN.lensQuartzCoal;
    const s = (this.res.stone ?? 0) >= ARTISAN.lensStone && (this.res.coal ?? 0) >= ARTISAN.lensCoal;
    if (!q && !s) return no(`${ARTISAN.lensStone} taş + ${ARTISAN.lensCoal} kömür (ya da ${ARTISAN.lensQuartz} kuvars + ${ARTISAN.lensQuartzCoal} kömür) gerekli`);
    return { ok: true, mode: q ? 'quartz' : 'stone' };
  },

  craftLens() {
    const c = this.canCraftLens();
    if (!c.ok) return c;
    const a = (this.artisan ??= freshArtisan());
    if (c.mode === 'quartz') {
      this.res.quartz -= ARTISAN.lensQuartz;
      this.res.coal -= ARTISAN.lensQuartzCoal;
      a.lenses += 2;
      a.crafted += 2;
      this.say('Kuvars kristalinden 2 ince lens üflendi!', 'good', ...this.placeOf('glassworks'));
    } else {
      this.res.stone -= ARTISAN.lensStone;
      this.res.coal -= ARTISAN.lensCoal;
      a.lenses += 1;
      a.crafted += 1;
      this.say('Cam Atölyesinde 1 Kristal Lens döküldü!', 'good', ...this.placeOf('glassworks'));
    }
    this.emit({ type: 'mason', x: this.placeOf('glassworks')[0], y: this.placeOf('glassworks')[1] });
    return { ok: true, lenses: a.lenses };
  },

  sellLens() {
    if (this.over) return no('Oyun bitti');
    const a = (this.artisan ??= freshArtisan());
    if (a.lenses < 1) return no('Satılacak Kristal Lens yok');
    a.lenses--;
    this.res.gold += ARTISAN.lensSellGold;
    this.say(`1 Kristal Lens satıldı (+${ARTISAN.lensSellGold} altın).`, 'good', ...this.placeOf('glassworks'));
    return { ok: true };
  },

  canFitLens(b) {
    if (this.over) return no('Oyun bitti');
    if (!b || !b.built || !LENS_TARGETS.includes(b.type)) return no('Bu binaya Kristal Lens takılamaz');
    if (b.lens) return no('Bu binada zaten Kristal Lens takılı');
    if ((this.artisan?.lenses ?? 0) < 1) return no('Elde Kristal Lens yok (Cam Atölyesinde üret)');
    return { ok: true };
  },

  fitLens(b) {
    const c = this.canFitLens(b);
    if (!c.ok) return c;
    this.artisan.lenses--;
    b.lens = true;
    if (b.type === 'sunmirror' || b.type === 'light') this.refreshLight();
    this.emit({ type: 'upgrade', x: b.x + b.w / 2, y: b.y + b.h / 2 });
    this.say('Kristal Lens takıldı! Optik verim kalıcı olarak yükseldi.', 'good', b.x + b.w / 2, b.y + b.h / 2);
    return { ok: true };
  },

  lensLoreFx() {
    const n = this.buildings.filter((b) => b.type === 'observatory' && b.built && b.lens && !this.buildingCorrupted(b)).length;
    return 1 + Math.min(2, n) * ARTISAN.obsLoreBonus;
  },

  lensFarmFx(b) {
    return b?.type === 'greenhouse' && b.lens ? ARTISAN.greenFarmBonus : 1;
  },

  lensLightBonus(b) {
    return b?.type === 'light' && b.lens ? ARTISAN.lightRangeBonus : 0;
  },

  artisanDawn() {
    const a = (this.artisan ??= freshArtisan());
    const shops = this.buildings.filter((b) => b.type === 'glassworks' && b.built && !b.off && !this.buildingCorrupted(b)).slice(0, 2);
    for (const s of shops) {
      if ((this.res.stone ?? 0) >= ARTISAN.dawnStone && (this.res.coal ?? 0) >= ARTISAN.dawnCoal && a.lenses < 20) {
        this.res.stone -= ARTISAN.dawnStone;
        this.res.coal -= ARTISAN.dawnCoal;
        a.lenses++;
        a.crafted++;
      }
    }
    const litHouses = this.buildings.filter((b) => b.type === 'lighthouse' && b.built && b.lens).length;
    if (litHouses) this.res.gold += litHouses * ARTISAN.beaconGold;
  },

  artisanLines(b) {
    if (!b?.built) return [];
    const out = [];
    if (b.type === 'glassworks') {
      out.push(`Stoktaki Kristal Lens: ${this.artisan?.lenses ?? 0} (sabahları otomatik taş+kömürle 1 lens döker).`);
    }
    if (b.lens) {
      const desc = {
        sunmirror: '+5 huzme menzili ve tutulma/tipi bağışıklığı',
        observatory: '+%12 araştırma hızı',
        lighthouse: 'sabah +5 altın deniz ticareti ve güçlü fener',
        greenhouse: '+%25 sera hasat hızı',
        light: '+2 kare ışık ve arındırma menzili',
      }[b.type];
      if (desc) out.push(`Kristal Lens takılı: ${desc}.`);
    }
    return out;
  },
};
