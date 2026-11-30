import { additionalProducts } from './additional-products';
export const brands = ['Apple', 'Samsung', 'Xiaomi'] as const;
export type BrandName = typeof brands[number];
export const categories = [
  { id: 'phones', label: 'Phones', singular: 'Phone', image: 'galaxy-s24' },
  { id: 'laptops', label: 'Laptops', singular: 'Laptop', image: 'macbook-air-13' },
  { id: 'audio', label: 'Audio', singular: 'Audio', image: 'airpods-max' },
  { id: 'tablets', label: 'Tablets', singular: 'Tablet', image: 'xiaomi-pad-6' },
  { id: 'wearables', label: 'Wearables', singular: 'Wearable', image: 'watch-ultra-2' },
] as const;

export type CategoryId = (typeof categories)[number]['id'];

export const specLabels = {
  display: 'Display', chip: 'Processor', memory: 'Memory', storage: 'Storage options',
  camera: 'Camera', battery: 'Battery', charging: 'Charging', weight: 'Weight',
  fit: 'Design', noise: 'Noise cancellation', connectivity: 'Connectivity',
  size: 'Case size', resistance: 'Water resistance', pencil: 'Stylus support',
} as const;

export type SpecKey = keyof typeof specLabels;

export interface Product {
  image?: string;
  brand: BrandName;
  id: string;
  name: string;
  category: CategoryId;
  price: number;
  description: string;
  specs: Partial<Record<SpecKey, string>>;
  source: string;
  views?: readonly string[];
}

