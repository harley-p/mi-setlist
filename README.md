# 🎵 Mi Setlist

Busca canciones en el catálogo real de iTunes y organízalas en playlists que siguen ahí al recargar la página.

Proyecto integrador del Módulo 5 de Code 201 (EnterTechSchool), construido con la IA como copiloto.

🔗 **Sitio publicado:** [harley-p.github.io/mi-setlist](https://harley-p.github.io/mi-setlist/)

## Stack

- HTML semántico + CSS con variables (Grid y Flexbox, mobile-first)
- JavaScript con **módulos ESM** (`import` / `export`), sin frameworks
- [iTunes Search API](https://performance-partners.apple.com/search-api) con `fetch` + `async/await`
- `localStorage` + `JSON` para guardar las playlists
- GitHub Pages

## Cómo correrlo en tu computadora

Los módulos ESM **no funcionan** abriendo `index.html` con doble clic (`file://`). Usa un servidor local:

1. Abre la carpeta en VS Code.
2. Pulsa **Go Live** (extensión Live Server), o en la terminal: `python -m http.server 5500`.
3. Abre `http://127.0.0.1:5500`.

## Estructura

```
mi-setlist/
├── index.html
├── css/styles.css
├── js/
│   ├── app.js            ← arranque y eventos (evento → estado → guardar() → render())
│   ├── state.js          ← estado central y funciones que lo cambian
│   ├── api.js            ← fetch a iTunes + adaptador
│   ├── storage.js        ← localStorage con try/catch
│   ├── ui.js             ← render(), avisos, modal de confirmación
│   ├── compartir.js      ← HU09: texto y enlace de WhatsApp (funciones puras)
│   └── models/Cancion.js ← class Cancion
├── HISTORIAS.md          ← mis 8 historias de usuario
├── SPRINTS.md            ← plan de 2 sprints
└── PROMPTS.md            ← registro del trabajo con la IA
```

## Historias de usuario

Las 8 HUs con sus criterios de aceptación están en [HISTORIAS.md](HISTORIAS.md) y el plan en [SPRINTS.md](SPRINTS.md).

| Sprint | HUs |
|---|---|
| 1 | HU01 Buscar con estados · HU02 Crear playlists · HU03 Agregar canciones · HU04 Persistencia |
| 2 | HU05 Quitar canciones · HU06 Renombrar/eliminar · HU07 Estadísticas · HU08 Ordenar |
| Propias | HU09 Compartir por WhatsApp · HU10 Escuchar el preview |

## Cómo se usa

1. Escribe un artista o una canción (ej. **Soda Stereo**) y pulsa **Buscar**. Pulsa **▶** para escuchar 30 segundos.
2. En **Mis playlists**, crea una playlist (ej. **Road trip**): queda activa, resaltada en verde.
3. Pulsa **+ Agregar** en los resultados: la canción va a la playlist activa. Si ya está, el botón dice **✓ En la playlist**.
4. En la playlist activa ves el resumen (canciones · duración · artista más repetido). Puedes ordenarla, quitar canciones con **✕**, **Renombrar** o **Eliminar** la playlist. Lo irreversible pide confirmación.
5. Pulsa **📲 Compartir** para enviarla por WhatsApp.
6. Recarga la página: todo sigue ahí. Si los datos guardados se dañan, la app ofrece **Empezar de cero**.

## Decisiones técnicas

- **Búsqueda con botón, no en cada tecla:** la API acepta ~20 solicitudes por minuto y responde 403 si te pasas. Mientras busca, el botón se desactiva.
- **"No encontrado" no es "error":** sin coincidencias iTunes responde 200 con `results: []`, y la app lo muestra como estado vacío. El error (sin red o 403) trae un botón **Reintentar**.
- **Adaptador:** `api.js` traduce `trackName`, `artistName`, `artworkUrl100`… a la clase `Cancion`. El resto de la app no conoce la forma de iTunes.
- **CRUD inmutable:** agregar crea arrays nuevos con spread y `.map`; los ids de playlist usan `crypto.randomUUID()`.
- **Persistencia robusta:** `storage.js` envuelve `JSON.parse` en `try/catch`, valida cada campo y reconstruye `Date` y `Cancion` al cargar. Si los datos están dañados, la app muestra **Empezar de cero** en vez de quedarse en blanco (auditoría CR-01/CR-02).
- **Modal propio y reutilizable:** `pedirConfirmacion(mensaje, accion)` guarda qué hacer en una función; el mismo modal sirve para quitar canciones y eliminar playlists.
- **Estadísticas y orden sin mutar:** funciones puras con `reduce` y `[...canciones].sort(...)`; el orden se guarda.
- **Un solo reproductor:** un único `Audio` para toda la app, así nunca suenan dos previews a la vez.

La auditoría y el plan de pruebas están en [SPRINTS.md](SPRINTS.md#code-review--auditoría-del-sprint-1-clase-19).
