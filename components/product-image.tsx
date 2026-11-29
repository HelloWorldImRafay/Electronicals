import Image from 'next/image';
import { ViewTransition } from 'react';
import { productImage } from '@/data/products';

interface ProductImageProps {
  id: string;
  alt: string;
  sizes: string;
  view?: number;
  shared?: boolean;
  priority?: boolean;
  original?: boolean;
  src?: string;
}

export function ProductImage({ id, alt, sizes, view = 0, shared = false, priority = false, original = false, src }: ProductImageProps) {
  const image = <div className="product-image">
    <Image unoptimized={original} src={src ?? productImage(id, view)} alt={alt} fill sizes={sizes} preload={priority} />
  </div>;
  return shared ? <ViewTransition name={'product-' + id} share="product-morph">{image}</ViewTransition> : image;
}
