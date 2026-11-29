import type { Metadata } from 'next';
import Link from 'next/link';
import { ViewTransition } from 'react';
import { CompareTable } from '@/components/compare-table';
import { PageHeading } from '@/components/page-heading';

export const metadata: Metadata = {
  title: 'Compare products',
  description: 'See the specs and demo prices of up to three electronics products side by side.',
};

export default function ComparePage() {
  return <ViewTransition enter="page-in">
    <div className="shell inner-page">
      <PageHeading title="Compare devices." description="See specifications and prices side by side."
        action={<Link href="/products" className="text-link"> Back to products</Link>} />
      <CompareTable catalogueHref="/products" />
    </div>
  </ViewTransition>;
}
