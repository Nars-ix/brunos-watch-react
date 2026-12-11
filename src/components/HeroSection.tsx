import React, { useEffect, useRef } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { WATCH_IMAGES, WatchProduct, WATCHES } from '../data/watches';
import { fadeInEl, prefersReducedMotion, runLetterWipe, runStripReveal } from '../utils/motion';
import { StencilText } from './StencilText';
import { TopNavbar } from './TopNavbar';

interface HeroSectionProps {
  cartCount: number;
  onGoHome: () => void;
  onOpenCart: () => void;
  onOpenAtelier: () => void;
  onOpenAtouts: () => void;
  onOpenContact: () => void;
  onSelectWatch: (watch: WatchProduct) => void;
  onOpenBoutique: (searchQuery?: string) => void;
  onOpenMobileMenu: () => void;
  bagButtonRef?: React.RefObject<HTMLButtonElement | null>;
  isMobile: boolean;
}

const LINE_1 = 'MAÎTRISEZ CHAQUE INSTANT';
const LINE_2_PREFIX = 'CHAQUE ';
const LINE_2_STENCIL = 'CALIBRE!';

export const HeroSection: React.FC<HeroSectionProps> = ({
  cartCount,
  onGoHome,
  onOpenCart,
  onOpenAtelier,
  onOpenAtouts,
  onOpenContact,
  onSelectWatch,
  onOpenBoutique,
  onOpenMobileMenu,
  bagButtonRef,
  isMobile,
}) => {
  const heroWatch = WATCHES[0];
  const leftNavRef = useRef<HTMLElement>(null);
  const rightNavRef = useRef<HTMLElement>(null);
  const raysRef = useRef<SVGSVGElement>(null);
  const watchWrapRef = useRef<HTMLDivElement>(null);
  const ctasRef = useRef<HTMLDivElement>(null);
  const avatarsRef = useRef<HTMLDivElement>(null);
  const copyRef = useRef<HTMLParagraphElement>(null);
  const videoCardRef = useRef<HTMLButtonElement>(null);

  const line1CharsRef = useRef<(HTMLSpanElement | null)[]>([]);
  const line2PrefixCharsRef = useRef<(HTMLSpanElement | null)[]>([]);
  const line2StencilCharsRef = useRef<(HTMLSpanElement | null)[]>([]);
  const hasPlayedRef = useRef(false);

  useEffect(() => {
    if (hasPlayedRef.current) return;
    hasPlayedRef.current = true;

    const reduced = prefersReducedMotion();
    const allHiddenEls = [
      leftNavRef.current,
      rightNavRef.current,
      raysRef.current,
      ctasRef.current,
      avatarsRef.current,
      copyRef.current,
      videoCardRef.current,
    ];

    if (reduced) {
      allHiddenEls.forEach((el) => {
        if (el) {
          el.classList.remove('hidden-until-animated');
          el.style.opacity = '1';
        }
      });
      if (watchWrapRef.current) {
        watchWrapRef.current.style.opacity = '1';
        watchWrapRef.current.style.transform = 'translateY(0)';
      }
      return;
    }

    const failsafe = window.setTimeout(() => {
      allHiddenEls.forEach((el) => {
        if (el) {
          el.classList.remove('hidden-until-animated');
          el.style.opacity = '1';
        }
      });
      if (watchWrapRef.current) {
        watchWrapRef.current.style.opacity = '1';
        watchWrapRef.current.style.transform = 'translateY(0)';
      }
      [...line1CharsRef.current, ...line2PrefixCharsRef.current, ...line2StencilCharsRef.current].forEach(
        (c) => {
          if (c) {
            c.classList.remove('wipe-char-pending');
            c.style.opacity = '1';
            c.style.clipPath = 'inset(0 0 0 0)';
          }
        }
      );
    }, 6000);

    const waitImage = new Promise<void>((resolve) => {
      const img = new Image();
      img.src = WATCH_IMAGES.cobaltSkeleton;
      if (img.complete) {
        resolve();
        return;
      }
      const maxWait = window.setTimeout(resolve, 4000);
      img.onload = () => {
        clearTimeout(maxWait);
        if (img.decode) {
          img.decode().then(resolve).catch(resolve);
        } else {
          resolve();
        }
      };
      img.onerror = () => {
        clearTimeout(maxWait);
        resolve();
      };
    });

    const waitFonts = document.fonts ? document.fonts.ready : Promise.resolve();
    const timers: number[] = [];
    let stopStrip = () => {};

    Promise.all([waitImage, waitFonts]).then(() => {
      clearTimeout(failsafe);

      const u = isMobile
        ? window.innerWidth / 390
        : window.innerWidth < 1024
        ? Math.min(window.innerWidth / 900, window.innerHeight / 820)
        : Math.min(window.innerWidth / 1200, window.innerHeight / 800);
      const startY = isMobile ? -32 * u : -54 * u;
      const pitch = (isMobile ? 46 : 68) * u;
      const phase = (isMobile ? 78 : 84) * u;

      fadeInEl(leftNavRef.current, 550, 0);
      fadeInEl(rightNavRef.current, 550, 0);

      if (watchWrapRef.current) {
        watchWrapRef.current.style.transform = `translateY(${startY.toFixed(1)}px)`;
        stopStrip = runStripReveal(watchWrapRef.current, {
          duration: 620,
          pitchPx: pitch,
          phasePx: phase,
          bezier: [0.3, 0, 0.2, 1],
        });
      }

      timers.push(
        window.setTimeout(() => {
          if (watchWrapRef.current) {
            watchWrapRef.current.animate(
              [{ transform: `translateY(${startY.toFixed(1)}px)` }, { transform: 'translateY(0px)' }],
              {
                duration: 600,
                easing: 'cubic-bezier(.3,0,.15,1)',
                fill: 'both',
              }
            );
          }
        }, 900)
      );

      timers.push(window.setTimeout(() => fadeInEl(raysRef.current as unknown as HTMLElement, 600, 0), 960));
      timers.push(window.setTimeout(() => fadeInEl(videoCardRef.current, 550, 0), 1000));
      timers.push(
        window.setTimeout(() => {
          fadeInEl(avatarsRef.current, 350, 0);
          fadeInEl(copyRef.current, 350, 0);
        }, 1080)
      );
      timers.push(window.setTimeout(() => fadeInEl(ctasRef.current, 500, 0), 1160));
      timers.push(
        window.setTimeout(() => {
          runLetterWipe(line1CharsRef.current, 18, 0);
        }, 1300)
      );
      timers.push(
        window.setTimeout(() => {
          const line2Chars = [...line2PrefixCharsRef.current, ...line2StencilCharsRef.current];
          runLetterWipe(line2Chars, 36, 0);
        }, 1340)
      );
    });

    return () => {
      clearTimeout(failsafe);
      timers.forEach((t) => clearTimeout(t));
      stopStrip();
    };
  }, [isMobile]);

  const panelHeight = isMobile ? 'max(calc(720 * var(--u)), 94svh)' : 'max(580px, calc(768 * var(--u)))';

  return (
    <section
      className="relative w-full"
      style={{
        height: isMobile ? 'max(calc(728 * var(--u)), 95svh)' : 'max(596px, calc(800 * var(--u)))',
        paddingTop: isMobile ? 'calc(8 * var(--u))' : 'calc(16 * var(--u))',
      }}
    >
      <div
        className="relative overflow-hidden"
        style={{
          margin: isMobile ? '0 calc(8 * var(--u))' : '0 calc(16 * var(--u))',
          height: panelHeight,
          borderRadius: isMobile ? 'calc(24 * var(--u))' : 'calc(32 * var(--u))',
          background: 'linear-gradient(180deg, var(--sky-top) 0%, var(--sky-mid) 45%, var(--sky-bot) 100%)',
        }}
      >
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
          leftNavRef={leftNavRef}
          rightNavRef={rightNavRef}
          animateHidden={true}
        />

        {/* Six Subtle Radiating Rays */}
        <svg
          ref={raysRef}
          viewBox="0 0 1200 768"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="hidden-until-animated pointer-events-none absolute inset-0 w-full h-full z-[1]"
        >
          <g stroke="white" strokeOpacity="0.82" strokeWidth="1.15">
            <line vectorEffect="non-scaling-stroke" x1="600" y1="510" x2="0" y2="250" />
            <line vectorEffect="non-scaling-stroke" x1="600" y1="510" x2="0" y2="410" />
            <line vectorEffect="non-scaling-stroke" x1="600" y1="510" x2="80" y2="768" />
            <line vectorEffect="non-scaling-stroke" x1="600" y1="510" x2="1200" y2="250" />
            <line vectorEffect="non-scaling-stroke" x1="600" y1="510" x2="1200" y2="410" />
            <line vectorEffect="non-scaling-stroke" x1="600" y1="510" x2="1120" y2="768" />
          </g>
        </svg>

        {/* Hero Headline (Cormorant Garamond, calibrated for 1200px default desktop, tablet & mobile) */}
        <h1
          className="font-display absolute left-0 right-0 z-[4] text-center uppercase select-none px-4"
          style={{
            top: isMobile ? 'calc(114 * var(--u))' : 'clamp(92px, calc(114 * var(--u)), 132px)',
            fontSize: isMobile ? 'calc(25 * var(--u))' : 'clamp(34px, calc(56 * var(--u)), 64px)',
            lineHeight: 0.94,
            fontWeight: 600,
            letterSpacing: '-0.02em',
            color: 'var(--ink)',
          }}
        >
          <span className="block overflow-hidden whitespace-nowrap">
            {Array.from(LINE_1).map((ch, idx) => (
              <span
                key={idx}
                ref={(el) => {
                  line1CharsRef.current[idx] = el;
                }}
                className="wipe-char wipe-char-pending"
                style={ch === ' ' ? { width: '0.24em' } : undefined}
              >
                {ch === ' ' ? '\u00A0' : ch}
              </span>
            ))}
          </span>

          <span className="block overflow-hidden whitespace-nowrap">
            {Array.from(LINE_2_PREFIX).map((ch, idx) => (
              <span
                key={idx}
                ref={(el) => {
                  line2PrefixCharsRef.current[idx] = el;
                }}
                className="wipe-char wipe-char-pending"
                style={ch === ' ' ? { width: '0.24em' } : undefined}
              >
                {ch === ' ' ? '\u00A0' : ch}
              </span>
            ))}
            <StencilText
              text={LINE_2_STENCIL}
              pendingWipe
              onCharRef={(idx, el) => {
                line2StencilCharsRef.current[idx] = el;
              }}
              className="inline-block font-normal italic"
            />
          </span>
        </h1>

        {/* Hero CTA Pills */}
        <div
          ref={ctasRef}
          className="hidden-until-animated absolute left-1/2 -translate-x-1/2 z-[5] flex flex-col items-center"
          style={{
            top: isMobile ? 'calc(180 * var(--u))' : 'clamp(186px, calc(238 * var(--u)), 264px)',
            gap: isMobile ? '10px' : '0px',
          }}
        >
          <div className="flex items-center" style={{ gap: isMobile ? '8px' : '12px' }}>
            <button
              type="button"
              onClick={() => onSelectWatch(heroWatch)}
              className="flex items-center justify-center rounded-full text-white whitespace-nowrap shrink-0 cursor-pointer font-medium transition-transform duration-150 hover:scale-[1.03] active:scale-[0.98]"
              style={{
                height: isMobile ? '38px' : 'clamp(40px, calc(44 * var(--u)), 46px)',
                padding: isMobile ? '0 16px' : '0 clamp(18px, calc(24 * var(--u)), 26px)',
                backgroundColor: 'var(--pill)',
                fontSize: isMobile ? '12px' : 'clamp(12px, calc(13 * var(--u)), 14px)',
                letterSpacing: '0.04em',
              }}
            >
              DÉCOUVRIR LA PIÈCE
            </button>
            <button
              type="button"
              onClick={() => onOpenBoutique()}
              className="flex items-center justify-center rounded-full bg-white whitespace-nowrap shrink-0 cursor-pointer font-medium shadow-xs transition-transform duration-150 hover:scale-[1.03] active:scale-[0.98]"
              style={{
                height: isMobile ? '38px' : 'clamp(40px, calc(44 * var(--u)), 46px)',
                padding: isMobile ? '0 16px' : '0 clamp(18px, calc(24 * var(--u)), 26px)',
                color: 'var(--ink)',
                fontSize: isMobile ? '12px' : 'clamp(12px, calc(13 * var(--u)), 14px)',
                letterSpacing: '0.04em',
              }}
            >
              VOIR PLUS
            </button>
          </div>
          {isMobile && (
            <p
              className="text-center max-w-[260px]"
              style={{
                fontSize: '12.5px',
                lineHeight: 1.45,
                color: 'var(--muted)',
              }}
            >
              Des montres sélectionnées avec soin, disponibles à Cotonou et livrées partout au Bénin.
            </p>
          )}
        </div>

        {/* Centerpiece Hero Watch — Balanced spacing below CTAs */}
        <div
          ref={watchWrapRef}
          className="pointer-events-none absolute inset-0 z-[2] flex justify-center"
          style={{
            opacity: 0,
            transformOrigin: '50% 0',
          }}
        >
          <button
            type="button"
            onClick={() => onSelectWatch(heroWatch)}
            aria-label={`Découvrir ${heroWatch.name}`}
            className="pointer-events-auto group absolute left-1/2 -translate-x-1/2 cursor-pointer focus-visible:outline-none"
            style={{
              bottom: isMobile ? 'calc(112 * var(--u))' : 'clamp(20px, calc(26 * var(--u)), 34px)',
              width: isMobile ? 'calc(238 * var(--u))' : 'clamp(195px, calc(295 * var(--u)), 340px)',
            }}
          >
            <img
              src={WATCH_IMAGES.cobaltSkeleton}
              alt="Squelette Titane — Montre mécanique Bleu Cobalt"
              referrerPolicy="no-referrer"
              className="hero-watch-cutout w-full h-auto block transition-transform duration-200 ease-out group-hover:scale-[1.025]"
            />
          </button>
        </div>

        {/* Bottom-Left Colorway Macro Avatars */}
        <div
          ref={avatarsRef}
          className="hidden-until-animated absolute z-[5] flex items-center"
          style={{
            left: isMobile ? 'calc(14 * var(--u))' : 'clamp(20px, calc(32 * var(--uw)), 40px)',
            bottom: isMobile ? 'calc(22 * var(--u))' : 'clamp(96px, calc(114 * var(--u)), 132px)',
          }}
        >
          {[
            { src: WATCH_IMAGES.emeraldDress, pos: '50% 45%', watch: WATCHES[1], label: 'Vesper Émeraude' },
            { src: WATCH_IMAGES.burgundyChrono, pos: '50% 48%', watch: WATCHES[2], label: 'Krona Chronographe' },
            { src: WATCH_IMAGES.glacierGmt, pos: '50% 50%', watch: WATCHES[3], label: 'Méridien GMT' },
          ].map((item, i) => (
            <button
              key={i}
              type="button"
              onClick={() => onSelectWatch(item.watch)}
              aria-label={item.label}
              className="rounded-full bg-[#DCE3EC] bg-cover bg-no-repeat cursor-pointer transition-transform duration-150 hover:scale-105 hover:z-10"
              style={{
                width: isMobile ? '36px' : 'clamp(36px, calc(42 * var(--u)), 46px)',
                height: isMobile ? '36px' : 'clamp(36px, calc(42 * var(--u)), 46px)',
                border: '2px solid var(--avatar-ring)',
                marginRight: i < 2 ? '-11px' : 0,
                backgroundImage: `url(${item.src})`,
                backgroundPosition: item.pos,
              }}
            />
          ))}
        </div>

        {/* Bottom-Left Editorial Copy (Desktop & Tablet — aligned with watch base) */}
        {!isMobile && (
          <p
            ref={copyRef}
            className="hidden-until-animated absolute z-[5]"
            style={{
              left: 'clamp(20px, calc(32 * var(--uw)), 40px)',
              bottom: 'clamp(20px, calc(28 * var(--u)), 36px)',
              width: 'clamp(210px, calc(260 * var(--u)), 280px)',
              fontSize: 'clamp(12px, calc(13.5 * var(--u)), 14px)',
              lineHeight: 1.5,
              color: 'var(--muted)',
            }}
          >
            Des cadrans soleillés et boîtiers choisis avec soin, disponibles à Cotonou et livrés partout au Bénin.
          </p>
        )}

        {/* Bottom-Right Calibre & Finition Card (replaces video Play simulation) */}
        <button
          ref={videoCardRef}
          type="button"
          onClick={onOpenAtelier}
          aria-label="Découvrir les détails du calibre"
          className="hidden-until-animated group absolute z-[5] overflow-hidden cursor-pointer focus-visible:outline-none shadow-sm border border-white/60 text-left"
          style={{
            right: isMobile ? 'calc(12 * var(--u))' : 'clamp(20px, calc(32 * var(--uw)), 40px)',
            bottom: isMobile ? 'calc(16 * var(--u))' : 'clamp(20px, calc(28 * var(--u)), 36px)',
            width: isMobile ? 'calc(132 * var(--u))' : 'clamp(178px, calc(236 * var(--u)), 260px)',
            height: isMobile ? 'calc(76 * var(--u))' : 'clamp(108px, calc(146 * var(--u)), 162px)',
            borderRadius: isMobile ? '12px' : '16px',
            backgroundColor: '#DCE3EC',
          }}
        >
          <img
            src={WATCH_IMAGES.movementRhodium}
            alt="Détail mécanique de la montre"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover transition-transform duration-200 ease-out group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#16181D]/80 via-[#16181D]/20 to-transparent" />
          <div className="absolute inset-x-2.5 bottom-2 flex items-center justify-between gap-1 text-white">
            <span className="text-[10px] sm:text-xs font-medium tracking-wide truncate">
              Détails &amp; Finitions
            </span>
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/20 backdrop-blur-sm transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
          </div>
        </button>
      </div>
    </section>
  );
};
