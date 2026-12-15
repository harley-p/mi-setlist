// =========================================================
// Mi Setlist · compartir.js — HU09 (propia): compartir una playlist por WhatsApp
// Funciones puras: reciben datos y devuelven texto. No tocan el DOM ni el estado.
// =========================================================

import { formatearDuracionTotal } from "./models/Cancion.js";

// 🎵 Road trip (3 canciones · 11 min)
// 1. De música ligera – Soda Stereo
// …
export function textoParaCompartir(playlist, canciones, estadisticas) {
  const { cantidad, duracionTotalMs } = estadisticas;
  const encabezado = `🎵 ${playlist.nombre} (${cantidad} ${cantidad === 1 ? "canción" : "canciones"} · ${formatearDuracionTotal(duracionTotalMs)})`;
  const lineas = canciones.map((cancion, indice) => `${indice + 1}. ${cancion.titulo} – ${cancion.artista}`);
  return [encabezado, "", ...lineas, "", "Armada con Mi Setlist 🎧"].join("\n");
}

// Sin número: WhatsApp le pide al usuario elegir el contacto.
// encodeURIComponent convierte saltos de línea, tildes y emojis para que el enlace no se rompa.
export function enlaceWhatsApp(texto) {
  return `https://wa.me/?text=${encodeURIComponent(texto)}`;
}
