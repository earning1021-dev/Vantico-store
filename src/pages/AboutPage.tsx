import { ArrowRight, MessageCircle } from 'lucide-react';
import { VanticoLogo } from '../components/VanticoLogo';
import { WHATSAPP_DISPLAY, buildWhatsAppInquiryUrl } from '../data/product';
import type { PageRoute } from '../types';

interface AboutPageProps {
  onNavigate: (route: PageRoute) => void;
}

const PRINCIPLES = [
  {
    number: '01',
    title: 'Restrained Identity',
    body: 'We pair deep obsidian tones with measured gold accents. Every release avoids loud graphics and trend-driven clutter.',
  },
  {
    number: '02',
    title: 'The Horse Emblem',
    body: 'Our crest represents forward momentum, composure, and endurance—the quiet drive behind the ARISE SOLO HOODIE.',
  },
  {
    number: '03',
    title: 'Direct Ordering',
    body: 'Instead of impersonal checkout portals, VANTICO connects directly with buyers on WhatsApp for transparent sizing and dispatch confirmation.',
  },
];

export function AboutPage({ onNavigate }: AboutPageProps) {
  return (
    <div className="animate-page-enter">
      {/* Centered crest introduction */}
      <section className="border-b border-white/[0.08]">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-10 py-16 sm:py-24 text-center">
          <VanticoLogo variant="stacked" size="lg" className="mb-8" />
          <h1
            className="font-display text-3xl sm:text-5xl text-[#F5F2EB] tracking-[0.04em] leading-[1.12] mx-auto max-w-2xl"
            style={{ textWrap: 'balance' }}
          >
            Built for quiet presence, not noise.
          </h1>
          <p className="mt-6 text-base sm:text-[17px] leading-relaxed text-[#B8B3A6] mx-auto max-w-2xl">
            VANTICO is a minimalist streetwear label founded around a simple conviction: strength speaks loudest when kept restrained. Our inaugural piece, the ARISE SOLO HOODIE, brings together clean lines, monochrome discipline, and direct human service.
          </p>
        </div>
      </section>

      {/* Three core principles */}
      <section className="border-b border-white/[0.08] bg-[#0B0B0B]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10 py-16 sm:py-20">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10 lg:gap-12">
            {PRINCIPLES.map((item) => (
              <div key={item.number} className="border-t border-[#D4AF37]/30 pt-6 space-y-3">
                <span className="font-display text-sm tracking-[0.14em] text-[#D4AF37] tabular-nums">
                  {item.number}.
                </span>
                <h2 className="font-display text-xl text-[#F5F2EB] tracking-[0.04em]">
                  {item.title}
                </h2>
                <p className="text-sm leading-relaxed text-[#8A8579]">{item.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Direct connection section */}
      <section className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-10 py-16 sm:py-20 text-center space-y-6">
        <p className="text-xs tracking-[0.18em] text-[#D4AF37]">Personal Service</p>
        <h2 className="font-display text-2xl sm:text-3xl text-[#F5F2EB] tracking-[0.04em]">
          No accounts. No gateways. Just direct conversation.
        </h2>
        <p className="text-sm sm:text-base leading-relaxed text-[#B8B3A6] max-w-xl mx-auto">
          Every VANTICO order starts with a message to{' '}
          <span className="text-[#F5F2EB] tabular-nums">{WHATSAPP_DISPLAY}</span> so you can ask about sizing, confirm availability, and arrange delivery with clarity.
        </p>

        <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => onNavigate('product')}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 btn-gold px-7 py-3.5 min-h-[50px] text-sm font-semibold tracking-[0.06em] cursor-pointer"
          >
            <span>Explore ARISE SOLO HOODIE</span>
            <ArrowRight className="w-4 h-4" />
          </button>
          <a
            href={buildWhatsAppInquiryUrl('Hello VANTICO, I would like to know more about your brand and sizing.')}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 border border-[#D4AF37]/35 px-6 py-3.5 min-h-[50px] text-sm font-medium text-[#E8C96A] hover:border-[#D4AF37] hover:bg-[#141414] transition-colors"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Message on WhatsApp</span>
          </a>
        </div>
      </section>
    </div>
  );
}
