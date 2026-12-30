// Guarda en fotos/ las fotos elegidas en js/elegidas.js que todavía no estén. A mano: node scripts/bajar-fotos.mjs
import { existsSync, mkdirSync } from 'node:fs';
import { writeFile } from 'node:fs/promises';
import { ELEGIDAS } from '../js/elegidas.js';
const espera = ms => new Promise(r => setTimeout(r, ms));
const versiones = (u, anchos) => { const m = u.match(/^https:\/\/(?:upload|thumb)\.wikimedia\.org\/wikipedia\/commons\/(?:thumb\/)?(\w\/\w\w)\/([^/]+)/); return m ? [...anchos.map(w => `https://upload.wikimedia.org/wikipedia/commons/thumb/${m[1]}/${m[2]}/${w}px-${m[2]}`), `https://upload.wikimedia.org/wikipedia/commons/${m[1]}/${m[2]}`] : [u]; };
async function baja(archivo, urls) {
  for (let v = 0; v < 3; v++) { for (const u of urls) { try { const r = await fetch(u, { headers: { 'User-Agent': 'photo-news-fetcher/1.0' }, signal: AbortSignal.timeout(25000) }); if (r.ok) { await writeFile(archivo, Buffer.from(await r.arrayBuffer())); return true; } if (r.status === 429) await espera(2500); } catch (e) { console.warn(e.message); } } await espera(6000); }
  console.warn('no se pudo', archivo);
}
mkdirSync('fotos/m', { recursive: true });
const fin = Date.now() + 14 * 60e3; let n = 0, faltan = 0;
// Primero todas las grandes; las miniaturas pueden esperar.
const fotos = Object.values(ELEGIDAS).flatMap(e => e.f);
for (const [a, u, w] of [...fotos.map(f => [f.g, f.o, [960, 500]]), ...fotos.map(f => [f.m, f.o, [330]])]) {
  if (existsSync(a)) continue; if (Date.now() > fin) { faltan++; continue; }
  await baja(a, versiones(u, w)) ? n++ : faltan++; await espera(500);
}
console.log('guardadas', n, 'faltan', faltan);
