// Revisa un guion de Reventó, le pone fotos con licencia libre y lo deja en data/semana.json, de donde la plataforma lo carga sola.
// Uso: node scripts/semana.mjs borrador.json [--revisar]   (con --revisar solo comprueba, no guarda)
// Para ver qué fotos hay: node scripts/semana.mjs --fotos "nombre"
// En cada bloque, "f" es la búsqueda de foto y "n" (opcional) cuál resultado usar, desde 0.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { buscarFotos } from '../js/fotos.js';
import { espera, versiones, baja } from './foto.mjs';
const LUNES = { 'r-2':'2027-01-18', 'r-3':'2027-01-25', 'r-4':'2027-02-01', 'r-5':'2027-02-08', 'r-6':'2027-02-15', 'r-7':'2027-02-22' };
if (process.argv[2] === '--fotos') { (await buscarFotos(process.argv[3])).filter(y => !/NC|ND/.test(y.l)).forEach((y, i) => console.log(i, y.t, '|', y.a, '|', y.p)); process.exit(); }
const [archivo, solo] = process.argv.slice(2), g = JSON.parse(readFileSync(archivo, 'utf8')), mal = [], palabras = t => (t.match(/[\p{L}\d]+/gu) || []).length;
const pide = (c, m) => c || mal.push(m), lleno = x => typeof x === 'string' && x.trim();
pide(LUNES[g.id], 'id tiene que ser uno de ' + Object.keys(LUNES).join(', ')); pide(g.serie === 'revento', 'serie tiene que ser "revento"');
for (const k of ['titulo', 'caption', 'tags']) pide(lleno(g[k]), 'falta ' + k);
pide(Array.isArray(g.portada) && g.portada.length === 2 && g.portada.every(lleno), 'portada son dos textos');
const b = Array.isArray(g.bloques) ? g.bloques : [], t = b.map(x => x.x).join(' '), n = palabras(t);
pide(b.length >= 10 && b.length <= 16, 'van de 10 a 16 bloques'); pide(b.every(x => lleno(x.t) && lleno(x.x) && lleno(x.f)), 'cada bloque lleva t, x y f');
pide(n >= 520 && n <= 680, `el guion tiene ${n} palabras; van de 520 a 680`); pide(!/\[/.test(t), 'quedan corchetes por completar');
pide(b[0]?.t === 'Gancho' && /\?/.test(b[0].x) && palabras(b[0].x) <= 42, 'parte con un Gancho en pregunta, de hasta 42 palabras'); pide(b.at(-1)?.t === 'Cierre' && /\?/.test(b.at(-1).x), 'termina con un Cierre en pregunta');
pide(b.some(x => x.t === 'Pop'), 'falta el Pop'); for (const x of b) pide(palabras(x.x) <= 65, 'bloque muy largo: ' + x.x?.slice(0, 40));
const f = Array.isArray(g.fuentes) ? g.fuentes : [], d = Array.isArray(g.datos) ? g.datos : [];
pide(f.length >= 8 && f.every(x => lleno(x[0]) && /^https:\/\//.test(x[1])), 'van al menos 8 fuentes (dos por noticia), con nombre y link https'); pide(new Set(f.map(x => x[1])).size === f.length, 'hay fuentes repetidas');
pide(d.length >= 8 && d.every(x => lleno(x[0]) && Number.isInteger(x[1]) && f[x[1]]), 'van al menos 8 datos, cada uno con el número de su fuente'); pide(Array.isArray(g.ojo), 'ojo es una lista');
if (mal.length) { console.error('Falta arreglar:\n- ' + mal.join('\n- ')); process.exit(1); }
const S = JSON.parse(readFileSync('data/semana.json', 'utf8'));
if (S.some(x => x.id === g.id)) console.log('Ojo: ya había un guion para ' + g.id + '. Se reemplaza en el archivo, pero quien ya lo cargó conserva el anterior.');
console.log(`Texto en orden: ${n} palabras, ${Math.round(n / 3.5)} segundos. Sale el ${LUNES[g.id]}.`); if (solo) process.exit();
mkdirSync('fotos/m', { recursive: true }); const usadas = new Set, sin = [];
for (const [i, x] of b.entries()) {
  let r = []; for (let v = 0; v < 4 && !r.length; v++) { try { r = await buscarFotos(x.f); if (!r.length) break; } catch (e) { console.warn(x.f, e.message); await espera(8000); } }
  r = r.filter(y => !/NC|ND/.test(y.l)); const y = r[x.n || 0] && !usadas.has(r[x.n || 0].p) ? r[x.n || 0] : r.find(y => !usadas.has(y.p)); delete x.n;
  const a = `${g.id}-${i + 1}.jpg`, o = y?.g.replace(/\?utm_.*$/, '');
  if (y && await baja('fotos/' + a, versiones(o, [960, 500])) && await baja('fotos/m/' + a, versiones(o, [330]))) { usadas.add(y.p); x.img = { m: 'fotos/m/' + a, g: 'fotos/' + a, o, p: y.p, a: y.a, l: y.l, t: y.t }; console.log(i + 1, x.f, '→', y.t); } else sin.push(x.f);
  await espera(800);
}
g.fondo ??= b.findIndex(x => x.img); if (g.fondo < 0) delete g.fondo;
writeFileSync('data/semana.json', JSON.stringify([...S.filter(x => x.id !== g.id), g], null, 1) + '\n');
console.log(sin.length ? 'Sin foto (cambia la búsqueda y repite): ' + sin.join(', ') : 'Todas con foto. Míralas antes de subir: fotos/' + g.id + '-*.jpg');
