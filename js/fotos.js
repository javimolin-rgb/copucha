// Busca fotos con licencia libre en Wikimedia Commons y Openverse.
const txt = h => (h || '').replace(/<[^>]*>/g, '').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
async function commons(q, headers) {
  const u = 'https://commons.wikimedia.org/w/api.php?' + new URLSearchParams({ action:'query', format:'json', origin:'*', generator:'search', gsrnamespace:6, gsrlimit:24, gsrsearch:`${q} filetype:bitmap`, prop:'imageinfo', iiprop:'url|size|extmetadata', iiurlwidth:480, iiextmetadatafilter:'Artist|LicenseShortName' });
  const r = await fetch(u, { headers }); if (!r.ok) throw new Error('Wikimedia ' + r.status);
  const j = await r.json(); if (j.error) throw new Error('Wikimedia ' + j.error.code);
  return Object.values(j.query?.pages || {}).sort((a, b) => a.index - b.index).filter(p => p.imageinfo?.[0]?.width > 500).map(p => { const i = p.imageinfo[0], m = i.extmetadata || {};
    return { m: i.thumburl, g: i.width > 2000 ? i.thumburl.replace(/\/\d+px-/, '/1280px-') : i.url, p: i.descriptionurl, a: txt(m.Artist?.value).slice(0, 70) || 'Autor en la página', l: txt(m.LicenseShortName?.value) || 'Ver licencia', t: p.title.replace(/^File:|\.\w+$/g, '') }; });
}
async function openverse(q, headers) {
  const r = await fetch('https://api.openverse.org/v1/images/?' + new URLSearchParams({ q, page_size: 20, license_type: 'commercial,modification' }), { headers }); if (!r.ok) throw new Error('Openverse ' + r.status);
  return ((await r.json()).results || []).map(i => ({ m: i.thumbnail, g: i.url, p: i.foreign_landing_url, a: i.creator || 'Autor en la página', l: `CC ${(i.license || '').toUpperCase()} ${i.license_version || ''}`.trim(), t: i.title || q }));
}
// Las miniaturas de Openverse tienen límite de uso; las de Flickr y Wikimedia no pasan por ahí.
export const mini = f => {
  if (!f.m.includes('api.openverse.org')) return f.m;
  if (/staticflickr\.com/.test(f.g)) return f.g.replace(/(_[a-z])?\.(jpg|png)$/, '_n.jpg');
  const w = f.g.match(/^(https:\/\/upload\.wikimedia\.org\/wikipedia\/commons)\/(\w\/\w\w\/([^/]+\.(?:jpe?g|png)))$/i);
  return w ? `${w[1]}/thumb/${w[2]}/330px-${w[3]}` : f.m;
};
export async function buscarFotos(q, headers) {
  const r = await Promise.allSettled([commons(q, headers), openverse(q, headers)]);
  const ok = r.filter(x => x.status === 'fulfilled').flatMap(x => x.value);
  if (!ok.length && r.some(x => x.status === 'rejected')) throw new Error(r.filter(x => x.status === 'rejected').map(x => x.reason.message).join(' y '));
  const v = new Set(); const sin = u => (u || '').replace(/\?utm_.*$/, ''); return ok.map(f => ({ ...f, g: sin(f.g), m: sin(f.m) })).filter(f => /^https:/.test(f.g || '') && /^https:/.test(f.m || '') && !v.has(f.p) && v.add(f.p)).map(f => ({ ...f, m: mini(f) }));
}
