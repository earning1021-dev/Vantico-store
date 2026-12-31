import { useEffect } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { ProductFrame } from './ProductFrame';
import type { GallerySlot, UploadedPhotosMap } from '../types';

interface LightboxModalProps {
  slots: GallerySlot[];
  activeIndex: number | null;
  photos: UploadedPhotosMap;
  onClose: () => void;
  onChangeIndex: (index: number) => void;
  onOpenUploader: () => void;
}

export function LightboxModal({
  slots,
  activeIndex,
  photos,
  onClose,
  onChangeIndex,
  onOpenUploader,
}: LightboxModalProps) {
  useEffect(() => {
    if (activeIndex === null) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') onChangeIndex((activeIndex + 1) % slots.length);
      if (e.key === 'ArrowLeft') onChangeIndex((activeIndex - 1 + slots.length) % slots.length);
    };
    window.addEventListener('keydown', handleKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
    };
  }, [activeIndex, slots.length, onClose, onChangeIndex]);

  if (activeIndex === null) return null;

  const current = slots[activeIndex];

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/92 backdrop-blur-md p-4 animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-label={`${current.label} gallery preview`}
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl flex items-center justify-between mb-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2 text-xs text-[#B8B3A6] tabular-nums">
          <span className="font-display text-sm text-[#F5F2EB] tracking-[0.1em]">{current.label}</span>
          <span aria-hidden="true">·</span>
          <span>
            {activeIndex + 1} / {slots.length}
          </span>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close preview"
          className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] -mr-2 text-[#F5F2EB] hover:text-[#E8C96A] cursor-pointer"
        >
          <X className="w-6 h-6" />
        </button>
      </div>

      <div
        className="relative w-full max-w-md sm:max-w-lg flex items-center justify-center"
        onClick={(e) => e.stopPropagation()}
      >
        <ProductFrame
          slot={current}
          imageUrl={photos[current.id]}
          aspectClass="aspect-[3/4] w-full"
          onUploadRequest={() => {
            onClose();
            onOpenUploader();
          }}
        />

        <button
          type="button"
          onClick={() => onChangeIndex((activeIndex - 1 + slots.length) % slots.length)}
          aria-label="Previous frame"
          className="absolute left-2 sm:-left-14 top-1/2 -translate-y-1/2 inline-flex h-11 w-11 items-center justify-center rounded-full bg-black/75 border border-[#D4AF37]/30 text-[#F5F2EB] hover:text-[#E8C96A] hover:border-[#D4AF37] transition-colors cursor-pointer"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        <button
          type="button"
          onClick={() => onChangeIndex((activeIndex + 1) % slots.length)}
          aria-label="Next frame"
          className="absolute right-2 sm:-right-14 top-1/2 -translate-y-1/2 inline-flex h-11 w-11 items-center justify-center rounded-full bg-black/75 border border-[#D4AF37]/30 text-[#F5F2EB] hover:text-[#E8C96A] hover:border-[#D4AF37] transition-colors cursor-pointer"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}
