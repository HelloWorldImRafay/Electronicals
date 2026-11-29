import Link from 'next/link';
import { PackageOpen } from 'lucide-react';

export default function NotFound() {
  return <div className="shell inner-page">
    <div className="empty-state compare-empty">
      <div className="large-icon"><PackageOpen size={31} aria-hidden="true" /></div>
      <h1>Page not found.</h1>
      <p>Browse the catalogue to find the device you’re looking for.</p>
      <Link href="/products" className="button button-primary">Browse products </Link>
    </div>
  </div>;
}
