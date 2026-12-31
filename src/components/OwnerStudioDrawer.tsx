import { useEffect, useState } from 'react';
import {
  Eye,
  EyeOff,
  Fingerprint,
  Lock,
  LogOut,
  Pencil,
  Plus,
  X,
} from 'lucide-react';
import { formatPrice } from '../data/product';
import { registerFingerprint } from '../utils/biometrics';
import type { CatalogProduct } from '../types';

interface OwnerStudioDrawerProps {
  open: boolean;
  ownerEmail: string;
  products: CatalogProduct[];
  onClose: () => void;
  onAddProduct: () => void;
  onEditProduct: (product: CatalogProduct) => void;
  onLockStudio: () => void;
  onSignOut: () => void;
}

export function OwnerStudioDrawer({
  open,
  ownerEmail,
  products,
  onClose,
  onAddProduct,
  onEditProduct,
  onLockStudio,
  onSignOut,
}: OwnerStudioDrawerProps) {
  const [fpStatus, setFpStatus] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!open) return;
    setFpStatus(null);
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  if (!open) return null;

  const handleSetupFingerprint = async () => {
    setBusy(true);
    setFpStatus(null);
    const res = await registerFingerprint(ownerEmail);
    setBusy(false);
    setFpStatus(
      res.ok
        ? 'Fingerprint updated on this device.'
        : res.error || 'Could not register fingerprint here.',
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:justify-end bg-black/78 backdrop-blur-sm animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="owner-studio-title"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-md max-h-[92dvh] sm:h-full sm:max-h-none bg-[#101010] border-t sm:border-t-0 sm:border-l border-[#D4AF37]/25 flex flex-col animate-sheet-up sm:animate-page-enter"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sm:hidden w-10 h-1 bg-white/20 rounded-full mx-auto mt-3" aria-hidden="true" />

        <div className="flex items-start justify-between gap-4 px-5 py-5 border-b border-white/[0.08]">
          <div>
            <p className="text-[11px] tracking-[0.2em] text-[#D4AF37]">Unlocked · Owner Only</p>
            <h2 id="owner-studio-title" className="font-display text-lg text-[#F5F2EB] tracking-[0.06em]">
              Owner Studio
            </h2>
            <p className="mt-0.5 text-xs text-[#8A8579] truncate max-w-[260px]">{ownerEmail}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close owner studio"
            className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] -mr-2 text-[#B8B3A6] hover:text-[#F5F2EB] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-5 py-4 border-b border-white/[0.08]">
          <button
            type="button"
            onClick={() => {
              onClose();
              onAddProduct();
            }}
            className="w-full inline-flex items-center justify-center gap-2 btn-gold min-h-[50px] text-sm font-semibold tracking-[0.06em] cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add New Product</span>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3">
          <div className="flex items-center justify-between text-xs text-[#8A8579] pb-1">
            <span>Store Catalog</span>
            <span className="tabular-nums">{products.length} item{products.length === 1 ? '' : 's'}</span>
          </div>

          {products.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between gap-3 p-3.5 bg-[#151515] border border-white/[0.08]"
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-medium text-[#F5F2EB] truncate">{item.name}</p>
                  {!item.isVisible && (
                    <EyeOff className="w-3.5 h-3.5 text-[#8A8579] shrink-0" aria-label="Hidden from buyers" />
                  )}
                </div>
                <div className="mt-1 flex items-center gap-2 text-xs text-[#8A8579]">
                  <span className="text-[#E8C96A] font-semibold tabular-nums">
                    {formatPrice(item.price)}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{item.inStock ? 'In stock' : 'Out of stock'}</span>
                  {item.isVisible ? (
                    <span className="inline-flex items-center gap-1 text-[#8A8579]">
                      <Eye className="w-3 h-3" /> Live
                    </span>
                  ) : (
                    <span>Hidden</span>
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  onClose();
                  onEditProduct(item);
                }}
                aria-label={`Edit ${item.name}`}
                className="inline-flex items-center gap-1.5 border border-[#D4AF37]/30 px-3 py-2 text-xs font-medium text-[#E8C96A] hover:border-[#D4AF37] hover:bg-[#1E1E1E] transition-colors cursor-pointer min-h-[40px]"
              >
                <Pencil className="w-3.5 h-3.5" />
                <span>Edit</span>
              </button>
            </div>
          ))}
        </div>

        <div className="px-5 py-4 border-t border-white/[0.08] space-y-3 pb-safe">
          {fpStatus && (
            <p className="text-xs text-[#E8C96A] leading-relaxed">{fpStatus}</p>
          )}
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              disabled={busy}
              onClick={handleSetupFingerprint}
              className="inline-flex items-center justify-center gap-1.5 border border-[#D4AF37]/30 px-3 py-2.5 min-h-[42px] text-xs text-[#E8C96A] hover:border-[#D4AF37] cursor-pointer disabled:opacity-50"
            >
              <Fingerprint className="w-3.5 h-3.5" />
              <span>Add / reset print</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onLockStudio();
                onClose();
              }}
              className="inline-flex items-center justify-center gap-1.5 border border-white/[0.14] px-3 py-2.5 min-h-[42px] text-xs text-[#F5F2EB] hover:border-[#D4AF37]/60 cursor-pointer"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>Lock studio</span>
            </button>
          </div>
          <button
            type="button"
            onClick={() => {
              onSignOut();
              onClose();
            }}
            className="w-full inline-flex items-center justify-center gap-1.5 py-2 text-xs text-[#8A8579] hover:text-[#F5F2EB] cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign out</span>
          </button>
        </div>
      </div>
    </div>
  );
}
