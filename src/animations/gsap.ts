import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export { gsap, ScrollTrigger };

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function revealBatch(elements: HTMLElement[] | NodeListOf<Element>, triggerEl?: Element | null) {
  if (prefersReducedMotion()) return null;

  return gsap.fromTo(
    elements,
    { y: 22, opacity: 0 },
    {
      y: 0,
      opacity: 1,
      duration: 0.72,
      stagger: 0.08,
      ease: 'power3.out',
      clearProps: 'transform',
      scrollTrigger: triggerEl
        ? {
            trigger: triggerEl,
            start: 'top 82%',
            once: true,
          }
        : undefined,
    }
  );
}
