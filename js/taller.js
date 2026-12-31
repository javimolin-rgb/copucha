import { h, url, $, num, fecha, aviso, copia, baja, datos } from './util.js';
import { video, avance, guarda, PASOS, SERIES, segundos, palabras, clave, estado, original, restaura } from './store.js';
import { ELEGIDAS } from './elegidas.js';
import { copu, pop } from './copu.js';
import { buscarFotos, mini } from './fotos.js';
import { ESTILOS, portadaDe, carga } from './portada.js';
import { pedido, lee, escribe } from './ia.js';
import { vistaSubs, montaSubs, cambiaSubs, accionesSubs } from './subtitulos.js';
const TIPOS = ['Gancho','Entrada','Contexto','Nudo','Giro','Pop','Cierre'];
const META = { gran:[145,200], chiclito:[100,135], revento:[145,200] };
const q = encodeURIComponent, buscado = {}; let cache, propia = {}, ocupado = null;
const texto = v => v.bloques.map(b => b.x).join('\n\n');
const vacio = v => v.bloques.reduce((n, b) => n + palabras(b.x), 0) < 60;
const nombre = v => v.titulo.replace(/[^\p{L}\d]+/gu, '-').toLowerCase().slice(0, 40);

export function taller(id, paso) {
  const v = video(id); if (!v) return `<section class="z"><div class="cab"><h1>Ese video ya no está</h1><p><a href="#/videos">Ver todos tus videos</a></p></div></section>`;
  paso = PASOS.some(p => p[0] === paso) ? paso : PASOS.find(([p]) => !v.hecho[p])?.[0] || 'publicar';
  return `<section class="z" data-video="${h(id)}" data-paso="${paso}">
  <div class="fila" style="margin-bottom:8px"><a href="#/videos">Videos</a><select data-m="serie" aria-label="Serie" style="width:auto">${Object.entries(SERIES).map(([k, n]) => `<option value="${k}" ${v.serie === k ? 'selected' : ''}>${n}</option>`)}</select><input type="date" id="mifecha" value="${h(v.fecha)}" aria-label="Fecha de publicación" style="width:auto"></div>
  <textarea class="tit-in" data-m="titulo" rows="1" aria-label="Título" placeholder="¿De quién es la copucha?">${h(v.titulo)}</textarea>
  <nav class="pasos" aria-label="Pasos">${PASOS.map(([p, n]) => `<a href="#/video/${h(id)}/${p}" ${p === paso ? 'aria-current="step"' : ''}><i class="${v.hecho[p] ? 'on' : ''}"></i>${n}</a>`).join('')}</nav>
  <div class="taller" style="margin-top:22px"><div class="g" style="gap:30px">${V[paso](v)}</div>
  <aside class="lado">${copu(avance(v))}<h3>${v.hecho.publicar ? '¡Reventó!' : `${Math.round(avance(v) * PASOS.length)} de ${PASOS.length} pasos`}</h3><p class="s">${v.hecho.publicar ? 'Este video ya está publicado.' : 'El globo se infla con cada paso y revienta cuando publicas.'}</p>
  <button class="b ${v.hecho[paso] ? 'c' : ''}" data-a="${paso === 'publicar' ? 'publicado' : 'listo'}">${v.hecho[paso] ? 'Marcar como pendiente' : paso === 'publicar' ? 'Ya lo publiqué' : 'Listo, siguiente paso'}</button></aside></div></section>`;
}
const V = {
historia: v => `
  ${v.datos?.length ? `<div class="g"><h2>Lo que hay detrás</h2><p>Cada dato con la fuente de donde salió. Léelos una vez y ya tienes qué contestar en los comentarios.</p><ul class="datos">${v.datos.map(([d, i]) => `<li><span>${h(d)}</span>${v.fuentes[i] ? `<a href="${url(v.fuentes[i][1])}" target="_blank" rel="noopener">${h(v.fuentes[i][0].split(':')[0])}</a>` : ''}</li>`).join('')}</ul></div>` : ''}
  ${v.ojo?.length ? `<div class="g"><h3>Ojo al contarlo</h3><ul class="dicho">${v.ojo.map(o => `<li>${h(o)}</li>`).join('')}</ul></div>` : ''}
  ${v.revisar.length || !v.datos?.length ? `<div class="g"><h2>Confirma la historia</h2><p>${v.revisar.length ? 'Marca cada punto cuando lo hayas comprobado. Un dato falso sobre una persona real te puede costar la cuenta.' : 'Agrega al menos dos fuentes antes de escribir.'}</p>
  <div>${v.revisar.map((r, i) => `<label class="ch"><input type="checkbox" data-c="${i}" ${v.conf[i] ? 'checked' : ''}><span>${h(r)}</span></label>`).join('')}</div></div>` : ''}
  <div class="g"><h3>Fuentes</h3>${v.fuentes.length ? `<ul class="g" style="gap:6px">${v.fuentes.map((f, i) => `<li class="fila"><a class="crece" href="${url(f[1])}" target="_blank" rel="noopener">${h(f[0])}</a><button class="x" data-a="quita-fuente" data-i="${i}" aria-label="Quitar fuente">×</button></li>`).join('')}</ul>` : '<p class="s">Todavía no hay fuentes.</p>'}
  <form class="fila" data-f="fuente"><input class="crece" name="u" type="url" required placeholder="Pega el link de una nota o entrevista" aria-label="Link de la fuente"><button class="b c">Agregar</button></form>
  <div class="enl">Investigar en: ${[['Google Noticias','https://news.google.com/search?hl=es-419&gl=CL&q='],['Wikipedia','https://es.wikipedia.org/w/index.php?search='],['YouTube, entrevistas','https://www.youtube.com/results?search_query=entrevista+'],['TikTok, qué ya se contó','https://www.tiktok.com/search?q=']].map(([n, u]) => `<a target="_blank" rel="noopener" href="${u}${q(v.titulo)}">${n}</a>`).join('')}</div></div>
  <details class="caja" id="ia" ${v.datos?.length ? '' : 'open'}><summary><h3>${vacio(v) ? 'Que Claude investigue y lo escriba' : 'Reescribir con Claude'}</h3></summary>
  <p>Busca fuentes en la web y arma ganchos, guion por bloques, qué foto va en cada uno y el texto del post. ${vacio(v) ? '' : 'Reemplaza el guion que tienes ahora.'}</p>
  <label class="l">Qué quieres contar (opcional)<textarea data-m="pista" rows="2" placeholder="El ángulo, la pelea, el dato que te llamó la atención">${h(v.pista || '')}</textarea></label>
  <div class="fila"><button class="b" data-a="ia" ${ocupado ? 'disabled' : ''}>${ocupado === v.id ? 'Trabajando…' : 'Escribir ahora'}</button><button class="b t" data-a="ia-copia">Usar mi Claude sin clave</button></div>
  <p class="s" id="ia-estado">${clave.get() ? 'Usa tu clave de la API de Claude. Se cobra a tu cuenta.' : '«Escribir ahora» necesita una clave de la API. «Usar mi Claude sin clave» copia el pedido para que lo pegues en claude.ai.'}</p>
  <div id="pega" class="g" hidden><label class="l">Pega aquí la respuesta de Claude<textarea id="respuesta" rows="4"></textarea></label><div><button class="b" data-a="ia-pega">Armar el video</button></div></div></details>`,
guion: v => `
  <div class="g"><h2>El guion</h2><div id="medida"></div>${original(v) ? '<div><button class="b c" data-a="restaura">Volver al guion original</button></div>' : ''}</div>
  ${v.otros.length ? `<div class="g" style="gap:4px"><h3>Otros ganchos para este video</h3>${v.otros.map((o, i) => `<div class="fila" style="padding:8px 0"><p class="crece">${h(o)}</p><button class="b c" data-a="gancho" data-i="${i}">Usar este</button></div>`).join('')}</div>` : ''}
  <div>${v.bloques.map((b, i) => `<div class="bloque"><div><select data-m="bloques.${i}.t" aria-label="Tipo de bloque">${[...new Set([...TIPOS, b.t])].map(t => `<option ${t === b.t ? 'selected' : ''}>${h(t)}</option>`).join('')}</select><span class="s" data-seg="${i}"></span></div><textarea data-m="bloques.${i}.x" rows="2" aria-label="Texto del bloque ${i + 1}">${h(b.x)}</textarea><button class="x" data-a="quita-bloque" data-i="${i}" aria-label="Quitar bloque">×</button></div>`).join('')}
  <div class="fila" style="padding-top:16px;border-top:1.5px solid var(--linea)"><button class="b c" data-a="mas-bloque">Agregar bloque</button><button class="b c" data-a="copia-guion">Copiar guion</button></div></div>`,
fotos: v => `
  <div class="g"><h2>Una foto por bloque</h2><p>El perfil que estudiamos cambia de foto cada 10 a 19 segundos. ${v.bloques.every(b => b.img) ? 'Ya están elegidas, todas con licencia libre. Si alguna no te gusta, toca otra.' : 'Aquí aparecen fotos con licencia libre; toca la que quieras usar.'}</p>
  <div class="fila">${v.bloques.every(b => b.img) ? `<button class="b" data-a="baja-fotos">Descargar elegidas</button><button class="b c" data-a="creditos">Copiar créditos</button><button class="b c" data-a="todas-fotos">Buscar otras</button>` : `<button class="b" data-a="todas-fotos">Buscar para todos</button><button class="b c" data-a="baja-fotos">Descargar elegidas</button><button class="b c" data-a="creditos">Copiar créditos</button>`}</div></div>
  <div>${v.bloques.map((b, i) => `<div class="toma"><p><span class="pil">${h(b.t)}</span> ${h(b.x.slice(0, 120))}${b.x.length > 120 ? '…' : ''}</p>
  <form class="fila" data-f="foto" data-i="${i}"><input class="crece" name="q" data-m="bloques.${i}.f" value="${h(b.f)}" placeholder="Nombre de la persona o lugar" aria-label="Buscar foto para el bloque ${i + 1}"><button class="b c">Buscar</button></form>
  <div class="fotos" id="fotos-${i}">${rejilla(v, i)}</div>
  <div class="enl"><span class="s">¿No está? Busca en</span>${[['Google Imágenes', 'https://www.google.com/search?tbm=isch&q='], ['Pinterest', 'https://www.pinterest.com/search/pins/?q='], ['YouTube, capturas', 'https://www.youtube.com/results?search_query=']].map(([n, u]) => `<a target="_blank" rel="noopener" href="${u}${q(b.f || v.titulo)}">${n}</a>`).join('')}</div></div>`).join('')}</div>
  <p class="s">Las fotos de prensa y las capturas tienen dueño. Úsalas poco, solo para comentar la noticia, y sácalas si te lo piden. Las de esta grilla puedes usarlas dando el crédito.</p>`,
grabar: v => { let t = 0; return `
  <div class="g"><h2>A grabar</h2><p>Lee en voz alta una vez, sin cámara. Después graba por bloques: si te equivocas, repites solo ese.</p><div><button class="b" data-a="prompter">Abrir teleprompter</button></div></div>
  <div class="tabla"><table><thead><tr><th>Minuto</th><th>Bloque</th><th>De fondo</th></tr></thead><tbody>${v.bloques.map(b => { const s = Math.round(palabras(b.x) / 210 * 60), de = t; t += s; return `<tr><td style="white-space:nowrap">${mm(de)}–${mm(t)}</td><td><b>${h(b.t)}</b><br><span class="s">${h(b.x.slice(0, 70))}…</span></td><td>${b.img ? `<img src="${url(mini(b.img))}" alt="" width="60" loading="lazy" style="border-radius:8px">` : h(b.f)}</td></tr>`; }).join('')}</tbody></table></div>
  <div class="g"><h3>Cómo armarlo en TikTok</h3><ol class="dicho">${['Descarga las fotos elegidas: quedan numeradas en el orden del guion.','En la cámara de TikTok: Efectos, busca «Pantalla verde», y elige la primera foto.','Achícate y ponte abajo a un lado, para que la cara de la persona se vea completa.','Graba el bloque, pausa, cambia la foto, graba el siguiente.','Corta todos los silencios. Si respiras entre frases, eso también se va.','Pon el título del video arriba durante los primeros segundos.','En el bloque «Pop», agrega el sonido de pop de tu marca, salvo en historias tristes.','Guarda el video en tu teléfono sin publicarlo y sin subtítulos: los pones en el paso que sigue, con tus letras y colores.'].map(x => `<li>${x}</li>`).join('')}</ol></div>`; },
subtitulos: vistaSubs,
portada: v => `
  <div class="g"><h2>La portada</h2><p>Alguien que entra a tu perfil decide en dos segundos. Siempre una foto, una cara grande y el nombre grande.</p></div>
  <div class="fila" style="align-items:flex-start;gap:32px"><canvas class="port" id="port" width="1080" height="1920" role="img" aria-label="Vista previa de la portada"></canvas>
  <div class="g crece"><label class="l">Línea grande<input data-m="portada.0" value="${h(v.portada[0])}"></label><label class="l">Línea chica<input data-m="portada.1" value="${h(v.portada[1])}"></label>
  <div class="chips" role="group" aria-label="Color">${Object.entries(ESTILOS).map(([k, n]) => `<button data-a="estilo" data-i="${k}" aria-pressed="${(v.estilo || 'rosa') === k}">${n}</button>`).join('')}</div>
  <label class="l">Subir una foto<input type="file" accept="image/*" id="propia"></label>
  ${v.bloques.some(b => b.img) ? `<div class="fotos">${v.bloques.map((b, i) => b.img ? `<button data-a="fondo" data-i="${i}" class="${v.fondo === i ? 'sel' : ''}" aria-label="Usar esta foto"><img src="${url(mini(b.img))}" alt="" loading="lazy"></button>` : '').join('')}</div>` : ''}
  <label class="l">Tamaño de la foto<input type="range" min="1" max="2.5" step=".05" data-m="zoom" value="${v.zoom || 1}"></label><label class="l">Altura de la foto<input type="range" min="0" max="1" step=".05" data-m="alto" value="${v.alto ?? .3}"></label>
  <div><button class="b" data-a="baja-portada">Descargar portada</button></div></div></div>`,
publicar: v => `
  <div class="g"><h2>Publicar</h2><label class="l">Texto del post<textarea data-m="caption" rows="3">${h(v.caption)}</textarea></label><label class="l">Hashtags<input data-m="tags" value="${h(v.tags)}"></label>
  <div class="fila"><button class="b" data-a="copia-post">Copiar texto y hashtags</button><button class="b c" data-a="copia-fijado">Copiar comentario para fijar</button></div></div>
  <div><h3>Antes de apretar publicar</h3>${['El nombre de la persona se escucha y se lee en los primeros 15 segundos','Dura cerca de tres minutos (o de dos, si es un Chiclito)','Subtítulos revisados, nombres bien escritos','Portada elegida','Si es publicidad, está marcada como publicidad','Subido también a Instagram como reel, sin la marca de agua de TikTok'].map((x, i) => `<label class="ch"><input type="checkbox" data-c="p${i}" ${v.conf['p' + i] ? 'checked' : ''}><span>${x}</span></label>`).join('')}</div>
  <div class="caja"><h3>¿Cómo le fue? Anótalo a las 48 horas</h3><div class="g" style="grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:12px">${[['vistas','Vistas'],['visto','% promedio visto'],['guard','Guardados'],['comp','Compartidos'],['com','Comentarios'],['seg','Seguidores nuevos']].map(([k, n]) => `<label class="l">${n}<input type="number" min="0" inputmode="decimal" data-m="num.${k}" value="${h(v.num[k] ?? '')}"></label>`).join('')}</div><div id="dx">${dx(v)}</div></div>` };