export const products: Product[] = [
  ...additionalProducts,
{
  "brand": "Samsung",
  "id": "galaxy-s24",
  "name": "Galaxy S24",
  "category": "phones",
  "price": 219900,
  "source": "https://www.samsung.com/uk/smartphones/galaxy-s24/buy/",
  "views": [
    "Cobalt Violet",
    "Amber Yellow", 'Marble grey finish'
  ],
  "description": "A compact Samsung flagship with a 120 Hz display and a dedicated 3× telephoto lens.",
  "specs": {
    "display": "6.2″ Dynamic AMOLED 2X",
    "chip": "Exynos 2400 (UK)",
    "memory": "8 GB",
    "battery": "4,000 mAh typical",
    "storage": "128 / 256 GB",
    "camera": "50 MP main + 12 MP ultrawide + 10 MP telephoto",
    "weight": "167 g",
    "charging": "USB-C / wireless"
  }
},
{
  "brand": "Samsung",
  "id": "galaxy-s24-plus",
  "name": "Galaxy S24+",
  "category": "phones",
  "price": 279900,
  "source": "https://www.samsung.com/uk/smartphones/galaxy-s24/buy/",
  "views": [
    "Alternate finish",
    "Colour detail", 'Marble grey finish'
  ],
  "description": "A QHD+ display and a larger battery in the Galaxy S24 family.",
  "specs": {
    "display": "6.7″ Dynamic AMOLED 2X",
    "chip": "Exynos 2400 (UK)",
    "memory": "12 GB",
    "battery": "4,900 mAh typical",
    "storage": "256 / 512 GB",
    "camera": "50 MP main + 12 MP ultrawide + 10 MP telephoto",
    "weight": "196 g",
    "charging": "USB-C / wireless"
  }
},
{
  "brand": "Xiaomi",
  "id": "xiaomi-14",
  "name": "Xiaomi 14",
  "category": "phones",
  "price": 239900,
  "source": "https://www.mi.com/global/product/xiaomi-14/specs/",
  "views": [
    "Product portrait"
  ],
  "description": "A Leica triple-camera phone with a 120 Hz display and 90 W wired charging.",
  "specs": {
    "display": "6.36″ LTPO AMOLED",
    "chip": "Snapdragon 8 Gen 3",
    "memory": "12 GB LPDDR5X",
    "battery": "4,610 mAh typical",
    "storage": "256 / 512 GB",
    "camera": "50 MP main + 50 MP ultrawide + 50 MP telephoto",
    "weight": "193 g",
    "charging": "90 W wired / 50 W wireless"
  }
},
{
  "brand": "Xiaomi",
  "id": "xiaomi-pad-6",
  "name": "Xiaomi Pad 6",
  "category": "tablets",
  "price": 97900,
  "source": "https://www.mi.com/global/product/xiaomi-pad-6/specs/",
  "views": [
    "Product portrait"
  ],
  "description": "An aluminium tablet with a 144 Hz screen and four speakers.",
  "specs": {
    "display": "11″ LCD · 144 Hz",
    "chip": "Snapdragon 870",
    "storage": "128 / 256 GB",
    "camera": "13 MP rear",
    "weight": "490 g",
    "charging": "33 W wired"
  }
},
  { brand: 'Apple', id: 'iphone-16', name: 'iPhone 16', category: 'phones', price: 249900, source: '121029', views: ['Ultramarine sizes', 'Colour lineup', 'Camera Control'],
    description: 'A compact iPhone with Camera Control, an Action button, and a dual camera system.',
    specs: { display: '6.1″ OLED', chip: 'A18', storage: '128 / 256 / 512 GB', camera: '48 MP main + 12 MP ultrawide', battery: 'Up to 22 hr video', charging: 'USB-C / MagSafe', weight: '170 g' } },
  { brand: 'Apple', id: 'iphone-16e', name: 'iPhone 16e', category: 'phones', price: 189900, source: '122208', views: ['Front and rear cameras', 'USB-C detail'],
    description: 'A streamlined iPhone with the A18 chip, an Action button, and a single 48 MP rear camera.',
    specs: { display: '6.1″ OLED', chip: 'A18', storage: '128 / 256 / 512 GB', camera: '48 MP main', battery: 'Up to 26 hr video', charging: 'USB-C / Qi', weight: '167 g' } },
  { brand: 'Apple', id: 'iphone-15', name: 'iPhone 15', category: 'phones', price: 199900, source: '111831', views: ['Blue finish', 'Colour lineup'],
    description: 'An all-rounder with Dynamic Island, a 48 MP main camera, and USB-C charging.',
    specs: { display: '6.1″ OLED', chip: 'A16 Bionic', storage: '128 / 256 / 512 GB', camera: '48 MP main + 12 MP ultrawide', battery: 'Up to 20 hr video', charging: 'USB-C / MagSafe', weight: '171 g' } },
  { brand: 'Apple', id: 'macbook-air-13', name: 'MacBook Air 13″ (M4)', category: 'laptops', price: 324900, source: '122209', views: ['Left-side ports', 'Right-side ports', 'Open display'],
    description: 'A lightweight 13-inch notebook with a fanless design and Apple M4.',
    specs: { display: '13.6″ Liquid Retina', chip: 'Apple M4', memory: '16 / 24 / 32 GB', storage: '256 GB–2 TB SSD', battery: 'Up to 18 hr video', charging: 'MagSafe 3 / USB-C', weight: '1.24 kg' } },
  { brand: 'Apple', id: 'macbook-air-15', name: 'MacBook Air 15″ (M4)', category: 'laptops', price: 399900, source: '122210', views: ['Left-side ports', 'Right-side ports', '13-inch and 15-inch sizes'],
    description: 'A larger Liquid Retina display and six speakers in a slim, fanless notebook.',
    specs: { display: '15.3″ Liquid Retina', chip: 'Apple M4', memory: '16 / 24 / 32 GB', storage: '256 GB–2 TB SSD', battery: 'Up to 18 hr video', charging: 'MagSafe 3 / USB-C', weight: '1.51 kg' } },
  { brand: 'Apple', id: 'macbook-pro-14', name: 'MacBook Pro 14″ (M4)', category: 'laptops', price: 529900, source: '121552', views: ['Port layout 1', 'Port layout 2', 'Magic Keyboard detail'],
    description: 'A 14-inch notebook with a Liquid Retina XDR display and dedicated HDMI and SDXC ports.',
    specs: { display: '14.2″ Liquid Retina XDR', chip: 'Apple M4', memory: '16 / 24 / 32 GB', storage: '512 GB–2 TB SSD', battery: 'Up to 24 hr video', charging: 'MagSafe 3 / USB-C', weight: '1.55 kg' } },
  { brand: 'Apple', id: 'airpods-4', name: 'AirPods 4', category: 'audio', price: 42900, source: '121203', views: ['Earbuds and case close-up'],
    description: 'Open-fit wireless earbuds with personalized spatial audio and a USB-C case.',
    specs: { fit: 'Open-fit earbuds', chip: 'Apple H2', noise: 'None (standard model)', battery: 'Up to 5 hr listening', connectivity: 'Bluetooth 5.3', charging: 'USB-C case', weight: '4.3 g per earbud' } },
  { brand: 'Apple', id: 'airpods-pro-2', name: 'AirPods Pro 2', category: 'audio', price: 71900, source: '111834', views: ['Earbud detail', 'Silicone ear tips'],
    description: 'In-ear earbuds with silicone tips, Adaptive Audio, and a MagSafe USB-C charging case.',
    specs: { fit: 'In-ear earbuds', chip: 'Apple H2', noise: 'Active noise cancellation', battery: 'Up to 6 hr listening', connectivity: 'Bluetooth 5.3', charging: 'USB-C / MagSafe case', weight: '5.3 g per earbud' } },
  { brand: 'Apple', id: 'airpods-max', name: 'AirPods Max (USB-C)', category: 'audio', price: 159900, source: '121205', views: ['Side profile', 'Noise control detail', 'Colour lineup'],
    description: 'Over-ear headphones with a knit canopy, aluminium cups, and active noise cancellation.',
    specs: { fit: 'Over-ear headphones', chip: 'Apple H1 (each cup)', noise: 'Active noise cancellation', battery: 'Up to 20 hr listening', connectivity: 'Bluetooth 5.0', charging: 'USB-C', weight: '386.2 g' } },
  { brand: 'Apple', id: 'ipad-a16', name: 'iPad (A16)', category: 'tablets', price: 104900, source: '122240', views: ['Front display'],
    description: 'An everyday 11-inch tablet with USB-C and support for Apple Pencil.',
    specs: { display: '11″ Liquid Retina', chip: 'A16', storage: '128 / 256 / 512 GB', battery: 'Up to 10 hr Wi-Fi web', charging: 'USB-C', pencil: 'Pencil (USB-C / 1st gen)', weight: '477 g (Wi-Fi)' } },
  { brand: 'Apple', id: 'ipad-mini', name: 'iPad mini (A17 Pro)', category: 'tablets', price: 146900, source: '121456', views: ['Blue finish', 'Rear camera detail', 'Starlight finish'],
    description: 'A compact 8.3-inch tablet built for reading, drawing, and working on the move.',
    specs: { display: '8.3″ Liquid Retina', chip: 'A17 Pro', storage: '128 / 256 / 512 GB', battery: 'Up to 10 hr Wi-Fi web', charging: 'USB-C', pencil: 'Pencil Pro / Pencil (USB-C)', weight: '293 g (Wi-Fi)' } },
  { brand: 'Apple', id: 'ipad-air', name: 'iPad Air 11″ (M3)', category: 'tablets', price: 177900, source: '122241', views: ['Front and side', 'Rear and side', 'Keyboard profile'],
    description: 'An 11-inch tablet with the M3 chip, a laminated display, and Apple Pencil Pro support.',
    specs: { display: '11″ Liquid Retina', chip: 'Apple M3', storage: '128 GB–1 TB', battery: 'Up to 10 hr Wi-Fi web', charging: 'USB-C', pencil: 'Pencil Pro / Pencil (USB-C)', weight: '460 g (Wi-Fi)' } },
  { brand: 'Apple', id: 'watch-se', name: 'Apple Watch SE (2nd gen)', category: 'wearables', price: 67900, source: '111853', views: ['Silver aluminum finish'],
    description: 'An aluminium Apple Watch with activity tracking, heart-rate notifications, and fall detection.',
    specs: { display: 'Retina LTPO OLED', chip: 'Apple S8', storage: '32 GB', battery: 'Up to 18 hr normal use', size: '40 / 44 mm', resistance: '50 m', weight: '26.4 / 32.9 g (GPS)' } },
  { brand: 'Apple', id: 'watch-series-10', name: 'Apple Watch Series 10', category: 'wearables', price: 114900, source: '121202', views: ['Watch face close-up'],
    description: 'A slim Apple Watch with a wide-angle Always-On display and fast charging.',
    specs: { display: 'Always-On LTPO3 OLED', chip: 'Apple S10', storage: '64 GB', battery: 'Up to 18 hr normal use', size: '42 / 46 mm', resistance: '50 m' } },
  { brand: 'Apple', id: 'watch-ultra-2', name: 'Apple Watch Ultra 2', category: 'wearables', price: 224900, source: '111832', views: ['Black titanium finish'],
    description: 'A 49 mm titanium Apple Watch with precision dual-frequency GPS and an Action button.',
    specs: { display: 'Always-On LTPO2 OLED', chip: 'Apple S9', storage: '64 GB', battery: 'Up to 36 hr normal use', size: '49 mm', resistance: '100 m', weight: '61.4 g (natural titanium)' } },
];

