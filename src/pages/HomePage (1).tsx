import { ArrowRight, MessageCircle } from 'lucide-react';
import { VanticoHorseEmblem } from '../components/VanticoLogo';
import { ProductFrame } from '../components/ProductFrame';
import {
  GALLERY_SLOTS,
  ORDERING_STEPS,
  WHATSAPP_DISPLAY,
  buildWhatsAppOrderUrl,
  formatPrice,
  ORIGINAL_PRICE,
  resolveProductSlotImage,
} from '../data/product';
import type { CatalogProduct, PageRoute, SizeOption, UploadedPhotosMap } from '../types';

interface HomePageProps {
  products: CatalogProduct[];
  photos: UploadedPhotosMap;
  selectedSize: SizeOption;
  onSelectSize: (size: SizeOption) => void;
  onNavigate: (route: PageRoute) => void;
  onOpenProduct: (productId: string) => void;
  onOpenUploader?: () => void;
}

export function HomePage({
  products,
  photos,
  selectedSize,
  onSelectSize,
  onNavigate,
  onOpenProduct,
  onOpenUploader,
}: HomePageProps) {
  const featuredProduct =
    products.find((p) => p.isFeatured && p.isVisible) ??
    products.find((p) => p.isVisible) ??
    products[0];

  const extraProducts = products.filter(
    (p) => p.id !== featuredProduct.id && p.isVisible,
  );

  const safeSizes = featuredProduct.sizes.length > 0 ? featuredProduct.sizes : ['M'];
  const effectiveSize = safeSizes.includes(selectedSize) ? selectedSize : safeSizes[0];
  const heroSlot = GALLERY_SLOTS[0];
  const heroImg = resolveProductSlotImage(featuredProduct, heroSlot.id, 0, photos);

  return (
    <div className="animate-page-enter">
      {/* Section 1: Hero */}
      <section className="relative border-b border-[#D4AF37]/12 overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 60% 50% at 75% 35%, rgba(212,175,55,0.08) 0%, rgba(8,8,8,0) 70%)',
          }}
        />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-10 py-14 sm:py-20 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
            {/* Left narrative column */}
            <div className="lg:col-span-7 flex flex-col justify-center">
              <div className="flex items-center gap-3 mb-6">
                <VanticoHorseEmblem className="w-8 h-8" withRing />
                <span className="text-xs font-medium tracking-[0.22em] text-[#D4AF37]">
                  VANTICO
                </span>
              </div>

              <h1
                className="font-display font-medium tracking-[0.04em] text-[#F5F2EB] leading-[1.08] max-w-xl"
                style={{ fontSize: 'clamp(2.35rem, 5vw, 4.1rem)', textWrap: 'balance' }}
              >
                Arise in quiet command.
              </h1>

              <p className="mt-5 max-w-lg text-base sm:text-[17px] leading-relaxed text-[#B8B3A6]">
                Minimal black-and-gold streetwear distilled around our signature piece:{' '}
                <span className="text-[#F5F2EB] font-medium">{featuredProduct.name}</span>.
                No checkout friction, no accounts—order straight on WhatsApp.
              </p>

              {/* Inline product spec metadata */}
              <div className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-[#B8B3A6]">
                <span className="text-[#F5F2EB] font-semibold tabular-nums">
                  {featuredProduct.price < ORIGINAL_PRICE && <s className="opacity-50 mr-2">{formatPrice(ORIGINAL_PRICE)}</s>}
                  {formatPrice(featuredProduct.price)}
                </span>
                <span aria-hidden="true" className="text-[#D4AF37]/50">·</span>
                <span>Sizes {safeSizes[0]} – {safeSizes[safeSizes.length - 1]}</span>
                <span aria-hidden="true" className="text-[#D4AF37]/50">·</span>
                <span>Direct WhatsApp order</span>
              </div>

              <div className="mt-8 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
                <button
                  type="button"
                  onClick={() => onOpenProduct(featuredProduct.id)}
                  className="inline-flex items-center justify-center gap-2 btn-gold px-7 py-3.5 min-h-[50px] text-sm font-semibold tracking-[0.06em] cursor-pointer whitespace-nowrap"
                >
                  <span>View Product</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <a
                  href={buildWhatsAppOrderUrl(featuredProduct, effectiveSize, 1)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 border border-[#D4AF37]/35 px-6 py-3.5 min-h-[50px] text-sm font-medium text-[#E8C96A] hover:border-[#D4AF37] hover:bg-[#141414] transition-colors whitespace-nowrap"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Order on WhatsApp</span>
                </a>
              </div>
            </div>

            {/* Right focal showcase frame */}
            <div className="lg:col-span-5 flex flex-col">
              <ProductFrame
                slot={heroSlot}
                imageUrl={heroImg}
                onClick={() => onOpenProduct(featuredProduct.id)}
                onUploadRequest={onOpenUploader}
                aspectClass="aspect-[3/4] lg:aspect-auto lg:h-full lg:min-h-[480px]"
              />
              <div className="mt-4 flex items-center justify-between text-xs text-[#8A8579]">
                <span className="font-medium text-[#F5F2EB] tracking-[0.04em]">
                  {featuredProduct.name}
                </span>
                <span className="tabular-nums text-[#E8C96A] font-medium">
                  {featuredProduct.price < ORIGINAL_PRICE && <s className="opacity-50 mr-2">{formatPrice(ORIGINAL_PRICE)}</s>}
                  {formatPrice(featuredProduct.price)}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Featured Product Spotlight (+ extra drops if added by owner) */}
      <section className="border-b border-white/[0.06]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10 py-16 sm:py-20">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs tracking-[0.18em] text-[#D4AF37] mb-2">
                {extraProducts.length > 0 ? 'Collection' : 'Featured Release'}
              </p>
              <h2 className="font-display text-2xl sm:text-3xl text-[#F5F2EB] tracking-[0.04em]">
                {featuredProduct.name}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('shop')}
              className="inline-flex items-center gap-1.5 text-sm text-[#E8C96A] hover:text-[#F5F2EB] transition-colors cursor-pointer self-start sm:self-auto py-1"
            >
              <span>Open Shop</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-12 items-start">
            <div className="md:col-span-6 grid grid-cols-2 gap-4">
              {GALLERY_SLOTS.slice(0, 2).map((slot, idx) => (
                <ProductFrame
                  key={slot.id}
                  slot={slot}
                  imageUrl={resolveProductSlotImage(featuredProduct, slot.id, idx, photos)}
                  onClick={() => onOpenProduct(featuredProduct.id)}
                  showCaption={false}
                  aspectClass="aspect-[3/4]"
                />
              ))}
            </div>

            <div className="md:col-span-6 flex flex-col justify-between space-y-6">
              <div>
                <div className="flex items-baseline justify-between gap-4 pb-5 border-b border-white/[0.08]">
                  <span className="font-display text-xl text-[#F5F2EB] tracking-[0.06em]">
                    {featuredProduct.name}
                  </span>
                  <span className="text-xl font-semibold text-[#E8C96A] tabular-nums">
                    {featuredProduct.price < ORIGINAL_PRICE && <s className="opacity-50 mr-2">{formatPrice(ORIGINAL_PRICE)}</s>}
                    {formatPrice(featuredProduct.price)}
                  </span>
                </div>

                <p className="mt-5 text-sm sm:text-base leading-relaxed text-[#B8B3A6] max-w-xl">
                  {featuredProduct.description}
                </p>

                <div className="mt-6">
                  <p className="text-xs text-[#8A8579] mb-3">Quick select size</p>
                  <div className="flex flex-wrap gap-2 max-w-sm">
                    {safeSizes.map((size) => {
                      const active = size === effectiveSize;
                      return (
                        <button
                          key={size}
                          type="button"
                          onClick={() => onSelectSize(size)}
                          aria-pressed={active}
                          className={`min-h-[46px] min-w-[54px] px-3 text-sm font-medium border transition-colors cursor-pointer ${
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
              </div>

              <div className="pt-2 flex flex-col sm:flex-row gap-3">
                <a
                  href={buildWhatsAppOrderUrl(featuredProduct, effectiveSize, 1)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 btn-gold px-6 py-3.5 min-h-[50px] text-sm font-semibold tracking-[0.05em] whitespace-nowrap"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Order Size {effectiveSize} on WhatsApp</span>
                </a>
                <button
                  type="button"
                  onClick={() => onOpenProduct(featuredProduct.id)}
                  className="inline-flex items-center justify-center border border-white/[0.16] px-6 py-3.5 min-h-[50px] text-sm text-[#F5F2EB] hover:border-[#D4AF37]/60 transition-colors cursor-pointer whitespace-nowrap"
                >
                  Full details
                </button>
              </div>
            </div>
          </div>

          {/* Extra products grid (shown automatically once owner adds more items) */}
          {extraProducts.length > 0 && (
            <div className="mt-16 pt-12 border-t border-white/[0.08]">
              <div className="flex items-end justify-between gap-4 mb-8">
                <h3 className="font-display text-xl sm:text-2xl text-[#F5F2EB] tracking-[0.05em]">
                  More Releases
                </h3>
                <button
                  type="button"
                  onClick={() => onNavigate('shop')}
                  className="text-xs text-[#E8C96A] hover:text-[#F5F2EB] transition-colors cursor-pointer"
                >
                  View all ({products.filter((p) => p.isVisible).length})
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
                {extraProducts.slice(0, 6).map((item) => {
                  const img = resolveProductSlotImage(item, GALLERY_SLOTS[0].id, 0, photos);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onOpenProduct(item.id)}
                      className="text-left group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]"
                    >
                      <ProductFrame
                        slot={GALLERY_SLOTS[0]}
                        imageUrl={img}
                        showCaption={false}
                        aspectClass="aspect-[3/4]"
                      />
                      <div className="mt-3 flex items-baseline justify-between gap-3">
                        <div>
                          <p className="text-[11px] text-[#8A8579] tracking-[0.12em]">{item.collection}</p>
                          <p className="mt-0.5 text-sm font-semibold text-[#F5F2EB] group-hover:text-[#E8C96A] transition-colors">
                            {item.name}
                          </p>
                        </div>
                        <span className="text-sm font-semibold text-[#E8C96A] tabular-nums">
                          {formatPrice(item.price)}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Section 3: Clear WhatsApp Ordering Process */}
      <section className="border-b border-white/[0.06] bg-[#0B0B0B]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10 py-16 sm:py-20">
          <div className="max-w-xl mb-12">
            <p className="text-xs tracking-[0.18em] text-[#D4AF37] mb-2">How to Order</p>
            <h2 className="font-display text-2xl sm:text-3xl text-[#F5F2EB] tracking-[0.04em]" style={{ textWrap: 'balance' }}>
              Direct WhatsApp ordering in four simple steps.
            </h2>
            <p className="mt-3 text-sm text-[#8A8579] leading-relaxed">
              No online payment gateway, no bank details stored on this site, and no account sign-up required.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {ORDERING_STEPS.map((step) => (
              <div key={step.number} className="border-t border-[#D4AF37]/30 pt-5 space-y-2.5">
                <span className="font-display text-sm tracking-[0.14em] text-[#D4AF37] tabular-nums">
                  {step.number}.
                </span>
                <h3 className="font-sans text-base font-semibold text-[#F5F2EB]">
                  {step.title}
                </h3>
                <p className="text-sm leading-relaxed text-[#8A8579]">
                  {step.description}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-10 pt-6 border-t border-white/[0.06] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <p className="text-sm text-[#B8B3A6]">
              Official order desk:{' '}
              <span className="text-[#F5F2EB] font-medium tabular-nums">{WHATSAPP_DISPLAY}</span>
            </p>
            <button
              type="button"
              onClick={() => onNavigate('about')}
              className="inline-flex items-center gap-1.5 text-sm text-[#E8C96A] hover:text-[#F5F2EB] transition-colors cursor-pointer self-start sm:self-auto py-1"
            >
              <span>Read the VANTICO story</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
