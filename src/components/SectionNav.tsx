'use client';

import { motion, useReducedMotion } from 'motion/react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCallback, useEffect, useRef, useState, type MouseEvent } from 'react';
import { glideTo, landingOf } from '@/lib/glide';

const sections = [
  { id: 'top', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'experience', label: 'Experience' },
  { id: 'work', label: 'My work' },
];

const linkClass = (active: boolean) =>
  `flex h-11 items-center whitespace-nowrap rounded-lg px-2 transition-colors duration-150 hover:text-ink max-[374px]:px-1 max-[374px]:text-sm sm:px-3 ${active ? 'text-ink' : 'text-mist'}`;

/** Page links, with a dot that slides to the section on screen. Each piece of work also has its own page. */
export default function SectionNav() {
  const pathname = usePathname();
  const home = pathname === '/';
  const [current, setCurrent] = useState('top');
  const visible = useRef('top');
  const gliding = useRef(false);
  const header = useRef<HTMLElement>(null);
  const row = useRef<HTMLDivElement>(null);
  const [dotX, setDotX] = useState<number | null>(null);
  const reducedMotion = useReducedMotion();
  const active = home ? current : pathname.startsWith('/work') ? 'work' : null;
  const leftHomeAt = useRef<number | null>(null);
  const previousPath = useRef(pathname);
  const followedLink = useRef(false);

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
    const update = () => {
      header.current?.parentElement?.style.setProperty('--tint', `${Math.min(1, Math.max(0, window.scrollY / 160))}`);
      // The scroll to the top of the next page can arrive before this page is gone.
      const root = document.documentElement;
      const edge = window.scrollY > (root.scrollHeight - window.innerHeight) / 2 ? 'bottom' : 'top';
      if (root.dataset.edge !== edge) root.dataset.edge = edge;
      if (!home || window.location.pathname !== '/') return;
      leftHomeAt.current = window.scrollY;
      const passed = sections.filter(({ id }) => {
        const section = document.getElementById(id);
        return section && window.scrollY >= landingOf(section) - window.innerHeight * 0.35;
      });
      visible.current = passed.at(-1)?.id ?? 'top';
      if (!gliding.current) setCurrent(visible.current);
    };

    // The page does not restore scroll positions itself, so that a refresh starts at the top.
    // Coming back to the home page returns to where you were, unless one of these links chose a section.
    const top = home ? leftHomeAt.current : 0;
    if (previousPath.current !== pathname && top !== null && !(home && followedLink.current)) {
      window.scrollTo({ top, behavior: 'instant' });
    }
    previousPath.current = pathname;
    followedLink.current = false;
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, [home, pathname]);

  useEffect(() => {
    const onPopState = () => {
      if (window.location.pathname !== pathname) return;
      const id = window.location.hash.slice(1) || 'top';
      if (home && sections.some((section) => section.id === id)) goTo(id);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [goTo, home, pathname]);

  // The dot only ever moves sideways, to the middle of the active link.
  useEffect(() => {
    const element = row.current;
    if (!element) return;
    const place = () => {
      const link = element.querySelector<HTMLElement>('[data-active]');
      setDotX(link ? link.offsetLeft + link.offsetWidth / 2 : null);
    };
    const observer = new ResizeObserver(place);
    observer.observe(element);
    place();
    return () => observer.disconnect();
  }, [active]);

  const handleClick = (event: MouseEvent, id: string) => {
    // Leave "open in a new tab" and similar clicks to the browser, and other pages to the router.
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (!home) {
      followedLink.current = true;
      return;
    }
    event.preventDefault();
    if (window.location.hash !== `#${id}`) window.history.pushState(null, '', `#${id}`);
    // The next Tab press continues from the section, as with a normal page link.
    document.getElementById(id)?.focus({ preventScroll: true });
    goTo(id);
  };

  return (
    <nav ref={header} aria-label="Main" className="mx-auto flex h-20 max-w-6xl items-center px-6">
      <div ref={row} className="relative -ml-2 flex items-center max-[374px]:-ml-1 sm:-ml-3 sm:gap-2">
        {sections.map(({ id, label }) => (
          <Link
            key={id}
            href={id === 'top' ? '/' : `/#${id}`}
            onClick={(event) => handleClick(event, id)}
            aria-current={id === active ? 'location' : undefined}
            data-active={id === active || undefined}
            className={linkClass(id === active)}
          >
            {label}
          </Link>
        ))}
        {dotX !== null && (
          <motion.span
            aria-hidden="true"
            className="absolute bottom-0.5 left-0 -ml-[3px] size-1.5 rounded-full bg-sky"
            initial={false}
            animate={{ x: dotX }}
            transition={{ duration: reducedMotion ? 0 : 0.4, ease: [0.22, 1, 0.36, 1] }}
          />
        )}
      </div>
    </nav>
  );
}
