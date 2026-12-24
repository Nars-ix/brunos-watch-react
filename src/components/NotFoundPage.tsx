import React from 'react';
import { usePageSeo } from '../utils/seo';
import { TopNavbar } from './TopNavbar';

interface NotFoundPageProps {
  cartCount: number;
  isMobile: boolean;
  onGoHome: () => void;
  onOpenBoutique: (searchQuery?: string) => void;
  onOpenAtouts: () => void;
  onOpenContact: () => void;
  onOpenCart: () => void;
  onOpenMobileMenu: () => void;
}

export const NotFoundPage: React.FC<NotFoundPageProps> = ({
  cartCount,
  isMobile,
  onGoHome,
  onOpenBoutique,
  onOpenAtouts,
  onOpenContact,
  onOpenCart,
  onOpenMobileMenu,
}) => {
  usePageSeo({
    title: "Page introuvable — Bruno's Watch",
    description: "Cette page n'existe pas sur Bruno's Watch. Retournez à l'accueil ou parcourez la boutique.",
    path: '/404',
    noindex: true,
  });

  return (
    <div
      className="w-full"
      style={{
        paddingTop: isMobile ? 'calc(8 * var(--u))' : 'calc(16 * var(--u))',
      }}
    >
      <div
        className="relative overflow-hidden"
        style={{
          margin: isMobile ? '0 calc(8 * var(--u))' : '0 calc(16 * var(--u))',
          borderRadius: isMobile ? 'calc(24 * var(--u))' : 'calc(36 * var(--u))',
          background:
            'linear-gradient(180deg, var(--sky-top) 0%, var(--panel) 30%, var(--panel) 100%)',
        }}
      >
        <TopNavbar
          activeNav="home"
          cartCount={cartCount}
          isMobile={isMobile}
          onGoHome={onGoHome}
          onOpenBoutique={onOpenBoutique}
          onOpenAtouts={onOpenAtouts}
          onOpenContact={onOpenContact}
          onOpenCart={onOpenCart}
          onOpenMobileMenu={onOpenMobileMenu}
        />

        <div className="mx-auto max-w-xl px-6 py-20 text-center sm:py-28">
          <p className="text-xs font-medium uppercase tracking-[0.26em] text-[#5F6572]">Erreur 404</p>
          <h1 className="font-display mt-3 text-4xl sm:text-6xl font-semibold tracking-tight text-[#16181D]">
            Cette page est introuvable
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-[#5F6572]">
            Le lien que vous avez suivi a peut-être été déplacé ou n’existe plus. Découvrez nos
            montres disponibles à Cotonou et partout au Bénin.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => onOpenBoutique()}
              className="rounded-full bg-[#181B22] px-6 py-3.5 text-xs font-medium text-white transition hover:bg-[#2A2F3B] cursor-pointer"
            >
              Voir la boutique
            </button>
            <button
              type="button"
              onClick={onGoHome}
              className="rounded-full border border-[#D3D9E2] bg-white px-6 py-3.5 text-xs font-medium text-[#16181D] transition hover:border-[#181B22] cursor-pointer"
            >
              Retour à l’accueil
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
