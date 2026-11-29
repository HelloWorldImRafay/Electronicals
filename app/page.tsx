import { BrandDirectory } from '@/components/brand-directory';
import { Shelf } from '@/components/shelf';
import type { Metadata } from 'next';
import { findProduct } from '@/data/products';

import { DeviceShowcase } from '@/components/device-showcase';


export const metadata: Metadata = {
  title: { absolute: 'Electronicals | Find your next upgrade' },
  description: 'Browse real electronics and compare phones, laptops, audio, tablets, and wearables side by side.',
};

const featured = ['galaxy-s24-plus', 'xiaomi-pad-6', 'airpods-pro-2', 'galaxy-book4-pro', 'xiaomi-watch-s3', 'ipad-mini'];

export default function Home() {
  return <>
    <DeviceShowcase devices={['galaxy-s24', 'xiaomi-14', 'iphone-16'].map((id) => findProduct(id)!)} />
    <BrandDirectory />
    <Shelf items={featured.map(id => findProduct(id)!)} />
  </>;
}
