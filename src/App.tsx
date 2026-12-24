import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { ShoppingCart } from 'lucide-react';
import { BrandsMarqueeSection } from './components/BrandsMarqueeSection';
import type { CartDrawerStep, CartItem } from './components/CartDrawer';
import { CollageSection } from './components/CollageSection';
import { Footer } from './components/Footer';
import { HeroSection } from './components/HeroSection';
import type { LegalPageKind } from './components/LegalPage';
import { MobileMenuDrawer } from './components/MobileMenuDrawer';
import { PreFooterSection } from './components/PreFooterSection';
import { PromoSection } from './components/PromoSection';
import { TestimonialsSection } from './components/TestimonialsSection';
import { WatchRingSection } from './components/WatchRingSection';
import { WatchFinish, WatchProduct } from './data/watches';
import { buildDefaultWhatsAppUrl } from './services/orders';
import { useSmoothWheelScroll } from './utils/motion';
import { buildStoreJsonLd, getWatchSlug, usePageSeo } from './utils/seo';

// Code-splitting des pages secondaires et de l'administration
const AdminPage = lazy(() =>
  import('./components/AdminPage').then((m) => ({ default: m.AdminPage }))
);
const AtoutsPage = lazy(() =>
  import('./components/AtoutsPage').then((m) => ({ default: m.AtoutsPage }))
);
const BoutiquePage = lazy(() =>
  import('./components/BoutiquePage').then((m) => ({ default: m.BoutiquePage }))
);
const CartDrawer = lazy(() =>
  import('./components/CartDrawer').then((m) => ({ default: m.CartDrawer }))
);
const ContactPage = lazy(() =>
  import('./components/ContactPage').then((m) => ({ default: m.ContactPage }))
);
const DeliveryPage = lazy(() =>
  import('./components/DeliveryPage').then((m) => ({ default: m.DeliveryPage }))
);
const FaqPage = lazy(() =>
  import('./components/FaqPage').then((m) => ({ default: m.FaqPage }))
);
const LegalPage = lazy(() =>
  import('./components/LegalPage').then((m) => ({ default: m.LegalPage }))
);
const NotFoundPage = lazy(() =>
  import('./components/NotFoundPage').then((m) => ({ default: m.NotFoundPage }))
);
const ProductPage = lazy(() =>
  import('./components/ProductPage').then((m) => ({ default: m.ProductPage }))
);
const TrackingPage = lazy(() =>
  import('./components/TrackingPage').then((m) => ({ default: m.TrackingPage }))
);

const CART_STORAGE_KEY = 'brunos_watch_cart_v1';

type AppRoute =
  | { view: 'home' }
  | { view: 'boutique'; category: string; search: string; onlyPromo?: boolean }
  | { view: 'product'; slug: string }
  | { view: 'atouts' }
  | { view: 'contact' }
  | { view: 'faq' }
  | { view: 'tracking'; ref: string }
  | { view: 'delivery' }
  | { view: 'legal'; kind: LegalPageKind }
  | { view: 'admin' }
  | { view: 'notfound' };

function parseLocationRoute(): AppRoute {
  if (typeof window === 'undefined') return { view: 'home' };

  // Compatibilité avec les anciens liens en hash (#/boutique, #/admin, etc.)
  const hash = window.location.hash;
  if (hash && hash.startsWith('#/')) {
    const cleanFromHash = hash.slice(1) || '/';
    window.history.replaceState({}, '', cleanFromHash);
  }

  const rawPath = window.location.pathname.replace(/\/+$/, '') || '/';
  const params = new URLSearchParams(window.location.search);

  if (rawPath === '/' || rawPath === '/index.html') {
    return { view: 'home' };
  }
  if (rawPath === '/boutique') {
    return {
      view: 'boutique',
      category: params.get('categorie') || 'Tous',
      search: params.get('q') || '',
      onlyPromo: params.get('promo') === '1',
    };
  }
  if (rawPath.startsWith('/montre/')) {
    const slug = decodeURIComponent(rawPath.slice('/montre/'.length)).replace(/\/+$/, '');
    if (slug) return { view: 'product', slug };
    return { view: 'notfound' };
  }
  if (rawPath === '/nos-atouts') return { view: 'atouts' };
  if (rawPath === '/contact') return { view: 'contact' };
  if (rawPath === '/faq') return { view: 'faq' };
  if (rawPath === '/suivi') return { view: 'tracking', ref: params.get('ref') || '' };
  if (rawPath === '/livraison') return { view: 'delivery' };
  if (rawPath === '/mentions-legales') return { view: 'legal', kind: 'mentions' };
  if (rawPath === '/cgv') return { view: 'legal', kind: 'cgv' };
  if (rawPath === '/confidentialite') return { view: 'legal', kind: 'privacy' };
  if (rawPath === '/admin') return { view: 'admin' };

  return { view: 'notfound' };
}

