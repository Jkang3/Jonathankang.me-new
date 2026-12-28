'use client';

import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react';
import Image from 'next/image';
import { useRef } from 'react';
import { VerticalTimeline, VerticalTimelineElement } from 'react-vertical-timeline-component';
import 'react-vertical-timeline-component/style.min.css';

const jobs = [
  {
    role: 'Software Engineer',
    company: 'Meta, New York, NY',
    date: 'Jul 2025 – Aug 2026',
    summary:
      'Shipped iOS features for Threads Communities, reaching 500M+ monthly users. Launched the Community Champion program (+5.3% DAU) and built the iOS Trends redesign, lifting search trends CTR by up to 8.8%.',
    logo: { src: '/meta.png', width: 40, height: 27 },
  },
  {
    role: 'Software Engineer Intern',
    company: 'Keysight Technologies, San Francisco, CA',
    date: 'May 2024 – Aug 2024',
    summary:
      'Built Angular and TypeScript components for viewing, filtering and exporting spectrum recordings, including data tables and API-driven exports. Set up secure remote connections to keep PostgreSQL databases in sync across machines.',
    logo: { src: '/keysight.png', width: 48, height: 48 },
  },
  {
    role: 'Software Engineer Intern',
    company: 'Multimedia, Atlanta, GA',
    date: 'May 2023 – Aug 2023',
    summary:
      'Developed a responsive React, Next.js and Tailwind frontend with a built-in markdown editor that made publishing faster. Built the serverless backend on AWS Lambda, connected to MongoDB.',
    logo: { src: '/multimedia.png', width: 52, height: 52 },
  },
];

export default function ExperienceTimeline() {
  const ref = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  const { scrollY } = useScroll();
  // Measured live, because the section is held in place for part of the scroll.
  const progress = useTransform(scrollY, () => {
    const box = ref.current?.getBoundingClientRect();
    return box ? Math.min(1, Math.max(0, (window.innerHeight * 0.6 - box.top) / box.height)) : 0;
  });
  const smoothed = useSpring(progress, { stiffness: 200, damping: 40 });

  return (
    <div ref={ref} className="experience">
      <motion.div
        aria-hidden="true"
        className="experience-progress"
        style={{ scaleY: reducedMotion ? progress : smoothed }}
      />
      <VerticalTimeline lineColor="var(--color-line)">
        {jobs.map((job) => (
          <VerticalTimelineElement
            key={job.company}
            className="vertical-timeline-element--work"
            date={job.date}
            icon={<Image src={job.logo.src} alt="" width={job.logo.width} height={job.logo.height} />}
            intersectionObserverProps={{ triggerOnce: true, rootMargin: '0px 0px -80px 0px' }}
          >
            <h3 className="vertical-timeline-element-title">{job.role}</h3>
            <h4 className="vertical-timeline-element-subtitle">{job.company}</h4>
            <p>{job.summary}</p>
          </VerticalTimelineElement>
        ))}
      </VerticalTimeline>
    </div>
  );
}
