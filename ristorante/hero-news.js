(() => {
  'use strict';
  const widget = document.querySelector('.hero-news');
  if (!widget) return;
  const track = widget.querySelector('.hero-news-track');
  const dots = widget.querySelector('.hero-news-dots');
  const counter = widget.querySelector('.hero-news-count');
  const status = widget.querySelector('[role="status"]');
  const previous = widget.querySelector('[data-news-previous]');
  const next = widget.querySelector('[data-news-next]');
  const pause = widget.querySelector('[data-news-pause]');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let slides = [], dotButtons = [], index = 0, signature = '';
  let timer, hovered = false, focusPaused = false, inView = false;
  let userPaused = reducedMotion.matches;
  const paths = { up:'M12 20V4M5 11l7-7 7 7', down:'M12 4v16M5 13l7 7 7-7', arrow:'M6 18 18 6M6 6h12v12', pause:'M9 5v14M15 5v14', play:'m9 5 10 7-10 7V5' };
  function icon(name) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    for (const [key,value] of Object.entries({class:'site-icon',width:'24',height:'24',viewBox:'0 0 24 24',fill:'none',stroke:'currentColor','stroke-width':'1.35','stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':'true',focusable:'false'})) svg.setAttribute(key,value);
    const path = document.createElementNS(svg.namespaceURI,'path');
    path.setAttribute('d',paths[name]); svg.append(path); return svg;
  }
  previous.append(icon('up')); next.append(icon('down'));
  function updatePauseButton() {
    const paused = userPaused || focusPaused;
    pause.replaceChildren(icon(paused ? 'play' : 'pause'));
    pause.setAttribute('aria-label', paused ? 'Riprendi scorrimento news' : 'Metti in pausa lo scorrimento news');
    pause.setAttribute('aria-pressed',String(paused));
  }
  function syncTimer() {
    clearTimeout(timer);
    if (!userPaused && !focusPaused && !hovered && inView && !document.hidden && slides.length > 1) {
      timer = setTimeout(() => go(index + 1),6500);
    }
    updatePauseButton();
  }
  function go(requested, manual = false, instant = false) {
    if (!slides.length) return;
    const wrapped = requested < 0 || requested >= slides.length;
    index = (requested + slides.length) % slides.length;
    widget.classList.toggle('is-instant',instant || wrapped || reducedMotion.matches);
    track.style.transform = `translateY(-${index * 100}%)`;
    slides.forEach((slide,i) => {
      const active = i === index;
      slide.inert = !active;
      slide.setAttribute('aria-hidden',String(!active));
      slide.querySelector('a').tabIndex = active ? 0 : -1;
      dotButtons[i].setAttribute('aria-current',String(active));
    });
    counter.textContent = `${String(index + 1).padStart(2,'0')} / ${String(slides.length).padStart(2,'0')}`;
    if (manual) status.textContent = `${slides[index].querySelector('h3').textContent}, notizia ${index + 1} di ${slides.length}`;
    syncTimer();
  }
  function sources() {
    return [...document.querySelectorAll('#novita .holiday-card, #novita .news-card')].filter(source => {
      const seasonal = source.closest('.holiday-news[data-expires]');
      if (!seasonal) return true;
      const expires = Date.parse(seasonal.dataset.expires);
      return !Number.isFinite(expires) || Date.now() < expires;
    });
  }
  function refresh() {
    const items = sources();
    const nextSignature = items.map(source => source.href).join('|');
    if (signature === nextSignature) return;
    const activeHref = slides[index]?.querySelector('a').href;
    signature = nextSignature;
    track.replaceChildren(); dots.replaceChildren();
    slides = []; dotButtons = [];
    items.forEach((source,i) => {
      const holiday = source.classList.contains('holiday-card');
      const title = source.querySelector('h3').textContent.trim();
      const slide = document.createElement('article');
      slide.className = 'hero-news-slide' + (holiday ? ' is-holiday' : '') + (source.classList.contains('new-year') ? ' is-new-year' : '');
      slide.setAttribute('role','group');
      slide.setAttribute('aria-roledescription','diapositiva');
      slide.setAttribute('aria-label',`${i + 1} di ${items.length}`);
      const link = document.createElement('a'); link.className = 'hero-news-link'; link.href = source.href;
      const visual = document.createElement('div'); visual.className = 'hero-news-visual'; visual.setAttribute('aria-hidden','true');
      const date = source.querySelector('.holiday-date');
      if (date) visual.append(date.cloneNode(true));
      else {
        const sourceImage = source.querySelector('img');
        if (sourceImage) { const image = sourceImage.cloneNode(); image.alt = ''; image.loading = 'lazy'; visual.append(image); }
      }
      const heading = document.createElement('h3'); heading.className = 'hero-news-title'; heading.textContent = title;
      const description = document.createElement('p'); description.className = 'hero-news-description';
      description.textContent = holiday ? 'I menu delle feste, classico e vegan.' : source.querySelector('.eyebrow')?.textContent.trim() || 'Dal nostro mondo.';
      const action = document.createElement('span'); action.className = 'hero-news-action';
      const label = document.createElement('span'); label.textContent = holiday ? 'Scopri i menu' : 'Leggi la news'; action.append(label,icon('arrow'));
      link.append(visual,heading,description,action); slide.append(link); track.append(slide); slides.push(slide);
      const dot = document.createElement('button'); dot.type = 'button'; dot.className = 'hero-news-dot';
      dot.setAttribute('aria-label',`Vai alla news: ${title}`); dot.append(document.createElement('span'));
      dot.addEventListener('click',event => go(i,true,event.detail === 0)); dots.append(dot); dotButtons.push(dot);
    });
    widget.hidden = !slides.length;
    previous.disabled = next.disabled = pause.disabled = slides.length < 2;
    if (slides.length) go(Math.max(0,items.findIndex(source => source.href === activeHref)),false,true);
    else syncTimer();
  }
  previous.addEventListener('click',event => go(index - 1,true,event.detail === 0));
  next.addEventListener('click',event => go(index + 1,true,event.detail === 0));
  pause.addEventListener('click',() => { userPaused = !(userPaused || focusPaused); focusPaused = false; syncTimer(); });
  widget.addEventListener('pointerenter',event => { if (event.pointerType === 'mouse') { hovered = true; syncTimer(); } });
  widget.addEventListener('pointerleave',() => { hovered = false; syncTimer(); });
  widget.addEventListener('focusin',event => { if (event.target !== pause) { focusPaused = true; syncTimer(); } });
  widget.addEventListener('keydown',event => {
    if (event.key === 'ArrowUp' || event.key === 'ArrowDown') { event.preventDefault(); go(index + (event.key === 'ArrowDown' ? 1 : -1),true,true); }
  });
  document.addEventListener('visibilitychange',() => { refresh(); syncTimer(); });
  reducedMotion.addEventListener('change',() => { userPaused = reducedMotion.matches; syncTimer(); });
  const observer = new IntersectionObserver(entries => { inView = entries[0].isIntersecting; syncTimer(); },{threshold:.15});
  observer.observe(widget);
  refresh();
  setInterval(refresh,60000);
})();
