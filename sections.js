(() => {
  const panels = [...document.querySelectorAll('[data-stay-panel]')];
  const viewer = document.querySelector('.photo-viewer');
  let previousY = window.scrollY;
  let direction = 0;
  let settleTimer;

  function alignPanel() {
    if (motion.matches || viewer.open || direction === 0) return;
    if (panels[0].getBoundingClientRect().top > 0 ||
        panels.at(-1).getBoundingClientRect().bottom < innerHeight - 2) return;

    const nearby = panels.find(panel => {
      const top = panel.getBoundingClientRect().top;
      return top * direction > 2 && Math.abs(top) <= Math.min(96, innerHeight * .15);
    });
    if (!nearby) return;

    if (lenis) {
      lenis.scrollTo(nearby, { lerp: .12 });
    } else {
      nearby.scrollIntoView({ block: 'start', behavior: 'smooth' });
    }
  }

  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    if (y === previousY) return;
    direction = Math.sign(y - previousY);
    previousY = y;
    if (!('onscrollend' in document)) {
      clearTimeout(settleTimer);
      settleTimer = setTimeout(alignPanel, 150);
    }
  }, { passive: true });

  window.addEventListener('scrollend', alignPanel);
  document.addEventListener('scrollend', event => {
    if (event.target === document) alignPanel();
  });
})();
