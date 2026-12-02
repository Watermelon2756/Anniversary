/* desbloqueo.js — Módulo 1: entrada. Mantén el dedo (o la tecla Espacio) sobre la huella para entrar.
   Al completarse: destello de partículas y compuerta hacia el menú. */
(() => {
  // [EDITAR] Versión de los textos: 'tierna' (acorde al resto del proyecto) u 'original' (tal como los pediste en la Fase 2)
  const VERSION_TEXTOS = 'tierna';
  // [EDITAR] Textos de la pantalla
  const TEXTOS = {
    tierna: { titulo: 'Nuestra conexión · 3 años', ayuda: 'Mantén tu dedo aquí para entrar', },
    original: { titulo: 'REGISTRO DE CONEXIÓN BIOMÉTRICA // 3 AÑOS', ayuda: 'Mantén pulsado para entrar', pulsando: 'Sincronizando latidos...', listo: 'Conexión completada' },
  };
  // [EDITAR] Tiempos en ms: pulsar hasta completar, vaciado al soltar y pausa entre latidos (del primero al último)
  const T_CARGA = 2600, T_RETROCESO = 1500, LATIDO_LENTO = 950, LATIDO_RAPIDO = 330;
  const TAU = Math.PI * 2;
  const textos = () => TEXTOS[VERSION_TEXTOS] || TEXTOS.tierna;

  let el, api, huella, anillo, corazon, estado, cv, ctx;
  let raf = 0, previo = 0, progreso = 0, latidoEn = 0, salida = 0;
  let pulsando = false, hecho = false, particulas = [];

  function init(contenedor, apiApp) {
    el = contenedor; api = apiApp;
    progreso = 0; latidoEn = 0; pulsando = false; hecho = false; particulas = [];
    el.innerHTML = `<div class="caja glass">
      <h2 class="titulo" id="des-titulo"></h2>
      <p class="muted" id="des-ayuda"></p>
      <button type="button" class="huella" id="des-huella">
        <svg class="anillo" viewBox="0 0 120 120" aria-hidden="true"><circle class="anillo-fondo" cx="60" cy="60" r="55"/><circle class="anillo-progreso" id="des-anillo" cx="60" cy="60" r="55" pathLength="100"/></svg>
        <svg class="dedo" viewBox="0 0 100 120" aria-hidden="true">
          <path d="M18 82V52a32 32 0 0 1 64 0v14"/><path d="M28 98V52a22 22 0 0 1 44 0v30"/>
          <path d="M38 106V52a12 12 0 0 1 24 0v42"/><path d="M50 52v26"/>
          <path d="M9 64v22c0 12 8 21 17 26"/><path d="M91 58v24c0 11-6 20-14 26"/>
        </svg>
        <span class="laser" aria-hidden="true"></span>
      </button>
      <p class="corazon" id="des-corazon" aria-hidden="true">♥</p>
      <p class="estado" id="des-estado" aria-live="polite"></p>
    </div>`;
    huella = el.querySelector('#des-huella');
    anillo = el.querySelector('#des-anillo');
    corazon = el.querySelector('#des-corazon');
    estado = el.querySelector('#des-estado');
    const t = textos();
    el.querySelector('#des-titulo').textContent = t.titulo;
    el.querySelector('#des-ayuda').textContent = t.ayuda;
    huella.setAttribute('aria-label', t.ayuda);
    estado.textContent = t.pulsando;

    // Ratón y táctil (pointer events), más teclado (Espacio)
    huella.addEventListener('pointerdown', alPulsar);
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((n) => huella.addEventListener(n, soltar));
    huella.addEventListener('contextmenu', (e) => e.preventDefault()); // evita el menú de pulsación larga en el móvil
    window.addEventListener('keydown', alTecla);
    window.addEventListener('keyup', alTecla);
    window.addEventListener('blur', soltar);

    previo = performance.now();
    raf = requestAnimationFrame(bucle);
  }

  function alPulsar(e) {
    e.preventDefault();
    try { huella.setPointerCapture(e.pointerId); } catch (_) { /* no pasa nada */ }
    empezar();
  }
  function alTecla(e) {
    if (e.code !== 'Space') return;
    e.preventDefault(); // evita desplazar la página o "hacer clic" en el botón
    if (e.type === 'keydown') { if (!e.repeat) empezar(); } else soltar();
  }
  function empezar() { if (!hecho) pulsando = true; }
  function soltar() {
    if (hecho) return;
    pulsando = false;
    if (navigator.vibrate) navigator.vibrate(0);
  }

  // Un latido: vibración "lub-dub" (si el dispositivo puede) y pulso del corazón y de la huella
  function latir() {
    if (navigator.vibrate) navigator.vibrate([30, 60, 30]);
    if (U.reducirMovimiento()) return;
    corazon.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.4)', offset: 0.25 }, { transform: 'scale(1.05)', offset: 0.5 }, { transform: 'scale(1.25)', offset: 0.7 }, { transform: 'scale(1)' }], { duration: 300 });
    huella.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.03)' }, { transform: 'scale(1)' }], { duration: 300 });
  }

  function bucle(t) {
    raf = requestAnimationFrame(bucle);
    const dt = Math.min(t - previo, 100);
    previo = t;
    if (!hecho) {
      // Sube mientras mantienes pulsado y baja con suavidad si sueltas
      progreso = Math.max(0, Math.min(1, progreso + (pulsando ? dt / T_CARGA : -dt / T_RETROCESO)));
      anillo.style.strokeDashoffset = 100 - progreso * 100;
      huella.classList.toggle('activa', pulsando);
      estado.classList.toggle('visible', progreso > 0.02);
      if (pulsando && progreso > 0) {
        latidoEn -= dt;
        if (latidoEn <= 0) { latir(); latidoEn = LATIDO_LENTO - (LATIDO_LENTO - LATIDO_RAPIDO) * progreso; } // cada vez más rápido
      }
      if (progreso >= 1) completar();
    }
    dibujarParticulas(dt);
  }

  function completar() {
    hecho = true; pulsando = false;
    anillo.style.strokeDashoffset = 0;
    huella.classList.add('activa');
    estado.textContent = textos().listo;
    estado.classList.add('visible');
    if (navigator.vibrate) navigator.vibrate([70, 50, 70, 50, 220]);
    api.fondo.setModo('menu'); // el fondo se llena de pétalos y corazones
    estallido();
    salida = setTimeout(() => api.ir('MENU', null, { transicion: 'compuerta' }), 1300);
  }

  // Destello de partículas (corazones, pétalos y chispas) desde el centro de la huella
  function estallido() {
    const r = huella.getBoundingClientRect();
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    cv = document.createElement('canvas');
    cv.className = 'estallido';
    cv.width = window.innerWidth * dpr; cv.height = window.innerHeight * dpr;
    ctx = cv.getContext('2d');
    ctx.scale(dpr, dpr);
    el.appendChild(cv);
    const cols = ['--rosa-pastel', '--rosa-suave', '--carmesi', '--hielo', '--luz-calida'].map(U.var);
    for (let i = 0; i < 80; i++) {
      const a = Math.random() * TAU, v = 2 + Math.random() * 6;
      particulas.push({
        x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 2, s: 3 + Math.random() * 6,
        tipo: i % 3, rot: Math.random() * TAU, vr: (Math.random() - 0.5) * 0.2,
        vida: 1, dv: 0.008 + Math.random() * 0.01, c: cols[i % cols.length],
      });
    }
  }

  function dibujarParticulas(dt) {
    if (!ctx) return;
    const k = dt / 16.67;
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    particulas = particulas.filter((p) => p.vida > 0);
    for (const p of particulas) {
      p.vx *= 0.985; p.vy = p.vy * 0.985 + 0.07 * k;
      p.x += p.vx * k; p.y += p.vy * k; p.rot += p.vr * k; p.vida -= p.dv * k;
      ctx.globalAlpha = Math.max(0, p.vida);
      ctx.fillStyle = p.c;
      ctx.beginPath();
      if (p.tipo === 0) { ctx.font = p.s * 3 + 'px serif'; ctx.textAlign = 'center'; ctx.fillText('♥', p.x, p.y); } // corazón
      else if (p.tipo === 1) { ctx.ellipse(p.x, p.y, p.s * 0.5, p.s, p.rot, 0, TAU); ctx.fill(); } // pétalo
      else { ctx.arc(p.x, p.y, p.s * 0.35, 0, TAU); ctx.fill(); } // chispa
    }
    ctx.globalAlpha = 1;
  }

  function destroy() {
    cancelAnimationFrame(raf); raf = 0;
    clearTimeout(salida);
    window.removeEventListener('keydown', alTecla);
    window.removeEventListener('keyup', alTecla);
    window.removeEventListener('blur', soltar);
    if (navigator.vibrate) navigator.vibrate(0);
    particulas = []; cv = ctx = null;
    if (el) el.innerHTML = ''; // al vaciar el contenedor también desaparecen los listeners de la huella
    el = null;
  }

  Modulos.desbloqueo = { init, destroy };
})();