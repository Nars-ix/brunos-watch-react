import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  MessageCircle,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import { formatPriceEur, WatchFinish, WatchProduct } from '../data/watches';
import {
  buildOrderWhatsAppUrl,
  createOrder,
  fetchOrderStatus,
  loadShopDeliverySettings,
  OrderRecord,
  ShopDeliverySettings,
} from '../services/orders';

export interface CartItem {
  key: string;
  watch: WatchProduct;
  finish: WatchFinish;
  quantity: number;
}

export type CartDrawerStep = 'bag' | 'checkout' | 'status';

interface CartDrawerProps {
  open: boolean;
  initialStep?: CartDrawerStep;
  items: CartItem[];
  onClose: () => void;
  onUpdateQty: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
  onClearCart: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  open,
  initialStep = 'bag',
  items,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
}) => {
  const [step, setStep] = useState<CartDrawerStep>(initialStep);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [district, setDistrict] = useState('Cotonou');
  const [address, setAddress] = useState('');
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [currentOrder, setCurrentOrder] = useState<OrderRecord | null>(null);
  const [deliverySettings, setDeliverySettings] = useState<ShopDeliverySettings>({
    deliveryFeeFcfa: 1500,
    freeDeliveryThresholdFcfa: 30000,
  });

  useEffect(() => {
    if (!open) return;
    let active = true;
    loadShopDeliverySettings().then((settings) => {
      if (active) setDeliverySettings(settings);
    });
    return () => {
      active = false;
    };
  }, [open]);

  useEffect(() => {
    if (open) {
      setErrorMsg(null);
      if (initialStep === 'checkout' && items.length > 0) {
        setStep('checkout');
      } else if (step !== 'status') {
        setStep(items.length === 0 ? 'bag' : initialStep);
      }
    }
  }, [open, initialStep, items.length]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  // Auto-rafraîchissement discret du statut via RPC sécurisée (référence + téléphone)
  useEffect(() => {
    if (!open || step !== 'status' || !currentOrder || currentOrder.status !== 'en_attente') {
      return;
    }
    const timer = window.setInterval(async () => {
      const refreshed = await fetchOrderStatus(
        currentOrder.ref,
        currentOrder.customer_phone,
        currentOrder
      );
      if (refreshed) {
        setCurrentOrder(refreshed);
      }
    }, 8000);
    return () => window.clearInterval(timer);
  }, [open, step, currentOrder]);

  if (!open) return null;

  const subtotal = items.reduce((sum, item) => sum + item.watch.priceEur * item.quantity, 0);
  const totalSavings = items.reduce(
    (sum, item) =>
      sum +
      (item.watch.originalPriceEur && item.watch.originalPriceEur > item.watch.priceEur
        ? (item.watch.originalPriceEur - item.watch.priceEur) * item.quantity
        : 0),
    0
  );
  const freeShippingThreshold = deliverySettings.freeDeliveryThresholdFcfa;
  const shippingCost =
    subtotal === 0 || subtotal >= freeShippingThreshold ? 0 : deliverySettings.deliveryFeeFcfa;
  const total = subtotal + shippingCost;

  const handleConfirmOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);

    try {
      const order = await createOrder({
        customer_name: customerName,
        customer_phone: customerPhone,
        district,
        address,
        customer_email: customerEmail,
        note,
        payment_method: 'whatsapp',
        // Le client n'envoie que watch_id, color_name, quantity (recalcul serveur via RPC)
        items: items.map((i) => ({
          watch_id: i.watch.id,
          color_name: i.finish.label,
          quantity: i.quantity,
        })),
      });

      setCurrentOrder(order);
      onClearCart();
      setStep('status');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Une erreur est survenue.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCloseDrawer = () => {
    if (step === 'status') {
      setStep('bag');
    }
    onClose();
  };

  const statusBadge = (status: OrderRecord['status']) => {
    switch (status) {
      case 'payee':
        return { label: 'Confirmée / Payée', cls: 'bg-emerald-50 text-emerald-800 border-emerald-200' };
      case 'livree':
        return { label: 'Livrée', cls: 'bg-emerald-50 text-emerald-800 border-emerald-200' };
      case 'echouee':
        return { label: 'Paiement échoué', cls: 'bg-rose-50 text-rose-800 border-rose-200' };
      case 'annulee':
        return { label: 'Annulée', cls: 'bg-slate-100 text-slate-700 border-slate-200' };
      case 'expiree':
        return { label: 'Expirée', cls: 'bg-amber-50 text-amber-800 border-amber-200' };
      default:
        return { label: 'Enregistrée · À confirmer', cls: 'bg-[#ECEFF3] text-[#16181D] border-[#D3D9E2]' };
    }
  };

  return (
    <div
      className="backdrop-enter fixed inset-0 z-50 flex justify-end bg-[#16181D]/40 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Panier Bruno's Watch"
      onClick={handleCloseDrawer}
    >
      <aside
        data-native-scroll="true"
        onClick={(e) => e.stopPropagation()}
        className="drawer-enter-right flex h-full w-full max-w-md flex-col bg-[#F7F8FA] shadow-2xl border-l border-[#DCE1E9]"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#DFE4EC] px-6 py-5">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-[#16181D]" />
            <h2 className="font-display text-2xl font-semibold tracking-tight text-[#16181D]">
              {step === 'bag' && 'Votre Panier'}
              {step === 'checkout' && 'Finaliser la commande'}
              {step === 'status' && 'Commande enregistrée'}
            </h2>
          </div>
          <button
            type="button"
            onClick={handleCloseDrawer}
            aria-label="Fermer le panier"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#16181D] hover:bg-[#ECEFF3] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5" data-native-scroll="true">
          {step === 'status' && currentOrder ? (
            <div className="flex flex-col py-4">
              <div className="flex flex-col items-center text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#181B22] text-white">
                  {currentOrder.status === 'payee' || currentOrder.status === 'livree' ? (
                    <CheckCircle2 className="h-7 w-7" />
                  ) : currentOrder.status === 'echouee' ||
                    currentOrder.status === 'annulee' ||
                    currentOrder.status === 'expiree' ? (
                    <AlertCircle className="h-7 w-7" />
                  ) : (
                    <Clock className="h-6 w-6" />
                  )}
                </div>

                <span
                  className={`mt-4 inline-flex items-center rounded-full border px-3 py-1 text-[11px] font-medium ${statusBadge(currentOrder.status).cls}`}
                >
                  {statusBadge(currentOrder.status).label}
                </span>

                <h3 className="font-display mt-3 text-3xl font-semibold text-[#16181D]">
                  Commande {currentOrder.ref}
                </h3>

                <p className="mt-2 text-xs leading-relaxed text-[#5F6572]">
                  {currentOrder.status === 'payee' || currentOrder.status === 'livree'
                    ? `Merci ${currentOrder.customer_name}. Votre commande est confirmée pour livraison vers ${currentOrder.district}.`
                    : 'Votre commande est bien enregistrée. Envoyez le récapitulatif à Bruno sur WhatsApp pour confirmer la livraison et le règlement (Mobile Money ou à la livraison).'}
                </p>
              </div>

              <div className="mt-6 w-full rounded-2xl border border-[#DCE1E9] bg-white p-4 text-left text-xs space-y-2.5">
                <div className="flex justify-between">
                  <span className="text-[#5F6572]">Référence</span>
                  <span className="font-semibold tabular-nums text-[#16181D]">{currentOrder.ref}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#5F6572]">Téléphone (Bénin)</span>
                  <span className="font-medium tabular-nums text-[#16181D]">{currentOrder.customer_phone}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#5F6572]">Livraison</span>
                  <span className="font-medium text-[#16181D] text-right">
                    {currentOrder.district} · {currentOrder.address}
                  </span>
                </div>
                <div className="border-t border-[#ECEFF4] pt-2 space-y-1.5">
                  {currentOrder.items.map((item, idx) => (
                    <div key={idx} className="flex justify-between gap-2">
                      <span className="text-[#5F6572]">
                        {item.quantity}x {item.name} ({item.color_name})
                      </span>
                      <span className="font-medium tabular-nums text-[#16181D] shrink-0">
                        {formatPriceEur(item.line_total_eur)}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="flex justify-between border-t border-[#ECEFF4] pt-2 text-sm font-bold text-[#16181D]">
                  <span>Total</span>
                  <span className="font-display text-lg tabular-nums">
                    {formatPriceEur(currentOrder.total_eur)}
                  </span>
                </div>
              </div>

              <div className="mt-6 space-y-2.5">
                <a
                  href={buildOrderWhatsAppUrl(currentOrder)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex w-full items-center justify-center gap-2 rounded-full bg-[#181B22] py-3.5 text-xs font-medium text-white hover:bg-[#2A2F3B]"
                >
                  <MessageCircle className="h-4 w-4" />
                  Envoyer ma commande sur WhatsApp
                </a>

                <button
                  type="button"
                  onClick={handleCloseDrawer}
                  className="w-full rounded-full border border-[#DCE1E9] bg-[#ECEFF3] py-3 text-xs font-medium text-[#16181D] hover:bg-[#E3E7EE] cursor-pointer"
                >
                  Continuer la visite
                </button>
              </div>
            </div>
          ) : items.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#ECEFF3] text-[#5F6572]">
                <ShoppingBag className="h-6 w-6" />
              </div>
              <p className="font-display mt-4 text-2xl font-semibold text-[#16181D]">
                Votre panier est vide
              </p>
              <p className="mt-1.5 max-w-xs text-xs leading-relaxed text-[#5F6572]">
                Parcourez notre catalogue de montres pour choisir votre prochain modèle.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-6 rounded-full bg-[#181B22] px-6 py-3 text-xs font-medium text-white hover:bg-[#2A2F3B] cursor-pointer"
              >
                Découvrir la boutique
              </button>
            </div>
          ) : step === 'bag' ? (
            <div className="space-y-4">
              {items.map((item) => (
                <div
                  key={item.key}
                  className="flex gap-4 rounded-2xl border border-[#DFE4EC] bg-white p-3.5"
                >
                  <img
                    src={item.finish.previewImage || item.watch.image}
                    alt={item.watch.name}
                    referrerPolicy="no-referrer"
                    className="h-24 w-20 shrink-0 rounded-xl bg-[#ECEFF3] object-contain p-1.5"
                    style={{ filter: item.finish.imageFilter || 'none' }}
                  />
                  <div className="flex flex-1 flex-col justify-between min-w-0">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-display text-lg font-semibold text-[#16181D] truncate">
                          {item.watch.name}
                        </h3>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(item.key)}
                          aria-label={`Retirer ${item.watch.name}`}
                          className="text-[#5F6572] hover:text-[#16181D] cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                      <p className="mt-0.5 text-xs text-[#5F6572] truncate">
                        Couleur : {item.finish.label}
                      </p>
                    </div>

                    <div className="mt-3 flex items-center justify-between">
                      <div className="inline-flex items-center rounded-full border border-[#D8DEE7] bg-[#F7F8FA] px-1 py-0.5">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.key, -1)}
                          aria-label="Diminuer la quantité"
                          className="flex h-6 w-6 items-center justify-center rounded-full text-[#16181D] hover:bg-white cursor-pointer"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="w-7 text-center text-xs font-semibold tabular-nums text-[#16181D]">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.key, 1)}
                          aria-label="Augmenter la quantité"
                          className="flex h-6 w-6 items-center justify-center rounded-full text-[#16181D] hover:bg-white cursor-pointer"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>

                      <div className="text-right">
                        <span
                          className={`font-display block text-lg font-semibold tabular-nums ${
                            item.watch.originalPriceEur ? 'text-[#B42318]' : 'text-[#16181D]'
                          }`}
                        >
                          {formatPriceEur(item.watch.priceEur * item.quantity)}
                        </span>
                        {item.watch.originalPriceEur && (
                          <span className="block text-[11px] tabular-nums text-[#8E95A2] line-through">
                            {formatPriceEur(item.watch.originalPriceEur * item.quantity)}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <form id="bruno-checkout-form" onSubmit={handleConfirmOrder} className="space-y-4">
              {errorMsg && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-[#16181D]" htmlFor="co-name">
                  Nom complet *
                </label>
                <input
                  id="co-name"
                  type="text"
                  required
                  maxLength={120}
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Votre nom et prénom"
                  className="mt-1.5 w-full rounded-xl border border-[#D8DEE7] bg-white px-3.5 py-2.5 text-sm text-[#16181D] focus:outline-none focus:ring-2 focus:ring-[#16181D]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#16181D]" htmlFor="co-phone">
                  Téléphone Bénin (10 chiffres, préfixe 01) *
                </label>
                <input
                  id="co-phone"
                  type="tel"
                  required
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="01 40 51 19 67"
                  className="mt-1.5 w-full rounded-xl border border-[#D8DEE7] bg-white px-3.5 py-2.5 text-sm tabular-nums text-[#16181D] focus:outline-none focus:ring-2 focus:ring-[#16181D]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#16181D]" htmlFor="co-district">
                    Ville / Quartier *
                  </label>
                  <input
                    id="co-district"
                    type="text"
                    required
                    maxLength={120}
                    value={district}
                    onChange={(e) => setDistrict(e.target.value)}
                    placeholder="Cotonou, Haie Vive"
                    className="mt-1.5 w-full rounded-xl border border-[#D8DEE7] bg-white px-3.5 py-2.5 text-sm text-[#16181D] focus:outline-none focus:ring-2 focus:ring-[#16181D]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#16181D]" htmlFor="co-email">
                    E-mail (optionnel)
                  </label>
                  <input
                    id="co-email"
                    type="email"
                    maxLength={160}
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    placeholder="client@exemple.bj"
                    className="mt-1.5 w-full rounded-xl border border-[#D8DEE7] bg-white px-3.5 py-2.5 text-sm text-[#16181D] focus:outline-none focus:ring-2 focus:ring-[#16181D]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#16181D]" htmlFor="co-addr">
                  Adresse ou repère de livraison *
                </label>
                <input
                  id="co-addr"
                  type="text"
                  required
                  maxLength={300}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Rue, quartier, repère proche..."
                  className="mt-1.5 w-full rounded-xl border border-[#D8DEE7] bg-white px-3.5 py-2.5 text-sm text-[#16181D] focus:outline-none focus:ring-2 focus:ring-[#16181D]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#16181D]" htmlFor="co-note">
                  Précision (optionnel)
                </label>
                <input
                  id="co-note"
                  type="text"
                  maxLength={500}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Disponibilité horaire, emballage cadeau..."
                  className="mt-1.5 w-full rounded-xl border border-[#D8DEE7] bg-white px-3.5 py-2.5 text-sm text-[#16181D] focus:outline-none focus:ring-2 focus:ring-[#16181D]"
                />
              </div>

              <div className="rounded-xl border border-[#DFE4EC] bg-white p-3.5 text-xs">
                <div className="flex items-center gap-2 font-semibold text-[#16181D]">
                  <MessageCircle className="h-4 w-4 shrink-0" />
                  Validation directe avec Bruno sur WhatsApp
                </div>
                <p className="mt-1 text-[11px] leading-relaxed text-[#5F6572]">
                  Votre commande est enregistrée avec une référence unique. Vous confirmez ensuite
                  la livraison et le règlement (Mobile Money MTN / Moov / Celtiis ou paiement à la
                  livraison) directement avec Bruno.
                </p>
              </div>
            </form>
          )}
        </div>

        {/* Footer Totals & CTA */}
        {items.length > 0 && step !== 'status' && (
          <div className="border-t border-[#DFE4EC] bg-white px-6 py-5 space-y-4">
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between text-[#5F6572]">
                <span>Sous-total</span>
                <span className="tabular-nums font-medium text-[#16181D]">
                  {formatPriceEur(subtotal)}
                </span>
              </div>
              {totalSavings > 0 && (
                <div className="flex justify-between text-emerald-700 font-medium">
                  <span>Économie promotion</span>
                  <span className="tabular-nums">-{formatPriceEur(totalSavings)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#5F6572]">
                <span>Livraison (Cotonou &amp; Bénin)</span>
                <span className="tabular-nums font-medium text-[#16181D]">
                  {shippingCost === 0 ? 'Offerte' : formatPriceEur(shippingCost)}
                </span>
              </div>
              <div className="flex justify-between border-t border-[#ECEFF4] pt-2 text-sm font-bold text-[#16181D]">
                <span>Total</span>
                <span className="font-display text-xl tabular-nums">{formatPriceEur(total)}</span>
              </div>
            </div>

            {step === 'bag' ? (
              <button
                type="button"
                onClick={() => setStep('checkout')}
                className="w-full rounded-full bg-[#181B22] py-3.5 text-xs font-medium text-white hover:bg-[#2A2F3B] cursor-pointer"
              >
                Passer à la commande · {formatPriceEur(total)}
              </button>
            ) : (
              <div className="flex gap-2.5">
                <button
                  type="button"
                  onClick={() => setStep('bag')}
                  disabled={submitting}
                  className="rounded-full border border-[#D3D9E2] bg-white px-5 py-3.5 text-xs font-medium text-[#16181D] hover:border-[#181B22] cursor-pointer"
                >
                  Retour
                </button>
                <button
                  type="submit"
                  form="bruno-checkout-form"
                  disabled={submitting}
                  className="flex-1 rounded-full bg-[#181B22] py-3.5 text-xs font-medium text-white hover:bg-[#2A2F3B] disabled:opacity-60 cursor-pointer"
                >
                  {submitting ? 'Enregistrement...' : `Confirmer la commande · ${formatPriceEur(total)}`}
                </button>
              </div>
            )}

            <p className="flex items-center justify-center gap-1.5 text-[11px] text-[#5F6572]">
              <ShieldCheck className="h-3.5 w-3.5 text-[#16181D]" />
              Livraison offerte dès {formatPriceEur(freeShippingThreshold)} · Cotonou 24h
            </p>
          </div>
        )}
      </aside>
    </div>
  );
};
