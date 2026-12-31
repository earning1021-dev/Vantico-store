import { useEffect, useState } from 'react';
import { Trash2, X } from 'lucide-react';
import { sanitizeProductSlug } from '../data/product';
import type { CatalogProduct } from '../types';

interface OwnerProductModalProps {
  open: boolean;
  product: CatalogProduct | null;
  nextSortOrder: number;
  onClose: () => void;
  onSave: (product: Omit<CatalogProduct, 'ownerId' | 'isSeededFallback'>, isNew: boolean) => Promise<void>;
  onDelete?: (productId: string) => Promise<void>;
}

const PRESET_SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'Free Size'];

export function OwnerProductModal({
  open,
  product,
  nextSortOrder,
  onClose,
  onSave,
  onDelete,
}: OwnerProductModalProps) {
  const [name, setName] = useState('');
  const [price, setPrice] = useState('550');
  const [collection, setCollection] = useState('New Release');
  const [description, setDescription] = useState('');
  const [sizes, setSizes] = useState<string[]>(['S', 'M', 'L', 'XL', 'XXL']);
  const [highlightsText, setHighlightsText] = useState('');
  const [imageUrlsText, setImageUrlsText] = useState('');
  const [inStock, setInStock] = useState(true);
  const [isVisible, setIsVisible] = useState(true);
  const [isFeatured, setIsFeatured] = useState(false);
  const [sortOrder, setSortOrder] = useState(0);
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setError(null);
    setConfirmDelete(false);
    if (product) {
      setName(product.name);
      setPrice(String(product.price));
      setCollection(product.collection);
      setDescription(product.description);
      setSizes(product.sizes.length > 0 ? product.sizes : ['M']);
      setHighlightsText(product.highlights.join('\n'));
      setImageUrlsText(product.imageUrls.join('\n'));
      setInStock(product.inStock);
      setIsVisible(product.isVisible);
      setIsFeatured(product.isFeatured);
      setSortOrder(product.sortOrder);
    } else {
      setName('');
      setPrice('');
      setCollection('New Release');
      setDescription('');
      setSizes(['S', 'M', 'L', 'XL', 'XXL']);
      setHighlightsText('');
      setImageUrlsText('');
      setInStock(true);
      setIsVisible(true);
      setIsFeatured(false);
      setSortOrder(nextSortOrder);
    }

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
    };
  }, [open, product, nextSortOrder, onClose]);

  if (!open) return null;

  const isEditingExistingDoc = Boolean(product && !product.isSeededFallback);

  const toggleSize = (size: string) => {
    setSizes((prev) =>
      prev.includes(size) ? prev.filter((s) => s !== size) : [...prev, size].slice(0, 8),
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim();
    const parsedPrice = Number(price);

    if (!cleanName) {
      setError('Enter a product name.');
      return;
    }
    if (!Number.isFinite(parsedPrice) || parsedPrice < 0 || parsedPrice > 1000000) {
      setError('Enter a valid price between ₹0 and ₹10,00,000.');
      return;
    }
    if (sizes.length === 0) {
      setError('Select at least one size.');
      return;
    }

    const highlights = highlightsText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
      .slice(0, 8);

    const imageUrls = imageUrlsText
      .split('\n')
      .map((line) => line.trim())
      .filter((line) => line.startsWith('https://') || line.startsWith('http://') || line.startsWith('/'))
      .slice(0, 6);

    const id = product ? product.id : sanitizeProductSlug(cleanName);

    setSaving(true);
    setError(null);
    try {
      await onSave(
        {
          id,
          name: cleanName,
          price: Math.round(parsedPrice),
          collection: collection.trim() || 'Signature Release',
          description: description.trim(),
          sizes,
          highlights,
          imageUrls,
          inStock,
          isVisible,
          isFeatured,
          sortOrder: Number.isFinite(sortOrder) ? sortOrder : 0,
        },
        !isEditingExistingDoc,
      );
      onClose();
    } catch {
      setError('Could not save product. Please make sure you are signed in as the verified owner.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!product || !onDelete) return;
    setSaving(true);
    try {
      await onDelete(product.id);
      onClose();
    } catch {
      setError('Could not delete product. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/82 backdrop-blur-sm animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="owner-product-title"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-xl max-h-[92dvh] bg-[#101010] border-t sm:border border-[#D4AF37]/30 flex flex-col animate-sheet-up sm:animate-page-enter"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sm:hidden w-10 h-1 bg-white/20 rounded-full mx-auto mt-3" aria-hidden="true" />

        <div className="flex items-center justify-between px-6 py-4 border-b border-white/[0.08] shrink-0">
          <div>
            <p className="text-[11px] tracking-[0.2em] text-[#D4AF37]">Owner Only</p>
            <h2 id="owner-product-title" className="font-display text-lg text-[#F5F2EB] tracking-[0.06em]">
              {product ? 'Edit Product & Price' : 'Add New Product'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close product editor"
            className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] -mr-2 text-[#B8B3A6] hover:text-[#F5F2EB] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {error && (
            <div className="p-3 border border-red-400/35 bg-red-950/30 text-xs text-red-200">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2 space-y-1.5">
              <label htmlFor="prod-name" className="block text-xs text-[#B8B3A6]">
                Product name
              </label>
              <input
                id="prod-name"
                type="text"
                maxLength={80}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. VANTICO OVERSIZED TEE"
                className="w-full min-h-[46px] bg-[#161616] border border-white/[0.14] px-3.5 text-sm text-[#F5F2EB] focus:outline-none focus:border-[#D4AF37]"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="prod-price" className="block text-xs text-[#B8B3A6]">
                Price (₹)
              </label>
              <input
                id="prod-price"
                type="number"
                min={0}
                max={1000000}
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="550"
                className="w-full min-h-[46px] bg-[#161616] border border-white/[0.14] px-3.5 text-sm text-[#E8C96A] font-semibold tabular-nums focus:outline-none focus:border-[#D4AF37]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2 space-y-1.5">
              <label htmlFor="prod-collection" className="block text-xs text-[#B8B3A6]">
                Collection / Category
              </label>
              <input
                id="prod-collection"
                type="text"
                maxLength={60}
                value={collection}
                onChange={(e) => setCollection(e.target.value)}
                placeholder="e.g. Signature Release, Tees, Caps"
                className="w-full min-h-[46px] bg-[#161616] border border-white/[0.14] px-3.5 text-sm text-[#F5F2EB] focus:outline-none focus:border-[#D4AF37]"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="prod-order" className="block text-xs text-[#B8B3A6]">
                Display order
              </label>
              <input
                id="prod-order"
                type="number"
                min={0}
                max={10000}
                value={sortOrder}
                onChange={(e) => setSortOrder(Number(e.target.value))}
                className="w-full min-h-[46px] bg-[#161616] border border-white/[0.14] px-3.5 text-sm text-[#F5F2EB] tabular-nums focus:outline-none focus:border-[#D4AF37]"
              />
            </div>
          </div>

          <div className="space-y-2">
            <span className="block text-xs text-[#B8B3A6]">Sizes</span>
            <div className="flex flex-wrap gap-2">
              {PRESET_SIZES.map((s) => {
                const active = sizes.includes(s);
                return (
                  <button
                    key={s}
                    type="button"
                    onClick={() => toggleSize(s)}
                    className={`min-h-[40px] px-3.5 text-xs font-medium border transition-colors cursor-pointer ${
                      active
                        ? 'border-[#D4AF37] bg-[#D4AF37] text-[#080808]'
                        : 'border-white/[0.14] bg-[#161616] text-[#F5F2EB] hover:border-[#D4AF37]/50'
                    }`}
                  >
                    {s}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="prod-desc" className="block text-xs text-[#B8B3A6]">
              Description
            </label>
            <textarea
              id="prod-desc"
              rows={3}
              maxLength={1000}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Write a clean description for buyers..."
              className="w-full bg-[#161616] border border-white/[0.14] p-3 text-sm text-[#F5F2EB] focus:outline-none focus:border-[#D4AF37] resize-none"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="prod-highlights" className="block text-xs text-[#B8B3A6]">
              Highlights (one per line)
            </label>
            <textarea
              id="prod-highlights"
              rows={3}
              value={highlightsText}
              onChange={(e) => setHighlightsText(e.target.value)}
              placeholder={'Minimal VANTICO branding\nDirect WhatsApp order'}
              className="w-full bg-[#161616] border border-white/[0.14] p-3 text-sm text-[#F5F2EB] focus:outline-none focus:border-[#D4AF37] resize-none"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="prod-images" className="block text-xs text-[#B8B3A6]">
              Product photo links (optional, one HTTPS URL per line)
            </label>
            <textarea
              id="prod-images"
              rows={2}
              value={imageUrlsText}
              onChange={(e) => setImageUrlsText(e.target.value)}
              placeholder="https://... (leave blank to show luxury placeholders)"
              className="w-full bg-[#161616] border border-white/[0.14] p-3 text-xs text-[#F5F2EB] focus:outline-none focus:border-[#D4AF37] resize-none"
            />
            <p className="text-[11px] text-[#8A8579]">
              URLs sync across all buyer phones. You can also preview local device photos from any product page.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
            {[
              { label: 'In stock', checked: inStock, set: setInStock },
              { label: 'Visible to buyers', checked: isVisible, set: setIsVisible },
              { label: 'Feature on Home', checked: isFeatured, set: setIsFeatured },
            ].map((toggle) => (
              <button
                key={toggle.label}
                type="button"
                onClick={() => toggle.set(!toggle.checked)}
                aria-pressed={toggle.checked}
                className={`min-h-[44px] px-3 border text-xs font-medium transition-colors cursor-pointer ${
                  toggle.checked
                    ? 'border-[#D4AF37] bg-[#D4AF37]/15 text-[#E8C96A]'
                    : 'border-white/[0.12] bg-[#141414] text-[#8A8579]'
                }`}
              >
                {toggle.checked ? `✓ ${toggle.label}` : toggle.label}
              </button>
            ))}
          </div>

          <div className="pt-4 border-t border-white/[0.08] flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-3 pb-safe">
            {isEditingExistingDoc && onDelete ? (
              confirmDelete ? (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={saving}
                    onClick={handleDelete}
                    className="px-3.5 py-2.5 min-h-[44px] bg-red-600 text-white text-xs font-semibold cursor-pointer"
                  >
                    Confirm delete
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(false)}
                    className="px-3 py-2.5 text-xs text-[#B8B3A6] cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  className="inline-flex items-center gap-1.5 text-xs text-red-300 hover:text-red-200 cursor-pointer py-2"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>Delete product</span>
                </button>
              )
            ) : (
              <span />
            )}

            <div className="flex items-center gap-3 justify-end">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 min-h-[46px] text-xs text-[#B8B3A6] hover:text-[#F5F2EB] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="btn-gold px-6 py-2.5 min-h-[46px] text-xs font-semibold tracking-[0.06em] cursor-pointer disabled:opacity-60"
              >
                {saving ? 'Saving…' : product ? 'Save changes' : 'Add product'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
