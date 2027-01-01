import { useEffect, useState } from 'react';
import {
  Check,
  ChevronDown,
  Copy,
  MessageCircle,
  Minus,
  Pencil,
  Plus,
  Ruler,
  Upload,
} from 'lucide-react';
import { ProductFrame } from '../components/ProductFrame';
import { SizeGuideModal } from '../components/SizeGuideModal';
import { LightboxModal } from '../components/LightboxModal';
import {
  GALLERY_SLOTS,
  ORDERING_STEPS,
  WHATSAPP_DISPLAY,
  buildProductOrderMessage,
  buildWhatsAppOrderUrl,
  formatPrice,
  ORIGINAL_PRICE,
  resolveProductSlotImage,
} from '../data/product';
import type { CatalogProduct, SizeOption, UploadedPhotosMap } from '../types';

interface ProductDetailPageProps {
  product: CatalogProduct;
  photos: UploadedPhotosMap;
  selectedSize: SizeOption;
  onSelectSize: (size: SizeOption) => void;
  activeSlotIndex: number;
  onChangeSlotIndex: (index: number) => void;
  onOpenUploader: () => void;
  isOwnerUnlocked: boolean;
  onOwnerEditProduct: (product: CatalogProduct) => void;
}

export function ProductDetailPage({
  product,
  photos,
  selectedSize,
  onSelectSize,
  activeSlotIndex,
  onChangeSlotIndex,
  onOpenUploader,
  isOwnerUnlocked,
  onOwnerEditProduct,
}: ProductDetailPageProps) {
  const [quantity, setQuantity] = useState(1);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [showMessagePreview, setShowMessagePreview] = useState(false);
  const [copied, setCopied] = useState(false);

  const safeSizes = product.sizes.length > 0 ? product.sizes : ['M'];
  const effectiveSize = safeSizes.includes(selectedSize) ? selectedSize : safeSizes[0];

  useEffect(() => {
    setQuantity(1);
  }, [product.id]);

  const activeSlot = GALLERY_SLOTS[activeSlotIndex] ?? GALLERY_SLOTS[0];
  const activeImage = resolveProductSlotImage(product, activeSlot.id, activeSlotIndex, photos);
  const totalPrice = product.price * quantity;
  const whatsappUrl = buildWhatsAppOrderUrl(product, effectiveSize, quantity);
  const messageText = buildProductOrderMessage(product, effectiveSize, quantity);

  // Build resolved map for lightbox
  const resolvedPhotosMap: UploadedPhotosMap = {};
  GALLERY_SLOTS.forEach((slot, idx) => {
    const resolved = resolveProductSlotImage(product, slot.id, idx, photos);
    if (resolved) resolvedPhotosMap[slot.id] = resolved;
  });

  const handleCopyMessage = async () => {
    try {
      await navigator.clipboard.writeText(messageText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setShowMessagePreview(true);
    }
  };

  return (
    <div className="animate-page-enter pb-24 md:pb-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10 py-8 sm:py-12">
        {/* Quiet breadcrumb */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6 sm:mb-8">
          <p className="text-xs text-[#8A8579]">
            VANTICO <span aria-hidden="true" className="mx-1.5">/</span> Shop{' '}
            <span aria-hidden="true" className="mx-1.5">/</span>{' '}
            <span className="text-[#F5F2EB]">{product.name}</span>
          </p>
          {isOwnerUnlocked && (
            <button
              type="button"
              onClick={() => onOwnerEditProduct(product)}
              className="inline-flex items-center gap-1.5 border border-[#D4AF37]/40 px-3.5 py-2 text-xs font-medium text-[#E8C96A] hover:border-[#D4AF37] cursor-pointer min-h-[38px]"
            >
              <Pencil className="w-3.5 h-3.5" />
              <span>Edit product &amp; price</span>
            </button>
          )}
        </div>

        {/* Contiguous Product Detail Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-start">
          {/* Left: Gallery */}
          <div className="lg:col-span-6 lg:sticky lg:top-24 space-y-4">
            <ProductFrame
              slot={activeSlot}
              imageUrl={activeImage}
              onClick={() => setLightboxIndex(activeSlotIndex)}
              onUploadRequest={isOwnerUnlocked ? onOpenUploader : undefined}
              aspectClass="aspect-[3/4]"
            />

            <div className="flex gap-2.5 overflow-x-auto hide-scrollbar pb-1" role="tablist" aria-label="Product gallery angles">
              {GALLERY_SLOTS.map((slot, idx) => {
                const isActive = idx === activeSlotIndex;
                return (
                  <button
                    key={slot.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => onChangeSlotIndex(idx)}
                    className={`w-16 sm:w-[76px] shrink-0 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] ${
                      isActive ? 'ring-1 ring-[#D4AF37] opacity-100' : 'opacity-60 hover:opacity-95'
                    }`}
                  >
                    <ProductFrame
                      slot={slot}
                      imageUrl={resolvedPhotosMap[slot.id]}
                      compact
                      aspectClass="aspect-[3/4]"
                    />
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between text-xs text-[#8A8579] pt-1">
              <span>
                {activeSlot.label} · {activeSlotIndex + 1} of {GALLERY_SLOTS.length}
              </span>
              {isOwnerUnlocked && (
                <button
                  type="button"
                  onClick={onOpenUploader}
                  className="inline-flex items-center gap-1.5 text-[#E8C96A] hover:text-[#F5F2EB] transition-colors cursor-pointer py-1"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>Preview local photos</span>
                </button>
              )}
            </div>
          </div>

          {/* Right: Sticky Purchase Module */}
          <div className="lg:col-span-6 lg:sticky lg:top-24 space-y-7">
            <div className="pb-6 border-b border-white/[0.08]">
              <p className="text-xs tracking-[0.18em] text-[#D4AF37]">
                {product.collection}
              </p>
              <h1 className="mt-2 font-display text-3xl sm:text-4xl text-[#F5F2EB] tracking-[0.04em]">
                {product.name}
              </h1>
              <div className="mt-4 flex flex-wrap items-baseline gap-3">
                <span className="text-2xl sm:text-3xl font-semibold text-[#E8C96A] tabular-nums">
                  {product.price < ORIGINAL_PRICE && <s className="opacity-50 mr-2">{formatPrice(ORIGINAL_PRICE)}</s>}
                  {formatPrice(product.price)}
                </span>
                <span className="text-xs text-[#8A8579]">
                  {product.inStock
                    ? 'Direct WhatsApp order · No online payment'
                    : 'Currently out of stock · Message to check restock'}
                </span>
              </div>
            </div>

            {/* Size selector */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-[#F5F2EB]">
                  Size: <span className="text-[#E8C96A]">{effectiveSize}</span>
                </span>
                <button
                  type="button"
                  onClick={() => setSizeGuideOpen(true)}
                  className="inline-flex items-center gap-1.5 text-xs text-[#B8B3A6] hover:text-[#E8C96A] underline underline-offset-4 transition-colors cursor-pointer min-h-[36px]"
                >
                  <Ruler className="w-3.5 h-3.5" />
                  <span>Size guide</span>
                </button>
              </div>

              <div className="flex flex-wrap gap-2.5">
                {safeSizes.map((size) => {
                  const active = size === effectiveSize;
                  return (
                    <button
                      key={size}
                      type="button"
                      onClick={() => onSelectSize(size)}
                      aria-pressed={active}
                      className={`min-h-[50px] min-w-[60px] px-4 text-sm font-semibold border transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] ${
                        active
                          ? 'border-[#D4AF37] bg-[#D4AF37] text-[#080808]'
                          : 'border-white/[0.14] bg-[#111111] text-[#F5F2EB] hover:border-[#D4AF37]/60'
                      }`}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quantity selector */}
            <div className="flex items-center justify-between py-4 border-y border-white/[0.08]">
              <div>
                <p className="text-sm font-medium text-[#F5F2EB]">Quantity</p>
                <p className="text-xs text-[#8A8579] tabular-nums mt-0.5">
                  Total: {formatPrice(totalPrice)}
                </p>
              </div>

              <div className="inline-flex items-center border border-white/[0.14] bg-[#111111]">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  disabled={quantity <= 1}
                  aria-label="Decrease quantity"
                  className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] text-[#F5F2EB] hover:text-[#E8C96A] disabled:opacity-35 transition-colors cursor-pointer disabled:cursor-not-allowed"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-10 text-center text-sm font-semibold text-[#F5F2EB] tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                  disabled={quantity >= 10}
                  aria-label="Increase quantity"
                  className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] text-[#F5F2EB] hover:text-[#E8C96A] disabled:opacity-35 transition-colors cursor-pointer disabled:cursor-not-allowed"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Primary WhatsApp ordering action */}
            <div className="space-y-3">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2.5 btn-gold px-6 py-4 min-h-[54px] text-sm font-semibold tracking-[0.08em]"
              >
                <MessageCircle className="w-5 h-5" />
                <span>{product.inStock ? 'ORDER ON WHATSAPP' : 'CHECK RESTOCK ON WHATSAPP'}</span>
              </a>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#8A8579]">
                <span>Opens chat with {WHATSAPP_DISPLAY}</span>
                <button
                  type="button"
                  onClick={handleCopyMessage}
                  className="inline-flex items-center gap-1.5 text-[#B8B3A6] hover:text-[#E8C96A] transition-colors cursor-pointer py-1"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#D4AF37]" />
                      <span className="text-[#E8C96A]">Message copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy order message</span>
                    </>
                  )}
                </button>
              </div>

              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => setShowMessagePreview((v) => !v)}
                  aria-expanded={showMessagePreview}
                  className="inline-flex items-center gap-1.5 text-xs text-[#8A8579] hover:text-[#F5F2EB] transition-colors cursor-pointer py-1"
                >
                  <span>Preview pre-filled WhatsApp message</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform duration-200 ${
                      showMessagePreview ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {showMessagePreview && (
                  <pre className="mt-2 p-4 bg-[#111111] border border-[#D4AF37]/20 text-xs leading-relaxed text-[#B8B3A6] whitespace-pre-wrap font-sans">
                    {messageText}
                  </pre>
                )}
              </div>
            </div>

            {/* Product description & highlights */}
            <div className="pt-6 border-t border-white/[0.08] space-y-4">
              <h2 className="font-display text-base tracking-[0.08em] text-[#F5F2EB]">
                Description
              </h2>
              <p className="text-sm leading-relaxed text-[#B8B3A6]">
                {product.description || 'Details coming soon. Message us on WhatsApp for inquiries.'}
              </p>
              {product.highlights.length > 0 && (
                <ul className="space-y-2 pt-1 text-sm text-[#B8B3A6]">
                  {product.highlights.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <span className="mt-2 h-[1px] w-3 bg-[#D4AF37] shrink-0" aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>

        {/* Ordering process band */}
        <section className="mt-20 pt-14 border-t border-white/[0.08]">
          <div className="max-w-xl mb-10">
            <p className="text-xs tracking-[0.18em] text-[#D4AF37] mb-2">Ordering Process</p>
            <h2 className="font-display text-2xl text-[#F5F2EB] tracking-[0.04em]">
              Simple, direct, no checkout forms.
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {ORDERING_STEPS.map((step) => (
              <div key={step.number} className="border-t border-[#D4AF37]/30 pt-4 space-y-2">
                <span className="font-display text-sm text-[#D4AF37] tabular-nums">
                  {step.number}.
                </span>
                <h3 className="font-sans text-sm font-semibold text-[#F5F2EB]">{step.title}</h3>
                <p className="text-xs leading-relaxed text-[#8A8579]">{step.description}</p>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Sticky mobile bottom CTA */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-30 border-t border-[#D4AF37]/25 bg-[#0A0A0A]/96 backdrop-blur-md px-4 pt-2.5 pb-safe">
        <div className="flex items-center gap-3">
          <div className="shrink-0 leading-tight">
            <p className="text-[11px] text-[#8A8579]">Size {effectiveSize}</p>
            <p className="text-sm font-semibold text-[#E8C96A] tabular-nums">
              {formatPrice(totalPrice)}
            </p>
          </div>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 inline-flex items-center justify-center gap-2 btn-gold min-h-[46px] px-4 text-xs font-semibold tracking-[0.06em] whitespace-nowrap"
          >
            <MessageCircle className="w-4 h-4" />
            <span>ORDER ON WHATSAPP</span>
          </a>
        </div>
      </div>

      <SizeGuideModal
        open={sizeGuideOpen}
        selectedSize={effectiveSize}
        onSelectSize={onSelectSize}
        onClose={() => setSizeGuideOpen(false)}
      />

      <LightboxModal
        slots={GALLERY_SLOTS}
        activeIndex={lightboxIndex}
        photos={resolvedPhotosMap}
        onClose={() => setLightboxIndex(null)}
        onChangeIndex={(idx) => {
          setLightboxIndex(idx);
          onChangeSlotIndex(idx);
        }}
        onOpenUploader={onOpenUploader}
      />
    </div>
  );
}
