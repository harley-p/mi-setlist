// =========================================================
// Mi Setlist · storage.js — persistencia en localStorage
// localStorage solo guarda TEXTO: guardar → JSON.stringify · cargar → JSON.parse
// Todo va en try/catch: los datos guardados pueden estar dañados (contrato).
// =========================================================

import { state, ORDENES } from "./state.js";
import { Cancion } from "./models/Cancion.js";

const CLAVE = "mi-setlist";

// Solo se guardan las playlists: la búsqueda es temporal
export function guardar() {
  try {
    const datos = { playlists: state.playlists, playlistActivaId: state.playlistActivaId, orden: state.orden };
    localStorage.setItem(CLAVE, JSON.stringify(datos));
    return true;
  } catch (error) {
    console.error("No se pudo guardar:", error);   // almacenamiento lleno o bloqueado
    return false;
  }
}

// Devuelve { playlists, playlistActivaId, datosDanados }. Nunca lanza errores.
export function cargar() {
  const vacio = { playlists: [], playlistActivaId: null, orden: "agregado", datosDanados: false };

  let texto;
  try {
    texto = localStorage.getItem(CLAVE);
  } catch {
    return vacio;                                  // navegador que bloquea localStorage
  }
  if (!texto) return vacio;                        // primera visita

  try {
    const datos = JSON.parse(texto);
    if (!Array.isArray(datos?.playlists)) throw new Error("No hay una lista de playlists");

    const playlists = datos.playlists.filter(esPlaylistValida).map(rehidratarPlaylist);
    // si la activa guardada ya no existe, se activa la primera (o ninguna)
    const playlistActivaId = playlists.some(playlist => playlist.id === datos.playlistActivaId)
      ? datos.playlistActivaId
      : playlists[0]?.id ?? null;
    const orden = ORDENES.includes(datos.orden) ? datos.orden : "agregado";

    return { playlists, playlistActivaId, orden, datosDanados: false };
  } catch (error) {
    console.warn("Datos guardados dañados:", error);
    return { ...vacio, datosDanados: true };       // app.js ofrece "Empezar de cero"
  }
}

function esPlaylistValida(playlist) {
  return typeof playlist?.id === "string"
    && typeof playlist?.nombre === "string"
    && Array.isArray(playlist?.canciones);
}

// JSON convierte los Date en texto y las clases en objetos planos (sin métodos).
// Al cargar se reconstruyen: new Date(...) y new Cancion(...).
// Auditoría CR-01 y CR-04: se valida cada campo; lo que falta o viene raro toma un valor seguro.
function rehidratarPlaylist(playlist) {
  return {
    ...playlist,
    creadaEl: fechaValida(playlist.creadaEl) ?? new Date(),
    canciones: playlist.canciones
      .filter(cancion => cancion?.id != null && typeof cancion?.titulo === "string")
      .map(cancion => new Cancion({
        ...cancion,
        artista: typeof cancion.artista === "string" ? cancion.artista : "Artista desconocido",
        duracionMs: Number.isFinite(cancion.duracionMs) ? cancion.duracionMs : 0,
        agregadaEl: fechaValida(cancion.agregadaEl)
      }))
  };
}

// "2026-12-15T10:00:00.000Z" → Date · undefined o texto inválido → null
function fechaValida(valor) {
  if (!valor) return null;
  const fecha = new Date(valor);
  return isNaN(fecha) ? null : fecha;
}
