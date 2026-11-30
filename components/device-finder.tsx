'use client';

import { useState, type FormEvent } from 'react';
import { categories, type Product } from '@/data/products';
import { ProductCard } from './product-card';

export function DeviceFinder({products}:{products:Product[]}) {
  const [category, setCategory] = useState('');
  const [budget, setBudget] = useState('');
  const [errors, setErrors] = useState({ category: '', budget: '' });
  const [matches, setMatches] = useState<Product[] | null>(null);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const maximum = Number(budget);
    const next = {
      category: category ? '' : 'Choose a category.',
      budget: Number.isSafeInteger(maximum) && maximum > 0 ? '' : 'Enter a positive whole amount in PKR.',
    };
    setErrors(next);
    if (next.category || next.budget) {
      document.getElementById(next.category ? 'finder-category' : 'finder-budget')?.focus();
      return;
    }
    setMatches(products.filter(product => product.category === category && product.price <= maximum).sort((a,b) => a.price - b.price));
  }

  return <>
    <form onSubmit={submit} noValidate className="finder-form">
      <div className="form-field"><label htmlFor="finder-category">Category</label>
        <select id="finder-category" required value={category} aria-invalid={!!errors.category} aria-describedby={errors.category ? 'category-error' : undefined}
          onChange={event => {setCategory(event.target.value); setMatches(null); setErrors({...errors, category: ''});}}>
          <option value="">Select a category</option>{categories.map(item => <option key={item.id} value={item.id}>{item.label}</option>)}
        </select>{errors.category && <p id="category-error" className="field-error">{errors.category}</p>}</div>
      <div className="form-field"><label htmlFor="finder-budget">Maximum budget (PKR)</label>
        <input id="finder-budget" type="number" inputMode="numeric" min="1" step="1" required value={budget}
          aria-invalid={!!errors.budget} aria-describedby={errors.budget ? 'budget-error' : undefined}
          onChange={event => {setBudget(event.target.value); setMatches(null); setErrors({...errors, budget: ''});}} />
        {errors.budget && <p id="budget-error" className="field-error">{errors.budget}</p>}</div>
      <button className="button button-primary">Find devices</button>
    </form>
    <div role="status">{matches && <h2 className="finder-count">{matches.length ? matches.length + (matches.length === 1 ? ' matching device' : ' matching devices') : 'No matches. Try a higher budget or another category.'}</h2>}</div>
    {matches && <div className="product-grid">{matches.map(product => <ProductCard key={product.id} product={product}/>)}</div>}
  </>;
}