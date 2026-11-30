import {catalogue} from '@/lib/shop';
import type { Metadata } from 'next';
import { CompareProvider } from '@/components/compare-state';

import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';
import '@fontsource-variable/inter/wght.css';

import './globals.css';
import './shop.css';

export const metadata: Metadata = {
  title: { default: 'Electronicals | Browse and compare tech', template: '%s | Electronicals' },
  description: 'Explore real phones, laptops, audio, tablets, and wearables. Compare up to three devices side by side.',
};

const links = [
  { label: 'Home', href: '/' },
  { label: 'Products', href: '/products' },
  { label: 'Account', href: '/dashboard' },
  {label:'Bag',href:'/cart'},
  { label: 'Device finder', href: '/finder' },
] as const;

export const dynamic='force-dynamic';
export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body>
        <a className="skip-link" href="#main-content">Skip to content</a>
        <CompareProvider products={await catalogue()}>
          <SiteHeader links={links} />
          <main id="main-content">{children}</main>
          <SiteFooter links={links} />

        </CompareProvider>
      </body>
    </html>
  );
}

