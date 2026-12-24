import React from 'react';
import { CheckCircle2, Star } from 'lucide-react';
import { buildDefaultWhatsAppUrl } from '../services/orders';
import { useRevealOnScroll } from '../utils/reveal';

interface TestimonialsSectionProps {
  isMobile: boolean;
}

const REVIEWS = [
  {
    name: 'Kévin A.',
    city: 'Cotonou · Cadjèhoun',
    watch: 'Tissot PRX Bleu Glacier',
    quote:
      'Reçue le jour même à Cadjèhoun. Bruno m’a d’abord envoyé une vidéo sur WhatsApp pour valider la couleur, exactement conforme à l’arrivée.',
  },
  {
    name: 'Mireille D.',
    city: 'Abomey-Calavi',
    watch: 'Cartier Tank Must',
    quote:
      'Très belle finition pour offrir en cadeau. Communication simple, livraison ponctuelle et prix clair en FCFA sans surprise.',
  },
  {
    name: 'Rodrigue H.',
    city: 'Porto-Novo',
    watch: 'G-Shock GA-2100',
    quote:
      'Commandée le matin et reçue le lendemain à Porto-Novo. Boîtier bien emballé et montre déjà réglée à l’heure.',
  },
  {
    name: 'Sébastien K.',
    city: 'Parakou',
    watch: 'Orient Bambino',
    quote:
      'J’hésitais sur la taille du cadran, Bruno m’a conseillé sur WhatsApp et l’expédition vers Parakou s’est faite sans aucun souci.',
  },
];

export const TestimonialsSection: React.FC<TestimonialsSectionProps> = () => {
  const { ref, visible } = useRevealOnScroll<HTMLElement>(0.1);

  return (
    <section
      ref={ref}
      aria-label="Avis de nos clients au Bénin"
      className="w-full py-14 sm:py-12 lg:py-14"
    >
      <div className="mx-auto max-w-[1320px] px-5 sm:px-10 lg:px-14">
        <div
          className={`reveal-up flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between ${
            visible ? 'is-visible' : ''
          }`}
        >
          <div className="max-w-xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#343C5C]">
              Retours clients · Cotonou &amp; Bénin
            </p>
            <h2 className="font-display mt-3 text-3xl sm:text-5xl font-semibold tracking-tight text-[#16181D] leading-[1.04]">
              Ils portent déjà leur montre{' '}
              <span className="italic font-normal">Bruno's Watch</span>
            </h2>
          </div>

          <a
            href={buildDefaultWhatsAppUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex self-start sm:self-auto items-center gap-2 rounded-full border border-[#C7CED8] bg-white px-5 py-3 text-xs font-medium text-[#16181D] transition hover:border-[#181B22]"
          >
            <svg
              viewBox="0 0 32 32"
              fill="currentColor"
              className="h-4 w-4 text-[#1F7A4D]"
              aria-hidden="true"
            >
              <path d="M16.002 3.2c-7.058 0-12.8 5.741-12.8 12.8 0 2.257.59 4.46 1.71 6.398L3.2 28.8l6.587-1.727a12.74 12.74 0 0 0 6.215 1.61h.005c7.056 0 12.793-5.74 12.793-12.8 0-3.418-1.331-6.632-3.748-9.05A12.716 12.716 0 0 0 16.002 3.2Zm0 23.32h-.004a10.58 10.58 0 0 1-5.402-1.48l-.388-.23-3.909 1.025 1.044-3.81-.252-.402a10.556 10.556 0 0 1-1.622-5.622c0-5.843 4.754-10.597 10.601-10.597 2.831 0 5.492 1.104 7.493 3.106a10.533 10.533 0 0 1 3.102 7.494c0 5.844-4.754 10.598-10.661 10.598Zm5.814-7.937c-.318-.16-1.886-.931-2.178-1.037-.292-.106-.505-.16-.717.16-.213.318-.824 1.037-1.01 1.25-.186.213-.372.24-.69.08-.319-.16-1.346-.496-2.564-1.582-.948-.845-1.588-1.89-1.774-2.208-.186-.319-.02-.491.14-.65.143-.142.318-.372.478-.558.16-.186.213-.319.319-.531.106-.213.053-.399-.027-.558-.08-.16-.717-1.729-.983-2.367-.259-.622-.522-.537-.717-.547l-.611-.011c-.213 0-.558.08-.85.399-.292.318-1.116 1.09-1.116 2.658 0 1.568 1.143 3.083 1.302 3.296.16.213 2.249 3.434 5.448 4.815.761.329 1.355.525 1.818.672.764.243 1.46.209 2.01.126.613-.092 1.886-.771 2.152-1.515.266-.744.266-1.382.186-1.515-.08-.133-.292-.213-.611-.372Z" />
            </svg>
            Demander une vidéo sur WhatsApp
          </a>
        </div>

        <div className="mt-8 sm:mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-4">
          {REVIEWS.map((review, idx) => (
            <article
              key={review.name}
              style={{ '--reveal-delay': `${80 + idx * 75}ms` } as React.CSSProperties}
              className={`reveal-up flex flex-col justify-between rounded-3xl border border-[#DFE4EC] bg-white p-6 sm:p-7 shadow-[0_12px_30px_-24px_rgba(22,24,29,0.22)] hover:-translate-y-1 transition-all duration-300 ${
                visible ? 'is-visible' : ''
              }`}
            >
              <div>
                <div className="flex items-center gap-1 text-[#D4A024]" aria-label="5 étoiles sur 5">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                  ))}
                </div>
                <p className="mt-5 text-[13.5px] leading-7 text-[#464D5B]">
                  « {review.quote} »
                </p>
              </div>

              <div className="mt-7 border-t border-[#ECEFF4] pt-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#16181D]">{review.name}</span>
                  <span className="inline-flex items-center gap-1 text-[10.5px] font-medium text-emerald-700">
                    <CheckCircle2 className="h-3 w-3" />
                    Vérifié
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-[#5F6572]">
                  {review.city} · {review.watch}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};
