import React, { useEffect } from 'react';
import { MessageCircle, ShoppingBag, X } from 'lucide-react';
import { buildDefaultWhatsAppUrl } from '../services/orders';

interface MobileMenuDrawerProps {
  open: boolean;
  currentPage: 'home' | 'boutique' | 'atouts' | 'contact' | 'faq' | 'tracking' | 'delivery';
  cartCount: number;
  onClose: () => void;
  onGoHome: () => void;
  onOpenBoutique: () => void;
  onOpenAtouts: () => void;
  onOpenContact: () => void;
  onOpenFaq: () => void;
  onOpenTracking: () => void;
  onOpenDelivery: () => void;
  onOpenCart: () => void;
}

export const MobileMenuDrawer: React.FC<MobileMenuDrawerProps> = ({
  open,
  currentPage,
  cartCount,
  onClose,
  onGoHome,
  onOpenBoutique,
  onOpenAtouts,
  onOpenContact,
  onOpenFaq,
  onOpenTracking,
  onOpenDelivery,
  onOpenCart,
}) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="backdrop-enter fixed inset-0 z-50 flex justify-start bg-[#16181D]/45 backdrop-blur-sm md:hidden"
      role="dialog"
      aria-modal="true"
      aria-label="Menu de navigation mobile"
      onClick={onClose}
    >
      <aside
        data-native-scroll="true"
        onClick={(e) => e.stopPropagation()}
        className="drawer-enter-left flex h-full w-full max-w-sm flex-col justify-between bg-[#F7F8FA] border-r border-[#DCE1E9] shadow-2xl overflow-y-auto"
      >
        <div>
          {/* Top Header */}
          <div className="flex items-center justify-between border-b border-[#DFE4EC] px-6 py-5">
            <span className="font-display text-xl font-semibold tracking-[0.18em] text-[#16181D]">
              BRUNO'S WATCH
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Fermer le menu"
              className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#16181D] border border-[#DCE1E9] cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Primary Navigation Links */}
          <nav aria-label="Menu principal" className="px-6 py-6 space-y-1">
            <button
              type="button"
              onClick={() => {
                onClose();
                onGoHome();
              }}
              className={`flex w-full items-center justify-between py-3.5 border-b border-[#E5E9F0] text-left cursor-pointer ${
                currentPage === 'home' ? 'text-[#16181D]' : 'text-[#5F6572]'
              }`}
            >
              <span className="font-display text-3xl font-semibold tracking-tight">Accueil</span>
              <span className="text-xs uppercase tracking-widest text-[#5F6572]">01</span>
            </button>

            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenBoutique();
              }}
              className={`flex w-full items-center justify-between py-3.5 border-b border-[#E5E9F0] text-left cursor-pointer ${
                currentPage === 'boutique' ? 'text-[#16181D]' : 'text-[#5F6572]'
              }`}
            >
              <span className="font-display text-3xl font-semibold tracking-tight">Boutique</span>
              <span className="text-xs uppercase tracking-widest text-[#5F6572]">02</span>
            </button>

            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenAtouts();
              }}
              className="flex w-full items-center justify-between py-3.5 border-b border-[#E5E9F0] text-left text-[#16181D] cursor-pointer"
            >
              <span className="font-display text-3xl font-semibold tracking-tight">Nos atouts</span>
              <span className="text-xs uppercase tracking-widest text-[#5F6572]">03</span>
            </button>

            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenContact();
              }}
              className="flex w-full items-center justify-between py-3.5 border-b border-[#E5E9F0] text-left text-[#16181D] cursor-pointer"
            >
              <span className="font-display text-3xl font-semibold tracking-tight">Contact</span>
              <span className="text-xs uppercase tracking-widest text-[#5F6572]">04</span>
            </button>

            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenFaq();
              }}
              className={`flex w-full items-center justify-between py-3.5 border-b border-[#E5E9F0] text-left cursor-pointer ${
                currentPage === 'faq' ? 'text-[#16181D]' : 'text-[#5F6572]'
              }`}
            >
              <span className="font-display text-3xl font-semibold tracking-tight">FAQ</span>
              <span className="text-xs uppercase tracking-widest text-[#5F6572]">05</span>
            </button>

            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenDelivery();
              }}
              className={`flex w-full items-center justify-between py-3.5 border-b border-[#E5E9F0] text-left cursor-pointer ${
                currentPage === 'delivery' ? 'text-[#16181D]' : 'text-[#5F6572]'
              }`}
            >
              <span className="font-display text-3xl font-semibold tracking-tight">Livraison</span>
              <span className="text-xs uppercase tracking-widest text-[#5F6572]">06</span>
            </button>

            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenTracking();
              }}
              className={`flex w-full items-center justify-between py-3.5 text-left cursor-pointer ${
                currentPage === 'tracking' ? 'text-[#16181D]' : 'text-[#5F6572]'
              }`}
            >
              <span className="font-display text-3xl font-semibold tracking-tight">
                Suivi commande
              </span>
              <span className="text-xs uppercase tracking-widest text-[#5F6572]">07</span>
            </button>
          </nav>
        </div>

        {/* Bottom Actions */}
        <div className="border-t border-[#DFE4EC] bg-white px-6 py-6 space-y-3">
          <a
            href={buildDefaultWhatsAppUrl()}
            target="_blank"
            rel="noopener noreferrer"
            onClick={onClose}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-[#181B22] py-3.5 px-5 text-xs font-medium tracking-[0.04em] text-white cursor-pointer"
          >
            <MessageCircle className="h-4 w-4" />
            Commander sur WhatsApp
          </a>

          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenCart();
            }}
            className="flex w-full items-center justify-center gap-2 rounded-full border border-[#D3D9E2] bg-[#F7F8FA] py-3 px-5 text-xs font-medium text-[#16181D] cursor-pointer"
          >
            <ShoppingBag className="h-4 w-4" />
            Panier ({cartCount})
          </button>

          <div className="pt-2 text-center text-[11px] text-[#5F6572] space-y-0.5">
            <p className="font-medium text-[#16181D]">Cotonou, Bénin · +229 01 40 51 19 67</p>
            <p className="truncate">zomakpeezechiel@icloud.com</p>
          </div>
        </div>
      </aside>
    </div>
  );
};
