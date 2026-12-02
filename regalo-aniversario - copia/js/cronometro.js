/* cronometro.js — Módulo 2: Nuestro tiempo juntos.
   Años, meses, días, horas, minutos y segundos exactos desde FECHA_INICIO (utils.js), con el calendario real,
   más el total de días y una barra de progreso suave hacia el aniversario. */
(() => {
  // [EDITAR] Aniversario que marca la meta de la barra (años desde FECHA_INICIO) y cómo se nombra en los textos
  const ANIOS_META = 3;
  const NOMBRE_META = 'nuestro 3.er aniversario';

  // [EDITAR] Micro-etiquetas cariñosas bajo cada valor (singular y plural)
  const UNIDADES = [
    { id: 'a', uno: 'año a tu lado', varios: 'años a tu lado' },
    { id: 'm', uno: 'mes de magia', varios: 'meses de magia' },
    { id: 'd', uno: 'día de cariño', varios: 'días de cariño' },
    { id: 'h', uno: 'hora pensándote', varios: 'horas pensándote' },
    { id: 'mi', uno: 'minuto contigo', varios: 'minutos contigo' },
    { id: 's', uno: 'segundo de amor', varios: 'segundos de amor' },
  ];
  // [EDITAR] Frases de la pantalla
  const TEXTO_INTRO = (fecha) => 'Desde el ' + fecha + ', cada momento contigo cuenta';
  const TEXTO_TOTAL = (n) => (n === 1 ? 'día' : 'días') + ' juntos, mi amor'; // va después del número
  const TEXTO_META = (dias, llegado) => {
    if (llegado) return '¡Ya cumplimos ' + ANIOS_META + ' años juntos, mi amor!';
    return (dias === 1 ? 'Falta 1 día' : 'Faltan ' + dias + ' días') + ' para ' + NOMBRE_META;
  };

  // ----- Cálculo con calendario real (sin dividir entre 30 ni 365) -----

  // Milisegundos del "reloj de pared" de una fecha: así los cambios de hora de verano no desajustan las horas
  const pared = (f) => Date.UTC(f.getFullYear(), f.getMonth(), f.getDate(), f.getHours(), f.getMinutes(), f.getSeconds());

  // Suma n meses conservando día y hora (si el mes es más corto, usa su último día)
  function sumarMeses(f, n) {
    const r = new Date(f.getFullYear(), f.getMonth() + n, 1, f.getHours(), f.getMinutes(), f.getSeconds());
    const ultimo = new Date(r.getFullYear(), r.getMonth() + 1, 0).getDate();
    r.setDate(Math.min(f.getDate(), ultimo));
    return r;
  }

  // Años, meses, días, horas, minutos y segundos exactos entre a y b (a <= b)
  function diferencia(a, b) {
    let meses = (b.getFullYear() - a.getFullYear()) * 12 + (b.getMonth() - a.getMonth());
    if (sumarMeses(a, meses) > b) meses--; // todavía no se ha completado ese mes
    const s = Math.floor((pared(b) - pared(sumarMeses(a, meses))) / 1000); // lo que sobra tras los meses completos
    return {
      a: Math.floor(meses / 12), m: meses % 12,
      d: Math.floor(s / 86400), h: Math.floor(s / 3600) % 24, mi: Math.floor(s / 60) % 60, s: s % 60,
    };
  }

  // ----- Pantalla -----
  let el, refs = {}, inicio, meta, relleno, textoMeta, total, textoTotal, temporizador;

  function init(contenedor) {
    el = contenedor;
    inicio = new Date(FECHA_INICIO);
    meta = sumarMeses(inicio, ANIOS_META * 12);
    const cajas = UNIDADES.map((u, i) => `<div class="caja-tiempo glass" style="--i:${i}"><span class="valor" id="rel-${u.id}">0</span><span class="etiqueta" id="rel-${u.id}-e"></span></div>`).join('');
    el.innerHTML = `<div class="reloj">
      <p class="mensaje" id="rel-intro"></p>
      <div class="reloj-cajas" role="timer" aria-label="Tiempo que llevamos juntos">${cajas}</div>
      <p class="reloj-total glass"><b id="rel-total">0</b> <span id="rel-total-t"></span> ♥</p>
      <div class="reloj-meta"><div class="reloj-pista"><div class="reloj-fill" id="rel-fill"></div></div><p class="muted" id="rel-meta"></p></div>
    </div>`;
    refs = {};
    UNIDADES.forEach((u) => { refs[u.id] = { v: el.querySelector('#rel-' + u.id), e: el.querySelector('#rel-' + u.id + '-e'), ultimo: null }; });
    relleno = el.querySelector('#rel-fill');
    textoMeta = el.querySelector('#rel-meta');
    total = el.querySelector('#rel-total');
    textoTotal = el.querySelector('#rel-total-t');
    el.querySelector('#rel-intro').textContent = TEXTO_INTRO(inicio.toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' }));
    void relleno.offsetWidth; // fija el ancho inicial (0) para que la barra se llene con animación
    document.addEventListener('visibilitychange', alVisible);
    tick();
  }

  // Cambia un valor solo si es distinto y lo anima con suavidad (salvo la primera vez o con "reducir movimiento")
  function poner(u, valor) {
    const r = refs[u.id];
    if (r.ultimo === valor) return;
    r.v.textContent = (u.id === 'h' || u.id === 'mi' || u.id === 's') ? String(valor).padStart(2, '0') : String(valor);
    r.e.textContent = valor === 1 ? u.uno : u.varios;
    if (r.ultimo !== null && !U.reducirMovimiento()) {
      r.v.animate([{ opacity: 0.2, transform: 'translateY(-6px)' }, { opacity: 1, transform: 'translateY(0)' }], { duration: 450, easing: 'ease-out' });
    }
    r.ultimo = valor;
  }

  function actualizar() {
    if (!el) return;
    const ahora = new Date();
    const f = ahora < inicio ? inicio : ahora; // si la fecha de inicio aún no ha llegado, todo queda en cero
    const t = diferencia(inicio, f);
    UNIDADES.forEach((u) => poner(u, t[u.id]));

    const dias = Math.floor((pared(f) - pared(inicio)) / 86400000); // días juntos acumulados
    total.textContent = dias;
    textoTotal.textContent = TEXTO_TOTAL(dias);

    const llegado = f >= meta;
    const progreso = llegado ? 1 : (pared(f) - pared(inicio)) / (pared(meta) - pared(inicio));
    relleno.style.width = (progreso * 100).toFixed(3) + '%';
    const pct = (progreso * 100).toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    const restan = Math.ceil((pared(meta) - pared(f)) / 86400000); // días de calendario que faltan
    textoMeta.textContent = TEXTO_META(restan, llegado) + (llegado ? '' : ' · ' + pct + ' %');
  }

  // Se actualiza justo al cambiar cada segundo
  function tick() {
    actualizar();
    temporizador = setTimeout(tick, 1000 - (Date.now() % 1000) + 5);
  }
  // Al volver a la pestaña, se pone al día de inmediato
  function alVisible() {
    if (!document.hidden && el) { clearTimeout(temporizador); tick(); }
  }

  function destroy() {
    clearTimeout(temporizador);
    document.removeEventListener('visibilitychange', alVisible);
    if (el) el.innerHTML = '';
    el = null; refs = {};
  }

  Modulos.cronometro = { init, destroy };
})();