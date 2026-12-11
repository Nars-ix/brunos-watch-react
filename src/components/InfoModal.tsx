import React, { useEffect } from 'react';
import { Clock, MapPin, MessageCircle, ShieldCheck, Sparkles, Truck, X } from 'lucide-react';
import { buildDefaultWhatsAppUrl, SHOP_CITY, SHOP_EMAIL } from '../services/orders';

export type InfoModalTab = 'atouts' | 'contact' | 'faq' | 'terms' | 'privacy' | 'returns' | null;

interface InfoModalProps {
  tab: InfoModalTab;
  onClose: () => void;
  onOpenBoutique: () => void;
}

export const InfoModal: React.FC<InfoModalProps> = ({ tab, onClose, onOpenBoutique }) => {
  useEffect(() => {
    if (!tab) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [tab, onClose]);

  if (!tab) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#16181D]/45 p-3 sm:p-6 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        data-native-scroll="true"
        onClick={(e) => e.stopPropagation()}
        className="relative max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-[28px] bg-[#F7F8FA] p-6 sm:p-8 shadow-2xl border border-[#DCE1E9]"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Fermer"
          className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#16181D] shadow-sm transition-transform hover:scale-105 cursor-pointer"
        >
          <X className="h-5 w-5" />
        </button>

        {tab === 'atouts' && (
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#5F6572]">
              Bruno's Watch · Cotonou
            </p>
            <h2 className="font-display mt-2 text-3xl sm:text-4xl font-semibold text-[#16181D]">
              Pourquoi commander chez Bruno
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#5F6572]">
              Chaque montre proposée est vérifiée personnellement avant la remise, avec un suivi direct et transparent au Bénin.
            </p>

            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-[#DCE1E9] bg-white p-4">
                <ShieldCheck className="h-5 w-5 text-[#16181D]" />
                <h3 className="mt-2.5 text-sm font-semibold text-[#16181D]">Qualité vérifiée</h3>
                <p className="mt-1 text-xs leading-relaxed text-[#5F6572]">
                  Chaque montre est contrôlée (heure, bracelet, fermoir) avant livraison.
                </p>
              </div>
              <div className="rounded-2xl border border-[#DCE1E9] bg-white p-4">
                <Sparkles className="h-5 w-5 text-[#16181D]" />
                <h3 className="mt-2.5 text-sm font-semibold text-[#16181D]">Large choix de styles</h3>
                <p className="mt-1 text-xs leading-relaxed text-[#5F6572]">
                  Des modèles classiques aux montres sportives, en passant par les éditions automatiques et chronographes.
                </p>
              </div>
              <div className="rounded-2xl border border-[#DCE1E9] bg-white p-4">
                <Truck className="h-5 w-5 text-[#16181D]" />
                <h3 className="mt-2.5 text-sm font-semibold text-[#16181D]">Livraison rapide au Bénin</h3>
                <p className="mt-1 text-xs leading-relaxed text-[#5F6572]">
                  Remise rapide à Cotonou et environs, paiement sécurisé Mobile Money ou carte bancaire.
                </p>
              </div>
              <div className="rounded-2xl border border-[#DCE1E9] bg-white p-4">
                <Clock className="h-5 w-5 text-[#16181D]" />
                <h3 className="mt-2.5 text-sm font-semibold text-[#16181D]">Échange direct avec Bruno</h3>
                <p className="mt-1 text-xs leading-relaxed text-[#5F6572]">
                  Je vous réponds personnellement sur WhatsApp 7j/7 pour vous aider à choisir.
                </p>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenBoutique();
                }}
                className="rounded-full bg-[#181B22] px-6 py-3 text-xs font-medium text-white hover:bg-[#2A2F3B] cursor-pointer"
              >
                Explorer la boutique
              </button>
            </div>
          </div>
        )}

        {tab === 'contact' && (
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#5F6572]">
              Contact direct
            </p>
            <h2 className="font-display mt-2 text-3xl sm:text-4xl font-semibold text-[#16181D]">
              Contacter Bruno
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#5F6572]">
              Je suis disponible tous les jours de 8h à 20h pour répondre à vos questions, vous montrer d'autres photos ou organiser la livraison à Cotonou.
            </p>

            <div className="mt-6 space-y-3">
              <div className="flex items-start gap-3 rounded-2xl border border-[#DCE1E9] bg-white p-4">
                <MapPin className="mt-0.5 h-5 w-5 text-[#16181D]" />
                <div>
                  <p className="text-sm font-semibold text-[#16181D]">Localisation</p>
                  <p className="text-xs text-[#5F6572]">{SHOP_CITY} · 7j/7, de 8h à 20h</p>
                </div>
              </div>
              <div className="flex items-start gap-3 rounded-2xl border border-[#DCE1E9] bg-white p-4">
                <MessageCircle className="mt-0.5 h-5 w-5 text-[#16181D]" />
                <div>
                  <p className="text-sm font-semibold text-[#16181D]">Téléphone &amp; WhatsApp</p>
                  <p className="text-xs tabular-nums text-[#5F6572]">+229 01 40 51 19 67</p>
                </div>
              </div>
              <div className="rounded-2xl border border-[#DCE1E9] bg-white p-4">
                <p className="text-sm font-semibold text-[#16181D]">E-mail</p>
                <a href={`mailto:${SHOP_EMAIL}`} className="text-xs text-[#5F6572] underline">
                  {SHOP_EMAIL}
                </a>
              </div>
            </div>

            <div className="mt-6">
              <a
                href={buildDefaultWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-[#181B22] px-6 py-3 text-xs font-medium text-white hover:bg-[#2A2F3B]"
              >
                <MessageCircle className="h-4 w-4" />
                Écrire sur WhatsApp
              </a>
            </div>
          </div>
        )}

        {tab === 'faq' && (
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#5F6572]">
              Questions fréquentes
            </p>
            <h2 className="font-display mt-2 text-3xl sm:text-4xl font-semibold text-[#16181D]">
              Foire aux questions
            </h2>
            <div className="mt-6 space-y-4">
              <div className="rounded-2xl border border-[#DCE1E9] bg-white p-4">
                <h3 className="text-sm font-semibold text-[#16181D]">Quels modes de paiement acceptez-vous ?</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#5F6572]">
                  Paiement en ligne sécurisé par Mobile Money (MTN, Moov, Celtiis) et carte bancaire, ou finalisation directe sur WhatsApp avec Bruno.
                </p>
              </div>
              <div className="rounded-2xl border border-[#DCE1E9] bg-white p-4">
                <h3 className="text-sm font-semibold text-[#16181D]">Quel format de numéro béninois est requis ?</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#5F6572]">
                  Conformément à la numérotation nationale en vigueur depuis le 30 novembre 2024, veuillez saisir un numéro à 10 chiffres commençant par 01 (ex. 01 40 51 19 67).
                </p>
              </div>
              <div className="rounded-2xl border border-[#DCE1E9] bg-white p-4">
                <h3 className="text-sm font-semibold text-[#16181D]">Quels sont les délais de livraison ?</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#5F6572]">
                  Livraison sous 24h à Cotonou et environs, et 48h à 72h pour les autres villes ou expéditions internationales assurées.
                </p>
              </div>
            </div>
          </div>
        )}

        {tab === 'terms' && (
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#5F6572]">Informations légales</p>
            <h2 className="font-display mt-2 text-3xl font-semibold text-[#16181D]">Conditions de vente</h2>
            <p className="mt-4 text-xs leading-relaxed text-[#5F6572]">
              Toute commande passée sur Bruno's Watch est vérifiée sur la disponibilité réelle du modèle sélectionné. Les prix affichés en FCFA font foi au moment de la validation. La livraison est offerte dès 30 000 FCFA d'achat.
            </p>
          </div>
        )}

        {tab === 'privacy' && (
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#5F6572]">Informations légales</p>
            <h2 className="font-display mt-2 text-3xl font-semibold text-[#16181D]">Confidentialité</h2>
            <p className="mt-4 text-xs leading-relaxed text-[#5F6572]">
              Vos coordonnées (nom, numéro de téléphone, adresse de livraison et e-mail) sont utilisées uniquement pour le traitement, le suivi et la livraison de votre commande Bruno's Watch. Aucune donnée n'est revendue à des tiers.
            </p>
          </div>
        )}

        {tab === 'returns' && (
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#5F6572]">Informations légales</p>
            <h2 className="font-display mt-2 text-3xl font-semibold text-[#16181D]">Retours et remboursements</h2>
            <p className="mt-4 text-xs leading-relaxed text-[#5F6572]">
              Vous disposez d'un délai de 30 jours après réception pour retourner une montre non portée dans son écrin d'origine avec certificat chronométrique complet. Contactez notre service client à Cotonou ou sur WhatsApp pour initier l'échange ou le remboursement.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
