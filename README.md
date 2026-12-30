# copucha

Plataforma para armar **Copucha Pop** (@copuchapop): historias de famosos para TikTok e Instagram.

**Ábrela aquí:** https://javimolin-rgb.github.io/copucha/

## Qué trae

- **Inicio:** el próximo video y la lista para partir.
- **Ideas:** 42 historias por investigar, el radar de farándula del día y fórmulas de gancho.
- **Videos:** cada video en seis pasos: historia, guion, fotos, grabar, portada y publicar. Hay 13 guiones escritos.
- **Plan:** ocho semanas, del 4 de enero al Festival de Viña 2027.
- **Estudio:** qué le funciona al perfil de referencia, con 3.293 publicaciones medidas.
- **Marca:** nombres de usuario, logo, colores, letras, voz, bios y archivos.

## Antes de publicar una historia

Cada guion trae fuentes y una lista de datos por confirmar en el paso «Historia». Confírmalos: se habla de personas reales.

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
