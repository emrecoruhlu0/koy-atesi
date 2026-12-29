import { DIFFICULTY } from './sim/data.js';
import { STAGES, cargo, chapter, choices, scoreOf } from './crossroads.js';
import { progress, shipment } from './trials.js';

const heading = 'Yol ayrımı';
const failed = 'Yolculuk kaydedilemedi. Depolama alanını ve oyunun başka bir sekmede açık olup olmadığını kontrol et.';
const rating = n => '★'.repeat(n) + '☆'.repeat(3-n);
const branches = STAGES[1];

export function crossroadsUi({ el, icon, card, resName, store, launch, list, menu, closeMaps, checklist, sound, message, refresh }) {
  const pack = (n,k) => `${n} ${resName(k).toLocaleLowerCase('tr')}`;
  const sent = p => pack(p.sent,shipment(chapter(p.id)).key);
  const total = book => `${scoreOf(book.past)}/9 ★`;

  function entry() {
    const b = el('button','cross-open',heading);
    b.setAttribute('aria-label',heading);
    b.title = 'Üç köyü birbirine bağlayan yolculuk';
    b.onclick = () => { closeMaps(); board(); };
    return b;
  }

  function reset(book) {
    const next = () => {
      if (!store.reset(book)) return failure();
      board();
    };
    const warn = book.broken ? 'Yolculuk kaydı okunamadı. Sıfırlarsan bu yolculuğun ilerlemesi ve rekorları silinir.' :
      'Bu yolculuğun yerini yenisi alacak. Bitirdiğin yolların rekorları korunur.';
    card(heading,warn,null,[['Vazgeç',board],['Yolculuğu sıfırla',next]]);
  }
  function failure() { card(heading,failed,null,[['Yol ayrımı',board],['Ana menü',menu]]); }
  function unavailable() {
    card(heading,'Yolculuk açılamadı. Eski kayıt korunuyor. Tarayıcıda yer varsa kaydı yeniden açmayı dene.',null,
      [['Yol ayrımı',board],['Ocak Yolları',list]]);
  }

  function mapOf(book,active) {
    const map = el('div','cross-map'), available = choices(book);
    const links = document.createElementNS('http://www.w3.org/2000/svg','svg');
    links.setAttribute('viewBox','0 0 100 100');
    links.setAttribute('preserveAspectRatio','none');
    links.setAttribute('aria-hidden','true');
    for (const [i,branch] of branches.entries()) {
      const line = document.createElementNS(links.namespaceURI,'path');
      const y = i === 0 ? 25 : 75;
      line.setAttribute('d',`M 15 50 H 25 L 36 ${y} H 64 L 75 50 H 85`);
      line.setAttribute('vector-effect','non-scaling-stroke');
      if ([book.past[1]?.id,active?.id].includes(branch.id)) line.setAttribute('class','lit');
      links.append(line);
    }
    map.append(links);
    for (const t of STAGES.flat()) {
      const result = book.past.find(p => p.id === t.id);
      const b = el('button','cross-stop'), art = el('canvas');
      b.dataset.id = t.id;
      icon(t.building,art); art.setAttribute('aria-hidden','true');
      b.append(art,el('strong','',t.name));
      const incoming = shipment(t);
      const payload = result ? rating(result.stars) : pack(incoming.need,incoming.key);
      b.append(el('small','',payload));
      b.disabled = !available.includes(t);
      b.classList.toggle('cross-done',!!result);
      b.setAttribute('aria-pressed',active === t);
      b.onclick = () => {
        if (t === active) return;
        show(book,t);
        document.querySelector('.cross-stop[aria-pressed="true"]')?.focus({preventScroll:true});
      };
      map.append(b);
    }
    return map;
  }

  function board() {
    const book = store.read();
    if (book.broken) return card(heading,'Bu yolculuğu okuyamadım. Serbest köyün ve kısa senaryoların ayrı tutuluyor.',null,
      [['Yeniden dene',board],['Yolculuğu sıfırla',() => reset(book)],['Ocak Yolları',list]]);
    show(book,choices(book)[0]);
  }

  function records(book) {
    const b = el('div','cross-best');
    b.append(el('strong','','Yol rekorları'));
    for (const t of branches) b.append(el('span','',`${t.name} · ${book.best[t.id] ?? 0}/9 ★`));
    return b;
  }

  function show(book,t) {
    const {past,now} = book, index = past.length;
    const body = el('div','crossroads'), actions = [];
    body.append(mapOf(book,t));
    let intro = 'Üç köy, altı gece. Gönderdiğin yükü sonraki köyde sen boşaltırsın. Bu yolculuk ayrı kaydedilir.';
    if (t) {
      if (index === 1 && !now) intro = 'Yolunu seç. Kıyıdan balık, dağdan taş gelir. Son Geçit’te hangi yüke ihtiyacın olacak?';
      const info = el('div','cross-info'), note = el('div');
      note.append(el('strong','',`${index+1}/3 · ${t.name} · ${DIFFICULTY[t.level].name} · ${t.nights} gece`),el('p','',t.story));
      if (index) {
        const prev = past.at(-1), left = prev.sent-(now?.taken ?? 0);
        note.append(el('span','cross-cargo',left ? `Bekleyen yük · ${pack(left,shipment(chapter(prev.id)).key)}` : 'Bekleyen yük yok.'));
      }
      if (now) note.append(el('span','dim',`Kaydedildi · ${pack(now.sent,shipment(t).key)} gönderildi`));
      info.append(note,checklist(t));
      body.append(info);
      const go = now ? 'Durağa devam et' : index ? `${t.name} yoluna çık` : 'Yolculuğa başla';
      actions.push([go,() => launch(book,t)]);
      if (past.length || now) actions.push(['Baştan başla',() => reset(book)]);
    } else {
      intro = `Üç köy de ayakta. ${chapter(past[1].id).name} yolunu ${total(book)} ile tamamladın.`;
      actions.push(['Yeni yolculuk',() => { if (store.reset(book)) board(); else failure(); }]);
    }
    body.append(records(book));
    actions.push(['Ocak Yolları',list],['Ana menü',menu]);
    card(heading,intro,body,actions);
  }

  function finish(run,w,leave) {
    const result = progress(run,w);
    leave();
    sound.play(result.won ? 'win' : 'lose');
    record(run,w,result);
  }

  // Son şafakta yazım engellenirse aynı sonucu yeniden kaydetmeye izin ver.
  function record(run,w,result) {
    const { book,trial:t } = run;
    const saved = store.finish(run,w);
    const body = el('div','crossroads'), done = book.past.length === 3;
    const score = el('div','trial-rating',rating(result.stars));
    body.append(score,checklist(t,result.goals));
    if (!saved) return card(t.name,failed,body,[
      ['Yeniden dene',() => record(run,w,result)],['Kaydetmeden ayrıl',board],
    ]);
    const summary = !result.won ? 'Bu durak tamamlanmadı. Önceki köylerin yüküyle tekrar deneyebilirsin.' :
      done ? `Üç köyü de korudun. Toplam ${total(book)}` :
      run.sent ? `${pack(run.sent,shipment(t).key)} sonraki köye doğru yola çıktı.` : 'Köy ayakta. Sıradaki durağa yük göndermeden gidiyorsun.';
    if (done) body.append(mapOf(book),records(book));
    else if (!result.won) body.append(el('p','dim',t.hint));
    const next = !result.won ? 'Duraklara dön' : done ? 'Sonuçları gör' : book.past.length === 1 ? 'Yolu seç' : 'Son durağı gör';
    card(t.name,summary,body,[[next,board],['Ocak Yolları',list],['Ana menü',menu]]);
  }

  function hud(run,w,panel) {
    let box = panel.querySelector('.cross-hud');
    if (!box) {
      box = el('div','cross-hud');
      box.append(el('span','',`Yol ayrımı · ${run.book.past.length+1}/3 · ${total(run.book)}`));
      panel.prepend(box);
      if (run.book.past.length) {
        const unload = el('button','wide');
        unload.title = 'Bir yükü ambara al. Burada bırakılanlar yolculuğun sonraki durağına geçmez.';
        unload.onclick = () => {
          if (!store.unload(run,w)) { message(failed,'warning'); return; }
          sound.play('click'); refresh();
        };
        box.append(unload);
      }
    }
    const q = cargo(run,w);
    if (!q) return;
    const b = box.lastChild;
    const label = !q.left ? 'Bekleyen yük yok.' : q.ok ? `Boşalt · ${pack(q.batch,q.key)} × ${q.left/q.batch}` : 'Önce ambarda yer aç';
    b.disabled = !q.ok;
    if (b.textContent !== label) b.textContent = label;
  }
  function dispatch(run,w) {
    if (!store.dispatch(run,w)) message(failed,'warning');
  }
  return { entry,board,finish,hud,unavailable,dispatch };
}
