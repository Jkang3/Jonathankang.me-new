'use client';

import { useInView, useReducedMotion } from 'motion/react';
import { useEffect, useRef, useState, type CSSProperties } from 'react';

/** Every digit takes this long to land, however many flips it needs. */
const DURATION = 1900;

/** When flip number `step` of `total` starts. The gaps grow, so it slows down before it lands. */
const startOf = (step: number, total: number) => DURATION * (step / total) ** 1.6;

/**
 * When each digit flips. Small whole numbers count up properly, so the tens flip as the ones pass nine.
 * Others would take too many flips, so there each digit runs up by itself, the last one going round once first.
 */
function schedule(value: string) {
  const digits = value.replace(/\D/g, '');
  const evenly = (flips: number) => Array.from({ length: flips }, (_, i) => startOf(i + 1, flips));
  if (/^\D*\d{1,2}\D*$/.test(value) && +digits <= 40) {
    const ones = evenly(+digits);
    return [...digits].map((_, i) => (i === digits.length - 1 ? ones : ones.filter((_, n) => (n + 1) % 10 === 0)));
  }
  return [...digits].map((digit, i) => evenly(+digit + (i === digits.length - 1 ? 10 : 0)));
}

function FlipDigit({ times, elapsed }: { times: number[]; elapsed: number }) {
  const step = times.filter((time) => time <= elapsed).length;
  const now = step % 10;
  const before = (step + 9) % 10;
  const gap = step < times.length ? times[step] - (times[step - 1] ?? 0) : 320;

  return (
    <span className="flip-digit" style={{ '--flip': `${Math.min(320, Math.max(70, gap))}ms` } as CSSProperties}>
      <span className="flip-half flip-top">{now}</span>
      <span className="flip-half flip-bottom">{step ? before : now}</span>
      {step > 0 && (
        <span key={step}>
          <span className="flip-half flip-top flip-fall">{before}</span>
          <span className="flip-half flip-bottom flip-land">{now}</span>
        </span>
      )}
    </span>
  );
}

/** A number such as "+5.3%" on split-flap tiles that flip up from zero when it scrolls into view. */
export default function FlipNumber({ value }: { value: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const run = useInView(ref, { once: true, amount: 0.8 });
  const reducedMotion = useReducedMotion();
  const [times] = useState(() => schedule(value));
  const [elapsed, setElapsed] = useState(0);

  // One clock for every digit, so digits that turn over together do it in the same frame.
  useEffect(() => {
    const next = Math.min(...times.flat().filter((time) => time > elapsed));
    if (!run || next === Infinity) return;
    const timer = setTimeout(() => setElapsed(reducedMotion ? DURATION : next), reducedMotion ? 0 : next - elapsed);
    return () => clearTimeout(timer);
  }, [run, times, elapsed, reducedMotion]);

  return (
    <span ref={ref} className="flip-number">
      <span className="flip-text">{value}</span>
      <span aria-hidden="true" className="flip-tiles">
        {[...value].map((character, i) =>
          /\d/.test(character) ? (
            <FlipDigit key={i} times={times[value.slice(0, i).replace(/\D/g, '').length]} elapsed={elapsed} />
          ) : (
            <span key={i}>{character}</span>
          ),
        )}
      </span>
    </span>
  );
}
