import type {
  CatalogProduct,
  FaqItem,
  GallerySlot,
  OrderingStep,
  SizeMeasurement,
  SizeOption,
  UploadedPhotosMap,
} from '../types';

export const BRAND_NAME = 'VANTICO';
export const WHATSAPP_DISPLAY = '+91 8886188708';
export const WHATSAPP_NUMBER = '918886188708';
export const CURRENCY_SYMBOL = '$';

export const ORIGINAL_PRICE = 65;

export const DEFAULT_PRODUCT: CatalogProduct = {
  id: 'arise-solo-hoodie',
  name: 'ARISE SOLO HOODIE',
  price: 55,
  collection: 'Signature Release',
  description:
    'Designed for quiet presence and everyday movement. The ARISE SOLO HOODIE pairs a clean, structured silhouette with minimal VANTICO detailing—built without clutter, excess branding, or seasonal noise. Order directly over WhatsApp with no account registration or online checkout.',
  sizes: ['S', 'M', 'L', 'XL', 'XXL'],
  highlights: [
    'Clean solo-edition streetwear silhouette',
    'Minimal gold-inspired VANTICO identity',
    'Available across sizes S, M, L, XL, and XXL',
    'Direct order confirmation on WhatsApp',
  ],
  imageUrls: [
    '/Vantico-store/front.jpg',
    '/Vantico-store/back.jpg',
    '/Vantico-store/neck.jpg',
    '/Vantico-store/model.jpg',
    '/Vantico-store/flatlay.jpg',
  ],
  inStock: true,
  isVisible: true,
  isFeatured: true,
  sortOrder: 0,
  isSeededFallback: true,
};

// Keep PRODUCT export for backwards compatibility in shared copy
export const PRODUCT = {
  ...DEFAULT_PRODUCT,
  currencySymbol: CURRENCY_SYMBOL,
  tagline: 'Refined monochrome streetwear shaped around the VANTICO emblem.',
};

export const GALLERY_SLOTS: GallerySlot[] = [
  {
    id: 'front',
    label: 'Front View',
    caption: 'Primary garment profile — photo pending upload',
    aspectLabel: '3:4 Studio Frame',
  },
  {
    id: 'back',
    label: 'Back View',
    caption: 'Rear cut and print placement — photo pending upload',
    aspectLabel: '3:4 Studio Frame',
  },
  {
    id: 'emblem',
    label: 'Emblem Detail',
    caption: 'Close-up of the VANTICO horse mark — photo pending upload',
    aspectLabel: '3:4 Macro Frame',
  },
  {
    id: 'fabric',
    label: 'Fabric & Stitch',
    caption: 'Close texture and seam finishing — photo pending upload',
    aspectLabel: '3:4 Texture Frame',
  },
  {
    id: 'fit',
    label: 'Fit & Drape',
    caption: 'Full worn silhouette reference — photo pending upload',
    aspectLabel: '3:4 Lookbook Frame',
  },
];

export const SIZE_CHART: SizeMeasurement[] = [
  { size: 'S', chestIn: '38', lengthIn: '26', shoulderIn: '18', chestCm: '97', lengthCm: '66', shoulderCm: '46' },
  { size: 'M', chestIn: '40', lengthIn: '27', shoulderIn: '19', chestCm: '102', lengthCm: '69', shoulderCm: '48' },
  { size: 'L', chestIn: '42', lengthIn: '28', shoulderIn: '20', chestCm: '107', lengthCm: '71', shoulderCm: '51' },
  { size: 'XL', chestIn: '44', lengthIn: '29', shoulderIn: '21', chestCm: '112', lengthCm: '74', shoulderCm: '53' },
  { size: 'XXL', chestIn: '46', lengthIn: '30', shoulderIn: '22', chestCm: '117', lengthCm: '76', shoulderCm: '56' },
];

export const ORDERING_STEPS: OrderingStep[] = [
  {
    number: '01',
    title: 'Choose your size',
    description: 'Select your preferred size and set the quantity you would like to order.',
  },
  {
    number: '02',
    title: 'Tap Order on WhatsApp',
    description: 'WhatsApp opens instantly with a pre-filled message containing the product name, price, and size.',
  },
  {
    number: '03',
    title: 'Confirm in chat',
    description: 'Send the message to +91 8886188708 and share your delivery city and address directly in WhatsApp.',
  },
  {
    number: '04',
    title: 'Arrange delivery',
    description: 'Our team confirms stock availability, dispatch timing, and next steps personally with you.',
  },
];

