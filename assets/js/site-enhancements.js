/**
 * Shared Site Data & Interactive Utilities for ThuysMao Portfolio
 * - CS2 Settings & Gaming Gear Data (dễ dàng chỉnh sửa tại đây cho cả 3 phiên bản)
 * - Discord-style Floating Tooltips
 * - Copy-to-Clipboard + Toast Notification
 * - Interactive CS2 Crosshair Mini-Renderer
 * - Quick Layout Switcher (Shinkai / Bento / Esports)
 */
(function () {
  'use strict';

  // ═══════════════════════════════════════════════════════════════
  // 1. CẤU HÌNH CS2 & GAMING GEAR (Chỉnh sửa thông số của bạn ở đây)
  // ═══════════════════════════════════════════════════════════════
  window.THUYSMAO_CONFIG = {
    cs2: {
      crosshairCode: 'cl_crosshair_drawoutline "0"; cl_crosshair_dynamic_maxdist_splitratio "0.4"; cl_crosshair_dynamic_splitalpha_innermod "1"; cl_crosshair_dynamic_splitalpha_outermod "0.5"; cl_crosshair_dynamic_spread_limit "186"; cl_crosshair_dynamic_splitdist "7"; cl_crosshair_t "0"; cl_crosshairalpha "255"; cl_crosshaircolor_b "255"; cl_crosshaircolor_g "236"; cl_crosshaircolor_r "0"; cl_crosshairdot "0"; cl_crosshairgap "1"; cl_crosshairsize "2"; cl_crosshairstyle "4"; cl_crosshairthickness "1"; cl_crosshair_recoil "0"; cl_crosshairoutline_r "0"; cl_crosshairoutline_g "0"; cl_crosshairoutline_b "0"; cl_crosshairoutline_a "255"; cl_ironsight_dot_scale "1"; cl_ironsight_usecrosshaircolor "0"',
      crosshairShareCode: 'CSBxyKWU2UPiLjop5TDkojtxWPatyvdFFqdtYCCazLvoie',
      sensitivity: '1.23',
      dpi: '800',
      edpi: '984',
      zoomSens: '1.00',
      hz: '1000 Hz',
      resolution: '1440×900',
      aspectRatio: '16:10',
      refreshRate: '240Hz',
      playtime: '>11,000 HRS',
      csgoHours: '>8,000 HRS',
      cs2Hours: '>3,000 HRS',
      viewmodel: 'viewmodel_offset_x 5; viewmodel_offset_y -2; viewmodel_offset_z -2; viewmodel_fov -100',
      launchOptions: '-novid -tickrate 128 -high +fps_max 0 -nojoy',
      crosshairVisual: {
        color: '#00ecff',
        rgb: '0, 236, 255',
        alpha: 255,
        style: 4,
        size: 2,
        gap: 1,
        thickness: 1,
        outline: 0,
        dot: false,
        tStyle: false,
        recoil: false
      }
    },
    gear: [
      { category: 'Mouse', name: 'Logitech G Pro X Superlight 2', icon: 'fa-solid fa-computer-mouse' },
      { category: 'Keyboard', name: 'Wooting 60HE+', icon: 'fa-regular fa-keyboard' },
      { category: 'Monitor', name: 'ZOWIE XL2546K 240Hz', icon: 'fa-solid fa-desktop' },
      { category: 'Earbuds', name: 'HyperX Cloud Earbuds II', icon: 'fa-solid fa-headphones' }
    ],
    badges: [
      { match: 'premium-tenure', label: 'Earned 4/13/26. 6 months: Gold' },
      { match: 'guild-booster', label: 'Server boosting since 11/23/26' },
      { match: 'streaming.png', label: 'Streaming' },
      { match: 'game-variety.png', label: 'Game Variety' },
      { match: 'game-time.png', label: 'Game Time' },
      { match: 'account-age.png', label: 'Account Age' },
      { match: 'hypesquad-brilliance', label: 'HypeSquad Brilliance' },
      { match: 'quest-completed', label: 'Completed a Quest' },
      { match: 'orb-profile-badge', label: 'Collected the Orb Profile Badge' }
    ]
  };

  // ═══════════════════════════════════════════════════════════════
  // 2. TOAST NOTIFICATION & COPY HELPER
  // ═══════════════════════════════════════════════════════════════
  let toastEl = null;
  let toastTimer = null;

  function ensureToast() {
    if (toastEl) return toastEl;
    toastEl = document.createElement('div');
    toastEl.id = 'tm-copy-toast';
    toastEl.setAttribute('role', 'status');
    toastEl.setAttribute('aria-live', 'polite');
    document.body.appendChild(toastEl);
    return toastEl;
  }

  window.showToast = function (message, iconClass = 'fa-solid fa-circle-check') {
    const el = ensureToast();
    el.innerHTML = `<i class="${iconClass}"></i><span>${message}</span>`;
    el.classList.add('visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.classList.remove('visible');
    }, 2200);
  };

  window.copyToClipboard = async function (text, label = 'Nội dung', triggerBtn = null) {
    try {
      await navigator.clipboard.writeText(text);
    } catch (_) {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }

    if (triggerBtn) {
      triggerBtn.classList.add('copied');
      const prevHtml = triggerBtn.dataset.origHtml || triggerBtn.innerHTML;
      if (!triggerBtn.dataset.origHtml) triggerBtn.dataset.origHtml = prevHtml;
      triggerBtn.innerHTML = '<i class="fa-solid fa-check"></i> Copied';
      setTimeout(() => {
        triggerBtn.classList.remove('copied');
        triggerBtn.innerHTML = triggerBtn.dataset.origHtml;
      }, 1600);
    }

    window.showToast(`Đã sao chép ${label}!`);
  };

  // ═══════════════════════════════════════════════════════════════
  // 3. DISCORD-STYLE FLOATING TOOLTIP ENGINE
  // ═══════════════════════════════════════════════════════════════
  function initDiscordTooltips() {
    let tooltip = document.getElementById('tm-discord-tooltip');
    if (!tooltip) {
      tooltip = document.createElement('div');
      tooltip.id = 'tm-discord-tooltip';
      document.body.appendChild(tooltip);
    }

    // Tự động gán data-tooltip cho các huy hiệu Discord dựa theo tên file
    document.querySelectorAll('.badges-container img').forEach((img) => {
      if (img.dataset.tooltip) return;
      const src = img.getAttribute('src') || '';
      const found = window.THUYSMAO_CONFIG.badges.find((b) => src.includes(b.match));
      img.dataset.tooltip = found ? found.label : (img.getAttribute('alt') || 'Discord Badge');
      img.removeAttribute('title');
    });

    let activeTarget = null;

    function positionTooltip(target) {
      const rect = target.getBoundingClientRect();
      const tipRect = tooltip.getBoundingClientRect();
      let left = rect.left + rect.width / 2 - tipRect.width / 2;
      let top = rect.top - tipRect.height - 10;

      left = Math.max(8, Math.min(window.innerWidth - tipRect.width - 8, left));
      if (top < 8) {
        top = rect.bottom + 10;
        tooltip.classList.add('flip-bottom');
      } else {
        tooltip.classList.remove('flip-bottom');
      }

      tooltip.style.left = `${Math.round(left)}px`;
      tooltip.style.top = `${Math.round(top)}px`;
    }

    document.addEventListener('mouseover', (e) => {
      const target = e.target.closest('[data-tooltip]');
      if (!target) return;
      const text = target.getAttribute('data-tooltip');
      if (!text) return;

      activeTarget = target;
      tooltip.textContent = text;
      tooltip.classList.add('visible');
      positionTooltip(target);
    });

    document.addEventListener('mouseout', (e) => {
      if (!activeTarget) return;
      const related = e.relatedTarget;
      if (related && activeTarget.contains(related)) return;
      if (e.target.closest('[data-tooltip]') === activeTarget) {
        activeTarget = null;
        tooltip.classList.remove('visible');
      }
    });

    window.addEventListener('scroll', () => {
      if (activeTarget) {
        activeTarget = null;
        tooltip.classList.remove('visible');
      }
    }, { passive: true });
  }

  // ═══════════════════════════════════════════════════════════════
  // 4. RENDER CONFIG & GEAR WIDGET CONTENT
  // ═══════════════════════════════════════════════════════════════
  function renderGearAndConfigContainers() {
    const cfg = window.THUYSMAO_CONFIG.cs2;
    const gear = window.THUYSMAO_CONFIG.gear;

    document.querySelectorAll('[data-render-cs2-config]').forEach((container) => {
      const variant = container.dataset.renderCs2Config || 'default';
      container.innerHTML = `
        <div class="tm-cfg-grid ${variant === 'compact' ? 'tm-cfg-compact' : ''}">
          <div class="tm-cfg-stats-row">
            <div class="tm-cfg-pill">
              <span class="tm-cfg-k">SENS / DPI</span>
              <strong class="tm-cfg-v">${cfg.sensitivity} <small>@ ${cfg.dpi}</small></strong>
            </div>
            <div class="tm-cfg-pill">
              <span class="tm-cfg-k">eDPI</span>
              <strong class="tm-cfg-v tm-accent">${cfg.edpi}</strong>
            </div>
            <div class="tm-cfg-pill">
              <span class="tm-cfg-k">RESOLUTION</span>
              <strong class="tm-cfg-v">${cfg.resolution}</strong>
            </div>
            <div class="tm-cfg-pill">
              <span class="tm-cfg-k">ASPECT / HZ</span>
              <strong class="tm-cfg-v">${cfg.aspectRatio} <small>• ${cfg.refreshRate}</small></strong>
            </div>
          </div>

          <div class="tm-copy-group">
            <div class="tm-copy-row">
              <div class="tm-crosshair-preview" aria-hidden="true">
                <span class="ch-line ch-top"></span>
                <span class="ch-line ch-bottom"></span>
                <span class="ch-line ch-left"></span>
                <span class="ch-line ch-right"></span>
              </div>
              <div class="tm-copy-meta">
                <span class="tm-copy-label">CS2 Crosshair (Cyan • Size 2 • Gap 1)</span>
                <code class="tm-copy-code">${cfg.crosshairCode}</code>
              </div>
              <button type="button" class="tm-copy-btn" data-copy-text='${cfg.crosshairCode.replace(/'/g, '&#39;')}' data-copy-label="CS2 Crosshair">
                <i class="fa-regular fa-copy"></i> Copy
              </button>
            </div>

            <div class="tm-copy-row">
              <div class="tm-copy-icon"><i class="fa-solid fa-eye"></i></div>
              <div class="tm-copy-meta">
                <span class="tm-copy-label">Viewmodel Commands</span>
                <code class="tm-copy-code">${cfg.viewmodel}</code>
              </div>
              <button type="button" class="tm-copy-btn" data-copy-text="${cfg.viewmodel}" data-copy-label="Viewmodel">
                <i class="fa-regular fa-copy"></i> Copy
              </button>
            </div>

            <div class="tm-copy-row">
              <div class="tm-copy-icon"><i class="fa-solid fa-terminal"></i></div>
              <div class="tm-copy-meta">
                <span class="tm-copy-label">Launch Options</span>
                <code class="tm-copy-code">${cfg.launchOptions}</code>
              </div>
              <button type="button" class="tm-copy-btn" data-copy-text="${cfg.launchOptions}" data-copy-label="Launch Options">
                <i class="fa-regular fa-copy"></i> Copy
              </button>
            </div>
          </div>

          <div class="tm-gear-list">
            ${gear.map((item) => `
              <div class="tm-gear-item">
                <i class="${item.icon}"></i>
                <div class="tm-gear-text">
                  <span class="tm-gear-cat">${item.category}</span>
                  <span class="tm-gear-name">${item.name}</span>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      `;
    });

    // Delegate copy button clicks
    document.body.addEventListener('click', (e) => {
      const copyBtn = e.target.closest('[data-copy-text]');
      if (!copyBtn) return;
      e.preventDefault();
      window.copyToClipboard(
        copyBtn.getAttribute('data-copy-text'),
        copyBtn.getAttribute('data-copy-label') || 'Thông số',
        copyBtn
      );
    });
  }

  // ═══════════════════════════════════════════════════════════════
  // 5. UNIFIED LIGHT / DARK THEME ENGINE + VERSION SWITCHER
  //    Default: Bento & Esports = 'light' | OG Version = 'dark'
  // ═══════════════════════════════════════════════════════════════
  function getCurrentLayoutKey() {
    const path = window.location.pathname.toLowerCase();
    if (path.includes('win98')) return 'win98';
    if (path.includes('bento')) return 'bento';
    if (path.includes('esports')) return 'esports';
    return 'og';
  }

  function getDefaultColorMode() {
    const layout = getCurrentLayoutKey();
    return layout === 'bento' || layout === 'esports' ? 'light' : 'dark';
  }

  function getSavedColorMode() {
    const key = `tm-theme-${getCurrentLayoutKey()}`;
    const saved = localStorage.getItem(key);
    if (saved === 'light' || saved === 'dark') return saved;
    return getDefaultColorMode();
  }

  window.getEffectiveColorMode = getSavedColorMode;

  window.applyColorMode = function (mode, showFeedback = false, persist = false) {
    const isLight = mode === 'light';
    document.documentElement.classList.toggle('light-mode', isLight);
    if (document.body) {
      document.body.classList.toggle('light-mode', isLight);
    }

    // Sync Shinkai footer theme with global mode
    const siteFooter = document.querySelector('.site-footer');
    if (siteFooter) {
      siteFooter.classList.toggle('dark-theme', !isLight);
    }

    // Update <meta name="theme-color">
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', isLight ? '#f1f5f9' : '#09090b');
    }

    // Update all theme toggle buttons & icons across all 3 layouts
    document.querySelectorAll('[data-toggle-color-mode], #theme-toggle-btn').forEach((btn) => {
      const icon = btn.querySelector('i');
      const label = btn.querySelector('[data-theme-label]');
      if (icon) {
        icon.className = isLight ? 'fa-solid fa-moon' : 'fa-solid fa-sun';
      }
      if (label) {
        label.textContent = isLight ? 'Tối' : 'Sáng';
      }
      btn.setAttribute(
        'data-tooltip',
        isLight ? 'Chuyển sang Giao diện Tối (Dark Mode)' : 'Chuyển sang Giao diện Sáng (Light Mode)'
      );
    });

    if (persist) {
      localStorage.setItem(`tm-theme-${getCurrentLayoutKey()}`, isLight ? 'light' : 'dark');
    }

    if (showFeedback && window.showToast) {
      window.showToast(
        isLight ? 'Đã chuyển sang Giao diện Sáng' : 'Đã chuyển sang Giao diện Tối',
        isLight ? 'fa-solid fa-sun' : 'fa-solid fa-moon'
      );
    }
  };

  window.toggleColorMode = function () {
    const next = document.body.classList.contains('light-mode') ? 'dark' : 'light';
    window.applyColorMode(next, true, true);
  };

  // Apply effective theme immediately before first paint if possible
  const initialIsLight = getSavedColorMode() === 'light';
  document.documentElement.classList.toggle('light-mode', initialIsLight);
  if (document.body) {
    document.body.classList.toggle('light-mode', initialIsLight);
  }

  function initVersionSwitcher() {
    const current = getCurrentLayoutKey();

    const bar = document.createElement('nav');
    bar.id = 'tm-version-switcher';
    bar.setAttribute('aria-label', 'Chuyển đổi phiên bản giao diện');
    bar.innerHTML = `
      <a href="./win98.html" class="tm-vs-item ${current === 'win98' ? 'active' : ''}" data-tooltip="Win98 Retro Desktop (Mặc định)">Win98</a>
      <a href="./index-bento.html" class="tm-vs-item ${current === 'bento' ? 'active' : ''}" data-tooltip="Modern Bento Dashboard">Bento</a>
      <a href="./index-esports.html" class="tm-vs-item ${current === 'esports' ? 'active' : ''}" data-tooltip="Pro Esports Telemetry HUD">Esports</a>
      <a href="./index.html?view=og" class="tm-vs-item ${current === 'og' ? 'active' : ''}" data-tooltip="Phiên bản gốc (Original)">OG Version</a>
    `;
    document.body.appendChild(bar);

    // Bind click delegation for all [data-toggle-color-mode] & #theme-toggle-btn
    document.body.addEventListener('click', (e) => {
      const toggleBtn = e.target.closest('[data-toggle-color-mode], #theme-toggle-btn');
      if (!toggleBtn) return;
      e.preventDefault();
      window.toggleColorMode();
    });

    window.applyColorMode(getSavedColorMode(), false);
  }

  // ═══════════════════════════════════════════════════════════════
  // 6. DISCORD CLAN CLICK HANDLER (Shared across all 3 versions)
  // ═══════════════════════════════════════════════════════════════
  function initClanClickHandler() {
    if (window.__tmClanBound) return;
    window.__tmClanBound = true;

    document.body.addEventListener('click', (e) => {
      const clanContainer = e.target.closest('#discord-clan-container');
      if (!clanContainer) return;

      const ripple = document.createElement('span');
      ripple.classList.add('clan-ripple');
      const rect = clanContainer.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height);
      Object.assign(ripple.style, {
        position: 'absolute',
        borderRadius: '50%',
        pointerEvents: 'none',
        width: `${size}px`,
        height: `${size}px`,
        left: `${e.clientX - rect.left - size / 2}px`,
        top: `${e.clientY - rect.top - size / 2}px`
      });
      clanContainer.appendChild(ripple);
      ripple.addEventListener('animationend', () => ripple.remove());
      setTimeout(() => ripple.remove(), 550);

      setTimeout(() => {
        window.open('https://discord.com/invite/nhatremeogiat', '_blank', 'noopener,noreferrer');
      }, 260);
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    renderGearAndConfigContainers();
    initDiscordTooltips();
    initVersionSwitcher();
    initClanClickHandler();
  });
})();
