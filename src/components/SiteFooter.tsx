import Image from 'next/image';
import SocialLinks from '@/components/SocialLinks';

export default function SiteFooter() {
  return (
    <footer className="site-footer flex flex-col items-center gap-4 px-6 pt-8 pb-20">
      <Image src="/mylogo.png" alt="Jonathan Kang" width={240} height={240} className="signoff white-art" />
      <SocialLinks />
    </footer>
  );
}
