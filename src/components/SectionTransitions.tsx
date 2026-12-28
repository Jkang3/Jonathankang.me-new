'use client';

import { useEffect } from 'react';
import { landingOf } from '@/lib/glide';

const clamp = (value: number) => Math.min(1, Math.max(0, value));
const span = (progress: number, start: number, length: number) => clamp((progress - start) / length);
const easeOut = (t: number) => 1 - (1 - t) ** 3;
/** Runs a touch past the end, then settles: the pop. */
const pop = (t: number) => 1 + 2.4 * (t - 1) ** 3 + 1.4 * (t - 1) ** 2;

/** Delay between one [data-pop] element and the next, as a share of the handover. */
const STAGGER = 0.05;

/**
 * Scroll-driven handover between the .stage sections in page.tsx. Everything stays anchored to the middle of
 * the screen: the section you are leaving shrinks a little and fades, then the next one fades in and pops into
 * place. globals.css does the pinning; this follows the scroll position.
 */
export default function SectionTransitions() {
  useEffect(() => {
    const stages = [...document.querySelectorAll<HTMLElement>('.stage')].map((root) => ({
      root,
      out: root.querySelector<HTMLElement>('.stage-out')!,
      body: root.querySelector<HTMLElement>('.stage-body')!,
      content: root.querySelector<HTMLElement>('.stage-body > *')!,
      items: [...root.querySelectorAll<HTMLElement>('[data-pop]')],
    }));
    const header = document.querySelector<HTMLElement>('.site-header');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;

    /** How far the handover into a section has got, from 0 to 1. */
    const progressOf = ({ root, out, body }: (typeof stages)[number]) => {
      const distance = out.offsetHeight - body.offsetHeight;
      if (distance < 1) return 1;
      const progress = clamp(-root.getBoundingClientRect().top / distance);
      return progress > 0.995 ? 1 : progress;
    };

    const draw = () => {
      frame = 0;
      header?.style.setProperty('--tint', `${clamp(window.scrollY / 160)}`);
      const progress = stages.map((stage) => (reduced.matches ? 1 : progressOf(stage)));

      stages.forEach(({ body, content, items }, index) => {
        const entering = progress[index];
        const leaving = reduced.matches ? 0 : (progress[index + 1] ?? 0);
        const settled = entering === 1 && leaving === 0;

        // Sections are opaque and stacked, so the next one stays hidden until this one has faded.
        body.style.clipPath = entering >= 0.5 ? 'none' : '';
        body.style.setProperty('--gone', `${span(leaving, 0, 0.5)}`);
        content.style.transformOrigin = settled ? '' : `50% ${innerHeight / 2 - body.getBoundingClientRect().top}px`;
        content.style.scale = settled
          ? ''
          : `${entering < 1 ? 0.9 + 0.1 * pop(span(entering, 0.5, 0.45)) : 1 - 0.1 * span(leaving, 0.03, 0.45) ** 2}`;

        items.forEach((item, i) => {
          const shown =
            entering < 1 ? span(entering, 0.5 + i * STAGGER, 0.3) : 1 - span(leaving, 0.03 + i * STAGGER, 0.3);
          item.style.opacity = settled ? '' : `${entering < 1 ? easeOut(shown) : shown}`;
          item.style.scale = settled ? '' : `${0.94 + 0.06 * (entering < 1 ? pop(shown) : shown)}`;
        });
      });
    };

    const schedule = () => {
      frame ||= requestAnimationFrame(draw);
    };

    /** A section taller than the screen scrolls to its end before it is held in place. */
    const measure = () => {
      stages.forEach(({ root, out }) => root.style.setProperty('--stage-height', `${out.offsetHeight}px`));
      schedule();
    };

    /** Tabbing to a link that is covered by a handover brings its section back into view. */
    const uncover = (event: FocusEvent) => {
      const target = event.target as HTMLElement;
      const index = stages.findIndex(({ out }) => out.contains(target));
      if (index < 0 || reduced.matches || !target.matches(':focus-visible')) return;
      const next = stages[index + 1];
      if (progressOf(stages[index]) < 1) {
        window.scrollTo({ top: landingOf(stages[index].root), behavior: 'instant' });
      } else if (next && progressOf(next) > 0.1) {
        window.scrollTo({ top: window.scrollY + next.root.getBoundingClientRect().top, behavior: 'instant' });
      }
    };

    const observer = new ResizeObserver(measure);
    stages.forEach(({ out }) => observer.observe(out));
    measure();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', measure);
    document.addEventListener('focusin', uncover);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', measure);
      document.removeEventListener('focusin', uncover);
    };
  }, []);

  return null;
}
