import React from 'react';
import { MessageCircle } from 'lucide-react';
import {
  buildDefaultWhatsAppUrl,
  LEGAL_ENTITY,
  SHOP_CITY,
  SHOP_EMAIL,
  SHOP_NAME,
} from '../services/orders';
import { buildBreadcrumbJsonLd, usePageSeo } from '../utils/seo';
import { TopNavbar } from './TopNavbar';

export type LegalPageKind = 'mentions' | 'cgv' | 'privacy';

interface LegalPageProps {
  kind: LegalPageKind;
  cartCount: number;
  isMobile: boolean;
  onGoHome: () => void;
  onOpenBoutique: (searchQuery?: string) => void;
  onOpenAtouts: () => void;
  onOpenContact: () => void;
  onOpenLegalPage: (kind: LegalPageKind) => void;
  onOpenCart: () => void;
  onOpenMobileMenu: () => void;
}

const META_BY_KIND: Record<
  LegalPageKind,
  { title: string; description: string; path: string; heading: string; crumb: string }
> = {
  mentions: {
    title: "Mentions légales — Bruno's Watch (Cotonou, Bénin)",
    description:
      "Mentions légales de la boutique en ligne Bruno's Watch à Cotonou, République du Bénin : éditeur, contact et hébergeur.",
    path: '/mentions-legales',
    heading: 'Mentions légales',
    crumb: 'Mentions légales',
  },
  cgv: {
    title: "Conditions Générales de Vente (CGV) — Bruno's Watch Bénin",
    description:
      "Conditions générales de vente, prix en FCFA, livraison au Bénin et politique d'échange sous 48 heures chez Bruno's Watch.",
    path: '/cgv',
    heading: 'Conditions Générales de Vente',
    crumb: 'Conditions de vente',
  },
  privacy: {
    title: "Politique de confidentialité — Bruno's Watch Bénin",
    description:
      "Protection des données personnelles des clients de Bruno's Watch conformément au Code du numérique de la République du Bénin.",
    path: '/confidentialite',
    heading: 'Politique de confidentialité',
    crumb: 'Confidentialité',
  },
};

