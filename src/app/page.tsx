import Image from 'next/image';
import type { ReactNode } from 'react';
import CardStand from '@/components/CardStand';
import ExperienceTimeline from '@/components/ExperienceTimeline';
import HeroName from '@/components/HeroName';
import Reveal from '@/components/Reveal';
import SectionNav from '@/components/SectionNav';
import SectionTransitions from '@/components/SectionTransitions';
import ThemeCord from '@/components/ThemeCord';

const EMAIL = 'mailto:jkangg3@gmail.com';

const socials = [
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/jonathankang3/', icon: '/linkedin.png' },
  { label: 'Email', href: EMAIL, icon: '/email.png' },
  { label: 'GitHub', href: 'https://github.com/Jkang3', icon: '/github.png' },
];

const interests = [
  {
    place: 'On the clock',
    detail: 'I care most about frontend work: building things for the web that people actually enjoy using.',
  },
  {
    place: 'On the court',
    detail: 'Basketball, tennis, volleyball, or pretty much any sport you throw my way.',
  },
  {
    place: 'At the table',
    detail: (
      <>
        I’m a huge foodie, always looking for the next great spot. If you have a recommendation,{' '}
        <a
          href={EMAIL}
          className="text-sky underline decoration-sky/40 underline-offset-4 transition-colors duration-150 hover:decoration-sky"
        >
          send it my way
        </a>
        .
      </>
    ),
  },
];

function SocialLinks() {
  return (
    <ul className="flex items-center gap-1">
      {socials.map(({ label, href, icon }) => {
        const external = href.startsWith('http');
        return (
          <li key={label}>
            <a
              href={href}
              target={external ? '_blank' : undefined}
              rel={external ? 'noopener noreferrer' : undefined}
              aria-label={label}
              className="flex size-12 items-center justify-center rounded-full opacity-80 transition-opacity duration-150 hover:opacity-100"
            >
              <Image src={icon} alt="" width={32} height={32} className="white-art" />
            </a>
          </li>
        );
      })}
    </ul>
  );
}

type StageProps = { id: string; enter?: boolean; exit?: boolean; className?: string; children: ReactNode };

/** A section that takes part in the scroll handover. See SectionTransitions. */
function Stage({ id, enter, exit, className = '', children }: StageProps) {
  return (
    <section id={id} tabIndex={-1} className="stage" data-enter={enter || undefined} data-exit={exit || undefined}>
      <div className="stage-out">
        <div className={`stage-body ${className}`}>{children}</div>
      </div>
    </section>
  );
}

export default function HomePage() {
  return (
    <>
      <a
        href="#main"
        className="fixed top-4 left-4 z-70 -translate-y-24 rounded-full bg-ink px-5 py-2.5 font-medium text-night focus-visible:translate-y-0"
      >
        Skip to content
      </a>
      <header className="site-header fixed inset-x-0 top-0 z-50">
        <SectionNav />
      </header>
      <ThemeCord />
      <SectionTransitions />

      <main id="main" tabIndex={-1}>
        <Stage id="top" exit className="stage-hero">
          <div className="mx-auto grid min-h-svh max-w-6xl items-center justify-items-center gap-12 px-6 pt-32 pb-20 md:grid-cols-2 md:gap-16">
            <div data-pop className="grid w-full justify-items-center">
              <Reveal blur={0} className="portrait">
                <div className="portrait-disc" />
                <div className="portrait-cutout">
                  <Image src="/me.png" alt="Jonathan Kang in a Georgia Tech graduation gown" width={500} height={500} priority />
                </div>
              </Reveal>
            </div>

            <div className="w-full">
              <h1 data-pop className="text-[clamp(3.5rem,8.5vw,7rem)] leading-[0.96] font-medium tracking-[-0.04em]">
                <HeroName />
              </h1>
              <div data-pop>
                <Reveal delay={0.45}>
                  <p className="mt-6 text-lg text-balance text-mist sm:text-xl">Product-minded software engineer</p>
                </Reveal>
              </div>
              <div data-pop>
                <Reveal delay={0.55} className="mt-8 flex flex-wrap items-center gap-4">
                  <a
                    href="/Resume.pdf"
                    target="_blank"
                    rel="noopener"
                    className="flex h-11 items-center gap-2 rounded-full bg-ink pr-4 pl-5 font-medium text-night transition-[background-color,color,transform] duration-150 hover:bg-brand hover:text-white active:scale-[0.98]"
                  >
                    Resume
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
                      <path d="M4.5 11.5l7-7M5.5 4.5h6v6" />
                    </svg>
                  </a>
                  <SocialLinks />
                </Reveal>
              </div>
            </div>
          </div>
        </Stage>

        <Stage id="about" enter exit>
          <div className="mx-auto max-w-6xl px-6 pt-28 pb-20 md:py-32">
            <div className="grid gap-x-20 gap-y-12 md:grid-cols-[7fr_5fr] md:grid-rows-[auto_1fr]">
              <div data-pop>
                <h2 className="section-title">About me</h2>
                <p className="mt-8 text-2xl leading-snug tracking-[-0.01em] text-pretty text-ink lg:text-[2rem]">
                  Hey, I’m Jonathan. I studied Computer Science at Georgia Tech, concentrating in People and Media,
                  and most recently worked on Threads at Meta.
                </p>
              </div>

              <div data-pop className="md:row-span-2">
                  <CardStand />
              </div>

              <dl data-pop className="self-end border-b border-line">
                {interests.map(({ place, detail }) => (
                  <div key={place} className="grid gap-x-8 gap-y-1 border-t border-line py-6 sm:grid-cols-[9rem_1fr]">
                    <dt className="font-medium text-ink">{place}</dt>
                    <dd className="leading-relaxed text-pretty text-mist">{detail}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </Stage>

        <Stage id="experience" enter>
          <div className="mx-auto max-w-6xl px-6 pt-28 pb-20 md:py-32">
            <h2 data-pop className="section-title mb-12 md:mb-16">Experience</h2>
            <div data-pop className="origin-top">
              <ExperienceTimeline />
            </div>
          </div>
        </Stage>
      </main>

      <footer className="site-footer flex flex-col items-center gap-4 px-6 pt-8 pb-20">
        <Image src="/mylogo.png" alt="Jonathan Kang" width={240} height={240} className="signoff white-art" />
        <SocialLinks />
      </footer>
    </>
  );
}
