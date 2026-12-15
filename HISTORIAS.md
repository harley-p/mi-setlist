# Historias de usuario · Mi Setlist

## MVP (10 funcionalidades)

> ⚠️ **Supuesto:** todavía no tengo el enunciado oficial. Armé esta lista con lo que piden los labs 17–18 y la rúbrica del Demo Day. Cuando tenga el documento, comparo y ajusto.

| # | Funcionalidad | HU dueña |
|---|---|---|
| F1 | Buscar canciones en iTunes con un botón | HU01 |
| F2 | Ver resultados con carátula, título, artista y duración | HU01 |
| F3 | Estados de la búsqueda: cargando, error y vacío | HU01 |
| F4 | Crear playlists con nombre | HU02 |
| F5 | Agregar canciones de los resultados a una playlist, sin repetir | HU03 |
| F6 | Las playlists sobreviven al recargar la página | HU04 |
| F7 | Robustez: si los datos guardados están dañados, la app no se rompe | HU04 |
| F8 | Quitar canciones de una playlist | HU05 |
| F9 | Renombrar y eliminar playlists | HU06 |
| F10 | Estadísticas y orden de las canciones de una playlist | HU07, HU08 |

Cada funcionalidad tiene una HU dueña. ✅

---

## Sprint 1

### HU01 · Buscar canciones con estados de UI
**Como** oyente, **quiero** buscar canciones por nombre, artista o álbum **para** encontrar lo que quiero agregar a mis playlists.

- Al escribir "Soda Stereo" y pulsar **Buscar**, aparecen hasta 10 canciones con carátula, título, artista, álbum y duración (m:ss).
- Mientras se busca, se ve "Buscando…" con un indicador y el botón no se puede volver a pulsar.
- Al buscar "zzzzz" aparece un mensaje de que no hay resultados (no un error).
- Sin internet aparece un mensaje de error claro y un botón **Reintentar**.
- Con menos de 2 letras no se busca y se muestra un aviso.

### HU02 · Crear playlists y elegir la activa
**Como** oyente, **quiero** crear playlists con nombre y elegir una **para** saber a dónde van las canciones que agrego.

- Al escribir "Road trip" y pulsar **Crear**, la playlist aparece en la lista y queda resaltada como activa.
- Si el nombre está vacío o ya existe (sin importar mayúsculas), no se crea y se muestra un aviso.
- Al hacer clic en otra playlist de la lista, esa pasa a ser la activa.
- Una playlist sin canciones muestra un mensaje que explica cómo agregar.

### HU03 · Agregar canciones a la playlist activa
**Como** oyente, **quiero** agregar una canción de los resultados con un clic **para** armar mi playlist rápido.

- Cada resultado tiene un botón **+ Agregar**; al pulsarlo, la canción aparece en la playlist activa y su contador sube.
- Una canción que ya está en la playlist activa muestra "✓ En la playlist" y no se puede agregar otra vez.
- Si no hay playlist activa, aparece el aviso "Primero crea o elige una playlist".
- Al cambiar de playlist activa, los botones muestran el estado correcto para esa playlist.

### HU04 · Mis playlists se guardan
**Como** oyente, **quiero** que mis playlists sigan ahí al volver **para** no perder lo que armé.

- Creo "Road trip", agrego 2 canciones, recargo la página y siguen ahí, con la misma playlist activa.
- La fecha en que agregué cada canción se sigue mostrando correctamente después de recargar.
- Si los datos guardados están dañados, la app no se rompe: muestra un aviso fijo con el botón **Empezar de cero** y se puede seguir usando.
- La búsqueda no se guarda: al recargar vuelve al mensaje inicial.

---

## Sprint 2

### HU05 · Quitar canciones de una playlist
**Como** oyente, **quiero** quitar una canción de la playlist **para** corregir lo que agregué por error.

