import React, { useEffect, useMemo, useRef } from 'react';
import omegaStoneImg from '../assets/images/collage_omega_speedmaster_stone.webp';
import rolexStoneImg from '../assets/images/collage_rolex_submariner_stone.webp';
import tissotStoneImg from '../assets/images/collage_tissot_prx_stone.webp';
import { WatchProduct } from '../data/watches';
import { useDbCatalog } from '../services/catalog';
import { prefersReducedMotion, runStripReveal } from '../utils/motion';
import { getWatchSlug } from '../utils/seo';

interface CollageSectionProps {
  onSelectWatch: (watch: WatchProduct) => void;
  isMobile: boolean;
}

const OUTLINED_WORD = 'CALIBRE';
const EASE_OUT_EXPO = 'cubic-bezier(.16, 1, .3, 1)';

function revealSlideUp(el: HTMLElement | null, delay = 0, duration = 480): Animation | null {
  if (!el) return null;
  el.classList.remove('hidden-until-animated');
  if (prefersReducedMotion() || typeof el.animate !== 'function') {
    el.style.opacity = '1';
    return null;
  }
  return el.animate(
    [
      { opacity: 0, transform: 'translate3d(0, 22px, 0)' },
      { opacity: 1, transform: 'translate3d(0, 0, 0)' },
    ],
    {
      duration,
      delay,
      easing: EASE_OUT_EXPO,
      fill: 'both',
    }
  );
}