export const categorySpecs: Record<CategoryId, SpecKey[]> = {
  phones: ['display', 'chip', 'camera', 'battery', 'storage', 'charging', 'weight'],
  laptops: ['display', 'chip', 'memory', 'storage', 'battery', 'charging', 'weight'],
  audio: ['fit', 'noise', 'battery', 'chip', 'connectivity', 'charging', 'weight'],
  tablets: ['display', 'chip', 'storage', 'pencil', 'battery', 'charging', 'weight'],
  wearables: ['size', 'display', 'chip', 'battery', 'resistance', 'storage', 'weight'],
};

export const findProduct = (id: string) => products.find((product) => product.id === id);
export const findCategory = (id: CategoryId) => categories.find((category) => category.id === id)!;
const overviewFiles: Record<string,string> = {
  'redmi-pad-pro': 'redmi-pad-pro-2', 'watch-ultra-2': 'watch-ultra-2-isolated',
  'watch-se': 'watch-se-cutout', 'watch-series-10': 'watch-series-10-cutout',
};
export const productImage = (id: string, view = 0) => '/products/' + (view ? id + '-' + (view + 1) : overviewFiles[id] ?? id) + '.webp';
const priceFormatter = new Intl.NumberFormat('en-PK');
export const formatPrice = (price: number) => 'Rs. ' + priceFormatter.format(price);
