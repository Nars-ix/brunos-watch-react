import { formatPriceEur, WATCHES } from '../data/watches';
import { getCachedCatalogSync } from './catalog';
import { getSupabaseClient, isSupabaseConfigured } from './supabase';

export const SHOP_NAME = "Bruno's Watch";
export const WHATSAPP_NUMBER = '2290140511967';
export const SHOP_EMAIL = 'zomakpeezechiel@icloud.com';
export const SHOP_CITY = 'Cotonou, République du Bénin';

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

const ORDERS_STORAGE_KEY = 'brunos_watch_orders_v1';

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

function readStoredOrders(): Record<string, OrderRecord> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(ORDERS_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Record<string, OrderRecord>) : {};
  } catch {
    return {};
  }
}

function writeStoredOrders(orders: Record<string, OrderRecord>): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
  } catch {
    // Ignore storage quota errors
  }
}

function generateOrderRef(): string {
  const yearShort = new Date().getFullYear().toString().slice(-2);
  const rand = Math.floor(100000 + Math.random() * 900000);
  return `CMD-${yearShort}-${rand}`;
}

/**
 * Crée une commande en vérifiant la disponibilité et en recalculant les prix côté serveur (ou fallback catalogue local).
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
    const watchIds = payload.items
      .map((l) => Number(l.watch_id))
      .filter((n) => Number.isFinite(n));

    const [{ data: dbWatches }, { data: dbSettings }] = await Promise.all([
      sb.from('watches').select('id, name, slug, price, is_available').in('id', watchIds),
      sb.from('shop_settings').select('delivery_fee_fcfa, free_delivery_threshold_fcfa').eq('id', 1).maybeSingle(),
    ]);

    let subtotal = 0;
    const validatedItems: OrderItemSnapshot[] = [];

    for (const line of payload.items) {
      const dbWatch = (dbWatches || []).find((w) => String(w.id) === String(line.watch_id));
      if (!dbWatch) {
        throw new Error(`Modèle introuvable : ${line.watch_id}`);
      }
      if (!dbWatch.is_available) {
        throw new Error(`Le modèle ${dbWatch.name} est actuellement indisponible.`);
      }
      const qty = Math.min(5, Math.max(1, Math.floor(line.quantity || 1)));
      const unitPrice = Number(dbWatch.price) || 0;
      const lineTotal = unitPrice * qty;
      subtotal += lineTotal;
      validatedItems.push({
        watch_id: String(dbWatch.id),
        reference: String(dbWatch.slug || dbWatch.id).toUpperCase(),
        name: dbWatch.name,
        color_name: line.color_name || 'Standard',
        quantity: qty,
        unit_price_eur: unitPrice,
        line_total_eur: lineTotal,
      });
    }

    const fee = dbSettings?.delivery_fee_fcfa ?? 1500;
    const threshold = dbSettings?.free_delivery_threshold_fcfa ?? 30000;
    const deliveryFee = subtotal === 0 || subtotal >= threshold ? 0 : fee;
    const total = subtotal + deliveryFee;
    const ref = generateOrderRef();

    const { error: insertErr } = await sb.from('orders').insert({
      ref,
      status: 'en_attente',
      payment_method: payload.payment_method,
      customer_name: customerName,
      customer_phone: formattedPhone,
      district,
      address,
      customer_email: payload.customer_email?.trim() || null,
      note: payload.note?.trim() || null,
      items: validatedItems,
      subtotal_fcfa: subtotal,
      delivery_fee_fcfa: deliveryFee,
      total_fcfa: total,
    });

    if (insertErr) {
      throw new Error(`Impossible d'enregistrer la commande : ${insertErr.message}`);
    }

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

    const orders = readStoredOrders();
    orders[ref] = record;
    writeStoredOrders(orders);
    return record;
  }

  const apiBase = (import.meta as unknown as { env?: Record<string, string> }).env?.VITE_API_BASE_URL;
  if (apiBase) {
    const res = await fetch(`${apiBase.replace(/\/$/, '')}/api/orders/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...payload,
        customer_name: customerName,
        customer_phone: formattedPhone,
        district,
        address,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data?.error || 'Impossible de créer la commande.');
    }
    return data as OrderRecord;
  }

  // Source de vérité catalogue local (le client n'envoie que watch_id, color_name, quantity)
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

  const deliveryFee = subtotal === 0 || subtotal >= 30000 ? 0 : 1500;
  const total = subtotal + deliveryFee;
  const ref = generateOrderRef();

  const record: OrderRecord = {
    ref,
    status: payload.payment_method === 'fedapay' ? 'en_attente' : 'en_attente',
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

  const orders = readStoredOrders();
  orders[ref] = record;
  writeStoredOrders(orders);

  return record;
}

export async function fetchOrderStatus(ref: string): Promise<OrderRecord | null> {
  const sb = getSupabaseClient();
  if (isSupabaseConfigured && sb) {
    try {
      const { data } = await sb.from('orders').select('*').eq('ref', ref).maybeSingle();
      if (data) {
        return {
          ref: data.ref,
          status: data.status,
          payment_method: data.payment_method,
          customer_name: data.customer_name,
          customer_phone: data.customer_phone,
          district: data.district,
          address: data.address,
          customer_email: data.customer_email || undefined,
          note: data.note || undefined,
          items: (data.items as OrderItemSnapshot[]) || [],
          subtotal_eur: data.subtotal_fcfa,
          delivery_fee_eur: data.delivery_fee_fcfa,
          total_eur: data.total_fcfa,
          created_at: data.created_at,
        };
      }
    } catch {
      // Fallback below
    }
  }
  const apiBase = (import.meta as unknown as { env?: Record<string, string> }).env?.VITE_API_BASE_URL;
  if (apiBase) {
    try {
      const res = await fetch(`${apiBase.replace(/\/$/, '')}/api/orders/${encodeURIComponent(ref)}/status/`);
      if (res.ok) return (await res.json()) as OrderRecord;
    } catch {
      // Fallback to local storage
    }
  }
  const orders = readStoredOrders();
  return orders[ref] || null;
}

export function updateLocalOrderStatus(ref: string, status: OrderStatus): OrderRecord | null {
  const orders = readStoredOrders();
  const existing = orders[ref];
  if (!existing) return null;
  const updated: OrderRecord = { ...existing, status };
  orders[ref] = updated;
  writeStoredOrders(orders);
  return updated;
}
