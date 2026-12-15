(() => {
  const photos = [
    [19, 'Salotto e cucina, con il camino acceso'],
    [25, 'La penisola della cucina e la zona pranzo'],
    [23, 'La cucina attrezzata con piano di lavoro e pensili'],
    [17, 'Lampada a parete e scorcio del salotto'],
    [13, 'La lampada ad arco in ottone accanto al divano'],
    [16, 'Un calice di vino davanti al camino'],
    [18, 'Il fuoco acceso e il tavolino in ottone'],
    [24, 'Il giardino privato con tavolo e ulivi'],
    [11, 'Il disimpegno con applique e apertura sulla cucina'],
    [20, 'La luce del disimpegno e le tende del soggiorno'],
    [14, 'La scala in pietra illuminata'],
    [15, 'Dettaglio dei gradini in pietra e dei vasi'],
    [26, 'La camera matrimoniale con le luci accese'],
    [9, 'Vista della camera matrimoniale dalla soglia'],
    [10, 'Il letto e le tende della camera matrimoniale'],
    [27, 'La camera vista dalla lampada sul comò'],
    [30, 'Vista d’insieme della camera e della portafinestra'],
    [31, 'Il letto matrimoniale sotto le applique'],
    [7, 'La lampada e il comodino della camera'],
    [28, 'Dettaglio dell’applique accanto al letto'],
    [21, 'Il bagno con doccia, finestra e lavabo'],
    [12, 'Lavabo d’appoggio e doccia con piastrelle verdi'],
    [22, 'La doccia in vetro e il rivestimento verde'],
    [8, 'Finestra e finiture in pietra del bagno'],
    [29, 'Il bagno con doccia in vetro e tappeto verde']
  ];

  const gallery = document.querySelector('.gallery');
  const grid = gallery.querySelector('.gallery-grid');
  const dialog = document.querySelector('.photo-viewer');
  const filmstrip = dialog.querySelector('.viewer-filmstrip');
  const openAll = gallery.querySelector('.gallery-open');
  const featured = new Map([[19, 'Salotto'], [26, 'Camera'], [24, 'Giardino']]);
  const stage = dialog.querySelector('.viewer-stage');
  const image = stage.querySelector('img');
  const count = dialog.querySelector('.viewer-count');
  const caption = dialog.querySelector('.viewer-caption');
  const status = dialog.querySelector('.viewer-status');
  const close = dialog.querySelector('.viewer-close');
  const zoomIn = dialog.querySelector('[data-action="zoom-in"]');
  const zoomOut = dialog.querySelector('[data-action="zoom-out"]');
  const path = (id, preview = false) => `media/gallery/${id}${preview ? '-preview' : ''}.jpg`;

  let current = 0;
  let scale = 1;
  let x = 0;
  let y = 0;
  let drag;
  let opener;
  let hasImage = false;

  function draw() {
    const fit = hasImage ? Math.min(stage.clientWidth / image.naturalWidth, stage.clientHeight / image.naturalHeight) : 0;
    const width = image.naturalWidth * fit;
    const height = image.naturalHeight * fit;
    image.style.width = `${width}px`;
    image.style.height = `${height}px`;
    const limitX = Math.max(0, (width * scale - stage.clientWidth) / 2);
    const limitY = Math.max(0, (height * scale - stage.clientHeight) / 2);
    x = Math.max(-limitX, Math.min(limitX, x));
    y = Math.max(-limitY, Math.min(limitY, y));
    image.style.transform = `translate(${x}px, ${y}px) scale(${scale})`;
    stage.classList.toggle('is-zoomed', scale > 1);
    zoomIn.disabled = !hasImage || scale >= 4;
    zoomOut.disabled = !hasImage || scale <= 1;
  }

  function zoom(multiplier) {
    if (!hasImage) return;
    scale = Math.max(1, Math.min(4, scale * multiplier));
    draw();
  }

  function show(index) {
    current = (index + photos.length) % photos.length;
    const [id, label] = photos[current];
    scale = 1;
    x = y = 0;
    drag = undefined;
    hasImage = false;
    image.hidden = true;
    count.textContent = `${current + 1} / ${photos.length}`;
    caption.textContent = label;
    image.alt = label;
    status.textContent = 'Caricamento foto…';
    status.hidden = false;
    image.src = path(id);
    const previous = filmstrip.querySelector('[aria-current]');
    previous?.removeAttribute('aria-current');
    const active = filmstrip.children[current];
    active.setAttribute('aria-current', 'true');
    active.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    draw();
  }

  image.addEventListener('load', () => {
    hasImage = true;
    image.hidden = false;
    status.hidden = true;
    draw();
  });

  image.addEventListener('error', () => {
    status.textContent = 'Foto non disponibile.';
  });

  function openViewer(button, index) {
    opener = button;
    dialog.showModal();
    show(index);
  }

  function thumbnail(id, label) {
    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('aria-label', label);
    const preview = new Image();
    preview.alt = '';
    preview.loading = 'lazy';
    preview.decoding = 'async';
    preview.src = path(id, true);
    button.append(preview);
    return button;
  }

  photos.forEach(([id, label], index) => {
    const item = thumbnail(id, `Foto ${index + 1} · ${label}`);
    item.addEventListener('click', () => show(index));
    filmstrip.append(item);
  });

  for (const [id, label] of featured) {
    const index = photos.findIndex(photo => photo[0] === id);
    const button = thumbnail(id, `Apri foto · ${label}`);
    button.className = 'gallery-tile';
    const name = document.createElement('span');
    name.className = 'glass gallery-label';
    name.textContent = label;
    button.append(name);
    button.addEventListener('click', () => openViewer(button, index));
    grid.append(button);
  }

  openAll.addEventListener('click', () => openViewer(openAll, 0));
  gallery.hidden = false;

  close.addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => opener?.focus({ preventScroll: true }));
  dialog.querySelector('[data-action="previous"]').addEventListener('click', () => show(current - 1));
  dialog.querySelector('[data-action="next"]').addEventListener('click', () => show(current + 1));
  zoomIn.addEventListener('click', () => zoom(1.5));
  zoomOut.addEventListener('click', () => zoom(1 / 1.5));
  dialog.addEventListener('keydown', event => {
    const actions = {
      ArrowLeft: () => show(current - 1),
      ArrowRight: () => show(current + 1),
      '+': () => zoom(1.5),
      '-': () => zoom(1 / 1.5)
    };
    if (actions[event.key]) {
      event.preventDefault();
      actions[event.key]();
    }
  });

  stage.addEventListener('wheel', event => {
    if (event.ctrlKey) return;
    event.preventDefault();
    zoom(Math.exp(-Math.max(-80, Math.min(80, event.deltaY)) / 220));
  }, { passive: false });

  stage.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    drag = { id: event.pointerId, startX: event.clientX, startY: event.clientY, x, y };
    stage.setPointerCapture(event.pointerId);
  });
  stage.addEventListener('pointermove', event => {
    if (drag?.id !== event.pointerId || scale === 1) return;
    x = drag.x + event.clientX - drag.startX;
    y = drag.y + event.clientY - drag.startY;
    draw();
  });
  stage.addEventListener('pointerup', event => {
    if (drag?.id !== event.pointerId) return;
    const dx = event.clientX - drag.startX;
    const dy = event.clientY - drag.startY;
    drag = undefined;
    if (scale === 1 && Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) {
      show(current + (dx < 0 ? 1 : -1));
    }
  });
  stage.addEventListener('pointercancel', () => { drag = undefined; });
  stage.addEventListener('dblclick', () => zoom(scale > 1 ? 1 / scale : 2));
  new ResizeObserver(draw).observe(stage);
})();
