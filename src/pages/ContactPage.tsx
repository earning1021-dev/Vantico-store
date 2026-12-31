import { useState } from 'react';
import { ChevronDown, MessageCircle, Copy, Check } from 'lucide-react';
import {
  FAQS,
  PRODUCT,
  WHATSAPP_DISPLAY,
  buildWhatsAppInquiryUrl,
} from '../data/product';
import type { SizeOption } from '../types';

interface ContactPageProps {
  selectedSize: SizeOption;
}

export function ContactPage({ selectedSize }: ContactPageProps) {
  const [name, setName] = useState('');
  const [topic, setTopic] = useState('Sizing & fit question');
  const [note, setNote] = useState('');
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [copiedNumber, setCopiedNumber] = useState(false);

  const composedMessage = `Hello VANTICO,${name.trim() ? ` my name is ${name.trim()}.` : ''}\n\nTopic: ${topic}\nProduct: ${PRODUCT.name} (Size reference: ${selectedSize})${note.trim() ? `\n\nMessage: ${note.trim()}` : ''}`;
  const inquiryUrl = buildWhatsAppInquiryUrl(composedMessage);

  const handleCopyNumber = async () => {
    try {
      await navigator.clipboard.writeText(WHATSAPP_DISPLAY);
      setCopiedNumber(true);
      window.setTimeout(() => setCopiedNumber(false), 2000);
    } catch {
      setCopiedNumber(false);
    }
  };

  return (
    <div className="animate-page-enter mx-auto max-w-7xl px-4 sm:px-6 lg:px-10 py-12 sm:py-16">
      {/* Header */}
      <div className="pb-8 border-b border-white/[0.08] max-w-2xl">
        <p className="text-xs tracking-[0.18em] text-[#D4AF37] mb-2">Contact</p>
        <h1 className="font-display text-3xl sm:text-4xl text-[#F5F2EB] tracking-[0.04em]">
          Reach VANTICO Directly
        </h1>
        <p className="mt-3 text-sm sm:text-base leading-relaxed text-[#B8B3A6]">
          All orders, sizing questions, and availability checks are handled directly through WhatsApp.
        </p>
      </div>

      {/* Main grid */}
      <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-12">
        {/* Left: Official WhatsApp desk + composer */}
        <div className="lg:col-span-7 space-y-10">
          <div className="p-6 sm:p-8 bg-[#101010] border border-[#D4AF37]/20 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-xs text-[#8A8579]">Official WhatsApp Number</p>
                <p className="mt-1 font-display text-2xl sm:text-3xl text-[#E8C96A] tabular-nums tracking-[0.04em]">
                  {WHATSAPP_DISPLAY}
                </p>
              </div>
              <button
                type="button"
                onClick={handleCopyNumber}
                className="self-start sm:self-center inline-flex items-center gap-1.5 border border-white/[0.14] px-3.5 py-2 text-xs text-[#F5F2EB] hover:border-[#D4AF37]/60 transition-colors cursor-pointer min-h-[40px]"
              >
                {copiedNumber ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#D4AF37]" />
                    <span className="text-[#E8C96A]">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy number</span>
                  </>
                )}
              </button>
            </div>

            <a
              href={buildWhatsAppInquiryUrl(`Hello VANTICO, I have a question about the ${PRODUCT.name}.`)}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 btn-gold px-7 py-3.5 min-h-[50px] text-sm font-semibold tracking-[0.06em]"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Open WhatsApp Chat</span>
            </a>
          </div>

          {/* Quick message builder */}
          <div className="space-y-5">
            <div>
              <h2 className="font-display text-xl text-[#F5F2EB] tracking-[0.05em]">
                Compose a WhatsApp Message
              </h2>
              <p className="text-xs text-[#8A8579] mt-1">
                Optional fields below prepare a ready-to-send message in WhatsApp. Nothing is stored on a server.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label htmlFor="contact-name" className="block text-xs font-medium text-[#B8B3A6]">
                  Your name (optional)
                </label>
                <input
                  id="contact-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your name"
                  className="w-full min-h-[48px] bg-[#111111] border border-white/[0.14] px-3.5 text-sm text-[#F5F2EB] placeholder:text-[#8A8579]/70 focus:outline-none focus:border-[#D4AF37] transition-colors"
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="contact-topic" className="block text-xs font-medium text-[#B8B3A6]">
                  Topic
                </label>
                <select
                  id="contact-topic"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="w-full min-h-[48px] bg-[#111111] border border-white/[0.14] px-3.5 text-sm text-[#F5F2EB] focus:outline-none focus:border-[#D4AF37] transition-colors"
                >
                  <option value="Sizing & fit question">Sizing &amp; fit question</option>
                  <option value="Order inquiry">Order inquiry</option>
                  <option value="Bulk or repeat order">Bulk or repeat order</option>
                  <option value="Delivery timeline">Delivery timeline</option>
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <label htmlFor="contact-message" className="block text-xs font-medium text-[#B8B3A6]">
                Message
              </label>
              <textarea
                id="contact-message"
                rows={4}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Ask about sizes S to XXL, delivery location, or availability..."
                className="w-full bg-[#111111] border border-white/[0.14] p-3.5 text-sm text-[#F5F2EB] placeholder:text-[#8A8579]/70 focus:outline-none focus:border-[#D4AF37] transition-colors resize-none"
              />
            </div>

            <a
              href={inquiryUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 border border-[#D4AF37] bg-[#141414] hover:bg-[#D4AF37] hover:text-[#080808] text-[#E8C96A] px-6 py-3.5 min-h-[50px] text-sm font-semibold tracking-[0.05em] transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Send via WhatsApp</span>
            </a>
          </div>
        </div>

        {/* Right: FAQs */}
        <div className="lg:col-span-5 space-y-5">
          <h2 className="font-display text-xl text-[#F5F2EB] tracking-[0.05em]">
            Ordering Questions
          </h2>
          <div className="border-t border-white/[0.08]">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.question} className="border-b border-white/[0.08]">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                    className="w-full flex items-center justify-between gap-4 py-4 text-left cursor-pointer min-h-[52px]"
                  >
                    <span className="text-sm font-medium text-[#F5F2EB]">{item.question}</span>
                    <ChevronDown
                      className={`w-4 h-4 shrink-0 text-[#D4AF37] transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <p className="pb-4 text-sm leading-relaxed text-[#8A8579] animate-fade-in">
                      {item.answer}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
