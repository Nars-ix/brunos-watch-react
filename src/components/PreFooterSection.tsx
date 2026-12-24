import React from 'react';
import { ArrowRight, ShieldCheck, Truck } from 'lucide-react';
import { useRevealOnScroll } from '../utils/reveal';

interface PreFooterSectionProps {
  onOpenBoutique: () => void;
  isMobile: boolean;
}

export const PreFooterSection: React.FC<PreFooterSectionProps> = ({
  onOpenBoutique,
  isMobile,
}) => {
  const { ref, visible } = useRevealOnScroll<HTMLElement>(0.1);

  return (
    <section
      ref={ref}
      aria-label="Découvrir la collection"
      className="w-full"
      style={{
        paddingTop: isMobile ? 0 : 'calc(16 * var(--u))',
      }}
    >
      <div
        className={`reveal-up relative overflow-hidden rounded-none bg-[#12151C] md:rounded-[40px] md:bg-[var(--panel)] ${
          visible ? 'is-visible' : ''
        }`}
        style={{
          margin: isMobile ? 0 : '0 calc(16 * var(--u))',
        }}
      >
        {/* Image pour ordinateur (à droite — inchangée) */}
        <div className="pointer-events-none absolute inset-y-0 right-0 hidden w-[58%] md:block">
          <img
            src="/assets/img/modern-watch-desktop.png"
            alt="Montre moderne"
            width={1000}
            height={900}
            loading="lazy"
            className="h-full w-full object-cover object-center"
          />
          <div className="absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-[var(--panel)] to-transparent" />
        </div>

        {/* Version Mobile : design éditorial plein écran (70svh) */}
        <div className="relative flex min-h-[70svh] flex-col justify-between p-6 pb-8 md:hidden">
          <div className="pointer-events-none absolute inset-0">
            <img
              src="/assets/img/modern-watch-mobile.webp"
              alt=""
              aria-hidden="true"
              width={800}
              height={1000}
              loading="lazy"
              className="h-full w-full object-cover object-top scale-[1.02]"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-[#0E1117]/60 via-[#0E1117]/25 to-[#0E1117]/95" />
          </div>

          {/* Badge supérieur mobile */}
          <div className="relative z-10 flex items-center justify-between">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-[10.5px] font-medium uppercase tracking-[0.2em] text-white/95 backdrop-blur-md">
              <span className="h-1.5 w-1.5 rounded-full bg-[#D4A024]" />
              Collection · Cotonou
            </span>
          </div>

          {/* Bloc éditorial inférieur mobile */}
          <div className="relative z-10 mt-auto pt-24 text-white">
            <div className="h-px w-12 bg-white/35 mb-4" aria-hidden="true" />
            <h2 className="font-display text-[36px] font-medium leading-[0.98] tracking-[-0.02em]">
              Des montres modernes pour chaque{' '}
              <span className="italic font-normal text-white/90">occasion</span>
            </h2>
            <p className="mt-3.5 max-w-[34ch] text-[14px] leading-[1.65] text-white/75">
              Du bureau à vos soirées, une montre qui s’adapte. Finitions soignées et prix clairs en
              FCFA.
            </p>

            <button
              type="button"
              onClick={onOpenBoutique}
              className="mt-6 flex w-full items-center justify-center gap-2.5 rounded-full bg-white px-6 py-4 text-[13.5px] font-semibold uppercase tracking-[0.06em] text-[#16181D] shadow-lg transition active:scale-[0.98] cursor-pointer"
            >
              <span>Explorer la collection</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>

            <div className="mt-5 flex items-center justify-between gap-3 border-t border-white/15 pt-4 text-[11px] text-white/75">
              <span className="inline-flex items-center gap-1.5">
                <Truck className="h-3.5 w-3.5 text-white/90" aria-hidden="true" />
                Livraison 24h Cotonou
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5 text-white/90" aria-hidden="true" />
                Contrôlée avant remise
              </span>
            </div>
          </div>
        </div>

        {/* Version Desktop (inchangée) */}
        <div className="relative z-10 hidden min-h-[580px] items-center p-16 md:flex">
          <div className="max-w-[460px] text-[var(--ink)]">
            <h2 className="font-display text-[56px] leading-[0.95] tracking-[-0.02em]">
              Des montres modernes pour chaque occasion
            </h2>
            <p className="mt-5 max-w-[36ch] text-[15px] leading-[1.7] text-[var(--muted)]">
              Du bureau à vos soirées, une montre qui s'adapte. Cadran sobre, finition soignée, élégance discrète.
            </p>
            <button
              type="button"
              onClick={onOpenBoutique}
              className="mt-8 inline-flex h-[52px] items-center rounded-full bg-[var(--pill)] px-7 text-[15px] font-medium text-white transition hover:opacity-90 cursor-pointer"
            >
              Explorer la collection
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
