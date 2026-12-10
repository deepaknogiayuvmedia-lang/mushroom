function node(tag, text, className) {
  const element = document.createElement(tag);
  if (text) element.textContent = text;
  if (className) element.className = className;
  return element;
}

function specimenCard(species) {
  const card = node('article', '', 'specimen swiper-slide');
  card.style.setProperty('--specimen', species.color);
  if (species.image) {
    const figure = node('figure');
    const picture = node('img');
    picture.src = species.image;
    picture.alt = species.name;
    picture.loading = 'lazy';
    picture.decoding = 'async';
    const caption = node('figcaption');
    if (species.credit) {
      const source = node('a',species.credit.author,'text-link');
      source.href = species.credit.url;
      const license = node('a',species.credit.license,'text-link');
      license.href = species.credit.licenseUrl;
      caption.append('Photograph · ', source, ' · ', license);
    } else caption.textContent = 'Editorial illustration';
    figure.append(picture, caption);
    card.append(figure);
    if (species.model?.src) setupModel(figure, species.model);
  }
  const copy = node('div', '', 'specimen-copy');
  copy.append(node('h3', species.name), node('p', species.scientific, 'latin'), node('p', species.intro));
  const details = node('details');
  details.append(node('summary','Cultivation & uses'));
  const list = node('dl');
  for (const [label,key] of [['Method','method'],['Conditions','conditions'],['Harvest','harvest'],['Context','context']]) {
    list.append(node('dt', label), node('dd', species[key]));
  }
  const source = node('a','Read more','text-link');
  source.href = species.source;
  details.append(list, source);
  copy.append(details);
  card.append(copy);
  return card;
}

function setupModel(figure, model) {
  const button = node('button','View 3D specimen','button outline model-toggle');
  button.type = 'button';
  const status = node('p','','media-credit');
  status.setAttribute('role','status');
  figure.append(button, status);
  let dispose;
  button.addEventListener('click', async () => {
    if (dispose) {
      dispose();
      dispose = null;
      button.textContent = 'View 3D specimen';
      return;
    }
    button.disabled = true;
    try {
      const THREE = await import('three');
      const { GLTFLoader } = await import('three/addons/loaders/GLTFLoader.js');
      const renderer = new THREE.WebGLRenderer({antialias:true});
      const loader = new GLTFLoader();
      let draco;
      try {
        if (model.dracoDecoder) {
          const { DRACOLoader } = await import('three/addons/loaders/DRACOLoader.js');
          draco = new DRACOLoader().setDecoderPath(model.dracoDecoder);
          loader.setDRACOLoader(draco);
        }
        const {scene} = await loader.loadAsync(model.src);
        const bounds = new THREE.Box3().setFromObject(scene);
        const size = bounds.getSize(new THREE.Vector3());
        const extent = Math.max(size.x,size.y,size.z);
        if (!extent) throw new Error('Empty specimen');
        scene.position.sub(bounds.getCenter(new THREE.Vector3()));
        const stage = new THREE.Scene();
        stage.background = new THREE.Color('#18251b');
        stage.add(scene, new THREE.HemisphereLight('#fff3d7','#51604a',2.4));
        const lamp = new THREE.DirectionalLight('#ffe8b4', 3);
        lamp.position.set(2,4,3);
        stage.add(lamp);
        const camera = new THREE.PerspectiveCamera(36,1,.01,extent*20);
        camera.position.set(extent*.55,extent*.38,extent*2.15);
        camera.lookAt(0,0,0);
        renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));
        const picture = figure.querySelector('img');
        picture.hidden = true;
        figure.prepend(renderer.domElement);
        const draw = () => renderer.render(stage,camera);
        const observer = new ResizeObserver(() => {
          const width = figure.clientWidth;
          renderer.setSize(width, width / 1.54);
          camera.aspect = 1.54;
          camera.updateProjectionMatrix();
          draw();
        });
        observer.observe(figure);
        renderer.domElement.addEventListener('pointermove', event => {
          scene.rotation.y = (event.offsetX / renderer.domElement.clientWidth - .5) * 1.1;
          draw();
        });
        dispose = () => {
          observer.disconnect();
          renderer.domElement.remove();
          picture.hidden = false;
          scene.traverse(object => {
            object.geometry?.dispose();
            for (const material of [object.material].flat().filter(Boolean)) {
              Object.values(material).filter(value => value?.isTexture).forEach(texture => texture.dispose());
              material.dispose();
            }
          });
          renderer.dispose();
        };
        button.textContent = 'Show photograph';
        status.textContent = '';
      } catch (error) {
        renderer.dispose();
        throw error;
      } finally {
        draco?.dispose();
      }
    } catch {
      status.textContent = 'The 3D specimen could not be displayed.';
    } finally {
      button.disabled = false;
    }
  });
}

