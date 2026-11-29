import type { Metadata } from 'next';
import { DeviceFinder } from '@/components/device-finder';

export const metadata: Metadata = { title: 'Device finder', description: 'Find electronics by category and budget in PKR.' };

export default function FinderPage() {
  return <div className="shell inner-page finder-page">
    <h1>Device finder</h1>
    <p className="heading-description">Choose a category and your maximum budget.</p>
    <DeviceFinder />
  </div>;
}