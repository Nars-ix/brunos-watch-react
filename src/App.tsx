import { useCallback, useEffect, useRef, useState } from 'react';
import { ShoppingCart } from 'lucide-react';
import { AdminPage } from './components/AdminPage';
import { AtoutsPage } from './components/AtoutsPage';
import { BoutiquePage } from './components/BoutiquePage';
import { BrandsMarqueeSection } from './components/BrandsMarqueeSection';
import { CartDrawer, CartDrawerStep, CartItem } from './components/CartDrawer';
import { CollageSection } from './components/CollageSection';
import { ContactPage } from './components/ContactPage';
import { FaqPage } from './components/FaqPage';
import { Footer } from './components/Footer';
import { HeroSection } from './components/HeroSection';
import { InfoModal, InfoModalTab } from './components/InfoModal';
import { MobileMenuDrawer } from './components/MobileMenuDrawer';
import { NotFoundPage } from './components/NotFoundPage';
import { PreFooterSection } from './components/PreFooterSection';
import { ProductPage } from './components/ProductPage';
import { WatchRingSection } from './components/WatchRingSection';
import { WatchFinish, WatchProduct } from './data/watches';
import { useSmoothWheelScroll } from './utils/motion';
import { buildStoreJsonLd, getWatchSlug, usePageSeo } from './utils/seo';

const CART_STORAGE_KEY = 'brunos_watch_cart_v1';

type AppRoute =
  | { view: 'home' }
  | { view: 'boutique'; category: string; search: string }
  | { view: 'product'; slug: string }
  | { view: 'atouts' }
  | { view: 'contact' }
  | { view: 'faq' }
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

export default function App() {
  const [route, setRoute] = useState<AppRoute>(() => parseLocationRoute());
  const [isMobile, setIsMobile] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth <= 640 : false
  );
  const [infoModalTab, setInfoModalTab] = useState<InfoModalTab>(null);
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

  const anyOverlayOpen = Boolean(infoModalTab || cartOpen || mobileMenuOpen);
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
    (category: string = 'Tous', searchQuery = '') => {
      const params = new URLSearchParams();
      if (category && category !== 'Tous') params.set('categorie', category);
      if (searchQuery.trim()) params.set('q', searchQuery.trim());
      const qs = params.toString();
      navigateTo(qs ? `/boutique?${qs}` : '/boutique', {
        view: 'boutique',
        category: category || 'Tous',
        search: searchQuery.trim(),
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

  const totalCartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  if (route.view === 'admin') {
    return <AdminPage onBackHome={goHome} />;
  }

  const drawerCurrentPage =
    route.view === 'product'
      ? 'boutique'
      : route.view === 'notfound'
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

          <PreFooterSection onOpenBoutique={() => openBoutique('Tous')} isMobile={isMobile} />
        </main>
      ) : route.view === 'boutique' ? (
        <main>
          <BoutiquePage
            key={`${route.category}::${route.search}`}
            cartCount={totalCartCount}
            initialCategory={route.category}
            initialSearchQuery={route.search}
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

      <Footer
        onOpenBoutique={(cat) => openBoutique(cat || 'Tous')}
        onOpenAtouts={openAtouts}
        onOpenContact={openContact}
        onOpenFaq={openFaq}
        onOpenLegal={(tab) => setInfoModalTab(tab)}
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
        onOpenCart={() => {
          setCartInitialStep('bag');
          setCartOpen(true);
        }}
      />

      <InfoModal
        tab={infoModalTab}
        onClose={() => setInfoModalTab(null)}
        onOpenBoutique={() => openBoutique('Tous')}
      />

      <CartDrawer
        open={cartOpen}
        initialStep={cartInitialStep}
        items={cartItems}
        onClose={() => setCartOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onClearCart={handleClearCart}
      />

      {/* Bouton Panier flottant en bas à droite */}
      {!cartOpen && (
        <button
          type="button"
          onClick={() => {
            setCartInitialStep('bag');
            setCartOpen(true);
          }}
          aria-label={`Ouvrir le panier (${totalCartCount} article${totalCartCount > 1 ? 's' : ''})`}
          className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2.5 rounded-full bg-[#181B22] px-5 py-3 text-sm font-medium text-white shadow-xl border border-white/15 transition-transform hover:scale-105 active:scale-95 cursor-pointer"
        >
          <ShoppingCart className="h-4 w-4" aria-hidden="true" />
          <span>Panier</span>
          {totalCartCount > 0 && (
            <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-white px-1.5 text-[11px] font-semibold tabular-nums text-[#16181D]">
              {totalCartCount}
            </span>
          )}
        </button>
      )}

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 right-5 z-40 flex items-center gap-3 rounded-full bg-[#181B22] px-5 py-3 text-xs font-medium text-white shadow-xl"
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
