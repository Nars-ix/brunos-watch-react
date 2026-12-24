import { formatPriceEur, WATCHES } from '../data/watches';
import { getCachedCatalogSync } from './catalog';
import { getSupabaseClient, isSupabaseConfigured } from './supabase';

export const SHOP_NAME = "Bruno's Watch";
export const WHATSAPP_NUMBER = '2290140511967';
export const SHOP_EMAIL = 'zomakpeezechiel@icloud.com';
export const SHOP_CITY = 'Cotonou, République du Bénin';

export const LEGAL_ENTITY = {
  owner: "Bruno (Bruno's Watch)",
  ifuRccm: 'En cours d’immatriculation — communiqué sur simple demande',
} as const;

export const SOCIAL_LINKS = {
  instagram: '', // Ex: 'https://instagram.com/brunoswatch.bj'
  tiktok: '', // Ex: 'https://tiktok.com/@brunoswatch.bj'
  facebook: '', // Ex: 'https://facebook.com/brunoswatch.bj'
} as const;

export type OrderStatus = 'en_attente' | 'payee' | 'livree' | 'echouee' | 'annulee' | 'expiree';
export type PaymentMethod = 'fedapay' | 'whatsapp';

export interface OrderLinePayload {
  watch_id: string;
  color_name: string;
  quantity: number;
}

export interface CreateOrderPayload {
  customer_name: string;
  customer_phone: string;
  district: string;
  address: string;
  customer_email?: string;
  note?: string;
  payment_method: PaymentMethod;
  items: OrderLinePayload[];
}

export interface OrderItemSnapshot {
  watch_id: string;
  reference: string;
  name: string;
  color_name: string;
  quantity: number;
  unit_price_eur: number;
  line_total_eur: number;
}

export interface OrderRecord {
  ref: string;
  status: OrderStatus;
  payment_method: PaymentMethod;
  customer_name: string;
  customer_phone: string;
  district: string;
  address: string;
  customer_email?: string;
  note?: string;
  items: OrderItemSnapshot[];
  subtotal_eur: number;
  delivery_fee_eur: number;
  total_eur: number;
  created_at: string;
  payment_url?: string;
}

export interface ShopDeliverySettings {
  deliveryFeeFcfa: number;
  freeDeliveryThresholdFcfa: number;
}

interface StoredOrderMeta {
  ref: string;
  status: OrderStatus;
  created_at: string;
}

const LEGACY_ORDERS_STORAGE_KEY = 'brunos_watch_orders_v1';
const ORDERS_META_STORAGE_KEY = 'brunos_watch_orders_meta_v2';

const DEFAULT_DELIVERY_SETTINGS: ShopDeliverySettings = {
  deliveryFeeFcfa: 1500,
  freeDeliveryThresholdFcfa: 30000,
};

let cachedDeliverySettings: ShopDeliverySettings | null = null;

