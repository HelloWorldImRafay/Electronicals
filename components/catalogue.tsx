'use client';

import { Search, SearchX } from 'lucide-react';
import { useDeferredValue, useState, ViewTransition } from 'react';
import { brands, categories, type BrandName, type CategoryId, type Product } from '@/data/products';
import { ProductCard } from './product-card';
import { categoryIcons } from './spec-icon';

type SortOrder = 'featured' | 'price-low' | 'price-high' | 'name';
interface CatalogueProps { initialBrand: BrandName | 'all'; items: Product[]; initialCategory: CategoryId | 'all' }

export function Catalogue({ items, initialCategory, initialBrand }: CatalogueProps) {
  const [brand, setBrand] = useState(initialBrand);
  const [category, setCategory] = useState<CategoryId | 'all'>(initialCategory);
  const [query, setQuery] = useState('');
  const [order, setOrder] = useState<SortOrder>('featured');
  const search = useDeferredValue(query).trim().toLowerCase();
  const appliedCategory = useDeferredValue(category);
  const appliedOrder = useDeferredValue(order);
  const matches = items.filter((item) => (brand === 'all' || item.brand === brand) && (appliedCategory === 'all' || item.category === appliedCategory)
    && (item.brand + ' ' + item.name + ' ' + item.category + ' ' + item.description).toLowerCase().includes(search));

  if (appliedOrder === 'price-low') matches.sort((a, b) => a.price - b.price);
  if (appliedOrder === 'price-high') matches.sort((a, b) => b.price - a.price);
  if (appliedOrder === 'name') matches.sort((a, b) => a.name.localeCompare(b.name));

  return <>
    <div className="catalogue-controls">
      <div className="category-tabs" role="group" aria-label="Filter by category">
        <button type="button" aria-pressed={category === 'all'} onClick={() => setCategory('all')}>All products</button>
        {categories.map(({ id, label }) => {
          const Icon = categoryIcons[id];
          return <button type="button" key={id} aria-label={label} title={label} data-category={id} aria-pressed={category === id} onClick={() => setCategory(id)}>
            <Icon size={22} aria-hidden="true" /><span className="category-name"><span>{label}</span></span>
          </button>;
        })}
      </div>
      <div className="catalogue-fields">
        <label className="search-field"><Search size={18} aria-hidden="true" /><span className="sr-only">Search products</span>
          <input type="search" placeholder="Search products…" value={query} onChange={(event) => setQuery(event.target.value)} />
        </label>
        <label className="sort-field"><span>Company</span><select aria-label="Company" value={brand} onChange={event => setBrand(event.target.value as BrandName | 'all')}>
          <option value="all">All companies</option>{brands.map(name => <option key={name}>{name}</option>)}
        </select></label>
        <label className="sort-field"><span>Sort by</span>
          <select value={order} onChange={(event) => setOrder(event.target.value as SortOrder)}>
            <option value="featured">Featured</option>
            <option value="price-low">Price: low to high</option>
            <option value="price-high">Price: high to low</option>
            <option value="name">Name: A to Z</option>
          </select>
        </label>
      </div>
    </div>
    <div className="result-summary"><p role="status">{matches.length} {matches.length === 1 ? 'product' : 'products'}</p></div>
    {matches.length ? <section aria-labelledby="catalogue-results">
      <h2 id="catalogue-results" className="sr-only">Product results</h2>
      <div className="product-grid">{matches.map((product) =>
      <ViewTransition key={product.id} enter="card-in" exit="card-out" update="card-move">
        <ProductCard product={product} />
      </ViewTransition>)}</div></section> :
      <div className="empty-state"><SearchX size={32} aria-hidden="true" /><h2>No products found</h2>
        <p>Try a different search or category.</p>
        <button type="button" className="button button-outline" onClick={() => { setQuery(''); setCategory('all'); setBrand('all'); }}>Reset filters</button>
      </div>}
  </>;
}
