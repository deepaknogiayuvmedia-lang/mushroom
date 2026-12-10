const stages = [
  ['Substrate Preparation', 'Growers choose a food source suited to the fungus and treat it to limit competition from other organisms.'],
  ['Spawning', 'Spawn introduces the desired fungus to the prepared growing medium.'],
  ['Mycelium Colonization', 'Fine fungal threads spread through the medium and form a connected network.'],
  ['Pin Formation', 'The first fruiting bodies emerge as tiny pins when conditions are right.'],
  ['Mushroom Development', 'Stems lengthen and caps begin to unfurl as the fruiting bodies expand.'],
  ['Mature Harvest', 'Growers harvest at the maturity stage that suits the species and intended use.']
];
export function setupGrowth(reduced, smooth, loadJson) {
  const section = document.querySelector('#cultivation');
  const panel = section.querySelector('.growth-sticky');
  const canvas = document.querySelector('#growth-canvas');
  const context = canvas.getContext('2d');
  const number = document.querySelector('#stage-number');
  const title = document.querySelector('#stage-name');
  const description = document.querySelector('#stage-description');
  const credit = document.querySelector('#growth-credit');
  const selector = document.querySelector('#stage-buttons');
  const images = new Map();
  let media = null;
  let currentStage = -1;
  let frameIndex = -1;
  let progress = 0;
  let queued = false;
  let visible = false;

  function requestImage(source) {
    if (images.has(source)) return images.get(source);
    const image = new Image();
    images.set(source, image);
    image.onload = () => {
      if (visible) paint();
    };
    image.src = source;
    return image;
  }
  function frameUrl(index) {
    return media.framePrefix + String(index + 1).padStart(3, '0') + '.webp';
  }
  function paint() {
    if (!media || !context) return;
    let image = null;
    const still = media.stills[currentStage];
    if (still) {
      image = requestImage(still.src);
    } else if (currentStage >= 3 && media.frameCount) {
      for (let radius = 0; radius <= 6; radius++) {
        const candidate = [frameIndex - radius, frameIndex + radius]
          .map(index => images.get(frameUrl(index)))
          .find(item => item?.complete && item.naturalWidth);
        if (candidate) {
          image = candidate;
          break;
        }
      }
    }
    if (!image?.complete || !image.naturalWidth) {
      canvas.hidden = true;
      return;
    }
    const width = canvas.width;
    const height = canvas.height;
    const scale = Math.max(width / image.naturalWidth, height / image.naturalHeight);
    const imageWidth = scale * image.naturalWidth;
    const imageHeight = scale * image.naturalHeight;
    context.drawImage(image, (width-imageWidth)*.52, (height-imageHeight)/2, imageWidth, imageHeight);
    canvas.hidden = false;
  }
  function setCredit(stage) {
    credit.replaceChildren();
    const item = media?.stills[stage] || (stage >= 3 ? media?.footage : null);
    if (item) {
      credit.append(item.label + ' · ');
      const source = document.createElement('a');
      source.className = 'text-link';
      source.href = item.url;
      source.textContent = item.author;
      const license = document.createElement('a');
      license.href = item.licenseUrl;
      license.className = 'text-link';
      license.textContent = item.license;
      credit.append(source, ' · ', license);
    } else {
      credit.textContent = 'Mature fruiting image shown for reference. Growth footage starts at pin formation.';
    }
  }
  function render(value) {
    progress = Math.min(1, Math.max(0, value));
    const stage = Math.min(stages.length - 1, Math.floor(progress * stages.length));
    if (stage !== currentStage) {
      currentStage = stage;
      number.textContent = String(stage + 1).padStart(2, '0');
      title.textContent = stages[stage][0];
      description.textContent = stages[stage][1];
      [...selector.children].forEach((button, index) => {
        if (index === stage) button.setAttribute('aria-current','step');
        else button.removeAttribute('aria-current');
      });
      setCredit(stage);
    }
    if (media?.frameCount && stage >= 3) {
      const relative = (progress - .5) * 2;
      frameIndex = Math.round(relative * (media.frameCount - 1));
      for (const offset of [0,1,-1,2,4,-4,8]) {
        const index = frameIndex + offset;
        if (index >= 0 && index < media.frameCount) requestImage(frameUrl(index));
      }
    }
    paint();
  }
  function updateFromScroll() {
    queued = false;
    if (!visible || reduced) return;
    const distance = section.offsetHeight - panel.offsetHeight;
    if (distance > 0) render(-section.getBoundingClientRect().top / distance);
  }
  stages.forEach(([name], index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = String(index + 1).padStart(2, '0');
    button.setAttribute('aria-label', name);
    button.addEventListener('click', () => {
      const value = index === stages.length - 1 ? 1 : (index + .05) / stages.length;
      if (reduced) {
        render(value);
        return;
      }
      const start = section.getBoundingClientRect().top + scrollY;
      const distance = section.offsetHeight - panel.offsetHeight;
      const target = start + value * distance;
      if (smooth) smooth.scrollTo(target, {immediate:true});
      else window.scrollTo(0,target);
      render(value);
    });
    selector.append(button);
  });
  render(0);

  new ResizeObserver(() => {
    const ratio = Math.min(devicePixelRatio, 1.5);
    canvas.width = Math.round(panel.clientWidth * ratio);
    canvas.height = Math.round(panel.clientHeight * ratio);
    paint();
  }).observe(panel);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (!visible) return;
    updateFromScroll();
    if (!media?.frameCount || reduced) return;
    [0, 24, 48, 72, media.frameCount - 1].forEach(index => {
      if (index < media.frameCount) requestImage(frameUrl(index));
    });
  }, {rootMargin:'180px'}).observe(section);
  addEventListener('scroll', () => {
    if (!queued && visible && !reduced) {
      queued = true;
      requestAnimationFrame(updateFromScroll);
    }
  }, {passive:true});
  loadJson('data/growth-media.json').then(data => {
    media = data;
    setCredit(currentStage);
    render(progress);
  }).catch(() => {});
}
