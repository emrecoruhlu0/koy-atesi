// İngilizce sürümü üretir. Kaynak Türkçedir; metin sabitleri en.json sözlüğünden, parçalı cümleler yama.mjs'den geçer.
// Klasöre yazmak: node ceviri/kur.mjs (public/en). Sunucu dosyaya yazmadan aynı işlevi kullanır.
// Sözlük: "Türkçe ham metin": "İngilizce". Şablondaki ifadeler sırayla {0}, {1}…; tekil ve çoğul {0:day|days}. Yalnız bir dosya için "dosya.js::metin".
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { scan } from './lexer.mjs';
import { EXTRA, KEEP, PAGE, PATCHES, STYLE } from './yama.mjs';

const HERE = dirname(fileURLToPath(import.meta.url)), ROOT = join(HERE, '..', 'public'), TURKISH = /[çğıöşüÇĞİÖŞÜâîû]/;
export const loadBook = () => JSON.parse(readFileSync(join(HERE, 'en.json'), 'utf8'));
const swap = (src, from, to, name) => { const n = src.split(from).length - 1; if (n !== 1) throw new Error(`${name}: yama parçası ${n} kez geçiyor: ${from}`); return src.replace(from, () => to); };
/** Tırnağın içinde kaçışsız duran tırnağı kaçışlar. */
const guard = (s, q) => { let r = ''; for (let i = 0; i < s.length; i++) { if (s[i] === '\\') { r += s[i] + (s[++i] ?? ''); continue; } r += s[i] === q || (q === '`' && s[i] === '$' && s[i + 1] === '{') ? `\\${s[i]}` : s[i] === '\n' && q !== '`' ? '\\n' : s[i]; } return r; };

/** Bir JS dosyasını çevirir. miss verilirse sözlükte olmayan Türkçe metinler, used verilirse kullanılan anahtarlar oraya yazılır. */
export function translate(name, src, book, { miss, used } = {}) {
  for (const [f, from, to] of PATCHES) if (f === name) src = swap(src, from, to, name);
  src = src.replaceAll(".replace('.', ',')", '').replace(/(toLocale(?:Lower|Upper)Case|toLocaleString)\('tr'\)/g, "$1('en')").replace(/(localeCompare\([^;]*?), 'tr'\)/g, "$1, 'en')");
  const keep = (KEEP[name] ?? []).map((r) => { const m = r.exec(src); if (!m) throw new Error(`${name}: korunan aralık yok: ${r}`); return [m.index, m.index + m[0].length]; });
  const units = scan(src).filter((u) => !keep.some(([a, b]) => u.s >= a && u.e <= b)).sort((a, b) => a.s - b.s);
  const part = (from, to) => {
    let out = '', at = from;
    for (const u of units) {
      if (u.s < at || u.e > to) continue;
      out += src.slice(at, u.s) + one(u); at = u.e;
    }
    return out + src.slice(at, to);
  };
  const one = (u) => {
    const own = `${name}::${u.key}`, k = own in book ? own : u.key in book ? u.key : null;
    if (k === null) { if (TURKISH.test(u.key)) miss?.push(`${name}: ${u.key}`); if (!u.ex.length) return src.slice(u.s, u.e); } else used?.add(k);
    const text = k === null ? u.key : book[k], ex = u.ex.map(([a, b]) => part(a, b));
    if (!ex.length) return u.q + guard(text, u.q) + u.q;
    return `\`${text.split(/(\{\d+(?::[^{}|]*\|[^{}|]*)?\})/).map((t, i) => {
      if (!(i % 2)) return guard(t, '`');
      const [, n, one, many] = /^\{(\d+)(?::([^|]*)\|(.*))?\}$/.exec(t); if (!ex[n]) throw new Error(`${name}: ${k} çevirisinde olmayan ifade ${t}`);
      return one === undefined ? `\${${ex[n]}}` : `\${(${ex[n]}) == 1 ? ${JSON.stringify(one)} : ${JSON.stringify(many)}}`;
    }).join('')}\``;
  };
  return part(0, src.length);
}
const page = (src, list, name) => { for (const [a, b] of Object.entries(list)) { if (!src.includes(a)) throw new Error(`${name}: yok: ${a}`); src = src.replaceAll(a, b); } return src; };
/** public/ içindeki bir dosyanın İngilizcesi. rel: 'src/main.js' gibi, / ile. */
export function english(rel, body, book = loadBook(), notes) {
  if (rel === 'index.html') return page(String(body), PAGE, rel);
  if (rel === 'style.css') return page(String(body), STYLE, rel) + EXTRA;
  return rel.startsWith('src/') && rel.endsWith('.js') ? translate(rel.slice(4), String(body), book, notes) : body;
}
/** Çevrilecek bütün dosyalar: [ad, içerik]. */
export function pages(notes, root = ROOT) {
  const book = loadBook(), out = [];
  for (const e of readdirSync(root, { recursive: true, withFileTypes: true })) {
    if (!e.isFile()) continue; const f = join(e.parentPath ?? e.path, e.name), rel = f.slice(root.length + 1).replaceAll('\\', '/');
    if (!rel.startsWith('en/')) out.push([rel, english(rel, readFileSync(f), book, notes)]);
  }
  return out;
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const to = process.argv[2] ? resolve(process.argv[2]) : join(ROOT, 'en'), miss = [], list = pages({ miss });
  if (miss.length) { console.error(`Sözlükte olmayan ${miss.length} metin:\n${miss.join('\n')}`); process.exit(1); }
  rmSync(to, { recursive: true, force: true });
  for (const [rel, body] of list) { const f = join(to, rel); mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, body); }
  console.log(`${list.length} dosya yazıldı: ${to}`);
}
