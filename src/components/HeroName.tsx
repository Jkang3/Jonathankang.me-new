import BlurText from '@/components/react-bits/BlurText';
import Reveal from '@/components/Reveal';

const reveal = { trigger: 'load', blur: 6, distance: 12, direction: 'bottom' } as const;

/** The name, followed by dots that loop like a typing indicator. */
export default function HeroName() {
  return (
    <span translate="no" className="-ml-[0.05em] block">
      <BlurText text="Jonathan" {...reveal} />{' '}
      <span className="flex">
        <BlurText text="Kang" {...reveal} />
        <Reveal as="span" delay={0.35} className="block">
          <span aria-hidden="true" className="typing-dots">
            <span>.</span>
            <span>.</span>
            <span>.</span>
          </span>
        </Reveal>
      </span>
    </span>
  );
}
