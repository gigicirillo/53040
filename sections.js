(() => {
  const panels = [...document.querySelectorAll('[data-stay-panel]')];
  const viewer = document.querySelector('.photo-viewer');
  let previousY = window.scrollY;
  let direction = 0;
  let settledY = previousY;
  let settleTimer;

  const intro = panels[0];
  const introLink = document.querySelector('.finale-link');
  introLink.addEventListener('click', event => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

    event.preventDefault();
    // Handle this link here so Lenis and native fragment navigation cannot compete.
    event.stopPropagation();
    if (location.hash !== introLink.hash) history.pushState(null, '', introLink.hash);
    clearTimeout(settleTimer);
    const finish = () => {
      settledY = window.scrollY;
      intro.focus({ preventScroll: true });
    };
    if (lenis) {
      lenis.scrollTo(intro, { duration: .75, lock: true, force: true, onComplete: finish });
    } else {
      intro.scrollIntoView({ block: 'start', behavior: motion.matches ? 'instant' : 'smooth' });
      intro.focus({ preventScroll: true });
    }
  });

  function alignPanel() {
    const from = settledY;
    settledY = window.scrollY;
    if (motion.matches || viewer.open || direction === 0) return;

    const introBounds = intro.getBoundingClientRect();
    const introTop = introBounds.top + settledY;
    if (introBounds.top > 0 ||
        panels.at(-1).getBoundingClientRect().bottom < innerHeight - 2) return;

    // A scroll that lands exactly on a panel has already reached its destination.
    if (panels.some(panel => Math.abs(panel.getBoundingClientRect().top) <= 2)) return;

    // When the gesture carries out of the tour, give the introduction its own stop.
    const leavingTour = direction > 0 && from < introTop && from >= introTop - innerHeight * 1.65 &&
      introBounds.top < -2 && introBounds.bottom > -innerHeight * .3;
    const nearby = leavingTour ? intro : panels.find(panel => {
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
