# Registro de trabajo con la IA · Mi Setlist

Herramienta: Claude (chat). Cada entrada dice para qué la usé, qué le pedí, qué decidí yo y qué resultó.

---

## 2026-12-15 — Descomponer el MVP y planificar los sprints

**Rol de la IA:** guía (planificar).

**Para qué:** convertir el proyecto Mi Setlist en historias de usuario y en un plan de 2 sprints.

**Prompt:** le envié los labs 17 y 18 (PDF) y la consigna del "Entregable Semana 1", con el pedido: *"Ahora necesito hacer esta entrega 'ENTREGABLE SEMANA 1'"*.

**Preguntas que me hizo la IA antes de proponer nada, y mis respuestas:**

| Pregunta | Mi decisión | Por qué |
|---|---|---|
| ¿Tienes el enunciado oficial con las 10 funcionalidades? | No lo tengo | Se arma el MVP con los labs y la rúbrica, marcado como **supuesto** |
| ¿El proyecto es Mi Setlist tal cual o con un giro CETEMIN? | Mi Setlist tal cual | Es lo que evalúa la rúbrica; el giro puede ir en mis HUs propias |

**Resultado:** 8 HUs (4 por sprint) en `HISTORIAS.md` y el plan en `SPRINTS.md`.

**Auditoría que apliqué (tabla del Lab 17):**

- ¿Resultado observable? Los criterios hablan de lo que se ve ("aparecen hasta 10 canciones…"), no de `fetch` ni de `async/await`.
- ¿Tamaño razonable? "Gestionar playlists" se partió en HU02 (crear), HU05 (quitar canciones) y HU06 (renombrar/eliminar).
- ¿Dentro del MVP? Escuchar previews y compartir quedaron como **semillas** para mis HUs propias, no dentro del MVP.
- ¿Cobertura completa? Cada una de las 10 funcionalidades tiene una HU dueña; los datos dañados quedaron en HU04.

**Pendiente:** comparar con el enunciado oficial cuando lo tenga.

---

## 2026-12-15 — Sprint 1: implementar HU01 a HU04

**Rol de la IA:** copiloto (construir), en modo interactivo: primero me preguntó y después escribió el código por partes, un archivo por responsabilidad.

**Para qué:** tener el Sprint 1 funcionando, con un commit por HU.

**Prompt:** el mismo pedido de la entrada anterior, con el contrato técnico de los labs (módulos ESM, estado central + `render()`, CRUD inmutable, `guardar()` → `render()`, `try/catch` en `storage.js`, `crypto.randomUUID()`, búsqueda con botón por el límite de ~20 solicitudes por minuto).

**Decisiones que tomé yo (preguntas de la IA):**

| Pregunta | Mi decisión | Por qué |
|---|---|---|
| Si agrego una canción que ya está en la playlist, ¿qué pasa? | No se repite: se muestra un aviso | Una playlist con canciones repetidas no tiene sentido para mí |
| Al pulsar "Agregar", ¿a qué playlist va? | A la playlist **activa** | 1 clic en vez de 2; eliges la playlist una vez y agregas varias |

**Propuestas de la IA que acepté (y que puedo defender):**

| Propuesta | Por qué la acepto |
|---|---|
| Buscar solo con botón y desactivarlo mientras carga | La API corta con 403 si haces más de ~20 búsquedas por minuto |
| Mínimo 2 letras para buscar | Una sola letra trae resultados que no sirven y gasta el límite |
| Guardar solo las playlists, no la búsqueda | La búsqueda es temporal; al recargar se vuelve a buscar |
| Nombres de playlist únicos (sin importar mayúsculas) | Evita tener "Road trip" y "road trip" y no saber cuál es cuál |
| La playlist recién creada queda activa | Es lo más probable que quieras llenar justo después |
| Los resultados que ya están en la playlist muestran "✓ En la playlist" | Ves antes de hacer clic que ya la agregaste |

**Resultado:** las 4 HUs funcionan y cumplen sus criterios. Lo probé:

