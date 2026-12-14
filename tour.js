const tour = document.querySelector('.tour');
const stage = document.querySelector('.stage');
const canvas = document.querySelector('canvas');
const context = canvas.getContext('2d', { alpha: false });
const loader = document.querySelector('.loader');
const hero = document.querySelector('.hero');
const enter = document.querySelector('.enter');
const finale = document.querySelector('.finale');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const clips = ['approach', 'walk', 'so-chic'];
const framesPerClip = 240;
const timelineEnd = framesPerClip * clips.length - 1;
const frames = new Map();
const clamp = (value, max = 1) => Math.min(max, Math.max(0, value));

let captions = [];
let playhead;
let previousTarget;
let lastTime;
let direction = 1;
let previousIndex = -1;
let painted;
let paintedIndex = -1;
let lenis;
let activeLoads = 0;
let stageWidth = 0;
let stageHeight = 0;
let span = 1;

function load(index) {
  if (frames.has(index)) return frames.get(index).promise;
  const clip = clips[Math.floor(index / framesPerClip)];
  const number = String(index % framesPerClip + 1).padStart(4, '0');
  const entry = {};
  activeLoads++;
  entry.promise = new Promise((resolve) => {
    const image = new Image();
    image.decoding = 'async';
    image.onload = async () => {
      try {
        await image.decode();
        entry.image = image;
        resolve(image);
      } catch {
        resolve(null);
      }
    };
    const source = `frames/${clip}/frame_${number}`;
    image.onerror = () => {
      image.onerror = () => resolve(null);
      image.src = `${source}.jpg`;
    };
    image.src = `${source}.webp`;
  }).finally(() => activeLoads--);
  frames.set(index, entry);
  return entry.promise;
}

function drawImage(image, widthMix) {
  const horizontal = canvas.width / image.width;
  const vertical = canvas.height / image.height;
  const fill = Math.max(horizontal, vertical);
  const scale = fill + (Math.min(horizontal, vertical) - fill) * widthMix;
  const width = image.width * scale;
  const height = image.height * scale;
  context.drawImage(image, (canvas.width - width) / 2, (canvas.height - height) / 2, width, height);
}

function paint({ image, widthMix }) {
  if (widthMix > 0) {
    context.fillStyle = '#0b0b0c';
    context.fillRect(0, 0, canvas.width, canvas.height);
  }
  drawImage(image, widthMix);
  if (!canvas.hasAttribute('data-ready')) canvas.dataset.ready = '';
}

new ResizeObserver(() => {
  stageWidth = stage.clientWidth;
  stageHeight = stage.clientHeight;
  span = Math.max(1, tour.offsetHeight - stageHeight);
  const ratio = Math.min(devicePixelRatio, 2, 1920 / Math.max(stageWidth, stageHeight));
  canvas.width = Math.round(stageWidth * ratio);
  canvas.height = Math.round(stageHeight * ratio);
  context.imageSmoothingQuality = "medium";
  if (painted) paint(painted);
}).observe(stage);

function smoothstep(value) {
  const t = clamp(value);
  return t * t * (3 - 2 * t);
}

