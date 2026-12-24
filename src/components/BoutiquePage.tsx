import React, { useMemo, useState } from 'react';
import { Check, Clock, Plus, Search, SlidersHorizontal, Tag, Wallet } from 'lucide-react';
import { BRAND_ROWS } from '../data/brands';
import { formatPriceEur, WatchCategory, WatchFinish, WatchProduct } from '../data/watches';
import { useDbCatalog } from '../services/catalog';
import { buildBreadcrumbJsonLd, usePageSeo } from '../utils/seo';
import { TopNavbar } from './TopNavbar';

interface BoutiquePageProps {
  cartCount: number;
  initialCategory?: WatchCategory | string;
  initialSearchQuery?: string;
  initialOnlyPromo?: boolean;
  onBackHome: () => void;
  onOpenBoutique: (searchQuery?: string) => void;
  onOpenAtouts: () => void;
  onOpenContact: () => void;
  onOpenCart: () => void;
  onOpenMobileMenu: () => void;
  onSelectWatch: (watch: WatchProduct) => void;
  onAddToCart: (watch: WatchProduct, finish: WatchFinish) => void;
  isMobile: boolean;
}

const COLOR_FILTERS = [
  { id: 'Tous', label: 'Toutes couleurs', hex: '' },
  { id: 'Bleu', label: 'Bleu', hex: '#254C82' },
  { id: 'Vert', label: 'Vert', hex: '#1E5B45' },
  { id: 'Rouge', label: 'Bordeaux', hex: '#7A2332' },
  { id: 'Terre', label: 'Terre', hex: '#9C482E' },
  { id: 'Ardoise', label: 'Ardoise', hex: '#4E5562' },
];

type SortMode = 'featured' | 'price-asc' | 'price-desc';
type PriceRangeId = 'all' | 'under-50k' | '50k-250k' | '250k-1m' | 'over-1m';

const PRICE_RANGES: Array<{ id: PriceRangeId; label: string }> = [
  { id: 'all', label: 'Tous les prix' },
  { id: 'under-50k', label: 'Moins de 50 000 FCFA' },
  { id: '50k-250k', label: '50 000 – 250 000 FCFA' },
  { id: '250k-1m', label: '250 000 – 1 000 000 FCFA' },
  { id: 'over-1m', label: 'Plus de 1 000 000 FCFA' },
];

const KNOWN_BRANDS = BRAND_ROWS.flatMap((r) => r.brands).sort((a, b) => b.length - a.length);

function detectWatchBrand(name: string): string {
  const lower = name.toLowerCase();
  for (const b of KNOWN_BRANDS) {
    const key = b === 'IWC Schaffhausen' ? 'iwc' : b.toLowerCase();
    if (lower.includes(key)) {
      return b === 'IWC Schaffhausen' ? 'IWC' : b;
    }
  }
  return name.split(/\s+/)[0] || 'Autre';
}