- Busqué "Soda Stereo" (resultados), "zzzzz" (vacío) y sin red (error + Reintentar).
- Creé "Road trip", agregué 2 canciones, recargué y siguen ahí.
- Dañé el dato en DevTools → la app abre vacía y avisa.

**Lo que aprendí:** `JSON.stringify` convierte las fechas en texto y las clases en objetos sin métodos. Por eso `storage.js` reconstruye con `new Date()` y `new Cancion()` al cargar; si no, `cancion.duracionTexto()` fallaría después de recargar.

---

## 2026-12-15 — Auditoría del Sprint 1

**Rol de la IA:** correctora (auditar), sin escribir código hasta terminar los hallazgos.

**Para qué:** encontrar problemas reales en el Sprint 1 antes de seguir construyendo.

**Prompt:** le envié el Lab 19 y la consigna del "Entregable Semana 2", con el pedido: *"Ahora continúa con la siguiente entrega"*. La revisión siguió la lista del Lab 19: mutaciones del estado, `try/catch` en `storage.js`, `render()` olvidados, exports sin uso, ids sin `randomUUID` y fechas sin rehidratar. Para cada hallazgo debía dar archivo, línea y severidad.

**Resultado:** 7 hallazgos (1 crítico, 3 mayores, 3 menores), con su tabla y el plan de pruebas en `SPRINTS.md`. El crítico se confirmó en el navegador: una canción sin fecha rompía el panel (`TypeError`).

**Mi decisión (triage):** corregir el crítico y los 3 mayores ahora, porque eran cambios pequeños; descartar los menores, que son pulido.

**Pendiente:** segunda pasada con GitHub Copilot (`@workspace`, modo Ask) sobre los archivos del Sprint 2 antes del Demo Day.

---

## 2026-12-15 — Sprint 2: HU05 a HU08

**Rol de la IA:** copiloto (construir), en modo interactivo.

**Para qué:** cerrar el MVP con un commit por HU.

**Preguntas de la IA y mis decisiones:**

| Pregunta | Mi decisión | Por qué |
|---|---|---|
| ¿El orden elegido es uno para todas las playlists o cada una recuerda el suyo? | Uno para todas | Más simple de usar y de guardar; una sola clave `orden` |
| Si elimino la playlist activa, ¿cuál queda activa? | La primera de la lista | Siempre hay una activa mientras existan playlists, así "+ Agregar" sigue funcionando |

**Propuestas de la IA que acepté:**
- Quitar una canción y eliminar una playlist piden confirmación en un **modal propio** (patrón `pedirConfirmacion` de C16), no con `confirm()`. Agregar y renombrar no la piden, porque no son irreversibles.
- Una sola función `validarNombre()` para crear y renombrar. Al renombrar, el propio nombre no cuenta como repetido.
- Las estadísticas son funciones **puras** con `reduce`. "Artista más repetido" solo aparece si alguien se repite.
- Para ordenar se copia con `[...canciones].sort()`, para no mutar el estado, y se usa `localeCompare("es")` para respetar las tildes.

**Resultado:** HU05–HU08 funcionan y la consola queda sin errores.

---

## 2026-12-15 — Mis 2 HUs propias

**Rol de la IA:** guía (proponer ideas) y luego copiloto.

**Para qué:** elegir qué feature lleva mi firma.

**Prompt (Lab 19, Parte 4):** "Mi app busca canciones en iTunes y arma playlists persistidas con estadísticas y orden. Propón features pequeñas de producción, sin backend ni librerías."

**Ideas:** escuchar el preview, compartir por WhatsApp, filtrar por género, favoritas y deshacer.

**Mi decisión:** implementar **las dos** primeras ya: **HU09 Compartir por WhatsApp** y **HU10 Escuchar el preview**. Son las que yo usaría. Compartir conecta con mi Gestor de Plantillas del Módulo 4: misma técnica `wa.me` + `encodeURIComponent`, ahora en su propio módulo `compartir.js`.

**Resultado:** HU09 y HU10 implementadas. El preview usa un solo `Audio` para toda la app, así nunca suenan dos a la vez.