const mm = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, 0)}`;
export function dx(v) {
  const n = v.num; if (!+n.vistas) return '<p class="s">Con esos números te digo qué cambiar en el próximo.</p>';
  const otros = estado().videos.filter(o => o !== v && +o.num.vistas).map(o => +o.num.vistas).sort((a, b) => a - b), med = otros[otros.length >> 1], r = [];
  if (+n.visto && +n.visto < 45) r.push('<b>Se van temprano.</b> El problema está en el gancho o en los silencios. Prueba otro gancho de la lista y corta el contexto a la mitad.');
  if (+n.visto >= 45 && (+n.guard + +n.comp) / n.vistas < .0067) r.push('<b>Lo ven, pero no lo mandan.</b> Le falta un dato que dé ganas de contarle a alguien. Adelanta el «Pop».');
  if (+n.seg / n.vistas < .002 && +n.vistas > 3000) r.push('<b>Lo ven, pero no te siguen.</b> Cierra anunciando el próximo capítulo y revisa tu bio.');
  if (med && n.vistas > med * 2.5) r.push(`<b>Esto va muy por sobre tu normal</b> (${num(med)}). Haz la parte 2 en menos de 24 horas y respóndela desde un comentario.`);
  return `<p>${r.join('</p><p>') || 'Dentro de lo normal. Sigue con el calendario y compara cuando tengas diez videos.'}</p>`;
}
// Primero la elegida, después la que venía con el guion, y luego lo que trajo el buscador.
const opciones = (v, i) => { const b = v.bloques[i], l = [b.img, ELEGIDAS[v.id]?.f[i], ...(buscado[b.f] || cache?.[b.f] || [])].filter(Boolean); return l.filter((f, k) => l.findIndex(o => o.p === f.p) === k); };
const rejilla = (v, i) => opciones(v, i).map(f => `<button data-a="elige" data-i="${i}" data-g="${h(f.g)}" class="${v.bloques[i].img?.g === f.g ? 'sel' : ''}" title="${h(f.t)}, ${h(f.a)}, ${h(f.l)}"><img src="${url(mini(f))}" data-g="${h(f.g)}" alt="${h(f.t)}" loading="lazy" referrerpolicy="no-referrer"></button>`).join('');
async function busca(v, i) {
  const b = v.bloques[i], c = $('#fotos-' + i); if (!b.f) return; c.innerHTML = '<p class="s" style="grid-column:1/-1">Buscando…</p>';
  try { buscado[b.f] ||= await buscarFotos(b.f); if (c.isConnected) c.innerHTML = rejilla(v, i) || '<p class="s" style="grid-column:1/-1">No hay fotos libres con ese nombre. Prueba solo con el nombre, en inglés, o usa los links de abajo.</p>'; return true; }
  catch (e) { if (c.isConnected) c.innerHTML = `<p class="s" style="grid-column:1/-1">El buscador de fotos no respondió (${h(e.message)}). Espera un minuto y repite, o usa los links de abajo.</p>`; }
}
async function pinta(v) {
  const c = $('#port'); if (!c) return; const t = document.createElement('canvas'), hay = await portadaDe(t, v, SERIES[v.serie], propia[v.id]);
  if (!c.isConnected) return hay; c.width = 1080; c.height = 1920; c.getContext('2d').drawImage(t, 0, 0); if (!hay && v.fondo != null) aviso('Esa foto no se deja usar en la portada. Descárgala y súbela tú.'); return hay;
}
function mide(v) {
  const m = $('#medida'); if (!m) return; const s = segundos(v), [a, z] = META[v.serie], t = texto(v), g = v.bloques[0]?.x || '', max = z * 1.4;
  let ac = 0, dice = false; for (const b of v.bloques) { if (ac < 16 && (b.t === 'Entrada' || /copucha|esto es/i.test(b.x))) dice = true; ac += palabras(b.x) / 3.5; }
  const R = [[/\?/.test(g), 'El gancho es una pregunta'], [palabras(g) <= 42 && palabras(g) > 4, 'El gancho dura menos de 12 segundos'], [dice || v.serie === 'chiclito', 'Dices de quién se trata antes de los 15 segundos'], [/(19|20)\d\d|años/.test(t), 'Hay un año o lugar concreto'], [v.bloques.some(b => b.t === 'Pop' && palabras(b.x) > 4), 'Hay un momento «Pop»'], [/\?/.test(v.bloques.at(-1)?.x || ''), 'Cierras con una pregunta'], [!/\[/.test(t), 'No quedan espacios por completar']];
  m.innerHTML = `<div class="g" style="gap:10px"><p><b>${mm(s)}</b> hablando a ritmo normal. Apunta a entre ${mm(a)} y ${mm(z)}.${s > 180 ? ' Instagram no recomienda Reels de más de 3 minutos a quienes no te siguen: si al grabarlo se pasa, súbelo completo a TikTok y en dos partes a Instagram.' : ''}</p><div class="barra"><em style="left:${a / max * 100}%;width:${(z - a) / max * 100}%"></em><i style="width:${Math.min(100, s / max * 100)}%;opacity:.85"></i></div><ul class="rev g dos" style="gap:0 24px">${R.map(([ok, x]) => `<li class="${ok ? 'si' : ''}"><span>${x}${ok ? '' : ' <span class="s">(falta)</span>'}</span></li>`).join('')}</ul></div>`;
  v.bloques.forEach((b, i) => { const e = $(`[data-seg="${i}"]`); if (e) e.textContent = Math.round(palabras(b.x) / 3.5) + ' s'; });
}
export async function monta(v, paso) {
  if (paso === 'guion') mide(v); if (paso === 'portada') pinta(v); if (paso === 'subtitulos') montaSubs(v);
  if (paso === 'fotos' && !cache) { cache = await datos('fotos') || {}; v.bloques.forEach((b, i) => { const c = $('#fotos-' + i); if (c) c.innerHTML = rejilla(v, i); }); }
}
export function cambia(v, m) { if (m.startsWith('subs')) return cambiaSubs(v); if (m.startsWith('bloques') || m === 'serie') mide(v); if (/^(portada|zoom|alto|serie)/.test(m)) pinta(v); if (m.startsWith('num')) $('#dx').innerHTML = dx(v); }
const aplica = (v, r) => { Object.assign(v, { ...r, titulo: r.titulo || v.titulo, portada: r.portada[0] ? r.portada : v.portada, datos: r.datos || [], ojo: r.ojo || [], conf: {}, hecho: {}, fondo: undefined }); guarda(); };

export const acciones = { ...accionesSubs,
  listo(v, d, ir) { const p = d.paso; v.hecho[p] = !v.hecho[p]; guarda(); if (v.hecho[p]) { const n = PASOS[PASOS.findIndex(x => x[0] === p) + 1][0]; ir(`#/video/${v.id}/${n}`); } else ir(); },
  publicado(v, d, ir) { v.hecho.publicar = !v.hecho.publicar; guarda(); const g = $('.lado .globo'); if (v.hecho.publicar) { pop(g); setTimeout(ir, 500); } else ir(); },
  'quita-fuente'(v, d, ir) { v.fuentes.splice(d.i, 1); guarda(); ir(); },
  'quita-bloque'(v, d, ir) { if (v.bloques[d.i].x && !confirm('¿Quitar este bloque del guion?')) return; v.bloques.splice(d.i, 1); v.fondo = undefined; guarda(); ir(); },
  'mas-bloque'(v, d, ir) { v.bloques.splice(-1, 0, { t: 'Nudo', x: '', f: '' }); guarda(); ir(); },
  restaura(v, d, ir) { if (!confirm('¿Descartar tus cambios y volver al guion original?')) return; restaura(v); ir(); aviso('Guion original de vuelta.'); },
  gancho(v, d, ir) { const a = v.bloques[0].x; v.bloques[0].x = v.otros[d.i]; a ? v.otros[d.i] = a : v.otros.splice(d.i, 1); guarda(); ir(); aviso('Gancho cambiado. El anterior quedó en la lista.'); },
  'copia-guion': v => copia(texto(v), 'Guion copiado'),
  'copia-post': v => copia(`${v.caption}\n\n${v.tags}`, 'Texto copiado'),
  'copia-fijado': v => copia(`${(v.bloques.at(-1)?.x.match(/¿[^?]+\?/g) || ['¿De quién hago la próxima copucha?']).at(-1)} Los leo a todos 🫧`, 'Comentario copiado'),
  elige(v, d) { const b = v.bloques[d.i], f = opciones(v, d.i).find(x => x.g === d.g); if (!f) return; b.img = b.img?.g === f.g ? null : f; guarda(); $('#fotos-' + d.i).innerHTML = rejilla(v, d.i); },
  async 'todas-fotos'(v, d, ir, el) { el.disabled = true; for (let i = 0; i < v.bloques.length && el.isConnected; i++) { const b = v.bloques[i]; if (!b.f || buscado[b.f] || cache?.[b.f]?.length) continue; $('#fotos-' + i)?.scrollIntoView({ block: 'center', behavior: 'smooth' }); await busca(v, i); await new Promise(r => setTimeout(r, 2500)); } el.disabled = false; aviso('Listo. Elige una foto por bloque.'); },
  async 'baja-fotos'(v) { const l = v.bloques.map((b, i) => [b.img, i]).filter(x => x[0]); if (!l.length) return aviso('Primero elige al menos una foto.'); aviso(`Descargando ${l.length} fotos…`); let mal = 0; for (const [f, i] of l) { try { const r = await fetch(f.g); if (!r.ok) throw 0; const b = await r.blob(); baja(b, `${String(i + 1).padStart(2, 0)}-${nombre(v)}.${(b.type.split('/')[1] || 'jpg').replace('jpeg', 'jpg')}`); await new Promise(r => setTimeout(r, 400)); } catch { mal++; open(f.g, '_blank', 'noopener'); } } aviso(mal ? `${mal} se abrieron en otra pestaña: guárdalas desde ahí.` : 'Fotos descargadas en orden.'); },
  creditos(v) { const l = v.bloques.map(b => b.img).filter(Boolean); if (!l.length) return aviso('Primero elige al menos una foto.'); copia('Fotos: ' + [...new Set(l.map(f => `${f.a} (${f.l})`))].join(', '), 'Créditos copiados. Pégalos al final del texto o en un comentario.'); },
  estilo(v, d) { v.estilo = d.i; guarda(); document.querySelectorAll('[data-a=estilo]').forEach(b => b.setAttribute('aria-pressed', b.dataset.i === d.i)); pinta(v); },
  fondo(v, d) { delete propia[v.id]; v.fondo = +d.i; guarda(); document.querySelectorAll('[data-a=fondo]').forEach(b => b.classList.toggle('sel', b.dataset.i === d.i)); pinta(v); },
  async 'baja-portada'(v) { if (!await pinta(v)) return aviso('Falta la foto: todas las portadas llevan una. Elígela o súbela arriba.'); try { $('#port').toBlob(b => baja(b, `portada-${nombre(v)}.png`), 'image/png'); } catch { aviso('Esa foto no permite descargar la portada. Descárgala y súbela tú.'); } },
  prompter: v => prompter(v),
  'ia-copia'(v) { copia(pedido(v), 'Pedido copiado. Pégalo en Claude y trae la respuesta.'); $('#pega').hidden = false; $('#ia-estado').innerHTML = '1. Abre <a href="https://claude.ai/new" target="_blank" rel="noopener">claude.ai</a> con la búsqueda web activada. 2. Pega el pedido. 3. Copia toda la respuesta y pégala aquí abajo.'; },
  'ia-pega'(v, d, ir) { try { const r = lee($('#respuesta').value); if (!vacio(v) && !confirm('¿Reemplazar el guion actual?')) return; aplica(v, r); ir(`#/video/${v.id}/historia`); aviso('Video armado. Ahora confirma los datos.'); } catch (e) { aviso(e.message); } },
  async ia(v, d, ir) {
    if (!v.titulo.trim()) return aviso('Primero escribe el título: de quién es la copucha.'); if (!clave.get()) { location.hash = '#/ajustes'; return aviso('Agrega tu clave aquí, o usa la opción sin clave.'); }
    if (!vacio(v) && !confirm('¿Reemplazar el guion actual?')) return;
    ocupado = v.id; const b = $('[data-a=ia]'); b.disabled = true; b.textContent = 'Trabajando…'; const di = t => { const e = $('#ia-estado'); if (e && e.closest('[data-video]').dataset.video === v.id) e.textContent = t; };
    try { di('Pensando la historia…'); const r = await escribe(v, clave.get(), di); aplica(v, r); aviso(`«${v.titulo}» está armado. Confirma los datos antes de grabar.`); }
    catch (e) { aviso(e.message); } finally { ocupado = null; if ($(`[data-video="${CSS.escape(v.id)}"]`)) ir(); }
  } };
