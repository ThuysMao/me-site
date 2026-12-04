/**
 * Smooth 3D Tilt Controller (Zero Edge-Jitter Architecture):
 * - Hit-tests against untransformed 2D layout bounds (offsetLeft/offsetTop/offsetWidth/offsetHeight)
 *   with Schmitt-trigger hysteresis so 3D-rotated edges never oscillate in/out under the cursor.
 * - Uses a unified frame-rate-independent lerp damper for seamless transitions between
 *   mouse hover, rest, and idle auto-tilt without CSS transition conflicts.
 */
document.addEventListener('DOMContentLoaded', function () {
  const blurredBox = document.getElementById('blurred-box');
  if (!blurredBox || !blurredBox.classList.contains('tilt-element')) return;

  const MAX_HOVER_TILT = 11; // độ nghiêng tối đa khi di chuột
  const MAX_AUTO_TILT = 12;  // biên độ nghiêng tự động khi nghỉ
  const HYSTERESIS_PX = 10;  // vùng đệm chống nhấp nháy ngay sát viền thẻ

  let isHovering = false;
  let isAutoTilting = false;
  let siteReady = false;

  let curX = 0;
  let curY = 0;
  let curZ = 0;

  let targetX = 0;
  let targetY = 0;
  let targetZ = 0;

  let rafId = null;
  let lastFrameTime = 0;
  let autoStartTime = 0;
  let idleTimer = null;

  // Lấy tọa độ khung 2D gốc (không bị biến dạng bởi transform 3D rotateX/rotateY)
  function getUntransformedBounds() {
    const parent = blurredBox.offsetParent || blurredBox.parentElement;
    if (parent) {
      const pRect = parent.getBoundingClientRect();
      return {
        left: pRect.left + blurredBox.offsetLeft,
        top: pRect.top + blurredBox.offsetTop,
        width: blurredBox.offsetWidth,
        height: blurredBox.offsetHeight
      };
    }
    return blurredBox.getBoundingClientRect();
  }

  function applyTransformVars() {
    blurredBox.style.setProperty('--rotate-x', `${curX.toFixed(3)}deg`);
    blurredBox.style.setProperty('--rotate-y', `${curY.toFixed(3)}deg`);
    blurredBox.style.setProperty('--tilt-z', `${curZ.toFixed(2)}px`);
  }

  function ensureLoop() {
    if (!rafId) {
      lastFrameTime = performance.now();
      rafId = requestAnimationFrame(tick);
    }
  }

  function tick(now) {
    rafId = null;
    const dt = Math.min(0.05, Math.max(0.001, (now - lastFrameTime) / 1000));
    lastFrameTime = now;

    if (blurredBox.classList.contains('glass-awaken-pulse')) {
      rafId = requestAnimationFrame(tick);
      return;
    }

    if (isAutoTilting && !isHovering) {
      if (!autoStartTime) autoStartTime = now;
      const t = (now - autoStartTime) / 1000;
      const easeIn = Math.min(t / 3.5, 1);
      targetX = MAX_AUTO_TILT * easeIn * Math.sin(t * 0.35);
      targetY = MAX_AUTO_TILT * easeIn * Math.sin(t * 0.35 + 1.25);
      targetZ = 8 * easeIn;
    }

    const rate = isHovering ? 0.16 : 0.09;
    const alpha = 1 - Math.pow(1 - rate, dt * 60);

    curX += (targetX - curX) * alpha;
    curY += (targetY - curY) * alpha;
    curZ += (targetZ - curZ) * alpha;

    applyTransformVars();

    const settled =
      !isHovering &&
      !isAutoTilting &&
      Math.abs(curX - targetX) < 0.015 &&
      Math.abs(curY - targetY) < 0.015 &&
      Math.abs(curZ - targetZ) < 0.05;

    if (settled) {
      curX = 0;
      curY = 0;
      curZ = 0;
      applyTransformVars();
      return;
    }

    rafId = requestAnimationFrame(tick);
  }

  function scheduleAutoTilt() {
    if (idleTimer) clearTimeout(idleTimer);
    idleTimer = setTimeout(() => {
      if (!isHovering && siteReady && window.innerWidth > 768) {
        isAutoTilting = true;
        autoStartTime = 0;
        blurredBox.classList.add('auto-tilting');
        ensureLoop();
      }
    }, 3000);
  }

  function stopAutoTilt() {
    if (idleTimer) {
      clearTimeout(idleTimer);
      idleTimer = null;
    }
    isAutoTilting = false;
    autoStartTime = 0;
    blurredBox.classList.remove('auto-tilting');
  }

  function releaseHover() {
    if (!isHovering) return;
    isHovering = false;
    blurredBox.classList.remove('is-tilting');
    targetX = 0;
    targetY = 0;
    targetZ = 0;
    ensureLoop();
    scheduleAutoTilt();
  }

  window.addEventListener(
    'pointermove',
    (e) => {
      if (window.innerWidth <= 768 || e.pointerType === 'touch') return;
      if (document.getElementById('gear-config-modal')?.classList.contains('open')) {
        releaseHover();
        return;
      }

      const b = getUntransformedBounds();
      if (b.width <= 0 || b.height <= 0) return;

      const pad = isHovering ? HYSTERESIS_PX : 0;
      const inside =
        e.clientX >= b.left - pad &&
        e.clientX <= b.left + b.width + pad &&
        e.clientY >= b.top - pad &&
        e.clientY <= b.top + b.height + pad;

      if (inside) {
        if (!isHovering) {
          isHovering = true;
          stopAutoTilt();
          blurredBox.classList.add('is-tilting');
        }
        const cx = b.left + b.width / 2;
        const cy = b.top + b.height / 2;
        const nx = Math.max(-1, Math.min(1, (e.clientX - cx) / (b.width / 2)));
        const ny = Math.max(-1, Math.min(1, (cy - e.clientY) / (b.height / 2)));

        targetY = nx * MAX_HOVER_TILT;
        targetX = ny * MAX_HOVER_TILT;
        targetZ = 10;
        ensureLoop();
      } else if (isHovering) {
        releaseHover();
      }
    },
    { passive: true }
  );

  document.addEventListener('mouseleave', releaseHover);
  window.addEventListener('blur', releaseHover);

  window.addEventListener('terminalDone', () => {
    siteReady = true;
    scheduleAutoTilt();
  });
});
