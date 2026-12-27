// Ekran kartıyla çizim: Canvas 2D'nin render.js'te kullanılan komutlarını WebGL2 ile yapar, böylece çizim kodu iki yolda da aynı kalır.
// Küçük resimler ortak dokulara (atlas) yerleşir; ardışık çizimler tek komutta toplanıp gönderilir.
// Kural: içi sonradan değişen tuvalin `v` sayısı artırılmalıdır (touch), yoksa ekran kartındaki eski hâli görünür.
import { parseColor, dashes, ribbon } from './gl_shapes.js';

const PAGE = 2048, PAGES = 8, OWN = PAGES, FILL = 255, SMALL = 512, QUADS = 16383, FLOATS = 6; // OWN: atlasa girmeyen resmin doku birimi
const VERT = `#version 300 es
layout(location=0) in vec2 pos; layout(location=1) in vec2 uv; layout(location=2) in vec4 color; layout(location=3) in uvec4 kind;
uniform vec2 view; centroid out vec2 at; out vec4 tint; flat out uvec4 how;
void main() { at = uv; tint = color; how = kind; gl_Position = vec4(pos.x / view.x * 2.0 - 1.0, 1.0 - pos.y / view.y * 2.0, 0.0, 1.0); }`;
const FRAG = `#version 300 es
precision highp float; precision highp int;
uniform sampler2D page[${PAGES + 1}]; centroid in vec2 at; in vec4 tint; flat in uvec4 how; out vec4 result;
vec4 pick(sampler2D s) { vec2 p = how.y == 1u ? at : floor(at + 0.002) + 0.5; return textureLod(s, p / vec2(textureSize(s, 0)), 0.0); }
void main() {
  vec4 c;
  switch (int(how.x)) { ${Array.from({ length: PAGES + 1 }, (_, i) => `case ${i}: c = pick(page[${i}]); break;`).join(' ')} default: c = vec4(1.0); }
  result = c * tint;
}`;
// soft-light karışımı alttaki rengi okumak ister; ekranın kopyası üzerinden yapılır
const WASH_VERT = `#version 300 es
void main() { vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0); }`;
const WASH_FRAG = `#version 300 es
precision highp float; uniform sampler2D back; uniform vec4 color; out vec4 result;
void main() {
  vec3 b = texelFetch(back, ivec2(gl_FragCoord.xy), 0).rgb, s = color.rgb;
  vec3 d = mix(sqrt(b), ((16.0 * b - 12.0) * b + 4.0) * b, step(b, vec3(0.25)));
  vec3 soft = mix(b + (2.0 * s - 1.0) * (d - b), b - (1.0 - 2.0 * s) * b * (1.0 - b), step(s, vec3(0.5)));
  result = vec4(mix(b, soft, color.a), 1.0);
}`;

/** Tuvalin içi değişti. Canvas 2D yolunda etkisizdir. */
export const touch = (c) => { c.v = (c.v ?? 0) + 1; };

/** WebGL2 açılmazsa (eski tarayıcı, yazılımla çizen ekran kartı) null döner; o zaman Canvas 2D kullanılır. */
export function openGL(canvas) {
  try {
    if (localStorage.getItem(MODE) === '2d') return null;
  } catch { /* depolama kapalı */ }
  try {
    const gl = canvas.getContext('webgl2', { alpha: false, antialias: true, depth: false, stencil: false, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: true });
    return gl && new GL2D(canvas, gl);
  } catch (e) { // tuval artık WebGL'e bağlı, 2D'ye dönmek için sayfa yenilenir
    console.warn('WebGL açılamadı', e); useGPU(false); return null;
  }
}

const MODE = 'koyatesi.cizim';
/** Çizim yolunu seçer; tuvalin türü sonradan değişemediği için sayfa yenilenir. */
export function useGPU(on) { try { if (on) localStorage.removeItem(MODE); else localStorage.setItem(MODE, '2d'); } catch { return; } location.reload(); }

