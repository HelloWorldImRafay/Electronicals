import { BrandDirectory } from '@/components/brand-directory';
import { Shelf } from '@/components/shelf';
import type { Metadata } from 'next';
import {catalogue,best} from '@/lib/shop';
import {Ranking} from '@/components/commerce';

import { DeviceShowcase } from '@/components/device-showcase';


export const metadata: Metadata = {
  title: { absolute: 'Electronicals | Find your next upgrade' },
  description: 'Browse real electronics and compare phones, laptops, audio, tablets, and wearables side by side.',
};

const featured = ['galaxy-s24-plus', 'xiaomi-pad-6', 'airpods-pro-2', 'galaxy-book4-pro', 'xiaomi-watch-s3', 'ipad-mini'];

export default async function Home() {
 const products=await catalogue();const pick=(ids:string[])=>ids.flatMap(id=>products.filter(p=>p.id===id));const heroes=pick(["galaxy-s24","xiaomi-14","iphone-16"]);
  return <>
    {heroes.length>0&&<DeviceShowcase devices={heroes}/>}
    <BrandDirectory />
    <Shelf items={pick(featured)} />
    <Ranking initial={await best("week")}/>
  </>;
}
