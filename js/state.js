// =========================================================
// Mi Setlist · state.js — el estado central y las funciones que lo cambian
// Sin DOM y sin localStorage. Todo cambio crea datos NUEVOS (CRUD inmutable).
// =========================================================

import { Cancion } from "./models/Cancion.js";

export const state = {
  // Búsqueda: es temporal, NO se guarda en localStorage
  busqueda: {
    termino: "",
    estado: "inicial",      // "inicial" | "cargando" | "ok" | "vacio" | "error"
    resultados: [],
    mensajeError: ""
  },
  // Playlists: lo que el usuario construye. Esto SÍ se guarda (HU04)
  playlists: [],
  playlistActivaId: null,   // a esta playlist va lo que agregas (decisión de producto)
};


// ---------------------------------------------------------
// HU01 · Búsqueda
// ---------------------------------------------------------
export function iniciarBusqueda(termino) {
  state.busqueda = { termino, estado: "cargando", resultados: [], mensajeError: "" };
}

export function recibirResultados(canciones) {
  state.busqueda = {
    ...state.busqueda,
    estado: canciones.length === 0 ? "vacio" : "ok",   // no encontrado ≠ error (C12)
    resultados: canciones
  };
}

export function registrarError(mensaje) {
  state.busqueda = { ...state.busqueda, estado: "error", mensajeError: mensaje };
}


// ---------------------------------------------------------
// HU02 · Playlists
// ---------------------------------------------------------
export function crearPlaylist(nombre) {
  const nueva = {
    id: crypto.randomUUID(),   // id único del navegador (contrato)
    nombre,
    creadaEl: new Date(),
    canciones: []
  };
  state.playlists = [...state.playlists, nueva];
  state.playlistActivaId = nueva.id;   // la recién creada queda activa
  return nueva;
}

// "Road trip" y "road TRIP " se consideran el mismo nombre
export function existePlaylist(nombre) {
  const buscado = nombre.trim().toLowerCase();
  return state.playlists.some(playlist =>
    playlist.nombre.toLowerCase() === buscado
  );
}

export function activarPlaylist(id) {
  if (state.playlists.some(playlist => playlist.id === id)) state.playlistActivaId = id;
}

export function playlistActiva() {
  return state.playlists.find(playlist => playlist.id === state.playlistActivaId) ?? null;
}


// ---------------------------------------------------------
// HU03 · Agregar canciones (sin duplicados)
// ---------------------------------------------------------
export function estaEnPlaylist(playlist, cancionId) {
  return playlist.canciones.some(cancion => cancion.id === cancionId);
}

// Devuelve qué pasó, para que app.js decida qué aviso mostrar
export function agregarCancion(cancion) {
  const activa = playlistActiva();
  if (!activa) return "sin-playlist";
  if (estaEnPlaylist(activa, cancion.id)) return "duplicada";   // decisión: no se repite

  // copia nueva con la fecha en que se agregó (el resultado de búsqueda no se toca)
  const copia = new Cancion({ ...cancion, agregadaEl: new Date() });
  state.playlists = state.playlists.map(playlist =>
    playlist.id === activa.id
      ? { ...playlist, canciones: [...playlist.canciones, copia] }
      : playlist
  );
  return "agregada";
}


// ---------------------------------------------------------
// HU05 · Quitar una canción de la playlist activa (inmutable: .map + .filter)
// ---------------------------------------------------------
export function quitarCancion(cancionId) {
  state.playlists = state.playlists.map(playlist =>
    playlist.id === state.playlistActivaId
      ? { ...playlist, canciones: playlist.canciones.filter(cancion => cancion.id !== cancionId) }
      : playlist
  );
}


// ---------------------------------------------------------
// HU04 · Reemplazar el estado con lo que se cargó de localStorage
// ---------------------------------------------------------
export function restaurar({ playlists, playlistActivaId }) {
  state.playlists = playlists;
  state.playlistActivaId = playlistActivaId;
}
