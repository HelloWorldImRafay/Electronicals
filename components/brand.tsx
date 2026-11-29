import Link from 'next/link';
import { Zap } from 'lucide-react';

interface BrandProps { footer?: boolean }

export function Brand({ footer = false }: BrandProps) {
  return <Link href="/" className={footer ? 'brand brand-footer' : 'brand'}>
    {footer && <span className="brand-mark"><Zap size={17} fill="currentColor" aria-hidden="true" /></span>}
    Electronicals<span className="brand-dot">.</span>
  </Link>;
}
