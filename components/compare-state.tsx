'use client';

import { createContext, startTransition, useContext, useEffect, useState, type ReactNode } from 'react';
import type { Product } from '@/data/products';

const storageKey = 'electronicals:compare';
export const compareLimit = 3;

interface CompareState {
  products: Product[];
  pair: (a:string,b:string)=>void;
  ids: string[];
  notice: string;
  toggle: (id: string) => void;
  clear: () => void;
}

const Context = createContext<CompareState | null>(null);

function readSelection(products:Product[]): string[] {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(storageKey) ?? '[]');
    if (Array.isArray(stored)) {
      return [...new Set(stored.filter((id): id is string => typeof id === 'string' && products.some(p=>p.id===id)))].slice(0, compareLimit);
    }
  } catch {}
  return [];
}

interface CompareProviderProps { children: ReactNode; products:Product[] }

export function CompareProvider({ children,products }: CompareProviderProps) {
  const [ids, setIds] = useState<string[]>([]);
  const [notice, setNotice] = useState('');
  const [ready, setReady] = useState(false);

  useEffect(() => {
    startTransition(() => {
      setIds(readSelection(products));
      setReady(true);
    });
    function syncSelection(event: StorageEvent) {
      if (event.key === storageKey || event.key === null) setIds(readSelection(products));
    }
    window.addEventListener('storage', syncSelection);
    return () => window.removeEventListener('storage', syncSelection);
  }, [products]);

  useEffect(() => {
    if (!ready) return;
    try {
      const value = JSON.stringify(ids);
      if (localStorage.getItem(storageKey) !== value) localStorage.setItem(storageKey, value);
    } catch {}
  }, [ids, ready]);

  function toggle(id: string) {
    const product = products.find(p=>p.id===id);
    if (!product) return;
    const selected = ids.includes(id);
    if (!selected && ids.length >= compareLimit) {
      setNotice('Your comparison is full. Remove a product to add another.');
      return;
    }
    setNotice(product.name + (selected ? ' removed from comparison.' : ' added to comparison.'));
    startTransition(() => setIds((current) => {
      if (current.includes(id)) return current.filter((item) => item !== id);
      return current.length < compareLimit ? [...current, id] : current;
    }));
  }

  function clear() {
    setNotice('Comparison cleared.');
    startTransition(() => setIds([]));
  }

  return <Context.Provider value={{ products,pair:(a,b)=>setIds([a,b]),ids, notice, toggle, clear }}>
    <span className="sr-only" role="status">{notice}</span>
    {children}
  </Context.Provider>;
}

export function useComparison() {
  const state = useContext(Context);
  if (!state) throw new Error('CompareProvider is required');
  return state;
}
