import {catalogue} from '@/lib/shop';
import type { Metadata } from 'next';
import { ViewTransition } from 'react';
import { Catalogue } from '@/components/catalogue';
import { PageHeading } from '@/components/page-heading';
import { brands, categories } from '@/data/products';

export const metadata: Metadata = {
  title: 'Products',
  description: 'Browse real phones, laptops, headphones, tablets, and wearables. Filter by category and build a comparison.',
};

interface ProductsPageProps { searchParams: Promise<{ category?: string | string[]; brand?: string | string[] }> }

export default async function ProductsPage({ searchParams }: ProductsPageProps) {
  const { category, brand } = await searchParams;
  const initialBrand = brands.find(item => item === brand) ?? 'all';
  const initialCategory = categories.find((item) => item.id === category)?.id ?? 'all';
  return <ViewTransition enter="page-in">
    <div className="shell inner-page">
      <PageHeading title="Find your tech." description="Explore real devices by category and add up to three to compare." />
      <Catalogue key={initialBrand + initialCategory} initialBrand={initialBrand} items={await catalogue()} initialCategory={initialCategory} />
    </div>
  </ViewTransition>;
}
