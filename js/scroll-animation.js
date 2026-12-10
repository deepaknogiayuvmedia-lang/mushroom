import { phases } from './scroll-config.js';

const { gsap, ScrollTrigger } = window;
gsap.registerPlugin(ScrollTrigger);

const clamp = n => Math.min(1, Math.max(0, n));
const lerp = (a, b, t) => a + (b - a) * t;

export function sampleScene(progress, homes, fit) {
  const p = clamp(progress);
  const index = phases.findIndex(phase => p <= phase.end);
  const phase = phases[index];
  const previous = phases[Math.max(0, index - 1)];
  const local = (p - phase.start) / (phase.end - phase.start);
  const poses = homes.map((home, i) => {
    const order = (i * 7 % homes.length) / Math.max(1, homes.length - 1);
    const stagger = phase.stagger || 0;
    const t = clamp((local - stagger * order) / (1 - stagger - (phase.hold || 0)));
    const a = fit(previous.mushrooms(i, home), previous, i);
    const b = fit(phase.mushrooms(i, home), phase, i);
    if (t === 0) return a;
    if (t === 1) return b;
    const bend = Math.sin(Math.PI * t) * (phase.arc || 0);
    return {
      position: a.position.map((v, axis) => lerp(v, b.position[axis], t) +
        (axis === 1 ? bend * (.74 + (i % 4) * .12) : axis === 0 ? bend * (i % 2 ? .12 : -.12) : 0)),
      rotation: a.rotation.map((v, axis) => lerp(v, b.rotation[axis], t)),
      scale: lerp(a.scale, b.scale, t)
    };
  });
  return { phase, poses };
}

export function startScrollStory(draw, report) {
  const state = { progress: 0 };
  const story = document.querySelector('#scroll-story');
  let trigger;
  const render = () => report(state.progress, draw(state.progress));
  const timeline = gsap.timeline({
    scrollTrigger: {
      trigger: story,
      start: 'top top',
      end: 'bottom bottom',
      scrub: true,
      invalidateOnRefresh: true,
      onRefresh(self) {
        state.progress = self.progress;
        render();
      }
    }
  });
  phases.forEach(phase => timeline.addLabel(phase.id, phase.start));
  timeline.fromTo(state, { progress: 0 }, {
    progress: 1, duration: 1, ease: 'none', immediateRender: false, onUpdate: render
  }, 0);
  trigger = timeline.scrollTrigger;
  trigger.refresh();
  render();
  return {
    seek(progress) {
      trigger.scroll(trigger.start + (trigger.end - trigger.start) * progress);
      trigger.update();
    },
    resize() { trigger.refresh(); render(); },
    dispose() { trigger.kill(); timeline.kill(); }
  };
}
