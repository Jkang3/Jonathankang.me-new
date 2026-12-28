import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import FlipNumber from '@/components/FlipNumber';
import HighlightCover from '@/components/HighlightCover';
import Reveal from '@/components/Reveal';
import { TrendsComparison } from '@/components/TrendsMock';
import { highlights } from '@/lib/highlights';

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return highlights.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const highlight = highlights.find((entry) => entry.slug === slug);
  return highlight ? { title: `${highlight.title} | Jonathan Kang`, description: highlight.summary } : {};
}

const textLink =
  'text-sky underline decoration-sky/40 underline-offset-4 transition-colors duration-150 hover:decoration-sky';

export default async function HighlightPage({ params }: Props) {
  const { slug } = await params;
  const highlight = highlights.find((entry) => entry.slug === slug);
  if (!highlight) notFound();
  const { title, subtitle, cover, summary, background, contributions, facts, results, gallery, links, credit } = highlight;
  const next = highlights[(highlights.indexOf(highlight) + 1) % highlights.length];

  return (
    <main id="main" tabIndex={-1} className="mx-auto max-w-6xl px-6 pt-28 pb-20 md:pt-32">
      <Link href="/#highlights" className={`-my-2 inline-block py-2 ${textLink}`}>
        All highlights
      </Link>

      <div className="mt-8 grid items-center gap-x-16 gap-y-10 md:grid-cols-2">
        <Reveal>
          <h1 className="text-[clamp(2.5rem,5vw,4rem)] leading-[1.05] font-medium tracking-[-0.03em] text-balance">
            {title}
          </h1>
          <p className="mt-3 text-lg text-mist">{subtitle}</p>
          <p className="mt-8 text-2xl leading-snug tracking-[-0.01em] text-pretty">{summary}</p>
        </Reveal>
        <Reveal delay={0.1} className="highlight-cover">
          <HighlightCover cover={cover} sizes="(min-width: 1152px) 520px, (min-width: 768px) 46vw, 90vw" priority />
        </Reveal>
      </div>

      <div className="mt-20 grid gap-x-16 gap-y-12 md:mt-28 md:grid-cols-[2fr_1fr]">
        <div className="max-w-2xl">
          <h2 className="text-2xl font-medium">What I did</h2>
          <ul className="mt-5 border-b border-line text-lg">
            {contributions.map((item) => (
              <li key={item} className="border-t border-line py-4 text-pretty">
                {item}
              </li>
            ))}
          </ul>
          {results && (
            <dl className="mt-10 flex flex-wrap gap-x-16 gap-y-6">
              {results.map(({ value, label }) => (
                <div key={label} className="flex flex-col-reverse">
                  <dt className="mt-3 text-mist">{label}</dt>
                  <dd>
                    <FlipNumber value={value} />
                  </dd>
                </div>
              ))}
            </dl>
          )}
          <h2 className="mt-14 text-2xl font-medium">About the feature</h2>
          <p className="mt-5 text-lg leading-relaxed text-pretty text-mist">{background}</p>
        </div>

        <div>
          <dl className="grid gap-5">
            {facts.map(({ label, value }) => (
              <div key={label}>
                <dt className="text-mist">{label}</dt>
                <dd className="mt-0.5 font-medium">{value}</dd>
              </div>
            ))}
          </dl>
          {links && (
            <>
              <p className="mt-8 text-mist">Read more</p>
              <ul>
                {links.map(({ label, href }) => (
                  <li key={href}>
                    <a href={href} target="_blank" rel="noopener noreferrer" className={`inline-block py-1.5 ${textLink}`}>
                      {label}
                    </a>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </div>

      {cover === 'trends' && <TrendsComparison />}

      {gallery && (
        <ul className="mt-20 grid gap-8 md:grid-cols-2">
          {gallery.map(({ src, alt, width, height, caption }) => (
            <li key={src}>
              <figure>
                <Image
                  src={src}
                  alt={alt}
                  width={width}
                  height={height}
                  sizes="(min-width: 1152px) 536px, (min-width: 768px) 46vw, 90vw"
                  className="w-full rounded-[20px]"
                />
                <figcaption className="mt-3 text-mist">{caption}</figcaption>
              </figure>
            </li>
          ))}
        </ul>
      )}
      <p className="mt-10 text-sm text-mist">{credit}</p>

      <Link href={`/highlights/${next.slug}`} className="mt-16 block border-t border-line pt-8 text-mist hover:text-ink">
        Next highlight
        <span className="mt-1 block text-3xl font-medium tracking-[-0.02em] text-ink">{next.title}</span>
      </Link>
    </main>
  );
}
