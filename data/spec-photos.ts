import type { Product, SpecKey } from './products';
import { productImage } from './products';

type Photo = { src: string; alt: string };
const detail = (file: string, alt: string): Photo => ({ src: '/details/' + file + '.webp', alt });
const appleChips: Record<string, string> = {
  'A16 Bionic': 'a16', A16: 'a16', 'A17 Pro': 'a17pro', A18: 'a18', 'Apple M3': 'm3',
  'Apple M4': 'm4', 'Apple H1 (each cup)': 'h1', 'Apple H2': 'h2', 'Apple S8': 's8',
  'Apple S9': 's9', 'Apple S10': 's10',
};
const airDisplay = detail('air-display', 'MacBook Air display running Civilization VII');

const componentPhotos: Record<string, Partial<Record<SpecKey, Photo>>> = {
  'xiaomi-14': {
    display: detail('x14-display', 'Xiaomi 14 display bezel'),
    camera: detail('x14-camera', 'Light Fusion 900 camera sensor'),
    chip: detail('chips/snapdragon8gen3', 'Snapdragon 8 Gen 3 platform'),
    battery: detail('x14-battery', 'Xiaomi 14 battery design'),
    charging: detail('x14-charging', 'Xiaomi Surge charging system'),
  },
  'iphone-16': { camera: detail('iphone-camera', 'Camera Control in use on iPhone 16') },
  'macbook-air-13': { display: airDisplay },
  'macbook-air-15': { display: airDisplay },
  'macbook-pro-14': { display: detail('pro-display', 'MacBook Pro display and enclosure') },
  'airpods-max': { fit: detail('max-cushion', 'AirPods Max ear cushion'), noise: detail('max-driver', 'AirPods Max internal acoustic components') },
};

export function specPhotos(product: Product): Partial<Record<SpecKey, Photo>> {
  const photos = { ...componentPhotos[product.id] };
  const chip = product.specs.chip;
  if (product.brand === 'Apple' && chip && appleChips[chip]) {
    photos.chip = detail('chips/' + appleChips[chip], chip + ' processor');
  }
  const labels: Partial<Record<SpecKey, RegExp>> = { display: /front display|open display|watch face/i, camera: /camera detail|front and rear cameras/i,
    charging: /usb-c detail|left-side ports/i, noise: /noise control/i, fit: /ear tips|side profile/i, pencil: /keyboard profile/i };
  for (const [index, label] of (product.views ?? []).entries()) {
    const key = (Object.keys(labels) as SpecKey[]).find(key => labels[key]?.test(label));
    if (key && !photos[key]) photos[key] = { src: productImage(product.id, index + 1), alt: product.name + ' – ' + label };
  }
  const exterior = product.category === 'audio' ? 'fit' : 'display';
  photos[exterior] ??= { src: productImage(product.id), alt: product.name };
  return photos;
}
