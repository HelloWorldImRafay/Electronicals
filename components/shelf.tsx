'use client';
import { useRef } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { ProductCard } from './product-card';
import type { Product } from '@/data/products';

export function Shelf({items}: {items: Product[]}) {
  const rail = useRef<HTMLDivElement>(null);
  function move(direction: number) {
    const el = rail.current;
    if (el?.firstElementChild) el.scrollBy({left:direction * (el.firstElementChild.clientWidth + 24),behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'});
  }
  return <section className="shell home-section"><div className="section-heading"><h2>On the shelf</h2>
    <div className="shelf-controls"><Link href="/products">Catalogue</Link><button aria-label="Previous shelf item" onClick={()=>move(-1)}><ChevronLeft/></button><button aria-label="Next shelf item" onClick={()=>move(1)}><ChevronRight/></button></div></div>
    <div className="shelf-rail" ref={rail}>{items.map(product=><ProductCard key={product.id} product={product}/>)}</div></section>;
}
