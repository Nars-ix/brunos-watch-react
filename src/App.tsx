import { useCallback, useEffect, useRef, useState } from 'react';
import { ShoppingCart } from 'lucide-react';
import { AdminPage } from './components/AdminPage';
import { AtoutsPage } from './components/AtoutsPage';
import { AtelierModal } from './components/AtelierModal';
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
import { PreFooterSection } from './components/PreFooterSection';
import { ProductModal } from './components/ProductModal';
import { WatchRingSection } from './components/WatchRingSection';
import { WatchCategory, WatchFinish, WatchProduct } from './data/watches';
import { useSmoothWheelScroll } from './utils/motion';

const CART_STORAGE_KEY = 'brunos_watch_cart_v1';

type PageView = 'home' | 'boutique' | 'atouts' | 'contact' | 'faq' | 'admin';

function readHashPage(): PageView {
  if (typeof window === 'undefined') return 'home';
  const h = window.location.hash;
  if (h.startsWith('#/admin')) return 'admin';
  if (h.startsWith('#/boutique')) return 'boutique';
  if (h.startsWith('#/nos-atouts')) return 'atouts';
  if (h.startsWith('#/contact')) return 'contact';
  if (h.startsWith('#/faq')) return 'faq';
  return 'home';
}

export default function App() {
  const [page, setPage] = useState<PageView>(() => readHashPage());
  const [boutiqueInitialCategory, setBoutiqueInitialCategory] = useState<WatchCategory | 'Tous'>('Tous');
  const [boutiqueSearchQuery, setBoutiqueSearchQuery] = useState<string>('');
  const [isMobile, setIsMobile] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth <= 640 : false
  );
  const [activeWatch, setActiveWatch] = useState<WatchProduct | null>(null);
  const [atelierOpen, setAtelierOpen] = useState(false);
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
    const onHashChange = () => {
      setPage(readHashPage());
      window.scrollTo({ top: 0 });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
    } catch {
      // Ignore storage quota errors
    }
  }, [cartItems]);

  const anyOverlayOpen = Boolean(
    activeWatch || atelierOpen || infoModalTab || cartOpen || mobileMenuOpen
  );
  useSmoothWheelScroll(anyOverlayOpen || page !== 'home');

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
      setActiveWatch(null);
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

  const openBoutique = useCallback(
    (category: WatchCategory | 'Tous' = 'Tous', searchQuery = '') => {
      setBoutiqueInitialCategory(category);
      setBoutiqueSearchQuery(searchQuery);
      setPage('boutique');
      if (window.location.hash !== '#/boutique') {
        window.location.hash = '#/boutique';
      }
      window.scrollTo({ top: 0 });
    },
    []
  );

  const goHome = useCallback(() => {
    setPage('home');
    if (window.location.hash !== '#/' && window.location.hash !== '') {
      window.location.hash = '#/';
    }
    window.scrollTo({ top: 0 });
  }, []);

  const openAtouts = useCallback(() => {
    setPage('atouts');
    if (window.location.hash !== '#/nos-atouts') {
      window.location.hash = '#/nos-atouts';
    }
    window.scrollTo({ top: 0 });
  }, []);

  const openContact = useCallback(() => {
    setPage('contact');
    if (window.location.hash !== '#/contact') {
      window.location.hash = '#/contact';
    }
    window.scrollTo({ top: 0 });
  }, []);

  const openFaq = useCallback(() => {
    setPage('faq');
    if (window.location.hash !== '#/faq') {
      window.location.hash = '#/faq';
    }
    window.scrollTo({ top: 0 });
  }, []);

  const totalCartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  if (page === 'admin') {
    return <AdminPage onBackHome={goHome} />;
  }

  return (
    <div id="top" className="min-h-screen w-full bg-[var(--bezel)] text-[var(--ink)]">
      {page === 'home' ? (
        <main>
          <HeroSection
            cartCount={totalCartCount}
            onGoHome={goHome}
            onOpenCart={() => {
              setCartInitialStep('bag');
              setCartOpen(true);
            }}
            onOpenAtelier={() => setAtelierOpen(true)}
            onOpenAtouts={openAtouts}
            onOpenContact={openContact}
            onSelectWatch={(w) => setActiveWatch(w)}
            onOpenBoutique={(q) => openBoutique('Tous', typeof q === 'string' ? q : '')}
            onOpenMobileMenu={() => setMobileMenuOpen(true)}
            bagButtonRef={headerBagRef}
            isMobile={isMobile}
          />

          <BrandsMarqueeSection isMobile={isMobile} />

          <CollageSection onSelectWatch={(w) => setActiveWatch(w)} isMobile={isMobile} />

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
      ) : page === 'boutique' ? (
        <main>
          <BoutiquePage
            key={`${boutiqueInitialCategory}::${boutiqueSearchQuery}`}
            cartCount={totalCartCount}
            initialCategory={boutiqueInitialCategory}
            initialSearchQuery={boutiqueSearchQuery}
            onBackHome={goHome}
            onOpenBoutique={(q) => openBoutique('Tous', typeof q === 'string' ? q : '')}
            onOpenAtouts={openAtouts}
            onOpenContact={openContact}
            onOpenCart={() => {
              setCartInitialStep('bag');
              setCartOpen(true);
            }}
            onOpenMobileMenu={() => setMobileMenuOpen(true)}
            onSelectWatch={(w) => setActiveWatch(w)}
            onAddToCart={handleAddToCart}
            isMobile={isMobile}
          />
        </main>
      ) : page === 'atouts' ? (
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
      ) : page === 'contact' ? (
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
      ) : (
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
      )}

      <Footer
        onOpenBoutique={(cat) => openBoutique(cat || 'Tous')}
        onOpenAtelier={() => setAtelierOpen(true)}
        onOpenLegal={(tab) => setInfoModalTab(tab)}
        onGoHome={goHome}
        isMobile={isMobile}
      />

      <MobileMenuDrawer
        open={mobileMenuOpen}
        currentPage={page}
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

      <ProductModal
        watch={activeWatch}
        onClose={() => setActiveWatch(null)}
        onAddToCart={handleAddToCart}
        onBuyNow={handleBuyNow}
      />

      <AtelierModal
        open={atelierOpen}
        onClose={() => setAtelierOpen(false)}
        onSelectWatch={(w) => setActiveWatch(w)}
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
