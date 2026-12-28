// Kaynak koddaki metin sabitlerini bulur: '…', "…" ve `…`. Yorumları ve düzenli ifadeleri atlar.
// Her sabit { s, e, q, key, ex } olur: kaynak aralığı, tırnağı, ham metni (`${…}` yerine {0}, {1}…) ve ifadelerin aralıkları. Şablonun içindeki sabitler ayrıca listelenir.
const WORD = /[\p{L}\p{N}_$]/u, BEFORE = new Set(['return', 'typeof', 'case', 'in', 'of', 'delete', 'void', 'throw', 'new', 'else', 'do', 'await', 'yield']);
export function scan(src) {
  const out = []; let i = 0;
  const code = (end) => { // end: '}' ise şablon ifadesi, yoksa dosya sonu
    let depth = 0, last = '', word = '';
    while (i < src.length) {
      const c = src[i], d = src[i + 1];
      if (/\s/.test(c)) { i++; continue; }
      if (c === '/' && d === '/') { while (i < src.length && src[i] !== '\n') i++; continue; }
      if (c === '/' && d === '*') { i = src.indexOf('*/', i + 2) + 2; continue; }
      if (c === '/' && (last === '' || '(,=:[!&|?{};+-*%<>~^'.includes(last) || (last === 'w' && BEFORE.has(word)))) {
        let cls = false; for (i++; src[i] !== '/' || cls; i++) { if (src[i] === '\\') i++; else if (src[i] === '[') cls = true; else if (src[i] === ']') cls = false; if (src[i] === '\n' || i >= src.length) throw new Error(`düzenli ifade kapanmadı: ${src.slice(i - 80, i)}`); }
        i++; while (WORD.test(src[i] ?? '')) i++; last = ')'; continue;
      }
      if (c === '"' || c === "'") { const s = i; for (i++; src[i] !== c; i++) { if (src[i] === '\\') i++; if (i >= src.length || src[i] === '\n') throw new Error(`tırnak kapanmadı: ${src.slice(s, s + 80)}`); } i++; out.push({ s, e: i, q: c, key: src.slice(s + 1, i - 1), ex: [] }); last = ')'; continue; }
      if (c === '`') { template(); last = ')'; continue; }
      if (WORD.test(c)) { const s = i; while (WORD.test(src[i] ?? '')) i++; word = src.slice(s, i); last = 'w'; continue; }
      if (c === '{') depth++;
      if (c === '}') { if (end && !depth) return; depth--; }
      last = c; i++;
    }
    if (end) throw new Error('şablon ifadesi kapanmadı');
  };
  const template = () => {
    const u = { s: i, e: 0, q: '`', key: '', ex: [] }; out.push(u); i++;
    while (src[i] !== '`') {
      if (i >= src.length) throw new Error('şablon kapanmadı');
      if (src[i] === '\\') { u.key += src.slice(i, i + 2); i += 2; continue; }
      if (src[i] === '$' && src[i + 1] === '{') { i += 2; const s = i; code('}'); u.key += `{${u.ex.length}}`; u.ex.push([s, i]); i++; continue; }
      u.key += src[i++];
    }
    u.e = ++i;
  };
  code(''); return out;
}
