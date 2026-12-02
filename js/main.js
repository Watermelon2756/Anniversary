/* main.js — Gestor de estados: BOOT → DESBLOQUEO → MENU → PANEL
   Contrato de cada módulo:  Modulos.nombre = { init(contenedor, api), destroy() }
   Desde cualquier módulo:   api.ir('MENU')  ·  api.ir('PANEL', 'cronometro')  ·  api.volver()
                             ·  api.ir('MENU', null, { transicion: 'compuerta' }) */
(() => {
  const ESTADOS = Object.freeze({ BOOT: 'BOOT', DESBLOQUEO: 'DESBLOQUEO', MENU: 'MENU', PANEL: 'PANEL' });
  const PANELES = ['cronometro', 'distancia', 'constelacion', 'promesas', 'texto', 'juego'];

  // [EDITAR] Títulos que se ven en el menú y en la barra del panel
  const TITULOS = {
    cronometro: 'Nuestro tiempo juntos',
    distancia: 'Nuestro camino ✈️',
    constelacion: 'Nuestro camino',
    promesas: 'Mis promesas',
    texto: 'Un texto hecho para ti 🎧',
    juego: 'Sorpresa 🎁',
  };
  const MODULO_DE = { BOOT: 'boot', DESBLOQUEO: 'desbloqueo', MENU: 'menu' }; // estado → módulo
  const FONDO_DE = { BOOT: 'calma', DESBLOQUEO: 'calma', MENU: 'menu', PANEL: 'panel' }; // estado → modo del fondo

  const DURACION = U.reducirMovimiento() ? 120 : 600; // ms de cada fase de la transición
  const DURACION_COMPUERTA = U.reducirMovimiento() ? 120 : 800; // ms de cada movimiento de la compuerta
  const $ = (id) => document.getElementById(id);
  let actual = null, activo = null, ocupado = false;

  // Crea el módulo del estado nuevo dentro de su pantalla y devuelve esa pantalla
  function montar(estado, panel) {
    const pantalla = $('pantalla-' + estado.toLowerCase());
    pantalla.hidden = false;
    let contenedor = pantalla;
    if (estado === ESTADOS.PANEL) {
      $('panel-titulo').textContent = TITULOS[panel];
      contenedor = document.createElement('div');
      contenedor.className = 'panel-modulo';
      contenedor.id = 'panel-' + panel;
      $('panel-cuerpo').replaceChildren(contenedor);
    }
    activo = Modulos[MODULO_DE[estado] || panel];
    try { activo.init(contenedor, api); } catch (e) { console.error('[init]', estado, panel, e); }
    return pantalla;
  }

  // Destruye el módulo activo y limpia su contenedor
  function desmontar() {
    try { if (activo) activo.destroy(); } catch (e) { console.error('[destroy]', e); }
    activo = null;
    $('panel-cuerpo').replaceChildren();
  }

  // Compuerta: dos hojas que se cierran y se abren (se crea la primera vez que se usa)
  let compuerta = null;
  function moverCompuerta(cerrar) {
    if (!compuerta) {
      compuerta = document.createElement('div');
      compuerta.id = 'compuerta';
      compuerta.setAttribute('aria-hidden', 'true');
      compuerta.innerHTML = '<i></i><i></i>';
      document.body.appendChild(compuerta);
      void compuerta.offsetWidth; // fija el estado abierto para que la animación arranque bien
    }
    compuerta.classList.toggle('cerrada', cerrar);
    return U.esperar(DURACION_COMPUERTA);
  }

  // Cambia de estado con transición. Con opciones.transicion = 'compuerta' usa la compuerta en vez del fundido
  async function ir(estado, panel = null, opciones = {}) {
    if (ocupado || !ESTADOS[estado] || (estado === actual && estado !== ESTADOS.PANEL)) return;
    if (estado === ESTADOS.PANEL && !PANELES.includes(panel)) return;
    ocupado = true;
    const conCompuerta = opciones.transicion === 'compuerta' && actual;

    if (actual) {
      const saliente = $('pantalla-' + actual.toLowerCase());
      if (conCompuerta) {
        await moverCompuerta(true);
      } else {
        saliente.classList.add('sale');
        await U.esperar(DURACION);
      }
      desmontar();
      saliente.hidden = true;
      saliente.classList.remove('sale');
    }

    actual = estado;
    Fondo.setModo(FONDO_DE[estado]);
    const entrante = montar(estado, panel);
    if (conCompuerta) {
      await U.esperar(150); // la compuerta sigue cerrada un instante
      await moverCompuerta(false);
    } else {
      entrante.classList.add('entra');
      await U.esperar(DURACION);
      entrante.classList.remove('entra');
    }
    ocupado = false;
  }

  const api = { ESTADOS, PANELES, TITULOS, fondo: Fondo, ir, volver: () => ir(ESTADOS.MENU) };

  function arrancar() {
    document.documentElement.style.setProperty('--t-transicion', DURACION + 'ms');
    document.title = NOMBRE_PROYECTO; // el nombre se cambia solo en utils.js
    document.documentElement.style.setProperty('--t-compuerta', DURACION_COMPUERTA + 'ms');
    Fondo.init($('fondo'));
    $('panel-volver').addEventListener('click', api.volver);
    window.addEventListener('keydown', (e) => { if (e.key === 'Escape' && actual === ESTADOS.PANEL) api.volver(); });
    // [EDITAR] Atajo de desarrollo: abre index.html?dev para saltarte BOOT y DESBLOQUEO
    const dev = new URLSearchParams(window.location.search).has('dev');
    ir(dev ? ESTADOS.MENU : ESTADOS.BOOT);
  }

  document.addEventListener('DOMContentLoaded', arrancar);
  window.App = api; // para probar en consola: App.ir('PANEL', 'cronometro')
})();