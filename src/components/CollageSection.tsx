import React, { useEffect, useMemo, useRef } from 'react';
import omegaStoneImg from '../assets/images/collage_omega_speedmaster_stone.webp';
import rolexStoneImg from '../assets/images/collage_rolex_submariner_stone.webp';
import tissotStoneImg from '../assets/images/collage_tissot_prx_stone.webp';
import { WatchProduct } from '../data/watches';
import { useDbCatalog } from '../services/catalog';
import { fadeInEl, prefersReducedMotion, runStripReveal } from '../utils/motion';
import { getWatchSlug } from '../utils/seo';

interface CollageSectionProps {
  onSelectWatch: (watch: WatchProduct) => void;
  isMobile: boolean;
}

const OUTLINED_WORD = 'CALIBRE';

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

  // Fit CALIBRE letter-spacing dynamically to the actual panel width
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
    const timers: number[] = [];

    const trigger = () => {
      if (triggeredRef.current) return;
      triggeredRef.current = true;

      if (centerPhotoRef.current) {
        cleanupStrip = runStripReveal(centerPhotoRef.current, {
          duration: 1400,
          pitchPx: 22,
        });
      }

      timers.push(
        window.setTimeout(() => {
          fadeInEl(wordRef.current, 140, 0);
        }, 420)
      );

      timers.push(
        window.setTimeout(() => {
          fadeInEl(leftCardRef.current, 260, 0);
          fadeInEl(rightCardRef.current, 260, 40);
          fadeInEl(topParaRef.current, 260, 80);
          fadeInEl(botParaRef.current, 260, 120);
        }, 560)
      );
    };

    const checkTrigger = () => {
      if (triggeredRef.current) return;
      const sec = sectionRef.current;
      if (!sec) return;
      const rect = sec.getBoundingClientRect();
      const vh = window.innerHeight;
      const settled = rect.top <= vh * 0.25 && rect.bottom >= vh * 0.35;
      const wholeOnScreen = rect.top >= 0 && rect.bottom <= vh;
      if (settled || wholeOnScreen) {
        trigger();
      }
    };

    checkTrigger();
    window.addEventListener('scroll', checkTrigger, { passive: true });
    window.addEventListener('resize', checkTrigger);

    return () => {
      window.removeEventListener('scroll', checkTrigger);
      window.removeEventListener('resize', checkTrigger);
      timers.forEach((t) => clearTimeout(t));
      if (cleanupStrip) cleanupStrip();
    };
  }, []);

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
            className="hidden-until-animated group absolute overflow-hidden cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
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
            className="hidden-until-animated group absolute overflow-hidden cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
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
