import { renderApprovedPosts } from './instagram.js';
import { createPhotoStage } from './photo-stage.js';
import { startScrollStory } from './scroll-animation.js';

const stage = document.querySelector('#persistent-stage');
const exploreLink = document.querySelector('.explore');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const status = { basket: 'checking', mushroom: 'checking', mode: 'loading', count: 0 };
let renderer;
let story;
let debug;
let progress = 0;
let phase = 'filled-basket';

function updateExploreLink() {
  exploreLink.hidden = window.scrollY > 0;
}

window.addEventListener('scroll', updateExploreLink, { passive: true });
window.addEventListener('pageshow', updateExploreLink);
updateExploreLink();

async function readData(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(url + ' HTTP ' + response.status);
  return response.json();
}

async function loadBrand() {
  const { logo } = await readData('data/brand.json');
  if (!logo) return;
  const image = new Image();
  image.src = logo;
  image.alt = 'Forest Fungi™';
  await image.decode();
  document.querySelectorAll('[data-brand]').forEach(brand => {
    const copy = image.cloneNode();
    if (brand.closest('#site-header')) {
      copy.alt = '';
      brand.prepend(copy);
    } else {
      brand.replaceChildren(copy);
    }
    brand.hidden = false;
  });
}

function report(value = progress, name = phase) {
  progress = value;
  phase = name;
  if (!debug) return;
  const canvas = document.querySelector('#mushroom-canvas');
  debug.value = [
    'Progress ' + value.toFixed(4) + ' · ' + name,
    'Mode ' + status.mode + (motion.matches ? ' · reduced motion' : ''),
    'Mushrooms ' + status.count,
    'Basket model ' + status.basket,
    'Mushroom model ' + status.mushroom,
    'Canvas ' + canvas.width + ' × ' + canvas.height + (canvas.hidden ? ' (inactive)' : ''),
    'Stage ' + stage.clientWidth + ' × ' + stage.clientHeight
  ].join('\n');
}

if (new URLSearchParams(location.search).get('debug') === '1') {
  const panel = document.createElement('aside');
  panel.className = 'story-debug';
  panel.setAttribute('aria-label', 'Scroll story diagnostics');
  debug = document.createElement('output');
  debug.setAttribute('aria-live', 'off');
  panel.append(debug);
  for (const percent of [0, 25, 50, 75, 100]) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = percent + '%';
    button.addEventListener('click', () => story?.seek(percent / 100));
    panel.append(button);
  }
  document.body.append(panel);
  report();
}

function useRenderer(next) {
  renderer?.dispose();
  renderer = next;
  document.documentElement.dataset.renderMode = next.mode;
  status.mode = next.mode;
  status.count = next.count;
  if (!story) {
    story = startScrollStory(value => renderer.draw(motion.matches ? 0 : value), report);
  } else {
    story.resize();
  }
}

async function usePhotography() {
  useRenderer(await createPhotoStage(stage));
}

async function initialize() {
  const paths = await readData('data/scene-assets.json');
  status.basket = paths.basket ? 'configured' : 'unavailable';
  status.mushroom = paths.mushroom ? 'configured' : 'unavailable';
  if (paths.basket && paths.mushroom && !motion.matches) {
    try {
      status.basket = status.mushroom = 'loading';
      report();
      const { createWebGLStage } = await import('./scene.js');
      useRenderer(await createWebGLStage(stage, paths, () => {
        status.basket = status.mushroom = 'loaded; WebGL context lost';
        usePhotography().catch(reportStageError);
      }));
      status.basket = status.mushroom = 'loaded';
      report();
      return;
    } catch (error) {
      status.basket = status.mushroom = 'WebGL setup failed';
      console.warn('Forest Fungi WebGL setup failed. Loading photographic layers.', error);
    }
  }
  await usePhotography();
}

function reportStageError(error) {
  status.mode = 'stage unavailable';
  report();
  console.error('Forest Fungi stage could not load.', error);
}

window.addEventListener('resize', () => story?.resize());
motion.addEventListener('change', () => story?.resize());
loadBrand().catch(error => console.warn('Forest Fungi logo could not load.', error));
renderApprovedPosts();
initialize().catch(reportStageError);
