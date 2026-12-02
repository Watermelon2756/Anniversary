/* ===========================================================================================================
   juego.js — «SORPRESA»: escena interactiva presentada por March 7th (sustituye al minijuego)
   Recursos (rutas relativas a index.html): sprites/chibi_march7th.png · img/dibujo1.png · img/dibujo2.webp ·
     audio/march_intro.mp3 · march_victory.mp3 · march_dibujos_1.mp3 · march_dibujos_2.mp3 · march_dibujos_3.mp3
   Con index.html?dev: tecla 1 = carta hecha (desbloquea el segundo cofre) · 2 = presentación · 3 = fiesta
=========================================================================================================== */
(() => {
  /* ================================ 0. TEXTOS Y TIEMPOS — todo lo editable está aquí ================================ */
  const TEXTOS = { // [EDITAR] Todos los textos de la escena
    titulo: 'Una sorpresa para ti',
    pista: 'Toca un cofre para abrirlo',
    cofres: { carta: 'Carta', hecho: 'Hecho por mí, para ti' },
    estado: { libre: 'Toca para abrir', hecho: '✓ Abierto', bloqueado: '🔒 Bloqueado' },
    bloqueado: 'Primero abre la Carta 💌',
    bienvenida: '¡Hola! Soy March 7th. Hoy tengo sorpresas para ti. Ábrelas con calma… ¡y disfruta!', // subtítulo de audio/march_intro.mp3
    victoria: '¡Lo conseguiste! Llegaste al final del regalo. ¡Ahora abre el último cofre!', // subtítulo de audio/march_victory.mp3
    carta: {
      titulo: 'Gratitud', cerrar: 'Cerrar', firma: 'Con todo mi amor te quiero ♥',
      texto: [
        'Mi amor, hoy como sabrás cumplimos tres años juntos y no me creo la suerte que tengo de tenerte en mi vida. Sabes, aún me sigo preguntando a mí mismo cómo es que me aceptaste. Aunque haya distancia cada día te quiero más, gracias por ser tan cariñosa, divertida y especial, y por sacarme una sonrisa hasta en los días malos. Gracias por estar ahí, por escucharme y por hacer que hablar o estar en llamada contigo aunque solo hable yo se sienta tan bien. Para mí eres mi pareja, mi mejor amiga, mi persona favorita y mi lugar seguro, mi todo, no hay nadie como tú y no me veo en el futuro sin ti.',
        'Tengo muchísimas ganas de que llegue el día en que por fin nos veamos en persona, te abrace fuerte, te mire a los ojos y estemos juntos sin pantallas de por medio. Pero mientras llega ese día, aquí sigo cuidando de lo nuestro y queriéndote cada día más.',
        'Feliz aniversario, mi vida. Gracias por estos tres años, por cada charla y por cada momento que hemos vivido. Te amo muchísimo y ojalá sigamos sumando muchísimos días más, y ojalá sea para siempre lo nuestro. Te amo mucho ♥',
      ],
    },
    dibujos: {
      intro: ['Ahora te mostraré lo largo que me llevó dibujar esto para ti. ¡Espero que te guste!'],
      tiempo: 'Me llevó…',
      d1: [
        'Este es el primero con el que empecé: aparecen Ellen Joe, Ye Shunguang y Miyabi comiendo sandía.',
        'A su lado, Hoshino, Shiroko, Shiroko Terror y Sakuya juegan a las cartas,',
        'y luego están Reimu y Flandre abrazándose.',
      ],
      d2: [
        'Ahora, pasando al segundo dibujo: es en el que más esfuerzo puse y al que más detalle le añadí.',
        'Aparecen Firefly, Castorice y "Goat March" (¡ese soy yo!) abrazándose.',
        'Luego están Evanescia, Sparxie y Evernight. ¡Habría añadido más, pero ya no quedaba espacio!',
      ],
      despedida: ['Eso es todo por hoy; es hora de despedirme.'],
      placas: [ // marco de museo: título, fecha y firma
        { titulo: 'Dibujo I', fecha: '2026', firma: 'Watermelon 🍉' },
        { titulo: 'Dibujo II', fecha: '2026', firma: 'Watermelon 🍉' },
      ],
      ampliar: 'Ampliar el dibujo', falta: 'Aquí irá el dibujo',
    },
    fiesta: {
      feliz: ['¡Feliz aniversario!'],
      deseo: ['Espero que estés feliz conmigo. De verdad deseo que sigamos juntos para siempre y que pronto podamos vernos en persona para hacer todo lo que la distancia nos ha impedido.'],
      regalo: ['Espero que este regalo te alegre el día y que lo recuerdes siempre.'],
      amor: ['Te quiero muchísimo, mi amor.'],
      final: 'Gracias por quedarte hasta el final. Este regalo está hecho con todo mi cariño, y cada detalle es para ti. ♥', // mensaje final
      volver: 'Volver al menú',
    },
    siguiente: 'Siguiente',
    menu: 'Menú',
  };
  // [EDITAR] Segundos de cada bloque dentro de cada audio (se sincronizan con audio.currentTime)
  const TIEMPOS_1 = { intro: 0, tiempo: 3, dibujo1: 6 }; // audio/march_dibujos_1.mp3
  const TIEMPOS_2 = { dibujo2: 0, despedida: 26 }; // audio/march_dibujos_2.mp3
  const TIEMPOS_3 = { feliz: 0, deseo: 3, regalo: 13, amor: 18 }; // audio/march_dibujos_3.mp3
  const TIEMPO_DIBUJO = { meses: 7, etiqueta: 'meses dibujando sin parar', frase: 'Y cada trazo lo hice pensando en ti.' }; // [EDITAR]
  // [EDITAR] Duración (s) de cada audio SOLO para cuando falte el archivo: los subtítulos avanzan con un temporizador
  const DURACIONES = { march_intro: 9, march_victory: 5, march_dibujos_1: 25, march_dibujos_2: 34, march_dibujos_3: 22 };
  const RUTAS_MARCH = ['sprites/chibi_march7th.png', 'sprites/chibi_march7th.png.webp', 'chibi_march7th.png', 'img/chibi_march7th.png']; // se prueban en orden
  const IMG_DIBUJOS = ['img/dibujo1.png', 'img/dibujo2.webp'];

  /* ================================ 1. BASE: utilidades y estado ================================ */
  const TAU = Math.PI * 2;
  const DEV = /[?&]dev\b/.test(window.location.search);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const rnd = (a, b) => a + Math.random() * (b - a);
  const lerp = (a, b, k) => a + (b - a) * k;
  const reducir = () => (typeof U !== 'undefined' && U.reducirMovimiento ? U.reducirMovimiento() : false);

  const CSS1 = `
.mj{position:relative;width:min(98vw,1000px);height:min(calc(100vh - 112px),640px);min-height:360px;margin:auto;border-radius:18px;overflow:hidden;box-shadow:var(--brillo-rosa);background:#0B0A1F;color:var(--crema);font-family:var(--fuente-texto)}
.mj *{box-sizing:border-box}
.mj-fondo{position:absolute;inset:0;width:100%;height:100%;image-rendering:pixelated;display:block}
.mj-pantalla{position:absolute;inset:0;z-index:1;display:none;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:46px 12px 150px;overflow:auto;text-align:center}
.mj-pantalla.on{display:flex;animation:mjEntra .6s ease both}
@keyframes mjEntra{from{opacity:0;transform:translateY(8px)}}
.mj-salir{position:absolute;top:8px;right:8px;z-index:8;height:34px;padding:0 12px;border-radius:999px;border:1px solid var(--glass-borde);background:rgba(20,18,42,.78);color:var(--crema);font:500 .85rem var(--fuente-texto);cursor:pointer;-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px)}
.mj-salir:hover{box-shadow:var(--brillo-rosa)}
.mj-aviso{position:absolute;top:50px;left:50%;transform:translateX(-50%);z-index:7;max-width:86%;padding:6px 14px;border-radius:12px;background:rgba(20,18,42,.9);border:1px solid var(--glass-borde);font:.8rem var(--fuente-texto);text-align:center;opacity:0;transition:opacity .35s;pointer-events:none}
.mj-aviso.on{opacity:1}
.mj-t{font:italic 600 clamp(1.4rem,5vw,2.2rem)/1.15 var(--fuente-titulo);color:var(--rosa-pastel);text-shadow:0 0 18px rgba(255,182,193,.4)}
.mj-sub{font-size:.9rem;color:var(--texto-suave)}
.mj-fila{display:flex;gap:10px;justify-content:center;flex-wrap:wrap;align-items:center}
.mj-march{position:absolute;z-index:3;left:10px;bottom:10px;height:clamp(92px,24vh,148px);pointer-events:none;filter:drop-shadow(0 6px 8px rgba(0,0,0,.4));transition:left .8s ease,bottom .8s ease,height .8s ease,transform .8s ease}
.mj.centro .mj-march{left:50%;bottom:27%;height:clamp(120px,32vh,195px);transform:translateX(-50%)}
.mj-sprite{height:100%;width:auto;max-width:none;object-fit:contain;display:block;transform-origin:50% 100%}
.mj-emote{position:absolute;top:-18px;left:55%;transform:translateX(-50%);font-size:clamp(1rem,3vw,1.35rem);line-height:1;pointer-events:none;opacity:0;text-shadow:0 2px 10px rgba(255,182,193,.75)}
.mj-emote.on{animation:mjEmote 1.15s ease-out forwards}
@keyframes mjEmote{0%{opacity:0;transform:translate(-50%,8px) scale(.65) rotate(-8deg)}25%{opacity:1;transform:translate(-50%,-6px) scale(1.12) rotate(6deg)}75%{opacity:1;transform:translate(-50%,-22px) scale(1) rotate(-4deg)}100%{opacity:0;transform:translate(-50%,-32px) scale(.85) rotate(0deg)}}
.mj-burbuja{position:absolute;z-index:4;left:clamp(106px,25vh,162px);bottom:20px;max-width:calc(100% - clamp(106px,25vh,162px) - 14px);filter:drop-shadow(3px 0 0 #2B2D42) drop-shadow(-3px 0 0 #2B2D42) drop-shadow(0 3px 0 #2B2D42) drop-shadow(0 -3px 0 #2B2D42)}
.mj-burbuja[hidden]{display:none}
.mj-burbuja span{display:block;padding:9px 13px;background:#FFF4F1;color:#2B2D42;font:600 clamp(.76rem,2.3vw,.92rem)/1.35 var(--fuente-texto);text-align:left;clip-path:polygon(0 4px,4px 4px,4px 0,calc(100% - 4px) 0,calc(100% - 4px) 4px,100% 4px,100% calc(100% - 4px),calc(100% - 4px) calc(100% - 4px),calc(100% - 4px) 100%,4px 100%,4px calc(100% - 4px),0 calc(100% - 4px))}
.mj-burbuja::after{content:"";position:absolute;bottom:-9px;left:12px;width:12px;height:10px;background:#FFF4F1;clip-path:polygon(0 0,100% 0,0 100%)}
.mj.pres .mj-burbuja{max-width:calc(100% - clamp(106px,25vh,162px) - 124px)}
.mj.centro .mj-burbuja{left:50%;bottom:calc(27% + clamp(120px,32vh,195px) + 12px);transform:translateX(-50%);max-width:min(90%,560px)}
.mj.centro .mj-burbuja::after{left:calc(50% - 6px)}
.mj-cofres{display:flex;gap:clamp(16px,5vw,44px);justify-content:center;align-items:flex-end;width:100%}
.mj-cofre{background:none;border:0;color:inherit;font:inherit;cursor:pointer;display:grid;justify-items:center;gap:4px;padding:6px;border-radius:16px;width:clamp(96px,30vw,190px);-webkit-tap-highlight-color:transparent}
.mj-cofre canvas{width:100%;height:auto;image-rendering:pixelated;animation:mjFlota 3.4s ease-in-out infinite;filter:drop-shadow(0 0 10px rgba(255,182,193,.35))}
.mj-cofre:nth-child(2) canvas{animation-delay:-1.4s}
@keyframes mjFlota{50%{transform:translateY(-6px)}}
.mj-cofre:hover canvas,.mj-cofre:focus-visible canvas{filter:drop-shadow(0 0 16px rgba(255,214,168,.85))}
.mj-cofre b{font:italic 600 clamp(.95rem,3.2vw,1.2rem)/1.15 var(--fuente-titulo);color:var(--rosa-pastel)}
.mj-cofre small{font-size:.74rem;color:var(--texto-suave)}
.mj-cofre.bloq canvas{filter:grayscale(.5) brightness(.85)}
.mj-cofre.sacude canvas{animation:mjSacude .45s ease}
@keyframes mjSacude{20%,60%{transform:translateX(-7px)}40%,80%{transform:translateX(7px)}}
.mj-modal{position:absolute;inset:0;z-index:9;display:grid;place-items:center;padding:14px;background:rgba(8,6,24,.84);-webkit-backdrop-filter:blur(5px);backdrop-filter:blur(5px);animation:mjFundir .35s ease both;overflow:auto}
@keyframes mjFundir{from{opacity:0}}
.mj-papel{position:relative;width:min(100%,540px);max-height:100%;overflow:auto;padding:48px 22px 20px;border-radius:20px;background:linear-gradient(160deg,#FFF8F5,#FFE3E8);color:#4A2B45;text-align:left;display:grid;gap:12px;box-shadow:0 0 40px rgba(255,182,193,.45),0 20px 60px rgba(0,0,0,.45);outline:none;animation:mjAbre .6s cubic-bezier(.2,.8,.2,1) both}
@keyframes mjAbre{from{opacity:0;transform:translateY(22px) scale(.95)}}
.mj-sello{position:absolute;top:10px;left:50%;transform:translateX(-50%);width:34px;height:34px;border-radius:50%;display:grid;place-items:center;color:#fff;background:radial-gradient(circle at 35% 30%,#FF6B7D,var(--carmesi));box-shadow:0 4px 14px rgba(230,57,70,.5)}
.mj-papel h3{font:italic 700 clamp(1.4rem,5vw,1.9rem)/1.2 var(--fuente-titulo);color:#8E2B52;text-align:center}
.mj-ctx{display:grid;gap:10px}
.mj-ctx p{font:italic 500 clamp(1.05rem,3.6vw,1.3rem)/1.6 var(--fuente-titulo);animation:mjEntra .9s ease both}
.mj-firma{font:italic 600 1.15rem var(--fuente-titulo);color:#8E2B52;text-align:right}
.mj-papel .btn{justify-self:center;color:#7A2E55;border-color:#D98BA6}
.mj-papel :focus-visible{outline-color:#8E2B52}`;

  let el, api, estilo, fondoCv, fondoG, marchImg, emoteEl, burbuja, raf = 0, previo = 0, reloj = 0, resizeTm = 0;
  let pantalla = 'cofres', hechos = { carta: false }, tercero = false, desbloqueo = 0;
  let pista = null, cola = [], ac = null, timers = [], modal = null, lineaTxt = '';
  const $ = (s) => el.querySelector(s);
  const $$ = (s) => Array.from(el.querySelectorAll(s));
  function esperar(fn, ms) {
    const id = setTimeout(() => { timers = timers.filter((x) => x !== id); fn(); }, ms);
    timers.push(id);
    return id;
  }
  function aviso(txt, seg) {
    const a = $('.mj-aviso');
    a.textContent = txt; a.classList.add('on');
    esperar(() => { if (el) a.classList.remove('on'); }, seg * 1000);
  }
  function mostrar(nombre) {
    pantalla = nombre;
    $$('.mj-pantalla').forEach((s) => s.classList.toggle('on', s.dataset.p === nombre));
    $('.mj').classList.toggle('centro', nombre === 'fiesta');
    $('.mj').classList.toggle('pres', nombre === 'dibujos');
    $('.mj-sig').hidden = nombre !== 'dibujos';
  }

  /* ================================ 2. AUDIO: efectos, voz y pistas sincronizadas ================================ */
  function sonido() {
    if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (_) { ac = null; } }
    if (ac && ac.state === 'suspended') { try { ac.resume(); } catch (_) { /* nada */ } }
    return ac;
  }
  function nota(f, t0, d, tipo, v) {
    const c = sonido();
    if (!c) return;
    const o = c.createOscillator(), g = c.createGain(), t = c.currentTime + t0;
    o.type = tipo || 'triangle'; o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v || 0.1, t + 0.03); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + d + 0.05);
  }
  function lanzar(clave, o) {
    o = o || {};
    if (pista && !pista.fin) {
      if (o.cola) { cola.push([clave, o]); return null; }
      detener(true);
    }
    const p = {
      clave, o, a: null, t0: performance.now(), dur: o.dur || DURACIONES[clave] || 8,
      fin: false, idx: -1, linea: -1, silencio: false, ult: 0, an: null, buf: null,
      max: 0, n: 0, noAn: false, audioFin: false, dicho: false,
    };
    p.ks = o.tiempos ? Object.keys(o.tiempos).sort((x, y) => o.tiempos[x] - o.tiempos[y]) : [];
    pista = p;
    try {
      const a = new Audio('audio/' + clave + '.mp3');
      p.a = a;
      a.preload = 'auto';
      const alTemporizador = () => {
        if (p.a === a && !p.fin) {
          p.a = null;
          p.t0 = performance.now() - p.ult * 1000;
        }
      };
      a.addEventListener('ended', () => { if (p.a === a) p.audioFin = true; });
      a.addEventListener('error', alTemporizador);
      a.addEventListener('playing', () => { if (p.a === a && !p.an && !p.noAn) analizar(p); });
      const pr = a.play();
      if (pr && pr.catch) pr.catch(alTemporizador);
    } catch (_) {
      p.a = null;
    }
    return p;
  }
  function analizar(p) {
    p.noAn = true;
    try {
      const c = sonido(), flujo = p.a.captureStream ? p.a.captureStream() : (p.a.mozCaptureStream ? p.a.mozCaptureStream() : null);
      if (!c || !flujo || !flujo.getAudioTracks().length) return;
      const an = c.createAnalyser();
      an.fftSize = 512;
      c.createMediaStreamSource(flujo).connect(an);
      p.an = an; p.buf = new Uint8Array(an.fftSize);
    } catch (_) { p.an = null; }
  }
  function detenerAudio(p) { try { if (p.a) p.a.pause(); } catch (_) { /* nada */ } p.a = null; }
  function detener(vaciar) {
    if (pista) { pista.fin = true; detenerAudio(pista); pista = null; }
    if (vaciar) cola = [];
    decir('');
  }
  function terminar(p) {
    if (p.fin) return;
    p.fin = true; detenerAudio(p); decir('');
    if (p.o.alFin) p.o.alFin();
    if (pista === p) pista = null;
    if (!pista && cola.length) { const [c, o] = cola.shift(); lanzar(c, o); }
  }
  function lineaPorPeso(ls, f) {
    const tot = ls.reduce((s, x) => s + x.length, 0);
    let acc = 0;
    for (let i = 0; i < ls.length; i++) { acc += ls[i].length / tot; if (f < acc) return i; }
    return ls.length - 1;
  }
  function actualizarPista() {
    const p = pista;
    if (!p || p.fin) return;
    const a = p.a, o = p.o, t = a ? a.currentTime : (performance.now() - p.t0) / 1000;
    p.ult = t;
    const dur = a && isFinite(a.duration) && a.duration > 0 ? a.duration : p.dur;
    if ((a && (a.ended || p.audioFin)) || (!a && t >= p.dur)) { terminar(p); return; }
    if (o.tiempos) {
      let idx = 0;
      for (let i = 0; i < p.ks.length; i++) if (t >= o.tiempos[p.ks[i]] - 0.001) idx = i;
      const k = p.ks[idx], ls = o.lineas && o.lineas[k];
      if (idx !== p.idx) {
        p.idx = idx; p.linea = -1; p.silencio = !!(o.silencios && o.silencios.indexOf(k) >= 0);
        if (!ls || p.silencio) decir('');
        if (o.alBloque) o.alBloque(k, idx);
      }
      const ini = o.tiempos[k], fin = idx + 1 < p.ks.length ? o.tiempos[p.ks[idx + 1]] : Math.max(dur, ini + 0.5);
      const f = clamp((t - ini) / Math.max(0.01, fin - ini), 0, 0.9999);
      if (o.progreso) o.progreso(k, f);
      if (ls && ls.length && !p.silencio) { const i = lineaPorPeso(ls, f); if (i !== p.linea) { p.linea = i; decir(ls[i]); } }
    } else if (!p.dicho) { p.dicho = true; decir(o.texto || ''); }
  }
  function saltarBloque() {
    const p = pista;
    if (!p || p.fin || !p.o.tiempos) return;
    const sig = p.idx + 1;
    if (sig < p.ks.length) {
      const dest = p.o.tiempos[p.ks[sig]] + 0.02;
      if (p.a) { try { p.a.currentTime = dest; } catch (_) { /* nada */ } } else p.t0 = performance.now() - dest * 1000;
    } else terminar(p);
  }
  function intensidadVoz(t) {
    const p = pista;
    if (!p || p.fin || p.silencio) return 0;
    if (p.a && (p.a.paused || p.a.ended)) return 0;
    if (p.an) {
      p.an.getByteTimeDomainData(p.buf);
      let s = 0;
      for (let i = 0; i < p.buf.length; i++) { const v = (p.buf[i] - 128) / 128; s += v * v; }
      const r = Math.sqrt(s / p.buf.length);
      p.max = Math.max(p.max, r); p.n++;
      if (p.n > 90 && p.max < 0.003) p.an = null;
      return clamp(r * 5, 0, 1);
    }
    return 0.6 + 0.4 * Math.sin(t * 13);
  }

  /* ================================ 3. MARCH: chibi nítido, gestos, emotes y burbuja ================================ */
  const mar = { v: 0, ph: 0, salto: 0, rev: 0, celebra: false, emoteT: 0 };
  const EMOTES_HABLA = ['♪', '✨', '💬', '🌟'];
  const EMOTES_AMOR = ['💗', '✨', '🎉', '🌸'];

  function cargarMarch() {
    if (!marchImg) return;
    let i = 0;
    const probar = () => {
      if (i >= RUTAS_MARCH.length || !el || !marchImg) return;
      const ruta = RUTAS_MARCH[i++];
      const im = new Image();
      im.onload = () => { if (el && marchImg) marchImg.src = ruta; };
      im.onerror = probar;
      im.src = ruta;
    };
    probar();
  }
  function mostrarEmote(simbolo) {
    if (!emoteEl || reducir()) return;
    emoteEl.textContent = simbolo;
    emoteEl.classList.remove('on');
    void emoteEl.offsetWidth;
    emoteEl.classList.add('on');
  }
  function reaccion(tipo, emote) {
    if (tipo === 'salto') mar.salto = 0.001;
    else if (tipo === 'reverencia') mar.rev = 0.001;
    if (emote) mostrarEmote(emote);
  }
  function animarMarch(dt, t) {
    if (!marchImg) return;
    const amp = reducir() ? 0.45 : 1;
    mar.v = lerp(mar.v, intensidadVoz(t) * amp, clamp(dt * 14, 0, 1));
    mar.ph += dt * (6.5 + 10.5 * mar.v);
    const s = Math.abs(Math.sin(mar.ph));

    let ty = 0;
    let sx = 1;
    let sy = 1 + Math.sin(t * 2.2) * 0.02 * amp;
    let rot = Math.sin(t * 1.3) * 1.5 * amp;

    ty -= s * mar.v * 11;
    sy += (s - 0.5) * mar.v * 0.16;
    sx -= (s - 0.5) * mar.v * 0.09;
    rot += Math.sin(mar.ph * 0.5) * mar.v * 4.5 * amp;

    if (mar.v > 0.25 || mar.celebra) {
      mar.emoteT -= dt;
      if (mar.emoteT <= 0) {
        mar.emoteT = mar.celebra ? 1.1 : 2.1;
        const pool = mar.celebra ? EMOTES_AMOR : EMOTES_HABLA;
        mostrarEmote(pool[Math.floor(rnd(0, pool.length))]);
      }
    } else {
      mar.emoteT = Math.min(mar.emoteT, 0.4);
    }

    if (mar.celebra) {
      const h = Math.abs(Math.sin(t * 4.2));
      ty -= h * 12 * amp;
      sy += (h - 0.5) * 0.11 * amp;
      sx -= (h - 0.5) * 0.07 * amp;
      rot += Math.sin(t * 5.2) * 4 * amp;
    }
    if (mar.salto > 0) {
      mar.salto += dt / 0.8;
      const k = mar.salto;
      if (k >= 1) mar.salto = 0;
      else {
        ty -= 4 * 36 * k * (1 - k);
        sy += k < 0.15 ? -0.1 : k > 0.85 ? -0.08 : 0.08;
      }
    }
    if (mar.rev > 0) {
      mar.rev += dt / 1.3;
      const k = mar.rev;
      if (k >= 1) mar.rev = 0;
      else {
        const b = Math.sin(k * Math.PI);
        rot += b * 16;
        sy -= b * 0.06;
      }
    }

    const brillo = 1 + (mar.celebra ? 0.08 : 0) + Math.pow(Math.max(0, Math.sin(t * 1.7)), 28) * 0.22;
    marchImg.style.transform = 'translateY(' + ty.toFixed(1) + 'px) rotate(' + rot.toFixed(2) + 'deg) scale(' + sx.toFixed(3) + ',' + sy.toFixed(3) + ')';
    marchImg.style.filter = 'brightness(' + brillo.toFixed(2) + ')';
  }
  function decir(txt) {
    if (!burbuja || txt === lineaTxt) return;
    lineaTxt = txt;
    if (!txt) { burbuja.hidden = true; return; }
    burbuja.firstElementChild.textContent = txt;
    burbuja.hidden = false;
  }

  /* ================================ 4. FONDO: cielo nocturno en capas, partículas y viñeta ================================ */
  const F = { w: 0, h: 0, px: 3, cielo: null, vig: null, estrellas: [], amb: [], ps: [], modo: 'normal', osc: 0 };
  const CORAZON = [[1, 0, 2], [4, 0, 2], [0, 1, 7], [0, 2, 7], [1, 3, 5], [2, 4, 3], [3, 5, 1]];
  function medirFondo() {
    const root = $('.mj'), w = root.clientWidth || 600, h = root.clientHeight || 360;
    F.px = w >= 900 ? 4 : w >= 520 ? 3 : 2;
    F.w = Math.ceil(w / F.px); F.h = Math.ceil(h / F.px);
    fondoCv.width = F.w; fondoCv.height = F.h; fondoG.imageSmoothingEnabled = false;
    const c = document.createElement('canvas'); c.width = F.w; c.height = F.h;
    const g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, F.h);
    gr.addColorStop(0, '#0B0A1F'); gr.addColorStop(0.55, '#1B1647'); gr.addColorStop(1, '#4A2A5C'); g.fillStyle = gr; g.fillRect(0, 0, F.w, F.h);
    const mx = F.w * 0.8, my = F.h * 0.2, mr = Math.max(8, F.h * 0.07), lg = g.createRadialGradient(mx, my, mr * 0.4, mx, my, mr * 3);
    lg.addColorStop(0, 'rgba(160,231,229,.45)'); lg.addColorStop(1, 'rgba(160,231,229,0)'); g.fillStyle = lg; g.fillRect(mx - mr * 3, my - mr * 3, mr * 6, mr * 6);
    g.fillStyle = '#DDF6FF'; g.beginPath(); g.arc(mx, my, mr, 0, TAU); g.fill();
    g.fillStyle = 'rgba(160,231,229,.5)'; g.beginPath(); g.arc(mx - mr * 0.3, my - mr * 0.2, mr * 0.28, 0, TAU); g.fill();
    for (const [col, base, amp, fr] of [['#251B4D', 0.78, 0.06, 7], ['#1A1238', 0.88, 0.05, 11]]) {
      g.fillStyle = col; g.beginPath(); g.moveTo(0, F.h);
      for (let x = 0; x <= F.w; x += 2) g.lineTo(x, F.h * base + Math.sin((x / F.w) * fr) * F.h * amp + Math.sin((x / F.w) * fr * 2.3) * F.h * amp * 0.4);
      g.lineTo(F.w, F.h); g.fill();
    }
    F.cielo = c;
    const v = document.createElement('canvas'); v.width = F.w; v.height = F.h;
    const vg = v.getContext('2d'), rg = vg.createRadialGradient(F.w / 2, F.h / 2, Math.min(F.w, F.h) * 0.35, F.w / 2, F.h / 2, Math.hypot(F.w, F.h) * 0.6);
    rg.addColorStop(0, 'rgba(5,3,15,0)'); rg.addColorStop(1, 'rgba(5,3,15,.7)'); vg.fillStyle = rg; vg.fillRect(0, 0, F.w, F.h);
    F.vig = v;
    const area = F.w * F.h, k = reducir() ? 0.4 : 1;
    F.estrellas = Array.from({ length: Math.round((area / 260) * k) }, () => ({ x: rnd(0, F.w), y: rnd(0, F.h * 0.8), f: rnd(0, TAU), v: rnd(0.8, 2.6), c: Math.random() < 0.2 ? '#A0E7E5' : '#FFF4F1' }));
    F.amb = [];
    for (let i = 0; i < Math.round((area / 700) * k); i++) F.amb.push({ tipo: 'copo', x: rnd(0, F.w), y: rnd(0, F.h), vx: rnd(-3, 3), vy: rnd(5, 14), s: Math.random() < 0.25 ? 2 : 1, f: rnd(0, TAU), c: '#EAF6FF' });
    for (let i = 0; i < Math.round((area / 2400) * k); i++) F.amb.push({ tipo: 'petalo', x: rnd(0, F.w), y: rnd(0, F.h), vx: rnd(-6, 6), vy: rnd(8, 18), f: rnd(0, TAU), c: Math.random() < 0.5 ? '#FFB6C1' : '#FF8FB1' });
    for (let i = 0; i < Math.round((area / 1500) * k); i++) F.amb.push({ tipo: 'destello', x: rnd(0, F.w), y: rnd(0, F.h), f: rnd(0, TAU), v: rnd(1, 3), c: Math.random() < 0.5 ? '#A0E7E5' : '#FFD9A8' });
  }
  function emitir(x, y, tipo, n, o) {
    o = o || {};
    const cols = tipo === 'corazon' ? ['#FF8FB1', '#E63946', '#FFB6C1'] : tipo === 'confeti' ? ['#FF8FB1', '#A0E7E5', '#FFD9A8', '#3FAE5A', '#E63946'] : ['#FFF4F1', '#A0E7E5', '#FFD9A8', '#FFB6C1'];
    for (let i = 0; i < n; i++) {
      const a = o.cono !== undefined ? (o.ang === undefined ? -Math.PI / 2 : o.ang) + rnd(-o.cono, o.cono) : rnd(0, TAU), v = rnd(o.v0 || 12, o.v1 || 46);
      F.ps.push({ x: x + rnd(-(o.dx || 0), o.dx || 0), y: y + rnd(-(o.dy || 0), o.dy || 0), vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: o.g === undefined ? 30 : o.g, vida: 1, dv: rnd(o.dv0 || 0.45, o.dv1 || 0.9), tipo, c: cols[i % cols.length] });
    }
  }
  function dePantalla(e) {
    const r = e.getBoundingClientRect(), b = $('.mj').getBoundingClientRect();
    return { x: (r.left + r.width / 2 - b.left) / F.px, y: (r.top + r.height / 2 - b.top) / F.px };
  }
  function pintarFondo(t, dt) {
    const g = fondoG, w = F.w, h = F.h;
    g.drawImage(F.cielo, 0, 0);
    F.osc = lerp(F.osc, F.modo === 'oscuro' ? 0.62 : 0, Math.min(1, dt * 2.5));
    for (const s of F.estrellas) { g.globalAlpha = (0.35 + 0.65 * Math.abs(Math.sin(t * s.v + s.f))) * (1 - F.osc * 0.6); g.fillStyle = s.c; g.fillRect(Math.floor(s.x), Math.floor(s.y), 1, 1); }
    g.globalAlpha = 1;
    if (F.osc > 0.01) { g.fillStyle = 'rgba(4,2,14,' + F.osc.toFixed(3) + ')'; g.fillRect(0, 0, w, h); }
    for (const p of F.amb) {
      if (p.tipo === 'destello') {
        const a = Math.max(0, Math.sin(t * p.v + p.f));
        if (a < 0.2) continue;
        g.globalAlpha = a; g.fillStyle = p.c;
        const x = Math.floor(p.x), y = Math.floor(p.y);
        g.fillRect(x, y - 1, 1, 3); g.fillRect(x - 1, y, 3, 1);
        continue;
      }
      p.y += p.vy * dt; p.x += (p.vx + Math.sin(t * 1.2 + p.f) * 4) * dt;
      if (p.y > h + 3) { p.y = -3; p.x = rnd(0, w); }
      if (p.x < -3) p.x = w + 3; else if (p.x > w + 3) p.x = -3;
      g.globalAlpha = 0.9; g.fillStyle = p.c;
      if (p.tipo === 'copo') g.fillRect(Math.floor(p.x), Math.floor(p.y), p.s, p.s);
      else { g.fillRect(Math.floor(p.x), Math.floor(p.y), 2, 1); g.fillRect(Math.floor(p.x) + 1, Math.floor(p.y) + 1, 2, 1); }
    }
    g.globalAlpha = 1;
    if (F.modo === 'fiesta') pintarFiesta(g, t, dt);
    F.ps = F.ps.filter((p) => p.vida > 0);
    for (const p of F.ps) {
      p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.g * dt; p.vida -= p.dv * dt;
      g.globalAlpha = clamp(p.vida, 0, 1); g.fillStyle = p.c;
      const x = Math.floor(p.x), y = Math.floor(p.y);
      if (p.tipo === 'corazon') for (const [dx, dy, ww] of CORAZON) g.fillRect(x + dx, y + dy, ww, 1);
      else if (p.tipo === 'confeti') g.fillRect(x, y, 2, 1 + (Math.floor(p.vida * 9) & 1));
      else { g.fillRect(x, y - 1, 1, 3); g.fillRect(x - 1, y, 3, 1); }
    }
    g.globalAlpha = 1;
    g.drawImage(F.vig, 0, 0);
  }

  /* ================================ 5. COFRES: cofres animados y el candado ================================ */
  const COFRES = [
    { id: 'carta', c: ['#D0577F', '#8E2B52', '#F08BAE'] },
    { id: 'hecho', c: ['#3FAE5A', '#C93447', '#FF8A96'] },
  ];
  function dibujarCofre(g, col, t, st, des) {
    const R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); }, [a, b, c] = col, oro = '#FFD9A8';
    g.imageSmoothingEnabled = false; g.clearRect(0, 0, 40, 36);
    R(6, 33, 28, 3, 'rgba(0,0,0,.35)');
    R(4, 18, 32, 15, a); R(4, 28, 32, 5, b); R(4, 18, 32, 2, c); R(10, 18, 3, 15, oro); R(27, 18, 3, 15, oro);
    if (st === 'abierto') {
      R(6, 14, 28, 5, '#FFF1B8'); R(10, 13, 20, 2, '#FFFFFF');
      g.globalAlpha = 0.35 + 0.25 * Math.sin(t * 4); R(11, 0, 2, 14, '#FFF1B8'); R(19, 0, 2, 14, '#FFF1B8'); R(27, 0, 2, 14, '#FFF1B8'); g.globalAlpha = 1;
      R(3, 2, 34, 9, c); R(3, 9, 34, 2, a); R(10, 2, 3, 9, oro); R(27, 2, 3, 9, oro);
    } else {
      R(4, 10, 32, 9, c); R(6, 8, 28, 2, c); R(4, 17, 32, 2, b); R(10, 8, 3, 11, oro); R(27, 8, 3, 11, oro); R(17, 16, 6, 6, oro); R(19, 18, 2, 3, b);
      const s = ((t * 0.6) % 3) * 24 - 8;
      if (s < 36) { g.globalAlpha = 0.4; R(s, 8, 3, 11, '#FFFFFF'); g.globalAlpha = 1; }
    }
    if (st === 'bloqueado') {
      g.globalAlpha = 0.5; R(4, 8, 32, 25, '#1B1638'); g.globalAlpha = 1;
      R(15, 19, 10, 9, '#2B2D42'); R(16, 20, 8, 7, '#9AA4C0'); R(19, 22, 2, 3, '#4A5070'); R(17, 14, 2, 6, '#9AA4C0'); R(21, 14, 2, 6, '#9AA4C0'); R(17, 13, 6, 2, '#9AA4C0');
    } else if (des > 0 && des < 1) {
      g.globalAlpha = 1 - des;
      const dy = Math.round(des * 14);
      R(16, 20 + dy, 8, 7, '#9AA4C0'); R(17, 15 + dy, 2, 6, '#9AA4C0'); R(21, 15 + dy, 2, 6, '#9AA4C0');
      g.strokeStyle = '#FFF1B8'; g.lineWidth = 2; g.beginPath(); g.arc(20, 21, 5 + des * 22, 0, TAU); g.stroke();
      g.globalAlpha = 1;
    }
  }
  function construirCofres(host) {
    host.innerHTML = '<h2 class="mj-t"></h2><p class="mj-sub"></p><div class="mj-cofres"></div>';
    host.querySelector('.mj-t').textContent = TEXTOS.titulo;
    host.querySelector('.mj-sub').textContent = TEXTOS.pista;
    const fila = host.querySelector('.mj-cofres');
    COFRES.forEach((c) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'mj-cofre'; b.dataset.c = c.id;
      b.innerHTML = '<canvas width="40" height="36" aria-hidden="true"></canvas><b></b><small></small>';
      b.querySelector('b').textContent = TEXTOS.cofres[c.id];
      b.addEventListener('click', () => alCofre(c.id, b));
      fila.appendChild(b);
    });
  }
  function estadoCofre(id) {
    if (id === 'carta') return hechos.carta ? 'abierto' : 'cerrado';
    return tercero ? 'cerrado' : 'bloqueado';
  }
  function pintarCofres(t) {
    $$('.mj-cofre').forEach((b, i) => {
      const id = b.dataset.c, st = estadoCofre(id);
      dibujarCofre(b.querySelector('canvas').getContext('2d'), COFRES[i].c, t + i, st, id === 'hecho' ? desbloqueo : 0);
      if (b.dataset.st === st) return;
      b.dataset.st = st; b.classList.toggle('bloq', st === 'bloqueado');
      const txt = st === 'bloqueado' ? TEXTOS.estado.bloqueado : st === 'abierto' ? TEXTOS.estado.hecho : TEXTOS.estado.libre;
      b.querySelector('small').textContent = txt;
      b.setAttribute('aria-label', TEXTOS.cofres[id] + '. ' + txt);
      b.setAttribute('aria-disabled', st === 'bloqueado' ? 'true' : 'false');
    });
  }
  function alCofre(id, b) {
    if (modal) return;
    if (id === 'carta') abrirCarta();
    else if (!tercero) {
      b.classList.remove('sacude'); void b.offsetWidth; b.classList.add('sacude');
      reaccion('salto', '🔒');
      nota(170, 0, 0.18, 'square', 0.05); aviso(TEXTOS.bloqueado, 2.6);
    } else iniciarDibujos();
  }
  function comprobarDesbloqueo() {
    if (tercero || !hechos.carta) return;
    tercero = true; desbloqueo = 0.0001;
    reaccion('salto', '🎉');
    nota(660, 0.2, 0.3, 'sine', 0.08); nota(990, 0.35, 0.4, 'sine', 0.08); nota(1320, 0.5, 0.6, 'sine', 0.07);
    esperar(() => {
      const b = $('[data-c="hecho"]');
      if (!b || pantalla !== 'cofres') return;
      const c = dePantalla(b);
      emitir(c.x, c.y, 'destello', 36, { v0: 20, v1: 70, g: 10 }); emitir(c.x, c.y, 'corazon', 8, { cono: 1.3, g: 18 });
    }, 400);
    lanzar('march_victory', { texto: TEXTOS.victoria, dur: DURACIONES.march_victory, cola: true });
  }

  /* ================================ 6. CARTA y ventanas modales ================================ */
  function abrirModal(nodo, alCerrar) {
    $('.mj').appendChild(nodo);
    modal = { nodo, alCerrar, previo: document.activeElement };
    const f = nodo.querySelector('button');
    if (f) f.focus(); else { nodo.tabIndex = -1; nodo.focus(); }
  }
  function cerrarModal() {
    if (!modal) return;
    const m = modal;
    modal = null;
    m.nodo.remove();
    if (m.previo && m.previo.focus && document.contains(m.previo)) m.previo.focus();
    if (m.alCerrar) m.alCerrar();
  }
  function abrirCarta() {
    const C = TEXTOS.carta, m = document.createElement('div');
    m.className = 'mj-modal';
    m.innerHTML = '<div class="mj-papel" role="dialog" aria-modal="true" aria-labelledby="mj-ct"><span class="mj-sello" aria-hidden="true">♥</span><h3 id="mj-ct"></h3><div class="mj-ctx"></div><p class="mj-firma"></p><button type="button" class="btn"></button></div>';
    m.querySelector('h3').textContent = C.titulo;
    const cuerpo = m.querySelector('.mj-ctx');
    C.texto.forEach((t, i) => { const p = document.createElement('p'); p.textContent = t; p.style.animationDelay = 0.5 + i * 0.9 + 's'; cuerpo.appendChild(p); });
    m.querySelector('.mj-firma').textContent = C.firma;
    const b = m.querySelector('button');
    b.textContent = C.cerrar;
    b.addEventListener('click', cerrarModal);
    m.addEventListener('click', (e) => { if (e.target === m) cerrarModal(); });
    abrirModal(m, () => { hechos.carta = true; comprobarDesbloqueo(); });
  }

  /* ================================ 7. PRESENTACIÓN «HECHO POR MÍ, PARA TI» ================================ */
  const CSS2 = `
.mj-tiempo{display:none;gap:6px;justify-items:center;text-align:center}
.mj-tiempo.vis{display:grid}
.mj-tiempo>*{margin:0;opacity:0;transform:translateY(8px);transition:opacity .9s ease,transform .9s ease}
.mj-tiempo>.on{opacity:1;transform:none}
.mj-t1{font:italic 600 clamp(1.4rem,5vw,2rem) var(--fuente-titulo);color:var(--rosa-pastel)}
.mj-num{font:700 clamp(4rem,18vw,8rem)/1 var(--fuente-numeros);color:var(--crema);text-shadow:0 0 30px rgba(255,182,193,.7),0 0 60px rgba(160,231,229,.4);font-variant-numeric:lining-nums tabular-nums}
.mj-num.pop{animation:mjPop .5s ease}
@keyframes mjPop{30%{transform:scale(1.25);text-shadow:0 0 40px #FFF1B8,0 0 80px #FFB6C1}}
.mj-t3{font:italic 600 clamp(1.1rem,4vw,1.6rem) var(--fuente-titulo);color:var(--hielo)}
.mj-t4{font:italic 500 clamp(.95rem,3.2vw,1.2rem)/1.4 var(--fuente-titulo);color:var(--texto-suave);max-width:520px}
.mj-museo{display:none;width:min(100%,560px);justify-items:center}
.mj-museo.on{display:grid}
.mj-marco{display:none;margin:0;width:100%;justify-items:center;gap:8px;animation:mjCuadro 1.1s ease both}
.mj-marco.on{display:grid}
@keyframes mjCuadro{from{opacity:0;transform:scale(.94);filter:brightness(2)}}
.mj-cuadro{position:relative;padding:12px;border:0;background:linear-gradient(135deg,#FFD9A8,#B98A52 50%,#FFD9A8);border-radius:6px;box-shadow:0 0 0 3px #6B4A2B,0 14px 40px rgba(0,0,0,.6),0 0 40px rgba(255,214,168,.25);cursor:zoom-in;max-width:100%}
.mj-cuadro .mat{display:block;background:#FFF8F5;padding:8px;border-radius:2px}
.mj-cuadro img{display:block;max-width:100%;max-height:clamp(140px,34vh,310px);margin:auto}
.mj-cuadro::after{content:"";position:absolute;inset:0;border-radius:6px;background:linear-gradient(115deg,transparent 40%,rgba(255,255,255,.55) 50%,transparent 60%);background-size:250% 100%;animation:mjBrillo 4.5s ease-in-out infinite;pointer-events:none}
@keyframes mjBrillo{0%{background-position:150% 0}60%,100%{background-position:-50% 0}}
.mj-placa{padding:5px 16px;background:linear-gradient(#EBD9B4,#CDB27A);color:#3A2A14;border-radius:3px;box-shadow:0 3px 10px rgba(0,0,0,.45);font:600 .78rem/1.3 var(--fuente-texto);display:grid;gap:1px;text-align:center}
.mj-placa b{font:italic 700 .95rem var(--fuente-titulo)}
.mj-placa i{opacity:.85}
.mj-falta{padding:26px 18px;background:#FFF8F5;color:#8E2B52;font:italic 600 1rem var(--fuente-titulo);text-align:center}
.mj-sig{position:absolute;right:10px;bottom:10px;z-index:6}
.mj-fundido{position:absolute;inset:0;z-index:10;background:#05030F;opacity:0;pointer-events:none;transition:opacity 2s ease}
.mj-fundido.on{opacity:1}
.mj-zoomimg{max-width:min(96%,900px);max-height:92%;display:block;border-radius:6px;box-shadow:0 0 50px rgba(255,214,168,.3);cursor:zoom-out}`;

  let dib = 0, tiempoVal = -1;
  function construirDibujos(host) {
    const D = TEXTOS.dibujos;
    host.innerHTML = '<div class="mj-tiempo"><p class="mj-t1"></p><p class="mj-num">0</p><p class="mj-t3"></p><p class="mj-t4"></p></div><div class="mj-museo"></div>';
    const T = host.querySelector('.mj-tiempo');
    T.children[0].textContent = D.tiempo; T.children[2].textContent = TIEMPO_DIBUJO.etiqueta; T.children[3].textContent = TIEMPO_DIBUJO.frase;
    const museo = host.querySelector('.mj-museo');
    IMG_DIBUJOS.forEach((src, i) => {
      const pl = D.placas[i] || {}, fig = document.createElement('figure');
      fig.className = 'mj-marco'; fig.dataset.d = String(i + 1);
      fig.innerHTML = '<button type="button" class="mj-cuadro"><span class="mat"></span></button><figcaption class="mj-placa"><b></b><span></span><i></i></figcaption>';
      const mat = fig.querySelector('.mat'), im = document.createElement('img');
      im.alt = pl.titulo || 'Dibujo'; im.src = src;
      im.addEventListener('error', () => { mat.textContent = ''; const f = document.createElement('div'); f.className = 'mj-falta'; f.textContent = '🖼️ ' + D.falta; mat.appendChild(f); });
      mat.appendChild(im);
      fig.querySelector('.mj-cuadro').setAttribute('aria-label', D.ampliar + ': ' + (pl.titulo || ''));
      fig.querySelector('.mj-cuadro').addEventListener('click', () => zoom(i + 1));
      fig.querySelector('b').textContent = pl.titulo || ''; fig.querySelector('figcaption span').textContent = pl.fecha || ''; fig.querySelector('i').textContent = pl.firma || '';
      museo.appendChild(fig);
    });
  }
  function zoom(n) {
    if (modal) return;
    const m = document.createElement('div');
    m.className = 'mj-modal'; m.innerHTML = '<img class="mj-zoomimg" alt="">';
    m.firstChild.src = IMG_DIBUJOS[n - 1]; m.firstChild.alt = (TEXTOS.dibujos.placas[n - 1] || {}).titulo || 'Dibujo';
    m.addEventListener('click', cerrarModal);
    abrirModal(m);
  }
  function mostrarTiempo(on) {
    const T = $('.mj-tiempo');
    T.classList.toggle('vis', on);
    if (!on) Array.from(T.children).forEach((c) => c.classList.remove('on'));
  }
  function mostrarDibujo(n) {
    if (dib === n) return;
    dib = n;
    $('.mj-museo').classList.toggle('on', n > 0);
    $$('.mj-marco').forEach((f) => f.classList.toggle('on', Number(f.dataset.d) === n));
    if (n > 0) { const c = dePantalla($('.mj-museo')); emitir(c.x, c.y, 'destello', 22, { v0: 10, v1: 44, g: 0, dx: 40, dy: 20 }); nota(880, 0, 0.3, 'sine', 0.05); }
  }
  function actualizarTiempo(f) {
    const T = $('.mj-tiempo');
    if (!T) return;
    const [t1, num, t3, t4] = Array.from(T.children);
    t1.classList.add('on');
    num.classList.toggle('on', f >= 0.14);
    const val = Math.round(clamp((f - 0.16) / 0.48, 0, 1) * TIEMPO_DIBUJO.meses);
    if (val !== tiempoVal) {
      const sube = tiempoVal >= 0 && val > tiempoVal;
      tiempoVal = val; num.textContent = String(val);
      if (sube) { num.classList.remove('pop'); void num.offsetWidth; num.classList.add('pop'); const c = dePantalla(num); emitir(c.x, c.y, 'destello', 12, { v0: 14, v1: 52, g: 0 }); nota(520 + val * 70, 0, 0.3, 'sine', 0.06); }
    }
    t3.classList.toggle('on', f >= 0.68); t4.classList.toggle('on', f >= 0.84);
  }
  function bloqueDibujos(k) {
    if (k === 'intro') { F.modo = 'oscuro'; mostrarTiempo(false); mostrarDibujo(0); reaccion('salto', '✨'); }
    else if (k === 'tiempo') { F.modo = 'oscuro'; tiempoVal = -1; mostrarDibujo(0); mostrarTiempo(true); mostrarEmote('⏳'); }
    else if (k === 'dibujo1') { F.modo = 'normal'; mostrarTiempo(false); mostrarDibujo(1); mostrarEmote('🍉'); }
    else if (k === 'dibujo2') { F.modo = 'normal'; mostrarTiempo(false); mostrarDibujo(2); reaccion('salto', '💖'); }
    else if (k === 'despedida') { mostrarDibujo(2); reaccion('reverencia', '👋'); }
  }
  function pistaDibujos(n) {
    const D = TEXTOS.dibujos;
    if (n === 1) lanzar('march_dibujos_1', { tiempos: TIEMPOS_1, dur: DURACIONES.march_dibujos_1, lineas: { intro: D.intro, dibujo1: D.d1 }, silencios: ['tiempo'], alBloque: bloqueDibujos, progreso: (k, f) => { if (k === 'tiempo') actualizarTiempo(f); }, alFin: () => pistaDibujos(2) });
    else lanzar('march_dibujos_2', { tiempos: TIEMPOS_2, dur: DURACIONES.march_dibujos_2, lineas: { dibujo2: D.d2, despedida: D.despedida }, alBloque: bloqueDibujos, alFin: () => fundidoOscuro(2000, iniciarFiesta) });
  }
  function iniciarDibujos() {
    detener(true);
    dib = 0; tiempoVal = -1; mostrarTiempo(false);
    $$('.mj-marco').forEach((f) => f.classList.remove('on')); $('.mj-museo').classList.remove('on');
    mostrar('dibujos'); F.modo = 'oscuro'; mar.celebra = false;
    pistaDibujos(1);
  }
  function fundidoOscuro(ms, fn) {
    const f = $('.mj-fundido');
    f.style.transitionDuration = ms + 'ms'; f.classList.add('on');
    esperar(() => { fn(); esperar(() => { f.style.transitionDuration = '1200ms'; f.classList.remove('on'); }, 200); }, ms + 150);
  }

  /* ================================ 8. FIESTA FINAL: confeti, luces, tarta de sandía y March en el centro ================================ */
  const CSS3 = `
.mj-pantalla[data-p=fiesta]{padding-top:56px}
.mj-pantalla[data-p=fiesta]::before{flex:0}
.mj-final{max-width:520px;padding:14px 18px;border-radius:18px;background:rgba(20,18,42,.82);border:1px solid var(--glass-borde);box-shadow:var(--brillo-rosa);display:grid;gap:10px;justify-items:center;animation:mjEntra .9s ease both}
.mj-final[hidden]{display:none}
.mj-final p{margin:0;font:italic 500 clamp(1.05rem,3.6vw,1.35rem)/1.5 var(--fuente-titulo);color:var(--rosa-pastel)}`;

  let confT = 0, corT = 0;
  function construirFiesta(host) {
    host.innerHTML = '<div class="mj-final" hidden><p></p><button type="button" class="btn"></button></div>';
    host.querySelector('p').textContent = TEXTOS.fiesta.final;
    const b = host.querySelector('button');
    b.textContent = TEXTOS.fiesta.volver;
    b.addEventListener('click', () => api.ir('MENU'));
  }
  function lluviaMarch(n) {
    const c = dePantalla($('.mj-march'));
    emitir(c.x, c.y - F.h * 0.06, 'corazon', n, { cono: 1.4, g: 16, v0: 16, v1: 52, dx: 6 });
    emitir(c.x, c.y, 'destello', n * 2, { v0: 16, v1: 64, g: 4, dx: 8, dy: 12 });
  }
  function pintarFiesta(g, t, dt) {
    const w = F.w, h = F.h, R = (x, y, ww, hh, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), ww, hh); };
    confT -= dt;
    if (confT <= 0) { confT = 0.07; emitir(w / 2, -2, 'confeti', 2, { ang: Math.PI / 2, cono: 0.5, v0: 8, v1: 26, g: 6, dx: w / 2, dv0: 0.1, dv1: 0.2 }); }
    const k = pista && !pista.fin && pista.idx >= 0 ? pista.ks[pista.idx] : '', feliz = k === 'feliz' || k === 'amor';
    corT -= dt;
    if (corT <= 0) { corT = feliz ? 0.25 : 0.9; lluviaMarch(feliz ? 2 : 1); }
    const n = Math.max(6, Math.floor(w / 14)), cols = ['#FF8FB1', '#A0E7E5', '#FFD9A8', '#3FAE5A'];
    for (let i = 0; i <= n; i++) {
      const x = (i / n) * w, y = 4 + Math.sin((i / n) * Math.PI) * h * 0.07;
      g.globalAlpha = 0.25 + 0.2 * Math.sin(t * 3 + i); R(x - 2, y - 2, 5, 5, cols[i % 4]);
      g.globalAlpha = 1; R(x - 1, y - 1, 3, 3, cols[i % 4]);
      if (i < n) R(((i + 0.5) / n) * w, 4 + Math.sin(((i + 0.5) / n) * Math.PI) * h * 0.07, 1, 1, '#6B5A8A');
    }
    const cx = Math.round(w / 2), b = Math.round(h * 0.94);
    R(cx - 36, b - 5, 72, 5, '#7A4B3A'); R(cx - 36, b - 5, 72, 1, '#A8714F'); R(cx - 26, b - 9, 52, 4, '#EAF6FF');
    R(cx - 22, b - 24, 44, 15, '#E63946'); R(cx - 22, b - 12, 44, 3, '#3FAE5A'); R(cx - 22, b - 15, 44, 1, '#FFF4F1');
    for (const [dx, dy] of [[-14, -20], [-6, -17], [4, -21], [13, -18], [-1, -22]]) R(cx + dx, b + dy, 2, 3, '#2B2D42');
    R(cx - 23, b - 28, 46, 5, '#FFF4F1');
    for (let i = -20; i <= 20; i += 8) R(cx + i, b - 24, 4, 2, '#FFF4F1');
    for (const dx of [-10, 0, 10]) { R(cx + dx, b - 36, 2, 8, '#A0E7E5'); R(cx + dx, b - 40 + (Math.sin(t * 9 + dx) > 0 ? 0 : 1), 2, 3, '#FFD9A8'); R(cx + dx, b - 39, 2, 1, '#FFF4F1'); }
  }
  function bloqueFiesta(k) {
    if (k === 'feliz') { reaccion('salto', '🎉'); lluviaMarch(24); nota(784, 0, 0.3, 'triangle', 0.1); nota(1047, 0.15, 0.5, 'triangle', 0.1); }
    else if (k === 'amor') { reaccion('salto', '💗'); lluviaMarch(18); }
  }
  function finFiesta() {
    $('.mj-final').hidden = false;
    reaccion('salto', '💖'); lluviaMarch(20);
  }
  function iniciarFiesta() {
    detener(true);
    mostrar('fiesta'); F.modo = 'fiesta'; mar.celebra = true; $('.mj-final').hidden = true;
    const L = TEXTOS.fiesta;
    lanzar('march_dibujos_3', {
      tiempos: TIEMPOS_3,
      dur: DURACIONES.march_dibujos_3,
      lineas: { feliz: L.feliz, deseo: L.deseo, regalo: L.regalo, amor: L.amor },
      alBloque: bloqueFiesta,
      alFin: finFiesta,
    });
  }

  /* ================================ 9. TECLADO, BUCLE, INIT Y DESTROY ================================ */
  function alTecla(e) {
    if (e.code === 'Escape') { if (modal) { e.preventDefault(); e.stopPropagation(); cerrarModal(); } return; }
    if (e.key === 'Tab' && modal) {
      const bs = Array.from(modal.nodo.querySelectorAll('button:not([disabled])')), i = bs.indexOf(document.activeElement);
      if (!bs.length) e.preventDefault();
      else if (e.shiftKey && i <= 0) { e.preventDefault(); bs[bs.length - 1].focus(); }
      else if (!e.shiftKey && (i === bs.length - 1 || i < 0)) { e.preventDefault(); bs[0].focus(); }
      return;
    }
    if (modal) return;
    if (pantalla === 'dibujos' && (e.code === 'ArrowRight' || e.code === 'KeyN')) { saltarBloque(); return; }
    if (DEV && e.code.indexOf('Digit') === 0) atajo(Number(e.code.slice(5)));
  }
  function atajo(n) {
    if (n === 1) { hechos.carta = true; mostrar('cofres'); comprobarDesbloqueo(); }
    else if (n === 2) { hechos.carta = true; tercero = true; iniciarDibujos(); }
    else if (n === 3) iniciarFiesta();
  }
  function alRedimensionar() { clearTimeout(resizeTm); resizeTm = esperar(() => { if (el) medirFondo(); }, 150); }
  function bucle(ms) {
    if (!el) return;
    raf = requestAnimationFrame(bucle);
    const dt = Math.min((ms - previo) / 1000, 0.05);
    previo = ms; reloj += dt;
    actualizarPista();
    animarMarch(dt, reloj);
    if (desbloqueo > 0) { desbloqueo += dt / 1.3; if (desbloqueo >= 1) desbloqueo = 0; }
    pintarFondo(reloj, dt);
    if (pantalla === 'cofres') pintarCofres(reloj);
  }

  function init(contenedor, apiApp) {
    el = contenedor; api = apiApp;
    estilo = document.createElement('style'); estilo.textContent = CSS1 + CSS2 + CSS3; document.head.appendChild(estilo);
    el.innerHTML = '<div class="mj">'
      + '<canvas class="mj-fondo" aria-hidden="true"></canvas>'
      + '<section class="mj-pantalla on" data-p="cofres"></section><section class="mj-pantalla" data-p="dibujos"></section><section class="mj-pantalla" data-p="fiesta"></section>'
      + '<div class="mj-march" aria-hidden="true"><span class="mj-emote"></span><img class="mj-sprite" alt=""></div>'
      + '<div class="mj-burbuja" role="status" aria-live="polite" hidden><span></span></div>'
      + '<div class="mj-aviso" role="status"></div>'
      + '<button type="button" class="mj-salir"><span aria-hidden="true">🏠</span> <span class="mj-salir-t"></span></button>'
      + '<button type="button" class="btn mj-sig" hidden></button>'
      + '<div class="mj-fundido" aria-hidden="true"></div></div>';
    fondoCv = $('.mj-fondo'); fondoG = fondoCv.getContext('2d'); marchImg = $('.mj-sprite'); emoteEl = $('.mj-emote'); burbuja = $('.mj-burbuja');
    pantalla = 'cofres'; hechos = { carta: false }; tercero = false; desbloqueo = 0;
    pista = null; cola = []; timers = []; modal = null; lineaTxt = ''; reloj = 0;
    dib = 0; tiempoVal = -1; confT = 0; corT = 0;
    mar.v = 0; mar.ph = 0; mar.salto = 0; mar.rev = 0; mar.celebra = false; mar.emoteT = 0;
    F.ps = []; F.modo = 'normal'; F.osc = 0;
    $('.mj-salir-t').textContent = TEXTOS.menu; $('.mj-salir').setAttribute('aria-label', 'Volver al menú'); $('.mj-sig').textContent = TEXTOS.siguiente;
    construirCofres($('[data-p="cofres"]'));
    construirDibujos($('[data-p="dibujos"]')); construirFiesta($('[data-p="fiesta"]'));
    $('.mj-salir').addEventListener('click', () => api.ir('MENU'));
    $('.mj-sig').addEventListener('click', saltarBloque);
    mostrar('cofres'); medirFondo(); cargarMarch();
    window.addEventListener('resize', alRedimensionar);
    document.addEventListener('keydown', alTecla, true);
    previo = performance.now();
    raf = requestAnimationFrame(bucle);
  }

  function destroy() {
    cancelAnimationFrame(raf); raf = 0;
    timers.forEach(clearTimeout); timers = [];
    if (pista) { pista.fin = true; detenerAudio(pista); pista = null; }
    cola = []; modal = null;
    window.removeEventListener('resize', alRedimensionar);
    document.removeEventListener('keydown', alTecla, true);
    if (ac) { try { ac.close(); } catch (_) { /* nada */ } ac = null; }
    if (estilo) estilo.remove();
    if (el) el.innerHTML = '';
    el = api = estilo = fondoCv = fondoG = marchImg = emoteEl = burbuja = null;
  }

  Modulos.juego = { init, destroy };
})();