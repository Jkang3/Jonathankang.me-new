import Image from 'next/image';
import TiltedCard from '@/components/react-bits/TiltedCard';

/** The Buzz photo as a trading card, in a clear case on an acrylic display stand. */
export default function CardStand() {
  return (
    <figure className="card-stand">
      <TiltedCard
        containerWidth="100%"
        containerHeight="auto"
        imageWidth="100%"
        imageHeight="auto"
        rotateAmplitude={7}
        scaleOnHover={1}
        glare={0.6}
        shadow={0.35}
        radius={18}
        showTooltip={false}
        gyroscope={false}
        intro={false}
        className="card-case"
      >
        <div className="card-case-body">
          <div className="card-face">
            <p className="card-title">Jonathan &amp; Buzz</p>
            <div className="card-photo">
              <Image
                src="/buzz.jpg"
                alt="Jonathan taking a selfie with Buzz, the Georgia Tech mascot"
                fill
                sizes="(min-width: 768px) 360px, 85vw"
                className="object-cover"
              />
            </div>
            <figcaption className="card-note">
              <span>Georgia Tech</span>
              <span>Class of 2025</span>
            </figcaption>
          </div>
        </div>
      </TiltedCard>
      <div aria-hidden="true" className="stand">
        <div className="stand-base" />
        <div className="stand-prong left-[12%]" />
        <div className="stand-prong right-[12%]" />
      </div>
    </figure>
  );
}
