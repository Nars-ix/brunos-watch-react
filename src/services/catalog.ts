import { useEffect, useState } from 'react';
import {
  GlobalPromoConfig,
  isGlobalPromoCurrentlyActive,
  resolveWatchPricing,
  WATCHES,
  WatchCategory,
  WatchFinish,
  WatchProduct,
} from '../data/watches';
import { getSupabaseClient, isSupabaseConfigured } from './supabase';

interface DbWatchColorRow {
  id: number;
  watch_id: number;
  name: string;
  hex_color: string;
  image?: string | null;
  image_url?: string | null;
  position: number;
}

interface DbWatchRow {
  id: number;
  name: string;
  slug: string;
  price: number;
  promo_price?: number | null;
  promo_starts_at?: string | null;
  promo_ends_at?: string | null;
  gender: string;
  is_available: number | boolean;
  is_new: number | boolean;
  image?: string | null;
  image_url?: string | null;
  description: string;
  position: number;
  colors?: DbWatchColorRow[];
  watch_colors?: DbWatchColorRow[];
}

function mapGenderToCategory(gender: string): WatchCategory {
  if (gender === 'Homme' || gender === 'Femme' || gender === 'Mixte') {
    return gender as unknown as WatchCategory;
  }
  return 'Automatique';
}

function hexToColorFamily(hex: string, name: string): string {
  const lower = name.toLowerCase();
  if (lower.includes('bleu') || lower.includes('marine') || lower.includes('glacier')) return 'Bleu';
  if (lower.includes('vert') || lower.includes('émeraude')) return 'Vert';
  if (lower.includes('rouge') || lower.includes('bordeaux')) return 'Rouge';
  if (lower.includes('or') || lower.includes('doré') || lower.includes('terre')) return 'Terre';
  if (
    lower.includes('argent') ||
    lower.includes('acier') ||
    lower.includes('noir') ||
    lower.includes('titane') ||
    lower.includes('gris')
  ) {
    return 'Ardoise';
  }
  if (hex.toLowerCase().includes('2e8b')) return 'Vert';
  return 'Ardoise';
}

function getApiBase(): string {
  const raw = (import.meta as unknown as { env?: Record<string, string> }).env?.VITE_API_BASE_URL;
  return raw ? raw.replace(/\/$/, '') : '';
}

function mediaUrl(rel: string | null | undefined): string {
  if (!rel) return '';
  if (rel.startsWith('http://') || rel.startsWith('https://')) return rel;
  const base = getApiBase();
  if (rel.startsWith('/')) return `${base}${rel}`;
  return `${base}/media/${rel.replace(/^\/+/, '')}`;
}

export function mapDbWatchToProduct(
  row: DbWatchRow,
  globalPromo?: GlobalPromoConfig | null
): WatchProduct {
  const mainImage = mediaUrl(row.image_url || row.image);
  const rawColors = row.watch_colors || row.colors || [];
  const sortedColors = [...rawColors].sort((a, b) => a.position - b.position || a.id - b.id);

  const finishes: WatchFinish[] =
    sortedColors.length > 0
      ? sortedColors.map((c) => ({
          id: `${row.slug}-c-${c.id}`,
          label: c.name,
          colorFamily: hexToColorFamily(c.hex_color, c.name),
          swatchHex: c.hex_color || '#181B22',
          strapName: c.name,
          previewImage: mediaUrl(c.image_url || c.image) || mainImage,
        }))
      : [
          {
            id: `${row.slug}-default`,
            label: 'Standard',
            colorFamily: 'Ardoise',
            swatchHex: '#181B22',
            strapName: 'Classique',
            previewImage: mainImage,
          },
        ];

  const basePrice = Number(row.price) || 0;
  const promoPrice = row.promo_price ?? null;
  const promoStartsAt = row.promo_starts_at ?? null;
  const promoEndsAt = row.promo_ends_at ?? null;

  const pricing = resolveWatchPricing(
    basePrice,
    promoPrice,
    promoStartsAt,
    promoEndsAt,
    globalPromo
  );

  return {
    id: String(row.id),
    slug: row.slug,
    reference: row.slug.toUpperCase(),
    name: row.name,
    subtitle: `Montre ${row.gender.toLowerCase()}`,
    category: mapGenderToCategory(row.gender),
    priceEur: pricing.effectivePrice,
    originalPriceEur: pricing.originalPrice,
    promoPercent: pricing.promoPercent,
    promoScope: pricing.promoScope,
    promoStartsAt,
    promoEndsAt: pricing.promoEndsAt ?? promoEndsAt,
    diameterMm: 40,
    material: row.gender,
    calibre: 'Automatique',
    powerReserve: '—',
    waterResistance: '—',
    crystal: 'Saphir',
    image: mainImage || finishes[0].previewImage || '',
    focalPosition: '50% 50%',
    badge: row.is_new ? 'Nouveau' : undefined,
    isAvailable: Boolean(row.is_available),
    description: row.description || `Montre ${row.gender.toLowerCase()} disponible chez Bruno's Watch.`,
    finishes,
  };
}

