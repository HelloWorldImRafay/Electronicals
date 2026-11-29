'use client';

import { Check, Plus } from 'lucide-react';
import { compareLimit, useComparison } from './compare-state';

interface CompareButtonProps { id: string; name: string; prominent?: boolean }

export function CompareButton({ id, name, prominent = false }: CompareButtonProps) {
  const { ids, toggle } = useComparison();
  const selected = ids.includes(id);
  const full = ids.length >= compareLimit && !selected;
  const label = selected ? 'Added to compare' : full ? 'Comparison full' : 'Add to compare';
  return (
    <button type="button" className={'button ' + (selected ? 'button-selected' : prominent ? 'button-primary' : 'button-outline')}
      aria-pressed={selected} aria-disabled={full} aria-label={label + ': ' + name}
      onClick={() => { if (!full) toggle(id); }}>
      {selected ? <Check size={16} aria-hidden="true" /> : <Plus size={16} aria-hidden="true" />}
      {label}
    </button>
  );
}
