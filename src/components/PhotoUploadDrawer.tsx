import { useEffect, useRef } from 'react';
import { ImagePlus, Trash2, X } from 'lucide-react';
import { GALLERY_SLOTS } from '../data/product';
import type { UploadedPhotosMap } from '../types';

interface PhotoUploadDrawerProps {
  open: boolean;
  photos: UploadedPhotosMap;
  onClose: () => void;
  onUploadPhoto: (slotId: string, dataUrl: string) => void;
  onRemovePhoto: (slotId: string) => void;
  onClearAll: () => void;
}

export function PhotoUploadDrawer({
  open,
  photos,
  onClose,
  onUploadPhoto,
  onRemovePhoto,
  onClearAll,
}: PhotoUploadDrawerProps) {
  const inputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  useEffect(() => {
    if (!open) return;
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

  const handleFileChange = (slotId: string, file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onUploadPhoto(slotId, reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const uploadedCount = Object.keys(photos).length;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:justify-end bg-black/75 backdrop-blur-sm animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="photo-manager-title"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-md max-h-[90dvh] sm:h-full sm:max-h-none bg-[#101010] border-t sm:border-t-0 sm:border-l border-[#D4AF37]/20 flex flex-col animate-sheet-up sm:animate-page-enter"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile grab indicator */}
        <div className="sm:hidden w-10 h-1 bg-white/20 rounded-full mx-auto mt-3" aria-hidden="true" />

        <div className="flex items-start justify-between gap-4 px-5 py-5 border-b border-white/[0.08]">
          <div>
            <h2 id="photo-manager-title" className="font-display text-lg text-[#F5F2EB] tracking-[0.08em]">
              Product Photos
            </h2>
            <p className="mt-1 text-xs text-[#8A8579] leading-relaxed">
              Attach your real ARISE SOLO HOODIE images to replace the placeholders in this browser.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close photo manager"
            className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] -mr-2 text-[#B8B3A6] hover:text-[#F5F2EB] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          {GALLERY_SLOTS.map((slot) => {
            const url = photos[slot.id];
            return (
              <div
                key={slot.id}
                className="flex items-center gap-4 p-3 bg-[#151515] border border-white/[0.07]"
              >
                <div className="w-16 h-20 shrink-0 bg-[#0C0C0C] border border-[#D4AF37]/20 overflow-hidden flex items-center justify-center">
                  {url ? (
                    <img
                      src={url}
                      alt={slot.label}
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <ImagePlus className="w-5 h-5 text-[#D4AF37]/50" />
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-[#F5F2EB] truncate">{slot.label}</p>
                  <p className="text-xs text-[#8A8579] mt-0.5">
                    {url ? 'Uploaded locally' : 'Using placeholder'}
                  </p>

                  <div className="mt-2.5 flex items-center gap-2">
                    <input
                      ref={(el) => {
                        inputRefs.current[slot.id] = el;
                      }}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        handleFileChange(slot.id, file);
                        e.target.value = '';
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => inputRefs.current[slot.id]?.click()}
                      className="inline-flex items-center gap-1.5 border border-[#D4AF37]/35 px-3 py-1.5 text-xs font-medium text-[#E8C96A] hover:border-[#D4AF37] hover:bg-[#1E1E1E] transition-colors cursor-pointer min-h-[36px]"
                    >
                      <span>{url ? 'Replace' : 'Upload'}</span>
                    </button>
                    {url && (
                      <button
                        type="button"
                        onClick={() => onRemovePhoto(slot.id)}
                        aria-label={`Remove ${slot.label} photo`}
                        className="inline-flex items-center justify-center px-2.5 py-1.5 text-xs text-[#B8B3A6] hover:text-[#F5F2EB] transition-colors cursor-pointer min-h-[36px]"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="px-5 py-4 border-t border-white/[0.08] flex items-center justify-between gap-3 pb-safe">
          {uploadedCount > 0 ? (
            <button
              type="button"
              onClick={onClearAll}
              className="text-xs text-[#B8B3A6] hover:text-[#F5F2EB] underline underline-offset-4 cursor-pointer py-2"
            >
              Reset all placeholders
            </button>
          ) : (
            <span className="text-xs text-[#8A8579]">Stored only in your browser</span>
          )}
          <button
            type="button"
            onClick={onClose}
            className="btn-gold px-5 py-2.5 text-xs font-semibold tracking-[0.06em] min-h-[44px] cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
