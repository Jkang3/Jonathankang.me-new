'use client';

import { motion, MotionConfig } from 'motion/react';
import type { ReactNode } from 'react';

type RevealProps = { as?: 'div' | 'span'; children: ReactNode; className?: string; delay?: number; blur?: number };

/** Fades content in from a soft blur on load, matching the BlurText entrance on the name. */
export default function Reveal({ as = 'div', children, className, delay = 0, blur = 6 }: RevealProps) {
  const Tag = motion[as];

  return (
    <MotionConfig reducedMotion="user">
      <Tag
        className={className}
        initial={{ opacity: 0, y: 12, ...(blur && { filter: `blur(${blur}px)` }) }}
        animate={{ opacity: 1, y: 0, ...(blur && { filter: 'blur(0px)' }) }}
        transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}
      >
        {children}
      </Tag>
    </MotionConfig>
  );
}
