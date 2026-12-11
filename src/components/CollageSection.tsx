import React, { useEffect, useRef } from 'react';
import { WATCH_IMAGES, WatchProduct, WATCHES } from '../data/watches';
import { fadeInEl, prefersReducedMotion, runStripReveal } from '../utils/motion';

interface CollageSectionProps {
  onSelectWatch: (watch: WatchProduct) => void;
  isMobile: boolean;
}

const OUTLINED_WORD = 'CALIBRE';

export const CollageSection: React.FC<CollageSectionProps> = ({ onSelectWatch, isMobile }) => {
  const sectionRef = useRef<HTMLElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const leftCardRef = useRef<HTMLButtonElement>(null);
  const rightCardRef = useRef<HTMLButtonElement>(null);
  const wordRef = useRef<HTMLDivElement>(null);
  const topParaRef = useRef<HTMLParagraphElement>(null);
  const botParaRef = useRef<HTMLParagraphElement>(null);
  const centerPhotoRef = useRef<HTMLDivElement>(null);
  const triggeredRef = useRef(false);

  const leftWatch = WATCHES[4]; // Terra Titane
  const centerWatch = WATCHES[1]; // Vesper Émeraude
  const rightWatch = WATCHES[2]; // Krona Chronographe

  // Fit CALIBRE letter-spacing dynamically to the actual panel width (works cleanly on 1200px, tablet, and 390px mobile)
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
        centerPhotoRef.current.style.maskImage = '';
        centerPhotoRef.current.style.webkitMaskImage = '';
      }
    };

    if (prefersReducedMotion()) {
      triggeredRef.current = true;
      revealAllInstant();
      return;
    }

    let stopStrip = () => {};

    const trigger = () => {
      if (triggeredRef.current) return;
      triggeredRef.current = true;

      const u = isMobile
        ? window.innerWidth / 390
        : window.innerWidth < 1024
        ? Math.min(window.innerWidth / 900, window.innerHeight / 820)
        : Math.min(window.innerWidth / 1200, window.innerHeight / 800);
      stopStrip = runStripReveal(centerPhotoRef.current, {
        duration: 470,
        pitchPx: 36 * u,
        phasePx: 0,
        bezier: [0.3, 0, 0.2, 1],
      });

      const easing = 'cubic-bezier(.45,0,.35,1)';
      fadeInEl(leftCardRef.current, 500, 0, easing);
      fadeInEl(rightCardRef.current, 500, 0, easing);
      fadeInEl(wordRef.current, 500, 0, easing);
      fadeInEl(topParaRef.current, 500, 0, easing);
      fadeInEl(botParaRef.current, 500, 0, easing);
    };

    const checkTrigger = () => {
      if (triggeredRef.current) return;
      const sec = sectionRef.current;
      if (!sec) return;
      const rect = sec.getBoundingClientRect();
      const vh = window.innerHeight;
      const settled = rect.top <= vh * 0.22 && rect.bottom >= vh * 0.28;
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
      stopStrip();
    };
  }, [isMobile]);

  return (
    <section
      id="section-collage"
      ref={sectionRef}
      aria-label="Architecture du calibre"
      className="relative w-full"
      style={{
        height: isMobile ? 'calc(704 * var(--u))' : 'max(580px, calc(768 * var(--u)))',
      }}
    >
      <div
        ref={frameRef}
        className="relative h-full w-full overflow-hidden bg-[#17191F]"
      >
        <div className="relative mx-auto h-full w-full">
          {/* Left Card: Terracotta Field Titanium */}
          <button
            ref={leftCardRef}
            type="button"
            onClick={() => onSelectWatch(leftWatch)}
            aria-label={`Découvrir ${leftWatch.name}`}
            className="hidden-until-animated group absolute overflow-hidden cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16181D]"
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
              src={WATCH_IMAGES.terracottaField}
              alt="Terra Titane cadran Terre de Sienne"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover transition-transform duration-200 ease-out group-hover:scale-105"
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

          {/* Right Card: Burgundy Chronograph */}
          <button
            ref={rightCardRef}
            type="button"
            onClick={() => onSelectWatch(rightWatch)}
            aria-label={`Découvrir ${rightWatch.name}`}
            className="hidden-until-animated group absolute overflow-hidden cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16181D]"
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
              src={WATCH_IMAGES.burgundyChrono}
              alt="Krona Chronographe cadran Rubis Bordeaux"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover transition-transform duration-200 ease-out group-hover:scale-105"
              style={{ objectPosition: '50% 48%' }}
            />
          </button>

          {/* Center Card: Emerald Dress Watch */}
          <button
            type="button"
            onClick={() => onSelectWatch(centerWatch)}
            aria-label={`Découvrir ${centerWatch.name}`}
            className="group absolute overflow-hidden cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16181D]"
            style={{
              left: isMobile ? 'calc(130 * var(--u))' : '50%',
              transform: isMobile ? 'none' : 'translateX(-50%)',
              top: isMobile ? 'calc(180 * var(--u))' : '14%',
              width: isMobile ? 'calc(224 * var(--u))' : 'clamp(245px, 26.5vw, 370px)',
              height: isMobile ? 'calc(314 * var(--u))' : 'clamp(345px, 37.5vw, 520px)',
              borderRadius: isMobile ? '18px' : '24px',
              zIndex: 3,
              background: 'linear-gradient(180deg, #2B313D 0%, #1F232C 100%)',
            }}
          >
            <div ref={centerPhotoRef} className="w-full h-full" style={{ opacity: 0 }}>
              <img
                src={WATCH_IMAGES.emeraldDress}
                alt="Vesper Automatique cadran Vert Émeraude"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover transition-transform duration-200 ease-out group-hover:scale-[1.03]"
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
            Vert forêt, rubis bordeaux ou bleu glacier : chaque cadran soleillé est verni en dix
            couches pour capter la moindre nuance de lumière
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
            Boîtiers acier 904L et titane grade 5 — pensés pour accompagner chaque moment.
          </p>
        </div>
      </div>
    </section>
  );
};