export const formularios = {
  fuente(v, f, ir) { const u = f.get('u'); let n = u; try { n = new URL(u).hostname.replace('www.', ''); } catch {} v.fuentes.push([n, u]); guarda(); ir(); },
  foto(v, f, ir, el) { const i = +el.dataset.i; v.bloques[i].f = f.get('q').trim(); guarda(); busca(v, i); } };
export async function sube(v, file) { try { propia[v.id] = await carga(URL.createObjectURL(file)); pinta(v); } catch { aviso('Ese archivo no es una imagen que se pueda leer.'); } }

function prompter(v) {
  const d = $('#prompter'); let anda = false, ult = 0, y = 0;
  d.innerHTML = `<div class="m"><b>${h(v.titulo)}</b></div><div class="p" tabindex="0">${v.bloques.map(b => `<section><div><small>${h(b.t)}</small>${h(b.x)}</div>${b.img ? `<img src="${url(mini(b.img))}" alt="">` : ''}</section>`).join('')}</div><div class="m"><button class="b" id="pp">Empezar</button><label>Velocidad <input type="range" id="pv" min="110" max="260" value="180"></label><label>Letra <input type="range" id="pt" min="24" max="64" value="38"></label><button class="b v" id="pc">Cerrar</button></div>`;
  const p = $('.p', d), tot = palabras(texto(v)), pp = $('#pp', d);
  const paso = t => { if (!anda || !d.open) return; const dt = Math.min(100, t - ult) / 1000; ult = t; const util = p.scrollHeight - p.clientHeight; y += util / (tot / $('#pv', d).value * 60) * dt; p.scrollTop = y; if (y >= util) { anda = false; pp.textContent = 'Empezar de nuevo'; y = 0; return; } requestAnimationFrame(paso); };
  pp.onclick = () => { anda = !anda; pp.textContent = anda ? 'Pausar' : 'Seguir'; if (anda) { y = pp.dataset.r ? 0 : p.scrollTop; ult = performance.now(); requestAnimationFrame(paso); } };
  $('#pt', d).oninput = e => p.style.setProperty('--tam', e.target.value + 'px'); $('#pc', d).onclick = () => d.close(); d.onclose = () => { anda = false; d.innerHTML = ''; };
  p.onkeydown = e => { if (e.key === ' ') { e.preventDefault(); pp.click(); } }; d.showModal(); p.focus();
}
// Si una miniatura falla, prueba con la foto original; si tampoco abre, la saca de la grilla.
// Si una foto propia todavía no está en el sitio, muestra la grande y, si tampoco está, la original.
document.addEventListener('error', e => { const i = e.target; if (i.tagName !== 'IMG') return; const c = i.src.match(/\/fotos\/(m\/)?([^/?]+)$/);
  if (c) { i.src = c[1] ? i.src.replace('/fotos/m/', '/fotos/') : Object.values(ELEGIDAS).flatMap(e => e.f).find(f => f.g === 'fotos/' + c[2])?.o || 'marca/avatar.png'; return; }
  if (!i.dataset.g) return; if (i.dataset.g !== i.src && !i.dataset.r) { i.dataset.r = 1; i.src = i.dataset.g; } else i.closest('button').hidden = true; }, true);
