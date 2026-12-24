import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  MapPin,
  MessageCircle,
  ShieldCheck,
  Truck,
  Wallet,
} from 'lucide-react';
import { formatPriceEur } from '../data/watches';
import {
  buildDefaultWhatsAppUrl,
  loadShopDeliverySettings,
  ShopDeliverySettings,
} from '../services/orders';
import { buildBreadcrumbJsonLd, usePageSeo } from '../utils/seo';
import { TopNavbar } from './TopNavbar';

interface DeliveryPageProps {
  cartCount: number;
  isMobile: boolean;
  onGoHome: () => void;
  onOpenBoutique: (searchQuery?: string) => void;
  onOpenAtouts: () => void;
  onOpenContact: () => void;
  onOpenTracking: () => void;
  onOpenCart: () => void;
  onOpenMobileMenu: () => void;
}

export const DeliveryPage: React.FC<DeliveryPageProps> = ({
  cartCount,
  isMobile,
  onGoHome,
  onOpenBoutique,
  onOpenAtouts,
  onOpenContact,
  onOpenTracking,
  onOpenCart,
  onOpenMobileMenu,
}) => {
  const [settings, setSettings] = useState<ShopDeliverySettings>({
    deliveryFeeFcfa: 1500,
    freeDeliveryThresholdFcfa: 30000,
  });

  useEffect(() => {
    let active = true;
    loadShopDeliverySettings().then((s) => {
      if (active) setSettings(s);
    });
    return () => {
      active = false;
    };
  }, []);

  usePageSeo({
    title: "Livraison & zones au Bénin — Bruno's Watch Cotonou",
    description:
      "Tarifs et délais de livraison Bruno's Watch à Cotonou, Abomey-Calavi, Porto-Novo, Parakou et dans toutes les villes du Bénin.",
    path: '/livraison',
    jsonLd: buildBreadcrumbJsonLd([
      { name: 'Accueil', path: '/' },
      { name: 'Livraison & zones', path: '/livraison' },
    ]),
  });

  const zones = [
    {
      zone: 'Cotonou & Abomey-Calavi',
      delay: 'Sous 24 heures (souvent le jour même)',
      mode: 'Remise en main propre par livreur',
      price: `${formatPriceEur(settings.deliveryFeeFcfa)} (Offerte dès ${formatPriceEur(settings.freeDeliveryThresholdFcfa)})`,
    },
    {
      zone: 'Sèmè-Podji, Ouidah, Porto-Novo',
      delay: '24 h à 48 h',
      mode: 'Livraison express ou point de retrait convenu',
      price: `Sur confirmation WhatsApp (Offerte dès ${formatPriceEur(settings.freeDeliveryThresholdFcfa)})`,
    },
    {
      zone: 'Parakou, Bohicon, Abomey, Natitingou & autres villes',
      delay: '24 h à 72 h',
      mode: 'Expédition sécurisée par compagnie de transport / colis suivi',
      price: 'Tarif communiqué avant départ',
    },
  ];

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
            'linear-gradient(180deg, var(--sky-top) 0%, var(--panel) 26%, var(--panel) 100%)',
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

        <div className="mx-auto max-w-[1140px] px-5 pt-8 pb-16 sm:px-10 sm:pt-12 lg:px-14">
          <div className="max-w-3xl">
            <p className="text-xs font-medium uppercase tracking-[0.22em] text-[#5F6572]">
              Expédition &amp; Remise · République du Bénin
            </p>
            <h1 className="font-display mt-3 text-4xl sm:text-6xl font-semibold tracking-tight text-[#16181D] leading-[0.98]">
              Livraison rapide à Cotonou &amp; partout au{' '}
              <span className="italic font-normal">Bénin</span>
            </h1>
            <p className="mt-4 text-sm sm:text-base leading-relaxed text-[#5F6572]">
              Chaque commande est vérifiée personnellement par Bruno avant le départ. La livraison
              est offerte dès{' '}
              <strong className="font-semibold text-[#16181D]">
                {formatPriceEur(settings.freeDeliveryThresholdFcfa)}
              </strong>{' '}
              d’achat.
            </p>
          </div>

          {/* Tableau des zones */}
          <div className="mt-10 grid grid-cols-1 gap-4 lg:grid-cols-3">
            {zones.map((z) => (
              <article
                key={z.zone}
                className="flex flex-col justify-between rounded-3xl border border-[#DCE1E9] bg-white p-6"
              >
                <div>
                  <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#EEF1F5] text-[#16181D]">
                    <MapPin className="h-5 w-5" />
                  </div>
                  <h2 className="font-display mt-4 text-2xl font-semibold text-[#16181D]">
                    {z.zone}
                  </h2>
                  <p className="mt-2 flex items-center gap-2 text-xs font-medium text-[#343C5C]">
                    <Clock className="h-3.5 w-3.5 shrink-0" />
                    {z.delay}
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-[#5F6572]">{z.mode}</p>
                </div>
                <p className="mt-5 border-t border-[#ECEFF4] pt-3.5 text-xs font-semibold text-[#16181D]">
                  {z.price}
                </p>
              </article>
            ))}
          </div>

          {/* Modes de règlement & Garanties */}
          <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
            <div className="rounded-3xl border border-[#DCE1E9] bg-white p-6">
              <Wallet className="h-5 w-5 text-[#16181D]" />
              <h3 className="font-display mt-3 text-2xl font-semibold text-[#16181D]">
                Paiement flexible
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-[#5F6572]">
                Règlement par Mobile Money (MTN MoMo, Moov Money, Celtiis Cash) ou à la remise en
                main propre à Cotonou après vérification de votre montre.
              </p>
            </div>
            <div className="rounded-3xl border border-[#DCE1E9] bg-white p-6">
              <ShieldCheck className="h-5 w-5 text-[#16181D]" />
              <h3 className="font-display mt-3 text-2xl font-semibold text-[#16181D]">
                Contrôle avant départ
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-[#5F6572]">
                Heure réglée, fermoir testé et boîtier vérifié. Sur simple demande WhatsApp, Bruno
                vous envoie une photo ou vidéo du modèle avant l’envoi.
              </p>
            </div>
            <div className="rounded-3xl border border-[#DCE1E9] bg-white p-6">
              <CheckCircle2 className="h-5 w-5 text-[#16181D]" />
              <h3 className="font-display mt-3 text-2xl font-semibold text-[#16181D]">
                Échange sous 48 h
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-[#5F6572]">
                Besoin de changer de coloris ou de modèle ? Contactez Bruno dans les 48 heures
                suivant la réception pour un échange sur article neuf et non porté.
              </p>
            </div>
          </div>

          {/* CTA */}
          <div className="mt-10 flex flex-col gap-5 rounded-3xl bg-[#17191F] p-7 text-white sm:flex-row sm:items-center sm:justify-between sm:p-10">
            <div className="max-w-xl">
              <p className="text-xs uppercase tracking-[0.2em] text-[#9AA1AE]">
                Déjà commandé ?
              </p>
              <h2 className="font-display mt-2 text-3xl sm:text-4xl font-medium">
                Suivez votre colis ou contactez Bruno directement
              </h2>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <button
                type="button"
                onClick={onOpenTracking}
                className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3.5 text-xs font-medium text-[#16181D] hover:opacity-90 cursor-pointer"
              >
                <Truck className="h-4 w-4" />
                Suivre une commande
              </button>
              <a
                href={buildDefaultWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-white/25 px-6 py-3.5 text-xs font-medium text-white hover:bg-white/10"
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
