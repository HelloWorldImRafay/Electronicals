 'use client';
import { usePathname } from 'next/navigation';
import Image from 'next/image';
import { Landmark } from 'lucide-react';
import Link from 'next/link';
import { Brand } from './brand';

interface SiteFooterProps { links: readonly { label: string; href: string }[] }

export function SiteFooter({ links }: SiteFooterProps) {
  const home = usePathname() === '/';
  return <footer className="site-footer">
    <div className="shell footer-content">
      <div className="footer-signature"><Brand /></div>
      <nav aria-label="Footer navigation">{links.map(({ href, label }) => <Link key={href} href={href}>{label}</Link>)}</nav>
    </div>
    {home && <div className="shell payment-strip" aria-label="Payment methods (demo)">
      <Image src="/brands/visa.svg" alt="Visa" width={46} height={32}/>
      <Image src="/brands/mastercard.svg" alt="Mastercard" width={40} height={32}/>
      <span className="bank-method" title="Pakistani bank transfer"><Landmark size={22} aria-hidden="true"/>Raast</span>
    </div>}
  </footer>;
}
