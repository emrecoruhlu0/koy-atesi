// Menü, sol hedef kutusu ve sonuç kartı. Oyun kuralları trials.js içinde.
import { DIFFICULTY, MAPS } from './sim/data.js';
import { TRIALS, CALENDAR, canSend, dockSite, findTrial, finished, progress, sendParcel, sharedTrial, shipment, weekly } from './trials.js';
import { trialStore } from './trial_store.js';
import { spotName, trialChart } from './trial_chart.js';
import { chapter, crossingStore } from './crossroads.js';
import { crossroadsUi } from './crossroads_ui.js';

const stars = n => '★'.repeat(n) + '☆'.repeat(3 - n);
const nights = t => `${t.nights} gece`;
const dawn = t => `${t.nights + 1}. günün sabahı`;
const failed = 'Kaydedilemedi. Tarayıcıda yeterli yer veya yazma izni olmayabilir.';

export function trialsUi({ el, icon, card, menu, newGame, world, World, start, stop, save, message, sound,
  drawMap, preview, closeMaps, goalGo, point, setLeft, resName, refresh }) {
  const slots = trialStore(() => localStorage);
  const store = crossingStore(() => localStorage);
  const roads = crossroadsUi({ el, icon, card, resName, store, launch, list: () => list(), menu,
    closeMaps, checklist, sound, message, refresh });
  const panel = el('div', 'trial-hud');
  panel.hidden = true;
  document.getElementById('goalRows').before(panel);
  let run = null, selected = TRIALS[0];
  const pins = new Map();

  function list(t = selected) {
    selected = t;
    const body = el('div', 'trial-list'), row = el('div', 'trial-routes');
    const current = weekly();
    for (const route of [...TRIALS, current]) {
      const slot = slots.read(route), b = el('button'), image = el('canvas');
      icon(route.building, image);
      image.setAttribute('aria-hidden', 'true');
      b.append(image, el('strong', '', route === current ? 'Haftanın yolu' : route.name),
        el('small', '', `${DIFFICULTY[route.level].name} · ${nights(route)}`));
      const rating = el('span', 'trial-stars', stars(slot.best));
      rating.setAttribute('aria-label', `En iyi sonuç, ${slot.best} yıldız`);
      b.append(rating);
      if (slot.game) b.append(el('small', 'trial-saved', 'Kayıt var'));
      b.setAttribute('aria-pressed', route === t);
      b.onclick = () => {
        if (route === selected) return;
        list(route);
        document.querySelector('.trial-routes [aria-pressed="true"]').focus();
      };
      row.append(b);
    }
    const slot = slots.read(t), details = el('div', 'trial-about'), map = el('button', 'trial-map'), info = el('div');
    const mark = pins.get(t.id);
    const sketch = el('button','trial-sketch',mark ? `Kroki · ${spotName(mark)}` : 'Kroki');
    sketch.title = 'Başlangıç krokisini aç';
    sketch.setAttribute('aria-label',sketch.textContent);
    map.setAttribute('aria-label',sketch.title);
    map.title = sketch.title;
    map.disabled = sketch.disabled = true;
    map.append(el('span', 'dim', MAPS[t.map].name));
    drawMap(t.seed, t.map, t.size, data => {
      if (!map.isConnected) return;
      if (data) map.replaceChildren(preview(data));
      if (!data?.spots?.length) { sketch.hidden = true; return; }
      map.disabled = sketch.disabled = false;
      map.onclick = sketch.onclick = () => trialChart(t,data,mark?.id,p => {
        if (p === null) pins.delete(t.id);
        else if (p) pins.set(t.id,p);
        list(t);
        document.querySelector('.trial-routes [aria-pressed="true"]')?.focus();
      },{ el,card });
    },t.id);
    info.append(el('strong', '', `${MAPS[t.map].name} · ${dawn(t)}`), el('p', '', t.story));
    details.append(map, info);
    const options = el('div', 'trial-options'), chooser = el('select');
    chooser.setAttribute('aria-label', 'Yol arşivi');
    chooser.append(el('option', '', 'Yol arşivi'));
    chooser.firstChild.value = '';
    chooser.firstChild.disabled = true;
    for (const route of CALENDAR) {
      const slot = slots.read(route);
      const status = slot.game ? 'Kayıt var' : slot.best ? stars(slot.best) : '';
      const option = el('option', '', `${route.number} · ${route.name} ${status}`);
      option.value = route.id;
      option.selected = route === t;
      chooser.append(option);
    }
    chooser.value = t.number ? t.id : '';
    chooser.onchange = () => {
      const route = findTrial(chooser.value);
      if (route) { list(route); document.querySelector('.trial-options select').focus(); }
    };
    const share = el('button', '', 'Bağlantıyı kopyala');
    share.onclick = async () => {
      const url = new URL(location.href);
      url.search = '';
      url.hash = 'ocak=' + t.id;
      try {
        await navigator.clipboard.writeText(url.href);
        share.textContent = 'Kopyalandı';
      } catch {
        const field = el('input');
        field.readOnly = true;
        field.value = url.href;
        field.setAttribute('aria-label', 'Yol bağlantısı');
        share.replaceWith(field); field.select();
      }
    };
    options.append(roads.entry(), chooser, sketch, share);
    body.append(row, options, details, checklist(t), el('p', 'dim', t.hint));
    if (slot.error) body.append(el('p', 'trial-warn', 'Kayıt okunamadı. Başlarsan bu yolun eski kaydı değişebilir.'));
    const actions = slot.game ? [['Yola devam et', () => resume(t)], ['Baştan başla', () => confirmRestart(t)]] : [['Yola çık', () => slot.error ? confirmRestart(t) : begin(t)]];
    actions.push(['Yeni oyun · Serbest', () => { closeMaps(); newGame(); }]);
    actions.push(['Ana menü', () => { closeMaps(); menu(); }]);
    card('Ocak Yolları', 'İsteğe bağlı 1–3 gecelik kısa görevler. Normal tam oyun için Ana menüde Yeni oyun · Serbest seç; her yol ayrı kaydedilir, ana köyün korunur.', body, actions);
  }

  function checklist(t, goals) {
    const box = el('div', 'trial-check');
    (goals ?? t.goals).forEach((g, i) => {
      const item = el('div'), label = el('span', '', i ? 'Ek yıldız' : 'Ana hedef');
      const value = goals ? `${g.met ? '✓ ' : ''}${g.now}/${g.need}` : g.need;
      item.append(label, el('strong', '', g.label), el('b', g.met ? 'trial-met' : '', value));
      box.append(item);
    });
    return box;
  }

  function confirmRestart(t) {
    card(t.name, 'Bu yoldaki yarım oyun değişecek. Rekorun korunur.', null,
      [['Vazgeç', () => list(t)], ['Baştan başla', () => begin(t)]]);
  }

  function begin(t, loaded) {
    // Yeni World kurmak etkin harita boyutunu değiştirir. Önce eski köyü güvene al.
    if (!save()) return card(t.name, failed, null, [['Ana menü', menu]]);
    closeMaps();
    const w = loaded?.w ?? new World(t.seed, t.level, t.map, null, t.size);
    selected = t;
    enter(w, loaded?.run ?? { trial: t, sent: 0 });
    if (!loaded && !save()) message(failed, 'warning');
  }

  function launch(book,t) {
    if (!save()) return card(t.name,failed,null,[['Ana menü',menu]]);
    closeMaps();
    const opened = store.open(book,t,World);
    if (!opened) { world().focus(); return roads.unavailable(); }
    enter(opened.w,opened.run);
  }

  function enter(w,state) {
    run = state;
    panel.replaceChildren();
    panel.hidden = false;
    setLeft('goals', false);
    start(w);
    const target = pins.get(run.trial.id);
    if (target) point(target,spotName(target));
  }

  function resume(t) {
    // World.load da harita boyutunu değiştirebilir. Başarısız yüklemede öncekini geri kur.
    const loaded = slots.resume(t, data => World.load(data));
    world().focus();
    if (loaded) return begin(t, loaded);
    card(t.name, 'Bu yolun kaydı açılamadı. Ana köyün ve diğer yolların korunuyor.', null,
      [['Geri', () => list(t)], ['Baştan başla', () => confirmRestart(t)]]);
  }

  function leave() {
    stop();
    run = null;
    panel.hidden = true;
    panel.replaceChildren();
  }

  function suspend() {
    if (!save()) return card(run.trial.name, failed, null, [
      ['Geri', menu], ['Kaydetmeden ayrıl', () => { leave(); menu(); }],
    ]);
    leave();
    menu();
  }

  function end(w) {
    if (run.book) return roads.finish(run,w,leave);
    const t = run.trial, { goals, won, stars: score } = progress(run, w);
    const result = slots.finish(t, score);
    leave();
    sound.play(won ? 'win' : 'lose');
    const box = el('div', 'trial-list'), next = t.number ? null : TRIALS[TRIALS.indexOf(t) + 1];
    const summary = w.over && !w.over.won ? w.over.text : won ? 'Ana hedef tamamlandı.' : 'Şafakta ana hedef eksik kaldı.';
    box.append(el('div', 'trial-rating', stars(score)), checklist(t, goals),
      el('p', 'dim', result.saved ? `En iyi sonuç, ${result.best} yıldız` : failed));
    if (score < 3) box.append(el('p', '', t.hint));
    const actions = [['Yeniden dene', () => begin(t)], ['Ocak Yolları', () => list(t)], ['Ana menü', menu]];
    if (won && next) actions.unshift(['Sonraki yol', () => list(next)]);
    card(t.name, summary, box, actions, won ? 'dawn' : 'dead');
  }

  function hud(w) {
    if (!run) return;
    const t = run.trial, g = shipment(t), { goals } = progress(run, w);
    if (!panel.childElementCount) {
      const title = el('strong', '', t.name);
      panel.append(title, el('p', 'dim', dawn(t)));
      const target = pins.get(t.id);
      if (target) {
        const visit = el('button','wide trial-pin',`Kroki · ${spotName(target)}`);
        visit.title = 'Krokide işaretlediğin yeri göster';
        visit.setAttribute('aria-label',visit.textContent);
        visit.onclick = () => point(target,spotName(target));
        panel.append(visit);
      }
      for (const [i, q] of goals.entries()) {
        const b = el('button', 'goal');
        b.title = q.go === 'dock' ? 'İskele yerini göster' : t.hint;
        b.append(el('span', '', i ? `☆ ${q.label}` : q.label), el('b'));
        b.onclick = () => {
          b.blur();
          if (q.go === 'jobs') return setLeft('jobs');
          if (q.go === 'dock') {
            const site = dockSite(w);
            if (site) point(site, site.built ? 'İskele' : 'İskele yeri');
            if (site?.built) return;
          }
          goalGo(q.go);
        };
        panel.append(b);
      }
      const send = el('button', 'wide trial-send');
      send.title = 'Gönderilen mal geri alınamaz.';
      send.onclick = () => {
        if (!run || !canSend(run,w)) return;
        if (run.book) roads.dispatch(run,w);
        else if (sendParcel(run,w) && !save()) message(failed, 'warning');
        refresh();
      };
      panel.append(send);
    }
    if (run.book) roads.hud(run,w,panel);
    for (const [i, b] of panel.querySelectorAll('.goal').entries()) {
      const q = goals[i], value = `${q.met ? '✓ ' : ''}${q.now}/${q.need}`;
      if (b.lastChild.textContent !== value) b.lastChild.textContent = value;
      b.classList.toggle('trial-met', q.met);
    }
    const send = panel.lastChild;
    const label = run.sent === g.need ? 'Üç yük de ulaştı' : `${g.batch} ${resName(g.key).toLocaleLowerCase('tr')} gönder · ${run.sent / g.batch}/3`;
    if (send.textContent !== label) send.textContent = label;
    send.disabled = !canSend(run, w);
  }

  return {
    get active() { return run?.trial; },
    list: () => list(), suspend, hud, end,
    shared(hash) { const t = sharedTrial(hash); if (t) list(t); },
    resumeById(id) {
      if (chapter(id)) {
        const book = store.read();
        return book.now?.id === id ? launch(book,chapter(id)) : roads.board();
      }
      const t = findTrial(id); if (t) resume(t);
    },
    save: w => run.book ? store.checkpoint(run,w) : slots.save(run, w),
    done: w => !!run && finished(run, w),
  };
}
