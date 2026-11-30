import type { Metadata } from 'next';
import { DeviceFinder } from '@/components/device-finder';

export const metadata: Metadata = { title: 'Device finder', description: 'Find electronics by category and budget in PKR.' };

import {catalogue} from '@/lib/shop';
import {Advisor} from '@/components/commerce';
export default async function FinderPage() {
  return <div className="shell inner-page finder-page">
    <h1>Device finder</h1>
    <p className="heading-description">Choose a category and your maximum budget.</p>
    <DeviceFinder products={await catalogue()}/><Advisor/>
  </div>;
}