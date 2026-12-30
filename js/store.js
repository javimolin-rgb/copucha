import { GUIONES, REVENTO, VACIO } from './guiones.js';
import { IDEAS } from './ideas.js';
const K = 'copucha.v1', KEY = 'copucha.clave';
export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const copia = o => JSON.parse(JSON.stringify(o));
export const SERIES = { gran:'La gran copucha', revento:'Reventó', chiclito:'Chiclito' };
export const PASOS = [['historia','Historia'],['guion','Guion'],['fotos','Fotos'],['grabar','Grabar'],['portada','Portada'],['publicar','Publicar']];
export const nuevo = (base, extra = {}) => ({ ...copia(base), id: base.id || uid(), fecha: '', hecho: {}, conf: {}, link: '', num: {}, ...extra });
export const deIdea = (i, fecha = '') => { const v = nuevo(VACIO, { id: 'i-' + i[0], titulo: i[1], pista: i[5], fecha }); v.bloques[0].x = i[2]; v.bloques[1].x = 'Esto es Copucha Pop, y hoy la copucha es…'; return v; };
// [fecha, id] — los de Viña van fijos porque dependen del festival
const FECHAS = [['2027-01-04','betty'],['2027-01-06','titanic'],['2027-01-08','floricienta'],['2027-01-13','shakira'],['2027-01-15','quico'],['2027-01-20','friends'],['2027-01-22','pascal'],['2027-01-27','monlaferte'],['2027-01-29','selena'],['2027-02-19','pausini',1],['2027-02-24','laley',1],['2027-02-26','jihyo',1],['2027-02-27','arjona',1]];
const PENDIENTES = [['2027-02-03','harrypotter'],['2027-02-05','britneyjustin'],['2027-02-10','piscinazo',1],['2027-02-12','monstruo',1],['2027-02-17','reik',1]];
const LUNES = ['2027-01-11','2027-01-18','2027-01-25','2027-02-01','2027-02-08','2027-02-15','2027-02-22'];
function semilla() {
  const v = [...FECHAS.map(([f, id, fijo]) => nuevo(GUIONES.find(g => g.id === id), { fecha: f, fijo: !!fijo })),
    ...PENDIENTES.map(([f, id, fijo]) => ({ ...deIdea(IDEAS.find(i => i[0] === id), f), fijo: !!fijo })),
    ...LUNES.map((f, n) => nuevo(REVENTO, { id: 'r-' + (n + 1), fecha: f, titulo: `Reventó: semana del ${+f.slice(8)} de ${f[6] === '1' ? 'enero' : 'febrero'}` }))];
  return { v: 1, inicio: '2027-01-04', usuario: 'copuchapop', videos: v, checks: {} };
}
let S; try { S = JSON.parse(localStorage.getItem(K)); } catch {}
if (!S?.videos) S = semilla();
let malo = false, reloj;
export const estado = () => S;
export function guarda(ya) { clearTimeout(reloj); const g = () => { try { localStorage.setItem(K, JSON.stringify(S)); malo = false; } catch { if (!malo) dispatchEvent(new CustomEvent('sin-espacio')); malo = true; } }; ya ? g() : reloj = setTimeout(g, 250); }
addEventListener('pagehide', () => guarda(true));
export const video = id => S.videos.find(v => v.id === id);
export const avance = v => v.hecho.publicar ? 1 : PASOS.filter(([p]) => v.hecho[p]).length / PASOS.length;
export const porFecha = () => [...S.videos].sort((a, b) => (a.fecha || '9').localeCompare(b.fecha || '9'));
export const palabras = t => (t.match(/[\p{L}\d]+/gu) || []).length;
export const segundos = v => Math.round(v.bloques.reduce((n, b) => n + palabras(b.x), 0) / 210 * 60);
export const hoy = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, 0)}-${String(d.getDate()).padStart(2, 0)}`; };
export const suma = (f, n) => { const [a, m, d] = f.split('-').map(Number); return new Date(Date.UTC(a, m - 1, d + n)).toISOString().slice(0, 10); };
export const dias = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);
export function importa(j) { const d = JSON.parse(j); if (!Array.isArray(d.videos) || !d.videos.every(v => typeof v.id === 'string' && Array.isArray(v.bloques) && v.hecho)) throw new Error('Ese archivo no es un respaldo de Copucha Pop.'); S = { ...semilla(), ...d }; guarda(true); }
export const reinicia = () => { S = semilla(); guarda(true); };
export const clave = { get: () => { try { return localStorage.getItem(KEY) || ''; } catch { return ''; } }, set: k => k ? localStorage.setItem(KEY, k) : localStorage.removeItem(KEY) };
