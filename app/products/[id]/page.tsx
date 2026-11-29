import type { Metadata } from 'next';

import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

import Image from 'next/image';

import { featurePhotos } from '@/data/feature-photos';



import { notFound } from 'next/navigation';

import { ViewTransition } from 'react';

import { CompareButton } from '@/components/compare-button';

import { ProductGallery } from '@/components/product-gallery';



import { SpecSheet } from '@/components/spec-sheet';

import { findCategory, findProduct, formatPrice, products } from '@/data/products';



interface ProductPageProps { params: Promise<{ id: string }> }



export function generateStaticParams() {

  return products.map(({ id }) => ({ id }));

}



export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {

  const product = findProduct((await params).id);

  return product ? { title: product.name, description: product.description } : {

    title: 'Product not found', description: 'This product is unavailable in the Electronicals catalogue.',

  };

}



export default async function ProductPage({ params }: ProductPageProps) {

  const product = findProduct((await params).id);

  if (!product) notFound();

  const photo = featurePhotos[product.id];



  const category = findCategory(product.category);



  return <ViewTransition enter="page-in">

    <div className="shell inner-page detail-page">

      <Link href={'/products?category=' + category.id} className="button button-outline detail-back"><ArrowLeft size={17} aria-hidden="true"/> Back to {category.label.toLowerCase()}</Link>

      <ProductGallery id={product.id} name={product.name} views={product.views ?? []}
        action={<CompareButton id={product.id} name={product.name} prominent />}>
          <h1>{product.name}</h1>

          <p className="heading-description">{product.description}</p>

          <div className="detail-price"><span className="price">{formatPrice(product.price)}</span></div>

          <div className="device-options">{(['chip','memory','storage'] as const).map(key => {

            const spec = product.specs[key];

            if (!spec) return null;

            const options = spec.includes(' / ') ? spec.split(' / ') :

              spec.includes('–2 TB SSD') ? [...(spec.startsWith('256') ? ['256 GB'] : []), '512 GB', '1 TB', '2 TB'] :

              spec === '128 GB–1 TB' ? ['128 GB','256 GB','512 GB','1 TB'] : [];

            if (options.length < 2) return null;

            return <fieldset className="variant-buttons" key={key}><legend>{key === 'chip' ? 'Processor' : key === 'memory' ? 'RAM' : 'Storage'}</legend>
              {options.map((value,index) => <label key={value}>
                <input type="radio" name={product.id + '-' + key} value={value} defaultChecked={index === 0}/>
                <span>{/^\d+$/.test(value) ? value + ' GB' : value}</span>
              </label>)}
            </fieldset>;

          })}</div>

      </ProductGallery>
      <SpecSheet product={product} />

      <figure className="phone-story">
        <p>{photo.line}</p>
        <Image src={photo.src} alt={product.name} width={photo.width} height={photo.height}
          sizes="(max-width:650px) 90vw, 590px" />
      </figure>

    </div>

  </ViewTransition>;

}

