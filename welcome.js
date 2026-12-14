'use strict';
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
document.querySelectorAll('.experience').forEach(panel => {
  panel.addEventListener('pointermove', event => {
    if (reduceMotion.matches || !finePointer.matches) return;
    const bounds = panel.getBoundingClientRect();
    panel.style.setProperty('--px', `${(event.clientX - bounds.left - bounds.width / 2) * .012}px`);
    panel.style.setProperty('--py', `${(event.clientY - bounds.top - bounds.height / 2) * .012}px`);
  });
  panel.addEventListener('pointerleave', () => {
    panel.style.setProperty('--px', '0px');
    panel.style.setProperty('--py', '0px');
  });
});
