/* utils.js — Constantes y ayudas compartidas (se carga el primero) */

// [EDITAR] Fecha de inicio de la relación (la usarán cronómetro, calendario y constelación)
const FECHA_INICIO = "2024-02-01T00:00:00";

// [EDITAR] Nombre del regalo: se ve en la pestaña y en las pantallas (es el único sitio donde está escrito)
// Otras opciones: "Nuestro tercer capítulo" · "Contigo, siempre" · "Bajo el mismo cielo" · "Mi lugar favorito eres tú"
const NOMBRE_PROYECTO = "Tres años de ti";

// Registro global de módulos: cada archivo hace  Modulos.nombre = { init, destroy }
window.Modulos = window.Modulos || {};

const U = {
  // Pausa asíncrona: await U.esperar(300)
  esperar: (ms) => new Promise((r) => setTimeout(r, ms)),
  // true si la persona pidió "reducir movimiento" en su sistema
  reducirMovimiento: () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  // Lee una variable CSS de :root, p. ej. U.var('--rosa-neon')
  var: (nombre) => getComputedStyle(document.documentElement).getPropertyValue(nombre).trim(),
};