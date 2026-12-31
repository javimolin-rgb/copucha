// Paso «Subtítulos»: recibe el video ya grabado, escribe lo que dices, lo deja corregir y entrega el video con los subtítulos puestos.
import { h, $, aviso, baja } from './util.js';
import { guarda, avance, PASOS } from './store.js';
import { HZ, ESTILOS_SUB, trozos, calza, agrupa, textoDe, corrige, srt, enPantalla, letras, pinta } from './subs.js';
const vivo = {}; // por video: { file, url, fase, p, hecho }. El archivo no se guarda; el texto sí.
let mb, equipo = [], corre = null, ultimo = '';
const lib = () => mb ||= import('../lib/mediabunny.min.js').catch(() => new Promise(r => setTimeout(r, 1500)).then(() => import('../lib/mediabunny.min.js?2'))).catch(e => { mb = null; throw e; });
const mm = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, 0)}`;
const caja = v => { const z = $('#subs'); return z?.dataset.de === v.id ? z : null; };
const opc = v => ({ estilo: v.subs.estilo || 'chicle', alto: +(v.subs.alto ?? .66), tam: +(v.subs.tam || 1), menta: v.serie === 'chiclito' });
const nombre = v => v.titulo.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\p{L}\d]+/gu, '-').toLowerCase().slice(0, 40);
const movil = matchMedia('(pointer:coarse)').matches;

export const vistaSubs = v => `<div class="g"><h2>Subtítulos automáticos</h2><p>Sube el video ya grabado y escribo lo que dices, con tus letras y tus colores. Uso el guion para que los nombres queden bien escritos. Todo pasa en este aparato: el video no se sube a ninguna parte.</p></div><div id="subs" data-de="${h(v.id)}" class="g" style="gap:28px"></div>`;
const elige = (t, c = '') => `<label class="b ${c}">${t}<input type="file" id="mivideo" accept="video/*,.mov,.mp4,.webm" hidden></label>`;

function arma(v) {
  const z = caja(v); if (!z) return; const o = vivo[v.id] || {}, s = v.subs;
  if (o.fase === 'oye') { z.innerHTML = `<div class="caja"><h3 id="sub-que">Preparando…</h3><div class="barra"><i id="sub-barra" style="width:2%"></i></div><p class="s">Puedes seguir en otra sección, pero no cierres esta pestaña.${movil ? ' Deja la pantalla encendida.' : ''}</p><div><button class="b c" data-a="sub-para">Cancelar</button></div></div>`; return avanza(v); }
  if (!s) { z.innerHTML = `<div class="caja suelta"><h3>Sube tu video</h3><p>Mejor si ya está editado y con los silencios cortados. Sirve MP4 o MOV, vertical, sin subtítulos puestos.</p>${o.mal ? `<p role="alert"><b>${h(o.mal)}</b></p>${o.detalle && o.detalle !== o.mal ? `<p class="s">Detalle técnico, por si sigue pasando: ${h(o.detalle.slice(0, 200))}</p>` : ''}` : ''}<div>${elige('Elegir video')}</div><p class="s">La primera vez se baja el programa que escucha, unos 100 MB. Hazlo con wifi; después queda guardado.</p></div>`; return; }
  const dudas = s.g.filter(b => b.d).length;
  z.innerHTML = `<div class="sub-dos"><div class="g sub-ve">${o.url ? `<div class="sub-v"><video id="sub-video" src="${o.url}" playsinline controls preload="auto"></video><canvas id="sub-tela" aria-hidden="true"></canvas></div>` : `<div class="caja"><p>Tus subtítulos están guardados. Vuelve a elegir el video para verlo y descargarlo.</p><div>${elige('Elegir video')}</div></div>`}</div>
  <div class="g"><div class="chips" role="group" aria-label="Estilo">${Object.entries(ESTILOS_SUB).map(([k, n]) => `<button data-a="sub-estilo" data-i="${k}" aria-pressed="${opc(v).estilo === k}">${n}</button>`).join('')}</div>
  <label class="l">Altura en la pantalla<input type="range" min=".2" max=".8" step=".01" data-m="subs.alto" value="${opc(v).alto}"></label><label class="l">Tamaño<input type="range" min=".7" max="1.35" step=".05" data-m="subs.tam" value="${opc(v).tam}"></label>
  <div id="sub-sale" class="g"></div></div></div>
  <div class="g"><div class="fila"><h3 class="crece">Revisa el texto</h3><span class="pil ${dudas ? 'revento' : 'ok'}" id="sub-dudas">${cuenta(dudas)}</span></div><p>${s.guion ? 'Marqué los bloques donde dijiste algo distinto del guion o no se oyó bien.' : 'Esto no calza con el guion, así que quedó tal como se oyó. Fíjate en los nombres.'} Toca la hora para escuchar ese pedazo.</p>
  <ol class="sub-l">${s.g.map((b, i) => `<li data-n="${i}" class="${b.d ? 'duda' : ''}"><button data-a="sub-ir" data-i="${i}" aria-label="Escuchar desde ${mm(b.w[0][1])}">${mm(b.w[0][1])}</button><input data-sub="${i}" value="${h(textoDe(b))}" aria-label="Subtítulo ${i + 1}${b.d ? ', por revisar' : ''}"><button class="x" data-a="sub-quita" data-i="${i}" aria-label="Quitar subtítulo ${i + 1}">×</button></li>`).join('')}</ol>
  <div class="fila"><button class="b c" data-a="sub-otra">Empezar de nuevo con otro video</button></div></div>`;
  salida(v); if (o.url) mira(v);
}
const comparte = o => navigator.canShare?.({ files: [o.hecho.file] });
const cuenta = n => n ? `${n} por revisar` : 'Todo revisado';
function dudas(v) { const e = $('#sub-dudas'), n = v.subs.g.filter(b => b.d).length; if (e) { e.textContent = cuenta(n); e.className = 'pil ' + (n ? 'revento' : 'ok'); } }
function salida(v) {
  const e = caja(v) && $('#sub-sale'), o = vivo[v.id] || {}; if (!e) return;
  e.innerHTML = o.fase === 'graba' ? `<div class="caja"><h3 id="sub-que">Poniendo los subtítulos…</h3><div class="barra"><i id="sub-barra" style="width:1%"></i></div><p class="s">Deja esta pestaña a la vista hasta que termine.</p><div><button class="b c" data-a="sub-para">Cancelar</button></div></div>`
    : o.hecho ? `<div class="caja"><h3>Tu video está listo</h3><div class="fila"><a class="b" href="${o.hecho.url}" download="${h(o.hecho.file.name)}">Guardar video</a>${comparte(o) ? '<button class="b c" data-a="sub-manda">Compartir</button>' : ''}</div><p class="s">${(o.hecho.file.size / 1e6).toFixed(0)} MB.${movil && comparte(o) ? ' En iPhone, «Compartir» y después «Guardar video» lo deja en Fotos.' : ''} Al subirlo, deja apagados los subtítulos de TikTok para que no salgan dos veces.</p></div>`
    : `${o.mal ? `<p role="alert"><b>${h(o.mal)}</b></p>` : ''}<div class="fila">${o.url ? '<button class="b" data-a="sub-graba">Crear video con subtítulos</button>' : ''}<button class="b c" data-a="sub-srt">Descargar .srt</button></div><p class="s">El .srt es solo el texto con sus tiempos, por si prefieres ponerlos en CapCut.</p>`;
  avanza(v);
}
function avanza(v) { const o = vivo[v.id]; if (!caja(v) || !o) return; const b = $('#sub-barra'), q = $('#sub-que'); if (b) b.style.width = Math.max(2, (o.p || 0) * 100) + '%'; if (q && o.que) q.textContent = `${o.que} ${Math.round((o.p || 0) * 100)}%`; }
const di = (v, que, p) => { Object.assign(vivo[v.id], { que, p }); avanza(v); };

// Dibuja los subtítulos encima del video mientras se reproduce. Es el mismo dibujo que queda en el archivo final.
function mira(v) {
  const c = $('#sub-tela'), e = $('#sub-video'), x = c.getContext('2d'); let l, antes, marca = -1;
  e.onerror = () => { const o = vivo[v.id]; o.mal = 'Este navegador no puede mostrar ese video. Expórtalo como MP4 (H.264) desde CapCut y súbelo de nuevo.'; salida(v); };
  e.onloadedmetadata = () => { const k = Math.min(1, 1080 / Math.min(e.videoWidth, e.videoHeight)); c.width = e.videoWidth * k; c.height = e.videoHeight * k; antes = null; };
  letras().then(function cuadro() {
    if (!c.isConnected) return; const o = opc(v), s = JSON.stringify(o) + (v.subs.n || 0);
    if (s !== antes?.s) l = enPantalla(v.subs.g, o.estilo);
    const t = e.currentTime; if ((s !== antes?.s || t !== antes?.t) && e.videoWidth) {
      antes = { s, t }; x.clearRect(0, 0, c.width, c.height);
      // Detenido al comienzo, muestra el primero, para que se vea el estilo de inmediato.
      pinta(x, c.width, c.height, l, e.paused && l[0] && t < l[0].i ? l[0].i + .2 : e.paused ? t + .2 : t, o);
      const i = v.subs.g.findLastIndex(b => b.w[0][1] <= t); if (i !== marca) { $(`.sub-l [data-n="${marca}"]`)?.classList.remove('va'); $(`.sub-l [data-n="${i}"]`)?.classList.add('va'); marca = i; }
    }
    requestAnimationFrame(cuadro);
  });
}

async function audio(file) {
  const M = await lib(); let b;
  // Saca solo el sonido (sin recodificar) para no cargar el video entero en memoria.
  try { const input = new M.Input({ formats: M.ALL_FORMATS, source: new M.BlobSource(file) }), a = await input.getPrimaryAudioTrack(); if (!a) throw new Error('mudo'); const target = new M.BufferTarget(), c = await M.Conversion.init({ input, output: new M.Output({ format: new M.Mp4OutputFormat(), target }), video: { discard: true }, showWarnings: false }); await c.execute(); b = target.buffer; }
  catch (e) { if (e.message === 'mudo') throw new Error('Ese video no tiene sonido.'); }
  const ctx = new OfflineAudioContext(1, 1, HZ); let d; try { if (!b) throw 0; d = await ctx.decodeAudioData(b); } catch { try { d = await ctx.decodeAudioData(await file.arrayBuffer()); } catch { throw new Error('No pude leer el sonido de ese video. Expórtalo como MP4 y prueba de nuevo.'); } }
  const r = new Float32Array(d.length), n = d.numberOfChannels; for (let k = 0; k < n; k++) { const q = d.getChannelData(k); for (let i = 0; i < r.length; i++) r[i] += q[i] / n; }
  return r;
}
// En un computador reparte los trozos entre dos o tres ayudantes; en un celular usa uno para no quedarse sin memoria.
function escucha(a, di) {
  const T = trozos(a), n = Math.min(T.length, movil ? 1 : Math.max(1, Math.min(3, (navigator.hardwareConcurrency || 2) >> 1))), R = []; let sig = 0, hechos = 0;
  return new Promise((ok, no) => {
    const alza = () => { const w = equipo.find(w => !w.toma) || equipo[equipo.push(new Worker(new URL('./voz.js', import.meta.url), { type: 'module' })) - 1]; w.toma = 1; let ya;
      const dale = () => { if (sig >= T.length) { w.toma = 0; return; } const i = sig++, [de, f] = T[i], x = a.slice(de, f); w.postMessage({ audio: x, de: de / HZ, n: i }, [x.buffer]); };
      w.onmessage = ({ data: d }) => { if (d.t === 'baja') di('Bajando el programa que escucha:', d.p); if (d.t === 'error') no(new Error(d.e)); if (d.t === 'pronto') { if (!ya) { ya = 1; di('Escuchando:', hechos / T.length); dale(); if (equipo.filter(w => w.toma).length < n && sig < T.length) alza(); } } if (d.t === 'trozo') { R[d.n] = d.w; di('Escuchando:', ++hechos / T.length); hechos === T.length ? (w.toma = 0, ok(R.flat())) : dale(); } };
      w.onerror = e => { e.preventDefault(); no(new Error('No se pudo abrir el programa que escucha.')); }; w.postMessage({}); };
    corre = () => no(new Error('cancelado')); alza();
  });
}
const suelta = () => { equipo.forEach(w => w.terminate()); equipo = []; };
const esRed = e => /fetch|network|load|abrir el programa/i.test(e.message);
// Si se corta la conexión mientras baja el programa, espera un poco y prueba de nuevo, hasta tres veces.
async function insiste(a, di) {
  for (let n = 1; ; n++) try { return await escucha(a, di); }
  catch (e) { suelta(); console.warn('Subtítulos, intento', n, e.message); if (n > 2 || !esRed(e)) throw e; di('Se cortó la conexión. Pruebo de nuevo:', 0); await new Promise((ok, no) => { corre = () => no(new Error('cancelado')); setTimeout(ok, n * 4000); }); }
}
async function despierta() { try { return await navigator.wakeLock?.request('screen'); } catch {} }

export async function subeVideo(v, file) {
  if (Object.values(vivo).some(o => o.fase)) return aviso('Espera a que termine el otro video.');
  if (!/^video\//.test(file.type) && !/\.(mov|mp4|m4v|webm)$/i.test(file.name)) return aviso('Ese archivo no es un video.');
  const o = vivo[v.id]; if (o?.url) URL.revokeObjectURL(o.url); if (o?.hecho) URL.revokeObjectURL(o.hecho.url);
  vivo[v.id] = { file, url: URL.createObjectURL(file) };
  if (v.subs) return arma(v);
  vivo[v.id].fase = 'oye'; arma(v); const luz = await despierta();
  try {
    di(v, 'Sacando el sonido:', .02); const w = await insiste(await audio(file), (q, p) => di(v, q, p)); if (w.length < 2) throw new Error('No escuché ninguna voz en ese video.');
    const c = calza(w, v.bloques.map(b => b.x).join(' ')), guion = c.some((p, i) => p[0] !== w[i]?.[0]) || c.length !== w.length;
    v.subs = { g: agrupa(c), guion, estilo: ultimo || 'chicle', alto: .66, tam: 1, n: 0 }; guarda(true); aviso('Subtítulos listos. Revísalos antes de crear el video.');
  } catch (e) { suelta(); vivo[v.id] = e.message === 'cancelado' ? {} : { detalle: e.message, mal: /memory|alloc|oom/i.test(e.message) ? 'Este aparato se quedó sin memoria. Cierra otras pestañas o prueba en un computador.' : esRed(e) ? 'No pude bajar el programa que escucha. Revisa tu conexión y prueba de nuevo.' : e.message }; }
  finally { corre = null; delete vivo[v.id].fase; luz?.release?.(); arma(v); if (v.subs) caja(v)?.scrollIntoView({ block: 'start', behavior: 'smooth' }); }
}

async function graba(v) {
  const o = vivo[v.id], M = await lib(), K = opc(v); if (!window.VideoEncoder || !await M.canEncodeVideo('avc', { width: 1080, height: 1920 })) { o.mal = 'Este navegador no puede crear videos. Prueba con Chrome o Safari al día, o usa el .srt en CapCut.'; return salida(v); }
  Object.assign(o, { fase: 'graba', p: 0, que: 'Poniendo los subtítulos:', mal: null }); salida(v); $('#sub-video')?.pause(); const luz = await despierta(); let c;
  try {
    await letras(); const input = new M.Input({ formats: M.ALL_FORMATS, source: new M.BlobSource(o.file) }), t = await input.getPrimaryVideoTrack(), a = await input.getPrimaryAudioTrack(); if (!t) throw new Error('Ese archivo no trae imagen.');
    const w0 = await t.getDisplayWidth(), h0 = await t.getDisplayHeight(), k = Math.min(1, 1080 / Math.min(w0, h0)), W = Math.round(w0 * k / 2) * 2, H = Math.round(h0 * k / 2) * 2, l = enPantalla(v.subs.g, K.estilo), tela = new OffscreenCanvas(W, H), x = tela.getContext('2d', { alpha: false });
    const aac = a && await a.getCodec() !== 'aac' && await M.canEncodeAudio('aac'), target = new M.BufferTarget();
    c = await M.Conversion.init({ input, output: new M.Output({ format: new M.Mp4OutputFormat({ fastStart: 'in-memory' }), target }), showWarnings: false, ...(aac ? { audio: { codec: 'aac', bitrate: 192e3 } } : {}),
      video: { codec: 'avc', width: W, height: H, fit: 'fill', bitrate: Math.max(4e6, W * H * 4), forceTranscode: true, allowTransformationMetadata: false, process: s => { s.draw(x, 0, 0, W, H); pinta(x, W, H, l, s.timestamp, K); return tela; } } });
    if (c.discardedTracks.some(d => d.track.type === 'video')) throw new Error('Este navegador no puede leer ese formato de video. Expórtalo como MP4 (H.264) y prueba de nuevo.');
    if (a && !c.utilizedTracks.some(d => d.type === 'audio')) throw new Error('No pude conservar el sonido de ese video. Expórtalo como MP4 y prueba de nuevo.');
    c.onProgress = p => di(v, 'Poniendo los subtítulos:', p); corre = () => c.cancel(); await c.execute();
    const file = new File([target.buffer], `${nombre(v) || 'video'}-subtitulos.mp4`, { type: 'video/mp4' }); o.hecho = { file, url: URL.createObjectURL(file) }; v.hecho.subtitulos = true; guarda(true); aviso('Tu video con subtítulos está listo.');
  } catch (e) { if (c?.state !== 'canceled') { console.error(e); o.mal = /^(Este|Ese|No pude)/.test(e.message) ? e.message : 'No se pudo crear el video. Cierra otras pestañas y prueba de nuevo, o usa el .srt en CapCut.'; } }
  finally { corre = null; delete o.fase; luz?.release?.(); salida(v); if (o.hecho && caja(v)) { $('.pasos a[href$="/subtitulos"] i')?.classList.add('on'); const n = $('.lado h3'), b = $('.lado .b'); n.textContent = `${Math.round(avance(v) * PASOS.length)} de ${PASOS.length} pasos`; b.textContent = 'Marcar como pendiente'; b.classList.add('c'); } }
}
// Cualquier cambio deja viejo el archivo que ya se había creado.
const viejo = v => { const o = vivo[v.id]; v.subs.n = (v.subs.n || 0) + 1; guarda(); if (o?.hecho) { URL.revokeObjectURL(o.hecho.url); delete o.hecho; salida(v); } };
export const cambiaSubs = v => viejo(v);
export function montaSubs(v) {
  arma(v); const z = caja(v);
  z.addEventListener('change', e => { if (e.target.id === 'mivideo' && e.target.files[0]) subeVideo(v, e.target.files[0]); const i = e.target.dataset.sub; if (i != null) { if (!corrige(v.subs.g[i], e.target.value)) e.target.value = textoDe(v.subs.g[i]); e.target.closest('li').classList.remove('duda'); viejo(v); dudas(v); } });
  z.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.dataset.sub) { e.preventDefault(); const n = $(`[data-sub="${+e.target.dataset.sub + 1}"]`); e.target.dispatchEvent(new Event('change', { bubbles: true })); n?.focus(); } });
  // Pasar por un bloque marcado y dejarlo igual también cuenta como revisado.
  z.addEventListener('focusout', e => { const i = e.target.dataset?.sub, b = i != null && v.subs?.g[i]; if (b?.d) { delete b.d; e.target.closest('li').classList.remove('duda'); guarda(); dudas(v); } });
  z.addEventListener('focusin', e => { const i = e.target.dataset?.sub, x = $('#sub-video'); if (i != null && x) { x.pause(); x.currentTime = v.subs.g[i].w[0][1] + .01; } });
  for (const t of ['dragover', 'drop']) z.addEventListener(t, e => { if (!e.dataTransfer?.types.includes('Files')) return; e.preventDefault(); if (t === 'drop' && e.dataTransfer.files[0]) subeVideo(v, e.dataTransfer.files[0]); });
}
export const accionesSubs = {
  'sub-para'(v) { corre?.(); },
  'sub-estilo'(v, d) { v.subs.estilo = ultimo = d.i; viejo(v); document.querySelectorAll('[data-a=sub-estilo]').forEach(b => b.setAttribute('aria-pressed', b.dataset.i === d.i)); },
  'sub-ir'(v, d) { const x = $('#sub-video'); if (!x) return aviso('Primero elige el video.'); x.currentTime = v.subs.g[d.i].w[0][1]; x.play().catch(() => {}); },
  'sub-quita'(v, d) { v.subs.g.splice(d.i, 1); viejo(v); if (!v.subs.g.length) delete v.subs; const y = scrollY; arma(v); scrollTo(0, y); },
  'sub-graba': v => graba(v),
  'sub-srt': v => baja(new Blob([srt(v.subs.g)], { type: 'application/x-subrip' }), `${nombre(v) || 'video'}.srt`),
  async 'sub-manda'(v) { try { await navigator.share({ files: [vivo[v.id].hecho.file] }); } catch (e) { if (e.name !== 'AbortError') aviso('No se pudo compartir. Usa «Guardar video».'); } },
  'sub-otra'(v) { if (!confirm('Esto borra los subtítulos de este video. ¿Seguir?')) return; const o = vivo[v.id]; if (o?.url) URL.revokeObjectURL(o.url); if (o?.hecho) URL.revokeObjectURL(o.hecho.url); delete vivo[v.id]; delete v.subs; delete v.hecho.subtitulos; guarda(true); arma(v); } };
// Si se cierra la pestaña a medio camino, avisa.
addEventListener('beforeunload', e => { if (Object.values(vivo).some(o => o.fase)) e.preventDefault(); });
