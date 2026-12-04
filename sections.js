(() => {
  const panels = [...document.querySelectorAll('[data-stay-panel]')];
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const viewer = document.querySelector('.photo-viewer');
  let lastWheel = 0;
  let moving = false;
  let direction = 0;

  // Wheel gestures move by one editorial section. Touch keeps native snap scrolling.
  window.addEventListener('wheel', event => {
    if (reducedMotion.matches || viewer.open || event.ctrlKey ||
        Math.abs(event.deltaX) >= Math.abs(event.deltaY)) return;

    const nextDirection = Math.sign(event.deltaY);
    const now = performance.now();
    const sameGesture = now - lastWheel < 180 && direction === nextDirection;
    lastWheel = now;
    if (moving && sameGesture) {
      event.preventDefault();
      event.stopImmediatePropagation();
      return;
    }
    moving = false;

    const index = panels.findIndex(panel => {
      const rect = panel.getBoundingClientRect();
      return rect.top <= 4 && rect.bottom > 4;
    });
    const panel = panels[index];
    const next = panels[index + nextDirection];
    if (!panel || !next) return;
    const rect = panel.getBoundingClientRect();

    // On short viewports, let readers finish a section that exceeds one screen.
    if (rect.height > innerHeight + 8 &&
        (nextDirection > 0 ? rect.bottom > innerHeight + 8 : rect.top < -8)) return;

    event.preventDefault();
    event.stopImmediatePropagation();
    moving = true;
    direction = nextDirection;
    next.scrollIntoView({ block: 'start', behavior: 'smooth' });
  }, { capture: true, passive: false });
})();