export const FAQS: FaqItem[] = [
  {
    question: 'Do I need to create an account or pay online?',
    answer:
      'No. VANTICO does not use customer accounts, online payment gateways, or card forms. Every order is started directly through WhatsApp.',
  },
  {
    question: 'What happens when I tap ORDER ON WHATSAPP?',
    answer:
      'Your phone or browser opens a chat with +91 8886188708 with the product name, price, selected size, and quantity ready to send.',
  },
  {
    question: 'Which sizes are available?',
    answer:
      'Each product lists its available sizes on the shop and product pages (for the ARISE SOLO HOODIE: S, M, L, XL, and XXL).',
  },
  {
    question: 'How do I check stock or ask a sizing question?',
    answer:
      'Use the Contact page or message +91 8886188708 directly on WhatsApp. We respond personally to sizing, availability, and order inquiries.',
  },
];

export function formatPrice(amount: number): string {
  return `${CURRENCY_SYMBOL}${Math.max(0, amount).toLocaleString('en-IN')}`;
}

export function buildOrderMessage(
  productNameOrSize: string,
  sizeOrQuantity?: SizeOption | number,
  quantityOrProduct?: number,
  unitPrice?: number,
): string {
  // Backwards-compatible overload or structured product order
  if (typeof unitPrice === 'number') {
    const productName = productNameOrSize;
    const size = String(sizeOrQuantity ?? 'M');
    const qty = typeof quantityOrProduct === 'number' ? quantityOrProduct : 1;
    const total = unitPrice * qty;
    const qtyLine = qty > 1 ? `\nQuantity: ${qty}\nTotal: ${formatPrice(total)}` : '';
    return `Hello VANTICO, I would like to order:\n\nProduct: ${productName}\nPrice: ${formatPrice(unitPrice)}\nSize: ${size}${qtyLine}\n\nPlease confirm availability and delivery details.`;
  }

  const size = productNameOrSize;
  const qty = typeof sizeOrQuantity === 'number' ? sizeOrQuantity : 1;
  const total = DEFAULT_PRODUCT.price * qty;
  const qtyLine = qty > 1 ? `\nQuantity: ${qty}\nTotal: ${formatPrice(total)}` : '';
  return `Hello VANTICO, I would like to order:\n\nProduct: ${DEFAULT_PRODUCT.name}\nPrice: ${formatPrice(DEFAULT_PRODUCT.price)}\nSize: ${size}${qtyLine}\n\nPlease confirm availability and delivery details.`;
}

export function buildProductOrderMessage(
  product: Pick<CatalogProduct, 'name' | 'price'>,
  size: SizeOption,
  quantity = 1,
): string {
  return buildOrderMessage(product.name, size, quantity, product.price);
}

export function buildWhatsAppOrderUrl(
  product: Pick<CatalogProduct, 'name' | 'price'>,
  size: SizeOption,
  quantity = 1,
): string {
  const message = buildProductOrderMessage(product, size, quantity);
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

export function buildWhatsAppInquiryUrl(message: string): string {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

export function getPhotoKey(productId: string, slotId: string): string {
  return `${productId}::${slotId}`;
}

export function resolveProductSlotImage(
  product: CatalogProduct,
  slotId: string,
  slotIndex: number,
  localPhotos: UploadedPhotosMap,
): string | undefined {
  const local = localPhotos[getPhotoKey(product.id, slotId)] ?? (product.id === DEFAULT_PRODUCT.id ? localPhotos[slotId] : undefined);
  if (local) return local;
  const remote = product.imageUrls?.[slotIndex];
  if (remote && remote.trim()) return remote.trim();
  return undefined;
}

export function sanitizeProductSlug(name: string): string {
  const cleaned = name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  const suffix = Math.random().toString(36).slice(2, 6);
  return cleaned ? `${cleaned}-${suffix}` : `item-${Date.now()}`;
}
