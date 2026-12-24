import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  MessageCircle,
  Package,
  Search,
  Truck,
} from 'lucide-react';
import { formatPriceEur } from '../data/watches';
import { buildWhatsAppUrl, fetchOrderStatus, OrderRecord, SHOP_NAME } from '../services/orders';
import { buildBreadcrumbJsonLd, usePageSeo } from '../utils/seo';
import { TopNavbar } from './TopNavbar';

interface TrackingPageProps {
  initialRef?: string;
  cartCount: number;
  isMobile: boolean;
  onGoHome: () => void;
  onOpenBoutique: (searchQuery?: string) => void;
  onOpenAtouts: () => void;
  onOpenContact: () => void;
  onOpenCart: () => void;
  onOpenMobileMenu: () => void;
}

const STEPS = [
  { key: 'en_attente', label: 'Commande enregistrée', icon: Clock },
  { key: 'payee', label: 'Confirmée / Payée', icon: CheckCircle2 },
  { key: 'livree', label: 'Livrée', icon: Truck },
] as const;

export const TrackingPage: React.FC<TrackingPageProps> = ({
  initialRef = '',
  cartCount,
  isMobile,
  onGoHome,
  onOpenBoutique,
  onOpenAtouts,
  onOpenContact,
  onOpenCart,
  onOpenMobileMenu,
}) => {
  const [orderRef, setOrderRef] = useState(initialRef);
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [order, setOrder] = useState<OrderRecord | null>(null);
  const [searched, setSearched] = useState(false);

  useEffect(() => {
    if (initialRef) setOrderRef(initialRef);
  }, [initialRef]);

  usePageSeo({
    title: "Suivi de commande — Bruno's Watch Cotonou & Bénin",
    description:
      "Suivez l'avancement de votre commande Bruno's Watch avec votre référence et votre numéro de téléphone béninois.",
    path: '/suivi',
    jsonLd: buildBreadcrumbJsonLd([
      { name: 'Accueil', path: '/' },
      { name: 'Suivi de commande', path: '/suivi' },
    ]),
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setOrder(null);
    setSearched(false);

    const refClean = orderRef.trim().toUpperCase();
    const phoneClean = phone.trim();
    if (!refClean || !phoneClean) {
      setErrorMsg('Veuillez renseigner votre référence de commande et votre numéro de téléphone.');
      return;
    }

    setLoading(true);
    try {
      const result = await fetchOrderStatus(refClean, phoneClean);
      setSearched(true);
      if (!result) {
        setErrorMsg(
          'Aucune commande trouvée avec cette référence et ce numéro. Vérifiez les informations saisies ou contactez Bruno sur WhatsApp.'
        );
      } else {
        setOrder(result);
      }
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Impossible de consulter cette commande pour le moment.'
      );
    } finally {
      setLoading(false);
    }
  };

  const activeStepIndex =
    order?.status === 'livree' ? 2 : order?.status === 'payee' ? 1 : 0;

  const isFailed =
    order?.status === 'annulee' || order?.status === 'echouee' || order?.status === 'expiree';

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

        <div className="mx-auto max-w-[960px] px-5 pt-8 pb-16 sm:px-10 sm:pt-12 lg:px-14">
          <div className="max-w-2xl">
            <p className="text-xs font-medium uppercase tracking-[0.22em] text-[#5F6572]">
              Suivi client · Bruno's Watch Bénin
            </p>
            <h1 className="font-display mt-3 text-4xl sm:text-6xl font-semibold tracking-tight text-[#16181D] leading-[0.98]">
              Suivre ma <span className="italic font-normal">commande</span>
            </h1>
            <p className="mt-4 text-sm sm:text-base leading-relaxed text-[#5F6572]">
              Entrez la référence reçue lors de votre commande ainsi que votre numéro de téléphone
              béninois (10 chiffres) pour consulter l’état en temps réel.
            </p>
          </div>

          <form
            onSubmit={handleSubmit}
            className="mt-8 rounded-3xl border border-[#DCE1E9] bg-white p-6 sm:p-8 shadow-sm"
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-[#16181D]" htmlFor="tr-ref">
                  Référence de commande *
                </label>
                <input
                  id="tr-ref"
                  type="text"
                  required
                  value={orderRef}
                  onChange={(e) => setOrderRef(e.target.value)}
                  placeholder="CMD-26-A1B2C3D4"
                  className="mt-1.5 w-full rounded-xl border border-[#D8DEE7] bg-[#F7F8FA] px-4 py-3 text-sm uppercase tabular-nums text-[#16181D] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#16181D]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#16181D]" htmlFor="tr-phone">
                  Téléphone Bénin (10 chiffres) *
                </label>
                <input
                  id="tr-phone"
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="01 40 51 19 67"
                  className="mt-1.5 w-full rounded-xl border border-[#D8DEE7] bg-[#F7F8FA] px-4 py-3 text-sm tabular-nums text-[#16181D] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#16181D]"
                />
              </div>
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="mt-4 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs text-rose-800"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <button
                type="submit"
                disabled={loading}
                className="inline-flex items-center gap-2 rounded-full bg-[#181B22] px-6 py-3.5 text-xs font-medium text-white transition hover:bg-[#2A2F3B] disabled:opacity-60 cursor-pointer"
              >
                <Search className="h-4 w-4" />
                {loading ? 'Recherche...' : 'Vérifier le statut'}
              </button>

              {searched && !order && (
                <a
                  href={buildWhatsAppUrl(
                    `Bonjour ${SHOP_NAME}, je souhaite connaître le statut de ma commande ${orderRef.trim().toUpperCase()}.`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-[#D3D9E2] bg-white px-5 py-3.5 text-xs font-medium text-[#16181D] hover:border-[#181B22]"
                >
                  <MessageCircle className="h-4 w-4" />
                  Demander à Bruno sur WhatsApp
                </a>
              )}
            </div>
          </form>

          {order && (
            <div className="mt-8 rounded-3xl border border-[#DCE1E9] bg-white p-6 sm:p-8 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#ECEFF4] pb-5">
                <div>
                  <p className="text-xs uppercase tracking-[0.18em] text-[#5F6572]">
                    Référence vérifiée
                  </p>
                  <h2 className="font-display mt-1 text-3xl font-semibold text-[#16181D] tabular-nums">
                    {order.ref}
                  </h2>
                  <p className="mt-1 text-xs text-[#5F6572]">
                    Destination : <strong className="text-[#16181D]">{order.district}</strong> ·
                    Créée le {new Date(order.created_at).toLocaleDateString('fr-FR')}
                  </p>
                </div>

                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-1.5 text-xs font-medium ${
                    isFailed
                      ? 'border-rose-200 bg-rose-50 text-rose-800'
                      : order.status === 'payee' || order.status === 'livree'
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                      : 'border-[#D3D9E2] bg-[#ECEFF3] text-[#16181D]'
                  }`}
                >
                  <Package className="h-3.5 w-3.5" />
                  {order.status === 'livree'
                    ? 'Livrée'
                    : order.status === 'payee'
                    ? 'Confirmée / Payée'
                    : order.status === 'annulee'
                    ? 'Annulée'
                    : order.status === 'echouee'
                    ? 'Paiement échoué'
                    : order.status === 'expiree'
                    ? 'Expirée'
                    : 'Enregistrée · En attente de confirmation'}
                </span>
              </div>

              {!isFailed && (
                <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
                  {STEPS.map((st, idx) => {
                    const Icon = st.icon;
                    const done = idx <= activeStepIndex;
                    return (
                      <div
                        key={st.key}
                        className={`flex items-center gap-3 rounded-2xl border p-4 ${
                          done
                            ? 'border-[#181B22] bg-[#181B22] text-white'
                            : 'border-[#E2E6ED] bg-[#F7F8FA] text-[#5F6572]'
                        }`}
                      >
                        <Icon className="h-4 w-4 shrink-0" />
                        <span className="text-xs font-medium">{st.label}</span>
                      </div>
                    );
                  })}
                </div>
              )}

              <div className="mt-6 space-y-2 border-t border-[#ECEFF4] pt-5 text-sm">
                {order.items.map((item, idx) => (
                  <div key={idx} className="flex justify-between gap-3 text-xs sm:text-sm">
                    <span className="text-[#5F6572]">
                      {item.quantity}x {item.name} ({item.color_name})
                    </span>
                    <span className="font-medium tabular-nums text-[#16181D] shrink-0">
                      {formatPriceEur(item.line_total_eur)}
                    </span>
                  </div>
                ))}
                <div className="flex justify-between pt-2 text-xs text-[#5F6572]">
                  <span>Livraison</span>
                  <span className="tabular-nums text-[#16181D]">
                    {order.delivery_fee_eur === 0
                      ? 'Offerte'
                      : formatPriceEur(order.delivery_fee_eur)}
                  </span>
                </div>
                <div className="flex justify-between border-t border-[#ECEFF4] pt-3 text-base font-semibold text-[#16181D]">
                  <span>Total</span>
                  <span className="font-display text-2xl tabular-nums">
                    {formatPriceEur(order.total_eur)}
                  </span>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap gap-3">
                <a
                  href={buildWhatsAppUrl(
                    `Bonjour ${SHOP_NAME}, je vous contacte au sujet de ma commande ${order.ref}.`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-[#181B22] px-6 py-3 text-xs font-medium text-white hover:bg-[#2A2F3B]"
                >
                  <MessageCircle className="h-4 w-4" />
                  Écrire à Bruno sur WhatsApp
                </a>
                <button
                  type="button"
                  onClick={() => onOpenBoutique()}
                  className="rounded-full border border-[#D3D9E2] bg-white px-5 py-3 text-xs font-medium text-[#16181D] hover:border-[#181B22] cursor-pointer"
                >
                  Retour à la boutique
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
