export type WatchCategory = 'Automatique' | 'Chronographe' | 'Squelette' | 'GMT & Sport';

export interface WatchFinish {
  id: string;
  label: string;
  colorFamily: string;
  swatchHex: string;
  strapName: string;
  previewImage?: string;
  imageFilter?: string;
}

export interface WatchProduct {
  id: string;
  slug?: string;
  reference: string;
  name: string;
  subtitle: string;
  category: WatchCategory;
  priceEur: number;
  originalPriceEur?: number;
  promoPercent?: number;
  promoScope?: 'distinct' | 'global';
  promoStartsAt?: string | null;
  promoEndsAt?: string | null;
  diameterMm: number;
  material: string;
  calibre: string;
  powerReserve: string;
  waterResistance: string;
  crystal: string;
  image: string;
  focalPosition?: string;
  badge?: string;
  isAvailable?: boolean;
  description: string;
  finishes: WatchFinish[];
}

import omegaStoneImg from '../assets/images/collage_omega_speedmaster_stone.webp';
import rolexStoneImg from '../assets/images/collage_rolex_submariner_stone.webp';
import tissotStoneImg from '../assets/images/collage_tissot_prx_stone.webp';
import heroWatchDbImg from '../assets/images/hero-watch-db.webp';

export const WATCH_IMAGES = {
  cobaltSkeleton: heroWatchDbImg,
  emeraldDress: rolexStoneImg,
  burgundyChrono: omegaStoneImg,
  glacierGmt: tissotStoneImg,
  terracottaField: tissotStoneImg,
  movementRhodium: omegaStoneImg,
  orchidSkeleton: heroWatchDbImg,
  lilacChrono: omegaStoneImg,
  wristLilac: rolexStoneImg,
  plumGmt: tissotStoneImg,
  titaniumSlate: omegaStoneImg,
} as const;

