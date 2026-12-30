// Portada 1080×1920. Lo importante queda dentro del cuadro 3:4 que muestran las grillas de TikTok e Instagram.
const C = { rosa:['#FFA6D2','#3B0614','#C4102B'], cereza:['#C4102B','#FFFFFF','#FFA6D2'], menta:['#B8F2DA','#3B0614','#FFA6D2'], vino:['#3B0614','#FFA6D2','#C4102B'] };
export const ESTILOS = { rosa:'Chicle', cereza:'Cereza', menta:'Menta', vino:'Noche' };
export const carga = src => new Promise((ok, no) => { const i = new Image(); if (/^http/.test(src)) i.crossOrigin = 'anonymous'; i.onload = () => ok(i); i.onerror = () => no(new Error('No se pudo cargar esa foto')); i.src = src; });
function globo(x, X, Y, R, c) { x.fillStyle = c; x.beginPath(); x.arc(X, Y, R, 0, 7); x.fill(); x.strokeStyle = '#fff'; x.lineWidth = R * .13; x.lineCap = 'round'; x.beginPath(); x.arc(X, Y, R * .72, 3.45, 4.5); x.stroke(); x.fillStyle = '#fff'; x.beginPath(); x.arc(X - R * .69, Y + R * .06, R * .075, 0, 7); x.fill(); }
export async function dibuja(cv, { l1, l2, serie, estilo = 'rosa', foto, zoom = 1, y = 0 }) {
  await document.fonts.load('80px Bagel'); const x = cv.getContext('2d'), [bg, tx, gl] = C[estilo] || C.rosa; cv.width = 1080; cv.height = 1920;
  x.fillStyle = bg; x.fillRect(0, 0, 1080, 1920);
  const alto = 1130;
  if (foto) { const e = Math.max(1080 / foto.width, alto / foto.height) * zoom, w = foto.width * e, h = foto.height * e; x.save(); x.beginPath(); x.rect(0, 0, 1080, alto); x.clip(); x.drawImage(foto, (1080 - w) / 2, (alto - h) * (.3 + y * .7), w, h); x.restore(); }
  else globo(x, 540, 640, 400, gl);
  x.fillStyle = bg; x.beginPath(); x.ellipse(540, 1330, 900, 330, 0, 0, 7); x.fill(); x.fillRect(0, 1330, 1080, 600);
  x.textAlign = 'center'; x.textBaseline = 'alphabetic';
  const cabe = (t, max) => { let s = max; do { x.font = `${s}px Bagel`; s -= 4; } while (x.measureText(t).width > 940 && s > 40); return s; };
  const parte = t => { x.font = '150px Bagel'; if (x.measureText(t).width < 1150) return [t]; const p = t.split(' '), m = Math.ceil(p.length / 2); return p.length > 1 ? [p.slice(0, m).join(' '), p.slice(m).join(' ')] : [t]; };
  let Y = 1235; x.fillStyle = tx; for (const r of parte((l1 || '').toLowerCase())) { const s = cabe(r, 190); Y += s * .82; x.fillText(r, 540, Y); Y += 18; }
  const s = cabe((l2 || '').toLowerCase(), 92); x.fillStyle = tx; Y += s + 12; x.fillText((l2 || '').toLowerCase(), 540, Y);
  x.font = '46px Bagel'; const n = x.measureText(serie).width + 130; x.fillStyle = estilo === 'cereza' ? '#3B0614' : '#C4102B'; x.beginPath(); x.roundRect(540 - n / 2, 1062, n, 88, 44); x.fill(); globo(x, 540 - n / 2 + 48, 1106, 28, '#FFA6D2'); x.fillStyle = '#fff'; x.fillText(serie, 540 + 34, 1122);
}
