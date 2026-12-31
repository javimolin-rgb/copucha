// Pasa la voz a texto dentro del navegador (Whisper). Corre aparte para que la página no se pegue.
// El audio no sale del aparato: lo único que se baja es el modelo, y queda guardado para la próxima.
// La biblioteca se carga con la versión fija; si un servidor no responde, prueba con el otro.
const SITIOS = ['https://cdn.jsdelivr.net/npm/', 'https://unpkg.com/'];
async function biblioteca() {
  let e; for (const s of SITIOS) try { const T = await import(s + '@huggingface/transformers@4.4.0/dist/transformers.min.js'); T.env.allowLocalModels = false; if (s !== SITIOS[0]) T.env.backends.onnx.wasm.wasmPaths = `${s}onnxruntime-web@1.31.1/dist/`; return T; } catch (x) { e = x; }
  throw e;
}
const HZ = 16000, PESO = 78e6; let voz;
async function prepara() {
  if (voz) return; const partes = {}, { pipeline } = await biblioteca();
  voz = await pipeline('automatic-speech-recognition', 'onnx-community/whisper-base_timestamped', { dtype: { encoder_model: 'q8', decoder_model_merged: 'q8' }, device: 'wasm',
    progress_callback: p => { if (p.status !== 'progress' || !p.total) return; partes[p.file] = [p.loaded, p.total]; const l = Object.values(partes); postMessage({ t: 'baja', p: Math.min(1, l.reduce((n, x) => n + x[0], 0) / Math.max(PESO, l.reduce((n, x) => n + x[1], 0))) }); } });
}
onmessage = async ({ data }) => {
  try {
    await prepara(); if (!data.audio) return postMessage({ t: 'pronto' });
    const { audio, de, n } = data, r = await voz(audio, { language: 'spanish', task: 'transcribe', return_timestamps: 'word' }), fin = audio.length / HZ, w = [];
    for (const c of r.chunks || []) { const x = c.text.trim(), i = Math.min(fin, c.timestamp[0] ?? 0); if (x) w.push([x, +(de + i).toFixed(2), +(de + Math.max(i + .05, Math.min(fin, c.timestamp[1] ?? i + .3))).toFixed(2)]); }
    postMessage({ t: 'trozo', n, w });
  } catch (e) { postMessage({ t: 'error', e: String(e?.message || e) }); }
};
