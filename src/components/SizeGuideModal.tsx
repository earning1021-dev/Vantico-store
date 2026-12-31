import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { SIZE_CHART } from '../data/product';
import type { SizeOption } from '../types';

interface SizeGuideModalProps {
  open: boolean;
  selectedSize: SizeOption;
  onSelectSize: (size: SizeOption) => void;
  onClose: () => void;
}

export function SizeGuideModal({
  open,
  selectedSize,
  onSelectSize,
  onClose,
}: SizeGuideModalProps) {
  const [unit, setUnit] = useState<'in' | 'cm'>('in');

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

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/80 backdrop-blur-sm animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="size-guide-title"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-lg bg-[#101010] border-t sm:border border-[#D4AF37]/25 overflow-hidden animate-sheet-up sm:animate-page-enter"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 sm:px-6 py-5 border-b border-white/[0.08]">
          <div>
            <h2 id="size-guide-title" className="font-display text-lg tracking-[0.08em] text-[#F5F2EB]">
              Size Guide
            </h2>
            <p className="text-xs text-[#8A8579] mt-0.5">
              ARISE SOLO HOODIE · Reference measurements
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close size guide"
            className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] -mr-2 text-[#B8B3A6] hover:text-[#F5F2EB] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-5 sm:px-6 py-5 space-y-5">
          <div className="inline-flex items-center border border-white/[0.1] bg-[#0B0B0B] p-1">
            {(['in', 'cm'] as const).map((u) => (
              <button
                key={u}
                type="button"
                onClick={() => setUnit(u)}
                className={`px-4 py-1.5 text-xs font-medium transition-colors cursor-pointer min-h-[34px] ${
                  unit === u
                    ? 'bg-[#D4AF37] text-[#080808]'
                    : 'text-[#B8B3A6] hover:text-[#F5F2EB]'
                }`}
              >
                {u === 'in' ? 'Inches' : 'Centimeters'}
              </button>
            ))}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="border-b border-[#D4AF37]/25 text-left text-xs text-[#8A8579]">
                  <th className="py-3 pr-4 font-medium">Size</th>
                  <th className="py-3 px-3 font-medium">Chest ({unit})</th>
                  <th className="py-3 px-3 font-medium">Length ({unit})</th>
                  <th className="py-3 pl-3 font-medium">Shoulder ({unit})</th>
                </tr>
              </thead>
              <tbody>
                {SIZE_CHART.map((row) => {
                  const active = row.size === selectedSize;
                  return (
                    <tr
                      key={row.size}
                      onClick={() => {
                        onSelectSize(row.size);
                        onClose();
                      }}
                      className={`border-b border-white/[0.06] cursor-pointer transition-colors ${
                        active ? 'bg-[#D4AF37]/10 text-[#E8C96A]' : 'text-[#F5F2EB] hover:bg-white/[0.03]'
                      }`}
                    >
                      <td className="py-3.5 pr-4 font-semibold">{row.size}</td>
                      <td className="py-3.5 px-3 tabular-nums">{unit === 'in' ? row.chestIn : row.chestCm}</td>
                      <td className="py-3.5 px-3 tabular-nums">{unit === 'in' ? row.lengthIn : row.lengthCm}</td>
                      <td className="py-3.5 pl-3 tabular-nums">{unit === 'in' ? row.shoulderIn : row.shoulderCm}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <p className="text-xs leading-relaxed text-[#8A8579] pb-safe">
            Standard garment estimates for reference. Tap any row to select that size. For exact fit guidance, message us on WhatsApp before ordering.
          </p>
        </div>
      </div>
    </div>
  );
}