export const LegalPage: React.FC<LegalPageProps> = ({
  kind,
  cartCount,
  isMobile,
  onGoHome,
  onOpenBoutique,
  onOpenAtouts,
  onOpenContact,
  onOpenLegalPage,
  onOpenCart,
  onOpenMobileMenu,
}) => {
  const meta = META_BY_KIND[kind];

  usePageSeo({
    title: meta.title,
    description: meta.description,
    path: meta.path,
    jsonLd: buildBreadcrumbJsonLd([
      { name: 'Accueil', path: '/' },
      { name: meta.crumb, path: meta.path },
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
          background:
            'linear-gradient(180deg, var(--sky-top) 0%, var(--panel) 24%, var(--panel) 100%)',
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

        <div className="mx-auto max-w-[920px] px-5 pt-8 pb-16 sm:px-10 sm:pt-12 lg:px-14">
          {/* Navigation rapide entre pages légales */}
          <div className="flex flex-wrap gap-2">
            {(
              [
                ['mentions', 'Mentions légales'],
                ['cgv', 'Conditions de vente'],
                ['privacy', 'Confidentialité'],
              ] as [LegalPageKind, string][]
            ).map(([k, label]) => (
              <button
                key={k}
                type="button"
                onClick={() => onOpenLegalPage(k)}
                className={`rounded-full px-4 py-2 text-xs font-medium transition cursor-pointer ${
                  kind === k
                    ? 'bg-[#181B22] text-white'
                    : 'border border-[#D3D9E2] bg-white text-[#5F6572] hover:text-[#16181D]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <h1 className="font-display mt-6 text-4xl sm:text-5xl font-semibold tracking-tight text-[#16181D]">
            {meta.heading}
          </h1>
          <p className="mt-2 text-xs text-[#5F6572]">
            Dernière mise à jour : décembre 2026 · République du Bénin
          </p>

          <div className="mt-8 space-y-6 rounded-3xl border border-[#DCE1E9] bg-white p-6 sm:p-9 text-sm leading-relaxed text-[#5F6572]">
            {kind === 'mentions' && (
              <>
                <section>
                  <h2 className="font-display text-2xl font-semibold text-[#16181D]">
                    1. Éditeur du site
                  </h2>
                  <p className="mt-2">
                    Le présent site est édité par <strong className="text-[#16181D]">{SHOP_NAME}</strong>,
                    activité commerciale indépendante basée à {SHOP_CITY}.
                  </p>
                  <ul className="mt-3 space-y-1 text-xs sm:text-sm">
                    <li>
                      <strong className="text-[#16181D]">Responsable :</strong> {LEGAL_ENTITY.owner}
                    </li>
                    <li>
                      <strong className="text-[#16181D]">Adresse :</strong> {SHOP_CITY}
                    </li>
                    <li>
                      <strong className="text-[#16181D]">Téléphone &amp; WhatsApp :</strong> +229 01
                      40 51 19 67
                    </li>
                    <li>
                      <strong className="text-[#16181D]">E-mail :</strong> {SHOP_EMAIL}
                    </li>
                    <li>
                      <strong className="text-[#16181D]">IFU / RCCM :</strong> {LEGAL_ENTITY.ifuRccm}
                    </li>
                  </ul>
                </section>

                <section>
                  <h2 className="font-display text-2xl font-semibold text-[#16181D]">
                    2. Hébergement
                  </h2>
                  <p className="mt-2">
                    Le site vitrine est hébergé par <strong className="text-[#16181D]">Vercel Inc.</strong>{' '}
                    (440 N Barranca Ave #4133, Covina, CA 91723, États-Unis). Les données du
                    catalogue et des commandes sont hébergées sur l’infrastructure{' '}
                    <strong className="text-[#16181D]">Supabase</strong>.
                  </p>
                </section>

                <section>
                  <h2 className="font-display text-2xl font-semibold text-[#16181D]">
                    3. Propriété intellectuelle &amp; marques
                  </h2>
                  <p className="mt-2">
                    Les marques citées sur le site demeurent la propriété exclusive de leurs
                    titulaires respectifs. Les textes, mises en page et éléments graphiques propres
                    au site {SHOP_NAME} ne peuvent être reproduits sans accord préalable.
                  </p>
                </section>
              </>
            )}

            {kind === 'cgv' && (
              <>
                <section>
                  <h2 className="font-display text-2xl font-semibold text-[#16181D]">
                    1. Objet &amp; prix
                  </h2>
                  <p className="mt-2">
                    Les présentes Conditions Générales de Vente régissent les commandes de montres
                    passées sur {SHOP_NAME}. Tous les prix sont exprimés en{' '}
                    <strong className="text-[#16181D]">Francs CFA (FCFA / XOF)</strong>, nets à
                    payer hors frais éventuels de livraison indiqués avant validation.
                  </p>
                </section>

                <section>
                  <h2 className="font-display text-2xl font-semibold text-[#16181D]">
                    2. Validation de commande &amp; paiement
                  </h2>
                  <p className="mt-2">
                    Chaque commande enregistrée sur le site génère une référence unique (ex.
                    CMD-26-XXXXXXXX) et est confirmée directement avec Bruno sur WhatsApp ou par
                    téléphone afin de vérifier la disponibilité exacte du coloris. Le règlement peut
                    s’effectuer par Mobile Money (MTN, Moov, Celtiis) ou à la livraison à Cotonou
                    selon accord.
                  </p>
                </section>

                <section>
                  <h2 className="font-display text-2xl font-semibold text-[#16181D]">
                    3. Livraison au Bénin
                  </h2>
                  <p className="mt-2">
                    La livraison est assurée sous 24 heures à Cotonou et Abomey-Calavi, et sous 24 h
                    à 72 h dans les autres villes du Bénin. Elle est offerte dès le seuil affiché
                    dans votre panier.
                  </p>
                </section>

                <section>
                  <h2 className="font-display text-2xl font-semibold text-[#16181D]">
                    4. Vérification, échanges &amp; retours (48 heures)
                  </h2>
                  <p className="mt-2">
                    Chaque montre est contrôlée avant la remise. Si le modèle ne vous convient pas
                    ou présente un défaut au déballage, vous disposez d’un délai de{' '}
                    <strong className="text-[#16181D]">48 heures après réception</strong> pour
                    contacter Bruno sur WhatsApp (+229 01 40 51 19 67) afin d’organiser un échange
                    de coloris/modèle ou un remboursement. L’article doit être intact, non porté et
                    accompagné de son emballage d’origine.
                  </p>
                </section>
              </>
            )}

            {kind === 'privacy' && (
              <>
                <section>
                  <h2 className="font-display text-2xl font-semibold text-[#16181D]">
                    1. Données collectées
                  </h2>
                  <p className="mt-2">
                    Dans le cadre de la passation d’une commande, {SHOP_NAME} collecte uniquement
                    les informations strictement nécessaires à la livraison et au suivi : nom
                    complet, numéro de téléphone béninois, ville/quartier, repère d’adresse et, de
                    manière facultative, votre adresse e-mail et une note de livraison.
                  </p>
                </section>

                <section>
                  <h2 className="font-display text-2xl font-semibold text-[#16181D]">
                    2. Finalité &amp; confidentialité
                  </h2>
                  <p className="mt-2">
                    Vos coordonnées servent exclusivement à confirmer votre commande, organiser la
                    remise et assurer le service après-vente. Elles ne sont jamais vendues, louées
                    ni cédées à des tiers commerciaux. L’accès aux commandes en base de données est
                    strictement protégé et réservé à l’administrateur de la boutique.
                  </p>
                </section>

                <section>
                  <h2 className="font-display text-2xl font-semibold text-[#16181D]">
                    3. Conservation &amp; droits (Code du numérique du Bénin)
                  </h2>
                  <p className="mt-2">
                    Conformément au Livre V du Code du numérique en République du Bénin (Loi n°
                    2017-20 relative à la protection des données à caractère personnel / APDP), vous
                    disposez d’un droit d’accès, de rectification et de suppression de vos données.
                    Les données de commande sont conservées au maximum 24 mois à des fins de suivi
                    client. Pour exercer vos droits, écrivez à{' '}
                    <a href={`mailto:${SHOP_EMAIL}`} className="underline text-[#16181D]">
                      {SHOP_EMAIL}
                    </a>{' '}
                    ou sur WhatsApp.
                  </p>
                </section>

                <section>
                  <h2 className="font-display text-2xl font-semibold text-[#16181D]">
                    4. Stockage local navigateur
                  </h2>
                  <p className="mt-2">
                    Le site utilise uniquement le stockage technique local de votre navigateur pour
                    conserver les articles de votre panier pendant votre visite. Aucun traceur
                    publicitaire tiers n’est déposé.
                  </p>
                </section>
              </>
            )}

            <div className="border-t border-[#ECEFF4] pt-5 flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs text-[#5F6572]">
                Une question sur nos conditions ?
              </span>
              <a
                href={buildDefaultWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-[#181B22] px-5 py-2.5 text-xs font-medium text-white hover:bg-[#2A2F3B]"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                Contacter Bruno sur WhatsApp
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
