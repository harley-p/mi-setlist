// =========================================================
// Mi Setlist · app.js — arranque y eventos
// El ciclo de toda acción: evento → cambiar el estado → guardar() → render()
// =========================================================

import {
  state, iniciarBusqueda, recibirResultados, registrarError,
  crearPlaylist, existePlaylist, activarPlaylist,
  agregarCancion, playlistActiva,
  restaurar, quitarCancion
} from "./state.js";
import { buscarCanciones } from "./api.js";
import { render, mostrarAviso, mostrarBannerDanado, ocultarBannerDanado, pedirConfirmacion } from "./ui.js";
import { guardar, cargar } from "./storage.js";

// Contrato: cada cambio de estado termina en guardar() → render(). Siempre ese orden.
function actualizar() {
  if (guardar()) {
    ocultarBannerDanado();   // CR-02: lo guardado ya reemplazó a los datos dañados
  } else {
    mostrarAviso("⚠️ No se pudo guardar en este navegador.", "error");
  }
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
// HU02 · Crear playlists y elegir la activa
// ---------------------------------------------------------
const formPlaylist = document.querySelector("#form-playlist");
const campoNombre = document.querySelector("#nombre-playlist");
const LARGO_MAXIMO_NOMBRE = 40;

formPlaylist.addEventListener("submit", function (evento) {
  evento.preventDefault();
  const nombre = campoNombre.value.trim();

  if (nombre === "") {
    mostrarAviso("Ponle un nombre a tu playlist.", "error");
  } else if (nombre.length > LARGO_MAXIMO_NOMBRE) {
    mostrarAviso(`El nombre puede tener hasta ${LARGO_MAXIMO_NOMBRE} caracteres.`, "error");
  } else if (existePlaylist(nombre)) {
    mostrarAviso(`Ya tienes una playlist llamada “${nombre}”.`, "error");
  } else {
    crearPlaylist(nombre);
    formPlaylist.reset();
    actualizar();
    mostrarAviso(`Playlist “${nombre}” creada. Lo que agregues irá aquí.`, "exito");
    return;
  }
  campoNombre.focus();
});

// Delegación: un solo listener para todas las playlists de la lista
document.querySelector("#lista-playlists").addEventListener("click", function (evento) {
  const boton = evento.target.closest(".playlist-boton");
  if (!boton) return;
  activarPlaylist(boton.dataset.id);
  actualizar();
});


// ---------------------------------------------------------
// HU03 · Agregar una canción de los resultados a la playlist activa
// ---------------------------------------------------------
document.querySelector("#resultados").addEventListener("click", function (evento) {
  const boton = evento.target.closest("[data-accion='agregar']");
  if (!boton) return;

  const id = Number(boton.dataset.id);   // dataset siempre es texto; trackId es número
  const cancion = state.busqueda.resultados.find(resultado => resultado.id === id);
  if (!cancion) return;

  const resultado = agregarCancion(cancion);
  if (resultado === "sin-playlist") {
    mostrarAviso("Primero crea o elige una playlist.", "error");
    document.querySelector("#nombre-playlist").focus();
    return;
  }
  if (resultado === "duplicada") {
    mostrarAviso(`“${cancion.titulo}” ya está en “${playlistActiva().nombre}”.`, "error");
    return;
  }
  actualizar();
  mostrarAviso(`“${cancion.titulo}” se agregó a “${playlistActiva().nombre}”.`, "exito");
});


// ---------------------------------------------------------
// Playlist activa: un solo listener (delegación) para todos sus botones
// ---------------------------------------------------------
const seccionActiva = document.querySelector("#playlist-activa");

seccionActiva.addEventListener("click", function (evento) {
  const boton = evento.target.closest("[data-accion]");
  const activa = playlistActiva();
  if (!boton || !activa) return;
  const accion = boton.dataset.accion;

  // HU05 · quitar una canción, con confirmación
  if (accion === "quitar") {
    const cancion = activa.canciones.find(c => c.id === Number(boton.dataset.id));
    if (!cancion) return;
    pedirConfirmacion(`¿Quitar “${cancion.titulo}” de “${activa.nombre}”?`, function () {
      quitarCancion(cancion.id);
      actualizar();
      mostrarAviso(`Se quitó “${cancion.titulo}”.`, "exito");
    }, "Quitar");
  }
});


// ---------------------------------------------------------
// Arranque
// ---------------------------------------------------------
// HU04 · cargar lo guardado (a prueba de datos dañados) antes del primer render
const guardado = cargar();
restaurar(guardado);
if (guardado.datosDanados) mostrarBannerDanado();   // CR-02: el usuario decide

// CR-02 · "Empezar de cero": reemplaza los datos dañados por un estado limpio
document.querySelector("#btn-empezar-de-cero").addEventListener("click", function () {
  restaurar({ playlists: [], playlistActivaId: null });
  actualizar();   // guardar() sobrescribe lo dañado y oculta el banner
  mostrarAviso("Listo: empezaste de cero.", "exito");
});

render();
