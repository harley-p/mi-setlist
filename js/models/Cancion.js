// =========================================================
// Mi Setlist · models/Cancion.js — el molde de una canción
// Es la forma LIMPIA de la app: api.js traduce el JSON de iTunes a esta clase.
// =========================================================

export class Cancion {
  constructor({ id, titulo, artista, album = "", portada = "", duracionMs = 0, genero = "", preview = "", agregadaEl = null }) {
    this.id = id;                   // trackId de iTunes: sirve para no repetir canciones
    this.titulo = titulo;
    this.artista = artista;
    this.album = album;
    this.portada = portada;         // URL de la carátula (100x100)
    this.duracionMs = duracionMs;   // se guarda en milisegundos; se formatea solo al mostrar
    this.genero = genero;
    this.preview = preview;         // HU10 · URL del fragmento de 30 s ("" si iTunes no lo da)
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

// HU07 · Duración total legible: 4980000 → "1 h 23 min" · 2820000 → "47 min"
export function formatearDuracionTotal(ms) {
  const totalMinutos = Math.round(ms / 60000);
  if (ms > 0 && totalMinutos === 0) return "menos de 1 min";
  const horas = Math.floor(totalMinutos / 60);
  const minutos = totalMinutos % 60;
  return horas > 0 ? `${horas} h ${minutos} min` : `${minutos} min`;
}