class GL2D {
  constructor(canvas, gl) {
    this.canvas = canvas; this.gl = gl; this.lost = false; this.frameNo = 0; this.stats = { quads: 0, batches: 0 };
    this.data = new ArrayBuffer(QUADS * 4 * FLOATS * 4); this.F = new Float32Array(this.data); this.U = new Uint32Array(this.data); this.n = 0;
    this.stack = []; this.path = []; this.texts = new Map(); this.ink = document.createElement('canvas').getContext('2d');
    this.m = [1, 0, 0, 1, 0, 0]; this.fillStyle = '#000'; this.strokeStyle = '#000'; this._alpha = 1; this._width = 1; this.dash = []; this.lineDashOffset = 0;
    this.lineCap = 'butt'; this.lineJoin = 'miter'; this.imageSmoothingEnabled = true; this._mix = 'source-over'; this.font = '10px sans-serif'; this.textAlign = 'start'; this.textBaseline = 'alphabetic';
    canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); this.lost = true; });
    canvas.addEventListener('webglcontextrestored', () => { this.init(); this.lost = false; });
    this.init();
  }
  init() {
    const gl = this.gl, build = (vs, fs) => {
      const p = gl.createProgram();
      for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(p, s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(s)); }
      gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(gl.getProgramInfoLog(p));
      return p;
    };
    this.main = build(VERT, FRAG); this.wash = build(WASH_VERT, WASH_FRAG);
    this.uView = gl.getUniformLocation(this.main, 'view'); this.uWash = gl.getUniformLocation(this.wash, 'color');
    gl.useProgram(this.main); gl.uniform1iv(gl.getUniformLocation(this.main, 'page'), Array.from({ length: PAGES + 1 }, (_, i) => i));
    gl.useProgram(this.wash); gl.uniform1i(gl.getUniformLocation(this.wash, 'back'), PAGES + 1);
    this.empty = gl.createVertexArray(); this.vao = gl.createVertexArray(); gl.bindVertexArray(this.vao);
    this.vbo = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, this.vbo); gl.bufferData(gl.ARRAY_BUFFER, this.data.byteLength, gl.STREAM_DRAW);
    const S = FLOATS * 4; for (let i = 0; i < 4; i++) gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, S, 0); gl.vertexAttribPointer(1, 2, gl.FLOAT, false, S, 8); gl.vertexAttribPointer(2, 4, gl.UNSIGNED_BYTE, true, S, 16); gl.vertexAttribIPointer(3, 4, gl.UNSIGNED_BYTE, S, 20);
    const ix = new Uint16Array(QUADS * 6); for (let q = 0, i = 0; q < QUADS; q++) for (const k of [0, 1, 2, 0, 2, 3]) ix[i++] = q * 4 + k;
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ix, gl.STATIC_DRAW);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.enable(gl.BLEND); gl.disable(gl.CULL_FACE);
    this.blank = this.texture(PAGES + 1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    for (let i = 0; i <= PAGES; i++) { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, this.blank); }
    this.backTex = this.texture(PAGES + 1); this.backW = this.backH = 0; this.n = 0; this.pages = []; this.spots = new WeakMap(); this.owned = new Map(); this.bound = null; this.blend();
  }
  texture(unit) {
    const gl = this.gl, t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    return t;
  }

  // ---------- durum ----------
  // Canvas gibi, geçersiz değer verilince eskisi kalır.
  get globalAlpha() { return this._alpha; } set globalAlpha(a) { if (a >= 0 && a <= 1) this._alpha = a; }
  get lineWidth() { return this._width; } set lineWidth(w) { if (w > 0 && w < Infinity) this._width = w; }
  get globalCompositeOperation() { return this._mix; } set globalCompositeOperation(v) { if (v === this._mix) return; this.flush(); this._mix = v; this.blend(); }
  blend() {
    const gl = this.gl;
    if (this._mix === 'screen') gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_COLOR); else if (this._mix === 'multiply') gl.blendFunc(gl.DST_COLOR, gl.ONE_MINUS_SRC_ALPHA); else gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  }
  setLineDash(d) { this.dash = d.length % 2 ? [...d, ...d] : d; }
  setTransform(a, b, c, d, e, f) { this.m = [a, b, c, d, e, f]; }
  transform(a, b, c, d, e, f) { const m = this.m; this.m = [m[0] * a + m[2] * b, m[1] * a + m[3] * b, m[0] * c + m[2] * d, m[1] * c + m[3] * d, m[0] * e + m[2] * f + m[4], m[1] * e + m[3] * f + m[5]]; }
  translate(x, y) { this.transform(1, 0, 0, 1, x, y); }
  scale(x, y) { this.transform(x, 0, 0, y, 0, 0); }
  rotate(a) { const c = Math.cos(a), s = Math.sin(a); this.transform(c, s, -s, c, 0, 0); }
  save() { this.stack.push([this.m, this.fillStyle, this.strokeStyle, this._alpha, this._width, this.dash, this.lineDashOffset, this.lineCap, this.lineJoin, this.imageSmoothingEnabled, this._mix]); }
  restore() { const s = this.stack.pop(); if (!s) return; [this.m, this.fillStyle, this.strokeStyle, this._alpha, this._width, this.dash, this.lineDashOffset, this.lineCap, this.lineJoin, this.imageSmoothingEnabled] = s; this.globalCompositeOperation = s[10]; }
  get zoom() { const m = this.m; return Math.sqrt(Math.abs(m[0] * m[3] - m[1] * m[2])); }

  // ---------- resim ----------
  /** Resmi ekran kartına koyar. Döner: atlastaki yeri [birim, x, y]. */
  place(img) {
    if (img.v === undefined && img.width <= SMALL && img.height <= SMALL) {
      const old = this.spots.get(img); if (old) return old;
      const spot = this.fit(img.width + 2, img.height + 2), gl = this.gl; gl.activeTexture(gl.TEXTURE0 + spot[0]);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, spot[1], spot[2], gl.RGBA, gl.UNSIGNED_BYTE, img);
      this.spots.set(img, spot); return spot;
    }
    let o = this.owned.get(img); const gl = this.gl, fresh = !o || o.v !== img.v || o.w !== img.width || o.h !== img.height;
    if (!fresh && this.bound === o) { o.used = this.frameNo; return OWNED; }
    this.flush(); if (!o) this.owned.set(img, (o = { tex: this.texture(OWN) })); gl.activeTexture(gl.TEXTURE0 + OWN); gl.bindTexture(gl.TEXTURE_2D, o.tex);
    if (fresh) { if (o.w === img.width && o.h === img.height) gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, img); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img); o.v = img.v; o.w = img.width; o.h = img.height; }
    o.used = this.frameNo; this.bound = o; return OWNED;
  }
  /** Atlasta raf raf yer açar; sekiz sayfa da dolarsa baştan başlar. */
  fit(w, h) {
    for (let i = 0; i < PAGES; i++) {
      const p = (this.pages[i] ??= this.page(i)); if (p.x + w > PAGE) { p.y += p.tall; p.x = p.tall = 0; }
      if (p.y + h > PAGE) continue;
      const spot = [i, p.x + 1, p.y + 1]; p.x += w; p.tall = Math.max(p.tall, h); return spot;
    }
    this.flush(); for (const p of this.pages) this.gl.deleteTexture(p.tex); this.pages = []; this.spots = new WeakMap(); return this.fit(w, h);
  }
  page(i) { const gl = this.gl, tex = this.texture(i); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, PAGE, PAGE); return { tex, x: 0, y: 0, tall: 0 }; }
  drawImage(img, a, b, c, d, e, f, g, h) {
    let sx = 0, sy = 0, sw = img.width, sh = img.height, x = a, y = b, w = sw, t = sh;
    if (e !== undefined) { sx = a; sy = b; sw = c; sh = d; x = e; y = f; w = g; t = h; } else if (c !== undefined) { w = c; t = d; }
    if (!(sw > 0 && sh > 0) || !w || !t || !this._alpha || !Number.isFinite(x + y + w + t) || this.lost) return;
    const s = this.place(img), k = Math.round(this._alpha * 255); this.box(x, y, w, t, s[1] + sx, s[2] + sy, sw, sh, k * 0x1010101, s[0] | (this.imageSmoothingEnabled ? 256 : 0));
  }
  box(x, y, w, h, u, v, uw, vh, color, kind) {
    const m = this.m, ax = m[0] * x + m[2] * y + m[4], ay = m[1] * x + m[3] * y + m[5], wx = m[0] * w, wy = m[1] * w, hx = m[2] * h, hy = m[3] * h;
    if (this.n === QUADS) this.flush();
    const F = this.F, U = this.U; let i = this.n++ * 4 * FLOATS; color >>>= 0;
    F[i] = ax; F[i + 1] = ay; F[i + 2] = u; F[i + 3] = v; U[i + 4] = color; U[i + 5] = kind; i += 6;
    F[i] = ax + wx; F[i + 1] = ay + wy; F[i + 2] = u + uw; F[i + 3] = v; U[i + 4] = color; U[i + 5] = kind; i += 6;
    F[i] = ax + wx + hx; F[i + 1] = ay + wy + hy; F[i + 2] = u + uw; F[i + 3] = v + vh; U[i + 4] = color; U[i + 5] = kind; i += 6;
    F[i] = ax + hx; F[i + 1] = ay + hy; F[i + 2] = u; F[i + 3] = v + vh; U[i + 4] = color; U[i + 5] = kind;
  }
  /** Ekran koordinatında dörtgen; üçgen için son köşe yinelenir. */
  quad(ax, ay, bx, by, cx, cy, dx, dy, color) {
    if (this.n === QUADS) this.flush();
    const F = this.F, U = this.U; let i = this.n++ * 4 * FLOATS;
    F[i] = ax; F[i + 1] = ay; U[i + 4] = color; U[i + 5] = FILL; i += 6; F[i] = bx; F[i + 1] = by; U[i + 4] = color; U[i + 5] = FILL; i += 6;
    F[i] = cx; F[i + 1] = cy; U[i + 4] = color; U[i + 5] = FILL; i += 6; F[i] = dx; F[i + 1] = dy; U[i + 4] = color; U[i + 5] = FILL;
  }
  /** Rengi saydamlıkla çarpılmış tek sayıya çevirir. */
  paint(style) { const [r, g, b, a] = parseColor(style, this.ink), k = a * this._alpha; return ((Math.round(k * 255) << 24) | (Math.round(b * k) << 16) | (Math.round(g * k) << 8) | Math.round(r * k)) >>> 0; }

  // ---------- şekil ----------
  fillRect(x, y, w, h) {
    if (!Number.isFinite(x + y + w + h) || this.lost) return;
    if (this._mix === 'soft-light') return this.softLight();
    const c = this.paint(this.fillStyle); if (c) this.box(x, y, w, h, 0, 0, 0, 0, c, FILL);
  }
  /** Bütün ekranı soft-light ile boyar (render.js'te yalnız tam ekran kullanılıyor). */
  softLight() {
    this.flush(); const gl = this.gl, W = this.canvas.width, H = this.canvas.height, [r, g, b, a] = parseColor(this.fillStyle, this.ink);
    gl.activeTexture(gl.TEXTURE0 + PAGES + 1); gl.bindTexture(gl.TEXTURE_2D, this.backTex);
    if (this.backW !== W || this.backH !== H) { gl.copyTexImage2D(gl.TEXTURE_2D, 0, gl.RGB, 0, 0, W, H, 0); this.backW = W; this.backH = H; } else gl.copyTexSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 0, 0, W, H);
    gl.useProgram(this.wash); gl.viewport(0, 0, W, H); gl.uniform4f(this.uWash, r / 255, g / 255, b / 255, a * this._alpha); gl.disable(gl.BLEND); gl.bindVertexArray(this.empty); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.enable(gl.BLEND);
  }
  beginPath() { this.path = []; }
  moveTo(x, y) { const m = this.m; this.path.push([m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]]); }
  lineTo(x, y) { if (!this.path.length) return this.moveTo(x, y); const m = this.m; this.path.at(-1).push(m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]); }
  arc(x, y, r, from, to) { this.ellipse(x, y, r, r, 0, from, to); }
  ellipse(x, y, rx, ry, turn, from, to) {
    const span = Math.min(Math.PI * 2, to - from), n = Math.max(3, Math.ceil(Math.min(96, Math.max(14, Math.sqrt(Math.max(rx, ry) * this.zoom) * 5)) * span / 6.283)), c = Math.cos(turn), s = Math.sin(turn);
    for (let i = 0; i <= n; i++) { const a = from + (span * i) / n, u = Math.cos(a) * rx, v = Math.sin(a) * ry; this.lineTo(x + u * c - v * s, y + u * s + v * c); }
  }
  /** İçbükey olmayan şekilleri doldurur; çizim kodundaki dolgular hep elips. */
  fill() { const c = this.paint(this.fillStyle); if (c && !this.lost) for (const p of this.path) this.fan(p, c); }
  fan(p, c) { for (let i = 2; i + 3 < p.length; i += 4) { const k = i + 5 < p.length ? i + 4 : i + 2; this.quad(p[0], p[1], p[i], p[i + 1], p[i + 2], p[i + 3], p[k], p[k + 1], c); } }
  stroke() { const c = this.paint(this.strokeStyle); if (c && !this.lost) for (const p of this.path) this.line(p, c); }
  line(points, c) {
    const z = this.zoom, half = (this._width * z) / 2, list = this.dash.length ? dashes(points, this.dash.map((d) => d * z), this.lineDashOffset * z) : [points];
    for (const p of list) {
      ribbon(p, half, (...q) => this.quad(...q, c));
      if (this.lineCap === 'round' && p.length > 3) for (const [i, j] of [[0, 2], [p.length - 2, p.length - 4]]) { const a = Math.atan2(p[i + 1] - p[j + 1], p[i] - p[j]) - Math.PI / 2, f = []; for (let k = 0; k <= 8; k++) f.push(p[i] + Math.cos(a + (k * Math.PI) / 8) * half, p[i + 1] + Math.sin(a + (k * Math.PI) / 8) * half); this.fan(f, c); }
    }
  }
  strokeRect(x, y, w, h) {
    const old = this.path, k = this._width / 2; if (!Number.isFinite(x + y + w + h) || this.lost) return;
    if (this.dash.length) { this.path = []; this.moveTo(x, y); this.lineTo(x + w, y); this.lineTo(x + w, y + h); this.lineTo(x, y + h); this.lineTo(x, y); this.stroke(); this.path = old; return; }
    const c = this.paint(this.strokeStyle), b = (...q) => this.box(...q, 0, 0, 0, 0, c, FILL); if (!c) return;
    if (w <= k * 2 || h <= k * 2) return b(x - k, y - k, w + k * 2, h + k * 2);
    b(x - k, y - k, w + k * 2, k * 2); b(x - k, y + h - k, w + k * 2, k * 2); b(x - k, y + k, k * 2, h - k * 2); b(x + w - k, y + k, k * 2, h - k * 2);
  }

  // ---------- yazı ----------
  measureText(t) { this.meas ??= document.createElement('canvas').getContext('2d'); this.meas.font = this.font; return this.meas.measureText(t); }
  fillText(t, x, y) { this.text(t, x, y, this.fillStyle, 0); }
  strokeText(t, x, y) { this.text(t, x, y, this.strokeStyle, this._width); }
  /** Yazı bir kez Canvas ile çizilir, sonra resim gibi basılır. Yalnız ortalı yazı desteklenir. */
  text(t, x, y, style, line) {
    const z = this.zoom, px = Math.round(parseFloat(this.font.match(/([\d.]+)px/)[1]) * z * 4) / 4, font = this.font.replace(/[\d.]+px/, `${px}px`), lw = Math.round(line * z * 4) / 4, key = `${t}|${font}|${style}|${lw}`;
    let c = this.texts.get(key);
    if (!c) {
      if (this.texts.size > 300) this.texts.clear();
      this.ink.font = font; c = document.createElement('canvas'); c.width = Math.ceil(this.ink.measureText(t).width + lw * 2 + 4); c.height = Math.ceil(px * 1.5 + lw * 2);
      const g = c.getContext('2d'); g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
      if (lw) { g.lineWidth = lw; g.strokeStyle = style; g.strokeText(t, c.width / 2, c.height / 2); } else { g.fillStyle = style; g.fillText(t, c.width / 2, c.height / 2); }
      this.texts.set(key, c);
    }
    const m = this.m, X = m[0] * x + m[2] * y + m[4], Y = m[1] * x + m[3] * y + m[5];
    this.m = [1, 0, 0, 1, 0, 0]; this.drawImage(c, X - c.width / 2, Y - c.height / 2); this.m = m;
  }

  // ---------- gönderme ----------
  flush() {
    if (!this.n) return; const gl = this.gl, n = this.n; this.n = 0; if (this.lost) return;
    this.stats.quads += n; this.stats.batches++;
    gl.useProgram(this.main); gl.viewport(0, 0, this.canvas.width, this.canvas.height); gl.uniform2f(this.uView, this.canvas.width, this.canvas.height);
    gl.bindVertexArray(this.vao); gl.bindBuffer(gl.ARRAY_BUFFER, this.vbo); gl.bufferData(gl.ARRAY_BUFFER, this.F.subarray(0, n * 4 * FLOATS), gl.STREAM_DRAW);
    gl.drawElements(gl.TRIANGLES, n * 6, gl.UNSIGNED_SHORT, 0);
  }
  /** Kare bitti: kalanı gönderir, uzun süredir kullanılmayan dokuları bırakır. */
  end() {
    this.flush();
    if (++this.frameNo % 120 === 0) for (const [img, o] of this.owned) if (this.frameNo - o.used > 900) { this.gl.deleteTexture(o.tex); this.owned.delete(img); if (this.bound === o) this.bound = null; }
  }
}
const OWNED = [OWN, 0, 0];
