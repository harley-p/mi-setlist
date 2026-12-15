// =========================================================
// Mi Setlist · ui.js — pintar el estado en pantalla
// Solo LEE el estado y dibuja. Los eventos se conectan en app.js.
// El texto que viene de iTunes o del usuario se pone con textContent (nunca como HTML).
// =========================================================

import {
  state, playlistActiva, estaEnPlaylist, calcularEstadisticas, cancionesOrdenadas
} from "./state.js";
import { formatearDuracionTotal } from "./models/Cancion.js";

const estadoBusqueda = document.querySelector("#estado-busqueda");
const listaResultados = document.querySelector("#resultados");
const botonBuscar = document.querySelector("#btn-buscar");
const aviso = document.querySelector("#aviso");
const bannerDanado = document.querySelector("#banner-danado");
const listaPlaylists = document.querySelector("#lista-playlists");
const seccionActiva = document.querySelector("#playlist-activa");
// Carátula de respaldo (un 🎵 dibujado en SVG) para canciones sin imagen
const PORTADA_RESPALDO = "data:image/svg+xml," + encodeURIComponent(
  "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><rect width='100' height='100' fill='#334155'/><text x='50' y='64' font-size='44' text-anchor='middle'>🎵</text></svg>"
);

export function render() {
  renderBusqueda();
  renderPlaylists();
  renderPlaylistActiva();
}


// ---------------------------------------------------------
// HU01 · Búsqueda con estados de UI
// ---------------------------------------------------------
function renderBusqueda() {
  const { termino, estado, resultados, mensajeError } = state.busqueda;
  const cargando = estado === "cargando";

  // mientras carga, el botón se desactiva: evita búsquedas repetidas (rate limit)
  botonBuscar.disabled = cargando;
  botonBuscar.textContent = cargando ? "Buscando…" : "Buscar";

  estadoBusqueda.className = `estado estado-${estado}`;
  estadoBusqueda.innerHTML = "";

  if (estado === "inicial") {
    estadoBusqueda.textContent = "🔎 Busca una canción, un artista o un álbum para empezar.";
  } else if (cargando) {
    estadoBusqueda.innerHTML = `<span class="spinner" aria-hidden="true"></span><span class="texto"></span>`;
    estadoBusqueda.querySelector(".texto").textContent = `Buscando “${termino}”…`;
  } else if (estado === "vacio") {
    estadoBusqueda.textContent = `🔍 No encontramos canciones para “${termino}”. Prueba con otro nombre.`;
  } else if (estado === "error") {
    estadoBusqueda.innerHTML = `<span class="texto"></span> <button type="button" class="btn btn-enlace" data-accion="reintentar">Reintentar</button>`;
    estadoBusqueda.querySelector(".texto").textContent = `⚠️ ${mensajeError}`;
  } else {
    estadoBusqueda.textContent = `${resultados.length} resultado(s) para “${termino}”`;
  }

  // patrón render: limpiar → recorrer → crear → agregar
  listaResultados.innerHTML = "";
  if (estado !== "ok") return;
  resultados.forEach(cancion => listaResultados.appendChild(crearItemResultado(cancion)));
}

function crearItemResultado(cancion) {
  const activa = playlistActiva();
  const yaEsta = activa ? estaEnPlaylist(activa, cancion.id) : false;

  const item = document.createElement("li");
  item.className = "cancion";
  item.innerHTML = `
    <img class="portada" width="56" height="56" loading="lazy" alt="">
    <div class="datos">
      <p class="titulo"></p>
      <p class="detalle"></p>
    </div>
    <span class="duracion"></span>`;
  llenarDatosCancion(item, cancion);

  // HU10 · ▶ escuchar el preview antes de agregar
  if (cancion.preview) item.appendChild(crearBotonPreview(cancion));

  // HU03 · data-id: la delegación de eventos sabe qué canción se pulsó
  const boton = document.createElement("button");
  boton.type = "button";
  boton.className = yaEsta ? "btn btn-agregada" : "btn btn-agregar";
  boton.dataset.accion = "agregar";
  boton.dataset.id = cancion.id;
  boton.disabled = yaEsta;
  boton.textContent = yaEsta ? "✓ En la playlist" : "+ Agregar";
  boton.setAttribute("aria-label", yaEsta
    ? `${cancion.titulo} ya está en la playlist`
    : `Agregar ${cancion.titulo} a la playlist`);
  item.appendChild(boton);
  return item;
}

function llenarDatosCancion(item, cancion) {
  const portada = item.querySelector(".portada");
  portada.src = cancion.portada || PORTADA_RESPALDO;   // ?? no sirve aquí: "" no es null
  portada.alt = cancion.portada ? `Carátula de ${cancion.album || cancion.titulo}` : "";
  item.querySelector(".titulo").textContent = cancion.titulo;
  item.querySelector(".detalle").textContent = cancion.album
    ? `${cancion.artista} · ${cancion.album}`
    : cancion.artista;
  item.querySelector(".duracion").textContent = cancion.duracionTexto();
}

