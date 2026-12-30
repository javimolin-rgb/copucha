// Actualiza data/radar.json (de qué se habla hoy) y data/fotos.json (fotos libres para cada guion).
// Lo corre GitHub Actions cada mañana. A mano: node scripts/actualizar.mjs
import { readFile, writeFile } from 'node:fs/promises';
import { GUIONES } from '../js/guiones.js';
import { buscarFotos } from '../js/fotos.js';
const espera = ms => new Promise(r => setTimeout(r, ms));
const UA = { 'User-Agent': 'photo-news-fetcher/1.0' };
const pide = async u => { const r = await fetch(u, { headers: UA, signal: AbortSignal.timeout(20000) }); if (!r.ok) throw new Error(`${r.status} ${u}`); return r; };
const limpio = s => (s || '').replace(/<!\[CDATA\[|\]\]>/g, '').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&#39;|&apos;/g,"'").replace(/&amp;/g,'&').trim();
const tag = (x, t) => limpio(x.match(new RegExp(`<${t}[^>]*>([\\s\\S]*?)</${t}>`))?.[1]);
const items = xml => xml.match(/<item>[\s\S]*?<\/item>/g) || [];

async function noticias(q, tema) {
  const xml = await (await pide(`https://news.google.com/rss/search?q=${encodeURIComponent(q + ' when:3d')}&hl=es-419&gl=CL&ceid=CL:es-419`)).text();
  return items(xml).slice(0, 14).map(i => { const medio = tag(i, 'source'); return { tema, t: tag(i, 'title').replace(` - ${medio}`, ''), medio, u: tag(i, 'link'), f: new Date(tag(i, 'pubDate')).toISOString() }; });
}
async function tendencias(geo) {
  const xml = await (await pide(`https://trends.google.com/trending/rss?geo=${geo}`)).text();
  return items(xml).slice(0, 15).map(i => ({ t: tag(i, 'title'), n: tag(i, 'ht:approx_traffic'), nota: tag(i, 'ht:news_item_title'), u: tag(i, 'ht:news_item_url') }));
}
async function wikipedia() {
  for (let d = 1; d < 4; d++) {
    const f = new Date(Date.now() - d * 864e5).toISOString().slice(0, 10).replaceAll('-', '/');
    try {
      const j = await (await pide(`https://wikimedia.org/api/rest_v1/metrics/pageviews/top/es.wikipedia/all-access/${f}`)).json();
      return j.items[0].articles.filter(a => !/^(Wikipedia:|Especial:|Portada|Archivo:|Ayuda:|Usuario:|Portal:|Anexo:|\.|Cookie)/.test(a.article)).slice(0, 30).map(a => ({ t: a.article.replaceAll('_', ' '), n: a.views, u: 'https://es.wikipedia.org/wiki/' + encodeURIComponent(a.article) }));
    } catch (e) { console.warn(e.message); }
  }
  throw new Error('Wikipedia no respondió');
}
const lee = async f => { try { return JSON.parse(await readFile(f, 'utf8')); } catch { return {}; } };
const viejo = await lee('data/radar.json');
const intenta = async (p, antes) => { try { const r = await p; return r.length ? r : antes || []; } catch (e) { console.warn('sin datos:', e.message); return antes || []; } };
const grupos = await Promise.all([
  ['farándula famosos', 'Farándula'], ['celebridades pareja OR ruptura OR boda', 'Parejas'], ['cantante OR banda gira estreno', 'Música'],
  ['serie OR teleserie elenco reencuentro OR aniversario', 'Series'], ['"Festival de Viña" 2027', 'Viña'] ].map(([q, t]) => intenta(noticias(q, t), viejo.noticias?.filter(n => n.tema === t))));
const vistos = new Set();
const radar = { fecha: new Date().toISOString(), noticias: grupos.flat().filter(n => !vistos.has(n.t) && vistos.add(n.t)), tendencias: await intenta(tendencias('CL'), viejo.tendencias), wikipedia: await intenta(wikipedia(), viejo.wikipedia) };
await writeFile('data/radar.json', JSON.stringify(radar, null, 0));
console.log('radar', radar.noticias.length, radar.tendencias.length, radar.wikipedia.length);

if (!process.argv.includes('--sin-fotos')) {
  const fotos = await lee('data/fotos.json'); let fallas = 0;
  const pedidas = [...new Set(GUIONES.flatMap(g => g.bloques.map(b => b.f)).filter(Boolean))];
  const fin = Date.now() + 13 * 60e3; // lo que no alcance hoy queda para mañana. Si solo falla Openverse, se sigue de largo
  for (const q of pedidas) {
    if (fotos[q]?.length) continue;
    while (Date.now() < fin && fallas < 6) {
      try { fotos[q] = (await buscarFotos(q, UA)).slice(0, 16); fallas = 0; break; } catch (e) { console.warn(q, e.message); if (!e.message.includes('Wikimedia')) break; fallas++; await espera(30e3); }
    }
    await espera(2500);
    if (Date.now() > fin || fallas > 5) break;
  }
  await writeFile('data/fotos.json', JSON.stringify(fotos));
  console.log('fotos', Object.values(fotos).filter(f => f.length).length, 'de', pedidas.length);
}
