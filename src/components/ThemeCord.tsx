'use client';

import { animate, motion, useMotionValue, useReducedMotion } from 'motion/react';
import { useEffect, useRef, useSyncExternalStore, type PointerEvent as ReactPointerEvent } from 'react';
import { readTheme, spreadTheme, switchTheme, type Theme } from '@/lib/theme';

/** How far the cord has to be pulled, in pixels, before letting go switches the theme. */
const PULL_DISTANCE = 20;

/** Where the cord goes taut. It cannot be pulled any further, and springs back once let go. */
const MAX_PULL = 40;

/** The top of the page, for phone browser toolbars. Matches --color-night. */
const TOOLBAR = { dark: '#0d1322', light: '#f5f7fc' };

const subscribe = (onChange: () => void) => {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributeFilter: ['data-theme', 'data-lamp'] });
  return () => observer.disconnect();
};

/** A lamp cord that switches the theme: a crescent moon in the dark, a full sun in the light. */
export default function ThemeCord() {
  const ref = useRef<HTMLButtonElement>(null);
  const dragged = useRef(false);
  const y = useMotionValue(0);
  const rotate = useMotionValue(0);
  const reducedMotion = useReducedMotion();
  const theme = useSyncExternalStore<Theme>(subscribe, readTheme, () => 'dark');

  useEffect(() => {
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', TOOLBAR[theme]);
  }, [theme]);

  const toggle = () => {
    const button = ref.current;
    if (!button || reducedMotion || !document.startViewTransition) {
      switchTheme();
      return;
    }
    const box = button.getBoundingClientRect();
    spreadTheme(box.left + box.width / 2, box.top + box.height / 2);
  };

  const tug = () => {
    if (!reducedMotion) animate(y, [null, 16, 0], { duration: 0.35, ease: 'easeOut' });
    toggle();
  };
  const latestTug = useRef(tug);
  useEffect(() => {
    latestTug.current = tug;
  });

  // Browsers send every press to the root element during a view transition, so catch the ones on the cord here.
  useEffect(() => {
    const spreading = () => 'lamp' in document.documentElement.dataset;
    const catchPress = (event: PointerEvent) => {
      const button = ref.current;
      if (!button || !spreading() || button.contains(event.target as Node)) return;
      const { left, right, top, bottom } = button.getBoundingClientRect();
      if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) return;
      latestTug.current();
    };
    // Chrome can hang if a text selection starts during a view transition.
    const blockSelection = (event: Event) => {
      if (spreading()) event.preventDefault();
    };
    window.addEventListener('pointerdown', catchPress, true);
    window.addEventListener('selectstart', blockSelection, true);
    return () => {
      window.removeEventListener('pointerdown', catchPress, true);
      window.removeEventListener('selectstart', blockSelection, true);
    };
  }, []);

  /** A light breeze: the chain swings away from the pointer, then settles. */
  const sway = (event: ReactPointerEvent) => {
    if (reducedMotion || event.pointerType !== 'mouse' || event.buttons || rotate.isAnimating()) return;
    const box = event.currentTarget.getBoundingClientRect();
    const away = event.clientX < box.left + box.width / 2 ? -1 : 1;
    animate(rotate, [0, 2.4, -1.6, 0.9, -0.4, 0].map((angle) => angle * away), { duration: 3, ease: 'easeInOut' });
  };

  const handleClick = () => {
    if (dragged.current) return;
    tug();
  };

  return (
    <motion.button
      ref={ref}
      type="button"
      className="theme-cord"
      aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
      style={{ y, rotate }}
      drag="y"
      dragConstraints={{ top: 0, bottom: MAX_PULL }}
      dragElastic={0}
      dragMomentum={false}
      onPointerEnter={sway}
      onPointerDown={() => {
        dragged.current = false;
      }}
      onDragStart={() => {
        dragged.current = true;
      }}
      onDragEnd={() => {
        const pulled = y.get();
        animate(y, 0, reducedMotion ? { duration: 0 } : { type: 'spring', stiffness: 500, damping: 18 });
        if (pulled > PULL_DISTANCE) toggle();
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
