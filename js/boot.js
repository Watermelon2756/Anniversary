/* boot.js — Pantalla de bienvenida con una carga suave; al terminar pasa a DESBLOQUEO */
(() => {
  // [EDITAR] Frases de la carga y mensaje de March 7th y Ellen Joe (hablándole a ella)
  const LINEAS = ['Preparando algo muy especial para ti…', 'Guardando cada recuerdo contigo…', 'Casi está, mi amor…'];
  const PERSONAJES = 'March 7th estara esperando alfinal para terminar el regalo';
  const PASO = 1000; // ms entre frase y frase
  let el, timers = [];

  function init(contenedor, api) {
    el = contenedor;
    el.innerHTML = '<div class="caja glass flotar"><p class="corazon latir">♥</p><h1 class="titulo">' + NOMBRE_PROYECTO + '</h1><p class="muted" id="boot-linea">&nbsp;</p><div class="barra"><i id="boot-barra"></i></div><div class="personajes"><span class="chip chip--march">March 7th</span><span class="chip chip--ellen">Watermelon</span></div><p class="muted pequeno">' + PERSONAJES + '</p></div>';
    const linea = el.querySelector('#boot-linea');
    const barra = el.querySelector('#boot-barra');
    LINEAS.forEach((texto, i) => {
      timers.push(setTimeout(() => {
        linea.textContent = texto;
        barra.style.width = ((i + 1) / LINEAS.length) * 100 + '%';
      }, 300 + i * PASO));
    });
    timers.push(setTimeout(() => api.ir('DESBLOQUEO'), 300 + LINEAS.length * PASO + 400));
  }

  function destroy() {
    timers.forEach(clearTimeout);
    timers = [];
    if (el) el.innerHTML = '';
    el = null;
  }

  Modulos.boot = { init, destroy };
})();