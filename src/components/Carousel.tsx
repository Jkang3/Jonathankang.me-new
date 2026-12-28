'use client';

import { animate, motion, useMotionValue, useReducedMotion, useTransform, type MotionValue } from 'motion/react';
import { Children, useEffect, useRef, useState, type ReactNode } from 'react';

/** Kept between visits, so coming back from a highlight shows the card you opened. */
let lastCard = 0;

/** Distance between card centres, as a share of a card's width. */
const SPACING = 0.88;

const modulo = (value: number, count: number) => ((value % count) + count) % count;

/** How far a card is from the middle, going round the shorter way. */
const offsetOf = (index: number, position: number, count: number) =>
  modulo(index - position + count / 2, count) - count / 2;

type SlideProps = { index: number; count: number; position: MotionValue<number>; children: ReactNode };

function Slide({ index, count, position, children }: SlideProps) {
  const offset = useTransform(position, (value) => offsetOf(index, value, count));
  const x = useTransform(offset, (value) => `${value * SPACING * 100}%`);
  const scale = useTransform(offset, (value) => 1 - 0.16 * Math.min(1, Math.abs(value)));
  const filter = useTransform(offset, (value) => `blur(${(3 * Math.min(1, Math.abs(value))).toFixed(2)}px)`);
  const zIndex = useTransform(offset, (value) => 10 - Math.round(Math.abs(value) * 2));
  // Gone by the time it is half way round the back, where it changes sides.
  const edge = Math.min(1.5, count / 2);
  const opacity = useTransform(offset, (value) => {
    const distance = Math.abs(value);
    return distance <= 1 ? 1 - 0.55 * distance : Math.max(0, (0.45 * (edge - distance)) / (edge - 1));
  });

  return (
    <motion.div className="h-full" style={{ x, scale, filter, opacity, zIndex, position: 'relative' }}>
      {children}
    </motion.div>
  );
}

const arrow =
  'flex size-11 cursor-pointer items-center justify-center rounded-full bg-card text-ink transition-transform duration-150 active:scale-95';

function Arrow({ path }: { path: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      className="size-4"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={path} />
    </svg>
  );
}

/** A loop of cards. One is in focus in the middle, with its neighbours faded on either side. */
export default function Carousel({ label, names, children }: { label: string; names: string[]; children: ReactNode }) {
  const slides = Children.toArray(children);
  const count = slides.length;
  const list = useRef<HTMLUListElement>(null);
  const position = useMotionValue(lastCard);
  const target = useRef(lastCard);
  const [current, setCurrent] = useState(modulo(lastCard, count));
  const [moved, setMoved] = useState(false);
  const panStart = useRef<number | null>(null);
  const panned = useRef(false);
  const reducedMotion = useReducedMotion();

  const goTo = (next: number) => {
    target.current = next;
    lastCard = modulo(next, count);
    setCurrent(lastCard);
    setMoved(true);
    animate(position, next, { duration: reducedMotion ? 0 : 0.65, ease: [0.22, 1, 0.36, 1] });
  };
  const focusCard = (index: number) => goTo(target.current + Math.round(offsetOf(index, target.current, count)));

  const latestGoTo = useRef(goTo);
  useEffect(() => {
    latestGoTo.current = goTo;
  });

  // Sideways trackpad swipes move one card each. The rest of the swipe's momentum is ignored.
  useEffect(() => {
    const element = list.current;
    if (!element) return;
    let travelled = 0;
    let used = false;
    let quiet: ReturnType<typeof setTimeout>;
    const onWheel = (event: WheelEvent) => {
      if (Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;
      event.preventDefault();
      clearTimeout(quiet);
      quiet = setTimeout(() => {
        travelled = 0;
        used = false;
      }, 140);
      travelled += event.deltaX;
      if (used || Math.abs(travelled) < 30) return;
      used = true;
      latestGoTo.current(target.current + Math.sign(travelled));
    };
    element.addEventListener('wheel', onWheel, { passive: false });
    return () => {
      clearTimeout(quiet);
      element.removeEventListener('wheel', onWheel);
    };
  }, []);

  const spacing = () => (list.current?.firstElementChild?.clientWidth ?? 1) * SPACING;

  return (
    <div role="group" aria-roledescription="carousel" aria-label={label}>
      <motion.ul
        ref={list}
        className="carousel"
        onPointerDownCapture={() => {
          panned.current = false;
        }}
        onDragStartCapture={(event: { preventDefault?: () => void }) => event.preventDefault?.()}
        onPan={(_, { offset }) => {
          if (panStart.current === null) {
            if (Math.abs(offset.x) < Math.abs(offset.y)) return;
            position.stop();
            panStart.current = position.get() + offset.x / spacing();
          }
          panned.current = true;
          position.set(panStart.current - offset.x / spacing());
        }}
        onPanEnd={(_, { velocity }) => {
          if (panStart.current === null) return;
          panStart.current = null;
          const landing = Math.round(position.get() - (velocity.x * 0.2) / spacing());
          goTo(Math.min(target.current + 1, Math.max(target.current - 1, landing)));
        }}
      >
        {slides.map((slide, index) => (
          <li
            key={index}
            className={index === current ? undefined : 'carousel-side'}
            onClickCapture={(event) => {
              // A side card comes to the middle first. The middle one opens, unless this was a swipe.
              if (index === current && !panned.current) return;
              event.preventDefault();
              event.stopPropagation();
              if (!panned.current) focusCard(index);
            }}
            onFocus={(event) => {
              if (index !== current && event.target.matches(':focus-visible')) focusCard(index);
            }}
          >
            <Slide index={index} count={count} position={position}>
              {slide}
            </Slide>
          </li>
        ))}
      </motion.ul>

      <div className="mt-6 flex items-center justify-center gap-5">
        <button type="button" className={arrow} aria-label="Previous highlight" onClick={() => goTo(target.current - 1)}>
          <Arrow path="M10 3L5 8l5 5" />
        </button>
        <div aria-hidden="true" className="flex gap-2.5">
          {slides.map((_, index) => (
            <span
              key={index}
              className={`size-2 rounded-full transition-colors duration-300 ${index === current ? 'bg-sky' : 'bg-line'}`}
            />
          ))}
        </div>
        <button type="button" className={arrow} aria-label="Next highlight" onClick={() => goTo(target.current + 1)}>
          <Arrow path="M6 3l5 5-5 5" />
        </button>
      </div>
      <p className="sr-only" aria-live="polite">
        {moved && names[current]}
      </p>
    </div>
  );
}
