import React from 'react';

interface PreFooterSectionProps {
  onOpenBoutique: () => void;
  isMobile: boolean;
}

export const PreFooterSection: React.FC<PreFooterSectionProps> = ({
  onOpenBoutique,
  isMobile,
}) => {
  return (
    <section
      aria-label="Découvrir la collection"
      className="w-full"
      style={{
        paddingTop: isMobile ? 'calc(8 * var(--u))' : 'calc(16 * var(--u))',
      }}
    >
      <div
        className="relative overflow-hidden rounded-[32px] bg-[var(--panel)] md:rounded-[40px]"
        style={{
          margin: isMobile ? '0 calc(8 * var(--u))' : '0 calc(16 * var(--u))',
        }}
      >
        {/* Image pour ordinateur (à droite) */}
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

        {/* Image pour mobile (en arrière-plan) */}
        <div className="pointer-events-none absolute inset-0 bg-[#16181D] md:hidden">
          <img
            src="/assets/img/modern-watch-mobile.webp"
            alt=""
            aria-hidden="true"
            width={800}
            height={1000}
            loading="lazy"
            className="h-full w-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#16181D]/90 via-[#16181D]/55 to-[#16181D]/30" />
        </div>

        <div className="relative z-10 flex min-h-[500px] items-end p-7 md:min-h-[580px] md:items-center md:p-16">
          <div className="max-w-[460px] text-white md:text-[var(--ink)]">
            <h2 className="font-display text-[38px] leading-[0.95] tracking-[-0.02em] md:text-[56px]">
              Des montres modernes pour chaque occasion
            </h2>
            <p className="mt-5 max-w-[36ch] text-[15px] leading-[1.7] text-white/80 md:text-[var(--muted)]">
              Du bureau à vos soirées, une montre qui s'adapte. Cadran sobre, finition soignée, élégance discrète.
            </p>
            <button
              type="button"
              onClick={onOpenBoutique}
              className="mt-8 inline-flex h-[52px] items-center rounded-full bg-white px-7 text-[15px] font-medium text-[#16181D] transition hover:opacity-90 md:bg-[var(--pill)] md:text-white cursor-pointer"
            >
              Explorer la collection
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
