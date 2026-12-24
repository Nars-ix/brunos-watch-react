import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  ChevronRight,
  Clock,
  MessageCircle,
  ShieldCheck,
  ShoppingBag,
  Truck,
} from 'lucide-react';
import { formatPriceEur, WatchFinish, WatchProduct } from '../data/watches';
import { useDbCatalog } from '../services/catalog';
import { buildProductWhatsAppUrl } from '../services/orders';
import { buildProductJsonLd, getWatchSlug, usePageSeo } from '../utils/seo';
import { TopNavbar } from './TopNavbar';

interface ProductPageProps {
  slug: string;
  cartCount: number;
  isMobile: boolean;
  onGoHome: () => void;
  onOpenBoutique: (searchQuery?: string) => void;
  onOpenAtouts: () => void;
  onOpenContact: () => void;
  onOpenCart: () => void;
  onOpenMobileMenu: () => void;
  onSelectWatch: (watch: WatchProduct) => void;
  onAddToCart: (watch: WatchProduct, finish: WatchFinish) => void;
  onBuyNow: (watch: WatchProduct, finish: WatchFinish) => void;
}

export const ProductPage: React.FC<ProductPageProps> = ({
  slug,
  cartCount,
  isMobile,
  onGoHome,
  onOpenBoutique,
  onOpenAtouts,
  onOpenContact,
  onOpenCart,
  onOpenMobileMenu,
  onSelectWatch,
  onAddToCart,
  onBuyNow,
}) => {
  const { watches, loading } = useDbCatalog();

  const normalizedSlug = slug.trim().toLowerCase();

  const watch = useMemo(() => {
    return (
      watches.find((w) => getWatchSlug(w) === normalizedSlug) ||
      watches.find((w) => w.id.toLowerCase() === normalizedSlug) ||
      null
    );
  }, [watches, normalizedSlug]);

  const [selectedFinish, setSelectedFinish] = useState<WatchFinish | null>(null);
  const [added, setAdded] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  useEffect(() => {
    if (watch) {
      setSelectedFinish(watch.finishes[0]);
      setAdded(false);
      setCopiedLink(false);
    }
  }, [watch]);

  const activeFinish = selectedFinish || watch?.finishes[0] || null;
  const displayImage = activeFinish?.previewImage || watch?.image || '';
  const watchSlug = watch ? getWatchSlug(watch) : normalizedSlug;

  const similarWatches = useMemo(() => {
    if (!watch) return [];
    const sameCategory = watches.filter(
      (w) => w.id !== watch.id && w.isAvailable !== false && w.category === watch.category
    );
    const others = watches.filter(
      (w) => w.id !== watch.id && w.isAvailable !== false && w.category !== watch.category
    );
    return [...sameCategory, ...others].slice(0, 4);
  }, [watches, watch]);

  usePageSeo(
    watch
      ? {
          title: `${watch.name} — ${formatPriceEur(watch.priceEur)} | Bruno's Watch Bénin`,
          description: `${watch.name} disponible chez Bruno's Watch à Cotonou (${formatPriceEur(watch.priceEur)}). ${watch.description || 'Livraison rapide partout au Bénin.'}`.slice(
            0,
            160
          ),
          path: `/montre/${watchSlug}`,
          ogImage: displayImage || undefined,
          ogType: 'product',
          jsonLd: buildProductJsonLd(watch, watchSlug),
        }
      : {
          title: loading ? "Chargement — Bruno's Watch" : "Montre introuvable — Bruno's Watch",
          description: "Découvrez le catalogue de montres Bruno's Watch à Cotonou et partout au Bénin.",
          path: `/montre/${normalizedSlug}`,
          noindex: !loading,
        }
  );

  const handleAdd = () => {
    if (!watch || !activeFinish || watch.isAvailable === false) return;
    onAddToCart(watch, activeFinish);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1500);
  };

  const handleBuy = () => {
    if (!watch || !activeFinish || watch.isAvailable === false) return;
    onBuyNow(watch, activeFinish);
  };

  const handleShare = async () => {
    if (!watch) return;
    const shareUrl = window.location.href;
    const shareTitle = `${watch.name} — Bruno's Watch`;
    try {
      if (navigator.share) {
        await navigator.share({
          title: shareTitle,
          text: `${watch.name} (${formatPriceEur(watch.priceEur)}) chez Bruno's Watch`,
          url: shareUrl,
        });
        return;
      }
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareUrl);
        setCopiedLink(true);
        window.setTimeout(() => setCopiedLink(false), 2000);
      }
    } catch {
      // User cancelled share sheet
    }
  };

  const isAvailable = watch ? watch.isAvailable !== false : false;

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
            'linear-gradient(180deg, var(--sky-top) 0%, var(--panel) 20%, var(--panel) 100%)',
        }}
      >
        <TopNavbar
          activeNav="boutique"
          cartCount={cartCount}
          isMobile={isMobile}
          onGoHome={onGoHome}
          onOpenBoutique={onOpenBoutique}
          onOpenAtouts={onOpenAtouts}
          onOpenContact={onOpenContact}
          onOpenCart={onOpenCart}
          onOpenMobileMenu={onOpenMobileMenu}
        />

        <div className="mx-auto max-w-[1240px] px-4 pt-3 pb-16 sm:px-8 sm:pt-5 lg:px-12">
          {loading && !watch ? (
            <div className="py-24 text-center text-sm text-[#5F6572]">
              Chargement de la montre...
            </div>
          ) : !watch || !activeFinish ? (
            <div className="mx-auto max-w-lg rounded-3xl border border-[#DCE1E9] bg-white p-10 text-center my-10">
              <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#16181D]">
                Montre introuvable
              </h1>
              <p className="mt-3 text-sm text-[#5F6572]">
                Ce modèle n’est plus disponible ou son adresse a changé. Parcourez nos modèles en
                stock à Cotonou.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={() => onOpenBoutique()}
                  className="rounded-full bg-[#181B22] px-6 py-3 text-xs font-medium text-white hover:bg-[#2A2F3B] cursor-pointer"
                >
                  Voir toute la boutique
                </button>
                <button
                  type="button"
                  onClick={onGoHome}
                  className="rounded-full border border-[#D3D9E2] bg-white px-6 py-3 text-xs font-medium text-[#16181D] hover:border-[#181B22] cursor-pointer"
                >
                  Retour à l’accueil
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* Fil d'Ariane compact en haut + bouton Retour bien visible et espacé */}
              <nav
                aria-label="Fil d'Ariane"
                className="flex flex-col gap-3.5 sm:flex-row sm:items-center sm:justify-between text-xs text-[#5F6572]"
              >
                <ol className="flex flex-wrap items-center gap-1.5 leading-relaxed">
                  <li>
                    <button
                      type="button"
                      onClick={onGoHome}
                      className="hover:text-[#16181D] cursor-pointer"
                    >
                      Accueil
                    </button>
                  </li>
                  <li aria-hidden="true">
                    <ChevronRight className="h-3.5 w-3.5" />
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => onOpenBoutique()}
                      className="hover:text-[#16181D] cursor-pointer"
                    >
                      Boutique
                    </button>
                  </li>
                  <li aria-hidden="true">
                    <ChevronRight className="h-3.5 w-3.5" />
                  </li>
                  <li className="font-medium text-[#16181D] truncate max-w-[230px] sm:max-w-none">
                    {watch.name}
                  </li>
                </ol>

                <button
                  type="button"
                  onClick={() => onOpenBoutique()}
                  className="inline-flex self-start sm:self-auto items-center gap-2 rounded-full border border-[#181B22]/20 bg-white px-4 py-2 text-xs font-semibold text-[#16181D] shadow-xs transition hover:border-[#181B22] hover:bg-[#181B22] hover:text-white cursor-pointer"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Retour à la boutique
                </button>
              </nav>

              {/* Fiche produit compacte (tout visible sans scroller sur desktop) */}
              <div className="mt-5 sm:mt-6 grid grid-cols-1 gap-7 lg:grid-cols-12 lg:items-center">
                {/* Colonne gauche : photo + vignettes couleurs sur une seule ligne */}
                <div className="lg:col-span-6">
                  <div className="relative flex aspect-[4/4] sm:aspect-[5/4] lg:aspect-[4/4] max-h-[440px] w-full items-center justify-center overflow-hidden rounded-3xl bg-[#ECEFF3]">
                    {!isAvailable && (
                      <span className="absolute left-4 top-4 z-10 rounded-full bg-white px-3.5 py-1 text-xs font-medium text-[#16181D] shadow-sm">
                        Indisponible
                      </span>
                    )}
                    {displayImage ? (
                      <img
                        key={displayImage}
                        src={displayImage}
                        alt={`${watch.name} — ${activeFinish.label}`}
                        referrerPolicy="no-referrer"
                        className={`img-fade-in h-full w-full object-contain p-5 sm:p-7 ${
                          !isAvailable ? 'opacity-45 grayscale' : ''
                        }`}
                        style={{
                          objectPosition: watch.focalPosition || '50% 50%',
                          filter: activeFinish.imageFilter || 'none',
                        }}
                      />
                    ) : (
                      <Clock className="h-12 w-12 text-[#9AA1AE]" aria-hidden="true" />
                    )}
                  </div>

                  {/* Vignettes couleurs sur une seule ligne */}
                  {watch.finishes.length > 0 && (
                    <div className="mt-3.5">
                      <p className="text-xs text-[#5F6572]">
                        Couleur :{' '}
                        <strong className="font-semibold text-[#16181D]">
                          {activeFinish.label}
                        </strong>
                      </p>
                      <div className="mt-2 flex flex-nowrap items-center gap-3 overflow-x-auto px-2 py-2 -mx-2">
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
                  )}
                </div>

                {/* Colonne droite : nom, prix, description, actions */}
                <div className="lg:col-span-6 flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <h1 className="font-display text-3xl sm:text-5xl font-semibold tracking-tight text-[#16181D] leading-[1.02]">
                        {watch.name}
                      </h1>
                      <button
                        type="button"
                        onClick={handleShare}
                        aria-label="Partager cette montre"
                        title="Partager le lien"
                        className="shrink-0 inline-flex h-10 w-10 sm:w-auto items-center justify-center sm:gap-2 rounded-full border border-[#D3D9E2] bg-white sm:px-4 text-xs font-medium text-[#16181D] shadow-xs transition hover:border-[#181B22] hover:bg-[#F7F8FA] cursor-pointer"
                      >
                        {copiedLink ? (
                          <>
                            <Check className="h-4 w-4 text-emerald-700" />
                            <span className="hidden sm:inline">Lien copié</span>
                          </>
                        ) : (
                          <>
                            <svg
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="1.75"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              className="h-[17px] w-[17px]"
                              aria-hidden="true"
                            >
                              <path d="M12 3v12" />
                              <path d="m7.5 7.5 4.5-4.5 4.5 4.5" />
                              <path d="M5 13v5a3 3 0 0 0 3 3h8a3 3 0 0 0 3-3v-5" />
                            </svg>
                            <span className="hidden sm:inline">Partager</span>
                          </>
                        )}
                      </button>
                    </div>

                    {watch.originalPriceEur && watch.promoPercent && (
                      <div className="mt-3 flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center rounded-full bg-[#B42318] px-3 py-1 text-[11px] font-semibold tracking-wide text-white">
                          -{watch.promoPercent}% · Économisez{' '}
                          {formatPriceEur(watch.originalPriceEur - watch.priceEur)}
                        </span>
                        {watch.promoEndsAt && (
                          <span className="text-xs text-[#5F6572]">
                            Valable jusqu’au{' '}
                            {new Date(watch.promoEndsAt).toLocaleDateString('fr-FR', {
                              day: 'numeric',
                              month: 'long',
                            })}
                          </span>
                        )}
                      </div>
                    )}

                    <div className="mt-3 flex flex-wrap items-baseline gap-3">
                      <p
                        className={`font-display text-3xl sm:text-4xl font-semibold tabular-nums ${
                          watch.originalPriceEur ? 'text-[#B42318]' : 'text-[#16181D]'
                        }`}
                      >
                        {formatPriceEur(watch.priceEur)}
                      </p>
                      {watch.originalPriceEur && (
                        <span className="font-display text-xl sm:text-2xl tabular-nums text-[#8E95A2] line-through">
                          {formatPriceEur(watch.originalPriceEur)}
                        </span>
                      )}
                    </div>

                    {watch.description && (
                      <p className="mt-4 text-sm sm:text-[15px] leading-relaxed text-[#5F6572]">
                        {watch.description}
                      </p>
                    )}

                    {/* Boutons d'action */}
                    <div className="mt-6 space-y-2.5">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <button
                          type="button"
                          disabled={!isAvailable}
                          onClick={handleAdd}
                          className={`inline-flex items-center justify-center gap-2 rounded-full px-5 py-3.5 text-xs font-medium transition-all disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer ${
                            added
                              ? 'bg-[#1F6E4A] text-white'
                              : 'bg-[#181B22] text-white hover:bg-[#2A2F3B]'
                          }`}
                        >
                          {added ? (
                            <>
                              <Check className="h-4 w-4" />
                              Ajoutée au panier
                            </>
                          ) : (
                            <>
                              <ShoppingBag className="h-4 w-4" />
                              {isAvailable ? 'Ajouter au panier' : 'Indisponible'}
                            </>
                          )}
                        </button>

                        <button
                          type="button"
                          disabled={!isAvailable}
                          onClick={handleBuy}
                          className="inline-flex items-center justify-center gap-2 rounded-full border border-[#181B22] bg-white px-5 py-3.5 text-xs font-medium text-[#16181D] transition hover:bg-[#ECEFF3] disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
                        >
                          Commander maintenant
                        </button>
                      </div>

                      <a
                        href={buildProductWhatsAppUrl(
                          watch.name,
                          activeFinish.label,
                          watch.priceEur
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex w-full items-center justify-center gap-2 rounded-full border border-[#D3D9E2] bg-white px-5 py-3.5 text-xs font-medium text-[#16181D] transition hover:border-[#181B22]"
                      >
                        <MessageCircle className="h-4 w-4" />
                        Commander directement sur WhatsApp
                      </a>
                    </div>

                    {/* Réassurance Bénin */}
                    <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3 border-t border-[#DFE4EC] pt-5 text-xs text-[#5F6572]">
                      <div className="flex items-center gap-2.5">
                        <Truck className="h-4 w-4 shrink-0 text-[#16181D]" />
                        <span>Livraison sous 24h à Cotonou et partout au Bénin</span>
                      </div>
                      <div className="flex items-center gap-2.5">
                        <ShieldCheck className="h-4 w-4 shrink-0 text-[#16181D]" />
                        <span>Montre vérifiée par Bruno avant la remise</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Montres similaires */}
              {similarWatches.length > 0 && (
                <section aria-label="Autres montres susceptibles de vous plaire" className="mt-14 border-t border-[#DFE4EC] pt-10">
                  <div className="flex items-baseline justify-between gap-4">
                    <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#16181D]">
                      Vous aimerez aussi
                    </h2>
                    <button
                      type="button"
                      onClick={() => onOpenBoutique()}
                      className="text-xs font-medium text-[#5F6572] hover:text-[#16181D] underline underline-offset-4 cursor-pointer"
                    >
                      Voir toute la boutique
                    </button>
                  </div>

                  <div className="mt-6 grid grid-cols-2 gap-x-3.5 gap-y-6 sm:gap-x-5 lg:grid-cols-4 lg:gap-x-6">
                    {similarWatches.map((item) => (
                      <article key={item.id} className="group flex flex-col">
                        <button
                          type="button"
                          onClick={() => onSelectWatch(item)}
                          className="relative aspect-[4/5] w-full overflow-hidden rounded-lg bg-[#ECEFF3] cursor-pointer"
                        >
                          <img
                            src={item.image}
                            alt={item.name}
                            loading="lazy"
                            className="h-full w-full object-contain p-3 sm:p-5 transition-transform duration-300 group-hover:scale-[1.04]"
                          />
                        </button>
                        <div className="mt-2.5 flex flex-col sm:flex-row sm:items-start sm:justify-between gap-0.5 sm:gap-2">
                          <button
                            type="button"
                            onClick={() => onSelectWatch(item)}
                            className="font-display text-left text-base sm:text-[17px] leading-snug font-medium text-[#16181D] hover:underline cursor-pointer line-clamp-2"
                          >
                            {item.name}
                          </button>
                          <span className="font-display shrink-0 text-sm sm:text-[16px] font-semibold tabular-nums text-[#16181D]">
                            {formatPriceEur(item.priceEur)}
                          </span>
                        </div>
                      </article>
                    ))}
                  </div>
                </section>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
