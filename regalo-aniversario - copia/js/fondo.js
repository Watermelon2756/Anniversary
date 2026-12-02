/* fondo.js — Fondo global: cielo estrellado, luces tenues, pétalos que caen y corazones que suben
   API: Fondo.init(canvas) · Fondo.setModo('calma' | 'menu' | 'panel') · Fondo.destroy() */
(() => {
  // Modos: velocidad, brillo y cuántos pétalos y corazones se ven (de 0 a 1). Cambian con suavidad.
  const MODOS = {
    calma: { vel: 0.6, brillo: 0.8, petalos: 0.4, corazones: 0.3 },
    menu: { vel: 1, brillo: 1, petalos: 1, corazones: 1 },
    panel: { vel: 0.5, brillo: 0.6, petalos: 0.5, corazones: 0.4 },
  };
  const TAU = Math.PI * 2;
  let cv, ctx, W, H, raf = 0, previo = 0, temporizador, col = {}, luz = {};
  let estrellas = [], petalos = [], corazones = [], luciernagas = [], destellos = [];
  let destino = MODOS.calma;
  const ahora = { ...MODOS.calma };
  const rnd = (a, b) => a + Math.random() * (b - a);
  const elegir = (lista) => lista[(Math.random() * lista.length) | 0];
  const cantidad = (area, div, min, max) => Math.min(Math.max((area / div) | 0, min), max);

  // Luz suave prerenderizada: se crea una vez y se reutiliza (mucho más ligera que un degradado por fotograma)
  function crearLuz(hex) {
    const n = parseInt(hex.slice(1), 16);
    const rgb = (n >> 16) + ',' + ((n >> 8) & 255) + ',' + (n & 255);
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const g = c.getContext('2d');
    const d = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    d.addColorStop(0, 'rgba(' + rgb + ',1)');
    d.addColorStop(0.3, 'rgba(' + rgb + ',.45)');
    d.addColorStop(1, 'rgba(' + rgb + ',0)');
    g.fillStyle = d;
    g.fillRect(0, 0, 64, 64);
    return c;
  }

  // Ajusta el canvas a la pantalla y recrea todo según el área disponible
  function medir() {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5); // tope para mantener 60 fps en móvil
    W = window.innerWidth; H = window.innerHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const a = W * H;
    petalos = Array.from({ length: cantidad(a, 40000, 10, 26) }, () => ({
      x: rnd(0, W), y: rnd(-20, H), s: rnd(5, 10), vy: rnd(0.25, 0.6), f: rnd(0, TAU), v: rnd(0.0006, 0.0014),
      g: rnd(0, TAU), vg: rnd(-0.012, 0.012), a: rnd(0.5, 0.9), c: elegir(col.petalos),
    }));
    corazones = Array.from({ length: cantidad(a, 90000, 5, 12) }, () => ({
      x: rnd(0, W), y: rnd(0, H), s: rnd(3, 6), vy: rnd(0.15, 0.35), f: rnd(0, TAU), v: rnd(0.0005, 0.001),
      a: rnd(0.3, 0.6), c: elegir([col.rosa, col.carmesi]),
    }));
    luciernagas = Array.from({ length: cantidad(a, 26000, 14, 40) }, () => ({
      bx: rnd(0, W), by: rnd(0, H), ax: rnd(15, 55), ay: rnd(15, 45), r: rnd(7, 16), f: rnd(0, TAU), v: rnd(0.0004, 0.0012),
    }));
    destellos = Array.from({ length: cantidad(a, 16000, 20, 70) }, () => ({
      x: rnd(0, W), y: rnd(0, H), r: rnd(2, 6), a: rnd(0.3, 0.9), f: rnd(0, TAU), v: rnd(0.0008, 0.003),
    }));
    // Cielo estrellado: puntos pequeños, casi todos crema y algunos azul hielo
    estrellas = Array.from({ length: cantidad(a, 5500, 60, 260) }, () => ({
      x: rnd(0, W), y: rnd(0, H), r: rnd(0.6, 1.7), a: rnd(0.35, 1), f: rnd(0, TAU), v: rnd(0.0006, 0.0025),
      c: Math.random() < 0.8 ? col.crema : col.hielo,
    }));
  }

  // Dibuja un fotograma. t = tiempo (ms), dt = factor respecto a 60 fps
  function dibujar(t, dt) {
    ctx.clearRect(0, 0, W, H);
    for (const k in destino) ahora[k] += (destino[k] - ahora[k]) * Math.min(0.04 * dt, 1);
    const B = ahora.brillo, V = ahora.vel * dt;

    // Estrellas: titilan muy despacio
    for (const e of estrellas) {
      ctx.globalAlpha = B * e.a * (0.4 + 0.6 * Math.pow(Math.sin(t * e.v + e.f), 2));
      ctx.fillStyle = e.c;
      ctx.fillRect(e.x, e.y, e.r, e.r);
    }

    // Luces (destellos y luciérnagas): se suman al fondo
    ctx.globalCompositeOperation = 'lighter';
    for (const d of destellos) {
      ctx.globalAlpha = B * d.a * (0.5 + 0.5 * Math.sin(t * d.v + d.f));
      ctx.drawImage(luz.rosa, d.x - d.r, d.y - d.r, d.r * 2, d.r * 2);
    }
    for (const m of luciernagas) {
      const x = m.bx + Math.sin(t * m.v + m.f) * m.ax;
      const y = m.by + Math.cos(t * m.v * 0.8 + m.f) * m.ay;
      const p = Math.sin(t * m.v * 1.7 + m.f);
      ctx.globalAlpha = B * (0.3 + 0.7 * p * p);
      ctx.drawImage(luz.calida, x - m.r, y - m.r, m.r * 2, m.r * 2);
    }
    ctx.globalCompositeOperation = 'source-over';

    // Pétalos de rosa cayendo
    const np = Math.ceil(petalos.length * ahora.petalos);
    for (let i = 0; i < np; i++) {
      const p = petalos[i];
      p.y += p.vy * V; p.g += p.vg * dt;
      if (p.y > H + 12) { p.y = -12; p.x = rnd(0, W); }
      ctx.save();
      ctx.translate(p.x + Math.sin(t * p.v + p.f) * 30, p.y);
      ctx.rotate(p.g);
      ctx.scale(Math.abs(Math.cos(t * p.v * 2 + p.f)) * 0.5 + 0.5, 1); // aleteo
      ctx.globalAlpha = p.a * B;
      ctx.fillStyle = p.c;
      ctx.beginPath();
      ctx.moveTo(0, -p.s);
      ctx.bezierCurveTo(p.s * 0.9, -p.s * 0.6, p.s * 0.7, p.s * 0.7, 0, p.s);
      ctx.bezierCurveTo(-p.s * 0.7, p.s * 0.7, -p.s * 0.9, -p.s * 0.6, 0, -p.s);
      ctx.fill();
      ctx.restore();
    }

    // Corazones que suben
    const nc = Math.ceil(corazones.length * ahora.corazones);
    for (let i = 0; i < nc; i++) {
      const h = corazones[i], s = h.s;
      h.y -= h.vy * V;
      if (h.y < -12) { h.y = H + 12; h.x = rnd(0, W); }
      ctx.save();
      ctx.translate(h.x + Math.sin(t * h.v + h.f) * 18, h.y);
      ctx.globalAlpha = h.a * B * Math.max(0, Math.min(1, h.y / (H * 0.25)));
      ctx.fillStyle = h.c;
      ctx.beginPath();
      ctx.moveTo(0, s * 0.9);
      ctx.bezierCurveTo(-s * 1.6, -s * 0.2, -s * 0.7, -s * 1.4, 0, -s * 0.5);
      ctx.bezierCurveTo(s * 0.7, -s * 1.4, s * 1.6, -s * 0.2, 0, s * 0.9);
      ctx.fill();
      ctx.restore();
    }
    ctx.globalAlpha = 1;
  }

  function bucle(t) {
    raf = requestAnimationFrame(bucle);
    const dt = Math.min((t - previo) / 16.67, 3);
    previo = t;
    dibujar(t, dt);
  }
  function arrancar() {
    if (!raf && !U.reducirMovimiento()) { previo = performance.now(); raf = requestAnimationFrame(bucle); }
  }
  function parar() { cancelAnimationFrame(raf); raf = 0; }

  // Pausa el bucle cuando la pestaña no está visible (ahorra batería)
  const alVisibilidad = () => (document.hidden ? parar() : arrancar());
  const alRedimensionar = () => {
    clearTimeout(temporizador);
    temporizador = setTimeout(() => { medir(); if (!raf) dibujar(0, 1); }, 150);
  };

  function init(canvas) {
    cv = canvas; ctx = cv.getContext('2d');
    // Los colores salen de las variables CSS de :root (una sola fuente de verdad)
    col = {
      petalos: [U.var('--rosa-pastel'), U.var('--rosa-suave'), U.var('--rosa-pastel'), U.var('--carmesi')],
      rosa: U.var('--rosa-suave'), carmesi: U.var('--carmesi'), crema: U.var('--crema'), hielo: U.var('--hielo'),
    };
    luz = { rosa: crearLuz(U.var('--rosa-pastel')), calida: crearLuz(U.var('--luz-calida')) };
    medir();
    dibujar(0, 1); // primer fotograma (también sirve si hay "reducir movimiento")
    arrancar();
    window.addEventListener('resize', alRedimensionar);
    document.addEventListener('visibilitychange', alVisibilidad);
  }
  function destroy() {
    parar();
    clearTimeout(temporizador);
    window.removeEventListener('resize', alRedimensionar);
    document.removeEventListener('visibilitychange', alVisibilidad);
    if (ctx) ctx.clearRect(0, 0, W, H);
  }
  function setModo(nombre) { destino = MODOS[nombre] || MODOS.calma; }

  window.Fondo = { init, destroy, setModo };
})();