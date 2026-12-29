const tour = document.querySelector('.tour');
const stage = document.querySelector('.stage');
const canvas = document.querySelector('canvas');
const context = canvas.getContext('2d', { alpha: false });
const loader = document.querySelector('.loader');
const hero = document.querySelector('.hero');
const enter = document.querySelector('.enter');
const finale = document.querySelector('.finale');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const touchTour = matchMedia('(pointer: coarse) and (max-width: 64rem)');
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

// Scroll positions map to source frames. Adjacent positions mark intentional cuts.
const towardBedroom = [[18, 18], [30, 31], [31, 38], [40, 53], [41, 68], [53, 82],
  [54, 109], [66, 123], [92, 156], [239, 239]];
const towardHall = [[18, 18], [31, 31], [32, 103], [66, 123], [92, 156], [239, 239]];

// Keep the bathroom on both legs of the mobile route and give it more scroll space.
const touchRoute = [[18, 18], [31, 31], [32, 38], [76, 68], [96, 82],
  [97, 109], [125, 145], [239, 239]];
const touchStops = [0, 80, 170, 290, 378, 452, 545, 610, 700, timelineEnd];

function sourceFrame(index) {
  const local = index - 2 * framesPerClip;
  if (local <= 18) return index;
  const route = touchTour.matches && !motion.matches
    ? touchRoute
    : direction > 0 ? towardBedroom : towardHall;
  const next = route.findIndex(([position]) => position >= local);
  const [start, first] = route[next - 1];
  const [end, last] = route[next];
  return 2 * framesPerClip + Math.round(first + (last - first) * (local - start) / (end - start));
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
  if (previousTarget !== undefined && Math.abs(target - previousTarget) > .12) {
    direction = Math.sign(target - previousTarget);
  }
  const distance = Math.abs(target - (playhead ?? target));
  const jumped = !touchTour.matches && previousTarget !== undefined && Math.abs(target - previousTarget) > framesPerClip * .55;
  previousTarget = target;
  if (playhead === undefined || motion.matches || jumped || distance < .12) {
    playhead = target;
  } else {
    const response = touchTour.matches ? 30 : 42 + Math.min(distance, 42);
    const step = distance * (1 - Math.exp(-elapsed / response));
    playhead += Math.sign(target - playhead) * Math.min(step, elapsed * .34);
  }
  const chapter = Math.min(clips.length - 1, Math.floor(playhead / framesPerClip));
  const local = playhead - chapter * framesPerClip;
  const position = chapter * framesPerClip + Math.min(framesPerClip - 1, Math.round(local));
  const incoming = motion.matches
    ? chapter * framesPerClip + [80, 99, 239][chapter]
    : sourceFrame(position);
  const progress = (incoming % framesPerClip) / (framesPerClip - 1);
  // Keep the frame under the playhead sharp, and warm the frames the gesture is moving toward.
  const offsets = motion.matches ? [0] : [0, 1, 2, -1, 3, 4, 6, 9, 13, 18, 24, -2, -5, -10, -20];
  for (const offset of offsets) {
    if (activeLoads >= 8) break;
    const index = position + offset * direction;
    if (index >= 0 && index <= timelineEnd) load(motion.matches ? incoming : sourceFrame(index));
  }

  let near = incoming;
  if (!motion.matches && !frames.get(incoming)?.image) {
    for (let offset = 1; offset <= 6; offset++) {
      const candidate = position - offset * direction;
      if (Math.floor(candidate / framesPerClip) !== chapter) break;
      const frame = sourceFrame(candidate);
      if (Math.abs(frame - incoming) > 22) break;
      if (frames.get(frame)?.image) {
        near = frame;
        break;
      }
    }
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

let swipeStart;
stage.addEventListener('touchstart', event => {
  swipeStart = touchTour.matches && !motion.matches && event.touches.length === 1
    ? event.touches[0] : undefined;
}, { passive: true });

stage.addEventListener('touchcancel', () => { swipeStart = undefined; }, { passive: true });

stage.addEventListener('touchend', event => {
  const start = swipeStart;
  swipeStart = undefined;
  if (!start || event.touches.length) return;
  const end = event.changedTouches[0];
  const delta = start.clientY - end.clientY;
  if (Math.abs(delta) < Math.max(24, Math.abs(start.clientX - end.clientX))) return;
  if (lenis?.isLocked) return;

  // A swipe advances to the next room instead of coasting across several.
  const position = clamp(-tour.getBoundingClientRect().top / span) * timelineEnd;
  const stop = delta > 0
    ? touchStops.find(frame => frame > position + 3) ?? timelineEnd
    : touchStops.findLast(frame => frame < position - 3) ?? 0;
  const y = stop === timelineEnd
    ? tour.getBoundingClientRect().bottom + scrollY
    : tour.getBoundingClientRect().top + scrollY + span * stop / timelineEnd;
  if (lenis) {
    lenis.scrollTo(y, { duration: .6, lock: true });
  } else {
    window.scrollTo({ top: y, behavior: 'smooth' });
  }
}, { passive: true });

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