interface CatalogSnapshot {
  watches: WatchProduct[];
  globalPromo: GlobalPromoConfig | null;
}

let cachedSnapshot: CatalogSnapshot | null = null;
let catalogPromise: Promise<CatalogSnapshot> | null = null;

export function invalidateCatalogCache(): void {
  cachedSnapshot = null;
  catalogPromise = null;
}

export async function loadDbCatalog(): Promise<CatalogSnapshot> {
  if (cachedSnapshot) return cachedSnapshot;
  if (catalogPromise) return catalogPromise;

  const sb = getSupabaseClient();
  if (isSupabaseConfigured && sb) {
    catalogPromise = Promise.all([
      sb
        .from('watches')
        .select('*, watch_colors(*)')
        .order('position', { ascending: true })
        .order('name', { ascending: true }),
      sb.from('shop_settings').select('*').eq('id', 1).maybeSingle(),
    ])
      .then(([watchesRes, settingsRes]) => {
        const s = settingsRes.data as Record<string, unknown> | null;
        let globalPromo: GlobalPromoConfig | null = null;

        if (s && Boolean(s.global_promo_active) && Number(s.global_promo_percent) > 0) {
          const candidate: GlobalPromoConfig = {
            active: true,
            label: String(s.global_promo_label || '').trim(),
            percent: Number(s.global_promo_percent) || 0,
            startsAt: (s.global_promo_starts_at as string | null) || null,
            endsAt: (s.global_promo_ends_at as string | null) || null,
          };
          if (isGlobalPromoCurrentlyActive(candidate)) {
            globalPromo = candidate;
          }
        }

        if (watchesRes.error || !Array.isArray(watchesRes.data) || watchesRes.data.length === 0) {
          return { watches: WATCHES, globalPromo };
        }

        const list = (watchesRes.data as unknown as DbWatchRow[]).map((row) =>
          mapDbWatchToProduct(row, globalPromo)
        );
        cachedSnapshot = { watches: list, globalPromo };
        return cachedSnapshot;
      })
      .catch(() => ({ watches: WATCHES, globalPromo: null }))
      .finally(() => {
        catalogPromise = null;
      });
    return catalogPromise;
  }

  return { watches: WATCHES, globalPromo: null };
}

export function getCachedCatalogSync(): WatchProduct[] {
  return cachedSnapshot?.watches || WATCHES;
}

export function useDbCatalog(): {
  watches: WatchProduct[];
  globalPromo: GlobalPromoConfig | null;
  loading: boolean;
  fromDb: boolean;
} {
  const [watches, setWatches] = useState<WatchProduct[]>(() => cachedSnapshot?.watches || WATCHES);
  const [globalPromo, setGlobalPromo] = useState<GlobalPromoConfig | null>(
    () => cachedSnapshot?.globalPromo || null
  );
  const [loading, setLoading] = useState<boolean>(() => !cachedSnapshot);
  const [fromDb, setFromDb] = useState<boolean>(() => Boolean(cachedSnapshot));

  useEffect(() => {
    let active = true;
    loadDbCatalog().then((snap) => {
      if (!active) return;
      setWatches(snap.watches);
      setGlobalPromo(snap.globalPromo);
      setFromDb(Boolean(cachedSnapshot));
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  return { watches, globalPromo, loading, fromDb };
}
