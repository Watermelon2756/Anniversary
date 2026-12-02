/* dibujos.js — Módulo 7: Dibujos para ti (galería con visor a pantalla completa) */
(() => {
  // [EDITAR] Tu mensaje para ella en esta sección
  const TEXTO = 'Dibujado con cariño, solo para ti.';
  let el;

  function init(contenedor, api) {
    el = contenedor;
    el.innerHTML = '<div class="caja glass"><p class="corazon latir">♥</p><p class="mensaje">' + TEXTO + '</p><p class="muted pequeno">Estoy preparando esta parte con mucho cariño…</p></div>';
  }

  function destroy() {
    if (el) el.innerHTML = '';
    el = null;
  }

  Modulos.dibujos = { init, destroy };
})();