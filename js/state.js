// =========================================================
// Mi Setlist · state.js — el estado central y las funciones que lo cambian
// Sin DOM y sin localStorage. Todo cambio crea datos NUEVOS (CRUD inmutable).
// =========================================================

export const state = {
  // Búsqueda: es temporal, NO se guarda en localStorage
  busqueda: {
    termino: "",
    estado: "inicial",      // "inicial" | "cargando" | "ok" | "vacio" | "error"
    resultados: [],
    mensajeError: ""
  }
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
