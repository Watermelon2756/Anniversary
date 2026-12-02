/* texto.js — Módulo 7: Un texto hecho para ti.
   Una carta para leer con calma y, debajo, un reproductor de audio: el audio SOLO suena cuando ella pulsa play
   (así lo escucha después de leer). Pon tu grabación en la carpeta audio/ con el nombre de AUDIO. */
(() => {
  // [EDITAR] Título, texto y firma que ella leerá
  const TITULO = 'Un texto hecho para ti';
  const PARRAFOS = [
    'Mi vida, hoy se cumplen tres años desde que empezaste a formar parte de mi vida de una forma tan bonita. A veces pienso en todo lo que hemos vivido, en las noches hablando, las risas, los momentos difíciles y en cómo, a pesar de la distancia, hemos conseguido que nuestro amor siga creciendo.',
    'No quiero que este día pase sin decirte lo afortunado que me siento de tenerte. Eres una persona maravillosa, con una forma de querer y de cuidar que me llega muchísimo. Gracias por aguantarme, por confiar en mí, por hacerme sentir especial y por ser mi lugar favorito incluso cuando estamos lejos.',
    'Tres años pueden parecer mucho tiempo, pero para mí han pasado rápido porque contigo cada día tiene algo bonito. Y aunque todavía nos falta ese abrazo tan esperado, sigo soñando con el día en que por fin pueda verte, tomarte de la mano y decirte frente a frente todo lo que siento.',
    'Feliz aniversario, mi amor. Te quiero con todo mi corazón, hoy, mañana y siempre. ❤️',
  ];
  const FIRMA = 'Con todo mi cariño ❤️';
  // [EDITAR] Ruta del audio (relativa a index.html). Solo tienes que dejar tu archivo en la carpeta audio/ con este nombre
  const AUDIO = 'audio/texto_para_ti.mp3.m4a';
  // [EDITAR] Textos del reproductor
  const T = {
    ayuda: 'Cuando termines de leer, pulsa play y escúchame 🎧',
    reproducir: 'Reproducir audio',
    pausar: 'Pausar audio',
    posicion: 'Posición del audio',
    velocidad: 'Cambiar velocidad de reproducción',
    falta: 'Mi audio todavía no está aquí… vuelve pronto 💭',
  };

  const fmt = (s) => {
    s = isFinite(s) ? Math.max(0, Math.floor(s)) : 0;
    return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  };

  let el, audio, btn, icono, rango, tiempo, ayuda, vel;

  function init(contenedor) {
    el = contenedor;
    el.innerHTML = `<article class="texto-tarjeta glass">
      <p class="corazon latir" aria-hidden="true">♥</p>
      <h3 class="mensaje" id="tx-titulo"></h3>
      <div class="texto-cuerpo" id="tx-cuerpo"></div>
      <p class="firma" id="tx-firma"></p>
      <div class="texto-audio">
        <p class="muted pequeno" id="tx-ayuda" aria-live="polite"></p>
        <div class="audio-fila">
          <button type="button" class="audio-play" id="tx-play"><span id="tx-icono" aria-hidden="true">▶</span></button>
          <input type="range" class="audio-rango" id="tx-rango" min="0" max="1000" step="1" value="0" disabled>
          <span class="audio-tiempo" id="tx-tiempo">0:00</span>
          <button type="button" class="audio-vel" id="tx-vel">1x</button>
        </div>
      </div>
    </article>`;
    const q = (s) => el.querySelector(s);
    q('#tx-titulo').textContent = TITULO;
    q('#tx-firma').textContent = FIRMA;
    const cuerpo = q('#tx-cuerpo');
    PARRAFOS.forEach((t) => { const p = document.createElement('p'); p.textContent = t; cuerpo.appendChild(p); });
    btn = q('#tx-play'); icono = q('#tx-icono'); rango = q('#tx-rango'); tiempo = q('#tx-tiempo'); ayuda = q('#tx-ayuda'); vel = q('#tx-vel');
    ayuda.textContent = T.ayuda;
    btn.setAttribute('aria-label', T.reproducir);
    rango.setAttribute('aria-label', T.posicion);
    vel.setAttribute('aria-label', T.velocidad);

    // El audio NO se reproduce solo: solo carga los datos básicos y espera a que ella pulse play
    audio = new Audio();
    audio.preload = 'metadata';
    audio.addEventListener('loadedmetadata', alMetadatos);
    audio.addEventListener('timeupdate', alAvance);
    audio.addEventListener('play', alEstado);
    audio.addEventListener('pause', alEstado);
    audio.addEventListener('ended', alFinal);
    audio.addEventListener('error', alError);
    audio.src = AUDIO;

    btn.addEventListener('click', alPlay);
    rango.addEventListener('input', alMover);
    vel.addEventListener('click', alVelocidad);
  }

  function alPlay() { // play / pausa
    if (!audio) return;
    if (audio.paused) {
      const p = audio.play();
      if (p && p.catch) p.catch(alError); // sin archivo o bloqueado por el navegador
    } else audio.pause();
  }
  function alVelocidad() { // 1x / 1.25x
    if (!audio || !vel) return;
    const rapida = audio.playbackRate !== 1.25;
    audio.playbackRate = rapida ? 1.25 : 1;
    vel.textContent = rapida ? '1.25x' : '1x';
    vel.classList.toggle('activa', rapida);
  }
  function alMetadatos() {
    rango.disabled = false;
    pintar();
  }
  function alAvance() { pintar(); }
  function pintar() {
    if (!audio || !el) return;
    const dur = isFinite(audio.duration) && audio.duration > 0 ? audio.duration : 0;
    const f = dur ? audio.currentTime / dur : 0;
    rango.value = String(Math.round(f * 1000));
    rango.style.setProperty('--p', (f * 100).toFixed(2) + '%');
    tiempo.textContent = fmt(audio.currentTime) + (dur ? ' / ' + fmt(dur) : '');
  }
  function alMover() { // buscar a otro punto del audio
    if (!audio || !isFinite(audio.duration) || audio.duration <= 0) return;
    audio.currentTime = (Number(rango.value) / 1000) * audio.duration;
    pintar();
  }
  function alEstado() {
    if (!audio || !btn) return;
    const suena = !audio.paused;
    icono.textContent = suena ? '❚❚' : '▶';
    btn.setAttribute('aria-label', suena ? T.pausar : T.reproducir);
    btn.classList.toggle('suena', suena);
  }
  function alFinal() { // al terminar vuelve al principio, lista para escucharlo otra vez
    audio.currentTime = 0;
    alEstado();
    pintar();
  }
  function alError() { // si falta el archivo, se avisa con cariño y el botón queda inactivo
    if (!el) return;
    ayuda.textContent = T.falta;
    btn.disabled = true; rango.disabled = true;
    btn.classList.remove('suena');
    icono.textContent = '▶';
  }

  function destroy() {
    if (audio) {
      audio.pause();
      audio.removeAttribute('src'); // libera el archivo
      audio.load();
    }
    if (el) el.innerHTML = '';
    el = audio = btn = icono = rango = tiempo = ayuda = vel = null;
  }

  Modulos.texto = { init, destroy };
})();