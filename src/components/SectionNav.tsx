'use client';

import { motion, useReducedMotion } from 'motion/react';
import { useCallback, useEffect, useRef, useState, type MouseEvent } from 'react';
import { glideTo, landingOf } from '@/lib/glide';

const sections = [
  { id: 'top', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'experience', label: 'Experience' },
];

/** Page links, with a dot that slides to the section on screen. */
export default function SectionNav() {
  const [current, setCurrent] = useState('top');
  const reducedMotion = useReducedMotion();
  const visible = useRef('top');
  const gliding = useRef(false);

  /** The dot goes straight to the destination, without stopping at the sections it passes. */
  const goTo = useCallback((id: string) => {
    glideTo(id, () => {
      gliding.current = false;
      setCurrent(visible.current);
    });
    gliding.current = true;
    setCurrent(id);
  }, []);

  useEffect(() => {
    const onPopState = () => {
      const id = window.location.hash.slice(1) || 'top';
      if (sections.some((section) => section.id === id)) goTo(id);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [goTo]);

  const handleClick = (event: MouseEvent, id: string) => {
    // Leave "open in a new tab" and similar clicks to the browser.
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (window.location.hash !== `#${id}`) window.history.pushState(null, '', `#${id}`);
    // The next Tab press continues from the section, as with a normal page link.
    document.getElementById(id)?.focus({ preventScroll: true });
    goTo(id);
  };

  useEffect(() => {
    const update = () => {
      const passed = sections.filter(({ id }) => {
        const section = document.getElementById(id);
        return section && window.scrollY >= landingOf(section) - window.innerHeight * 0.35;
      });
      visible.current = passed.at(-1)?.id ?? 'top';
      if (!gliding.current) setCurrent(visible.current);
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);

  return (
    <nav aria-label="Main" className="mx-auto flex h-20 max-w-6xl items-center px-6">
      <div className="-ml-3 flex items-center sm:gap-2">
        {sections.map(({ id, label }) => {
          const active = id === current;
          return (
            <a
              key={id}
              href={`#${id}`}
              onClick={(event) => handleClick(event, id)}
              aria-current={active ? 'location' : undefined}
              className={`relative flex h-11 items-center rounded-lg px-3 transition-colors duration-150 hover:text-ink ${active ? 'text-ink' : 'text-mist'}`}
            >
              {label}
              {active && (
                <motion.span
                  layoutId="section-dot"
                  aria-hidden="true"
                  className="absolute bottom-0.5 left-1/2 -ml-[3px] size-1.5 rounded-full bg-sky"
                  transition={{ duration: reducedMotion ? 0 : 0.4, ease: [0.22, 1, 0.36, 1] }}
                />
              )}
            </a>
          );
        })}
      </div>
    </nav>
  );
}
