import Image from 'next/image';
import { categorySpecs, specLabels, type Product } from '@/data/products';
import { specPhotos } from '@/data/spec-photos';
import { SpecIcon } from './spec-icon';

interface SpecSheetProps { product: Product }

export function SpecSheet({ product }: SpecSheetProps) {
  const order = [...new Set(['display', 'camera', 'chip', 'memory', ...categorySpecs[product.category], ...Object.keys(specLabels)] as (keyof typeof specLabels)[])];
  const keys = order.filter(key => product.specs[key]);
  const chipPhoto = specPhotos(product).chip;
  const source = product.source.startsWith('https://') ? product.source : 'https://support.apple.com/en-us/' + product.source;
  return <section className="spec-sheet" aria-labelledby="specs-title">
    <div className="sheet-heading"><h2 id="specs-title">Specifications</h2><a href={source}>Manufacturer details </a></div>
    <div className="spec-pairs">{keys.filter((_, index) => index % 2 === 0).map((first, index) =>
      <div className="sheet-feature" key={first}>
        <dl>{keys.slice(index * 2, index * 2 + 2).map(key =>
          <div key={key}>
            <dt>{key === 'chip' && chipPhoto
              ? <Image src={chipPhoto.src} alt="" width={28} height={28} className="inline-chip" unoptimized/>
              : <SpecIcon spec={key}/>}
              {specLabels[key]}
            </dt>
            <dd>{product.specs[key]}</dd>
          </div>)}</dl>
      </div>)}</div>
  </section>;
}