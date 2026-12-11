import React, { useEffect } from 'react';
import { ArrowRight, X } from 'lucide-react';
import { WATCH_IMAGES, WatchProduct, WATCHES } from '../data/watches';

interface AtelierModalProps {
  open: boolean;
  onClose: () => void;
  onSelectWatch: (watch: WatchProduct) => void;
}

export const AtelierModal: React.FC<AtelierModalProps> = ({ open, onClose, onSelectWatch }) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const regulatorWatch = WATCHES[6] || WATCHES[0];
  const skeletonWatch = WATCHES[0];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#16181D]/45 p-3 sm:p-6 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="atelier-title"
      onClick={onClose}
    >
      <div
        data-native-scroll="true"
        onClick={(e) => e.stopPropagation()}
        className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-[28px] bg-[#F7F8FA] border border-[#DCE1E9] shadow-2xl"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Fermer l'atelier"
          className="absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#16181D] shadow-sm transition-transform hover:scale-105 cursor-pointer"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="grid grid-cols-1 sm:grid-cols-5">
          <div className="sm:col-span-2 bg-[#ECEFF3]">
            <img
              src={WATCH_IMAGES.movementRhodium}
              alt="Calibre manufacture Bruno's Watch à ponts rhodiés et masse cobalt"
              referrerPolicy="no-referrer"
              className="h-64 sm:h-full w-full object-cover"
            />
          </div>

          <div className="sm:col-span-3 p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.16em] text-[#5F6572]">
                Maison Bruno's Watch · Haute Horlogerie
              </p>
              <h2
                id="atelier-title"
                className="font-display mt-2 text-3xl sm:text-4xl font-semibold tracking-tight text-[#16181D]"
              >
                Ingénierie du Calibre BW-01 &amp; BW-09SQ
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#5F6572]">
                Chaque garde-temps Bruno's Watch est assemblé et réglé sur six positions. Nos ponts
                anglés à la main reçoivent un traitement rhodium pur et vis bleuies, révélés à
                travers un double verre saphir antireflet.
              </p>

              <dl className="mt-6 grid grid-cols-3 gap-4 border-y border-[#DFE4EC] py-4">
                <div>
                  <dt className="text-[11px] uppercase tracking-wider text-[#5F6572]">Fréquence</dt>
                  <dd className="font-display mt-1 text-xl font-semibold tabular-nums text-[#16181D]">
                    28 800 alt/h
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] uppercase tracking-wider text-[#5F6572]">Réserve</dt>
                  <dd className="font-display mt-1 text-xl font-semibold tabular-nums text-[#16181D]">
                    72 — 78 h
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] uppercase tracking-wider text-[#5F6572]">Précision</dt>
                  <dd className="font-display mt-1 text-xl font-semibold tabular-nums text-[#16181D]">
                    -2 / +3 s/j
                  </dd>
                </div>
              </dl>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onSelectWatch(skeletonWatch);
                }}
                className="inline-flex items-center gap-2 rounded-full bg-[#181B22] px-5 py-2.5 text-xs font-medium text-white hover:bg-[#2A2F3B] cursor-pointer"
              >
                Voir le Squelette BW-09
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onSelectWatch(regulatorWatch);
                }}
                className="inline-flex items-center gap-2 rounded-full border border-[#D3D9E2] bg-white px-5 py-2.5 text-xs font-medium text-[#16181D] hover:border-[#181B22] cursor-pointer"
              >
                Voir le Régulateur BW-01
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
