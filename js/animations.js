export function setupAnimations(reduced) {
  const { gsap, ScrollTrigger } = window;
  const hero = document.querySelector('.hero');
  const heroImage = document.querySelector('.hero-image');
  const header = document.querySelector('.header');
  const progress = document.querySelector('.progress');
  const anchors = [...document.querySelectorAll('#menu a')];
  const sections = anchors.map(anchor => document.querySelector(anchor.hash));
  let scheduled = false;

  function update() {
    scheduled = false;
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - innerHeight;
    progress.style.transform = 'scaleX(' + (max > 0 ? y / max : 0) + ')';
    header.classList.toggle('scrolled', y > 40);
    let current = 0;
    let top = -Infinity;
    sections.forEach((section, index) => {
      if (!section) return;
      const offset = section.getBoundingClientRect().top;
      if (offset <= innerHeight * .32 && offset > top) {
        current = index;
        top = offset;
      }
    });
    anchors.forEach((anchor, index) => {
      if (index === current) anchor.setAttribute('aria-current', 'location');
      else anchor.removeAttribute('aria-current');
    });
  }
  addEventListener('scroll', () => {
    if (!scheduled) {
      scheduled = true;
      requestAnimationFrame(update);
    }
  }, {passive:true});
  update();

  const storyImage = document.querySelector('[data-story-image]');
  const chapters = [...document.querySelectorAll('[data-story]')];
  const storyViews = {
    forest: ['assets/images/hero/forest-floor.webp', 'Editorial scene of oyster mushrooms on a forest floor'],
    laboratory: ['assets/images/laboratory/culture-room.webp', 'Editorial illustration of a mycology laboratory'],
    oyster: ['assets/images/mushrooms/oyster.webp', 'Editorial illustration of oyster mushroom gills']
  };
  let requested = storyImage.dataset.view;
  function showChapter(chapter) {
    const next = chapter?.dataset.story;
    if (!next || requested === next) return;
    requested = next;
    const [source, alternate] = storyViews[next];
    const image = new Image();
    image.onload = () => {
      if (requested !== next) return;
      storyImage.src = source;
      storyImage.alt = alternate;
      storyImage.dataset.view = next;
      if (!reduced) storyImage.animate([{opacity:.45},{opacity:1}], {duration:420});
    };
    image.src = source;
  }
  const storyObserver = new IntersectionObserver(entries => {
    const current = entries.find(entry => entry.isIntersecting);
    if (current) showChapter(current.target);
  }, {rootMargin:'-36% 0px -36% 0px'});
  chapters.forEach(chapter => storyObserver.observe(chapter));

  if (reduced) return;
  if (gsap && ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);
    gsap.from('.hero-inner > *', {opacity:0, y:22, duration:.75, stagger:.1, delay:.22, clearProps:'all'});
    gsap.fromTo(heroImage, {'--hero-scale':1.04}, {
      '--hero-scale':1.19, ease:'none',
      scrollTrigger:{trigger:hero,start:'top top',end:'bottom top',scrub:true}
    });
    gsap.utils.toArray('.section h2, .footer-top h2').forEach(title => gsap.from(title, {
      y:19, duration:.8, ease:'power2.out', clearProps:'transform',
      scrollTrigger:{trigger:title,start:'top 91%',once:true}
    }));
    gsap.fromTo('.forest-transition', {opacity:1,scale:1.08}, {opacity:0,scale:1.24,scrollTrigger:{
      trigger:'.science-layout',start:'top 90%',end:'center 43%',scrub:true
    }});
    gsap.from('.science-media img:not(.forest-transition)', {clipPath:'inset(12% 0 14% 0)', scale:1.03, scrollTrigger:{
      trigger:'.science-layout', start:'top 84%',end:'center 55%',scrub:true
    }});
  }
  if (matchMedia('(pointer:fine)').matches) {
    hero.addEventListener('pointermove', event => {
      heroImage.style.setProperty('--hero-x', (event.clientX / innerWidth - .5) * -14 + 'px');
      heroImage.style.setProperty('--hero-y', (event.clientY / hero.clientHeight - .5) * -14 + 'px');
    });
    hero.addEventListener('pointerleave', () => {
      heroImage.style.removeProperty('--hero-x');
      heroImage.style.removeProperty('--hero-y');
    });
  }

  const canvas = hero.querySelector('canvas');
  const context = canvas.getContext('2d');
  if (!context) return;
  const spores = Array.from({length:38}, () => ({
    x:Math.random(), y:Math.random(), speed:4 + Math.random()*10,
    radius:.6 + Math.random()*1.35, opacity:.11 + Math.random()*.38
  }));
  let frame = 0;
  function sizeCanvas() {
    const ratio = Math.min(devicePixelRatio, 1.5);
    canvas.width = hero.clientWidth * ratio;
    canvas.height = hero.clientHeight * ratio;
    context.setTransform(ratio,0,0,ratio,0,0);
  }
  function draw(time) {
    const width = hero.clientWidth;
    const height = hero.clientHeight;
    context.clearRect(0,0,width,height);
    for (const spore of spores) {
      const y = ((spore.y * height - time * .001 * spore.speed) % height + height) % height;
      const x = spore.x * width + Math.sin(time * .00055 + spore.y * 8) * 18;
      context.fillStyle = 'rgba(243,214,143,' + spore.opacity + ')';
      context.beginPath();
      context.arc(x,y,spore.radius,0,Math.PI*2);
      context.fill();
    }
    frame = requestAnimationFrame(draw);
  }
  new ResizeObserver(sizeCanvas).observe(hero);
  new IntersectionObserver(([entry]) => {
    cancelAnimationFrame(frame);
    if (entry.isIntersecting) frame = requestAnimationFrame(draw);
  }).observe(hero);
}