// Nettoie l'ancienne clé contenant des données personnelles en clair
if (typeof window !== 'undefined') {
  try {
    window.localStorage.removeItem(LEGACY_ORDERS_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

export async function loadShopDeliverySettings(): Promise<ShopDeliverySettings> {
  if (cachedDeliverySettings) return cachedDeliverySettings;

  const sb = getSupabaseClient();
  if (isSupabaseConfigured && sb) {
    try {
      const { data } = await sb
        .from('shop_settings')
        .select('delivery_fee_fcfa, free_delivery_threshold_fcfa')
        .eq('id', 1)
        .maybeSingle();

      if (data) {
        cachedDeliverySettings = {
          deliveryFeeFcfa: Number(data.delivery_fee_fcfa) || 0,
          freeDeliveryThresholdFcfa: Number(data.free_delivery_threshold_fcfa) || 0,
        };
        return cachedDeliverySettings;
      }
    } catch {
      // Fallback below
    }
  }

  return DEFAULT_DELIVERY_SETTINGS;
}

/**
 * Normalise le numéro de téléphone béninois :
 * - Accepte '01 40 51 19 67', '+229 01 40 51 19 67', '2290140511967'
 * - Refuse l'ancien format à 8 chiffres avec message clair
 * - Renvoie un numéro formaté à 10 chiffres (ex. '01 40 51 19 67')
 */
export function normalizeBeninPhone(rawPhone: string): string {
  if (!rawPhone || !rawPhone.trim()) {
    throw new Error('Le numéro de téléphone est obligatoire.');
  }

  let cleaned = rawPhone.replace(/[\s\-\.\(\)]/g, '');
  if (cleaned.startsWith('+229')) {
    cleaned = cleaned.slice(4);
  } else if (cleaned.startsWith('229')) {
    cleaned = cleaned.slice(3);
  }

  if (cleaned.length === 8 && /^\d{8}$/.test(cleaned)) {
    throw new Error(
      'Depuis le 30 novembre 2024, les numéros béninois comportent 10 chiffres. Veuillez ajouter le préfixe 01 devant votre ancien numéro (ex. 01 40 51 19 67).'
    );
  }

  if (cleaned.length !== 10 || !/^\d{10}$/.test(cleaned)) {
    throw new Error(
      'Numéro de téléphone invalide. Il doit comporter 10 chiffres (ex. 01 40 51 19 67).'
    );
  }

  if (!cleaned.startsWith('01')) {
    throw new Error(
      "Le numéro doit débuter par l'indicatif 01 (ex. 01 40 51 19 67)."
    );
  }

  return `${cleaned.slice(0, 2)} ${cleaned.slice(2, 4)} ${cleaned.slice(4, 6)} ${cleaned.slice(6, 8)} ${cleaned.slice(8, 10)}`;
}

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

export function buildDefaultWhatsAppUrl(): string {
  return buildWhatsAppUrl(
    `Bonjour ${SHOP_NAME}, je souhaite des informations sur vos montres.`
  );
}

export function buildProductWhatsAppUrl(watchName: string, colorName: string, priceEur: number): string {
  return buildWhatsAppUrl(
    `Bonjour ${SHOP_NAME}, je souhaite commander la montre ${watchName} (Couleur : ${colorName}) au prix de ${formatPriceEur(priceEur)}.`
  );
}

export function buildOrderWhatsAppUrl(order: OrderRecord): string {
  const lines = order.items
    .map(
      (item) =>
        `• ${item.quantity}x ${item.name} (${item.color_name}) — ${formatPriceEur(item.line_total_eur)}`
    )
    .join('\n');
  const msg = [
    `Bonjour ${SHOP_NAME}, voici ma commande ${order.ref} :`,
    lines,
    `Total : ${formatPriceEur(order.total_eur)}`,
    `Client : ${order.customer_name} (${order.customer_phone})`,
    `Livraison : ${order.district}, ${order.address}`,
  ].join('\n');
  return buildWhatsAppUrl(msg);
}

function saveOrderMeta(ref: string, status: OrderStatus, createdAt: string): void {
  if (typeof window === 'undefined') return;
  try {
    const raw = window.localStorage.getItem(ORDERS_META_STORAGE_KEY);
    const list: StoredOrderMeta[] = raw ? (JSON.parse(raw) as StoredOrderMeta[]) : [];
    const filtered = list.filter((item) => item.ref !== ref).slice(0, 9);
    filtered.unshift({ ref, status, created_at: createdAt });
    window.localStorage.setItem(ORDERS_META_STORAGE_KEY, JSON.stringify(filtered));
  } catch {
    // Ignore storage quota errors
  }
}

function generateSecureOrderRef(): string {
  const yearShort = new Date().getFullYear().toString().slice(-2);
  const bytes = new Uint8Array(4);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i++) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('').toUpperCase();
  return `CMD-${yearShort}-${hex}`;
}

interface RpcOrderResponse {
  ref: string;
  status: OrderStatus;
  payment_method: PaymentMethod;
  customer_name?: string;
  customer_phone?: string;
  district: string;
  address?: string;
  customer_email?: string | null;
  note?: string | null;
  items: OrderItemSnapshot[];
  subtotal_fcfa: number;
  delivery_fee_fcfa: number;
  total_fcfa: number;
  created_at: string;
}

/**
 * Crée une commande via la RPC serveur `create_order` (recalcul strict des prix,
 * contrôle de disponibilité, statut forcé `en_attente`, anti-spam).
 */
export async function createOrder(payload: CreateOrderPayload): Promise<OrderRecord> {
  const customerName = payload.customer_name.trim();
  if (!customerName) throw new Error('Le nom complet est obligatoire.');

  const formattedPhone = normalizeBeninPhone(payload.customer_phone);

  const district = payload.district.trim();
  if (!district) throw new Error('Le quartier ou la ville est obligatoire.');

  const address = payload.address.trim();
  if (!address) throw new Error("L'adresse ou repère de livraison est obligatoire.");

  if (!payload.items || payload.items.length === 0) {
    throw new Error('Votre panier est vide.');
  }

  const sb = getSupabaseClient();
  if (isSupabaseConfigured && sb) {
    const { data, error } = await sb.rpc('create_order', {
      p_customer_name: customerName,
      p_customer_phone: formattedPhone,
      p_district: district,
      p_address: address,
      p_customer_email: payload.customer_email?.trim() || null,
      p_note: payload.note?.trim() || null,
      p_payment_method: payload.payment_method,
      p_items: payload.items.map((line) => ({
        watch_id: line.watch_id,
        color_name: line.color_name || 'Standard',
        quantity: Math.min(5, Math.max(1, Math.floor(line.quantity || 1))),
      })),
    });

    if (error || !data) {
      throw new Error(error?.message || "Impossible d'enregistrer la commande.");
    }

    const row = data as unknown as RpcOrderResponse;
    const record: OrderRecord = {
      ref: row.ref,
      status: row.status,
      payment_method: row.payment_method,
      customer_name: row.customer_name || customerName,
      customer_phone: row.customer_phone || formattedPhone,
      district: row.district,
      address: row.address || address,
      customer_email: row.customer_email || undefined,
      note: row.note || undefined,
      items: Array.isArray(row.items) ? row.items : [],
      subtotal_eur: Number(row.subtotal_fcfa) || 0,
      delivery_fee_eur: Number(row.delivery_fee_fcfa) || 0,
      total_eur: Number(row.total_fcfa) || 0,
      created_at: row.created_at || new Date().toISOString(),
    };

    saveOrderMeta(record.ref, record.status, record.created_at);
    return record;
  }

  // Fallback local uniquement si Supabase n'est pas configuré en développement
  let subtotal = 0;
  const validatedItems: OrderItemSnapshot[] = [];

  const catalog = [...getCachedCatalogSync(), ...WATCHES];
  for (const line of payload.items) {
    const watch = catalog.find((w) => w.id === line.watch_id);
    if (!watch) {
      throw new Error(`Modèle introuvable : ${line.watch_id}`);
    }
    if (watch.isAvailable === false) {
      throw new Error(`Le modèle ${watch.name} est actuellement indisponible.`);
    }
    const qty = Math.min(5, Math.max(1, Math.floor(line.quantity || 1)));
    const finish =
      watch.finishes.find((f) => f.label === line.color_name || f.id === line.color_name) ||
      watch.finishes[0];
    const lineTotal = watch.priceEur * qty;
    subtotal += lineTotal;
    validatedItems.push({
      watch_id: watch.id,
      reference: watch.reference,
      name: watch.name,
      color_name: finish.label,
      quantity: qty,
      unit_price_eur: watch.priceEur,
      line_total_eur: lineTotal,
    });
  }

  const deliveryFee =
    subtotal === 0 || subtotal >= DEFAULT_DELIVERY_SETTINGS.freeDeliveryThresholdFcfa
      ? 0
      : DEFAULT_DELIVERY_SETTINGS.deliveryFeeFcfa;
  const total = subtotal + deliveryFee;
  const ref = generateSecureOrderRef();

  const record: OrderRecord = {
    ref,
    status: 'en_attente',
    payment_method: payload.payment_method,
    customer_name: customerName,
    customer_phone: formattedPhone,
    district,
    address,
    customer_email: payload.customer_email?.trim() || undefined,
    note: payload.note?.trim() || undefined,
    items: validatedItems,
    subtotal_eur: subtotal,
    delivery_fee_eur: deliveryFee,
    total_eur: total,
    created_at: new Date().toISOString(),
  };

  saveOrderMeta(record.ref, record.status, record.created_at);
  return record;
}

/**
 * Récupère le statut d'une commande via la RPC `get_order_status(ref, phone)`.
 * Ne divulgue jamais les autres commandes ni les coordonnées complètes.
 */
export async function fetchOrderStatus(
  ref: string,
  phone: string,
  existing?: OrderRecord | null
): Promise<OrderRecord | null> {
  const sb = getSupabaseClient();
  if (isSupabaseConfigured && sb) {
    try {
      const { data, error } = await sb.rpc('get_order_status', {
        p_ref: ref,
        p_phone: phone,
      });

      if (!error && data) {
        const row = data as unknown as RpcOrderResponse;
        saveOrderMeta(row.ref, row.status, row.created_at);
        return {
          ref: row.ref,
          status: row.status,
          payment_method: row.payment_method,
          customer_name: existing?.customer_name || '',
          customer_phone: existing?.customer_phone || phone,
          district: row.district,
          address: existing?.address || '',
          customer_email: existing?.customer_email,
          note: existing?.note,
          items: Array.isArray(row.items) ? row.items : [],
          subtotal_eur: Number(row.subtotal_fcfa) || 0,
          delivery_fee_eur: Number(row.delivery_fee_fcfa) || 0,
          total_eur: Number(row.total_fcfa) || 0,
          created_at: row.created_at,
        };
      }
    } catch {
      return null;
    }
  }
  return existing || null;
}
