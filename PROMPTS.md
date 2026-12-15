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
