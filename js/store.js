import { GUIONES, REVENTO, VACIO } from './guiones.js';
import { quien, saluda } from './nombres.js';
import { ajusta } from './mueve.js';
const K = 'copucha.v1', KEY = 'copucha.clave';
export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
export const hoy = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, 0)}-${String(d.getDate()).padStart(2, 0)}`; };
export const suma = (f, n) => { const [a, m, d] = f.split('-').map(Number); return new Date(Date.UTC(a, m - 1, d + n)).toISOString().slice(0, 10); };
export const dias = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);
const copia = o => JSON.parse(JSON.stringify(o));
export const SERIES = { gran:'La gran copucha', revento:'Reventó', chiclito:'Chiclito' };
export const PASOS = [['historia','Historia'],['guion','Guion'],['fotos','Fotos'],['grabar','Grabar'],['subtitulos','Subtítulos'],['portada','Portada'],['publicar','Publicar']];
export const nuevo = (base, extra = {}) => ({ ...copia(base), id: base.id || uid(), fecha: '', hecho: {}, conf: {}, link: '', num: {}, ...extra });
export const deIdea = (i, fecha = '') => { const v = nuevo(VACIO, { id: 'i-' + i[0], titulo: i[1], pista: i[5], fecha }); v.bloques[0].x = i[2]; v.bloques[1].x = `${quien(S?.usuario).saludo} es la de…`; return v; };
const LISTO = g => ({ historia: true, guion: true, ...(g.bloques.every(b => b.img) ? { fotos: true } : {}), ...(g.fondo != null ? { portada: true } : {}) });
export const deGuion = (id, extra = {}) => { const g = GUIONES.find(g => g.id === id); if (!g) return; const v = nuevo(g, { hecho: LISTO(g), ...extra }); for (const b of v.bloques) b.x = saluda(b.x, S?.usuario); ajusta(v); return v; };
// [fecha, id, fija]: los de Viña no se mueven porque dependen del festival
// Una pelea cada viernes; el miércoles, algo más liviano. En las dos semanas de Viña manda el Festival.
const FECHAS = [['2027-01-04','betty'],['2027-01-06','titanic'],['2027-01-08','timbiriche'],['2027-01-11','r-1'],['2027-01-13','quico'],['2027-01-15','mekano'],['2027-01-20','shakira'],['2027-01-22','lindsayhilary'],['2027-01-27','floricienta'],['2027-01-29','prisioneros'],['2027-02-03','harrypotter'],['2027-02-05','britneyjustin'],['2027-02-10','piscinazo',1],['2027-02-12','casiangeles'],['2027-02-17','reik',1],['2027-02-19','pausini',1],['2027-02-20','monstruo',1],['2027-02-24','laley',1],['2027-02-26','jihyo',1],['2027-02-27','arjona',1],['2027-03-03','friends'],['2027-03-05','josejose'],['2027-03-10','pascal'],['2027-03-12','yingo'],['2027-03-17','monlaferte'],['2027-03-19','satc'],['2027-03-24','selena'],['2027-03-26','oasis']];
// Dónde estaban en el calendario anterior (v4) los que cambiaron de fecha.
const ANTES = { floricienta:'2027-01-08', shakira:'2027-01-13', quico:'2027-01-15', friends:'2027-01-20', pascal:'2027-01-22', monlaferte:'2027-01-27', selena:'2027-01-29', monstruo:'2027-02-12' };
const LUNES = ['2027-01-18','2027-01-25','2027-02-01','2027-02-08','2027-02-15','2027-02-22'];
const semilla = () => ({ v: 7, inicio: '2027-01-04', usuario: 'javicopucha', nombre: 'Javi', checks: {}, videos: [
  ...FECHAS.map(([f, id, fijo]) => deGuion(id, { fecha: f, fijo: !!fijo })),
  ...LUNES.map((f, n) => nuevo(REVENTO, { id: 'r-' + (n + 2), fecha: f, titulo: `Reventó: semana del ${+f.slice(8)} de ${f[6] === '1' ? 'enero' : 'febrero'}` }))] });
// Huella de los guiones de la primera versión: si el texto guardado calza, nadie lo tocó y se puede cambiar por el nuevo.
const V1 = {"betty":"dkkqj7","floricienta":"176295r","quico":"eonfru","pascal":"1se25nq","selena":"ttu9x6","pausini":"8lgae8","laley":"ivkixi","jihyo":"1dudmcz","arjona":"qy2ufx","titanic":"1pnx7h7","shakira":"18outzd","friends":"17o9dr9","monlaferte":"1qi1dbi","r-1":"11n760b"};
// Todas las versiones publicadas antes de los guiones largos (v6), por guion. «r» es la plantilla de Reventó.
const ANTERIORES = {"betty":"1v9su7d acqxwo yxsy6l","floricienta":"1l8rvys bbunvh ehyw8x","quico":"hj126g p9xd9c 1kdkrr8","pascal":"vn6cua 11b0yp1 l10w3c","selena":"tgwoxv 16rpzvh 19cg82s","britneyjustin":"jkkwo0 3jbdm7","monstruo":"1ler991 1uz0tr4 maf5xq a41e57","pausini":"930f3y mukgmy 1ylntby","laley":"a0frv6 fujq8c 1yoelu0","jihyo":"1avbsom 1yfng3r jcey5","arjona":"snd0ze qaz4yo 1ny2myr","titanic":"1jt7mrz 127t73f 1pnx7h7","shakira":"17pvdtj 1e86qft 18outzd","friends":"1c20gbd 540liy 17o9dr9","monlaferte":"1nbseec 1g3dzim 1qi1dbi","harrypotter":"7n89w1 1wmnbm","piscinazo":"12vu5bs lvt0m5 qy3f8l 126npri","reik":"z9ajex 1sdk8f9 1s7opws","r-1":"eiqm1z hxu780 8gnb27","timbiriche":"tk4o3","durcal":"nkr1l1","lindsayhilary":"1fvz00p","parispaz":"ayrnx3","prisioneros":"1crlc99","spice":"16kyf4e","dirtydancing":"11a0ccy","casiangeles":"1kme81","shakirantonio":"eotdqj","culkin":"63woga","bsb":"t80wx1","satc":"4eyl0o","charmed":"19ov4tw","taylorkaty":"1uh73as","oasis":"1nolxn8","fast":"bvtj89","josejose":"1chp79e","mekano":"3cdogp","laferteparte":"1mffuzd","yingo":"cnosp7","thalia":"s527kw","selenachris":"kednaq","rbd":"sa1w3x","mariabarrio":"122fipr","luismimariah":"tpabg1","bolocco":"10918pk","xuxa":"1x4osg1","luismi":"5xu6m3","damasgratis":"1qamuzp","31minutos":"tfcmvo","fraser":"16skdmb","matilda":"9tt93j","amy":"1gqpxsr","menudo":"56pm1r","zanessa":"az45ql","oreiro":"ofv7st","rosasalvaje":"1ka7zik","chucky":"1leg8en","rebeldeway":"1ln7ytn","violetta":"1gasx9a","rubi":"16w8vxl","parenttrap":"1143uf9","grease":"lj3o2q","r":"z2jt5z 11n760b"};
const huella = v => { let n = 5381; for (const c of v.bloques.map(b => b.x).join('|')) n = (n * 33 ^ c.codePointAt(0)) >>> 0; return n.toString(36); };
const renueva = (v, g) => ({ ...copia(g), fecha: v.fecha, fijo: v.fijo, link: v.link, num: v.num, conf: {}, hecho: { ...LISTO(g), ...v.hecho } });
// v6: guiones más largos, que presentan a cada persona, y fotos de los protagonistas. Cambia un guion solo si nadie lo editó, no está grabado ni publicado y no tiene fotos propias. Respeta fecha, portada, título y texto del post.
function alarga(v) {
  const r = /^r-[2-9]$/.test(v.id), g = r ? REVENTO : GUIONES.find(g => g.id === v.id);
  const suya = v.bloques.some(b => b.img && !b.img.g?.startsWith(`fotos/${v.id}-`));
  if (!g || v.hecho.publicar || v.hecho.grabar || suya || !(ANTERIORES[r ? 'r' : v.id] || '').split(' ').includes(huella({ bloques: v.bloques.map(b => ({ x: saluda(b.x, 'javicopucha') })) }))) return v;
  if (r) return { ...v, bloques: copia(g.bloques), portada: v.portada?.[1] === 'la semana en 2 minutos' ? [...g.portada] : v.portada };
  const n = renueva(v, g), i = n.bloques.findIndex(b => b.img?.g === v.bloques[v.fondo]?.img?.g);
  for (const k of ['titulo', 'portada', 'caption', 'tags', 'estilo', 'zoom', 'alto']) if (v[k] !== undefined) n[k] = v[k];
  n.fondo = v.fondo != null && i >= 0 ? i : g.fondo; ajusta(n);
  return n;
}
// v7: la menta queda solo para los Chiclitos. Cambia el color de la portada solo donde seguía el que venía de fábrica.
const MENTA = { parispaz:'menta', bsb:'menta', oasis:'menta', '31minutos':'menta', fraser:'menta', menudo:'menta', chucky:'menta', rebeldeway:'cereza', rubi:'cereza', grease:'cereza', violetta:'rosa' };
const menta = e => { for (const v of e.videos) if (!v.hecho.publicar && MENTA[v.id] && v.estilo === MENTA[v.id]) v.estilo = GUIONES.find(g => g.id === v.id)?.estilo || v.estilo; return { ...e, v: 7 }; };
const largos = e => { const videos = e.videos.map(alarga); for (const v of videos) if (!v.hecho.publicar) for (const b of v.bloques) b.x = saluda(b.x, e.usuario); return { ...e, v: 6, videos }; };
// v5: calendario con más peleas. Mueve solo lo que sigue en su fecha original y no está grabado ni publicado, y agrega las peleas que faltan.
function reordena(e) {
  const n = dias('2027-01-04', e.inicio || '2027-01-04') || 0, H = hoy(), corre = (f, fijo) => fijo ? f : suma(f, n), nuevas = [];
  const plan = FECHAS.map(([f, id, fijo]) => ({ id, f: corre(f, fijo), era: ANTES[id] && corre(ANTES[id], fijo) }));
  const sinFecha = ['timbiriche','mekano','lindsayhilary','prisioneros','casiangeles','josejose','yingo','satc','oasis'];
  for (const { id, f, era } of plan) {
    const v = e.videos.find(v => v.id === id), pelea = sinFecha.includes(id); if (f < H) continue;
    if (v) { if (!v.hecho.publicar && !v.hecho.grabar && (era && v.fecha === era || pelea && !v.fecha)) v.fecha = f; }
    else if (pelea) nuevas.push(deGuion(id, { fecha: f, fijo: false }));
  }
  for (const v of nuevas) for (const b of v.bloques) b.x = saluda(b.x, e.usuario);
  for (const v of e.videos) if (v.id === 'monstruo' && !v.hecho.publicar) for (const b of v.bloques) b.x = b.x.replace('En diez días el Monstruo despierta', 'En unos días el Monstruo despierta');
  return { ...e, v: 5, videos: [...e.videos, ...nuevas] };
}
function alDia(e) {
  if (e.v >= 7) return e;
  if (e.v >= 6) return menta(e);
  if (e.v >= 5) return alDia(largos(e));
  if (e.v >= 3) return alDia(reordena(e));
  if (!(e.v >= 2)) e.videos = e.videos.map(v => {
    const g = GUIONES.find(g => g.id === v.id || 'i-' + g.id === v.id), vacio = v.id.startsWith('i-') && v.bloques.slice(2).every(b => !b.x.trim());
    return g && !v.hecho.publicar && (vacio || huella(v) === V1[v.id]) ? renueva(v, g) : { datos: [], ojo: [], ...v };
  });
  // v3: el nombre definitivo es @javicopucha
  for (const v of e.videos) if (!v.hecho.publicar) for (const b of v.bloques) b.x = saluda(b.x, 'javicopucha');
  return alDia({ ...e, v: 3, usuario: 'javicopucha', nombre: e.nombre || 'Javi' });
}
// Las ideas que se abrieron cuando aún no tenían guion reciben el suyo. Lo que ya se escribió ahí no se toca.
function llena(e) {
  e.videos = e.videos.flatMap(v => {
    const g = v.id.startsWith('i-') && GUIONES.find(g => 'i-' + g.id === v.id);
    if (!g || v.hecho.publicar || v.fuentes?.length || v.bloques.slice(2).some(b => b.x.trim() || b.img)) return [v];
    if (e.videos.some(o => o.id === g.id)) return [];
    const n = renueva(v, g); for (const b of n.bloques) b.x = saluda(b.x, e.usuario); return [n];
  });
  return e;
}
let S; try { S = JSON.parse(localStorage.getItem(K)); } catch {}
S = S?.videos ? llena(alDia(S)) : semilla();
let malo = false, reloj;
export const estado = () => S;
export function guarda(ya) { clearTimeout(reloj); const g = () => { try { localStorage.setItem(K, JSON.stringify(S)); malo = false; } catch { if (!malo) dispatchEvent(new CustomEvent('sin-espacio')); malo = true; } }; ya ? g() : reloj = setTimeout(g, 250); }
addEventListener('pagehide', () => guarda(true));
export const video = id => S.videos.find(v => v.id === id);
export const avance = v => v.hecho.publicar ? 1 : PASOS.filter(([p]) => v.hecho[p]).length / PASOS.length;
export const porFecha = () => [...S.videos].sort((a, b) => (a.fecha || '9').localeCompare(b.fecha || '9'));
export const palabras = t => (t.match(/[\p{L}\d]+/gu) || []).length;
export const segundos = v => Math.round(v.bloques.reduce((n, b) => n + palabras(b.x), 0) / 210 * 60);
export function importa(j) { const d = JSON.parse(j); if (!Array.isArray(d.videos) || !d.videos.every(v => typeof v.id === 'string' && Array.isArray(v.bloques) && v.hecho)) throw new Error('Ese archivo no es un respaldo de esta plataforma.'); S = llena(alDia({ ...semilla(), ...d, v: d.v || 1 })); guarda(true); }
export const reinicia = () => { S = semilla(); guarda(true); };
export const clave = { get: () => { try { return localStorage.getItem(KEY) || ''; } catch { return ''; } }, set: k => k ? localStorage.setItem(KEY, k) : localStorage.removeItem(KEY) };

// Cambia el nombre de la cuenta y el saludo de los videos que faltan por publicar.
export function llamate(u) { S.usuario = u; for (const v of S.videos) if (!v.hecho.publicar) for (const b of v.bloques) b.x = saluda(b.x, u); guarda(true); }
// Guiones que llegan después (data/semana.json): reemplazan solo a los que siguen con espacios por completar.
export function recibe(l) { let n = 0; for (const g of Array.isArray(l) ? l : []) { const i = S.videos.findIndex(v => v.id === g?.id); if (i < 0 || !Array.isArray(g.bloques) || S.videos[i].hecho.publicar || !S.videos[i].bloques.some(b => /\[/.test(b.x))) continue; S.videos[i] = renueva(S.videos[i], { otros: [], fuentes: [], datos: [], ojo: [], revisar: [], ...g }); n++; } if (n) { llamate(S.usuario); } return n; }
export const original = v => { const g = GUIONES.find(g => g.id === v.id); if (!g) return g; const de = deGuion(v.id, { fecha: v.fecha }); return de.bloques.map(b => b.x).join() !== v.bloques.map(b => b.x).join() ? g : null; };
export const restaura = v => { Object.assign(v, renueva(v, GUIONES.find(g => g.id === v.id)), { hecho: LISTO(GUIONES.find(g => g.id === v.id)) }); ajusta(v); llamate(S.usuario); };
