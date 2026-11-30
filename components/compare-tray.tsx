'use client';

import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { X } from 'lucide-react';
import { ViewTransition } from 'react';
import { productImage } from '@/data/products';
import { compareLimit, useComparison } from './compare-state';

interface CompareTrayProps { href: string }

export function CompareTray({ href }: CompareTrayProps) {
  const pathname = usePathname();
  const { products,ids, toggle } = useComparison();
  if (!ids.length || pathname === href) return null;

  return <ViewTransition enter="tray-in" exit="tray-out">
    <aside className="compare-tray" aria-label="Comparison shortlist">
      <span className="tray-count">{ids.length} of {compareLimit}<span> selected</span></span>
      <ul className="tray-items">
        {ids.map((id) => {
          const product = products.find(p=>p.id===id);
          if (!product) return null;
          return <ViewTransition key={id} enter="count-in" exit="tray-out"><li><Image src={product.image??productImage(id)} alt="" width={28} height={28} />
            <span>{product.name}</span>
            <button type="button" className="icon-button" aria-label={'Remove ' + product.name} onClick={() => toggle(id)}><X size={15} /></button>
          </li></ViewTransition>;
        })}
      </ul>
      <Link className="button button-primary" href={href}>Compare <span className="tray-link-count">{ids.length}</span></Link>
    </aside>
  </ViewTransition>;
}
