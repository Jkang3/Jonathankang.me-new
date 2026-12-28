'use client';

import { motion, useReducedMotion } from 'motion/react';
import { useEffect, useState } from 'react';

const sections = [
  { id: 'top', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'experience', label: 'Experience' },
];

/** Page links, with a dot that slides to the section in the middle of the screen. */
export default function SectionNav() {
  const [current, setCurrent] = useState('top');
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const entered = entries.find((entry) => entry.isIntersecting);
        if (entered) setCurrent(entered.target.id);
      },
      { rootMargin: '-50% 0px -50% 0px' },
    );
    sections.forEach(({ id }) => {
      const section = document.getElementById(id);
      if (section) observer.observe(section);
    });
    return () => observer.disconnect();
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
