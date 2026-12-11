import React, { useEffect, useRef, useState } from 'react';
import { MARQUEE_LOOKS, WatchProduct, WATCHES } from '../data/watches';
import { fadeInEl, prefersReducedMotion, runLetterWipe, runStripReveal } from '../utils/motion';
import { StencilText } from './StencilText';

interface MarqueeSectionProps {
  onSelectWatch: (watch: WatchProduct) => void;
  isMobile: boolean;
}

const ROW_1_PHRASE = 'NOUVELLES PIÈCES POUR';
const ROW_2_PHRASE = 'VOTRE PROCHAIN POIGNET';
const TITLE_LINE_1 = 'AVEC LE DERNIER';
const TITLE_LINE_2_STENCIL = 'CALIBRE';
const TITLE_LINE_2_SUFFIX = ' HORLOGER';

const mod = (n: number, m: number) => ((n % m) + m) % m;

export const MarqueeSection: React.FC<MarqueeSectionProps> = ({ onSelectWatch, isMobile }) => {
  const sectionRef = useRef<HTMLElement>(null);
  const row1Ref = useRef<HTMLDivElement>(null);
  const row2Ref = useRef<HTMLDivElement>(null);
  const tagRef = useRef<HTMLSpanElement>(null);

  const title1CharsRef = useRef<(HTMLSpanElement | null)[]>([]);
  const title2StencilCharsRef = useRef<(HTMLSpanElement | null)[]>([]);
  const title2SuffixCharsRef = useRef<(HTMLSpanElement | null)[]>([]);
  const lookLayerRefs = useRef<(HTMLDivElement | null)[]>([]);

  const triggeredRef = useRef(false);
  const driftActiveRef = useRef(false);
  const driftRef = useRef(0);
  const [activeLookIdx, setActiveLookIdx] = useState(0);

  useEffect(() => {
    const reduced = prefersReducedMotion();
    if (reduced) return;

    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(64, now - lastTime);
      lastTime = now;

      const sec = sectionRef.current;
      const r1 = row1Ref.current;
      const r2 = row2Ref.current;

      if (sec && r1 && r2) {
        const u = isMobile
          ? window.innerWidth / 390
          : window.innerWidth < 1024
          ? Math.min(window.innerWidth / 900, window.innerHeight / 820)
          : Math.min(window.innerWidth / 1200, window.innerHeight / 800);
        if (driftActiveRef.current) {
          driftRef.current += 0.05 * u * dt;
        }

        const top = sec.getBoundingClientRect().top;
        const d = -top * 0.45 + driftRef.current;
        const o = -6 * u;

        const w1 = r1.scrollWidth / 6;
        const w2 = r2.scrollWidth / 6;

        if (w1 > 0) {
          const x1 = mod(d, w1) - w1 + o;
          r1.style.transform = `translate3d(${x1.toFixed(2)}px, 0, 0)`;
        }
        if (w2 > 0) {
          const x2 = o - mod(d, w2);
          r2.style.transform = `translate3d(${x2.toFixed(2)}px, 0, 0)`;
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isMobile]);

  useEffect(() => {
    const reduced = prefersReducedMotion();
    if (reduced) {
      triggeredRef.current = true;
      if (tagRef.current) {
        tagRef.current.classList.remove('hidden-until-animated');
        tagRef.current.style.opacity = '1';
      }
      [
        ...title1CharsRef.current,
        ...title2StencilCharsRef.current,
        ...title2SuffixCharsRef.current,
      ].forEach((c) => {
        if (c) {
          c.classList.remove('wipe-char-pending');
          c.style.opacity = '1';
          c.style.clipPath = 'inset(0 0 0 0)';
        }
      });
      return;
    }

    const timers: number[] = [];
    let cycleInterval: number | undefined;
    let stopCurrentStrip = () => {};
    let currentIdx = 0;

    const startCycle = () => {
      driftActiveRef.current = true;

      cycleInterval = window.setInterval(() => {
        const prevIdx = currentIdx;
        const nextIdx = (currentIdx + 1) % MARQUEE_LOOKS.length;
        const prevLayer = lookLayerRefs.current[prevIdx];
        const nextLayer = lookLayerRefs.current[nextIdx];
        if (!nextLayer) return;

        lookLayerRefs.current.forEach((layer, idx) => {
          if (layer && idx !== prevIdx && idx !== nextIdx) {
            layer.style.zIndex = '0';
            layer.style.opacity = '0';
          }
        });
        if (prevLayer) {
          prevLayer.style.zIndex = '1';
        }
        nextLayer.style.zIndex = '2';
        nextLayer.style.opacity = '1';

        const u = isMobile
          ? window.innerWidth / 390
          : window.innerWidth < 1024
          ? Math.min(window.innerWidth / 900, window.innerHeight / 820)
          : Math.min(window.innerWidth / 1200, window.innerHeight / 800);
        stopCurrentStrip = runStripReveal(nextLayer, {
          duration: 200,
          pitchPx: 34 * u,
          phasePx: 0,
          bezier: [0.3, 0, 0.3, 1],
          onDone: () => {
            if (prevLayer && prevIdx !== nextIdx) {
              prevLayer.style.opacity = '0';
              prevLayer.style.zIndex = '0';
            }
          },
        });

        currentIdx = nextIdx;
        setActiveLookIdx(nextIdx);
      }, 1270);
    };

    const trigger = () => {
      if (triggeredRef.current) return;
      triggeredRef.current = true;

      fadeInEl(tagRef.current, 150, 0);

      timers.push(
        window.setTimeout(() => {
          runLetterWipe(title1CharsRef.current, 18, 0);
        }, 150)
      );

      timers.push(
        window.setTimeout(() => {
          const line2All = [...title2StencilCharsRef.current, ...title2SuffixCharsRef.current];
          runLetterWipe(line2All, 40, 0, () => {
            timers.push(window.setTimeout(startCycle, 400));
          });
        }, 180)
      );
    };

    const checkTrigger = () => {
      if (triggeredRef.current) return;
      const sec = sectionRef.current;
      if (!sec) return;
      const rect = sec.getBoundingClientRect();
      const vh = window.innerHeight;
      const settled = rect.top <= vh * 0.2 && rect.bottom >= vh * 0.35;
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
      if (cycleInterval) clearInterval(cycleInterval);
      stopCurrentStrip();
    };
  }, [isMobile]);

  const currentLook = MARQUEE_LOOKS[activeLookIdx];
  const matchedWatch = WATCHES.find((w) => w.id === currentLook.watchId) || WATCHES[0];

  const renderMarqueeRow = (phrase: string) =>
    Array.from({ length: 6 }).map((_, repIdx) => (
      <span key={repIdx} className="inline-flex items-baseline whitespace-nowrap">
        <StencilText text={phrase} spaceWidthEm={0.45} />
        <span className="inline-block" style={{ width: '0.45em' }} aria-hidden="true">
          &nbsp;
        </span>
      </span>
    ));

  return (
    <section
      id="section-marquee"
      ref={sectionRef}
      aria-label="Nouvelles pièces horlogères"
      className="relative w-full"
      style={{
        height: isMobile ? 'calc(650 * var(--u))' : 'max(596px, calc(800 * var(--u)))',
        paddingTop: isMobile ? 'calc(8 * var(--u))' : 'calc(16 * var(--u))',
        paddingBottom: isMobile ? 'calc(8 * var(--u))' : 'calc(16 * var(--u))',
      }}
    >
      <div
        className="relative overflow-hidden"
        style={{
          margin: isMobile ? '0 calc(8 * var(--u))' : '0 calc(16 * var(--u))',
          height: isMobile ? 'calc(634 * var(--u))' : 'max(564px, calc(768 * var(--u)))',
          borderRadius: isMobile ? 'calc(24 * var(--u))' : 'calc(32 * var(--u))',
          backgroundColor: 'var(--panel2)',
        }}
      >
        {/* Marquee Row 1 */}
        <div
          ref={row1Ref}
          aria-hidden="true"
          className="font-display pointer-events-none absolute left-0 whitespace-nowrap uppercase select-none"
          style={{
            top: isMobile ? 'calc(22 * var(--u))' : 'calc(118 * var(--u))',
            zIndex: 1,
            fontSize: isMobile ? 'calc(68 * var(--u))' : 'calc(116 * var(--u))',
            lineHeight: 1,
            fontWeight: 500,
            color: 'var(--marquee-type)',
            willChange: 'transform',
          }}
        >
          {renderMarqueeRow(ROW_1_PHRASE)}
        </div>

        {/* Marquee Row 2 */}
        <div
          ref={row2Ref}
          aria-hidden="true"
          className="font-display pointer-events-none absolute left-0 whitespace-nowrap uppercase select-none"
          style={{
            top: isMobile ? 'calc(536 * var(--u))' : 'calc(540 * var(--u))',
            zIndex: 1,
            fontSize: isMobile ? 'calc(68 * var(--u))' : 'calc(116 * var(--u))',
            lineHeight: 1,
            fontWeight: 500,
            color: 'var(--marquee-type)',
            willChange: 'transform',
          }}
        >
          {renderMarqueeRow(ROW_2_PHRASE)}
        </div>

        {/* Centered Vertical Showcase Card */}
        <div
          onClick={() => onSelectWatch(matchedWatch)}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onSelectWatch(matchedWatch);
            }
          }}
          aria-label={`Inspecter ${matchedWatch.name}`}
          className="group absolute left-1/2 -translate-x-1/2 -translate-y-1/2 overflow-hidden cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16181D]"
          style={{
            top: '50%',
            width: isMobile ? 'calc(290 * var(--u))' : 'clamp(310px, calc(420 * var(--u)), 460px)',
            height: isMobile ? 'calc(404 * var(--u))' : 'clamp(435px, calc(585 * var(--u)), 640px)',
            borderRadius: isMobile ? '18px' : '24px',
            zIndex: 2,
            background: 'linear-gradient(180deg, #B5BFC9 0%, #D9DFE7 55%, #EFF2F6 100%)',
          }}
        >
          {MARQUEE_LOOKS.map((look, idx) => (
            <div
              key={look.id}
              ref={(el) => {
                lookLayerRefs.current[idx] = el;
              }}
              className="absolute inset-0"
              style={{
                opacity: idx === 0 ? 1 : 0,
                zIndex: idx === 0 ? 1 : 0,
              }}
            >
              <img
                src={look.image}
                alt={look.label}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
                style={{ objectPosition: look.focalPosition }}
              />
              <div
                className="pointer-events-none absolute inset-x-0 top-0"
                style={{
                  height: '44%',
                  background:
                    'linear-gradient(180deg, rgba(239, 242, 246, 0.88) 0%, rgba(239, 242, 246, 0.44) 60%, transparent 100%)',
                }}
              />
            </div>
          ))}

          {/* Translucent Arch Overlay */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute"
            style={{
              left: isMobile ? 'calc(10 * var(--u))' : 'calc(16 * var(--u))',
              right: isMobile ? 'calc(10 * var(--u))' : 'calc(16 * var(--u))',
              top: isMobile ? 'calc(10 * var(--u))' : 'calc(16 * var(--u))',
              height: isMobile ? 'calc(215 * var(--u))' : 'calc(360 * var(--u))',
              borderTopLeftRadius: isMobile ? 'calc(140 * var(--u))' : 'calc(235 * var(--u))',
              borderTopRightRadius: isMobile ? 'calc(140 * var(--u))' : 'calc(235 * var(--u))',
              background:
                'linear-gradient(180deg, rgba(255,255,255,0.24), rgba(255,255,255,0.10) 60%, transparent)',
              zIndex: 999,
            }}
          />

          {/* Card Head */}
          <div
            className="pointer-events-none absolute inset-x-0 flex flex-col items-center text-center"
            style={{
              top: isMobile ? 'calc(34 * var(--u))' : 'calc(59 * var(--u))',
              zIndex: 1000,
            }}
          >
            <span
              ref={tagRef}
              className="hidden-until-animated inline-flex items-center justify-center rounded-full uppercase font-medium"
              style={{
                height: isMobile ? '22px' : '25px',
                padding: '0 14px',
                backgroundColor: 'var(--pill)',
                color: '#F5F6F8',
                fontSize: isMobile ? '10px' : '11.5px',
                letterSpacing: '0.06em',
              }}
            >
              ÉDITION COULEURS
            </span>

            <h2
              className="font-display uppercase select-none"
              style={{
                marginTop: isMobile ? 'calc(9 * var(--u))' : 'calc(14 * var(--u))',
                fontSize: isMobile ? 'calc(26 * var(--u))' : 'clamp(28px, calc(42 * var(--u)), 46px)',
                lineHeight: 0.94,
                fontWeight: 600,
                letterSpacing: '-0.02em',
                color: 'var(--ink)',
              }}
            >
              <span className="block overflow-hidden whitespace-nowrap">
                {Array.from(TITLE_LINE_1).map((ch, idx) => (
                  <span
                    key={idx}
                    ref={(el) => {
                      title1CharsRef.current[idx] = el;
                    }}
                    className="wipe-char wipe-char-pending"
                    style={ch === ' ' ? { width: '0.24em' } : undefined}
                  >
                    {ch === ' ' ? '\u00A0' : ch}
                  </span>
                ))}
              </span>
              <span className="block overflow-hidden whitespace-nowrap">
                <StencilText
                  text={TITLE_LINE_2_STENCIL}
                  pendingWipe
                  onCharRef={(idx, el) => {
                    title2StencilCharsRef.current[idx] = el;
                  }}
                  className="inline-block italic font-normal"
                />
                {Array.from(TITLE_LINE_2_SUFFIX).map((ch, idx) => (
                  <span
                    key={idx}
                    ref={(el) => {
                      title2SuffixCharsRef.current[idx] = el;
                    }}
                    className="wipe-char wipe-char-pending"
                    style={ch === ' ' ? { width: '0.24em' } : undefined}
                  >
                    {ch === ' ' ? '\u00A0' : ch}
                  </span>
                ))}
              </span>
            </h2>
          </div>

          {/* Bottom Active Watch Caption */}
          <div
            className="pointer-events-none absolute bottom-4 left-4 right-4 flex items-center justify-between rounded-2xl px-4 py-2.5 text-xs"
            style={{
              zIndex: 1000,
              backgroundColor: 'rgba(247, 248, 250, 0.9)',
              backdropFilter: 'blur(8px)',
              color: 'var(--ink)',
            }}
          >
            <span className="font-display text-base font-semibold tracking-tight truncate">
              {matchedWatch.name}
            </span>
            <span className="font-medium tabular-nums shrink-0 ml-2 text-[#5F6572]">
              Découvrir →
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};
