import { SERIES, estado } from './store.js';
import { quien } from './nombres.js';
export function pedido(v) {
  const largo = { gran:'540 a 660 palabras (unos 3 minutos)', chiclito:'370 a 440 palabras (cerca de 2 minutos)', revento:'530 a 660 palabras (unos 3 minutos), con 4 noticias de los últimos 7 días' }[v.serie];
  return `Escribes los guiones de @${quien(estado().usuario).u}, la cuenta personal de alguien de Chile en TikTok e Instagram que cuenta historias de cultura pop a cámara, con fotos de fondo (pantalla verde).

TEMA: ${v.titulo || '(sin título)'}
SERIE: ${SERIES[v.serie]}
${v.pista ? 'QUÉ INVESTIGAR: ' + v.pista : ''}

PRIMERO investiga en la web. Usa solo hechos que encuentres en al menos dos fuentes confiables. Lo que venga de una sola persona va como "según contó…". Nada de rumores presentados como hechos, nada sobre menores ni salud mental sin confirmación pública de la persona.

ESCRIBE un guion de ${largo}, para leer en voz alta, en español de Chile suave: tuteo, frases cortas, tono de amiga o amigo que te cuenta algo increíble. Se alarga con más hechos, citas y detalles comprobados, nunca con relleno ni repitiendo.

ESTRUCTURA, un bloque por foto, de 25 a 55 palabras cada uno (${v.serie === 'chiclito' ? '9 a 11' : '12 a 16'} bloques):
- Gancho: una pregunta que ponga a quien mira en el lugar del protagonista ("¿Te imaginas que…? Le pasó a…"), o "¿Me creerías si te digo que…?", o "¿Te acuerdas de…?". Menos de 8 segundos.
- Entrada: "${quien(estado().usuario).saludo} es la de…".
- Quién es: de dónde la gente conoce a cada persona (la teleserie, la canción, el personaje), dicho para alguien que nunca la ha escuchado nombrar. Desde el gancho tiene que quedar claro de qué obra o grupo se trata.
- Contexto: año y lugar concretos.
- Nudo: ${v.serie === 'chiclito' ? '4 o 5' : '6 a 10'} bloques, repartidos antes y después del giro; cada uno abre una pregunta nueva. Detalles específicos (edades, fechas, citas).
- Giro: donde todo cambia.
- Pop: el dato más fuerte, dicho en pocas palabras.
- Cierre: qué pasó después y una pregunta fácil de contestar en comentarios.
No uses muletillas de otras cuentas ("no tiene que imaginarse nada", "are you ready", "let's go").

RESPONDE SOLO con este JSON, sin texto alrededor:
{"titulo":"","portada":["LÍNEA CORTA","segunda línea"],"otros":["gancho alternativo 1","gancho alternativo 2"],"bloques":[{"t":"Gancho","x":"texto","f":"búsqueda de foto, 2 a 4 palabras, nombre de la persona o lugar"}],"fuentes":[["Medio: título","https://…"]],"datos":[["hecho comprobado que usa el guion",0]],"ojo":["en qué no coinciden las fuentes y cómo decirlo"],"revisar":["dato que conviene confirmar antes de grabar"],"caption":"en minúsculas, con pregunta","tags":"#copucha #…"}
En "datos", el número es la posición de su fuente en "fuentes", desde 0.`;
}
export function lee(txt) {
  const a = txt.indexOf('{'), z = txt.lastIndexOf('}'); if (a < 0 || z < a) throw new Error('No encontré el guion en esa respuesta. Copia la respuesta completa de Claude.');
  let j; try { j = JSON.parse(txt.slice(a, z + 1)); } catch { throw new Error('La respuesta llegó cortada. Pídele a Claude que la repita completa.'); }
  if (!Array.isArray(j.bloques) || !j.bloques.length) throw new Error('La respuesta no trae bloques de guion.');
  const s = x => typeof x === 'string' ? x : '', l = x => Array.isArray(x) ? x : [];
  return { titulo: s(j.titulo), portada: [s(l(j.portada)[0]), s(l(j.portada)[1])], otros: l(j.otros).map(s).filter(Boolean), bloques: j.bloques.map(b => ({ t: s(b?.t) || 'Nudo', x: s(b?.x), f: s(b?.f) })), fuentes: l(j.fuentes).map(f => [s(f?.[0]) || s(f?.[1]), s(f?.[1])]).filter(f => /^https?:\/\//.test(f[1])), datos: l(j.datos).filter(d => s(d?.[0])).map(d => [d[0], Number.isInteger(d[1]) ? d[1] : -1]), ojo: l(j.ojo).map(s).filter(Boolean), revisar: l(j.revisar).map(s).filter(Boolean), caption: s(j.caption), tags: s(j.tags) };
}
export async function escribe(v, clave, avisa) {
  const { default: Anthropic } = await import('./anthropic.js');
  const c = new Anthropic({ apiKey: clave, dangerouslyAllowBrowser: true });
  const messages = [{ role: 'user', content: pedido(v) }];
  try {
    for (let n = 0; n < 5; n++) {
      const st = c.beta.messages.stream({ model: 'claude-opus-5-6', max_tokens: 32000, betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default', output_config: { effort: 'medium' }, tools: [{ type: 'web_search_20260318', name: 'web_search', max_uses: 8 }], messages });
      st.on('streamEvent', e => { const t = e.type === 'content_block_start' && e.content_block.type; if (t === 'server_tool_use') avisa('Buscando en la web…'); else if (t === 'thinking') avisa('Pensando la historia…'); else if (t === 'text') avisa('Escribiendo el guion…'); });
      const m = await st.finalMessage();
      if (m.stop_reason === 'pause_turn') { messages.push({ role: 'assistant', content: m.content }); continue; }
      if (m.stop_reason === 'refusal') throw new Error('Claude prefirió no escribir sobre este tema. Prueba con otro enfoque.');
      if (m.stop_reason === 'max_tokens') throw new Error('El guion quedó demasiado largo y se cortó. Inténtalo de nuevo.');
      return lee(m.content.filter(b => b.type === 'text').map(b => b.text).join(''));
    }
    throw new Error('La investigación se alargó demasiado. Inténtalo con un tema más acotado.');
  } catch (e) {
    if (e instanceof Anthropic.AuthenticationError) throw new Error('Esa clave no funciona. Revísala en Ajustes.');
    if (e instanceof Anthropic.RateLimitError) throw new Error('Llegaste al límite de tu cuenta por ahora. Espera un minuto y repite.');
    if (e instanceof Anthropic.APIConnectionError) throw new Error('No hay conexión con Claude. Revisa tu internet.');
    if (e instanceof Anthropic.APIError) throw new Error('Claude respondió con un error: ' + e.message);
    throw e;
  }
}
