export const h = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' })[c]);
export const url = u => /^(https?:\/\/|fotos\/[\w./-]+$)/.test(u || '') ? h(u) : '#';
export const $ = (s, e = document) => e.querySelector(s);
export const num = n => n >= 1e6 ? (n / 1e6).toLocaleString('es-CL', { maximumFractionDigits: 1 }) + ' M' : n >= 1e4 ? Math.round(n / 1e3).toLocaleString('es-CL') + ' mil' : Number(n).toLocaleString('es-CL');
const D = ['dom','lun','mar','mié','jue','vie','sáb'], M = ['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
const p = f => { const [a, m, d] = f.split('-').map(Number); return new Date(a, m - 1, d); };
export const fecha = f => f ? `${D[p(f).getDay()]} ${p(f).getDate()} ${M[p(f).getMonth()]}` : 'sin fecha';
export const dia = f => f ? `<div class="dia"><small>${D[p(f).getDay()]}</small>${p(f).getDate()}<small>${M[p(f).getMonth()]}</small></div>` : '<div class="dia"><small>sin<br>fecha</small></div>';
let r; export function aviso(t) { const a = $('#aviso'); a.textContent = t; a.classList.add('on'); clearTimeout(r); r = setTimeout(() => a.classList.remove('on'), Math.max(2600, t.length * 55)); }
export async function copia(t, dicho) { try { await navigator.clipboard.writeText(t); } catch { const e = document.createElement('textarea'); e.value = t; document.body.append(e); e.select(); document.execCommand('copy'); e.remove(); } aviso(dicho); }
export function baja(blob, n) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = n; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }
// El robot actualiza data/ en main sin volver a publicar el sitio: se lee primero de ahí.
export async function datos(n) {
  const u = location.hostname.split('.')[0], r = location.pathname.split('/')[1], l = [`data/${n}.json`];
  if (location.hostname.endsWith('.github.io') && r) l.unshift(`https://raw.githubusercontent.com/${u}/${r}/main/data/${n}.json`);
  for (const f of l) try { const x = await fetch(f, { cache: 'no-cache' }); if (x.ok) return await x.json(); } catch {}
}
