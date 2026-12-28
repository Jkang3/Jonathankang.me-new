import { animate } from 'motion/react';

const px = (value: string) => parseFloat(value) || 0;

/** The scroll position a link to this section ends at. */
export function landingOf(target: HTMLElement) {
  const root = document.documentElement;
  const offset = px(getComputedStyle(target).scrollMarginTop) + px(getComputedStyle(root).scrollPaddingTop);
  const top = window.scrollY + target.getBoundingClientRect().top - offset;
  return Math.min(Math.max(0, top), root.scrollHeight - window.innerHeight);
}

let stop: (() => void) | undefined;

/** Glides the page to a section in one eased move. Scrolling, touching or pressing a key hands control straight back. */
export function glideTo(id: string, onDone?: () => void) {
  stop?.();
  const target = document.getElementById(id);
  if (!target) return;

  const from = window.scrollY;
  const to = landingOf(target);

  const interrupts = ['wheel', 'touchstart', 'pointerdown', 'keydown'] as const;
  const finish = () => {
    if (stop !== finish) return;
    stop = undefined;
    glide.stop();
    interrupts.forEach((name) => window.removeEventListener(name, finish));
    onDone?.();
  };

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const glide = animate(from, to, {
    // Longer trips take a little longer, so the speed feels the same.
    duration: reduced ? 0 : Math.min(1.8, 1 + Math.abs(to - from) / 4000),
    ease: [0.65, 0, 0.35, 1],
    onUpdate: (top) => window.scrollTo({ top, behavior: 'instant' }),
  });
  stop = finish;
  interrupts.forEach((name) => window.addEventListener(name, finish, { passive: true }));
  glide.then(finish);
}
