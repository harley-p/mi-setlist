// =========================================================
// Mi Setlist · app.js — arranque y eventos
// El ciclo de toda acción: evento → cambiar el estado → guardar() → render()
// =========================================================

import {
  state, iniciarBusqueda, recibirResultados, registrarError,
  crearPlaylist, existePlaylist, activarPlaylist,
  agregarCancion, playlistActiva,
  restaurar, quitarCancion,
  empezarRenombrar, terminarRenombrar, renombrarPlaylist, eliminarPlaylist,
  cambiarOrden, cancionesOrdenadas, calcularEstadisticas,
  marcarReproduciendo, dejarDeReproducir
} from "./state.js";
import { buscarCanciones } from "./api.js";
import { render, mostrarAviso, mostrarBannerDanado, ocultarBannerDanado, pedirConfirmacion } from "./ui.js";
import { guardar, cargar } from "./storage.js";
import { textoParaCompartir, enlaceWhatsApp } from "./compartir.js";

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

// HU06 · la misma validación sirve para crear y para renombrar (devuelve el error o "")
function validarNombre(nombre, excluirId = null) {
  if (nombre === "") return "Ponle un nombre a tu playlist.";
  if (nombre.length > LARGO_MAXIMO_NOMBRE) return `El nombre puede tener hasta ${LARGO_MAXIMO_NOMBRE} caracteres.`;
  if (existePlaylist(nombre, excluirId)) return `Ya tienes una playlist llamada “${nombre}”.`;
  return "";
}

formPlaylist.addEventListener("submit", function (evento) {
  evento.preventDefault();
  const nombre = campoNombre.value.trim();
  const error = validarNombre(nombre);
  if (error) {
    mostrarAviso(error, "error");
    campoNombre.focus();
    return;
  }
  crearPlaylist(nombre);
  terminarRenombrar();
  formPlaylist.reset();
  actualizar();
  mostrarAviso(`Playlist “${nombre}” creada. Lo que agregues irá aquí.`, "exito");
});

// Delegación: un solo listener para todas las playlists de la lista
document.querySelector("#lista-playlists").addEventListener("click", function (evento) {
  const boton = evento.target.closest(".playlist-boton");
  if (!boton) return;
  activarPlaylist(boton.dataset.id);
  terminarRenombrar();
  actualizar();
});


// ---------------------------------------------------------
// HU03 · Agregar una canción de los resultados a la playlist activa
// ---------------------------------------------------------
document.querySelector("#resultados").addEventListener("click", function (evento) {
  const botonPreview = evento.target.closest("[data-accion='preview']");
  if (botonPreview) {
    const cancion = state.busqueda.resultados.find(resultado => resultado.id === Number(botonPreview.dataset.id));
    if (cancion) alternarPreview(cancion);
    return;
  }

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
      if (state.reproduciendoId === cancion.id) detenerPreview();
      quitarCancion(cancion.id);
      actualizar();
      mostrarAviso(`Se quitó “${cancion.titulo}”.`, "exito");
    }, "Quitar");
  }

  // HU06 · renombrar (muestra el formulario) y eliminar (con confirmación)
  if (accion === "renombrar") {
    empezarRenombrar();
    actualizar();
    document.querySelector("#nuevo-nombre")?.select();
  }

  if (accion === "cancelar-renombrar") {
    terminarRenombrar();
    actualizar();
  }

  if (accion === "eliminar-playlist") {
    const cantidad = activa.canciones.length;
    const detalle = cantidad > 0 ? ` y sus ${cantidad} ${cantidad === 1 ? "canción" : "canciones"}` : "";
    pedirConfirmacion(`¿Eliminar la playlist “${activa.nombre}”${detalle}? No se puede deshacer.`, function () {
      eliminarPlaylist(activa.id);
      terminarRenombrar();
      actualizar();
      mostrarAviso(`Playlist “${activa.nombre}” eliminada.`, "exito");
    }, "Eliminar");
  }

  // HU09 · compartir por WhatsApp, en el orden que estás viendo
  if (accion === "compartir") {
    const canciones = cancionesOrdenadas(activa.canciones);
    const texto = textoParaCompartir(activa, canciones, calcularEstadisticas(canciones));
    window.open(enlaceWhatsApp(texto), "_blank", "noopener");   // "noopener": esa pestaña no controla esta
    mostrarAviso("Abriendo WhatsApp: elige a quién enviársela.", "exito");
  }

  // HU10 · preview desde la playlist
  if (accion === "preview") {
    const cancion = activa.canciones.find(c => c.id === Number(boton.dataset.id));
    if (cancion) alternarPreview(cancion);
  }
});

seccionActiva.addEventListener("submit", function (evento) {
  if (evento.target.id !== "form-renombrar") return;
  evento.preventDefault();
  const activa = playlistActiva();
  const nombre = evento.target.querySelector("#nuevo-nombre").value.trim();
  const error = validarNombre(nombre, activa.id);   // su propio nombre no cuenta como repetido
  if (error) {
    mostrarAviso(error, "error");
    return;
  }
  renombrarPlaylist(activa.id, nombre);
  terminarRenombrar();
  actualizar();
  mostrarAviso(`Ahora se llama “${nombre}”.`, "exito");
});

// HU08 · el <select> se crea en cada render: se escucha con delegación ("change" también sube)
seccionActiva.addEventListener("change", function (evento) {
  if (evento.target.id !== "orden") return;
  cambiarOrden(evento.target.value);
  actualizar();
  document.querySelector("#orden")?.focus();   // el foco vuelve al selector nuevo
});


// ---------------------------------------------------------
// HU10 · Preview de 30 s: un solo reproductor para toda la app
// ---------------------------------------------------------
const reproductor = new Audio();

function alternarPreview(cancion) {
  if (state.reproduciendoId === cancion.id) {   // la misma canción: pausar
    detenerPreview();
    actualizar();
    return;
  }
  reproductor.src = cancion.preview;
  marcarReproduciendo(cancion.id);
  actualizar();
  reproductor.play().catch(function () {        // sin conexión o el navegador lo bloqueó
    detenerPreview();
    actualizar();
    mostrarAviso("No se pudo reproducir el preview.", "error");
  });
}

function detenerPreview() {
  reproductor.pause();
  dejarDeReproducir();
}

reproductor.addEventListener("ended", function () {   // terminaron los 30 s
  dejarDeReproducir();
  actualizar();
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
