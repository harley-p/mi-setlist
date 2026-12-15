// =========================================================
// Mi Setlist · app.js — arranque y eventos
// El ciclo de toda acción: evento → cambiar el estado → guardar() → render()
// =========================================================

import {
  state, iniciarBusqueda, recibirResultados, registrarError
} from "./state.js";
import { buscarCanciones } from "./api.js";
import { render, mostrarAviso } from "./ui.js";

// Contrato: cada cambio de estado termina en guardar() → render(). Siempre ese orden.
function actualizar() {
  // HU04 agregará aquí guardar(), antes de render()
  render();
}


// ---------------------------------------------------------
// HU01 · Buscar con BOTÓN (submit), nunca en cada tecla: la API acepta ~20 búsquedas/min
// ---------------------------------------------------------
const formBusqueda = document.querySelector("#form-busqueda");
const campoTermino = document.querySelector("#termino");

async function buscar(termino) {
  iniciarBusqueda(termino);          // estado "cargando"
  actualizar();
  try {
    const canciones = await buscarCanciones(termino);
    recibirResultados(canciones);    // "ok" o "vacio"
  } catch (error) {
    registrarError(error.message);   // "error" con mensaje claro
  } finally {
    actualizar();                    // pase lo que pase, la UI refleja el estado final
  }
}

formBusqueda.addEventListener("submit", function (evento) {
  evento.preventDefault();
  const termino = campoTermino.value.trim();
  if (termino.length < 2) {
    mostrarAviso("Escribe al menos 2 letras para buscar.", "error");
    campoTermino.focus();
    return;
  }
  if (state.busqueda.estado === "cargando") return;   // ya hay una búsqueda en curso
  buscar(termino);
});

// Delegación: el botón "Reintentar" se crea en cada render del estado de error
document.querySelector("#estado-busqueda").addEventListener("click", function (evento) {
  if (evento.target.closest("[data-accion='reintentar']")) buscar(state.busqueda.termino);
});


// ---------------------------------------------------------
// Arranque
// ---------------------------------------------------------
render();
