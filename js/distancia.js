/* distancia.js — Módulo 3: Nuestro camino (Fuerteventura ⇄ Barcelona).
   Mapa con la ruta viva, la hora de cada lugar, la cuenta atrás hacia nuestro primer abrazo,
   una carta de ternura y una cápsula secreta con clave de 4 dígitos. */
(() => {
  // [EDITAR] Fecha en la que nos veremos por primera vez (otoño de 2027)
  const FECHA_ENCUENTRO = "2027-09-01T00:00:00";
  // [EDITAR] Clave de la cápsula (0102 = 1 de febrero). Está dentro del código: frena a curiosos, pero no es seguridad real
  const PIN = "0102";
  const KM = 2050;               // distancia aérea aproximada entre las dos ciudades
  const IDA = 7000, PAUSA = 900; // ms que tarda el corazón en cada trayecto y lo que descansa en cada ciudad

  // [EDITAR] Textos de la pantalla
  const T = {
    titulo: 'Fuerteventura ⇄ Barcelona',
    sub: 'Nuestro Camino',
    cuentaTitulo: 'Cuenta Regresiva para Tocarnos por Primera Vez ⏳✨',
    cuentaSub: 'Otoño 2027 • El día en que la distancia se convertirá en cero',
    cuentaMensaje: '«Cada segundo que pasa es un segundo menos para verte a los ojos sin una pantalla de por medio.»',
    hoy: '¡Hoy es el día, mi amor! 💞',
    cartaTitulo: 'Nuestras noches juntos 🌙',
    carta: [
      'Me encantan nuestras tardes y nuestras noches de juego: cada uno en su sitio, pero los dos en el mismo mundo. Yo te hablo sin parar y tú me contestas por el chat, calladita, con esa ternura que se nota hasta en cada letra.',
      'No hace falta vernos la cara para sentirte cerca: me basta con saber que sigues ahí, partida tras partida, risa tras risa.',
      'Hemos sido el refugio del otro cuando todo lo demás pesaba. Y eso, mi amor, no hay distancia que nos lo quite.',
    ],
    cartaFirma: 'Gracias por ser mi lugar seguro ❤️',
    sobreTitulo: 'Solo nosotros',
    sobreAyuda: 'Toca para abrir con nuestra clave',
    secretoTitulo: 'Solo para ti, mi amor 🌹',
    secreto: [ // [EDITAR] Tu carta privada
      'Aquí no hay nadie más que tú y yo. Quería guardar en un rincón solo nuestro lo que de día me callo y de noche te susurro, lo mucho que te pienso, lo mucho que te deseo.',
      'Cuando por fin estemos frente a frente quiero perderme en tu mirada antes de decir nada. Tomar tus manos, acercarte despacito y besarte como llevo tanto tiempo imaginando, sin prisa, sintiendo cómo se nos acelera el corazón a los dos.',
      'Quiero sentir tu abrazo, tu piel cálida contra la mía, tu respiración muy cerca. Acariciarte el pelo, besarte la frente, el cuello, los labios, y quedarnos así, quietos, hasta que se nos olvide que alguna vez hubo kilómetros entre nosotros.',
      'Y todo lo que nos hemos susurrado en la oscuridad, lo que nos prometimos con la voz bajita, lo iremos haciendo realidad poco a poco, a nuestro ritmo, cuando por fin estemos juntos.',
      'Hasta ese día guardo cada noche contigo como un tesoro. Eres mi lugar favorito del mundo, aunque ahora mismo esté a 2.050 km.',
    ],
    secretoFirma: 'Tuyo, siempre ♥',
  };

  // ----- Mapa: contornos muy simplificados en [longitud, latitud] -----
  const CORAZON = 'M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z';
  const ANCHO = 1000, ALTO = 960, LON0 = -18.7, LAT0 = 44.2, ESC = 52.3, COS = Math.cos(35.5 * Math.PI / 180);
  const xy = ([lon, lat]) => [(lon - LON0) * COS * ESC, (LAT0 - lat) * ESC];
  const forma = (pts) => 'M' + pts.map((p) => xy(p).map(Math.round).join(' ')).join('L') + 'Z';
  const IBERIA = [[3.3, 42.3], [2.2, 41.4], [0.9, 40.7], [0.4, 40.3], [-0.3, 39.5], [0.2, 38.7], [-0.5, 38.3], [-0.7, 37.6], [-2.2, 36.7], [-4.4, 36.7], [-5.4, 36.1], [-6.3, 36.5], [-7.4, 37.2], [-9, 37], [-9.5, 38.8], [-9.4, 39.4], [-8.7, 41.1], [-9.3, 42.9], [-8.4, 43.4], [-7.7, 43.8], [-5.8, 43.7], [-3.8, 43.5], [-2.9, 43.4], [-1.8, 43.4], [-0.2, 42.8], [1.4, 42.7]];
  const FRANCIA = [[-1.8, 43.4], [-1.3, 44.6], [5.5, 44.6], [5.5, 43.3], [4, 43.5], [3, 43.1], [3.2, 42.4], [1.4, 42.7], [-0.2, 42.8]];
  const AFRICA = [[-5.8, 35.8], [-5.3, 35.9], [-2.9, 35.3], [-0.6, 35.8], [3, 36.8], [5.5, 37], [5.5, 25], [-13.3, 25], [-13.3, 26.5], [-12.9, 27.9], [-9.6, 30.4], [-9.8, 31.5], [-7.6, 33.6], [-6.9, 34]];
  const ISLAS = [
    [[-13.9, 29.2], [-13.4, 29.2], [-13.5, 28.9], [-13.8, 28.85]],
    [[-13.85, 28.75], [-13.85, 28.5], [-14.2, 28.1], [-14.5, 28.05], [-14.3, 28.4], [-14, 28.7]],
    [[-15.4, 28.15], [-15.35, 27.9], [-15.55, 27.75], [-15.8, 27.85], [-15.8, 28.05], [-15.6, 28.15]],
    [[-16.1, 28.55], [-16.15, 28.3], [-16.6, 28], [-16.9, 28.2], [-16.85, 28.4], [-16.4, 28.55]],
    [[-17.2, 28.15], [-17.2, 28], [-17.35, 28], [-17.35, 28.15]],
    [[-17.75, 28.85], [-17.75, 28.5], [-17.95, 28.5], [-18, 28.8]],
    [[-17.95, 27.85], [-17.95, 27.7], [-18.15, 27.7], [-18.15, 27.85]],
    [[2.4, 39.55], [3, 39.95], [3.5, 39.75], [3.3, 39.35], [2.7, 39.45]],
    [[3.8, 39.95], [4.3, 40], [4.2, 39.85]],
    [[1.3, 39], [1.55, 39.1], [1.5, 38.9]],
  ];

  const pad2 = (n) => String(n).padStart(2, '0');
  const miles = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  const pared = (f) => Date.UTC(f.getFullYear(), f.getMonth(), f.getDate(), f.getHours(), f.getMinutes(), f.getSeconds());
  const suave = (t) => t * t * t * (t * (t * 6 - 15) + 10);

  let el, raiz, zona, pad, ref, RELOJ, meta, inicio, trazo, largo, viajero;
  let raf = 0, t0 = 0, temporizador = 0, abierta = false, pin = '', fallos = 0, bloqueo = 0;

  function svgMapa() {
    const A = xy([-13.8, 28.5]), B = xy([2.17, 41.39]);
    const dx = B[0] - A[0], dy = B[1] - A[1];
    const C = [(A[0] + B[0]) / 2 + 0.2 * dy, (A[1] + B[1]) / 2 - 0.2 * dx];
    const ruta = `M${A.map(Math.round)}Q${C.map(Math.round)} ${B.map(Math.round)}`;
    const meridianos = [-15, -10, -5, 0].map((l) => `M${Math.round(xy([l, 0])[0])} 0V${ALTO}`).join('');
    const paralelos = [30, 35, 40].map((l) => `M0 ${Math.round(xy([0, l])[1])}H${ANCHO}`).join('');
    const ciudad = (p, rol, lugar, ancho, baja, clase, despX = 0) => `<g class="ciudad" transform="translate(${Math.round(p[0])} ${Math.round(p[1])})"><circle class="pulso ${clase}" r="14"/><circle class="punto" r="8"/><g transform="translate(${despX} ${baja})"><rect x="${-ancho / 2}" width="${ancho}" height="84" rx="26"/><text class="rol" y="38">${rol}</text><text class="lugar" y="68">${lugar}</text></g></g>`;
    return `<svg class="mapa" viewBox="0 0 ${ANCHO} ${ALTO}" role="img" aria-label="Mapa de Fuerteventura a Barcelona, unos ${miles(KM)} kilómetros">
      <defs>
        <linearGradient id="dist-tierra" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3B3763"/><stop offset="1" stop-color="#2B2D42"/></linearGradient>
        <linearGradient id="dist-ruta" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#FFB6C1"/><stop offset=".55" stop-color="#FFF4F1"/><stop offset="1" stop-color="#FF8FB1"/></linearGradient>
        <radialGradient id="dist-luz"><stop offset="0" stop-color="#FFF4F1" stop-opacity=".95"/><stop offset=".35" stop-color="#FFB6C1" stop-opacity=".55"/><stop offset="1" stop-color="#FFB6C1" stop-opacity="0"/></radialGradient>
      </defs>
      <rect class="mar" width="${ANCHO}" height="${ALTO}" rx="40"/>
      <path class="rejilla" d="${meridianos}${paralelos}"/>
      <path class="resto" d="${forma(FRANCIA)}"/><path class="resto" d="${forma(AFRICA)}"/>
      <g class="tierra"><path d="${forma(IBERIA)}"/>${ISLAS.map((i) => `<path d="${forma(i)}"/>`).join('')}</g>
      <path class="ruta-brillo" d="${ruta}"/><path class="ruta" id="dist-trazo" d="${ruta}"/><path class="ruta-flujo" d="${ruta}"/>
      ${ciudad(A, 'Watermelon 🌊', 'Fuerteventura', 240, 34, 'a', 45)}${ciudad(B, 'Mi amor 🌸', 'Barcelona', 230, 34, 'b', 0)}
      <g id="dist-viajero"><circle r="30" fill="url(#dist-luz)"/><path class="viajero" transform="translate(-18 -18) scale(1.5)" d="${CORAZON}"/></g>
    </svg>`;
  }

  function init(contenedor) {
    el = contenedor;
    meta = new Date(FECHA_ENCUENTRO); inicio = new Date(FECHA_INICIO);
    abierta = false; pin = ''; fallos = 0; bloqueo = 0; pad = null;
    const unidades = [['d', 'días'], ['h', 'horas'], ['m', 'minutos'], ['s', 'segundos']];
    const cajas = unidades.map(([k, n], i) => `<div class="caja-tiempo glass" style="--i:${i}"><span class="valor" id="dist-${k}">0</span><span class="etiqueta">${n}</span></div>`).join('');
    el.innerHTML = `<div class="distancia">
      <header class="dist-cab"><h3 class="titulo">${T.titulo}</h3><p class="mensaje">${T.sub}</p></header>
      <section class="dist-tarjeta glass" aria-label="Mapa de nuestra distancia">
        ${svgMapa()}
        <p class="dist-centro"><b id="dist-km">0</b> km en el mapa • <b>0</b> km en el corazón</p>
      </section>
      <section class="relojes" aria-label="La hora de cada lugar">
        <div class="reloj-lugar glass"><small>Fuerteventura 🌊</small><b class="hora" id="dist-can">--:--:--</b><small>hora de Canarias <span id="dist-can-i"></span></small></div>
        <div class="reloj-lugar glass"><small>Barcelona 🌸</small><b class="hora" id="dist-mad">--:--:--</b><small>hora de la Península <span id="dist-mad-i"></span></small></div>
        <p class="muted dist-dif" id="dist-dif"></p>
      </section>
      <section class="dist-tarjeta glass" aria-labelledby="dist-ct">
        <h3 class="mensaje" id="dist-ct">${T.cuentaTitulo}</h3>
        <p class="muted">${T.cuentaSub}</p>
        <div class="cuenta-cajas" role="timer" aria-label="Tiempo que falta para vernos">${cajas}</div>
        <div class="reloj-meta"><div class="reloj-pista"><div class="reloj-fill" id="dist-fill"></div></div><p class="muted" id="dist-pct"></p></div>
        <p class="mensaje dist-tierno">${T.cuentaMensaje}</p>
      </section>
      <section class="dist-tarjeta glass ternura" aria-labelledby="dist-nt">
        <h3 class="mensaje" id="dist-nt">${T.cartaTitulo}</h3>
        ${T.carta.map((p) => '<p>' + p + '</p>').join('')}
        <p class="firma">${T.cartaFirma}</p>
      </section>
      <div id="dist-secreto"></div>
    </div>`;
    const q = (s) => el.querySelector(s);
    raiz = q('.distancia'); zona = q('#dist-secreto');
    trazo = q('#dist-trazo'); viajero = q('#dist-viajero'); largo = trazo.getTotalLength();
    ref = {
      km: q('#dist-km'), can: q('#dist-can'), mad: q('#dist-mad'), canI: q('#dist-can-i'), madI: q('#dist-mad-i'), dif: q('#dist-dif'),
      fill: q('#dist-fill'), pct: q('#dist-pct'),
      d: { e: q('#dist-d'), u: null }, h: { e: q('#dist-h'), u: null }, m: { e: q('#dist-m'), u: null }, s: { e: q('#dist-s'), u: null },
    };
    const hora = (tz) => new Intl.DateTimeFormat('es-ES', { timeZone: tz, hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' });
    RELOJ = { can: hora('Atlantic/Canary'), mad: hora('Europe/Madrid') };
    pintarSobre();
    void ref.fill.offsetWidth;
    document.addEventListener('keydown', alTecla, true);
    document.addEventListener('visibilitychange', alVisibilidad);
    tick();
    if (U.reducirMovimiento()) { ref.km.textContent = miles(KM); mover(IDA * 0.5); }
    else { t0 = performance.now(); raf = requestAnimationFrame(bucle); }
  }

  function mover(ms) {
    const r = ms % (2 * (IDA + PAUSA));
    const u = r < IDA ? suave(r / IDA) : r < IDA + PAUSA ? 1 : r < 2 * IDA + PAUSA ? 1 - suave((r - IDA - PAUSA) / IDA) : 0;
    const p = trazo.getPointAtLength(largo * u);
    viajero.setAttribute('transform', 'translate(' + p.x.toFixed(1) + ' ' + p.y.toFixed(1) + ')');
  }
  function bucle(t) {
    raf = requestAnimationFrame(bucle);
    const ms = Math.max(0, t - t0);
    mover(ms);
    if (ms < 1900) ref.km.textContent = miles(Math.round(KM * (1 - Math.pow(1 - Math.min(1, ms / 1800), 3))));
  }

  function poner(k, v) {
    const r = ref[k], txt = String(v);
    if (r.u === txt) return;
    r.e.textContent = txt;
    if (r.u !== null && !U.reducirMovimiento()) r.e.animate([{ opacity: 0.2, transform: 'translateY(-6px)' }, { opacity: 1, transform: 'translateY(0)' }], { duration: 450, easing: 'ease-out' });
    r.u = txt;
  }
  function tick() {
    if (!el) return;
    const ahora = new Date();
    const c = RELOJ.can.format(ahora), m = RELOJ.mad.format(ahora);
    ref.can.textContent = c; ref.mad.textContent = m;
    const hc = +c.slice(0, 2), hm = +m.slice(0, 2);
    ref.canI.textContent = hc >= 7 && hc < 21 ? '☀️' : '🌙';
    ref.madI.textContent = hm >= 7 && hm < 21 ? '☀️' : '🌙';
    const dif = (((hm * 60 + +m.slice(3, 5)) - (hc * 60 + +c.slice(3, 5)) + 2160) % 1440) - 720;
    const h = Math.abs(dif) / 60;
    ref.dif.textContent = (h === 1 ? '1 hora' : h + ' horas') + ' de diferencia entre tu reloj y el mío';

    const falta = Math.max(0, pared(meta) - pared(ahora)), s = Math.floor(falta / 1000);
    poner('d', Math.floor(s / 86400)); poner('h', pad2(Math.floor(s / 3600) % 24)); poner('m', pad2(Math.floor(s / 60) % 60)); poner('s', pad2(s % 60));
    const p = Math.min(1, Math.max(0, (pared(ahora) - pared(inicio)) / (pared(meta) - pared(inicio))));
    ref.fill.style.width = (p * 100).toFixed(2) + '%';
    ref.pct.textContent = falta === 0 ? T.hoy : 'Llevamos recorrido el ' + (p * 100).toLocaleString('es-ES', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + ' % del camino';
    temporizador = setTimeout(tick, 1000 - (Date.now() % 1000) + 5);
  }

  function pintarSobre() {
    zona.innerHTML = `<button type="button" class="sobre glass" aria-haspopup="dialog"><span class="sobre-ico" aria-hidden="true">🔒</span><span class="sobre-txt"><b>${T.sobreTitulo}</b><small>${T.sobreAyuda}</small></span></button>`;
    zona.firstElementChild.addEventListener('click', abrirPin);
  }
  function abrirPin() {
    if (pad) return;
    pin = '';
    pad = document.createElement('div');
    pad.className = 'pin-fondo';
    pad.innerHTML = `<div class="pin glass" role="dialog" aria-modal="true" aria-labelledby="pin-t">
      <p class="mensaje" id="pin-t">${T.sobreTitulo} 🔒</p>
      <p class="muted pequeno" id="pin-msg" aria-live="polite">Escribe nuestra clave de 4 dígitos</p>
      <div class="pin-puntos" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
      <div class="pin-teclas">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => `<button type="button" data-d="${n}">${n}</button>`).join('')}<button type="button" data-a="x" aria-label="Cancelar">✕</button><button type="button" data-d="0">0</button><button type="button" data-a="b" aria-label="Borrar">⌫</button></div>
    </div>`;
    el.appendChild(pad);
    raiz.inert = true;
    pad.addEventListener('click', (e) => {
      if (e.target === pad) { cerrarPin(); return; }
      const b = e.target.closest('button');
      if (!b) return;
      if (b.dataset.d) teclear(b.dataset.d);
      else if (b.dataset.a === 'b') { pin = pin.slice(0, -1); puntos(); }
      else cerrarPin();
    });
    pad.querySelector('button').focus();
  }
  function cerrarPin() {
    if (!pad) return;
    pad.remove(); pad = null; pin = '';
    raiz.inert = false;
    const s = zona && zona.querySelector('.sobre');
    if (s) s.focus();
  }
  function puntos() { pad.querySelectorAll('.pin-puntos i').forEach((p, i) => p.classList.toggle('on', i < pin.length)); }
  function mensaje(txt) { const m = pad && pad.querySelector('#pin-msg'); if (m) m.textContent = txt; }
  function teclear(d) {
    if (Date.now() < bloqueo) { mensaje('Demasiados intentos… espera un poquito 🌙'); return; }
    if (pin.length >= 4) return;
    pin += d; puntos();
    if (pin.length === 4) setTimeout(comprobar, 160);
  }
  function comprobar() {
    if (!pad) return;
    if (pin === PIN) { fallos = 0; cerrarPin(); desbloquear(); return; }
    fallos++; pin = ''; puntos();
    const caja = pad.querySelector('.pin');
    caja.classList.remove('error'); void caja.offsetWidth; caja.classList.add('error');
    if (fallos >= 5) { fallos = 0; bloqueo = Date.now() + 30000; mensaje('Demasiados intentos… espera un poquito 🌙'); }
    else mensaje('Esa no es nuestra clave… prueba otra vez 💭');
  }
  function desbloquear() {
    abierta = true;
    zona.innerHTML = `<article class="secreto" tabindex="-1"><h3 class="mensaje">${T.secretoTitulo}</h3>${T.secreto.map((p) => '<p>' + p + '</p>').join('')}<p class="firma">${T.secretoFirma}</p><button type="button" class="btn" id="dist-bloquear">🔒 Volver a bloquear</button></article>`;
    zona.querySelector('#dist-bloquear').addEventListener('click', bloquear);
    zona.firstElementChild.focus({ preventScroll: true });
    zona.firstElementChild.scrollIntoView({ behavior: U.reducirMovimiento() ? 'auto' : 'smooth', block: 'center' });
  }
  function bloquear() {
    abierta = false;
    cerrarPin();
    pintarSobre();
  }
  function alTecla(e) {
    if (!pad) return;
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); cerrarPin(); }
    else if (/^\d$/.test(e.key)) { e.preventDefault(); teclear(e.key); }
    else if (e.key === 'Backspace') { e.preventDefault(); pin = pin.slice(0, -1); puntos(); }
  }
  function alVisibilidad() {
    if (!el) return;
    if (document.hidden) { if (abierta) bloquear(); }
    else { clearTimeout(temporizador); tick(); }
  }

  function destroy() {
    cancelAnimationFrame(raf); clearTimeout(temporizador);
    document.removeEventListener('keydown', alTecla, true);
    document.removeEventListener('visibilitychange', alVisibilidad);
    if (el) el.innerHTML = '';
    el = raiz = zona = pad = ref = null;
    abierta = false; pin = '';
  }

  Modulos.distancia = { init, destroy };
})();