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
const frames = new Map();
const clamp = (value, max = 1) => Math.min(max, Math.max(0, value));

let captions = [];
let requested = 0;
let painted = -1;
let lastFrame;
let lenis;
let activeLoads = 0;

function load(index) {
  if (frames.has(index)) return frames.get(index).promise;
  const clip = clips[Math.floor(index / framesPerClip)];
  const number = String(index % framesPerClip + 1).padStart(4, '0');
  const entry = {};
  activeLoads++;
  entry.promise = new Promise((resolve) => {
    const image = new Image();
    image.onload = () => {
      entry.image = image;
      resolve(image);
    };
    image.onerror = () => resolve(null);
    image.src = `frames/${clip}/frame_${number}.jpg`;
  }).finally(() => activeLoads--);
  frames.set(index, entry);
  return entry.promise;
}

function cover(image) {
  const scale = Math.max(canvas.width / image.width, canvas.height / image.height);
  const width = image.width * scale;
  const height = image.height * scale;
  context.drawImage(image, (canvas.width - width) / 2, (canvas.height - height) / 2, width, height);
  canvas.dataset.ready = "";
}

new ResizeObserver(() => {
  const ratio = Math.min(devicePixelRatio, 2);
  canvas.width = Math.round(stage.clientWidth * ratio);
  canvas.height = Math.round(stage.clientHeight * ratio);
  if (lastFrame) cover(lastFrame);
}).observe(stage);

function update(time) {
  lenis?.raf(time);
  const span = tour.offsetHeight - stage.offsetHeight;
  const position = clamp(-tour.getBoundingClientRect().top / Math.max(1, span)) * clips.length;
  const chapter = Math.min(clips.length - 1, Math.floor(position));
  const progress = position - chapter;
  requested = chapter * framesPerClip + (motion.matches ? 0 : Math.round(progress * (framesPerClip - 1)));

  const prefetch = [0, 1, -1, 2, -2, 4, -4, 8, -8, 12, -12];
  for (const offset of prefetch) {
    if (activeLoads >= 6) break;
    const index = requested + offset;
    if (index >= 0 && index < clips.length * framesPerClip) load(index);
  }

  const nearest = prefetch.map(offset => requested + offset).find(index =>
    Math.floor(index / framesPerClip) === chapter && frames.get(index)?.image
  );
  if (nearest !== undefined && painted !== nearest) {
    lastFrame = frames.get(nearest).image;
    cover(lastFrame);
    painted = nearest;
  }
  for (const index of frames.keys()) {
    if (Math.abs(index - requested) > 24 && index % framesPerClip !== 0) frames.delete(index);
  }

  hero.style.opacity = clamp(1 - position * 1.6);
  enter.inert = position > .45;
  finale.style.opacity = clamp((position - 2.64) / .16);
  const visibleClip = Math.floor(painted / framesPerClip);
  const visibleProgress = motion.matches ? progress : (painted % framesPerClip) / (framesPerClip - 1);
  for (const { element, start, end } of captions) {
    element.style.opacity = visibleClip === 1
      ? clamp(Math.min(visibleProgress - start, end - visibleProgress) / .06)
      : 0;
  }
  requestAnimationFrame(update);
}

function projectDetails(element, project) {
  const title = document.createElement('span');
  title.textContent = project.name;
  element.append(title);
  if (project.year) {
    const year = document.createElement('time');
    year.dateTime = String(project.year);
    year.textContent = project.year;
    element.append(year);
  }
  const description = document.createElement('p');
  description.textContent = project.outcome;
  element.append(description);
}

function showProjects(projects) {
  for (const project of projects) {
    const item = document.createElement('li');
    projectDetails(item, project);
    document.querySelector('.works-list').append(item);
  }
  captions = projects.filter(project => project.cue).map(project => {
    const element = document.createElement('div');
    element.className = 'caption';
    element.setAttribute('aria-hidden', 'true');
    projectDetails(element, {
      ...project,
      name: `53040 Boutique House · ${project.name}`,
      outcome: project.caption ?? project.outcome
    });
    document.querySelector('.captions').append(element);
    return { element, ...project.cue };
  });
}

function syncMotion() {
  lenis?.destroy();
  lenis = !motion.matches && window.Lenis ? new window.Lenis({ lerp: .085, anchors: true }) : undefined;
}

async function start() {
  loader.hidden = false;
  const initial = [0, 1, 2, 3, 150, 300];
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
  if (opening[0]) cover(opening[0]);
  syncMotion();
  motion.addEventListener('change', syncMotion);
  requestAnimationFrame(update);
}

fetch('stay.json').then(response => {
  if (!response.ok) throw new Error('Stay details unavailable');
  return response.json();
}).then(showProjects).catch(error => console.error(error));
start();
