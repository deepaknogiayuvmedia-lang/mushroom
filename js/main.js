import { setupSmoothScroll } from './smooth-scroll.js';
import { setupAnimations } from './animations.js';
import { setupGrowth } from './growth-sequence.js';
import { renderMushrooms } from './mushroom-viewer.js';
import { renderInstagram } from './instagram.js';

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const root = document.documentElement;
root.classList.add('js');
if (!reduced && scrollY < 20 && !location.hash) {
  document.querySelector('.loader').classList.add('visible');
}
const smooth = setupSmoothScroll(reduced);

async function loadJson(path) {
  const response = await fetch(path);
  if (!response.ok) throw new Error('Could not load ' + path);
  return response.json();
}

const menuToggle = document.querySelector('.menu-toggle');
const menu = document.querySelector('#menu');
function setMenu(open) {
  menu.classList.toggle('open', open);
  document.body.classList.toggle('menu-open', open);
  menuToggle.setAttribute('aria-expanded', String(open));
  menuToggle.textContent = open ? 'Close' : 'Menu';
  if (open) smooth?.stop();
  else smooth?.start();
}
menuToggle.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
menu.addEventListener('click', event => {
  if (event.target.closest('a')) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.classList.contains('open')) {
    setMenu(false);
    menuToggle.focus();
  }
});
matchMedia('(min-width: 901px)').addEventListener('change', event => {
  if (event.matches && menu.classList.contains('open')) setMenu(false);
});

const stations = [
  ['Cultivation racks', 'Racks keep grow bags off the floor and leave room to inspect each batch.', 58, 45],
  ['Growing bags', 'Bags hold the substrate. Openings give the mushrooms space to fruit once the medium is colonized.', 80, 53],
  ['Ventilation', 'Fans exchange stale air for fresh air. Growers monitor airflow alongside humidity and temperature.', 19, 24],
  ['Clean access and harvest', 'Clear aisles leave room for cleaning, inspections and moving freshly harvested mushrooms to packing and cold storage.', 30, 75]
];
const hotspotRegion = document.querySelector('.hotspots');
stations.forEach(([name, description, x, y], index) => {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = '+';
  button.setAttribute('aria-label', name);
  button.setAttribute('aria-pressed', String(index === 0));
  button.style.setProperty('--x', x + '%');
  button.style.setProperty('--y', y + '%');
  button.addEventListener('click', () => {
    const active = hotspotRegion.querySelector('[aria-pressed="true"]');
    const previous = window.Flip?.getState([button, active].filter(Boolean));
    active?.setAttribute('aria-pressed', 'false');
    button.setAttribute('aria-pressed', 'true');
    document.querySelector('#farm-name').textContent = name;
    document.querySelector('#farm-description').textContent = description;
    if (!reduced && active !== button) {
      if (previous) window.Flip.from(previous, {duration: .25, ease: 'power1.out'});
      button.animate([{scale:'1'},{scale:'1.12'},{scale:'1'}], {duration:260});
    }
  });
  hotspotRegion.append(button);
});

const contact = document.querySelector('#contact-form');
const status = document.querySelector('#form-status');
const draft = document.querySelector('#message-draft');
const draftActions = document.querySelector('#draft-actions');
contact.addEventListener('submit', event => {
  event.preventDefault();
  if (!contact.reportValidity()) return;
  const fields = new FormData(contact);
  const read = key => fields.get(key)?.trim() || '';
  const invalid = ['name','city','subject','message'].find(key => !read(key));
  if (invalid) {
    status.textContent = 'Please enter ' + (invalid === 'message' ? 'a message.' : 'a ' + invalid + '.');
    contact.elements.namedItem(invalid).focus();
    return;
  }
  draft.value = [
    'Subject: ' + read('subject'), '', read('message'), '', read('name'),
    read('city'), read('email'), read('phone')
  ].filter((line, index) => line || index < 4).join('\n');
  draftActions.hidden = false;
  status.textContent = 'Draft ready to copy and send on Instagram.';
  draft.focus();
});
contact.addEventListener('input', event => {
  if (event.target === draft || draftActions.hidden) return;
  draftActions.hidden = true;
  status.textContent = '';
});
document.querySelector('#copy-draft').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(draft.value);
    status.textContent = 'Message copied.';
  } catch {
    draft.focus();
    draft.select();
    status.textContent = 'Draft selected. Use your device’s copy command.';
  }
});
document.querySelector('#privacy-open').addEventListener('click', () => document.querySelector('#privacy').showModal());
document.querySelector('#year').textContent = new Date().getFullYear();
window.lucide?.createIcons();

setupAnimations(reduced);
setupGrowth(reduced, smooth, loadJson);
loadJson('data/mushrooms.json').then(items => renderMushrooms(items, reduced, smooth)).catch(() => {
  document.querySelector('#species-track').textContent = 'The species guide could not be loaded. See the grower’s guide for learning resources.';
  document.querySelector('.species-controls').hidden = true;
});
loadJson('data/instagram-posts.json').then(renderInstagram).catch(() => {});
loadJson('data/brand.json').then(brand => {
  if (brand.logo) {
    const probe = new Image();
    probe.onload = () => document.querySelectorAll('[data-brand]').forEach(slot => {
      const logo = probe.cloneNode();
      logo.alt = brand.name;
      slot.replaceChildren(logo);
    });
    probe.src = brand.logo;
  }
  if (brand.founder?.approved && brand.founder.bio) {
    const bio = document.createElement('p');
    bio.textContent = brand.founder.bio;
    const target = document.querySelector('#founder-content');
    target.replaceChildren(bio);
    if (brand.founder.image) {
      const photo = new Image();
      photo.src = brand.founder.image;
      photo.alt = brand.founder.alt || 'Forest Fungi founder';
      photo.loading = 'lazy';
      target.prepend(photo);
    }
  }
}).catch(() => {});
