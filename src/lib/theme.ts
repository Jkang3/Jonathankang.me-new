import { cubicBezier } from 'motion/react';

export type Theme = 'dark' | 'light';

const DURATION = 1100;
const ease = cubicBezier(0.4, 0, 0.6, 1);

const root = () => document.documentElement;
const flip = (theme: Theme): Theme => (theme === 'dark' ? 'light' : 'dark');

/** The theme last asked for. While waves are spreading, data-lamp holds it and data-theme catches up at the end. */
export const readTheme = (): Theme => ((root().dataset.lamp ?? root().dataset.theme) === 'light' ? 'light' : 'dark');

function save(theme: Theme) {
  try {
    localStorage.setItem('theme', theme);
  } catch {
    // Storage can be blocked. The switch still works for this visit.
  }
}

/** Switches straight away, with no animation. */
export function switchTheme() {
  const next = flip(readTheme());
  root().dataset.theme = next;
  save(next);
}

/** Adds a wave to the ones already spreading. Null when none are. */
let addWave: (() => void) | null = null;

/**
 * Switches the theme with a circle that spreads from a point. Switching again while it spreads sends another
 * circle after it, so quick presses make rings of the two themes instead of starting over.
 *
 * It is one view transition: the old page underneath, the new page on top, clipped to the area between circles.
 */
export function spreadTheme(x: number, y: number) {
  if (addWave) {
    addWave();
    return;
  }

  const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  const waves: number[] = [];
  let frame = 0;
  let finished = false;

  addWave = () => {
    const next = flip(readTheme());
    waves.push(performance.now());
    root().dataset.lamp = next;
    save(next);
  };

  const finish = () => {
    if (finished) return;
    finished = true;
    cancelAnimationFrame(frame);
    addWave = null;
    // Colours that normally fade, like the links, have to be right as soon as the circles are gone.
    root().dataset.instant = '';
    root().dataset.theme = readTheme();
    delete root().dataset.lamp;
    void root().offsetHeight;
    delete root().dataset.instant;
    transition.skipTransition();
  };

  const draw = () => {
    const now = performance.now();
    if (now - waves[waves.length - 1] >= DURATION) {
      finish();
      return;
    }
    // Overlapping circles cancel out under the even-odd rule, which leaves alternating rings.
    const circles = waves.map((start) => {
      const r = radius * ease(Math.min(1, Math.max(0, now - start) / DURATION));
      return `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z`;
    });
    root().style.setProperty('--reveal', `path(evenodd, "${circles.join('')}")`);
    frame = requestAnimationFrame(draw);
  };

  const before = readTheme();
  root().style.setProperty('--reveal', 'path("M0 0")');
  addWave();
  const transition = document.startViewTransition(() => {
    root().dataset.theme = flip(before);
  });
  transition.ready.then(() => {
    // The browser takes a moment to photograph the page. Start the first wave after it.
    const wait = performance.now() - waves[0];
    waves.forEach((start, i) => (waves[i] = start + wait));
    if (!finished) draw();
  }, finish);
  transition.finished.then(finish, finish);
}