export const WATCHES: WatchProduct[] = [
  {
    id: 'bruno-squelette-cobalt',
    reference: 'REF. BW-09-SK',
    name: 'Squelette Titane',
    subtitle: 'Architecture ajourée Bleu Cobalt',
    category: 'Squelette',
    priceEur: 45000,
    diameterMm: 41,
    material: 'Titane Grade 5 brossé',
    calibre: 'Calibre Manufacture BW-09SQ',
    powerReserve: '72 heures',
    waterResistance: '10 ATM (100 m)',
    crystal: 'Saphir bombé double antireflet',
    image: WATCH_IMAGES.cobaltSkeleton,
    focalPosition: '50% 50%',
    badge: 'Édition Signature',
    description:
      'Ponts rhodiés anglés à la main, réhaut bleu cobalt profond et barillet ajouré, montés sur un bracelet FKM nervuré ardoise.',
    finishes: [
      {
        id: 'cobalt-ardoise',
        label: 'Bleu Cobalt',
        colorFamily: 'Bleu',
        swatchHex: '#254C82',
        strapName: 'Réhaut Cobalt · FKM Ardoise',
        previewImage: WATCH_IMAGES.cobaltSkeleton,
      },
      {
        id: 'emeraude-sk',
        label: 'Vert Forêt',
        colorFamily: 'Vert',
        swatchHex: '#1F5C46',
        strapName: 'Réhaut Émeraude · FKM Anthracite',
        previewImage: WATCH_IMAGES.cobaltSkeleton,
        imageFilter: 'hue-rotate(-52deg) saturate(1.08)',
      },
      {
        id: 'rubis-sk',
        label: 'Rubis Fumé',
        colorFamily: 'Rouge',
        swatchHex: '#7B2537',
        strapName: 'Réhaut Rubis · FKM Noir',
        previewImage: WATCH_IMAGES.cobaltSkeleton,
        imageFilter: 'hue-rotate(115deg) saturate(1.05)',
      },
      {
        id: 'lilas-sk',
        label: 'Orchidée',
        colorFamily: 'Lilas',
        swatchHex: '#A68CD4',
        strapName: 'Ponts Orchidée · FKM Lavande',
        previewImage: WATCH_IMAGES.orchidSkeleton,
      },
    ],
  },
  {
    id: 'bruno-emeraude-auto',
    reference: 'REF. BW-04-EM',
    name: 'Vesper Émeraude',
    subtitle: 'Cadran soleil Vert Forêt',
    category: 'Automatique',
    priceEur: 35000,
    diameterMm: 39,
    material: 'Acier 904L satiné',
    calibre: 'Calibre Automatique BW-04',
    powerReserve: '68 heures',
    waterResistance: '10 ATM (100 m)',
    crystal: 'Saphir plat traité antireflet',
    image: WATCH_IMAGES.emeraldDress,
    focalPosition: '50% 48%',
    badge: 'Nouveauté',
    description:
      'Boîtier fluide aux cornes facettées abritant un cadran soleillé vert émeraude profond et un bracelet cuir anthracite surpiqué main.',
    finishes: [
      {
        id: 'vert-emeraude',
        label: 'Vert Émeraude',
        colorFamily: 'Vert',
        swatchHex: '#1E5B45',
        strapName: 'Cadran Émeraude · Alligator Anthracite',
        previewImage: WATCH_IMAGES.emeraldDress,
      },
      {
        id: 'bleu-nuit',
        label: 'Bleu Abysse',
        colorFamily: 'Bleu',
        swatchHex: '#1F3E68',
        strapName: 'Cadran Abysse · Cuir Nuit',
        previewImage: WATCH_IMAGES.emeraldDress,
        imageFilter: 'hue-rotate(55deg) saturate(1.1)',
      },
      {
        id: 'bordeaux-vesper',
        label: 'Bordeaux',
        colorFamily: 'Rouge',
        swatchHex: '#6F2232',
        strapName: 'Cadran Bordeaux · Cuir Noir',
        previewImage: WATCH_IMAGES.emeraldDress,
        imageFilter: 'hue-rotate(195deg) saturate(1.12)',
      },
      {
        id: 'ardoise-vesper',
        label: 'Gris Ardoise',
        colorFamily: 'Ardoise',
        swatchHex: '#4E5562',
        strapName: 'Cadran Ardoise · Cuir Galuchat',
        previewImage: WATCH_IMAGES.emeraldDress,
        imageFilter: 'saturate(0.18) contrast(1.04)',
      },
    ],
  },
  {
    id: 'bruno-krona-bordeaux',
    reference: 'REF. BW-08-CHR',
    name: 'Krona Chronographe',
    subtitle: 'Cadran Rubis Bordeaux & Compteurs Argent',
    category: 'Chronographe',
    priceEur: 55000,
    diameterMm: 40,
    material: 'Acier chirurgical 316L brossé',
    calibre: 'Calibre Chronographe BW-08C',
    powerReserve: '70 heures',
    waterResistance: '10 ATM (100 m)',
    crystal: 'Saphir bombé double antireflet',
    image: WATCH_IMAGES.burgundyChrono,
    focalPosition: '50% 48%',
    badge: 'Édition Limitée',
    description:
      'Chronographe à roue à colonnes doté de trois compteurs contrastés argent mat sur fond rubis bordeaux soleillé.',
    finishes: [
      {
        id: 'bordeaux-panda',
        label: 'Rubis Bordeaux',
        colorFamily: 'Rouge',
        swatchHex: '#7A2332',
        strapName: 'Veau Barénia Noir',
        previewImage: WATCH_IMAGES.burgundyChrono,
      },
      {
        id: 'cobalt-panda',
        label: 'Bleu Encre',
        colorFamily: 'Bleu',
        swatchHex: '#244574',
        strapName: 'Veau Marine surpiqué',
        previewImage: WATCH_IMAGES.burgundyChrono,
        imageFilter: 'hue-rotate(-135deg) saturate(1.08)',
      },
      {
        id: 'vert-panda',
        label: 'Vert Sapin',
        colorFamily: 'Vert',
        swatchHex: '#235844',
        strapName: 'Cuir Anthracite mat',
        previewImage: WATCH_IMAGES.burgundyChrono,
        imageFilter: 'hue-rotate(155deg) saturate(1.05)',
      },
      {
        id: 'lilas-chrono',
        label: 'Lilas Poudré',
        colorFamily: 'Lilas',
        swatchHex: '#B695B8',
        strapName: 'Cuir Prune cousu main',
        previewImage: WATCH_IMAGES.lilacChrono,
      },
    ],
  },
  {
    id: 'bruno-meridian-glacier',
    reference: 'REF. BW-07-GMT',
    name: 'Méridien GMT',
    subtitle: 'Cadran Bleu Glacier & Lunette Céramique',
    category: 'GMT & Sport',
    priceEur: 38000,
    diameterMm: 40.5,
    material: 'Acier trempé & Céramique bicolore',
    calibre: 'Calibre GMT Véritable BW-07',
    powerReserve: '72 heures',
    waterResistance: '15 ATM (150 m)',
    crystal: 'Saphir inrayable',
    image: WATCH_IMAGES.glacierGmt,
    focalPosition: '50% 50%',
    badge: 'Best-Seller',
    description:
      'Double fuseau horaire indépendant à aiguille sautante, lunette 24 heures marine et ardoise sur cadran bleu glacier.',
    finishes: [
      {
        id: 'glacier-marine',
        label: 'Bleu Glacier',
        colorFamily: 'Bleu',
        swatchHex: '#8FBAD4',
        strapName: 'Bracelet Acier intégré',
        previewImage: WATCH_IMAGES.glacierGmt,
      },
      {
        id: 'menthe-gmt',
        label: 'Sauvage Menthe',
        colorFamily: 'Vert',
        swatchHex: '#79B6A8',
        strapName: 'Bracelet Acier brossé',
        previewImage: WATCH_IMAGES.glacierGmt,
        imageFilter: 'hue-rotate(-36deg) saturate(1.05)',
      },
      {
        id: 'amethyste-gmt',
        label: 'Améthyste',
        colorFamily: 'Lilas',
        swatchHex: '#633A63',
        strapName: 'Cadran Améthyste · Acier',
        previewImage: WATCH_IMAGES.plumGmt,
      },
      {
        id: 'ardoise-gmt',
        label: 'Gris Polaire',
        colorFamily: 'Ardoise',
        swatchHex: '#8892A0',
        strapName: 'Acier Satiné Monochromatique',
        previewImage: WATCH_IMAGES.glacierGmt,
        imageFilter: 'saturate(0.15) contrast(1.05)',
      },
    ],
  },
  {
    id: 'bruno-terra-titane',
    reference: 'REF. BW-11-TI',
    name: 'Terra Titane',
    subtitle: 'Cadran Terre de Sienne & Boîtier Microbillé',
    category: 'GMT & Sport',
    priceEur: 28000,
    diameterMm: 40,
    material: 'Titane microbillé Grade 2',
    calibre: 'Calibre Automatique BW-11',
    powerReserve: '65 heures',
    waterResistance: '10 ATM (100 m)',
    crystal: 'Saphir plat antireflet',
    image: WATCH_IMAGES.terracottaField,
    focalPosition: '50% 50%',
    description:
      'Montre instrument ultralégère en titane mat associée à un cadran grainé terre de Sienne et index luminescents haute lisibilité.',
    finishes: [
      {
        id: 'terre-sienne',
        label: 'Terre Sienne',
        colorFamily: 'Terre',
        swatchHex: '#9C482E',
        strapName: 'FKM Gris Ardoise',
        previewImage: WATCH_IMAGES.terracottaField,
      },
      {
        id: 'kaki-sauge',
        label: 'Vert Sauge',
        colorFamily: 'Vert',
        swatchHex: '#5D7052',
        strapName: 'FKM Olive Sourd',
        previewImage: WATCH_IMAGES.terracottaField,
        imageFilter: 'hue-rotate(85deg) saturate(0.82)',
      },
      {
        id: 'cobalt-field',
        label: 'Bleu Pétrole',
        colorFamily: 'Bleu',
        swatchHex: '#335B74',
        strapName: 'FKM Marine Mat',
        previewImage: WATCH_IMAGES.terracottaField,
        imageFilter: 'hue-rotate(190deg) saturate(0.88)',
      },
      {
        id: 'titane-gris',
        label: 'Titane Sombre',
        colorFamily: 'Ardoise',
        swatchHex: '#504C58',
        strapName: 'Caoutchouc Lavande-Gris',
        previewImage: WATCH_IMAGES.titaniumSlate,
      },
    ],
  },
  {
    id: 'bruno-solis-38',
    reference: 'REF. BW-02-AU',
    name: 'Solis 38 Automatique',
    subtitle: 'Proportions classiques & Fond saphir',
    category: 'Automatique',
    priceEur: 25000,
    diameterMm: 38,
    material: 'Acier poli-satiné 316L',
    calibre: 'Calibre Manufacture BW-02',
    powerReserve: '62 heures',
    waterResistance: '10 ATM (100 m)',
    crystal: 'Double saphir recto-verso',
    image: WATCH_IMAGES.wristLilac,
    focalPosition: '50% 45%',
    description:
      'Boîtier compact de 38 mm épousant chaque poignet, muni de ponts rhodiés visibles à travers un fond saphir panoramique.',
    finishes: [
      {
        id: 'brume-lilas',
        label: 'Brume Lilas',
        colorFamily: 'Lilas',
        swatchHex: '#C5B0D4',
        strapName: 'Acier 3 maillons',
        previewImage: WATCH_IMAGES.wristLilac,
      },
      {
        id: 'azur-clair',
        label: 'Bleu Azur',
        colorFamily: 'Bleu',
        swatchHex: '#8FB2CE',
        strapName: 'Acier poli-satiné',
        previewImage: WATCH_IMAGES.wristLilac,
        imageFilter: 'hue-rotate(-70deg) saturate(1.15)',
      },
      {
        id: 'celadon-solis',
        label: 'Céladon',
        colorFamily: 'Vert',
        swatchHex: '#92B8A6',
        strapName: 'Acier brossé fin',
        previewImage: WATCH_IMAGES.wristLilac,
        imageFilter: 'hue-rotate(-118deg) saturate(1.1)',
      },
      {
        id: 'gris-argent',
        label: 'Argent Rhodium',
        colorFamily: 'Ardoise',
        swatchHex: '#B6BBC4',
        strapName: 'Acier Intégral',
        previewImage: WATCH_IMAGES.wristLilac,
        imageFilter: 'saturate(0.1)',
      },
    ],
  },
  {
    id: 'bruno-atelier-rhodium',
    reference: 'REF. BW-01-EX',
    name: 'Régulateur Calibre BW-01',
    subtitle: 'Masse oscillante Bleu Cobalt',
    category: 'Automatique',
    priceEur: 42000,
    diameterMm: 39.5,
    material: 'Acier brossé & Saphir double',
    calibre: 'Calibre Manufacture BW-01',
    powerReserve: '78 heures',
    waterResistance: '5 ATM (50 m)',
    crystal: 'Double saphir recto-verso',
    image: WATCH_IMAGES.movementRhodium,
    focalPosition: '50% 50%',
    badge: 'Série Atelier',
    description:
      'Architecture mécanique exposant Côtes de Genève rayonnées, vis bleuies au four et masse oscillante sculptée bleu cobalt.',
    finishes: [
      {
        id: 'rotor-cobalt',
        label: 'Rotor Cobalt',
        colorFamily: 'Bleu',
        swatchHex: '#255B98',
        strapName: 'Alligator Bleu Nuit',
        previewImage: WATCH_IMAGES.movementRhodium,
      },
      {
        id: 'rotor-emeraude',
        label: 'Rotor Émeraude',
        colorFamily: 'Vert',
        swatchHex: '#246B50',
        strapName: 'Alligator Vert Sombre',
        previewImage: WATCH_IMAGES.movementRhodium,
        imageFilter: 'hue-rotate(-55deg)',
      },
    ],
  },
  {
    id: 'bruno-apex-chrono-slate',
    reference: 'REF. BW-12-SL',
    name: 'Apex Titane Sombre',
    subtitle: 'Chronographe Lunette Céramique',
    category: 'Chronographe',
    priceEur: 48000,
    diameterMm: 41.5,
    material: 'Titane sablé & Céramique',
    calibre: 'Calibre Chronographe BW-12',
    powerReserve: '68 heures',
    waterResistance: '20 ATM (200 m)',
    crystal: 'Saphir bombé antireflet',
    image: WATCH_IMAGES.titaniumSlate,
    focalPosition: '50% 52%',
    description:
      'Chronographe haute résistance pensé pour l’endurance : boîtier titane microbillé, poussoirs vissés et lunette tachymétrique céramique.',
    finishes: [
      {
        id: 'ardoise-ceramique',
        label: 'Gris Ardoise',
        colorFamily: 'Ardoise',
        swatchHex: '#635C6C',
        strapName: 'FKM Lavande-Gris',
        previewImage: WATCH_IMAGES.titaniumSlate,
      },
      {
        id: 'cobalt-apex',
        label: 'Bleu Nuit',
        colorFamily: 'Bleu',
        swatchHex: '#2A4870',
        strapName: 'FKM Bleu Nuit',
        previewImage: WATCH_IMAGES.titaniumSlate,
        imageFilter: 'hue-rotate(-70deg) saturate(1.1)',
      },
    ],
  },
];

