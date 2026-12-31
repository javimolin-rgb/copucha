# copucha

Plataforma para armar una cuenta de historias de famosos en TikTok e Instagram. La cuenta es **@javicopucha**.

**Ábrela aquí:** https://javimolin-rgb.github.io/copucha/

## Qué trae

- **Inicio:** el próximo video y la lista para partir.
- **Ideas:** 48 historias con guion listo (24 son peleas), el radar de farándula del día y fórmulas de gancho.
- **Videos:** cada video en seis pasos: historia, guion, fotos, grabar, portada y publicar. Hay 62 guiones listos, cada uno con sus datos, fuentes, fotos y portada.
- **Subtítulos:** cada video tiene un paso para subir el archivo ya grabado. La plataforma transcribe la voz en el navegador, corrige los nombres con el guion y entrega un MP4 con los subtítulos puestos en los estilos de la marca (`js/subtitulos.js`, `js/subs.js`, `js/voz.js`). El video nunca sale del aparato. Usa [Transformers.js](https://github.com/huggingface/transformers.js) (Apache 2.0), que se carga desde jsDelivr con la versión fija, y [Mediabunny](https://mediabunny.dev) (MPL 2.0), que está en `lib/`. El modelo Whisper se baja de Hugging Face la primera vez.
- **Plan:** doce semanas desde el 4 de enero, con una pelea cada viernes y dos semanas para el Festival de Viña 2027. Las historias se mueven en un calendario y las demás se acomodan solas (`js/mueve.js`); ahí mismo están las frases que cambian si un guion sale otro día.
- **Estudio:** qué le funciona al perfil de referencia, con 3.293 publicaciones medidas.
- **Marca:** logo, colores, letras, voz, bios, archivos y otros nombres de usuario por si el elegido está tomado (al cambiarlo cambia todo lo demás).

## Los guiones

Los del calendario están en `js/guiones.js` y los del banco en `js/banco.js`. Las historias grandes duran unos tres minutos y los Chiclitos, dos. Cada uno trae `datos` (lo comprobado, con su fuente) y `ojo` (dónde no coinciden las fuentes y cómo decirlo). Las fotos y portadas elegidas están en `js/elegidas.js`, con autor, licencia y link al original, y los archivos en `fotos/`. Son de Wikimedia Commons y Flickr, todas con licencias que permiten uso comercial dando el crédito.

El resumen de los lunes se escribe con noticias de esa semana. Si `data/semana.json` trae una lista de guiones con los mismos campos y el `id` del lunes (`r-2`, `r-3`…), la plataforma lo carga sola en el calendario.

## Dónde queda todo

- Los cambios se guardan en el navegador. Baja un respaldo desde «Ajustes».
- La clave de la API de Claude es opcional y también queda solo en el navegador. Nunca la subas a este repositorio, que es público.

## Cómo se actualiza

`.github/workflows/radar.yml` corre `scripts/actualizar.mjs` cada mañana. Renueva `data/radar.json` (noticias, búsquedas y Wikipedia) y completa `data/fotos.json` con fotos libres para los guiones. Para correrlo a mano: pestaña **Actions**, «Radar y fotos», **Run workflow**.

## Correrlo en tu computador

```bash
python3 -m http.server 8000
```

No hay nada que compilar. Las letras tienen licencia OFL (en `fonts/`).

## Reventó de cada semana

`data/semana.json` guarda los guiones que llegan después. La plataforma los carga sola en los videos de Reventó que siguen con espacios por completar; no toca los que ya editaste.

Para agregar uno: escribe el guion en un JSON con la forma de los de `js/guiones.js` (id `r-2` a `r-7`) y corre `node scripts/semana.mjs guion.json`. Revisa largo, estructura y fuentes, y le pone fotos con licencia libre. `node scripts/semana.mjs --fotos "nombre"` muestra las fotos que hay.
