'use client';

import { animate, motion, useMotionValue, useReducedMotion } from 'motion/react';
import { useRef, useSyncExternalStore, type PointerEvent as ReactPointerEvent } from 'react';

type Theme = 'dark' | 'light';

/** How far the cord has to be pulled, in pixels, before letting go switches the theme. */
const PULL_DISTANCE = 18;

const readTheme = (): Theme => (document.documentElement.dataset.theme === 'light' ? 'light' : 'dark');

const subscribe = (onChange: () => void) => {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributeFilter: ['data-theme'] });
  return () => observer.disconnect();
};

function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  try {
    localStorage.setItem('theme', theme);
  } catch {
    // Storage can be blocked. The switch still works for this visit.
  }
}

/** A lamp cord that switches the theme: a crescent moon in the dark, a full sun in the light. */
export default function ThemeCord() {
  const ref = useRef<HTMLButtonElement>(null);
  const dragged = useRef(false);
  const y = useMotionValue(0);
  const rotate = useMotionValue(0);
  const reducedMotion = useReducedMotion();
  const theme = useSyncExternalStore<Theme>(subscribe, readTheme, () => 'dark');

  const toggle = () => {
    const next: Theme = readTheme() === 'dark' ? 'light' : 'dark';
    const button = ref.current;
    if (!button || reducedMotion || !document.startViewTransition) {
      applyTheme(next);
      return;
    }

    // The new theme spreads out from the end of the cord. globals.css animates the circle from these values,
    // so it is in place from the very first frame of the transition.
    const box = button.getBoundingClientRect();
    const cx = box.left + box.width / 2;
    const cy = box.top + box.height / 2;
    const radius = Math.hypot(Math.max(cx, innerWidth - cx), Math.max(cy, innerHeight - cy));
    const root = document.documentElement;
    root.style.setProperty('--reveal-x', `${cx}px`);
    root.style.setProperty('--reveal-y', `${cy}px`);
    root.style.setProperty('--reveal-radius', `${radius}px`);
    const transition = document.startViewTransition(() => applyTheme(next));
    transition.ready.catch(() => {}); // Skipped, for example by a second click. The theme still changes.

    // Browsers send every press to the root element during a view transition, so catch the ones on the cord here.
    const catchPress = (event: PointerEvent) => {
      const { left, right, top, bottom } = button.getBoundingClientRect();
      if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) return;
      toggle();
    };
    window.addEventListener('pointerdown', catchPress, true);
    // Chrome can hang if a text selection starts during a view transition.
    const blockSelection = (event: Event) => event.preventDefault();
    window.addEventListener('selectstart', blockSelection, true);
    const release = () => {
      window.removeEventListener('pointerdown', catchPress, true);
      window.removeEventListener('selectstart', blockSelection, true);
    };
    transition.finished.then(release, release);
  };

  /** A light breeze: the chain swings away from the pointer, then settles. */
  const sway = (event: ReactPointerEvent) => {
    if (reducedMotion || event.pointerType !== 'mouse' || event.buttons || rotate.isAnimating()) return;
    const box = event.currentTarget.getBoundingClientRect();
    const away = event.clientX < box.left + box.width / 2 ? -1 : 1;
    animate(rotate, [0, 2.4, -1.6, 0.9, -0.4, 0].map((angle) => angle * away), { duration: 3, ease: 'easeInOut' });
  };

  const handleClick = () => {
    if (dragged.current) return;
    if (!reducedMotion) animate(y, [0, 16, 0], { duration: 0.35, ease: 'easeOut' });
    toggle();
  };

  return (
    <motion.button
      ref={ref}
      type="button"
      className="theme-cord"
      aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
      style={{ y, rotate }}
      drag="y"
      dragConstraints={{ top: 0, bottom: 0 }}
      dragElastic={{ top: 0, bottom: 0.4 }}
      dragMomentum={false}
      onPointerEnter={sway}
      onPointerDown={() => {
        dragged.current = false;
      }}
      onDragStart={() => {
        dragged.current = true;
      }}
      onDragEnd={() => {
        if (y.get() > PULL_DISTANCE) toggle();
      }}
      onKeyDown={() => {
        dragged.current = false;
      }}
      onClick={handleClick}
    >
      <span className="theme-cord-chain" aria-hidden="true" />
      <svg viewBox="0 0 28 28" width="28" height="28" aria-hidden="true">
        <mask id="theme-cord-moon">
          <rect width="28" height="28" fill="#fff" />
          <circle className="theme-cord-bite" cx="22" cy="13" r="11" fill="#000" />
        </mask>
        <circle cx="14" cy="14" r="14" fill="currentColor" mask="url(#theme-cord-moon)" />
      </svg>
    </motion.button>
  );
}
