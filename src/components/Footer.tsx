import { Lock, MessageCircle } from 'lucide-react';
import { VanticoLogo } from './VanticoLogo';
import { WHATSAPP_DISPLAY, buildWhatsAppInquiryUrl } from '../data/product';
import type { PageRoute } from '../types';

interface FooterProps {
  onNavigate: (route: PageRoute) => void;
  onOpenOwnerAccess: () => void;
  isOwnerUnlocked: boolean;
}

export function Footer({ onNavigate, onOpenOwnerAccess, isOwnerUnlocked }: FooterProps) {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-[#D4AF37]/15 bg-[#0B0B0B] text-[#B8B3A6]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10 py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          {/* Brand summary */}
          <div className="md:col-span-5 space-y-4">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]"
              aria-label="VANTICO Home"
            >
              <VanticoLogo variant="horizontal" size="md" />
            </button>
            <p className="max-w-sm text-sm leading-relaxed text-[#8A8579]">
              Minimal monochrome streetwear built around the VANTICO emblem. Orders are placed directly via WhatsApp with no account required.
            </p>
          </div>

          {/* Navigation */}
          <div className="md:col-span-3 space-y-3">
            <h3 className="font-sans text-xs font-semibold tracking-[0.1em] text-[#F5F2EB]">
              Explore
            </h3>
            <ul className="space-y-2 text-sm">
              {[
                { label: 'Home', route: 'home' as PageRoute },
                { label: 'Shop', route: 'shop' as PageRoute },
                { label: 'Product details', route: 'product' as PageRoute },
                { label: 'About VANTICO', route: 'about' as PageRoute },
                { label: 'Contact', route: 'contact' as PageRoute },
              ].map((link) => (
                <li key={link.route}>
                  <button
                    type="button"
                    onClick={() => onNavigate(link.route)}
                    className="py-0.5 text-[#8A8579] hover:text-[#E8C96A] transition-colors cursor-pointer"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Direct WhatsApp */}
          <div className="md:col-span-4 space-y-3">
            <h3 className="font-sans text-xs font-semibold tracking-[0.1em] text-[#F5F2EB]">
              Direct Orders
            </h3>
            <p className="text-sm text-[#8A8579]">
              WhatsApp: <span className="text-[#F5F2EB] tabular-nums">{WHATSAPP_DISPLAY}</span>
            </p>
            <div className="pt-1 flex flex-wrap items-center gap-4">
              <a
                href={buildWhatsAppInquiryUrl('Hello VANTICO, I have a question about your collection.')}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 border border-[#D4AF37]/35 px-4 py-2.5 text-xs font-medium text-[#E8C96A] hover:border-[#D4AF37] hover:bg-[#161616] transition-colors min-h-[42px]"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Chat on WhatsApp</span>
              </a>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/[0.06] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-[#8A8579]">
          <p>© {year} VANTICO. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <span>Direct WhatsApp ordering</span>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={onOpenOwnerAccess}
              className={`inline-flex items-center gap-1 transition-colors cursor-pointer py-1 ${
                isOwnerUnlocked
                  ? 'text-[#E8C96A]'
                  : 'text-[#8A8579]/65 hover:text-[#B8B3A6]'
              }`}
              aria-label="Owner access"
            >
              <Lock className="w-3 h-3" />
              <span>{isOwnerUnlocked ? 'Owner Studio' : 'Owner'}</span>
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