function update(time) {
  lenis?.raf(time);
  requestAnimationFrame(update);
  const bounds = tour.getBoundingClientRect();
  if (bounds.bottom <= 0 || bounds.top >= innerHeight) {
    lastTime = undefined;
    playhead = undefined;
    previousTarget = undefined;
    return;
  }
  const target = clamp(-bounds.top / span) * timelineEnd;
  const elapsed = Math.min(34, time - (lastTime ?? time));
  lastTime = time;
  // A single playhead keeps the same spatial route when the scroll direction changes.
  const distance = Math.abs(target - (playhead ?? target));
  const jumped = previousTarget !== undefined && Math.abs(target - previousTarget) > framesPerClip * .55;
  previousTarget = target;
  if (playhead === undefined || motion.matches || jumped || distance < .12) {
    playhead = target;
  } else {
    const response = 42 + Math.min(distance, 42);
    const step = distance * (1 - Math.exp(-elapsed / response));
    playhead += Math.sign(target - playhead) * Math.min(step, elapsed * .34);
  }
  const chapter = Math.min(clips.length - 1, Math.floor(playhead / framesPerClip));
  const local = playhead - chapter * framesPerClip;
  const progress = local / (framesPerClip - 1);
  const incoming = chapter * framesPerClip + (motion.matches
    ? [80, 99, 239][chapter]
    : Math.min(framesPerClip - 1, Math.round(local)));

  if (incoming !== previousIndex) direction = incoming < previousIndex ? -1 : 1;
  previousIndex = incoming;
  // Keep the frame under the playhead sharp, and warm the frames the gesture is moving toward.
  const offsets = motion.matches ? [0] : [0, 1, 2, -1, 3, 4, 6, 9, 13, 18, 24, -2, -5, -10, -20];
  for (const offset of offsets) {
    if (activeLoads >= 8) break;
    const index = incoming + offset * direction;
    if (index >= 0 && index <= timelineEnd) load(index);
  }

  let near;
  for (const [index, entry] of frames) {
    if (!entry.image || Math.floor(index / framesPerClip) !== chapter) continue;
    if (Math.abs(index - incoming) > 22) continue;
    // A late download must not send the camera backward during a forward gesture.
    if (!motion.matches && Math.floor(paintedIndex / framesPerClip) === chapter &&
        (index - paintedIndex) * direction < 0) continue;
    if ((index - incoming) * direction > 0) continue;
    if (near === undefined || Math.abs(index - incoming) < Math.abs(near - incoming)) near = index;
  }
  const visible = frames.get(near)?.image;
  let widthMix = 0;
  if (stageWidth < stageHeight) {
    if (chapter === 1) widthMix = smoothstep((progress - .1) / .13) * smoothstep((.71 - progress) / .12);
    if (chapter === 2) widthMix = smoothstep((progress - .055) / .075) * smoothstep((.325 - progress) / .055);
  }
  if (visible && (painted?.image !== visible || painted.widthMix !== widthMix)) {
    paintedIndex = near;
    painted = { image: visible, widthMix };
    paint(painted);
  }

  for (const [index, entry] of frames) {
    if (Math.abs(index - incoming) > 30 &&
        index % framesPerClip !== 0 && entry.image) frames.delete(index);
  }

  hero.style.opacity = clamp(1 - playhead / 116);
  enter.inert = playhead > 96;
  const finaleOpacity = smoothstep((playhead - (timelineEnd - 59)) / 35);
  finale.style.opacity = finaleOpacity;
  finale.inert = finaleOpacity < .9;
  const shownClip = clips[Math.floor(paintedIndex / framesPerClip)];
  const shownProgress = (paintedIndex % framesPerClip) / (framesPerClip - 1);
  for (const { element, clip, start, end } of captions) {
    element.style.opacity = shownClip === clip
      ? smoothstep(Math.min(shownProgress - start, end - shownProgress) / .04)
      : 0;
  }
}

function showCaptions(items) {
  const container = document.querySelector('.captions');
  captions = items.map(({ name, caption, cue }) => {
    const element = document.createElement('div');
    element.className = 'caption';
    element.setAttribute('aria-hidden', 'true');
    const title = document.createElement('span');
    title.textContent = name;
    const description = document.createElement('p');
    description.textContent = caption;
    element.append(title, description);
    container.append(element);
    return { element, ...cue };
  });
}

function syncMotion() {
  lenis?.destroy();
  lenis = !motion.matches && window.Lenis ? new window.Lenis({ lerp: .105, anchors: true }) : undefined;
}

async function start() {
  loader.hidden = false;
  const initial = [0, 1, 2, 3, 4, 5, 239, 240, 479, 480, 719];
  let settled = 0;
  const opening = await Promise.all(initial.map(async index => {
    const image = await load(index);
    const percentage = Math.round(++settled / initial.length * 100);
    loader.querySelector('progress').value = percentage;
    loader.querySelector('.percentage').textContent = `${percentage}%`;
    return image;
  }));
  loader.hidden = true;
  hero.dataset.ready = '';
  if (opening[0]) {
    paintedIndex = 0;
    painted = { image: opening[0], widthMix: 0 };
    paint(painted);
  }
  if (!window.Lenis) {
    await new Promise(resolve => {
      const fallback = document.createElement('script');
      fallback.src = 'vendor/lenis-1.3.11.min.js';
      fallback.onload = fallback.onerror = resolve;
      document.head.append(fallback);
    });
  }
  syncMotion();
  motion.addEventListener('change', syncMotion);
  requestAnimationFrame(update);
}

fetch('stay.json').then(response => {
  if (!response.ok) throw new Error('Didascalie non disponibili');
  return response.json();
}).then(showCaptions).catch(error => console.error(error));
start();
