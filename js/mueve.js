import { PELEAS } from './ideas.js';
// Reglas del calendario. Todo trabaja con fechas 'AAAA-MM-DD' y no toca la pantalla, para poder probarlo aparte.
const t = f => Date.parse(f + 'T00:00:00Z'), mas = (f, n) => new Date(t(f) + n * 864e5).toISOString().slice(0, 10);
export const lunesDe = f => mas(f, -((new Date(t(f)).getUTCDay() + 6) % 7));
export const resumen = v => v.serie === 'revento';
// Las que no se corren solas: las del Festival, el resumen de los lunes y lo que ya está grabado o publicado.
export const quieta = v => v.fijo || resumen(v) || v.hecho.grabar || v.hecho.publicar;
const tipo = v => PELEAS.has(v.id);

// Frases que solo sirven un día. Si la historia sale otro día, se cambia por la segunda, y si vuelve, por la primera.
export const FRASES = {
  'r-1':{ dias:['2027-01-08','2027-01-09','2027-01-10','2027-01-11','2027-01-12','2027-01-13'], frases:[['Y el próximo lunes, lo que explotó esta semana.','Y los lunes, lo que explotó en la semana.']] },
  piscinazo:{ dias:['2027-02-08','2027-02-09','2027-02-10','2027-02-11'], frases:[['En dos semanas hay reina nueva, y alguien va a estar mirando esa piscina con susto. ¿A quién quieres ver tirándose este año?','Cada febrero hay reina nueva, y alguien que mira esa piscina con susto. ¿A quién quieres ver tirándose la próxima vez?']] },
  reik:{ dias:['2027-02-16','2027-02-17','2027-02-18','2027-02-19','2027-02-20'], frases:[['El próximo martes Reik está anunciado en Viña. Y cuando suene esa canción, la Quinta completa va a saber para quién era.','Así que la próxima vez que suene esa canción, ya vas a saber para quién era.']] },
  pausini:{ dias:['2027-02-16','2027-02-17','2027-02-18','2027-02-19','2027-02-20','2027-02-21'], frases:[['Laura Pausini abre el Festival de Viña este lunes 22 de febrero, por tercera vez. Un día antes de que se cumplan treinta y cuatro años de esa noche en Sanremo. Así que canta fuerte.','Han pasado más de treinta años de esa noche en Sanremo, y todavía la gente la canta con los ojos cerrados. Así que canta fuerte.']] },
  monstruo:{ dias:['2027-02-15','2027-02-16','2027-02-17','2027-02-18','2027-02-19','2027-02-20','2027-02-21'], frases:[['En unos días el Monstruo despierta de nuevo.','Y cada febrero el Monstruo despierta de nuevo.']] },
  laley:{ dias:['2027-02-22','2027-02-23','2027-02-24'], frases:[['Y este jueves están anunciados para la noche chilena de Viña. La misma Quinta donde mostraron Invisible,','Acuérdate de esto: en la Quinta Vergara mostraron Invisible,'],['Mira bien ese escenario:','La próxima vez que los veas, mira bien el escenario:']] },
  jihyo:{ dias:['2027-02-26'], frases:[['la líder de TWICE, que canta hoy en Viña.','la líder de TWICE, uno de los grupos de K-pop más grandes del mundo.'],['Así que si hoy ves el Festival y te preguntas','Así que si la ves cantar y te preguntas'],['Veintiún años de entrenamiento, y su primera noche en Viña es esta.','Son veintiún años en la misma empresa.']] },
  arjona:{ dias:['2027-02-27'], frases:[['Hoy se cumplen diecisiete años, y hoy también termina Viña.','Han pasado diecisiete años.']] },
};
export function ajusta(v) {
  const r = FRASES[v.id]; if (!r) return [];
  const enSuDia = r.dias.includes(v.fecha), cambios = [];
  for (const [con, sin] of r.frases) { const [de, a] = enSuDia ? [sin, con] : [con, sin]; for (const b of v.bloques) if (b.x.includes(de)) { b.x = b.x.replace(de, a); cambios.push(a); } }
  return cambios;
}

// Lleva una historia al día pedido y acomoda las demás. Devuelve { mal } si no se puede, o { corridas, texto }.
// Las peleas se corren por los días de pelea y las demás por los suyos, así el viernes sigue siendo de pelea.
export function mueve(videos, v, f, hoy) {
  const antes = v.fecha || '';
  if (f === antes) return { mal: 'Ya está ese día.' };
  if (v.hecho.publicar) return { mal: 'Esa ya la publicaste.' };
  if (f && f < hoy) return { mal: 'Ese día ya pasó. Elige uno de hoy en adelante.' };
  if (f && resumen(v) && v.id !== 'r-1' && lunesDe(f) !== lunesDe(antes || f)) return { mal: 'Reventó cuenta las noticias de su semana. Lo puedes cambiar de día, pero no de semana.' };
  const otras = videos.filter(o => o !== v && o.fecha), ahi = f && otras.filter(o => o.fecha === f), fija = f && ahi.find(quieta), sale = f && ahi.find(o => !quieta(o));
  if (fija) return { mal: `Ese día está «${fija.titulo}», ${fija.hecho.publicar ? 'que ya se publicó' : fija.hecho.grabar ? 'que ya grabaste' : resumen(fija) ? 'el resumen de los lunes' : 'que depende del Festival de Viña'}. Elige otro.` };
  const cola = (clase, desde, hasta) => otras.filter(o => !quieta(o) && o !== sale && tipo(o) === clase && o.fecha >= hoy && o.fecha > desde && o.fecha < hasta).sort((a, b) => a.fecha.localeCompare(b.fecha));
  const pasos = [];
  if (sale) {
    const era = antes >= hoy ? antes : '', atras = era && era < f, fila = [sale, ...(atras ? cola(tipo(sale), era, f).reverse() : cola(tipo(sale), f, era || '9'))];
    let fin = era; if (!fin) { fin = mas(fila.at(-1).fecha, 7); while (otras.some(o => o.fecha === fin)) fin = mas(fin, 7); }
    fila.forEach((o, i) => pasos.push([o, fila[i + 1]?.fecha || fin]));
  } else if (antes && antes >= hoy && !quieta(v) && (!f || lunesDe(f) !== lunesDe(antes))) {
    let hueco = antes; for (const o of cola(tipo(v), antes, f && f > antes ? f : '9')) { pasos.push([o, hueco]); hueco = o.fecha; }
  }
  v.fecha = f; const corridas = pasos.map(([o, n]) => { const de = o.fecha; o.fecha = n; return { v: o, de, a: n }; });
  const texto = ajusta(v); for (const c of corridas) ajusta(c.v);
  return { corridas, texto };
}
// El primer día en que se puede hacer: el de la próxima historia que se deje correr.
export const pronto = (videos, v, hoy) => videos.filter(o => o !== v && o.fecha > hoy && !quieta(o)).map(o => o.fecha).sort()[0] || mas(hoy, 1);
