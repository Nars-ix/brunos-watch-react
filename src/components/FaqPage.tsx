import React, { useState } from 'react';
import { ChevronDown, MessageCircle } from 'lucide-react';
import { buildDefaultWhatsAppUrl } from '../services/orders';
import { buildFaqJsonLd, usePageSeo } from '../utils/seo';
import { TopNavbar } from './TopNavbar';

interface FaqPageProps {
  cartCount: number;
  isMobile: boolean;
  onGoHome: () => void;
  onOpenBoutique: (searchQuery?: string) => void;
  onOpenAtouts: () => void;
  onOpenContact: () => void;
  onOpenCart: () => void;
  onOpenMobileMenu: () => void;
}

const FAQ_ITEMS = [
  {
    q: 'Comment commander une montre chez Bruno’s Watch ?',
    a: 'Ajoutez vos montres au panier puis validez votre commande en ligne (Mobile Money ou carte bancaire), ou cliquez directement sur « Commander sur WhatsApp » pour finaliser avec Bruno en personne.',
  },
  {
    q: 'Quels sont les délais et zones de livraison au Bénin ?',
    a: 'À Cotonou, Abomey-Calavi et environs, la livraison s’effectue sous 24 heures. Pour Porto-Novo, Parakou, Bohicon, Ouidah et les autres villes du Bénin, l’expédition est organisée rapidement après confirmation.',
  },
  {
    q: 'Puis-je voir d’autres photos ou vidéos d’un modèle avant de payer ?',
    a: 'Oui, bien sûr. Écrivez simplement à Bruno sur WhatsApp (+229 01 40 51 19 67) en indiquant le nom ou la couleur de la montre : il vous enverra des photos ou une courte vidéo prise sur place.',
  },
  {
    q: 'Quels moyens de paiement sont acceptés ?',
    a: 'Vous pouvez régler en ligne en FCFA via Mobile Money (MTN, Moov, Celtiis), par carte bancaire, ou convenir de la remise en main propre à Cotonou selon le modèle commandé.',
  },
  {
    q: 'Les montres sont-elles contrôlées avant expédition ?',
    a: 'Oui. Chaque montre est vérifiée personnellement avant le départ : fonctionnement des aiguilles, réglage de l’heure, état du verre et fermeture du bracelet.',
  },
  {
    q: 'Comment faire si je souhaite changer de couleur ou échanger un article ?',
    a: 'Contactez Bruno dans les 48 heures suivant la réception sur WhatsApp ou par email. Si la montre est intacte et non portée, un échange de coloris ou de modèle est possible selon les disponibilités.',
  },
];

export const FaqPage: React.FC<FaqPageProps> = ({
  cartCount,
  isMobile,
  onGoHome,
  onOpenBoutique,
  onOpenAtouts,
  onOpenContact,
  onOpenCart,
  onOpenMobileMenu,
}) => {
  const [openIndex, setOpenIndex] = useState<number>(0);

  usePageSeo({
    title: "Foire aux questions (FAQ) — Bruno's Watch Cotonou & Bénin",
    description:
      "Questions fréquentes sur les commandes, délais de livraison à Cotonou et au Bénin, paiements en FCFA et échanges chez Bruno's Watch.",
    path: '/faq',
    jsonLd: buildFaqJsonLd(FAQ_ITEMS),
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

        <div className="mx-auto max-w-[1040px] px-5 pt-8 pb-16 sm:px-10 sm:pt-12 lg:px-14">
          <div className="max-w-2xl">
            <p className="text-xs font-medium uppercase tracking-[0.22em] text-[#5F6572]">
              Questions fréquentes · Bruno’s Watch Bénin
            </p>
            <h1 className="font-display mt-3 text-4xl sm:text-6xl font-semibold tracking-tight text-[#16181D] leading-[0.98]">
              Foire aux <span className="italic font-normal">questions</span>
            </h1>
            <p className="mt-4 text-sm sm:text-base leading-relaxed text-[#5F6572]">
              Tout savoir sur la commande, la livraison à Cotonou et dans tout le Bénin, ainsi que
              le choix des coloris.
            </p>
          </div>

          <div className="mt-10 space-y-3">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openIndex === idx;
              return (
                <div
                  key={item.q}
                  className="overflow-hidden rounded-3xl border border-[#DCE1E9] bg-white transition-shadow"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                    className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left cursor-pointer"
                  >
                    <span className="font-display text-xl sm:text-2xl font-semibold text-[#16181D]">
                      {item.q}
                    </span>
                    <ChevronDown
                      className={`h-5 w-5 shrink-0 text-[#5F6572] transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-[#16181D]' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="border-t border-[#ECEFF4] px-6 py-4 text-sm leading-relaxed text-[#5F6572]">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="mt-12 flex flex-col gap-6 rounded-3xl bg-[#17191F] p-7 text-white sm:flex-row sm:items-center sm:justify-between sm:p-10">
            <div className="max-w-xl">
              <p className="text-xs uppercase tracking-[0.2em] text-[#9AA1AE]">
                Une autre question ?
              </p>
              <h2 className="font-display mt-2 text-3xl sm:text-4xl font-medium">
                Écrivez directement à Bruno sur WhatsApp
              </h2>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <a
                href={buildDefaultWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3.5 text-xs font-medium text-[#16181D] transition hover:opacity-90"
              >
                <MessageCircle className="h-4 w-4" />
                Contacter Bruno
              </a>
              <button
                type="button"
                onClick={() => onOpenBoutique()}
                className="rounded-full border border-white/25 px-6 py-3.5 text-xs font-medium text-white transition hover:bg-white/10 cursor-pointer"
              >
                Voir la boutique
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
