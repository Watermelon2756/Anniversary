/* ===========================================================================================================
   promesas.js — Fase 7: Tres cartas de promesas ("Nuestro Pasado", "Nuestro Presente", "Nuestro Futuro")
   Efecto 3D tilt (cursor) + flip 3D al tocar con flores y destellos.
=========================================================================================================== */
(() => {
  /* ================================ 0. TEXTOS Y PROMESAS [EDITAR] ================================ */
  const PROMESAS_CFG = { // [EDITAR] Personaliza títulos, subtítulos, flores y promesas aquí
    subtitulo: 'Inclínalas para ver el brillo y tócalas para girar cada promesa',
    hintFrente: 'Toca para girar ↻',
    hintDorso: 'Toca para volver ↺',
    cartas: [
      {
        id: 'pasado',
        badge: '01 · Origen',
        titulo: 'Nuestro Pasado', // [EDITAR]
        subtitulo: 'Desde el 1 de febrero de 2024', // [EDITAR]
        floresFrente: ['🌸', '✨', '🌷'], // [EDITAR]
        floresDorso: ['🌸', '💗', '✨', '🌿'], // [EDITAR]
        promesa: [ // [EDITAR] Promesa íntima sobre vuestro pasado
          'Te prometo no olvidar nunca cómo empezamos ni lo que significaste para mí desde el primer día, cuando me aceptaste tal como soy y empezaste a iluminar hasta mis días más grises.',
          'Guardo cada charla, cada llamada y cada momento en el que fuimos refugio el uno del otro como la base más sincera de todo lo que somos hoy.',
        ],
        firma: 'Promesa de nuestro pasado ♥', // [EDITAR]
      },
      {
        id: 'presente',
        badge: '02 · Hoy',
        titulo: 'Nuestro Presente', // [EDITAR]
        subtitulo: 'A pesar de los kilómetros', // [EDITAR]
        floresFrente: ['🌺', '✨', '🍓'], // [EDITAR]
        floresDorso: ['🌺', '💖', '✨', '🌙'], // [EDITAR]
        promesa: [ // [EDITAR] Promesa íntima sobre vuestro presente
          'Te prometo seguir cuidándote cada día aunque haya distancia, escucharte siempre, apoyarte en tus días buenos y malos y recordarte lo mucho que te amo y lo importante que eres para mí.',
          'Aunque nos separen pantallas y kilómetros, te prometo seguir eligiéndote en cada tarde, en cada partida y en cada detalle cotidiano.',
        ],
        firma: 'Promesa de nuestro presente ♥', // [EDITAR]
      },
      {
        id: 'futuro',
        badge: '03 · Siempre',
        titulo: 'Nuestro Futuro', // [EDITAR]
        subtitulo: 'Cuando por fin nos abracemos', // [EDITAR]
        floresFrente: ['🌹', '✨', '🌊'], // [EDITAR]
        floresDorso: ['🌹', '💞', '✨', '🌸'], // [EDITAR]
        promesa: [ // [EDITAR] Promesa íntima sobre vuestro futuro
          'Te prometo que cuando por fin nos veamos en persona te daré ese abrazo largo que llevamos tanto esperando, te miraré a los ojos y te dare los besos que tanto habiamos esperado y (depende de si ya tengo trabajo y tal pero igual quiero conseguir trabajo para ello asi que seguramente si) viviremos juntos todo lo que hoy soñamos .',
          'Te prometo construir contigo un futuro real, tranquilo y lleno de amor, donde lo nuestro siga creciendo paso a paso para siempre y te sientas tranquila y libre.',
        ],
        firma: 'Promesa de nuestro futuro ♥', // [EDITAR]
      },
    ],
  };

  /* ================================ 1. ESTILOS 3D TILT + FLIP + FLORES Y DESTELLOS ================================ */
  const ESTILOS_PROMESAS = `
.pr-escena-panel{
  width:min(96vw,1040px);
  margin:0 auto;
  padding:6px 0 calc(var(--espacio,20px) * 1.5);
  display:grid;
  gap:var(--espacio,20px);
  color:var(--texto,#FFF4F1);
  font-family:var(--fuente-texto,system-ui,sans-serif);
}
.pr-escena-panel *{box-sizing:border-box}
.pr-intro{
  text-align:center;
  font-size:.95rem;
  color:var(--texto-suave,#D9C2D6);
  animation:aparece .8s ease both;
}
.pr-grid{
  display:grid;
  grid-template-columns:repeat(auto-fit,minmax(260px,1fr));
  gap:22px;
  align-items:stretch;
  width:100%;
}

/* Perspectiva 3D real para tilt + flip */
.pr-escena{
  perspective:1200px;
  min-height:370px;
  display:flex;
  animation:aparece .9s ease both;
}
.pr-carta{
  position:relative;
  width:100%;
  min-height:370px;
  border:0;
  padding:0;
  background:transparent;
  color:inherit;
  font:inherit;
  text-align:left;
  cursor:pointer;
  transform-style:preserve-3d;
  --rx:0deg;
  --ry:0deg;
  --flip:0deg;
  --gx:50%;
  --gy:50%;
  transform:rotateX(var(--rx)) rotateY(calc(var(--ry) + var(--flip)));
  transition:transform .45s cubic-bezier(.2,.85,.25,1);
  border-radius:var(--radio,28px);
  -webkit-tap-highlight-color:transparent;
}
.pr-carta.tilting{transition:transform .08s ease-out}
.pr-carta.volteada{--flip:180deg}

.pr-cara{
  position:absolute;
  inset:0;
  backface-visibility:hidden;
  -webkit-backface-visibility:hidden;
  border-radius:var(--radio,28px);
  padding:22px 20px 18px;
  display:flex;
  flex-direction:column;
  justify-content:space-between;
  gap:12px;
  overflow:hidden;
  border:1px solid var(--glass-borde,rgba(255,182,193,.35));
  box-shadow:var(--brillo-rosa,0 0 28px rgba(255,182,193,.3),0 10px 40px rgba(230,57,70,.15));
}
.pr-frente{
  background:linear-gradient(155deg,rgba(42,27,74,.88) 0%,rgba(24,20,48,.92) 55%,rgba(64,29,68,.88) 100%);
  -webkit-backdrop-filter:blur(var(--glass-blur,16px));
  backdrop-filter:blur(var(--glass-blur,16px));
}
.pr-dorso{
  transform:rotateY(180deg);
  background:linear-gradient(160deg,#FFF8F5 0%,#FFE6EC 60%,#FFD6E2 100%);
  color:#43233C;
  border-color:rgba(217,139,166,.65);
}

/* Reflejo luminoso que sigue la inclinación 3D */
.pr-brillo{
  position:absolute;
  inset:0;
  pointer-events:none;
  background:radial-gradient(circle at var(--gx) var(--gy),rgba(255,255,255,.26),rgba(255,182,193,.08) 35%,transparent 68%);
  mix-blend-mode:screen;
  opacity:.85;
}
.pr-dorso .pr-brillo{
  background:radial-gradient(circle at var(--gx) var(--gy),rgba(255,255,255,.65),rgba(255,182,193,.2) 40%,transparent 72%);
  mix-blend-mode:soft-light;
}

/* Destellos animados en las cartas */
.pr-destellos{position:absolute;inset:0;pointer-events:none;overflow:hidden}
.pr-chispa{
  position:absolute;
  color:var(--luz-calida,#FFD9A8);
  font-size:var(--sz,.85rem);
  opacity:0;
  animation:prChispa var(--dur,3.2s) ease-in-out var(--ret,0s) infinite;
  text-shadow:0 0 10px rgba(255,217,168,.85);
}
.pr-dorso .pr-chispa{color:#E66A95;text-shadow:0 0 8px rgba(255,143,177,.5)}
@keyframes prChispa{
  0%,100%{opacity:0;transform:scale(.5) rotate(0deg)}
  50%{opacity:.95;transform:scale(1.15) rotate(25deg)}
}

/* Decoración floral en esquinas */
.pr-flores-top,.pr-flores-bot{
  position:relative;
  z-index:2;
  display:flex;
  justify-content:space-between;
  align-items:center;
  font-size:1.15rem;
  letter-spacing:4px;
  user-select:none;
}
.pr-flores-top span,.pr-flores-bot span{
  display:inline-block;
  animation:prFlorMecida 3.6s ease-in-out infinite;
}
.pr-flores-top span:nth-child(2){animation-delay:-1.2s}
.pr-flores-bot span:nth-child(2){animation-delay:-2.4s}
@keyframes prFlorMecida{
  0%,100%{transform:rotate(-5deg) translateY(0)}
  50%{transform:rotate(6deg) translateY(-2px)}
}

.pr-cuerpo{
  position:relative;
  z-index:2;
  display:grid;
  gap:8px;
  text-align:center;
  margin:auto 0;
}
.pr-badge{
  justify-self:center;
  padding:3px 10px;
  border-radius:999px;
  font-size:.72rem;
  letter-spacing:.08em;
  text-transform:uppercase;
  background:rgba(255,182,193,.16);
  border:1px solid rgba(255,182,193,.35);
  color:var(--rosa-pastel,#FFB6C1);
}
.pr-dorso .pr-badge{
  background:rgba(142,43,82,.1);
  border-color:rgba(142,43,82,.25);
  color:#8E2B52;
}
.pr-frente h3{
  margin:0;
  font:italic 700 clamp(1.35rem,3.2vw,1.75rem)/1.2 var(--fuente-titulo,Georgia,serif);
  color:var(--crema,#FFF4F1);
  text-shadow:0 2px 14px rgba(255,143,177,.45);
}
.pr-frente-sub{
  margin:0;
  font:italic 500 .98rem/1.4 var(--fuente-titulo,Georgia,serif);
  color:var(--texto-suave,#D9C2D6);
}

.pr-dorso h3{
  margin:0;
  font:italic 700 clamp(1.2rem,2.8vw,1.5rem)/1.2 var(--fuente-titulo,Georgia,serif);
  color:#8E2B52;
}
.pr-promesa-texto{
  display:grid;
  gap:8px;
  text-align:left;
  max-height:200px;
  overflow-y:auto;
  padding-right:4px;
}
.pr-promesa-texto p{
  margin:0;
  font:italic 500 clamp(.92rem,2.2vw,1.06rem)/1.5 var(--fuente-titulo,Georgia,serif);
}
.pr-firma{
  margin:2px 0 0;
  font:italic 700 .95rem/1.3 var(--fuente-titulo,Georgia,serif);
  color:#8E2B52;
  text-align:right;
}

.pr-hint{
  position:relative;
  z-index:2;
  text-align:center;
  font-size:.76rem;
  opacity:.85;
}
.pr-dorso .pr-hint{color:#7A2E55}
`;

  let contenedorRaiz = null;
  let estiloTag = null;

  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
  const reducir = () => (typeof U !== 'undefined' && U.reducirMovimiento ? U.reducirMovimiento() : false);

  function aplicarTilt(carta, normX, normY) {
    if (reducir()) return;
    const maxAng = 14;
    const rx = (-normY * maxAng).toFixed(2);
    const ry = (normX * maxAng).toFixed(2);
    const gx = ((normX + 1) * 50).toFixed(1) + '%';
    const gy = ((normY + 1) * 50).toFixed(1) + '%';

    carta.style.setProperty('--rx', rx + 'deg');
    carta.style.setProperty('--ry', ry + 'deg');
    carta.style.setProperty('--gx', gx);
    carta.style.setProperty('--gy', gy);
  }

  function resetTilt(carta) {
    carta.classList.remove('tilting');
    carta.style.setProperty('--rx', '0deg');
    carta.style.setProperty('--ry', '0deg');
    carta.style.setProperty('--gx', '50%');
    carta.style.setProperty('--gy', '50%');
  }

  function crearChispasHTML(cantidad = 7) {
    const glifos = ['✦', '✧', '✨', '⋆'];
    let html = '';
    for (let i = 0; i < cantidad; i++) {
      const left = ((i * 19 + 11) % 86) + 6;
      const top = ((i * 29 + 14) % 78) + 8;
      const sz = (0.75 + (i % 3) * 0.22).toFixed(2) + 'rem';
      const dur = (2.6 + (i % 4) * 0.65).toFixed(1) + 's';
      const ret = -(i * 0.55).toFixed(2) + 's';
      html += `<span class="pr-chispa" style="left:${left}%;top:${top}%;--sz:${sz};--dur:${dur};--ret:${ret}">${glifos[i % glifos.length]}</span>`;
    }
    return html;
  }

  function crearCartaDOM(cfg, idx) {
    const escena = document.createElement('div');
    escena.className = 'pr-escena';
    escena.style.animationDelay = (idx * 110) + 'ms';

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'pr-carta';
    btn.setAttribute('aria-pressed', 'false');
    btn.setAttribute('aria-label', `${cfg.titulo}. ${PROMESAS_CFG.hintFrente}`);

    const fTop = cfg.floresFrente || ['🌸', '✨', '🌷'];
    const fDorso = cfg.floresDorso || ['🌸', '💗', '✨', '🌿'];
    const parrafos = (cfg.promesa || []).map((p) => `<p>${p}</p>`).join('');

    btn.innerHTML = `
      <div class="pr-cara pr-frente">
        <div class="pr-brillo"></div>
        <div class="pr-destellos" aria-hidden="true">${crearChispasHTML(6)}</div>
        <div class="pr-flores-top" aria-hidden="true">
          <span>${fTop[0] || '🌸'}</span>
          <span>${fTop[1] || '✨'}</span>
          <span>${fTop[2] || '🌷'}</span>
        </div>
        <div class="pr-cuerpo">
          <span class="pr-badge">${cfg.badge || ''}</span>
          <h3>${cfg.titulo}</h3>
          <p class="pr-frente-sub">${cfg.subtitulo || ''}</p>
        </div>
        <div class="pr-flores-bot" aria-hidden="true">
          <span>${fTop[2] || '🌷'}</span>
          <span>${fTop[1] || '✨'}</span>
          <span>${fTop[0] || '🌸'}</span>
        </div>
        <span class="pr-hint">${PROMESAS_CFG.hintFrente}</span>
      </div>

      <div class="pr-cara pr-dorso">
        <div class="pr-brillo"></div>
        <div class="pr-destellos" aria-hidden="true">${crearChispasHTML(7)}</div>
        <div class="pr-flores-top" aria-hidden="true">
          <span>${fDorso[0] || '🌸'}</span>
          <span>${fDorso[1] || '💗'}</span>
          <span>${fDorso[2] || '✨'}</span>
        </div>
        <div class="pr-cuerpo">
          <span class="pr-badge">${cfg.titulo}</span>
          <h3>${cfg.titulo}</h3>
          <div class="pr-promesa-texto">${parrafos}</div>
          <p class="pr-firma">${cfg.firma || ''}</p>
        </div>
        <div class="pr-flores-bot" aria-hidden="true">
          <span>${fDorso[3] || '🌿'}</span>
          <span>${fDorso[2] || '✨'}</span>
          <span>${fDorso[0] || '🌸'}</span>
        </div>
        <span class="pr-hint">${PROMESAS_CFG.hintDorso}</span>
      </div>
    `;

    btn.addEventListener('click', () => {
      const volteada = btn.classList.toggle('volteada');
      btn.setAttribute('aria-pressed', volteada ? 'true' : 'false');
      const hintF = btn.querySelector('.pr-frente .pr-hint');
      const hintD = btn.querySelector('.pr-dorso .pr-hint');
      btn.setAttribute(
        'aria-label',
        `${cfg.titulo}. ${volteada ? (hintD ? hintD.textContent : PROMESAS_CFG.hintDorso) : (hintF ? hintF.textContent : PROMESAS_CFG.hintFrente)}`
      );
    });

    btn.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'touch' || reducir()) return;
      const rect = btn.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = clamp(((e.clientX - rect.left) / rect.width) * 2 - 1, -1, 1);
      const ny = clamp(((e.clientY - rect.top) / rect.height) * 2 - 1, -1, 1);
      btn.classList.add('tilting');
      aplicarTilt(btn, nx, ny);
    });

    btn.addEventListener('pointerleave', () => resetTilt(btn));

    escena.appendChild(btn);
    return escena;
  }

  function init(contenedor) {
    contenedorRaiz = contenedor;

    estiloTag = document.createElement('style');
    estiloTag.textContent = ESTILOS_PROMESAS;
    document.head.appendChild(estiloTag);

    contenedorRaiz.innerHTML = `
      <div class="pr-escena-panel">
        <p class="pr-intro">${PROMESAS_CFG.subtitulo}</p>
        <div class="pr-grid" id="pr-grid"></div>
      </div>
    `;

    const grid = contenedorRaiz.querySelector('#pr-grid');
    PROMESAS_CFG.cartas.forEach((cfg, idx) => {
      grid.appendChild(crearCartaDOM(cfg, idx));
    });
  }

  function destroy() {
    if (estiloTag) {
      estiloTag.remove();
      estiloTag = null;
    }
    if (contenedorRaiz) {
      contenedorRaiz.innerHTML = '';
      contenedorRaiz = null;
    }
  }

  window.Modulos = window.Modulos || {};
  window.Modulos.promesas = { init, destroy };
})();