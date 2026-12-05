/**
 * 🎯 ESPORTS TELEMETRY HUD — INTERACTIVE UPGRADES (assets/js/esports-upgrades.js)
 *  1. Tactical Chamfered CS2 Scope Popover (#00ECFF, 4 real maps, Zoom 2.4×) + Telemetry Sweep
 *  2. Tactical Audio Deck: 52-Bar Radar Spectrum, Carbon-Titanium Arm & 10-LED dB VU Meter
 *  3. 4-Corner Target Lock-On Brackets + Laser Border & Broadcast Replay Theater Modal
 */
(function () {
  'use strict';

  const CS2_MAPS = {
    mirage: { src: './assets/maps/mirage.webp', label: 'DE_MIRAGE // A RAMP PALACE' },
    dust2: { src: './assets/maps/dust2.webp', label: 'DE_DUST2 // GOOSE → CATWALK' },
    inferno: { src: './assets/maps/inferno.webp', label: 'DE_INFERNO // TOP BANANA' },
    ancient: { src: './assets/maps/ancient.webp', label: 'DE_ANCIENT // DONUT & A MAIN' }
  };

  document.addEventListener('DOMContentLoaded', () => {
    const audio = document.getElementById('myAudio');

    Object.values(CS2_MAPS).forEach((m) => {
      const img = new Image();
      img.src = m.src;
    });

    // ═════════════════════════════════════════════════════════════════════
    // 1. TACTICAL SCOPE CROSSHAIR HUD (#00ECFF) + TELEMETRY COUNTER SWEEP
    // ═════════════════════════════════════════════════════════════════════
    const chPopover = document.getElementById('esp-crosshair-popover');
    const scopeStage = document.getElementById('esp-scope-stage');
    const scopeMapImg = document.getElementById('esp-scope-map-img');
    const scopeBadge = document.getElementById('esp-scope-badge');
    let isScopePinned = false;
    let scopeBtnEl = null;
    let scopeHideTimer = null;

    function closeScopePopover() {
      chPopover?.classList.remove('open');
      isScopePinned = false;
      scopeBtnEl?.classList.remove('pinned');
    }

    function positionFloatingCard(cardEl, anchorEl) {
      if (!cardEl || !anchorEl) return;
      const rect = anchorEl.getBoundingClientRect();
      const cardW = cardEl.offsetWidth || 384;
      const cardH = cardEl.offsetHeight || 295;
      let left = rect.left + rect.width / 2 - cardW / 2;
      let top = rect.top - cardH - 10;
      left = Math.max(12, Math.min(window.innerWidth - cardW - 12, left));
      if (top < 12) top = rect.bottom + 10;
      cardEl.style.left = `${Math.round(left)}px`;
      cardEl.style.top = `${Math.round(top)}px`;
    }

    function openScopePopover(anchorEl, pin = false) {
      if (!chPopover) return;
      clearTimeout(scopeHideTimer);
      if (pin) {
        isScopePinned = true;
        scopeBtnEl?.classList.add('pinned');
      }
      const target = anchorEl || document.querySelector('.esp-config-panel .tm-copy-row');
      if (!target) return;
      positionFloatingCard(chPopover, target);
      chPopover.classList.add('open');
    }

    function scheduleCloseScope() {
      if (isScopePinned) return;
      clearTimeout(scopeHideTimer);
      scopeHideTimer = setTimeout(() => {
        if (!isScopePinned) chPopover?.classList.remove('open');
      }, 190);
    }

    const chPreviewBox = document.querySelector('.esp-config-panel .tm-crosshair-preview');
    const chRow = chPreviewBox ? chPreviewBox.closest('.tm-copy-row') : null;
    if (chRow && !chRow.querySelector('.esp-ch-scope-btn')) {
      const copyBtn = chRow.querySelector('.tm-copy-btn');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'esp-ch-scope-btn';
      btn.innerHTML = '<i class="fa-solid fa-crosshairs"></i> XEM TÂM';
      if (copyBtn) chRow.insertBefore(btn, copyBtn);
      else chRow.appendChild(btn);
      scopeBtnEl = btn;

      btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (chPopover?.classList.contains('open') && isScopePinned) {
          closeScopePopover();
        } else {
          openScopePopover(chRow, true);
        }
      });

      [chPreviewBox, btn].forEach((el) => {
        el?.addEventListener('mouseenter', () => openScopePopover(chRow, false));
        el?.addEventListener('mouseleave', scheduleCloseScope);
      });
    }

    chPopover?.addEventListener('mouseenter', () => clearTimeout(scopeHideTimer));
    chPopover?.addEventListener('mouseleave', scheduleCloseScope);

    if (scopeStage) {
      scopeStage.addEventListener('pointermove', (e) => {
        if (e.target.closest('.esp-scope-zoom')) return;
        const r = scopeStage.getBoundingClientRect();
        const x = Math.max(6, Math.min(94, ((e.clientX - r.left) / r.width) * 100));
        const y = Math.max(8, Math.min(92, ((e.clientY - r.top) / r.height) * 100));
        scopeStage.classList.add('is-aiming');
        scopeStage.style.setProperty('--ret-x', `${x.toFixed(2)}%`);
        scopeStage.style.setProperty('--ret-y', `${y.toFixed(2)}%`);
      });

      scopeStage.addEventListener('pointerleave', () => {
        scopeStage.classList.remove('is-aiming');
        scopeStage.style.setProperty('--ret-x', '50%');
        scopeStage.style.setProperty('--ret-y', '50%');
      });
    }

    document.querySelectorAll('[data-esp-map]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-esp-map') || 'mirage';
        const meta = CS2_MAPS[key] || CS2_MAPS.mirage;
        if (scopeMapImg && scopeMapImg.getAttribute('src') !== meta.src) {
          scopeMapImg.style.opacity = '0.45';
          scopeMapImg.src = meta.src;
          requestAnimationFrame(() => { scopeMapImg.style.opacity = '1'; });
        }
        if (scopeBadge) scopeBadge.textContent = meta.label;
        document.querySelectorAll('[data-esp-map]').forEach((b) => b.classList.toggle('active', b === btn));
      });
    });

    const scopeZoomBtn = document.getElementById('esp-scope-zoom');
    const scopeZoomLbl = document.getElementById('esp-scope-zoom-label');
    scopeZoomBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      const zoomed = scopeStage?.classList.toggle('zoomed');
      scopeZoomBtn.classList.toggle('active', Boolean(zoomed));
      const icon = scopeZoomBtn.querySelector('i');
      if (icon) {
        icon.className = zoomed
          ? 'fa-solid fa-magnifying-glass-minus'
          : 'fa-solid fa-magnifying-glass-plus';
      }
      if (scopeZoomLbl) scopeZoomLbl.textContent = zoomed ? 'THU 1.0×' : 'ZOOM 2.4×';
    });

    document.getElementById('esp-copy-ch-cmds')?.addEventListener('click', function () {
      const cmds = window.THUYSMAO_CONFIG?.cs2?.crosshairCode || '';
      if (cmds && window.copyToClipboard) window.copyToClipboard(cmds, 'Lệnh tâm CS2', this);
    });

    document.getElementById('esp-copy-ch-code')?.addEventListener('click', function () {
      const code = window.THUYSMAO_CONFIG?.cs2?.crosshairShareCode || '';
      if (code && window.copyToClipboard) window.copyToClipboard(code, 'CS2 Share Code', this);
    });

    document.querySelectorAll('[data-close-esp-pop]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        closeScopePopover();
      });
    });

    function runTelemetrySweep() {
      const eloEl = document.getElementById('esp-elo-num');
      const premEl = document.getElementById('esp-premier-num');
      const bars = document.querySelectorAll('.esp-bar-fill[data-bar-target]');

      bars.forEach((b) => {
        b.style.transition = 'none';
        b.style.width = '0%';
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            b.style.transition = 'width 0.95s cubic-bezier(0.22, 1, 0.36, 1)';
            b.style.width = b.getAttribute('data-bar-target') || '70%';
          });
        });
      });

      const start = performance.now();
      const dur = 920;
      function step(now) {
        const p = Math.min(1, (now - start) / dur);
        const ease = 1 - Math.pow(1 - p, 3);
        if (eloEl) eloEl.textContent = Math.round(2583 * ease).toLocaleString('en-US');
        if (premEl) {
          const val = Math.round(29037 * ease);
          const thousands = Math.floor(val / 1000);
          const rem = String(val % 1000).padStart(3, '0');
          premEl.innerHTML = val >= 1000 ? `${thousands}<small>,${rem}</small>` : `${val}`;
        }
        if (p < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    }

    if (document.body.classList.contains('site-revealed')) {
      runTelemetrySweep();
    } else {
      window.addEventListener('terminalDone', runTelemetrySweep, { once: true });
    }

    // ═════════════════════════════════════════════════════════════════════
    // 2. RADAR AUDIO SPECTRUM + CARBON-TITANIUM ARM + 10-LED dB VU METER
    // ═════════════════════════════════════════════════════════════════════
    const armEl = document.getElementById('esp-optical-arm');
    const vinylEl = document.getElementById('footer-vinyl');
    const radarCanvas = document.getElementById('esp-radar-visualizer');
    const vuSegments = Array.from(document.querySelectorAll('#esp-vu-bars i'));
    const vuDbEl = document.getElementById('esp-vu-db');

    armEl?.addEventListener('click', (e) => {
      e.stopPropagation();
      if (typeof window.toggleSiteMusic === 'function') window.toggleSiteMusic(true);
    });

    function syncOpticalArm() {
      if (!armEl) return;
      const playing = vinylEl?.classList.contains('playing') || (audio && !audio.paused);
      if (!playing) {
        armEl.style.setProperty('--tonearm-deg', '-12deg');
        return;
      }
      let prog = 0.25;
      if (audio && !audio.paused && audio.duration && Number.isFinite(audio.duration)) {
        prog = Math.min(1, Math.max(0, audio.currentTime / audio.duration));
      }
      armEl.style.setProperty('--tonearm-deg', `${(11.5 + prog * 6.0).toFixed(2)}deg`);
    }

    let audioCtx = null;
    let analyser = null;
    let freqData = null;
    let radarRaf = null;
    const isHttp = window.location.protocol === 'http:' || window.location.protocol === 'https:';

    function initAudioAnalyser() {
      if (!audio || analyser || !isHttp) return;
      try {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) return;
        audioCtx = new Ctx();
        analyser = audioCtx.createAnalyser();
        analyser.fftSize = 128;
        analyser.smoothingTimeConstant = 0.78;
        const src = audioCtx.createMediaElementSource(audio);
        src.connect(analyser);
        analyser.connect(audioCtx.destination);
        freqData = new Uint8Array(analyser.frequencyBinCount);
      } catch (_) {
        analyser = null;
      }
    }

    function syncRadarCanvasSize() {
      if (!radarCanvas || !vinylEl) return;
      const discW = vinylEl.offsetWidth || 120;
      const cssW = discW + 52;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      radarCanvas.style.width = `${cssW}px`;
      radarCanvas.style.height = `${cssW}px`;
      radarCanvas.width = Math.round(cssW * dpr);
      radarCanvas.height = Math.round(cssW * dpr);
    }

    if (vinylEl && window.ResizeObserver) {
      new ResizeObserver(syncRadarCanvasSize).observe(vinylEl);
    }
    syncRadarCanvasSize();

    function updateVuMeter(peakNorm) {
      const litCount = Math.round(peakNorm * vuSegments.length);
      vuSegments.forEach((seg, idx) => {
        seg.className = '';
        if (idx < litCount) {
          const zone = idx >= 8 ? 'lv-red' : idx >= 6 ? 'lv-amber' : 'lv-green';
          seg.classList.add('lit', zone);
        }
      });
      if (vuDbEl) {
        if (peakNorm <= 0.02) vuDbEl.textContent = 'STBY';
        else vuDbEl.textContent = `${(-18 + peakNorm * 17.4).toFixed(1)}dB`;
      }
    }

    function renderRadarFrame(nowMs) {
      if (!radarCanvas || !vinylEl) return;
      const localPlaying = Boolean(audio && !audio.paused);
      const spotifyPlaying = Boolean(window.footerMusicState?.spotifyActive);
      const active = (localPlaying || spotifyPlaying) && !document.hidden;

      const ctx = radarCanvas.getContext('2d');
      const w = radarCanvas.width;
      const h = radarCanvas.height;
      ctx.clearRect(0, 0, w, h);

      if (!active) {
        updateVuMeter(0);
        radarRaf = null;
        return;
      }

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cx = w / 2;
      const cy = h / 2;
      const discR = ((vinylEl.offsetWidth || 120) / 2) * dpr;
      const baseR = discR + 4.5 * dpr;
      const maxLen = 13.5 * dpr;
      const segments = 52;
      const isLight = document.body.classList.contains('light-mode');

      let hasSignal = false;
      if (analyser && freqData && localPlaying) {
        analyser.getByteFrequencyData(freqData);
        for (let k = 0; k < 20; k++) {
          if (freqData[k] > 3) {
            hasSignal = true;
            break;
          }
        }
      }

      const t = (nowMs || performance.now()) * 0.0046;
      const rawVol = audio && localPlaying ? Math.max(0.05, audio.volume) : 0.5;
      const gainBoost = Math.min(2.6, 0.72 / Math.pow(rawVol, 0.58));

      ctx.beginPath();
      ctx.arc(cx, cy, baseR, 0, Math.PI * 2);
      ctx.strokeStyle = isLight ? 'rgba(234, 88, 12, 0.2)' : 'rgba(255, 85, 0, 0.22)';
      ctx.lineWidth = 1 * dpr;
      ctx.stroke();

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-t * 0.12);
      ctx.setLineDash([3.5 * dpr, 5.5 * dpr]);
      ctx.beginPath();
      ctx.arc(0, 0, baseR + maxLen + 3.5 * dpr, 0, Math.PI * 2);
      ctx.strokeStyle = isLight ? 'rgba(15, 23, 42, 0.16)' : 'rgba(255, 85, 0, 0.24)';
      ctx.lineWidth = 1 * dpr;
      ctx.stroke();
      ctx.restore();

      let energySum = 0;
      const quarter = segments / 4;
      for (let i = 0; i < segments; i++) {
        const angle = (i / segments) * Math.PI * 2 - Math.PI / 2;
        let energy = 0;
        if (hasSignal) {
          const qPos = i % quarter;
          const symIdx = Math.floor(i / quarter) % 2 === 0 ? qPos : quarter - 1 - qPos;
          const normPos = symIdx / Math.max(1, quarter - 1);
          const bin = Math.min(freqData.length - 1, Math.floor(normPos * 26) + 1);
          const eqLift = 1 + normPos * 1.15;
          const liveVal = ((freqData[bin] / 255) * gainBoost * eqLift) * 0.78;
          const ambient = 0.1 + 0.08 * Math.sin(t * 2.3 + i * 0.45);
          energy = Math.max(0.1, Math.min(1, liveVal * 0.85 + ambient));
        } else {
          const synth =
            0.42 +
            0.28 * Math.sin(t * 2.3 + i * 0.36) +
            0.18 * Math.cos(t * 3.7 - i * 0.24) +
            0.1 * Math.sin(t * 5.8 + i * 0.75);
          energy = Math.max(0.1, Math.min(1, synth * 0.88));
        }

        energySum += energy;
        const len = Math.max(2 * dpr, energy * maxLen);
        const x1 = cx + Math.cos(angle) * baseR;
        const y1 = cy + Math.sin(angle) * baseR;
        const x2 = cx + Math.cos(angle) * (baseR + len);
        const y2 = cy + Math.sin(angle) * (baseR + len);

        ctx.strokeStyle =
          energy > 0.76
            ? isLight
              ? `rgba(220, 38, 38, ${0.65 + energy * 0.32})`
              : `rgba(235, 75, 75, ${0.7 + energy * 0.3})`
            : isLight
              ? `rgba(234, 88, 12, ${0.46 + energy * 0.48})`
              : `rgba(255, 85, 0, ${0.48 + energy * 0.5})`;
        ctx.lineWidth = 2 * dpr;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      }

      updateVuMeter(Math.min(1, (energySum / segments) * 1.35));
      radarRaf = requestAnimationFrame(renderRadarFrame);
    }

    function ensureRadarLoop() {
      syncOpticalArm();
      if (!radarRaf) {
        radarRaf = requestAnimationFrame(renderRadarFrame);
      }
    }

    if (audio) {
      audio.addEventListener('play', () => {
        initAudioAnalyser();
        if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
        ensureRadarLoop();
      });
      audio.addEventListener('pause', () => {
        syncOpticalArm();
        updateVuMeter(0);
      });
      audio.addEventListener('timeupdate', syncOpticalArm);
    }

    if (vinylEl && window.MutationObserver) {
      new MutationObserver(ensureRadarLoop).observe(vinylEl, { attributes: true, attributeFilter: ['class'] });
    }

    // ═════════════════════════════════════════════════════════════════════
    // 3. 4-CORNER TARGET LOCK-ON BRACKETS & BROADCAST REPLAY THEATER
    // ═════════════════════════════════════════════════════════════════════
    const arenaGrid = document.getElementById('esports-arena-grid');
    if (arenaGrid) {
      const panels = Array.from(arenaGrid.querySelectorAll('.esp-panel'));
      panels.forEach((panel) => {
        if (!panel.querySelector('.esp-lockon-overlay')) {
          const ov = document.createElement('div');
          ov.className = 'esp-lockon-overlay';
          ov.setAttribute('aria-hidden', 'true');
          ov.innerHTML = '<i class="c-tl"></i><i class="c-tr"></i><i class="c-bl"></i><i class="c-br"></i>';
          panel.appendChild(ov);
        }
      });

      let panelRects = [];
      let laserRaf = null;
      let px = 0;
      let py = 0;

      const cachePanels = () => {
        panelRects = panels.map((p) => ({
          ov: p.querySelector('.esp-lockon-overlay'),
          rect: p.getBoundingClientRect()
        }));
      };

      arenaGrid.addEventListener('pointerenter', () => {
        cachePanels();
        arenaGrid.classList.add('laser-active');
      });

      arenaGrid.addEventListener('pointerleave', () => {
        arenaGrid.classList.remove('laser-active');
      });

      window.addEventListener('resize', cachePanels, { passive: true });

      arenaGrid.addEventListener(
        'pointermove',
        (e) => {
          px = e.clientX;
          py = e.clientY;
          if (!panelRects.length) cachePanels();
          if (laserRaf) return;
          laserRaf = requestAnimationFrame(() => {
            laserRaf = null;
            for (let i = 0; i < panelRects.length; i++) {
              const { ov, rect } = panelRects[i];
              if (!ov) continue;
              ov.style.setProperty('--lx', `${Math.round(px - rect.left)}px`);
              ov.style.setProperty('--ly', `${Math.round(py - rect.top)}px`);
            }
          });
        },
        { passive: true }
      );
    }

    const replayTrigger = document.getElementById('esp-replay-trigger');
    const replayModal = document.getElementById('esp-replay-modal');
    const replayVideo = document.getElementById('esp-replay-video');
    const replayPip = document.getElementById('esp-replay-pip');
    let resumeMusicAfterReplay = false;

    function openReplayModal() {
      if (!replayModal || !replayVideo) return;
      closeScopePopover();
      resumeMusicAfterReplay = Boolean(audio && !audio.paused);
      if (resumeMusicAfterReplay) audio.pause();
      replayModal.classList.add('open');
      replayVideo.currentTime = 0;
      replayVideo.volume = 0.55;
      replayVideo.play().catch(() => {});
    }

    function closeReplayModal() {
      if (!replayModal || !replayVideo || !replayModal.classList.contains('open')) return;
      replayModal.classList.remove('open');
      replayVideo.pause();
      if (resumeMusicAfterReplay && audio) {
        resumeMusicAfterReplay = false;
        audio.play().catch(() => {});
      }
    }

    replayTrigger?.addEventListener('click', (e) => {
      e.preventDefault();
      openReplayModal();
    });

    document.querySelectorAll('[data-close-replay]').forEach((el) => {
      el.addEventListener('click', closeReplayModal);
    });

    if (replayPip && replayVideo) {
      if (!document.pictureInPictureEnabled) replayPip.style.display = 'none';
      else {
        replayPip.addEventListener('click', async () => {
          try {
            if (document.pictureInPictureElement) await document.exitPictureInPicture();
            else await replayVideo.requestPictureInPicture();
          } catch (_) {}
        });
      }
    }

    document.addEventListener('click', (e) => {
      if (!e.target.closest('.esp-pop-card') && !e.target.closest('.esp-ch-scope-btn')) {
        closeScopePopover();
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeReplayModal();
        closeScopePopover();
      }
    });

    window.addEventListener(
      'resize',
      () => {
        if (chPopover?.classList.contains('open')) {
          positionFloatingCard(chPopover, document.querySelector('.esp-config-panel .tm-copy-row'));
        }
      },
      { passive: true }
    );

    document.addEventListener('visibilitychange', () => {
      const npVid = document.getElementById('dc-nameplate-video');
      if (document.hidden) {
        npVid?.pause();
      } else {
        npVid?.play().catch(() => {});
        ensureRadarLoop();
      }
    });

    ensureRadarLoop();
  });
})();
