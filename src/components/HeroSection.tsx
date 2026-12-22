import React, { useRef } from 'react';
import heroWatchImg from '../assets/images/hero-watch.png';
import { WatchProduct, WATCHES } from '../data/watches';
import { useHeroIntro } from '../hooks/useHeroIntro';
import { TopNavbar } from './TopNavbar';
import './HeroSection.css';

interface HeroSectionProps {
  cartCount: number;
  onGoHome: () => void;
  onOpenCart: () => void;
  onOpenAtelier?: () => void;
  onOpenAtouts: () => void;
  onOpenContact: () => void;
  onSelectWatch: (watch: WatchProduct) => void;
  onOpenBoutique: (searchQuery?: string) => void;
  onOpenMobileMenu: () => void;
  bagButtonRef?: React.RefObject<HTMLButtonElement | null>;
  isMobile: boolean;
}

const HERO_CONTENT = {
  srTitle: 'Chronomètre',
  eyebrow: 'Maîtrisez chaque instant',
  words: ['Chrono', 'Mètre'] as const,
  paragraph:
    'Des cadrans soleillés et boîtiers choisis avec soin, disponibles à Cotonou et livrés partout au Bénin.',
  figures: [
    ['Auto', 'Mouvement mécanique'],
    ['Lune', 'Phase lunaire'],
    ['Or rose', 'Boîtier bicolore'],
  ] as const,
  namePrefix: 'Automatique /',
  nameItalic: 'Or Rose',
  spec: 'Phase de lune + Cœur ouvert + Acier',
  pills: ['Mouvement automatique', 'Or rose & acier'] as const,
  ctas: {
    primary: 'Découvrir la pièce',
    secondary: 'Voir plus',
  },
  watch: {
    src: heroWatchImg,
    width: 679,
    height: 959,
    alt: 'Montre automatique bicolore or rose et acier, cadran noir avec phase de lune',
  },
};

