import React, { useEffect, useRef, useState } from 'react';
import { Menu, Search, ShoppingCart, X } from 'lucide-react';
import { buildDefaultWhatsAppUrl } from '../services/orders';

export type ActiveNavKey = 'home' | 'boutique' | 'atouts' | 'contact';

interface TopNavbarProps {
  activeNav: ActiveNavKey;
  cartCount: number;
  isMobile: boolean;
  onGoHome: () => void;
  onOpenBoutique: (searchQuery?: string) => void;
  onOpenAtouts: () => void;
  onOpenContact: () => void;
  onOpenCart: () => void;
  onOpenMobileMenu: () => void;
  bagButtonRef?: React.RefObject<HTMLButtonElement | null>;
  leftNavRef?: React.RefObject<HTMLElement | null>;
  rightNavRef?: React.RefObject<HTMLElement | null>;
  animateHidden?: boolean;
}

export const TopNavbar: React.FC<TopNavbarProps> = ({
  activeNav,
  cartCount,
  isMobile,
  onGoHome,
  onOpenBoutique,
  onOpenAtouts,
  onOpenContact,
  onOpenCart,
  onOpenMobileMenu,
  bagButtonRef,
  leftNavRef,
  rightNavRef,
  animateHidden = false,
}) => {
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchValue, setSearchValue] = useState('');
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (searchOpen) {
      window.setTimeout(() => searchInputRef.current?.focus(), 40);
    }
  }, [searchOpen]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchValue.trim();
    setSearchOpen(false);
    onOpenBoutique(q);
  };

  const navLinkClass = (isActive: boolean) =>
    `whitespace-nowrap shrink-0 cursor-pointer font-medium transition-opacity focus-visible:outline-none focus-visible:underline ${
      isActive ? 'opacity-100 underline underline-offset-4' : 'opacity-75 hover:opacity-100'
    }`;

  return (
    <header className="relative z-30">
      <div className="relative h-[74px] sm:h-[82px]">
        {/* Top Notch Cutout */}
        <svg
          viewBox="0 0 560 61"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 -translate-x-1/2 z-10"
          style={{
            top: '-1px',
            width: isMobile ? '220px' : 'clamp(250px, 31vw, 480px)',
            height: isMobile ? '38px' : '58px',
            fill: 'var(--bezel)',
          }}
        >
          <path d="M0 0 C34 0 46 6 60 22 L78 44 C88 56 98 61 116 61 L444 61 C462 61 472 56 482 44 L500 22 C514 6 526 0 560 0 Z" />
        </svg>

        {/* Center Brand Wordmark (React Template Logo) */}
        <button
          type="button"
          onClick={onGoHome}
          aria-label="Bruno's Watch — Accueil"
          className="font-display absolute left-1/2 -translate-x-1/2 z-20 top-3 sm:top-3.5 whitespace-nowrap cursor-pointer"
          style={{
            fontSize: isMobile ? '13.5px' : 'clamp(17px, 1.8vw, 24px)',
            fontWeight: 600,
            letterSpacing: isMobile ? '0.16em' : '0.2em',
            paddingLeft: isMobile ? '0.16em' : '0.2em',
            lineHeight: 1,
            color: 'var(--ink)',
          }}
        >
          BRUNO'S WATCH
        </button>

        {/* Left Navigation — Desktop Links (md:flex), Hamburger on Mobile only (md:hidden) */}
        <nav
          ref={leftNavRef}
          aria-label="Navigation principale"
          className={`${animateHidden ? 'hidden-until-animated ' : ''}absolute z-30 flex items-center`}
          style={{
            top: isMobile ? 'calc(10 * var(--u))' : 'clamp(20px, calc(26 * var(--u)), 30px)',
            left: isMobile ? 'calc(12 * var(--u))' : 'clamp(16px, calc(26 * var(--uw)), 38px)',
          }}
        >
          {/* Mobile Hamburger (< 768px only) */}
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Ouvrir le menu"
            className="flex md:hidden items-center justify-center rounded-full bg-[#181B22] text-white border-2 border-[#DCE3EC] cursor-pointer transition-transform duration-150 hover:scale-105 active:scale-95"
            style={{ width: '38px', height: '38px' }}
          >
            <Menu className="h-4 w-4" aria-hidden="true" />
          </button>

          {/* Desktop Links (>= 768px) */}
          <div className="hidden md:flex items-center gap-5 lg:gap-7">
            <button
              type="button"
              onClick={onGoHome}
              className={navLinkClass(activeNav === 'home')}
              style={{
                fontSize: 'clamp(13px, 1.15vw, 15px)',
                letterSpacing: '0.03em',
                color: 'var(--ink)',
              }}
            >
              Accueil
            </button>
            <button
              type="button"
              onClick={() => onOpenBoutique()}
              className={navLinkClass(activeNav === 'boutique')}
              style={{
                fontSize: 'clamp(13px, 1.15vw, 15px)',
                letterSpacing: '0.03em',
                color: 'var(--ink)',
              }}
            >
              Boutique
            </button>
            <button
              type="button"
              onClick={onOpenAtouts}
              className={navLinkClass(activeNav === 'atouts')}
              style={{
                fontSize: 'clamp(13px, 1.15vw, 15px)',
                letterSpacing: '0.03em',
                color: 'var(--ink)',
              }}
            >
              Nos atouts
            </button>
            <button
              type="button"
              onClick={onOpenContact}
              className={navLinkClass(activeNav === 'contact')}
              style={{
                fontSize: 'clamp(13px, 1.15vw, 15px)',
                letterSpacing: '0.03em',
                color: 'var(--ink)',
              }}
            >
              Contact
            </button>
          </div>
        </nav>

        {/* Right Actions — Recherche, Panier, Commander sur WhatsApp */}
        <nav
          ref={rightNavRef}
          aria-label="Actions et panier"
          className={`${animateHidden ? 'hidden-until-animated ' : ''}absolute z-30 flex items-center gap-2 sm:gap-2.5 lg:gap-3`}
          style={{
            top: isMobile ? 'calc(10 * var(--u))' : 'clamp(12px, calc(16 * var(--u)), 18px)',
            right: isMobile ? 'calc(12 * var(--u))' : 'clamp(16px, calc(26 * var(--uw)), 38px)',
          }}
        >
          {/* Bouton Recherche */}
          <button
            type="button"
            onClick={() => setSearchOpen((v) => !v)}
            aria-label="Rechercher"
            aria-expanded={searchOpen}
            className="flex items-center justify-center rounded-full shrink-0 cursor-pointer transition-colors hover:bg-black/5"
            style={{
              width: isMobile ? '38px' : '42px',
              height: isMobile ? '38px' : '42px',
              color: 'var(--ink)',
            }}
          >
            {searchOpen ? <X className="h-[18px] w-[18px]" aria-hidden="true" /> : <Search className="h-[18px] w-[18px]" aria-hidden="true" />}
          </button>

          {/* Bouton Panier */}
          <button
            ref={bagButtonRef}
            type="button"
            onClick={onOpenCart}
            aria-label={`Panier, ${cartCount} article${cartCount > 1 ? 's' : ''}`}
            className="relative flex items-center justify-center rounded-full shrink-0 cursor-pointer transition-transform duration-150 hover:scale-105 active:scale-95"
            style={{
              width: isMobile ? '38px' : '42px',
              height: isMobile ? '38px' : '42px',
              backgroundColor: 'var(--pill)',
              border: '2px solid var(--sky-top)',
            }}
          >
            <ShoppingCart
              className="text-white"
              style={{ width: isMobile ? '15px' : '17px', height: isMobile ? '15px' : '17px' }}
              aria-hidden="true"
            />
            {cartCount > 0 && (
              <span
                className="absolute -top-1 -right-1 flex items-center justify-center rounded-full bg-white text-[#16181D] font-semibold tabular-nums shadow-sm"
                style={{
                  minWidth: '18px',
                  height: '18px',
                  fontSize: '10px',
                  padding: '0 4px',
                  border: '1.5px solid var(--pill)',
                }}
              >
                {cartCount}
              </span>
            )}
          </button>

          {/* Bouton Commander sur WhatsApp (Desktop) */}
          <a
            href={buildDefaultWhatsAppUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden md:inline-flex items-center justify-center rounded-full text-white whitespace-nowrap shrink-0 cursor-pointer font-medium transition-transform duration-150 hover:scale-[1.03] active:scale-[0.98]"
            style={{
              height: '42px',
              padding: '0 clamp(16px, 1.5vw, 22px)',
              backgroundColor: 'var(--pill)',
              fontSize: 'clamp(12.5px, 1.05vw, 14px)',
              letterSpacing: '0.02em',
            }}
          >
            <span className="hidden lg:inline">Commander sur WhatsApp</span>
            <span className="lg:hidden">WhatsApp</span>
          </a>
        </nav>
      </div>

      {/* Barre de recherche dépliable */}
      {searchOpen && (
        <form
          onSubmit={handleSearchSubmit}
          className="mx-auto max-w-[1320px] px-4 pb-4 sm:px-8"
        >
          <div className="relative mx-auto max-w-md">
            <input
              ref={searchInputRef}
              type="search"
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              placeholder="Rechercher un modèle, une marque…"
              aria-label="Rechercher une montre"
              className="h-11 w-full rounded-full border border-[var(--line)] bg-white/90 px-5 pr-11 text-sm text-[var(--ink)] placeholder:text-[var(--muted)] outline-none backdrop-blur focus:border-[var(--ink)]"
            />
            <button
              type="submit"
              aria-label="Lancer la recherche"
              className="absolute right-0 top-0 grid h-11 w-11 place-items-center rounded-full text-[var(--muted)] hover:text-[var(--ink)] cursor-pointer"
            >
              <Search className="h-4 w-4" />
            </button>
          </div>
        </form>
      )}
    </header>
  );
};
