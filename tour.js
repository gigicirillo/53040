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
const framesPerClip = 150;
const blendFrames = 9;
const clipStride = framesPerClip - blendFrames;
const timelineEnd = clipStride * (clips.length - 1) + framesPerClip - 1;
const frames = new Map();
const clamp = (value, max = 1) => Math.min(max, Math.max(0, value));

let captions = [];
let playhead;
let lastTime;
let direction = 1;
let previousIndex = -1;
let painted;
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
    image.onerror = () => resolve(null);
    image.src = `frames/${clip}/frame_${number}.jpg`;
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

function paint({ first, second, mix, widthMix }) {
  context.fillStyle = '#0b0b0c';
  context.fillRect(0, 0, canvas.width, canvas.height);
  drawImage(first, widthMix);
  if (second && mix > 0) {
    context.globalAlpha = mix;
    drawImage(second, widthMix);
    context.globalAlpha = 1;
  }
  canvas.dataset.ready = '';
}

new ResizeObserver(() => {
  stageWidth = stage.clientWidth;
  stageHeight = stage.clientHeight;
  span = Math.max(1, tour.offsetHeight - stageHeight);
  const ratio = Math.min(devicePixelRatio, 1.5);
  canvas.width = Math.round(stageWidth * ratio);
  canvas.height = Math.round(stageHeight * ratio);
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
    return;
  }
  const target = clamp(-bounds.top / span) * timelineEnd;
  const elapsed = Math.min(50, time - (lastTime ?? time));
  lastTime = time;
  // A single playhead keeps the same spatial route when the scroll direction changes.
  if (playhead === undefined || motion.matches || Math.abs(target - playhead) < .04) {
    playhead = target;
  } else {
    playhead += (target - playhead) * (1 - Math.exp(-elapsed / 28));
  }
  const chapter = Math.min(clips.length - 1, Math.floor(playhead / clipStride));
  const local = playhead - chapter * clipStride;
  const progress = local / (framesPerClip - 1);
  const incoming = chapter * framesPerClip + (motion.matches
    ? [50, 62, 149][chapter]
    : Math.floor(local));
  const hasOverlap = chapter > 0 && local < blendFrames && !motion.matches;
  const outgoing = hasOverlap ? incoming - blendFrames : incoming;
  const blend = hasOverlap ? smoothstep(local / blendFrames) : local - Math.floor(local);

  if (incoming !== previousIndex) direction = incoming < previousIndex ? -1 : 1;
  previousIndex = incoming;
  const neighbors = motion.matches ? [0] : [0, 1, -1, 2 * direction, 3 * direction, 5 * direction, 8 * direction, 12 * direction, -2, 2, -4, 4, -8, 8];
  const priorities = [...new Set([incoming, outgoing, ...neighbors.map(offset => incoming + offset)])];
  for (const index of priorities) {
    if (activeLoads >= 8) break;
    if (index >= 0 && index < clips.length * framesPerClip) load(index);
  }

  const near = priorities.find(index =>
    Math.floor(index / framesPerClip) === chapter && frames.get(index)?.image
  );
  const first = frames.get(outgoing)?.image;
  const second = frames.get(incoming)?.image;
  const following = !motion.matches && incoming % framesPerClip < framesPerClip - 1
    ? frames.get(incoming + 1)?.image
    : undefined;
  const fallback = frames.get(near)?.image;
  const visible = hasOverlap ? first ?? second ?? fallback : second ?? fallback;
  const widthMix = chapter === 1 && stageWidth < stageHeight
    ? smoothstep((progress - .1) / .13) * smoothstep((.71 - progress) / .12)
    : 0;
  if (visible) {
    const next = {
      first: visible,
      second: hasOverlap ? (first ? second : undefined) : (second ? following : undefined),
      mix: blend,
      widthMix
    };
    if (!painted || Object.keys(next).some(key => next[key] !== painted[key])) {
      painted = next;
      paint(painted);
    }
  }

  for (const [index, entry] of frames) {
    if (Math.abs(index - incoming) > 24 && Math.abs(index - outgoing) > 24 &&
        index % framesPerClip !== 0 && entry.image) frames.delete(index);
  }

  hero.style.opacity = clamp(1 - playhead / 90);
  enter.inert = playhead > 65;
  finale.style.opacity = smoothstep((playhead - (timelineEnd - 55)) / 24);
  const shownProgress = !motion.matches && near !== undefined
    ? (near % framesPerClip) / (framesPerClip - 1)
    : progress;
  for (const { element, start, end } of captions) {
    element.style.opacity = chapter === 1
      ? smoothstep(Math.min(shownProgress - start, end - shownProgress) / .07)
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
  const initial = [0, 1, 2, 3, 4, 5, 141, 150, 291, 300, 449];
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
  if (opening[0]) paint({ first: opening[0], widthMix: 0 });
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