export function renderMushrooms(items, reduced, smooth) {
  const track = document.querySelector('#species-track');
  const previous = document.querySelector('[data-species-prev]');
  const next = document.querySelector('[data-species-next]');
  const status = document.querySelector('#species-status');
  const cards = items.map(specimenCard);
  track.replaceChildren(...cards);
  let pin = null;
  const carousel = track.parentElement;
  const mobile = matchMedia('(max-width: 680px)');
  let swiper;
  function syncSwiper() {
    if (mobile.matches && window.Swiper && !swiper) {
      carousel.classList.add('swiper');
      swiper = new window.Swiper(carousel, {cssMode:true,slidesPerView:'auto',spaceBetween:14,speed:reduced ? 0 : 320});
    } else if (!mobile.matches && swiper) {
      swiper.destroy(true,true);
      carousel.classList.remove('swiper');
      swiper = null;
    }
  }
  syncSwiper();
  mobile.addEventListener('change',syncSwiper);
  const maxScroll = () => track.scrollWidth - track.clientWidth;
  const cardOffset = card => Math.min(maxScroll(), card.offsetLeft - cards[0].offsetLeft);
  const update = () => {
    const left = track.scrollLeft;
    const distances = cards.map(card => Math.abs(cardOffset(card)-left));
    const index = left >= maxScroll()-1 ? cards.length - 1 : distances.indexOf(Math.min(...distances));
    const count = (index+1) + ' / ' + cards.length;
    if (status.value !== count) status.value = count;
    previous.disabled = left <= 1;
    next.disabled = left >= maxScroll()-1;
  };
  const scrollTo = position => {
    if (pin?.isActive && maxScroll() > 0) {
      const y = pin.start + position / maxScroll() * (pin.end - pin.start);
      if (smooth) smooth.scrollTo(y, {immediate:true});
      else window.scrollTo(0,y);
    } else track.scrollTo({left:position, behavior:reduced ? 'instant' : 'smooth'});
  };
  function step(direction) {
    const offsets = [...new Set(cards.map(cardOffset))];
    const left = track.scrollLeft;
    const target = direction > 0 ? offsets.find(offset => offset > left + 4) : offsets.findLast(offset => offset < left - 4);
    if (target !== undefined) scrollTo(target);
  }
  previous.addEventListener('click', () => step(-1));
  next.addEventListener('click', () => step(1));
  track.addEventListener('scroll', update,{passive:true});
  track.addEventListener('keydown', event => {
    if (event.target !== track || !['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) return;
    event.preventDefault();
    if (event.key === 'Home') scrollTo(0);
    else if (event.key === 'End') scrollTo(maxScroll());
    else step(event.key === 'ArrowRight' ? 1 : -1);
  });
  new ResizeObserver(update).observe(track);
  update();
  const {gsap,ScrollTrigger} = window;
  if (!reduced && gsap && ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);
    gsap.matchMedia().add('(min-width: 1100px) and (min-height: 890px)', () => {
      const group = document.querySelector('.varieties-panel');
      track.classList.add('scroll-driven');
      pin = ScrollTrigger.create({
        trigger:group, pin:group, start:'top 96px', end:() => '+=' + Math.max(1,maxScroll()),
        onUpdate:self => { track.scrollLeft = self.progress * maxScroll(); }
      });
      track.querySelectorAll('details').forEach(details => details.addEventListener('toggle', refresh));
      function refresh() { ScrollTrigger.refresh(); }
      return () => {
        pin = null;
        track.classList.remove('scroll-driven');
        track.querySelectorAll('details').forEach(details => details.removeEventListener('toggle', refresh));
      };
    });
    ScrollTrigger.refresh();
  }
}
