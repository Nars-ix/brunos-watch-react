import { createClient, SupabaseClient } from '@supabase/supabase-js';

const env = (import.meta as unknown as { env?: Record<string, string> }).env || {};

export const SUPABASE_URL = (env.VITE_SUPABASE_URL || '').trim();
export const SUPABASE_ANON_KEY = (env.VITE_SUPABASE_ANON_KEY || '').trim();
export const SUPABASE_BUCKET = 'watch-media';

export const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

const ALLOWED_IMAGE_MIME_TYPES = new Set(['image/png', 'image/jpeg', 'image/webp']);
const ALLOWED_IMAGE_EXTENSIONS = new Set(['png', 'jpg', 'jpeg', 'webp']);
const MAX_UPLOAD_BYTES = 3 * 1024 * 1024; // 3 Mo

let client: SupabaseClient | null = null;

export function getSupabaseClient(): SupabaseClient | null {
  if (!isSupabaseConfigured) return null;
  if (!client) {
    client = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  }
  return client;
}

export async function uploadWatchMedia(file: File, folder: 'watches' | 'watch_colors'): Promise<string> {
  const sb = getSupabaseClient();
  if (!sb) throw new Error('Supabase non configuré.');

  if (!ALLOWED_IMAGE_MIME_TYPES.has(file.type)) {
    throw new Error('Format non autorisé. Utilisez uniquement PNG, JPG ou WebP.');
  }

  if (file.size <= 0 || file.size > MAX_UPLOAD_BYTES) {
    throw new Error('Fichier trop volumineux (taille maximale : 3 Mo).');
  }

  const rawExt = (file.name.split('.').pop() || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  const mimeExt = file.type === 'image/webp' ? 'webp' : file.type === 'image/jpeg' ? 'jpg' : 'png';
  const safeExt = ALLOWED_IMAGE_EXTENSIONS.has(rawExt) ? rawExt : mimeExt;

  const baseName = file.name
    .replace(/\.[^.]+$/, '')
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, '-')
    .slice(0, 48);
  const filePath = `${folder}/${baseName || 'montre'}-${Date.now()}.${safeExt}`;

  const { error } = await sb.storage.from(SUPABASE_BUCKET).upload(filePath, file, {
    cacheControl: '3600',
    contentType: file.type,
    upsert: false,
  });

  if (error) {
    throw new Error(`Erreur upload image : ${error.message}`);
  }

  const { data } = sb.storage.from(SUPABASE_BUCKET).getPublicUrl(filePath);
  return data.publicUrl;
}
