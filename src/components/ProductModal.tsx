import React, { useEffect, useState } from 'react';
import { Check, CreditCard, MessageCircle, ShieldCheck, ShoppingBag, X } from 'lucide-react';
import { formatPriceEur, WatchFinish, WatchProduct } from '../data/watches';
import { buildProductWhatsAppUrl } from '../services/orders';

interface ProductModalProps {
  watch: WatchProduct | null;
  onClose: () => void;
  onAddToCart: (watch: WatchProduct, finish: WatchFinish) => void;
  onBuyNow: (watch: WatchProduct, finish: WatchFinish) => void;
}

export const ProductModal: React.FC<ProductModalProps> = ({
  watch,
  onClose,
  onAddToCart,
  onBuyNow,
}) => {
  const [selectedFinish, setSelectedFinish] = useState<WatchFinish | null>(null);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    if (watch) {
      setSelectedFinish(watch.finishes[0]);
      setAdded(false);
    }
  }, [watch]);

  useEffect(() => {
    if (!watch) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [watch, onClose]);

  if (!watch) return null;

  const isAvailable = watch.isAvailable !== false;
  const activeFinish = selectedFinish || watch.finishes[0];
  const displayImage = activeFinish.previewImage || watch.image;

  const handleAdd = () => {
    if (!isAvailable) return;
    onAddToCart(watch, activeFinish);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1400);
  };

  const handleBuyNow = () => {
    if (!isAvailable) return;
    onBuyNow(watch, activeFinish);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#16181D]/45 p-3 sm:p-5 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdp-title"
      onClick={onClose}
    >
      <div
        data-native-scroll="true"
        onClick={(e) => e.stopPropagation()}
        className="relative max-h-[94vh] md:max-h-none w-full max-w-4xl overflow-y-auto md:overflow-visible rounded-[28px] bg-[#F7F8FA] shadow-2xl border border-[#DCE1E9]"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Fermer la fiche produit"
          className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#16181D] shadow-sm transition-transform hover:scale-105 cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2">
          {/* Left: Studio Product Image & Single-Row Photo Color Thumbnails */}
          <div className="bg-[#ECEFF3] p-5 sm:p-6 flex flex-col justify-center rounded-t-[28px] md:rounded-l-[28px] md:rounded-tr-none">
            <div className="relative aspect-square w-full max-w-[310px] mx-auto overflow-hidden rounded-2xl bg-[#ECEFF3]">
              {!isAvailable && (
                <span className="absolute left-3 top-3 z-10 rounded-full bg-white px-3 py-1 text-xs font-medium text-[#16181D] shadow-sm">
                  Indisponible
                </span>
              )}
              <img
                src={displayImage}
                alt={`${watch.name} — ${activeFinish.label}`}
                referrerPolicy="no-referrer"
                className={`h-full w-full object-contain p-4 transition-all duration-300 ${
                  !isAvailable ? 'opacity-50 grayscale' : ''
                }`}
                style={{
                  objectPosition: watch.focalPosition || '50% 50%',
                  filter: activeFinish.imageFilter || 'none',
                }}
              />
            </div>

            {/* Sélecteur de couleurs sur une seule ligne (.thumb) */}
            <div className="mt-4 max-w-[340px] mx-auto w-full">
              <p className="text-xs text-[#5F6572]">
                Couleur : <strong className="font-semibold text-[#16181D]">{activeFinish.label}</strong>
              </p>
              <div className="mt-2.5 flex flex-nowrap items-center gap-2.5 overflow-x-auto py-1">
                {watch.finishes.map((fin) => {
                  const active = activeFinish.id === fin.id;
                  const thumbSrc = fin.previewImage || watch.image;
                  return (
                    <button
                      key={fin.id}
                      type="button"
                      onClick={() => setSelectedFinish(fin)}
                      aria-pressed={active}
                      aria-label={`Couleur ${fin.label}`}
                      title={fin.label}
                      className="thumb"
                    >
                      <img
                        src={thumbSrc}
                        alt={`${watch.name} ${fin.label}`}
                        loading="lazy"
                        style={{
                          objectPosition: watch.focalPosition || '50% 50%',
                          filter: fin.imageFilter || 'none',
                        }}
                      />
                      <i className="thumb-dot" style={{ backgroundColor: fin.swatchHex }} />
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right: Compact Purchase Module (fits without scrolling) */}
          <div className="flex flex-col justify-between p-5 sm:p-7">
            <div>
              <h2
                id="pdp-title"
                className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#16181D] pr-8"
              >
                {watch.name}
              </h2>
              <p className="mt-1 text-sm font-medium text-[#5F6572]">{watch.subtitle}</p>

              <p className="font-display mt-3 text-3xl font-semibold tabular-nums text-[#16181D]">
                {formatPriceEur(watch.priceEur)}
              </p>

              <p className="mt-3 text-sm leading-relaxed text-[#5F6572]">{watch.description}</p>
            </div>

            <div className="mt-6 flex flex-col gap-2.5">
              {/* Action principale : Payer maintenant */}
              <button
                type="button"
                disabled={!isAvailable}
                onClick={handleBuyNow}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-[#181B22] py-3.5 px-6 text-sm font-medium text-white transition-all hover:bg-[#2A2F3B] active:scale-[0.99] disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
              >
                <CreditCard className="h-4 w-4" />
                Payer maintenant · {formatPriceEur(watch.priceEur)}
              </button>

              {/* Ajouter au panier */}
              <button
                type="button"
                disabled={!isAvailable}
                onClick={handleAdd}
                className="flex w-full items-center justify-center gap-2 rounded-full border border-[#D3D9E2] bg-white py-3 px-6 text-sm font-medium text-[#16181D] transition-all hover:border-[#181B22] disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
              >
                {added ? (
                  <>
                    <Check className="h-4 w-4" />
                    Ajoutée au panier ({activeFinish.label})
                  </>
                ) : (
                  <>
                    <ShoppingBag className="h-4 w-4" />
                    Ajouter au panier
                  </>
                )}
              </button>

              {/* Option secondaire : Commander sur WhatsApp */}
              <a
                href={buildProductWhatsAppUrl(watch.name, activeFinish.label, watch.priceEur)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex w-full items-center justify-center gap-2 rounded-full border border-[#DCE1E9] bg-[#ECEFF3]/70 py-2.5 px-6 text-xs font-medium text-[#16181D] transition-colors hover:bg-[#ECEFF3]"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                Commander sur WhatsApp ({activeFinish.label})
              </a>

              <p className="mt-1 flex items-center justify-center gap-2 text-xs text-[#5F6572]">
                <ShieldCheck className="h-3.5 w-3.5 text-[#16181D]" />
                Livraison rapide à Cotonou et partout au Bénin
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
