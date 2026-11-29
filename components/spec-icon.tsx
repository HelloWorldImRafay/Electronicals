import {
  BatteryCharging, Bluetooth, Camera, Cpu, Droplets, HardDrive, Headphones, Laptop,
  MemoryStick, Monitor, PenLine, Plug, Ruler, Smartphone, Waves, Watch, Weight, Tablet,
} from 'lucide-react';
import type { CategoryId, SpecKey } from '@/data/products';

const specIcons = {
  display: Monitor, chip: Cpu, memory: MemoryStick, storage: HardDrive, camera: Camera,
  battery: BatteryCharging, charging: Plug, weight: Weight, fit: Headphones, noise: Waves,
  connectivity: Bluetooth, size: Ruler, resistance: Droplets, pencil: PenLine,
};

export const categoryIcons = {
  phones: Smartphone, laptops: Laptop, audio: Headphones, tablets: Tablet, wearables: Watch,
} satisfies Record<CategoryId, typeof Smartphone>;

interface SpecIconProps { spec: SpecKey; className?: string }

export function SpecIcon({ spec, className }: SpecIconProps) {
  if (['display', 'camera', 'battery', 'charging', 'fit', 'noise', 'connectivity', 'resistance', 'pencil', 'storage'].includes(spec)) return <span aria-hidden="true" className={'ios-spec-icon ' + (className ?? '')} style={{maskImage: 'url(/icons/' + spec + '.svg)'}} />;
  const Icon = specIcons[spec];
  return <Icon className={className} aria-hidden="true" strokeWidth={1.65} />;
}
