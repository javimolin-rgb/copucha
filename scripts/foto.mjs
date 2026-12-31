// Baja una foto probando varios tamaños. La usan bajar-fotos.mjs y semana.mjs
import { writeFile } from 'node:fs/promises';
export const espera = ms => new Promise(r => setTimeout(r, ms));
export const versiones = (u, anchos) => { const m = u.match(/^https:\/\/(?:upload|thumb)\.wikimedia\.org\/wikipedia\/commons\/(?:thumb\/)?(\w\/\w\w)\/([^/]+)/); return m ? [...anchos.map(w => `https://upload.wikimedia.org/wikipedia/commons/thumb/${m[1]}/${m[2]}/${w}px-${m[2]}`), `https://upload.wikimedia.org/wikipedia/commons/${m[1]}/${m[2]}`] : [u]; };
export async function baja(archivo, urls) {
  for (let v = 0; v < 3; v++) { for (const u of urls) { try { const r = await fetch(u, { headers: { 'User-Agent': 'photo-news-fetcher/1.0' }, signal: AbortSignal.timeout(25000) }); if (r.ok) { await writeFile(archivo, Buffer.from(await r.arrayBuffer())); return true; } if (r.status === 429) await espera(Math.min(+r.headers.get('retry-after') || 3, 20) * 1000 + 500); } catch (e) { console.warn(e.message); } } await espera(6000); }
  console.warn('no se pudo', archivo);
}