function crearBotonPreview(cancion) {
  const sonando = state.reproduciendoId === cancion.id;
  const boton = document.createElement("button");
  boton.type = "button";
  boton.className = `btn btn-icono ${sonando ? "sonando" : ""}`;
  boton.dataset.accion = "preview";
  boton.dataset.id = cancion.id;
  boton.textContent = sonando ? "❚❚" : "▶";
  boton.setAttribute("aria-label", `${sonando ? "Pausar" : "Escuchar"} el preview de ${cancion.titulo}`);
  return boton;
}


// ---------------------------------------------------------
// HU02 · Lista de playlists y playlist activa
// ---------------------------------------------------------
function renderPlaylists() {
  listaPlaylists.innerHTML = "";

  if (state.playlists.length === 0) {
    listaPlaylists.innerHTML = `<li class="vacio">Aún no tienes playlists. Crea la primera arriba.</li>`;
    return;
  }

  state.playlists.forEach(playlist => {
    const esActiva = playlist.id === state.playlistActivaId;
    const item = document.createElement("li");
    const boton = document.createElement("button");
    boton.type = "button";
    boton.className = `playlist-boton ${esActiva ? "activa" : ""}`;
    boton.dataset.id = playlist.id;
    boton.setAttribute("aria-pressed", esActiva);   // A11y: el lector anuncia cuál está elegida
    boton.innerHTML = `<span class="nombre"></span><span class="contador"></span>`;
    boton.querySelector(".nombre").textContent = playlist.nombre;
    boton.querySelector(".contador").textContent = `${playlist.canciones.length} 🎵`;
    item.appendChild(boton);
    listaPlaylists.appendChild(item);
  });
}

function renderPlaylistActiva() {
  const activa = playlistActiva();
  seccionActiva.innerHTML = "";
  if (!activa) return;

  // HU06 · cabecera con acciones, o el formulario de renombrar
  seccionActiva.appendChild(state.renombrando ? crearFormRenombrar(activa) : crearCabeceraActiva(activa));
  seccionActiva.appendChild(crearResumen(activa.canciones));   // HU07

  if (activa.canciones.length === 0) {
    const vacio = document.createElement("p");
    vacio.className = "vacio";
    vacio.textContent = "Esta playlist está vacía. Busca una canción y pulsa “+ Agregar”.";
    seccionActiva.appendChild(vacio);
    return;
  }
  if (activa.canciones.length > 1) seccionActiva.appendChild(crearSelectorOrden());   // HU08

  // HU03 · las canciones de la playlist activa
  const lista = document.createElement("ol");
  lista.className = "canciones-playlist";
  cancionesOrdenadas(activa.canciones).forEach(cancion => {
    const item = document.createElement("li");
    item.className = "cancion cancion-mini";
    item.innerHTML = `
      <img class="portada" width="40" height="40" loading="lazy" alt="">
      <div class="datos">
        <p class="titulo"></p>
        <p class="detalle"></p>
      </div>
      <span class="duracion"></span>`;
    llenarDatosCancion(item, cancion);
    // Auditoría CR-01: una canción guardada sin fecha (null) ya no rompe el render
    if (cancion.agregadaEl) item.title = `Agregada el ${cancion.agregadaEl.toLocaleDateString("es-PE")}`;
    if (cancion.preview) item.appendChild(crearBotonPreview(cancion));   // HU10

    // HU05 · quitar (pide confirmación en el modal propio)
    const quitar = document.createElement("button");
    quitar.type = "button";
    quitar.className = "btn btn-icono btn-quitar";
    quitar.dataset.accion = "quitar";
    quitar.dataset.id = cancion.id;
    quitar.textContent = "✕";
    quitar.setAttribute("aria-label", `Quitar ${cancion.titulo} de la playlist`);
    item.appendChild(quitar);
    lista.appendChild(item);
  });
  seccionActiva.appendChild(lista);
}

function crearCabeceraActiva(activa) {
  const cabecera = document.createElement("div");
  cabecera.className = "cabecera-activa";
  cabecera.innerHTML = `
    <h3></h3>
    <div class="acciones">
      <button type="button" class="btn btn-enlace" data-accion="renombrar">Renombrar</button>
      <button type="button" class="btn btn-enlace btn-peligro" data-accion="eliminar-playlist">Eliminar</button>
    </div>`;
  cabecera.querySelector("h3").textContent = `▶ ${activa.nombre}`;

  // HU09 · compartir solo tiene sentido si hay canciones
  if (activa.canciones.length > 0) {
    const compartir = document.createElement("button");
    compartir.type = "button";
    compartir.className = "btn btn-enlace";
    compartir.dataset.accion = "compartir";
    compartir.textContent = "📲 Compartir";
    compartir.setAttribute("aria-label", `Compartir ${activa.nombre} por WhatsApp`);
    cabecera.querySelector(".acciones").prepend(compartir);
  }
  return cabecera;
}

