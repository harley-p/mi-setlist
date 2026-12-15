// =========================================================
// Mi Setlist · state.js — el estado central y las funciones que lo cambian
// Sin DOM y sin localStorage. Todo cambio crea datos NUEVOS (CRUD inmutable).
// =========================================================

import { Cancion } from "./models/Cancion.js";

// HU08 · Órdenes posibles (storage.js los usa para validar lo guardado)
export const ORDENES = ["agregado", "titulo", "artista", "duracion"];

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
  renombrando: false,       // HU06 · ¿se muestra el formulario de renombrar? (no se guarda)
  orden: "agregado",        // HU08 · un solo orden para todas las playlists (decisión) · se guarda
  reproduciendoId: null,    // HU10 · id de la canción cuyo preview suena (no se guarda)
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
export function existePlaylist(nombre, excluirId = null) {
  const buscado = nombre.trim().toLowerCase();
  return state.playlists.some(playlist =>
    playlist.nombre.toLowerCase() === buscado && playlist.id !== excluirId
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
// HU06 · Renombrar y eliminar playlists
// ---------------------------------------------------------
export function empezarRenombrar() {
  state.renombrando = true;
}

export function terminarRenombrar() {
  state.renombrando = false;
}

export function renombrarPlaylist(id, nombre) {
  state.playlists = state.playlists.map(playlist =>
    playlist.id === id ? { ...playlist, nombre } : playlist
  );
}

export function eliminarPlaylist(id) {
  state.playlists = state.playlists.filter(playlist => playlist.id !== id);
  // decisión: si borras la activa, queda activa la primera de la lista (o ninguna si no quedan)
  if (state.playlistActivaId === id) state.playlistActivaId = state.playlists[0]?.id ?? null;
}


// ---------------------------------------------------------
// HU07 · Estadísticas: funciones PURAS (reciben canciones, devuelven datos; no tocan nada)
// ---------------------------------------------------------
export function calcularEstadisticas(canciones) {
  const duracionTotalMs = canciones.reduce((total, cancion) => total + cancion.duracionMs, 0);

  // { "Soda Stereo": 3, "Cerati": 1 }
  const conteo = canciones.reduce((acumulador, cancion) => {
    acumulador[cancion.artista] = (acumulador[cancion.artista] ?? 0) + 1;
    return acumulador;
  }, {});

  // el par [artista, veces] con más veces; en empate gana el que apareció primero
  const [nombre, veces] = Object.entries(conteo)
    .reduce((mejor, actual) => (actual[1] > mejor[1] ? actual : mejor), ["", 0]);

  return {
    cantidad: canciones.length,
    duracionTotalMs,
    artistaTop: veces > 1 ? { nombre, veces } : null   // solo si alguien se repite
  };
}


// ---------------------------------------------------------
// HU08 · Ordenar sin mutar: .sort() cambia el array original, por eso se copia con [...]
// ---------------------------------------------------------
const comparadores = {
  agregado: (a, b) => tiempo(a.agregadaEl) - tiempo(b.agregadaEl),
  titulo: (a, b) => compararTexto(a.titulo, b.titulo),
  artista: (a, b) => compararTexto(a.artista, b.artista) || compararTexto(a.titulo, b.titulo),
  duracion: (a, b) => a.duracionMs - b.duracionMs
};

// localeCompare respeta tildes y no distingue mayúsculas ("Ángel" junto a "angel")
function compararTexto(a, b) {
  return a.localeCompare(b, "es", { sensitivity: "base" });
}

function tiempo(fecha) {
  return fecha instanceof Date && !isNaN(fecha) ? fecha.getTime() : 0;
}

export function cancionesOrdenadas(canciones, orden = state.orden) {
  return [...canciones].sort(comparadores[orden] ?? comparadores.agregado);
}

export function cambiarOrden(orden) {
  if (ORDENES.includes(orden)) state.orden = orden;
}


// ---------------------------------------------------------
// HU10 · Qué preview está sonando (el audio en sí lo maneja app.js)
// ---------------------------------------------------------
export function marcarReproduciendo(cancionId) {
  state.reproduciendoId = cancionId;
}

export function dejarDeReproducir() {
  state.reproduciendoId = null;
}


// ---------------------------------------------------------
// HU04 · Reemplazar el estado con lo que se cargó de localStorage
// ---------------------------------------------------------
export function restaurar({ playlists, playlistActivaId, orden }) {
  state.playlists = playlists;
  state.playlistActivaId = playlistActivaId;
  if (orden) cambiarOrden(orden);
}
