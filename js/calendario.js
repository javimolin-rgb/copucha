import { h, fecha, aviso } from './util.js';
import { estado, guarda, porFecha, video, deGuion, hoy, suma, dias, segundos, SERIES } from './store.js';
import { GUIONES } from './guiones.js';
import { PELEAS } from './ideas.js';
import { mueve, quieta, resumen, pronto, lunesDe } from './mueve.js';
const MES = ['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'], DIA = ['lun','mar','mié','jue','vie','sáb','dom'];
// Nombre corto, para que quepa en la celda del teléfono.
const CORTO = { betty:'Betty', titanic:'Titanic', timbiriche:'Paulina y Thalía', 'r-1':'Reventó 2026', quico:'Quico', mekano:'Mekano y Rojo', shakira:'Shakira', lindsayhilary:'Lindsay y Hilary', floricienta:'Flori', prisioneros:'Los Prisio­neros', harrypotter:'Harry Potter', britneyjustin:'Britney y Justin', piscinazo:'El pisci­nazo', casiangeles:'Casi Ángeles', reik:'Reik', pausini:'Laura Pausini', monstruo:'El Mons­truo', laley:'La Ley', jihyo:'Jihyo', arjona:'Arjona', friends:'Friends', josejose:'José José', pascal:'Pedro Pascal', yingo:'Yingo y Calle 7', monlaferte:'Mon Laferte', satc:'Sex and the City', selena:'Selena', oasis:'Oasis', durcal:'Rocío Dúrcal', parispaz:'Paris y Nicole', spice:'Spice Girls', dirtydancing:'Dirty Dancing', shakirantonio:'Shakira y De la Rúa', culkin:'Macaulay Culkin', bsb:'BSB y NSYNC', charmed:'Hechi­ceras', taylorkaty:'Taylor y Katy', fast:'Vin y La Roca', laferteparte:'Gran Rojo', thalia:'Thalía', selenachris:'Selena y Chris', rbd:'RBD', mariabarrio:'Soraya', luismimariah:'Luismi y Mariah', bolocco:'Cecilia Bolocco', xuxa:'Xuxa', luismi:'Luis Miguel', damasgratis:'Damas Gratis', '31minutos':'31 Minutos', fraser:'Brendan Fraser', matilda:'Matilda', amy:'Amy Wine­house', menudo:'Menudo', zanessa:'Zac y Vanessa', oreiro:'Natalia Oreiro', rosasalvaje:'Verónica Castro', chucky:'La niña de El aro', rebeldeway:'Rebelde Way', violetta:'Violetta', rubi:'Rubí', parenttrap:'Juego de gemelas', grease:'Grease' };
const corto = v => CORTO[v.id] || (resumen(v) ? 'Reventó' : v.titulo || 'Sin título');
let elegida = null, dicho = null, previa = null, busca = '';
const cual = id => video(id) || (id && GUIONES.find(g => g.id === id));
const foto = v => { const b = v.bloques?.find(b => b.img?.m || b.img?.g)?.img; return b ? `<img src="${h(b.m || b.g)}" alt="" loading="lazy">` : '<i class="sinfoto"></i>'; };
const largo = v => { const s = segundos(v); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, 0)}`; };
const etiqueta = v => v.hecho?.publicar ? 'Publicada' : v.hecho?.grabar ? 'Grabada' : v.fijo ? 'Festival' : PELEAS.has(v.id) ? 'Pelea' : resumen(v) ? 'Reventó' : '';
const ficha = v => `<button class="cal-v ${h(v.serie)}${v.hecho.publicar ? ' ya' : ''}${elegida === v.id ? ' sel' : ''}" data-a="elige" data-t="${h(v.id)}" draggable="${!v.hecho.publicar}" aria-pressed="${elegida === v.id}" aria-label="${h(v.titulo)}, ${fecha(v.fecha)}">${foto(v)}<span><small>${etiqueta(v)}</small><b class="tl">${h(v.titulo || 'Sin título')}</b><b class="tc" aria-hidden="true">${h(corto(v))}</b></span></button>`;
const panel = () => {
  const v = cual(elegida), P = c => `<div class="cal-p" role="region" aria-live="polite" aria-label="Mover historia">${c}</div>`;
  if (dicho) return P(`<div class="crece"><b>${h(dicho.t)}</b>${dicho.l.length ? `<details><summary>${dicho.l.length === 1 ? 'Se corrió 1 más' : `Se corrieron ${dicho.l.length} más`} para que calce</summary><ul>${dicho.l.map(x => `<li>${h(x)}</li>`).join('')}</ul></details>` : ''}${dicho.x ? `<p class="s">${h(dicho.x)}</p>` : ''}</div><div class="fila"><a class="b" href="#/video/${h(dicho.id)}">Abrir guion</a><button class="b c" data-a="deshace">Deshacer</button><button class="b t" data-a="suelta">Listo</button></div>`);
  if (!v) return '';
  const est = v.fecha !== undefined, p = pronto(estado().videos, v, hoy());
  return P(`<div class="crece"><b>${h(v.titulo)}</b><p class="s">${est && v.fecha ? `Ahora está el ${fecha(v.fecha)}.` : 'Todavía no tiene fecha.'} ${v.hecho?.publicar ? 'Ya la publicaste.' : 'Toca el día donde la quieres.'}</p></div><div class="fila">${v.hecho?.publicar || v.fecha && v.fecha <= p ? '' : `<button class="b" data-a="pronto">Hacerla ya: ${fecha(p)}</button>`}${est ? `<a class="b c" href="#/video/${h(v.id)}">Abrir guion</a>` : ''}${v.fecha && !v.hecho.publicar ? '<button class="b c" data-a="saca">Sacar del calendario</button>' : ''}<button class="b t" data-a="suelta">Cancelar</button></div>`);
};
const libres = () => { const con = new Set(estado().videos.filter(v => v.fecha).map(v => v.id)), q = busca.toLowerCase(); return [...estado().videos.filter(v => !v.fecha && !v.hecho.publicar), ...GUIONES.filter(g => !video(g.id))].filter(g => !con.has(g.id) && (!q || (g.titulo + ' ' + (g.tags || '')).toLowerCase().includes(q))).sort((a, b) => PELEAS.has(b.id) - PELEAS.has(a.id)); };
export const listaLibres = () => libres().map(g => `<li><button class="cal-v ${h(g.serie)}${elegida === g.id ? ' sel' : ''}" data-a="elige" data-t="${h(g.id)}" draggable="true" aria-pressed="${elegida === g.id}">${foto(g)}<span><small>${PELEAS.has(g.id) ? 'Pelea' : SERIES[g.serie]} · ${largo(g)}</small><b>${h(g.titulo || 'Sin título')}</b></span></button></li>`).join('') || '<li><p>No queda ninguna con ese nombre.</p></li>';
export const buscaLibre = t => { busca = t; };
export function calendario() {
  const H = hoy(), l = porFecha().filter(v => v.fecha), ini = lunesDe([H, l[0]?.fecha || H].sort()[0]), fin = suma(lunesDe([H, l.at(-1)?.fecha || H].sort()[1]), 20), por = {};
  for (const v of l) (por[v.fecha] ||= []).push(v);
  const mov = cual(elegida) && !cual(elegida).hecho?.publicar; let html = '', mes = '';
  for (let w = ini; w <= fin; w = suma(w, 7)) {
    const D = DIA.map((_, i) => suma(w, i)), nuevo = D.find(f => f.slice(0, 7) !== mes && (f.endsWith('-01') || !mes));
    if (nuevo) { mes = (mes ? nuevo : D[6]).slice(0, 7); html += `<h3 class="cal-m">${MES[+mes.slice(5) - 1]} ${mes.slice(0, 4)}</h3>`; }
    html += D.map((f, i) => { const vs = por[f] || [], no = f < H || vs.some(v => quieta(v) && v.id !== elegida);
      return `<div class="cal-d${f === H ? ' hoy' : ''}${f < H ? ' paso' : ''}${f >= '2027-02-22' && f <= '2027-02-27' ? ' vina' : ''}${mov && !no ? ' va' : ''}" data-dia="${f}"><span class="cal-n"><small>${DIA[i]}</small>${+f.slice(8)}${f === H ? ' <em>hoy</em>' : ''}</span>${vs.map(ficha).join('')}${mov && !no ? `<button class="cal-ir" data-a="pone" data-t="${f}" aria-label="Poner el ${fecha(f)}"><span>Aquí</span></button>` : ''}</div>`; }).join('');
  }
  return `<div class="cal${mov ? ' eligiendo' : ''}"><div class="cal-g">${html}</div>${panel()}</div>`;
}
const foto1 = () => JSON.parse(JSON.stringify(estado().videos.map(v => ({ id: v.id, fecha: v.fecha, x: v.bloques.map(b => b.x) }))));
// Punto único para cambiar una fecha: lo usan el calendario, el arrastre y la fecha del editor.
export function cambiaFecha(id, f) {
  const S = estado(), antes = foto1(); let v = video(id), creada = false;
  if (!v) { v = deGuion(id, { fecha: '' }); if (!v) return { mal: 'No encontré esa historia.' }; S.videos.push(v); creada = true; }
  const r = mueve(S.videos, v, f, hoy());
  if (r.mal) { if (creada) S.videos.splice(S.videos.indexOf(v), 1); return r; }
  previa = { antes, creada: creada && v.id }; guarda(true);
  dicho = { id: v.id, t: f ? `«${v.titulo}» quedó para el ${fecha(f)}.` : `«${v.titulo}» salió del calendario. Queda abajo, en las que no tienen fecha.`, l: r.corridas.map(c => `${c.v.titulo}: del ${fecha(c.de)} al ${fecha(c.a)}`), x: r.texto.length ? 'También cambié en el guion la frase que hablaba del día.' : '' };
  elegida = null; return r;
}
const va = (f, ve) => { const id = elegida, r = cambiaFecha(id, f); if (r.mal) aviso(r.mal); ve(); };
export const accionesCal = ve => ({
  elige: d => { if (elegida && elegida !== d.t && video(d.t)?.fecha && !cual(elegida).hecho?.publicar && !quieta(video(d.t))) return va(video(d.t).fecha, ve); elegida = elegida === d.t ? null : d.t; dicho = null; ve(); },
  pone: d => va(d.t, ve), saca: () => va('', ve), pronto: () => va(pronto(estado().videos, cual(elegida), hoy()), ve),
  suelta: () => { elegida = dicho = null; ve(); },
  deshace: () => { if (!previa) return; const S = estado(); if (previa.creada) S.videos.splice(S.videos.findIndex(v => v.id === previa.creada), 1); for (const p of previa.antes) { const v = video(p.id); if (v) { v.fecha = p.fecha; v.bloques.forEach((b, i) => { if (p.x[i] !== undefined) b.x = p.x[i]; }); } } previa = dicho = null; guarda(true); aviso('Quedó como antes.'); ve(); } });
export function arrastre(app, ve) {
  let id = null; const dia = e => e.target.closest?.('[data-dia]');
  app.addEventListener('dragstart', e => { const b = e.target.closest?.('.cal-v'); if (!b) return; id = b.dataset.t; e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', id); });
  app.addEventListener('dragover', e => { const d = id && dia(e); document.querySelectorAll('.cal-d.sobre').forEach(x => x !== d && x.classList.remove('sobre')); if (d) { e.preventDefault(); d.classList.add('sobre'); } });
  app.addEventListener('drop', e => { const d = id && dia(e); if (!d) return; e.preventDefault(); elegida = id; id = null; va(d.dataset.dia, ve); if (elegida) { elegida = null; ve(); } });
  app.addEventListener('dragend', () => { id = null; document.querySelectorAll('.cal-d.sobre').forEach(x => x.classList.remove('sobre')); });
}
