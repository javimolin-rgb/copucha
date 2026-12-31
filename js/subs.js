// Subtítulos: calza lo que se oyó con el guion, lo parte en bloques cortos y lo dibuja con las letras y colores de la marca.
// Una palabra es [texto, inicio, fin]; un bloque es { w: [palabras], d: 1 si conviene revisarlo }.
export const HZ = 16000;
export const ESTILOS_SUB = { chicle: 'Chicle', globo: 'Globo', grande: 'Grande' };
const plano = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');

// Corta el audio en trozos de menos de 28 segundos, en el punto más silencioso, para no partir palabras.
export function trozos(a) {
  const r = [], v = HZ * .06 | 0; let de = 0;
  while (a.length - de > 28 * HZ) { let mejor = Infinity, en = de + 28 * HZ; for (let i = de + 16 * HZ; i < de + 28 * HZ - v; i += v >> 1) { let s = 0; for (let k = i; k < i + v; k++) s += a[k] * a[k]; if (s < mejor) { mejor = s; en = i + (v >> 1); } } r.push([de, en]); de = en; }
  r.push([de, a.length]); return r;
}
// Parecido entre dos textos, de 0 a 1.
export function parecido(a, b) {
  if (a === b) return 1; if (!a || !b) return 0; let f = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) { const g = [i]; for (let j = 1; j <= b.length; j++) g[j] = Math.min(f[j] + 1, g[j - 1] + 1, f[j - 1] + (a[i - 1] !== b[j - 1])); f = g; }
  return 1 - f[b.length] / Math.max(a.length, b.length);
}
const reparte = (t, de, a) => { const n = t.reduce((s, x) => s + x.length + 1, 0); let p = de; return t.map(x => { const q = p + (a - de) * (x.length + 1) / n, r = [x, +p.toFixed(2), +q.toFixed(2)]; p = q; return r; }); };
// Donde lo dicho sigue al guion, usa el texto del guion (nombres y tildes bien escritos). Lo improvisado queda como se oyó, marcado.
export function calza(w, guion) {
  const g = guion.split(/\s+/).filter(x => plano(x)), W = w.map(x => plano(x[0])), G = g.map(plano), n = W.length, m = G.length;
  if (!n || !m) return w.map(x => [...x]);
  const C = new Float32Array((n + 1) * (m + 1)), P = new Uint8Array((n + 1) * (m + 1)), k = m + 1;
  for (let i = 1; i <= n; i++) { C[i * k] = i * .7; P[i * k] = 1; } for (let j = 1; j <= m; j++) { C[j] = j * .7; P[j] = 2; }
  for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++) {
    const a = W[i - 1], b = G[j - 1], s = a === b ? 0 : a[0] === b[0] || Math.abs(a.length - b.length) < 3 ? 1.3 * (1 - parecido(a, b)) + .1 : 1.4, q = i * k + j;
    const x = C[q - k - 1] + s, y = C[q - k] + .7, z = C[q - 1] + .7; P[q] = x <= y && x <= z ? 0 : y <= z ? 1 : 2; C[q] = Math.min(x, y, z);
  }
  const fijo = []; for (let i = n, j = m; i > 0 || j > 0;) { const p = i && j ? P[i * k + j] : i ? 1 : 2; if (p === 0) { if (W[i - 1] === G[j - 1]) fijo.unshift([i - 1, j - 1]); i--; j--; } else if (p === 1) i--; else j--; }
  // Las palabras cortas calzan con cualquier texto: para saber si de verdad es este guion se miran las largas.
  const largas = W.filter(x => x.length > 3).length; if (fijo.filter(([i]) => W[i].length > 3).length < Math.max(2, largas * .4)) return w.map(x => [...x]);
  const r = []; let a = 0, b = 0;
  for (const [i, j] of [...fijo, [n, m]]) {
    const o = w.slice(a, i), t = g.slice(b, j);
    if (o.length) {
      const x = o.map(p => plano(p[0])).join(''), y = t.map(plano).join(''), s = parecido(x, y), num = /\d/.test(x + y), largo = Math.min(x.length, y.length) / Math.max(x.length, y.length);
      const sirve = t.length && (s >= .5 || s > .4 && largo > .75 || num && o.length < 6 && t.length < 6 || t.length < 5 && o.length < 5 && largo > .55 && s > .25 || t.length === o.length && t.length < 3 && largo > .35);
      // Se marca lo que quedó como se oyó, y lo del guion que sonó muy distinto.
      const dudo = !sirve || s < (o.length > 3 ? .5 : .3) && !(num && !(/\d/.test(x) && /\d/.test(y)));
      for (const p of sirve ? reparte(t, o[0][1], o.at(-1)[2]) : o) r.push(dudo ? [...p, 1] : [...p]);
    } else if (t.length && r.length && i < n) {
      // Lo que el oído se saltó: entra solo si entre las dos palabras vecinas hay tiempo para haberlo dicho.
      const de = r.at(-1)[2], h = w[i][1]; if (h - de > .13 * t.length) r.push(...reparte(t, de, h));
    }
    if (i < n) r.push([g[j], w[i][1], w[i][2]]); a = i + 1; b = j + 1;
  }
  return r;
}
const CORTA = new Set('de la el los las un una que y o a en con por su sus se me te le lo al del es mi tu si no ni como para mas ya'.split(' '));
export function agrupa(w, max = 30) {
  const r = []; let l = []; const cierra = () => { if (l.length) r.push({ w: l.map(p => p.slice(0, 3)), ...(l.some(p => p[3]) ? { d: 1 } : {}) }); l = []; };
  for (const [i, p] of w.entries()) {
    if (l.length && (p[1] - l.at(-1)[2] > .6 || [...l, p].map(x => x[0]).join(' ').length > max)) { const s = []; while (l.length > 2 && CORTA.has(plano(l.at(-1)[0])) && !/[.,;:?!]$/.test(l.at(-1)[0])) s.unshift(l.pop()); cierra(); l = s; }
    l.push(p); const t = l.map(x => x[0]).join(' '), sig = w[i + 1];
    if (/[.?!…:;]["»)]*$/.test(p[0]) && (l.length > 1 || !sig || sig[1] - p[2] > .1) || /,$/.test(p[0]) && t.length > 13) cierra();
  }
  cierra(); return r;
}
export const textoDe = b => b.w.map(p => p[0]).join(' ');
// Al corregir un bloque a mano se conserva el tiempo: palabra por palabra si son las mismas, o repartido si cambió la cantidad.
export function corrige(b, t) { const x = t.trim().split(/\s+/).filter(Boolean); if (!x.length) return false; b.w = x.length === b.w.length ? b.w.map((p, i) => [x[i], p[1], p[2]]) : reparte(x, b.w[0][1], b.w.at(-1)[2]); delete b.d; return true; }
const reloj = s => { const c = Math.round(s * 1000), z = (n, k = 2) => String(n).padStart(k, 0); return `${z(c / 36e5 | 0)}:${z(c / 6e4 % 60 | 0)}:${z(c / 1e3 % 60 | 0)},${z(c % 1000, 3)}`; };
const limpia = t => t.replace(/[.,;:]+$/, '');
export const srt = g => g.map((b, i) => `${i + 1}\n${reloj(b.w[0][1])} --> ${reloj(Math.max(b.w.at(-1)[2], b.w[0][1] + .3))}\n${limpia(textoDe(b))}\n`).join('\n');

// Lo que se ve en pantalla: cada bloque con su hora de entrada y de salida. «Grande» va de a una a tres palabras.
export function enPantalla(g, estilo) {
  const l = g.flatMap(b => { if (estilo !== 'grande') return [b.w]; const r = []; for (const p of b.w) { const u = r.at(-1); if (u && [...u, p].map(x => x[0]).join(' ').length <= 13) u.push(p); else r.push([p]); } return r; });
  return l.map((w, i) => ({ w, i: w[0][1], f: Math.min(w.at(-1)[2] + .35, l[i + 1]?.[0][1] ?? Infinity) }));
}
export const letras = () => Promise.all([document.fonts.load('800 60px Onest', 'áñ¿'), document.fonts.load('60px Bagel', 'áñ¿')]);
const L = { chicle: ['800 @px Onest', 74, 1.36], globo: ['800 @px Onest', 66, 1.26], grande: ['@px Bagel', 124, 1.12] };
export function pinta(x, W, H, l, t, { estilo = 'chicle', alto = .66, tam = 1, menta = false } = {}) {
  const b = l.find(b => t >= b.i && t < b.f); if (!b) return false;
  const u = Math.min(W, H * 9 / 16) / 1080, [fu, base, inter] = L[estilo] || L.chicle, vivo = menta ? '#B8F2DA' : '#FFA6D2', max = 880;
  const T = b.w.map((p, i) => { const q = estilo === 'grande' ? p[0].toLowerCase() : p[0]; return i === b.w.length - 1 ? limpia(q) : q; }); let act = b.w.findIndex((p, i) => t < (b.w[i + 1]?.[1] ?? Infinity));
  let s = base * tam, ren, an; const mide = () => { x.font = fu.replace('@', s); an = T.map(p => x.measureText(p).width); };
  const espacio = () => s * (estilo === 'chicle' ? .3 : .26);
  // Una línea si cabe; si no, dos parejas. Si una palabra sola no cabe, achica la letra.
  x.save(); for (let n = 0; n < 12; n++) { mide(); const e = espacio(), suma = (a, z) => an.slice(a, z).reduce((q, y) => q + y + e, -e); if (suma(0, T.length) <= max) { ren = [[0, T.length]]; break; } let m = Infinity; for (let i = 1; i < T.length; i++) { const q = Math.max(suma(0, i), suma(i, T.length)); if (q < m) { m = q; ren = [[0, i], [i, T.length]]; } } if (m <= max) break; ren ||= [[0, T.length]]; s *= .93; }
  const e = espacio(), li = s * inter, dt = t - b.i, k = dt < .16 ? .86 + .14 * (1 + 1.6 * Math.sin(Math.min(1, dt / .16) * Math.PI) * .35) * Math.min(1, dt / .1) : 1;
  x.translate(W / 2, H * alto); x.scale(u * k, u * k); x.textAlign = 'left'; x.textBaseline = 'alphabetic'; x.lineJoin = 'round';
  const anchos = ren.map(([a, z]) => an.slice(a, z).reduce((q, y) => q + y + e, -e)), Y = r => (r - (ren.length - 1) / 2) * li + s * .34;
  if (estilo === 'globo') { const w = Math.max(...anchos) + 84, h = ren.length * li + 40; x.fillStyle = vivo; x.beginPath(); x.roundRect(-w / 2, -h / 2, w, h, Math.min(58, h / 2)); x.fill(); x.strokeStyle = '#fff'; x.lineWidth = 9; x.lineCap = 'round'; x.beginPath(); x.arc(-w / 2 + 52, -h / 2 + 52, 33, 3.5, 4.5); x.stroke(); }
  for (const pasada of [0, 1]) ren.forEach(([a, z], r) => { let X = -anchos[r] / 2; for (let i = a; i < z; i++) { const on = i === act, y = Y(r);
    if (estilo === 'chicle') { if (!pasada) { if (on) { x.fillStyle = vivo; x.beginPath(); x.roundRect(X - s * .17, y - s * .9, an[i] + s * .34, s * 1.2, s * .36); x.fill(); } else { x.strokeStyle = '#3B0614'; x.lineWidth = s * .22; x.strokeText(T[i], X, y); } } else { x.fillStyle = on ? '#3B0614' : '#fff'; x.fillText(T[i], X, y); } }
    else if (estilo === 'globo') { if (pasada) { x.fillStyle = on ? '#C4102B' : '#3B0614'; x.fillText(T[i], X, y); } }
    else if (!pasada) { x.strokeStyle = '#3B0614'; x.lineWidth = s * .2; x.strokeText(T[i], X, y); } else { x.fillStyle = on ? vivo : '#fff'; x.fillText(T[i], X, y); }
    X += an[i] + e; } });
  x.restore(); return true;
}
