import { selectReviews } from './reviews-data.mjs';

const root = document.querySelector('.guest-reviews');
if (root) initReviews(root).catch(() => { root.hidden = true; });

async function initReviews(root) {
  const response = await fetch(new URL('./reviews.json', import.meta.url), { cache: 'no-cache' });
  if (!response.ok) throw new Error('Review data unavailable');
  const reviews = selectReviews((await response.json()).reviews);
  if (!reviews.length) return;
  const article = root.querySelector('.guest-review');
  const quote = root.querySelector('.guest-review-text');
  const author = root.querySelector('.guest-review-author');
  const date = root.querySelector('time');
  const rating = root.querySelector('.guest-review-rating');
  const more = root.querySelector('[data-review-more]');
  const count = root.querySelector('.guest-reviews-count');
  const dots = root.querySelector('.guest-reviews-dots');
  const pause = root.querySelector('[data-review-pause]');
  const status = root.querySelector('[role="status"]');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let index = 0, timer, visible = false, hovered = false, focused = false, expanded = false;
  let paused = motion.matches, animation;
  const formatDate = new Intl.DateTimeFormat('it-IT', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Rome' });

  function syncTimer() {
    clearTimeout(timer);
    const stopped = paused || hovered || focused || expanded || !visible || document.hidden;
    pause.setAttribute('aria-pressed', String(paused));
    pause.setAttribute('aria-label', paused ? 'Riprendi lo scorrimento delle recensioni' : 'Metti in pausa le recensioni');
    pause.querySelector('[data-pause-icon]').hidden = paused;
    pause.querySelector('[data-play-icon]').hidden = !paused;
    if (!stopped && reviews.length > 1) timer = setTimeout(() => show(index + 1), 9000);
  }

  function show(next, manual = false, instant = false) {
    index = (next + reviews.length) % reviews.length;
    const review = reviews[index];
    expanded = false;
    article.classList.remove('expanded');
    quote.textContent = review.text.trim();
    author.textContent = review.author.trim();
    date.dateTime = review.publishedAt;
    date.textContent = formatDate.format(new Date(review.publishedAt + 'T12:00:00Z'));
    rating.textContent = `${review.rating} / 5`;
    rating.setAttribute('aria-label', `${review.rating} stelle su 5`);
    more.hidden = review.text.length < 230;
    more.textContent = 'Leggi tutto';
    more.setAttribute('aria-expanded', 'false');
    article.classList.toggle('has-short-text', more.hidden);
    count.textContent = `${String(index + 1).padStart(2, '0')} / ${String(reviews.length).padStart(2, '0')}`;
    Array.from(dots.children).forEach((button, i) => button.setAttribute('aria-current', i === index ? 'true' : 'false'));
    if (manual) status.textContent = `Recensione ${index + 1} di ${reviews.length}: ${review.author}`;
    animation?.cancel();
    if (!motion.matches && !instant) animation = article.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'translateY(0)' }], { duration: 280, easing: 'ease-out' });
    syncTimer();
  }

  reviews.forEach((review, i) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('aria-label', `Vai alla recensione ${i + 1}: ${review.author}`);
    button.addEventListener('click', event => show(i, true, event.detail === 0));
    dots.append(button);
  });
  root.querySelector('[data-review-previous]').addEventListener('click', event => show(index - 1, true, event.detail === 0));
  root.querySelector('[data-review-next]').addEventListener('click', event => show(index + 1, true, event.detail === 0));
  pause.addEventListener('click', () => { paused = !paused; syncTimer(); });
  more.addEventListener('click', () => {
    expanded = !expanded;
    article.classList.toggle('expanded', expanded);
    more.textContent = expanded ? 'Riduci il testo' : 'Leggi tutto';
    more.setAttribute('aria-expanded', String(expanded));
    syncTimer();
  });
  root.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      show(index + (event.key === 'ArrowRight' ? 1 : -1), true, true);
    }
  });
  root.addEventListener('pointerenter', event => { if (event.pointerType === 'mouse') { hovered = true; syncTimer(); } });
  root.addEventListener('pointerleave', () => { hovered = false; syncTimer(); });
  root.addEventListener('focusin', () => { focused = true; syncTimer(); });
  root.addEventListener('focusout', event => { if (!root.contains(event.relatedTarget)) { focused = false; syncTimer(); } });
  document.addEventListener('visibilitychange', syncTimer);
  motion.addEventListener('change', () => { if (motion.matches) { paused = true; animation?.cancel(); } syncTimer(); });
  new IntersectionObserver(entries => { visible = entries[0].isIntersecting; syncTimer(); }, { threshold: .2 }).observe(root);
  root.hidden = false;
  show(0, false, true);
}
