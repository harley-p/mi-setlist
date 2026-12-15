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