// 6 watches for the horizontal rotating ring
export const RING_WATCH_IDS = [
  'bruno-squelette-cobalt',
  'bruno-emeraude-auto',
  'bruno-krona-bordeaux',
  'bruno-meridian-glacier',
  'bruno-terra-titane',
  'bruno-solis-38',
] as const;

export interface MarqueeLook {
  id: string;
  watchId: string;
  image: string;
  label: string;
  focalPosition: string;
}

export const MARQUEE_LOOKS: MarqueeLook[] = [
  {
    id: 'look-1',
    watchId: 'bruno-meridian-glacier',
    image: WATCH_IMAGES.glacierGmt,
    label: 'Méridien GMT · Bleu Glacier',
    focalPosition: '50% 95%',
  },
  {
    id: 'look-2',
    watchId: 'bruno-emeraude-auto',
    image: WATCH_IMAGES.emeraldDress,
    label: 'Vesper · Vert Émeraude',
    focalPosition: '50% 85%',
  },
  {
    id: 'look-3',
    watchId: 'bruno-krona-bordeaux',
    image: WATCH_IMAGES.burgundyChrono,
    label: 'Krona · Rubis Bordeaux',
    focalPosition: '50% 90%',
  },
  {
    id: 'look-4',
    watchId: 'bruno-terra-titane',
    image: WATCH_IMAGES.terracottaField,
    label: 'Terra · Terre de Sienne',
    focalPosition: '50% 65%',
  },
];

