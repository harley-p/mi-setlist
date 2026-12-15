// =========================================================
// Mi Setlist · api.js — hablar con la iTunes Search API
// fetch + async/await + response.ok (C10–C12) + función adaptadora.
// No toca el DOM: devuelve canciones o lanza un Error con un mensaje claro.
// =========================================================

import { Cancion } from "./models/Cancion.js";

const URL_BASE = "https://itunes.apple.com/search";
const LIMITE = 10;

// Adaptador: la forma de iTunes → la forma de mi app
export function adaptarCancion(item) {
  return new Cancion({
    id: item.trackId,
    titulo: item.trackName ?? "Sin título",
    artista: item.artistName ?? "Artista desconocido",
    album: item.collectionName ?? "",
    portada: item.artworkUrl100 ?? "",
    duracionMs: item.trackTimeMillis ?? 0,
    genero: item.primaryGenreName ?? "",
    preview: item.previewUrl ?? ""
  });
}

export async function buscarCanciones(termino) {
  // encodeURIComponent: "Soda Stereo" → "Soda%20Stereo" (tildes y espacios seguros en la URL)
  const url = `${URL_BASE}?term=${encodeURIComponent(termino)}&entity=song&limit=${LIMITE}`;

  let response;
  try {
    response = await fetch(url);
  } catch {
    // fetch solo falla así cuando no hay red… o cuando iTunes corta por exceso de búsquedas
    throw new Error(
      navigator.onLine
        ? "No se pudo conectar con iTunes. Si buscaste muchas veces seguidas, espera un minuto."
        : "No hay conexión a internet. Revisa tu WiFi e intenta de nuevo."
    );
  }

  // fetch NO falla con 403 o 500: hay que revisarlo a mano (C12)
  if (response.status === 403) {
    throw new Error("Hiciste muchas búsquedas seguidas. Espera un minuto y vuelve a intentar.");
  }
  if (!response.ok) {
    throw new Error(`iTunes respondió con un error (${response.status}). Intenta de nuevo.`);
  }

  // Auditoría CR-03: si iTunes responde algo que no es JSON, mensaje claro (no el error técnico)
  let data;
  try {
    data = await response.json();
  } catch {
    throw new Error("iTunes respondió algo inesperado. Intenta de nuevo en un momento.");
  }
  // Sin coincidencias iTunes responde 200 con results: [] → eso es "vacío", no "error"
  return (data.results ?? [])
    .filter(item => item.trackId)          // solo canciones con id (sin id no se puede agregar)
    .map(adaptarCancion);
}
