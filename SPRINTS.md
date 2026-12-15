# Plan de sprints · Mi Setlist

## Sprint 1 (Clase 18) — Meta: busco canciones, las agrego a la playlist "Road trip" y siguen ahí al recargar

- **HU01 · Buscar canciones con estados de UI** — va primero: sin búsqueda no hay canciones que agregar a nada.
- **HU02 · Crear playlists y elegir la activa** — es el destino de las canciones; es independiente de la API y se puede probar sola.
- **HU03 · Agregar canciones a la playlist activa** — une HU01 y HU02: es el corazón de la app.
- **HU04 · Mis playlists se guardan** — sin persistencia, el checkpoint de cierre ("recargo y siguen ahí") no se cumple.

## Sprint 2 (Clase 19) — Meta: administro mis playlists, veo sus estadísticas y presento mis 2 HUs propias

- **HU05 · Quitar canciones**
- **HU06 · Renombrar y eliminar playlists**
- **HU07 · Estadísticas**
- **HU08 · Ordenar**
- **2 HUs propias** (ver semillas en HISTORIAS.md) + auditoría con la IA

## Dependencias detectadas

- Para **HU03** necesito antes **HU01** (sin resultados no hay qué agregar) y **HU02** (sin playlist no hay a dónde agregar).
- Para **HU04** necesito **HU02** y **HU03**: lo que se guarda son las playlists con sus canciones.
- Para **HU05**, **HU07** y **HU08** necesito **HU03**: trabajan sobre canciones que ya están en una playlist.

## Mi reto técnico principal

La HU que más me intimida es **HU04 (persistencia)** porque al guardar con JSON las fechas se convierten en texto y la clase `Cancion` pierde sus métodos (como `duracionTexto()`). Al cargar tengo que reconstruirlas (`new Date(...)` y `new Cancion(...)`) y, además, sobrevivir a datos dañados sin que la app se rompa. Por eso la dejé dentro del Sprint 1 y no al final.

## Estado real al cierre del Sprint 1

| HU | Prometido | Logrado | Commit |
|---|---|---|---|
| HU01 | Búsqueda con estados | ✅ | `feat: HU01 búsqueda con estados de UI` |
| HU02 | Crear playlists y elegir la activa | ✅ | `feat: HU02 crear playlists y elegir la activa` |
| HU03 | Agregar canciones sin duplicados | ✅ | `feat: HU03 agregar canciones a la playlist activa` |
| HU04 | Persistencia + datos dañados | ✅ | `feat: HU04 persistencia en localStorage a prueba de datos dañados` |

El alcance no cambió: el Sprint 2 sigue con HU05–HU08 y mis 2 HUs propias.

---

## Code Review — auditoría del Sprint 1 (Clase 19)

La IA, como correctora, revisó el código contra el contrato y reprodujo cada hallazgo en el navegador antes de reportarlo. Ningún arreglo se aceptó sin comprobarlo.

**Lo que el contrato pedía revisar:**
- ¿Mutaciones directas del estado? No: todo cambio crea arrays nuevos.
- ¿Falta `try/catch` en `storage.js`? No.
- ¿Algún `render()` olvidado tras un cambio de estado? No: todo pasa por `actualizar()`.
- ¿Ids sin `crypto.randomUUID()`? No.
- ¿Fechas sin rehidratar al cargar? Se rehidratan, pero el caso `null` rompía la app (CR-01).

