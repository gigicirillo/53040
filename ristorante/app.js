'use strict';
const toggle = document.querySelector('.nav-toggle');
const navigation = document.querySelector('#navigation');
function closeNavigation() {
  navigation.classList.remove('open');
  toggle.setAttribute('aria-expanded', 'false');
}
toggle.addEventListener('click', () => {
  const open = toggle.getAttribute('aria-expanded') !== 'true';
  toggle.setAttribute('aria-expanded', String(open));
  navigation.classList.toggle('open', open);
});
navigation.querySelectorAll('a').forEach(link => link.addEventListener('click', closeNavigation));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && navigation.classList.contains('open')) {
    closeNavigation();
    toggle.focus();
  }
});
const gallery = [...document.querySelectorAll('[data-photo]')];
const dialog = document.querySelector('.lightbox');
const largePhoto = document.querySelector('#large-photo');
const counter = document.querySelector('#photo-counter');
let currentPhoto = 0;
function showPhoto(index) {
  currentPhoto = (index + gallery.length) % gallery.length;
  const image = gallery[currentPhoto].querySelector('img');
  largePhoto.src = image.src;
  largePhoto.alt = image.alt;
  counter.textContent = `${currentPhoto + 1} / ${gallery.length}`;
}
gallery.forEach((button, index) => button.addEventListener('click', () => {
  showPhoto(index);
  dialog.showModal();
}));
if (dialog) {
  dialog.querySelector('.close-lightbox').addEventListener('click', () => dialog.close());
  dialog.querySelectorAll('[data-direction]').forEach(button => button.addEventListener('click', () => showPhoto(currentPhoto + Number(button.dataset.direction))));
  dialog.addEventListener('keydown', event => {
  if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
    event.preventDefault();
    showPhoto(currentPhoto + (event.key === 'ArrowRight' ? 1 : -1));
  }
  });
}
document.querySelector('#year').textContent = new Date().getFullYear();

// Seasonal news expires at midnight in Italy, independently of the visitor's timezone.
function updateSeasonalNews(now = Date.now()) {
  document.querySelectorAll('.holiday-news[data-expires]').forEach(section => {
    const expires = Date.parse(section.dataset.expires);
    section.hidden = Number.isFinite(expires) && now >= expires;
  });
}
updateSeasonalNews();
setInterval(updateSeasonalNews, 60000);
document.addEventListener('visibilitychange', () => updateSeasonalNews());