export const BoutiquePage: React.FC<BoutiquePageProps> = ({
  cartCount,
  initialCategory = 'Tous',
  initialSearchQuery = '',
  initialOnlyPromo = false,
  onBackHome,
  onOpenBoutique,
  onOpenAtouts,
  onOpenContact,
  onOpenCart,
  onOpenMobileMenu,
  onSelectWatch,
  onAddToCart,
  isMobile,
}) => {
  const { watches: catalogWatches, globalPromo } = useDbCatalog();
  const [category, setCategory] = useState<string>(initialCategory);
  const [brandFilter, setBrandFilter] = useState<string>('Toutes');
  const [priceRange, setPriceRange] = useState<PriceRangeId>('all');
  const [onlyPromo, setOnlyPromo] = useState<boolean>(initialOnlyPromo);
  const [colorFilter, setColorFilter] = useState<string>('Tous');
  const [searchQuery, setSearchQuery] = useState(initialSearchQuery);
  const [sortBy, setSortBy] = useState<SortMode>('featured');
  const [selectedFinishes, setSelectedFinishes] = useState<Record<string, WatchFinish>>({});
  const [justAddedId, setJustAddedId] = useState<string | null>(null);

  usePageSeo({
    title:
      category && category !== 'Tous'
        ? `Montres ${category} — Boutique Bruno's Watch Bénin`
        : "Boutique de montres homme & femme à Cotonou — Bruno's Watch",
    description:
      "Parcourez toutes nos montres homme, femme et mixtes disponibles à Cotonou avec prix en FCFA et livraison rapide dans tout le Bénin.",
    path: '/boutique',
    jsonLd: buildBreadcrumbJsonLd([
      { name: 'Accueil', path: '/' },
      { name: 'Boutique', path: '/boutique' },
    ]),
  });

  const categories = useMemo(() => {
    const unique = Array.from(new Set(catalogWatches.map((w) => w.category)));
    return ['Tous', ...unique];
  }, [catalogWatches]);

  const brands = useMemo(() => {
    const unique = Array.from(new Set(catalogWatches.map((w) => detectWatchBrand(w.name)))).sort(
      (a, b) => a.localeCompare(b, 'fr')
    );
    return ['Toutes', ...unique];
  }, [catalogWatches]);

  const promoCount = useMemo(
    () => catalogWatches.filter((w) => Boolean(w.originalPriceEur && w.promoPercent)).length,
    [catalogWatches]
  );

  const filteredWatches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = catalogWatches.filter((w) => {
      if (onlyPromo && !(w.originalPriceEur && w.promoPercent)) return false;
      if (category !== 'Tous' && w.category !== category) return false;
      if (brandFilter !== 'Toutes' && detectWatchBrand(w.name) !== brandFilter) return false;
      if (priceRange === 'under-50k' && w.priceEur >= 50000) return false;
      if (priceRange === '50k-250k' && (w.priceEur < 50000 || w.priceEur > 250000)) return false;
      if (priceRange === '250k-1m' && (w.priceEur <= 250000 || w.priceEur > 1000000)) return false;
      if (priceRange === 'over-1m' && w.priceEur <= 1000000) return false;
      if (colorFilter !== 'Tous' && !w.finishes.some((f) => f.colorFamily === colorFilter)) {
        return false;
      }
      if (
        q &&
        !w.name.toLowerCase().includes(q) &&
        !w.subtitle.toLowerCase().includes(q) &&
        !w.material.toLowerCase().includes(q) &&
        !w.reference.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });

    if (sortBy === 'price-asc') list.sort((a, b) => a.priceEur - b.priceEur);
    else if (sortBy === 'price-desc') list.sort((a, b) => b.priceEur - a.priceEur);

    return list;
  }, [catalogWatches, category, brandFilter, priceRange, onlyPromo, colorFilter, searchQuery, sortBy]);

  const handleQuickAdd = (watch: WatchProduct) => {
    const finish = selectedFinishes[watch.id] || watch.finishes[0];
    onAddToCart(watch, finish);
    setJustAddedId(watch.id);
    window.setTimeout(() => {
      setJustAddedId((curr) => (curr === watch.id ? null : curr));
    }, 1200);
  };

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
          background: 'linear-gradient(180deg, var(--sky-top) 0%, var(--panel) 24%, var(--panel) 100%)',
        }}
      >
        {/* Top Notch Header Bar */}
        <TopNavbar
          activeNav="boutique"
          cartCount={cartCount}
          isMobile={isMobile}
          onGoHome={onBackHome}
          onOpenBoutique={(q) => {
            if (typeof q === 'string') setSearchQuery(q);
            onOpenBoutique(q);
          }}
          onOpenAtouts={onOpenAtouts}
          onOpenContact={onOpenContact}
          onOpenCart={onOpenCart}
          onOpenMobileMenu={onOpenMobileMenu}
        />

        {/* Boutique Content */}
        <div className="mx-auto max-w-[1320px] px-5 pt-6 pb-16 sm:px-10 sm:pt-10 lg:px-14">
          {globalPromo && (
            <div className="mb-6 flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-[#17191F] px-5 py-3 text-xs text-white">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="rounded-full bg-[#B42318] px-2.5 py-0.5 text-[10.5px] font-semibold uppercase tracking-wider">
                  -{globalPromo.percent}%
                </span>
                <span className="font-medium">
                  {globalPromo.label || `Promotion générale de -${globalPromo.percent}% sur toute la boutique`}
                </span>
              </div>
              {globalPromo.endsAt && (
                <span className="text-[11px] text-[#C9D2DF]">
                  Valable jusqu’au{' '}
                  {new Date(globalPromo.endsAt).toLocaleDateString('fr-FR', {
                    day: 'numeric',
                    month: 'long',
                  })}
                </span>
              )}
            </div>
          )}

          {/* Editorial Title Banner */}
          <div className="flex flex-col gap-6 border-b border-[#DCE1E9] pb-8 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-xs font-medium tracking-[0.22em] uppercase text-[#5F6572]">
                Catalogue · Bruno's Watch Cotonou
              </p>
              <h1 className="font-display mt-2 text-4xl sm:text-6xl font-semibold tracking-tight text-[#16181D]">
                La Boutique <span className="italic font-normal">Bruno's Watch</span>
              </h1>
              <p className="mt-2 max-w-xl text-sm text-[#5F6572]">
                Explorez nos montres homme, femme et mixtes disponibles à Cotonou et livrées partout
                au Bénin. Filtrez par marque, budget ou couleur.
              </p>
            </div>

            {/* Search, Brand, Price & Sort */}
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative flex-1 min-w-[200px] sm:flex-initial">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#5F6572]" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Rechercher une marque ou un modèle..."
                  aria-label="Rechercher une montre"
                  className="h-10 w-full sm:w-60 rounded-full border border-[#D4DAE3] bg-white pl-10 pr-4 text-xs text-[#16181D] placeholder:text-[#8E95A2] focus:outline-none focus:ring-2 focus:ring-[#16181D]"
                />
              </div>

              <div className="relative flex items-center">
                <Tag className="pointer-events-none absolute left-3.5 h-3.5 w-3.5 text-[#5F6572]" />
                <select
                  aria-label="Filtrer par marque"
                  value={brandFilter}
                  onChange={(e) => setBrandFilter(e.target.value)}
                  className="h-10 appearance-none rounded-full border border-[#D4DAE3] bg-white pl-9 pr-7 text-xs font-medium text-[#16181D] focus:outline-none focus:ring-2 focus:ring-[#16181D] cursor-pointer"
                >
                  {brands.map((b) => (
                    <option key={b} value={b}>
                      {b === 'Toutes' ? 'Toutes les marques' : b}
                    </option>
                  ))}
                </select>
              </div>

              <div className="relative flex items-center">
                <Wallet className="pointer-events-none absolute left-3.5 h-3.5 w-3.5 text-[#5F6572]" />
                <select
                  aria-label="Filtrer par budget"
                  value={priceRange}
                  onChange={(e) => setPriceRange(e.target.value as PriceRangeId)}
                  className="h-10 appearance-none rounded-full border border-[#D4DAE3] bg-white pl-9 pr-7 text-xs font-medium text-[#16181D] focus:outline-none focus:ring-2 focus:ring-[#16181D] cursor-pointer"
                >
                  {PRICE_RANGES.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="relative flex items-center">
                <SlidersHorizontal className="pointer-events-none absolute left-3.5 h-3.5 w-3.5 text-[#5F6572]" />
                <select
                  aria-label="Trier les montres"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortMode)}
                  className="h-10 appearance-none rounded-full border border-[#D4DAE3] bg-white pl-9 pr-7 text-xs font-medium text-[#16181D] focus:outline-none focus:ring-2 focus:ring-[#16181D] cursor-pointer"
                >
                  <option value="featured">En vedette</option>
                  <option value="price-asc">Prix croissant</option>
                  <option value="price-desc">Prix décroissant</option>
                </select>
              </div>
            </div>
          </div>

          {/* Filter Row: Category Tabs + Color Family Swatches */}
          <div className="mt-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div
              className="flex flex-wrap items-center gap-1 rounded-2xl bg-[#EAECEF] p-1"
              role="tablist"
              aria-label="Filtrer par catégorie"
            >
              {categories.map((cat) => {
                const active = category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    aria-selected={active && !onlyPromo}
                    onClick={() => {
                      setCategory(cat);
                      setOnlyPromo(false);
                    }}
                    className={`whitespace-nowrap shrink-0 rounded-xl px-4 py-2 text-xs font-medium transition-colors cursor-pointer ${
                      active && !onlyPromo
                        ? 'bg-[#181B22] text-white shadow-xs'
                        : 'text-[#5F6572] hover:text-[#16181D]'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
              {promoCount > 0 && (
                <button
                  type="button"
                  role="tab"
                  aria-selected={onlyPromo}
                  onClick={() => {
                    setOnlyPromo((v) => !v);
                    setCategory('Tous');
                  }}
                  className={`whitespace-nowrap shrink-0 rounded-xl px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                    onlyPromo
                      ? 'bg-[#B42318] text-white shadow-xs'
                      : 'text-[#B42318] hover:bg-[#B42318]/10'
                  }`}
                >
                  Promos ({promoCount})
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2" aria-label="Filtrer par couleur de cadran">
              {COLOR_FILTERS.map((col) => {
                const active = colorFilter === col.id;
                return (
                  <button
                    key={col.id}
                    type="button"
                    onClick={() => setColorFilter(col.id)}
                    className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                      active
                        ? 'border-[#16181D] bg-[#16181D] text-white'
                        : 'border-[#D6DCE5] bg-white text-[#16181D] hover:border-[#16181D]'
                    }`}
                  >
                    {col.hex && (
                      <span
                        className="h-3 w-3 rounded-full border border-white/40"
                        style={{ backgroundColor: col.hex }}
                      />
                    )}
                    {col.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Product Grid */}
          {filteredWatches.length === 0 ? (
            <div className="mt-14 rounded-3xl border border-[#DFE4EC] bg-white py-16 text-center">
              <p className="font-display text-2xl font-semibold text-[#16181D]">
                Aucune montre ne correspond à votre sélection
              </p>
              <p className="mt-2 text-xs text-[#5F6572]">
                Réinitialisez les filtres pour afficher l’ensemble des montres disponibles chez Bruno's Watch.
              </p>
              <button
                type="button"
                onClick={() => {
                  setCategory('Tous');
                  setBrandFilter('Toutes');
                  setPriceRange('all');
                  setOnlyPromo(false);
                  setColorFilter('Tous');
                  setSearchQuery('');
                }}
                className="mt-5 rounded-full bg-[#181B22] px-6 py-2.5 text-xs font-medium text-white cursor-pointer"
              >
                Tout afficher
              </button>
            </div>
          ) : (
            <div className="mt-8 grid grid-cols-2 gap-x-3.5 gap-y-7 sm:gap-x-5 sm:gap-y-9 lg:grid-cols-4 lg:gap-x-6 lg:gap-y-10">
              {filteredWatches.map((watch) => {
                const activeFinish = selectedFinishes[watch.id] || watch.finishes[0];
                const isAdded = justAddedId === watch.id;
                const displayImage = activeFinish?.previewImage || watch.image;
                const isAvailable = watch.isAvailable !== false;

                return (
                  <article key={watch.id} className="group flex flex-col">
                    <div className="relative aspect-[4/5] w-full overflow-hidden rounded-lg bg-[#ECEFF3]">
                      {watch.originalPriceEur && watch.promoPercent && (
                        <span className="pointer-events-none absolute left-2.5 top-2.5 z-10 rounded-full bg-[#B42318] px-2.5 py-1 text-[10.5px] font-semibold tracking-wide text-white shadow-xs">
                          -{watch.promoPercent}%
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => onSelectWatch(watch)}
                        aria-label={`Voir ${watch.name}`}
                        className="flex h-full w-full items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16181D]"
                      >
                        {displayImage ? (
                          <img
                            src={displayImage}
                            alt={`${watch.name} — ${activeFinish?.label || ''}`}
                            loading="lazy"
                            className={`h-full w-full object-contain p-3 sm:p-5 transition-transform duration-300 ease-out group-hover:scale-[1.04] ${
                              !isAvailable ? 'opacity-45 grayscale' : ''
                            }`}
                          />
                        ) : (
                          <Clock className="h-10 w-10 text-[#9AA1AE]" aria-hidden="true" />
                        )}
                      </button>

                      {/* Bouton + flottant avec animation */}
                      <button
                        type="button"
                        disabled={!isAvailable}
                        onClick={() => handleQuickAdd(watch)}
                        aria-label={
                          isAdded
                            ? `${watch.name} ajoutée au panier`
                            : `Ajouter ${watch.name} au panier`
                        }
                        className={`absolute bottom-2.5 right-2.5 sm:bottom-3.5 sm:right-3.5 z-10 flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-full shadow-md transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer ${
                          isAdded
                            ? 'bg-[#1F6E4A] text-white scale-110'
                            : 'bg-[#181B22] text-white hover:scale-105 active:scale-90'
                        }`}
                      >
                        <span
                          className={`inline-flex items-center justify-center transition-transform duration-200 ${
                            isAdded ? 'rotate-0 scale-110' : 'rotate-0 scale-100'
                          }`}
                        >
                          {isAdded ? (
                            <Check className="h-4 w-4 stroke-[2.4]" aria-hidden="true" />
                          ) : (
                            <Plus className="h-4 w-4 stroke-[2.2]" aria-hidden="true" />
                          )}
                        </span>
                      </button>
                    </div>

                    {/* Nom & Prix épurés sous l'image */}
                    <div className="mt-2.5 sm:mt-3 flex flex-col sm:flex-row sm:items-start sm:justify-between gap-0.5 sm:gap-2">
                      <button
                        type="button"
                        onClick={() => onSelectWatch(watch)}
                        className="font-display text-left text-base sm:text-[18px] leading-snug font-medium tracking-tight text-[#16181D] hover:underline cursor-pointer line-clamp-2"
                      >
                        {watch.name}
                      </button>
                      <div className="shrink-0 sm:text-right">
                        <span
                          className={`font-display block text-sm sm:text-[17px] leading-snug font-semibold tabular-nums ${
                            watch.originalPriceEur ? 'text-[#B42318]' : 'text-[#16181D]'
                          }`}
                        >
                          {formatPriceEur(watch.priceEur)}
                        </span>
                        {watch.originalPriceEur && (
                          <span className="block text-[11px] leading-tight tabular-nums text-[#8E95A2] line-through">
                            {formatPriceEur(watch.originalPriceEur)}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Couleurs sur desktop uniquement */}
                    {watch.finishes.length > 1 && (
                      <div
                        className="mt-2 hidden sm:flex items-center gap-1.5"
                        role="group"
                        aria-label="Coloris"
                      >
                        {watch.finishes.slice(0, 4).map((fin) => {
                          const isCurrent = activeFinish?.id === fin.id;
                          return (
                            <button
                              key={fin.id}
                              type="button"
                              title={fin.label}
                              aria-label={`Coloris ${fin.label}`}
                              aria-pressed={isCurrent}
                              onClick={() =>
                                setSelectedFinishes((prev) => ({ ...prev, [watch.id]: fin }))
                              }
                              className={`h-3.5 w-3.5 rounded-full transition-transform cursor-pointer ${
                                isCurrent
                                  ? 'ring-2 ring-[#16181D] ring-offset-2 ring-offset-[#F5F6F8] scale-110'
                                  : 'opacity-80 hover:opacity-100'
                              }`}
                              style={{ backgroundColor: fin.swatchHex }}
                            />
                          );
                        })}
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
