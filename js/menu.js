/* menu.js — Módulo 4: el menú de nuestro rincón. Tarjeta limpia: cuadrícula simétrica de 2 columnas y un botón destacado. */
(() => {
  // [EDITAR] Mensaje del menú
  const SALUDO = 'Todo esto está hecho para ti, mi amor';
  // [EDITAR] Accesos (panel = nombre del panel en main.js). Los normales van en parejas; el "destacado" va centrado abajo
  const ACCESOS = [
    { panel: 'cronometro', texto: 'Nuestro tiempo juntos ⏳' },
    { panel: 'distancia', texto: 'Nuestro camino (FUE ⇄ BCN) ✈️' },
    { panel: 'promesas', texto: 'Mis Promesas 💌' },
    { panel: 'texto', texto: 'Un texto hecho para ti 🎧' },
    // { panel: 'constelacion', texto: 'Nuestras estrellas ✨' }, // [EDITAR] quita las barras cuando la constelación esté lista
    { panel: 'juego', destacado: true, texto: '✨ Sorpresa ✨' },
  ];
  let el;

  function init(contenedor, api) {
    el = contenedor;
    el.innerHTML = '<div class="caja glass"><p class="corazon latir">♥</p><h2 class="titulo">' + NOMBRE_PROYECTO + '</h2><p class="muted">' + SALUDO + '</p><nav class="menu-rejilla"></nav></div>';
    const nav = el.querySelector('.menu-rejilla');
    const normales = ACCESOS.filter((a) => !a.destacado);
    ACCESOS.forEach((a) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = a.destacado ? 'btn btn-destacado' : 'btn';
      b.innerHTML = a.destacado ? '<span>' + a.texto + '</span>' + (a.sub ? '<small>' + a.sub + '</small>' : '') : a.texto;
      b.addEventListener('click', () => api.ir('PANEL', a.panel));
      nav.appendChild(b);
    });
    // Si el número de accesos normales es impar, el último ocupa todo el ancho: nunca queda uno suelto
    if (normales.length % 2) nav.children[normales.length - 1].classList.add('ancho');
  }

  function destroy() {
    if (el) el.innerHTML = '';
    el = null;
  }

  Modulos.menu = { init, destroy };
})();