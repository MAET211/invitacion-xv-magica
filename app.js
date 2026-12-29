(function () {
  "use strict";

  const cfg = window.XV_CONFIG;
  if (!cfg) return;

  /* =====================================================
     1. HIDRATAR TEXTOS E IMÁGENES DESDE CONFIG.JS
     ===================================================== */
  const setText = (id, text) => {
    const el = document.getElementById(id);
    if (el && typeof text === "string") el.textContent = text;
  };

  document.title = `${cfg.quinceanera.nombrePortada} ${cfg.quinceanera.apellidoPortada} — ${cfg.quinceanera.subtituloPortada}`;

  setText("intro-title", cfg.introMagica.titulo);
  setText("intro-subtitle", cfg.introMagica.subtitulo);
  setText("intro-skip-btn", cfg.introMagica.textoSaltar);

  setText("cover-name", cfg.quinceanera.nombrePortada);
  setText("cover-lastname", cfg.quinceanera.apellidoPortada);
  setText("cover-subtitle", cfg.quinceanera.subtituloPortada);
  setText("wax-seal-initials", cfg.quinceanera.inicialesSello);

  const sealPathText = document.getElementById("seal-curved-text");
  if (sealPathText) {
    sealPathText.textContent = cfg.quinceanera.textoCurvoSello;
  }

  setText("hero-name-1", cfg.quinceanera.nombreHeroLinea1);
  setText("hero-name-2", cfg.quinceanera.nombreHeroLinea2);
  setText("hero-date-time", cfg.eventoPrincipal.fechaHero);
  setText("hero-venue-name", cfg.eventoPrincipal.lugarHero);

  const heroVenueLink = document.getElementById("hero-venue-link");
  if (heroVenueLink && cfg.eventoPrincipal.lugarMapsUrl) {
    heroVenueLink.href = cfg.eventoPrincipal.lugarMapsUrl;
  }

  setText(
    "footer-name",
    `${cfg.quinceanera.nombrePortada} ${cfg.quinceanera.apellidoPortada}`
  );

  const heroImg = document.getElementById("hero-img");
  if (heroImg && cfg.hero?.imagen) {
    heroImg.src = cfg.hero.imagen;
    heroImg.alt = cfg.hero.imagenAlt || cfg.quinceanera.nombrePortada;
  }

  setText("main-quote", cfg.familiaYDestinatario.frasePrincipal);
  setText("padres-title", cfg.familiaYDestinatario.padresTitulo);
  setText("padres-names", cfg.familiaYDestinatario.padres.join("  ·  "));

  // Personalización opcional por URL (?para=Nombre&pases=2) o valor por defecto en config.js
  const params = new URLSearchParams(window.location.search);
  const paraParam = (params.get("para") || "").trim();
  const pasesParam = (params.get("pases") || "").trim();

  function parsePassCount(rawValue) {
    const match = String(rawValue || "").match(/\d+/);
    if (!match) return null;
    const parsed = Number.parseInt(match[0], 10);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
  }

  const pasesPorUrl = parsePassCount(pasesParam);
  const pasesPorConfig = parsePassCount(cfg.familiaYDestinatario.destinatarioPases);
  const pasesAsignados = pasesPorUrl || pasesPorConfig || 1;

  const destinatarioNombre = paraParam || cfg.familiaYDestinatario.destinatarioNombre;
  const destinatarioPases = pasesPorUrl
    ? `Número de invitados: ${pasesPorUrl}`
    : cfg.familiaYDestinatario.destinatarioPases;

  setText("destinatario-title", cfg.familiaYDestinatario.destinatarioTitulo);
  setText("destinatario-nombre", destinatarioNombre);
  setText("destinatario-pases", destinatarioPases);

  const rsvpNombreInput = document.getElementById("rsvp-nombre");
  const rsvpCantidadInput = document.getElementById("rsvp-cantidad");
  const rsvpCantidadValue = document.getElementById("rsvp-cantidad-value");
  const fieldAcompanantes = document.getElementById("field-acompanantes");
  const rsvpAcompanantesInput = document.getElementById("rsvp-acompanantes");

  if (rsvpNombreInput && paraParam) {
    rsvpNombreInput.value = paraParam;
  }
  if (rsvpCantidadInput) {
    rsvpCantidadInput.value = String(pasesAsignados);
  }
  if (rsvpCantidadValue) {
    rsvpCantidadValue.textContent = String(pasesAsignados);
  }
  if (fieldAcompanantes && pasesAsignados <= 1) {
    fieldAcompanantes.style.display = "none";
    if (rsvpAcompanantesInput) rsvpAcompanantesInput.value = "";
  }

  setText("historia-title", cfg.historia.titulo);
  setText("historia-text", cfg.historia.texto);

  // Construir carrusel automático con soporte táctil y pausa al interactuar
  const carouselWrapper = document.getElementById("carousel-wrapper");
  const carouselTrack = document.getElementById("carousel-track");
  const carouselDots = document.getElementById("carousel-dots");
  const carouselCaption = document.getElementById("carousel-caption");
  const carouselCounter = document.getElementById("carousel-counter");
  const carouselProgressBar = document.getElementById("carousel-progress-bar");
  const AUTOPLAY_MS = 3800;
  let currentSlide = 0;
  let autoplayTimer = null;
  let isCarouselPaused = false;
  let touchStartX = null;

  cfg.historia.galeria.forEach((foto, idx) => {
    const slide = document.createElement("div");
    slide.className = "carousel-slide" + (idx === 0 ? " is-current" : "");
    const img = document.createElement("img");
    img.src = foto.src;
    img.alt = foto.alt || "Recuerdo de XV años";
    slide.appendChild(img);
    carouselTrack.appendChild(slide);

    const dot = document.createElement("button");
    dot.type = "button";
    dot.className = "carousel-dot" + (idx === 0 ? " is-active" : "");
    dot.setAttribute("aria-label", `Ir a foto ${idx + 1}`);
    dot.addEventListener("click", () => {
      goToSlide(idx);
      restartAutoplay();
    });
    carouselDots.appendChild(dot);
  });

  function updateCarouselUI() {
    const total = cfg.historia.galeria.length;
    if (carouselCaption) {
      const item = cfg.historia.galeria[currentSlide];
      carouselCaption.textContent = item?.caption || "";
    }
    if (carouselCounter) {
      carouselCounter.textContent = `${currentSlide + 1} / ${total}`;
    }
    carouselTrack.querySelectorAll(".carousel-slide").forEach((slide, i) => {
      slide.classList.toggle("is-current", i === currentSlide);
    });
    carouselDots.querySelectorAll(".carousel-dot").forEach((dot, i) => {
      dot.classList.toggle("is-active", i === currentSlide);
    });
  }

  function resetProgressAnimation() {
    if (!carouselProgressBar) return;
    carouselProgressBar.classList.remove("is-running", "is-paused");
    void carouselProgressBar.offsetWidth;
    if (!isCarouselPaused) {
      carouselProgressBar.classList.add("is-running");
    }
  }

  function goToSlide(index) {
    const total = cfg.historia.galeria.length;
    if (total === 0) return;
    currentSlide = (index + total) % total;
    carouselTrack.style.transform = `translateX(-${currentSlide * 100}%)`;
    updateCarouselUI();
    resetProgressAnimation();
  }

  let isCarouselInView = false;

  function startAutoplay() {
    if (autoplayTimer || cfg.historia.galeria.length <= 1 || isCarouselPaused || !isCarouselInView) return;
    resetProgressAnimation();
    autoplayTimer = setInterval(() => {
      if (!isCarouselPaused && isCarouselInView && document.visibilityState !== "hidden") {
        goToSlide(currentSlide + 1);
      }
    }, AUTOPLAY_MS);
  }

  function stopAutoplay() {
    if (autoplayTimer) {
      clearInterval(autoplayTimer);
      autoplayTimer = null;
    }
  }

  function restartAutoplay() {
    stopAutoplay();
    isCarouselPaused = false;
    startAutoplay();
  }

  updateCarouselUI();

  const historiaSection = document.getElementById("historia");
  if (historiaSection && "IntersectionObserver" in window) {
    const carouselObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          isCarouselInView = entry.isIntersecting;
          if (isCarouselInView) {
            startAutoplay();
          } else {
            stopAutoplay();
            carouselProgressBar?.classList.remove("is-running");
          }
        });
      },
      { threshold: 0.18 }
    );
    carouselObserver.observe(historiaSection);
  } else {
    isCarouselInView = true;
    startAutoplay();
  }

  document.getElementById("carousel-prev").addEventListener("click", () => {
    goToSlide(currentSlide - 1);
    restartAutoplay();
  });
  document.getElementById("carousel-next").addEventListener("click", () => {
    goToSlide(currentSlide + 1);
    restartAutoplay();
  });

  if (carouselWrapper) {
    carouselWrapper.addEventListener("mouseenter", () => {
      isCarouselPaused = true;
      carouselProgressBar?.classList.add("is-paused");
      stopAutoplay();
    });
    carouselWrapper.addEventListener("mouseleave", () => {
      isCarouselPaused = false;
      carouselProgressBar?.classList.remove("is-paused");
      startAutoplay();
    });
    carouselWrapper.addEventListener(
      "touchstart",
      (e) => {
        touchStartX = e.touches?.[0]?.clientX ?? null;
        isCarouselPaused = true;
        carouselProgressBar?.classList.add("is-paused");
        stopAutoplay();
      },
      { passive: true }
    );
    carouselWrapper.addEventListener(
      "touchend",
      (e) => {
        if (touchStartX !== null) {
          const endX = e.changedTouches?.[0]?.clientX ?? touchStartX;
          const deltaX = endX - touchStartX;
          if (Math.abs(deltaX) > 40) {
            goToSlide(deltaX < 0 ? currentSlide + 1 : currentSlide - 1);
          }
          touchStartX = null;
        }
        isCarouselPaused = false;
        carouselProgressBar?.classList.remove("is-paused");
        startAutoplay();
      },
      { passive: true }
    );
  }

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") {
      stopAutoplay();
    } else if (!isCarouselPaused) {
      startAutoplay();
    }
  });

  // Regalos y RSVP
  setText("regalos-title", cfg.regalos.titulo);
  setText("regalos-subtitle", cfg.regalos.subtitulo);
  setText("regalos-text", cfg.regalos.mensaje);

  const regalosKeys = document.getElementById("regalos-keys");
  cfg.regalos.llaves.forEach((k) => {
    const row = document.createElement("p");
    row.className = "gifts-key-row";
    row.innerHTML = `<strong>${k.etiqueta}</strong> ${k.valor}`;
    regalosKeys.appendChild(row);
  });

  const closingBanner = document.getElementById("closing-banner");
  if (closingBanner && cfg.regalos.imagenFinal) {
    closingBanner.src = cfg.regalos.imagenFinal;
    closingBanner.alt = cfg.regalos.imagenFinalAlt || "";
  }

  setText("rsvp-title", cfg.rsvp.titulo);
  setText("rsvp-deadline", cfg.rsvp.fechaLimiteTexto);
  setText("rsvp-note", cfg.rsvp.notaContacto);

  /* =====================================================
     2. CUENTA REGRESIVA EN VIVO
     ===================================================== */
  const targetTimestamp = new Date(cfg.eventoPrincipal.fechaCuentaRegresivaISO).getTime();

  function updateCountdown() {
    const now = Date.now();
    const diff = targetTimestamp - now;

    if (Number.isNaN(targetTimestamp) || diff <= 0) {
      setText("cd-days", "00");
      setText("cd-hours", "00");
      setText("cd-minutes", "00");
      setText("cd-seconds", "00");
      return;
    }

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((diff / (1000 * 60)) % 60);
    const seconds = Math.floor((diff / 1000) % 60);

    setText("cd-days", String(days).padStart(2, "0"));
    setText("cd-hours", String(hours).padStart(2, "0"));
    setText("cd-minutes", String(minutes).padStart(2, "0"));
    setText("cd-seconds", String(seconds).padStart(2, "0"));
  }

  updateCountdown();
  setInterval(updateCountdown, 1000);

  /* =====================================================
     3. MOTOR DE AUDIO CELESTIAL (SIN DEPENDENCIAS EXTERNAS)
     ===================================================== */
  const musicBtn = document.getElementById("music-btn");
  let isMusicPlaying = false;
  let audioCtx = null;
  let melodyTimer = null;
  let customAudio = null;

  if (cfg.musica.audioUrl) {
    customAudio = new Audio(cfg.musica.audioUrl);
    customAudio.loop = true;
    customAudio.preload = "auto";
    customAudio.volume = 0.65;
  }

  function playChimeNote(freq, duration = 1.4, gainPeak = 0.075) {
    if (!audioCtx) return;
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const subOsc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, now);

    subOsc.type = "triangle";
    subOsc.frequency.setValueAtTime(freq * 2, now);

    const subGain = audioCtx.createGain();
    subGain.gain.setValueAtTime(0.18, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    subOsc.connect(subGain);
    subGain.connect(gain);
    gain.connect(audioCtx.destination);

    osc.start(now);
    subOsc.start(now);
    osc.stop(now + duration + 0.05);
    subOsc.stop(now + duration + 0.05);
  }

  function playMagicSparkleArpeggio() {
    try {
      if (!audioCtx) {
        const AudioContextCls = window.AudioContext || window.webkitAudioContext;
        if (!AudioContextCls) return;
        audioCtx = new AudioContextCls();
      }
      if (audioCtx.state === "suspended") {
        audioCtx.resume();
      }
      const harpNotes = [587.33, 739.99, 880.0, 1108.73, 1174.66, 1479.98];
      harpNotes.forEach((freq, idx) => {
        setTimeout(() => playChimeNote(freq, 1.35, 0.055), idx * 90);
      });
    } catch (_) {
      // Silencioso si el navegador bloquea AudioContext
    }
  }

  function startBackgroundMusic() {
    if (isMusicPlaying) return;
    isMusicPlaying = true;
    musicBtn.textContent = "❚❚";

    if (customAudio) {
      const playPromise = customAudio.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(() => {
          isMusicPlaying = false;
          musicBtn.textContent = "♪";
        });
      }
      return;
    }

    try {
      if (!audioCtx) {
        const AudioContextCls = window.AudioContext || window.webkitAudioContext;
        if (!AudioContextCls) return;
        audioCtx = new AudioContextCls();
      }
      if (audioCtx.state === "suspended") {
        audioCtx.resume();
      }

      const waltzNotes = [
        587.33, 739.99, 880.0, 739.99, 987.77, 880.0,
        783.99, 739.99, 659.25, 739.99, 880.0, 587.33,
        659.25, 783.99, 987.77, 880.0, 739.99, 659.25
      ];
      let step = 0;

      const tick = () => {
        if (!isMusicPlaying) return;
        playChimeNote(waltzNotes[step % waltzNotes.length], 1.65, 0.04);
        step += 1;
      };

      tick();
      melodyTimer = setInterval(tick, 620);
    } catch (_) {
      // Ignorar si AudioContext no está disponible
    }
  }

  function stopBackgroundMusic() {
    isMusicPlaying = false;
    musicBtn.textContent = "♪";
    if (customAudio) {
      customAudio.pause();
    }
    if (melodyTimer) {
      clearInterval(melodyTimer);
      melodyTimer = null;
    }
  }

  musicBtn.addEventListener("click", () => {
    if (isMusicPlaying) {
      stopBackgroundMusic();
    } else {
      startBackgroundMusic();
    }
  });

  /* =====================================================
     4. INTRO AURORA ROSA: ESTRELLA FUGAZ + PALACIO DE CRISTAL + ¡PUF!
     ===================================================== */
  const introRoot = document.getElementById("disney-intro");
  const introSkyLayer = document.getElementById("intro-sky-layer");
  const castleStage = document.getElementById("castle-stage");
  const castleImg = document.getElementById("disney-castle-img");
  const backCanvas = document.getElementById("star-back-canvas");
  const frontCanvas = document.getElementById("star-front-canvas");
  const skipIntroBtn = document.getElementById("intro-skip-btn");
  const replayIntroBtn = document.getElementById("replay-intro-btn");

  const backCtx = backCanvas.getContext("2d");
  const frontCtx = frontCanvas.getContext("2d");

  let introAnimId = null;
  let introRunning = false;
  let ambientSparkles = [];
  let trailParticles = [];
  let burstParticles = [];
  let burstTriggered = false;
  let skyDissolveStarted = false;
  let shockwaveRadius = 0;
  let shockwaveAlpha = 0;

  function resizeCanvases() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth;
    const h = window.innerHeight;
    [backCanvas, frontCanvas].forEach((canvas) => {
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
    });
    backCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    frontCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function initAmbientSparkles() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const colors = ["#ffffff", "#6be2ff", "#ff70b8", "#f0ad38"];
    ambientSparkles = Array.from({ length: 85 }, () => ({
      x: Math.random() * w,
      y: Math.random() * h * 0.78,
      r: 0.7 + Math.random() * 1.9,
      phase: Math.random() * Math.PI * 2,
      speed: 1.3 + Math.random() * 2.4,
      color: colors[Math.floor(Math.random() * colors.length)]
    }));
  }

  function drawFourPointStar(ctx, x, y, radius, rotation, glowColor, alpha) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotation);
    ctx.globalAlpha = Math.max(0, Math.min(1, alpha));

    // Halo iridiscente (blanco diamante -> rosa hada / dorado / celeste)
    const halo = ctx.createRadialGradient(0, 0, 0, 0, 0, radius * 3.1);
    halo.addColorStop(0, "rgba(255, 255, 255, 0.98)");
    halo.addColorStop(0.32, glowColor);
    halo.addColorStop(0.68, "rgba(107, 226, 255, 0.25)");
    halo.addColorStop(1, "rgba(255, 112, 184, 0)");
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(0, 0, radius * 3.1, 0, Math.PI * 2);
    ctx.fill();

    // Puntas blanco diamante (#ffffff)
    ctx.fillStyle = "#ffffff";
    for (let i = 0; i < 2; i++) {
      ctx.save();
      ctx.rotate((i * Math.PI) / 4);
      const scale = i === 0 ? 1 : 0.46;
      const longArm = radius * 2.0 * scale;
      const shortArm = radius * 0.26 * scale;
      ctx.beginPath();
      ctx.moveTo(0, -longArm);
      ctx.quadraticCurveTo(shortArm, -shortArm, longArm, 0);
      ctx.quadraticCurveTo(shortArm, shortArm, 0, longArm);
      ctx.quadraticCurveTo(-shortArm, shortArm, -longArm, 0);
      ctx.quadraticCurveTo(-shortArm, -shortArm, 0, -longArm);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    ctx.restore();
  }

  function cubicBezier(p0, p1, p2, p3, t) {
    const u = 1 - t;
    return {
      x: u * u * u * p0.x + 3 * u * u * t * p1.x + 3 * u * t * t * p2.x + t * t * t * p3.x,
      y: u * u * u * p0.y + 3 * u * u * t * p1.y + 3 * u * t * t * p2.y + t * t * t * p3.y
    };
  }

  function easeInOutCubic(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  // Estela de polvo blanco diamante (#ffffff) con chispas rosa hada, dorado cálido y celeste prisma
  function spawnTrailDust(x, y, frontLayer, boost = 1) {
    const palette = [
      "rgba(255, 255, 255, 0.95)",
      "rgba(255, 112, 184, 0.9)",
      "rgba(240, 173, 56, 0.9)",
      "rgba(107, 226, 255, 0.88)"
    ];
    const count = Math.round(3 * boost);
    for (let i = 0; i < count; i++) {
      trailParticles.push({
        x: x + (Math.random() - 0.5) * 10,
        y: y + (Math.random() - 0.5) * 10,
        vx: (Math.random() - 0.5) * 0.85,
        vy: 0.35 + Math.random() * 0.95,
        size: (1.6 + Math.random() * 3.1) * Math.sqrt(boost),
        alpha: 0.96,
        decay: 0.015 + Math.random() * 0.016,
        color: palette[Math.floor(Math.random() * palette.length)],
        front: frontLayer,
        starShape: Math.random() > 0.55,
        rot: Math.random() * Math.PI
      });
    }
  }

  function triggerPufBurst(originX, originY) {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const maxSpeed = Math.max(w, h) * 0.019 + 6;
    const colors = [
      "rgba(255, 255, 255, 0.98)",
      "rgba(255, 112, 184, 0.95)",
      "rgba(240, 173, 56, 0.95)",
      "rgba(107, 226, 255, 0.95)",
      "rgba(231, 161, 255, 0.95)"
    ];

    shockwaveRadius = 12;
    shockwaveAlpha = 0.95;

    for (let i = 0; i < 310; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = (0.18 + Math.pow(Math.random(), 0.72)) * maxSpeed;
      burstParticles.push({
        x: originX,
        y: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: 1.9 + Math.random() * 4.8,
        alpha: 1,
        decay: 0.0082 + Math.random() * 0.011,
        drag: 0.956 + Math.random() * 0.024,
        gravity: 0.028 + Math.random() * 0.038,
        color: colors[Math.floor(Math.random() * colors.length)],
        starShape: Math.random() > 0.44,
        rot: Math.random() * Math.PI,
        rotSpeed: (Math.random() - 0.5) * 0.15
      });
    }
  }

  function finishIntroImmediately() {
    introRunning = false;
    if (introAnimId) {
      cancelAnimationFrame(introAnimId);
      introAnimId = null;
    }
    introRoot.classList.add("is-hidden");
    introRoot.style.display = "none";
  }

  function runDisneyIntro() {
    resizeCanvases();
    initAmbientSparkles();

    trailParticles = [];
    burstParticles = [];
    burstTriggered = false;
    skyDissolveStarted = false;
    shockwaveRadius = 0;
    shockwaveAlpha = 0;

    introRoot.style.display = "flex";
    introRoot.style.pointerEvents = "auto";
    introRoot.classList.remove("is-hidden");
    introSkyLayer.style.opacity = "1";
    introSkyLayer.style.filter = "none";
    castleStage.classList.remove("is-lit");

    const caption = document.querySelector(".intro-caption");
    if (caption) {
      caption.style.animation = "none";
      void caption.offsetWidth;
      caption.style.animation = "";
    }

    const startTime = performance.now();
    introRunning = true;

    function frame(now) {
      if (!introRunning) return;
      const elapsed = (now - startTime) / 1000;
      const w = window.innerWidth;
      const h = window.innerHeight;

      backCtx.clearRect(0, 0, w, h);
      frontCtx.clearRect(0, 0, w, h);

      // 1. Destellos iridiscentes celeste prisma, rosa hada y blanco en el cielo crepuscular
      ambientSparkles.forEach((s) => {
        const twinkle = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(elapsed * s.speed + s.phase));
        backCtx.save();
        backCtx.globalAlpha = twinkle;
        backCtx.fillStyle = s.color;
        backCtx.beginPath();
        backCtx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        backCtx.fill();
        backCtx.restore();
      });

      // Ubicación dinámica de la aguja central del palacio de cristal
      const rect = castleImg.getBoundingClientRect();
      const spireX = rect.width ? rect.left + rect.width * 0.5 : w * 0.5;
      const spireY = rect.height ? rect.top + rect.height * 0.16 : h * 0.36;
      const orbitRx = Math.min(w * 0.24, 165);
      const orbitRy = Math.min(h * 0.055, 36);

      let starPos = null;
      let starFront = true;
      let starAlpha = 1;
      let starScale = 1;
      let starRotation = elapsed * 2.2;

      if (elapsed < 1.8) {
        // FASE 1: El arco clásico estilo cuento de hadas sobre el palacio
        const p = easeInOutCubic(elapsed / 1.8);
        starPos = cubicBezier(
          { x: w * 0.06, y: h * 0.62 },
          { x: w * 0.24, y: h * 0.08 },
          { x: w * 0.72, y: h * 0.10 },
          { x: spireX + orbitRx, y: spireY + 18 },
          p
        );
        starFront = true;
        starScale = 0.85 + 0.25 * p;
        spawnTrailDust(starPos.x, starPos.y, true, 1);
      } else if (elapsed < 3.75) {
        // FASE 2: Da la vuelta alrededor de la torre central de cristal
        const p = (elapsed - 1.8) / 1.95;
        const angle = -p * Math.PI * 3.5;
        const z = Math.sin(angle);
        starPos = {
          x: spireX + Math.cos(angle) * orbitRx,
          y: spireY + 18 + z * orbitRy - p * 14
        };
        starFront = z >= 0;
        // En el tramo trasero se atenúa sutilmente como refracción detrás del cristal
        starAlpha = z >= 0 ? 1 : 0.42;
        starScale = 0.74 + 0.44 * ((z + 1) / 2);
        starRotation = elapsed * 4.5;
        spawnTrailDust(starPos.x, starPos.y, true, 1.2);

        if (elapsed > 2.25) {
          castleStage.classList.add("is-lit");
        }
      } else if (elapsed < 4.5) {
        // FASE 3: Se eleva sobre la aguja principal acumulando luz iridiscente
        const p = easeInOutCubic((elapsed - 3.75) / 0.75);
        const startOrbitX = spireX + Math.cos(-Math.PI * 3.5) * orbitRx;
        const startOrbitY = spireY + 18 + Math.sin(-Math.PI * 3.5) * orbitRy - 14;
        const targetX = spireX;
        const targetY = Math.max(h * 0.22, spireY - 38);

        starPos = {
          x: startOrbitX + (targetX - startOrbitX) * p,
          y: startOrbitY + (targetY - startOrbitY) * p
        };
        starFront = true;
        starScale = 1.18 + 0.68 * Math.sin(p * Math.PI * 0.5);
        starRotation = elapsed * (5 + p * 12);
        spawnTrailDust(starPos.x, starPos.y, true, 1.5);
      } else if (!burstTriggered) {
        // FASE 4: ¡PUF! Se esparce en polvo blanco diamante y chispas rosa/dorado/celeste
        burstTriggered = true;
        const burstX = spireX;
        const burstY = Math.max(h * 0.22, spireY - 38);
        triggerPufBurst(burstX, burstY);
      }

      // 2. Partículas de estela
      for (let i = trailParticles.length - 1; i >= 0; i--) {
        const pt = trailParticles[i];
        pt.x += pt.vx;
        pt.y += pt.vy;
        pt.alpha -= pt.decay;
        if (pt.alpha <= 0) {
          trailParticles.splice(i, 1);
          continue;
        }
        const targetCtx = pt.front ? frontCtx : backCtx;
        if (pt.starShape) {
          drawFourPointStar(targetCtx, pt.x, pt.y, pt.size, pt.rot, pt.color, pt.alpha);
        } else {
          targetCtx.save();
          targetCtx.globalAlpha = pt.alpha;
          targetCtx.fillStyle = pt.color;
          targetCtx.beginPath();
          targetCtx.arc(pt.x, pt.y, pt.size * 0.65, 0, Math.PI * 2);
          targetCtx.fill();
          targetCtx.restore();
        }
      }

      // 3. Estrella mágica protagonista
      if (starPos && !burstTriggered) {
        drawFourPointStar(
          frontCtx,
          starPos.x,
          starPos.y,
          15 * starScale,
          starRotation,
          starFront ? "rgba(255, 112, 184, 0.9)" : "rgba(202, 132, 255, 0.72)",
          starAlpha
        );
      }

      // 4. Onda expansiva y partículas del "¡PUF!"
      if (shockwaveAlpha > 0.01) {
        const burstOriginY = Math.max(h * 0.22, spireY - 38);
        frontCtx.save();
        frontCtx.globalAlpha = shockwaveAlpha;
        frontCtx.strokeStyle = "rgba(255, 255, 255, 0.92)";
        frontCtx.lineWidth = 2.6;
        frontCtx.beginPath();
        frontCtx.arc(spireX, burstOriginY, shockwaveRadius, 0, Math.PI * 2);
        frontCtx.stroke();
        frontCtx.restore();
        shockwaveRadius += Math.max(w, h) * 0.022;
        shockwaveAlpha *= 0.9;
      }

      for (let i = burstParticles.length - 1; i >= 0; i--) {
        const bp = burstParticles[i];
        bp.vx *= bp.drag;
        bp.vy *= bp.drag;
        bp.vy += bp.gravity;
        bp.x += bp.vx;
        bp.y += bp.vy;
        bp.rot += bp.rotSpeed;
        bp.alpha -= bp.decay;
        if (bp.alpha <= 0) {
          burstParticles.splice(i, 1);
          continue;
        }
        if (bp.starShape) {
          drawFourPointStar(frontCtx, bp.x, bp.y, bp.size, bp.rot, bp.color, bp.alpha);
        } else {
          frontCtx.save();
          frontCtx.globalAlpha = bp.alpha;
          frontCtx.fillStyle = bp.color;
          frontCtx.beginPath();
          frontCtx.arc(bp.x, bp.y, bp.size * 0.6, 0, Math.PI * 2);
          frontCtx.fill();
          frontCtx.restore();
        }
      }

      // 5. Disolver el cielo Aurora Rosa sobre el sobre perlado mientras flotan las chispas
      if (elapsed >= 4.8 && !skyDissolveStarted) {
        skyDissolveStarted = true;
        introRoot.style.pointerEvents = "none";
        introSkyLayer.style.opacity = "0";
        introSkyLayer.style.filter = "blur(6px)";
        skipIntroBtn.style.opacity = "0";
        skipIntroBtn.style.pointerEvents = "none";
      }

      if (elapsed >= 6.4 && burstParticles.length === 0) {
        finishIntroImmediately();
        return;
      }

      introAnimId = requestAnimationFrame(frame);
    }

    introAnimId = requestAnimationFrame(frame);
  }

  skipIntroBtn.addEventListener("click", () => {
    playMagicSparkleArpeggio();
    finishIntroImmediately();
  });

  window.addEventListener("resize", () => {
    if (introRunning) resizeCanvases();
  });

  /* =====================================================
     5. APERTURA DEL SOBRE PERLADO CON SELLO DE LACRE
     ===================================================== */
  const gatefoldCover = document.getElementById("gatefold-cover");
  const waxSealBtn = document.getElementById("wax-seal-btn");
  const invitationMain = document.getElementById("invitation-main");
  let gatefoldOpened = false;

  waxSealBtn.addEventListener("click", () => {
    if (gatefoldOpened) return;
    gatefoldOpened = true;

    playMagicSparkleArpeggio();
    if (customAudio) {
      // Ejecutar dentro del gesto del clic para garantizar reproducción en móvil/Safari
      startBackgroundMusic();
    } else {
      setTimeout(startBackgroundMusic, 520);
    }

    gatefoldCover.classList.add("is-opening");
    document.body.classList.remove("locked");
    invitationMain.classList.add("is-visible");

    setTimeout(() => {
      gatefoldCover.classList.add("is-hidden");
    }, 1480);
  });

  replayIntroBtn.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    gatefoldOpened = false;
    gatefoldCover.classList.remove("is-hidden", "is-opening");
    document.body.classList.add("locked");
    skipIntroBtn.style.opacity = "1";
    skipIntroBtn.style.pointerEvents = "auto";
    runDisneyIntro();
  });

  /* =====================================================
     6. MODAL BOTTOM-SHEET (RSVP)
     ===================================================== */
  const rsvpModal = document.getElementById("modal-rsvp");

  document.getElementById("open-rsvp-btn").addEventListener("click", () => {
    rsvpModal.classList.add("is-open");
  });

  document.querySelectorAll("[data-close-modal]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetId = btn.getAttribute("data-close-modal");
      document.getElementById(targetId)?.classList.remove("is-open");
    });
  });

  rsvpModal.addEventListener("click", (e) => {
    if (e.target === rsvpModal) {
      rsvpModal.classList.remove("is-open");
    }
  });

  /* =====================================================
     7. FORMULARIO RSVP (WHATSAPP + ESTADO VISUAL)
     ===================================================== */
  const rsvpForm = document.getElementById("rsvp-form");
  const rsvpStatus = document.getElementById("rsvp-status");

  rsvpForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const formData = new FormData(rsvpForm);
    const nombre = (formData.get("nombre") || "").toString().trim();
    const acompanantes = (formData.get("acompanantes") || "").toString().trim();
    const cantidad = (formData.get("cantidad") || "1").toString().trim();
    const asistencia = (formData.get("asistencia") || "").toString().trim();
    const celular = (formData.get("celular") || "").toString().trim();
    const cancion = (formData.get("cancion") || "").toString().trim();
    const notas = (formData.get("notas") || "").toString().trim();

    const lines = [
      `✨ *Confirmación XV Años de ${cfg.quinceanera.nombrePortada}* ✨`,
      `• *Nombre:* ${nombre}`,
      acompanantes ? `• *Acompañante(s):* ${acompanantes}` : null,
      `• *Cantidad de invitados:* ${cantidad}`,
      `• *Respuesta:* ${asistencia}`,
      celular ? `• *Celular:* ${celular}` : null,
      cancion ? `• *Canción sugerida:* ${cancion}` : null,
      notas ? `• *Nota:* ${notas}` : null
    ].filter(Boolean);

    const waText = encodeURIComponent(lines.join("\n"));
    const waUrl = `https://wa.me/${cfg.rsvp.whatsappNumero}?text=${waText}`;

    rsvpStatus.textContent =
      "¡Gracias por confirmar! Abriendo WhatsApp con tu mensaje listo para enviar...";
    rsvpStatus.classList.add("is-visible");

    window.open(waUrl, "_blank", "noopener,noreferrer");
  });

  /* =====================================================
     8. SCROLL REVEAL + ARRANQUE AUTOMÁTICO DE LA INTRO
     ===================================================== */
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-revealed");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.14 }
  );

  document.querySelectorAll(".reveal").forEach((el) => revealObserver.observe(el));

  /* =====================================================
     9. PARTÍCULAS FLOTANTES CELESTIALES EN EL HERO
     ===================================================== */
  const heroCanvas = document.getElementById("hero-magic-canvas");
  if (heroCanvas) {
    const hCtx = heroCanvas.getContext("2d");
    const heroSection = document.getElementById("hero");
    const heroColors = ["#ffffff", "#6be2ff", "#ff70b8", "#f0ad38"];
    let heroOrbs = [];

    function initHeroCanvas() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = heroSection.clientWidth || window.innerWidth;
      const h = heroSection.clientHeight || window.innerHeight;
      heroCanvas.width = Math.floor(w * dpr);
      heroCanvas.height = Math.floor(h * dpr);
      hCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

      heroOrbs = Array.from({ length: 46 }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vy: -0.18 - Math.random() * 0.35,
        vx: (Math.random() - 0.5) * 0.25,
        r: 1.8 + Math.random() * 3.8,
        phase: Math.random() * Math.PI * 2,
        star: Math.random() > 0.55,
        color: heroColors[Math.floor(Math.random() * heroColors.length)]
      }));
    }

    function animateHeroCanvas(t) {
      const w = heroSection.clientWidth || window.innerWidth;
      const h = heroSection.clientHeight || window.innerHeight;
      hCtx.clearRect(0, 0, w, h);
      const sec = t * 0.001;

      heroOrbs.forEach((orb) => {
        orb.x += orb.vx;
        orb.y += orb.vy;
        if (orb.y < -20) {
          orb.y = h + 16;
          orb.x = Math.random() * w;
        }
        const alpha = 0.28 + 0.58 * (0.5 + 0.5 * Math.sin(sec * 1.8 + orb.phase));
        if (orb.star) {
          drawFourPointStar(hCtx, orb.x, orb.y, orb.r, sec + orb.phase, orb.color, alpha);
        } else {
          hCtx.save();
          hCtx.globalAlpha = alpha * 0.72;
          hCtx.fillStyle = orb.color;
          hCtx.beginPath();
          hCtx.arc(orb.x, orb.y, orb.r * 0.7, 0, Math.PI * 2);
          hCtx.fill();
          hCtx.restore();
        }
      });

      requestAnimationFrame(animateHeroCanvas);
    }

    initHeroCanvas();
    window.addEventListener("resize", initHeroCanvas);
    requestAnimationFrame(animateHeroCanvas);
  }

  runDisneyIntro();
})();
