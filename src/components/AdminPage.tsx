import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Session } from '@supabase/supabase-js';
import {
  ArrowLeft,
  Check,
  Clock,
  LogOut,
  Package,
  Palette,
  Percent,
  Plus,
  Search,
  Settings,
  ShoppingBag,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { formatPriceEur, resolveWatchPricing } from '../data/watches';
import { invalidateCatalogCache } from '../services/catalog';
import { OrderStatus } from '../services/orders';
import { getSupabaseClient, isSupabaseConfigured, uploadWatchMedia } from '../services/supabase';

interface AdminWatchColor {
  id: number;
  watch_id: number;
  name: string;
  hex_color: string;
  image_url: string | null;
  position: number;
}

interface AdminWatch {
  id: number;
  name: string;
  slug: string;
  price: number;
  promo_price?: number | null;
  promo_starts_at?: string | null;
  promo_ends_at?: string | null;
  gender: 'Homme' | 'Femme' | 'Mixte';
  is_available: boolean;
  is_new: boolean;
  image_url: string | null;
  description: string;
  position: number;
  watch_colors?: AdminWatchColor[];
}

interface AdminOrder {
  id: number;
  ref: string;
  status: OrderStatus;
  payment_method: string;
  customer_name: string;
  customer_phone: string;
  district: string;
  address: string;
  items: { name: string; color_name: string; quantity: number; line_total_eur: number }[];
  total_fcfa: number;
  created_at: string;
}

interface AdminSettings {
  shop_name: string;
  whatsapp_number: string;
  contact_email: string;
  city: string;
  opening_hours: string;
  delivery_fee_fcfa: number;
  free_delivery_threshold_fcfa: number;
  global_promo_active: boolean;
  global_promo_label: string;
  global_promo_percent: number;
  global_promo_starts_at: string | null;
  global_promo_ends_at: string | null;
}

interface AdminPageProps {
  onBackHome: () => void;
}

type AdminTab = 'watches' | 'promos' | 'orders' | 'settings';

function slugifyName(val: string): string {
  return val
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export const AdminPage: React.FC<AdminPageProps> = ({ onBackHome }) => {
  const sb = getSupabaseClient();
  const [session, setSession] = useState<Session | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [isAdminUser, setIsAdminUser] = useState<boolean | null>(null);

  // Login form
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [lockUntil, setLockUntil] = useState<number>(0);

  // Dashboard state
  const [tab, setTab] = useState<AdminTab>('watches');
  const [watches, setWatches] = useState<AdminWatch[]>([]);
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [settings, setSettings] = useState<AdminSettings>({
    shop_name: "Bruno's Watch",
    whatsapp_number: '2290140511967',
    contact_email: 'zomakpeezechiel@icloud.com',
    city: 'Cotonou',
    opening_hours: '7j/7, de 8h à 20h',
    delivery_fee_fcfa: 1500,
    free_delivery_threshold_fcfa: 30000,
    global_promo_active: false,
    global_promo_label: '',
    global_promo_percent: 0,
    global_promo_starts_at: null,
    global_promo_ends_at: null,
  });
  const [searchQ, setSearchQ] = useState('');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  // Quick distinct promo form state (inside Promotions tab)
  const [promoTargetWatchId, setPromoTargetWatchId] = useState<string>('');
  const [promoTargetPrice, setPromoTargetPrice] = useState<string>('');
  const [promoTargetEndsAt, setPromoTargetEndsAt] = useState<string>('');

  // Watch form state
  const [editingWatch, setEditingWatch] = useState<Partial<AdminWatch> | null>(null);
  const [uploadingImg, setUploadingImg] = useState(false);
  const [savingWatch, setSavingWatch] = useState(false);

  // Color management for selected watch (stockage par ID uniquement pour éviter toute boucle de refetch)
  const [colorWatchId, setColorWatchId] = useState<number | null>(null);
  const [newColorName, setNewColorName] = useState('');
  const [newColorHex, setNewColorHex] = useState('#181B22');
  const [newColorImgUrl, setNewColorImgUrl] = useState('');

  const colorWatch = useMemo(
    () => (colorWatchId !== null ? watches.find((w) => w.id === colorWatchId) || null : null),
    [watches, colorWatchId]
  );

  // Fermeture des modales via touche Échap
  useEffect(() => {
    if (!colorWatchId && !editingWatch) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setColorWatchId(null);
        setEditingWatch(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [colorWatchId, editingWatch]);

  // Empêche l'indexation de l'espace d'administration par les moteurs de recherche
  useEffect(() => {
    const meta = document.createElement('meta');
    meta.name = 'robots';
    meta.content = 'noindex, nofollow';
    document.head.appendChild(meta);
    return () => {
      document.head.removeChild(meta);
    };
  }, []);

  useEffect(() => {
    if (!sb) {
      setAuthChecked(true);
      return;
    }
    sb.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setAuthChecked(true);
    });
    const { data: listener } = sb.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      if (!nextSession) {
        setIsAdminUser(null);
      }
    });
    return () => {
      listener.subscription.unsubscribe();
    };
  }, [sb]);

  // Vérification serveur du rôle administrateur (table public.admins)
  useEffect(() => {
    if (!sb || !session) {
      setIsAdminUser(null);
      return;
    }
    let active = true;
    setIsAdminUser(null);
    Promise.resolve(sb.rpc('is_admin'))
      .then(({ data, error }) => {
        if (!active) return;
        if (error) {
          setIsAdminUser(false);
          return;
        }
        setIsAdminUser(Boolean(data));
      })
      .catch(() => {
        if (active) setIsAdminUser(false);
      });
    return () => {
      active = false;
    };
  }, [sb, session]);

  const notify = (msg: string) => {
    setStatusMsg(msg);
    window.setTimeout(() => setStatusMsg((c) => (c === msg ? null : c)), 3200);
  };

  const loadAll = useCallback(async () => {
    if (!sb || !session) return;
    const [{ data: wData }, { data: oData }, { data: sData }] = await Promise.all([
      sb
        .from('watches')
        .select('*, watch_colors(*)')
        .order('position', { ascending: true })
        .order('name', { ascending: true }),
      sb.from('orders').select('*').order('created_at', { ascending: false }),
      sb.from('shop_settings').select('*').eq('id', 1).maybeSingle(),
    ]);

    if (wData) {
      setWatches(wData as unknown as AdminWatch[]);
    }
    if (oData) setOrders(oData as unknown as AdminOrder[]);
    if (sData) {
      setSettings({
        shop_name: sData.shop_name,
        whatsapp_number: sData.whatsapp_number,
        contact_email: sData.contact_email,
        city: sData.city,
        opening_hours: sData.opening_hours,
        delivery_fee_fcfa: sData.delivery_fee_fcfa,
        free_delivery_threshold_fcfa: sData.free_delivery_threshold_fcfa,
        global_promo_active: Boolean(sData.global_promo_active),
        global_promo_label: sData.global_promo_label || '',
        global_promo_percent: Number(sData.global_promo_percent) || 0,
        global_promo_starts_at: sData.global_promo_starts_at || null,
        global_promo_ends_at: sData.global_promo_ends_at || null,
      });
    }
  }, [sb, session]);

  useEffect(() => {
    if (session && isAdminUser === true) {
      loadAll();
    }
  }, [session, isAdminUser, loadAll]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sb) return;
    if (Date.now() < lockUntil) {
      const secs = Math.ceil((lockUntil - Date.now()) / 1000);
      setAuthError(`Trop de tentatives échouées. Réessayez dans ${secs} s.`);
      return;
    }
    setAuthError(null);
    setAuthLoading(true);
    const { error } = await sb.auth.signInWithPassword({ email, password });
    setAuthLoading(false);
    if (error) {
      const nextFails = failedAttempts + 1;
      setFailedAttempts(nextFails);
      if (nextFails >= 5) {
        setLockUntil(Date.now() + 30000);
        setFailedAttempts(0);
        setAuthError('Trop de tentatives échouées. Patientez 30 secondes avant de réessayer.');
      } else {
        setAuthError('Identifiants incorrects ou compte non autorisé.');
      }
      return;
    }
    setFailedAttempts(0);
    setLockUntil(0);
  };

  const handleLogout = async () => {
    if (!sb) return;
    await sb.auth.signOut();
  };

  const handleUploadWatchPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editingWatch) return;
    setUploadingImg(true);
    try {
      const url = await uploadWatchMedia(file, 'watches');
      setEditingWatch({ ...editingWatch, image_url: url });
      notify('Photo téléversée avec succès.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Erreur upload.');
    } finally {
      setUploadingImg(false);
    }
  };

  const handleSaveWatch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sb || !editingWatch || !editingWatch.name?.trim()) return;
    setSavingWatch(true);
    const cleanPrice = Math.max(0, Number(editingWatch.price) || 0);
    const rawPromo =
      editingWatch.promo_price != null && Number(editingWatch.promo_price) > 0
        ? Number(editingWatch.promo_price)
        : null;

    if (rawPromo !== null && rawPromo >= cleanPrice) {
      setSavingWatch(false);
      notify('Le prix promo doit être strictement inférieur au prix normal.');
      return;
    }

    const payload = {
      name: editingWatch.name.trim(),
      slug: (editingWatch.slug || slugifyName(editingWatch.name)).trim(),
      price: cleanPrice,
      promo_price: rawPromo,
      promo_starts_at:
        rawPromo !== null && editingWatch.promo_starts_at ? editingWatch.promo_starts_at : null,
      promo_ends_at:
        rawPromo !== null && editingWatch.promo_ends_at ? editingWatch.promo_ends_at : null,
      gender: editingWatch.gender || 'Mixte',
      is_available: editingWatch.is_available !== false,
      is_new: Boolean(editingWatch.is_new),
      image_url: editingWatch.image_url || null,
      description: editingWatch.description || '',
      position: Number(editingWatch.position) || 0,
    };

    const { error } = editingWatch.id
      ? await sb.from('watches').update(payload).eq('id', editingWatch.id)
      : await sb.from('watches').insert(payload);

    setSavingWatch(false);
    if (error) {
      notify(`Erreur : ${error.message}`);
      return;
    }

    invalidateCatalogCache();
    setEditingWatch(null);
    notify('Montre enregistrée.');
    await loadAll();
  };

  const handleDeleteWatch = async (w: AdminWatch) => {
    if (!sb || !window.confirm(`Supprimer définitivement « ${w.name} » ?`)) return;
    const { error } = await sb.from('watches').delete().eq('id', w.id);
    if (error) {
      notify(`Erreur : ${error.message}`);
      return;
    }
    invalidateCatalogCache();
    notify('Montre supprimée.');
    await loadAll();
  };

  const handleToggleAvailable = async (w: AdminWatch) => {
    if (!sb) return;
    const { error } = await sb
      .from('watches')
      .update({ is_available: !w.is_available })
      .eq('id', w.id);
    if (!error) {
      invalidateCatalogCache();
      await loadAll();
    }
  };

  const handleUploadColorPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImg(true);
    try {
      const url = await uploadWatchMedia(file, 'watch_colors');
      setNewColorImgUrl(url);
      notify('Photo couleur prête.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Erreur upload.');
    } finally {
      setUploadingImg(false);
    }
  };

  const handleAddColor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sb || !colorWatch || !newColorName.trim()) return;
    const { error } = await sb.from('watch_colors').insert({
      watch_id: colorWatch.id,
      name: newColorName.trim(),
      hex_color: newColorHex || '#181B22',
      image_url: newColorImgUrl || null,
      position: (colorWatch.watch_colors?.length || 0) + 1,
    });
    if (error) {
      notify(`Erreur : ${error.message}`);
      return;
    }
    invalidateCatalogCache();
    setNewColorName('');
    setNewColorHex('#181B22');
    setNewColorImgUrl('');
    notify('Couleur ajoutée.');
    await loadAll();
  };

  const handleDeleteColor = async (colorId: number) => {
    if (!sb) return;
    await sb.from('watch_colors').delete().eq('id', colorId);
    invalidateCatalogCache();
    await loadAll();
  };

  const handleUpdateOrderStatus = async (orderId: number, status: OrderStatus) => {
    if (!sb) return;
    const { error } = await sb.from('orders').update({ status }).eq('id', orderId);
    if (!error) {
      notify('Statut mis à jour.');
      await loadAll();
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sb) return;
    const { error } = await sb.from('shop_settings').upsert({ id: 1, ...settings });
    if (error) {
      notify(`Erreur : ${error.message}`);
      return;
    }
    invalidateCatalogCache();
    notify('Paramètres enregistrés.');
  };

  const handleSaveGlobalPromo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sb) return;
    if (settings.global_promo_active && (settings.global_promo_percent < 1 || settings.global_promo_percent > 90)) {
      notify('Le pourcentage de promo générale doit être compris entre 1% et 90%.');
      return;
    }
    const { error } = await sb.from('shop_settings').upsert({
      id: 1,
      ...settings,
      global_promo_percent: settings.global_promo_active ? settings.global_promo_percent : 0,
    });
    if (error) {
      notify(`Erreur : ${error.message}`);
      return;
    }
    invalidateCatalogCache();
    notify(
      settings.global_promo_active
        ? `Promotion générale (-${settings.global_promo_percent}%) enregistrée.`
        : 'Promotion générale désactivée.'
    );
    await loadAll();
  };

  const handleQuickApplyWatchPromo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sb || !promoTargetWatchId) return;
    const target = watches.find((w) => String(w.id) === promoTargetWatchId);
    if (!target) return;
    const cleanPromo = Number(promoTargetPrice);
    if (!Number.isFinite(cleanPromo) || cleanPromo <= 0 || cleanPromo >= target.price) {
      notify('Le prix promo doit être strictement inférieur au prix normal de la montre.');
      return;
    }
    const { error } = await sb
      .from('watches')
      .update({
        promo_price: cleanPromo,
        promo_starts_at: null,
        promo_ends_at: promoTargetEndsAt ? new Date(promoTargetEndsAt).toISOString() : null,
      })
      .eq('id', target.id);
    if (error) {
      notify(`Erreur : ${error.message}`);
      return;
    }
    invalidateCatalogCache();
    setPromoTargetWatchId('');
    setPromoTargetPrice('');
    setPromoTargetEndsAt('');
    notify(`Promotion appliquée sur ${target.name}.`);
    await loadAll();
  };

  const handleRemoveWatchPromo = async (w: AdminWatch) => {
    if (!sb) return;
    const { error } = await sb
      .from('watches')
      .update({ promo_price: null, promo_starts_at: null, promo_ends_at: null })
      .eq('id', w.id);
    if (error) {
      notify(`Erreur : ${error.message}`);
      return;
    }
    invalidateCatalogCache();
    notify(`Promotion retirée de ${w.name}.`);
    await loadAll();
  };

  if (!isSupabaseConfigured) {
    return (
      <div className="min-h-screen bg-[var(--bezel)] px-4 py-12">
        <div className="mx-auto max-w-xl rounded-3xl border border-[#DCE1E9] bg-white p-8 shadow-sm">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5F6572] hover:text-[#16181D] cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Retour au site
          </button>
          <h1 className="font-display mt-4 text-3xl font-semibold text-[#16181D]">
            Administration Bruno's Watch
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#5F6572]">
            La base de données Supabase n'est pas encore reliée. Ajoutez ces deux variables dans
            votre fichier <code className="rounded bg-[#F5F6F8] px-1.5 py-0.5">.env</code> ou dans
            Vercel (<strong>Settings → Environment Variables</strong>) :
          </p>
          <pre className="mt-4 overflow-x-auto rounded-2xl bg-[#17191F] p-4 text-xs text-white">
            {`VITE_SUPABASE_URL=https://votre-projet.supabase.co\nVITE_SUPABASE_ANON_KEY=votre_cle_anon_publique`}
          </pre>
        </div>
      </div>
    );
  }

  if (!authChecked || (session && isAdminUser === null)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--bezel)] text-sm text-[#5F6572]">
        Vérification des droits d'administration...
      </div>
    );
  }

  if (session && isAdminUser === false) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--bezel)] px-4 py-12">
        <div className="w-full max-w-md rounded-3xl border border-[#DCE1E9] bg-white p-8 shadow-lg">
          <h1 className="font-display text-3xl font-semibold text-[#16181D]">Accès refusé</h1>
          <p className="mt-2 text-xs leading-relaxed text-[#5F6572]">
            Le compte connecté ({session.user.email}) ne figure pas dans la table{' '}
            <code className="rounded bg-[#F5F6F8] px-1.5 py-0.5">public.admins</code>. Ajoutez-le
            depuis l'éditeur SQL Supabase ou déconnectez-vous.
          </p>
          <div className="mt-6 flex gap-3">
            <button
              type="button"
              onClick={handleLogout}
              className="flex-1 rounded-full bg-[#181B22] py-3 text-xs font-medium text-white hover:bg-[#2A2F3B] cursor-pointer"
            >
              Se déconnecter
            </button>
            <button
              type="button"
              onClick={onBackHome}
              className="rounded-full border border-[#D8DEE7] bg-white px-5 py-3 text-xs font-medium text-[#16181D] hover:border-[#181B22] cursor-pointer"
            >
              Retour au site
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--bezel)] px-4 py-12">
        <div className="w-full max-w-md rounded-3xl border border-[#DCE1E9] bg-white p-8 shadow-lg">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5F6572] hover:text-[#16181D] cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Retour à la boutique
          </button>
          <h1 className="font-display mt-4 text-3xl font-semibold text-[#16181D]">
            Gestion Bruno's Watch
          </h1>
          <p className="mt-1 text-xs text-[#5F6572]">
            Connectez-vous avec votre compte administrateur.
          </p>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            {authError && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800">
                {authError}
              </div>
            )}
            <div>
              <label className="block text-xs font-medium text-[#16181D]" htmlFor="adm-email">
                Adresse e-mail
              </label>
              <input
                id="adm-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@brunoswatch.bj"
                className="mt-1.5 w-full rounded-xl border border-[#D8DEE7] bg-[#F7F8FA] px-3.5 py-2.5 text-sm text-[#16181D] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#16181D]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#16181D]" htmlFor="adm-pass">
                Mot de passe
              </label>
              <input
                id="adm-pass"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[#D8DEE7] bg-[#F7F8FA] px-3.5 py-2.5 text-sm text-[#16181D] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#16181D]"
              />
            </div>
            <button
              type="submit"
              disabled={authLoading}
              className="w-full rounded-full bg-[#181B22] py-3.5 text-xs font-medium text-white hover:bg-[#2A2F3B] cursor-pointer"
            >
              {authLoading ? 'Connexion...' : 'Se connecter'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  const filteredWatches = watches.filter(
    (w) =>
      !searchQ.trim() ||
      w.name.toLowerCase().includes(searchQ.trim().toLowerCase()) ||
      w.gender.toLowerCase().includes(searchQ.trim().toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[var(--bezel)] px-4 py-6 sm:px-8">
      <div className="mx-auto max-w-[1320px] rounded-[28px] border border-[#DCE1E9] bg-[#F7F8FA] p-5 sm:p-8 shadow-sm">
        {/* Top Bar */}
        <div className="flex flex-col gap-4 border-b border-[#DFE4EC] pb-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <button
              type="button"
              onClick={onBackHome}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5F6572] hover:text-[#16181D] cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Voir la boutique en ligne
            </button>
            <h1 className="font-display mt-2 text-3xl sm:text-4xl font-semibold text-[#16181D]">
              Administration · {settings.shop_name}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {[
              { id: 'watches', label: `Montres (${watches.length})`, icon: ShoppingBag },
              {
                id: 'promos',
                label: `Promotions${
                  settings.global_promo_active
                    ? ` (-${settings.global_promo_percent}%)`
                    : watches.some((w) => w.promo_price && w.promo_price < w.price)
                    ? ` (${watches.filter((w) => w.promo_price && w.promo_price < w.price).length})`
                    : ''
                }`,
                icon: Percent,
              },
              { id: 'orders', label: `Commandes (${orders.length})`, icon: Package },
              { id: 'settings', label: 'Paramètres', icon: Settings },
            ].map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id as AdminTab)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-medium transition cursor-pointer ${
                    active
                      ? 'bg-[#181B22] text-white'
                      : 'bg-white text-[#16181D] border border-[#D8DEE7] hover:border-[#181B22]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {item.label}
                </button>
              );
            })}
            <button
              type="button"
              onClick={handleLogout}
              title="Déconnexion"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#D8DEE7] bg-white px-3.5 py-2 text-xs text-[#5F6572] hover:text-[#16181D] cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              Quitter
            </button>
          </div>
        </div>

        {statusMsg && (
          <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#181B22] px-4 py-2 text-xs font-medium text-white">
            <Check className="h-3.5 w-3.5" />
            {statusMsg}
          </div>
        )}

        {/* TAB 1: MONTRES */}
        {tab === 'watches' && (
          <div className="mt-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="relative flex-1 max-w-sm">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#5F6572]" />
                <input
                  type="search"
                  value={searchQ}
                  onChange={(e) => setSearchQ(e.target.value)}
                  placeholder="Rechercher une montre..."
                  className="h-10 w-full rounded-full border border-[#D8DEE7] bg-white pl-10 pr-4 text-xs text-[#16181D] focus:outline-none focus:ring-2 focus:ring-[#16181D]"
                />
              </div>
              <button
                type="button"
                onClick={() =>
                  setEditingWatch({
                    name: '',
                    slug: '',
                    price: 25000,
                    promo_price: null,
                    promo_starts_at: null,
                    promo_ends_at: null,
                    gender: 'Homme',
                    is_available: true,
                    is_new: false,
                    image_url: '',
                    description: '',
                    position: watches.length + 1,
                  })
                }
                className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#181B22] px-5 py-2.5 text-xs font-medium text-white hover:bg-[#2A2F3B] cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                Ajouter une montre
              </button>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filteredWatches.map((w) => {
                const pricing = resolveWatchPricing(
                  w.price,
                  w.promo_price,
                  w.promo_starts_at,
                  w.promo_ends_at
                );
                return (
                <div
                  key={w.id}
                  className="flex gap-3.5 rounded-2xl border border-[#DCE1E9] bg-white p-3.5"
                >
                  <div className="relative flex h-24 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#EEF1F5]">
                    {pricing.isPromoActive && pricing.promoPercent && (
                      <span className="absolute left-1 top-1 rounded-full bg-[#B42318] px-1.5 py-0.5 text-[9px] font-semibold text-white">
                        -{pricing.promoPercent}%
                      </span>
                    )}
                    {w.image_url ? (
                      <img src={w.image_url} alt={w.name} className="h-full w-full object-contain p-1.5" />
                    ) : (
                      <Clock className="h-6 w-6 text-[#9AA1AE]" />
                    )}
                  </div>
                  <div className="flex flex-1 flex-col justify-between min-w-0">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-display text-lg font-semibold text-[#16181D] truncate">
                          {w.name}
                        </h3>
                        <button
                          type="button"
                          onClick={() => handleToggleAvailable(w)}
                          className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-medium cursor-pointer ${
                            w.is_available
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-rose-50 text-rose-700'
                          }`}
                        >
                          {w.is_available ? 'Dispo' : 'Rupture'}
                        </button>
                      </div>
                      <p className="text-xs font-semibold tabular-nums text-[#16181D]">
                        {pricing.isPromoActive ? (
                          <>
                            <span className="text-[#B42318]">{formatPriceEur(pricing.effectivePrice)}</span>{' '}
                            <span className="font-normal text-[#8E95A2] line-through">
                              {formatPriceEur(w.price)}
                            </span>
                          </>
                        ) : (
                          formatPriceEur(w.price)
                        )}{' '}
                        · <span className="font-normal text-[#5F6572]">{w.gender}</span>
                      </p>
                      <p className="mt-0.5 text-[11px] text-[#5F6572]">
                        {w.watch_colors?.length || 0} couleur(s)
                      </p>
                    </div>

                    <div className="mt-2 flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setEditingWatch(w)}
                        className="rounded-full border border-[#D8DEE7] px-3 py-1 text-[11px] font-medium text-[#16181D] hover:border-[#181B22] cursor-pointer"
                      >
                        Modifier
                      </button>
                      <button
                        type="button"
                        onClick={() => setColorWatchId(w.id)}
                        className="inline-flex items-center gap-1 rounded-full border border-[#D8DEE7] px-3 py-1 text-[11px] font-medium text-[#16181D] hover:border-[#181B22] cursor-pointer"
                      >
                        <Palette className="h-3 w-3" />
                        Couleurs
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteWatch(w)}
                        aria-label={`Supprimer ${w.name}`}
                        className="ml-auto rounded-full p-1.5 text-[#5F6572] hover:text-rose-600 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB PROMOTIONS : GÉNÉRALE + DISTINCTES */}
        {tab === 'promos' && (
          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Bloc 1 : Promotion Générale (toute la boutique) */}
            <form
              onSubmit={handleSaveGlobalPromo}
              className="lg:col-span-6 rounded-2xl border border-[#DCE1E9] bg-white p-6 space-y-5"
            >
              <div className="flex items-start justify-between gap-3 border-b border-[#ECEFF4] pb-4">
                <div>
                  <h2 className="font-display text-2xl font-semibold text-[#16181D]">
                    Promotion générale
                  </h2>
                  <p className="mt-1 text-xs text-[#5F6572]">
                    Applique automatiquement une remise sur toutes les montres (sauf celles qui ont
                    déjà une promo distincte prioritaire).
                  </p>
                </div>
                <label className="inline-flex items-center gap-2 rounded-full border border-[#D8DEE7] bg-[#F7F8FA] px-3.5 py-1.5 text-xs font-medium text-[#16181D] cursor-pointer shrink-0">
                  <input
                    type="checkbox"
                    checked={settings.global_promo_active}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        global_promo_active: e.target.checked,
                        global_promo_percent:
                          e.target.checked && settings.global_promo_percent === 0
                            ? 10
                            : settings.global_promo_percent,
                      })
                    }
                    className="accent-[#181B22]"
                  />
                  {settings.global_promo_active ? 'Active' : 'Inactive'}
                </label>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#16181D]">
                  Titre du bandeau promotionnel
                </label>
                <input
                  type="text"
                  value={settings.global_promo_label}
                  onChange={(e) => setSettings({ ...settings, global_promo_label: e.target.value })}
                  placeholder="Ex. Soldes de fin d'année · -15% sur toute la boutique"
                  className="mt-1.5 w-full rounded-xl border border-[#D8DEE7] px-3.5 py-2.5 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#16181D]">
                  Réduction générale (%)
                </label>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {[5, 10, 15, 20, 25, 30].map((pct) => (
                    <button
                      key={pct}
                      type="button"
                      onClick={() =>
                        setSettings({
                          ...settings,
                          global_promo_active: true,
                          global_promo_percent: pct,
                        })
                      }
                      className={`rounded-full px-3 py-1 text-xs font-medium transition cursor-pointer ${
                        settings.global_promo_percent === pct && settings.global_promo_active
                          ? 'bg-[#B42318] text-white'
                          : 'border border-[#D4DAE3] bg-[#F7F8FA] text-[#16181D] hover:border-[#181B22]'
                      }`}
                    >
                      -{pct}%
                    </button>
                  ))}
                </div>
                <input
                  type="number"
                  min={0}
                  max={90}
                  value={settings.global_promo_percent}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      global_promo_percent: Math.max(0, Math.min(90, Number(e.target.value) || 0)),
                    })
                  }
                  className="mt-2.5 w-32 rounded-xl border border-[#D8DEE7] px-3 py-2 text-sm tabular-nums"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-[#5F6572]">
                    Date de début (optionnelle)
                  </label>
                  <input
                    type="datetime-local"
                    value={
                      settings.global_promo_starts_at
                        ? settings.global_promo_starts_at.slice(0, 16)
                        : ''
                    }
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        global_promo_starts_at: e.target.value
                          ? new Date(e.target.value).toISOString()
                          : null,
                      })
                    }
                    className="mt-1 w-full rounded-xl border border-[#D8DEE7] px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5F6572]">
                    Date de fin (optionnelle)
                  </label>
                  <input
                    type="datetime-local"
                    value={
                      settings.global_promo_ends_at
                        ? settings.global_promo_ends_at.slice(0, 16)
                        : ''
                    }
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        global_promo_ends_at: e.target.value
                          ? new Date(e.target.value).toISOString()
                          : null,
                      })
                    }
                    className="mt-1 w-full rounded-xl border border-[#D8DEE7] px-3 py-2 text-xs"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-[#ECEFF4]">
                <button
                  type="submit"
                  className="rounded-full bg-[#181B22] px-6 py-2.5 text-xs font-medium text-white hover:bg-[#2A2F3B] cursor-pointer"
                >
                  Enregistrer la promo générale
                </button>
                {settings.global_promo_active && (
                  <button
                    type="button"
                    onClick={() =>
                      setSettings({
                        ...settings,
                        global_promo_active: false,
                        global_promo_percent: 0,
                        global_promo_starts_at: null,
                        global_promo_ends_at: null,
                      })
                    }
                    className="rounded-full border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-700 hover:bg-rose-100 cursor-pointer"
                  >
                    Désactiver
                  </button>
                )}
              </div>
            </form>

            {/* Bloc 2 : Promotions Distinctes (par montre) */}
            <div className="lg:col-span-6 rounded-2xl border border-[#DCE1E9] bg-white p-6 space-y-5">
              <div className="border-b border-[#ECEFF4] pb-4">
                <h2 className="font-display text-2xl font-semibold text-[#16181D]">
                  Promotions distinctes (par montre)
                </h2>
                <p className="mt-1 text-xs text-[#5F6572]">
                  Choisissez une montre précise et fixez son prix promotionnel. Prioritaire sur la
                  promo générale.
                </p>
              </div>

              <form
                onSubmit={handleQuickApplyWatchPromo}
                className="rounded-2xl border border-[#E2E6ED] bg-[#F7F8FA] p-4 space-y-3"
              >
                <div>
                  <label className="block text-xs font-medium text-[#16181D]">
                    Choisir une montre
                  </label>
                  <select
                    required
                    value={promoTargetWatchId}
                    onChange={(e) => {
                      setPromoTargetWatchId(e.target.value);
                      const found = watches.find((w) => String(w.id) === e.target.value);
                      if (found && found.promo_price) {
                        setPromoTargetPrice(String(found.promo_price));
                      } else {
                        setPromoTargetPrice('');
                      }
                    }}
                    className="mt-1 w-full rounded-xl border border-[#D8DEE7] bg-white px-3 py-2 text-xs"
                  >
                    <option value="">— Sélectionner une montre —</option>
                    {watches.map((w) => (
                      <option key={w.id} value={String(w.id)}>
                        {w.name} ({formatPriceEur(w.price)})
                      </option>
                    ))}
                  </select>
                </div>

                {promoTargetWatchId && (() => {
                  const selected = watches.find((w) => String(w.id) === promoTargetWatchId);
                  if (!selected) return null;
                  return (
                    <div className="flex flex-wrap items-center gap-1.5">
                      {[10, 15, 20, 30].map((pct) => (
                        <button
                          key={pct}
                          type="button"
                          onClick={() => {
                            const discounted = Math.max(
                              500,
                              Math.round((selected.price * (1 - pct / 100)) / 500) * 500
                            );
                            setPromoTargetPrice(String(discounted));
                          }}
                          className="rounded-full border border-[#D4DAE3] bg-white px-2.5 py-1 text-[11px] font-medium text-[#16181D] hover:border-[#181B22] cursor-pointer"
                        >
                          -{pct}%
                        </button>
                      ))}
                    </div>
                  );
                })()}

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-[11px] font-medium text-[#5F6572]">
                      Prix promo (FCFA) *
                    </label>
                    <input
                      type="number"
                      required
                      min={1}
                      value={promoTargetPrice}
                      onChange={(e) => setPromoTargetPrice(e.target.value)}
                      placeholder="Ex. 20000"
                      className="mt-1 w-full rounded-xl border border-[#D8DEE7] bg-white px-3 py-2 text-xs tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-[#5F6572]">
                      Fin (optionnelle)
                    </label>
                    <input
                      type="datetime-local"
                      value={promoTargetEndsAt}
                      onChange={(e) => setPromoTargetEndsAt(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-[#D8DEE7] bg-white px-3 py-2 text-xs"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="rounded-full bg-[#181B22] px-5 py-2 text-xs font-medium text-white hover:bg-[#2A2F3B] cursor-pointer"
                >
                  Appliquer sur cette montre
                </button>
              </form>

              {/* Liste des montres actuellement en promotion distincte */}
              <div className="space-y-2">
                <p className="text-xs font-semibold text-[#16181D]">
                  Montres actuellement en promotion distincte
                </p>
                {watches.filter((w) => w.promo_price && w.promo_price < w.price).length === 0 ? (
                  <p className="rounded-xl border border-dashed border-[#D8DEE7] p-4 text-center text-xs text-[#5F6572]">
                    Aucune montre en promotion distincte pour le moment.
                  </p>
                ) : (
                  watches
                    .filter((w) => w.promo_price && w.promo_price < w.price)
                    .map((w) => {
                      const pct = Math.round(((w.price - (w.promo_price || 0)) / w.price) * 100);
                      return (
                        <div
                          key={w.id}
                          className="flex items-center justify-between gap-3 rounded-xl border border-[#ECEFF4] p-3 text-xs"
                        >
                          <div className="min-w-0">
                            <p className="font-semibold text-[#16181D] truncate">{w.name}</p>
                            <p className="mt-0.5 tabular-nums">
                              <span className="font-semibold text-[#B42318]">
                                {formatPriceEur(w.promo_price || 0)}
                              </span>{' '}
                              <span className="text-[#8E95A2] line-through">
                                {formatPriceEur(w.price)}
                              </span>{' '}
                              <span className="rounded-full bg-[#B42318]/10 px-1.5 py-0.5 text-[10px] font-semibold text-[#B42318]">
                                -{pct}%
                              </span>
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleRemoveWatchPromo(w)}
                            className="shrink-0 rounded-full border border-rose-200 px-3 py-1 text-[11px] font-medium text-rose-700 hover:bg-rose-50 cursor-pointer"
                          >
                            Retirer
                          </button>
                        </div>
                      );
                    })
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: COMMANDES */}
        {tab === 'orders' && (
          <div className="mt-6 space-y-3">
            {orders.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#D3D9E2] bg-white p-10 text-center text-sm text-[#5F6572]">
                Aucune commande enregistrée pour le moment.
              </div>
            ) : (
              orders.map((ord) => (
                <div
                  key={ord.id}
                  className="flex flex-col gap-4 rounded-2xl border border-[#DCE1E9] bg-white p-5 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold tabular-nums text-sm text-[#16181D]">
                        {ord.ref}
                      </span>
                      <span className="text-xs text-[#5F6572]">
                        · {new Date(ord.created_at).toLocaleString('fr-FR')}
                      </span>
                      <span className="rounded-full bg-[#EEF1F5] px-2.5 py-0.5 text-[11px] font-medium text-[#16181D]">
                        {ord.payment_method === 'fedapay' ? 'Paiement en ligne' : 'WhatsApp'}
                      </span>
                    </div>
                    <p className="text-xs text-[#16181D]">
                      <strong>{ord.customer_name}</strong> · {ord.customer_phone} · {ord.district} ({ord.address})
                    </p>
                    <p className="text-xs text-[#5F6572]">
                      {(ord.items || [])
                        .map((i) => `${i.quantity}x ${i.name} (${i.color_name})`)
                        .join(', ')}
                    </p>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <span className="font-display text-xl font-semibold tabular-nums text-[#16181D]">
                      {formatPriceEur(ord.total_fcfa)}
                    </span>
                    <select
                      value={ord.status}
                      onChange={(e) => handleUpdateOrderStatus(ord.id, e.target.value as OrderStatus)}
                      className="rounded-full border border-[#D8DEE7] bg-[#F7F8FA] px-3 py-1.5 text-xs font-medium text-[#16181D] cursor-pointer"
                    >
                      <option value="en_attente">En attente</option>
                      <option value="payee">Payée</option>
                      <option value="livree">Livrée</option>
                      <option value="echouee">Échouée</option>
                      <option value="annulee">Annulée</option>
                    </select>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* TAB 3: PARAMÈTRES */}
        {tab === 'settings' && (
          <form onSubmit={handleSaveSettings} className="mt-6 max-w-2xl rounded-2xl border border-[#DCE1E9] bg-white p-6 space-y-4">
            <h2 className="font-display text-2xl font-semibold text-[#16181D]">
              Réglages de la boutique
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-[#16181D]">Nom de la boutique</label>
                <input
                  type="text"
                  value={settings.shop_name}
                  onChange={(e) => setSettings({ ...settings, shop_name: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[#D8DEE7] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#16181D]">Numéro WhatsApp</label>
                <input
                  type="text"
                  value={settings.whatsapp_number}
                  onChange={(e) => setSettings({ ...settings, whatsapp_number: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[#D8DEE7] px-3 py-2 text-sm tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#16181D]">E-mail</label>
                <input
                  type="email"
                  value={settings.contact_email}
                  onChange={(e) => setSettings({ ...settings, contact_email: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[#D8DEE7] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#16181D]">Ville</label>
                <input
                  type="text"
                  value={settings.city}
                  onChange={(e) => setSettings({ ...settings, city: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[#D8DEE7] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#16181D]">Frais livraison (FCFA)</label>
                <input
                  type="number"
                  value={settings.delivery_fee_fcfa}
                  onChange={(e) =>
                    setSettings({ ...settings, delivery_fee_fcfa: Number(e.target.value) || 0 })
                  }
                  className="mt-1 w-full rounded-xl border border-[#D8DEE7] px-3 py-2 text-sm tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#16181D]">Livraison offerte dès (FCFA)</label>
                <input
                  type="number"
                  value={settings.free_delivery_threshold_fcfa}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      free_delivery_threshold_fcfa: Number(e.target.value) || 0,
                    })
                  }
                  className="mt-1 w-full rounded-xl border border-[#D8DEE7] px-3 py-2 text-sm tabular-nums"
                />
              </div>
            </div>
            <button
              type="submit"
              className="rounded-full bg-[#181B22] px-6 py-3 text-xs font-medium text-white hover:bg-[#2A2F3B] cursor-pointer"
            >
              Enregistrer les réglages
            </button>
          </form>
        )}
      </div>

      {/* MODAL AJOUT / MODIFICATION MONTRE */}
      {editingWatch && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#16181D]/45 p-4 backdrop-blur-sm"
          onClick={() => setEditingWatch(null)}
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleSaveWatch}
            className="w-full max-w-lg rounded-3xl border border-[#DCE1E9] bg-white p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto"
          >
            <h2 className="font-display text-2xl font-semibold text-[#16181D]">
              {editingWatch.id ? `Modifier : ${editingWatch.name}` : 'Nouvelle montre'}
            </h2>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-[#16181D]">Nom *</label>
                <input
                  type="text"
                  required
                  value={editingWatch.name || ''}
                  onChange={(e) => setEditingWatch({ ...editingWatch, name: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[#D8DEE7] px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#16181D]">Prix (FCFA) *</label>
                <input
                  type="number"
                  required
                  min={0}
                  value={editingWatch.price ?? 0}
                  onChange={(e) =>
                    setEditingWatch({ ...editingWatch, price: Number(e.target.value) || 0 })
                  }
                  className="mt-1 w-full rounded-xl border border-[#D8DEE7] px-3 py-2 text-sm tabular-nums"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#16181D]">Catégorie</label>
                <select
                  value={editingWatch.gender || 'Mixte'}
                  onChange={(e) =>
                    setEditingWatch({
                      ...editingWatch,
                      gender: e.target.value as 'Homme' | 'Femme' | 'Mixte',
                    })
                  }
                  className="mt-1 w-full rounded-xl border border-[#D8DEE7] px-3 py-2 text-sm"
                >
                  <option value="Homme">Homme</option>
                  <option value="Femme">Femme</option>
                  <option value="Mixte">Mixte</option>
                </select>
              </div>
            </div>

            {/* Bloc Promotion (optionnel — vide par défaut) */}
            <div className="rounded-2xl border border-[#E2E6ED] bg-[#F7F8FA] p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#16181D]">
                  <Percent className="h-3.5 w-3.5" />
                  Promotion (optionnelle)
                </span>
                {editingWatch.promo_price != null && editingWatch.promo_price > 0 && (
                  <button
                    type="button"
                    onClick={() =>
                      setEditingWatch({
                        ...editingWatch,
                        promo_price: null,
                        promo_starts_at: null,
                        promo_ends_at: null,
                      })
                    }
                    className="text-[11px] font-medium text-rose-700 hover:underline cursor-pointer"
                  >
                    Retirer la promo
                  </button>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {[10, 15, 20, 30].map((pct) => (
                  <button
                    key={pct}
                    type="button"
                    onClick={() => {
                      const base = Number(editingWatch.price) || 0;
                      if (base <= 0) return;
                      const discounted = Math.max(
                        500,
                        Math.round((base * (1 - pct / 100)) / 500) * 500
                      );
                      setEditingWatch({ ...editingWatch, promo_price: discounted });
                    }}
                    className="rounded-full border border-[#D4DAE3] bg-white px-2.5 py-1 text-[11px] font-medium text-[#16181D] hover:border-[#181B22] cursor-pointer"
                  >
                    -{pct}%
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label className="block text-[11px] font-medium text-[#5F6572]">
                    Prix promo (FCFA)
                  </label>
                  <input
                    type="number"
                    min={0}
                    placeholder="Aucun"
                    value={editingWatch.promo_price ?? ''}
                    onChange={(e) =>
                      setEditingWatch({
                        ...editingWatch,
                        promo_price: e.target.value === '' ? null : Number(e.target.value),
                      })
                    }
                    className="mt-1 w-full rounded-xl border border-[#D8DEE7] bg-white px-3 py-2 text-xs tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-[#5F6572]">
                    Début (optionnel)
                  </label>
                  <input
                    type="datetime-local"
                    value={
                      editingWatch.promo_starts_at
                        ? editingWatch.promo_starts_at.slice(0, 16)
                        : ''
                    }
                    onChange={(e) =>
                      setEditingWatch({
                        ...editingWatch,
                        promo_starts_at: e.target.value
                          ? new Date(e.target.value).toISOString()
                          : null,
                      })
                    }
                    className="mt-1 w-full rounded-xl border border-[#D8DEE7] bg-white px-2.5 py-2 text-[11px]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-[#5F6572]">
                    Fin (optionnelle)
                  </label>
                  <input
                    type="datetime-local"
                    value={
                      editingWatch.promo_ends_at
                        ? editingWatch.promo_ends_at.slice(0, 16)
                        : ''
                    }
                    onChange={(e) =>
                      setEditingWatch({
                        ...editingWatch,
                        promo_ends_at: e.target.value
                          ? new Date(e.target.value).toISOString()
                          : null,
                      })
                    }
                    className="mt-1 w-full rounded-xl border border-[#D8DEE7] bg-white px-2.5 py-2 text-[11px]"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#16181D]">Description courte</label>
              <input
                type="text"
                maxLength={90}
                value={editingWatch.description || ''}
                onChange={(e) => setEditingWatch({ ...editingWatch, description: e.target.value })}
                className="mt-1 w-full rounded-xl border border-[#D8DEE7] px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#16181D]">Photo principale (PNG sans fond conseillé)</label>
              <div className="mt-1.5 flex items-center gap-3">
                {editingWatch.image_url && (
                  <img
                    src={editingWatch.image_url}
                    alt=""
                    className="h-14 w-14 rounded-xl bg-[#EEF1F5] object-contain p-1"
                  />
                )}
                <label className="inline-flex items-center gap-2 rounded-full border border-[#D8DEE7] px-4 py-2 text-xs font-medium text-[#16181D] hover:border-[#181B22] cursor-pointer">
                  <Upload className="h-3.5 w-3.5" />
                  {uploadingImg ? 'Envoi...' : 'Choisir une image'}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleUploadWatchPhoto}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            <div className="flex items-center gap-6 pt-1 text-xs">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={editingWatch.is_available !== false}
                  onChange={(e) =>
                    setEditingWatch({ ...editingWatch, is_available: e.target.checked })
                  }
                  className="accent-[#181B22]"
                />
                Disponible
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(editingWatch.is_new)}
                  onChange={(e) => setEditingWatch({ ...editingWatch, is_new: e.target.checked })}
                  className="accent-[#181B22]"
                />
                Nouveauté
              </label>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-[#ECEFF4]">
              <button
                type="button"
                onClick={() => setEditingWatch(null)}
                className="rounded-full border border-[#D8DEE7] px-5 py-2.5 text-xs font-medium text-[#16181D] cursor-pointer"
              >
                Annuler
              </button>
              <button
                type="submit"
                disabled={savingWatch || uploadingImg}
                className="rounded-full bg-[#181B22] px-6 py-2.5 text-xs font-medium text-white cursor-pointer"
              >
                {savingWatch ? 'Enregistrement...' : 'Enregistrer'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL GESTION COULEURS */}
      {colorWatch && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#16181D]/45 p-4 backdrop-blur-sm"
          onClick={() => setColorWatchId(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-3xl border border-[#DCE1E9] bg-white p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-start justify-between gap-3">
              <h2 className="font-display text-2xl font-semibold text-[#16181D]">
                Couleurs · {colorWatch.name}
              </h2>
              <button
                type="button"
                onClick={() => setColorWatchId(null)}
                aria-label="Fermer la fenêtre des couleurs"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#DCE1E9] bg-[#F7F8FA] text-[#16181D] hover:bg-[#ECEFF3] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-2">
              {(colorWatch.watch_colors || []).map((c) => (
                <div
                  key={c.id}
                  className="flex items-center justify-between rounded-xl border border-[#ECEFF4] px-3 py-2 text-xs"
                >
                  <div className="flex items-center gap-2.5">
                    {c.image_url && (
                      <img src={c.image_url} alt="" className="h-9 w-9 rounded-lg bg-[#EEF1F5] object-contain p-0.5" />
                    )}
                    <span
                      className="h-4 w-4 rounded-full border border-black/15"
                      style={{ backgroundColor: c.hex_color }}
                    />
                    <span className="font-medium text-[#16181D]">{c.name}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteColor(c.id)}
                    className="text-[#5F6572] hover:text-rose-600 cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>

            <form onSubmit={handleAddColor} className="border-t border-[#ECEFF4] pt-4 space-y-3">
              <p className="text-xs font-semibold text-[#16181D]">Ajouter une déclinaison</p>
              <div className="flex gap-2">
                <input
                  type="text"
                  required
                  value={newColorName}
                  onChange={(e) => setNewColorName(e.target.value)}
                  placeholder="Nom (ex. Bleu nuit)"
                  className="flex-1 rounded-xl border border-[#D8DEE7] px-3 py-2 text-xs"
                />
                <input
                  type="color"
                  value={newColorHex}
                  onChange={(e) => setNewColorHex(e.target.value)}
                  className="h-9 w-12 rounded-lg border border-[#D8DEE7] p-0.5 cursor-pointer"
                />
              </div>
              <div className="flex items-center justify-between gap-2">
                <label className="inline-flex items-center gap-1.5 rounded-full border border-[#D8DEE7] px-3.5 py-2 text-xs font-medium cursor-pointer">
                  <Upload className="h-3.5 w-3.5" />
                  {newColorImgUrl ? 'Photo prête ✓' : 'Photo couleur'}
                  <input type="file" accept="image/*" onChange={handleUploadColorPhoto} className="hidden" />
                </label>
                <button
                  type="submit"
                  className="rounded-full bg-[#181B22] px-5 py-2 text-xs font-medium text-white cursor-pointer"
                >
                  Ajouter
                </button>
              </div>
            </form>

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => setColorWatchId(null)}
                className="rounded-full border border-[#D8DEE7] px-5 py-2 text-xs font-medium text-[#16181D] hover:border-[#181B22] cursor-pointer"
              >
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
