'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { brands } from '@/data/products';

export function BrandDirectory() {
  const grid = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    if (!grid.current) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setVisible(true); observer.disconnect(); }
    }, { threshold: 0.15 });
    observer.observe(grid.current);
    return () => observer.disconnect();
  }, []);
  return <section className="shell home-section" aria-labelledby="brands-title">
    <div className="section-heading"><h2 id="brands-title">Browse by company</h2>
      <Link className="text-link" href="/products">All products </Link>
    </div>
    <div className="brand-directory" ref={grid} data-visible={visible}>
      {brands.map(brand => <Link key={brand} href={'/products?brand=' + brand} className="company-link">
        <Image src={'/brands/' + brand.toLowerCase() + '.svg'} width={90} height={60} alt={brand} unoptimized/>

      </Link>)}
    </div>
  </section>;
}
