import React from 'react';
import {
  CheckCircle2,
  Clock,
  CreditCard,
  MessageCircle,
  ShieldCheck,
  Sparkles,
  Truck,
} from 'lucide-react';
import { buildDefaultWhatsAppUrl } from '../services/orders';
import { buildBreadcrumbJsonLd, usePageSeo } from '../utils/seo';
import { TopNavbar } from './TopNavbar';

interface AtoutsPageProps {
  cartCount: number;
  isMobile: boolean;
  onGoHome: () => void;
  onOpenBoutique: (searchQuery?: string) => void;
  onOpenAtouts: () => void;
  onOpenContact: () => void;
  onOpenCart: () => void;
  onOpenMobileMenu: () => void;
}

const PILLARS = [
  {
    icon: ShieldCheck,
    number: '01',
    title: 'Contrôle rigoureux avant remise',
    description:
      'Chaque montre est inspectée personnellement avant sa livraison : précision du mouvement, alignement des aiguilles, fermoir et étanchéité visuelle.',
  },
  {
    icon: Truck,
    number: '02',
    title: 'Livraison rapide à Cotonou & au Bénin',
    description:
      'Remise en main propre sous 24h à Cotonou, Abomey-Calavi et environs, et expédition sécurisée vers les autres villes du Bénin.',
  },
  {
    icon: CreditCard,
    number: '03',
    title: 'Paiement en ligne simple & sécurisé',
    description:
      'Réglez votre commande en FCFA par Mobile Money (MTN, Moov, Celtiis) ou carte bancaire, ou finalisez directement sur WhatsApp.',
  },
  {
    icon: Sparkles,
    number: '04',
    title: 'Sélection variée & finitions soignées',
    description:
      'Des pièces classiques habillées aux chronographes sportifs, choisies pour leur confort au poignet et la tenue de leurs matériaux.',
  },
  {
    icon: Clock,
    number: '05',
    title: 'Disponibilité 7j/7 de 8h à 20h',
    description:
      'Besoin d’une photo supplémentaire ou d’un conseil sur le diamètre ? Bruno vous répond directement sans intermédiaire.',
  },
  {
    icon: CheckCircle2,
    number: '06',
    title: 'Transparence sur les prix & stocks',
    description:
      'Les prix affichés en FCFA sont clairs, sans frais cachés. Si un modèle est indisponible, il est clairement indiqué comme tel.',
  },
];

export const AtoutsPage: React.FC<AtoutsPageProps> = ({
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
    title: "Nos atouts & engagements au Bénin — Bruno's Watch",
    description:
      "Montres contrôlées avant remise, livraison sous 24h à Cotonou et partout au Bénin, prix clairs en FCFA et suivi direct avec Bruno sur WhatsApp.",
    path: '/nos-atouts',
    jsonLd: buildBreadcrumbJsonLd([
      { name: 'Accueil', path: '/' },
      { name: 'Nos atouts', path: '/nos-atouts' },
    ]),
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
          background: 'linear-gradient(180deg, var(--sky-top) 0%, var(--panel) 26%, var(--panel) 100%)',
        }}
      >
        <TopNavbar
          activeNav="atouts"
          cartCount={cartCount}
          isMobile={isMobile}
          onGoHome={onGoHome}
          onOpenBoutique={onOpenBoutique}
          onOpenAtouts={onOpenAtouts}
          onOpenContact={onOpenContact}
          onOpenCart={onOpenCart}
          onOpenMobileMenu={onOpenMobileMenu}
        />

        <div className="mx-auto max-w-[1280px] px-5 pt-8 pb-16 sm:px-10 sm:pt-12 lg:px-14">
          {/* Header Editorial */}
          <div className="max-w-3xl">
            <p className="text-xs font-medium uppercase tracking-[0.22em] text-[#5F6572]">
              Engagements · Bruno's Watch Bénin
            </p>
            <h1 className="font-display mt-3 text-4xl sm:text-6xl font-semibold tracking-tight text-[#16181D] leading-[0.98]">
              Nos atouts pour commander en toute{' '}
              <span className="italic font-normal">confiance</span>
            </h1>
            <p className="mt-4 text-sm sm:text-base leading-relaxed text-[#5F6572]">
              Chez Bruno's Watch, chaque client bénéficie d’un suivi direct, de modèles vérifiés et
              d’une livraison fiable à Cotonou et partout au Bénin.
            </p>
          </div>

          {/* 6 Pillars Grid */}
          <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {PILLARS.map((item) => {
              const Icon = item.icon;
              return (
                <article
                  key={item.number}
                  className="flex flex-col justify-between rounded-3xl border border-[#DCE1E9] bg-white p-6 sm:p-7"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#EEF1F5] text-[#16181D]">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <span className="font-display text-2xl font-medium text-[#9AA1AE]">
                        {item.number}
                      </span>
                    </div>
                    <h2 className="font-display mt-5 text-2xl font-semibold tracking-tight text-[#16181D]">
                      {item.title}
                    </h2>
                    <p className="mt-2.5 text-sm leading-relaxed text-[#5F6572]">
                      {item.description}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Bottom CTA Banner */}
          <div className="mt-12 flex flex-col gap-6 rounded-3xl bg-[#17191F] p-7 text-white sm:flex-row sm:items-center sm:justify-between sm:p-10">
            <div className="max-w-xl">
              <p className="text-xs uppercase tracking-[0.2em] text-[#9AA1AE]">
                Prêt à choisir votre montre ?
              </p>
              <h2 className="font-display mt-2 text-3xl sm:text-4xl font-medium">
                Découvrez les modèles disponibles dès maintenant
              </h2>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <button
                type="button"
                onClick={() => onOpenBoutique()}
                className="rounded-full bg-white px-6 py-3.5 text-xs font-medium text-[#16181D] transition hover:opacity-90 cursor-pointer"
              >
                Voir la boutique
              </button>
              <a
                href={buildDefaultWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-white/25 px-6 py-3.5 text-xs font-medium text-white transition hover:bg-white/10"
              >
                <MessageCircle className="h-4 w-4" />
                Écrire sur WhatsApp
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