export const HeroSection: React.FC<HeroSectionProps> = ({
  cartCount,
  onGoHome,
  onOpenCart,
  onOpenAtouts,
  onOpenContact,
  onSelectWatch,
  onOpenBoutique,
  onOpenMobileMenu,
  bagButtonRef,
  isMobile,
}) => {
  const heroWatch = WATCHES[0];

  const heroRef = useRef<HTMLElement>(null);
  const navWrapRef = useRef<HTMLDivElement>(null);
  const raysRef = useRef<SVGSVGElement>(null);
  const w1WrapRef = useRef<HTMLDivElement>(null);
  const w2WrapRef = useRef<HTMLDivElement>(null);
  const watchWrapRef = useRef<HTMLDivElement>(null);
  const watchInnerRef = useRef<HTMLDivElement>(null);
  const glintRef = useRef<HTMLDivElement>(null);
  const revealRefs = useRef<(HTMLElement | null)[]>([]);

  const setRevealRef = (index: number) => (el: HTMLElement | null) => {
    revealRefs.current[index] = el;
  };

  useHeroIntro(HERO_CONTENT.watch.src, {
    heroRef,
    navWrapRef,
    raysRef,
    w1WrapRef,
    w2WrapRef,
    watchWrapRef,
    watchInnerRef,
    glintRef,
    revealRefs,
  });

  return (
    <section
      id="hero"
      ref={heroRef}
      aria-label="Présentation Chronomètre Bruno's Watch"
      style={{ '--m': `url(${HERO_CONTENT.watch.src})` } as React.CSSProperties}
    >
      {/* Radial panel backdrop */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background: 'radial-gradient(ellipse at 50% 58%, #fff 0%, #f1f4f8 38%, #e6eaf1 75%)',
        }}
      />

      {/* Soft white rays */}
      <svg
        ref={raysRef}
        className="pointer-events-none absolute inset-0 h-full w-full"
        viewBox="0 0 1440 900"
        preserveAspectRatio="none"
        fill="none"
        stroke="#fff"
        strokeWidth="2"
        aria-hidden="true"
      >
        <path
          d="M720 560L0 330M720 560L0 620M720 560L0 860M720 560L1440 330M720 560L1440 620M720 560L1440 860"
          vectorEffect="non-scaling-stroke"
        />
      </svg>

      {/* Existing Navbar component untouched */}
      <div ref={navWrapRef} className="absolute inset-x-0 top-0 z-30">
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
          bagButtonRef={bagButtonRef}
          animateHidden={false}
        />
      </div>

      {/* Stage: Split-word CHRONO / MÈTRE + Center Watch */}
      <div className="hero-stage">
        <div className="hero-frame">
          <p ref={setRevealRef(0)} className="hero-eyebrow font-medium uppercase">
            {HERO_CONTENT.eyebrow}
          </p>
          <h1 className="sr-only">{HERO_CONTENT.srTitle}</h1>

          {/* Word 1: CHRONO (behind watch, z-1) */}
          <div ref={w1WrapRef} className="hero-px hero-w1" aria-hidden="true">
            <div className="hero-w1-inner hero-word font-medium uppercase leading-none whitespace-nowrap tracking-[-0.02em]">
              {HERO_CONTENT.words[0]}
            </div>
          </div>

          {/* Watch (4 nested layers, z-2) */}
          <div ref={watchWrapRef} className="hero-px hero-watch">
            <div ref={watchInnerRef} className="hero-watch-inner h-full w-full">
              <div className="hero-watch-shadow h-full w-full">
                <div className="hero-fade-v relative h-full w-full">
                  {HERO_CONTENT.watch.src ? (
                    <>
                      <img
                        src={HERO_CONTENT.watch.src}
                        alt={HERO_CONTENT.watch.alt}
                        width={HERO_CONTENT.watch.width}
                        height={HERO_CONTENT.watch.height}
                        className="h-full w-full object-contain"
                        fetchPriority="high"
                        decoding="async"
                      />
                      <div ref={glintRef} className="hero-glint" />
                    </>
                  ) : (
                    <div className="h-full w-full rounded-2xl border border-dashed border-[#5B6676]/40" />
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Word 2: MÈTRE (in front of watch, italic, z-3) */}
          <div ref={w2WrapRef} className="hero-px hero-w2" aria-hidden="true">
            <div className="hero-w2-inner hero-word font-medium italic uppercase leading-none whitespace-nowrap tracking-[-0.02em]">
              {HERO_CONTENT.words[1]}
            </div>
          </div>
        </div>
      </div>

      {/* Lower blocks (edge-pinned on desktop, stacked flex column on mobile) */}
      <div className="hero-lower">
        <p ref={setRevealRef(1)} className="hero-pin hero-para">
          {HERO_CONTENT.paragraph}
        </p>

        <div className="hero-pin hero-stats">
          <div ref={setRevealRef(2)} className="hero-figs">
            {HERO_CONTENT.figures.map(([fig, cap]) => (
              <div key={fig}>
                <div className="hero-fig">{fig}</div>
                <div className="hero-cap">{cap}</div>
              </div>
            ))}
          </div>

          <div ref={setRevealRef(3)} className="hero-ctas">
            <button
              type="button"
              onClick={() => onSelectWatch(heroWatch)}
              className="hero-btn hero-btn-dk"
            >
              {HERO_CONTENT.ctas.primary}
            </button>
            <button
              type="button"
              onClick={() => onOpenBoutique()}
              className="hero-btn hero-btn-wh"
            >
              {HERO_CONTENT.ctas.secondary}
            </button>
          </div>
        </div>

        <div className="hero-pin hero-info">
          <h2 ref={setRevealRef(4)} className="hero-name">
            {HERO_CONTENT.namePrefix}
            <br />
            <em className="font-medium">{HERO_CONTENT.nameItalic}</em>
          </h2>
          <p ref={setRevealRef(5)} className="hero-spec">
            {HERO_CONTENT.spec}
          </p>
          <div ref={setRevealRef(6)} className="hero-pills">
            {HERO_CONTENT.pills.map((pill) => (
              <span key={pill} className="hero-pill">
                {pill}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