| Id | Archivo (línea) | Severidad | Hallazgo | Comprobado | Decisión |
|---|---|---|---|---|---|
| CR-01 | `ui.js` (162) | 🔴 Crítico | Una canción guardada sin `agregadaEl` llega como `null` y `null.toLocaleDateString()` lanza un error: el panel de la playlist no se dibuja | Sí: `TypeError` en consola | ✅ Corregido: `storage.js` valida la fecha y `ui.js` solo la muestra si existe |
| CR-02 | `app.js` (129) | 🟠 Mayor | Con datos dañados solo aparece un aviso de 3,5 s; no hay opción "Empezar de cero" (lo pide el checkpoint) | Sí: el aviso desaparece y no hay botón | ✅ Corregido: banner fijo con **Empezar de cero** |
| CR-03 | `api.js` (49) | 🟠 Mayor | Si iTunes responde algo que no es JSON, en pantalla sale el error técnico (`Unexpected token '<'…`) | Sí: simulé una respuesta HTML | ✅ Corregido: mensaje claro + Reintentar |
| CR-04 | `storage.js` (69) | 🟠 Mayor | Canciones guardadas con datos de tipo incorrecto se ven como `undefined` y `NaN:NaN` | Sí | ✅ Corregido: se valida cada campo y se usan valores seguros |
| CR-05 | `api.js` (13), `Cancion.js` (24) | ⚪ Menor | `adaptarCancion` y `formatearDuracion` se exportan pero solo se usan en su archivo | — | Descartado (pulido) |
| CR-06 | `app.js` (18) | ⚪ Menor | `guardar()` también se llama al buscar, aunque la búsqueda no se guarda | — | Descartado: no rompe nada y respeta el contrato |
| CR-07 | `state.js` (59) | ⚪ Menor | "Road  trip" (doble espacio) y "Road trip" cuentan como nombres distintos | — | Descartado |

Los mayores eran cortos, así que los resolví en el mismo commit de la auditoría.

### Plan de pruebas manuales (casos borde)

La IA diseñó las pruebas; el veredicto sale de la pantalla. La columna **Resultado** se llenó en la auditoría y la repito a mano en Live Server antes de entregar.

| # | Prueba | Resultado esperado | Resultado |
|---|---|---|---|
| P1 | DevTools → Application → `mi-setlist` = `{malformado}` → recargar | Banner "Tus datos… dañados" con **Empezar de cero**; nada de pantalla en blanco | ✅ |
| P2 | Pulsar **Empezar de cero** | Banner desaparece, la app queda vacía y usable | ✅ |
| P3 | Guardar una canción sin `agregadaEl` → recargar | La playlist se dibuja; consola sin errores | ✅ |
| P4 | Buscar "zzzzz" | Mensaje de sin resultados (no de error) | ✅ |
| P5 | Buscar sin internet → **Reintentar** con internet | Mensaje de error y luego resultados | ✅ |
| P6 | Crear "Road trip" y luego " road TRIP " | Aviso de nombre repetido | ✅ |
| P7 | Crear una playlist con solo espacios | Aviso "Ponle un nombre…" | ✅ |
| P8 | Agregar dos veces la misma canción | Aviso de repetida; el botón dice "✓ En la playlist" | ✅ |
| P9 | Playlist sin canciones | Mensaje que explica cómo agregar | ✅ |
| P10 | Eliminar una playlist y recargar | No vuelve a aparecer | ✅ |

### Plan del Sprint 2 (v2)

Las HUs no cambian: HU05–HU08 y las 2 propias. Se agregaron CR-02, CR-03 y CR-04 como ítems (ya resueltos).

## Estado real al cierre del Sprint 2

| HU | Logrado | Commit |
|---|---|---|
| Auditoría | ✅ CR-01 a CR-04 corregidos | `fix: hallazgos de la auditoría del Sprint 1` |
| HU05 · Quitar canciones (modal propio) | ✅ | `feat: HU05 quitar canciones con modal de confirmación` |
| HU06 · Renombrar y eliminar playlists | ✅ | `feat: HU06 renombrar y eliminar playlists` |
| HU07 · Estadísticas | ✅ | `feat: HU07 estadísticas de la playlist` |
| HU08 · Ordenar | ✅ | `feat: HU08 ordenar canciones sin mutar el estado` |
| HU09 · Compartir por WhatsApp (propia) | ✅ | `feat: HU09 compartir playlist por WhatsApp` |
| HU10 · Preview de 30 s (propia) | ✅ | `feat: HU10 escuchar el preview de 30 segundos` |

**MVP completo.** Pendiente antes del Demo Day: segunda pasada de auditoría con Copilot sobre los archivos del Sprint 2.
