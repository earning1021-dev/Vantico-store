export type PageRoute = 'home' | 'shop' | 'product' | 'about' | 'contact';

export type SizeOption = string;

export interface CatalogProduct {
  id: string;
  name: string;
  price: number;
  collection: string;
  description: string;
  sizes: string[];
  highlights: string[];
  imageUrls: string[];
  inStock: boolean;
  isVisible: boolean;
  isFeatured: boolean;
  sortOrder: number;
  ownerId?: string;
  isSeededFallback?: boolean;
}

export interface GallerySlot {
  id: string;
  label: string;
  caption: string;
  aspectLabel: string;
}

/** Local preview photos keyed by `${productId}::${slotId}` */
export type UploadedPhotosMap = Record<string, string>;

export interface SizeMeasurement {
  size: string;
  chestIn: string;
  lengthIn: string;
  shoulderIn: string;
  chestCm: string;
  lengthCm: string;
  shoulderCm: string;
}

export interface OrderingStep {
  number: string;
  title: string;
  description: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}
