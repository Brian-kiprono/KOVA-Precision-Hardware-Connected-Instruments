export type ProductCategory = 'smartphone' | 'laptop' | 'wearable' | 'audio';

export type ProductId = 'kova-one' | 'kova-studio-15' | 'kova-chrono' | 'kova-acoustic-h1';

export interface ProductFinish {
  id: string;
  name: string;
  hex: string;
  secondaryHex: string;
  metalness: number;
  roughness: number;
  clearcoat: number;
  description: string;
}

export interface ProductOption {
  id: string;
  label: string;
  priceDelta: number;
  detail: string;
}

export interface ProductHotspot {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  metric: string;
  position: [number, number, number];
  cameraPreset: 'front' | 'angle' | 'side' | 'rear' | 'detail';
}

export interface ProductSpecifications {
  display: string;
  dimensions: string;
  weight: string;
  processor: string;
  memory: string;
  storage: string;
  camera: string;
  battery: string;
  connectivity: string;
  materials: string;
  audio?: string;
  sensors?: string;
}

export interface ProductStoryChapter {
  index: string;
  title: string;
  summary: string;
  metricLabel: string;
  metricValue: string;
}

export interface Product {
  id: ProductId;
  slug: string;
  name: string;
  category: ProductCategory;
  categoryLabel: string;
  tagline: string;
  shortDescription: string;
  longDescription: string;
  basePrice: number;
  availability: string;
  heroImage: string | null;
  galleryCaption: string;
  finishes: ProductFinish[];
  configurationLabel: string;
  configurations: ProductOption[];
  specifications: ProductSpecifications;
  highlights: { label: string; value: string; unit: string }[];
  hotspots: ProductHotspot[];
  storyChapters: ProductStoryChapter[];
  relatedIds: ProductId[];
}

export interface CartItem {
  key: string;
  productId: ProductId;
  name: string;
  categoryLabel: string;
  finishId: string;
  finishName: string;
  finishHex: string;
  configId: string;
  configLabel: string;
  unitPrice: number;
  quantity: number;
  heroImage: string | null;
}

export interface DemoOrderReceipt {
  orderNumber: string;
  placedAt: string;
  customerName: string;
  customerEmail: string;
  shippingCity: string;
  items: CartItem[];
  subtotal: number;
}