export interface GlobalPromoConfig {
  active: boolean;
  label: string;
  percent: number;
  startsAt?: string | null;
  endsAt?: string | null;
}

export interface ResolvedWatchPricing {
  effectivePrice: number;
  originalPrice?: number;
  promoPercent?: number;
  promoScope?: 'distinct' | 'global';
  promoEndsAt?: string | null;
  isPromoActive: boolean;
}

export function isGlobalPromoCurrentlyActive(globalPromo?: GlobalPromoConfig | null): boolean {
  if (!globalPromo || !globalPromo.active) return false;
  const pct = Number(globalPromo.percent) || 0;
  if (pct < 1 || pct > 90) return false;

  const now = Date.now();
  if (globalPromo.startsAt) {
    const startMs = Date.parse(globalPromo.startsAt);
    if (Number.isFinite(startMs) && now < startMs) return false;
  }
  if (globalPromo.endsAt) {
    const endMs = Date.parse(globalPromo.endsAt);
    if (Number.isFinite(endMs) && now > endMs) return false;
  }
  return true;
}

export function resolveWatchPricing(
  basePrice: number,
  promoPrice?: number | null,
  startsAt?: string | null,
  endsAt?: string | null,
  globalPromo?: GlobalPromoConfig | null
): ResolvedWatchPricing {
  const cleanBase = Math.max(0, Number(basePrice) || 0);
  const cleanPromo = promoPrice != null ? Number(promoPrice) : null;
  const now = Date.now();

  // 1. Promotion distincte sur la montre (prioritaire si valide et active)
  if (
    cleanPromo !== null &&
    Number.isFinite(cleanPromo) &&
    cleanPromo > 0 &&
    cleanPromo < cleanBase
  ) {
    let withinWindow = true;
    if (startsAt) {
      const startMs = Date.parse(startsAt);
      if (Number.isFinite(startMs) && now < startMs) withinWindow = false;
    }
    if (endsAt) {
      const endMs = Date.parse(endsAt);
      if (Number.isFinite(endMs) && now > endMs) withinWindow = false;
    }
    if (withinWindow) {
      const promoPercent = Math.max(
        1,
        Math.min(95, Math.round(((cleanBase - cleanPromo) / cleanBase) * 100))
      );
      return {
        effectivePrice: cleanPromo,
        originalPrice: cleanBase,
        promoPercent,
        promoScope: 'distinct',
        promoEndsAt: endsAt || null,
        isPromoActive: true,
      };
    }
  }

  // 2. Promotion générale sur toute la boutique (si active)
  if (isGlobalPromoCurrentlyActive(globalPromo) && globalPromo && cleanBase > 0) {
    const pct = Math.max(1, Math.min(90, Math.round(Number(globalPromo.percent))));
    const effective = Math.max(1, Math.round((cleanBase * (100 - pct)) / 100));
    if (effective < cleanBase) {
      return {
        effectivePrice: effective,
        originalPrice: cleanBase,
        promoPercent: pct,
        promoScope: 'global',
        promoEndsAt: globalPromo.endsAt || null,
        isPromoActive: true,
      };
    }
  }

  return { effectivePrice: cleanBase, isPromoActive: false };
}

export function formatPriceEur(amount: number): string {
  return `${new Intl.NumberFormat('fr-FR', {
    maximumFractionDigits: 0,
  }).format(amount)} FCFA`;
}
