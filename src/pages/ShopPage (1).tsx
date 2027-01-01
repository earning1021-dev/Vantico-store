import { ArrowRight, EyeOff, MessageCircle, Pencil, Plus } from 'lucide-react';
import { ProductFrame } from '../components/ProductFrame';
import {
  GALLERY_SLOTS,
  buildWhatsAppOrderUrl,
  formatPrice,
  ORIGINAL_PRICE,
  resolveProductSlotImage,
} from '../data/product';
import type { CatalogProduct, SizeOption, UploadedPhotosMap } from '../types';

interface ShopPageProps {
  products: CatalogProduct[];
  photos: UploadedPhotosMap;
  selectedSize: SizeOption;
  onSelectSize: (size: SizeOption) => void;
  onOpenProductWithSlot: (productId: string, index: number) => void;
  isOwnerUnlocked: boolean;
  onOwnerAddProduct: () => void;
  onOwnerEditProduct: (product: CatalogProduct) => void;
}

export function ShopPage({
  products,
  photos,
  selectedSize,
  onSelectSize,
  onOpenProductWithSlot,
  isOwnerUnlocked,
  onOwnerAddProduct,
  onOwnerEditProduct,
}: ShopPageProps) {
  const singleProduct = products.length === 1 ? products[0] : null;

  return (
    <div className="animate-page-enter mx-auto max-w-7xl px-4 sm:px-6 lg:px-10 py-12 sm:py-16">
      {/* Page header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 border-b border-white/[0.08]">
        <div>
          <p className="text-xs tracking-[0.18em] text-[#D4AF37] mb-2">Shop</p>
          <h1 className="font-display text-3xl sm:text-4xl text-[#F5F2EB] tracking-[0.04em]">
            {products.length === 1 ? 'Current Release' : 'All Releases'}
          </h1>
          <p className="mt-2 text-sm text-[#8A8579]">
            {products.length} {products.length === 1 ? 'piece' : 'pieces'} · Order directly on WhatsApp
          </p>
        </div>

        {/* Owner-only inline Add Product action — never rendered for buyers */}
        {isOwnerUnlocked && (
          <button
            type="button"
            onClick={onOwnerAddProduct}
            className="inline-flex items-center gap-2 self-start sm:self-auto btn-gold px-5 py-2.5 text-xs font-semibold tracking-[0.06em] cursor-pointer min-h-[44px]"
          >
            <Plus className="w-4 h-4" />
            <span>Add product</span>
          </button>
        )}
      </div>

      {/* Single flagship showcase */}
      {singleProduct ? (
        <>
          <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            <div className="lg:col-span-5">
              <ProductFrame
                slot={GALLERY_SLOTS[0]}
                imageUrl={resolveProductSlotImage(singleProduct, GALLERY_SLOTS[0].id, 0, photos)}
                onClick={() => onOpenProductWithSlot(singleProduct.id, 0)}
                aspectClass="aspect-[3/4]"
              />
            </div>

            <div className="lg:col-span-7 flex flex-col justify-center space-y-7">
              <div>
                <div className="flex flex-wrap items-center gap-3 text-xs tracking-[0.16em] text-[#8A8579]">
                  <span>{singleProduct.collection}</span>
                  <span aria-hidden="true">·</span>
                  <span>
                    Sizes {singleProduct.sizes[0]} – {singleProduct.sizes[singleProduct.sizes.length - 1]}
                  </span>
                  {!singleProduct.isVisible && isOwnerUnlocked && (
                    <span className="inline-flex items-center gap-1 text-[#E8C96A]">
                      <EyeOff className="w-3.5 h-3.5" /> Hidden from buyers
                    </span>
                  )}
                </div>

                <div className="mt-2 flex flex-wrap items-baseline justify-between gap-4">
                  <h2 className="font-display text-2xl sm:text-3xl text-[#F5F2EB] tracking-[0.05em]">
                    {singleProduct.name}
                  </h2>
                  <span className="text-2xl font-semibold text-[#E8C96A] tabular-nums">
                    {singleProduct.price < ORIGINAL_PRICE && <s className="opacity-50 mr-2">{formatPrice(ORIGINAL_PRICE)}</s>}
                    {formatPrice(singleProduct.price)}
                  </span>
                </div>

                <p className="mt-4 text-sm sm:text-base leading-relaxed text-[#B8B3A6] max-w-xl">
                  {singleProduct.description}
                </p>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between max-w-sm">
                  <span className="text-xs text-[#8A8579]">Select size</span>
                  <span className="text-xs text-[#E8C96A] font-medium">
                    Size {singleProduct.sizes.includes(selectedSize) ? selectedSize : singleProduct.sizes[0]}
                  </span>
                </div>
                <div className="flex flex-wrap gap-2.5 max-w-sm">
                  {singleProduct.sizes.map((size) => {
                    const effective = singleProduct.sizes.includes(selectedSize)
                      ? selectedSize
                      : singleProduct.sizes[0];
                    const active = size === effective;
                    return (
                      <button
                        key={size}
                        type="button"
                        onClick={() => onSelectSize(size)}
                        aria-pressed={active}
                        className={`min-h-[48px] min-w-[56px] px-3 text-sm font-medium border transition-colors cursor-pointer ${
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

              <div className="flex flex-col sm:flex-row flex-wrap gap-3 pt-1">
                <a
                  href={buildWhatsAppOrderUrl(
                    singleProduct,
                    singleProduct.sizes.includes(selectedSize) ? selectedSize : singleProduct.sizes[0],
                    1,
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 btn-gold px-7 py-3.5 min-h-[52px] text-sm font-semibold tracking-[0.06em] whitespace-nowrap"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Order on WhatsApp</span>
                </a>
                <button
                  type="button"
                  onClick={() => onOpenProductWithSlot(singleProduct.id, 0)}
                  className="inline-flex items-center justify-center gap-2 border border-white/[0.16] px-6 py-3.5 min-h-[52px] text-sm font-medium text-[#F5F2EB] hover:border-[#D4AF37]/60 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>View product details</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                {isOwnerUnlocked && (
                  <button
                    type="button"
                    onClick={() => onOwnerEditProduct(singleProduct)}
                    className="inline-flex items-center justify-center gap-2 border border-[#D4AF37]/40 px-5 py-3.5 min-h-[52px] text-xs font-medium text-[#E8C96A] hover:border-[#D4AF37] cursor-pointer whitespace-nowrap"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    <span>Edit price &amp; details</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Gallery preview strip */}
          <div className="mt-16 pt-12 border-t border-white/[0.08]">
            <div className="mb-6">
              <h3 className="font-display text-lg text-[#F5F2EB] tracking-[0.06em]">
                Gallery Frames
              </h3>
              <p className="text-xs text-[#8A8579] mt-1">
                Tap any angle to inspect on the product page
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
              {GALLERY_SLOTS.map((slot, idx) => (
                <button
                  key={slot.id}
                  type="button"
                  onClick={() => onOpenProductWithSlot(singleProduct.id, idx)}
                  className="text-left group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]"
                >
                  <ProductFrame
                    slot={slot}
                    imageUrl={resolveProductSlotImage(singleProduct, slot.id, idx, photos)}
                    compact
                    aspectClass="aspect-[3/4]"
                  />
                  <p className="mt-2.5 text-xs text-[#B8B3A6] group-hover:text-[#E8C96A] transition-colors">
                    {slot.label}
                  </p>
                </button>
              ))}
            </div>
          </div>
        </>
      ) : (
        /* Multi-product luxury grid */
        <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-12 lg:gap-x-8">
          {products.map((item) => {
            const img = resolveProductSlotImage(item, GALLERY_SLOTS[0].id, 0, photos);
            const firstSize = item.sizes[0] ?? 'M';
            return (
              <div key={item.id} className="flex flex-col">
                <button
                  type="button"
                  onClick={() => onOpenProductWithSlot(item.id, 0)}
                  className="text-left group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]"
                >
                  <ProductFrame
                    slot={GALLERY_SLOTS[0]}
                    imageUrl={img}
                    showCaption={false}
                    aspectClass="aspect-[3/4]"
                  />
                </button>

                <div className="mt-4 flex-1 flex flex-col justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 text-[11px] text-[#8A8579] tracking-[0.12em]">
                      <span>{item.collection}</span>
                      {!item.inStock && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-[#E8C96A]">Sold out</span>
                        </>
                      )}
                      {!item.isVisible && isOwnerUnlocked && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-1 text-[#E8C96A]">
                            <EyeOff className="w-3 h-3" /> Hidden
                          </span>
                        </>
                      )}
                    </div>
                    <div className="mt-1.5 flex items-baseline justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => onOpenProductWithSlot(item.id, 0)}
                        className="text-left font-display text-base text-[#F5F2EB] hover:text-[#E8C96A] tracking-[0.04em] transition-colors cursor-pointer"
                      >
                        {item.name}
                      </button>
                      <span className="text-base font-semibold text-[#E8C96A] tabular-nums shrink-0">
                        {formatPrice(item.price)}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-[#8A8579]">
                      Sizes: {item.sizes.join(', ')}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <a
                      href={buildWhatsAppOrderUrl(item, firstSize, 1)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 inline-flex items-center justify-center gap-1.5 border border-[#D4AF37]/40 bg-[#121212] hover:bg-[#D4AF37] hover:text-[#080808] text-[#E8C96A] px-3 py-2.5 min-h-[44px] text-xs font-semibold transition-colors whitespace-nowrap"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>Order</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => onOpenProductWithSlot(item.id, 0)}
                      className="px-4 py-2.5 min-h-[44px] border border-white/[0.14] text-xs text-[#F5F2EB] hover:border-[#D4AF37]/50 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      Details
                    </button>
                    {isOwnerUnlocked && (
                      <button
                        type="button"
                        onClick={() => onOwnerEditProduct(item)}
                        aria-label={`Edit ${item.name}`}
                        className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] border border-[#D4AF37]/35 text-[#E8C96A] hover:border-[#D4AF37] transition-colors cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
