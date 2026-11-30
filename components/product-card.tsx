import Link from 'next/link';
import { formatPrice, type Product } from '@/data/products';
import { ProductImage } from './product-image';
import { CompareButton } from './compare-button';

interface ProductCardProps { product: Product }

export function ProductCard({ product }: ProductCardProps) {
  return <article className="product-card" data-category={product.category}>
    <Link href={'/products/' + product.id} className="card-media" aria-label={'View ' + product.name}>
      <ProductImage id={product.id} src={product.image} alt="" sizes="(max-width: 550px) 85vw, (max-width: 900px) 45vw, 325px" shared />
      
    </Link>
    <div className="card-content">
      
      <h3><Link href={'/products/' + product.id}>{product.name}</Link></h3>
      <div className="card-bottom">
        <p className="price">{formatPrice(product.price)}</p>
        <CompareButton id={product.id} name={product.name} />
      </div>
    </div>
  </article>;
}
