/**
 * Bento Dashboard Interactive Upgrades (assets/js/bento-upgrades.js)
 * - [1C] CS2 Live Crosshair Map Preview Popover (#00ECFF • 4 Maps • 2.4x Zoom • Free-Aim)
 * - [2A] Brushed-Silver Mechanical Stylus Tonearm (Groove Tracking)
 * - [2B] Real-Time Circular Audio Spectrum Visualizer (Web Audio API + Safe Fallback)
 * - [3A] Cursor Spotlight Iridescent Borders (Linear / VisionOS Style)
 * - [3C] Inline Frosted Glass Highlight Video Lightbox (Auto Music Pause/Resume + PiP)
 */
(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', () => {
    const audio = document.getElementById('myAudio');

    // ═════════════════════════════════════════════════════════════════════
    // 1. CS2 LIVE CROSSHAIR MAP PREVIEW POPOVER
    // ═════════════════════════════════════════════════════════════════════
    const CS2_MAPS = {
      mirage: { src: './assets/maps/mirage.webp', label: 'DE_MIRAGE • A RAMP PALACE' },
      dust2: { src: './assets/maps/dust2.webp', label: 'DE_DUST2 • GOOSE → CATWALK' },
      inferno: { src: './assets/maps/inferno.webp', label: 'DE_INFERNO • TOP BANANA' },
      ancient: { src: './assets/maps/ancient.webp', label: 'DE_ANCIENT • A MAIN / DONUT' }
    };

    Object.values(CS2_MAPS).forEach((m) => {
      const pre = new Image();
      pre.src = m.src;
    });

    const chPopover = document.getElementById('cs2-crosshair-popover');
    const chStageWrap = document.getElementById('cs2-ch-stage-wrap');
    const chMapImg = document.getElementById('cs2-ch-map-img');
    const chMapBadge = document.getElementById('cs2-ch-map-badge');
    const chCloseBtn = document.getElementById('cs2-ch-close-btn');
    let chHideTimer = null;
    let isChPinned = false;
    let activePreviewBtn = null;

    function selectCs2Map(mapKey) {
      const meta = CS2_MAPS[mapKey] || CS2_MAPS.mirage;
      if (chMapImg && chMapImg.getAttribute('src') !== meta.src) {
        chMapImg.style.opacity = '0.45';
        chMapImg.src = meta.src;
        requestAnimationFrame(() => {
          chMapImg.style.opacity = '1';
        });
      }
      if (chMapBadge) chMapBadge.textContent = meta.label;
      document.querySelectorAll('[data-cs2-map]').forEach((b) => {
        b.classList.toggle('active', b.getAttribute('data-cs2-map') === mapKey);
      });
    }

    function positionCrosshairPopover(anchorEl) {
      if (!chPopover || !anchorEl) return;
      const rect = anchorEl.getBoundingClientRect();
      const popW = chPopover.offsetWidth || 372;
      const popH = chPopover.offsetHeight || 318;

      let left = rect.left + rect.width / 2 - popW / 2;
      let top = rect.top - popH - 10;

      left = Math.max(12, Math.min(window.innerWidth - popW - 12, left));
      if (top < 12) {
        top = rect.bottom + 10;
      }

      chPopover.style.left = `${Math.round(left)}px`;
      chPopover.style.top = `${Math.round(top)}px`;
    }

    function openCrosshairPopover(anchorEl, pin = false) {
      if (!chPopover) return;
      clearTimeout(chHideTimer);
      if (pin) {
        isChPinned = true;
        activePreviewBtn?.classList.add('pinned');
      }
      const target = anchorEl || document.querySelector('.span-config .tm-copy-row');
      if (!target) return;
      positionCrosshairPopover(target);
      chPopover.classList.add('open');
    }

    function scheduleCloseCrosshairPopover() {
      if (isChPinned) return;
      clearTimeout(chHideTimer);
      chHideTimer = setTimeout(() => {
        if (!isChPinned) closeCrosshairPopover();
      }, 190);
    }

    function closeCrosshairPopover() {
      clearTimeout(chHideTimer);
      isChPinned = false;
      activePreviewBtn?.classList.remove('pinned');
      if (chPopover) chPopover.classList.remove('open');
    }

    if (chStageWrap) {
      chStageWrap.addEventListener('pointermove', (e) => {
        if (e.target.closest('.cs2-zoom-btn')) return;
        const r = chStageWrap.getBoundingClientRect();
        const xPct = Math.max(6, Math.min(94, ((e.clientX - r.left) / r.width) * 100));
        const yPct = Math.max(8, Math.min(92, ((e.clientY - r.top) / r.height) * 100));
        chStageWrap.classList.add('is-aiming');
        chStageWrap.style.setProperty('--ret-x', `${xPct.toFixed(2)}%`);
        chStageWrap.style.setProperty('--ret-y', `${yPct.toFixed(2)}%`);
      });

      chStageWrap.addEventListener('pointerleave', () => {
        chStageWrap.classList.remove('is-aiming');
        chStageWrap.style.setProperty('--ret-x', '50%');
        chStageWrap.style.setProperty('--ret-y', '50%');
      });
    }

    function bindCrosshairPreviewTriggers() {
      const crosshairPreviewBox = document.querySelector('.span-config .tm-crosshair-preview');
      const crosshairRow = crosshairPreviewBox ? crosshairPreviewBox.closest('.tm-copy-row') : null;
      const hintPill = document.getElementById('bento-ch-hint-pill');

      if (crosshairRow && !crosshairRow.querySelector('.tm-ch-preview-btn')) {
        const copyBtn = crosshairRow.querySelector('.tm-copy-btn');
        const previewBtn = document.createElement('button');
        previewBtn.type = 'button';
        previewBtn.className = 'tm-ch-preview-btn';
        previewBtn.innerHTML = '<i class="fa-solid fa-crosshairs"></i> Xem tâm';
        if (copyBtn) {
          crosshairRow.insertBefore(previewBtn, copyBtn);
        } else {
          crosshairRow.appendChild(previewBtn);
        }
        activePreviewBtn = previewBtn;

        previewBtn.addEventListener('click', (e) => {
          e.preventDefault();
          e.stopPropagation();
          if (chPopover?.classList.contains('open') && isChPinned) {
            closeCrosshairPopover();
          } else {
            openCrosshairPopover(crosshairRow, true);
          }
        });

        [crosshairPreviewBox, previewBtn, hintPill].forEach((el) => {
          if (!el) return;
          el.addEventListener('mouseenter', () => openCrosshairPopover(crosshairRow, false));
          el.addEventListener('mouseleave', scheduleCloseCrosshairPopover);
        });
      }

      if (chPopover) {
        chPopover.addEventListener('mouseenter', () => clearTimeout(chHideTimer));
        chPopover.addEventListener('mouseleave', scheduleCloseCrosshairPopover);
      }
    }

    bindCrosshairPreviewTriggers();

    chCloseBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      closeCrosshairPopover();
    });

    document.querySelectorAll('[data-cs2-map]').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectCs2Map(btn.getAttribute('data-cs2-map') || 'mirage');
      });
    });

    const zoomBtn = document.getElementById('cs2-zoom-btn');
    const zoomLabel = document.getElementById('cs2-zoom-label');
    if (zoomBtn && chStageWrap) {
      zoomBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const isZoomed = chStageWrap.classList.toggle('zoomed');
        zoomBtn.classList.toggle('active', isZoomed);
        const icon = zoomBtn.querySelector('i');
        if (icon) {
          icon.className = isZoomed
            ? 'fa-solid fa-magnifying-glass-minus'
            : 'fa-solid fa-magnifying-glass-plus';
        }
        if (zoomLabel) {
          zoomLabel.textContent = isZoomed ? 'Thu 1.0×' : 'Zoom 2.4×';
        }
      });
    }

    const popCopyCmdsBtn = document.getElementById('cs2-pop-copy-cmds');
    popCopyCmdsBtn?.addEventListener('click', () => {
      const cmds = window.THUYSMAO_CONFIG?.cs2?.crosshairCode || '';
      if (cmds && typeof window.copyToClipboard === 'function') {
        window.copyToClipboard(cmds, 'Lệnh tâm CS2', popCopyCmdsBtn);
      }
    });

    const popCopyCodeBtn = document.getElementById('cs2-pop-copy-code');
    popCopyCodeBtn?.addEventListener('click', () => {
      const shareCode = window.THUYSMAO_CONFIG?.cs2?.crosshairShareCode || '';
      if (shareCode && typeof window.copyToClipboard === 'function') {
        window.copyToClipboard(shareCode, 'CS2 Share Code', popCopyCodeBtn);
      }
    });

    // ═════════════════════════════════════════════════════════════════════
    // 2. MECHANICAL TONEARM + CIRCULAR WEB AUDIO SPECTRUM VISUALIZER
    // ═════════════════════════════════════════════════════════════════════
    const tonearmEl = document.getElementById('vinyl-tonearm');
    const vinylEl = document.getElementById('footer-vinyl');
    const visCanvas = document.getElementById('vinyl-visualizer');

    tonearmEl?.addEventListener('click', (e) => {
      e.stopPropagation();
      if (typeof window.toggleSiteMusic === 'function') {
        window.toggleSiteMusic(true);
      }
    });

    function syncTonearmAngle() {
      if (!tonearmEl) return;
      const isDiscSpinning = vinylEl?.classList.contains('playing') || (audio && !audio.paused);
      if (!isDiscSpinning) {
        tonearmEl.style.setProperty('--tonearm-deg', '-12deg');
        return;
      }
      let progress = 0.25;
      if (audio && !audio.paused && audio.duration && Number.isFinite(audio.duration)) {
        progress = Math.min(1, Math.max(0, audio.currentTime / audio.duration));
      }
      const deg = 11.5 + progress * 6.0;
      tonearmEl.style.setProperty('--tonearm-deg', `${deg.toFixed(2)}deg`);
    }

    let audioCtx = null;
    let analyser = null;
    let freqData = null;
    let visRafId = null;
    const isHttpOrigin = window.location.protocol === 'http:' || window.location.protocol === 'https:';

    function initWebAudioAnalyser() {
      if (!audio || analyser || !isHttpOrigin) return;
      try {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) return;
        audioCtx = new Ctx();
        analyser = audioCtx.createAnalyser();
        analyser.fftSize = 128;
        analyser.smoothingTimeConstant = 0.8;
        const source = audioCtx.createMediaElementSource(audio);
        source.connect(analyser);
        analyser.connect(audioCtx.destination);
        freqData = new Uint8Array(analyser.frequencyBinCount);
      } catch (_) {
        analyser = null;
      }
    }

    function syncVisualizerSize() {
      if (!visCanvas || !vinylEl) return;
      const discSize = vinylEl.offsetWidth || 136;
      const cssSize = discSize + 46;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      visCanvas.style.width = `${cssSize}px`;
      visCanvas.style.height = `${cssSize}px`;
      visCanvas.width = Math.round(cssSize * dpr);
      visCanvas.height = Math.round(cssSize * dpr);
    }

    if (vinylEl && window.ResizeObserver) {
      const ro = new ResizeObserver(syncVisualizerSize);
      ro.observe(vinylEl);
    }
    syncVisualizerSize();

    function renderVisualizerFrame(nowMs) {
      if (!visCanvas || !vinylEl) return;

      const localPlaying = Boolean(audio && !audio.paused);
      const spotifyPlaying = Boolean(window.footerMusicState?.spotifyActive);
      const active = (localPlaying || spotifyPlaying) && !document.hidden;

      const ctx = visCanvas.getContext('2d');
      const w = visCanvas.width;
      const h = visCanvas.height;
      ctx.clearRect(0, 0, w, h);

      if (!active) {
        visRafId = null;
        return;
      }

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cx = w / 2;
      const cy = h / 2;
      const discRadius = ((vinylEl.offsetWidth || 136) / 2) * dpr;
      const baseRadius = discRadius + 5 * dpr;
      const maxBarLen = 14.5 * dpr;
      const bars = 56;
      const isLight = document.body.classList.contains('light-mode');

      let hasLiveSignal = false;
      if (analyser && freqData && localPlaying) {
        analyser.getByteFrequencyData(freqData);
        for (let k = 0; k < 20; k++) {
          if (freqData[k] > 3) {
            hasLiveSignal = true;
            break;
          }
        }
      }

      const t = (nowMs || performance.now()) * 0.0045;
      const rawVol = audio && localPlaying ? Math.max(0.05, audio.volume) : 0.5;
      const gainBoost = Math.min(2.6, 0.72 / Math.pow(rawVol, 0.58));

      ctx.beginPath();
      ctx.arc(cx, cy, baseRadius, 0, Math.PI * 2);
      ctx.strokeStyle = isLight ? 'rgba(2, 132, 199, 0.18)' : 'rgba(56, 189, 248, 0.2)';
      ctx.lineWidth = 1.1 * dpr;
      ctx.stroke();

      const quarter = bars / 4;
      for (let i = 0; i < bars; i++) {
        const angle = (i / bars) * Math.PI * 2 - Math.PI / 2;
        let energy = 0;

        if (hasLiveSignal) {
          const qPos = i % quarter;
          const symIdx = Math.floor(i / quarter) % 2 === 0 ? qPos : quarter - 1 - qPos;
          const normPos = symIdx / Math.max(1, quarter - 1);
          const bin = Math.min(freqData.length - 1, Math.floor(normPos * 26) + 1);
          const eqLift = 1 + normPos * 1.15;
          const liveVal = ((freqData[bin] / 255) * gainBoost * eqLift) * 0.78;
          const ambient = 0.1 + 0.08 * Math.sin(t * 2.2 + i * 0.42);
          energy = Math.max(0.1, Math.min(1, liveVal * 0.85 + ambient));
        } else {
          const pulse =
            0.42 +
            0.28 * Math.sin(t * 2.1 + i * 0.35) +
            0.2 * Math.cos(t * 3.4 - i * 0.22) +
            0.1 * Math.sin(t * 5.3 + i * 0.7);
          energy = Math.max(0.1, Math.min(1, pulse * 0.88));
        }

        const len = Math.max(2.2 * dpr, energy * maxBarLen);
        const x1 = cx + Math.cos(angle) * baseRadius;
        const y1 = cy + Math.sin(angle) * baseRadius;
        const x2 = cx + Math.cos(angle) * (baseRadius + len);
        const y2 = cy + Math.sin(angle) * (baseRadius + len);

        const hueMix = (Math.sin(angle * 2 + t * 0.4) + 1) * 0.5;
        ctx.strokeStyle = isLight
          ? hueMix > 0.5
            ? `rgba(2, 132, 199, ${0.42 + energy * 0.52})`
            : `rgba(99, 102, 241, ${0.4 + energy * 0.52})`
          : hueMix > 0.5
            ? `rgba(56, 189, 248, ${0.45 + energy * 0.52})`
            : `rgba(244, 114, 182, ${0.42 + energy * 0.52})`;

        ctx.lineWidth = 2.2 * dpr;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      }

      visRafId = requestAnimationFrame(renderVisualizerFrame);
    }

    function ensureVisualizerLoop() {
      syncTonearmAngle();
      if (!visRafId) {
        visRafId = requestAnimationFrame(renderVisualizerFrame);
      }
    }

    if (audio) {
      audio.addEventListener('play', () => {
        initWebAudioAnalyser();
        if (audioCtx && audioCtx.state === 'suspended') {
          audioCtx.resume().catch(() => {});
        }
        ensureVisualizerLoop();
      });
      audio.addEventListener('pause', syncTonearmAngle);
      audio.addEventListener('timeupdate', syncTonearmAngle);
    }

    if (vinylEl && window.MutationObserver) {
      const mo = new MutationObserver(ensureVisualizerLoop);
      mo.observe(vinylEl, { attributes: true, attributeFilter: ['class'] });
    }

    // ═════════════════════════════════════════════════════════════════════
    // 3. CURSOR SPOTLIGHT IRIDESCENT BORDERS
    // ═════════════════════════════════════════════════════════════════════
    const bentoGrid = document.getElementById('bento-grid');
    if (bentoGrid) {
      const cards = Array.from(bentoGrid.querySelectorAll('.bento-card'));
      let cachedRects = [];
      let spotRaf = null;
      let lastPointerX = 0;
      let lastPointerY = 0;

      const refreshCardRects = () => {
        cachedRects = cards.map((card) => ({
          card,
          rect: card.getBoundingClientRect()
        }));
      };

      bentoGrid.addEventListener('pointerenter', () => {
        refreshCardRects();
        bentoGrid.classList.add('spotlight-active');
      });

      bentoGrid.addEventListener('pointerleave', () => {
        bentoGrid.classList.remove('spotlight-active');
      });

      window.addEventListener('resize', refreshCardRects, { passive: true });

      bentoGrid.addEventListener(
        'pointermove',
        (e) => {
          lastPointerX = e.clientX;
          lastPointerY = e.clientY;
          if (!cachedRects.length) refreshCardRects();
          if (!bentoGrid.classList.contains('spotlight-active')) {
            bentoGrid.classList.add('spotlight-active');
          }

          if (spotRaf) return;
          spotRaf = requestAnimationFrame(() => {
            spotRaf = null;
            for (let i = 0; i < cachedRects.length; i++) {
              const { card, rect } = cachedRects[i];
              card.style.setProperty('--spot-x', `${Math.round(lastPointerX - rect.left)}px`);
              card.style.setProperty('--spot-y', `${Math.round(lastPointerY - rect.top)}px`);
            }
          });
        },
        { passive: true }
      );
    }

    // ═════════════════════════════════════════════════════════════════════
    // 4. INLINE GLASS HIGHLIGHT VIDEO LIGHTBOX + SMART MUSIC PAUSE/RESUME
    // ═════════════════════════════════════════════════════════════════════
    const highlightTrigger = document.getElementById('highlight-clip-trigger');
    const videoModal = document.getElementById('highlight-video-modal');
    const modalVideo = document.getElementById('highlight-modal-video');
    const pipBtn = document.getElementById('tm-video-pip-btn');
    let resumeMusicAfterVideo = false;

    function openHighlightModal() {
      if (!videoModal || !modalVideo) return;
      resumeMusicAfterVideo = Boolean(audio && !audio.paused);
      if (resumeMusicAfterVideo) {
        audio.pause();
      }
      videoModal.classList.add('open');
      modalVideo.currentTime = 0;
      modalVideo.volume = 0.55;
      modalVideo.play().catch(() => {});
    }

    function closeHighlightModal() {
      if (!videoModal || !modalVideo) return;
      if (!videoModal.classList.contains('open')) return;
      videoModal.classList.remove('open');
      modalVideo.pause();
      if (resumeMusicAfterVideo && audio) {
        resumeMusicAfterVideo = false;
        audio.play().catch(() => {});
      }
    }

    highlightTrigger?.addEventListener('click', (e) => {
      e.preventDefault();
      openHighlightModal();
    });

    document.querySelectorAll('[data-close-video-modal]').forEach((el) => {
      el.addEventListener('click', closeHighlightModal);
    });

    if (pipBtn && modalVideo) {
      if (!document.pictureInPictureEnabled) {
        pipBtn.style.display = 'none';
      } else {
        pipBtn.addEventListener('click', async () => {
          try {
            if (document.pictureInPictureElement) {
              await document.exitPictureInPicture();
            } else {
              await modalVideo.requestPictureInPicture();
            }
          } catch (_) {}
        });
      }
    }

    document.addEventListener('click', (e) => {
      if (chPopover?.classList.contains('open')) {
        if (!chPopover.contains(e.target) && !e.target.closest('.tm-ch-preview-btn')) {
          closeCrosshairPopover();
        }
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeHighlightModal();
        closeCrosshairPopover();
      }
    });

    window.addEventListener(
      'resize',
      () => {
        if (chPopover?.classList.contains('open')) {
          positionCrosshairPopover(document.querySelector('.span-config .tm-copy-row'));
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
        ensureVisualizerLoop();
      }
    });

    ensureVisualizerLoop();
  });
})();
