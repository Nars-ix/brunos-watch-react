import React, { useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { WatchCategory } from '../data/watches';

interface FooterProps {
  onOpenBoutique: (category?: WatchCategory | 'Tous') => void;
  onOpenAtelier: () => void;
  onOpenLegal: (tab: 'terms' | 'privacy' | 'returns') => void;
  onGoHome: () => void;
  isMobile: boolean;
}

export const Footer: React.FC<FooterProps> = ({
  onOpenBoutique,
  onOpenAtelier,
  onOpenLegal,
  onGoHome,
  isMobile,
}) => {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail('');
  };

  return (
    <footer
      aria-label="Pied de page Bruno's Watch"
      className="w-full"
      style={{
        paddingTop: isMobile ? 'calc(8 * var(--u))' : 'calc(16 * var(--u))',
      }}
    >
      <div className="relative overflow-hidden bg-[#17191F] text-[#F5F6F8]">
        <div className="mx-auto max-w-[1320px] px-6 py-12 sm:px-10 sm:py-16 lg:px-14">
          {/* Main Columns */}
          <div className="grid grid-cols-1 gap-10 pb-10 lg:grid-cols-12">
            {/* Brand & Newsletter */}
            <div className="lg:col-span-5">
              <button
                type="button"
                onClick={onGoHome}
                className="font-display text-3xl sm:text-4xl font-semibold tracking-[0.18em] text-white cursor-pointer"
              >
                BRUNO'S WATCH
              </button>
              <p className="mt-3 max-w-sm text-sm leading-relaxed text-[#9AA1AE]">
                Haute horlogerie contemporaine. Des boîtiers en titane grade 5 et acier 904L associés
                à des cadrans soleillés aux teintes franches.
              </p>

              <form onSubmit={handleSubscribe} className="mt-6 max-w-sm">
                <label
                  htmlFor="footer-newsletter"
                  className="block text-[11px] font-medium uppercase tracking-[0.18em] text-[#C9D2DF]"
                >
                  Lettre d’atelier &amp; éditions limitées
                </label>
                {subscribed ? (
                  <div className="mt-3 inline-flex items-center gap-2 rounded-full border border-[#323846] bg-[#21252F] px-4 py-2.5 text-xs text-white">
                    <Check className="h-4 w-4 text-[#9AC4B3]" />
                    Inscription enregistrée. Bienvenue chez Bruno's Watch.
                  </div>
                ) : (
                  <div className="mt-2.5 flex items-center gap-2">
                    <input
                      id="footer-newsletter"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="votre@email.fr"
                      className="h-11 flex-1 rounded-full border border-[#323846] bg-[#21252F] px-4 text-xs text-white placeholder:text-[#7D8594] focus:outline-none focus:ring-2 focus:ring-white/40"
                    />
                    <button
                      type="submit"
                      aria-label="S'inscrire à la newsletter"
                      className="inline-flex h-11 items-center gap-1.5 rounded-full bg-white px-5 text-xs font-medium text-[#16181D] transition-transform hover:scale-[1.02] cursor-pointer shrink-0"
                    >
                      Rejoindre
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}
              </form>
            </div>

            {/* Links Grid */}
            <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-7">
              <div>
                <h4 className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#8E95A3]">
                  Collections
                </h4>
                <ul className="mt-4 space-y-2.5 text-sm text-[#D8DCE3]">
                  <li>
                    <button
                      type="button"
                      onClick={() => onOpenBoutique('Tous')}
                      className="hover:text-white transition-colors cursor-pointer"
                    >
                      Toute la boutique
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => onOpenBoutique('Automatique')}
                      className="hover:text-white transition-colors cursor-pointer"
                    >
                      Automatiques
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => onOpenBoutique('Chronographe')}
                      className="hover:text-white transition-colors cursor-pointer"
                    >
                      Chronographes
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => onOpenBoutique('Squelette')}
                      className="hover:text-white transition-colors cursor-pointer"
                    >
                      Calibres Squelettes
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => onOpenBoutique('GMT & Sport')}
                      className="hover:text-white transition-colors cursor-pointer"
                    >
                      GMT &amp; Sport
                    </button>
                  </li>
                </ul>
              </div>

              <div>
                <h4 className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#8E95A3]">
                  La Maison
                </h4>
                <ul className="mt-4 space-y-2.5 text-sm text-[#D8DCE3]">
                  <li>
                    <button
                      type="button"
                      onClick={onOpenAtelier}
                      className="hover:text-white transition-colors cursor-pointer"
                    >
                      Manufacture &amp; Calibres
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={onOpenAtelier}
                      className="hover:text-white transition-colors cursor-pointer"
                    >
                      Contrôle chronométrique
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => onOpenBoutique('Tous')}
                      className="hover:text-white transition-colors cursor-pointer"
                    >
                      Cadrans &amp; Matériaux
                    </button>
                  </li>
                </ul>
              </div>

              <div>
                <h4 className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#8E95A3]">
                  Contact &amp; Boutique
                </h4>
                <ul className="mt-4 space-y-2.5 text-sm text-[#9AA1AE]">
                  <li>Cotonou, République du Bénin</li>
                  <li>
                    <a
                      href="mailto:zomakpeezechiel@icloud.com"
                      className="text-[#D8DCE3] hover:text-white transition-colors break-all"
                    >
                      zomakpeezechiel@icloud.com
                    </a>
                  </li>
                  <li className="tabular-nums">
                    <a
                      href="tel:+2290140511967"
                      className="text-[#D8DCE3] hover:text-white transition-colors"
                    >
                      +229 01 40 51 19 67
                    </a>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          {/* Bottom Legal Row */}
          <div className="mt-10 flex flex-col gap-4 border-t border-[#2B2F3A] pt-6 text-[13px] text-[#8E95A3] md:flex-row md:items-center md:justify-between">
            <div className="flex flex-wrap gap-x-6 gap-y-2">
              <span>© 2026 Bruno's Watch. Tous droits réservés.</span>
              <button
                type="button"
                onClick={() => onOpenLegal('terms')}
                className="underline underline-offset-2 transition hover:text-white cursor-pointer"
              >
                Conditions de vente
              </button>
              <button
                type="button"
                onClick={() => onOpenLegal('privacy')}
                className="underline underline-offset-2 transition hover:text-white cursor-pointer"
              >
                Confidentialité
              </button>
              <button
                type="button"
                onClick={() => onOpenLegal('returns')}
                className="underline underline-offset-2 transition hover:text-white cursor-pointer"
              >
                Retours et remboursements
              </button>
            </div>
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="self-start transition hover:text-white md:self-auto cursor-pointer"
            >
              Retour en haut ↑
            </button>
          </div>
        </div>

        {/* Signature géante décorative */}
        <p
          aria-hidden="true"
          className="font-display -mb-[2vw] mt-6 select-none whitespace-nowrap text-center text-[13.5vw] font-light leading-[0.78] tracking-[-0.04em] text-white/90 pointer-events-none"
        >
          Bruno's Watch
        </p>
      </div>
    </footer>
  );
};
