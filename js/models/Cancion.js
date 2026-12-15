// =========================================================
// Mi Setlist · models/Cancion.js — el molde de una canción
// Es la forma LIMPIA de la app: api.js traduce el JSON de iTunes a esta clase.
// =========================================================

export class Cancion {
  constructor({ id, titulo, artista, album = "", portada = "", duracionMs = 0, genero = "", agregadaEl = null }) {
    this.id = id;                   // trackId de iTunes: sirve para no repetir canciones
    this.titulo = titulo;
    this.artista = artista;
    this.album = album;
    this.portada = portada;         // URL de la carátula (100x100)
    this.duracionMs = duracionMs;   // se guarda en milisegundos; se formatea solo al mostrar
    this.genero = genero;
    this.agregadaEl = agregadaEl;   // Date: cuándo se agregó a una playlist (null en los resultados)
  }

  duracionTexto() {
    return formatearDuracion(this.duracionMs);
  }
}

// 215000 → "3:35"
export function formatearDuracion(ms) {
  const minutos = Math.floor(ms / 60000);
  const segundos = String(Math.floor((ms % 60000) / 1000)).padStart(2, "0");
  return `${minutos}:${segundos}`;
}
