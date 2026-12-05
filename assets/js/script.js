/**
 * Main Site Orchestrator:
 * - Orchestrates 3 bespoke layout intros:
 *   1) OG Version (#shinkai-intro): Makoto Shinkai Rain & Poem + Water Ripple
 *   2) Bento Dashboard (#bento-intro): Spatial Frosted Glass Lockscreen + Staggered Tile Spring
 *   3) Esports HUD (#esports-intro): CS2/FACEIT Tactical Calibration + Split Blast-Door Shutters
 * - Supports ?skipIntro=1 when switching between layouts
 * - Clocks (Top HUD & Footer Timezone)
 * - Lenis Smooth Scroll + Custom Dot Scrollbar
 * - Gear & CS2 Modal Controller
 */
document.addEventListener('DOMContentLoaded', function () {
  const shinkaiIntro = document.getElementById('shinkai-intro');
  const bentoIntro = document.getElementById('bento-intro');
  const esportsIntro = document.getElementById('esports-intro');
  const activeIntro = shinkaiIntro || bentoIntro || esportsIntro;

  const skipBtn = document.getElementById('skip-button');
  const blurredBox = document.getElementById('blurred-box');
  const mainRevealItems = document.querySelectorAll('[data-reveal-after-intro]');
  const gameBadges = document.querySelectorAll('.faceit, .premier, .valorant');

  const params = new URLSearchParams(window.location.search);
  const isSearchBot = /bot|crawl|spider|google|bing|slurp|duckduck|baidu|yandex|applebot|lighthouse|headless/i.test(
    navigator.userAgent || ''
  );
  const shouldSkipIntro = isSearchBot || params.get('skipIntro') === '1';
  if (shouldSkipIntro && window.history && window.history.replaceState) {
    params.delete('skipIntro');
    const qs = params.toString();
    const cleanUrl = window.location.pathname + (qs ? `?${qs}` : '') + window.location.hash;
    window.history.replaceState(null, '', cleanUrl);
  }

  let introDone = false;
  let musicStarted = false;
  let timers = [];
  let rainAnimId = null;
  let espBootAnimId = null;
  let bentoClockInterval = null;
  let lenisInitialized = false;

  function triggerMusicOnce() {
    if (musicStarted) return;
    musicStarted = true;
    if (window.startMusicWithRandom) {
      window.startMusicWithRandom();
    }
  }

  // Hide main elements before intro completes (unless skipping)
  if (!shouldSkipIntro && activeIntro) {
    if (shinkaiIntro && blurredBox) {
      blurredBox.style.opacity = '0';
    }
    mainRevealItems.forEach((el) => {
      el.style.opacity = '0';
    });
    gameBadges.forEach((el) => {
      el.style.opacity = '0';
    });
  }

  // 1A. 🌧️ OG Version — Shinkai Rain Canvas Simulation
  const canvas = document.getElementById('shinkai-rain');
  if (shinkaiIntro && canvas && !shouldSkipIntro) {
    const ctx = canvas.getContext('2d');
    const drops = [];

    function resizeCanvas() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    for (let i = 0; i < 90; i++) {
      drops.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        l: Math.random() * 18 + 12,
        xs: -1.2 + Math.random() * -0.5,
        ys: 6 + Math.random() * 5
      });
    }

    function drawRain() {
      if (introDone) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.lineWidth = 1;
      ctx.strokeStyle = 'rgba(167, 243, 208, 0.38)';

      for (let i = 0; i < drops.length; i++) {
        const d = drops[i];
        ctx.beginPath();
        ctx.moveTo(d.x, d.y);
        ctx.lineTo(d.x + d.l * d.xs, d.y + d.l);
        ctx.stroke();

        d.x += d.xs;
        d.y += d.ys;
        if (d.y > canvas.height) {
          d.y = -20;
          d.x = Math.random() * canvas.width;
        }
      }
      rainAnimId = requestAnimationFrame(drawRain);
    }
    drawRain();
  }

  // 1B. 🧊 Bento Dashboard — Live Lockscreen Clock Updater
  function updateBentoIntroClock() {
    const clockEl = document.getElementById('bento-intro-clock');
    const dateEl = document.getElementById('bento-intro-date');
    if (!clockEl && !dateEl) return;

    const now = new Date();
    try {
      if (clockEl) {
        clockEl.textContent = now.toLocaleTimeString('en-GB', {
          timeZone: 'Asia/Ho_Chi_Minh',
          hour12: false,
          hour: '2-digit',
          minute: '2-digit'
        });
      }
      if (dateEl) {
        const parts = new Intl.DateTimeFormat('vi-VN', {
          timeZone: 'Asia/Ho_Chi_Minh',
          weekday: 'long',
          day: '2-digit',
          month: '2-digit'
        }).format(now);
        dateEl.textContent = `${parts.toUpperCase()} • UTC+7 HO CHI MINH`;
      }
    } catch (_) {
      if (clockEl) {
        clockEl.textContent = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      }
    }
  }

  // 2. 🎬 Play Active Layout Intro Sequence
  function playActiveIntro() {
    if (!activeIntro) {
      revealMainSite(true);
      return;
    }
    introDone = false;
    activeIntro.classList.remove('done');

    // A) OG Version — Shinkai Poem Sequence
    if (shinkaiIntro) {
      ['s-badge', 'sl-0', 'sl-1', 'sl-2', 'sl-3', 's-author'].forEach((id) => {
        const el = document.getElementById(id);
        if (el) el.classList.remove('revealed', 'visible');
      });

      timers.push(setTimeout(() => document.getElementById('s-badge')?.classList.add('visible'), 280));
      timers.push(setTimeout(() => document.getElementById('sl-0')?.classList.add('revealed'), 850));
      timers.push(setTimeout(() => document.getElementById('sl-1')?.classList.add('revealed'), 1800));
      timers.push(setTimeout(() => document.getElementById('sl-2')?.classList.add('revealed'), 2750));
      timers.push(setTimeout(() => document.getElementById('sl-3')?.classList.add('revealed'), 3700));
      timers.push(setTimeout(() => document.getElementById('s-author')?.classList.add('visible'), 4500));
      return;
    }

    // B) Bento Dashboard — Spatial Glass Lockscreen Sequence
    if (bentoIntro) {
      updateBentoIntroClock();
      bentoClockInterval = setInterval(updateBentoIntroClock, 1000);

      timers.push(setTimeout(() => document.getElementById('bento-island')?.classList.add('visible'), 80));
      timers.push(setTimeout(() => document.getElementById('bento-lock-hero')?.classList.add('visible'), 180));
      timers.push(setTimeout(() => document.getElementById('bento-lock-card')?.classList.add('visible'), 300));
      timers.push(setTimeout(() => document.getElementById('bento-unlock-pill')?.classList.add('visible'), 430));
      return;
    }

    // C) Esports HUD — Rapid Tactical Calibration & Crosshair Lock-On
    if (esportsIntro) {
      const hudCard = document.getElementById('esp-intro-hud');
      const reticle = document.getElementById('esp-reticle');
      const pctEl = document.getElementById('esp-boot-pct');
      const barEl = document.getElementById('esp-boot-bar');
      const statusEl = document.getElementById('esp-boot-status');

      timers.push(setTimeout(() => hudCard?.classList.add('visible'), 60));

      const duration = 960;
      const start = performance.now();

      function stepCalibration(now) {
        if (introDone) return;
        const progress = Math.min(1, (now - start) / duration);
        // Smooth ease-out curve for tactical percentage readout
        const eased = 1 - Math.pow(1 - progress, 2.4);
        const pct = Math.round(eased * 100);

        if (pctEl) pctEl.textContent = `${pct}%`;
        if (barEl) barEl.style.width = `${pct}%`;

        if (pct >= 55 && reticle && !reticle.classList.contains('calibrated')) {
          reticle.classList.add('calibrated');
          if (statusEl) statusEl.textContent = 'CALIBRATING CROSSHAIR & FACEIT ELO...';
        }

        if (progress < 1) {
          espBootAnimId = requestAnimationFrame(stepCalibration);
        } else {
          if (statusEl) statusEl.textContent = 'ALL SYSTEMS LOCKED // MATCH READY';
          hudCard?.classList.add('ready');
        }
      }

      espBootAnimId = requestAnimationFrame(stepCalibration);
    }
  }

  // 3. ✨ Finish Intro & Transition to Main Layout
  function finishIntro(originX, originY) {
    if (introDone) return;
    introDone = true;

    timers.forEach((t) => clearTimeout(t));
    if (bentoClockInterval) clearInterval(bentoClockInterval);
    if (espBootAnimId) cancelAnimationFrame(espBootAnimId);
    document.removeEventListener('keydown', onIntroKeydown);

    // Unlock background audio synchronously inside user gesture
    triggerMusicOnce();

    const posX = typeof originX === 'number' ? originX : window.innerWidth / 2;
    const posY = typeof originY === 'number' ? originY : window.innerHeight / 2;

    if (skipBtn) {
      skipBtn.style.opacity = '0';
      skipBtn.style.transform = 'translateY(-4px)';
      setTimeout(() => {
        skipBtn.style.display = 'none';
      }, 360);
    }

    // A) OG Version Exit (Water Ripples + Poem Dispersion)
    if (shinkaiIntro) {
      ['', 'harmonic', 'echo'].forEach((cls, idx) => {
        setTimeout(() => {
          const wave = document.createElement('div');
          wave.className = cls ? `soundwave-ring ${cls}` : 'soundwave-ring';
          wave.style.left = `${posX}px`;
          wave.style.top = `${posY}px`;
          shinkaiIntro.appendChild(wave);
        }, idx * 140);
      });

      document.querySelectorAll('.s-line').forEach((l, idx) => {
        setTimeout(() => l.classList.add('soundwave-disperse'), idx * 60);
      });

      setTimeout(() => {
        shinkaiIntro.classList.add('done');
        revealMainSite(false);
      }, 180);

      setTimeout(() => {
        if (rainAnimId) cancelAnimationFrame(rainAnimId);
        shinkaiIntro.style.display = 'none';
      }, 1550);
      return;
    }

    // B) Bento Dashboard Exit (Dynamic Island Unlock + Glass Shockwave + Tile Spring)
    if (bentoIntro) {
      const island = document.getElementById('bento-island');
      const lockIcon = document.getElementById('bento-lock-icon');
      if (island) island.classList.add('unlocked');
      if (lockIcon) lockIcon.className = 'fa-solid fa-lock-open';

      const wave = document.createElement('div');
      wave.className = 'bento-unlock-wave';
      wave.style.left = `${posX}px`;
      wave.style.top = `${posY}px`;
      bentoIntro.appendChild(wave);

      setTimeout(() => {
        bentoIntro.classList.add('done');
        revealMainSite(false);
      }, 130);

      setTimeout(() => {
        bentoIntro.style.display = 'none';
      }, 1020);
      return;
    }

    // C) Esports HUD Exit (Target Lock Ping + Split Armored Shutters)
    if (esportsIntro) {
      const hudCard = document.getElementById('esp-intro-hud');
      const reticle = document.getElementById('esp-reticle');
      const pctEl = document.getElementById('esp-boot-pct');
      const barEl = document.getElementById('esp-boot-bar');
      const statusEl = document.getElementById('esp-boot-status');

      if (pctEl) pctEl.textContent = '100%';
      if (barEl) barEl.style.width = '100%';
      if (statusEl) statusEl.textContent = 'LOCKED ON // ENTERING ARENA';
      reticle?.classList.add('calibrated');
      hudCard?.classList.add('ready');

      const ping = document.createElement('div');
      ping.className = 'esp-lock-ping';
      ping.style.left = `${posX}px`;
      ping.style.top = `${posY}px`;
      esportsIntro.appendChild(ping);

      setTimeout(() => {
        esportsIntro.classList.add('done');
        revealMainSite(false);
      }, 90);

      setTimeout(() => {
        esportsIntro.style.display = 'none';
      }, 960);
    }
  }

  function revealMainSite(instant) {
    if (!instant) {
      triggerMusicOnce();
    }

    const activeTheme = localStorage.getItem('site-theme') || 'dark-glass';
    document.body.classList.add(activeTheme, 'allow-scroll', 'site-revealed');

    if (blurredBox) {
      if (instant || !shinkaiIntro) {
        blurredBox.style.opacity = '1';
        blurredBox.classList.add('theme-ready');
      } else {
        blurredBox.style.opacity = '0';
        blurredBox.style.transform = 'perspective(1000px) scale(0.96)';
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            blurredBox.classList.add('glass-awaken-pulse', 'theme-ready');
            blurredBox.style.transition = 'opacity 1.2s cubic-bezier(0.12, 0.8, 0.25, 1), transform 1.2s cubic-bezier(0.12, 0.8, 0.25, 1)';
            blurredBox.style.opacity = '1';
            blurredBox.style.transform = 'perspective(1000px) scale(1)';
            setTimeout(() => {
              blurredBox.classList.remove('glass-awaken-pulse');
              blurredBox.style.transition = '';
              blurredBox.style.transform = '';
            }, 1350);
          });
        });
      }
    }

    mainRevealItems.forEach((el) => {
      el.style.transition = instant ? 'none' : 'opacity 0.65s ease';
      el.style.opacity = '1';
    });

    // Staggered spring entrance for Bento tiles
    if (!instant && bentoIntro) {
      const bentoTargets = document.querySelectorAll('.bento-topbar, .bento-card');
      bentoTargets.forEach((tile, idx) => {
        tile.style.animationDelay = `${idx * 50}ms`;
        tile.classList.add('bento-stagger-enter');
        setTimeout(() => {
          tile.classList.remove('bento-stagger-enter');
          tile.style.animationDelay = '';
        }, 900 + idx * 50);
      });
    }

    // Staggered tactical snap-in for Esports HUD panels
    if (!instant && esportsIntro) {
      const espTargets = document.querySelectorAll('.esports-hud-bar, .esp-panel');
      espTargets.forEach((panel, idx) => {
        panel.style.animationDelay = `${100 + idx * 55}ms`;
        panel.classList.add('esp-stagger-enter');
        setTimeout(() => {
          panel.classList.remove('esp-stagger-enter');
          panel.style.animationDelay = '';
        }, 850 + idx * 55);
      });
    }

    gameBadges.forEach((badge, idx) => {
      setTimeout(() => {
        badge.style.transition = instant ? 'none' : 'opacity 0.75s ease, transform 0.45s ease';
        badge.style.opacity = '1';
      }, instant ? 0 : 120 + idx * 90);
    });

    initFooterClocks();
    initLenis();
    window.dispatchEvent(new CustomEvent('terminalDone'));
  }

  function onIntroKeydown(e) {
    if (introDone) return;
    if (e.code === 'Space' || e.code === 'Enter' || e.code === 'Escape') {
      e.preventDefault();
      finishIntro(window.innerWidth / 2, window.innerHeight / 2);
    }
  }

  if (shouldSkipIntro) {
    introDone = true;
    if (activeIntro) activeIntro.style.display = 'none';
    if (skipBtn) skipBtn.style.display = 'none';
    revealMainSite(true);
    // Start audio on first click anywhere since browser blocks autoplay on fresh navigation
    const unlockAudioOnce = () => {
      triggerMusicOnce();
      document.removeEventListener('click', unlockAudioOnce);
    };
    document.addEventListener('click', unlockAudioOnce, { once: true });
  } else if (activeIntro) {
    if (skipBtn) {
      skipBtn.addEventListener('click', (e) => finishIntro(e.clientX, e.clientY));
    }
    activeIntro.addEventListener('click', (e) => {
      if (!e.target.closest('#skip-button')) {
        finishIntro(e.clientX, e.clientY);
      }
    });
    document.addEventListener('keydown', onIntroKeydown);
    playActiveIntro();
  } else {
    revealMainSite(true);
  }

  // 4. 🕒 Live Clocks (Top HUD & Footer Timezone)
  function updateClock() {
    const clockEl = document.getElementById('clock-date');
    if (!clockEl) return;
    const now = new Date();
    let hours = now.getHours();
    const minutes = now.getMinutes();
    const seconds = now.getSeconds();
    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12 || 12;
    const time = `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')} ${ampm}`;
    const date = `${String(now.getDate()).padStart(2, '0')}/${String(now.getMonth() + 1).padStart(2, '0')}/${now.getFullYear()}`;
    clockEl.textContent = `${time}  •  ${date}`;
  }
  updateClock();
  setInterval(updateClock, 1000);

  function initFooterClocks() {
    const timeEls = document.querySelectorAll('#time-hcm, [data-live-hcm-time]');
    if (!timeEls.length) return;

    function tick() {
      const now = new Date();
      try {
        const formatted = now.toLocaleTimeString('en-US', {
          timeZone: 'Asia/Ho_Chi_Minh',
          hour12: false,
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit'
        });
        timeEls.forEach((el) => {
          el.textContent = formatted;
        });
      } catch (_) {}
    }
    tick();
    setInterval(tick, 1000);
  }

  // 5. 🚫 Prevent image dragging
  document.addEventListener('dragstart', (e) => {
    if (e.target.tagName === 'IMG') e.preventDefault();
  });

  // 6. 📜 Fade fixed side telemetry on desktop scroll
  window.addEventListener(
    'scroll',
    () => {
      if (window.innerWidth <= 1200) return;
      const fadeTargets = document.querySelectorAll('.game-stats-floating, #scroll-container');
      const scrolled = window.scrollY > 65;
      fadeTargets.forEach((el) => el.classList.toggle('scrolled-out', scrolled));
    },
    { passive: true }
  );

  // 7. 🖱️ Lenis Smooth Scroll + Custom Dot Scrollbar (OG Version only)
  function initLenis() {
    if (lenisInitialized || typeof Lenis === 'undefined') return;
    if (!shinkaiIntro && !document.querySelector('.dot-scrollbar')) return;
    lenisInitialized = true;

    const lenis = new Lenis({
      lerp: 0.1,
      smoothWheel: true,
      smoothTouch: false,
      normalizeWheel: true
    });

    const dotScrollbar = document.querySelector('.dot-scrollbar');
    const scrollbarDot = document.querySelector('.scrollbar-dot');
    let scrollTimeout;

    if (dotScrollbar) {
      dotScrollbar.classList.add('is-scrolling');
      scrollTimeout = setTimeout(() => dotScrollbar.classList.remove('is-scrolling'), 1400);
    }

    lenis.on('scroll', (e) => {
      if (dotScrollbar && scrollbarDot) {
        dotScrollbar.classList.add('is-scrolling');
        clearTimeout(scrollTimeout);
        scrollTimeout = setTimeout(() => dotScrollbar.classList.remove('is-scrolling'), 900);
        const pct = e.limit > 0 ? (e.scroll / e.limit) * 100 : 0;
        scrollbarDot.style.top = `${pct}%`;
      }
    });

    function raf(time) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);
  }

  // 8. 🎛️ Gear & CS2 Modal Controller (for Version 1)
  const gearModal = document.getElementById('gear-config-modal');
  if (gearModal) {
    document.querySelectorAll('[data-open-gear-modal]').forEach((btn) => {
      btn.addEventListener('click', () => {
        gearModal.classList.add('open');
        gearModal.setAttribute('aria-hidden', 'false');
      });
    });

    gearModal.addEventListener('click', (e) => {
      if (e.target === gearModal || e.target.closest('[data-close-gear-modal]')) {
        gearModal.classList.remove('open');
        gearModal.setAttribute('aria-hidden', 'true');
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && gearModal.classList.contains('open')) {
        gearModal.classList.remove('open');
        gearModal.setAttribute('aria-hidden', 'true');
      }
    });
  }

    // Theme toggle is handled globally by site-enhancements.js (window.applyColorMode)
    if (window.applyColorMode && window.getEffectiveColorMode) {
      window.applyColorMode(window.getEffectiveColorMode(), false, false);
    }
});
