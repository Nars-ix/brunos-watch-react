import React, { useMemo } from 'react';
import { ArrowRight, Clock, Tag } from 'lucide-react';
import { formatPriceEur, WatchProduct } from '../data/watches';
import { useDbCatalog } from '../services/catalog';
import { useRevealOnScroll } from '../utils/reveal';

interface PromoSectionProps {
  onSelectWatch: (watch: WatchProduct) => void;
  onOpenPromoBoutique: () => void;
}

export const PromoSection: React.FC<PromoSectionProps> = ({
  onSelectWatch,
  onOpenPromoBoutique,
}) => {
  const { watches, globalPromo } = useDbCatalog();
  const { ref, visible } = useRevealOnScroll<HTMLElement>(0.08);

  const featuredPromos = useMemo(() => {
    const distinct = watches.filter(
      (w) => w.isAvailable !== false && w.originalPriceEur && w.promoScope === 'distinct'
    );
    if (distinct.length > 0) return distinct.slice(0, 4);
    const anyPromo = watches.filter(
      (w) => w.isAvailable !== false && w.originalPriceEur && w.promoPercent
    );
    return anyPromo.slice(0, 4);
  }, [watches]);

  const totalPromos = useMemo(
    () => watches.filter((w) => w.isAvailable !== false && Boolean(w.originalPriceEur)).length,
    [watches]
  );

  // Par défaut : aucune promotion active => bloc totalement inexistant
  if (!globalPromo && totalPromos === 0) {
    return null;
  }

  return (
    <section
      id="section-promotions"
      ref={ref}
      aria-label="Promotions Bruno's Watch"
      className={`reveal-up w-full py-10 sm:py-14 ${visible ? 'is-visible' : ''}`}
    >
      <div className="mx-auto max-w-[1320px] px-4 sm:px-8 lg:px-12 space-y-6">
        {/* Bandeau Promotion Générale (affiché uniquement si la promo globale est active) */}
        {globalPromo && (
          <div className="relative overflow-hidden rounded-[28px] bg-[#17191F] px-6 py-7 text-white sm:px-10 sm:py-9">
            <div
              className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full opacity-25 blur-3xl"
              style={{ background: 'radial-gradient(circle, #D4A024 0%, transparent 70%)' }}
              aria-hidden="true"
            />
            <div className="relative z-10 flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
              <div className="max-w-2xl">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#B42318] px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-white">
                    <Tag className="h-3 w-3" />
                    -{globalPromo.percent}% sur toute la boutique
                  </span>
                  {globalPromo.endsAt && (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[11px] text-[#C9D2DF]">
                      <Clock className="h-3 w-3" />
                      Jusqu’au{' '}
                      {new Date(globalPromo.endsAt).toLocaleDateString('fr-FR', {
                        day: 'numeric',
                        month: 'long',
                      })}
                    </span>
                  )}
                </div>

                <h2 className="font-display mt-3 text-3xl sm:text-4xl font-medium tracking-tight leading-[1.06]">
                  {globalPromo.label ||
                    `Offre spéciale : -${globalPromo.percent}% appliqués automatiquement`}
                </h2>
                <p className="mt-2 text-xs sm:text-sm text-[#9AA1AE]">
                  Remise calculée directement sur les prix affichés, avec livraison rapide à Cotonou
                  et partout au Bénin.
                </p>
              </div>

              <button
                type="button"
                onClick={onOpenPromoBoutique}
                className="inline-flex self-start md:self-auto shrink-0 items-center gap-2 rounded-full bg-white px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.06em] text-[#16181D] transition hover:opacity-90 cursor-pointer"
              >
                <span>Profiter de l’offre</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {/* Sélection de montres en promotion (distinctes en priorité) */}
        {featuredPromos.length > 0 && (
          <div className="rounded-[28px] border border-[#DFE4EC] bg-white p-5 sm:p-8">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#B42318]">
                  Offres du moment
                </p>
                <h2 className="font-display mt-1.5 text-3xl sm:text-4xl font-semibold tracking-tight text-[#16181D]">
                  Sélection en <span className="italic font-normal">promotion</span>
                </h2>
              </div>

              <button
                type="button"
                onClick={onOpenPromoBoutique}
                className="inline-flex self-start sm:self-auto items-center gap-1.5 text-xs font-medium text-[#16181D] underline underline-offset-4 hover:opacity-75 cursor-pointer"
              >
                Voir toutes les promotions ({totalPromos})
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-x-3.5 gap-y-6 sm:gap-x-5 lg:grid-cols-4 lg:gap-x-6">
              {featuredPromos.map((watch) => (
                <article key={watch.id} className="group flex flex-col">
                  <button
                    type="button"
                    onClick={() => onSelectWatch(watch)}
                    aria-label={`Voir ${watch.name} en promotion`}
                    className="relative aspect-[4/5] w-full overflow-hidden rounded-xl bg-[#ECEFF3] cursor-pointer"
                  >
                    {watch.promoPercent && (
                      <span className="pointer-events-none absolute left-2.5 top-2.5 z-10 rounded-full bg-[#B42318] px-2.5 py-1 text-[10.5px] font-semibold text-white">
                        -{watch.promoPercent}%
                      </span>
                    )}
                    <img
                      src={watch.image}
                      alt={watch.name}
                      loading="lazy"
                      className="h-full w-full object-contain p-3 sm:p-5 transition-transform duration-300 group-hover:scale-[1.04]"
                    />
                  </button>

                  <div className="mt-2.5 flex flex-col sm:flex-row sm:items-start sm:justify-between gap-0.5 sm:gap-2">
                    <button
                      type="button"
                      onClick={() => onSelectWatch(watch)}
                      className="font-display text-left text-base sm:text-[17px] leading-snug font-medium text-[#16181D] hover:underline cursor-pointer line-clamp-2"
                    >
                      {watch.name}
                    </button>
                    <div className="shrink-0 sm:text-right">
                      <span className="font-display block text-sm sm:text-[16px] font-semibold tabular-nums text-[#B42318]">
                        {formatPriceEur(watch.priceEur)}
                      </span>
                      {watch.originalPriceEur && (
                        <span className="block text-[11px] tabular-nums text-[#8E95A2] line-through">
                          {formatPriceEur(watch.originalPriceEur)}
                        </span>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
