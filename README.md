# 🎵 Mi Setlist

Busca canciones en el catálogo real de iTunes, escúchalas 30 segundos y organízalas en playlists que siguen ahí al recargar la página. Muestra estadísticas, permite ordenar y comparte la playlist por WhatsApp.

Proyecto integrador final de Code 201 (EnterTechSchool), construido con la IA como copiloto.

🔗 **Sitio publicado:** [harley-p.github.io/mi-setlist](https://harley-p.github.io/mi-setlist/)

## Stack

- HTML semántico + CSS con variables (Grid y Flexbox, mobile-first)
- JavaScript con **módulos ESM** (`import` / `export`), sin frameworks
- [iTunes Search API](https://performance-partners.apple.com/search-api) con `fetch` + `async/await`
- `localStorage` + `JSON` para guardar las playlists
- GitHub Pages

## Cómo correrlo en tu computadora

Los módulos ESM **no funcionan** abriendo `index.html` con doble clic (`file://`). Usa un servidor local:

1. Clona el repo: `git clone https://github.com/harley-p/mi-setlist.git`
2. Abre la carpeta en VS Code y pulsa **Go Live** (extensión Live Server), o en la terminal: `python -m http.server 5500`.
3. Abre `http://127.0.0.1:5500`.

## Estructura

```
mi-setlist/
├── index.html
├── css/styles.css
├── js/
│   ├── app.js            ← arranque y eventos (evento → estado → guardar() → render())
│   ├── state.js          ← estado central, CRUD inmutable, estadísticas y orden
│   ├── api.js            ← fetch a iTunes + adaptador (async/await, try/catch, throw)
│   ├── storage.js        ← localStorage con try/catch y validación
│   ├── ui.js             ← render(), avisos, modal de confirmación
│   ├── compartir.js      ← HU09: texto y enlace de WhatsApp (funciones puras)
│   └── models/Cancion.js ← class Cancion
├── img/capturas/         ← capturas de los estados de la app
├── HISTORIAS.md          ← 10 historias de usuario con criterios de aceptación
├── SPRINTS.md            ← plan de 2 sprints, auditoría y plan de pruebas
└── PROMPTS.md            ← registro del trabajo con la IA
```

## Historias de usuario implementadas

Los criterios de aceptación están en [HISTORIAS.md](HISTORIAS.md); el plan y la auditoría, en [SPRINTS.md](SPRINTS.md).

| Tipo | HU | Qué hace |
|---|---|---|
| Base · Sprint 1 | HU01 | Buscar canciones en iTunes, con estados cargando / sin resultados / error |
| Base · Sprint 1 | HU02 | Crear playlists y elegir la activa |
| Base · Sprint 1 | HU03 | Agregar canciones a la playlist activa, sin repetir |
| Base · Sprint 1 | HU04 | Las playlists se guardan y sobreviven a datos dañados |
| Base · Sprint 2 | HU05 | Quitar canciones, con modal de confirmación propio |
| Base · Sprint 2 | HU06 | Renombrar y eliminar playlists |
| Base · Sprint 2 | HU07 | Estadísticas: canciones, duración total, artista más repetido |
| Base · Sprint 2 | HU08 | Ordenar por fecha, título, artista o duración |
| **Propia** | HU09 | Compartir la playlist por WhatsApp |
| **Propia** | HU10 | Escuchar el preview de 30 segundos |

## Cómo se usa

1. Escribe un artista o una canción (ej. **Soda Stereo**) y pulsa **Buscar**. Pulsa **▶** para escuchar 30 segundos.
2. En **Mis playlists**, crea una playlist (ej. **Road trip**): queda activa, resaltada en verde.
3. Pulsa **+ Agregar** en los resultados: la canción va a la playlist activa. Si ya está, el botón dice **✓ En la playlist**.
4. En la playlist activa ves el resumen (canciones · duración · artista más repetido). Puedes ordenarla, quitar canciones con **✕**, **Renombrar** o **Eliminar** la playlist. Lo irreversible pide confirmación.
5. Pulsa **📲 Compartir** para enviarla por WhatsApp.
6. Recarga la página: todo sigue ahí. Si los datos guardados se dañan, la app ofrece **Empezar de cero**.

## Promesas y `try/catch` en cada historia

La regla: **lo que puede fallar va en `try/catch`, y la pantalla siempre dice en qué estado está.**

| HU | ¿Usa promesas? | ¿Dónde hay `try/catch`? | Qué ve el usuario si algo falla |
|---|---|---|---|
| HU01 Buscar | **Sí:** `fetch` y `response.json()` con `async/await` | `api.js`: en `fetch` (sin red) y en `response.json()` (respuesta inválida); `throw` si `!response.ok` o 403. `app.js`: `try/catch/finally` en `buscar()` | "No se pudo conectar con iTunes…" + **Reintentar** |
| HU02 Crear playlists | No (síncrona) | — (valida el nombre antes de crear) | Aviso: "Ponle un nombre…" / "Ya tienes una playlist llamada…" |
| HU03 Agregar | No | — | Aviso: "Primero crea o elige una playlist" / "ya está en…" |
| HU04 Persistencia | No (`localStorage` es síncrono) | `storage.js`: `try/catch` en `setItem` (almacenamiento lleno o bloqueado), en `getItem` y en `JSON.parse` (datos dañados) | Banner fijo con **Empezar de cero** / "No se pudo guardar…" |
| HU05 Quitar | No | Pasa por `actualizar()` → `guardar()` (con `try/catch`) | — |
| HU06 Renombrar/eliminar | No | Pasa por `guardar()` | Aviso de nombre vacío o repetido |
| HU07 Estadísticas | No (funciones puras) | — | — |
| HU08 Ordenar | No | `cargar()` valida el orden guardado | Si el valor es raro, vuelve a "orden en que las agregué" |
| HU09 Compartir | No | — | — |
| HU10 Preview | **Sí:** `audio.play()` devuelve una promesa | `.catch()` sobre `reproductor.play()` | "No se pudo reproducir el preview." |

**HU01: la búsqueda completa** (`app.js`)

```js
async function buscar(termino) {
  iniciarBusqueda(termino);          // estado "cargando" → se ve el spinner
  actualizar();
  try {
    const canciones = await buscarCanciones(termino);   // la promesa de fetch
    recibirResultados(canciones);    // "ok" o "vacio"
  } catch (error) {
    registrarError(error.message);   // "error" con mensaje claro
  } finally {
    actualizar();                    // pase lo que pase, la pantalla muestra el estado final
  }
}
```

**HU01: `fetch` no falla con 403 o 500** (`api.js`): hay que revisarlo a mano y lanzar el error.

```js
if (response.status === 403) throw new Error("Hiciste muchas búsquedas seguidas. Espera un minuto…");
if (!response.ok) throw new Error(`iTunes respondió con un error (${response.status}).`);
```

"Sin resultados" **no** es un error: iTunes responde 200 con `results: []`, y la app lo muestra como estado vacío.

**HU04: `JSON.parse` dentro de `try/catch`** (`storage.js`)

```js
try {
  const datos = JSON.parse(texto);
  if (!Array.isArray(datos?.playlists)) throw new Error("No hay una lista de playlists");
  // … valida cada campo y reconstruye Date y Cancion
} catch (error) {
  return { ...vacio, datosDanados: true };   // app.js muestra "Empezar de cero"
}
```

**HU10: la promesa de `play()`** (`app.js`)

```js
reproductor.play().catch(function () {   // sin conexión o el navegador lo bloqueó
  detenerPreview();
  actualizar();
  mostrarAviso("No se pudo reproducir el preview.", "error");
});
```

## Capturas de los estados

| Cargando… | Error (con Reintentar) |
|---|---|
| ![Spinner y botón "Buscando…" mientras llega la respuesta de iTunes](img/capturas/cargando.png) | ![Mensaje de error de conexión con el botón Reintentar](img/capturas/error.png) |

| Sin resultados (no es error) | Datos guardados dañados |
|---|---|
| ![Mensaje "No encontramos canciones para zzzzz"](img/capturas/sin-resultados.png) | ![Banner rojo con el botón Empezar de cero](img/capturas/datos-danados.png) |

## Mis 2 decisiones técnicas

### 1. Agregar a la "playlist activa" (decisión que tomé respondiendo a la IA)

Decidí que **+ Agregar** envíe la canción a la playlist activa porque así agregar es **1 clic** y eliges la playlist una sola vez para agregar varias canciones. La IA me planteó la alternativa de poner un desplegable de playlists en cada resultado, pero eso son 2 clics por canción y llena la lista de controles repetidos. El resultado: HU03 quedó simple (`agregarCancion()` solo mira `playlistActivaId`). Eso me obligó a decidir, en HU06, qué pasa al eliminar la activa: elegí que quede activa la primera de la lista, para que **+ Agregar** siempre funcione.

### 2. No acepté ningún hallazgo de la IA sin reproducirlo (cómo validé a la IA)

En la Clase 19 usé la IA como **correctora** del Sprint 1. Reportó 7 hallazgos, y solo acepté los que se reprodujeron en el navegador:

- **El crítico (CR-01) era real:** una canción guardada sin fecha llegaba como `null`, y `null.toLocaleDateString()` rompía el panel con un `TypeError`. Lo corregí validando cada campo en `storage.js`.
- **Un mayor (CR-02):** con datos dañados la app solo mostraba un aviso de 3,5 s. Ahora tiene un banner fijo con **Empezar de cero**.
- **Rechacé 3 menores.** Por ejemplo, la IA señaló que `guardar()` también se ejecuta al buscar. No lo cambié porque no rompe nada y cambiarlo rompía mi regla del contrato: *todo cambio de estado → `guardar()` → `render()`*.

El resultado: la app resiste datos corruptos, que es un punto del MVP. La tabla completa está en [SPRINTS.md](SPRINTS.md#code-review--auditoría-del-sprint-1-clase-19).

## Otras decisiones

- **Búsqueda con botón, no en cada tecla:** la API acepta ~20 solicitudes por minuto. Mientras busca, el botón se desactiva.
- **Adaptador:** `api.js` traduce `trackName`, `artistName`, `artworkUrl100`… a la clase `Cancion`. Si iTunes cambia su formato, solo se toca `adaptarCancion()`.
- **CRUD inmutable:** agregar, quitar, renombrar y eliminar crean arrays nuevos (`spread`, `.map`, `.filter`). Los ids de playlist usan `crypto.randomUUID()`.
- **Modal propio y reutilizable:** `pedirConfirmacion(mensaje, accion)` guarda qué hacer en una función. El mismo modal sirve para quitar canciones y eliminar playlists.
- **Estadísticas y orden sin mutar:** funciones puras con `reduce` y `[...canciones].sort(...)`. Un solo orden para todas las playlists, y se guarda.
- **Un solo reproductor:** un único `Audio` para toda la app, así nunca suenan dos previews a la vez.

## Límites conocidos (próximos pasos)

- **Dos pestañas abiertas:** gana la última que guarda. Lo resolvería escuchando el evento `storage` de `window` para recargar el estado cuando otra pestaña cambia los datos.
- **Las playlists viven en un solo navegador:** sincronizarlas entre dispositivos necesitaría un backend (Code 301).