- Cada canción de la playlist tiene un botón **✕ Quitar**; la app pide confirmación en una ventana propia (no la del navegador).
- Al confirmar, la canción desaparece y el contador baja; al cancelar, no pasa nada.
- En los resultados de búsqueda, esa canción vuelve a mostrar **+ Agregar**.
- El cambio se mantiene al recargar.

### HU06 · Renombrar y eliminar playlists
**Como** oyente, **quiero** renombrar o eliminar una playlist **para** mantener ordenada mi colección.

- Puedo cambiar el nombre de la playlist activa; no se acepta un nombre vacío ni repetido.
- Al eliminar, la app pide confirmación; si cancelo, no pasa nada.
- Si elimino la playlist activa, queda activa la primera de la lista (o ninguna si no quedan).
- Los cambios se mantienen al recargar.

### HU07 · Estadísticas de la playlist
**Como** oyente, **quiero** ver un resumen de mi playlist **para** saber cuánto dura y qué escucho más.

- La playlist activa muestra la cantidad de canciones y la duración total (ej. "12 canciones · 47 min").
- Muestra el artista más repetido (solo si alguno aparece más de una vez).
- Las estadísticas se actualizan al agregar o quitar canciones.

### HU08 · Ordenar las canciones
**Como** oyente, **quiero** ordenar las canciones de la playlist **para** encontrarlas más fácil.

- Un selector permite ordenar por fecha de agregado, título (A–Z), artista o duración.
- La lista se reordena al instante y el orden elegido se mantiene al recargar.
- Es un solo orden para todas las playlists.

---

## Boceto de la interfaz (logro)

```
┌──────────────────────── 🎵 Mi Setlist ────────────────────────┐
│ ┌─ Buscar canciones ──────────────┐ ┌─ Mis playlists ────────┐ │
│ │ [ Soda Stereo        ] [Buscar] │ │ [ Nueva playlist ][Crear]│
│ │ 10 resultado(s) para “Soda…”    │ │ ▸ Road trip        2 🎵 │ │
│ │ ▢ De música ligera   3:00 [+ ]  │ │   Gym              0 🎵 │ │
│ │ ▢ Persiana americana 3:07 [✓ ]  │ │ ▶ Road trip             │ │
│ │ ▢ …                             │ │  1. De música ligera    │ │
│ └─────────────────────────────────┘ └─────────────────────────┘ │
└────────────────────────────────────────────────────────────────┘
```
La búsqueda va a la izquierda porque es la acción principal; las playlists quedan a la derecha (abajo en el celular).


---

## Historias propias

Ideas que consideré (Clase 19): escuchar el preview, compartir por WhatsApp, filtrar por género, marcar favoritas y deshacer el último cambio. **Elegí las dos primeras**: son las que yo usaría (escuchar antes de agregar y mandarle la playlist a un amigo).

### HU09 · Compartir mi playlist por WhatsApp ✅ implementada
**Como** oyente, **quiero** enviar mi playlist por WhatsApp **para** compartirla con mis amigos sin copiarla a mano.

- La playlist activa tiene un botón **📲 Compartir** (solo si tiene canciones).
- Al pulsarlo se abre WhatsApp con el mensaje ya escrito, listo para elegir a quién enviarlo.
- El mensaje trae el nombre de la playlist, la cantidad de canciones, la duración total y la lista "1. Canción – Artista".
- Las canciones van en el mismo orden que estoy viendo en pantalla.

### HU10 · Escuchar el preview antes de agregar ⏳ se implementa antes del Demo Day
**Como** oyente, **quiero** escuchar un fragmento de la canción **para** asegurarme de que es la que busco antes de agregarla.

- Cada resultado (y cada canción de la playlist) que tenga fragmento muestra un botón **▶**.
- Al pulsarlo suena el fragmento de 30 segundos y el botón cambia a **❚❚**; al pulsarlo de nuevo se pausa.
- Si pongo a sonar otra canción, la anterior se detiene: nunca suenan dos a la vez.
- Al terminar el fragmento, el botón vuelve a **▶**.
