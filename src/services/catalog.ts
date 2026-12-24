import { useEffect, useState } from 'react';
import { WATCHES, WatchCategory, WatchFinish, WatchProduct } from '../data/watches';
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

export function mapDbWatchToProduct(row: DbWatchRow): WatchProduct {
  const mainImage = mediaUrl(row.image_url || row.image);
  const rawColors = row.watch_colors || row.colors || [];
  const sortedColors = [...rawColors].sort((a, b) => (a.position - b.position) || (a.id - b.id));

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

  return {
    id: String(row.id),
    slug: row.slug,
    reference: row.slug.toUpperCase(),
    name: row.name,
    subtitle: `Montre ${row.gender.toLowerCase()}`,
    category: mapGenderToCategory(row.gender),
    priceEur: Number(row.price) || 0,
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

let cachedCatalog: WatchProduct[] | null = null;
let catalogPromise: Promise<WatchProduct[]> | null = null;

export function invalidateCatalogCache(): void {
  cachedCatalog = null;
  catalogPromise = null;
}

export async function loadDbCatalog(): Promise<WatchProduct[]> {
  if (cachedCatalog) return cachedCatalog;
  if (catalogPromise) return catalogPromise;

  const sb = getSupabaseClient();
  if (isSupabaseConfigured && sb) {
    catalogPromise = Promise.resolve(
      sb
        .from('watches')
        .select('*, watch_colors(*)')
        .order('position', { ascending: true })
        .order('name', { ascending: true })
    )
      .then(({ data, error }) => {
        if (error || !Array.isArray(data) || data.length === 0) {
          return WATCHES;
        }
        const list = (data as unknown as DbWatchRow[]).map(mapDbWatchToProduct);
        cachedCatalog = list;
        return list;
      })
      .catch(() => WATCHES)
      .finally(() => {
        catalogPromise = null;
      });
    return catalogPromise;
  }

  const apiBase = getApiBase();
  const endpoint = apiBase ? `${apiBase}/api/catalog` : '/api/catalog';

  catalogPromise = fetch(endpoint)
    .then((res) => {
      if (!res.ok) throw new Error('Catalog fetch failed');
      return res.json();
    })
    .then((data: { watches?: DbWatchRow[] }) => {
      const list = Array.isArray(data?.watches) ? data.watches.map(mapDbWatchToProduct) : [];
      if (list.length > 0) {
        cachedCatalog = list;
        return list;
      }
      return WATCHES;
    })
    .catch(() => WATCHES)
    .finally(() => {
      catalogPromise = null;
    });

  return catalogPromise;
}

export function getCachedCatalogSync(): WatchProduct[] {
  return cachedCatalog || WATCHES;
}

export function useDbCatalog(): { watches: WatchProduct[]; loading: boolean; fromDb: boolean } {
  const [watches, setWatches] = useState<WatchProduct[]>(() => cachedCatalog || WATCHES);
  const [loading, setLoading] = useState<boolean>(() => !cachedCatalog);
  const [fromDb, setFromDb] = useState<boolean>(() => Boolean(cachedCatalog));

  useEffect(() => {
    let active = true;
    loadDbCatalog().then((list) => {
      if (!active) return;
      setWatches(list);
      setFromDb(Boolean(cachedCatalog));
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  return { watches, loading, fromDb };
}
