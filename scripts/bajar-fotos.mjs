// Guarda en fotos/ las fotos elegidas en js/elegidas.js que todavía no estén. A mano: node scripts/bajar-fotos.mjs
import { existsSync, mkdirSync } from 'node:fs';
import { ELEGIDAS } from '../js/elegidas.js';
import { espera, versiones, baja } from './foto.mjs';
mkdirSync('fotos/m', { recursive: true });
const fin = Date.now() + 14 * 60e3; let n = 0, faltan = 0;
// Primero todas las grandes; las miniaturas pueden esperar.
const fotos = Object.values(ELEGIDAS).flatMap(e => e.f);
for (const [a, u, w] of [...fotos.map(f => [f.g, f.o, [960, 500]]), ...fotos.map(f => [f.m, f.o, [330]])]) {
  if (existsSync(a)) continue; if (Date.now() > fin) { faltan++; continue; }
  await baja(a, versiones(u, w)) ? n++ : faltan++; await espera(500);
}
console.log('guardadas', n, 'faltan', faltan);
