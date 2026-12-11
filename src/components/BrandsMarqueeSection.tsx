import React from 'react';
import { ALL_BRANDS, BRAND_ROWS } from '../data/brands';

interface BrandsMarqueeSectionProps {
  isMobile: boolean;
}

export const BrandsMarqueeSection: React.FC<BrandsMarqueeSectionProps> = ({ isMobile }) => {
  return (
    <section
      id="marques"
      aria-labelledby="marquesTitle"
      className="w-full"
      style={{
        paddingTop: isMobile ? 'calc(8 * var(--u))' : 'calc(16 * var(--u))',
      }}
    >
      <div className="overflow-hidden bg-[var(--panel2)] py-16 text-[var(--ink)] md:py-24">
        <div className="mx-auto max-w-[1440px] px-6 text-center md:px-8">
          <h2 id="marquesTitle" className="font-display text-[32px] font-medium md:text-[42px]">
            Nos marques
          </h2>
          <p className="mx-auto mt-2.5 max-w-[40ch] text-[15px] text-[var(--muted)]">
            {ALL_BRANDS.length} marques, du plus classique au plus sportif.
          </p>
        </div>

        <div id="brandsTrack" className="mtrack mt-10 flex flex-col gap-5 md:mt-12 md:gap-7">
          {BRAND_ROWS.map((row, rowIdx) => (
            <div
              key={rowIdx}
              className={`marquee ${row.reverse ? 'rev' : ''}`}
              style={{ '--dur': row.duration } as React.CSSProperties}
            >
              {/* Groupe principal */}
              <div className="marquee-group">
                {row.brands.map((brand) => (
                  <span
                    key={brand}
                    className="font-display whitespace-nowrap text-[34px] font-light leading-none tracking-[-0.02em] text-[var(--ink)] transition-colors duration-200 md:text-[60px] md:hover:text-[var(--muted)]"
                  >
                    {brand}
                  </span>
                ))}
              </div>

              {/* 3 copies supplémentaires (4 copies au total) avec aria-hidden="true" */}
              {[0, 1, 2].map((dupIdx) => (
                <div key={dupIdx} className="marquee-group marquee-dup" aria-hidden="true">
                  {row.brands.map((brand) => (
                    <span
                      key={brand}
                      className="font-display whitespace-nowrap text-[34px] font-light leading-none tracking-[-0.02em] text-[var(--ink)] transition-colors duration-200 md:text-[60px] md:hover:text-[var(--muted)]"
                    >
                      {brand}
                    </span>
                  ))}
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
