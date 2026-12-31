import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { VanticoLogo } from './VanticoLogo';
import type { PageRoute } from '../types';

interface HeaderProps {
  currentRoute: PageRoute;
  onNavigate: (route: PageRoute) => void;
}

const NAV_ITEMS: { label: string; route: PageRoute }[] = [
  { label: 'Home', route: 'home' },
  { label: 'Shop', route: 'shop' },
  { label: 'Product', route: 'product' },
  { label: 'About', route: 'about' },
  { label: 'Contact', route: 'contact' },
];

export function Header({ currentRoute, onNavigate }: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [menuOpen]);

  const handleLinkClick = (route: PageRoute) => {
    setMenuOpen(false);
    onNavigate(route);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#D4AF37]/15 bg-[#080808]/92 backdrop-blur-md">
      <div className="mx-auto flex h-14 md:h-16 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-10">
        {/* Zone 1: Brand lockup */}
        <button
          type="button"
          onClick={() => handleLinkClick('home')}
          aria-label="VANTICO Home"
          className="inline-flex items-center whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] rounded-sm py-1"
        >
          <VanticoLogo variant="horizontal" size="md" />
        </button>

        {/* Zone 2: Desktop single-line nav links */}
        <nav className="hidden md:flex items-center gap-7" aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => {
            const isActive = currentRoute === item.route;
            return (
              <button
                key={item.route}
                type="button"
                onClick={() => handleLinkClick(item.route)}
                className={`relative py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] rounded-sm ${
                  isActive ? 'text-[#E8C96A]' : 'text-[#B8B3A6] hover:text-[#F5F2EB]'
                }`}
              >
                {item.label}
                <span
                  aria-hidden="true"
                  className={`absolute left-0 right-0 bottom-0 h-[1px] bg-[#D4AF37] transition-opacity duration-150 ${
                    isActive ? 'opacity-100' : 'opacity-0'
                  }`}
                />
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action (desktop) / Menu toggle (mobile) */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={() => handleLinkClick('product')}
            className="hidden md:inline-flex items-center justify-center btn-gold px-5 py-2.5 text-xs font-semibold tracking-[0.06em] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8C96A] focus-visible:ring-offset-2 focus-visible:ring-offset-[#080808]"
          >
            Order Now
          </button>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            className="md:hidden inline-flex items-center justify-center min-h-[44px] min-w-[44px] -mr-2 text-[#F5F2EB] hover:text-[#E8C96A] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]"
          >
            {menuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation panel */}
      {menuOpen && (
        <div className="md:hidden border-t border-[#D4AF37]/15 bg-[#0C0C0C] animate-fade-in">
          <nav className="flex flex-col px-4 py-3" aria-label="Mobile navigation">
            {NAV_ITEMS.map((item) => {
              const isActive = currentRoute === item.route;
              return (
                <button
                  key={item.route}
                  type="button"
                  onClick={() => handleLinkClick(item.route)}
                  className={`flex items-center justify-between min-h-[48px] px-2 text-left text-base font-medium border-b border-white/[0.06] last:border-b-0 transition-colors cursor-pointer ${
                    isActive ? 'text-[#E8C96A]' : 'text-[#F5F2EB] hover:text-[#E8C96A]'
                  }`}
                >
                  <span>{item.label}</span>
                  {isActive && <span className="h-[1px] w-6 bg-[#D4AF37]" aria-hidden="true" />}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => handleLinkClick('product')}
              className="mt-4 mb-2 w-full min-h-[48px] btn-gold text-sm font-semibold tracking-[0.06em] cursor-pointer"
            >
              Order Now
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
