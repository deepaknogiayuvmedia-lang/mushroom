export function setupSmoothScroll(reduced) {
  if (reduced || !window.Lenis || !window.gsap || !window.ScrollTrigger) return null;
  const { gsap, ScrollTrigger, Lenis } = window;
  gsap.registerPlugin(ScrollTrigger);
  if (window.Flip) gsap.registerPlugin(window.Flip);
  const lenis = new Lenis({duration: 1.05});
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(time => lenis.raf(time * 1000));
  return lenis;
}
