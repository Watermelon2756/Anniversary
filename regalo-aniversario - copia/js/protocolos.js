/* protocolos.js — Módulo 6: Nuestras promesas (tarjetas de pasado, presente y futuro) */
(() => {
  // [EDITAR] Tu mensaje para ella en esta sección
  const TEXTO = 'Lo que te prometo, hoy y siempre.';
  let el;

  function init(contenedor, api) {
    el = contenedor;
    el.innerHTML = '<div class="caja glass"><p class="corazon latir">♥</p><p class="mensaje">' + TEXTO + '</p><p class="muted pequeno">Estoy preparando esta parte con mucho cariño…</p></div>';
  }

  function destroy() {
    if (el) el.innerHTML = '';
    el = null;
  }

  Modulos.protocolos = { init, destroy };
})();