export const CollageSection: React.FC<CollageSectionProps> = ({ onSelectWatch, isMobile }) => {
  const { watches } = useDbCatalog();

  const sectionRef = useRef<HTMLElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const leftCardRef = useRef<HTMLButtonElement>(null);
  const rightCardRef = useRef<HTMLButtonElement>(null);
  const wordRef = useRef<HTMLDivElement>(null);
  const topParaRef = useRef<HTMLParagraphElement>(null);
  const botParaRef = useRef<HTMLParagraphElement>(null);
  const centerPhotoRef = useRef<HTMLDivElement>(null);
  const triggeredRef = useRef(false);

  const leftWatch = useMemo(
    () =>
      watches.find((w) => getWatchSlug(w) === 'tissot-prx-powermatic-80-bleu-glacier') ||
      watches.find((w) => w.name.toLowerCase().includes('tissot prx')) ||
      watches[0],
    [watches]
  );

  const centerWatch = useMemo(
    () =>
      watches.find((w) => getWatchSlug(w) === 'rolex-submariner-date-lunette-verte') ||
      watches.find((w) => w.name.toLowerCase().includes('submariner')) ||
      watches[1] ||
      watches[0],
    [watches]
  );

  const rightWatch = useMemo(
    () =>
      watches.find((w) => getWatchSlug(w) === 'omega-speedmaster-moonwatch-professional') ||
      watches.find((w) => w.name.toLowerCase().includes('speedmaster')) ||
      watches[2] ||
      watches[0],
    [watches]
  );

  // Ajuste l'espacement du mot CALIBRE à la largeur réelle du cadre
  useEffect(() => {
    const updateSpacing = () => {
      const el = wordRef.current;
      const frame = frameRef.current;
      if (!el || !frame) return;
      const frameWidth = frame.getBoundingClientRect().width;
      const targetWidth = Math.max(200, frameWidth - (isMobile ? 18 : 36));
      el.style.letterSpacing = '0px';
      const naturalWidth = el.getBoundingClientRect().width;
      const gaps = OUTLINED_WORD.length - 1;
      if (gaps > 0 && naturalWidth > 0) {
        const spacing = (targetWidth - naturalWidth) / gaps;
        el.style.letterSpacing = `${spacing.toFixed(2)}px`;
      }
    };

    const run = () => {
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(updateSpacing);
      } else {
        updateSpacing();
      }
    };

    run();
    window.addEventListener('resize', updateSpacing);
    return () => window.removeEventListener('resize', updateSpacing);
  }, [isMobile]);

  // Révélation rapide dès l'entrée de la section dans l'écran
  useEffect(() => {
    const revealAllInstant = () => {
      [
        leftCardRef.current,
        rightCardRef.current,
        wordRef.current,
        topParaRef.current,
        botParaRef.current,
      ].forEach((el) => {
        if (el) {
          el.classList.remove('hidden-until-animated');
          el.style.opacity = '1';
        }
      });
      if (centerPhotoRef.current) {
        centerPhotoRef.current.style.opacity = '1';
      }
    };

    if (prefersReducedMotion()) {
      triggeredRef.current = true;
      revealAllInstant();
      return;
    }

    let cleanupStrip: (() => void) | null = null;
    const animations: Animation[] = [];

    const trigger = () => {
      if (triggeredRef.current) return;
      triggeredRef.current = true;

      if (centerPhotoRef.current) {
        cleanupStrip = runStripReveal(centerPhotoRef.current, {
          duration: 620,
          pitchPx: 22,
        });
      }

      if (wordRef.current) {
        wordRef.current.classList.remove('hidden-until-animated');
        if (typeof wordRef.current.animate === 'function') {
          animations.push(
            wordRef.current.animate(
              [
                { opacity: 0, transform: 'scale(0.985)' },
                { opacity: 1, transform: 'scale(1)' },
              ],
              { duration: 380, delay: 80, easing: EASE_OUT_EXPO, fill: 'both' }
            )
          );
        } else {
          wordRef.current.style.opacity = '1';
        }
      }

      const a1 = revealSlideUp(leftCardRef.current, 110, 480);
      const a2 = revealSlideUp(rightCardRef.current, 160, 480);
      const a3 = revealSlideUp(topParaRef.current, 200, 440);
      const a4 = revealSlideUp(botParaRef.current, 240, 440);
      [a1, a2, a3, a4].forEach((a) => {
        if (a) animations.push(a);
      });
    };

    const sec = sectionRef.current;
    if (!sec) return;

    // Vérification immédiate si la section est déjà partiellement visible
    const rect = sec.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.94 && rect.bottom > 40) {
      trigger();
    }

    const observer =
      !triggeredRef.current && typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              if (entries.some((entry) => entry.isIntersecting)) {
                trigger();
                observer?.disconnect();
              }
            },
            { threshold: 0.04, rootMargin: '0px 0px -20px 0px' }
          )
        : null;

    observer?.observe(sec);

    return () => {
      observer?.disconnect();
      animations.forEach((a) => a.cancel());
      if (cleanupStrip) cleanupStrip();
      triggeredRef.current = false;
    };
  }, []);

  // Parallaxe douce synchronisée au scroll sur desktop (propriété CSS `translate` indépendante)
  useEffect(() => {
    if (isMobile || prefersReducedMotion()) return;
    let rafId = 0;

    const updateParallax = () => {
      rafId = 0;
      const sec = sectionRef.current;
      if (!sec) return;
      const rect = sec.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      if (rect.bottom < 0 || rect.top > vh) return;

      // progress ∈ [-1, 1] autour du centre de la section
      const centerOffset = (rect.top + rect.height / 2 - vh / 2) / (vh / 2 + rect.height / 2);
      const clamped = Math.max(-1, Math.min(1, centerOffset));

      if (leftCardRef.current) {
        leftCardRef.current.style.translate = `0px ${(clamped * 18).toFixed(1)}px`;
      }
      if (rightCardRef.current) {
        rightCardRef.current.style.translate = `0px ${(-clamped * 18).toFixed(1)}px`;
      }
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateParallax);
      }
    };

    updateParallax();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
      if (leftCardRef.current) leftCardRef.current.style.translate = '';
      if (rightCardRef.current) rightCardRef.current.style.translate = '';
    };
  }, [isMobile]);

  return (
    <section
      id="section-collage"
      ref={sectionRef}
      aria-label="Sélection de montres sur pierre"
      className="relative w-full"
      style={{
        height: isMobile ? 'calc(700 * var(--u))' : 'clamp(590px, 94svh, 780px)',
      }}
    >
      <div
        ref={frameRef}
        className="relative h-full w-full overflow-hidden bg-[#17191F]"
      >
        <div className="relative mx-auto h-full w-full">
          {/* Left Card: Tissot PRX Bleu Glacier sur pierre */}
          <button
            ref={leftCardRef}
            type="button"
            onClick={() => leftWatch && onSelectWatch(leftWatch)}
            aria-label={`Découvrir ${leftWatch?.name || 'Tissot PRX Powermatic 80 Bleu Glacier'}`}
            className="hidden-until-animated group absolute overflow-hidden cursor-pointer will-change-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
            style={{
              left: isMobile ? 'calc(14 * var(--u))' : '5.5%',
              top: isMobile ? 'calc(142 * var(--u))' : '14%',
              width: isMobile ? 'calc(108 * var(--u))' : 'clamp(145px, 16.5vw, 220px)',
              height: isMobile ? 'calc(160 * var(--u))' : 'clamp(195px, 22vw, 290px)',
              borderRadius: isMobile ? '12px' : '16px',
              zIndex: 1,
              backgroundColor: '#252932',
            }}
          >
            <img
              src={tissotStoneImg}
              alt="Tissot PRX Powermatic 80 cadran bleu glacier posée sur pierre"
              loading="lazy"
              className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-105"
              style={{ objectPosition: '50% 48%' }}
            />
          </button>

          {/* Outlined Giant Word CALIBRE */}
          <div
            ref={wordRef}
            aria-hidden="true"
            className="hidden-until-animated calibre-outline pointer-events-none absolute whitespace-nowrap"
            style={{
              left: isMobile ? '9px' : '18px',
              top: isMobile ? 'calc(302 * var(--u))' : '33%',
              fontSize: isMobile ? 'calc(72 * var(--u))' : 'clamp(120px, 18.5vw, 260px)',
              fontWeight: 500,
              lineHeight: 1,
              WebkitTextStroke: '1.4px #353B48',
              zIndex: 2,
            }}
          >
            {OUTLINED_WORD}
          </div>

          {/* Right Card: Omega Speedmaster Moonwatch sur pierre */}
          <button
            ref={rightCardRef}
            type="button"
            onClick={() => rightWatch && onSelectWatch(rightWatch)}
            aria-label={`Découvrir ${rightWatch?.name || 'Omega Speedmaster Moonwatch Professional'}`}
            className="hidden-until-animated group absolute overflow-hidden cursor-pointer will-change-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
            style={{
              left: isMobile ? 'calc(24 * var(--u))' : 'auto',
              right: isMobile ? 'auto' : '5.5%',
              top: isMobile ? 'calc(476 * var(--u))' : '43%',
              width: isMobile ? 'calc(124 * var(--u))' : 'clamp(145px, 16vw, 214px)',
              height: isMobile ? 'calc(164 * var(--u))' : 'clamp(195px, 21.5vw, 282px)',
              borderRadius: isMobile ? '12px' : '16px',
              zIndex: 1,
              backgroundColor: '#252932',
            }}
          >
            <img
              src={omegaStoneImg}
              alt="Omega Speedmaster Moonwatch Professional posée sur pierre"
              loading="lazy"
              className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-105"
              style={{ objectPosition: '50% 48%' }}
            />
          </button>

          {/* Center Card: Rolex Submariner Lunette Verte sur pierre */}
          <button
            type="button"
            onClick={() => centerWatch && onSelectWatch(centerWatch)}
            aria-label={`Découvrir ${centerWatch?.name || 'Rolex Submariner Date Lunette Verte'}`}
            className="group absolute overflow-hidden cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
            style={{
              left: isMobile ? 'calc(130 * var(--u))' : '50%',
              transform: isMobile ? 'none' : 'translateX(-50%)',
              top: isMobile ? 'calc(180 * var(--u))' : '11%',
              width: isMobile ? 'calc(224 * var(--u))' : 'clamp(245px, 26.5vw, 370px)',
              height: isMobile ? 'calc(314 * var(--u))' : 'min(76%, clamp(340px, 36vw, 500px))',
              borderRadius: isMobile ? '18px' : '24px',
              zIndex: 3,
              background: 'linear-gradient(180deg, #2B313D 0%, #1F232C 100%)',
            }}
          >
            <div ref={centerPhotoRef} className="w-full h-full" style={{ opacity: 0 }}>
              <img
                src={rolexStoneImg}
                alt="Rolex Submariner Date lunette verte posée sur pierre"
                loading="lazy"
                className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                style={{ objectPosition: '50% 48%' }}
              />
            </div>
          </button>

          {/* Top-Right Paragraph */}
          <p
            ref={topParaRef}
            className="hidden-until-animated absolute"
            style={{
              left: isMobile ? 'calc(16 * var(--u))' : 'auto',
              right: isMobile ? 'auto' : '5.5%',
              top: isMobile ? 'calc(24 * var(--u))' : '13%',
              width: isMobile ? 'calc(300 * var(--u))' : 'clamp(190px, 20vw, 250px)',
              fontSize: isMobile ? '13px' : 'clamp(12.5px, calc(13.5 * var(--u)), 14.5px)',
              lineHeight: 1.5,
              color: '#C9D2DF',
              zIndex: 4,
            }}
          >
            Rolex, Tissot, Omega et plus de 30 marques iconiques : des finitions choisies avec soin
            et vérifiées avant chaque remise.
          </p>

          {/* Bottom-Left Paragraph */}
          <p
            ref={botParaRef}
            className="hidden-until-animated absolute"
            style={{
              left: isMobile ? 'calc(172 * var(--u))' : '5.5%',
              top: isMobile ? 'calc(536 * var(--u))' : 'auto',
              bottom: isMobile ? 'auto' : '12%',
              width: isMobile ? 'calc(180 * var(--u))' : 'clamp(180px, 18vw, 225px)',
              fontSize: isMobile ? '13px' : 'clamp(12.5px, calc(13.5 * var(--u)), 14.5px)',
              lineHeight: 1.5,
              color: '#C9D2DF',
              zIndex: 4,
            }}
          >
            Disponibles à Cotonou et livrées rapidement partout au Bénin.
          </p>
        </div>
      </div>
    </section>
  );
};
