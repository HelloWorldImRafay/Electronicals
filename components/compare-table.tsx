'use client';

import Link from 'next/link';
import { Tag, X } from 'lucide-react';
import { useDeferredValue, useState, ViewTransition } from 'react';
import { categorySpecs, formatPrice, specLabels, type Product, type SpecKey } from '@/data/products';
import { ProductImage } from './product-image';
import { SpecIcon } from './spec-icon';
import { compareLimit, useComparison } from './compare-state';

interface CompareTableProps { catalogueHref: string }

export function CompareTable({ catalogueHref }: CompareTableProps) {
  const { products,ids, toggle, clear } = useComparison();
  const findProduct=(id:string)=>products.find(p=>p.id===id);
  const [differencesOnly, setDifferencesOnly] = useState(false);
  const selected = ids.map(findProduct).filter((item): item is Product => Boolean(item));
  const orderedSpecs = new Set(selected.flatMap(product => [
    ...categorySpecs[product.category], ...Object.keys(product.specs) as SpecKey[],
  ]));
  const specs = [...orderedSpecs].filter(key => selected.some(product => product.specs[key]));
  const appliedDifferences = useDeferredValue(differencesOnly);
  const showDifferences = appliedDifferences && selected.length > 1;
  const visibleSpecs = specs.filter((spec) => !showDifferences || new Set(selected.map((item) => item.specs[spec])).size > 1);
  const samePrice = new Set(selected.map((product) => product.price)).size < 2;

  if (!selected.length) {
    return <section className="comparison-picker"><h2>Choose your first device</h2>
      <label>Device<select defaultValue="" onChange={event => toggle(event.target.value)}>
        <option disabled value="">Select a model</option>{products.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
      </select></label>
      <div className="comparison-picks">{['iphone-16','galaxy-s24','xiaomi-14'].filter(id=>findProduct(id)).map(id => <button key={id} onClick={() => toggle(id)}>
        <ProductImage id={id} alt="" sizes="180px"/>{findProduct(id)?.name}</button>)}</div>
    </section>;
  }

  return <>
    <div className="compare-controls">
      <div><span className="eyebrow">{selected.length} of {compareLimit} selected</span>
        {selected.length < compareLimit && <Link href={catalogueHref}>Add a product </Link>}
      </div>
      <div><label className="toggle"><input type="checkbox" checked={differencesOnly && selected.length > 1} disabled={selected.length < 2}
        onChange={(event) => setDifferencesOnly(event.target.checked)} /> Show differences only</label>
        <button type="button" className="button button-outline" onClick={clear}>Clear all</button>
      </div>
    </div>
    {selected.length === 3 && <p className="mobile-comparison-hint">Swipe or scroll to see all products.</p>}
    <div className="comparison-scroll" tabIndex={0} role="region" aria-label="Product comparison table. Scroll horizontally for more products.">
      <table className="comparison-table" data-columns={selected.length}>
        <caption className="sr-only">Compare the prices and specifications of your selected products</caption>
        <thead><tr><th scope="col" className="compare-row-label">Product</th>
          {selected.map((product) => <th scope="col" key={product.id}>
            <div className="compare-product">
              <button className="icon-button" type="button" aria-label={'Remove ' + product.name} onClick={() => toggle(product.id)}><X size={17} /></button>
              <ProductImage id={product.id} src={product.image} alt="" sizes="180px" />
              
              <Link href={'/products/' + product.id}>{product.name}</Link>
            </div>
          </th>)}
        </tr></thead>
        <tbody>
          {(!showDifferences || !samePrice) && <tr><th scope="row" className="compare-row-label"><span className="comparison-label"><Tag aria-hidden="true" /><span>Price</span></span></th>
            {selected.map((product) => <td className="price" key={product.id}>{formatPrice(product.price)}</td>)}</tr>}
          {visibleSpecs.map((spec) => <ViewTransition key={spec} enter="card-in" exit="card-out">
            <tr><th scope="row" className="compare-row-label"><span className="comparison-label"><SpecIcon spec={spec} /><span>{specLabels[spec]}</span></span></th>
              {selected.map((product) => <td key={product.id}>{product.specs[spec] ?? <span className="muted">N/A</span>}</td>)}
            </tr>
          </ViewTransition>)}
        </tbody>
      </table>
    </div>
    <p className="comparison-note">Battery estimates are manufacturer ratings. Demo prices are illustrative.</p>
  </>;
}
