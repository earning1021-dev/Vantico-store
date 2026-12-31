import { Camera, Expand, Plus } from 'lucide-react';
import { VanticoHorseEmblem } from './VanticoLogo';
import type { GallerySlot } from '../types';

interface ProductFrameProps {
  slot: GallerySlot;
  imageUrl?: string;
  onClick?: () => void;
  onUploadRequest?: () => void;
  compact?: boolean;
  showCaption?: boolean;
  aspectClass?: string;
  className?: string;
}

export function ProductFrame({
  slot,
  imageUrl,
  onClick,
  onUploadRequest,
  compact = false,
  showCaption = true,
  aspectClass = 'aspect-[3/4]',
  className = '',
}: ProductFrameProps) {
  if (imageUrl) {
    return (
      <div
        className={`relative overflow-hidden bg-[#111111] border border-[#D4AF37]/20 group ${aspectClass} ${className}`}
      >
        <img
          src={imageUrl}
          alt={`ARISE SOLO HOODIE — ${slot.label}`}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />

        {onClick && (
          <button
            type="button"
            onClick={onClick}
            aria-label={`View ${slot.label} full screen`}
            className="absolute inset-0 w-full h-full cursor-zoom-in focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#D4AF37]"
          />
        )}

        {!compact && (
          <div className="pointer-events-none absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2">
            <span className="text-xs font-medium tracking-wide text-[#F5F2EB]">{slot.label}</span>
            {onClick && (
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-black/60 text-[#D4AF37] backdrop-blur-sm">
                <Expand className="w-3.5 h-3.5" />
              </span>
            )}
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      className={`relative overflow-hidden bg-[#101010] placeholder-grid border border-[#D4AF37]/18 flex flex-col items-center justify-center text-center select-none group transition-colors duration-200 hover:border-[#D4AF37]/40 ${aspectClass} ${className}`}
    >
      {/* Subtle ambient obsidian vignette */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 42%, rgba(212,175,55,0.06) 0%, rgba(16,16,16,0.2) 52%, rgba(8,8,8,0.82) 100%)',
        }}
      />

      {/* Precision gold corner framing brackets */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute top-3 left-3 border-t border-l border-[#D4AF37]/45 ${compact ? 'w-2.5 h-2.5 top-1.5 left-1.5' : 'w-5 h-5'}`}
      />
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute top-3 right-3 border-t border-r border-[#D4AF37]/45 ${compact ? 'w-2.5 h-2.5 top-1.5 right-1.5' : 'w-5 h-5'}`}
      />
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute bottom-3 left-3 border-b border-l border-[#D4AF37]/45 ${compact ? 'w-2.5 h-2.5 bottom-1.5 left-1.5' : 'w-5 h-5'}`}
      />
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute bottom-3 right-3 border-b border-r border-[#D4AF37]/45 ${compact ? 'w-2.5 h-2.5 bottom-1.5 right-1.5' : 'w-5 h-5'}`}
      />

      {/* Click target overlay for viewing */}
      {onClick && (
        <button
          type="button"
          onClick={onClick}
          aria-label={`Select ${slot.label} placeholder`}
          className="absolute inset-0 z-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#D4AF37]"
        />
      )}

      {/* Center studio placeholder mark */}
      <div className={`relative z-10 pointer-events-none flex flex-col items-center ${compact ? 'gap-1.5 px-1' : 'gap-4 px-6'}`}>
        <div
          className={`flex items-center justify-center rounded-full border border-[#D4AF37]/35 bg-[#080808] overflow-hidden p-0.5 ${
            compact ? 'w-10 h-10' : 'w-20 h-20'
          }`}
        >
          <VanticoHorseEmblem className="w-full h-full opacity-90" />
        </div>

        <div className="flex flex-col items-center gap-1">
          <span
            className={`font-display tracking-[0.14em] text-[#F5F2EB] ${
              compact ? 'text-[10px] leading-tight' : 'text-sm sm:text-base'
            }`}
          >
            {slot.label}
          </span>
          {!compact && showCaption && (
            <p className="max-w-[240px] text-xs leading-relaxed text-[#8A8579]">
              {slot.caption}
            </p>
          )}
        </div>

        {!compact && (
          <div className="flex items-center gap-2 text-[11px] text-[#8A8579]">
            <Camera className="w-3.5 h-3.5 text-[#D4AF37]/75" />
            <span>{slot.aspectLabel}</span>
          </div>
        )}
      </div>

      {/* Optional upload button (kept quiet and minimal) */}
      {!compact && onUploadRequest && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onUploadRequest();
          }}
          className="relative z-20 mt-6 inline-flex items-center gap-1.5 border border-[#D4AF37]/30 bg-[#0C0C0C]/90 px-3.5 py-2 text-xs font-medium text-[#E8C96A] transition-colors duration-150 hover:border-[#D4AF37] hover:bg-[#161616] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] min-h-[40px]"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Upload photo</span>
        </button>
      )}
    </div>
  );
}
