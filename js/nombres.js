// Nombres revisados el 30 de diciembre de 2026: no existen en TikTok ni muestran perfil público en Instagram.
export const NOMBRES = [
  { u:'javicopucha', n:'Javi Copucha', perfil:'Javi Copucha | Farándula', saludo:'Soy Javi, tengo copucha, y hoy', por:'El que elegiste. Eres tú, no un programa, y calza con el globo de chicle.' },
  { u:'tengocopucha', n:'Tengo copucha', saludo:'Tengo copucha, y hoy', por:'Una persona hablando, pero sin tu nombre. Corto y se escribe como suena.' },
  { u:'andocopuchando', n:'Ando copuchando', saludo:'Ando copuchando, y hoy', por:'Juguetón y muy chileno. Más largo de escribir.' },
  { u:'adivinaquesupe', n:'Adivina qué supe', saludo:'Adivina qué supe. Hoy', por:'Suena a mensaje de WhatsApp a las once de la noche. Se entiende en cualquier país.' },
  { u:'nosabesloquesupe', n:'No sabes lo que supe', saludo:'No sabes lo que supe. Hoy', por:'Puro gancho, y también sirve fuera de Chile. Es largo.' },
  { u:'sientatequetecuento', n:'Siéntate que te cuento', saludo:'Siéntate que te cuento. Hoy', por:'El más cercano de todos. Es el más largo, así que cuesta más etiquetarlo.' },
  { u:'copuchapop', n:'Copucha Pop', saludo:'Esto es Copucha Pop, y hoy', por:'El primero que vimos. Suena más a programa.' } ];
export const quien = u => NOMBRES.find(n => n.u === u) || NOMBRES[0];
export const saluda = (t, u) => { for (const n of NOMBRES) if (t.startsWith(n.saludo)) return quien(u).saludo + t.slice(n.saludo.length); return t; };
export const MAS = ['javinolosupera','javiyasabe','javisupo','tecopucheo','melasetodas','mesoplaron','segunmitia','todavianolosupero','peroesperate','quedepegada','copuchaconmigo','profedefarandula','tecuentoaltiro','cachaloquesupe','mesoplaronalgo','traigocopucha','tengounacopucha','mecontaronunacopucha','supelacopucha','yosupelacopucha','tecuentolacopucha','esperatequetecuento','notevasacreer','mecontaroneso','tengouncahuin'];
const limpio = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');
export const conNombre = s => { const n = limpio(s); return n ? [`${n}tienecopucha`, `lacopuchade${n}`, `${n}copucha`, `${n}tecuenta`, `copuchascon${n}`].filter(x => x.length <= 24) : []; };
