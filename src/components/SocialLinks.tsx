import Image from 'next/image';

export const EMAIL = 'mailto:jkangg3@gmail.com';

const socials = [
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/jonathankang3/', icon: '/linkedin.png' },
  { label: 'Email', href: EMAIL, icon: '/email.png' },
  { label: 'GitHub', href: 'https://github.com/Jkang3', icon: '/github.png' },
];

export default function SocialLinks() {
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
