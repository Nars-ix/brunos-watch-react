import React, { useState } from 'react';
import { CheckCircle2, Clock, Mail, MapPin, MessageCircle, Phone, Send } from 'lucide-react';
import { buildWhatsAppUrl, SHOP_CITY, SHOP_EMAIL } from '../services/orders';
import { buildBreadcrumbJsonLd, usePageSeo } from '../utils/seo';
import { TopNavbar } from './TopNavbar';

interface ContactPageProps {
  cartCount: number;
  isMobile: boolean;
  onGoHome: () => void;
  onOpenBoutique: (searchQuery?: string) => void;
  onOpenAtouts: () => void;
  onOpenContact: () => void;
  onOpenCart: () => void;
  onOpenMobileMenu: () => void;
}

export const ContactPage: React.FC<ContactPageProps> = ({
  cartCount,
  isMobile,
  onGoHome,
  onOpenBoutique,
  onOpenAtouts,
  onOpenContact,
  onOpenCart,
  onOpenMobileMenu,
}) => {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);

  usePageSeo({
    title: "Contacter Bruno's Watch à Cotonou — WhatsApp, téléphone & e-mail",
    description:
      "Contactez Bruno's Watch à Cotonou (Bénin) au +229 01 40 51 19 67 ou sur WhatsApp 7j/7 de 8h à 20h pour vos commandes et questions.",
    path: '/contact',
    jsonLd: buildBreadcrumbJsonLd([
      { name: 'Accueil', path: '/' },
      { name: 'Contact', path: '/contact' },
    ]),
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !message.trim()) return;
    const text = `Bonjour Bruno, je suis ${name.trim()}${
      phone.trim() ? ` (${phone.trim()})` : ''
    }.\n${message.trim()}`;
    window.open(buildWhatsAppUrl(text), '_blank', 'noopener,noreferrer');
    setSent(true);
  };

  return (
    <div
      className="w-full"
      style={{
        paddingTop: isMobile ? 'calc(8 * var(--u))' : 'calc(16 * var(--u))',
      }}
    >
      <div
        className="relative overflow-hidden"
        style={{
          margin: isMobile ? '0 calc(8 * var(--u))' : '0 calc(16 * var(--u))',
          borderRadius: isMobile ? 'calc(24 * var(--u))' : 'calc(36 * var(--u))',
          background: 'linear-gradient(180deg, var(--sky-top) 0%, var(--panel) 26%, var(--panel) 100%)',
        }}
      >
        <TopNavbar
          activeNav="contact"
          cartCount={cartCount}
          isMobile={isMobile}
          onGoHome={onGoHome}
          onOpenBoutique={onOpenBoutique}
          onOpenAtouts={onOpenAtouts}
          onOpenContact={onOpenContact}
          onOpenCart={onOpenCart}
          onOpenMobileMenu={onOpenMobileMenu}
        />

        <div className="mx-auto max-w-[1280px] px-5 pt-8 pb-16 sm:px-10 sm:pt-12 lg:px-14">
          <div className="max-w-2xl">
            <p className="text-xs font-medium uppercase tracking-[0.22em] text-[#5F6572]">
              Contact direct · Cotonou
            </p>
            <h1 className="font-display mt-3 text-4xl sm:text-6xl font-semibold tracking-tight text-[#16181D] leading-[0.98]">
              Parlons de votre <span className="italic font-normal">prochaine montre</span>
            </h1>
            <p className="mt-4 text-sm sm:text-base leading-relaxed text-[#5F6572]">
              Une question sur un modèle, un coloris ou la livraison ? Écrivez directement à Bruno
              sur WhatsApp ou par e-mail, réponse rapide tous les jours.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Coordonnées directes */}
            <div className="space-y-4 lg:col-span-5">
              <div className="rounded-3xl border border-[#DCE1E9] bg-white p-6">
                <div className="flex items-start gap-3.5">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#EEF1F5] text-[#16181D]">
                    <Phone className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wider text-[#5F6572]">
                      Téléphone &amp; WhatsApp
                    </p>
                    <a
                      href="tel:+2290140511967"
                      className="mt-1 block text-base font-semibold tabular-nums text-[#16181D] hover:underline"
                    >
                      +229 01 40 51 19 67
                    </a>
                    <p className="mt-1 text-xs text-[#5F6572]">
                      Appel ou message WhatsApp direct avec Bruno.
                    </p>
                  </div>
                </div>
              </div>

              <div className="rounded-3xl border border-[#DCE1E9] bg-white p-6">
                <div className="flex items-start gap-3.5">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#EEF1F5] text-[#16181D]">
                    <Mail className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-medium uppercase tracking-wider text-[#5F6572]">
                      E-mail
                    </p>
                    <a
                      href={`mailto:${SHOP_EMAIL}`}
                      className="mt-1 block text-sm font-semibold text-[#16181D] hover:underline break-all"
                    >
                      {SHOP_EMAIL}
                    </a>
                  </div>
                </div>
              </div>

              <div className="rounded-3xl border border-[#DCE1E9] bg-white p-6">
                <div className="flex items-start gap-3.5">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#EEF1F5] text-[#16181D]">
                    <MapPin className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wider text-[#5F6572]">
                      Zone de livraison
                    </p>
                    <p className="mt-1 text-sm font-semibold text-[#16181D]">{SHOP_CITY}</p>
                    <p className="mt-1 text-xs text-[#5F6572]">
                      Livraison rapide à Cotonou, Abomey-Calavi et expédition dans tout le Bénin.
                    </p>
                  </div>
                </div>
              </div>

              <div className="rounded-3xl border border-[#DCE1E9] bg-white p-6">
                <div className="flex items-start gap-3.5">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#EEF1F5] text-[#16181D]">
                    <Clock className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wider text-[#5F6572]">
                      Horaires
                    </p>
                    <p className="mt-1 text-sm font-semibold text-[#16181D]">
                      7j/7, de 8h00 à 20h00
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Formulaire d'envoi rapide */}
            <div className="rounded-3xl border border-[#DCE1E9] bg-white p-6 sm:p-8 lg:col-span-7">
              <h2 className="font-display text-3xl font-semibold text-[#16181D]">
                Envoyer un message rapide
              </h2>
              <p className="mt-1.5 text-xs text-[#5F6572]">
                Votre message s'ouvre directement dans WhatsApp pour une réponse immédiate.
              </p>

              {sent ? (
                <div className="mt-8 rounded-2xl border border-[#DCE1E9] bg-[#F7F8FA] p-6 text-center">
                  <CheckCircle2 className="mx-auto h-8 w-8 text-[#16181D]" />
                  <p className="font-display mt-3 text-2xl font-semibold text-[#16181D]">
                    Message prêt sur WhatsApp
                  </p>
                  <p className="mt-1.5 text-xs text-[#5F6572]">
                    Merci {name}. Je vous réponds dès réception de votre message.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSent(false)}
                    className="mt-5 rounded-full bg-[#181B22] px-5 py-2.5 text-xs font-medium text-white cursor-pointer"
                  >
                    Envoyer un autre message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-medium text-[#16181D]" htmlFor="ct-name">
                        Nom complet *
                      </label>
                      <input
                        id="ct-name"
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Votre nom"
                        className="mt-1.5 w-full rounded-xl border border-[#D8DEE7] bg-[#F7F8FA] px-4 py-3 text-sm text-[#16181D] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#16181D]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#16181D]" htmlFor="ct-phone">
                        Téléphone (optionnel)
                      </label>
                      <input
                        id="ct-phone"
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="01 XX XX XX XX"
                        className="mt-1.5 w-full rounded-xl border border-[#D8DEE7] bg-[#F7F8FA] px-4 py-3 text-sm tabular-nums text-[#16181D] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#16181D]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#16181D]" htmlFor="ct-msg">
                      Votre message *
                    </label>
                    <textarea
                      id="ct-msg"
                      rows={5}
                      required
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Ex. Bonjour Bruno, je souhaite savoir si la montre est disponible à Cotonou..."
                      className="mt-1.5 w-full rounded-xl border border-[#D8DEE7] bg-[#F7F8FA] px-4 py-3 text-sm text-[#16181D] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#16181D]"
                    />
                  </div>

                  <button
                    type="submit"
                    className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-full bg-[#181B22] px-7 py-3.5 text-xs font-medium text-white transition hover:bg-[#2A2F3B] cursor-pointer"
                  >
                    <Send className="h-3.5 w-3.5" />
                    Envoyer sur WhatsApp
                  </button>
                </form>
              )}

              <div className="mt-8 border-t border-[#ECEFF4] pt-5 flex items-center justify-between text-xs text-[#5F6572]">
                <span>Réponse moyenne en moins de 15 min</span>
                <a
                  href={buildWhatsAppUrl("Bonjour Bruno, j'ai une question concernant une montre.")}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-medium text-[#16181D] underline underline-offset-2"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  Ouvrir WhatsApp
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