function HomeSeoEffect() {
  usePageSeo({
    title: "Bruno's Watch — Montres homme & femme à Cotonou, livraison au Bénin",
    description:
      "Découvrez Bruno's Watch à Cotonou : montres homme, femme et mixtes à prix accessibles en FCFA. Commandez en ligne ou sur WhatsApp, livraison rapide partout au Bénin.",
    path: '/',
    jsonLd: buildStoreJsonLd(),
  });
  return null;
}

function PageFallback() {
  return (
    <div className="flex min-h-[65vh] items-center justify-center text-sm text-[#5F6572]">
      Chargement...
    </div>
  );
}

export default function App() {
  const [route, setRoute] = useState<AppRoute>(() => parseLocationRoute());
  const [isMobile, setIsMobile] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth <= 640 : false
  );
  const [cartOpen, setCartOpen] = useState(false);
  const [cartInitialStep, setCartInitialStep] = useState<CartDrawerStep>('bag');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const headerBagRef = useRef<HTMLButtonElement | null>(null);

  const [cartItems, setCartItems] = useState<CartItem[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const raw = window.localStorage.getItem(CART_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as CartItem[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    document.documentElement.classList.add('js-anim');
  }, []);

  useEffect(() => {
    const onResize = () => {
      setIsMobile(window.innerWidth <= 640);
      if (window.innerWidth >= 768) {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    const syncRoute = () => {
      setRoute(parseLocationRoute());
      window.scrollTo({ top: 0 });
    };
    window.addEventListener('popstate', syncRoute);
    window.addEventListener('hashchange', syncRoute);
    return () => {
      window.removeEventListener('popstate', syncRoute);
      window.removeEventListener('hashchange', syncRoute);
    };
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
    } catch {
      // Ignore storage quota errors
    }
  }, [cartItems]);

  const navigateTo = useCallback((url: string, nextRoute: AppRoute) => {
    if (typeof window !== 'undefined') {
      const current = `${window.location.pathname}${window.location.search}`;
      if (current !== url) {
        window.history.pushState({}, '', url);
      }
      window.scrollTo({ top: 0 });
    }
    setRoute(nextRoute);
  }, []);

  const anyOverlayOpen = Boolean(cartOpen || mobileMenuOpen);
  useSmoothWheelScroll(anyOverlayOpen || route.view !== 'home');

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 2600);
  }, []);

  const addItemToCart = useCallback((watch: WatchProduct, finish: WatchFinish) => {
    const key = `${watch.id}::${finish.id}`;
    setCartItems((prev) => {
      const existing = prev.find((i) => i.key === key);
      if (existing) {
        return prev.map((i) => (i.key === key ? { ...i, quantity: i.quantity + 1 } : i));
      }
      return [...prev, { key, watch, finish, quantity: 1 }];
    });
  }, []);

  const handleAddToCart = useCallback(
    (watch: WatchProduct, finish: WatchFinish) => {
      addItemToCart(watch, finish);
      showToast(`${watch.name} (${finish.label}) ajoutée au panier`);
    },
    [addItemToCart, showToast]
  );

  const handleBuyNow = useCallback(
    (watch: WatchProduct, finish: WatchFinish) => {
      addItemToCart(watch, finish);
      setCartInitialStep('checkout');
      setCartOpen(true);
    },
    [addItemToCart]
  );

  const handleUpdateQty = useCallback((key: string, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((item) => (item.key === key ? { ...item, quantity: item.quantity + delta } : item))
        .filter((item) => item.quantity > 0)
    );
  }, []);

  const handleRemoveItem = useCallback((key: string) => {
    setCartItems((prev) => prev.filter((item) => item.key !== key));
  }, []);

  const handleClearCart = useCallback(() => {
    setCartItems([]);
  }, []);

  const goHome = useCallback(() => {
    navigateTo('/', { view: 'home' });
  }, [navigateTo]);

  const openBoutique = useCallback(
    (category: string = 'Tous', searchQuery = '', onlyPromo = false) => {
      const params = new URLSearchParams();
      if (category && category !== 'Tous') params.set('categorie', category);
      if (searchQuery.trim()) params.set('q', searchQuery.trim());
      if (onlyPromo) params.set('promo', '1');
      const qs = params.toString();
      navigateTo(qs ? `/boutique?${qs}` : '/boutique', {
        view: 'boutique',
        category: category || 'Tous',
        search: searchQuery.trim(),
        onlyPromo,
      });
    },
    [navigateTo]
  );

  const openWatchPage = useCallback(
    (watch: WatchProduct) => {
      const slug = getWatchSlug(watch);
      navigateTo(`/montre/${encodeURIComponent(slug)}`, { view: 'product', slug });
    },
    [navigateTo]
  );

  const openAtouts = useCallback(() => {
    navigateTo('/nos-atouts', { view: 'atouts' });
  }, [navigateTo]);

  const openContact = useCallback(() => {
    navigateTo('/contact', { view: 'contact' });
  }, [navigateTo]);

  const openFaq = useCallback(() => {
    navigateTo('/faq', { view: 'faq' });
  }, [navigateTo]);

  const openTracking = useCallback(
    (ref = '') => {
      const url = ref ? `/suivi?ref=${encodeURIComponent(ref)}` : '/suivi';
      navigateTo(url, { view: 'tracking', ref });
    },
    [navigateTo]
  );

  const openDelivery = useCallback(() => {
    navigateTo('/livraison', { view: 'delivery' });
  }, [navigateTo]);

  const openLegalPage = useCallback(
    (kind: LegalPageKind) => {
      const path =
        kind === 'mentions'
          ? '/mentions-legales'
          : kind === 'cgv'
          ? '/cgv'
          : '/confidentialite';
      navigateTo(path, { view: 'legal', kind });
    },
    [navigateTo]
  );

  const totalCartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  if (route.view === 'admin') {
    return (
      <Suspense fallback={<PageFallback />}>
        <AdminPage onBackHome={goHome} />
      </Suspense>
    );
  }

  const drawerCurrentPage =
    route.view === 'product'
      ? 'boutique'
      : route.view === 'notfound' || route.view === 'legal'
      ? 'home'
      : route.view;

  return (
    <div id="top" className="min-h-screen w-full bg-[var(--bezel)] text-[var(--ink)]">
      {route.view === 'home' ? (
        <main>
          <HomeSeoEffect />
          <HeroSection
            cartCount={totalCartCount}
            onGoHome={goHome}
            onOpenCart={() => {
              setCartInitialStep('bag');
              setCartOpen(true);
            }}
            onOpenAtouts={openAtouts}
            onOpenContact={openContact}
            onSelectWatch={openWatchPage}
            onOpenBoutique={(q) => openBoutique('Tous', typeof q === 'string' ? q : '')}
            onOpenMobileMenu={() => setMobileMenuOpen(true)}
            bagButtonRef={headerBagRef}
            isMobile={isMobile}
          />

          <BrandsMarqueeSection isMobile={isMobile} />

          <PromoSection
            onSelectWatch={openWatchPage}
            onOpenPromoBoutique={() => openBoutique('Tous', '', true)}
          />

          <CollageSection onSelectWatch={openWatchPage} isMobile={isMobile} />

          <WatchRingSection
            onAddToCart={handleAddToCart}
            onOpenBoutique={() => openBoutique('Tous')}
            onOpenCart={() => {
              setCartInitialStep('bag');
              setCartOpen(true);
            }}
            cartCount={totalCartCount}
            bagButtonRef={headerBagRef}
          />

          <TestimonialsSection isMobile={isMobile} />

          <PreFooterSection onOpenBoutique={() => openBoutique('Tous')} isMobile={isMobile} />
        </main>
      ) : (
        <Suspense fallback={<PageFallback />}>
          <div
            key={`${route.view}-${route.view === 'product' ? route.slug : route.view === 'legal' ? route.kind : ''}`}
            className="page-enter"
          >
          {route.view === 'boutique' ? (
            <main>
              <BoutiquePage
                key={`${route.category}::${route.search}::${route.onlyPromo ? 'promo' : 'all'}`}
                cartCount={totalCartCount}
                initialCategory={route.category}
                initialSearchQuery={route.search}
                initialOnlyPromo={Boolean(route.onlyPromo)}
                onBackHome={goHome}
                onOpenBoutique={(q) => openBoutique('Tous', typeof q === 'string' ? q : '')}
                onOpenAtouts={openAtouts}
                onOpenContact={openContact}
                onOpenCart={() => {
                  setCartInitialStep('bag');
                  setCartOpen(true);
                }}
                onOpenMobileMenu={() => setMobileMenuOpen(true)}
                onSelectWatch={openWatchPage}
                onAddToCart={handleAddToCart}
                isMobile={isMobile}
              />
            </main>
          ) : route.view === 'product' ? (
            <main>
              <ProductPage
                slug={route.slug}
                cartCount={totalCartCount}
                isMobile={isMobile}
                onGoHome={goHome}
                onOpenBoutique={(q) => openBoutique('Tous', typeof q === 'string' ? q : '')}
                onOpenAtouts={openAtouts}
                onOpenContact={openContact}
                onOpenCart={() => {
                  setCartInitialStep('bag');
                  setCartOpen(true);
                }}
                onOpenMobileMenu={() => setMobileMenuOpen(true)}
                onSelectWatch={openWatchPage}
                onAddToCart={handleAddToCart}
                onBuyNow={handleBuyNow}
              />
            </main>
          ) : route.view === 'atouts' ? (
            <main>
              <AtoutsPage
                cartCount={totalCartCount}
                isMobile={isMobile}
                onGoHome={goHome}
                onOpenBoutique={(q) => openBoutique('Tous', typeof q === 'string' ? q : '')}
                onOpenAtouts={openAtouts}
                onOpenContact={openContact}
                onOpenCart={() => {
                  setCartInitialStep('bag');
                  setCartOpen(true);
                }}
                onOpenMobileMenu={() => setMobileMenuOpen(true)}
              />
            </main>
          ) : route.view === 'contact' ? (
            <main>
              <ContactPage
                cartCount={totalCartCount}
                isMobile={isMobile}
                onGoHome={goHome}
                onOpenBoutique={(q) => openBoutique('Tous', typeof q === 'string' ? q : '')}
                onOpenAtouts={openAtouts}
                onOpenContact={openContact}
                onOpenCart={() => {
                  setCartInitialStep('bag');
                  setCartOpen(true);
                }}
                onOpenMobileMenu={() => setMobileMenuOpen(true)}
              />
            </main>
          ) : route.view === 'faq' ? (
            <main>
              <FaqPage
                cartCount={totalCartCount}
                isMobile={isMobile}
                onGoHome={goHome}
                onOpenBoutique={(q) => openBoutique('Tous', typeof q === 'string' ? q : '')}
                onOpenAtouts={openAtouts}
                onOpenContact={openContact}
                onOpenCart={() => {
                  setCartInitialStep('bag');
                  setCartOpen(true);
                }}
                onOpenMobileMenu={() => setMobileMenuOpen(true)}
              />
            </main>
          ) : route.view === 'tracking' ? (
            <main>
              <TrackingPage
                initialRef={route.ref}
                cartCount={totalCartCount}
                isMobile={isMobile}
                onGoHome={goHome}
                onOpenBoutique={(q) => openBoutique('Tous', typeof q === 'string' ? q : '')}
                onOpenAtouts={openAtouts}
                onOpenContact={openContact}
                onOpenCart={() => {
                  setCartInitialStep('bag');
                  setCartOpen(true);
                }}
                onOpenMobileMenu={() => setMobileMenuOpen(true)}
              />
            </main>
          ) : route.view === 'delivery' ? (
            <main>
              <DeliveryPage
                cartCount={totalCartCount}
                isMobile={isMobile}
                onGoHome={goHome}
                onOpenBoutique={(q) => openBoutique('Tous', typeof q === 'string' ? q : '')}
                onOpenAtouts={openAtouts}
                onOpenContact={openContact}
                onOpenTracking={() => openTracking()}
                onOpenCart={() => {
                  setCartInitialStep('bag');
                  setCartOpen(true);
                }}
                onOpenMobileMenu={() => setMobileMenuOpen(true)}
              />
            </main>
          ) : route.view === 'legal' ? (
            <main>
              <LegalPage
                kind={route.kind}
                cartCount={totalCartCount}
                isMobile={isMobile}
                onGoHome={goHome}
                onOpenBoutique={(q) => openBoutique('Tous', typeof q === 'string' ? q : '')}
                onOpenAtouts={openAtouts}
                onOpenContact={openContact}
                onOpenLegalPage={openLegalPage}
                onOpenCart={() => {
                  setCartInitialStep('bag');
                  setCartOpen(true);
                }}
                onOpenMobileMenu={() => setMobileMenuOpen(true)}
              />
            </main>
          ) : (
            <main>
              <NotFoundPage
                cartCount={totalCartCount}
                isMobile={isMobile}
                onGoHome={goHome}
                onOpenBoutique={(q) => openBoutique('Tous', typeof q === 'string' ? q : '')}
                onOpenAtouts={openAtouts}
                onOpenContact={openContact}
                onOpenCart={() => {
                  setCartInitialStep('bag');
                  setCartOpen(true);
                }}
                onOpenMobileMenu={() => setMobileMenuOpen(true)}
              />
            </main>
          )}
          </div>
        </Suspense>
      )}

      <Footer
        onOpenBoutique={(cat) => openBoutique(cat || 'Tous')}
        onOpenAtouts={openAtouts}
        onOpenContact={openContact}
        onOpenFaq={openFaq}
        onOpenTracking={() => openTracking()}
        onOpenDelivery={openDelivery}
        onOpenLegalPage={openLegalPage}
        onGoHome={goHome}
        isMobile={isMobile}
      />

      <MobileMenuDrawer
        open={mobileMenuOpen}
        currentPage={drawerCurrentPage}
        cartCount={totalCartCount}
        onClose={() => setMobileMenuOpen(false)}
        onGoHome={goHome}
        onOpenBoutique={() => openBoutique('Tous')}
        onOpenAtouts={openAtouts}
        onOpenContact={openContact}
        onOpenFaq={openFaq}
        onOpenTracking={() => openTracking()}
        onOpenDelivery={openDelivery}
        onOpenCart={() => {
          setCartInitialStep('bag');
          setCartOpen(true);
        }}
      />

      {cartOpen && (
        <Suspense fallback={null}>
          <CartDrawer
            open={cartOpen}
            initialStep={cartInitialStep}
            items={cartItems}
            onClose={() => setCartOpen(false)}
            onUpdateQty={handleUpdateQty}
            onRemoveItem={handleRemoveItem}
            onClearCart={handleClearCart}
          />
        </Suspense>
      )}

      {/* Boutons flottants empilés en bas à droite : WhatsApp au-dessus du Panier */}
      {!cartOpen && (
        <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-2.5">
          {!mobileMenuOpen && (
            <a
              href={buildDefaultWhatsAppUrl()}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Discuter avec Bruno sur WhatsApp"
              className="inline-flex h-12 w-12 sm:h-auto sm:w-auto items-center justify-center sm:gap-2 rounded-full bg-[#25D366] sm:px-4 sm:py-2.5 text-sm font-medium text-white shadow-xl border border-white/20 transition-transform hover:scale-105 hover:bg-[#1FB858] active:scale-95"
            >
              <svg
                viewBox="0 0 32 32"
                fill="currentColor"
                className="h-6 w-6 sm:h-[18px] sm:w-[18px] shrink-0"
                aria-hidden="true"
              >
                <path d="M16.002 3.2c-7.058 0-12.8 5.741-12.8 12.8 0 2.257.59 4.46 1.71 6.398L3.2 28.8l6.587-1.727a12.74 12.74 0 0 0 6.215 1.61h.005c7.056 0 12.793-5.74 12.793-12.8 0-3.418-1.331-6.632-3.748-9.05A12.716 12.716 0 0 0 16.002 3.2Zm0 23.32h-.004a10.58 10.58 0 0 1-5.402-1.48l-.388-.23-3.909 1.025 1.044-3.81-.252-.402a10.556 10.556 0 0 1-1.622-5.622c0-5.843 4.754-10.597 10.601-10.597 2.831 0 5.492 1.104 7.493 3.106a10.533 10.533 0 0 1 3.102 7.494c0 5.844-4.754 10.598-10.661 10.598Zm5.814-7.937c-.318-.16-1.886-.931-2.178-1.037-.292-.106-.505-.16-.717.16-.213.318-.824 1.037-1.01 1.25-.186.213-.372.24-.69.08-.319-.16-1.346-.496-2.564-1.582-.948-.845-1.588-1.89-1.774-2.208-.186-.319-.02-.491.14-.65.143-.142.318-.372.478-.558.16-.186.213-.319.319-.531.106-.213.053-.399-.027-.558-.08-.16-.717-1.729-.983-2.367-.259-.622-.522-.537-.717-.547l-.611-.011c-.213 0-.558.08-.85.399-.292.318-1.116 1.09-1.116 2.658 0 1.568 1.143 3.083 1.302 3.296.16.213 2.249 3.434 5.448 4.815.761.329 1.355.525 1.818.672.764.243 1.46.209 2.01.126.613-.092 1.886-.771 2.152-1.515.266-.744.266-1.382.186-1.515-.08-.133-.292-.213-.611-.372Z" />
              </svg>
              <span className="hidden sm:inline">WhatsApp</span>
            </a>
          )}

          <button
            type="button"
            onClick={() => {
              setCartInitialStep('bag');
              setCartOpen(true);
            }}
            aria-label={`Ouvrir le panier (${totalCartCount} article${totalCartCount > 1 ? 's' : ''})`}
            className="inline-flex items-center gap-2.5 rounded-full bg-[#181B22] px-5 py-3 text-sm font-medium text-white shadow-xl border border-white/15 transition-transform hover:scale-105 active:scale-95 cursor-pointer"
          >
            <ShoppingCart className="h-4 w-4" aria-hidden="true" />
            <span>Panier</span>
            {totalCartCount > 0 && (
              <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-white px-1.5 text-[11px] font-semibold tabular-nums text-[#16181D]">
                {totalCartCount}
              </span>
            )}
          </button>
        </div>
      )}

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="toast-enter fixed bottom-36 right-5 z-40 flex items-center gap-3 rounded-full bg-[#181B22] px-5 py-3 text-xs font-medium text-white shadow-xl"
        >
          <span>{toastMessage}</span>
          <button
            type="button"
            onClick={() => {
              setToastMessage(null);
              setCartInitialStep('bag');
              setCartOpen(true);
            }}
            className="underline underline-offset-2 hover:opacity-80 cursor-pointer shrink-0"
          >
            Voir le panier
          </button>
        </div>
      )}
    </div>
  );
}