function crearFormRenombrar(activa) {
  const form = document.createElement("form");
  form.id = "form-renombrar";
  form.className = "form-linea form-renombrar";
  form.innerHTML = `
    <label for="nuevo-nombre" class="sr-only">Nuevo nombre de la playlist</label>
    <input id="nuevo-nombre" type="text" autocomplete="off">
    <button type="submit" class="btn btn-primario">Guardar</button>
    <button type="button" class="btn btn-secundario" data-accion="cancelar-renombrar">Cancelar</button>`;
  form.querySelector("input").value = activa.nombre;
  return form;
}

// HU07 · "5 canciones · 18 min · Artista más repetido: Soda Stereo (3)"
function crearResumen(canciones) {
  const { cantidad, duracionTotalMs, artistaTop } = calcularEstadisticas(canciones);
  const partes = [
    `${cantidad} ${cantidad === 1 ? "canción" : "canciones"}`,
    formatearDuracionTotal(duracionTotalMs)
  ];
  if (artistaTop) partes.push(`Artista más repetido: ${artistaTop.nombre} (${artistaTop.veces})`);

  const resumen = document.createElement("p");
  resumen.className = "resumen";
  resumen.textContent = partes.join(" · ");
  return resumen;
}

// HU08 · el selector se dibuja con el valor del estado (así sobrevive a cada render)
function crearSelectorOrden() {
  const contenedor = document.createElement("div");
  contenedor.className = "controles-orden";
  contenedor.innerHTML = `
    <label for="orden">Ordenar por</label>
    <select id="orden">
      <option value="agregado">Orden en que las agregué</option>
      <option value="titulo">Título (A–Z)</option>
      <option value="artista">Artista (A–Z)</option>
      <option value="duracion">Duración (más cortas primero)</option>
    </select>`;
  contenedor.querySelector("select").value = state.orden;
  return contenedor;
}


// ---------------------------------------------------------
// Aviso breve (validaciones y confirmaciones)
// ---------------------------------------------------------
let temporizadorAviso = null;

export function mostrarAviso(texto, tipo = "info") {
  aviso.textContent = texto;
  aviso.className = `aviso aviso-${tipo}`;
  aviso.hidden = false;
  clearTimeout(temporizadorAviso);
  temporizadorAviso = setTimeout(() => { aviso.hidden = true; }, 3500);
}


// ---------------------------------------------------------
// Auditoría CR-02 · Banner fijo de datos dañados con "Empezar de cero"
// (no desaparece solo, como el aviso: el usuario tiene que decidir)
// ---------------------------------------------------------
export function mostrarBannerDanado() {
  bannerDanado.hidden = false;
}

export function ocultarBannerDanado() {
  bannerDanado.hidden = true;
}


// ---------------------------------------------------------
// HU05 · Modal de confirmación PROPIO y reutilizable (patrón de C16, nada de confirm())
// ---------------------------------------------------------
const modal = document.querySelector("#modal");
const modalTexto = document.querySelector("#modal-texto");
const modalConfirmar = document.querySelector("#modal-confirmar");
const modalCancelar = document.querySelector("#modal-cancelar");
let accionPendiente = null;   // QUÉ hacer si el usuario confirma (una función)
let focoAnterior = null;      // A11y: a dónde vuelve el foco al cerrar

export function pedirConfirmacion(mensaje, accion, textoBoton = "Confirmar") {
  modalTexto.textContent = mensaje;
  modalConfirmar.textContent = textoBoton;
  accionPendiente = accion;
  focoAnterior = document.activeElement;
  modal.hidden = false;
  modalCancelar.focus();        // el foco empieza en la opción SEGURA
}

function cerrarModal() {
  modal.hidden = true;
  accionPendiente = null;
  if (focoAnterior?.isConnected) focoAnterior.focus();   // el botón pudo desaparecer con el render
}

modalCancelar.addEventListener("click", cerrarModal);

modalConfirmar.addEventListener("click", function () {
  const accion = accionPendiente;   // se guarda antes: cerrarModal() la limpia
  cerrarModal();
  if (accion) accion();
});

// Cerrar con clic en el fondo oscuro o con Escape
modal.addEventListener("click", function (evento) {
  if (evento.target === modal) cerrarModal();
});
document.addEventListener("keydown", function (evento) {
  if (evento.key === "Escape" && !modal.hidden) cerrarModal();
});
