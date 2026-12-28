import Image from 'next/image';
import { TrendsCover } from '@/components/TrendsMock';
import type { Highlight } from '@/lib/highlights';

/** The picture for a highlight, filling its .highlight-cover. */
export default function HighlightCover({ cover, sizes, priority }: Pick<Highlight, 'cover'> & { sizes: string; priority?: boolean }) {
  if (cover === 'trends') return <TrendsCover />;
  return <Image src={cover.src} alt={cover.alt} fill sizes={sizes} className="object-cover" priority={priority} />;
}
